import { ANALYSIS_CACHE_VERSION } from '../shared/analysis-cache.js';
import { t } from '../shared/i18n.js';
import { canReadAll, normalizePlaylistSize, playlistBatchSizes } from '../shared/playlist-settings.js';

function continuation(request, info) {
  const { playlistMode = 'page', playlistSize, playlistTotal, playlistConfirmed } = request;
  if (playlistMode === 'page') return { playlistMode, playlistSize: normalizePlaylistSize(playlistSize) };
  if (playlistMode === 'batch' && playlistBatchSizes(info).includes(playlistSize)) return { playlistMode, playlistSize };
  if (playlistMode === 'all' && canReadAll(info) && playlistTotal === info.playlistCount
      && (playlistTotal <= info.playlistConfirmAbove || playlistConfirmed === true)) {
    return { playlistMode, playlistTotal, playlistConfirmed: playlistConfirmed === true };
  }
  throw Error(t('analysisNotRunning'));
}

// A stop is not end-of-list. Keep the next source position, including when
// an unavailable entry created a gap in the displayed item indices.
export function resumePlaylistAfterStop(data) {
  const group = data['yt-dlp'];
  const last = group?.items?.at(-1)?.playlistIndex;
  if (data.request.playlistScope === 'playlist' && Number.isSafeInteger(last)) {
    const atLimit = last >= group.info.playlistMaxPosition;
    group.info.nextPlaylistStart = atLimit ? null : last + 1;
    if (atLimit) group.info.truncated = true;
    group.info.phase = 'complete';
  }
}

// The Host streams a normal analysis. Keep its frames separate so a child
// plan never replaces the parent URL, selections, gallery or page cursor.
export function playlistOperation(request, saved) {
  const { resolveIndex, previousStartedAt, playlistStart } = request;
  const resolving = resolveIndex !== undefined;
  if (!resolving && playlistStart == null) return null;
  const parent = saved?.data;
  const source = parent?.['yt-dlp'];
  const item = source?.items?.[resolveIndex];
  if (parent?.request?.schemaVersion !== ANALYSIS_CACHE_VERSION ||
      parent.request.startedAt !== previousStartedAt || parent.request.playlistScope !== 'playlist' ||
      parent.request.status === 'analyzing' || request.retryBackend ||
      (resolving ? !Number.isSafeInteger(resolveIndex) || !item?.url ||
        !['basic', 'failed'].includes(item.resolution) || playlistStart != null
        : !Number.isSafeInteger(playlistStart) || playlistStart <= 1 ||
          playlistStart !== source?.info?.nextPlaylistStart)) throw Error(t('analysisNotRunning'));

  const data = structuredClone(parent);
  const group = data['yt-dlp'];
  const scope = resolving ? 'current' : 'playlist';
  const native = { action: 'analyzeIndexedSources', standardAdd: true, toolsChosen: true,
    analysisTools: ['y'], sourceTabId: request.sourceTabId, scopeChoice: scope, playlistScope: scope,
    url: resolving ? item.url : parent.request.url,
    ...(resolving ? { resolvePlaylistItem: true } : { playlistStart, ...continuation(request, source.info) }) };
  data.request.updatedAt = Math.max(Date.now(), data.request.updatedAt + 1);
  if (resolving) {
    group.items[resolveIndex].resolution = 'resolving';
    let settle;
    const done = new Promise(resolve => { settle = resolve; });
    function fail(message) {
      group.items[resolveIndex] = { ...item, resolution: 'failed', resolutionError: message || t('playlistResolveFailed') };
      settle();
    }
    return { data, native, done, fail, merge(child, complete) {
      if (!complete) return;
      const result = child['yt-dlp'];
      const full = result.items[0];
      if (result.status !== 'found' || result.items.length !== 1 || !full?.formats?.length) {
        return fail(result.info.message || child.request.message);
      }
      group.items[resolveIndex] = { ...item, ...full, id: item.id || full.id, url: item.url,
        playlistIndex: item.playlistIndex, playlistCount: item.playlistCount,
        resolution: 'resolved', resolutionError: '' };
      settle();
    } };
  }

  const known = new Set(source.items.map(entry => entry.url));
  data.request.status = group.status = 'analyzing';
  data.request.playlistStart = playlistStart;
  data.request.playlistMode = native.playlistMode;
  group.info.phase = 'readingPlaylist';
  delete group.info.message;
  delete group.info.warning;
  delete group.info.repeatedPage;
  const last = source.items.at(-1)?.playlistIndex || 0;
  let processed = 0;
  const pending = [];
  let advanced = false;
  return { data, native, merge(child, complete) {
    const page = child['yt-dlp'];
    // Each row is visited once. Hold any repeated prefix until a new URL
    // proves that the page advances, then preserve intentional repeats.
    while (processed < page.items.length) {
      const row = page.items[processed++];
      if (!row || row.playlistIndex <= last) continue;
      if (!advanced && known.has(row.url)) { pending.push(row); continue; }
      if (!advanced) {
        group.items.push(...pending);
        pending.length = 0;
        advanced = true;
      }
      group.items.push(row);
      group.info.nextPlaylistStart = row.playlistIndex + 1;
    }
    if (page.info.playlistCount != null && native.playlistMode !== 'all')
      group.info.playlistCount = page.info.playlistCount;
    if (!complete) return;
    const repeated = pending.length > 0;
    const failed = ['failed','unavailable','unsupported','interrupted'].includes(page.status);
    data.request.status = failed ? 'partial' : 'completed';
    group.status = 'found';
    const next = page.info.nextPlaylistStart;
    group.info = { ...group.info, ...page.info, repeatedPage: repeated, phase: 'complete',
      itemCount: group.items.length,
      warning: failed ? page.info.message || child.request.message || t('nativeAnalysisFailed') : page.info.warning,
      playlistCount: failed ? source.info.playlistCount : page.info.playlistCount,
      nextPlaylistStart: repeated ? null : next > playlistStart ? next :
        failed ? group.info.nextPlaylistStart : null };
  } };
}
