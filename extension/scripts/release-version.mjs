import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function releaseExtensionVersion(date, revision = '') {
  const dateParts = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(date);
  if (!dateParts || dateParts[1] === '0000') throw Error('Release date must be YYYY.MM.DD.');
  const isoDate = date.replaceAll('.', '-');
  const calendarDate = new Date(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(+calendarDate) || calendarDate.toISOString().slice(0, 10) !== isoDate) {
    throw Error('Release date must be a valid calendar date.');
  }
  if (revision && (!/^(0|[1-9]\d{0,4})$/.test(revision) || Number(revision) > 65535)) {
    throw Error('Extension revision must be an integer between 0 and 65535.');
  }
  const suffix = Number(revision) ? `.${revision}` : '';
  return { version: dateParts.slice(1).map(Number).join('.') + suffix, version_name: date + suffix };
}

export function currentBuildDate() {
  const now = new Date();
  const localDate = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((value, index) => String(value).padStart(index ? 2 : 4, '0')).join('.');
  return process.env.YT_DLP_GUI_BUILD_DATE || localDate;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const date = currentBuildDate();
  releaseExtensionVersion(date, process.env.YT_DLP_GUI_RELEASE_REVISION);
  console.log(date);
}
