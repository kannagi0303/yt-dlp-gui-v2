import { n as e } from "./i18n-DqsKgUCh.js";
// src/shared/url-validation.js
function t(t) {
	if (typeof t != "string") throw Error(e("invalidUrlType"));
	let n = t.trim();
	if (n.length > 8192 || /[\u0000-\u0020\u007f]/u.test(n)) throw Error(e("invalidUrlLength"));
	let r;
	try {
		r = new URL(n);
	} catch {
		throw Error(e("invalidUrlComplete"));
	}
	if (!["http:", "https:"].includes(r.protocol) || !r.hostname) throw Error(e("invalidUrlProtocol"));
	if (r.username || r.password) throw Error(e("invalidUrlCredentials"));
	return n;
}
// src/shared/playlist-settings.js
var n = "playlistSize", r = [
	5,
	10,
	20,
	30,
	50
];
function i(e) {
	return [
		30,
		50,
		100,
		300
	].filter((t) => t <= e.playlistBatchMax);
}
function a(e) {
	return e.playlistKind !== "dynamic" && e.playlistCanReadAll && Number.isSafeInteger(e.playlistCount) && e.nextPlaylistStart > 0 && e.nextPlaylistStart <= e.playlistCount && e.playlistCount <= e.playlistMaxPosition;
}
function o(e) {
	return r.includes(e) ? e : 10;
}
async function s() {
	return o((await chrome.storage.local.get(n))[n]);
}
// src/shared/site-domain.js
var c;
function l(e) {
	return String(e || "").trim().toLowerCase().replace(/^\.+|\.+$/g, "");
}
function u(e) {
	return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(e) || e.includes(":");
}
async function d() {
	return c ||= fetch(chrome.runtime.getURL("resources/public-suffix-list.dat")).then((e) => {
		if (!e.ok) throw Error(`Could not load Public Suffix List (${e.status})`);
		return e.text();
	}).then((e) => {
		let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
		for (let i of e.split(/\r?\n/)) {
			let e = i.trim().toLowerCase();
			e && !e.startsWith("//") && (e.startsWith("!") ? r.add(e.slice(1)) : e.startsWith("*.") ? n.add(e.slice(2)) : t.add(e));
		}
		return {
			exact: t,
			wildcard: n,
			exception: r
		};
	}), c;
}
async function f(e) {
	if (e = l(e), !e || u(e) || !e.includes(".")) return null;
	let t = e.split("."), { exact: n, wildcard: r, exception: i } = await d(), a = 0, o = 1;
	for (let e = 0; e < t.length; e += 1) {
		let s = t.slice(e).join("."), c = t.length - e;
		i.has(s) && c > a && (a = c), n.has(s) && c > o && (o = c), e > 0 && r.has(s) && c + 1 > o && (o = c + 1);
	}
	return a && (o = a - 1), t.length <= o ? null : t.slice(-(o + 1)).join(".");
}
async function p(e) {
	let t = l(new URL(e).hostname);
	return await f(t) || t;
}
async function m(e) {
	let t = new URL(e), n = await f(l(t.hostname));
	if (!n) return [`${t.origin}/*`];
	let r = t.protocol;
	return [.../* @__PURE__ */ new Set([`${r}//${n}/*`, `${r}//*.${n}/*`])];
}
export { a, s as c, n as i, t as l, m as n, o, r, i as s, p as t };
