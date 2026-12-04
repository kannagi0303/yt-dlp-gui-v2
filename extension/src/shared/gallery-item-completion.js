import { itemCompletionScopeKey } from './item-completion-scope.js';
import { timelineRange } from './gallery-timeline-range.js';

function galleryScopeKey(source, itemKey) {
  return typeof itemKey === 'string' && itemKey.startsWith('g:') ? itemCompletionScopeKey(source, itemKey) : null;
}

export function galleryRangeKey(range) {
  if (!range) return '';
  try { return JSON.stringify(timelineRange(range)); } catch { return null; }
}

export function galleryItemCompletion(task, source, itemKey) {
  const key = galleryScopeKey(source, itemKey);
  return key ? task?.galleryItemCompletions?.[key] || null : null;
}

export function commitGalleryItemCompletion(task, source, itemKey, range, output) {
  const records = task.galleryItemCompletions || {};
  const key = galleryScopeKey(source, itemKey);
  if (!key || (!output.folder && !Number.isInteger(output.lastId))) return records;
  const next = { ...records };
  delete next[key];
  next[key] = { ...output, taskId: task.id ?? task.traceId, sourceItemKey: itemKey, rangeKey: galleryRangeKey(range) };
  return Object.fromEntries(Object.entries(next).slice(-512));
}

export function committedGalleryItemFolder(task, taskId, itemKey) {
  return Object.values(task?.galleryItemCompletions || {})
    .find(record => record.taskId === taskId && record.sourceItemKey === itemKey)?.folder || null;
}
