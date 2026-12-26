/** Last observed dependency availability for the popup's source indicators. */
export const ANALYSIS_DETECTION_KEY = 'analysisToolDetection';
const TOOL_STATUS_TTL_MS = 5 * 60 * 1000;

export function hasToolStatus(detection) {
  return typeof detection?.y === 'boolean' && typeof detection?.g === 'boolean';
}

export function isToolStatusFresh(detection) {
  if (!hasToolStatus(detection) || !Number.isFinite(detection.checkedAt)) return false;
  const age = Date.now() - detection.checkedAt;
  return age >= 0 && age < TOOL_STATUS_TTL_MS;
}

export function detectedAnalysisTools(data, checkedAt = Date.now()) {
  const rows = Array.isArray(data?.dependencies) ? data.dependencies : [];
  const available = (field, id) => {
    const value = typeof data?.[field] === 'boolean' ? data[field]
      : rows.find(row => row.id === id)?.available;
    return typeof value === 'boolean' ? value : null;
  };
  return {
    y: available('ytDlpAvailable', 'yt-dlp'),
    g: available('galleryDlAvailable', 'gallery-dl'),
    checkedAt,
  };
}
