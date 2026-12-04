import { itemCompletionScopeKey } from './item-completion-scope.js';

// Scope a result to the actual analyzed document and stable backend row.
// A tab ID alone is not a document identity; never carry results onto a new page.
export function normalItemScopeKey(source, itemKey) {
  return /^y:\d+$/.test(itemKey || '') ? itemCompletionScopeKey(source, itemKey) : null;
}

export function normalItemCompletion(task, source, itemKey) {
  const key = normalItemScopeKey(source, itemKey);
  return key ? task?.normalItemCompletions?.[key] || null : null;
}

// A new ordinary download clears the old completion for that row only, as
// GUI enqueue_download_ready_item does. Track exports never clear it.
export function clearAdmittedNormalCompletions(task, requests) {
  const records = { ...task?.normalItemCompletions };
  for (const request of requests) {
    if (request.exportKind || request.action !== 'download') continue;
    const key = normalItemScopeKey(request, request.sourceItemKey);
    if (key) delete records[key];
  }
  return records;
}

// Called only on the Host's terminal committed event, not on 100% progress.
export function commitNormalItemCompletion(task, request, data) {
  const records = task.normalItemCompletions || {};
  if (request.exportKind || request.action !== 'download' || data.event !== 'complete') return records;
  const key = normalItemScopeKey(request, request.sourceItemKey);
  if (!key || typeof data.outputPath !== 'string' || !data.outputPath.trim()
      || typeof request.sourceSelectionKey !== 'string' || !request.sourceSelectionKey) return records;
  const next = { ...records };
  delete next[key];
  next[key] = { taskId: task.id, sourceItemKey: request.sourceItemKey, path: data.outputPath,
    selectionKey: request.sourceSelectionKey };
  // Session-only, bounded history. Keep the newest results across batches.
  return Object.fromEntries(Object.entries(next).slice(-512));
}

export function committedNormalItemPath(task, taskId, itemKey) {
  return Object.values(task?.normalItemCompletions || {})
    .find(record => record.taskId === taskId && record.sourceItemKey === itemKey)?.path || null;
}
