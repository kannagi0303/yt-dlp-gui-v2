import { pickerCodec, pickerFps, pickerSampleRate } from './format-picker-display.js';

// Mirrors format_picker_filters.rs. Values are the same display strings used
// by the desktop filter chain, including its integer digit proximity score.
function digits(value) {
  const text = value.replace(/[^0-9]/g, '');
  return text ? Number(text) : NaN;
}
function resolutionArea(value) {
  const parts = value.split('x');
  return parts.length === 2 && parts.every(part => /^\d+$/.test(part.trim()))
    ? Number(parts[0]) * Number(parts[1]) : NaN;
}

const fields = {
  resolution: { label: 'resolution', value: format => format.resolution, number: resolutionArea },
  fps: { label: 'fps', value: pickerFps, number: digits },
  videoCodec: { label: 'codec', value: format => pickerCodec(format, false) },
  dynamicRange: { label: 'formatDynamicRange', value: format => format.dynamicRange },
  language: { label: 'language', value: format => format.language?.trim() },
  sampleRate: { label: 'sampleRate', value: pickerSampleRate, number: digits },
  audioCodec: { label: 'codec', value: format => pickerCodec(format, true) },
};

export const formatFilterFields = {
  video: ['resolution', 'fps', 'videoCodec', 'dynamicRange'],
  audio: ['language', 'sampleRate', 'audioCodec'],
};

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
    const { label } = fields[key];
    const values = [...new Set(formats.map(format => valueFor(format, key)).filter(Boolean))];
    const compatible = new Set(formats.filter(format => matchesFormatFilters(format, filters, key))
      .map(format => valueFor(format, key)));
    return { key, label, selected: filters[key],
      values: values.map(value => ({ value, text: value, compatible: compatible.has(value) })) };
  }).filter(stage => stage.values.length);
}

export function pendingPickerFormat(formats, draft, mode) {
  if (!draft) return undefined;
  if (mode === 'table') return formats.find(format => String(format.id) === draft.id);
  const matches = formats.filter(format => matchesFormatFilters(format, draft.filters));
  return matches.length === 1 ? matches[0] : matches.find(format => String(format.id) === draft.id);
}

export function pickerDraftFromFormat(format, keys) {
  return { id: format ? String(format.id) : '', filters: filtersFromFormat(format, keys) };
}

function proximity(format, keys, changedKey, filters) {
  return keys.reduce((score, key) => {
    const previous = filters[key];
    const candidate = valueFor(format, key);
    if (key === changedKey || !previous) return score;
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
    return !clearing && matches.length === 1 ? pickerDraftFromFormat(matches[0], keys)
      : { filters: next, id: matches[0] ? String(matches[0].id) : '' };
  }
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
  if (closest) return pickerDraftFromFormat(closest, keys);
  // Same fallback as desktop: discard conflicting filters, retain clicked field.
  return { filters: { [key]: value }, id: '' };
}
