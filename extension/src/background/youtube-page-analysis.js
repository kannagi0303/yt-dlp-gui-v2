import { readPageDataAcceleration } from '../shared/page-data-settings.js';
import { youtubePageVideoId } from '../shared/youtube-page-thumbnail.js';
import { readYouTubePage, within } from './youtube-page-cache.js';
import { recordDiagnostic } from '../shared/operation-diagnostics.js';
import { solvePageFormats } from './format-solver';
import { ensureToolStatus } from './analysis-tool-status.js';
import { pageDownloadScope } from '../shared/media-download-options.js';

export function youtubePageRoute(request) {
  if (!youtubePageVideoId(request.url)) return null;
  if (request.action !== 'analyzeIndexedSources' || !request.standardAdd
      || !request.analysisTools?.includes('y')) return 'other-action';
  if (request.retryBackend) return 'backend-retry';
  if (request.musicOnly) return 'music';
  if (request.resolveIndex != null) return 'playlist-item';
  if (request.playlistMode || request.playlistScope !== 'current') return 'playlist';
  const url = new URL(request.url);
  if (url.protocol !== 'https:') return 'unsupported-scheme';
  if (request.scopeChoice === 'current') return 'page';
  if (request.scopeChoice !== 'auto') return 'scope-prompt';
  if (!url.searchParams.has('list')) return 'page';
  // Only unambiguous watch URLs can bypass the native standard-add planner.
  if (url.pathname !== '/watch' || !['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(url.hostname)
      || url.port || url.username || url.password || !pageDownloadScope(request.url).selectable
      || url.searchParams.getAll('v').length !== 1 || url.searchParams.getAll('list').length !== 1
      || !/^[\w-]+$/.test(url.searchParams.get('list')) || !/[?&]list=[\w-]+(?:&|$)/.test(url.search)
      || !/[?&]v=[\w-]{11}(?:&|$)/.test(url.search)) return 'scope-prompt';
  return 'mixed';
}

async function pageResult({ sourceTabId, url }, route, traceId, finish, timings) {
  async function measure(key, run) {
    const start = performance.now();
    try { return await run(); }
    finally { timings[key] = performance.now() - start; }
  }
  const policy = await measure('hostSettingsMs', () => within(ensureToolStatus(), 3000, 'timeout'));
  if (policy === 'timeout') return finish('host-timeout');
  if (!policy) return finish('settings-error');
  if (!policy.y) return finish('tool-unavailable');
  if (route === 'mixed') {
    if (policy.youtubeVideoPlaylistMode === 'ignore') return finish('native-scope');
    if (policy.youtubeVideoPlaylistMode === 'ask') {
      // Keep in sync with tools::classify_youtube_playlist. The Host still owns playlist limits.
      const list = new URL(url).searchParams.get('list');
      const risk = policy.youtubeHighRiskPlaylistPrompt && /^(?:RD|UULP|UUSH|LL$|FL|OLAK5UY)/i.test(list);
      return finish('scope-prompt', { host: policy.host, prompt: { kind: 'videoOrPlaylist', risk } });
    }
  }
  if (policy.forceAnalysis) return finish('force-analysis');
  if (policy.info.chapterMode !== 'off') return finish('chapter-mode');
  const enabled = await measure('preferenceMs', () => readPageDataAcceleration().catch(() => null));
  if (!enabled) return finish(enabled === false ? 'disabled' : 'preference-error');
  const { item, reason } = await measure('pageWaitMs', () => readYouTubePage(sourceTabId, url, traceId));
  if (!item) return finish(reason);

  const defaults = await measure('solverMs', () => within(
    solvePageFormats(item.formats).catch(() => null), 3000, 'timeout'));
  if (defaults === 'timeout') return finish('solver-timeout');
  if (!defaults) return finish('solver-error');
  return finish(reason, {
    host: policy.host,
    info: { itemCount: 1, phase: 'complete', ...policy.info },
    item: { ...item, ...defaults },
  });
}

export async function tryPageAnalysis(request, route, traceId) {
  const started = performance.now();
  const timings = {};
  const finish = (phase, page = null) => {
    recordDiagnostic('page.analysis', { traceId, phase, status: page?.prompt ? 'prompt' : page ? 'success' : 'fallback',
      elapsedMs: performance.now() - started, itemCount: page?.item?.formats.length, ...timings });
    return page;
  };
  try {
    return await pageResult(request, route, traceId, finish, timings);
  } catch { return finish('unexpected-error'); }
}
