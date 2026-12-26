import { CLIENT_PROTOCOL, requestHeader } from './native-protocol.js';

// The extension Port and native capability are versioned independently.
export const SETTINGS_PORT = 'shared-settings-v1';
export const SETTINGS_DUPLEX = 'settings.duplex.v1';
const version = CLIENT_PROTOCOL.wireVersion;

/** @param {'settings.get' | 'settings.update'} method */
export function settingsRequest(method, params = {}) {
  return { ...requestHeader(method), params };
}

function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function isSettingsRequest(value) {
  if (value?.type !== 'request' || value.version !== version ||
      typeof value.requestId !== 'string' || !value.requestId || value.requestId.length > 128 ||
      !record(value.params)) return false;
  return value.method === 'settings.get' ||
    (value.method === 'settings.update' && record(value.params.settings));
}

export function settingsError(requestId, code, message) {
  return { type: 'response', version, requestId, error: { code, message } };
}
