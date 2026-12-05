import { itemCompletionScopeKey } from './item-completion-scope.js';
import { timelineRange } from './gallery-timeline-range.js';

function galleryScopeKey(source, itemKey, archive) {
  return typeof itemKey === 'string' && itemKey.startsWith('g:')
    ? itemCompletionScopeKey(source, archive ? [itemKey, 'zip'] : itemKey) : null;
}

export function galleryRangeKey(range) {
  if (!range) return '';
  try { return JSON.stringify(timelineRange(range)); } catch { return null; }
}

export function galleryItemCompletion(task, source, itemKey) {
  const key = galleryScopeKey(source, itemKey);
  return key ? task?.galleryItemCompletions?.[key] || null : null;
}

export function markGalleryItemPending(records, source, itemKey, archive) {
  const key = galleryScopeKey(source, itemKey, archive);
  const record = key ? records?.[key] : null;
  return record ? { ...records, [key]: { ...record, superseded: true } } : records;
}

export function commitGalleryItemCompletion(task, source, itemKey, range, output) {
  const records = task.galleryItemCompletions || {};
  const key = galleryScopeKey(source, itemKey, output.archive);
  if (!key || (!output.folder && !Number.isInteger(output.lastId))) return records;
  const next = { ...records };
  delete next[key];
  next[key] = { ...output, taskId: task.id ?? task.traceId, sourceItemKey: itemKey, rangeKey: galleryRangeKey(range) };
  return Object.fromEntries(Object.entries(next).slice(-512));
}

export function committedGalleryItemFolder(task, taskId, itemKey, archive = false) {
  return Object.values(task?.galleryItemCompletions || {})
    .find(record => record.taskId === taskId && record.sourceItemKey === itemKey
      && Boolean(record.archive) === archive)?.folder || null;
}
