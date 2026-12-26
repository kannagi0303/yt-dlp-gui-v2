import { youtubePageVideoId } from './youtube-page-thumbnail.js';

// A watch page follows the video even when autoplay changes its list or index.
// Keep unknown sites' query and fragment intact: either can identify the media.
export function downloadSourceKey(value) {
  let url;
  try { url = new URL(value); } catch { return ''; }
  if (!['http:', 'https:'].includes(url.protocol)) return '';
  if (/(^|\.)youtube\.com$/.test(url.hostname)) {
    const id = youtubePageVideoId(url);
    if (id) return 'yt:' + id;
    const list = url.searchParams.get('list');
    if (list && url.pathname === '/playlist') return 'yt-list:' + list;
  } else if (/^(?:www\.)?youtu\.be$/.test(url.hostname)) {
    const id = url.pathname.match(/^\/([\w-]{11})\/?$/)?.[1];
    if (id) return 'yt:' + id;
  }
  return url.href;
}

// Reserve each actual media URL independently of its originating tab, playlist
// index or export format. A mixed post can legitimately have both backends.
export function downloadItemKey(request) {
  const key = downloadSourceKey(request?.url);
  return key && request.backend === 'g' ? 'g:' + key : key;
}
