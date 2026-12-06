import { NATIVE_HOST } from '../shared/native-host.js';

const mimeTypes = {
  webm: 'audio/webm', m4a: 'audio/mp4', mp4: 'audio/mp4',
  ogg: 'audio/ogg', opus: 'audio/ogg', mp3: 'audio/mpeg',
  aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac',
};

export function compatibleStreams(audio, streams) {
  return streams.filter(({ ext, codec, videoCodec }) => {
    if (videoCodec && videoCodec !== 'none') {
      return audio.canPlayType(`video/${ext}; codecs="${videoCodec}, ${codec}"`);
    }
    const mime = mimeTypes[ext];
    if (!mime) return false;
    const typedCodec = ['webm', 'm4a', 'mp4', 'ogg', 'opus'].includes(ext);
    return audio.canPlayType(typedCodec ? `${mime}; codecs="${codec}"` : mime);
  });
}

export async function musicNative(action) {
  const result = await chrome.runtime.sendNativeMessage(NATIVE_HOST, { action });
  if (!result?.ok) throw Error('Native music request failed');
  return result.data;
}

export function resolveMusic(url, onResult) {
  const port = chrome.runtime.connectNative(NATIVE_HOST);
  let finished = false;
  function finish(key, data) {
    if (finished) return;
    finished = true;
    port.disconnect();
    onResult(key, data);
  }
  port.onDisconnect.addListener(() => {
    // Consume the runtime error without printing host or source details.
    const hostError = chrome.runtime.lastError;
    if (!finished) finish(hostError ? 'musicHostFailed' : 'musicAnalyzeFailed');
  });
  port.onMessage.addListener(({ ok, data }) => {
    if (!ok || data?.event === 'musicFailed') finish('musicAnalyzeFailed');
    else if (data?.event === 'musicResolved') finish('', data);
    else if (data?.event === 'complete') finish(data.playlistRequired ? 'musicPlaylistUnsupported' : 'musicNoAudio');
  });
  try {
    port.postMessage({ action: 'resolveMusic', url });
  } catch {
    finish('musicHostFailed');
  }
  return () => {
    if (finished) return;
    finished = true;
    try { port.postMessage({ action: 'cancelAnalysis' }); }
    catch { /* The port already closed. */ }
    port.disconnect();
  };
}
