import { recognizeUrl } from './recognition';

// Ignore late results when a tab navigates during first-time PCRE2 compilation.
const pending = new Map<number, symbol>();

async function refresh(tabId: number) {
  const revision = Symbol();
  pending.set(tabId, revision);
  try {
    const { url } = await chrome.tabs.get(tabId);
    if (pending.get(tabId) !== revision) return;
    const eligible = !!url && /^https?:\/\//i.test(url);
    const known = eligible && await recognizeUrl(url).then(
      ({ result }) => result.kind === 'known',
      () => false,
    );
    if (pending.get(tabId) !== revision) return;
    const icon = known ? 'app-enabled-' : 'app-disabled-';
    const key = known ? 'supportedTitle' : eligible ? 'genericTitle' : 'unsupportedTitle';
    await Promise.all([
      chrome.action.setIcon({ tabId, path: { 16: 'icons/' + icon + '16.png', 32: 'icons/' + icon + '32.png' } }),
      chrome.action.setTitle({ tabId, title: chrome.i18n.getMessage(key) }),
    ]);
  } finally {
    if (pending.get(tabId) === revision) pending.delete(tabId);
  }
}

function update(tabId: number) {
  // A tab may disappear before tabs.get or action.setIcon completes.
  void refresh(tabId).catch(() => {});
}

export function registerToolbar() {
  chrome.tabs.onRemoved.addListener(tabId => pending.delete(tabId));
  chrome.tabs.onActivated.addListener(({ tabId }) => update(tabId));
  chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
    if (tab.active && (change.url || change.status === 'loading')) update(tabId);
  });
  const updateActive = async () => {
    for (const tab of await chrome.tabs.query({ active: true })) {
      if (tab.id !== undefined) update(tab.id);
    }
  };
  chrome.runtime.onInstalled.addListener(updateActive);
  chrome.runtime.onStartup.addListener(updateActive);
}
