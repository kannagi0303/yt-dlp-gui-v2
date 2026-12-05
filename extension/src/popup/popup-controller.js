import { get, writable } from 'svelte/store';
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
import { completeBackendFailure, pendingBackendAnalyses, shouldAcceptBackendUpdate } from '../shared/analysis-state.js';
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
import { ANALYSIS_TOOLS_KEY, ANALYSIS_DETECTION_KEY, normalizedAnalysisTools,
  enabledAnalysisTools, detectedAnalysisTools } from '../shared/analysis-tool-preferences.js';
import { ALBUM_WHEEL_KEY, normalizedAlbumWheelMode } from '../shared/album-preferences.js';
import { rangeForTimeline, timelineRange } from '../shared/gallery-timeline-range.js';
import { optionsSourceUrl } from '../options/options-source.js';

import { galleryItemLocked, galleryOutputRecord, itemOutputRecord, itemTaskState, videoItemLocked } from './popup-view-model.js';

const ANALYSIS_EVENT = 'YT_DLP_GUI_ANALYSIS_EVENT';

function initialState() {
  return {
    analysisView: 'idle',
    recognized: null,
    recognitionPending: true,
    analysis: null,
    unifiedAnalysis: null,
    analysisStorageScope: null,
    analysisByBackend: { y: null, g: null },
    analysisErrors: { y: '', g: '' },
    selectionsByBackend: { y: new Set(), g: new Set() },
    knownCountsByBackend: { y: 0, g: 0 },
    busy: false,
    analysisRunning: false,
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
    playlistSelectable: false,
    playlistItemLimit: 32,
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
    analysisTools: normalizedAnalysisTools(),
    toolDetection: null,
    toolDetectionRunning: false,
    toolPreferenceSaving: false,
    toolSettingsMessage: '',
    toolSettingsError: false,
  };
}

function normalizedPlaylistItemLimit(value) {
  return Math.max(1, Math.min(100, Math.round(Number(value) || 32)));
}

function nativeRequest(request) {
  return chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_NATIVE_REQUEST', request }).then(response => {
    if (!response?.ok) {
      const error = new Error(response?.message || t('hostRejected'));
      error.helpUrl = response?.helpUrl || '';
      throw error;
    }
    return response;
  });
}

export function createPopupController() {
  const state = writable(initialState());
  let matcherWorker;
  const matcherIndexUrl = chrome.runtime.getURL('resources/extractor-index.json');
  let recognitionRevision = 0;
  let restoreRevision = 0;
  let matcherFailure = '';
  let destroyed = false;

  const patch = values => state.update(current => ({ ...current, ...values }));
  const pageSource = createPopupPageSource({
    captureSnapshot: capturePagePreview,
    onPage(tab, changed, documentReset) {
      patch({ sourceTabId: tab.id, sourceUrl: tab.url || '' });
      if (!changed) return;
      const current = get(state);
      patch({
        pageResetRevision: current.pageResetRevision + (documentReset ? 1 : 0),
        sourcePageSnapshot: null,
        sourcePageTitle: '',
        sourceSiteIconUrl: chrome.runtime.getURL(builtinSiteIconPath(tab.url || '') || 'resources/site-icons/Web.svg'),
        analysisRunning: false,
        busy: current.analysisRunning ? false : current.busy,
        messageText: '', messageError: false, helpUrl: '',
      });
      void recognizeUrl(tab.url || '').catch(error => {
        if (!destroyed && get(state).sourceUrl === (tab.url || '')) message(error.message, true);
      });
    },
    onSnapshot(tab, snapshot) {
      patch({ sourcePageSnapshot: snapshot,
        sourcePageTitle: String(snapshot?.title || tab.title || '').trim() });
    },
    onError(error) { message(error.message, true); },
  });

  const onMatcherError = event => {
    matcherFailure = event.message || t('matcherIndexLoadFailed');
    if (destroyed) return;
    patch({
      recognized: null,
      recognitionPending: false,
      recognitionText: matcherFailure,
      recognitionVisible: true,
    });
  };
  const message = (text = '', error = false, helpUrl = '') => patch({
    messageText: text,
    messageError: error,
    helpUrl,
  });
  const showAnalysisFailure = (rawMessage, helpUrl = '') => {
    const detail = String(rawMessage || '').trim();
    message(t('analysisFailed', { message: detail }), true, helpUrl);
  };
  const scopedStorageKey = (prefix, current = get(state)) =>
    `${prefix}:tab:${current.sourceTabId}:${current.analysisStorageScope ?? current.playlistScope}:${pageCacheUrl(current.sourceUrl)}`;

  function persistChoices(choices) {
    patch({ choices });
    chrome.storage.session.set({ [scopedStorageKey('choices')]: choices });
  }

  function setSubtitle(index, key) {
    const current = get(state);
    const item = current.analysis?.items?.[index];
    if (!item) return;
    const subtitle = subtitleChoices(item).find(option => subtitleTrackKey(option) === key);
    if (key && !subtitle) return;
    setChoice(index, { subtitleTrackKey: subtitleTrackKey(subtitle),
      subtitleLanguage: subtitle?.language || '', subtitleAutomatic: Boolean(subtitle?.automatic) });
  }

  function setChoice(index, values) {
    const current = get(state);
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
    const current = get(state);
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

  function applyPageSnapshotFallback(data, current = get(state)) {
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
    const current = get(state);
    const live = current.unifiedAnalysis ? { ok: true, data: current.unifiedAnalysis } : null;
    if (preferFreshUnifiedAnalysisResponse(live, response)?.data !== document) return;
    patch({ unifiedAnalysis: document,
      analysisStorageScope: document.request.playlistScope ?? current.analysisStorageScope ?? current.playlistScope });
    for (const backend of ['y', 'g']) {
      const group = document[backend === 'y' ? 'yt-dlp' : 'gallery-dl'];
      const status = group?.status || 'pending';
      const info = group?.info || {};
      const pending = ['pending', 'analyzing'].includes(status);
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
      patch({ analysisErrors: { ...get(state).analysisErrors,
        [backend]: (['failed', 'interrupted'].includes(status) || (status === 'unavailable' && document.request.status === 'unavailable'))
          ? info.message || document.request.message || t('nativeAnalysisFailed') : '' } });
    }
    const available = ['y', 'g'].filter(backend =>
      !['notMatched', 'disabled', 'pending', 'unavailable'].includes(document[backend === 'y' ? 'yt-dlp' : 'gallery-dl']?.status));
    const running = document.request.status === 'analyzing';
    patch({ analysisRunning: running });
    if (!running && document['yt-dlp']?.info?.playlistRequired) {
      patch({ playlistScope: 'playlist', playlistSelectable: false, scopeLabel: t('fullPlaylist') });
    }
    if (!running && document.request.status === 'notFound') {
      message(t('noDownloadableMedia'));
    } else if (!running && document.request.status === 'unavailable') {
      // The dependency-specific error card provides the installation action.
      message();
    } else if (!running && document.request.status === 'notMatched') {
      patch({ analysis: null, analysisView: 'idle' });
      message(t('noMatchingExtractor'), true);
    } else if (!running && available.length && !available.some(backend =>
      get(state).analysisByBackend[backend]?.items?.length)) {
      const detail = available.map(backend => {
        const group = document[backend === 'y' ? 'yt-dlp' : 'gallery-dl'];
        return group?.info?.message || '';
      }).filter(Boolean).join(' / ');
      if (detail && !Object.values(get(state).analysisErrors).some(Boolean)) showAnalysisFailure(detail, response.helpUrl);
    }
  }

  function renderBackendAnalysis(backend, data) {
    if (!['y', 'g'].includes(backend)) return;
    const current = get(state);
    if (!shouldAcceptBackendUpdate(current, backend, data)) return;
    if (backend === 'y') applyPageSnapshotFallback(data, current);
    const analysisByBackend = { ...current.analysisByBackend, [backend]: data };
    const selectedIndices = new Set(current.selectionsByBackend[backend]);
    const knownCount = current.knownCountsByBackend[backend] || 0;
    for (let index = knownCount; index < data.items.length; index += 1) {
      selectedIndices.add(index);
    }
    for (const index of selectedIndices) {
      if (index >= data.items.length) selectedIndices.delete(index);
    }
    const running = Object.values(analysisByBackend).some(result => Boolean(result?.analyzing));
    patch({
      analysisByBackend,
      // Existing yt-dlp settings pages keep an explicit yt-dlp-only projection.
      analysis: analysisByBackend.y,
      selectionsByBackend: { ...current.selectionsByBackend, [backend]: selectedIndices },
      knownCountsByBackend: { ...current.knownCountsByBackend, [backend]: Math.max(knownCount, data.items.length) },
      analysisView: Object.values(analysisByBackend).some(result => result?.items?.length)
        ? 'results' : running ? 'loading' : 'idle',
      analysisRunning: running,
    });
    if (!data.analyzing && !data.stopped) {
      const key = `${scopedStorageKey('selection')}${backend === 'g' ? ':g' : ''}`;
      chrome.storage.session.set({ [key]: [...selectedIndices].sort((a, b) => a - b) });
    }
  }

  async function restoreScopedPageState(expectedRevision = recognitionRevision) {
    const expectedRestore = ++restoreRevision;
    const current = get(state);
    if (!Number.isInteger(current.sourceTabId) || !current.sourceUrl) return;
    const choicesKey = scopedStorageKey('choices', current);
    const removedKey = scopedStorageKey('removedVideoItems', current);
    const selectionKey = scopedStorageKey('selection', current);
    const galleryModesKey = scopedStorageKey('galleryModes', current);
    // The background is the single authority for analysis state. There is no
    // popup-owned cache and no second copy of a completed result in local.
    const [saved, snapshot] = await Promise.all([
      chrome.storage.session.get([
        choicesKey, removedKey, selectionKey, `${selectionKey}:g`, galleryModesKey, scopedStorageKey('galleryRanges', current),
      ]),
      chrome.runtime.sendMessage({
        type: 'YT_DLP_GUI_ANALYSIS_SNAPSHOT',
        request: {
          sourceTabId: current.sourceTabId,
          playlistScope: current.analysisStorageScope ?? current.playlistScope,
          url: current.sourceUrl,
        },
      }).catch(() => null),
    ]);
    if (destroyed || expectedRevision !== recognitionRevision || expectedRestore !== restoreRevision) return;
    const previous = get(state);
    if (previous.unifiedAnalysis !== current.unifiedAnalysis) return; // A live frame already owns newer state.
    if (previous.sourceTabId !== current.sourceTabId
        || previous.playlistScope !== current.playlistScope
        || pageCacheUrl(previous.sourceUrl) !== pageCacheUrl(current.sourceUrl)) return;

    const restoredSelected = {
      y: new Set(saved[selectionKey] || []),
      g: new Set(saved[`${selectionKey}:g`] || []),
    };
    patch({
      choices: saved[choicesKey] || {},
      removedQueueItems: saved[removedKey] || null,
      galleryModes: saved[galleryModesKey] || {},
      galleryRanges: saved[scopedStorageKey('galleryRanges', current)] || {},
      selectionsByBackend: restoredSelected,
      knownCountsByBackend: {
        y: Array.isArray(saved[selectionKey]) ? snapshot?.data?.data?.['yt-dlp']?.items?.length || 0 : 0,
        g: Array.isArray(saved[`${selectionKey}:g`]) ? snapshot?.data?.data?.['gallery-dl']?.items?.length || 0 : 0,
      },
      analysisStorageScope: current.analysisStorageScope ?? current.playlistScope,
      analysisByBackend: { y: null, g: null },
      unifiedAnalysis: null,
      analysisErrors: { y: '', g: '' },
    });
    if (snapshot?.ok && snapshot.data) renderUnifiedAnalysisResponse(snapshot.data);
  }

  function renderTask(task = { state: 'idle' }) {
    const previous = get(state).currentTask;
    if (previous.id && (!task.id || (task.id !== previous.id && (task.startedAt || 0) < (previous.startedAt || 0)))) return;
    if (task.id && task.id === previous.id && (task.revision || 0) <= (previous.revision || 0)) return;
    const downloadRunning = ['running', 'stopping'].includes(task.state)
      || ['running', 'stopping'].includes(get(state).browserDownloadTask.state);
    patch({ currentTask: task, downloadRunning });
    if (task.state === 'running') {
      const percent = Math.max(0, Math.min(100, Number(task.percent) || 0));
      const batch = task.itemCount > 1 ? `${Math.min(task.itemCount, task.itemIndex || task.completedItems + 1)} / ${task.itemCount}` : '';
      const detail = [
        batch,
        task.downloaded && task.total ? `${task.downloaded} / ${task.total}` : task.downloaded,
        task.speed,
        task.eta ? t('remaining', { eta: task.eta }) : '',
      ].filter(Boolean).join(' · ');
      message(`${task.title || t('downloading')} · ${percent.toFixed(0)}%${detail ? ` · ${detail}` : ''}`);
    } else if (task.state === 'stopping') {
      message(t('downloadStopping'));
    } else if (task.state === 'stopped') {
      message(task.dialogDismissed ? '' : t('downloadStopped'));
    } else if (task.state === 'completed') {
      message(task.itemCount > 1
        ? t('completedItems', { count: task.itemCount })
        : t('completedValue', { value: task.outputPath || task.title || t('downloadComplete') }));
    } else if (task.state === 'failed') {
      message(task.message || t('downloadFailed'), true, task.helpUrl);
    }
  }

  function scopeLabelKey(url, scope) {
    if (scope.value === 'playlist') return 'fullPlaylist';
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
      analysis: null,
      unifiedAnalysis: null,
      analysisStorageScope: null,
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
      const snapshotSiteName = String(get(state).sourcePageSnapshot?.siteName || '').trim();
      patch({
        sourceSiteName: snapshotSiteName || hostname || t('genericDownload'),
        playlistScope: scope.value,
        playlistSelectable: scope.selectable,
        scopeLabel: t(scopeLabelKey(sourceUrl, scope)),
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
    if (matcherFailure) {
      patch({
        recognitionPending: false,
        recognitionText: matcherFailure,
        recognitionVisible: true,
      });
    } else {
      matcherWorker.postMessage({ id, url: sourceUrl, indexUrl: matcherIndexUrl });
    }
    await restoreScopedPageState(id);
  }

  const onMatcherMessage = async ({ data }) => {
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
    const recognized = normalizeRecognitionForAnalysis(data.result, get(state).sourceUrl);
    const matchedName = String(recognized.name || '').trim();
    const current = get(state);
    const snapshotSiteName = String(current.sourcePageSnapshot?.siteName || '').trim();
    const scope = current.unifiedAnalysis?.['yt-dlp']?.info?.playlistRequired
      ? { value: 'playlist', selectable: false }
      : pageDownloadScope(current.sourceUrl, recognized.y?.sourceScope);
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
      playlistScope: scope.value,
      playlistSelectable: scope.selectable,
      scopeLabel: t(scopeLabelKey(current.sourceUrl, scope)),
      recognitionPending: false,
      sourceSiteName,
      recognitionText: recognized.kind === 'known' ? '' : t('generic'),
      recognitionVisible: recognized.kind !== 'known',
    });
    if (scope.value !== current.playlistScope && !current.unifiedAnalysis) {
      patch({ analysisStorageScope: scope.value });
      await restoreScopedPageState(data.id);
    }
  };

  function renderBrowserDownloadTask(task = { state: 'idle' }) {
    const current = get(state);
    if ((task.revision || 0) < (current.browserDownloadTask.revision || 0)) return;
    patch({ browserDownloadTask: task, downloadRunning: ['running', 'stopping'].includes(task.state)
      || ['running', 'stopping'].includes(current.currentTask.state) });
    if (task.state === 'failed') message(task.message || t('downloadFailed'), true);
  }

  const runtimeListener = value => {
    if (value?.type === 'YT_DLP_GUI_TASK_EVENT') {
      renderTask(value.task);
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
    if (area === 'session' && changes.activeTask?.newValue) renderTask(changes.activeTask.newValue);
    if (area === 'session' && changes.browserDownloadTask?.newValue) renderBrowserDownloadTask(changes.browserDownloadTask.newValue);
    if (area === 'local' && (changes.v2DownloadDirectory || changes.playlistItemLimit || changes[GALLERY_DOWNLOAD_STORAGE_KEY]
        || changes[ANALYSIS_TOOLS_KEY] || changes[ANALYSIS_DETECTION_KEY] || changes[ALBUM_WHEEL_KEY])) {
      loadPreferences();
    }
  };

  async function loadPreferences() {
    const saved = await chrome.storage.local.get([
      'v2DownloadDirectory', 'playlistItemLimit', GALLERY_DOWNLOAD_STORAGE_KEY,
      ANALYSIS_TOOLS_KEY, ANALYSIS_DETECTION_KEY, ALBUM_WHEEL_KEY,
    ]);
    patch({
      playlistItemLimit: normalizedPlaylistItemLimit(saved.playlistItemLimit),
      outputDirectory: saved.v2DownloadDirectory || '',
      galleryDownloadMode: normalizeGalleryDownloadMode(saved[GALLERY_DOWNLOAD_STORAGE_KEY]),
      analysisTools: normalizedAnalysisTools(saved[ANALYSIS_TOOLS_KEY]),
      albumWheelMode: normalizedAlbumWheelMode(saved[ALBUM_WHEEL_KEY]),
      toolDetection: saved[ANALYSIS_DETECTION_KEY] || null,
      preferencesLoaded: true,
    });
  }

  async function setAlbumWheelMode(value) {
    const current = get(state);
    if (!current.preferencesLoaded || current.albumPreferenceSaving) return;
    const albumWheelMode = normalizedAlbumWheelMode(value);
    patch({ albumWheelMode, albumPreferenceSaving: true, albumSettingsMessage: '' });
    try { await chrome.storage.local.set({ [ALBUM_WHEEL_KEY]: albumWheelMode }); }
    catch (error) { patch({ albumWheelMode: current.albumWheelMode,
      albumSettingsMessage: t('albumSettingsFailed', { message: error.message }) }); }
    finally { patch({ albumPreferenceSaving: false }); }
  }

  async function setAnalysisTool(tool, enabled) {
    const current = get(state);
    if (!['y', 'g'].includes(tool) || !current.preferencesLoaded || current.busy
        || current.analysisRunning || current.downloadRunning || current.toolDetectionRunning || current.toolPreferenceSaving) return;
    const analysisTools = { ...current.analysisTools, [tool]: Boolean(enabled) };
    patch({ analysisTools, toolPreferenceSaving: true });
    try {
      await chrome.storage.local.set({ [ANALYSIS_TOOLS_KEY]: analysisTools });
      patch({ analysisTools, toolSettingsMessage: '', toolSettingsError: false });
    } catch (error) {
      patch({ analysisTools: current.analysisTools, toolSettingsMessage: t('toolSettingsFailed', { message: error.message }), toolSettingsError: true });
    } finally {
      patch({ toolPreferenceSaving: false });
    }
  }

  async function detectAnalysisTools() {
    const current = get(state);
    if (!current.preferencesLoaded || current.busy || current.analysisRunning
        || current.downloadRunning || current.toolDetectionRunning || current.toolPreferenceSaving) return;
    patch({ toolDetectionRunning: true, toolSettingsMessage: '', toolSettingsError: false });
    try {
      const detection = await refreshToolDetection();
      if (!detection) throw new Error(t('hostRejected'));
      // Status observations do not change the user's enabled-tool preferences.
      patch({ toolSettingsMessage: detection.g == null ? t('toolDetectionLegacy') : t('toolDetectionDone') });
    } catch (error) {
      patch({ toolSettingsMessage: t('toolSettingsFailed', { message: error.message }), toolSettingsError: true });
    } finally {
      patch({ toolDetectionRunning: false });
    }
  }

  function galleryModeForGroup(group, current = get(state)) {
    return normalizeGalleryDownloadMode(current.galleryModes[group.key] ?? current.galleryDownloadMode);
  }

  async function setGalleryRange(key, value) {
    const current = get(state);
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
    const current = get(state);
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

  // Refresh on open/focus, not on a timer or each website URL. The Host
  // revalidates actual presence in every analysis plan, even if this probe fails.
  let statusProbe;
  function refreshToolDetectionOnVisibility() {
    if (!destroyed && document.visibilityState === 'visible') void refreshToolDetection();
  }
  function refreshToolDetection() {
    if (!statusProbe) statusProbe = nativeRequest({ action: 'status' })
      .then(response => { const detection = detectedAnalysisTools(response.data);
        if (!destroyed) patch({ toolDetection: detection }); return detection; })
      .catch(() => { if (!destroyed) patch({ toolDetection: null }); return null; })
      .finally(() => { statusProbe = null; });
    return statusProbe;
  }

  async function restoreTask() {
    await Promise.all([
      chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_TASK_STATUS' })
        .then(response => { if (response?.ok) renderTask(response.data.task); }),
      chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS' })
        .then(response => { if (response?.ok) renderBrowserDownloadTask(response.task); }),
    ]);
  }

  async function analyze(retryBackend = null) {
    const current = get(state);
    const expectedRevision = recognitionRevision;
    if (!current.preferencesLoaded || current.toolDetectionRunning || current.toolPreferenceSaving || current.busy
        || current.analysisRunning || current.downloadRunning || current.recognitionPending || !current.recognized) return;
    if (retryBackend != null && (!['y', 'g'].includes(retryBackend) || !current.analysisErrors[retryBackend])) return;
    const analysisTools = retryBackend ? [retryBackend] : enabledAnalysisTools(current.analysisTools);
    if (!analysisTools.length) { message(t('selectAnalysisTool'), true); return; }
    if (!await ensureSitePermissions([new URL(current.sourceUrl).origin + '/*'])) {
      message(t('permissionRequired'), true);
      return;
    }
    if (destroyed || expectedRevision !== recognitionRevision) return;
    const latest = get(state);
    if (latest.busy || latest.analysisRunning || latest.downloadRunning
        || latest.recognitionPending || latest.recognized !== current.recognized
        || latest.playlistScope !== current.playlistScope
        || (retryBackend && latest.unifiedAnalysis !== current.unifiedAnalysis)) return;
    const requestScope = retryBackend
      ? current.analysisStorageScope ?? current.playlistScope : current.playlistScope;
    restoreRevision += 1; // A new command supersedes any in-flight initial snapshot.
    // Choices saved by earlier releases were keyed by result index only.
    // Bind them to the old results before a new analysis can reorder the list.
    if (analysisTools.includes('y')) {
      patch({ removedQueueItems: null });
      chrome.storage.session.remove(scopedStorageKey('removedVideoItems', { ...current, analysisStorageScope: requestScope })).catch(console.warn);
      const choices = { ...latest.choices };
      for (const [index, choice] of Object.entries(choices)) {
        if (choice.sourceItemIdentity) continue;
        const item = latest.analysis?.items?.[index];
        if (item) choices[index] = { ...choice, sourceItemIdentity: popupChoiceItemIdentity(item) };
        else delete choices[index];
      }
      persistChoices(choices);
    }
    const pending = pendingBackendAnalyses(analysisTools, current.playlistItemLimit);
    const analysisByBackend = retryBackend
      ? { ...current.analysisByBackend, [retryBackend]: pending[retryBackend] } : pending;
    patch({
      busy: true,
      analysisStorageScope: requestScope,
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
        analysisTools,
        ...(retryBackend ? { retryBackend, retryStartedAt: current.unifiedAnalysis?.request?.startedAt } : {}),
        url: current.sourceUrl,
        playlistScope: requestScope,
        itemLimit: current.playlistItemLimit,
        sourceTabId: current.sourceTabId,
      });
      if (!destroyed && expectedRevision === recognitionRevision && current.sourceUrl === get(state).sourceUrl) {
        renderUnifiedAnalysisResponse(response.data);
      }
    } catch (error) {
      if (!destroyed && expectedRevision === recognitionRevision && current.sourceUrl === get(state).sourceUrl) {
        if (retryBackend) {
          const { switchTo: _switchTo, ...failed } = completeBackendFailure(get(state), retryBackend, error.message);
          patch(failed);
        } else showAnalysisFailure(error.message, error.helpUrl);
      }
    } finally {
      if (!destroyed && expectedRevision === recognitionRevision && current.sourceUrl === get(state).sourceUrl) {
        patch({ busy: false });
      }
    }
  }

  async function stopAnalysis() {
    const current = get(state);
    if (current.busy || !current.analysisRunning) return;
    patch({ busy: true });
    try {
      try {
        const response = await nativeRequest({
          action: 'cancelAnalysis',
          url: current.sourceUrl,
          playlistScope: current.analysisStorageScope ?? current.playlistScope,
          sourceTabId: current.sourceTabId,
        });
        renderUnifiedAnalysisResponse(response.data);
      } catch (error) {
        showAnalysisFailure(error.message, error.helpUrl);
      }
    } finally {
      patch({ busy: false });
    }
  }

  async function queueItemAction(key) {
    const current = get(state);
    const results = popupResultItems(current);
    const result = results.find(item => item.key === key);
    if (!result || current.busy || current.analysisRunning) return;
    const row = itemTaskState(current, result.index, key);
    const stop = row?.state === 'running';
    const queued = row?.state === 'queued';
    const browser = row?.transport === 'browser';
    const task = browser ? current.browserDownloadTask : current.currentTask;
    if (row?.state === 'stopping' || (queued && task.state !== 'running')) return;
    if (!stop && results.length <= 1) return;
    const startedAt = current.unifiedAnalysis?.request?.startedAt;
    if (startedAt == null) return;
    const revision = recognitionRevision;
    const storageKey = scopedStorageKey('removedVideoItems', current);
    patch({ busy: true });
    try {
      const request = { sourceItemKey: key, operation: stop ? 'stop' : 'remove' };
      if ((stop || queued) && browser) {
        const response = await chrome.runtime.sendMessage({
          type: 'YT_DLP_GUI_BROWSER_DOWNLOAD_ITEM', traceId: task.traceId, ...request,
        });
        if (!response?.ok) throw Error(response?.message || t('downloadItemChanged'));
        renderBrowserDownloadTask(response.task);
      } else if (stop || queued) {
        const response = await nativeRequest({ action: 'changeDownloadItem', taskId: task.id, ...request });
        renderTask(response.data.task);
      }
      if (!stop) {
        const latest = get(state);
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
    const current = get(state);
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
    const current = get(state);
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
    const current = get(state);
    if (current.busy || current.analysisRunning || current.downloadRunning) return;
    const item = current.analysis?.items?.[index];
    if (!item || videoItemRemoved(current, index)) return;
    const choice = resolvePopupDownloadChoice(item, current.choices[index], current.analysis);
    const request = buildTrackExportRequest(item, choice, kind);
    if (!request) return;
    patch({ busy: true });
    try {
      if (!await ensureSitePermissions([`${new URL(item.url).origin}/*`])) {
        message(t('permissionRequired'), true);
        return;
      }
      // Check the actual running Host, not a cached analysis protocol.
      const status = await nativeRequest({ action: 'status' });
      if (!status.data?.protocol?.capabilities?.includes('download.track-export.v1')) {
        message(t('nativeTrackExportUpgradeRequired'), true);
        return;
      }
      const response = await nativeRequest({ ...request,
        sourcePageUrl: current.sourceUrl, sourceTabId: current.sourceTabId,
        sourceItemIndex: index, sourceItemKey: `y:${index}`,
        sourceAnalysisStartedAt: current.unifiedAnalysis?.request?.startedAt,
      });
      renderTask(response.data.task);
    } catch (error) {
      message(error.message || t('downloadFailed'), true, error.helpUrl);
    } finally { patch({ busy: false }); }
  }

  async function downloadSelected(onlyGalleryIndex = null) {
    const current = get(state);
    if (current.busy || current.downloadRunning || current.analysisRunning) return;
    const selected = onlyGalleryIndex === null ? selectedPopupResults(current)
      : popupResultItems(current).filter(result => result.backend === 'g' && result.index === onlyGalleryIndex);
    if (!selected.length) return;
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
          sourceSelectionKey: popupDownloadSelectionKey(result.item, choice),
          sourcePageUrl: current.sourceUrl,
          sourceTabId: current.sourceTabId,
          sourceItemIndex: result.index,
          sourceItemKey: result.key,
          sourceAnalysisStartedAt: current.unifiedAnalysis?.request?.startedAt,
        };
      });
      const requests = [...videoRequests, ...galleryRequests];
      if (requests.length > 100) {
        message(t('downloadListInvalid'), true);
        return;
      }
      const browserGroups = browserDownloads.map(({ group }) => group);
      const origins = [...new Set([
        ...galleryDownloadOrigins(browserGroups),
        ...videoRequests.map(request => `${new URL(request.url).origin}/*`),
      ])];
      if (!await ensureSitePermissions(origins)) {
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
          const response = await nativeRequest({ action: 'downloadBatch', requests });
          renderTask(response.data.task);
        }
      } catch (error) {
        message(error.message || t('browserDownloadUnavailable'), true, error.helpUrl);
      } finally { patch({ busy: false }); }
    } catch (error) {
      message(error.message, true, error.helpUrl);
    }
  }

  async function openGalleryAlbum(index) {
    const current = get(state);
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
    const current = get(state);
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
    const current = get(state);
    if (current.busy || !current.downloadRunning) return;
    patch({ busy: true });
    try {
      const stops = [];
      if (current.browserDownloadTask.state === 'running') {
        stops.push(chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_BROWSER_DOWNLOAD_STOP' }).then(response => {
          if (!response?.ok) throw Error(response?.message || t('downloadStopFailed'));
          renderBrowserDownloadTask(response.task);
        }));
      }
      if (current.currentTask.state === 'running') {
        stops.push(nativeRequest({ action: 'cancelDownload' }).then(response => renderTask(response.data.task)));
      }
      const failures = (await Promise.allSettled(stops))
        .filter(result => result.status === 'rejected').map(result => String(result.reason?.message || result.reason));
      if (failures.length) message(t('downloadStopFailed', { message: failures.join(' / ') }), true);
    } finally {
      patch({ busy: false });
    }
  }

  async function setPlaylistScope(playlistScope) {
    const current = get(state);
    if (current.busy || current.analysisRunning || current.downloadRunning || current.playlistScope === playlistScope) return;
    patch({
      playlistScope,
      analysisStorageScope: playlistScope,
      analysis: null,
      unifiedAnalysis: null,
      analysisByBackend: { y: null, g: null },
      analysisErrors: { y: '', g: '' },
      choices: {},
      removedQueueItems: null,
      galleryModes: {},
      selectionsByBackend: { y: new Set(), g: new Set() },
      galleryRanges: {},
      knownCountsByBackend: { y: 0, g: 0 },
      analysisView: 'idle',
    });
    message();
    await restoreScopedPageState();
  }

  async function setPlaylistItemLimit(value) {
    const playlistItemLimit = normalizedPlaylistItemLimit(value);
    patch({ playlistItemLimit });
    await chrome.storage.local.set({ playlistItemLimit });
  }

  function toggleSelection(index, selected) {
    const current = get(state);
    if (videoItemLocked(current, index)) return;
    const selectedIndices = new Set(current.selectionsByBackend.y);
    if (selected) selectedIndices.add(index);
    else selectedIndices.delete(index);
    patch({ selectionsByBackend: {
      ...current.selectionsByBackend,
      y: new Set(selectedIndices),
    } });
    chrome.storage.session.set({
      [scopedStorageKey('selection')]:
        [...selectedIndices].sort((a, b) => a - b),
    });
  }

  async function saveSiteCookies(source) {
    const current = get(state);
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
    const current = get(state);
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
    const current = get(state);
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
    recognitionRevision += 1;
    pageSource.destroy();
    matcherWorker?.terminate();
    chrome.runtime.onMessage.removeListener(runtimeListener);
    chrome.storage.onChanged.removeListener(storageListener);
    window.removeEventListener('focus', refreshTaskOnVisibility);
    window.removeEventListener('focus', refreshToolDetectionOnVisibility);
    document.removeEventListener('visibilitychange', refreshToolDetectionOnVisibility);
    document.removeEventListener('visibilitychange', refreshTaskOnVisibility);
  }

  async function initOptions() {
    chrome.storage.onChanged.addListener(storageListener);
    window.addEventListener('focus', refreshToolDetectionOnVisibility);
    document.addEventListener('visibilitychange', refreshToolDetectionOnVisibility);
    await loadPreferences().catch(error => patch({ toolSettingsMessage: t('toolSettingsFailed', { message: error.message }), toolSettingsError: true }));
    await refreshToolDetection();
  }

  async function init() {
    matcherWorker = new Worker(chrome.runtime.getURL('build/matcher-worker.js'), { type: 'module' });
    matcherWorker.onerror = onMatcherError;
    matcherWorker.onmessage = onMatcherMessage;
    chrome.runtime.onMessage.addListener(runtimeListener);
    window.addEventListener('focus', refreshTaskOnVisibility);
    document.addEventListener('visibilitychange', refreshTaskOnVisibility);
    await Promise.all([initOptions(), pageSource.start(), restoreTask()]);
  }

  return {
    subscribe: state.subscribe,
    init,
    initOptions,
    destroy,
    analyze,
    retryAnalysis: backend => analyze(backend),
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
    setPlaylistScope,
    setPlaylistItemLimit,
    toggleSelection,
    setChoice,
    setSubtitle,
    chooseDirectory,
    openDirectory,
    saveSiteCookies,
    setAnalysisTool,
    setAlbumWheelMode,
    detectAnalysisTools,
  };
}
