import { nativeDownloadProgress } from './native-download-progress.js';
import { clearAdmittedNormalCompletions, commitNormalItemCompletion } from '../shared/normal-item-completion.js';
import { commitGalleryItemCompletion, markGalleryItemPending } from '../shared/gallery-item-completion.js';
import { t } from '../shared/i18n.js';
import { recordDiagnostic } from '../shared/operation-diagnostics.js';
import { hostProtocolFrom } from '../shared/native-protocol.js';
import { NATIVE_HOST as HOST } from '../shared/native-host.js';
import { createTaskStream } from './task-stream.js';

// Only this batch owns its native port, cookie-bearing queue and cancellation state.
export function createNativeBatch(previous, { publish, refreshFormats, releaseItem, setActionState, reportActionStateError, nativeConnectionFailure }) {
  let activeTask = previous;
  let activeDownloadConnection = null;
  let downloadQueue = [];
  let completedOutputPaths = [];

  function publishTask(next) {
    if (next.state && next.state !== activeTask.state) recordDiagnostic('download.state', { traceId: activeTask.traceId, status: next.state });
    const snapshot = activeTask = { ...activeTask, ...next, revision: (activeTask.revision || 0) + 1 };
    return publish(snapshot);
  }

  async function failTask(failure) {
    const detail = typeof failure === 'string' ? { message: failure } : failure;
    const { id, sourceTabId } = activeTask;
    const port = activeDownloadConnection?.port;
    const outputPaths = [...completedOutputPaths];
    activeDownloadConnection = null;
    downloadQueue = [];
    completedOutputPaths = [];
    if (port) { try { port.disconnect(); } catch {} }
    void publishTask({ state: 'failed', ...detail, ...(outputPaths.length ? {
      outputPaths, outputPath: outputPaths.at(-1),
    } : {}), finishedAt: Date.now() });
    if (activeTask.id === id) void setActionState(sourceTabId, 'failed').catch(reportActionStateError);
  }

  async function finishStoppedTask(taskId, dialogDismissed = false) {
    if (activeTask.id !== taskId || !['running', 'stopping'].includes(activeTask.state)) return;
    activeDownloadConnection = null;
    downloadQueue = [];
    const outputPaths = [...completedOutputPaths];
    completedOutputPaths = [];
    void publishTask({
      state: 'stopped',
      dialogDismissed,
      outputPath: outputPaths.at(-1) || '',
      outputPaths,
      message: t('downloadStopped'),
      finishedAt: Date.now(),
    });
    if (activeTask.id === taskId) void setActionState(activeTask.sourceTabId, 'analyzed', activeTask.itemCount).catch(reportActionStateError);
  }

  async function cancelDownload() {
    if (!['running', 'stopping'].includes(activeTask.state)) {
      return { ok: false, message: t('downloadNotRunning') };
    }
    if (activeTask.state === 'running') {
      const taskId = activeTask.id;
      downloadQueue = [];
      const alreadyStopping = Boolean(activeTask.itemStoppingKey);
      void publishTask({ state: 'stopping', message: t('downloadStopping') });
      // Update memory synchronously, send cancellation immediately; do not
      // wait for Chrome storage before asking the Host to stop.
      if (activeDownloadConnection) {
        const { stream, port } = activeDownloadConnection;
        try {
          if (!alreadyStopping) stream.cancel(port);
        } catch {
          await failTask(t('nativeDownloadFailed'));
        }
      } else {
        await finishStoppedTask(taskId);
      }
    }
    return { ok: true, message: t('downloadStopping'), data: { task: activeTask } };
  }

  // One active Native port per batch; a row stop must not cancel the remaining batch.
  async function changeDownloadItem(request) {
    const key = request.sourceItemKey;
    if (activeTask.id !== request.taskId || activeTask.state !== 'running'
        || typeof key !== 'string'
        || !activeTask.queuedSourceItemKeys?.includes(key)) {
      return { ok: false, message: t('downloadItemChanged') };
    }
    if (request.operation === 'stop' && key === activeTask.currentSourceItemKey) {
      if (activeTask.itemStoppingKey === key) return { ok: true, data: { task: activeTask } };
      void publishTask({ itemStoppingKey: key });
      // If preparing is still awaiting storage, runNextDownload handles the
      // stop before starting the process. Do not clear the remaining queue.
      if (activeDownloadConnection) {
        const { stream, port } = activeDownloadConnection;
        try { stream.cancel(port); }
        catch { await failTask(t('nativeDownloadFailed')); }
      }
    } else if (request.operation === 'remove' && key !== activeTask.currentSourceItemKey) {
      const index = downloadQueue.findIndex(job => job.sourceItemKey === key);
      if (index < 0) return { ok: false, message: t('downloadItemChanged') };
      releaseItem(downloadQueue.splice(index, 1)[0]);
      const itemCount = activeTask.itemCount - 1;
      void publishTask({ itemCount,
        queuedSourceItemKeys: activeTask.queuedSourceItemKeys.filter(value => value !== key),
        percent: batchPercent(activeTask.completedItems, activeTask.stoppedItems, activeTask.itemPercent, itemCount),
      });
    } else return { ok: false, message: t('downloadItemChanged') };
    return { ok: true, data: { task: activeTask } };
  }

  function batchPercent(completed, stopped, itemPercent, count) {
    return Math.min(100, ((completed + (stopped || 0) + (itemPercent || 0) / 100) / Math.max(1, count)) * 100);
  }

  async function finishDownloadBatch(taskId, next = {}) {
    if (activeTask.id !== taskId || !['running', 'stopping'].includes(activeTask.state)) return;
    activeDownloadConnection = null;
    const outputPaths = [...completedOutputPaths];
    completedOutputPaths = [];
    const stopped = Boolean(next.stoppedItems ?? activeTask.stoppedItems);
    void publishTask({ ...next, state: stopped ? 'stopped' : 'completed',
      percent: stopped ? (next.percent ?? activeTask.percent) : 100,
      outputPath: outputPaths.at(-1) || '', outputPaths,
      itemPercent: stopped ? 0 : 100,
      currentSourceItemKey: null, currentSourceItemIndex: null,
      itemStoppingKey: null, queuedSourceItemKeys: [],
      message: t(stopped ? 'downloadStopped' : 'downloadCompleted'), finishedAt: Date.now(),
    });
    if (activeTask.id === taskId) void setActionState(activeTask.sourceTabId,
      stopped ? 'analyzed' : 'completed', stopped ? activeTask.itemCount : activeTask.completedItems).catch(reportActionStateError);
  }

  function recordNormalCompletion(request, data) {
    const records = commitNormalItemCompletion(activeTask, request, data);
    if (request.action === 'download' && request.backend !== 'g' && !request.exportKind) {
      recordDiagnostic('download.item-commit', { traceId: request.traceId,
        status: records !== activeTask.normalItemCompletions ? 'recorded' : 'missing-record' });
    }
    return records;
  }

  function galleryResultAfterCommit(request, data) {
    if (request.backend !== 'g' || data.event !== 'complete' || typeof data.galleryFolder !== 'string') {
      return activeTask.galleryItemCompletions;
    }
    return commitGalleryItemCompletion(activeTask, request, request.sourceItemKey, request.timelineRange, {
      archive: request.archiveMode === 'zip',
      ...(request.archiveMode === 'zip' ? { archivePath: data.outputPath } : {}),
      mediaCount: Number.isInteger(data.galleryMediaCount) ? data.galleryMediaCount : null,
      postCount: Number.isInteger(data.galleryPostCount) ? data.galleryPostCount : null,
      folder: data.galleryFolder,
      date: activeTask.galleryFeedback?.date || '',
    });
  }

  async function advanceDownloadItem(taskId, request, data, stopped = false) {
    if (activeTask.id !== taskId || activeTask.state !== 'running') return;
    activeDownloadConnection = null;
    const key = request.sourceItemKey;
    releaseItem(request);
    if (!stopped && data.outputPath) completedOutputPaths.push(data.outputPath);
    const completedItems = activeTask.completedItems + (stopped ? 0 : 1);
    const stoppedItems = (activeTask.stoppedItems || 0) + (stopped ? 1 : 0);
    const next = { completedItems, stoppedItems,
      normalItemCompletions: stopped ? activeTask.normalItemCompletions : recordNormalCompletion(request, data),
      galleryItemCompletions: stopped ? activeTask.galleryItemCompletions : galleryResultAfterCommit(request, data),
      completedSourceItemKeys: !stopped && key && !request.exportKind
        ? [...activeTask.completedSourceItemKeys, key] : activeTask.completedSourceItemKeys,
      stoppedSourceItemKeys: stopped && key && !data.dialogDismissed
        ? [...(activeTask.stoppedSourceItemKeys || []), key] : (activeTask.stoppedSourceItemKeys || []),
      queuedSourceItemKeys: activeTask.queuedSourceItemKeys.filter(value => value !== key),
      percent: batchPercent(completedItems, stoppedItems, 0, activeTask.itemCount),
      outputPaths: [...completedOutputPaths],
      itemStoppingKey: null, itemPercent: 0, streamProgress: {},
      currentSourceItemKey: null, currentSourceItemIndex: null,
      dialogDismissed: Boolean(data.dialogDismissed),
    };
    if (!downloadQueue.length) { await finishDownloadBatch(taskId, next); return; }
    void publishTask(next);
    if (activeTask.id === taskId && activeTask.state === 'running') {
      try { await runNextDownload(taskId); }
      catch (error) {
        if (activeTask.id === taskId && ['running', 'stopping'].includes(activeTask.state)) {
          await failTask(nativeConnectionFailure(error.message, 'nativeConnectFailed'));
        }
      }
    }
  }

  async function runNextDownload(taskId) {
    if (activeTask.id !== taskId || activeTask.state !== 'running') return;
    const request = downloadQueue.shift();
    if (!request) { await finishDownloadBatch(taskId); return; }

    const itemIndex = activeTask.itemCount - downloadQueue.length;
    void publishTask({
      title: request.title || request.url,
      traceId: request.traceId,
      url: request.url,
      itemIndex,
      currentSourceItemIndex: request.sourceItemIndex,
      currentSourceItemKey: request.sourceItemKey,
      exportKind: request.exportKind || '',
      downloaded: '',
      total: '',
      speed: '',
      eta: '',
      itemPercent: 0,
      streamProgress: {}, galleryFeedback: null,
      message: t('downloadPreparing'),
    });

    // A cancellation can arrive before the first item's admission finishes.
    if (activeTask.id !== taskId || activeTask.state !== 'running') return;
    if (request.sourceItemKey && activeTask.itemStoppingKey === request.sourceItemKey) {
      await advanceDownloadItem(taskId, request, {}, true);
      return;
    }
    // One stream per item, including exports. The batch task ID spans multiple Hosts.
    const stream = createTaskStream(request);
    const port = chrome.runtime.connectNative(HOST);
    const connection = { stream, port };
    activeDownloadConnection = connection;
    // Preserve Native Host message order even when storage/badge updates await
    // asynchronously. A disconnect is processed after preceding terminal frames.
    let nativeEvents = Promise.resolve();
    const enqueueNativeEvent = handler => {
      nativeEvents = nativeEvents.then(handler).catch(async error => {
        recordDiagnostic('download.frame-handler', { traceId: request.traceId, status: 'failed' });
        if (activeTask.id === taskId && (activeDownloadConnection === connection || activeDownloadConnection === null)
            && ['running', 'stopping'].includes(activeTask.state)) {
          await failTask(String(error?.message || error || t('nativeDownloadFailed'))).catch(reportActionStateError);
        }
      });
    };
    let sawProgress = false;
    port.onMessage.addListener(frame => {
      if (activeTask.id !== taskId || activeDownloadConnection !== connection) return;
      enqueueNativeEvent(async () => {
        if (activeTask.id !== taskId || activeDownloadConnection !== connection) return;
        const response = stream.receive(frame);
        const event = response?.data?.event;
        if (!response?.ok || event === 'started' || event === 'complete' || event === 'stopped'
            || (event === 'progress' && !sawProgress)) {
          recordDiagnostic('download.frame', { traceId: request.traceId, status: response?.ok ? event : 'failed' });
        }
        if (event === 'progress') sawProgress = true;
        if (!response?.ok) {
          // Cancellation is not proof of a stopped job: partial delivery can
          // fail after some files have committed. Preserve the actual error.
          await failTask(response?.message || t('nativeDownloadFailed'));
          return;
        }
        const data = response.data || {};
        const host = hostProtocolFrom(data);
        if (host.advertised) void publishTask({ host });
        if (activeTask.id !== taskId || activeDownloadConnection !== connection) return;
        if (data.event === 'formatsRefreshed' && request.pageSelection) {
          recordDiagnostic('download.formats', { traceId: request.traceId, status: data.selection ? 'retry' : 'reselect' });
          await refreshFormats(request, data).catch(reportActionStateError);
          if (data.selection) {
            request.videoFormatId = data.selection.videoFormat;
            request.audioFormatId = data.selection.audioFormat;
            request.videoIsMuxed = data.selection.videoIsMuxed;
          }
          return;
        }
        if (data.event === 'stopped') {
          if (activeTask.state === 'running' && activeTask.itemStoppingKey === request.sourceItemKey) {
            await advanceDownloadItem(taskId, request, data, true);
          } else await finishStoppedTask(taskId, Boolean(data.dialogDismissed));
          return;
        }
        if (activeTask.state === 'stopping') {
          // Global stop: a terminal commit wins over cancellation for that item.
          if (data.event !== 'complete') return;
          activeDownloadConnection = null;
          if (data.outputPath) completedOutputPaths.push(data.outputPath);
          const completedItems = activeTask.completedItems + 1;
          const next = { completedItems,
            normalItemCompletions: recordNormalCompletion(request, data),
            galleryItemCompletions: galleryResultAfterCommit(request, data),
            completedSourceItemKeys: request.sourceItemKey && !request.exportKind
              ? [...activeTask.completedSourceItemKeys, request.sourceItemKey] : activeTask.completedSourceItemKeys,
          };
          if (completedItems === activeTask.itemCount) {
            // The final item committed before cancellation took effect.
            await finishDownloadBatch(taskId, next);
          } else {
            void publishTask(next);
            await finishStoppedTask(taskId);
          }
          return;
        }
        if (data.event === 'progress') {
          if (activeTask.itemStoppingKey) return;
          if (request.backend === 'g' && Number.isInteger(data.galleryMediaCount) && data.galleryMediaCount >= 0) {
            void publishTask({ galleryFeedback: { mediaCount: data.galleryMediaCount,
              postCount: Number.isInteger(data.galleryPostCount) ? data.galleryPostCount : null, date: data.galleryDate || '' } });
            return;
          }
          const { itemPercent, streamProgress } = nativeDownloadProgress(data, request, activeTask.streamProgress, activeTask.itemPercent);
          const percent = batchPercent(activeTask.completedItems, activeTask.stoppedItems, itemPercent, activeTask.itemCount);
          void publishTask({
            state: 'running', percent, itemPercent, streamProgress,
            downloaded: data.downloaded || '', total: data.total || '',
            speed: data.speed || '', eta: data.eta || '', message: t('downloading'),
          });
        } else if (data.event === 'complete') {
          await advanceDownloadItem(taskId, request, data);
        }
      });
    });
    port.onDisconnect.addListener(() => {
      const error = chrome.runtime.lastError?.message;
      recordDiagnostic('download.disconnect', { traceId: request.traceId, status: error ? 'error' : 'closed' });
      enqueueNativeEvent(async () => {
        if (activeTask.id !== taskId || activeDownloadConnection !== connection) return;
        if (['running', 'stopping'].includes(activeTask.state)) {
          await failTask(nativeConnectionFailure(error, 'nativeDisconnected'));
        }
      });
    });
    stream.send(port);
  }

  async function start(prepared) {
    const taskId = crypto.randomUUID();
    const first = prepared[0];
    const normalItemCompletions = clearAdmittedNormalCompletions(activeTask, prepared);
    const galleryItemCompletions = prepared.reduce((records, request) => request.backend === 'g'
      ? markGalleryItemPending(records, request, request.sourceItemKey, request.archiveMode === 'zip') : records,
    activeTask.galleryItemCompletions || {});
    activeTask = {
      id: taskId,
      state: 'running',
      exportKind: first.exportKind || '',
      normalItemCompletions,
      title: first.title || first.url,
      url: first.url,
      sourcePageUrl: first.sourcePageUrl || first.url,
      sourceTabId: first.sourceTabId,
      sourceAnalysisStartedAt: first.sourceAnalysisStartedAt,
      itemCount: prepared.length,
      itemIndex: 1,
      completedItems: 0,
      stoppedItems: 0,
      stoppedSourceItemKeys: [],
      itemStoppingKey: null,
      completedSourceItemKeys: [], galleryItemCompletions,
      queuedSourceItemKeys: prepared.map(request => request.sourceItemKey).filter(Boolean),
      currentSourceItemIndex: first.sourceItemIndex,
      currentSourceItemKey: first.sourceItemKey,
      itemPercent: 0,
      streamProgress: {}, galleryFeedback: null,
      percent: 0,
      downloaded: '',
      total: '',
      speed: '',
      eta: '',
      message: t('downloadPreparing'),
      startedAt: Date.now(),
    };
    downloadQueue = prepared;
    completedOutputPaths = [];
    try {
      await publishTask(activeTask);
      if (activeTask.id === taskId && activeTask.state === 'running') {
        void setActionState(activeTask.sourceTabId, 'downloading').catch(reportActionStateError);
        await runNextDownload(taskId);
      }
      return { ok: true, message: t('downloadStarted'), data: { task: activeTask } };
    } catch (error) {
      const failure = nativeConnectionFailure(error.message, 'nativeConnectFailed');
      if (activeTask.id === taskId && ['running', 'stopping'].includes(activeTask.state)) {
        await failTask(failure);
      }
      return { ok: false, ...failure };
    }
  }

  return { start, cancelDownload, changeDownloadItem };
}
