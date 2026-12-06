import { t } from '../shared/i18n.js';
import { operationTraceId, recordDiagnostic, diagnosticJournal } from '../shared/operation-diagnostics.js';
import { galleryPostGroups } from '../shared/gallery-post-groups.js';
import { pageCacheUrl } from '../shared/page-cache-key.js';
import { ANALYSIS_CACHE_VERSION, analysisKeys, preferFreshAnalysisResponse } from '../shared/analysis-cache.js';
import { installTimelineBrowsePort } from './gallery-timeline-port.js';
import { albumGalleryMedia, isValidGalleryMedia } from '../album/album-data.js';
import { createMatcher } from '../matcher/url-matcher.js';
import { withExtractorRecognition } from './native-extractor-recognition.js';
import { installDependencyToolPort } from './dependency-tool-port.js';
import { publishToolStatus } from './analysis-tool-status.js';
import { NATIVE_HOST_HELP_URL, isNativeHostMissingError } from '../shared/native-host-errors.js';
import { hostProtocolFrom, protocolSupports, withClientProtocol } from '../shared/native-protocol.js';
import { siteDomainFromUrl } from '../shared/site-domain.js';
import { createBrowserDownloadJobs } from './browser-download-jobs.js';
import { nativeDownloadProgress } from './native-download-progress.js';
import { clearAdmittedNormalCompletions, commitNormalItemCompletion, committedNormalItemPath } from '../shared/normal-item-completion.js';
import { commitGalleryItemCompletion, committedGalleryItemFolder, markGalleryItemPending } from '../shared/gallery-item-completion.js';
import { createTimelineReader } from './gallery-timeline-reader.js';
import { analysisFrameToolNames, retryAnalysisDocument, mergedAnalysisStatus } from './analysis-retry.js';
import { createTabDocumentResetState } from './tab-document-reset.js';
import { NATIVE_HOST as HOST } from '../shared/native-host.js';
const readTimeline = createTimelineReader(withBrowserCookies);
installTimelineBrowsePort(readTimeline);
const browserDownloads = createBrowserDownloadJobs({ readTimeline });

installDependencyToolPort(HOST, publishToolStatus);
const TASK_EVENT = 'YT_DLP_GUI_TASK_EVENT';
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
const matcherReady = fetch(chrome.runtime.getURL('resources/extractor-index.json'))
  .then(response => {
    if (!response.ok) throw new Error(t('matcherIndexLoadFailed'));
    return response.json();
  })
  .then(createMatcher);
matcherReady.catch(() => {});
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
      const matcher = await matcherReady;
      known = matcher.classify(url).kind === 'known';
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
  const ports = new Set();
  for (const key of new Set([...activeAnalyses.keys(), ...analysisWrites.keys(), ...analysisSnapshots.keys()])) {
    if (!isTabAnalysisKey(key, tabId)
        || (keepPageUrl !== null && belongsToPage(key, keepPageUrl))) continue;
    retiredAnalyses.add(key);
    activeAnalyses.delete(key);
    analysisSnapshots.delete(key);
  }
  for (const [key, port] of analysisPorts) {
    if (!isTabAnalysisKey(key, tabId)
        || (keepPageUrl !== null && belongsToPage(key, keepPageUrl))) continue;
    retiredAnalyses.add(key);
    activeAnalyses.delete(key);
    analysisPorts.delete(key);
    ports.add(port);
  }
  // A dual-backend analysis shares one host: cancel/disconnect that port once.
  for (const port of ports) {
    try { port.postMessage({ action: 'cancelAnalysis' }); } catch {}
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
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  const documentChanged = Boolean(changeInfo.url);
  const reloading = changeInfo.status === 'loading';
  let reset = null;
  if (reloading || documentChanged) {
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
    const prepared = await prepareBrowserCookies(await withExtractorRecognition({ ...request, traceId }, matcherReady));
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
let nativePort = null;
let activeTask = { state: 'idle' };
let taskWrite = null;
let pendingTaskSnapshot = null;
let downloadQueue = [];
let completedOutputPaths = [];
const activeAnalyses = new Map();
const analysisPorts = new Map();

// One document, one analysis job, one cached JSON. Tool groups are properties
// of the result, not independent native requests or independent cache entries.
function analysisStorageKey(request) {
  const keys = analysisKeys(request);
  if (!keys) throw new Error(t('sourceTabMissing'));
  return keys.unified;
}

const analysisWrites = new Map();
const analysisSnapshots = new Map();
const retiredAnalyses = new Set();
function publishAnalysis(key, response) {
  if (retiredAnalyses.has(key)) return;
  const snapshot = structuredClone(response);
  analysisSnapshots.set(key, snapshot);
  chrome.runtime.sendMessage({ type: ANALYSIS_EVENT, key, response: snapshot }).catch(() => {});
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
  if (!running && response?.ok && response.data?.request?.status === 'analyzing') {
    const interrupted = structuredClone(response);
    interrupted.data.request.status = 'interrupted';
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

async function startAnalysis(request) {
  await tabDocumentResets.wait(request.sourceTabId);
  const pageRevision = tabDocumentResets.revision(request.sourceTabId);
  const requireCurrentPage = () => {
    if (!tabDocumentResets.isCurrent(request.sourceTabId, pageRevision)) throw new Error(t('analysisStoppedStatus'));
  };
  const key = analysisStorageKey(request);
  const existing = activeAnalyses.get(key);
  if (existing) return { ok: true, message: t('analysisAlreadyRunning'), data: structuredClone(existing) };
  // User intent can restrict analyzers, never force a URL match. V2 retains
  // matching/Force ownership; legacy routing fields are still stripped.
  const old = analysisSnapshots.get(key) || (await chrome.storage.session.get(key))[key];
  requireCurrentPage();
  if (request.retryBackend && old?.ok && old.data?.request?.schemaVersion === ANALYSIS_CACHE_VERSION) {
    const name = toolName(request.retryBackend);
    if (name && ((!['failed', 'interrupted'].includes(old.data[name]?.status))
        || (request.retryStartedAt != null && request.retryStartedAt !== old.data.request.startedAt))) {
      return { ok: true, data: structuredClone(old) }; // Refresh stale UI; never relabel a successful tool as failed.
    }
  }
  const startedAt = Math.max(Date.now(), Number(old?.data?.request?.startedAt || 0) + 1);
  const response = { ok: true, message: t('analysisStarted'),
    data: retryAnalysisDocument(request, old, startedAt) || analysisDocument(request, startedAt) };
  const { backend: _legacyBackend, backends: _legacyBackends, retryBackend: _retryBackend,
    retryStartedAt: _retryStartedAt, ...withoutRouting } = request;
  const prepared = await withBrowserCookies(withoutRouting);
  requireCurrentPage();
  const concurrent = activeAnalyses.get(key);
  if (concurrent) return { ok: true, message: t('analysisAlreadyRunning'), data: structuredClone(concurrent) };
  recordDiagnostic('analysis.start', { traceId: prepared.traceId, backend: request.retryBackend });
  response.data.request.traceId = prepared.traceId;
  retiredAnalyses.delete(key);
  activeAnalyses.set(key, response);
  const requireOwnership = () => {
    requireCurrentPage();
    if (activeAnalyses.get(key) !== response) throw new Error(t('analysisStoppedStatus'));
  };
  let port;
  const interrupt = async failure => {
    if (activeAnalyses.get(key) !== response) return;
    response.data.request.status = 'interrupted';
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
    publishAnalysis(key, response);
    if (!activeAnalyses.has(key) && tabDocumentResets.isCurrent(request.sourceTabId, pageRevision)) {
      void setActionState(request.sourceTabId, analysisState(response.data), analysisItemCount(response.data)).catch(reportActionStateError);
    }
  };
  try {
    publishAnalysis(key, response);
    void setActionState(request.sourceTabId, 'analyzing').catch(reportActionStateError);
    requireOwnership();
    port = chrome.runtime.connectNative(HOST);
    analysisPorts.set(key, port);
    let pendingNativeEvents = Promise.resolve();
    port.onMessage.addListener(nativeResponse => {
      pendingNativeEvents = pendingNativeEvents.then(async () => {
        if (activeAnalyses.get(key) !== response) return;
        const data = nativeResponse?.data;
        if (['phase', 'started', 'backendResult', 'result', 'complete', 'error'].includes(data?.event) || !nativeResponse?.ok) {
          recordDiagnostic('analysis.frame', { traceId: prepared.traceId, backend: data?.backend, phase: data?.phase, status: nativeResponse?.ok ? data?.event : 'failed', itemCount: data?.itemCount });
        }
        const complete = acceptNativeAnalysisFrame(response.data, nativeResponse);
        response.data.request.updatedAt = Math.max(Date.now(), response.data.request.updatedAt + 1);
        if (complete) {
          recordDiagnostic('analysis.finish', { traceId: prepared.traceId, elapsedMs: Date.now() - startedAt, status: response.data.request.status, itemCount: analysisItemCount(response.data) });
          response.data.request.cachedAt = Date.now();
          activeAnalyses.delete(key);
          analysisPorts.delete(key);
        }
        publishAnalysis(key, response);
        if (tabDocumentResets.isCurrent(request.sourceTabId, pageRevision) &&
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
      recordDiagnostic('analysis.disconnect', { traceId: prepared.traceId, elapsedMs: Math.max(0, Date.now() - startedAt) });
      await interrupt(failure).catch(reportActionStateError);
    });
    port.postMessage(prepared);
    return { ok: true, message: t('analysisStarted'), data: structuredClone(response) };
  } catch (error) {
    await interrupt(nativeConnectionFailure(error.message, 'analysisStartFailed')).catch(reportActionStateError);
    throw error;
  }
}

async function cancelAnalysis(request) {
  const key = analysisStorageKey(request);
  const port = analysisPorts.get(key);
  const current = activeAnalyses.get(key);
  if (!current) return { ok: false, message: t('analysisNotRunning') };
  current.data.request.status = 'stopped';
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
  if (port) {
    try { port.postMessage({ action: 'cancelAnalysis' }); }
    catch { try { port.disconnect(); } catch {} }
  }
  publishAnalysis(key, current);
  if (!activeAnalyses.has(key)) void setActionState(request.sourceTabId, analysisState(current.data),
    analysisItemCount(current.data)).catch(reportActionStateError);
  return { ok: true, message: t('analysisStoppedStatus'), data: structuredClone(current) };
}

// Publish current memory state immediately. Storage is a recovery snapshot,
// not an acknowledgement gate for Native progress or terminal frames.
function saveTaskSnapshot(snapshot) {
  pendingTaskSnapshot = snapshot;
  if (!taskWrite) {
    taskWrite = Promise.resolve().then(async () => {
      while (pendingTaskSnapshot) {
        const pending = pendingTaskSnapshot;
        pendingTaskSnapshot = null;
        try { await chrome.storage.session.set({ activeTask: pending }); }
        catch (error) {
          recordDiagnostic('download.snapshot', { traceId: pending.traceId, status: 'write-failed' });
          reportActionStateError(error);
        }
      }
      taskWrite = null;
    });
  }
  return taskWrite;
}

function publishTask(next) {
  if (next.state && next.state !== activeTask.state) recordDiagnostic('download.state', { traceId: activeTask.traceId, status: next.state });
  const snapshot = activeTask = { ...activeTask, ...next, revision: (activeTask.revision || 0) + 1 };
  chrome.runtime.sendMessage({ type: TASK_EVENT, task: snapshot }).catch(() => {});
  return saveTaskSnapshot(snapshot);
}

async function failTask(failure) {
  const detail = typeof failure === 'string' ? { message: failure } : failure;
  const { id, sourceTabId } = activeTask;
  const port = nativePort;
  const outputPaths = [...completedOutputPaths];
  nativePort = null;
  downloadQueue = [];
  completedOutputPaths = [];
  if (port) { try { port.disconnect(); } catch {} }
  void publishTask({ state: 'failed', ...detail, ...(outputPaths.length ? {
    outputPaths, outputPath: outputPaths.at(-1),
  } : {}), finishedAt: Date.now() });
  if (activeTask.id === id) void setActionState(sourceTabId, 'failed').catch(reportActionStateError);
}

async function finishStoppedTask(taskId, dialogDismissed = false) {
  if (activeTask.id !== taskId || !['running', 'stopping'].includes(activeTask.state)) return;
  nativePort = null;
  downloadQueue = [];
  const outputPaths = [...completedOutputPaths];
  completedOutputPaths = [];
  void publishTask({
    state: 'stopped',
    dialogDismissed,
    outputPath: outputPaths.at(-1) || '',
    outputPaths,
    message: t('downloadStopped'),
    finishedAt: Date.now(),
  });
  if (activeTask.id === taskId) void setActionState(activeTask.sourceTabId, 'analyzed', activeTask.itemCount).catch(reportActionStateError);
}

async function cancelDownload() {
  if (!['running', 'stopping'].includes(activeTask.state)) {
    return { ok: false, message: t('downloadNotRunning') };
  }
  if (activeTask.state === 'running') {
    const taskId = activeTask.id;
    downloadQueue = [];
    const alreadyStopping = Boolean(activeTask.itemStoppingKey);
    void publishTask({ state: 'stopping', message: t('downloadStopping') });
    // Update memory synchronously, send cancellation immediately; do not
    // wait for Chrome storage before asking the Host to stop.
    if (nativePort) {
      const port = nativePort;
      try {
        if (!alreadyStopping) port.postMessage({ action: 'cancelDownload' });
      } catch {
        await failTask(t('nativeDownloadFailed'));
      }
    } else {
      await finishStoppedTask(taskId);
    }
  }
  return { ok: true, message: t('downloadStopping'), data: { task: activeTask } };
}

// One active Native port; a row stop must not cancel the remaining batch.
async function changeDownloadItem(request) {
  const key = request.sourceItemKey;
  if (activeTask.id !== request.taskId || activeTask.state !== 'running'
      || typeof key !== 'string'
      || !activeTask.queuedSourceItemKeys?.includes(key)) {
    return { ok: false, message: t('downloadItemChanged') };
  }
  if (request.operation === 'stop' && key === activeTask.currentSourceItemKey) {
    if (activeTask.itemStoppingKey === key) return { ok: true, data: { task: activeTask } };
    void publishTask({ itemStoppingKey: key });
    // If preparing is still awaiting storage, runNextDownload handles the
    // stop before starting the process. Do not clear the remaining queue.
    if (nativePort) {
      try { nativePort.postMessage({ action: 'cancelDownload' }); }
      catch { await failTask(t('nativeDownloadFailed')); }
    }
  } else if (request.operation === 'remove' && key !== activeTask.currentSourceItemKey) {
    const index = downloadQueue.findIndex(job => job.sourceItemKey === key);
    if (index < 0) return { ok: false, message: t('downloadItemChanged') };
    downloadQueue.splice(index, 1);
    const itemCount = activeTask.itemCount - 1;
    void publishTask({ itemCount,
      queuedSourceItemKeys: activeTask.queuedSourceItemKeys.filter(value => value !== key),
      percent: batchPercent(activeTask.completedItems, activeTask.stoppedItems, activeTask.itemPercent, itemCount),
    });
  } else return { ok: false, message: t('downloadItemChanged') };
  return { ok: true, data: { task: activeTask } };
}

function batchPercent(completed, stopped, itemPercent, count) {
  return Math.min(100, ((completed + (stopped || 0) + (itemPercent || 0) / 100) / Math.max(1, count)) * 100);
}

async function finishDownloadBatch(taskId, next = {}) {
  if (activeTask.id !== taskId || !['running', 'stopping'].includes(activeTask.state)) return;
  nativePort = null;
  const outputPaths = [...completedOutputPaths];
  completedOutputPaths = [];
  const stopped = Boolean(next.stoppedItems ?? activeTask.stoppedItems);
  void publishTask({ ...next, state: stopped ? 'stopped' : 'completed',
    percent: stopped ? (next.percent ?? activeTask.percent) : 100,
    outputPath: outputPaths.at(-1) || '', outputPaths,
    itemPercent: stopped ? 0 : 100,
    currentSourceItemKey: null, currentSourceItemIndex: null,
    itemStoppingKey: null, queuedSourceItemKeys: [],
    message: t(stopped ? 'downloadStopped' : 'downloadCompleted'), finishedAt: Date.now(),
  });
  if (activeTask.id === taskId) void setActionState(activeTask.sourceTabId,
    stopped ? 'analyzed' : 'completed', stopped ? activeTask.itemCount : activeTask.completedItems).catch(reportActionStateError);
}

function recordNormalCompletion(request, data) {
  const records = commitNormalItemCompletion(activeTask, request, data);
  if (request.action === 'download' && request.backend !== 'g' && !request.exportKind) {
    recordDiagnostic('download.item-commit', { traceId: request.traceId,
      status: records !== activeTask.normalItemCompletions ? 'recorded' : 'missing-record' });
  }
  return records;
}

function galleryResultAfterCommit(request, data) {
  if (request.backend !== 'g' || data.event !== 'complete' || typeof data.galleryFolder !== 'string') {
    return activeTask.galleryItemCompletions;
  }
  return commitGalleryItemCompletion(activeTask, request, request.sourceItemKey, request.timelineRange, {
    archive: request.archiveMode === 'zip',
    ...(request.archiveMode === 'zip' ? { archivePath: data.outputPath } : {}),
    mediaCount: Number.isInteger(data.galleryMediaCount) ? data.galleryMediaCount : null,
    postCount: Number.isInteger(data.galleryPostCount) ? data.galleryPostCount : null,
    folder: data.galleryFolder,
    date: activeTask.galleryFeedback?.date || '',
  });
}

async function advanceDownloadItem(taskId, request, data, stopped = false) {
  if (activeTask.id !== taskId || activeTask.state !== 'running') return;
  nativePort = null;
  const key = request.sourceItemKey;
  if (!stopped && data.outputPath) completedOutputPaths.push(data.outputPath);
  const completedItems = activeTask.completedItems + (stopped ? 0 : 1);
  const stoppedItems = (activeTask.stoppedItems || 0) + (stopped ? 1 : 0);
  const next = { completedItems, stoppedItems,
    normalItemCompletions: stopped ? activeTask.normalItemCompletions : recordNormalCompletion(request, data),
    galleryItemCompletions: stopped ? activeTask.galleryItemCompletions : galleryResultAfterCommit(request, data),
    completedSourceItemKeys: !stopped && key && !request.exportKind
      ? [...activeTask.completedSourceItemKeys, key] : activeTask.completedSourceItemKeys,
    stoppedSourceItemKeys: stopped && key && !data.dialogDismissed
      ? [...(activeTask.stoppedSourceItemKeys || []), key] : (activeTask.stoppedSourceItemKeys || []),
    queuedSourceItemKeys: activeTask.queuedSourceItemKeys.filter(value => value !== key),
    percent: batchPercent(completedItems, stoppedItems, 0, activeTask.itemCount),
    outputPaths: [...completedOutputPaths],
    itemStoppingKey: null, itemPercent: 0, streamProgress: {},
    currentSourceItemKey: null, currentSourceItemIndex: null,
    dialogDismissed: Boolean(data.dialogDismissed),
  };
  if (!downloadQueue.length) { await finishDownloadBatch(taskId, next); return; }
  void publishTask(next);
  if (activeTask.id === taskId && activeTask.state === 'running') {
    try { await runNextDownload(taskId); }
    catch (error) {
      if (activeTask.id === taskId && ['running', 'stopping'].includes(activeTask.state)) {
        await failTask(nativeConnectionFailure(error.message, 'nativeConnectFailed'));
      }
    }
  }
}

async function runNextDownload(taskId) {
  if (activeTask.id !== taskId || activeTask.state !== 'running') return;
  const request = downloadQueue.shift();
  if (!request) { await finishDownloadBatch(taskId); return; }

  const itemIndex = activeTask.itemCount - downloadQueue.length;
  void publishTask({
    title: request.title || request.url,
    traceId: request.traceId,
    url: request.url,
    itemIndex,
    currentSourceItemIndex: request.sourceItemIndex,
    currentSourceItemKey: request.sourceItemKey,
    exportKind: request.exportKind || '',
    downloaded: '',
    total: '',
    speed: '',
    eta: '',
    itemPercent: 0,
    streamProgress: {}, galleryFeedback: null,
    message: t('downloadPreparing'),
  });

  // A cancellation can arrive before the first item's admission finishes.
  if (activeTask.id !== taskId || activeTask.state !== 'running') return;
  if (request.sourceItemKey && activeTask.itemStoppingKey === request.sourceItemKey) {
    await advanceDownloadItem(taskId, request, {}, true);
    return;
  }
  const port = chrome.runtime.connectNative(HOST);
  nativePort = port;
  // Preserve Native Host message order even when storage/badge updates await
  // asynchronously. A disconnect is processed after preceding terminal frames.
  let nativeEvents = Promise.resolve();
  const enqueueNativeEvent = handler => {
    nativeEvents = nativeEvents.then(handler).catch(async error => {
      recordDiagnostic('download.frame-handler', { traceId: request.traceId, status: 'failed' });
      if (activeTask.id === taskId && (nativePort === port || nativePort === null)
          && ['running', 'stopping'].includes(activeTask.state)) {
        await failTask(String(error?.message || error || t('nativeDownloadFailed'))).catch(reportActionStateError);
      }
    });
  };
  let sawProgress = false;
  port.onMessage.addListener(response => {
    if (activeTask.id !== taskId || nativePort !== port) return;
    const event = response?.data?.event;
    if (!response?.ok || event === 'started' || event === 'complete' || event === 'stopped'
        || (event === 'progress' && !sawProgress)) {
      recordDiagnostic('download.frame', { traceId: request.traceId, status: response?.ok ? event : 'failed' });
    }
    if (event === 'progress') sawProgress = true;
    enqueueNativeEvent(async () => {
      if (activeTask.id !== taskId || nativePort !== port) return;
      if (!response?.ok) {
        // Cancellation is not proof of a stopped job: partial delivery can
        // fail after some files have committed. Preserve the actual error.
        await failTask(response?.message || t('nativeDownloadFailed'));
        return;
      }
      const data = response.data || {};
      const host = hostProtocolFrom(data);
      if (host.advertised) void publishTask({ host });
      if (activeTask.id !== taskId || nativePort !== port) return;
      if (data.event === 'stopped') {
        if (activeTask.state === 'running' && activeTask.itemStoppingKey === request.sourceItemKey) {
          await advanceDownloadItem(taskId, request, data, true);
        } else await finishStoppedTask(taskId, Boolean(data.dialogDismissed));
        return;
      }
      if (activeTask.state === 'stopping') {
        // Global stop: a terminal commit wins over cancellation for that item.
        if (data.event !== 'complete') return;
        nativePort = null;
        if (data.outputPath) completedOutputPaths.push(data.outputPath);
        const completedItems = activeTask.completedItems + 1;
        const next = { completedItems,
          normalItemCompletions: recordNormalCompletion(request, data),
          galleryItemCompletions: galleryResultAfterCommit(request, data),
          completedSourceItemKeys: request.sourceItemKey && !request.exportKind
            ? [...activeTask.completedSourceItemKeys, request.sourceItemKey] : activeTask.completedSourceItemKeys,
        };
        if (completedItems === activeTask.itemCount) {
          // The final item committed before cancellation took effect.
          await finishDownloadBatch(taskId, next);
        } else {
          void publishTask(next);
          await finishStoppedTask(taskId);
        }
        return;
      }
      if (data.event === 'progress') {
        if (activeTask.itemStoppingKey) return;
        if (request.backend === 'g' && Number.isInteger(data.galleryMediaCount) && data.galleryMediaCount >= 0) {
          void publishTask({ galleryFeedback: { mediaCount: data.galleryMediaCount,
            postCount: Number.isInteger(data.galleryPostCount) ? data.galleryPostCount : null, date: data.galleryDate || '' } });
          return;
        }
        const { itemPercent, streamProgress } = nativeDownloadProgress(data, request, activeTask.streamProgress, activeTask.itemPercent);
        const percent = batchPercent(activeTask.completedItems, activeTask.stoppedItems, itemPercent, activeTask.itemCount);
        void publishTask({
          state: 'running', percent, itemPercent, streamProgress,
          downloaded: data.downloaded || '', total: data.total || '',
          speed: data.speed || '', eta: data.eta || '', message: t('downloading'),
        });
      } else if (data.event === 'complete') {
        await advanceDownloadItem(taskId, request, data);
      }
    });
  });
  port.onDisconnect.addListener(() => {
    const error = chrome.runtime.lastError?.message;
    recordDiagnostic('download.disconnect', { traceId: request.traceId, status: error ? 'error' : 'closed' });
    enqueueNativeEvent(async () => {
      if (activeTask.id !== taskId || nativePort !== port) return;
      if (['running', 'stopping'].includes(activeTask.state)) {
        await failTask(nativeConnectionFailure(error, 'nativeDisconnected'));
      }
    });
  });
  port.postMessage(request);
}

async function restoreActiveTask() {
  if (activeTask.id != null) return;
  const saved = (await chrome.storage.session.get('activeTask')).activeTask;
  // Concurrent startup/status requests must not replace an already admitted job.
  if (activeTask.id != null || !saved?.id) return;
  activeTask = saved;
  if (['running', 'stopping'].includes(saved.state)) {
    void publishTask({ state: 'failed', message: t('nativeDisconnected'), finishedAt: Date.now() });
  }
}

async function startDownloadBatch(requests) {
  await restoreActiveTask();
  if (['running', 'stopping'].includes(activeTask.state)) {
    return { ok: false, message: t('downloadAlreadyRunning') };
  }
  if (!Array.isArray(requests) || !requests.length
      || requests.some(request => !['download', 'exportTrack'].includes(request?.action) || !request.url)
      || requests.some(request => request.action === 'exportTrack') && (requests.length !== 1 || !['video', 'audio', 'subtitle'].includes(requests[0].exportKind))) {
    return { ok: false, message: t('downloadListInvalid') };
  }

  const prepared = [];
  for (const request of requests) prepared.push(await withBrowserCookies(request));
  // Cookie collection yields. Another request may have claimed the only
  // Native download slot in the meantime; never replace its port or queue.
  if (['running', 'stopping'].includes(activeTask.state)) {
    return { ok: false, message: t('downloadAlreadyRunning') };
  }
  const taskId = crypto.randomUUID();
  const first = prepared[0];
  const normalItemCompletions = clearAdmittedNormalCompletions(activeTask, prepared);
  const galleryItemCompletions = prepared.reduce((records, request) => request.backend === 'g'
    ? markGalleryItemPending(records, request, request.sourceItemKey, request.archiveMode === 'zip') : records,
  activeTask.galleryItemCompletions || {});
  activeTask = {
    id: taskId,
    state: 'running',
    exportKind: first.exportKind || '',
    normalItemCompletions,
    title: first.title || first.url,
    url: first.url,
    sourcePageUrl: first.sourcePageUrl || first.url,
    sourceTabId: first.sourceTabId,
    sourceAnalysisStartedAt: first.sourceAnalysisStartedAt,
    itemCount: prepared.length,
    itemIndex: 1,
    completedItems: 0,
    stoppedItems: 0,
    stoppedSourceItemKeys: [],
    itemStoppingKey: null,
    completedSourceItemKeys: [], galleryItemCompletions,
    queuedSourceItemKeys: prepared.map(request => request.sourceItemKey).filter(Boolean),
    currentSourceItemIndex: first.sourceItemIndex,
    currentSourceItemKey: first.sourceItemKey,
    itemPercent: 0,
    streamProgress: {}, galleryFeedback: null,
    percent: 0,
    downloaded: '',
    total: '',
    speed: '',
    eta: '',
    message: t('downloadPreparing'),
    startedAt: Date.now(),
  };
  downloadQueue = prepared;
  completedOutputPaths = [];
  try {
    await publishTask(activeTask);
    if (activeTask.id === taskId && activeTask.state === 'running') {
      void setActionState(activeTask.sourceTabId, 'downloading').catch(reportActionStateError);
      await runNextDownload(taskId);
    }
    return { ok: true, message: t('downloadStarted'), data: { task: activeTask } };
  } catch (error) {
    const failure = nativeConnectionFailure(error.message, 'nativeConnectFailed');
    if (activeTask.id === taskId && ['running', 'stopping'].includes(activeTask.state)) {
      await failTask(failure);
    }
    return { ok: false, ...failure };
  }
}

async function startDownload(request) {
  return startDownloadBatch([request]);
}

async function itemOutputAction(request, sender, sendResponse) {
  if (sender.id !== chrome.runtime.id || sender.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL('popup.html')
      || !['prepare', 'file', 'folder'].includes(request.operation)) {
    return sendResponse({ ok: false, message: t('downloadItemChanged') });
  }
  await restoreActiveTask();
  const gallery = typeof request.sourceItemKey === 'string' && request.sourceItemKey.startsWith('g:');
  const path = gallery
    ? (request.operation === 'folder'
      ? committedGalleryItemFolder(activeTask, request.taskId, request.sourceItemKey, request.archive === true) : null)
    : committedNormalItemPath(activeTask, request.taskId, request.sourceItemKey);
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
  if (message?.type === 'EXTENSION_MUSIC') {
    queueMusicCommand(message).then(data => sendResponse({ ok: true, data }),
      () => sendResponse({ ok: false }));
    return true;
  }
  if (message?.type === 'YT_DLP_GUI_TOOL_STATUS' && _sender?.url?.split(/[?#]/, 1)[0] === chrome.runtime.getURL('options.html')) {
    publishToolStatus(message.data).then(() => sendResponse({ ok: true })).catch(error => sendResponse({ ok: false, message: error.message }));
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
    YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS: () => browserDownloads.status(),
    YT_DLP_GUI_BROWSER_DOWNLOAD_STOP: () => browserDownloads.stop(),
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
  if (message?.type === 'YT_DLP_GUI_ANALYSIS_SNAPSHOT') {
    analysisSnapshot(message.request).then(sendResponse)
      .catch(error => sendResponse({ ok: false, message: String(error?.message || error) }));
    return true;
  }
  if (message?.type === 'YT_DLP_GUI_TASK_STATUS') {
    restoreActiveTask().then(() => {
      sendResponse({ ok: true, data: { task: activeTask } });
    }).catch(error => sendResponse({ ok: false, message: String(error?.message || error) }));
    return true;
  }
  if (message?.type !== 'YT_DLP_GUI_NATIVE_REQUEST') return false;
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
    changeDownloadItem(message.request).then(sendResponse)
      .catch(error => sendResponse({ ok: false, message: error.message || t('downloadStopFailed') }));
    return true;
  }
  if (message.request?.action === 'cancelDownload') {
    cancelDownload().then(sendResponse)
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
    startDownload(message.request).then(sendResponse).catch(error => {
      // The request may have failed before owning a task. Do not touch the
      // globally active port from this outer request handler.
      sendResponse({ ok: false, ...nativeConnectionFailure(error.message, 'nativeConnectFailed') });
    });
    return true;
  }
  if (message.request?.action === 'downloadBatch') {
    startDownloadBatch(message.request.requests).then(sendResponse).catch(error => {
      // The request may have failed before owning a task. Do not touch the
      // globally active port from this outer request handler.
      sendResponse({ ok: false, ...nativeConnectionFailure(error.message, 'nativeConnectFailed') });
    });
    return true;
  }
  withBrowserCookies(message.request).then(request => oneShotNativeRequest(request, sendResponse))
    .catch(() => sendResponse({ ok: false, message: t('cookieReadFailed') }));
  return true;
});
import { queueMusicCommand } from './music-commands.js';
