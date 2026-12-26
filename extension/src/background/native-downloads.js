import { t } from '../shared/i18n.js';
import { downloadSourceKey, downloadItemKey } from '../shared/download-identity.js';
import { committedNormalItemPath } from '../shared/normal-item-completion.js';
import { committedGalleryItemFolder } from '../shared/gallery-item-completion.js';
import { recordDiagnostic } from '../shared/operation-diagnostics.js';
import { createNativeBatch } from './native-download-batch.js';

const live = task => task.state === 'running' || task.state === 'stopping';
const source = task => downloadSourceKey(task.sourcePageUrl || task.url);
const historyLimit = 16;

export function createNativeDownloads({ refreshDownloadFormats, withBrowserCookies, setActionState, reportActionStateError, nativeConnectionFailure }) {
  const snapshots = new Map();
  const jobs = new Map();
  let restoring, writing, dirty;

  // Persist only presentation snapshots. Ports, queued cookies and popup
  // analysis views belong to the current worker and never enter storage.
  function save() {
    dirty = true;
    return writing ??= Promise.resolve().then(async () => {
      while (dirty) {
        dirty = false;
        try { await chrome.storage.session.set({ nativeDownloadTasks: [...snapshots.values()] }); }
        catch (error) {
          recordDiagnostic('download.snapshot', { status: 'write-failed' });
          reportActionStateError(error);
        }
      }
      writing = null;
    });
  }

  function restore() {
    return restoring ??= chrome.storage.session.get('nativeDownloadTasks').then(saved => {
      let interrupted = false;
      for (let task of saved.nativeDownloadTasks || []) {
        if (live(task)) {
          interrupted = true;
          task = { ...task, state: 'failed', message: t('nativeDisconnected'), finishedAt: Date.now(),
            revision: task.revision + 1 };
        }
        snapshots.set(source(task), task);
      }
      if (interrupted) return save();
    }).catch(error => { restoring = null; throw error; });
  }

  function publish(key, job, task) {
    job.id = task.id;
    snapshots.set(key, task);
    if (live(task)) jobs.set(task.id, job);
    else {
      jobs.delete(task.id);
      snapshots.delete(key);
      snapshots.set(key, task);
      let excess = snapshots.size - jobs.size - historyLimit;
      for (const [oldKey, old] of snapshots) {
        if (excess <= 0) break;
        if (!live(old)) { snapshots.delete(oldKey); excess--; }
      }
    }
    chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_TASK_EVENT', task }).catch(() => {});
    return save();
  }

  async function start(requests, downloadView) {
    if (!Array.isArray(requests) || !requests.length
        || requests.some(request => !['download', 'exportTrack'].includes(request?.action) || !request.url)
        || requests.some(request => request.action === 'exportTrack' && (requests.length !== 1
          || !['video', 'audio', 'subtitle'].includes(request.exportKind)))) {
      return { ok: false, message: t('downloadListInvalid') };
    }
    const key = source(requests[0]);
    if (!key) return { ok: false, message: t('downloadListInvalid') };
    const items = new Map();
    for (const request of requests) {
      const item = downloadItemKey(request);
      if (item) items.set(item, (items.get(item) || 0) + 1);
    }
    const conflict = () => {
      if (live(snapshots.get(key) || {})) return true;
      for (const other of jobs.values()) {
        for (const item of items.keys()) if (other.items.has(item)) return true;
      }
      return false;
    };
    await restore();
    if (conflict()) return { ok: false, message: t('downloadAlreadyRunning') };
    const prepared = [];
    for (const request of requests) prepared.push(await withBrowserCookies(request));
    // Cookie lookup yielded. Recheck immediately before synchronous publication
    // of the running task so simultaneous tabs cannot both acquire a source.
    if (conflict()) return { ok: false, message: t('downloadAlreadyRunning') };
    const job = { items, downloadView };
    job.batch = createNativeBatch(snapshots.get(key) || {}, {
      publish: task => publish(key, job, task),
      refreshFormats: (request, data) => refreshDownloadFormats(job.downloadView, request, data),
      releaseItem(request) {
        const item = downloadItemKey(request);
        const count = items.get(item);
        if (count > 1) items.set(item, count - 1);
        else items.delete(item);
      },
      nativeConnectionFailure, reportActionStateError,
      async setActionState(tabId, state, count) {
        if (!Number.isInteger(tabId)) return;
        const tab = await chrome.tabs.get(tabId);
        if (downloadSourceKey(tab.url) === key && snapshots.get(key)?.id === job.id) {
          await setActionState(tabId, state, count);
        }
      },
    });
    return job.batch.start(prepared);
  }

  async function status(url) {
    await restore();
    const task = snapshots.get(downloadSourceKey(url)) || { state: 'idle' };
    return { task, downloadView: jobs.get(task.id)?.downloadView };
  }

  async function outputPath(request) {
    await restore();
    for (const task of snapshots.values()) {
      const path = request.sourceItemKey?.startsWith('g:')
        ? request.operation === 'folder' && committedGalleryItemFolder(task, request.taskId, request.sourceItemKey, request.archive === true)
        : committedNormalItemPath(task, request.taskId, request.sourceItemKey);
      if (path) return path;
    }
    return null;
  }

  async function cancel(id) {
    return jobs.get(id)?.batch.cancelDownload() ?? { ok: false, message: t('downloadNotRunning') };
  }

  async function changeItem(request) {
    return jobs.get(request.taskId)?.batch.changeDownloadItem(request) ?? { ok: false, message: t('downloadItemChanged') };
  }

  return { start, status, cancel, changeItem, outputPath };
}
