/** Last observed dependency availability for the popup's source indicators. */
export const ANALYSIS_DETECTION_KEY = 'analysisToolDetection';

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
