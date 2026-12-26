import { hostSupports, requestHeader } from '../shared/native-protocol.js';
import { t } from '../shared/i18n.js';

const methods = new Map([
  ['analyze', 'analysis.create'],
  ['analyzeSelected', 'analysis.create'],
  ['analyzeSources', 'analysis.create'],
  ['analyzeIndexedSources', 'analysis.create'],
  ['download', 'download.create'],
  ['exportTrack', 'download.exportTrack'],
]);

// One request per native port, including one per item in a download batch.
// Keep the legacy flat payload so either Host can run it exactly once.
export function createTaskStream(request) {
  const method = methods.get(request.action);
  if (!method) throw Error(t('hostRejected'));
  const header = requestHeader(method);
  const analysis = method === 'analysis.create';
  let correlated;
  let finished = false;

  function send(port) {
    if (!request) throw Error(t('hostRejected'));
    const payload = request;
    request = undefined; // Do not retain the Cookie payload in the stream.
    port.postMessage({ ...payload, ...header });
  }

  function cancel(port) {
    if (finished) return;
    port.postMessage({
      ...requestHeader(analysis ? 'analysis.cancel' : 'download.cancel'),
      action: analysis ? 'cancelAnalysis' : 'cancelDownload',
      targetRequestId: header.requestId,
    });
  }

  function receive(frame) {
    const data = frame?.data;
    if (finished || typeof frame?.ok !== 'boolean') throw Error(t('hostRejected'));
    // Infer the dialect once. Never probe by resubmitting a download, or
    // downgrade to uncorrelated frames partway through a stream.
    const tagged = data?.requestId !== undefined || data?.type === 'event' || data?.type === 'response';
    correlated ??= tagged;
    if (tagged !== correlated) throw Error(t('hostRejected'));
    if (!correlated) {
      if (hostSupports(data, 'tasks.stream.v1')) throw Error(t('hostRejected'));
      return frame;
    }
    if (data.version !== header.version || data.requestId !== header.requestId ||
        (data.type !== 'event' && data.type !== 'response')) throw Error(t('hostRejected'));
    if (frame.ok) {
      const event = data.result?.event;
      if (typeof event !== 'string' || !event) throw Error(t('nativeNoData'));
      if (data.type === 'event' && data.event !== event) throw Error(t('hostRejected'));
      // A backend can finish before the unified analysis result. Only the
      // final result, or a download commit/stop, may advance the UI.
      const terminal = analysis ? event === 'result' : event === 'complete' || event === 'stopped';
      if (terminal !== (data.type === 'response')) throw Error(t('hostRejected'));
    } else if (data.type !== 'response' || !data.error?.code) {
      throw Error(t('hostRejected'));
    }
    finished = data.type === 'response';
    // Keep the existing analysis and batch reducers independent of the wire format.
    return { ...frame, code: data.error?.code, message: data.error?.message || frame.message, data: data.result };
  }

  return { requestId: header.requestId, send, cancel, receive };
}
