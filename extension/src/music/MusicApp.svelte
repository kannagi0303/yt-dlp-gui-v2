<script>
  import { onMount, onDestroy } from 'svelte';
  import { App, Button, Page, View } from 'framework7-svelte';
  import { extensionTouchPolicy } from '../shared/framework7-interaction-policy.js';
  import { t } from '../shared/i18n.js';
  import { compatibleStreams, musicNative, resolveMusic } from './music-resolution.js';
  import { emptyLibrary, musicCommand, musicTrack, readLibrary, watchLibrary } from './music-library.js';
  import { parseMusicPlaylist, serializeMusicPlaylist } from './music-m3u.js';
  import { forgetMusicStream, readMusicStream, rememberMusicStream } from './music-stream-session.js';
  import MusicIconButton from './MusicIconButton.svelte';

  const theme = matchMedia('(prefers-color-scheme: dark)');
  let library = $state.raw(emptyLibrary);
  let tracks = $derived(library.tracks);
  let settings = $derived(library.settings);
  let dark = $state(theme.matches);
  let currentId = $state(null);
  let current = $derived(tracks.find(track => track.id === currentId));
  let statuses = $state({});
  let paused = $state(true);
  let elapsed = $state(0);
  let duration = $state(0);
  let flyout = $state('');
  let notice = $state('');
  let volume = $state(1);
  let remoteAvailable = $state(false);
  let hasSource = $state(false);
  let guiImport = $state(false);
  let input = $state('');
  let staged = $state.raw([]);
  let dialogBusy = $state(false);
  let draggedId = $state(null);
  let dropTarget = $state(null);
  let addDialog;
  let addInput;
  let importDialog;
  let fileInput;
  let volumeButton;
  let audio = $state();
  let cancelResolution;
  let generation = 0;
  let startup;
  let resumePoint;
  let back = [];
  let forward = [];
  let retryTimer;
  let capabilityRead;
  let disposeWatch = () => {};

  function applyLibrary(next) {
    const before = tracks;
    const volumeChanged = settings.volume !== next.settings.volume;
    library = next;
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
  }

  onMount(() => {
    let observed = false;
    let mounted = true;
    disposeWatch = watchLibrary(value => { observed = true; applyLibrary(value); });
    readLibrary().then(value => { if (mounted && !observed) applyLibrary(value); }).catch(showFailure);
    const updateTheme = event => { dark = event.matches; };
    theme.addEventListener('change', updateTheme);
    const wheel = event => {
      if (flyout !== 'volume' && event.deltaY === 0) return;
      event.preventDefault();
      setVolume(volume - Math.sign(event.deltaY) * .05);
      persistVolume();
    };
    volumeButton.addEventListener('wheel', wheel, { passive: false });
    const actions = {
      play: () => current && void play(current), pause: () => audio.pause(),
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
    return () => {
      mounted = false;
      theme.removeEventListener('change', updateTheme);
      volumeButton?.removeEventListener('wheel', wheel);
      if (navigator.mediaSession) {
        for (const name of Object.keys(actions)) {
          try { navigator.mediaSession.setActionHandler(name, null); } catch { /* Optional action. */ }
        }
      }
    };
  });

  $effect(() => {
    if (!navigator.mediaSession) return;
    navigator.mediaSession.metadata = current ? new MediaMetadata({
      title: current.title || current.url, artist: current.artist,
      artwork: current.thumbnail ? [{ src: current.thumbnail }] : [],
    }) : null;
    navigator.mediaSession.playbackState = !current || !hasSource ? 'none' : paused ? 'paused' : 'playing';
  });

  function showFailure() { notice = 'musicOperationFailed'; }

  async function change(operation, data) {
    notice = '';
    try { await musicCommand(operation, data); return true; }
    catch { showFailure(); return false; }
  }

  function syncPlayer() {
    if (!audio) return;
    paused = audio.paused;
    elapsed = audio.currentTime;
    duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    navigator.mediaSession?.setPositionState?.(duration > 0 && elapsed <= duration
      ? { duration, position: elapsed, playbackRate: audio.playbackRate } : {});
  }

  function seek(value) {
    if (duration && Number.isFinite(value)) {
      audio.currentTime = Math.max(0, Math.min(duration, value));
      syncPlayer();
    }
  }

  function formatTime(value) {
    if (!Number.isFinite(value)) return '–:––';
    const time = Math.floor(value);
    return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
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
    const cached = fresh ? null : await readMusicStream(track).catch(() => null);
    if (generation !== attempt) return;
    if (cached) { startStream(track.id, cached, attempt, { cached: true }); return; }
    try {
      cancelResolution = resolveMusic(track.url, (error, data) => {
        if (generation !== attempt) return;
        cancelResolution = null;
        const [stream, ...alternatives] = data ? compatibleStreams(audio, data.streams).slice(0, 3) : [];
        if (!stream) { statuses[track.id] = error || 'musicNoAudio'; return; }
        const metadata = Object.fromEntries(Object.entries({
          title: data.title, artist: data.artist, thumbnail: data.thumbnail, duration: data.duration,
        }).filter(([, value]) => value !== null && value !== undefined && value !== ''));
        void musicCommand('metadata', { id: track.id, metadata }).catch(showFailure);
        startStream(track.id, stream, attempt, { alternatives });
      });
    } catch { statuses[track.id] = 'musicHostFailed'; }
  }

  function startStream(id, stream, attempt, { retried = false, cached = false, alternatives = [] } = {}) {
    startup = { id, stream, retried, cached, alternatives, startedAt: performance.now() };
    statuses[id] = 'musicReady';
    audio.src = stream.url;
    hasSource = true;
    audio.play().catch(error => handlePlayRejection(error, attempt));
    audio.remote?.watchAvailability(available => {
      if (generation === attempt) remoteAvailable = available;
    }).then(watch => {
      if (generation !== attempt) audio.remote.cancelWatchAvailability(watch).catch(() => {});
    }).catch(() => {});
  }

  function handlePlayRejection(error, attempt) {
    if (generation !== attempt || error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError') {
      if (currentId) statuses[currentId] = 'musicPressPlay';
      return;
    }
    failPlayback();
  }

  function failPlayback() {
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
  }

  function playbackStarted() {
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

  function dragStart(event, id) {
    draggedId = id;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', id);
  }

  function dragOver(event, id) {
    if (!draggedId || draggedId === id) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const bounds = event.currentTarget.getBoundingClientRect();
    dropTarget = { id, after: event.clientY >= bounds.top + bounds.height / 2 };
  }

  function clearDrag() {
    draggedId = null;
    dropTarget = null;
  }

  function dropTrack(event, id) {
    if (!draggedId || dropTarget?.id !== id) return;
    event.preventDefault();
    void change('move', { id: draggedId, targetId: id, after: dropTarget.after });
    clearDrag();
  }

  function advance(direction, ended) {
    if (!tracks.length) return;
    if (ended && settings.repeat === 'one' && current) {
      seek(0);
      play(current);
      return;
    }
    const index = tracks.findIndex(track => track.id === currentId);
    if (settings.shuffle) {
      const history = direction < 0 ? back : forward;
      const destination = tracks.find(track => track.id === history.pop());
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

  function persistVolume() {
    void change('settings', { settings: { volume } });
  }

  function trackSubtitle(track) {
    const status = statuses[track?.id];
    return status && status !== 'musicReady' ? t(status) : track?.artist || '';
  }

  function openMenu() {
    flyout = flyout === 'menu' ? '' : 'menu';
    if (flyout === 'menu' && !capabilityRead) {
      capabilityRead = musicNative('musicImportCapability').then(data => { guiImport = data.available === true; })
        .catch(() => { guiImport = false; }).finally(() => { capabilityRead = null; });
    }
  }

  function openAdd() {
    flyout = '';
    input = '';
    notice = '';
    addDialog.showModal();
    addInput.focus();
  }

  async function add(event) {
    event.preventDefault();
    const track = musicTrack({ url: input });
    if (!track) { notice = 'musicInvalidUrl'; return; }
    dialogBusy = true;
    try {
      if (await change('append', { tracks: [track] })) addDialog.close();
    } finally { dialogBusy = false; }
  }

  async function prepareImport(rows) {
    const valid = rows.map(musicTrack).filter(Boolean);
    if (!valid.length) { notice = 'musicInvalidPlaylist'; return; }
    if (!tracks.length) {
      await change('append', { tracks: valid });
      return;
    }
    staged = valid;
    importDialog.showModal();
  }

  async function applyImport(operation) {
    dialogBusy = true;
    try {
      if (await change(operation, { tracks: staged })) importDialog.close();
    } finally { dialogBusy = false; }
  }

  async function openFile(event) {
    const file = event.currentTarget.files[0];
    event.currentTarget.value = '';
    if (!file) return;
    try { await prepareImport(parseMusicPlaylist(await file.text())); }
    catch { showFailure(); }
  }

  async function importGui() {
    flyout = '';
    try { await prepareImport((await musicNative('readGuiMusic')).tracks); }
    catch { showFailure(); }
  }

  function saveFile() {
    flyout = '';
    const url = URL.createObjectURL(new Blob([serializeMusicPlaylist(tracks)], { type: 'audio/x-mpegurl;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'music.m3u8';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function dispose() { disposeWatch(); stop(); }
  onDestroy(dispose);
</script>

<svelte:window onpagehide={event => { if (!event.persisted) dispose(); }}
  onkeydown={event => { if (event.key === 'Escape') flyout = ''; }} />

<App name="yt-dlp-gui Music" id="me.kannagi.ytdlpgui.music" theme="md" touch={extensionTouchPolicy} {dark}>
  <View main>
    <Page name="music" noSwipeback>
      <main>
        <ul class="tracks">
          {#each tracks as track (track.id)}
            <li class:current={currentId === track.id}
              class:drop-before={dropTarget?.id === track.id && !dropTarget.after}
              class:drop-after={dropTarget?.id === track.id && dropTarget.after}
              ondragover={event => dragOver(event, track.id)} ondrop={event => dropTrack(event, track.id)}>
              {#if tracks.length > 1}
                <span class="drag-handle" role="img" aria-label={t('musicDrag')} draggable="true" title={t('musicDrag')}
                  ondragstart={event => dragStart(event, track.id)} ondragend={clearDrag}>⠿</span>
              {/if}
              <button type="button" class="track" title={track.title || track.url}
                aria-current={currentId === track.id ? 'true' : undefined} onclick={() => play(track)}>
                <span class="art">{#if track.thumbnail}<img src={track.thumbnail} alt="" referrerpolicy="no-referrer" />{:else}♫{/if}</span>
                <span class="info">
                  <strong>{track.title || track.url}</strong>
                  <span>{trackSubtitle(track)}</span>
                </span>
                <span class="time">{formatTime(track.duration)}</span>
              </button>
              <div class="track-actions">
                {#if statuses[track.id] && !['musicAnalyzing', 'musicReconnecting', 'musicReady', 'musicPressPlay', 'musicPlaylistUnsupported'].includes(statuses[track.id])}
                  <Button type="button" small outline onClick={() => play(track, true)}>{t('musicRetry')}</Button>
                {/if}
                <Button type="button" small outline aria-label={t('musicRemove')}
                  onClick={() => change('remove', { id: track.id })}>×</Button>
              </div>
            </li>
          {/each}
        </ul>
        <footer aria-label={t('musicPlayer')}>
          {#if notice && !dialogBusy}<div class="notice" role="status">{t(notice)}</div>{/if}
          <div class="player-info">
            <span class="art">{#if current?.thumbnail}<img src={current.thumbnail} alt="" referrerpolicy="no-referrer" />{:else}♫{/if}</span>
            <div class="info">
              <strong title={current?.title || current?.url}>{current?.title || current?.url || t('musicTitle')}</strong>
              <span>{trackSubtitle(current)}</span>
            </div>
            <div class="flyout-anchor" bind:this={volumeButton}>
              <MusicIconButton icon="volume" label={t('musicVolume')} pressed={flyout === 'volume'}
                onClick={() => { flyout = flyout === 'volume' ? '' : 'volume'; }} />
              {#if flyout === 'volume'}
                <div class="flyout volume">
                  <input type="range" min="0" max="1" step="0.01" value={volume} style:--filled={`${volume * 100}%`} aria-label={t('musicVolume')}
                    oninput={event => setVolume(event.currentTarget.valueAsNumber)} onchange={persistVolume} />
                </div>
              {/if}
            </div>
            {#if audio?.remote}
              <MusicIconButton icon="remote" label={t('musicRemote')} disabled={!remoteAvailable}
                onClick={() => audio.remote.prompt().catch(() => {})} />
            {/if}
            <div class="flyout-anchor">
              <MusicIconButton icon="menu" label={t('musicMore')} pressed={flyout === 'menu'} onClick={openMenu} />
              {#if flyout === 'menu'}
                <div class="flyout menu">
                  <Button type="button" onClick={openAdd}>{t('musicAdd')}</Button>
                  <hr />
                  <Button type="button" onClick={() => { flyout = ''; fileInput.click(); }}>{t('musicOpenPlaylist')}</Button>
                  <Button type="button" onClick={saveFile} disabled={!tracks.length}>{t('musicSavePlaylist')}</Button>
                  {#if guiImport}<hr /><Button type="button" onClick={importGui}>{t('musicImportGui')}</Button>{/if}
                </div>
              {/if}
            </div>
          </div>
          <div class="progress">
            <span>{formatTime(elapsed)}</span>
            <input type="range" min="0" max={duration || 1} step="any" value={elapsed}
              style:--filled={`${duration ? Math.min(100, 100 * elapsed / duration) : 0}%`}
              disabled={!duration} aria-label={t('rangePlayhead')} aria-valuetext={formatTime(elapsed)}
              oninput={event => seek(event.currentTarget.valueAsNumber)} />
            <span>{formatTime(duration || current?.duration)}</span>
          </div>
          <div class="transport">
            <MusicIconButton icon="shuffle" label={t('musicShuffle')} pressed={settings.shuffle}
              onClick={() => change('settings', { settings: { shuffle: !settings.shuffle } })} />
            <MusicIconButton icon="previous" label={t('musicPrevious')} disabled={!tracks.length} onClick={() => advance(-1, false)} />
            <MusicIconButton icon={paused ? 'play' : 'pause'} label={t(paused ? 'musicPlay' : 'musicPause')} disabled={!tracks.length}
              onClick={() => paused ? play(current || tracks[0]) : audio.pause()} />
            <MusicIconButton icon="next" label={t('musicNext')} disabled={!tracks.length} onClick={() => advance(1, false)} />
            <MusicIconButton icon={settings.repeat === 'one' ? 'one' : 'repeat'}
              label={t({ off: 'musicRepeatOff', all: 'musicRepeatAll', one: 'musicRepeatOne' }[settings.repeat])} pressed={settings.repeat !== 'off'}
              onClick={() => change('settings', { settings: { repeat: { off: 'all', all: 'one', one: 'off' }[settings.repeat] } })} />
          </div>
        </footer>
        <audio bind:this={audio} preload="none" onplay={syncPlayer} onpause={syncPlayer}
          onplaying={playbackStarted}
          onended={() => { syncPlayer(); advance(1, true); }} ontimeupdate={syncPlayer}
          ondurationchange={syncPlayer} onerror={() => { if (audio.error && audio.hasAttribute('src')) failPlayback(); }}></audio>
        <input type="file" hidden bind:this={fileInput} accept=".m3u,.m3u8" onchange={openFile} />
      </main>
    </Page>
  </View>
</App>

<dialog bind:this={addDialog} aria-label={t('musicAdd')} oncancel={event => { if (dialogBusy) event.preventDefault(); }}>
  <form onsubmit={add}>
    <label>{t('musicUrl')}<input type="url" bind:this={addInput} required bind:value={input} placeholder="https://" /></label>
    {#if notice}<div role="alert">{t(notice)}</div>{/if}
    <div class="dialog-actions">
      <Button type="button" disabled={dialogBusy} onClick={() => addDialog.close()}>{t('cancel')}</Button>
      <Button type="submit" fill disabled={dialogBusy}>{t('musicAdd')}</Button>
    </div>
  </form>
</dialog>
<dialog bind:this={importDialog} aria-label={t('musicImportTitle')} onclose={() => { staged = []; }}
  oncancel={event => { if (dialogBusy) event.preventDefault(); }}>
  <div>{t('musicImportCounts', { current: tracks.length, incoming: staged.length })}</div>
  {#if notice}<div role="alert">{t(notice)}</div>{/if}
  <div class="dialog-actions">
    <Button type="button" disabled={dialogBusy} onClick={() => importDialog.close()}>{t('cancel')}</Button>
    <Button type="button" outline disabled={dialogBusy} onClick={() => applyImport('replace')}>{t('musicReplace')}</Button>
    <Button type="button" fill disabled={dialogBusy} onClick={() => applyImport('append')}>{t('musicAdd')}</Button>
  </div>
</dialog>

<style>
  main { display: grid; grid-template-rows: minmax(0, 1fr) auto; block-size: 100%; gap: .5rem; padding: .5rem; box-sizing: border-box; }
  .tracks { overflow: auto; margin: 0; padding: 0; list-style: none; }
  li { display: flex; align-items: center; gap: .25rem; border-radius: var(--egui-control-radius); }
  li.current, li:hover { background: var(--egui-button-bg); }
  .drag-handle { cursor: grab; padding-inline: .35rem; color: var(--egui-text-muted); user-select: none; }
  li.drop-before { box-shadow: inset 0 2px var(--egui-selection); }
  li.drop-after { box-shadow: inset 0 -2px var(--egui-selection); }
  .track { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: .5rem; min-inline-size: 0; flex: 1; padding: .35rem; border: 0; background: transparent; color: inherit; font: inherit; text-align: start; }
  .track-actions { display: flex; }
  .track-actions :global(.button) { inline-size: auto; padding-inline: .35rem; }
  .art { display: grid; place-items: center; inline-size: 2.3rem; aspect-ratio: 1; border-radius: var(--egui-control-radius); overflow: hidden; background: var(--egui-button-bg); }
  .art img { inline-size: 100%; block-size: 100%; object-fit: cover; }
  .info { display: grid; min-inline-size: 0; }
  .info > * { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .info span, .time, .progress span { color: var(--egui-text-muted); }
  footer { display: grid; gap: .5rem; padding: .65rem; position: relative; border: 1px solid var(--egui-border); background: color-mix(in srgb, var(--egui-window) 82%, transparent); border-radius: 7px; }
  :global(.dark) footer { background: rgb(0 0 0 / 76.86%); }
  .player-info { display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto auto; gap: .3rem; align-items: center; }
  .progress, .transport, .dialog-actions { display: flex; align-items: center; justify-content: center; gap: .5rem; }
  .progress span { font-variant-numeric: tabular-nums; white-space: nowrap; }
  input[type='range'] {
    appearance: none;
    min-inline-size: 0;
    flex: 1;
    block-size: 20px;
    margin: 0;
    background: linear-gradient(to right, var(--queue-accent-blue) var(--filled), var(--egui-widget) var(--filled)) center / 100% 4px no-repeat;
  }
  input[type='range']::-webkit-slider-runnable-track { height: 9px; }
  input[type='range']::-webkit-slider-thumb {
    appearance: none;
    width: 9px;
    height: 9px;
    background: var(--queue-accent-blue);
    border-radius: 50%;
  }
  input[type='range']:disabled { opacity: .5; }
  .flyout-anchor { position: relative; }
  .flyout { position: absolute; z-index: 2; inset-block-end: calc(100% + .4rem); inset-inline-end: 0; display: grid; gap: .25rem; min-inline-size: 8rem; padding: .45rem; background: var(--f7-card-bg-color); border: 1px solid var(--f7-list-border-color); border-radius: var(--egui-control-radius); box-shadow: 0 4px 16px #0003; }
  .flyout hr { margin: .1rem 0; border: 0; border-block-start: 1px solid var(--f7-list-border-color); }
  dialog { color-scheme: light dark; color: CanvasText; background: Canvas; border: 1px solid ButtonBorder; border-radius: 6px; inline-size: min(25rem, 80vw); }
  dialog form, dialog label { display: grid; gap: .5rem; }
  dialog input { inline-size: 100%; min-inline-size: 0; border: 1px solid ButtonBorder; border-radius: 4px; padding: .4rem; }
  .dialog-actions { justify-content: end; flex-wrap: wrap; margin-block-start: .5rem; }
  .dialog-actions :global(.button) { inline-size: auto; }
  dialog::backdrop { background: #0006; }
  @media (max-width: 330px) { .track-actions { flex-wrap: wrap; max-inline-size: 4rem; } .progress, .transport { gap: .25rem; } }
</style>
