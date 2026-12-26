import { t } from '../shared/i18n.js';
import { publishToolStatus } from './analysis-tool-status.js';
import { hostSupports, withClientProtocol } from '../shared/native-protocol.js';
import { SETTINGS_PORT, SETTINGS_DUPLEX, isSettingsRequest, settingsError } from '../shared/settings-protocol.js';

const timeoutMs = 30_000;

export function installSharedSettingsPort(host, oneShot) {
  let session;
  chrome.runtime.onConnect.addListener(page => {
    if (page.name !== SETTINGS_PORT || page.sender?.id !== chrome.runtime.id
        || page.sender.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL('options.html')) return;
    session ??= createSession(host, oneShot, () => { session = undefined; });
    session.attach(page);
  });
  // The updater must be able to replace the watched executable. Never
  // interrupt an in-flight settings transaction in a sibling page.
  return () => session?.releaseForUpdate() ?? true;
}

// One subscription per Background. Page lifetimes and request IDs are independent.
function createSession(host, oneShot, release) {
  const pages = new Set();
  const pending = new Map();
  let native, snapshot, startupTimer;

  function detach(page) {
    if (!pages.delete(page)) return;
    for (const [id, entry] of pending) {
      if (entry.page === page) {
        clearTimeout(entry.timer);
        pending.delete(id);
      }
    }
    if (pages.size) return;
    clearTimeout(startupTimer);
    native?.disconnect();
    release();
  }

  function send(page, message) {
    try { page.postMessage(message); } catch { detach(page); }
  }

  function close(message, retry = true) {
    for (const page of pages) {
      send(page, { type: 'error', message: message || t('nativeDisconnected'), retry });
      detach(page);
      page.disconnect();
    }
  }

  function publish(data, origin) {
    clearTimeout(startupTimer);
    if (data.downloadDirectory && data.downloadDirectory !== snapshot?.data.downloadDirectory) {
      void chrome.storage.local.set({ v2DownloadDirectory: data.downloadDirectory }).catch(console.warn);
    }
    void publishToolStatus(data).catch(console.warn);
    snapshot = { type: 'snapshot', data, watchUnavailable: !native };
    for (const page of pages) if (page !== origin) send(page, snapshot);
  }

  function reply(response) {
    const pendingRequest = pending.get(response.requestId);
    if (!pendingRequest) return;
    clearTimeout(pendingRequest.timer);
    pending.delete(response.requestId);
    const { page, requestId } = pendingRequest;
    send(page, { ...response, requestId });
  }

  function request(page, message) {
    if (!pages.has(page)) return;
    if (!snapshot || !isSettingsRequest(message)) {
      send(page, settingsError(message?.requestId, 'invalid_request', t('hostRejected')));
      return;
    }
    // Scope even identical client request IDs to their originating page.
    const requestId = crypto.randomUUID();
    const timer = setTimeout(() => reply(settingsError(requestId, 'timeout', t('nativeNoData'))), timeoutMs);
    pending.set(requestId, { page, requestId: message.requestId, timer });
    try {
      if (native && hostSupports(snapshot.data, SETTINGS_DUPLEX)) {
        native.postMessage({ ...message, requestId });
        return;
      }
      // Older Hosts only support a read-only watch. Never retry writes on disconnect.
      const legacy = message.method === 'settings.get' ? { action: 'getSharedSettings' }
        : { action: 'updateSharedSettings', settings: message.params.settings };
      oneShot(withClientProtocol(legacy), response => {
        if (!response?.ok) {
          reply(settingsError(requestId, 'host_rejected', response?.message || t('hostRejected')));
          return;
        }
        if (!native && pages.size) publish(response.data, pending.get(requestId)?.page);
        reply({ type: 'response', version: 1, requestId, result: response.data });
      });
    } catch (error) {
      reply(settingsError(requestId, 'send_failed', error.message));
    }
  }

  function receive(response) {
    if (!pages.size) return;
    if (response?.data?.type === 'response') {
      // Even if the original page closed, its committed changes are shared.
      if (response.ok && response.data.result) {
        publish(response.data.result, pending.get(response.data.requestId)?.page);
      }
      reply(response.data);
    } else if (response?.ok && response.data) {
      publish(response.data);
    } else if (!snapshot && /action is not supported/i.test(response?.message)) {
      native.disconnect();
      native = undefined;
      oneShot(withClientProtocol({ action: 'getSharedSettings' }), result => {
        if (result?.ok) publish(result.data);
        else close(result?.message);
      });
    } else close(response?.message);
  }

  function attach(page) {
    pages.add(page);
    page.onDisconnect.addListener(() => detach(page));
    page.onMessage.addListener(message => request(page, message));
    if (snapshot) return send(page, snapshot);
    if (pages.size > 1) return;
    startupTimer = setTimeout(() => close(t('nativeNoData')), timeoutMs);
    try {
      native = chrome.runtime.connectNative(host);
      native.onMessage.addListener(receive);
      native.onDisconnect.addListener(() => {
        const error = chrome.runtime.lastError?.message;
        if (native) close(error);
      });
      native.postMessage(withClientProtocol({ action: 'watchSharedSettings' }));
    } catch (error) { close(error.message); }
  }

  function releaseForUpdate() {
    if (pending.size) return false;
    close(t('applicationUpdateInProgress'), false);
    return true;
  }

  return { attach, releaseForUpdate };
}
