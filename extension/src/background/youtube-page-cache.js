import { capturePagePreview } from '../shared/capture-page-preview.js';
import { operationTraceId, recordDiagnostic } from '../shared/operation-diagnostics.js';
import { pageCacheUrl } from '../shared/page-cache-key.js';
import { readPageDataAcceleration } from '../shared/page-data-settings.js';
import { youtubeFastResult } from '../shared/youtube-fast-result.js';
import { youtubePageVideoId } from '../shared/youtube-page-thumbnail.js';
import { captureYouTubePlayerData, playerPagePreview } from '../shared/youtube-player-data.js';

// Worker memory only. Cache the sanitized page projection, never the Host
// settings, raw player response, user selection or a download URL.
const pages = new Map();
const TTL = 30_000;
const MAX_TABS = 12;
const RETRY_DELAYS = [0, 120, 300, 600, 1000];

export function forgetYouTubePage(tabId) {
  const entry = pages.get(tabId);
  if (!entry) return;
  pages.delete(tabId);
  clearTimeout(entry.expiry);
  entry.abort.abort();
  entry.show(null);
}

export function clearYouTubePages() {
  for (const id of pages.keys()) forgetYouTubePage(id);
}

export async function within(promise, ms, fallback) {
  let timer;
  try {
    return await Promise.race([promise, new Promise(resolve => {
      timer = setTimeout(() => resolve(fallback), ms);
    })]);
  } finally { clearTimeout(timer); }
}

function delay(ms, signal) {
  return new Promise(resolve => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    const timer = setTimeout(finish, ms);
    signal.addEventListener('abort', finish, { once: true });
  });
}

async function capture(entry, tabId, url) {
  const { signal } = entry.abort;
  const started = performance.now();
  let preview = null;
  let reason = 'not-ready';
  for (const wait of RETRY_DELAYS) {
    if (wait && !signal.aborted) await delay(wait, signal);
    if (signal.aborted) return { reason: 'superseded' };
    const remaining = 2600 - (performance.now() - started);
    if (remaining <= 0) break;
    const attempt = await within(captureYouTubePlayerData(tabId, url), remaining, { reason: 'capture-timeout' });
    if (signal.aborted) return { reason: 'superseded' };
    if (attempt.data) {
      const next = playerPagePreview(attempt.data, url);
      if (next) {
        if (preview?.thumbnailUrl && !next.thumbnailUrl) {
          next.thumbnailUrl = preview.thumbnailUrl;
          next.thumbnailCandidates = preview.thumbnailCandidates;
        }
        preview = next;
      }
      if (preview?.title && preview.thumbnailUrl) entry.show(preview);
    }
    const result = attempt.data ? youtubeFastResult(attempt.data, url) : attempt;
    reason = result.reason;
    if (!result.retryable || wait === RETRY_DELAYS.at(-1)) {
      if (result.item && !result.item.thumbnail && preview?.thumbnailUrl) result.item.thumbnail = preview.thumbnailUrl;
      return { item: result.item, preview, reason, source: attempt.data ? attempt.reason : undefined };
    }
    recordDiagnostic('page.retry', { traceId: entry.traceId, phase: reason, elapsedMs: performance.now() - started });
  }
  return { preview, reason };
}

function start(tabId, url, traceId) {
  forgetYouTubePage(tabId);
  if (pages.size >= MAX_TABS) forgetYouTubePage(pages.keys().next().value);
  const entry = { key: pageCacheUrl(url), traceId, abort: new AbortController() };
  pages.set(tabId, entry);
  entry.preview = new Promise(resolve => { entry.show = resolve; });
  const started = performance.now();
  entry.result = capture(entry, tabId, url).catch(() => ({ reason: 'invalid-player-data' })).then(result => {
    if (entry.abort.signal.aborted) {
      entry.show(null);
      return { reason: 'superseded' };
    }
    entry.show(result.preview);
    // Early preview subscribers may have received a title before the duration.
    // Later subscribers should receive the final player metadata.
    entry.preview = Promise.resolve(result.preview);
    entry.ready = true;
    // A temporary failure must never suppress a subsequent explicit analysis.
    if (result.item) {
      entry.expiresAt = performance.now() + TTL;
      entry.expiry = setTimeout(() => forgetYouTubePage(tabId), TTL);
    } else pages.delete(tabId);
    recordDiagnostic('page.capture', { traceId, phase: result.reason,
      status: result.item ? result.source : 'unavailable', itemCount: result.item?.formats.length,
      elapsedMs: performance.now() - started });
    return result;
  });
  return entry;
}

function acquire(tabId, url, traceId, phase) {
  const previous = pages.get(tabId);
  const reuse = previous?.key === pageCacheUrl(url) && (!previous.ready || previous.expiresAt > performance.now());
  recordDiagnostic('page.cache', { traceId, phase, parentTraceId: reuse ? previous.traceId : undefined,
    status: reuse ? (previous.ready ? 'hit' : 'joined') : 'miss' });
  return reuse ? previous : start(tabId, url, traceId);
}

export function readYouTubePage(tabId, url, traceId) {
  return acquire(tabId, url, traceId, 'analysis').result;
}

export async function previewYouTubePage({ sourceTabId: tabId, url }) {
  if (!Number.isInteger(tabId) || !youtubePageVideoId(url)) return null;
  const traceId = operationTraceId();
  const enabled = await readPageDataAcceleration().catch(() => false);
  const tab = await chrome.tabs.get(tabId);
  if (pageCacheUrl(tab.url) !== pageCacheUrl(url)) return null;
  const entry = enabled ? acquire(tabId, url, traceId, 'preview') : null;
  const preview = await entry?.preview;
  if (entry?.abort.signal.aborted) return null;
  if (preview?.title && preview.thumbnailUrl) return preview;
  // Preserve the normal DOM fallback for ads, live streams and disabled acceleration.
  const dom = await within(capturePagePreview(tabId), 900, null).catch(() => null);
  if (!dom || pageCacheUrl(dom.url) !== pageCacheUrl(url)) return preview;
  if (!preview) return dom;
  return { ...dom, ...preview, title: preview.title || dom.title,
    thumbnailUrl: preview.thumbnailUrl || dom.thumbnailUrl, creator: preview.creator || dom.creator };
}
