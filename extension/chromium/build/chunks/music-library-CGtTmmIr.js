// src/music/music-library.js
var e = "extensionMusicLibrary", t = {
	tracks: [],
	settings: {
		volume: 1,
		shuffle: !1,
		repeat: "off"
	}
};
async function n() {
	return (await chrome.storage.local.get("extensionMusicLibrary")).extensionMusicLibrary ?? t;
}
function r(e) {
	let n = (n, r) => {
		r === "local" && n.extensionMusicLibrary && e(n.extensionMusicLibrary.newValue ?? t);
	};
	return chrome.storage.onChanged.addListener(n), () => chrome.storage.onChanged.removeListener(n);
}
async function i(e, t = {}) {
	let n = await chrome.runtime.sendMessage({
		type: "EXTENSION_MUSIC",
		operation: e,
		...t
	});
	if (!n?.ok) throw Error("Music operation failed");
	return n.data;
}
function a(e) {
	if (typeof e != "string" || e.length > 8192 || /[\s\\]/.test(e.trim())) return "";
	try {
		let t = new URL(e.trim());
		return !["http:", "https:"].includes(t.protocol) || t.username || t.password || /(^|\.)googlevideo\.com$/i.test(t.hostname) || [...t.searchParams.keys()].some((e) => /^(?:sig|signature|lsig|token|pot|access_token|x-amz-.+)$/i.test(e)) ? "" : e.trim();
	} catch {
		return "";
	}
}
function o(e) {
	let t = a(e?.url);
	if (!t) return null;
	let n = (e) => typeof e == "string" ? e.trim().slice(0, 400) : "";
	return {
		url: t,
		title: n(e.title),
		artist: n(e.artist),
		thumbnail: a(e.thumbnail),
		duration: Number.isFinite(e.duration) && e.duration >= 0 ? e.duration : null
	};
}
function s(e) {
	let t = a(e);
	if (!t) return "";
	let n = new URL(t), r = n.hostname.toLowerCase(), i = n.pathname.split("/"), o = r === "youtu.be" ? i[1] : r === "youtube.com" || r.endsWith(".youtube.com") ? i[1] === "watch" ? n.searchParams.get("v") : [
		"shorts",
		"live",
		"embed"
	].includes(i[1]) ? i[2] : null : null;
	return o && /^[\w-]{11}$/.test(o) ? "https://www.youtube.com/watch?v=" + o : t;
}
function c(e) {
	let t = s(e);
	return t ? new URL(t).href : "";
}
export { o as a, r as c, s as i, t as n, c as o, i as r, n as s, e as t };
