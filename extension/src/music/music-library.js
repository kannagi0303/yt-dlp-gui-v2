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

// Store a playable single-video URL for new YouTube tracks. Apply the same
// identity to legacy rows without rewriting the user's existing playlist.
export function musicSourceUrl(value) {
  const source = originalMusicUrl(value);
  if (!source) return '';
  const url = new URL(source);
  const host = url.hostname.toLowerCase();
  const path = url.pathname.split('/');
  const id = host === 'youtu.be' ? path[1]
    : (host === 'youtube.com' || host.endsWith('.youtube.com'))
      ? path[1] === 'watch' ? url.searchParams.get('v')
        : ['shorts', 'live', 'embed'].includes(path[1]) ? path[2] : null
      : null;
  return id && /^[\w-]{11}$/.test(id) ? 'https://www.youtube.com/watch?v=' + id : source;
}

export function musicUrlKey(value) {
  const source = musicSourceUrl(value);
  return source ? new URL(source).href : '';
}
