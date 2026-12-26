// Package the same freshly built Chromium tree, never an old archive or the
// source/dependency directories. Reuse the project's existing ZIP writer.
import { lstat, open, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { deflateRawSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflatedZip, storedZip } from '../src/album/zip-store.js';
import { currentBuildDate, releaseExtensionVersion } from './release-version.mjs';

const root = fileURLToPath(new URL('../chromium/', import.meta.url));
const destination = process.argv[2];
const releaseDate = process.argv[3] || currentBuildDate();
const revision = process.argv[4] ?? process.env.YT_DLP_GUI_RELEASE_REVISION;
const output = destination ? path.resolve(destination) : path.join(root, 'extension.zip');
const temporary = path.join(path.dirname(output), `.extension-${randomUUID()}.tmp`);
const files = [];
const include = async relative => {
  const absolute = path.join(root, relative);
  const stat = await lstat(absolute);
  if (stat.isSymbolicLink()) throw Error(`Unexpected linked extension entry: ${relative}`);
  if (stat.isDirectory()) {
    for (const name of (await readdir(absolute)).sort()) {
      if (name.startsWith('.') || /^(?:desktop\.ini|thumbs\.db)$/i.test(name) || /\.(?:zip|tmp|log|bak|orig)$/i.test(name)) continue;
      await include(`${relative}/${name}`);
    }
  } else if (stat.isFile()) {
    files.push({ name: relative, bytes: await readFile(absolute) });
  } else {
    throw Error(`Unexpected extension entry: ${relative}`);
  }
};
for (const relative of ['manifest.json', 'popup.html', 'options.html', 'album.html', 'music.html',
  'THIRD-PARTY-NOTICES.txt', '_locales', 'icons', 'resources', 'build']) await include(relative);
const manifestEntry = files.find(file => file.name === 'manifest.json');
const manifest = JSON.parse(manifestEntry.bytes.toString('utf8'));
Object.assign(manifest, releaseExtensionVersion(releaseDate, revision));
manifestEntry.bytes = Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`);
const required = [manifest.background?.service_worker, manifest.action?.default_popup, manifest.options_page,
  ...Object.values(manifest.icons || {}), ...Object.values(manifest.action?.default_icon || {}),
  `_locales/${manifest.default_locale}/messages.json`,
  ...['ui', 'popup', 'options', 'music', 'album'].flatMap(name => [`build/${name}.js`, `build/${name}.css`]),
  'resources/gallery-xmp.wasm', 'resources/format-solver.wasm', 'build/pcre2.wasm',
  'resources/extractor-index.json',
  'resources/public-suffix-list.dat'];
for (const relative of required) {
  if (!files.some(file => file.name === relative && file.bytes.length)) throw Error(`Missing extension asset: ${relative}`);
}
const archive = destination
  ? deflatedZip(files, data => deflateRawSync(data, { level: 9 }))
  : storedZip(files);
const file = await open(temporary, 'wx');
try {
  try {
    await file.writeFile(new Uint8Array(await archive.arrayBuffer()));
    await file.sync();
  } finally {
    await file.close();
  }
  try {
    const existing = await lstat(output);
    if (!existing.isFile() || existing.isSymbolicLink()) throw Error('Unsafe existing extension.zip');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await rename(temporary, output);
  if (!destination) await writeFile(path.join(root, 'manifest.json'), manifestEntry.bytes);
  console.log(`Extension version: ${manifest.version} (${manifest.version_name})`);
  console.log(`Packaged ${files.length} files: ${output}`);
} finally {
  await rm(temporary, { force: true });
}
