import { withYouTubeShortsThumbnailFallback, youtubePageVideoId } from './youtube-page-thumbnail.js';

// Shared by preview and explicit analysis. Keep this function self-contained for MAIN.
// Never return a player object, stream location, caption URL, or session data.
function readPlayerData(videoId) {
  const page = new URL(location.href);
  const shorts = page.pathname.startsWith('/shorts/');
  const current = page.pathname === '/watch' ? page.searchParams.get('v')
    : page.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)?.[1];
  if (page.protocol !== 'https:' || !/(^|\.)youtube\.com$/i.test(page.hostname)
    || current !== videoId || !/^[\w-]{11}$/.test(videoId)) return 'id-mismatch';

  // Shorts may retain several inactive players in the DOM.
  const player = shorts
    ? document.querySelector('[is-active] .html5-video-player')
      || document.querySelector(`[video-id="${videoId}"] .html5-video-player`)
    : document.getElementById('movie_player');
  if (player?.matches('.ad-showing, .ad-interrupting')) return 'ad';
  const read = get => { try { return get(); } catch { return undefined; } };
  const activeId = read(() => player?.getVideoData?.()?.video_id);
  if (activeId && activeId !== videoId) return 'id-mismatch';
  const live = read(() => player?.getPlayerResponse?.());

  // A partially mounted player may return {} before its first response.
  // Never replace a known restriction with an older initial response.
  const inspect = candidate => {
    const info = candidate?.videoDetails;
    const streams = candidate?.streamingData;
    const status = candidate?.playabilityStatus?.status;
    if (info?.videoId && info.videoId !== videoId) return 'id-mismatch';
    if (info?.isLiveContent || info?.isLive || info?.isUpcoming || info?.isPostLiveDvr) return 'live';
    if (streams?.licenseInfos?.length) return 'protected';
    if (status && status !== 'OK') return 'unavailable';
    if (Number(streams?.expiresInSeconds) <= 0) return 'expired';
    if (status !== 'OK' || !info?.videoId || !info.title || !Number(info.lengthSeconds)
      || !streams?.adaptiveFormats?.length) return 'not-ready';
    return '';
  };
  const reason = inspect(live);
  if (reason && reason !== 'not-ready') return reason;
  let response = live;
  let previewOnly = false;
  if (reason) {
    const initial = read(() => window.ytInitialPlayerResponse);
    const fallback = inspect(initial);
    if (!fallback) response = initial;
    else {
      if (!['not-ready', 'id-mismatch'].includes(fallback)) return fallback;
      if (live?.videoDetails?.videoId !== videoId || !live.videoDetails.title) response = initial;
      if (response?.videoDetails?.videoId !== videoId || !response.videoDetails.title) return fallback;
      // Show a verified title/cover while the stream list mounts.
      // No formats are exposed until the entire readiness check passes.
      previewOnly = true;
    }
  }
  const details = response.videoDetails;
  const streams = previewOnly ? {} : response.streamingData;

  const str = (value, max = 128) => typeof value === 'string' && value.length <= max ? value : '';
  const number = value => Number.isFinite(value) ? value : undefined;
  const digits = value => /^\d{1,16}$/.test(str(value, 16)) ? value : number(value);
  const list = (value, max) => {
    if (value == null) return [];
    // Partial lists can hide alternate audio tracks or supported resolutions.
    if (!Array.isArray(value) || value.length > max) throw new Error('Unexpected player list');
    return value;
  };
  const formats = list(streams.formats, 64);
  const adaptive = list(streams.adaptiveFormats, 384);
  for (const item of [...formats, ...adaptive]) {
    if (item?.drmFamilies?.length || item?.drmTrackType) return 'protected';
    if (!item) return 'invalid';
    const expiry = typeof item.url === 'string' && item.url.length < 16384
      ? item.url.match(/[?&]expire=(\d+)(?:&|$)/)?.[1] : null;
    if (expiry && Number(expiry) * 1000 <= Date.now()) return 'expired';
  }
  const format = item => {
    const audio = item.audioTrack;
    return {
      itag: digits(item.itag), mimeType: str(item.mimeType, 256),
      width: number(item.width), height: number(item.height), fps: number(item.fps),
      quality: str(item.quality), qualityLabel: str(item.qualityLabel),
      approxDurationMs: digits(item.approxDurationMs),
      bitrate: number(item.bitrate), averageBitrate: number(item.averageBitrate),
      contentLength: digits(item.contentLength), audioChannels: number(item.audioChannels),
      audioSampleRate: digits(item.audioSampleRate), audioQuality: str(item.audioQuality),
      audioTrack: audio ? { id: str(audio.id), displayName: str(audio.displayName),
        audioIsDefault: audio.audioIsDefault === true } : undefined,
      isDrc: item.isDrc === true, isVb: item.isVb === true, isDefault: item.isDefault === true,
      isDubbed: item.isDubbed === true, isDescriptive: item.isDescriptive === true,
      colorInfo: { transferCharacteristics: str(item.colorInfo?.transferCharacteristics),
        primaries: str(item.colorInfo?.primaries) },
    };
  };
  const thumbnails = [];
  const optional = (items, limit) => Array.isArray(items) ? items.slice(0, limit) : [];
  for (const item of optional(details.thumbnail?.thumbnails, 24)) {
    const value = str(item?.url, 4096);
    if (!value.startsWith('https://')) continue;
    const image = read(() => new URL(value));
    if (!image) continue;
    if (!/(^|\.)ytimg\.com$/i.test(image.hostname) || image.username || image.password || image.port
      || image.pathname.match(/^\/(?:vi|vi_webp)\/([^/]+)\/[\w.-]+$/)?.[1] !== videoId) continue;
    thumbnails.push({ url: image.origin + image.pathname, width: number(item.width), height: number(item.height) });
  }
  const captions = response.captions?.playerCaptionsTracklistRenderer;
  const captionTracks = optional(captions?.captionTracks, 256).map(track => ({
    languageCode: str(track?.languageCode, 32), kind: str(track?.kind), vssId: str(track?.vssId),
    name: { simpleText: str(track?.name?.simpleText ?? track?.name?.runs?.[0]?.text) },
  }));
  return {
    videoDetails: { videoId, title: str(details.title, 512), author: str(details.author, 256),
      channelId: str(details.channelId), lengthSeconds: digits(details.lengthSeconds), thumbnail: { thumbnails } },
    streamingData: { formats: formats.map(format), adaptiveFormats: adaptive.map(format) },
    captions: { playerCaptionsTracklistRenderer: { captionTracks } },
    qualityLevels: optional(read(() => player?.getAvailableQualityLevels?.()), 32).map(level => str(level, 32)),
    source: response === live ? 'player' : 'initial',
  };
}

function failure(reason) {
  return { data: null, reason, retryable: ['not-ready', 'ad', 'id-mismatch', 'expired', 'injection'].includes(reason) };
}

export async function captureYouTubePlayerData(tabId, url) {
  const videoId = youtubePageVideoId(url);
  if (!videoId || !Number.isInteger(tabId) || tabId < 0 || !chrome.scripting?.executeScript) return failure('unsupported');
  try {
    const [frame] = await chrome.scripting.executeScript({
      target: { tabId }, world: 'MAIN', injectImmediately: true, func: readPlayerData, args: [videoId],
    });
    const result = frame?.result;
    if (['not-ready', 'ad', 'id-mismatch', 'live', 'protected', 'expired', 'unavailable', 'invalid'].includes(result)) {
      return failure(result);
    }
    if (!result) return failure('not-ready');
    if (result.videoDetails?.videoId !== videoId) return failure('id-mismatch');
    const { source, ...data } = result;
    return { data, reason: source === 'initial' ? 'initial' : 'player', retryable: false };
  } catch { return failure('injection'); }
}

export function playerPagePreview(data, url) {
  const details = data?.videoDetails;
  const id = youtubePageVideoId(url);
  if (!id || details?.videoId !== id) return null;
  const images = details.thumbnail?.thumbnails || [];
  const thumbnailCandidates = [...new Set([...images].sort((a, b) => (b.width || 0) - (a.width || 0))
    .map(image => image.url))].slice(0, 12);
  const seconds = Number(details.lengthSeconds);
  return withYouTubeShortsThumbnailFallback({
    schemaVersion: 3, url, siteName: 'YouTube', mediaKind: 'video',
    title: details.title, creator: details.author, canonicalUrl: 'https://www.youtube.com/watch?v=' + id,
    thumbnailCandidates, thumbnailUrl: thumbnailCandidates[0] || '',
    mediaDurationSeconds: Number.isFinite(seconds) && seconds > 0 ? seconds : null,
  });
}
