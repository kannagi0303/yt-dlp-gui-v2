import 'web-vitra/theme';
import 'web-vitra/button';
import 'web-vitra/toggle';
import './ui.css';
import { localizeDocument } from './i18n.js';
import { enableEffects } from './glass';

localizeDocument();
const theme = document.querySelector('vi-theme')!;
const preferences = { extensionSurface: ['surface', 'glass', 'flat'], extensionMode: ['mode', 'dark', 'light'] };
const changed = new Set<string>();
function apply(key: keyof typeof preferences, value: unknown) {
  const [attribute, initial, alternative] = preferences[key];
  const setting = value === alternative ? alternative : initial;
  if (theme.getAttribute(attribute) !== setting) theme.setAttribute(attribute, setting);
}
const keys = Object.keys(preferences) as (keyof typeof preferences)[];
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  for (const key of keys) if (changes[key]) {
    changed.add(key);
    apply(key, changes[key].newValue);
  }
});
void chrome.storage.local.get(keys).then(saved => {
  for (const key of keys) if (!changed.has(key)) apply(key, saved[key]);
}).catch(() => {});
enableEffects();
