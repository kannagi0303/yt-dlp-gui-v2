import { t } from '../shared/i18n.js';
import { rangeForTimeline, timelineRangeSummary } from '../shared/gallery-timeline-range.js';
import { isBrowserGalleryDownload, galleryDownloadModeLabelKey } from '../shared/gallery-download-mode.js';

export function galleryItemViewModel(item, state, task, mode, output) {
  const timeline = item.sourceScope === 'timeline';
  const browser = isBrowserGalleryDownload(mode);
  const status = task?.state === 'running' ? t('downloading') : task?.state === 'stopping' ? t('stopping')
    : task?.state === 'queued' ? t('galleryQueueWaiting') : task?.state === 'completed' ? t('completed')
    : task?.state === 'failed' ? t('downloadFailed') : task?.state === 'stopped' ? t('downloadStopped') : t('galleryQueueReady');
  const feedback = task?.galleryFeedback;
  const count = Number.isInteger(feedback?.mediaCount) && feedback.mediaCount >= 0 ? feedback.mediaCount : null;
  const total = Number.isInteger(feedback?.total) && feedback.total >= 0 ? feedback.total
    : !timeline && item.media?.length && count !== null && count <= item.media.length ? item.media.length : null;
  const range = timeline ? rangeForTimeline(item, state) : null;
  const posts = feedback?.postCount;
  let counter = count === null ? '' : timeline || total === null ? t('galleryMediaCount', { count }) : `${count}/${total}`;
  if (timeline && Number.isInteger(posts) && posts >= 0) {
    counter = range.kind === 'posts' && task?.state !== 'completed'
      ? `${posts}/${range.count}` : t('galleryPostCount', { count: posts });
  }
  return { timeline, status: feedback?.date ? `${status} · ${feedback.date}` : status, range: range ? timelineRangeSummary(range) : '',
    counter, modeLabel: t(galleryDownloadModeLabelKey(mode)),
    folder: feedback?.folder || output?.folder || (browser ? t('browserDownloadDestination') : t('galleryFolderPending')),
    canDownload: !state.busy && !state.analysisRunning && !state.downloadRunning && (browser || Boolean(item.downloadUrl)),
  };
}
