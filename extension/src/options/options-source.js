import { validateUrl } from '../shared/url-validation.js';

const sourceKey = 'optionsSource';

export async function openExtensionOptions(tabId, url) {
  let source = null;
  if (Number.isInteger(tabId)) {
    try { source = { tabId, origin: new URL(validateUrl(url)).origin }; } catch {}
  }
  await chrome.storage.session.set({ [sourceKey]: source });
  await chrome.runtime.openOptionsPage();
}

export async function takeOptionsSource() {
  const source = (await chrome.storage.session.get(sourceKey))[sourceKey];
  if (source !== undefined) await chrome.storage.session.remove(sourceKey);
  return source;
}

export async function optionsSourceUrl(source) {
  if (!source || !Number.isInteger(source.tabId)) return '';
  const tab = await chrome.tabs.get(source.tabId).catch(() => null);
  try {
    const url = validateUrl(tab?.url);
    return new URL(url).origin === source.origin ? url : '';
  } catch {
    return '';
  }
}
