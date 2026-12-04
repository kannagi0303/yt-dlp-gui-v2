import { selectedChapterIndicesFromChoice, chapterDownloadRangesFromChoice } from './download-chapter-range.js';
import { downloadTimeRangeFromChoice, parseTimecode, formatTimecode } from './download-time-range.js';
import { t } from './i18n.js';

// Matches desktop DownloadRangeSelection: chapters and custom intervals are
// independent, adjacent chapter indices group, exact duplicate intervals collapse.
export function durationMillis(item) {
  if (Number.isSafeInteger(item?.durationMillis) && item.durationMillis > 0) return item.durationMillis;
  const seconds = parseTimecode(item?.duration);
  const chapterEnd = Math.max(0, ...(item?.chapters || []).map(chapter => Number(chapter.endMillis) || 0));
  return Math.max(seconds === null ? 0 : seconds * 1000, chapterEnd) || null;
}

export function customRangesFromChoice(item, choice = {}) {
  const legacy = downloadTimeRangeFromChoice(choice);
  const ranges = Array.isArray(choice.customTimeRanges) ? choice.customTimeRanges
    : legacy ? [{ startMillis: legacy.startSeconds * 1000, endMillis: legacy.endSeconds * 1000 }] : [];
  const maximum = durationMillis(item);
  return uniqueRanges(ranges.filter(range => range && Number.isSafeInteger(range.startMillis)
    && Number.isSafeInteger(range.endMillis) && range.startMillis >= 0 && range.endMillis > range.startMillis
    && (maximum === null || range.endMillis <= maximum)));
}

function uniqueRanges(ranges) {
  const seen = new Set();
  return ranges.map(({startMillis, endMillis}) => ({startMillis, endMillis}))
    .sort((a, b) => a.startMillis - b.startMillis)
    .filter(range => {
      const key = `${range.startMillis}:${range.endMillis}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export function resolvedDownloadSections(item, choice) {
  return uniqueRanges([...chapterDownloadRangesFromChoice(item, choice), ...customRangesFromChoice(item, choice)]);
}

export function rangeSummary(item, choice) {
  const chapters = selectedChapterIndicesFromChoice(item, choice).length;
  const ranges = customRangesFromChoice(item, choice).length;
  if (!chapters && !ranges) return t('fullVideo');
  const outputs = Math.max(1, resolvedDownloadSections(item, choice).length);
  return t(chapters && ranges ? 'rangeSummaryCombined' : chapters ? 'rangeSummaryChapters' : 'rangeSummaryCustom', {chapters, ranges, outputs});
}

export function formatMillis(millis) {
  return formatTimecode(Math.floor(millis / 1000)) + (millis % 1000 ? `.${String(millis % 1000).padStart(3, '0')}` : '');
}

export function snapPlayhead(raw, duration, width, chapters) {
  const value = Math.max(0, Math.min(duration, Math.round(raw)));
  if (!duration || width <= 0 || value === 0 || value === duration) return value;
  // Only interior chapter boundaries snap. The physical slider endpoints
  // remain exact, so a near-edge drag never jumps to zero or the full duration.
  const boundaries = chapters.flatMap(c => [c.startMillis, c.endMillis])
    .filter(n => Number.isFinite(n) && n > 0 && n < duration).sort((a,b) => a-b);
  if (!boundaries.length) return value;
  const closest = boundaries.reduce((best, n) => Math.abs(n-value) < Math.abs(best-value) ? n : best, boundaries[0]);
  return Math.abs(closest-value) <= Math.round(duration*10/width) ? closest : value;
}
