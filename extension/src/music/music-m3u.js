import { musicTrack } from './music-library.js';

export function parseMusicPlaylist(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).map(line => line.trim());
  if (lines.some(line => /^#EXT-X-/i.test(line))) return [];
  const tracks = [];
  let info = {};
  for (const line of lines) {
    if (!line) continue;
    const ext = /^#EXTINF:([^,]*),(.*)$/i.exec(line);
    if (ext) {
      const [artist, title] = ext[2].includes(' - ') ? ext[2].split(/ - (.*)/s) : ['', ext[2]];
      info = { title, artist, duration: Number.parseFloat(ext[1]) };
    } else if (line.startsWith('#EXTART:')) {
      info.artist = line.slice(8);
    } else if (line.startsWith('#EXTTITLE:')) {
      info.title = line.slice(10);
    } else if (!line.startsWith('#')) {
      const track = musicTrack({ ...info, url: line });
      if (track) tracks.push(track);
      info = {};
    }
  }
  return tracks;
}

export function serializeMusicPlaylist(tracks) {
  const lines = ['#EXTM3U'];
  for (const raw of tracks) {
    const track = musicTrack(raw);
    if (!track) continue;
    const [artist, title] = [track.artist, track.title].map(value => value.replace(/[\r\n]/g, ' '));
    lines.push(`#EXTINF:${track.duration ?? -1},${[artist, title].filter(Boolean).join(' - ')}`);
    if (artist || title.includes(' - ')) lines.push(`#EXTART:${artist}`, `#EXTTITLE:${title}`);
    lines.push(track.url);
  }
  return lines.join('\n') + '\n';
}
