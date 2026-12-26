import { ANALYSIS_DETECTION_KEY, detectedAnalysisTools, hasToolStatus, isToolStatusFresh } from '../shared/analysis-tool-preferences.js';
import { NATIVE_HOST } from '../shared/native-host.js';
import { hostProtocolFrom, withClientProtocol } from '../shared/native-protocol.js';

const POLICY = 'pageAnalysisPolicy';
let pendingStatus;
let revision = 0;

// Project both status and settings notifications onto the same session-only fields.
function pagePolicy(data, detection) {
  if (!hasToolStatus(detection)) return null;
  const { youtubeVideoPlaylistMode, youtubeHighRiskPlaylistPrompt, forceAnalysis, thumbnailMode,
    subtitleMode, chapterMode, alwaysShowDownloadRange, unknownFilesizeFormatPolicy, useAria2 } = data;
  const outputDirectory = data.downloadDirectory ?? data.outputDirectory;
  const aria2Available = data.aria2Available ?? data.dependencies?.find(row => row.id === 'aria2c')?.available;
  if (!['ask', 'video', 'ignore'].includes(youtubeVideoPlaylistMode)
      || ![youtubeHighRiskPlaylistPrompt, forceAnalysis, alwaysShowDownloadRange, useAria2, aria2Available]
        .every(value => typeof value === 'boolean')
      || ![thumbnailMode, subtitleMode, chapterMode, unknownFilesizeFormatPolicy, outputDirectory]
        .every(value => typeof value === 'string')) return null;
  return { ...detection, youtubeVideoPlaylistMode, youtubeHighRiskPlaylistPrompt, forceAnalysis,
    host: hostProtocolFrom(data), info: { thumbnailMode, subtitleMode, chapterMode, alwaysShowDownloadRange,
      unknownFilesizeFormatPolicy, useAria2, outputDirectory, aria2Available } };
}

async function cachedPolicy() {
  const policy = (await chrome.storage.session.get(POLICY))[POLICY];
  return isToolStatusFresh(policy) ? policy : null;
}

export function ensureToolStatus() {
  pendingStatus ??= refreshIfStale().catch(() => null).finally(() => { pendingStatus = undefined; });
  return pendingStatus;
}

async function refreshIfStale() {
  await writes;
  const generation = revision;
  const saved = await cachedPolicy();
  if (saved) return saved;
  const reply = await chrome.runtime.sendNativeMessage(NATIVE_HOST, withClientProtocol({ action: 'status' }));
  if (!reply?.ok) return null;
  const detection = detectedAnalysisTools(reply.data);
  if (hasToolStatus(detection)) await saveDetection(detection, { data: reply.data, generation });
  return cachedPolicy();
}

// Only the background writes availability. Explicit status requests can
// refresh the observation timestamp or mark an unreachable Host unknown.
// Other messages that carry no tool status must not erase valid observations.
let writes = Promise.resolve();
export function publishToolStatus(data, explicit = false) {
  return saveDetection(detectedAnalysisTools(data), { explicit, data });
}

function saveDetection(detection, { explicit = false, data, generation }) {
  if (!explicit && detection.y == null && detection.g == null) return Promise.resolve();
  writes = writes.catch(() => {}).then(async () => {
    // Analysis or settings may have supplied newer data while status was in flight.
    if (generation !== undefined && generation !== revision) return;
    const policy = pagePolicy(data, detection);
    if (policy) {
      revision++;
      await chrome.storage.session.set({ [POLICY]: policy });
    } else {
      // Tool-only observations cannot renew the age of the EXE settings.
      const old = await cachedPolicy();
      if (explicit || data?.dependencies || old && (old.y !== detection.y || old.g !== detection.g)) {
        revision++;
        await chrome.storage.session.remove(POLICY);
      }
    }
    // A successful observation renews checkedAt even if availability is unchanged.
    await chrome.storage.local.set({ [ANALYSIS_DETECTION_KEY]: detection });
  });
  return writes;
}
