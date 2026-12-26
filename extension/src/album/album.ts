import 'web-vitra/button';
import 'web-vitra/spinner';
import 'spotlight.js/dist/css/spotlight.min.css';
import './album.css';
import { aura, panel } from '../shared/glass';
import { addIcon, type IconName } from '../shared/icons';
import { localizeDocument, t } from '../shared/i18n.js';
import { observeAlbumWheelMode } from '../shared/album-preferences.js';
import { appendTimelinePage, timelineReadRequest } from '../shared/gallery-timeline-session.js';
import { createGalleryImageSession } from '../image/gallery-image-session.js';
import { loadAlbum } from './album-data.js';
import { el, mediaCard, postCard, type Media, type Post } from './album-cards';
import { createAlbumStream } from './album-post-stream.js';
import { openAlbumViewer, closeAlbumViewer } from './album-viewer.js';
import { justifiedAlbumRows, imageAspectRatio } from './album-justified-layout.js';
import { albumReadTarget, albumContentHeight, forecastAlbumPostCount } from './album-page-forecast.js';
import { albumBrowseSession, observeAlbumContinuation } from './album-timeline-browse.js';
import { readAlbumTimeline } from './album-timeline-client.js';
import { downloadAlbumSelection } from './album-download.js';
import { consumeAlbumAutoDownload } from './album-auto-download.js';

type Gallery = { siteName?: string; timeline?: { postStart: number; hasMore: boolean } };
type Entry = import('./album-post-stream.js').AlbumTile;
type Stream = { posts: Post[]; tiles: Entry[]; media: Media[]; postByMediaIndex: Post[] };
type Row = { height: number; justified: boolean; items: { index: number; ratio: number; width: number }[] };

localizeDocument();
const page = document.getElementById('app')!;
page.classList.add('album-page');
const bar = el('header', 'album-toolbar');
const heading = el('h1', 'album-navbar-title');
const headingText = el('span', '', t('album'));
addIcon(heading, 'images');
heading.append(headingText);
const actions = el('div', 'album-navbar-actions');
actions.setAttribute('aria-label', t('albumActions'));
const count = el('span', 'album-selected-count');
count.setAttribute('aria-live', 'polite');
actions.append(count);
bar.append(heading, actions);
const pane = el('main', 'page-content');
pane.setAttribute('aria-label', t('albumMedia'));
const content = el('section', 'album-content');
const status = el('div', 'album-status');
status.setAttribute('role', 'status');
const grid = el('div', 'album-grid');
grid.setAttribute('aria-label', t('albumGrid'));
content.append(status, grid);
pane.append(content);
const dialog = el('dialog', 'album-post-dialog');
page.replaceChildren(aura(panel(bar, 0)), pane, dialog);
const tail = el('article', 'album-post-card');
const more = el('button', 'album-post-card-open album-continuation');
const title = el('span', 'album-post-card-heading');
const hint = el('span', 'album-post-card-content');
hint.setAttribute('role', 'status');
const spinner = document.createElement('vi-spinner');
more.append(spinner, title, hint);
more.onclick = continueReading;
tail.append(more);

let gallery: Gallery = {};
let albumKey = '';
let stream: Stream = { posts: [], tiles: [], media: [], postByMediaIndex: [] };
let wheelMode = 'zoom';
let readError = '';
let reading = false;
let downloadAborter: AbortController | undefined;
const lifetime = new AbortController();
const session = createGalleryImageSession();
const chosen = new Set<number>();
const ratios = new Map<number, number>();
const cards = new Map<number, ReturnType<typeof mediaCard>>();
const postCards = new Map<number, HTMLElement>();
const observer = observeAlbumContinuation(tail, { enabled: false, load: continueReading });

function action(icon: IconName, text: string, onClick: () => void) {
  const button = document.createElement('vi-button');
  button.textContent = text;
  addIcon(button, icon);
  button.onclick = onClick;
  actions.append(button);
  return button;
}
function selectAll() { stream.media.forEach((_, i) => chosen.add(i)); sync(); }
const all = action('check', t('selectAll'), selectAll);
const clear = action('eraser', t('clearSelection'), () => { chosen.clear(); sync(); });
const save = action('download', t('download'), () => download(false));
const zip = action('archive', 'ZIP', () => download(true));
const stop = action('square', t('stop'), () => downloadAborter?.abort());

function report(value = '') {
  status.textContent = value;
  status.hidden = !value;
}
function sync() {
  const busy = !!downloadAborter;
  const blocked = busy || reading;
  count.textContent = t('albumSelected', { count: chosen.size, total: stream.media.length });
  all.toggleAttribute('disabled', blocked || chosen.size === stream.media.length);
  for (const button of [clear, save, zip]) button.toggleAttribute('disabled', blocked || !chosen.size);
  stop.hidden = !busy;
  const hasMore = gallery.timeline?.hasMore === true;
  spinner.hidden = !reading;
  more.disabled = blocked || !hasMore;
  title.textContent = t(reading ? 'albumReading' : !hasMore ? 'albumReadDone' : readError ? 'albumReadRetry' : 'albumReadMore');
  hint.textContent = readError || t(hasMore ? 'albumReadHint' : 'albumNoMore');
  observer.update({ enabled: hasMore && !blocked && !readError, load: continueReading });
  for (const [index, { card, check }] of cards) {
    check.checked = chosen.has(index);
    check.disabled = busy || (reading && gallery.timeline?.postStart === 1);
    card.classList.toggle('selected', check.checked);
  }
}

function view(index: number) {
  report();
  try {
    const options = { session, wheelMode: () => wheelMode, report };
    openAlbumViewer(stream.media, index, gallery, stream.postByMediaIndex, options);
  } catch (error) { report(t('albumViewerFailed', { message: detail(error) })); }
}
function detail(error: unknown) { return error instanceof Error ? error.message : String(error); }

let frame = 0;
function scheduleLayout() {
  if (!frame) frame = requestAnimationFrame(() => { frame = 0; layout(); });
}

function tile(index: number) {
  const entry = stream.tiles[index];
  if (entry.kind === 'continue') return tail;
  if (entry.kind === 'post') {
    const i = entry.postIndex;
    if (!postCards.has(i)) postCards.set(i, postCard(stream.posts[i], dialog));
    return postCards.get(i)!;
  }
  const i = entry.mediaIndex;
  if (!cards.has(i)) {
    const item = stream.media[i];
    cards.set(i, mediaCard(item, i, session, value => {
      if ((item.width && item.height) || !Number.isFinite(value) || value <= 0) return;
      const ratio = imageAspectRatio(null, value);
      if (Math.abs((ratios.get(index) || 0) - ratio) < 0.01) return;
      ratios.set(index, ratio);
      scheduleLayout();
    }, () => view(i), checked => {
      if (checked) chosen.add(i); else chosen.delete(i);
      sync();
    }));
  }
  return cards.get(i)!.card;
}

// Keep existing media elements mounted when a new post arrives.
function layout() {
  if (!grid.clientWidth) return;
  const rows: Row[] = justifiedAlbumRows(stream.tiles, grid.clientWidth, ratios);
  rows.forEach((row, i) => {
    let line = grid.children.item(i) as HTMLElement | null;
    if (!line) { line = el('div', 'album-row'); grid.append(line); }
    line.style.height = row.height + 'px';
    row.items.forEach((item, n) => {
      const node = tile(item.index);
      node.style.flex = row.justified ? item.ratio + ' 1 0%' : '0 0 ' + item.width + 'px';
      const current = line!.children.item(n);
      if (current !== node) line!.insertBefore(node, current);
    });
    while (line.children.length > row.items.length) line.lastElementChild!.remove();
  });
  while (grid.children.length > rows.length) grid.lastElementChild!.remove();
  sync();
}

function releaseCards() {
  cards.forEach(({ dispose }) => dispose());
  cards.clear();
  postCards.clear();
  ratios.clear();
}
function applyGallery(next: Gallery) {
  if (gallery.timeline?.postStart === 1) { releaseCards(); chosen.clear(); }
  gallery = next;
  headingText.textContent = (gallery.siteName || 'Gallery') + ' · ' + t('album');
  document.title = headingText.textContent;
  stream = createAlbumStream(next);
  layout();
}

async function continueReading() {
  const { signal } = lifetime;
  if (signal.aborted || reading || downloadAborter || !gallery.timeline?.hasMore) return;
  reading = true;
  readError = '';
  sync();
  const height = () => albumContentHeight(stream.tiles, grid.clientWidth, ratios);
  const targetHeight = albumReadTarget(grid, height());
  const publish = async (page: unknown, final = false) => {
    signal.throwIfAborted();
    applyGallery(appendTimelinePage(gallery, page, { allowSameCursor: final }));
    await chrome.storage.session.set({ [albumKey]: gallery });
  };
  try {
    do {
      const postCount = forecastAlbumPostCount({ tiles: stream.tiles, width: grid.clientWidth, targetHeight, measuredRatios: ratios });
      const request = { ...timelineReadRequest(gallery), postCount };
      const page = await readAlbumTimeline(request, signal, publish);
      await publish(page, true);
    } while (!signal.aborted && !document.hidden && gallery.timeline?.hasMore && height() < targetHeight);
  } catch (error) { readError = detail(error); }
  finally { reading = false; if (!signal.aborted) sync(); }
}

async function download(asZip: boolean, authorized = false) {
  if (reading || downloadAborter || !chosen.size) return;
  downloadAborter = new AbortController();
  report(t(authorized ? 'albumDownloadAuthorized' : 'downloadPreparing'));
  sync();
  try {
    await downloadAlbumSelection({ gallery, media: stream.media, selected: new Set(chosen), asZip,
      permissionsAlreadyGranted: authorized, session, signal: downloadAborter.signal, progress: report });
  } catch (error) {
    report(downloadAborter.signal.aborted ? t('downloadStopped') : t('browserDownloadFailed', { message: detail(error) }));
  } finally { downloadAborter = undefined; if (!lifetime.signal.aborted) sync(); }
}
const releasePreferences = observeAlbumWheelMode(chrome.storage, (value: string) => { wheelMode = value; },
  (error?: unknown) => report(t('albumPreferencesFailed', { message: detail(error) })));
const resize = new ResizeObserver(scheduleLayout);
resize.observe(grid);
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  lifetime.abort();
  downloadAborter?.abort();
  resize.disconnect();
  observer.destroy();
  releasePreferences();
  cancelAnimationFrame(frame);
  closeAlbumViewer();
  releaseCards();
  session.dispose();
});
async function start() {
  report();
  sync();
  const result = await loadAlbum(chrome.storage.session, location.href);
  if (lifetime.signal.aborted) return;
  const mode = await consumeAlbumAutoDownload(chrome.storage.session, location.href);
  if (lifetime.signal.aborted) return;
  albumKey = result.key;
  applyGallery(albumBrowseSession(result.gallery));
  if (mode) { selectAll(); await download(mode === 'zip', true); }
}
void start().catch(error => report(detail(error)));
