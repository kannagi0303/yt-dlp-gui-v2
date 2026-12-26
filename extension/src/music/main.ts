import './music.css';
import { aura, panel, updateReadout } from '../shared/glass';
import { t } from '../shared/i18n.js';
import { createPlayer } from './player.js';
import { mountRemotePlayback } from './remote-playback';
import { icons } from './icons';
import { addIcon } from '../shared/icons';
import { playlistMenu } from './playlist-menu';
import { musicCommand } from './music-library.js';

type Track = { id: string; url: string; title: string; artist: string; thumbnail: string; duration: number | null };
type State = {
  tracks: Track[]; current?: Track; statuses: Record<string, string>;
  paused: boolean; elapsed: number; duration: number; volume: number; hasSource: boolean; remoteAvailable: boolean;
  settings: { shuffle: boolean; repeat: 'off' | 'all' | 'one' };
};

const app = document.getElementById('app')!;
app.innerHTML = `
  <ol id="tracks"></ol>
  <div id="empty" hidden><vi-button id="add" primary></vi-button></div>
  <footer>
    <div role="status" id="notice"></div>
    <div role="status" id="remote-notice"></div>
    <div class="player-info"><div id="now"></div>
      <div id="volume"><vi-button id="sound"></vi-button>
        <input hidden id="level" type="range" min="0" max="1" step=".01"></div>
      <vi-button id="remote"></vi-button>
    </div>
    <div class="progress"><span id="elapsed"></span>
      <input id="seek" type="range" min="0" step="any"><span id="duration"></span></div>
    <div class="transport">
      <vi-button id="shuffle"></vi-button><vi-button id="previous"></vi-button>
      <vi-button primary id="toggle"></vi-button><vi-button id="next"></vi-button>
      <vi-button id="repeat"></vi-button>
    </div>
  </footer>
  <audio preload="none"></audio>`;
const playerBar = app.querySelector('footer')!;
app.insertBefore(aura(panel(playerBar)), app.querySelector('audio'));
const byId = (id: string) => document.getElementById(id)!;
const seek = byId('seek') as HTMLInputElement;
const level = byId('level') as HTMLInputElement;
const audio = app.querySelector('audio')!;
const list = byId('tracks');
let tracks: Track[] = [];
let dragged = '';
let previousTrack: Track | undefined;
let previousStatus: string | undefined;
let previousSettings: State['settings'] | undefined;

function failure() { byId('notice').textContent = t('musicOperationFailed'); }
function command(operation: string, args: object) {
  byId('notice').textContent = '';
  void musicCommand(operation, args).catch(failure);
}
function configure(settings: object) { command('settings', { settings }); }
function time(value?: number | null) {
  if (value == null || !Number.isFinite(value)) return '–:––';
  return Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0');
}
function icon(id: string, name: keyof typeof icons, label: string, pressed?: boolean) {
  const node = byId(id);
  if (node.dataset.icon !== name) {
    node.dataset.icon = name;
    node.replaceChildren();
    addIcon(node, icons[name]);
  }
  if (node.dataset.label !== label) {
    node.dataset.label = label;
    node.ariaLabel = node.title = t(label);
  }
  if (pressed !== undefined) {
    node.ariaPressed = String(pressed);
    node.toggleAttribute('primary', pressed);
  }
}

function description(track?: Track, status?: string) {
  const art = document.createElement('span');
  art.className = 'art';
  addIcon(art, 'music');
  if (track?.thumbnail) {
    const image = new Image();
    image.referrerPolicy = 'no-referrer';
    image.loading = 'lazy';
    image.alt = '';
    image.src = track.thumbnail;
    image.onerror = () => image.remove();
    art.append(image);
  }
  const info = document.createElement('span');
  info.className = 'info';
  const title = document.createElement('strong');
  title.textContent = title.title = track?.title || track?.url || t('musicTitle');
  const artist = document.createElement('small');
  artist.textContent = status && status !== 'musicReady' ? t(status) : track?.artist || '';
  info.append(title, artist);
  return [art, info];
}

function clearDrag() {
  dragged = '';
  list.querySelectorAll('[data-drop]').forEach(node => node.removeAttribute('data-drop'));
}
function trackRow(track: Track, index: number, state: State) {
  const { id } = track;
  const row = document.createElement('li');
  const handle = document.createElement('span');
  addIcon(handle, 'grip-vertical');
  handle.title = t('musicDrag');
  handle.draggable = true;
  handle.hidden = tracks.length < 2;
  handle.ondragstart = e => {
    dragged = id;
    e.dataTransfer!.effectAllowed = 'move';
    e.dataTransfer!.setData('text/plain', id);
  };
  handle.ondragend = clearDrag;
  row.ondragover = e => {
    if (!dragged || dragged === id) return;
    e.preventDefault();
    const bounds = row.getBoundingClientRect();
    row.dataset.drop = e.clientY >= bounds.top + bounds.height / 2 ? 'after' : 'before';
  };
  row.ondragleave = e => {
    if (!row.contains(e.relatedTarget as Node | null)) delete row.dataset.drop;
  };
  row.ondrop = e => {
    e.preventDefault();
    if (dragged && dragged !== id) command('move', { id: dragged, targetId: id, after: row.dataset.drop === 'after' });
    clearDrag();
  };
  const button = document.createElement('button');
  button.ariaCurrent = String(id === state.current?.id);
  button.onclick = () => void player.play(track);
  button.onkeydown = e => {
    if (!e.altKey || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const after = e.key === 'ArrowDown';
    const target = tracks[index + (after ? 1 : -1)];
    if (target) command('move', { id, targetId: target.id, after });
  };
  button.dataset.track = id;
  const status = state.statuses[id];
  button.append(...description(track, status), time(track.duration));
  row.append(handle, button);
  if (status && !['musicAnalyzing','musicReconnecting','musicReady','musicPressPlay','musicPlaylistUnsupported'].includes(status)) {
    const retry = document.createElement('vi-button');
    retry.textContent = t('musicRetry');
    retry.onclick = () => void player.play(track, true);
    row.append(retry);
  }
  const remove = document.createElement('vi-button');
  addIcon(remove, 'x');
  remove.ariaLabel = remove.title = t('musicRemove');
  remove.onclick = () => command('remove', { id });
  row.append(remove);
  return row;
}

function render(state: State) {
  const { current, settings, elapsed, duration, paused } = state;
  const status = current && state.statuses[current.id];
  if (tracks !== state.tracks || current !== previousTrack || previousStatus !== status) {
    const focused = (document.activeElement as HTMLElement)?.dataset.track;
    tracks = state.tracks;
    list.hidden = !tracks.length;
    byId('empty').hidden = !!tracks.length;
    list.replaceChildren(...tracks.map((track, i) => trackRow(track, i, state)));
    if (focused) Array.from(list.querySelectorAll('button')).find(b => b.dataset.track === focused)?.focus();
    byId('now').replaceChildren(...description(current, status));
    previousTrack = current;
    previousStatus = status;
    for (const id of ['previous','toggle','next']) byId(id).toggleAttribute('disabled', !tracks.length);
  }
  if (settings !== previousSettings) {
    previousSettings = settings;
    icon('shuffle', 'shuffle', 'musicShuffle', settings.shuffle);
    const repeat = settings.repeat;
    icon('repeat', repeat === 'one' ? 'one' : 'repeat',
      {off:'musicRepeatOff', one:'musicRepeatOne', all:'musicRepeatAll'}[repeat], repeat !== 'off');
    byId('shuffle').onclick = () => configure({ shuffle: !settings.shuffle });
    byId('repeat').onclick = () => configure({ repeat: {off:'all', all:'one', one:'off'}[repeat] });
    level.valueAsNumber = state.volume;
  }
  icon('toggle', paused ? 'play' : 'pause', paused ? 'musicPlay' : 'musicPause');
  syncRemote(state.hasSource, state.remoteAvailable);
  updateReadout(byId('elapsed'), time(elapsed));
  updateReadout(byId('duration'), time(duration || current?.duration));
  seek.disabled = !duration;
  seek.max = String(duration || 1);
  seek.valueAsNumber = elapsed;
  seek.ariaValueText = time(elapsed);
}

icon('remote', 'remote', 'musicRemote');
const syncRemote = mountRemotePlayback(audio, byId('remote'), byId('remote-notice'));
const player = createPlayer(audio, render, failure);
const menu = playlistMenu(() => tracks, failure);
app.querySelector('.player-info')!.append(menu.anchor);
icon('add', 'artwork', 'musicAdd');
byId('add').append(t('musicAdd'));
byId('add').onclick = menu.openAdd;
app.querySelector('footer')!.ariaLabel = t('musicPlayer');
icon('previous', 'previous', 'musicPrevious');
icon('next', 'next', 'musicNext');
icon('sound', 'volume', 'musicVolume');
byId('toggle').onclick = player.toggle;
byId('previous').onclick = () => player.advance(-1, false);
byId('next').onclick = () => player.advance(1, false);
seek.ariaLabel = t('rangePlayhead');
seek.oninput = () => player.seek(seek.valueAsNumber);
level.ariaLabel = t('musicVolume');
level.oninput = () => player.setVolume(level.valueAsNumber);
level.onchange = () => configure({ volume: level.valueAsNumber });
byId('sound').onclick = () => { level.hidden = !level.hidden; };
byId('volume').onwheel = e => {
  e.preventDefault();
  level.valueAsNumber -= Math.sign(e.deltaY) * .05;
  player.setVolume(level.valueAsNumber);
  configure({ volume: level.valueAsNumber });
};
document.addEventListener('keydown', e => { if (e.key === 'Escape') level.hidden = true; });
document.addEventListener('pointerdown', e => {
  if (!byId('volume').contains(e.target as Node)) level.hidden = true;
});
