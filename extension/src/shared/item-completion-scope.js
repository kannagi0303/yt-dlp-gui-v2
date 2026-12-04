import { pageCacheUrl } from './page-cache-key.js';

// A tab can host multiple documents. Keep results inside their analysis generation.
export function itemCompletionScopeKey(source, itemKey) {
  if (!Number.isInteger(source?.sourceTabId) || !source.sourcePageUrl
      || !Number.isFinite(source.sourceAnalysisStartedAt)) return null;
  return JSON.stringify([source.sourceTabId, pageCacheUrl(source.sourcePageUrl), source.sourceAnalysisStartedAt, itemKey]);
}
