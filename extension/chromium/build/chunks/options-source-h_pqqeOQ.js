import { l as e } from "./site-domain-R_r3XLCB.js";
// src/options/options-source.js
var t = "optionsSource";
async function n(n, r, i) {
	let a = null;
	if (Number.isInteger(n)) try {
		a = {
			tabId: n,
			origin: new URL(e(r)).origin
		};
	} catch {}
	await chrome.storage.session.set({ [t]: a }), i === "about" ? await chrome.tabs.create({ url: chrome.runtime.getURL("options.html#about") }) : await chrome.runtime.openOptionsPage();
}
async function r() {
	let e = (await chrome.storage.session.get(t))[t];
	return e !== void 0 && await chrome.storage.session.remove(t), e;
}
async function i(t) {
	if (!t || !Number.isInteger(t.tabId)) return "";
	let n = await chrome.tabs.get(t.tabId).catch(() => null);
	try {
		let r = e(n?.url);
		return new URL(r).origin === t.origin ? r : "";
	} catch {
		return "";
	}
}
export { i as n, r, n as t };
