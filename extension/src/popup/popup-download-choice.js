import { selectedChapterIndicesFromChoice } from '../shared/download-chapter-range.js';
import { customRangesFromChoice } from '../shared/download-sections.js';
import { formatsForContent, outputFormatsForChoice, subtitleChoices } from '../shared/media-download-options.js';
import { selectedSubtitleTrack, subtitleTrackKey } from './subtitle-picker-model.js';
import { pageCacheUrl } from '../shared/page-cache-key.js';

const postProcessModes = ['off', 'download', 'embed'];

function postProcessMode(value, fallback = 'off') {
  return postProcessModes.includes(value) ? value : fallback;
}

function effectiveFormatId(formats, savedId, defaultId) {
  return [savedId, defaultId].find(id => formats.some(format => format.id === id))
    || formats[0]?.id || '';
}

export function audioFormatsForChoice(item, contentKind) {
  const formats = formatsForContent(item, 'audio');
  return contentKind === 'audio' ? formats : formats.filter(format => format.kind === 'audio');
}

export function popupChoiceItemIdentity(item) {
  return JSON.stringify([pageCacheUrl(item.url), String(item.id || '')]);
}

export function savedChoiceForPopupItem(item, saved = {}) {
  return !saved.sourceItemIdentity || saved.sourceItemIdentity === popupChoiceItemIdentity(item) ? saved : {};
}

/** Resolve session overrides against the current analysis without freezing shared defaults. */
export function resolvePopupDownloadChoice(item, saved = {}, analysis) {
  saved = savedChoiceForPopupItem(item, saved);
  const videoFormats = formatsForContent(item, 'video');
  const audioFormats = formatsForContent(item, 'audio');
  // Like the GUI, a video item uses its normal video selection; audio-only
  // export is a separate operation, not a persistent item content switch.
  const contentKind = videoFormats.length ? 'video' : audioFormats.length ? 'audio' : '';
  const choice = {
    contentKind,
    videoFormatId: contentKind === 'video'
      ? effectiveFormatId(videoFormats, saved.videoFormat, item.defaultVideo) : '',
    audioFormatId: effectiveFormatId(contentKind === 'audio' ? audioFormats
      : audioFormats.filter(format => format.kind === 'audio'), saved.audioFormat, item.defaultAudio),
  };
  const chapterIndices = selectedChapterIndicesFromChoice(item, saved);
  const customTimeRanges = customRangesFromChoice(item, saved);
  const configuredThumbnailMode = postProcessMode(analysis?.thumbnailMode);
  const subtitle = contentKind === 'video'
    ? selectedSubtitleTrack(subtitleChoices(item), saved) : null;
  const chapterMode = !customTimeRanges.length && !chapterIndices.length && item.chapterCount > 0
    ? postProcessMode(analysis?.chapterMode) : 'off';
  const outputs = contentKind ? outputFormatsForChoice(item, choice) : [];
  const output = outputs.includes(saved.outputFormat) ? saved.outputFormat : outputs[0] || '';
  const thumbnailMode = configuredThumbnailMode === 'embed' && output === 'webm'
    && saved.outputFormat === 'webm' ? 'download' : configuredThumbnailMode;

  return {
    ...choice,
    fileName: typeof saved.fileName === 'string' ? saved.fileName : item.title || '',
    rangeStartSeconds: null,
    rangeEndSeconds: null,
    customTimeRanges,
    chapterIndices,
    subtitleTrackKey: subtitleTrackKey(subtitle),
    subtitleLanguage: subtitle?.language || '',
    subtitleAutomatic: Boolean(subtitle?.automatic),
    subtitleAutoTranslated: Boolean(subtitle?.automatic && subtitle?.autoTranslated),
    subtitleMode: subtitle ? postProcessMode(analysis?.subtitleMode) : 'off',
    chapterMode,
    splitChapters: chapterMode !== 'off',
    thumbnailMode,
    outputFormat: thumbnailMode === 'embed' && output === 'webm' ? 'mkv' : output,
  };
}

// Compare the actual selection, not just the item index. Store only non-secret
// selection data; source identity and analysis scope are checked separately.
export function popupDownloadSelectionKey(item, choice) {
  return JSON.stringify([popupChoiceItemIdentity(item), choice.contentKind,
    choice.videoFormatId, choice.audioFormatId, choice.subtitleLanguage,
    choice.subtitleAutomatic, choice.fileName, choice.outputFormat,
    choice.rangeStartSeconds, choice.rangeEndSeconds, choice.chapterIndices,
    choice.thumbnailMode, choice.subtitleMode, choice.chapterMode,
    ...(choice.customTimeRanges?.length ? [choice.customTimeRanges] : [])]);
}
