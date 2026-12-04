import { ANALYSIS_DETECTION_KEY, detectedAnalysisTools } from '../shared/analysis-tool-preferences.js';

// Only the background writes availability. Explicit status requests can
// refresh the observation timestamp or mark an unreachable Host unknown.
// Other messages that carry no tool status must not erase valid observations.
let writes = Promise.resolve();
export function publishToolStatus(data, explicit = false) {
  const detection = detectedAnalysisTools(data);
  if (!explicit && detection.y == null && detection.g == null) return Promise.resolve();
  writes = writes.catch(() => {}).then(async () => {
    const old = (await chrome.storage.local.get(ANALYSIS_DETECTION_KEY))[ANALYSIS_DETECTION_KEY];
    if (!explicit && old?.y === detection.y && old?.g === detection.g) return;
    await chrome.storage.local.set({ [ANALYSIS_DETECTION_KEY]: detection });
  });
  return writes;
}
