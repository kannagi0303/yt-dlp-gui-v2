import { t } from '../shared/i18n.js';

export const subtitleTab = track => !track ? 'none' : track.automatic ? 'automatic' : 'original';
export const subtitleTrackKey = track => track ? JSON.stringify([Boolean(track.automatic), track.language]) : '';
export const subtitleSourceKey = track => String(track.sourceLanguage || track.language || '');
export const subtitleSourceLabel = track => `${track.sourceLabel || track.label || track.language} (${subtitleSourceKey(track)})`;
export function subtitleTargetLabel(track) {
  if (track.targetLanguage) return track.targetLabel ? `${track.targetLabel} (${track.targetLanguage})` : track.targetLanguage;
  if (track.targetLabel) return track.targetLabel;
  // Older analysis snapshots did not contain source/target codes. Do not guess
  // a translation target or relabel translated legacy tracks as untranslated.
  if (track.autoTranslated) return track.label || track.language;
  return t('subtitleNoTranslation');
}
export function subtitleSummary(track) {
  if (!track) return t('noSubtitles');
  return `${t(track.automatic ? 'subtitleAutomaticTab' : 'subtitleOriginalTab')} / ${subtitleTargetLabel(track)}`;
}
export function selectedSubtitleTrack(tracks, saved = {}) {
  if (typeof saved.subtitleTrackKey === 'string') {
    return tracks.find(track => subtitleTrackKey(track) === saved.subtitleTrackKey);
  }
  // Pre-FIX16 saved selections have only a language (original-first).
  return tracks.find(track => track.language === saved.subtitleLanguage
    && (typeof saved.subtitleAutomatic !== 'boolean' || Boolean(track.automatic) === saved.subtitleAutomatic));
}
const compare = (a,b) => a < b ? -1 : a > b ? 1 : 0;
export function subtitleSources(tracks, tab) {
  const unique = new Map();
  for (const track of tracks) {
    if (subtitleTab(track) === tab && !unique.has(subtitleSourceKey(track))) unique.set(subtitleSourceKey(track), track);
  }
  return [...unique.values()].sort((a,b) => compare(a.sourceLabel || a.label || a.language, b.sourceLabel || b.label || b.language)
    || compare(subtitleSourceKey(a), subtitleSourceKey(b)));
}
export function subtitleTargets(tracks, sourceKey) {
  const target = track => track.targetLanguage ? `${track.targetLabel || track.targetLanguage} (${track.targetLanguage})` : track.autoTranslated ? track.label || track.language : 'No translation';
  return tracks.filter(track => track.automatic && subtitleSourceKey(track) === sourceKey)
    .sort((a,b) => Number(Boolean(a.targetLanguage || a.autoTranslated)) - Number(Boolean(b.targetLanguage || b.autoTranslated)) || compare(target(a), target(b)));
}
