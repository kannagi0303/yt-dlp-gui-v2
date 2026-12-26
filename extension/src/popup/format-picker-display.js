// Desktop FormatOption metadata display (app/metadata.rs), without changing
// the raw Native format IDs or the download/default selection policy.
export function pickerCodec(format, audio) {
  const raw = String((audio ? format.audioCodec || format.codec : format.codec) || '');
  if (audio) {
    if (raw.startsWith('mp4a')) return 'AAC';
    if (raw.startsWith('opus')) return 'OPUS';
  } else {
    const codec = raw.toLowerCase();
    if (codec.startsWith('vp9') || codec.startsWith('vp09')) return 'VP9';
    if (codec.startsWith('av01')) return 'AV1';
    if (codec.startsWith('avc')) return 'H.264';
  }
  return raw;
}

export function pickerFps(format) {
  return format.fps != null && Number.isFinite(Number(format.fps)) ? `${Number(format.fps)}fps` : '';
}

export function pickerSampleRate(format) {
  return format.sampleRate != null && Number.isInteger(Number(format.sampleRate))
    ? `${Number(format.sampleRate)}Hz` : 'Unknow'; // existing desktop label
}

export function pickerFilesize(format) {
  if (format?.filesize == null || format.filesize === '') return '';
  let size = Number(format.filesize);
  if (!Number.isFinite(size) || size < 0) return '';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit++;
  }
  return `${unit === 0 ? Math.trunc(size) : size.toFixed(2)} ${units[unit]}`;
}

export function pickerResolutionArea(value) {
  const match = String(value || '').match(/^(\d+)x(\d+)$/);
  return match ? Number(match[1]) * Number(match[2]) : 0;
}

function pickerSizeBytes(format) {
  const [size, unit] = pickerFilesize(format).split(' ');
  return Math.trunc(Number(size || 0) * 1024 ** Math.max(0, ['B', 'KB', 'MB', 'GB', 'TB'].indexOf(unit)));
}

// Apply the desktop's size visibility rule only inside the picker.
// Keep all formats available when none have reported sizes.
export function pickerOrderedFormats(item, allowed, audio, unknownSizePolicy) {
  const admitted = new Set(allowed);
  let formats = (item?.formats || []).filter(format => admitted.has(format));
  const hasSize = format => pickerFilesize(format) !== '';
  if (unknownSizePolicy === 'filter' && formats.some(hasSize)) formats = formats.filter(hasSize);
  if (audio || item?.formatsSorted) return formats;
  return formats.sort((left, right) =>
    pickerResolutionArea(right.resolution) - pickerResolutionArea(left.resolution)
    || pickerSizeBytes(right) - pickerSizeBytes(left)
    || (String(left.id) < String(right.id) ? -1 : String(left.id) > String(right.id) ? 1 : 0));
}

export function pickerTableCells(format, audio) {
  return (audio
    ? [String(format.language || '').trim(), pickerSampleRate(format), pickerCodec(format, true), pickerFilesize(format)]
    : [format.resolution, format.dynamicRange, pickerFps(format), pickerCodec(format, false), pickerFilesize(format)]
  ).map(value => value || '—');
}
