import { albumGalleryMedia, isValidGalleryMedia } from '../album/album-data.js';
import { t } from '../shared/i18n.js';
import { recordDiagnostic, operationTraceId } from '../shared/operation-diagnostics.js';
import { albumDownloadPath } from '../album/album-download-path.js';
import { downloadAlbumSelection } from '../album/album-download.js';
import { prepareGalleryImage } from '../image/gallery-image-processor.js';
import { instantiateXmp } from '../image/xmp-wasm-runtime.js';
import { saveBrowserDownload } from './browser-download-save.js';
import { appendTimelinePage, timelineReadRequest } from '../shared/gallery-timeline-session.js';
import { commitGalleryItemCompletion, markGalleryItemPending } from '../shared/gallery-item-completion.js';

const KEY = 'browserDownloadTask';
export const BROWSER_DOWNLOAD_EVENT = 'YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT';
const active = task => ['running', 'stopping'].includes(task?.state);

/** One bounded foreground-requested batch, independent of popup and album lifetimes. */
export function createBrowserDownloadJobs({ readTimeline } = {}) {
  let task = { state: 'idle' };
  let aborter;
  let currentItemAbort;
  let starting = false;
  let runtime;
  let writing = false;
  let pendingWrite;
  const ready = chrome.storage.session.get(KEY).then(saved => {
    task = saved[KEY] || task;
    if (active(task)) {
      // No automatic replay: Chrome may already have saved the current file.
      publish({ state: 'failed', message: t('browserJobInterrupted') });
    }
  });
  async function writeSnapshots() {
    writing = true;
    while (pendingWrite) {
      const { snapshot, resolve, reject } = pendingWrite;
      pendingWrite = null;
      try {
        await chrome.storage.session.set({ [KEY]: snapshot });
        resolve?.();
      } catch (error) {
        recordDiagnostic('browser-download.snapshot', { traceId: snapshot.traceId, status: 'write-failed' });
        reject?.(error);
      }
    }
    writing = false;
  }
  function publish(update, requireSaved = false) {
    if (update.state && update.state !== task.state) recordDiagnostic('browser-download.state', { traceId: task.traceId, status: update.state, completedItems: task.completedItems || 0 });
    task = { ...task, ...update, revision: (task.revision || 0) + 1 };
    const snapshot = task;
    if (!requireSaved) chrome.runtime.sendMessage({ type: BROWSER_DOWNLOAD_EVENT, task: snapshot }).catch(() => {});
    // Admission precedes browser side effects. Every later snapshot keeps all
    // observed download IDs. A coalesced snapshot also keeps any queued admission.
    const pending = { ...pendingWrite, snapshot };
    const saved = requireSaved ? new Promise((resolve, reject) => Object.assign(pending, { resolve, reject })) : undefined;
    pendingWrite = pending;
    if (!writing) void writeSnapshots();
    return saved;
  }
  async function writer() {
    runtime ||= fetch(chrome.runtime.getURL('resources/gallery-xmp.wasm'))
      .then(response => { if (!response.ok) throw Error('XMP WASM unavailable'); return response.arrayBuffer(); })
      .then(instantiateXmp).catch(error => { runtime = null; throw error; });
    return runtime;
  }
  async function runItem(job, signal) {
    signal.throwIfAborted();
    let gallery = job.gallery;
    if (gallery.timeline) {
      if (!readTimeline) throw Error('Timeline reader unavailable.');
      while (gallery.timeline.hasMore) {
        signal.throwIfAborted();
        publish({ message: t('timelineReadProgress', { number: gallery.timeline.postStart }) });
        gallery = appendTimelinePage(gallery, await readTimeline(timelineReadRequest(gallery), signal));
      }
    }
    const media = albumGalleryMedia(gallery);
    if (!media?.length) throw Error(t('browserDownloadNoMedia'));
    let mediaCount = 0;
    let postCount = 0;
    let date = '';
    let postEnd = 0;
    const postEnds = new Map();
    if (gallery.timeline) {
      for (const post of gallery.posts || []) {
        if (!post.media?.length) continue;
        postEnd += post.media.length;
        postEnds.set(postEnd, /^\d{4}-\d{2}-\d{2}/.test(post.date) ? post.date.slice(0, 10) : '');
      }
    }
    let lastId = null;
    const feedback = () => ({ mediaCount, total: media.length, ...(gallery.timeline ? { postCount, date } : {}) });
    publish({ galleryFeedback: feedback() });
    await downloadAlbumSelection({ gallery, media,
      selected: new Set(media.map((_, index) => index)), asZip: job.mode === 'browser-zip',
      permissionsAlreadyGranted: true, signal,
      session: { prepare: async (item, options) => {
        const result = await prepareGalleryImage(item, { ...options,
          writeXmp: async (bytes, metadata) => (await writer())(bytes, metadata) });
        return { blob: new Blob([result.bytes], { type: result.mime }), xmp: result.xmp };
      } },
      save: async (blob, name, abortSignal) => {
        await saveBrowserDownload(blob, name, abortSignal, id => {
          lastId = id;
          publish({ downloadIds: [...task.downloadIds, id] });
        });
        if (job.mode === 'browser-zip') {
          mediaCount = media.length;
          postCount = postEnds.size;
          date = [...postEnds.values()].findLast(Boolean) || '';
        } else {
          mediaCount += 1;
          if (postEnds.has(mediaCount)) {
            postCount += 1;
            date = postEnds.get(mediaCount) || date;
          }
        }
        publish({ galleryFeedback: feedback() });
      },
      progress: message => publish({ message }),
    });
    return { ...feedback(), lastId, archive: job.mode === 'browser-zip' };
  }

  async function run(jobs, signal) {
    // Chrome's documented task-scoped keepalive; never run this when idle.
    const keepAlive = setInterval(() => chrome.runtime.getPlatformInfo().catch(() => {}), 25000);
    try {
      for (const job of jobs) {
        signal.throwIfAborted();
        if (!task.queuedSourceItemKeys.includes(job.key)) continue;
        const itemAbort = new AbortController();
        currentItemAbort = itemAbort;
        publish({ currentSourceItemKey: job.key, title: job.gallery.title || 'gallery-dl',
          galleryFeedback: { mediaCount: 0 }, message: t('downloadPreparing') });
        let result;
        try {
          result = await runItem(job, AbortSignal.any([signal, itemAbort.signal]));
        } catch (error) {
          if (signal.aborted || !itemAbort.signal.aborted) throw error;
        }
        currentItemAbort = null;
        const outcome = result
          ? { completedItems: task.completedItems + 1,
              completedSourceItemKeys: [...task.completedSourceItemKeys, job.key],
              galleryItemCompletions: commitGalleryItemCompletion(task, task, job.key, job.gallery.timeline?.range, result) }
          : { stoppedSourceItemKeys: [...task.stoppedSourceItemKeys, job.key] };
        publish({ ...outcome, queuedSourceItemKeys: task.queuedSourceItemKeys.filter(key => key !== job.key),
          currentSourceItemKey: null, itemStoppingKey: null, galleryFeedback: null });
      }
      signal.throwIfAborted();
      publish({ state: task.stoppedSourceItemKeys.length ? 'stopped' : 'completed' });
    } catch (error) {
      publish({ state: signal.aborted ? 'stopped' : 'failed', itemStoppingKey: null,
        message: signal.aborted ? t('downloadStopped') : String(error?.message || error) });
    } finally { clearInterval(keepAlive); currentItemAbort = null; aborter = null; }
  }
  async function start(request) {
    await ready;
    if (starting || aborter || active(task)) throw Error(t('downloadAlreadyRunning'));
    starting = true;
    try {
      const jobs = request.jobs;
      if (!Array.isArray(jobs) || !jobs.length || jobs.length > 100) throw Error(t('downloadListInvalid'));
      for (const job of jobs) {
        const media = albumGalleryMedia(job.gallery);
        if (!['browser-files', 'browser-zip'].includes(job.mode) || !isValidGalleryMedia(media)) throw Error('Invalid browser download item.');
        media.forEach(albumDownloadPath);
        const origins = [...new Set(media.map(item => new URL(item.url).origin + '/*'))];
        if (!await chrome.permissions.contains({ origins })) throw Error(t('mediaPermissionRequired'));
      }
      aborter = new AbortController();
      const previous = task;
      task = { state: 'running', revision: task.revision || 0, sourceTabId: request.sourceTabId, sourcePageUrl: request.sourcePageUrl,
        traceId: operationTraceId(),
        sourceAnalysisStartedAt: request.sourceAnalysisStartedAt, itemCount: jobs.length,
        startedAt: Date.now(), completedItems: 0, completedSourceItemKeys: [], stoppedSourceItemKeys: [],
        queuedSourceItemKeys: jobs.map(job => job.key),
        galleryItemCompletions: jobs.reduce((records, job) => markGalleryItemPending(records, request, job.key, job.mode === 'browser-zip'),
          task.galleryItemCompletions || {}),
        galleryFeedback: null, downloadIds: [], message: t('downloadPreparing') };
      recordDiagnostic('browser-download.start', { traceId: task.traceId, itemCount: jobs.length });
      try { await publish({}, true); }
      catch (error) {
        aborter = null;
        task = { ...previous, revision: task.revision };
        publish({});
        throw Error(t('browserJobStateFailed'), { cause: error });
      }
      const accepted = { ...task };
      // Respond immediately; the user-facing popup is never the job owner.
      run(jobs, aborter.signal).catch(error => console.error('Browser download job failed:', error.name));
      return { ok: true, task: accepted };
    } finally { starting = false; }
  }
  async function stop() {
    await ready;
    if (aborter && task.state === 'running') {
      publish({ state: 'stopping' });
      aborter.abort(new DOMException('Download stopped', 'AbortError'));
    }
    return { ok: true, task: { ...task } };
  }
  async function changeItem({ traceId, sourceItemKey: key, operation }) {
    await ready;
    if (task.traceId !== traceId || task.state !== 'running' || !task.queuedSourceItemKeys.includes(key)) {
      throw Error(t('downloadItemChanged'));
    }
    if (operation === 'stop' && key === task.currentSourceItemKey && currentItemAbort) {
      if (task.itemStoppingKey === key) return { ok: true, task: { ...task } };
      publish({ itemStoppingKey: key });
      currentItemAbort.abort(new DOMException('Download stopped', 'AbortError'));
    } else if (operation === 'remove' && key !== task.currentSourceItemKey) {
      publish({ itemCount: task.itemCount - 1,
        queuedSourceItemKeys: task.queuedSourceItemKeys.filter(value => value !== key) });
    } else throw Error(t('downloadItemChanged'));
    return { ok: true, task: { ...task } };
  }
  return { start, stop, changeItem, status: async () => { await ready; return { ok: true, task: { ...task } }; } };
}
