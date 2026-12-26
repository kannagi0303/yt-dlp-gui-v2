import { LIBRARY_KEY, readLibrary, musicSourceUrl, musicTrack, musicUrlKey } from '../music/music-library.js';

let pending = Promise.resolve();
const boundsKey = 'extensionMusicWindowBounds';

function isMusicWindow(window) {
  const url = chrome.runtime.getURL('music.html');
  return window.tabs?.some(tab => tab.url === url || tab.pendingUrl === url);
}

chrome.windows.onBoundsChanged.addListener(window => {
  if (window.type !== 'popup' || window.state !== 'normal') return;
  const { left, top, width, height } = window;
  if (![left, top, width, height].every(Number.isInteger)) return;
  chrome.windows.get(window.id, { populate: true }).then(current => {
    if (isMusicWindow(current)) return chrome.storage.local.set({ [boundsKey]: { left, top, width, height } });
  }).catch(() => {});
});

export function queueMusicCommand(message) {
  const result = pending.then(() => execute(message));
  pending = result.catch(() => {});
  return result;
}

async function openWindow() {
  const url = chrome.runtime.getURL('music.html');
  const windows = await chrome.windows.getAll({ populate: true, windowTypes: ['normal', 'popup'] });
  const existing = windows.find(window => window.type === 'popup' && isMusicWindow(window));
  if (existing) {
    await chrome.windows.update(existing.id, existing.state === 'minimized'
      ? { state: 'normal', focused: true } : { focused: true });
  } else {
    const saved = (await chrome.storage.local.get(boundsKey))[boundsKey];
    const normal = windows.filter(window => window.type === 'normal' && window.state !== 'minimized');
    const visible = saved && normal.some(window =>
      saved.left + 80 < window.left + window.width && saved.left + saved.width > window.left + 80 &&
      saved.top + 40 < window.top + window.height && saved.top + 40 > window.top);
    await chrome.windows.create({
      url, type: 'popup', width: saved?.width ?? 520, height: saved?.height ?? 760,
      ...(visible ? { left: saved.left, top: saved.top } : {}),
    });
  }
}

async function execute({ operation, tracks: incoming, id, targetId, after, settings, metadata, report }) {
  if (operation === 'open') return openWindow();
  const { tracks, settings: previous } = await readLibrary();
  const library = { tracks, settings: previous };
  let summary;
  switch (operation) {
    case 'append':
    case 'replace': {
      const rows = (Array.isArray(incoming) ? incoming : []).map(musicTrack).filter(Boolean);
      if (!rows.length) throw Error('Empty music list');
      const retained = operation === 'append' ? tracks : [];
      const seen = new Set(retained.map(track => musicUrlKey(track.url)));
      const created = [];
      for (const row of rows) {
        const key = musicUrlKey(row.url);
        if (seen.has(key)) continue;
        seen.add(key);
        created.push({ ...row, url: musicSourceUrl(row.url), id: crypto.randomUUID() });
      }
      if (report && operation === 'append') {
        summary = { added: created.length, duplicates: rows.length - created.length,
          invalid: incoming.length - rows.length };
      }
      if (!created.length) return summary ?? library;
      library.tracks = [...retained, ...created];
      break;
    }
    case 'remove':
      library.tracks = tracks.filter(track => track.id !== id);
      break;
    case 'move': {
      const moved = tracks.find(track => track.id === id);
      if (!moved || id === targetId) return library;
      const reordered = tracks.filter(track => track.id !== id);
      const index = reordered.findIndex(track => track.id === targetId);
      if (index < 0) return library;
      reordered.splice(index + (after === true ? 1 : 0), 0, moved);
      library.tracks = reordered;
      break;
    }
    case 'metadata':
      library.tracks = tracks.map(track => track.id === id
        ? { ...track, ...musicTrack({ ...track, ...metadata, url: track.url }) } : track);
      break;
    case 'settings':
      library.settings = {
        volume: Number.isFinite(settings?.volume) ? Math.min(1, Math.max(0, settings.volume)) : previous.volume,
        shuffle: typeof settings?.shuffle === 'boolean' ? settings.shuffle : previous.shuffle,
        repeat: ['off', 'all', 'one'].includes(settings?.repeat) ? settings.repeat : previous.repeat,
      };
      break;
    default: throw Error('Unknown music operation');
  }
  await chrome.storage.local.set({ [LIBRARY_KEY]: library });
  return summary ?? library;
}
