import { resolvePopupDownloadChoice, popupDownloadSelectionKey } from '../popup/popup-download-choice.js';
import { createNativeDownloads } from './native-downloads.js';
import { t } from '../shared/i18n.js';
import { playlistOperation, resumePlaylistAfterStop } from './playlist-operation.js';
import { youtubePageRoute, tryPageAnalysis } from './youtube-page-analysis.js';
import { clearYouTubePages, forgetYouTubePage, previewYouTubePage } from './youtube-page-cache.js';
import { PAGE_DATA_ACCELERATION_KEY } from '../shared/page-data-settings.js';
import { operationTraceId, recordDiagnostic, diagnosticJournal } from '../shared/operation-diagnostics.js';
import { galleryPostGroups } from '../shared/gallery-post-groups.js';
import { pageCacheUrl } from '../shared/page-cache-key.js';
import { ANALYSIS_CACHE_VERSION, analysisKeys, preferFreshAnalysisResponse } from '../shared/analysis-cache.js';
import { installTimelineBrowsePort } from './gallery-timeline-port.js';
import { albumGalleryMedia, isValidGalleryMedia } from '../album/album-data.js';
import { recognizeUrl } from './recognition';
import { withExtractorRecognition } from './native-extractor-recognition.js';
import { installDependencyToolPort } from './dependency-tool-port.js';
import { installSharedSettingsPort } from './shared-settings-port.js';
import { createTaskStream } from './task-stream.js';
import { ensureToolStatus, publishToolStatus } from './analysis-tool-status.js';
import { NATIVE_HOST_HELP_URL, isNativeHostMissingError } from '../shared/native-host-errors.js';
import { hostProtocolFrom, protocolSupports, withClientProtocol } from '../shared/native-protocol.js';
import { siteDomainFromUrl } from '../shared/site-domain.js';
import { createBrowserDownloadJobs } from './browser-download-jobs.js';
import { createTimelineReader } from './gallery-timeline-reader.js';
import { analysisFrameToolNames, retryAnalysisDocument, mergedAnalysisStatus } from './analysis-retry.js';
import { createTabDocumentResetState } from './tab-document-reset.js';
import { NATIVE_HOST as HOST } from '../shared/native-host.js';
const readTimeline = createTimelineReader(withBrowserCookies);
installTimelineBrowsePort(readTimeline);
const browserDownloads = createBrowserDownloadJobs({ readTimeline });

installDependencyToolPort(HOST, publishToolStatus);
const releaseSettingsForUpdate = installSharedSettingsPort(HOST, oneShotNativeRequest);

const ANALYSIS_EVENT = 'YT_DLP_GUI_ANALYSIS_EVENT';
const ENABLED_ICONS = { 16: '/icons/app-enabled-16.png', 32: '/icons/app-enabled-32.png' };
const GRAY_ICONS = { 16: '/icons/app-disabled-16.png', 32: '/icons/app-disabled-32.png' };
const actionUpdates = new Map();
const ACTION_STATES = {
  analyzing: { badge: '', color: '#1f5fbf', label: t('analyzingFormats') },
  analyzed: { badge: '', color: '#1f5fbf', label: t('formatsAnalyzed') },
  downloading: { badge: '', color: '#287a47', label: t('downloading') },
  completed: { badge: '', color: '#287a47', label: t('downloadCompleted') },
  failed: { badge: '!', color: '#a83a3a', label: t('operationFailed') },
};

function badgeCount(value) {
  const count = Math.max(0, Math.floor(Number(value) || 0));
  return count > 99 ? '99+' : count ? String(count) : '';
}
function nativeConnectionFailure(message, fallbackKey) {
  const detail = String(message || '');
  if (isNativeHostMissingError(detail)) {
    return {
      code: 'nativeHostUnavailable',
      message: t('nativeHostUnavailable'),
      helpUrl: NATIVE_HOST_HELP_URL,
    };
  }
  return { message: detail || t(fallbackKey) };
}

function reportActionStateError(error) {
  if (String(error?.message || error).includes('No tab with id')) return;
  console.error('[toolbar-state]', error);
}

function queueActionUpdate(tabId, update) {
  const previous = actionUpdates.get(tabId) || Promise.resolve();
  const operation = previous.catch(() => {}).then(update);
  actionUpdates.set(tabId, operation);
  const release = () => {
    if (actionUpdates.get(tabId) === operation) actionUpdates.delete(tabId);
  };
  operation.then(release, release);
  return operation;
}

async function renderActionForTab(tabId) {
  const { url } = await chrome.tabs.get(tabId);
  let eligible = false;
  let known = false;
  try {
    const parsed = new URL(url);
    if (['http:', 'https:'].includes(parsed.protocol) && parsed.hostname) {
      eligible = true;
      const { result } = await recognizeUrl(url);
      known = result.kind === 'known';
    }
  } catch {}
  const key = `actionState:tab:${tabId}`;
  const stored = eligible ? await chrome.storage.session.get(key) : {};
  const savedState = stored[key];
  const operation = typeof savedState === 'string' ? savedState : savedState?.operation;
  const state = ACTION_STATES[operation];
  const badge = operation === 'analyzed' || operation === 'completed'
    ? badgeCount(savedState?.count)
    : state?.badge || '';
  await chrome.action.setIcon({ tabId, path: known ? ENABLED_ICONS : GRAY_ICONS });
  await chrome.action.setBadgeText({ tabId, text: eligible ? badge : '' });
  if (state) await chrome.action.setBadgeBackgroundColor({ tabId, color: state.color });
  await chrome.action.setTitle({
    tabId,
    title: eligible
      ? state?.label || (known ? t('supportedTitle') : t('genericTitle'))
      : t('unsupportedTitle'),
  });
  await (eligible ? chrome.action.enable(tabId) : chrome.action.disable(tabId));
}

function updateActionForTab(tabId) {
  return queueActionUpdate(tabId, () => renderActionForTab(tabId));
}

function clearActionState(tabId) {
  return queueActionUpdate(tabId, () => chrome.storage.session.remove(`actionState:tab:${tabId}`));
}

async function setActionState(tabId, state, count = 0) {
  if (!Number.isInteger(tabId)) return;
  const key = `actionState:tab:${tabId}`;
  await queueActionUpdate(tabId, async () => {
    await chrome.storage.session.set({ [key]: { operation: state, count } });
    await renderActionForTab(tabId);
  });
}

function tabScopedStoragePrefixes(tabId) {
  return ['analysis', 'choices', 'selection', 'galleryModes', 'galleryRanges', 'removedVideoItems', 'popupRoute'].map(prefix => `${prefix}:tab:${tabId}:`);
}

async function clearLegacyPageState() {
  const legacyKey = key =>
    key === 'analysisCacheIndex' || key.startsWith('analysisResult:v1:')
    || /^(analysis|choices|selection|galleryModes):(current|playlist):/.test(key);
  for (const storage of [chrome.storage.session, chrome.storage.local]) {
    const saved = await storage.get(null);
    const keys = Object.keys(saved).filter(legacyKey);
    if (keys.length) await storage.remove(keys);
  }
}

function isTabAnalysisKey(key, tabId) {
  return key.startsWith(`analysis:tab:${tabId}:`);
}

function belongsToPage(key, pageUrl) {
  return key.endsWith(`:${pageUrl}`) || key.endsWith(`:${pageUrl}:y`)
    || key.endsWith(`:${pageUrl}:g`);
}

// Retire native operations before waiting on their queued session writes.
// Otherwise a late progress frame can recreate an evicted document's cache.
function retireTabAnalyses(tabId, keepPageUrl = null) {
  const ports = new Map();
  for (const key of new Set([...activeAnalyses.keys(), ...analysisWrites.keys(), ...analysisSnapshots.keys()])) {
    if (!isTabAnalysisKey(key, tabId)
        || (keepPageUrl !== null && belongsToPage(key, keepPageUrl))) continue;
    retiredAnalyses.add(key);
    activeAnalyses.delete(key);
    analysisSnapshots.delete(key);
  }
  for (const [key, { port, stream, fail }] of analysisPorts) {
    if (!isTabAnalysisKey(key, tabId)
        || (keepPageUrl !== null && belongsToPage(key, keepPageUrl))) continue;
    retiredAnalyses.add(key);
    activeAnalyses.delete(key);
    analysisPorts.delete(key);
    fail?.(t('analysisStoppedStatus'));
    ports.set(port, stream);
  }
  // A dual-backend analysis shares one host: cancel/disconnect that port once.
  for (const [port, stream] of ports) {
    try { stream.cancel(port); } catch {}
    try { port.disconnect(); } catch {}
  }
}

async function waitTabAnalysisWrites(tabId, keepPageUrl = null) {
  await Promise.all([...analysisWrites].filter(([key]) =>
    isTabAnalysisKey(key, tabId)
      && (keepPageUrl === null || !belongsToPage(key, keepPageUrl)))
    .map(([, pending]) => pending.catch(() => {})));
}

async function clearTabDocumentState(tabId) {
  retireTabAnalyses(tabId);
  await waitTabAnalysisWrites(tabId);
  const prefixes = tabScopedStoragePrefixes(tabId);
  const saved = await chrome.storage.session.get(null);
  const keys = Object.keys(saved).filter(key => prefixes.some(prefix => key.startsWith(prefix)));
  if (keys.length) await chrome.storage.session.remove(keys);
  await clearActionState(tabId);
}

// SPA tracking-query changes keep the same source; a full reload clears all
// document state separately, even when its URL is unchanged.
async function clearOtherTabPageState(tabId, keepPageUrl) {
  retireTabAnalyses(tabId, keepPageUrl);
  await waitTabAnalysisWrites(tabId, keepPageUrl);
  const prefixes = tabScopedStoragePrefixes(tabId);
  const saved = await chrome.storage.session.get(null);
  const keys = Object.keys(saved).filter(key =>
    prefixes.some(prefix => key.startsWith(prefix))
    && !belongsToPage(key, keepPageUrl));
  if (keys.length) {
    await chrome.storage.session.remove(keys);
    await clearActionState(tabId);
  }
}

async function updateActiveAction() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id != null) await updateActionForTab(tab.id);
}

const tabDocumentResets = createTabDocumentResetState();
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[PAGE_DATA_ACCELERATION_KEY]) clearYouTubePages();
});
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  const documentChanged = Boolean(changeInfo.url);
  const reloading = changeInfo.status === 'loading';
  let reset = null;
  if (reloading || documentChanged) {
    forgetYouTubePage(tabId);
    const keepPageUrl = reloading ? null : pageCacheUrl(changeInfo.url);
    // Retire synchronously, before a queued native frame can publish again.
    retireTabAnalyses(tabId, keepPageUrl);
    reset = tabDocumentResets.reset(tabId, () => reloading
      ? clearTabDocumentState(tabId) : clearOtherTabPageState(tabId, keepPageUrl));
    if (reloading) recordDiagnostic('analysis.page-reset', { phase: 'reload' });
  }
  const update = async () => {
    if (reset) await reset;
    if (reloading || changeInfo.url || changeInfo.status === 'complete') {
      await updateActionForTab(tabId);
    }
  };
  update().catch(reportActionStateError);
});
chrome.tabs.onRemoved.addListener(tabId => {
  forgetYouTubePage(tabId);
  retireTabAnalyses(tabId);
  tabDocumentResets.reset(tabId, () => clearTabDocumentState(tabId)).catch(reportActionStateError);
});
chrome.tabs.onActivated.addListener(({ tabId }) => {
  updateActionForTab(tabId).catch(reportActionStateError);
});
chrome.windows?.onFocusChanged?.addListener(() => updateActiveAction().catch(reportActionStateError));
chrome.runtime.onInstalled.addListener(() => {
  clearLegacyPageState().catch(reportActionStateError);
  updateActiveAction().catch(reportActionStateError);
});
chrome.runtime.onStartup.addListener(() => updateActiveAction().catch(reportActionStateError));
updateActiveAction().catch(reportActionStateError);

async function withBrowserCookies(request) {
  const traceId = request.traceId || operationTraceId();
  recordDiagnostic('cookies.start', { traceId });
  try {
    const prepared = await prepareBrowserCookies(await withExtractorRecognition({ ...request, traceId }));
    recordDiagnostic('cookies.resolved', { traceId, cookieCount: prepared.browserCookies?.length || 0 });
    return prepared;
  } catch (error) {
    recordDiagnostic('cookies.failed', { traceId });
    throw error;
  }
}

async function prepareBrowserCookies(request) {
  request = withClientProtocol(request);
  if (!['analyze', 'analyzeSelected', 'analyzeSources', 'analyzeIndexedSources', 'galleryRead', 'download', 'exportTrack', 'saveBrowserCookies'].includes(request?.action)) return request;
  const sourceTabId = Number.isInteger(request.sourceTabId) ? request.sourceTabId : null;
  const [activeTab] = sourceTabId == null
    ? await chrome.tabs.query({ active: true, currentWindow: true }) : [null];
  const tabId = sourceTabId ?? activeTab?.id;
  if (!Number.isInteger(tabId)) throw new Error(t('sourceTabMissing'));
  const sourceTab = activeTab || await chrome.tabs.get(tabId);
  const snapshotUnixMs = Date.now();
  const stores = await chrome.cookies.getAllCookieStores();
  const store = stores.find(value => value.tabIds.includes(tabId));
  if (!store) throw new Error(t('cookieReadFailed'));
  // Save, analysis, album reads and downloads collect the same site snapshot.
  // Do not use URL-filtered subsets or a separate tool-specific Cookie scope.
  const domain = await siteDomainFromUrl(request.url);
  const batches = [await chrome.cookies.getAll({ domain, storeId: store.id })];
  const cookies = [...new Map(batches.flat().map(cookie => [
    `${cookie.domain}\n${cookie.path}\n${cookie.name}`,
    cookie,
  ])).values()];
  return { ...request,
    browserCookieContext: {
      incognito: typeof sourceTab.incognito === 'boolean' ? sourceTab.incognito : null,
      snapshotUnixMs,
    },
    browserCookies: cookies.map(({ domain, hostOnly, path, secure, expirationDate, name, value }) =>
    ({ domain, hostOnly, path, secure, expirationDate, name, value })) };
}
// Keep the running job's view and its completion key in sync even if the Popup closed.
// Only replace a session snapshot belonging to the same tab, document and analysis.
async function refreshDownloadFormats(view, request, { item, selection }) {
  const document = view?.unifiedAnalysis;
  const group = document?.['yt-dlp'];
  const index = request.sourceItemIndex;
  const old = group?.items?.[index];
  if (!old || !document.request.pageAccelerated || document.request.startedAt !== request.sourceAnalysisStartedAt
      || old.id !== item?.id || old.url !== item.url || !item.formats?.length) return;
  const refreshed = { ...item, defaultFileName: old.defaultFileName || old.title,
    formatRefresh: { id: document.request.startedAt, ...selection } };
  group.items[index] = refreshed;
  document.request.pageAccelerated = false;
  document.request.updatedAt = Math.max(Date.now(), document.request.updatedAt + 1);
  const choice = resolvePopupDownloadChoice(refreshed, view.choices?.[index], group.info);
  request.sourceSelectionKey = popupDownloadSelectionKey(refreshed, choice);
  const key = analysisStorageKey({ sourceTabId: request.sourceTabId, url: request.sourcePageUrl });
  const revision = tabDocumentResets.revision(request.sourceTabId);
  const saved = (await chrome.storage.session.get(key))[key];
  const current = (analysisSnapshots.get(key) || saved)?.data?.request;
  if (!tabDocumentResets.isCurrent(request.sourceTabId, revision) || activeAnalyses.has(key)
      || !current?.pageAccelerated || current.startedAt !== document.request.startedAt) return;
  publishAnalysis(key, { ok: true, data: document });
}

const nativeDownloads = createNativeDownloads({
  refreshDownloadFormats,
  withBrowserCookies, setActionState, nativeConnectionFailure, reportActionStateError,
});
const activeAnalyses = new Map();
const analysisPorts = new Map();

// One document, one analysis job, one cached JSON. Tool groups are properties
// of the result, not independent native requests or independent cache entries.
function analysisStorageKey(request) {
  const keys = analysisKeys(request);
  if (!keys) throw new Error(t('sourceTabMissing'));
  return request.musicOnly ? keys.music : keys.unified;
}

const analysisWrites = new Map();
const analysisSnapshots = new Map();
const retiredAnalyses = new Set();
function publishAnalysis(key, response) {
  if (retiredAnalyses.has(key)) return;
  const snapshot = structuredClone(response);
  analysisSnapshots.set(key, snapshot);
  if (!/^analysis:tab:\d+:music:/.test(key)) {
    chrome.runtime.sendMessage({ type: ANALYSIS_EVENT, key, response: snapshot }).catch(() => {});
  }
  if (analysisWrites.has(key)) return;
  const write = Promise.resolve().then(async () => {
    let attempted;
    while (!retiredAnalyses.has(key)) {
      const pending = analysisSnapshots.get(key);
      if (!pending || pending === attempted) break;
      attempted = pending;
      try {
        await chrome.storage.session.set({ [key]: pending });
        if (analysisSnapshots.get(key) === pending) analysisSnapshots.delete(key);
      } catch (error) {
        recordDiagnostic('analysis.snapshot', { traceId: pending.data?.request?.traceId, status: 'write-failed' });
        reportActionStateError(error);
      }
    }
    analysisWrites.delete(key);
  });
  analysisWrites.set(key, write);
}

function emptyTool(status = 'pending') {
  return { status, info: {}, items: [] };
}
function analysisDocument(request, startedAt) {
  return {
    request: { url: request.url, status: 'analyzing', startedAt, updatedAt: startedAt,
      playlistScope: request.playlistScope === 'playlist' ? 'playlist' : 'current',
      itemLimit: request.itemLimit,
      analysisTools: ['analyzeSelected', 'analyzeSources', 'analyzeIndexedSources'].includes(request.action) ? request.analysisTools : ['y', 'g'],
      schemaVersion: ANALYSIS_CACHE_VERSION },
    'yt-dlp': emptyTool(['analyzeSelected', 'analyzeSources', 'analyzeIndexedSources'].includes(request.action) && !request.analysisTools?.includes('y') ? 'disabled' : 'pending'),
    'gallery-dl': emptyTool(['analyzeSelected', 'analyzeSources', 'analyzeIndexedSources'].includes(request.action) && !request.analysisTools?.includes('g') ? 'disabled' : 'pending'),
  };
}
function toolName(backend) {
  return backend === 'y' ? 'yt-dlp' : backend === 'g' ? 'gallery-dl' : null;
}
function analysisItemCount(document) {
  return (document['yt-dlp']?.items?.length || 0)
    + galleryPostGroups(document['gallery-dl']?.items, document.request.url).length;
}
function analysisState(document) {
  if (document.request.status === 'analyzing') return 'analyzing';
  if (analysisItemCount(document)) return 'analyzed';
  return ['failed', 'partial'].includes(document.request.status) ? 'failed' : null;
}

async function resolveAnalysisPrompt(request) {
  const key = analysisStorageKey(request);
  const { data: saved } = await analysisSnapshot(request);
  const previous = saved?.data?.request;
  if (!previous?.prompt || previous.startedAt !== request.startedAt || activeAnalyses.has(key)
      || retiredAnalyses.has(key)) return { ok: false, message: t('analysisNotRunning') };
  const response = structuredClone(saved);
  const state = response.data.request;
  delete state.prompt;
  if (state.status === 'awaitingChoice') state.status = 'stopped';
  if (request.discard) {
    state.status = 'stopped';
    for (const name of ['yt-dlp', 'gallery-dl']) response.data[name] = emptyTool('stopped');
  }
  state.updatedAt = Math.max(Date.now(), state.updatedAt + 1);
  publishAnalysis(key, response);
  return { ok: true, data: response };
}

async function analysisSnapshot(request) {
  await tabDocumentResets.wait(request.sourceTabId);
  const pageRevision = tabDocumentResets.revision(request.sourceTabId);
  const key = analysisStorageKey(request);
  const saved = activeAnalyses.get(key) || analysisSnapshots.get(key) || (await chrome.storage.session.get(key))[key];
  if (!tabDocumentResets.isCurrent(request.sourceTabId, pageRevision)) return { ok: true, data: null };
  const running = activeAnalyses.get(key);
  const response = running || analysisSnapshots.get(key) || saved || null;
  recordDiagnostic('analysis.cache', { traceId: response?.data?.request?.traceId, status: running ? 'running' : saved ? 'hit' : 'miss',
    phase: response ? (protocolSupports(response.data?.request?.host, 'analysis.no-media.v1') ? 'classified' : 'legacy') : undefined });
  if (!running && response?.data?.request?.schemaVersion !== ANALYSIS_CACHE_VERSION) {
    return { ok: true, data: null };
  }
  if (!running && response?.ok && response.data['yt-dlp']?.items.some(item => item?.resolution === 'resolving')) {
    const recovered = structuredClone(response);
    for (const item of recovered.data['yt-dlp'].items) {
      if (item?.resolution === 'resolving') item.resolution = 'basic';
    }
    recovered.data.request.updatedAt++;
    publishAnalysis(key, recovered);
    return { ok: true, data: recovered };
  }
  if (!running && response?.ok && response.data?.request?.status === 'analyzing') {
    const interrupted = structuredClone(response);
    interrupted.data.request.status = 'interrupted';
    resumePlaylistAfterStop(interrupted.data);
    interrupted.data.request.updatedAt = Math.max(Date.now(), Number(interrupted.data.request.updatedAt || 0) + 1);
    for (const tool of ['yt-dlp', 'gallery-dl']) {
      if (['pending', 'analyzing'].includes(interrupted.data[tool]?.status)) {
        interrupted.data[tool].status = 'interrupted';
      }
    }
    publishAnalysis(key, interrupted);
    if (!tabDocumentResets.isCurrent(request.sourceTabId, pageRevision)) return { ok: true, data: null };
    return { ok: true, data: interrupted };
  }
  return { ok: true, data: response };
}

function completeGalleryProbe(group) {
  if (!['found', 'notFound'].includes(group.status)) return;
  for (const item of group.items) {
    if (item?.analysisProbeComplete === false) item.analysisProbeComplete = true;
  }
}

function acceptNativeAnalysisFrame(document, response) {
  const event = response?.data || {};
  // A pre-unified EXE interprets the missing backend as yt-dlp-only. Reject
  // it instead of displaying an incomplete result or waiting indefinitely.
  if (response?.ok && !document.request.routed && event.event !== 'plan') {
    document.request.status = 'failed';
    document.request.message = t('nativeAnalysisUpgradeRequired');
    for (const name of analysisFrameToolNames(document)) {
      if (document[name].status !== 'disabled') {
        document[name].status = 'failed';
        document[name].info.message = document.request.message;
      }
    }
    document.request.status = mergedAnalysisStatus(document, document.request.status);
    return true;
  }
  if (!response?.ok) {
    document.request.status = 'failed';
    document.request.message = !document.request.routed
      && /action is not supported/i.test(response?.message || '')
      ? t('nativeAnalysisUpgradeRequired') : response?.message || t('nativeAnalysisFailed');
    for (const name of analysisFrameToolNames(document)) {
      if (['pending', 'analyzing'].includes(document[name].status)) {
        document[name].status = 'failed';
        document[name].info.message = document.request.message;
      }
    }
    document.request.status = mergedAnalysisStatus(document, document.request.status);
    return true;
  }
  if (event.event === 'plan' && event.result) {
    void publishToolStatus(event.result.request?.toolAvailability).catch(reportActionStateError);
    document.request = { ...document.request, ...event.result.request, routed: true };
    for (const name of analysisFrameToolNames(document)) {
      document[name].status = event.result[name]?.status || 'notMatched';
      document[name].info = { ...(event.result[name]?.info || {}) };
    }
    if (event.protocol) document.request.host = hostProtocolFrom({ protocol: event.protocol });
    recordDiagnostic('analysis.host', { traceId: document.request.traceId,
      status: protocolSupports(document.request.host, 'analysis.no-media.v1') ? 'classified' : 'legacy' });
    return false;
  }
  const name = toolName(event.backend);
  if (name && document[name] && analysisFrameToolNames(document).includes(name)) {
    const group = document[name];
    if (event.event === 'item' && event.item) {
      group.items[event.index ?? group.items.length] = event.item;
      group.status = 'analyzing';
    } else if (event.event === 'backendResult' && event.result) {
      group.status = event.result.status || 'failed';
      recordDiagnostic('analysis.backend-outcome', { traceId: document.request.traceId, backend: event.backend, status: group.status, phase: event.result.info?.reason });
      group.info = { ...group.info, ...(event.result.info || {}) };
      if (name === 'gallery-dl') completeGalleryProbe(group);
    } else if (event.event === 'phase' || event.event === 'started') {
      group.status = 'analyzing';
      group.info = { ...group.info, ...event };
      if (event.protocol) document.request.host = hostProtocolFrom(event);
    }
    if (event.outputDirectory) {
      chrome.storage.local.set({ v2DownloadDirectory: event.outputDirectory }).catch(reportActionStateError);
    }
  }
  if (event.event === 'result' && event.result) {
    document.request = { ...document.request, ...event.result.request };
    for (const name of analysisFrameToolNames(document)) {
      const resultGroup = event.result[name] || {};
      document[name] = { ...document[name], status: resultGroup.status || 'failed',
        info: { ...document[name].info, ...(resultGroup.info || {}) },
        // Keep streamed media. A full Instagram profile can exceed a single
        // Native Messaging response's 1 MiB frame limit.
        items: document[name].items };
      if (name === 'gallery-dl') completeGalleryProbe(document[name]);
      if (document[name].info.outputDirectory) {
        chrome.storage.local.set({ v2DownloadDirectory: document[name].info.outputDirectory })
          .catch(reportActionStateError);
      }
    }
    document.request.status = mergedAnalysisStatus(document, document.request.status);
    return true;
  }
  return false;
}

// Bulk reads and music imports follow the requesting popup's lifetime. Never cancel a
// replacement operation or a download when an older popup disconnects.
chrome.runtime.onConnect.addListener(port => {
  const music = port.name === 'playlist.music';
  if (!music && port.name !== 'playlist.bulk') return;
  const owner = { closed: false };
  let accepted = false;
  port.onMessage.addListener(request => {
    if (accepted || owner.closed) return;
    accepted = true;
    if (music) {
      const { url, sourceTabId, playlistStart, playlistMode, playlistSize, playlistTotal,
        playlistConfirmed, previousStartedAt, fromDownload } = request;
      if (!playlistStart && playlistMode !== 'page') return port.disconnect();
      request = { url, sourceTabId, playlistStart, playlistMode, playlistSize, playlistTotal,
        playlistConfirmed, previousStartedAt, fromDownload, musicOnly: true, action: 'analyzeIndexedSources',
        standardAdd: true, toolsChosen: true, analysisTools: ['y'],
        scopeChoice: 'playlist', playlistScope: 'playlist' };
      owner.notify = response => {
        if (owner.closed) return;
        const document = response.data;
        try {
          port.postMessage(document.request.status === 'analyzing'
            ? { progress: document['yt-dlp'].items.length }
            : { ok: true, data: document });
        } catch { owner.closed = true; }
      };
    }
    if ((!music && (!['batch', 'all'].includes(request?.playlistMode) || !request.playlistStart))
        || request.resolveIndex != null || request.action !== 'analyzeIndexedSources') {
      port.disconnect();
      return;
    }
    port.onDisconnect.addListener(() => {
      owner.closed = true;
      if (analysisKeys(request) && analysisPorts.get(analysisStorageKey(request))?.owner === owner)
        void cancelAnalysis(request).catch(reportActionStateError);
    });
    startAnalysis(request, owner)
      .catch(error => ({ ok: false, message: error.message || t('analysisStartFailed') }))
      .then(reply => { if (!owner.closed && (!music || !reply.ok)) port.postMessage(reply); })
      .catch(reportActionStateError);
  });
});

async function startAnalysis(request, owner = null) {
  if (request.musicOnly && !owner?.notify) throw Error(t('analysisNotRunning'));
  if (!owner && ['batch','all'].includes(request.playlistMode)) throw Error(t('analysisNotRunning'));
  await tabDocumentResets.wait(request.sourceTabId);
  const pageRevision = tabDocumentResets.revision(request.sourceTabId);
  const requireCurrentPage = () => {
    if (owner?.closed || !tabDocumentResets.isCurrent(request.sourceTabId, pageRevision)) throw new Error(t('analysisStoppedStatus'));
  };
  const key = analysisStorageKey(request);
  const existing = activeAnalyses.get(key);
  if (existing && request.musicOnly) throw Error(t('analysisAlreadyRunning'));
  if (existing) return { ok: true, message: t('analysisAlreadyRunning'), data: structuredClone(existing) };
  // User intent can restrict analyzers, never force a URL match. V2 retains
  // matching/Force ownership; legacy routing fields are still stripped.
  const seedKey = request.musicOnly && request.fromDownload ? analysisKeys(request).unified : key;
  const old = analysisSnapshots.get(seedKey) || (await chrome.storage.session.get(seedKey))[seedKey];
  requireCurrentPage();
  if (request.retryBackend && old?.ok && old.data?.request?.schemaVersion === ANALYSIS_CACHE_VERSION) {
    const name = toolName(request.retryBackend);
    if (name && ((!['failed', 'interrupted'].includes(old.data[name]?.status))
        || (request.retryStartedAt != null && request.retryStartedAt !== old.data.request.startedAt))) {
      return { ok: true, data: structuredClone(old) }; // Refresh stale UI; never relabel a successful tool as failed.
    }
  }
  const startedAt = Math.max(Date.now(), Number(old?.data?.request?.startedAt || 0) + 1);
  const operation = playlistOperation(request, old);
  if (request.musicOnly && operation && request.fromDownload) {
    const group = operation.data['yt-dlp'];
    group.items = group.items.map(({ id, url, title, creator, thumbnail, duration, durationMillis, playlistIndex }) =>
      ({ id, url, title, creator, thumbnail, duration, durationMillis, playlistIndex, resolution: 'basic' }));
    operation.data['gallery-dl'] = emptyTool('disabled');
  }
  const incoming = operation ? analysisDocument(operation.native, startedAt)
    : retryAnalysisDocument(request, old, startedAt) || analysisDocument(request, startedAt);
  const response = { ok: true, message: t('analysisStarted'), data: operation?.data ?? incoming };
  const { backend: _legacyBackend, backends: _legacyBackends, retryBackend: _retryBackend,
    retryStartedAt: _retryStartedAt, musicOnly: _musicOnly, fromDownload: _fromDownload, ...withoutRouting } = request;
  const pageRoute = youtubePageRoute(request);
  const tryPage = !operation && (pageRoute === 'page' || pageRoute === 'mixed');
  let prepared = tryPage ? null : await withBrowserCookies(operation?.native ?? withoutRouting);
  requireCurrentPage();
  const concurrent = activeAnalyses.get(key);
  if (concurrent && request.musicOnly) throw Error(t('analysisAlreadyRunning'));
  if (concurrent) return { ok: true, message: t('analysisAlreadyRunning'), data: structuredClone(concurrent) };
  if (operation) {
    const latest = analysisSnapshots.get(seedKey) || (await chrome.storage.session.get(seedKey))[seedKey];
    requireCurrentPage();
    if (activeAnalyses.has(key) || latest?.data?.request?.updatedAt !== old.data.request.updatedAt)
      throw Error(t('analysisAlreadyRunning'));
  }
  const traceId = prepared?.traceId || request.traceId || operationTraceId();
  const publish = () => {
    publishAnalysis(key, response);
    owner?.notify?.(response);
  };
  recordDiagnostic('analysis.start', { traceId, backend: request.retryBackend });
  if (pageRoute && !tryPage) recordDiagnostic('page.analysis', {
    traceId, status: 'skipped', phase: operation ? 'playlist-operation' : pageRoute,
  });
  response.data.request.traceId = traceId;
  retiredAnalyses.delete(key);
  activeAnalyses.set(key, response);
  const requireOwnership = () => {
    requireCurrentPage();
    if (activeAnalyses.get(key) !== response) throw new Error(t('analysisStoppedStatus'));
  };
  let port;
  const interrupt = async failure => {
    if (activeAnalyses.get(key) !== response) return;
    if (operation?.fail) operation.fail(failure.message);
    else {
      response.data.request.status = 'interrupted';
      resumePlaylistAfterStop(response.data);
    }
    response.data.request.updatedAt = Math.max(Date.now(), response.data.request.updatedAt + 1);
    response.data.request.message = failure.message;
    response.helpUrl = failure.helpUrl;
    for (const name of ['yt-dlp', 'gallery-dl']) {
      if (['pending', 'analyzing'].includes(response.data[name].status)) {
        response.data[name].status = 'interrupted';
        response.data[name].info.message = failure.message;
      }
    }
    activeAnalyses.delete(key);
    analysisPorts.delete(key);
    if (port) { try { port.disconnect(); } catch {} }
    publish();
    if (!request.musicOnly && !activeAnalyses.has(key) && tabDocumentResets.isCurrent(request.sourceTabId, pageRevision)) {
      void setActionState(request.sourceTabId, analysisState(response.data), analysisItemCount(response.data)).catch(reportActionStateError);
    }
  };
  try {
    publish();
    if (!request.musicOnly) void setActionState(request.sourceTabId, 'analyzing').catch(reportActionStateError);
    requireOwnership();
    if (tryPage) {
      const page = await tryPageAnalysis(request, pageRoute, traceId);
      requireOwnership();
      if (page?.prompt) {
        const cachedAt = Date.now();
        Object.assign(incoming.request, { status: 'awaitingChoice', prompt: page.prompt, host: page.host,
          standardAdd: true, scopeChoice: 'auto', toolsChosen: !!request.toolsChosen,
          cachedAt, updatedAt: Math.max(cachedAt, startedAt + 1) });
        incoming['yt-dlp'] = emptyTool('disabled');
        incoming['gallery-dl'] = emptyTool('disabled');
        activeAnalyses.delete(key);
        publish();
        void setActionState(request.sourceTabId, null).catch(reportActionStateError);
        recordDiagnostic('analysis.finish', { traceId, elapsedMs: cachedAt - startedAt,
          status: 'awaitingChoice', phase: 'scope-prompt', itemCount: 0 });
        return { ok: true, data: structuredClone(response) };
      }
      if (page) {
        const cachedAt = Date.now();
        Object.assign(incoming.request, { status: 'completed', pageAccelerated: true,
          host: page.host, cachedAt, updatedAt: Math.max(cachedAt, startedAt + 1) });
        incoming['yt-dlp'] = { status: 'found', info: page.info, items: [page.item] };
        incoming['gallery-dl'] = emptyTool('notMatched');
        activeAnalyses.delete(key);
        publish();
        if (page.info.outputDirectory) {
          chrome.storage.local.set({ v2DownloadDirectory: page.info.outputDirectory }).catch(reportActionStateError);
        }
        void setActionState(request.sourceTabId, 'analyzed', 1).catch(reportActionStateError);
        recordDiagnostic('analysis.finish', { traceId, elapsedMs: cachedAt - startedAt,
          status: 'completed', phase: 'page', itemCount: 1 });
        return { ok: true, data: structuredClone(response) };
      }
      prepared = await withBrowserCookies({ ...withoutRouting, traceId });
      requireOwnership();
    }
    const stream = createTaskStream(prepared);
    port = chrome.runtime.connectNative(HOST);
    analysisPorts.set(key, { port, stream, fail: operation?.fail, owner });
    let lastItemPublished = 0;
    let pendingNativeEvents = Promise.resolve();
    port.onMessage.addListener(frame => {
      pendingNativeEvents = pendingNativeEvents.then(async () => {
        if (activeAnalyses.get(key) !== response) return;
        const nativeResponse = stream.receive(frame);
        const data = nativeResponse?.data;
        if (['phase', 'started', 'backendResult', 'result', 'complete', 'error'].includes(data?.event) || !nativeResponse?.ok) {
          recordDiagnostic('analysis.frame', { traceId, backend: data?.backend, phase: data?.phase, status: nativeResponse?.ok ? data?.event : 'failed', itemCount: data?.itemCount });
        }
        const complete = acceptNativeAnalysisFrame(incoming, nativeResponse);
        operation?.merge(incoming, complete);
        if (operation?.done && !complete) return;
        response.data.request.updatedAt = Math.max(Date.now(), response.data.request.updatedAt + 1);
        if (data?.event === 'item' && response.data.request.playlistScope === 'playlist') {
          if (Date.now() - lastItemPublished < 80) return;
          lastItemPublished = Date.now();
        }
        if (complete) {
          recordDiagnostic('analysis.finish', { traceId, elapsedMs: Date.now() - startedAt, status: response.data.request.status, itemCount: analysisItemCount(response.data) });
          response.data.request.cachedAt = Date.now();
          activeAnalyses.delete(key);
          analysisPorts.delete(key);
        }
        publish();
        if (!request.musicOnly && tabDocumentResets.isCurrent(request.sourceTabId, pageRevision) &&
            (activeAnalyses.get(key) === response || (complete && !activeAnalyses.has(key)))) {
          void setActionState(request.sourceTabId, analysisState(response.data), analysisItemCount(response.data)).catch(reportActionStateError);
        }
        if (complete && !nativeResponse?.ok) port.disconnect();
      }).catch(async error => {
        console.error('[analysis-frame]', error);
        await interrupt(nativeConnectionFailure(error.message, 'analysisDisconnected')).catch(reportActionStateError);
      });
      return pendingNativeEvents;
    });
    port.onDisconnect.addListener(async () => {
      // runtime.lastError is only valid during the synchronous callback.
      const error = chrome.runtime.lastError?.message;
      await pendingNativeEvents;
      if (activeAnalyses.get(key) !== response) return;
      const failure = nativeConnectionFailure(error, 'analysisDisconnected');
      recordDiagnostic('analysis.disconnect', { traceId, elapsedMs: Math.max(0, Date.now() - startedAt) });
      await interrupt(failure).catch(reportActionStateError);
    });
    stream.send(port);
    if (operation?.done) {
      await operation.done;
      requireCurrentPage();
    }
    return { ok: true, message: t('analysisStarted'), data: structuredClone(response) };
  } catch (error) {
    await interrupt(nativeConnectionFailure(error.message, 'analysisStartFailed')).catch(reportActionStateError);
    throw error;
  }
}

async function cancelAnalysis(request) {
  const key = analysisStorageKey(request);
  const connection = analysisPorts.get(key);
  const current = activeAnalyses.get(key);
  if (!current) return { ok: false, message: t('analysisNotRunning') };
  if (connection?.fail) connection.fail(t('analysisStoppedStatus'));
  else {
    current.data.request.status = 'stopped';
    resumePlaylistAfterStop(current.data);
  }
  current.data.request.updatedAt = Math.max(Date.now(), current.data.request.updatedAt + 1);
  for (const name of ['yt-dlp', 'gallery-dl']) {
    if (['pending', 'analyzing'].includes(current.data[name].status)) {
      current.data[name].status = 'stopped';
    }
  }
  activeAnalyses.delete(key);
  analysisPorts.delete(key);
  // Do not delay cancellation behind storage/badge I/O, or abandon it if
  // those operations fail. A closed pipe is also a Host cancellation signal.
  if (connection) {
    const { port, stream } = connection;
    try { stream.cancel(port); }
    catch { try { port.disconnect(); } catch {} }
  }
  publishAnalysis(key, current);
  if (!request.musicOnly && !activeAnalyses.has(key)) void setActionState(request.sourceTabId, analysisState(current.data),
    analysisItemCount(current.data)).catch(reportActionStateError);
  return { ok: true, message: t('analysisStoppedStatus'), data: structuredClone(current) };
}

async function itemOutputAction(request, sender, sendResponse) {
  if (sender.id !== chrome.runtime.id || sender.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL('popup.html')
      || !['prepare', 'file', 'folder'].includes(request.operation)) {
    return sendResponse({ ok: false, message: t('downloadItemChanged') });
  }
  const path = await nativeDownloads.outputPath(request);
  if (!path) return sendResponse({ ok: false, message: t('downloadItemChanged') });
  oneShotNativeRequest(withClientProtocol({ action: 'outputFileAction', operation: request.operation, outputPath: path }), sendResponse);
}

function oneShotNativeRequest(request, sendResponse) {
  chrome.runtime.sendNativeMessage(HOST, request, async response => {
    if (chrome.runtime.lastError) {
      if (request.action === 'status') void publishToolStatus(null, true).catch(reportActionStateError);
      sendResponse({ ok: false, message: chrome.runtime.lastError.message });
      return;
    }
    try {
      if (response?.ok && ['status', 'getSharedSettings', 'updateSharedSettings', 'selectDependencyToolPath'].includes(request.action)) {
        // A storage failure must not turn a successful Host transaction into a failed one.
        await publishToolStatus(response.data, request.action === 'status').catch(reportActionStateError);
      } else if (request.action === 'status') {
        void publishToolStatus(null, true).catch(reportActionStateError);
      }
      const directory = response?.data?.outputDirectory || response?.data?.directory;
      if (directory) {
        await chrome.storage.local.set({ v2DownloadDirectory: directory });
      }
      sendResponse(response || { ok: false, message: t('nativeNoData') });
    } catch (error) {
      sendResponse({ ok: false, message: error.message });
    }
  });
}

async function openGalleryAlbum(gallery, autoDownload = null) {
  const media = albumGalleryMedia(gallery);
  if (!isValidGalleryMedia(media)) {
    return { ok: false, message: 'Invalid gallery media.' };
  }
  if (autoDownload != null && !['files', 'zip'].includes(autoDownload)) {
    return { ok: false, message: 'Invalid gallery download mode.' };
  }
  const id = crypto.randomUUID();
  await chrome.storage.session.set({
    [`galleryAlbum:${id}`]: gallery,
    ...(autoDownload ? { [`galleryAutoDownload:${id}`]: autoDownload } : {}),
  });
  await chrome.tabs.create({ url: chrome.runtime.getURL(
    `album.html?id=${id}${autoDownload ? `&download=${autoDownload}` : ''}`,
  ) });
  return { ok: true };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'YT_DLP_GUI_PAGE_RENDER') {
    if (_sender?.id !== chrome.runtime.id || _sender.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL('popup.html')) return false;
    const { traceId, elapsedMs, frameWaitMs, renderMs } = message;
    recordDiagnostic('page.render', { traceId, elapsedMs, frameWaitMs, renderMs });
    sendResponse({ ok: true });
    return false;
  }
  if (message?.type === 'YT_DLP_GUI_PAGE_PREVIEW') {
    if (_sender?.id !== chrome.runtime.id || _sender.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL('popup.html')) return false;
    const tabId = message.request?.sourceTabId;
    const revision = tabDocumentResets.revision(tabId);
    previewYouTubePage(message.request)
      .then(data => sendResponse({ ok: true, data: tabDocumentResets.isCurrent(tabId, revision) ? data : null }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
  if (message?.type === 'YT_DLP_GUI_ENSURE_TOOL_STATUS') {
    ensureToolStatus().then(() => sendResponse({ ok: true }), () => sendResponse({ ok: false }));
    return true;
  }
  if (message?.type === 'EXTENSION_MUSIC') {
    queueMusicCommand(message).then(data => sendResponse({ ok: true, data }),
      () => sendResponse({ ok: false }));
    return true;
  }
  if (message?.type === 'GET_OPERATION_DIAGNOSTICS') {
    diagnosticJournal().then(rows => sendResponse({ ok: true, data: rows })).catch(() => sendResponse({ ok: false, message: 'Diagnostic journal unavailable.' }));
    return true;
  }
  if (message?.type === 'YT_DLP_GUI_TIMELINE_READ') {
    readTimeline(message.request).then(data => sendResponse({ ok: true, data }))
      .catch(error => sendResponse({ ok: false, message: error.message }));
    return true;
  }
  const browserAction = ({
    YT_DLP_GUI_BROWSER_DOWNLOAD_START: () => browserDownloads.start(message),
    YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS: () => browserDownloads.status(message),
    YT_DLP_GUI_BROWSER_DOWNLOAD_STOP: () => browserDownloads.stop(message),
    YT_DLP_GUI_BROWSER_DOWNLOAD_ITEM: () => browserDownloads.changeItem(message),
  })[message?.type];
  if (browserAction) {
    browserAction().then(sendResponse).catch(error => sendResponse({ ok: false, message: String(error?.message || error) }));
    return true;
  }
  if (message?.type === 'YT_DLP_GUI_OPEN_GALLERY') {
    openGalleryAlbum(message.gallery, message.autoDownload).then(sendResponse)
      .catch(error => sendResponse({ ok: false, message: error.message }));
    return true;
  }
  if (message?.type === 'YT_DLP_GUI_RESOLVE_ANALYSIS_PROMPT') {
    resolveAnalysisPrompt(message.request).then(sendResponse)
      .catch(error => sendResponse({ ok: false, message: error.message }));
    return true;
  }
  if (message?.type === 'YT_DLP_GUI_ANALYSIS_SNAPSHOT') {
    analysisSnapshot(message.request).then(sendResponse)
      .catch(error => sendResponse({ ok: false, message: String(error?.message || error) }));
    return true;
  }
  if (message?.type === 'YT_DLP_GUI_TASK_STATUS') {
    nativeDownloads.status(message.sourceUrl).then(data => {
      sendResponse({ ok: true, data });
    }).catch(error => sendResponse({ ok: false, message: String(error?.message || error) }));
    return true;
  }
  if (message?.type !== 'YT_DLP_GUI_NATIVE_REQUEST') return false;
  if (message.request?.action === 'applyAppUpdate'
      && _sender?.url?.split(/[?#]/, 1)[0] === chrome.runtime.getURL('options.html')
      && !releaseSettingsForUpdate()) {
    sendResponse({ ok: false, message: t('sharedSettingsWorking') });
    return false;
  }
  if (message.request?.action === 'itemOutputAction') {
    itemOutputAction(message.request, _sender, sendResponse)
      .catch(error => sendResponse({ ok: false, message: String(error?.message || error) }));
    return true;
  }
  // The Host output action is internal to the committed-item lookup above.
  if (message.request?.action === 'outputFileAction') {
    sendResponse({ ok: false, message: t('downloadItemChanged') });
    return false;
  }
  if (message.request?.action === 'changeDownloadItem') {
    nativeDownloads.changeItem(message.request).then(sendResponse)
      .catch(error => sendResponse({ ok: false, message: error.message || t('downloadStopFailed') }));
    return true;
  }
  if (message.request?.action === 'cancelDownload') {
    nativeDownloads.cancel(message.request.taskId).then(sendResponse)
      .catch(error => sendResponse({ ok: false, message: error.message || t('downloadStopFailed') }));
    return true;
  }
  if (message.request?.action === 'cancelAnalysis') {
    cancelAnalysis(message.request).then(sendResponse)
      .catch(error => sendResponse({ ok: false, message: error.message || t('analysisStopFailed') }));
    return true;
  }
  if (['analyze', 'analyzeSelected', 'analyzeSources', 'analyzeIndexedSources'].includes(message.request?.action)) {
    startAnalysis(message.request).then(sendResponse)
      .catch(error => sendResponse({ ok: false, message: error.message || t('analysisStartFailed') }));
    return true;
  }
  if (['download', 'exportTrack'].includes(message.request?.action)) {
    nativeDownloads.start([message.request], message.downloadView).then(sendResponse).catch(error => {
      sendResponse({ ok: false, ...nativeConnectionFailure(error.message, 'nativeConnectFailed') });
    });
    return true;
  }
  if (message.request?.action === 'downloadBatch') {
    nativeDownloads.start(message.request.requests, message.downloadView).then(sendResponse).catch(error => {
      sendResponse({ ok: false, ...nativeConnectionFailure(error.message, 'nativeConnectFailed') });
    });
    return true;
  }
  withBrowserCookies(message.request).then(request => oneShotNativeRequest(request, sendResponse))
    .catch(() => sendResponse({ ok: false, message: t('cookieReadFailed') }));
  return true;
});
import { queueMusicCommand } from './music-commands.js';
