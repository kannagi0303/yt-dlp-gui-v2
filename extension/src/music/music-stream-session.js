// Keep only a proven stream in extension-session memory so reopening the
// player can resume using it while it is fresh.
const storageKey = 'extensionMusicStreamSession';
const maxEntries = 32;
const lifetime = 10 * 60 * 1000;
let pending = Promise.resolve();

function updateEntries(update) {
  const task = pending.then(async () => {
    const entries = (await chrome.storage.session.get(storageKey))[storageKey] ?? [];
    await chrome.storage.session.set({ [storageKey]: update(entries.filter(entry => entry.until > Date.now())) });
  });
  pending = task.catch(() => {});
  return task;
}

export async function readMusicStream(track) {
  await pending;
  const entries = (await chrome.storage.session.get(storageKey))[storageKey] ?? [];
  const entry = entries.find(entry => entry.id === track.id && entry.source === track.url && entry.until > Date.now());
  return entry?.stream;
}

export async function rememberMusicStream(track, stream) {
  const now = Date.now();
  const expires = Number(new URL(stream.url).searchParams.get('expire'));
  const until = expires > 0 ? Math.min(now + lifetime, expires * 1000 - 30000) : now + lifetime;
  if (until <= now) return;
  const { url, codec, ext, videoCodec } = stream;
  const entry = { id: track.id, source: track.url, until, stream: { url, codec, ext, videoCodec } };
  return updateEntries(entries => [entry, ...entries.filter(item => item.id !== entry.id)].slice(0, maxEntries));
}

export async function forgetMusicStream(id) {
  return updateEntries(entries => entries.filter(entry => entry.id !== id));
}
