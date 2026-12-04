/** Persistent user intent is separate from the last observed desktop state. */
export const ANALYSIS_TOOLS_KEY = 'analysisToolPreferences';
export const ANALYSIS_DETECTION_KEY = 'analysisToolDetection';

export function normalizedAnalysisTools(value) {
  return { y: value?.y !== false, g: value?.g !== false };
}

export function enabledAnalysisTools(value) {
  const tools = normalizedAnalysisTools(value);
  return ['y', 'g'].filter(tool => tools[tool]);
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
