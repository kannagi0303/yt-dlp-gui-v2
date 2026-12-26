import { youtubePageVideoId } from './youtube-page-thumbnail.js';

const languageCode = /^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/i;

function positive(value, max = Number.MAX_SAFE_INTEGER) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 && n <= max ? n : null;
}

function dynamicRange(row) {
  const transfer = row.colorInfo?.transferCharacteristics || '';
  if (/HLG|B67/.test(transfer)) return 'HLG';
  if (/2084|PQ/.test(transfer)) return 'HDR10';
  return /HDR/i.test(row.qualityLabel) ? 'HDR' : 'SDR';
}

// Only expose tracks that can be addressed by a bare numeric yt-dlp selector.
// Do not reconstruct stream URLs, DRC suffixes, or alternate language selectors.
function compactFormat(row, durationMs) {
  const mime = /^(audio|video)\/(webm|mp4);\s*codecs="([\w.-]+)(?:,\s*([\w.-]+))?"$/.exec(row.mimeType);
  if (!mime || !positive(row.itag, 99999)) return null;
  const [, type, container, codec, extra] = mime;
  const video = type === 'video';
  const audioCodec = video ? extra || '' : codec;
  if (audioCodec && !/^(?:mp4a\.|opus$|vorbis$)/i.test(audioCodec)) return null;
  if (video && (!/^(?:avc1|av01|vp9|vp09|hvc1|hev1)(?:\.|$)/i.test(codec)
      || !positive(row.width, 32768) || !positive(row.height, 32768) || !positive(row.fps, 1000))) return null;
  const sampleRate = positive(row.audioSampleRate, 768000);
  if (!video && (extra || !sampleRate)) return null;
  const language = row.audioTrack?.id?.split('.')[0] || '';
  const audioExt = audioCodec ? (container === 'mp4' ? 'm4a' : container) : '';
  const bitrate = positive(row.averageBitrate) || positive(row.bitrate);
  return {
    id: String(Number(row.itag)), kind: extra ? 'muxed' : type, codec, audioCodec, audioExt,
    ext: video ? container : audioExt, audioPresence: audioCodec ? 'present' : 'absent',
    resolution: video ? row.width + 'x' + row.height : '',
    dynamicRange: video ? dynamicRange(row) : '', fps: video ? row.fps : null,
    language: languageCode.test(language) ? language : '', sampleRate,
    bitrate: bitrate ? bitrate / 1000 : null, filesize: positive(row.contentLength), filesizeApproximate: false,
    // Background passes these page-only hints to the WASM selector before publishing the item.
    ranking: {
      quality: row.quality ?? '', qualityLabel: row.qualityLabel ?? '', audioQuality: row.audioQuality ?? '',
      trackName: row.audioTrack?.displayName ?? '', audioDefault: row.audioTrack?.audioIsDefault === true,
      audioChannels: positive(row.audioChannels, 256),
      approxDurationMs: positive(row.approxDurationMs, 2147483647 * 1000), durationMs,
    },
  };
}

function compactSubtitles(tracks) {
  const keyed = new Map();
  for (const track of tracks) {
    const language = track?.languageCode;
    if (typeof language !== 'string' || !languageCode.test(language)) continue;
    const automatic = track.kind === 'asr';
    if (track.kind && !automatic) continue;
    const key = automatic + ':' + language.toLowerCase();
    // Download requests identify captions by language and kind only. Omit
    // ambiguous tracks without discarding other languages or usable A/V.
    if (keyed.has(key)) {
      keyed.set(key, null);
      continue;
    }
    const label = track.name?.simpleText || language;
    keyed.set(key, { language, label, automatic, autoTranslated: false,
      sourceLanguage: language, sourceLabel: label, targetLanguage: null, targetLabel: null });
  }
  return [...keyed.values()].filter(Boolean);
}

function fallback(reason, retryable = false) {
  return { item: null, reason, retryable };
}

/** Map the bounded page snapshot to the Native Host compact_item contract. */
export function youtubeFastResult(data, url) {
  const details = data?.videoDetails;
  const id = youtubePageVideoId(url);
  const title = typeof details?.title === 'string' ? details.title.trim() : '';
  const seconds = positive(details?.lengthSeconds, 2147483647);
  const streams = data?.streamingData;
  if (!id || details?.videoId !== id) return fallback('id-mismatch', true);
  if (!title || !seconds) return fallback('missing-metadata', true);
  if (!Array.isArray(streams?.adaptiveFormats) || !streams.adaptiveFormats.length
      || (streams.formats != null && !Array.isArray(streams.formats))) return fallback('missing-streams', true);
  const formats = [];
  const ids = new Set();
  const tracks = new Set();
  const qualities = new Set();
  for (const row of [...streams.adaptiveFormats, ...(streams.formats || [])]) {
    if (!row) return fallback('invalid-itag');
    if (row.isDubbed || row.isDescriptive) return fallback('multi-audio');
    if (row.audioTrack) {
      if (typeof row.audioTrack.id !== 'string' || !row.audioTrack.id.trim()) return fallback('ambiguous-audio');
      tracks.add(row.audioTrack.id);
      if (tracks.size > 1) return fallback('multi-audio');
    }
    // These variants reuse the original audio itag. Check language ambiguity first.
    if (row.isDrc || row.isVb) continue;
    // Even unsupported codecs can make another row's bare itag ambiguous.
    const itag = positive(row.itag, 99999);
    if (!itag) return fallback('invalid-itag');
    if (ids.has(itag)) return fallback('duplicate-itag');
    ids.add(itag);
    const format = compactFormat(row, seconds * 1000);
    if (!format) continue;
    if (format.resolution) qualities.add(row.quality);
    formats.push(format);
  }
  if (!formats.some(f => f.kind === 'video')) return fallback('missing-video', true);
  if (!formats.some(f => f.kind === 'audio')) return fallback('missing-audio', true);

  const captions = data.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [];
  const subtitles = Array.isArray(captions) ? compactSubtitles(captions) : [];
  // Quality levels are playback hints, not a list of required download IDs.
  let reason = 'ready';
  if (Array.isArray(data.qualityLevels) && data.qualityLevels.some(level => level && level !== 'auto' && !qualities.has(level))) {
    reason = 'partial-quality';
  } else if (!Array.isArray(captions) || subtitles.length !== captions.length) reason = 'partial-captions';
  else if (formats.length !== ids.size) reason = 'partial-formats';
  else if (formats.some(f => !f.filesize)) reason = 'partial-size';
  const thumbnail = details.thumbnail?.thumbnails?.reduce((best, image) =>
    !best || image.width > best.width ? image : best, null)?.url || '';
  const item = {
    id, url: 'https://www.youtube.com/watch?v=' + id, title, creator: details.author || '', thumbnail,
    defaultFileName: title.replace(/^[. ]+/, '').replace(/[<>:"/\\|?*\p{Cc}]/gu, '_') || id,
    duration: String(seconds), durationMillis: seconds * 1000, uploadDate: '',
    resolution: 'resolved', formats, subtitles, chapters: [], chapterCount: 0,
  };
  return { item, reason, retryable: false };
}
