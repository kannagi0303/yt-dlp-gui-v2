export const LIBRARY_KEY = 'extensionMusicLibrary';
export const emptyLibrary = { tracks: [], settings: { volume: 1, shuffle: false, repeat: 'off' } };

export async function readLibrary() {
  return (await chrome.storage.local.get(LIBRARY_KEY))[LIBRARY_KEY] ?? emptyLibrary;
}

export function watchLibrary(callback) {
  const listener = (changes, area) => {
    if (area === 'local' && changes[LIBRARY_KEY]) callback(changes[LIBRARY_KEY].newValue ?? emptyLibrary);
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}

export async function musicCommand(operation, data = {}) {
  const result = await chrome.runtime.sendMessage({ type: 'EXTENSION_MUSIC', operation, ...data });
  if (!result?.ok) throw Error('Music operation failed');
  return result.data;
}

export function originalMusicUrl(value) {
  if (typeof value !== 'string' || value.length > 8192 || /[\s\\]/.test(value.trim())) return '';
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
        /(^|\.)googlevideo\.com$/i.test(url.hostname) ||
        [...url.searchParams.keys()].some(key => /^(?:sig|signature|lsig|token|pot|access_token|x-amz-.+)$/i.test(key))) return '';
    return value.trim();
  } catch { return ''; }
}

export function musicTrack(data) {
  const url = originalMusicUrl(data?.url);
  if (!url) return null;
  const trim = value => typeof value === 'string' ? value.trim().slice(0, 400) : '';
  return { url, title: trim(data.title), artist: trim(data.artist), thumbnail: originalMusicUrl(data.thumbnail),
    duration: Number.isFinite(data.duration) && data.duration >= 0 ? data.duration : null };
}

export function musicUrlKey(value) {
  const source = originalMusicUrl(value);
  return source ? new URL(source).href : '';
}
