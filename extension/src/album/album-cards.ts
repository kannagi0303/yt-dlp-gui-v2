import { t } from '../shared/i18n.js';
import { showDialog } from '../shared/glass';
import { addIcon } from '../shared/icons';
import { isMediaUrl, isVideo, safeFileName } from './album-data.js';
import { albumVideoPoster, installAlbumVideoPreview } from './album-video-preview.js';
import type { createGalleryImageSession } from '../image/gallery-image-session.js';

export type Media = { url: string; extension?: string; width?: number; height?: number };
export type Post = {
  date: string; dateOnly: string; timeOnly: string; count: number; creator: string;
  title: string; siteName: string; description: string; sourcePageUrl: string;
};
type Session = ReturnType<typeof createGalleryImageSession>;

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, name = '', text = '') {
  const node = document.createElement(tag);
  if (name) node.className = name;
  if (text) node.textContent = text;
  return node;
}

export function postCard(post: Post, dialog: HTMLDialogElement) {
  const card = el('article', 'album-post-card');
  const open = el('button', 'album-post-card-open');
  const date = el('span', 'album-post-card-date-line');
  if (post.dateOnly) date.append(el('time', 'album-post-card-date', post.dateOnly));
  if (post.timeOnly) date.append(el('span', 'album-post-card-time', post.timeOnly));
  const count = t('galleryMediaCount', { count: post.count });
  open.append(date,
    el('span', 'album-post-card-heading', post.creator || post.title || post.siteName || t('post')),
    el('span', 'album-post-card-content', post.description || post.title || t('postViewInfo')),
    el('span', 'album-post-card-meta', count));
  open.onclick = () => {
    const header = el('header', 'album-post-dialog-header');
    const close = el('button');
    addIcon(close, 'x');
    close.setAttribute('aria-label', t('postCloseInfo'));
    close.onclick = () => dialog.close();
    header.append(el('strong', '', post.creator || post.siteName || t('postInfo')), close);
    dialog.replaceChildren(header,
      el('p', 'album-post-dialog-meta', [post.date, count].filter(Boolean).join(' · ')),
      el('p', 'album-post-dialog-text', post.description || post.title || t('postEmpty')));
    if (isMediaUrl(post.sourcePageUrl)) {
      const link = el('a', '', t('postOpenOriginal') + ' ↗');
      link.href = post.sourcePageUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      dialog.append(link);
    }
    showDialog(dialog);
  };
  card.append(open);
  return card;
}

function loadImage(button: HTMLElement, item: Media, index: number, session: Session, measure: (value: number) => void) {
  const frame = el('div', 'album-image');
  const hint = el('span', 'album-image-pending', t('albumWaiting'));
  frame.append(hint);
  button.append(frame);
  let visible = false;
  let pending = false;
  let src = '';
  function release() {
    visible = false;
    if (src) URL.revokeObjectURL(src);
    src = '';
    frame.replaceChildren(hint);
  }
  async function load() {
    if (pending || src) return;
    pending = true;
    hint.textContent = t('albumProcessingImage');
    try {
      const { blob } = await session.prepare(item);
      if (!visible) return;
      const image = el('img', session.hasDisplayed(item) ? '' : 'album-image-first-reveal');
      image.alt = t('albumImage', { number: index + 1 });
      image.onload = () => {
        if (image.parentNode !== frame) return;
        session.markDisplayed(item);
        measure(image.naturalWidth / image.naturalHeight);
      };
      src = URL.createObjectURL(blob);
      image.src = src;
      frame.replaceChildren(image);
    } catch (error) {
      hint.textContent = error instanceof Error ? error.message : String(error);
    } finally { pending = false; }
  }
  const observer = new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) void load();
    else release();
  }, { rootMargin: '120px' });
  observer.observe(frame);
  return () => { observer.disconnect(); release(); };
}

export function mediaCard(item: Media, index: number, session: Session, measure: (value: number) => void,
  view: () => void, select: (checked: boolean) => void) {
  const card = el('article', 'album-tile');
  const frame = el('div', 'album-image-frame');
  const button = el('button', 'album-preview');
  button.setAttribute('aria-label', t('albumViewItem', { number: index + 1 }));
  button.onclick = view;
  const label = el('label', 'album-select-toggle');
  const check = el('input');
  check.type = 'checkbox';
  check.setAttribute('aria-label', t('albumSelectItem', { number: index + 1 }));
  check.onchange = () => select(check.checked);
  label.append(check);
  const footer = el('div', 'album-tile-footer');
  const name = el('span', '', safeFileName(item, index));
  name.title = name.textContent || '';
  footer.append(name);
  frame.append(button, label);
  card.append(frame, footer);
  let dispose: () => void;
  if (isVideo(item)) {
    const video = el('video', 'album-video-preview');
    video.muted = video.loop = video.playsInline = true;
    video.preload = 'none';
    video.poster = albumVideoPoster(item);
    video.setAttribute('aria-label', t('albumMutedVideoPreview'));
    video.onloadedmetadata = () => measure(video.videoWidth / video.videoHeight);
    const badge = el('span', 'album-video', '▶ ' + String(item.extension).toUpperCase());
    button.append(video, badge);
    dispose = installAlbumVideoPreview(button, video, item, (state = '') => { badge.hidden = state === 'playing'; });
  } else {
    dispose = loadImage(button, item, index, session, measure);
  }
  return { card, check, dispose };
}
