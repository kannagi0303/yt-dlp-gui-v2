import { requestRecognition } from '../shared/recognition-client.js';
import { downloadSourceKey } from '../shared/download-identity.js';
import { validateUrl } from '../shared/url-validation.js';
import { builtinSiteIconPath } from '../shared/builtin-site-icons.js';
import { galleryPostGroups, galleryAlbumPayload } from '../shared/gallery-post-groups.js';
import { pageCacheUrl } from '../shared/page-cache-key.js';
import { ANALYSIS_CACHE_VERSION, preferFreshUnifiedAnalysisResponse } from '../shared/analysis-cache.js';
import {
  GALLERY_DOWNLOAD_STORAGE_KEY,
  normalizeGalleryDownloadMode,
  isBrowserGalleryDownload,
  galleryDownloadOrigins,
  galleryNativeRequests,
} from '../shared/gallery-download-mode.js';
import { normalizeRecognitionForAnalysis } from '../shared/analysis-backend-routing.js';
import { analysisIssues, canRetryAnalysis, completeBackendFailure, pendingBackendAnalyses, shouldAcceptBackendUpdate } from '../shared/analysis-state.js';
import {
  buildDownloadRequest,
  pageDownloadScope,
  subtitleChoices,
} from '../shared/media-download-options.js';
import { subtitleTrackKey } from './subtitle-picker-model.js';
import { capturePagePreview } from '../shared/capture-page-preview.js';
import { buildTrackExportRequest } from './popup-track-export.js';
import { popupChoiceItemIdentity, popupDownloadSelectionKey, resolvePopupDownloadChoice, savedChoiceForPopupItem } from './popup-download-choice.js';
import { createPopupPageSource } from './popup-page-source.js';
import { NATIVE_HOST_HELP_URL } from '../shared/native-host-errors.js';
import { t } from '../shared/i18n.js';
import { sitePermissionOrigins } from '../shared/site-domain.js';
import { ensureSitePermissions } from '../shared/site-permission-request.js';
import { popupResultItems, selectedPopupResults, videoItemRemoved } from './popup-result-list.js';
import { ANALYSIS_DETECTION_KEY } from '../shared/analysis-tool-preferences.js';
import { ALBUM_WHEEL_KEY, normalizedAlbumWheelMode } from '../shared/album-preferences.js';
import { rangeForTimeline, timelineRange } from '../shared/gallery-timeline-range.js';
import { optionsSourceUrl } from '../options/options-source.js';

import { galleryItemLocked, galleryOutputRecord, itemOutputRecord, itemTaskState, videoItemLocked } from './popup-view-model.js';
import { DEFAULT_PLAYLIST_SIZE, PLAYLIST_SIZE_KEY, normalizePlaylistSize } from '../shared/playlist-settings.js';

const ANALYSIS_EVENT = 'YT_DLP_GUI_ANALYSIS_EVENT';

function initialState() {
  return {
    analysisView: 'idle',
    recognized: null,
    recognitionPending: true,
    analysis: null,
    unifiedAnalysis: null,
    analysisByBackend: { y: null, g: null },
    analysisErrors: { y: '', g: '' },
    selectionsByBackend: { y: new Set(), g: new Set() },
    knownCountsByBackend: { y: 0, g: 0 },
    busy: false,
    analysisRunning: false,
    analysisStopping: false,
    downloadRunning: false,
    currentTask: { state: 'idle' },
    browserDownloadTask: { state: 'idle' },
    sourceUrl: '',
    sourceSiteName: t('recognizing'),
    sourceSiteIconUrl: '',
    sourcePageTitle: '',
    sourcePageSnapshot: null,
    pageResetRevision: 0,
    sourceTabId: null,
    choices: {},
    removedQueueItems: null,
    playlistScope: 'current',
    playlistSize: DEFAULT_PLAYLIST_SIZE,
    pendingPlaylistIndex: null,
    outputDirectory: '',
    galleryDownloadMode: 'browser-files',
    galleryModes: {},
    galleryRanges: {},
    recognitionText: t('recognizing'),
    recognitionVisible: true,
    messageText: '',
    messageError: false,
    helpUrl: '',
    cookieSaveRunning: false,
    cookieSaveMessage: '',
    cookieSaveError: false,
    preferencesLoaded: false,
    albumWheelMode: 'zoom',
    albumPreferenceSaving: false,
    albumSettingsMessage: '',
    toolDetection: null,
  };
}

// Only selected specifications cross the native boundary. No player URLs or ranking hints.
function pageSelection(item, choice, saved) {
  const override = savedChoiceForPopupItem(item, saved);
  const manual = Boolean(override.videoFormat || override.audioFormat);
  const spec = id => {
    const row = item.formats.find(format => format.id === id);
    if (!row) return null;
    const { kind, ext, codec, resolution, fps, dynamicRange, audioCodec, language, sampleRate } = row;
    return { id, kind, ext, codec, resolution, fps, dynamicRange, audioCodec, language, sampleRate };
  };
  // An MKV forced by thumbnail embedding must survive a switch to WebM tracks.
  const explicitOutput = override.outputFormat === choice.outputFormat
    || (choice.thumbnailMode === 'embed' && choice.outputFormat === 'mkv');
  return { id: item.id, manual, explicitOutput,
    ...(manual && { video: spec(choice.videoFormatId), audio: spec(choice.audioFormatId) }) };
}

function downloadView({ unifiedAnalysis, choices, removedQueueItems, galleryModes, galleryRanges, selectionsByBackend }) {
  return { unifiedAnalysis, choices, removedQueueItems, galleryModes, galleryRanges, selectedGallery: [...selectionsByBackend.g] };
}

function nativeRequest(request, view) {
  return chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_NATIVE_REQUEST', request, downloadView: view }).then(response => {
    if (!response?.ok) {
      const error = new Error(response?.message || t('hostRejected'));
      error.helpUrl = response?.helpUrl || '';
      throw error;
    }
    return response;
  });
}

export function createPopupController() {
  let recognitionRevision = 0;
  let restoreRevision = 0;
  const dismissedErrors = new Map();
  let analysisCommandPending = false;

  let destroyed = false;

  let snapshot = initialState();
  const currentState = () => snapshot;
  const listeners = new Set();
  function subscribe(listener) {
    listeners.add(listener);
    listener(snapshot);
    return () => listeners.delete(listener);
  }
  const patch = values => {
    snapshot = { ...snapshot, ...values };
    listeners.forEach(listener => listener(snapshot));
  };
  const pageSource = createPopupPageSource({
    captureSnapshot: capturePagePreview,
    onPage(tab, changed, documentReset) {
      const source = { sourceTabId: tab.id, sourceUrl: tab.url || '' };
      if (!changed && downloadSourceKey(source.sourceUrl) === downloadSourceKey(currentState().sourceUrl)) return patch(source);
      const current = currentState();
      const releaseAnalysisLock = analysisCommandPending;
      analysisCommandPending = false;
      dismissedErrors.clear();
      patch({
        ...source, currentTask: { state: 'idle' }, browserDownloadTask: { state: 'idle' },
        downloadRunning: false, taskNotice: false,
        pageResetRevision: current.pageResetRevision + (documentReset ? 1 : 0),
        sourcePageSnapshot: null,
        sourcePageTitle: '',
        sourceSiteIconUrl: chrome.runtime.getURL(builtinSiteIconPath(tab.url || '') || 'resources/site-icons/Web.svg'),
        analysisRunning: false,
        analysisStopping: false,
        busy: releaseAnalysisLock ? false : current.busy,
        messageText: '', messageError: false, helpUrl: '',
      });
      void restoreTask().catch(error => console.warn('[download-status]', error?.name || 'Error'));
      void recognizeUrl(tab.url || '').catch(error => {
        if (!destroyed && currentState().sourceUrl === (tab.url || '')) message(error.message, true);
      });
    },
    onSnapshot(tab, snapshot, youtube) {
      if (youtube) {
        // Tab titles may still describe the previous video after SPA navigation.
        // Retain good fields on same-page refreshes only (onPage clears them).
        const previous = currentState().sourcePageSnapshot;
        const title = snapshot.title?.trim() || previous?.title || '';
        const images = snapshot.thumbnailUrl || snapshot.thumbnailCandidates?.length ? snapshot : previous;
        patch({ sourcePageTitle: title, sourcePageSnapshot: {
          ...snapshot, title, thumbnailUrl: images?.thumbnailUrl,
          thumbnailCandidates: images?.thumbnailCandidates,
          mediaDurationSeconds: snapshot.mediaDurationSeconds ?? previous?.mediaDurationSeconds,
          creator: snapshot.creator || previous?.creator,
        } });
        return;
      }
      patch({ sourcePageSnapshot: snapshot,
        sourcePageTitle: String(snapshot?.title || tab.title || '').trim() });
    },
    onError(error) { message(error.message, true); },
  });

  const message = (text = '', error = false, helpUrl = '', taskNotice = false) => patch({
    messageText: text,
    taskNotice,
    messageError: error,
    helpUrl,
  });
  const showAnalysisFailure = (rawMessage, helpUrl = '') => {
    const detail = String(rawMessage || '').trim();
    message(t('analysisFailed', { message: detail }), true, helpUrl);
  };
  const scopedStorageKey = (prefix, current = currentState()) =>
    `${prefix}:tab:${current.sourceTabId}:source:${pageCacheUrl(current.sourceUrl)}`;

  function persistChoices(choices) {
    patch({ choices });
    chrome.storage.session.set({ [scopedStorageKey('choices')]: choices });
  }

  function setSubtitle(index, key) {
    const current = currentState();
    const item = current.analysis?.items?.[index];
    if (!item) return;
    const subtitle = subtitleChoices(item).find(option => subtitleTrackKey(option) === key);
    if (key && !subtitle) return;
    setChoice(index, { subtitleTrackKey: subtitleTrackKey(subtitle),
      subtitleLanguage: subtitle?.language || '', subtitleAutomatic: Boolean(subtitle?.automatic) });
  }

  function setChoice(index, values) {
    const current = currentState();
    const item = current.analysis?.items?.[index];
    if (!item || videoItemLocked(current, index)) return;
    const existing = savedChoiceForPopupItem(item, current.choices[index]);
    const choices = {
      ...current.choices,
      [index]: { ...existing, ...values, sourceItemIdentity: popupChoiceItemIdentity(item) },
    };
    persistChoices(choices);
  }

  function toggleGalleryGroup(index, selected) {
    const current = currentState();
    const result = popupResultItems(current).find(item => item.backend === 'g' && item.index === index);
    if (galleryItemLocked(current, result)) return;
    const selectedIndices = new Set(current.selectionsByBackend.g);
    for (const sourceIndex of result.item.sourceItemIndices) {
      if (selected) selectedIndices.add(sourceIndex);
      else selectedIndices.delete(sourceIndex);
    }
    patch({ selectionsByBackend: {
      ...current.selectionsByBackend, g: new Set(selectedIndices),
    } });
    chrome.storage.session.set({
      [`${scopedStorageKey('selection', current)}:g`]: [...selectedIndices].sort((a, b) => a - b),
    });
  }

  function applyPageSnapshotFallback(data, current = currentState()) {
    if (current.playlistScope !== 'current' || data.items?.length !== 1 || !current.sourcePageSnapshot) return;
    const item = data.items[0];
    if (!String(item.title || '').trim() && current.sourcePageSnapshot.title) {
      item.title = current.sourcePageSnapshot.title;
    }
    if (!String(item.thumbnail || '').trim() && current.sourcePageSnapshot.thumbnailUrl) {
      item.thumbnail = current.sourcePageSnapshot.thumbnailUrl;
    }
    if (!String(item.creator || '').trim() && current.sourcePageSnapshot.creator) {
      item.creator = current.sourcePageSnapshot.creator;
    }
    if (!String(item.duration || '').trim()
        && Number.isFinite(current.sourcePageSnapshot.mediaDurationSeconds)
        && current.sourcePageSnapshot.mediaDurationSeconds >= 0) {
      item.duration = String(current.sourcePageSnapshot.mediaDurationSeconds);
    }
  }

  // One Native Host analysis document; backend views below are projections for
  // existing video-format and gallery-post UI, never separate analysis jobs.
  function renderUnifiedAnalysisResponse(response) {
    if (!response?.ok || !response.data?.request) {
      if (response?.message) showAnalysisFailure(response.message, response.helpUrl);
      return;
    }
    const document = response.data;
    const current = currentState();
    const live = current.unifiedAnalysis ? { ok: true, data: current.unifiedAnalysis } : null;
    if (preferFreshUnifiedAnalysisResponse(live, response)?.data !== document) return;
    const dismissed = backend => dismissedErrors.has(backend)
      && dismissedErrors.get(backend) === document.request.startedAt;
    const playlistScope = document.request.playlistScope ?? current.playlistScope;
    patch({ unifiedAnalysis: document, playlistScope, scopeLabel: t(scopeLabelKey(current.sourceUrl, playlistScope)) });
    const issues = analysisIssues(document, t('nativeAnalysisFailed'));
    for (const backend of ['y', 'g']) {
      const group = document[backend === 'y' ? 'yt-dlp' : 'gallery-dl'];
      const status = group?.status || 'pending';
      const info = group?.info || {};
      const pending = document.request.status === 'analyzing' && ['pending', 'analyzing'].includes(status);
      const mapped = {
        ...info, items: group?.items || [], backend,
        status, analyzing: pending,
        phase: info.phase || (pending ? 'preparing' : 'complete'),
        host: document.request.host,
        schemaVersion: ANALYSIS_CACHE_VERSION,
        startedAt: document.request.startedAt,
        updatedAt: document.request.updatedAt,
      };
      renderBackendAnalysis(backend, mapped);
      if (dismissed(backend)) issues[backend] = '';
    }
    const running = document.request.status === 'analyzing';
    patch({ analysisRunning: running, analysisErrors: issues });
    if (!running && document['yt-dlp']?.info?.repeatedPage) {
      message(t('playlistRepeated'));
    } else if (!running && document['yt-dlp']?.info?.warning) {
      message(document['yt-dlp'].info.warning, true);
    } else if (!running && document.request.status === 'notFound') {
      message(t('noDownloadableMedia'));
    } else if (!running && document.request.status === 'unsupported') {
      message(t('analysisUnsupported'));
    } else if (!running && document.request.status === 'notMatched') {
      patch({ analysis: null, analysisView: 'idle' });
      message(t('noMatchingExtractor'), true);
    } else if (!running && Object.values(issues).some(Boolean)) {
      message();
    }
  }

  function renderBackendAnalysis(backend, data) {
    if (!['y', 'g'].includes(backend)) return;
    const current = currentState();
    if (!shouldAcceptBackendUpdate(current, backend, data)) return;
    if (backend === 'y') applyPageSnapshotFallback(data, current);
    const analysisByBackend = { ...current.analysisByBackend, [backend]: data };
    const selectedIndices = new Set(current.selectionsByBackend.g);
    const knownCount = current.knownCountsByBackend.g || 0;
    if (backend === 'g') {
      for (let index = knownCount; index < data.items.length; index += 1) selectedIndices.add(index);
      for (const index of selectedIndices) {
        if (index >= data.items.length) selectedIndices.delete(index);
      }
    }
    const running = Object.values(analysisByBackend).some(result => Boolean(result?.analyzing));
    patch({
      analysisByBackend,
      // Existing yt-dlp settings pages keep an explicit yt-dlp-only projection.
      analysis: analysisByBackend.y,
      ...(backend === 'g' && {
        selectionsByBackend: { ...current.selectionsByBackend, g: selectedIndices },
        knownCountsByBackend: { ...current.knownCountsByBackend, g: data.items.length },
      }),
      analysisView: Object.values(analysisByBackend).some(result => result?.items?.length)
        ? 'results' : running ? 'loading' : 'idle',
      analysisRunning: running,
    });
    if (backend === 'g' && !data.analyzing && !data.stopped) {
      chrome.storage.session.set({ [`${scopedStorageKey('selection')}:g`]: [...selectedIndices].sort((a, b) => a - b) });
    }
  }

  async function restoreScopedPageState(expectedRevision = recognitionRevision) {
    const expectedRestore = ++restoreRevision;
    const current = currentState();
    if (!Number.isInteger(current.sourceTabId) || !current.sourceUrl) return;
    const choicesKey = scopedStorageKey('choices', current);
    const removedKey = scopedStorageKey('removedVideoItems', current);
    const selectionKey = scopedStorageKey('selection', current);
    const galleryModesKey = scopedStorageKey('galleryModes', current);
    // The background is the single authority for analysis state. There is no
    // popup-owned cache and no second copy of a completed result in local.
    const [saved, snapshot] = await Promise.all([
      chrome.storage.session.get([
        choicesKey, removedKey, `${selectionKey}:g`, galleryModesKey, scopedStorageKey('galleryRanges', current),
      ]),
      chrome.runtime.sendMessage({
        type: 'YT_DLP_GUI_ANALYSIS_SNAPSHOT',
        request: {
          sourceTabId: current.sourceTabId,
          playlistScope: current.playlistScope,
          url: current.sourceUrl,
        },
      }).catch(() => null),
    ]);
    if (destroyed || expectedRevision !== recognitionRevision || expectedRestore !== restoreRevision) return;
    const previous = currentState();
    if (previous.unifiedAnalysis !== current.unifiedAnalysis) return; // A live frame already owns newer state.
    if (previous.sourceTabId !== current.sourceTabId
        || pageCacheUrl(previous.sourceUrl) !== pageCacheUrl(current.sourceUrl)) return;

    const restoredSelected = {
      y: new Set(),
      g: new Set(saved[`${selectionKey}:g`] || []),
    };
    patch({
      choices: saved[choicesKey] || {},
      removedQueueItems: saved[removedKey] || null,
      galleryModes: saved[galleryModesKey] || {},
      galleryRanges: saved[scopedStorageKey('galleryRanges', current)] || {},
      selectionsByBackend: restoredSelected,
      knownCountsByBackend: {
        y: 0,
        g: Array.isArray(saved[`${selectionKey}:g`]) ? snapshot?.data?.data?.['gallery-dl']?.items?.length || 0 : 0,
      },
      analysisByBackend: { y: null, g: null },
      unifiedAnalysis: null,
      analysisErrors: { y: '', g: '' },
    });
    if (snapshot?.ok && snapshot.data) renderUnifiedAnalysisResponse(snapshot.data);
  }

  function renderTask(task = { state: 'idle' }) {
    if (!matchesSource(task)) return;
    const previous = currentState().currentTask;
    if (previous.id && (!task.id || (task.id !== previous.id && (task.startedAt || 0) < (previous.startedAt || 0)))) return;
    if (task.id && task.id === previous.id && (task.revision || 0) <= (previous.revision || 0)) return;
    const downloadRunning = ['running', 'stopping'].includes(task.state)
      || ['running', 'stopping'].includes(currentState().browserDownloadTask.state);
    patch({ currentTask: task, downloadRunning });
    const taskMessage = text => message(text, false, '', true);
    if (task.state === 'running') {
      const percent = Math.max(0, Math.min(100, Number(task.percent) || 0));
      const batch = task.itemCount > 1 ? `${Math.min(task.itemCount, task.itemIndex || task.completedItems + 1)} / ${task.itemCount}` : '';
      const detail = [
        batch,
        task.downloaded && task.total ? `${task.downloaded} / ${task.total}` : task.downloaded,
        task.speed,
        task.eta ? t('remaining', { eta: task.eta }) : '',
      ].filter(Boolean).join(' · ');
      taskMessage(`${task.title || t('downloading')} · ${percent.toFixed(0)}%${detail ? ` · ${detail}` : ''}`);
    } else if (task.state === 'stopping') {
      taskMessage(t('downloadStopping'));
    } else if (task.state === 'stopped') {
      taskMessage(task.dialogDismissed ? '' : t('downloadStopped'));
    } else if (task.state === 'completed') {
      taskMessage(task.itemCount > 1
        ? t('completedItems', { count: task.itemCount })
        : t('completedValue', { value: task.outputPath || task.title || t('downloadComplete') }));
    } else if (task.state === 'failed') {
      message(task.message || t('downloadFailed'), true, task.helpUrl);
    }
  }

  function scopeLabelKey(url, scope) {
    if (scope === 'playlist') return 'fullPlaylist';
    try {
      const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
      if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be') {
        return 'currentVideo';
      }
    } catch {}
    return 'currentPage';
  }

  async function recognizeUrl(url) {
    const id = ++recognitionRevision;
    const sourceUrl = url.trim();
    patch({
      recognized: null,
      recognitionPending: true,
      pendingPlaylistIndex: null,
      analysis: null,
      unifiedAnalysis: null,
      analysisByBackend: { y: null, g: null },
      analysisErrors: { y: '', g: '' },
      selectionsByBackend: { y: new Set(), g: new Set() },
      knownCountsByBackend: { y: 0, g: 0 },
      choices: {},
      removedQueueItems: null,
      galleryModes: {},
      galleryRanges: {},
      sourceUrl,
      sourceSiteName: t('recognizing'),
      recognitionText: t('recognizing'),
      recognitionVisible: true,
      analysisView: 'idle',
    });
    try {
      validateUrl(sourceUrl);
      const scope = pageDownloadScope(sourceUrl);
      const parsedHostname = new URL(sourceUrl).hostname.toLowerCase();
      const hostname = parsedHostname.startsWith('www.') ? parsedHostname.slice(4) : parsedHostname;
      const snapshotSiteName = String(currentState().sourcePageSnapshot?.siteName || '').trim();
      patch({
        sourceSiteName: snapshotSiteName || hostname || t('genericDownload'),
        playlistScope: scope.value,
        scopeLabel: t(scopeLabelKey(sourceUrl, scope.value)),
      });
    } catch (error) {
      patch({
        recognized: null,
        recognitionPending: false,
        sourceSiteName: t('unavailable'),
        recognitionText: error.message,
        recognitionVisible: true,
      });
      return;
    }
    void requestRecognition(sourceUrl)
      .then(value => onMatcherMessage({ data: { id, ...value } }))
      .catch(error => onMatcherMessage({ data: { id, error: error.message || t('matcherIndexLoadFailed') } }));
    await restoreScopedPageState(id);
  }

  const onMatcherMessage = ({ data }) => {
    if (destroyed || data.id !== recognitionRevision) return;
    if (data.error) {
      patch({
        recognized: null,
        recognitionPending: false,
        recognitionText: data.error,
        recognitionVisible: true,
      });
      return;
    }
    const recognized = normalizeRecognitionForAnalysis(data.result, currentState().sourceUrl);
    const matchedName = String(recognized.name || '').trim();
    const current = currentState();
    const snapshotSiteName = String(current.sourcePageSnapshot?.siteName || '').trim();
    const scope = current.analysisRunning || current.unifiedAnalysis
      ? current.playlistScope : pageDownloadScope(current.sourceUrl, recognized.y?.sourceScope).value;
    let hostname = '';
    try {
      hostname = new URL(current.sourceUrl).hostname.toLowerCase().replace(/^www\./, '');
    } catch {}
    const sourceSiteName = recognized.kind === 'known'
      ? ({ youtube: 'YouTube', reddit: 'Reddit', twitter: 'X / Twitter' }[matchedName.toLowerCase()]
        || matchedName || t('supportedSite'))
      : snapshotSiteName || hostname || t('genericDownload');
    patch({
      recognized,
      playlistScope: scope,
      scopeLabel: t(scopeLabelKey(current.sourceUrl, scope)),
      recognitionPending: false,
      sourceSiteName,
      recognitionText: recognized.kind === 'known' ? '' : t('generic'),
      recognitionVisible: recognized.kind !== 'known',
    });
  };

  function matchesSource(task) {
    const key = downloadSourceKey(task?.sourcePageUrl);
    return !destroyed && !!key && key === downloadSourceKey(currentState().sourceUrl);
  }

  function renderBrowserDownloadTask(task = { state: 'idle' }) {
    if (!matchesSource(task)) return;
    const current = currentState();
    if (current.browserDownloadTask.traceId && (task.revision || 0) <= (current.browserDownloadTask.revision || 0)) return;
    patch({ browserDownloadTask: task, downloadRunning: ['running', 'stopping'].includes(task.state)
      || ['running', 'stopping'].includes(current.currentTask.state) });
    if (task.state === 'failed') message(task.message || t('downloadFailed'), true);
  }

  const runtimeListener = value => {
    if (value?.type === 'YT_DLP_GUI_TASK_EVENT') {
      receiveTask(value.task);
    } else if (value?.type === 'YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT') {
      renderBrowserDownloadTask(value.task);
    } else if (value?.type === ANALYSIS_EVENT) {
      if (value.key === scopedStorageKey('analysis')) {
        renderUnifiedAnalysisResponse(value.response);
      }
    }
  };

  const storageListener = (changes, area) => {
    // The committed session snapshot is authoritative even if the popup
    // misses a runtime message while losing focus or restoring its page.
    if (area === 'session' && changes.nativeDownloadTasks?.newValue) receiveTask(changes.nativeDownloadTasks.newValue.find(matchesSource));
    if (area === 'session' && changes.browserDownloadTasks?.newValue) renderBrowserDownloadTask(changes.browserDownloadTasks.newValue.find(matchesSource));
    if (area === 'local' && (changes[PLAYLIST_SIZE_KEY] || changes.v2DownloadDirectory || changes[GALLERY_DOWNLOAD_STORAGE_KEY]
        || changes[ANALYSIS_DETECTION_KEY] || changes[ALBUM_WHEEL_KEY])) {
      loadPreferences();
    }
  };

  async function loadPreferences() {
    const saved = await chrome.storage.local.get([
      'v2DownloadDirectory', GALLERY_DOWNLOAD_STORAGE_KEY, ANALYSIS_DETECTION_KEY, ALBUM_WHEEL_KEY, PLAYLIST_SIZE_KEY,
    ]);
    patch({
      outputDirectory: saved.v2DownloadDirectory || '',
      playlistSize: normalizePlaylistSize(saved[PLAYLIST_SIZE_KEY]),
      galleryDownloadMode: normalizeGalleryDownloadMode(saved[GALLERY_DOWNLOAD_STORAGE_KEY]),
      albumWheelMode: normalizedAlbumWheelMode(saved[ALBUM_WHEEL_KEY]),
      toolDetection: saved[ANALYSIS_DETECTION_KEY] || null,
      preferencesLoaded: true,
    });
  }

  async function setAlbumWheelMode(value) {
    const current = currentState();
    if (!current.preferencesLoaded || current.albumPreferenceSaving) return;
    const albumWheelMode = normalizedAlbumWheelMode(value);
    patch({ albumWheelMode, albumPreferenceSaving: true, albumSettingsMessage: '' });
    try { await chrome.storage.local.set({ [ALBUM_WHEEL_KEY]: albumWheelMode }); }
    catch (error) { patch({ albumWheelMode: current.albumWheelMode,
      albumSettingsMessage: t('albumSettingsFailed', { message: error.message }) }); }
    finally { patch({ albumPreferenceSaving: false }); }
  }

  function galleryModeForGroup(group, current = currentState()) {
    return normalizeGalleryDownloadMode(current.galleryModes[group.key] ?? current.galleryDownloadMode);
  }

  async function setGalleryRange(key, value) {
    const current = currentState();
    const result = popupResultItems(current).find(item => item.key === `g:${key}`);
    if (galleryItemLocked(current, result) || result.item.sourceScope !== 'timeline') return;
    const galleryRanges = { ...current.galleryRanges, [key]: timelineRange(value) };
    patch({ galleryRanges });
    try { await chrome.storage.session.set({ [scopedStorageKey('galleryRanges', current)]: galleryRanges }); }
    catch (error) { patch({ galleryRanges: current.galleryRanges }); message(error.message, true); }
  }

  function albumForGroup(group, current) {
    const gallery = galleryAlbumPayload([group], current.sourceSiteName, current.sourceUrl);
    if (gallery.timeline) gallery.timeline = { ...gallery.timeline,
      range: rangeForTimeline(group, current), sourceTabId: current.sourceTabId };
    return gallery;
  }

  async function setGalleryDownloadMode(mode, postKey) {
    const current = currentState();
    const result = popupResultItems(current).find(item => item.key === `g:${postKey}`);
    if (galleryItemLocked(current, result)) return;
    const value = normalizeGalleryDownloadMode(mode);
    // Keep the displayed methods of other current posts unchanged when the
    // extension-wide default is updated for the next analyzed post.
    const galleryModes = { ...current.galleryModes };
    for (const item of galleryPostGroups(current.analysisByBackend.g?.items, current.sourceUrl)) {
      galleryModes[item.key] = galleryModeForGroup(item, current);
    }
    galleryModes[postKey] = value;
    patch({ galleryDownloadMode: value, galleryModes });
    try {
      await Promise.all([
        chrome.storage.local.set({ [GALLERY_DOWNLOAD_STORAGE_KEY]: value }),
        chrome.storage.session.set({ [scopedStorageKey('galleryModes', current)]: galleryModes }),
      ]);
    } catch (error) {
      message(t('galleryDownloadChoiceSaveFailed', { message: error.message }), true);
    }
  }

  function refreshTaskOnVisibility() {
    if (!destroyed && document.visibilityState === 'visible') {
      void restoreTask().catch(error => console.warn('[download-status]', error?.name || 'Error'));
    }
  }

  function receiveTask(task) {
    if (!matchesSource(task)) return;
    const previous = currentState().currentTask;
    renderTask(task);
    if (task.id !== previous.id && currentState().currentTask.id === task.id && task.state === 'running') {
      refreshTaskOnVisibility();
    }
  }

  async function restoreTask() {
    const { sourceUrl } = currentState();
    if (!sourceUrl) return;
    await Promise.all([
      chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_TASK_STATUS', sourceUrl })
        .then(response => {
          if (!response?.ok) return;
          const { task, downloadView: view } = response.data;
          renderTask(task);
          const current = currentState();
          if (!matchesSource(task) || task.id !== current.currentTask.id || !view?.unifiedAnalysis
              || !['running', 'stopping'].includes(current.currentTask.state)
              || current.unifiedAnalysis?.request?.startedAt === task.sourceAnalysisStartedAt) return;
          // A different tab or a navigation reset may have no matching analysis.
          // Restore the exact batch ordering so item controls target the same rows.
          ++restoreRevision;
          patch({ unifiedAnalysis: null, analysisByBackend: { y: null, g: null },
            choices: view.choices, removedQueueItems: view.removedQueueItems,
            galleryModes: view.galleryModes, galleryRanges: view.galleryRanges,
            selectionsByBackend: { y: new Set(), g: new Set(view.selectedGallery) },
            knownCountsByBackend: { y: 0, g: view.unifiedAnalysis['gallery-dl']?.items?.length || 0 } });
          renderUnifiedAnalysisResponse({ ok: true, data: view.unifiedAnalysis });
        }),
      chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS', sourceUrl })
        .then(response => { if (response?.ok) renderBrowserDownloadTask(response.task); }),
    ]);
  }

  function playlistResolving(current) {
    return current.pendingPlaylistIndex != null
      || Boolean(current.analysis?.items?.some(item => item.resolution === 'resolving'));
  }

  // The background owns the parent document and updates it via ordinary
  // analysis events. Never clear items, choices or selections on continuation.
  let bulkReader;
  function playlistRequest(current, fields) {
    const request = {
      action: 'analyzeIndexedSources', standardAdd: true,
      scopeChoice: 'playlist', playlistScope: 'playlist',
      analysisTools: ['y'], toolsChosen: true,
      url: current.sourceUrl, sourceTabId: current.sourceTabId,
      previousStartedAt: current.unifiedAnalysis.request.startedAt,
      ...fields,
    };
    if (!['batch', 'all'].includes(request.playlistMode)) return nativeRequest(request);
    // Keep a page lifetime signal only for bulk reads. Native streams and
    // snapshots are still owned by Background, including the partial result.
    return new Promise((resolve, reject) => {
      bulkReader?.disconnect();
      const port = chrome.runtime.connect({ name: 'playlist.bulk' });
      bulkReader = port;
      port.onMessage.addListener(reply => {
        if (reply?.ok) resolve(reply);
        else reject(Error(reply?.message || t('analysisStartFailed')));
      });
      port.onDisconnect.addListener(() => {
        if (port === bulkReader) bulkReader = null;
        reject(Error(chrome.runtime.lastError?.message || t('analysisStoppedStatus')));
      });
      port.postMessage(request);
    });
  }

  function playlistCurrent(current, revision) {
    const live = currentState();
    return !destroyed && revision === recognitionRevision && live.sourceTabId === current.sourceTabId
      && live.sourceUrl === current.sourceUrl
      && live.unifiedAnalysis?.request?.startedAt === current.unifiedAnalysis.request.startedAt;
  }

  async function resolvePlaylistItem(index) {
    const current = currentState();
    const item = current.analysis?.items?.[index];
    if (!Number.isInteger(index) || !item || !current.unifiedAnalysis?.request
        || videoItemLocked(current, index)
        || !['basic', 'failed'].includes(item.resolution)) return false;
    // One native analysis channel per page. Other rows remain editable.
    if (playlistResolving(current)) throw Error(t('analysisAlreadyRunning'));
    const revision = recognitionRevision;
    // Lock only this row across permission checks and the first progress event.
    patch({ pendingPlaylistIndex: index });
    try {
      validateUrl(item.url);
      const allowed = await ensureSitePermissions([new URL(item.url).origin + '/*']);
      if (!playlistCurrent(current, revision)) return false;
      if (!allowed) {
        message(t('permissionRequired'), true);
        return false;
      }
      const live = currentState();
      const target = live.analysis?.items?.[index];
      if (videoItemLocked(live, index) || target?.url !== item.url
          || !['basic', 'failed'].includes(target.resolution)) return false;
      const reply = await playlistRequest(current, { resolveIndex: index });
      if (!playlistCurrent(current, revision)) return false;
      if (!reply.data?.ok || !reply.data.data?.request) throw Error(reply.data?.message || t('playlistResolveFailed'));
      renderUnifiedAnalysisResponse(reply.data);
      return currentState().analysis?.items?.[index]?.resolution === 'resolved';
    } catch (error) {
      if (playlistCurrent(current, revision)) message(error.message || t('playlistResolveFailed'), true, error.helpUrl);
      return false;
    } finally {
      if (!destroyed && revision === recognitionRevision) patch({ pendingPlaylistIndex: null });
    }
  }

  /** @param {'page'|'batch'|'all'} mode @param {number} [size] */
  async function loadMorePlaylist(mode = 'page', size, confirmed = false) {
    const current = currentState();
    const playlistStart = current.analysis?.nextPlaylistStart;
    if (!current.unifiedAnalysis?.request || current.busy || current.analysisRunning || current.downloadRunning
        || playlistResolving(current) || !Number.isSafeInteger(playlistStart) || playlistStart <= 1) return;
    const revision = recognitionRevision;
    analysisCommandPending = true;
    patch({busy: true});
    message();
    try {
      const allowed = await ensureSitePermissions([new URL(current.sourceUrl).origin + '/*']);
      if (!playlistCurrent(current, revision)) return;
      if (!allowed) {
        message(t('permissionRequired'), true);
        return;
      }
      const live = currentState();
      if (live.analysisRunning || live.downloadRunning || playlistResolving(live)
          || live.analysis?.nextPlaylistStart !== playlistStart) return;
      const reply = await playlistRequest(current, { playlistStart, playlistMode: mode,
        ...(mode === 'all' ? { playlistTotal: current.analysis.playlistCount, playlistConfirmed: confirmed }
          : { playlistSize: mode === 'batch' ? size : live.playlistSize }) });
      if (!playlistCurrent(current, revision)) return;
      if (!reply.data?.ok || !reply.data.data?.request) throw Error(reply.data?.message || t('analysisStartFailed'));
      renderUnifiedAnalysisResponse(reply.data);
    } catch (error) {
      if (playlistCurrent(current, revision)) showAnalysisFailure(error.message, error.helpUrl);
    } finally {
      if (!destroyed && revision === recognitionRevision) {
        analysisCommandPending = false;
        patch({busy: false});
      }
    }
  }

  /** @param {string|null} retryBackend @param {string[]|null} chosenTools @param {string} scopeChoice */
  async function analyze(retryBackend = null, chosenTools = null, scopeChoice = 'auto') {
    const current = currentState();
    const expectedRevision = recognitionRevision;
    if (!current.preferencesLoaded || current.busy || playlistResolving(current)
        || current.analysisRunning || current.downloadRunning || !current.sourceUrl) return;
    validateUrl(current.sourceUrl);
    if (retryBackend != null && (!['y', 'g'].includes(retryBackend) || !canRetryAnalysis(current, retryBackend, popupResultItems(current)))) return;
    const analysisTools = retryBackend ? [retryBackend] : chosenTools ?? ['y', 'g'];
    if (!await ensureSitePermissions([new URL(current.sourceUrl).origin + '/*'])) {
      message(t('permissionRequired'), true);
      return;
    }
    if (destroyed || expectedRevision !== recognitionRevision) return;
    const latest = currentState();
    if (latest.busy || latest.analysisRunning || latest.downloadRunning
        || playlistResolving(latest)
        || (retryBackend && latest.unifiedAnalysis !== current.unifiedAnalysis)) return;
    const requestScope = retryBackend ? current.playlistScope : scopeChoice === 'auto'
      ? pageDownloadScope(latest.sourceUrl, latest.recognized?.y?.sourceScope).value : scopeChoice;
    restoreRevision += 1; // A new command supersedes any in-flight initial snapshot.
    // Choices saved by earlier releases were keyed by result index only.
    // Bind them to the old results before a new analysis can reorder the list.
    if (analysisTools.includes('y')) {
      patch({ removedQueueItems: null });
      chrome.storage.session.remove(scopedStorageKey('removedVideoItems', current)).catch(console.warn);
      const choices = { ...latest.choices };
      for (const [index, choice] of Object.entries(choices)) {
        if (choice.sourceItemIdentity) continue;
        const item = latest.analysis?.items?.[index];
        if (item) choices[index] = { ...choice, sourceItemIdentity: popupChoiceItemIdentity(item) };
        else delete choices[index];
      }
      persistChoices(choices);
    }
    const pending = pendingBackendAnalyses(analysisTools, null);
    const analysisByBackend = retryBackend
      ? { ...current.analysisByBackend, [retryBackend]: pending[retryBackend] } : pending;
    analysisCommandPending = true;
    patch({
      busy: true,
      playlistScope: requestScope,
      unifiedAnalysis: retryBackend ? current.unifiedAnalysis : null,
      analysis: analysisByBackend.y,
      analysisByBackend,
      analysisRunning: true,
      analysisErrors: retryBackend ? { ...current.analysisErrors, [retryBackend]: '' } : { y: '', g: '' },
      selectionsByBackend: retryBackend
        ? { ...current.selectionsByBackend, [retryBackend]: new Set() } : { y: new Set(), g: new Set() },
      knownCountsByBackend: retryBackend
        ? { ...current.knownCountsByBackend, [retryBackend]: 0 } : { y: 0, g: 0 },
      analysisView: 'loading',
    });
    message();
    try {
      const response = await nativeRequest({
        action: 'analyzeIndexedSources',
        standardAdd: true,
        scopeChoice: retryBackend ? current.unifiedAnalysis?.request?.scopeChoice ?? scopeChoice : scopeChoice,
        toolsChosen: !!chosenTools,
        analysisTools,
        ...(retryBackend ? { retryBackend, retryStartedAt: current.unifiedAnalysis?.request?.startedAt } : {}),
        url: current.sourceUrl,
        playlistScope: requestScope,
        ...(scopeChoice === 'playlist' || (retryBackend && requestScope === 'playlist')
          ? { playlistMode: 'page', playlistSize: latest.playlistSize } : {}),
        sourceTabId: current.sourceTabId,
      });
      if (!destroyed && expectedRevision === recognitionRevision && current.sourceUrl === currentState().sourceUrl) {
        if (!response.data?.ok || !response.data.data?.request) {
          throw Error(response.data?.message || t('analysisStartFailed'));
        }
        renderUnifiedAnalysisResponse(response.data);
      }
    } catch (error) {
      if (!destroyed && expectedRevision === recognitionRevision && current.sourceUrl === currentState().sourceUrl) {
        // A terminal event may already have arrived before the admission reply.
        if (!currentState().analysisRunning) return;
        if (retryBackend) {
          const { switchTo: _switchTo, ...failed } = completeBackendFailure(currentState(), retryBackend, error.message);
          patch({ ...failed, analysis: failed.analysisByBackend.y,
            analysisView: Object.values(failed.analysisByBackend).some(job => job?.items?.length) ? 'results' : 'idle' });
        } else {
          // An admission failure can occur before the background owns an analysis.
          if (!currentState().unifiedAnalysis) {
            patch({ analysisRunning: false, analysisView: 'idle', analysis: null, analysisByBackend: { y: null, g: null } });
          } else {
            const live = currentState().analysisByBackend;
            const settled = job => job?.analyzing ? { ...job, analyzing: false } : job;
            const groups = { y: settled(live.y), g: settled(live.g) };
            patch({ analysisRunning: false, analysisByBackend: groups, analysis: groups.y,
              analysisView: groups.y?.items?.length || groups.g?.items?.length ? 'results' : 'idle' });
          }
          showAnalysisFailure(error.message, error.helpUrl);
        }
      }
    } finally {
      if (!destroyed && expectedRevision === recognitionRevision && current.sourceUrl === currentState().sourceUrl) {
        analysisCommandPending = false;
        patch({ busy: false });
      }
    }
  }

  function dismissAnalysisError(backend) {
    const current = currentState();
    if (!['y', 'g'].includes(backend) || !current.analysisErrors[backend]
        || current.busy || current.analysisRunning || current.downloadRunning) return;
    // Hide only this failure in this popup. Keep partial results and the other tool.
    dismissedErrors.set(backend, current.unifiedAnalysis?.request?.startedAt);
    patch({ analysisErrors: { ...current.analysisErrors, [backend]: '' } });
  }

  async function stopAnalysis() {
    const current = currentState();
    if (current.busy || !current.analysisRunning) return;
    const revision = recognitionRevision;
    analysisCommandPending = true;
    patch({ busy: true, analysisStopping: true });
    try {
      try {
        const response = await nativeRequest({
          action: 'cancelAnalysis',
          url: current.sourceUrl,
          playlistScope: current.playlistScope,
          sourceTabId: current.sourceTabId,
        });
        if (!destroyed && revision === recognitionRevision) renderUnifiedAnalysisResponse(response.data);
      } catch (error) {
        if (!destroyed && revision === recognitionRevision && currentState().analysisRunning) {
          showAnalysisFailure(error.message, error.helpUrl);
        }
      }
    } finally {
      if (!destroyed && revision === recognitionRevision) {
        analysisCommandPending = false;
        patch({ busy: false, analysisStopping: false });
      }
    }
  }

  async function queueItemAction(key) {
    const current = currentState();
    const results = popupResultItems(current);
    const result = results.find(item => item.key === key);
    if (!result || current.busy || current.analysisRunning || (result.backend === 'y'
        && (result.item.resolution === 'resolving' || current.pendingPlaylistIndex === result.index))) return;
    const row = itemTaskState(current, result.index, key);
    const stop = row?.state === 'running';
    const queued = row?.state === 'queued';
    const browser = row?.transport === 'browser';
    const task = browser ? current.browserDownloadTask : current.currentTask;
    if (row?.state === 'stopping' || (queued && task.state !== 'running')) return;
    if (queued && results.length <= 1) return;
    const startedAt = current.unifiedAnalysis?.request?.startedAt;
    if (startedAt == null) return;
    const revision = recognitionRevision;
    const storageKey = scopedStorageKey('removedVideoItems', current);
    patch({ busy: true });
    try {
      const request = { sourceItemKey: key, operation: stop ? 'stop' : 'remove' };
      if ((stop || queued) && browser) {
        const response = await chrome.runtime.sendMessage({
          type: 'YT_DLP_GUI_BROWSER_DOWNLOAD_ITEM', sourceUrl: current.sourceUrl, traceId: task.traceId, ...request,
        });
        if (!response?.ok) throw Error(response?.message || t('downloadItemChanged'));
        renderBrowserDownloadTask(response.task);
      } else if (stop || queued) {
        const response = await nativeRequest({ action: 'changeDownloadItem', taskId: task.id, ...request });
        renderTask(response.data.task);
      }
      if (!stop) {
        const latest = currentState();
        if (destroyed || revision !== recognitionRevision || startedAt !== latest.unifiedAnalysis?.request?.startedAt) return;
        const prior = latest.removedQueueItems?.startedAt === startedAt ? latest.removedQueueItems.items : {};
        const entry = result.backend === 'y' ? { [result.index]: popupChoiceItemIdentity(result.item) } : { [key]: true };
        const removedQueueItems = { startedAt, items: { ...prior, ...entry } };
        patch({ removedQueueItems });
        await chrome.storage.session.set({ [storageKey]: removedQueueItems });
      }
    } catch (error) { message(error.message, true, error.helpUrl); }
    finally { patch({ busy: false }); }
  }

  async function galleryOutputAction(index, expected) {
    const current = currentState();
    const row = popupResultItems(current).find(result => result.backend === 'g' && result.index === index);
    if (galleryItemLocked(current, row)) return;
    const output = galleryOutputRecord(current, row.key, galleryModeForGroup(row.item, current));
    if (!output || output.taskId !== expected?.taskId || output.sourceItemKey !== expected?.sourceItemKey) return;
    try {
      if (Number.isInteger(output.lastId)) {
        const items = await chrome.downloads.search({ id: output.lastId });
        if (items[0]?.state !== 'complete' || items[0]?.exists === false) throw Error(t('downloadItemChanged'));
        await chrome.downloads.show(output.lastId);
      } else if (output.folder) {
        await nativeRequest({ action: 'itemOutputAction', operation: 'folder', taskId: output.taskId, sourceItemKey: row.key });
      } else return;
      message(t('outputFolderOpened'));
    } catch (error) { message(error.message, true, error.helpUrl); }
  }

  async function outputItemAction(index, operation, expected) {
    const current = currentState();
    const record = itemOutputRecord(current, index);
    if (!record || record.taskId !== expected?.taskId || record.path !== expected?.path || videoItemLocked(current, index)) return null;
    try {
      if (operation === 'copy') {
        await navigator.clipboard.writeText(record.path);
        message(t('outputPathCopied'));
        return null;
      }
      const response = await nativeRequest({ action: 'itemOutputAction', taskId: record.taskId,
        sourceItemKey: `y:${index}`, operation });
      if (!response.data?.menu) message(response.data?.openedFolder ? t('outputFolderOpened') : t('outputFileOpened'));
      return response.data;
    } catch (error) { message(error.message, true, error.helpUrl); return null; }
  }

  async function exportTrack(index, kind) {
    const revision = recognitionRevision;
    const current = currentState();
    if (current.busy || current.analysisRunning || current.downloadRunning) return;
    const item = current.analysis?.items?.[index];
    if (!item || videoItemRemoved(current, index) || current.pendingPlaylistIndex === index) return;
    const choice = resolvePopupDownloadChoice(item, current.choices[index], current.analysis);
    const request = buildTrackExportRequest(item, choice, kind);
    if (!request) return;
    patch({ busy: true });
    try {
      const granted = await ensureSitePermissions([`${new URL(item.url).origin}/*`]);
      if (destroyed || revision !== recognitionRevision) return;
      if (!granted) {
        message(t('permissionRequired'), true);
        return;
      }
      // Check the actual running Host, not a cached analysis protocol.
      const status = await nativeRequest({ action: 'status' });
      if (destroyed || revision !== recognitionRevision) return;
      if (!status.data?.protocol?.capabilities?.includes('download.track-export.v1')) {
        message(t('nativeTrackExportUpgradeRequired'), true);
        return;
      }
      const response = await nativeRequest({ ...request,
        sourcePageUrl: current.sourceUrl, sourceTabId: current.sourceTabId,
        sourceItemIndex: index, sourceItemKey: `y:${index}`,
        sourceAnalysisStartedAt: current.unifiedAnalysis?.request?.startedAt,
      }, downloadView(current));
      renderTask(response.data.task);
    } catch (error) {
      if (!destroyed && revision === recognitionRevision) message(error.message || t('downloadFailed'), true, error.helpUrl);
    } finally { patch({ busy: false }); }
  }

  async function downloadSelected(onlyGalleryIndex = null) {
    const current = currentState();
    if (current.busy || current.downloadRunning || current.analysisRunning) return;
    const revision = recognitionRevision;
    const selected = onlyGalleryIndex === null ? selectedPopupResults(current)
      : popupResultItems(current).filter(result => result.backend === 'g' && result.index === onlyGalleryIndex);
    if (!selected.length || selected.some(row => row.backend === 'y'
      && (row.item.resolution === 'resolving' || current.pendingPlaylistIndex === row.index))) return;
    try {
      const byMode = selected.filter(result => result.backend === 'g')
        .map(result => ({ group: result.item, mode: galleryModeForGroup(result.item, current), key: result.key, index: result.index }));
      const nativeGroups = byMode.filter(({ mode }) => !isBrowserGalleryDownload(mode));
      const browserDownloads = byMode.filter(({ mode }) => isBrowserGalleryDownload(mode));
      const capabilities = current.analysisByBackend.g?.host?.capabilities || [];
      if (byMode.some(({ group }) => group.sourceScope === 'timeline') && !capabilities.includes('gallery.timeline.v1')) {
        message(t('galleryTimelineUpgradeRequired'), true);
        return;
      }
      if (nativeGroups.length && !capabilities.includes('download.gallery-post.v1')) {
        message(t('nativeGalleryDownloadUpgradeRequired'), true);
        return;
      }
      const galleryRequests = nativeGroups.flatMap(({ group, key, index }) =>
        galleryNativeRequests([{ ...group, index }], current)
          .map(request => ({ ...request, sourceItemKey: key,
            sourceAnalysisStartedAt: current.unifiedAnalysis?.request?.startedAt })));
      if (galleryRequests.length !== nativeGroups.length) {
        message(t('galleryDownloadUrlUnavailable'), true);
        return;
      }
      const videoRequests = selected.filter(result => result.backend === 'y').map(result => {
        const choice = resolvePopupDownloadChoice(result.item, current.choices[result.index], current.analysis);
        return {
          ...buildDownloadRequest(result.item, choice),
          ...(current.unifiedAnalysis?.request?.pageAccelerated && {
            pageSelection: pageSelection(result.item, choice, current.choices[result.index]),
          }),
          sourceSelectionKey: popupDownloadSelectionKey(result.item, choice),
          sourcePageUrl: current.sourceUrl,
          sourceTabId: current.sourceTabId,
          sourceItemIndex: result.index,
          sourceItemKey: result.key,
          sourceAnalysisStartedAt: current.unifiedAnalysis?.request?.startedAt,
        };
      });
      const requests = [...videoRequests, ...galleryRequests];
      /*
      if (requests.length > 100) {
        message(t('downloadListInvalid'), true);
        return;
      }
      */
      const browserGroups = browserDownloads.map(({ group }) => group);
      const origins = [...new Set([
        ...galleryDownloadOrigins(browserGroups),
        ...videoRequests.map(request => `${new URL(request.url).origin}/*`),
      ])];
      const granted = await ensureSitePermissions(origins);
      if (destroyed || revision !== recognitionRevision || currentState().downloadRunning || currentState().busy) return;
      if (!granted) {
        message(t('permissionRequired'), true);
        return;
      }
      const asAlbum = group => albumForGroup(group, current);
      patch({ busy: true });
      try {
        if (browserDownloads.length) {
          const response = await chrome.runtime.sendMessage({
            type: 'YT_DLP_GUI_BROWSER_DOWNLOAD_START',
            jobs: browserDownloads.map(({ group, mode, key }) => ({ gallery: asAlbum(group), mode, key })),
            sourceTabId: current.sourceTabId, sourcePageUrl: current.sourceUrl,
            sourceAnalysisStartedAt: current.unifiedAnalysis?.request?.startedAt,
          });
          if (!response?.ok) throw new Error(response?.message || t('browserDownloadUnavailable'));
          renderBrowserDownloadTask(response.task);
        }
        if (requests.length) {
          const response = await nativeRequest({ action: 'downloadBatch', requests }, downloadView(current));
          renderTask(response.data.task);
        }
      } catch (error) {
        if (!destroyed && revision === recognitionRevision) message(error.message || t('browserDownloadUnavailable'), true, error.helpUrl);
      } finally { patch({ busy: false }); }
    } catch (error) {
      if (!destroyed && revision === recognitionRevision) message(error.message, true, error.helpUrl);
    }
  }

  async function openGalleryAlbum(index) {
    const current = currentState();
    const item = galleryPostGroups(current.analysisByBackend.g?.items, current.sourceUrl)[index];
    if (!item) return;
    try {
      if (item.sourceScope === 'timeline' && !current.analysisByBackend.g?.host?.capabilities?.includes('gallery.timeline.v1')) throw Error(t('galleryTimelineUpgradeRequired'));
      if (!await ensureSitePermissions(galleryDownloadOrigins([item]))) {
        message(t('permissionRequired'), true);
        return;
      }
      const response = await chrome.runtime.sendMessage({
        type: 'YT_DLP_GUI_OPEN_GALLERY',
        gallery: albumForGroup(item, current),
      });
      if (!response?.ok) throw new Error(response?.message || t('galleryAlbumOpenFailed'));
    } catch (error) {
      message(error.message || t('galleryAlbumOpenFailed'), true);
    }
  }

  async function openGalleryAlbumAll() {
    const current = currentState();
    const groups = galleryPostGroups(current.analysisByBackend.g?.items, current.sourceUrl);
    if (groups.length < 2 || current.busy || current.analysisRunning) return;
    try {
      if (!await ensureSitePermissions(galleryDownloadOrigins(groups))) {
        message(t('permissionRequired'), true);
        return;
      }
      const response = await chrome.runtime.sendMessage({
        type: 'YT_DLP_GUI_OPEN_GALLERY',
        gallery: galleryAlbumPayload(groups, current.sourceSiteName, current.sourceUrl),
      });
      if (!response?.ok) throw new Error(response?.message || t('galleryAlbumOpenFailed'));
    } catch (error) {
      message(error.message || t('galleryAlbumOpenFailed'), true);
    }
  }

  async function stopDownload() {
    const revision = recognitionRevision;
    const current = currentState();
    if (current.busy || !current.downloadRunning) return;
    patch({ busy: true });
    try {
      const stops = [];
      if (current.browserDownloadTask.state === 'running') {
        stops.push(chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_BROWSER_DOWNLOAD_STOP',
          sourceUrl: current.sourceUrl, traceId: current.browserDownloadTask.traceId }).then(response => {
          if (!response?.ok) throw Error(response?.message || t('downloadStopFailed'));
          renderBrowserDownloadTask(response.task);
        }));
      }
      if (current.currentTask.state === 'running') {
        stops.push(nativeRequest({ action: 'cancelDownload', taskId: current.currentTask.id }).then(response => renderTask(response.data.task)));
      }
      const failures = (await Promise.allSettled(stops))
        .filter(result => result.status === 'rejected').map(result => String(result.reason?.message || result.reason));
      if (!destroyed && revision === recognitionRevision && failures.length) message(t('downloadStopFailed', { message: failures.join(' / ') }), true);
    } finally {
      patch({ busy: false });
    }
  }

  /** @param {string} choice @param {string[]|null} tools */
  async function answerStandardPrompt(choice, tools = null) {
    const current = currentState();
    const state = current.unifiedAnalysis?.request;
    if (!state?.prompt || current.busy || current.analysisRunning || current.downloadRunning) return;
    const revision = recognitionRevision;
    analysisCommandPending = true;
    patch({ busy: true });
    try {
      const reply = await chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_RESOLVE_ANALYSIS_PROMPT',
        request: { sourceTabId: current.sourceTabId, url: current.sourceUrl,
          playlistScope: current.playlistScope,
          startedAt: state.startedAt, discard: choice === 'cancel' && state.prompt.kind === 'videoOrPlaylist' } });
      if (destroyed || revision !== recognitionRevision) return;
      if (!reply?.ok) throw Error(reply?.message || t('analysisNotRunning'));
      renderUnifiedAnalysisResponse(reply.data);
    } finally {
      if (!destroyed && revision === recognitionRevision) {
        analysisCommandPending = false;
        patch({ busy: false });
      }
    }
    if (choice === 'cancel') return;
    if (choice === 'current' || choice === 'playlist') {
      return analyze(null, state.toolsChosen ? state.analysisTools : null, choice);
    }
    if (choice === 'tools') return analyze(null, tools, state.scopeChoice ?? 'auto');
  }

  async function saveSiteCookies(source) {
    const current = currentState();
    if (current.busy || current.analysisRunning || current.downloadRunning || current.cookieSaveRunning) return;
    patch({ cookieSaveRunning: true, cookieSaveMessage: '', cookieSaveError: false });
    try {
      const url = await optionsSourceUrl(source);
      if (!url) {
        patch({ cookieSaveMessage: t('cookieSaveNoPage'), cookieSaveError: true });
        return;
      }
      const origins = await sitePermissionOrigins(url);
      if (!await ensureSitePermissions(origins)) {
        patch({ cookieSaveMessage: t('permissionRequired'), cookieSaveError: true });
        return;
      }
      const liveUrl = await optionsSourceUrl(source);
      if (!liveUrl) {
        patch({ cookieSaveMessage: t('cookieSaveNoPage'), cookieSaveError: true });
        return;
      }
      const response = await nativeRequest({
        action: 'saveBrowserCookies',
        url: liveUrl,
        sourceTabId: source.tabId,
      });
      patch({
        cookieSaveMessage: t(response.data?.autoUpdateEnabled === true ? 'cookieSaveSuccess' : 'cookieSaveAutoUpdateUnavailable'),
        cookieSaveError: response.data?.autoUpdateEnabled !== true,
      });
    } catch (error) {
      patch({ cookieSaveMessage: error.message || t('cookieSaveFailed'), cookieSaveError: true });
    } finally {
      patch({ cookieSaveRunning: false });
    }
  }

  async function chooseDirectory() {
    const current = currentState();
    if (current.busy || current.analysisRunning || current.downloadRunning) return;
    patch({ busy: true });
    try {
      await nativeRequest({ action: 'chooseDirectory' });
      await loadPreferences();
    } catch (error) {
      message(error.message, true);
    } finally {
      patch({ busy: false });
    }
  }

  async function openDirectory() {
    const current = currentState();
    if (
      current.busy
      || current.analysisRunning
      || current.downloadRunning
      || !current.outputDirectory
    ) return;
    patch({ busy: true });
    try {
      await nativeRequest({ action: 'openDirectory' });
    } catch (error) {
      message(t('openFolderFailed', { message: error.message }), true);
    } finally {
      patch({ busy: false });
    }
  }

  function destroy() {
    destroyed = true;
    bulkReader?.disconnect();
    recognitionRevision += 1;
    pageSource.destroy();
    chrome.runtime.onMessage.removeListener(runtimeListener);
    chrome.storage.onChanged.removeListener(storageListener);
    window.removeEventListener('focus', refreshTaskOnVisibility);
    document.removeEventListener('visibilitychange', refreshTaskOnVisibility);
  }

  async function initOptions() {
    chrome.storage.onChanged.addListener(storageListener);
    await loadPreferences().catch(error => message(t('toolSettingsFailed', { message: error.message }), true));
    // Only Background knows whether both the tool badges and session settings are fresh.
    void chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_ENSURE_TOOL_STATUS' }).catch(() => {});
  }

  async function init() {
    chrome.runtime.onMessage.addListener(runtimeListener);
    window.addEventListener('focus', refreshTaskOnVisibility);
    document.addEventListener('visibilitychange', refreshTaskOnVisibility);
    await Promise.all([initOptions(), pageSource.start()]);
  }

  return {
    subscribe,
    init,
    initOptions,
    destroy,
    analyze,
    answerStandardPrompt,
    retryAnalysis: backend => analyze(backend),
    dismissAnalysisError,
    stopAnalysis,
    setGalleryDownloadMode,
    setGalleryRange,
    galleryModeForGroup,
    toggleGalleryGroup,
    downloadSelected,
    downloadGalleryItem: index => downloadSelected(index),
    exportTrack,
    queueItemAction,
    outputItemAction,
    galleryOutputAction,
    openGalleryAlbum,
    openGalleryAlbumAll,
    stopDownload,
    resolvePlaylistItem,
    loadMorePlaylist,
    playlistResolving,
    musicNotice: message,
    setChoice,
    setSubtitle,
    chooseDirectory,
    openDirectory,
    saveSiteCookies,
    setAlbumWheelMode,
  };
}
