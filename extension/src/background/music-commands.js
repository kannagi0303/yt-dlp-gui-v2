import { LIBRARY_KEY, readLibrary, musicTrack, musicUrlKey } from '../music/music-library.js';

let pending = Promise.resolve();

export function queueMusicCommand(message) {
  const result = pending.then(() => execute(message));
  pending = result.catch(() => {});
  return result;
}

async function openWindow() {
  const url = chrome.runtime.getURL('music.html');
  const windows = await chrome.windows.getAll({ populate: true, windowTypes: ['popup'] });
  const existing = windows.find(window => window.tabs?.some(tab => tab.url === url || tab.pendingUrl === url));
  if (existing) {
    await chrome.windows.update(existing.id, existing.state === 'minimized'
      ? { state: 'normal', focused: true } : { focused: true });
  } else {
    await chrome.windows.create({ url, type: 'popup', width: 520, height: 760 });
  }
}

async function execute({ operation, tracks: incoming, id, targetId, after, settings, metadata }) {
  if (operation === 'open') return openWindow();
  const { tracks, settings: previous } = await readLibrary();
  const library = { tracks, settings: previous };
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
        created.push({ ...row, id: crypto.randomUUID() });
      }
      if (!created.length) return library;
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
  return library;
}
