// Only the extension's initial page and “load more” use this preference.
export const PLAYLIST_SIZE_KEY = 'playlistSize';
export const PLAYLIST_SIZES = [5, 10, 20, 30, 50];
export const DEFAULT_PLAYLIST_SIZE = 10;

export function playlistBatchSizes(info) {
  return [30, 50, 100, 300].filter(size => size <= info.playlistBatchMax);
}

export function canReadAll(info) {
  return info.playlistKind !== 'dynamic' && info.playlistCanReadAll
    && Number.isSafeInteger(info.playlistCount) && info.nextPlaylistStart > 0
    && info.nextPlaylistStart <= info.playlistCount && info.playlistCount <= info.playlistMaxPosition;
}

export function normalizePlaylistSize(value) {
  return PLAYLIST_SIZES.includes(value) ? value : DEFAULT_PLAYLIST_SIZE;
}

export async function readPlaylistSize() {
  const settings = await chrome.storage.local.get(PLAYLIST_SIZE_KEY);
  return normalizePlaylistSize(settings[PLAYLIST_SIZE_KEY]);
}
