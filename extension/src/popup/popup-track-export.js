import { formatsForContent, subtitleChoices } from '../shared/media-download-options.js';
import { selectedSubtitleTrack } from './subtitle-picker-model.js';
import { resolvedDownloadSections } from '../shared/download-sections.js';

const VIDEO_EXTENSIONS = ['mp4', 'mkv', 'webm', 'mov', 'flv'];
const AUDIO_EXTENSIONS = ['mp3', 'm4a', 'flac', 'wav', 'opus', 'aac', 'vorbis', 'alac'];
const preferred = (extensions, ...values) => values.map(value => String(value || '').trim().toLowerCase().replace(/^\./, ''))
  .find(value => extensions.includes(value));

export function trackExportSelection(item, choice, kind) {
  const video = formatsForContent(item, 'video').find(format => format.id === choice.videoFormatId);
  const audio = video?.kind === 'muxed' ? video
    : formatsForContent(item, 'audio').find(format => format.id === choice.audioFormatId);
  const subtitle = selectedSubtitleTrack(subtitleChoices(item), choice);
  if (kind === 'video' && !video || kind === 'audio' && !audio || kind === 'subtitle' && !subtitle) return null;
  if (!['video', 'audio', 'subtitle'].includes(kind)) return null;
  const preferredExtension = kind === 'video' ? preferred(VIDEO_EXTENSIONS, video.ext) || 'mkv'
    : kind === 'audio' ? preferred(AUDIO_EXTENSIONS, audio.audioCodec || audio.codec, audio.audioExt, audio.ext) || 'm4a' : 'srt';
  return { video, audio, subtitle, preferredExtension };
}

export function buildTrackExportRequest(item, choice, kind) {
  const selection = trackExportSelection(item, choice, kind);
  if (!selection) return null;
  const { video, audio, subtitle, preferredExtension } = selection;
  return {
    action: 'exportTrack', exportKind: kind, url: item.url, title: item.title,
    fileName: choice.fileName || item.title, preferredExtension, uploadDate: item.uploadDate || '',
    contentKind: kind === 'audio' ? 'audio' : 'video',
    videoFormatId: kind === 'video' ? video.id : '',
    audioFormatId: kind === 'audio' ? audio.id : '',
    videoExt: video?.ext || '', audioExt: audio?.audioExt || audio?.ext || '',
    videoIsMuxed: false,
    subtitleLanguage: kind === 'subtitle' ? subtitle.language : '',
    subtitleAutomatic: kind === 'subtitle' && Boolean(subtitle.automatic),
    subtitleAutoTranslated: kind === 'subtitle' && Boolean(subtitle.autoTranslated),
    thumbnailMode: kind === 'video' ? choice.thumbnailMode : 'off',
    downloadTimeRange: null,
    downloadChapterRanges: kind === 'subtitle' ? [] : resolvedDownloadSections(item, choice),
    playlistScope: 'current',
  };
}
