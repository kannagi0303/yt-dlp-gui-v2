import { codecLabel, sampleRateLabel } from '../shared/format-display.js';

const fields = {
  resolution: { label: 'resolution', value: format => format.resolution?.trim(), number: resolutionArea },
  fps: { label: 'fps', value: format => positiveNumber(format.fps), number: Number, display: value => `${value}fps` },
  videoCodec: { label: 'codec', value: format => codecLabel(format.codec) },
  dynamicRange: { label: 'formatDynamicRange', value: format => format.dynamicRange?.trim() },
  language: { label: 'language', value: format => format.language?.trim() },
  sampleRate: { label: 'sampleRate', value: format => positiveNumber(format.sampleRate), number: Number, display: sampleRateLabel },
  audioCodec: { label: 'codec', value: format => codecLabel(format.audioCodec || format.codec) },
};

export const formatFilterFields = {
  video: ['resolution', 'fps', 'videoCodec', 'dynamicRange'],
  audio: ['language', 'sampleRate', 'audioCodec'],
};

function positiveNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? String(number) : '';
}

function resolutionArea(value) {
  const parts = value.split(/x|×/i).map(Number);
  return parts.length === 2 ? parts[0] * parts[1] : NaN;
}

function valueFor(format, key) {
  return fields[key].value(format) || '';
}

export function filtersFromFormat(format, keys) {
  return format ? Object.fromEntries(keys.map(key => [key, valueFor(format, key)])) : {};
}

export function matchesFormatFilters(format, filters, except) {
  return Object.entries(filters).every(([key, value]) =>
    key === except || !value || valueFor(format, key) === value);
}

export function formatFilterStages(formats, keys, filters) {
  return keys.map(key => {
    const { label, display } = fields[key];
    const values = [...new Set(formats.map(format => valueFor(format, key)).filter(Boolean))];
    const compatible = new Set(formats.filter(format => matchesFormatFilters(format, filters, key))
      .map(format => valueFor(format, key)));
    return {
      key, label, selected: filters[key],
      values: values.map(value => ({ value, text: display?.(value) || value, compatible: compatible.has(value) })),
    };
  });
}

function proximity(format, keys, changedKey, filters) {
  return keys.reduce((score, key) => {
    const previous = filters[key];
    const candidate = valueFor(format, key);
    if (key === changedKey || !previous || !candidate) return score;
    if (previous === candidate) return score + 10_000;
    const number = fields[key].number;
    const distance = number ? Math.abs(number(previous) - number(candidate)) : NaN;
    return score + (Number.isFinite(distance) ? 5_000 - distance : 0);
  }, 0);
}

export function changeFormatFilter(formats, keys, filters, key, value) {
  const clearing = filters[key] === value;
  const next = { ...filters, [key]: clearing ? '' : value };
  const matches = formats.filter(format => matchesFormatFilters(format, next));
  if (matches.length || clearing) {
    return {
      filters: !clearing && matches.length === 1 ? filtersFromFormat(matches[0], keys) : next,
      format: matches[0],
    };
  }

  // Match the desktop picker: honor the clicked value and recover the
  // closest playable combination if it conflicts with the other choices.
  let closest;
  let bestScore = -Infinity;
  for (const format of formats) {
    if (valueFor(format, key) !== value) continue;
    const score = proximity(format, keys, key, filters);
    if (score >= bestScore) {
      closest = format;
      bestScore = score;
    }
  }
  return { filters: closest ? filtersFromFormat(closest, keys) : next, format: closest };
}
