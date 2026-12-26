import {
  availableContentKinds,
  formatsForContent,
  outputFormatsForChoice,
  subtitleChoices,
} from '../shared/media-download-options.js';
import { customRangesFromChoice, rangeSummary } from '../shared/download-sections.js';
import { selectedChapterIndicesFromChoice } from '../shared/download-chapter-range.js';
import { videoItemRemoved } from './popup-result-list.js';
import { t } from '../shared/i18n.js';
import { downloadSourceKey } from '../shared/download-identity.js';
import { normalItemCompletion } from '../shared/normal-item-completion.js';
import { galleryItemCompletion, galleryRangeKey } from '../shared/gallery-item-completion.js';
import { isBrowserGalleryDownload } from '../shared/gallery-download-mode.js';
import { rangeForTimeline } from '../shared/gallery-timeline-range.js';
import { audioFormatsForChoice, popupDownloadSelectionKey, resolvePopupDownloadChoice } from './popup-download-choice.js';

export function pageSnapshotSummary(state) {
  return state.sourcePageSnapshot?.creator || '';
}

export function videoItemViewModel(state, index) {
  const item = state.analysis?.items?.[index];
  if (!item || videoItemRemoved(state, index)) return null;
  const choice = resolvePopupDownloadChoice(item, state.choices[index], state.analysis);
  const { contentKind } = choice;
  const videoFormats = formatsForContent(item, 'video');
  const audioFormats = audioFormatsForChoice(item, contentKind);
  const selectedVideo = videoFormats.find(format => format.id === choice.videoFormatId);
  const selectedAudio = audioFormats.find(format => format.id === choice.audioFormatId);
  const customTimeRanges = customRangesFromChoice(item, choice);
  const chapterIndices = selectedChapterIndicesFromChoice(item, choice);
  const hasChapters = Boolean(item.chapters?.length);
  return {
    item,
    choice,
    contentKinds: availableContentKinds(item),
    videoFormats,
    audioFormats,
    selectedVideo,
    selectedAudio,
    host: state.analysis?.host,
    outputs: contentKind && !choice.useRecommendedFormat ? outputFormatsForChoice(item, choice) : [],
    subtitles: subtitleChoices(item),
    customTimeRanges,
    chapterIndices,
    hasChapters,
    showRange: Boolean(customTimeRanges.length || chapterIndices.length || hasChapters || state.analysis?.alwaysShowDownloadRange),
    rangeSummary: rangeSummary(item, choice),
  };
}

// Same active media condition as GUI item_av_progress_visible/item_progress.
export function itemAvProgress(task, muxed) {
  const active = ['running', 'stopping'].includes(task?.state)
    && !Number.isFinite(task?.streamProgress?.postprocess);
  const value = slot => Number.isFinite(task?.streamProgress?.[slot])
    ? Math.max(0, Math.min(100, task.streamProgress[slot])) : 0;
  const video = value('video');
  const audio = value('audio');
  const shared = Math.max(video, audio);
  const partialExport = !task?.exportKind || [video, audio].some(value => value > 0 && value < 100);
  return { visible: active && partialExport && (video > 0 || audio > 0),
    video: muxed ? shared : video, audio: muxed ? shared : audio };
}

function popupCompletionSource(state, task = state.currentTask) {
  if (taskAppliesToPage(task, state) && task.sourceAnalysisStartedAt) return task;
  return { sourceTabId: state.sourceTabId, sourcePageUrl: state.sourceUrl,
    sourceAnalysisStartedAt: state.unifiedAnalysis?.request?.startedAt };
}

function taskAppliesToPage(task, state) {
  return Boolean(task?.sourcePageUrl && downloadSourceKey(task.sourcePageUrl) === downloadSourceKey(state.sourceUrl)
    && (!task.sourceAnalysisStartedAt || task.sourceAnalysisStartedAt === state.unifiedAnalysis?.request?.startedAt));
}

export function itemTaskState(state, index, key = `y:${index}`) {
  const video = key.startsWith('y:');
  const browserTask = state.browserDownloadTask;
  const nativeTask = state.currentTask;
  const belongs = candidate => taskAppliesToPage(candidate, state) && (key === candidate.currentSourceItemKey
    || candidate.queuedSourceItemKeys?.includes(key) || candidate.completedSourceItemKeys?.includes(key));
  const pending = candidate => belongs(candidate) && ['running', 'stopping'].includes(candidate.state)
    && (key === candidate.currentSourceItemKey || candidate.queuedSourceItemKeys?.includes(key));
  const task = !video && (pending(browserTask) || (!pending(nativeTask) && belongs(browserTask)
    && (!belongs(nativeTask) || (browserTask.startedAt || 0) >= (nativeTask.startedAt || 0))))
    ? browserTask : nativeTask;
  const applies = taskAppliesToPage(task, state);
  const active = applies && ['running', 'stopping'].includes(task.state);
  const transport = task === browserTask ? 'browser' : 'native';
  if (active && key === task.currentSourceItemKey) {
    const percent = Math.max(0, Math.min(100, Number(task.itemPercent) || 0));
    const rowState = task.itemStoppingKey === key ? 'stopping' : task.state;
    const converting = video && Number.isFinite(task.streamProgress?.postprocess);
    const amount = video && task.downloaded
      ? [task.downloaded, task.total].filter(Boolean).join(' / ') : `${percent.toFixed(0)}%`;
    const label = rowState === 'stopping' ? t('stopping')
      : converting ? `${task.streamProgress.postprocess.toFixed(0)}%`
      : [amount, task.speed, task.eta ? t('remaining', { eta: task.eta }) : ''].filter(Boolean).join(' · ');
    return { state: rowState, transport, percent, label, streamProgress: task.streamProgress, exportKind: task.exportKind,
      galleryFeedback: video ? undefined : task.galleryFeedback };
  }
  if (active && task.queuedSourceItemKeys?.includes(key) && (video || !task.completedSourceItemKeys?.includes(key))) return { state: 'queued', transport };
  // Completed ordinary video results belong to the analyzed row, not the
  // currently executing global batch. Compare the selection only for title.
  if (video) {
    const record = normalItemCompletion(state.currentTask, popupCompletionSource(state), key);
    const model = record && videoItemViewModel(state, index);
    if (record && model && record.selectionKey === popupDownloadSelectionKey(model.item, model.choice)) {
      return { state: 'completed', percent: 100, label: t('completed') };
    }
  }
  if (applies && key === task.currentSourceItemKey && !task.dialogDismissed) {
    if (task.state === 'failed') return { state: 'failed', label: task.message || t('downloadFailed') };
    if (task.state === 'stopped' && !task.exportKind) return { state: 'stopped', label: t('downloadStopped') };
  }
  if (applies && !task.exportKind && task.stoppedSourceItemKeys?.includes(key)) return { state: 'stopped', label: t('downloadStopped') };
  return null;
}

export function galleryOutputRecord(state, key, mode) {
  const task = isBrowserGalleryDownload(mode) ? state.browserDownloadTask : state.currentTask;
  return galleryItemCompletion(task, popupCompletionSource(state, task), key);
}

export function galleryItemTaskState(state, result, output) {
  const task = itemTaskState(state, result.index, result.key);
  if (task || !output || output.superseded) return task;
  const range = result.item.sourceScope === 'timeline' ? rangeForTimeline(result.item, state) : null;
  return output.rangeKey === galleryRangeKey(range)
    ? { state: 'completed', label: t('completed'), galleryFeedback: output } : null;
}

// Preserve the actual last committed path when the user edits a selection.
export function itemOutputRecord(state, index) {
  if (!state.analysis?.items?.[index] || videoItemRemoved(state, index)) return null;
  const record = normalItemCompletion(state.currentTask, popupCompletionSource(state), `y:${index}`);
  return record ? { taskId: record.taskId, path: record.path } : null;
}

export function sourceScopeLabel(state) {
  return state.scopeLabel || t('currentPage');
}

// Match GUI title precedence: pending work, matching completed selection, error, ready.
export function itemTitleState(task) {
  if (['queued', 'running', 'stopping'].includes(task?.state)) return 'pending';
  if (task?.state === 'completed') return 'completed';
  if (task?.state === 'failed') return 'failed';
  return 'ready';
}

// GUI item_subtitle_progress_visible: only strictly partial, active work.
export function itemSubtitleProgress(task) {
  const percent = Number(task?.streamProgress?.subtitle) || 0;
  return { percent, visible: ['running', 'stopping'].includes(task?.state)
    && !Number.isFinite(task?.streamProgress?.postprocess) && percent > 0 && percent < 100 };
}

// GUI item_file_name_progress_visible: only active managed conversion with
// actual partial progress, never ordinary transfer, delivery, or a fake sweep.
export function itemFileNameProgress(task) {
  const value = task?.streamProgress?.postprocess;
  const percent = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  return { percent, visible: ['running', 'stopping'].includes(task?.state) && percent > 0 && percent < 100 };
}

// GUI locks only a row whose own workflow is queued or running. Analysis
// document updates and short admission requests still protect the popup.
export function videoItemLocked(state, index) {
  return Boolean(state.busy || state.analysisRunning || videoItemRemoved(state, index)
    || state.analysis?.items?.[index]?.resolution === 'resolving'
    || ['queued', 'running', 'stopping'].includes(itemTaskState(state, index)?.state));
}

export function galleryItemLocked(state, result) {
  return !result || state.busy || state.analysisRunning
    || ['queued', 'running', 'stopping'].includes(itemTaskState(state, result.index, result.key)?.state);
}
