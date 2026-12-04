import { selectedChapterIndicesFromChoice } from '../shared/download-chapter-range.js';
import { downloadTimeRangeFromChoice } from '../shared/download-time-range.js';
import { formatsForContent, outputFormatsForChoice, subtitleChoices } from '../shared/media-download-options.js';
import { pageCacheUrl } from '../shared/page-cache-key.js';

const postProcessModes = ['off', 'download', 'embed'];

function postProcessMode(value, fallback = 'off') {
  return postProcessModes.includes(value) ? value : fallback;
}

function savedChapterMode(saved, fallback) {
  if (postProcessModes.includes(saved.chapterMode)) return saved.chapterMode;
  if (saved.chapters === 'split') return 'download';
  if (saved.chapters === 'full') return 'off';
  return postProcessMode(fallback);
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
  const contentKind = saved.contentKind === 'audio' && audioFormats.length
    ? 'audio' : videoFormats.length ? 'video' : audioFormats.length ? 'audio' : '';
  const choice = {
    contentKind,
    videoFormatId: contentKind === 'video'
      ? effectiveFormatId(videoFormats, saved.videoFormat, item.defaultVideo) : '',
    audioFormatId: effectiveFormatId(contentKind === 'audio' ? audioFormats
      : audioFormats.filter(format => format.kind === 'audio'), saved.audioFormat, item.defaultAudio),
  };
  const chapterIndices = selectedChapterIndicesFromChoice(item, saved);
  const timeRange = chapterIndices.length ? null : downloadTimeRangeFromChoice(saved);
  const thumbnailMode = postProcessMode(saved.thumbnailMode ?? analysis?.thumbnailMode);
  const subtitle = contentKind === 'video'
    ? subtitleChoices(item).find(option => option.language === saved.subtitleLanguage) : null;
  const chapterMode = !timeRange && !chapterIndices.length && item.chapterCount > 0
    ? savedChapterMode(saved, analysis?.chapterMode) : 'off';
  const outputs = contentKind ? outputFormatsForChoice(item, choice) : [];
  const output = outputs.includes(saved.outputFormat) ? saved.outputFormat : outputs[0] || '';

  return {
    ...choice,
    fileName: typeof saved.fileName === 'string' ? saved.fileName : item.title || '',
    rangeStartSeconds: timeRange?.startSeconds ?? null,
    rangeEndSeconds: timeRange?.endSeconds ?? null,
    chapterIndices,
    subtitleLanguage: subtitle?.language || '',
    subtitleAutomatic: Boolean(subtitle?.automatic),
    subtitleMode: subtitle ? postProcessMode(saved.subtitleMode, 'download') : 'off',
    chapterMode,
    splitChapters: chapterMode !== 'off',
    thumbnailMode,
    outputFormat: thumbnailMode === 'embed' && output === 'webm' ? 'mkv' : output,
  };
}
