import { compatibleStreams, resolveMusic } from './music-resolution.js';
import { emptyLibrary, musicCommand, readLibrary, watchLibrary } from './music-library.js';
import { forgetMusicStream, readMusicStream, rememberMusicStream } from './music-stream-session.js';

// Keep stream ownership and playback history independent of the playlist DOM.
export function createPlayer(audio, render, showFailure) {
  let { tracks, settings } = emptyLibrary;
  let currentId = null;
  const statuses = Object.create(null);
  let paused = true, elapsed = 0, duration = 0, volume = 1;
  let remoteAvailable = false, hasSource = false;
  let lastMetadata;
  const currentTrack = () => tracks.find(track => track.id === currentId);
  function update() {
    const current = currentTrack();
    if (navigator.mediaSession) {
      if (current !== lastMetadata) {
        lastMetadata = current;
        navigator.mediaSession.metadata = current ? new MediaMetadata({
          title: current.title || current.url, artist: current.artist,
          artwork: current.thumbnail ? [{ src: current.thumbnail }] : [],
        }) : null;
      }
      navigator.mediaSession.playbackState = !current || !hasSource ? 'none' : paused ? 'paused' : 'playing';
    }
    render({ tracks, settings, current, statuses, paused, elapsed, duration, volume, hasSource, remoteAvailable });
  }
  let cancelResolution;
  let generation = 0;
  let startup;
  let resumePoint;
  let back = [];
  let forward = [];
  let retryTimer;
  function applyLibrary(next) {
    const before = tracks;
    const volumeChanged = settings.volume !== next.settings.volume;
    ({ tracks, settings } = next);
    if (audio && volumeChanged) {
      volume = settings.volume;
      audio.volume = volume;
    }
    if (currentId && !tracks.some(track => track.id === currentId)) {
      const hadSurvivor = before.some(track => tracks.some(next => next.id === track.id));
      const index = before.findIndex(track => track.id === currentId);
      stop();
      currentId = hadSurvivor ? tracks[Math.min(Math.max(0, index), tracks.length - 1)]?.id ?? null : null;
    }
    const ids = new Set(tracks.map(track => track.id));
    back = back.filter(id => ids.has(id));
    forward = forward.filter(id => ids.has(id));
    if (resumePoint && !ids.has(resumePoint.id)) resumePoint = null;
    for (const id of Object.keys(statuses)) if (!ids.has(id)) delete statuses[id];
    update();
  }

  function syncPlayer() {
    if (!audio) return;
    paused = audio.paused;
    elapsed = audio.currentTime;
    duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    update();
    navigator.mediaSession?.setPositionState?.(duration > 0 && elapsed <= duration
      ? { duration, position: elapsed, playbackRate: audio.playbackRate } : {});
  }

  function seek(value) {
    if (duration && Number.isFinite(value)) {
      audio.currentTime = Math.max(0, Math.min(duration, value));
      syncPlayer();
    }
  }

  function stop() {
    generation++;
    clearTimeout(retryTimer);
    startup = null;
    cancelResolution?.();
    cancelResolution = null;
    if (currentId && ['musicAnalyzing', 'musicReconnecting'].includes(statuses[currentId])) delete statuses[currentId];
    remoteAvailable = false;
    hasSource = false;
    if (!audio) return;
    audio.remote?.cancelWatchAvailability().catch(() => {});
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    syncPlayer();
  }

  async function play(track, fresh = false, fromHistory = false) {
    if (!track) return;
    if (currentId === track.id && audio.hasAttribute('src') && !fresh) {
      const attempt = generation;
      audio.play().catch(error => handlePlayRejection(error, attempt));
      return;
    }
    if (currentId && currentId !== track.id && !fromHistory) {
      back = [...back.slice(-99), currentId];
      forward = [];
    }
    if (resumePoint?.id !== track.id) resumePoint = null;
    stop();
    currentId = track.id;
    const attempt = generation;
    statuses[track.id] = 'musicAnalyzing';
    if (fresh) void forgetMusicStream(track.id).catch(() => {});
    update();
    const cached = fresh ? null : await readMusicStream(track).catch(() => null);
    if (generation !== attempt) return;
    if (cached) { startStream(track.id, cached, attempt, { cached: true }); return; }
    try {
      cancelResolution = resolveMusic(track.url, (error, data) => {
        if (generation !== attempt) return;
        cancelResolution = null;
        const [stream, ...alternatives] = data ? compatibleStreams(audio, data.streams).slice(0, 3) : [];
        if (!stream) { statuses[track.id] = error || 'musicNoAudio'; update(); return; }
        const metadata = Object.fromEntries(Object.entries({
          title: data.title, artist: data.artist, thumbnail: data.thumbnail, duration: data.duration,
        }).filter(([, value]) => value !== null && value !== undefined && value !== ''));
        void musicCommand('metadata', { id: track.id, metadata }).catch(showFailure);
        startStream(track.id, stream, attempt, { alternatives });
      });
    } catch { statuses[track.id] = 'musicHostFailed'; update(); }
  }

  function startStream(id, stream, attempt, { retried = false, cached = false, alternatives = [] } = {}) {
    startup = { id, stream, retried, cached, alternatives, startedAt: performance.now() };
    statuses[id] = 'musicReady';
    audio.src = stream.url;
    hasSource = true;
    update();
    audio.play().catch(error => handlePlayRejection(error, attempt));
    audio.remote?.watchAvailability(available => {
      if (generation === attempt) { remoteAvailable = available; update(); }
    }).then(watch => {
      if (generation !== attempt) audio.remote.cancelWatchAvailability(watch).catch(() => {});
    }).catch(() => {});
  }

  function handlePlayRejection(error, attempt) {
    if (generation !== attempt || error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError') {
      if (currentId) statuses[currentId] = 'musicPressPlay';
      update();
      return;
    }
    failPlayback();
  }

  function failPlayback() {
    const current = currentTrack();
    const initial = startup;
    if (!initial && currentId && audio.currentTime > 0) {
      resumePoint = { id: currentId, seconds: audio.currentTime };
    }
    if (!initial && currentId) void forgetMusicStream(currentId).catch(() => {});
    stop();
    if (initial && !initial.retried) {
      const attempt = generation;
      statuses[initial.id] = 'musicReconnecting';
      // Some fresh CDN URLs fail immediately and work on a later request.
      const delay = Math.max(500, 5500 - (performance.now() - initial.startedAt));
      retryTimer = setTimeout(() => {
        if (generation === attempt) startStream(initial.id, initial.stream, attempt, { ...initial, retried: true });
      }, delay);
    } else if (initial?.alternatives.length) {
      const [stream, ...alternatives] = initial.alternatives;
      startStream(initial.id, stream, generation, { alternatives, retried: true });
    } else if (initial?.cached && current) {
      void play(current, true);
    } else if (currentId) {
      statuses[currentId] = 'musicPlaybackFailed';
    }
    update();
  }

  function playbackStarted() {
    const current = currentTrack();
    if (startup && current?.id === startup.id && !startup.cached) {
      void rememberMusicStream(current, startup.stream).catch(() => {});
    }
    startup = null;
    if (currentId) statuses[currentId] = 'musicReady';
    syncPlayer();
    if (resumePoint && resumePoint.id === currentId) {
      seek(resumePoint.seconds);
      resumePoint = null;
    }
  }

  function advance(direction, ended) {
    const current = currentTrack();
    if (!tracks.length) return;
    if (ended && settings.repeat === 'one' && current) {
      seek(0);
      play(current);
      return;
    }
    const index = tracks.findIndex(track => track.id === currentId);
    if (settings.shuffle) {
      const history = direction < 0 ? back : forward;
      const destinationId = history.pop();
      const destination = tracks.find(track => track.id === destinationId);
      if (destination) {
        if (currentId) (direction < 0 ? forward : back).push(currentId);
        void play(destination, false, true);
        return;
      }
      if (direction < 0 && current) return;
    }
    const alternatives = settings.shuffle ? tracks.filter(track => track.id !== currentId) : [];
    if (alternatives.length) {
      play(alternatives[Math.floor(Math.random() * alternatives.length)]);
      return;
    }
    const next = index < 0 ? 0 : index + direction;
    if (next >= 0 && next < tracks.length) play(tracks[next]);
    else if (settings.repeat === 'all') {
      if (tracks.length === 1) seek(0);
      play(tracks[(next + tracks.length) % tracks.length]);
    }
  }

  function setVolume(value) {
    volume = Math.min(1, Math.max(0, value));
    audio.volume = volume;
  }


  let observed = false;
  const disposeWatch = watchLibrary(value => { observed = true; applyLibrary(value); });
  readLibrary().then(value => { if (!observed) applyLibrary(value); }).catch(showFailure);
  audio.onplay = audio.onpause = audio.ontimeupdate = audio.ondurationchange = syncPlayer;
  audio.onplaying = playbackStarted;
  audio.onended = () => { syncPlayer(); advance(1, true); };
  audio.onerror = () => { if (audio.error && audio.hasAttribute('src')) failPlayback(); };
  window.addEventListener('pagehide', event => {
    if (!event.persisted) { observed = true; disposeWatch(); stop(); }
  });
  const toggle = () => audio.paused ? play(currentTrack() || tracks[0]) : audio.pause();
  const actions = {
    play: () => play(currentTrack() || tracks[0]), pause: () => audio.pause(),
    previoustrack: () => advance(-1, false), nexttrack: () => advance(1, false),
    seekto: ({ seekTime }) => seek(seekTime),
    seekbackward: ({ seekOffset }) => seek(audio.currentTime - (seekOffset ?? 10)),
    seekforward: ({ seekOffset }) => seek(audio.currentTime + (seekOffset ?? 10)),
  };
  if (navigator.mediaSession) {
    for (const [name, handler] of Object.entries(actions)) {
      try { navigator.mediaSession.setActionHandler(name, handler); } catch { /* Optional action. */ }
    }
  }
  return { play, advance, seek, setVolume, toggle };
}
