import { $ as e, A as t, B as n, C as r, Ct as i, D as a, Dt as o, E as s, Et as c, F as l, G as u, I as d, K as f, L as p, M as m, N as h, O as g, Ot as _, P as v, Q as y, R as b, S as x, St as S, T as C, Tt as w, U as T, V as E, X as D, Y as O, Z as k, _ as A, _t as j, a as M, at as N, b as P, bt as ee, c as F, ct as I, d as te, dt as ne, et as L, f as R, ft as z, g as re, gt as B, h as ie, ht as V, it as H, j as ae, k as oe, l as se, m as ce, mt as U, n as le, nt as W, o as ue, ot as de, p as G, pt as fe, q as pe, r as me, rt as he, s as ge, st as K, t as _e, tt as ve, u as ye, ut as q, v as be, vt as J, wt as xe, x as Se, xt as Y, y as X, yt as Z, z as Ce } from "./chunks/framework7-interaction-policy-DZ008jdW.js";
import { a as we, c as Te, d as Ee, f as De, n as Oe, o as ke, p as Ae, s as je, u as Me } from "./chunks/native-protocol-C9qRRC1y.js";
import { t as Ne } from "./chunks/url-validation-FdH_3L-q.js";
import { t as Q } from "./chunks/i18n-DLGEYIfr.js";
import { t as Pe } from "./chunks/site-permission-request-Bs_ZK7_e.js";
// src/popup/popup-host.js
var Fe = 480, Ie = 25, Le = 600;
function Re(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t : 0;
}
function ze(e) {
	return Math.max(Ie, Math.min(Le, Math.ceil(e)));
}
function Be(e) {
	return e.querySelector(".page-current") || e.querySelector(".page");
}
function Ve(e) {
	return e?.querySelector(":scope > .page-content") || null;
}
function He(e) {
	return e?.dataset.name || "";
}
function Ue(e) {
	return [
		"format-grid",
		"smart-select-page",
		"time-range",
		"chapter-range",
		"gallery-format"
	].includes(He(e));
}
function We(e) {
	let t = e.getBoundingClientRect(), n = getComputedStyle(e), r = Re(n.paddingTop), i = Re(n.paddingBottom), a = r;
	for (let n of e.children) {
		if (!n.getClientRects().length) continue;
		let r = n.getBoundingClientRect(), i = getComputedStyle(n), o = r.bottom - t.top + e.scrollTop;
		a = Math.max(a, o + Re(i.marginBottom));
	}
	return ze(a + i);
}
function Ge(e, t) {
	let n = `${ze(e)}px`;
	document.documentElement.style.height = n, document.body.style.height = n, t.style.height = n;
}
function Ke(e) {
	if (!e) return () => {};
	document.documentElement.style.width = `${Fe}px`, document.body.style.width = `${Fe}px`, e.style.width = `${Fe}px`, Ge(Ie, e);
	let t = 0, n = !1, r = null, i = () => {
		if (t = 0, n) return;
		let i = Be(e), a = Ve(i);
		if (!a) return;
		let o = He(i);
		o === "detail" || o === "gallery-detail" ? (r = We(a), Ge(r, e)) : r != null && Ue(i) ? Ge(r, e) : (r = null, Ge(We(a), e));
	}, a = () => {
		n || t || (t = requestAnimationFrame(i));
	}, o = new MutationObserver(a);
	return o.observe(e, {
		childList: !0,
		subtree: !0,
		characterData: !0,
		attributes: !0,
		attributeFilter: ["class"]
	}), e.addEventListener("load", a, !0), e.addEventListener("page:afterin", a), e.addEventListener("transitionend", a), e.addEventListener("animationend", a), a(), () => {
		n = !0, t && cancelAnimationFrame(t), o.disconnect(), e.removeEventListener("load", a, !0), e.removeEventListener("page:afterin", a), e.removeEventListener("transitionend", a), e.removeEventListener("animationend", a);
	};
}
// src/popup/popup-navigation.js
var qe = "popupRoute", Je = /^\/gallery\/(0|[1-9]\d*)\/(?:format\/)?$/, Ye = /^\/item\/(0|[1-9]\d*)\/(?:format\/(video|audio)\/|time-range\/|chapter-range\/)?$/;
function Xe(e) {
	return e === "/" || typeof e == "string" && (Ye.test(e) || Je.test(e)) ? e : "/";
}
function Ze(e, t) {
	return `${qe}:tab:${e}:${Ae(t)}`;
}
async function Qe(e, t, n = async () => {}) {
	let [r] = await e.query({
		active: !0,
		currentWindow: !0
	}), i = Number.isInteger(r?.id) ? r.id : null, a = Ae(r?.url || "");
	if (i === null || !a) return {
		key: null,
		route: "/"
	};
	await n(i, a);
	let o = Ze(i, a);
	return r.status === "loading" ? {
		key: o,
		route: "/"
	} : {
		key: o,
		route: Xe((await t.get(o))[o]?.route)
	};
}
function $e(e, t, n) {
	return !t?.key || Xe(n) !== n ? Promise.resolve() : e.set({ [t.key]: { route: Xe(n) } });
}
// ../assets/site-icons/catalog.json
var et = [
	{
		id: "youtube",
		rustVariant: "YouTube",
		file: "youtube.ico",
		hosts: [
			"youtube.com",
			"youtu.be",
			"youtube-nocookie.com"
		],
		extractors: ["youtube"]
	},
	{
		id: "x",
		rustVariant: "X",
		file: "x.png",
		hosts: ["x.com", "twitter.com"],
		extractors: ["twitter", "x:"]
	},
	{
		id: "instagram",
		rustVariant: "Instagram",
		file: "instagram.png",
		hosts: ["instagram.com"],
		extractors: ["instagram"]
	},
	{
		id: "pixiv",
		rustVariant: "Pixiv",
		file: "pixiv.ico",
		hosts: ["pixiv.net"],
		extractors: ["pixiv"]
	},
	{
		id: "reddit",
		rustVariant: "Reddit",
		file: "reddit.svg",
		hosts: ["reddit.com", "redd.it"],
		extractors: ["reddit"]
	},
	{
		id: "twitch",
		rustVariant: "Twitch",
		file: "twitch.svg",
		hosts: ["twitch.tv"],
		extractors: ["twitch"]
	},
	{
		id: "bilibili",
		rustVariant: "Bilibili",
		file: "bilibili.svg",
		hosts: ["bilibili.com", "b23.tv"],
		extractors: ["bilibili"]
	},
	{
		id: "vimeo",
		rustVariant: "Vimeo",
		file: "vimeo.svg",
		hosts: ["vimeo.com"],
		extractors: ["vimeo"]
	},
	{
		id: "tiktok",
		rustVariant: "TikTok",
		file: "tiktok.svg",
		hosts: ["tiktok.com"],
		extractors: ["tiktok"]
	},
	{
		id: "facebook",
		rustVariant: "Facebook",
		file: "facebook.svg",
		hosts: ["facebook.com", "fb.watch"],
		extractors: ["facebook"]
	},
	{
		id: "pinterest",
		rustVariant: "Pinterest",
		file: "pinterest.svg",
		hosts: ["pinterest.com", "pin.it"],
		extractors: ["pinterest"]
	},
	{
		id: "soundcloud",
		rustVariant: "SoundCloud",
		file: "soundcloud.svg",
		hosts: ["soundcloud.com"],
		extractors: ["soundcloud"]
	},
	{
		id: "dailymotion",
		rustVariant: "Dailymotion",
		file: "dailymotion.svg",
		hosts: ["dailymotion.com", "dai.ly"],
		extractors: ["dailymotion"]
	},
	{
		id: "tumblr",
		rustVariant: "Tumblr",
		file: "tumblr.svg",
		hosts: ["tumblr.com"],
		extractors: ["tumblr"]
	},
	{
		id: "bluesky",
		rustVariant: "Bluesky",
		file: "bluesky.svg",
		hosts: ["bsky.app"],
		extractors: ["bluesky"]
	},
	{
		id: "mastodon",
		rustVariant: "Mastodon",
		file: "mastodon.svg",
		hosts: ["mastodon.social", "mastodon.online"],
		extractors: ["mastodon"]
	},
	{
		id: "spotify",
		rustVariant: "Spotify",
		file: "spotify.svg",
		hosts: ["spotify.com"],
		extractors: ["spotify"]
	}
];
// src/shared/builtin-site-icons.js
function tt(e) {
	let t;
	try {
		let n = new URL(e);
		if (!["http:", "https:"].includes(n.protocol)) return "";
		t = n.hostname.toLowerCase();
	} catch {
		return "";
	}
	let n = et.find((e) => e.hosts.some((e) => t === e || t.endsWith(`.${e}`)));
	return n ? `resources/site-icons/${n.file}` : "";
}
// src/shared/gallery-download-mode.js
var nt = "galleryDownloadMode", rt = Object.freeze(["browser-files", "v2-direct"]);
function it(e) {
	return e === "v2-zip" ? "v2-direct" : rt.includes(e) ? e : "browser-files";
}
function at(e) {
	return it(e) === "v2-direct" ? "galleryModeV2Direct" : "galleryModeBrowserFiles";
}
function ot(e) {
	return it(e) === "browser-files";
}
function st(e) {
	return [...new Set(e.flatMap((e) => e.media || []).map((e) => {
		let t = new URL(e.url);
		if (!["http:", "https:"].includes(t.protocol) || t.username || t.password) throw Error("Invalid media download URL.");
		return `${t.origin}/*`;
	}))];
}
function ct(e, t) {
	return e.filter((e) => e.downloadUrl).map((e) => ({
		action: "download",
		backend: "g",
		url: e.downloadUrl,
		archiveMode: "files",
		title: e.title,
		sourcePageUrl: t.sourceUrl,
		...e.sourceScope === "timeline" ? { timelineRange: ke(e, t) } : {},
		sourceTabId: t.sourceTabId,
		sourceItemIndex: e.index
	}));
}
// src/shared/analysis-backend-routing.js
function lt(e) {
	if (!e) return e;
	let t = e.y || null, n = e.g || null;
	return {
		...e,
		y: t,
		g: n,
		tools: {
			y: !!t,
			g: !!n
		},
		approximate: !!(e.approximate || n?.fallback)
	};
}
// src/shared/analysis-state.js
function ut(e, t) {
	let n = {
		y: null,
		g: null
	};
	for (let r of e) (r === "y" || r === "g") && (n[r] = {
		items: [],
		analyzing: !0,
		phase: "preparing",
		...r === "y" ? { itemLimit: t } : {}
	});
	return n;
}
function dt(e, t, n) {
	if (!["y", "g"].includes(t) || !n || !Array.isArray(n.items)) return !1;
	let r = e.analysisByBackend?.[t];
	if (!r) return !0;
	let i = Number(r.startedAt || 0), a = Number(n.startedAt || 0);
	return i && a && i !== a ? a > i : !(!r.analyzing && n.analyzing && i === a);
}
function ft(e, t, n) {
	let r = e.analysisByBackend?.[t], i = r ? {
		...r,
		analyzing: !1
	} : null, a = {
		...e.analysisByBackend,
		[t]: i
	}, o = {
		...e.analysisErrors,
		[t]: String(n || "")
	}, s = t === "y" ? "g" : "y", c = a[s];
	return {
		analysisByBackend: a,
		analysisErrors: o,
		analysisRunning: Object.values(a).some((e) => !!e?.analyzing),
		switchTo: c?.items?.length || c?.analyzing ? s : null
	};
}
// src/shared/download-time-range.js
function pt(e) {
	let t = Number(e);
	return Number.isSafeInteger(t) && t >= 0 ? t : null;
}
function mt(e = {}) {
	let t = pt(e.rangeStartSeconds), n = pt(e.rangeEndSeconds);
	return t !== null && n !== null && n > t ? {
		startSeconds: t,
		endSeconds: n
	} : null;
}
function ht(e) {
	let t = String(e || "").trim();
	if (!t) return null;
	let n = t.split(":");
	if (n.length < 1 || n.length > 3 || n.some((e) => !/^\d+$/.test(e))) return null;
	let r = n.map(Number);
	return r.some((e) => !Number.isSafeInteger(e)) || n.length >= 2 && r.at(-1) >= 60 || n.length === 3 && r[1] >= 60 ? null : n.length === 1 ? r[0] : n.length === 2 ? r[0] * 60 + r[1] : r[0] * 3600 + r[1] * 60 + r[2];
}
function gt(e) {
	let t = pt(e) || 0;
	return [
		Math.floor(t / 3600),
		Math.floor(t % 3600 / 60),
		t % 60
	].map((e) => String(e).padStart(2, "0")).join(":");
}
// src/shared/download-chapter-range.js
function _t(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters.length : 0;
	return !Array.isArray(t.chapterIndices) || n === 0 ? [] : [...new Set(t.chapterIndices)].filter((e) => Number.isSafeInteger(e) && e >= 0 && e < n).sort((e, t) => e - t);
}
function vt(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters : [], r = _t(e, t), i = [];
	for (let e of r) {
		let t = i.at(-1);
		t && e === t.endIndex + 1 ? t.endIndex = e : i.push({
			startIndex: e,
			endIndex: e
		});
	}
	return i.map((e) => ({
		startMillis: Number(n[e.startIndex]?.startMillis),
		endMillis: Number(n[e.endIndex]?.endMillis)
	})).filter((e) => Number.isSafeInteger(e.startMillis) && Number.isSafeInteger(e.endMillis) && e.startMillis >= 0 && e.endMillis > e.startMillis);
}
// src/shared/media-download-options.js
function yt(e) {
	let t = String(e.resolution || "").match(/(\d+)\s*x\s*(\d+)/i);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function bt(e, t) {
	let n = Number(e[t]);
	return Number.isFinite(n) ? n : 0;
}
function xt(e, t) {
	return yt(t) - yt(e) || bt(t, "fps") - bt(e, "fps") || bt(t, "bitrate") - bt(e, "bitrate") || bt(t, "filesize") - bt(e, "filesize");
}
function St(e, t) {
	return bt(t, "bitrate") - bt(e, "bitrate") || bt(t, "sampleRate") - bt(e, "sampleRate") || bt(t, "filesize") - bt(e, "filesize");
}
function Ct(e, t) {
	let n = e.formats || [];
	if (t === "audio") {
		let e = n.filter((e) => e.kind === "audio" && Dt(e)), t = n.filter((e) => e.kind === "muxed" && Dt(e));
		return (e.length ? e : t).slice().sort(St);
	}
	return n.filter((e) => e.kind === "video" || e.kind === "muxed").slice().sort(xt);
}
function wt(e, t) {
	let n = Ct(e, t), r = t === "audio" ? e.defaultAudio : e.defaultVideo;
	return n.some((e) => e.id === r) ? r : n.at(0)?.id || "";
}
function Tt(e) {
	return ["video", "audio"].filter((t) => Ct(e, t).length > 0);
}
function Et(e) {
	return (e.subtitles || []).filter((e) => e.language?.toLowerCase() !== "live_chat");
}
function Dt(e) {
	return Ot(e) === "present";
}
function Ot(e) {
	if ([
		"present",
		"absent",
		"unknown"
	].includes(e.audioPresence)) return e.audioPresence;
	let t = String(e.audioCodec || (e.kind === "audio" ? e.codec : "")).trim().toLowerCase();
	return t && t !== "none" || Number(e.sampleRate) > 0 ? "present" : e.kind === "video" ? "unknown" : "absent";
}
function kt(e) {
	let t = (e.formats || []).map(Ot);
	return t.includes("present") ? "present" : t.includes("unknown") ? "unknown" : "absent";
}
function At(e, t, n) {
	return e === "video" ? n?.kind !== "muxed" && t.length > 0 : t.length !== 1 || t[0].kind !== "muxed";
}
function jt(e, t) {
	let n = String(e || "").trim().toLowerCase();
	return t.some((e) => n.startsWith(e));
}
function Mt(e) {
	return [...new Set(e.filter(Boolean))];
}
function Nt(e) {
	let t = e?.audioCodec || e?.codec;
	return jt(t, ["mp4a", "aac"]) ? "m4a" : jt(t, ["opus"]) ? "opus" : jt(t, ["vorbis"]) ? "vorbis" : jt(t, ["mp3"]) ? "mp3" : [
		"m4a",
		"opus",
		"aac",
		"mp3",
		"flac",
		"vorbis",
		"alac"
	].includes(e?.audioExt || e?.ext) ? e.audioExt || e.ext : "m4a";
}
function Pt(e, t) {
	let n = e.formats || [];
	if (t.contentKind === "audio") return Mt([
		Nt(n.find((e) => e.id === t.audioFormatId)),
		"mp3",
		"m4a",
		"flac",
		"opus",
		"aac",
		"vorbis",
		"alac"
	]);
	let r = n.find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : n.find((e) => e.id === t.audioFormatId), a = [];
	return jt(r?.codec, [
		"h264",
		"h.264",
		"avc",
		"hevc",
		"h265",
		"h.265",
		"av1",
		"av01"
	]) && jt(i?.audioCodec || i?.codec, [
		"aac",
		"mp4a",
		"mp3"
	]) && a.push("mp4"), jt(r?.codec, [
		"vp8",
		"vp9",
		"vp09",
		"av1",
		"av01"
	]) && jt(i?.audioCodec || i?.codec, ["opus", "vorbis"]) && a.push("webm"), r?.kind === "muxed" && [
		"mp4",
		"webm",
		"mkv"
	].includes(r.ext) && a.unshift(r.ext), !i && [
		"mp4",
		"webm",
		"mkv"
	].includes(r?.ext) && a.unshift(r.ext), Mt([...a, "mkv"]);
}
function Ft(e, t) {
	return t.outputFormat ? t.outputFormat : Pt(e, t).at(0) || (t.contentKind === "audio" ? "m4a" : "mkv");
}
function It(e, t) {
	let n = {
		contentKind: t,
		videoFormatId: t === "video" ? wt(e, "video") : "",
		audioFormatId: wt(e, "audio"),
		subtitleLanguage: "",
		subtitleAutomatic: !1,
		subtitleMode: "off",
		chapterMode: "off",
		useAria2: !1,
		splitChapters: !1,
		rangeStartSeconds: null,
		rangeEndSeconds: null,
		chapterIndices: [],
		outputFormat: ""
	};
	return n.outputFormat = Ft(e, n), n;
}
function Lt(e, t = "unknown") {
	let n = new URL(e), r = n.hostname.toLowerCase().replace(/^www\./, "");
	return !(r === "youtu.be" || r === "youtube.com" || r.endsWith(".youtube.com")) || !n.searchParams.get("list") ? {
		value: t === "playlist" ? "playlist" : "current",
		selectable: !1
	} : r === "youtu.be" || n.searchParams.has("v") || /^\/(shorts|live)\//.test(n.pathname) ? {
		value: "current",
		selectable: !0
	} : {
		value: t === "playlist" ? "playlist" : "current",
		selectable: !1
	};
}
function Rt(e, t) {
	let n = t.contentKind === "audio", r = e.formats || [], i = n ? null : r.find((e) => e.id === t.videoFormatId), a = r.find((e) => e.id === t.audioFormatId);
	if (n && !a) throw Error(Q("selectAudioFormat"));
	if (!n && !i) throw Error(Q("selectVideoFormat"));
	let o = r.some((e) => e.kind === "audio" && Dt(e));
	if (!n && i.kind === "video" && o && (!a || a.kind !== "audio")) throw Error(Q("selectMergeAudioFormat"));
	let s = !n && i.kind === "muxed", c = mt(t), l = vt(e, t), u = [
		"off",
		"download",
		"embed"
	].includes(t.chapterMode) ? t.chapterMode : t.splitChapters ? "download" : "off";
	return {
		action: "download",
		url: e.url,
		title: e.title,
		fileName: typeof t.fileName == "string" && t.fileName.trim() ? t.fileName.trim() : e.title,
		contentKind: t.contentKind,
		videoFormatId: n ? "" : i.id,
		videoExt: n ? "" : i.ext || "",
		videoIsMuxed: s,
		audioFormatId: n ? a.id : s ? "" : a?.id || "",
		audioExt: n ? a.audioExt || a.ext || "" : s ? "" : a?.ext || "",
		subtitleLanguage: n ? "" : t.subtitleLanguage || "",
		subtitleAutomatic: !n && !!t.subtitleAutomatic,
		subtitleMode: !n && t.subtitleLanguage && ["download", "embed"].includes(t.subtitleMode) ? t.subtitleMode : "off",
		thumbnailMode: [
			"off",
			"download",
			"embed"
		].includes(t.thumbnailMode) ? t.thumbnailMode : "off",
		chapterMode: u,
		splitChapters: u !== "off",
		useAria2: !!t.useAria2,
		downloadTimeRange: c,
		downloadChapterRanges: l,
		outputFormat: t.outputFormat || Ft(e, t),
		playlistScope: "current"
	};
}
// src/shared/page-snapshot.js
function zt(e = document, t = location.href) {
	let n = (e) => String(e || "").replace(/\s+/g, " ").trim().slice(0, 500), r = (t) => n(e.querySelector(t)?.content), i = (e) => {
		try {
			let n = new URL(e, t), r = n.hostname.replace(/^www\./, ""), i = n.pathname.replace(/\/+$/, "") || "/";
			if (r === "youtube.com" || r.endsWith(".youtube.com")) return `youtube.com${i}?v=${n.searchParams.get("v") || ""}&list=${n.searchParams.get("v") ? "" : n.searchParams.get("list") || ""}`;
			let a = (r === "x.com" || r === "twitter.com") && i.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/);
			if (a) return `x.com/status/${a[1]}`;
			if (r === "instagram.com" && /^\/(?:p|reel|reels|tv)\/[^/]+$/.test(i)) return `${r}${i}`;
			for (let e of [...n.searchParams.keys()]) (/^utm_/i.test(e) || ["fbclid", "gclid"].includes(e)) && n.searchParams.delete(e);
			return n.searchParams.sort(), `${r}${i}${n.search}`;
		} catch {
			return "";
		}
	}, a = e.querySelector("link[rel=\"canonical\"]")?.href || "", o = [r("meta[property=\"og:url\"]"), a].filter(Boolean).every((e) => i(e) === i(t)), s = (e) => o ? r(e) : "", c = (e) => {
		let t = Array.isArray(e) ? e[0] : e;
		return n(typeof t == "object" && t ? t.name : t);
	}, l = (e) => {
		let n = Array.isArray(e) ? e[0] : e, r = typeof n == "object" && n ? n.url || n.contentUrl : n;
		if (!r) return "";
		try {
			let e = new URL(String(r), t);
			return ["http:", "https:"].includes(e.protocol) ? e.href.slice(0, 4096) : "";
		} catch {
			return "";
		}
	}, u = (e) => {
		let t = Number(e);
		return Number.isFinite(t) && t > 0 ? Math.round(t) : null;
	}, d = (e) => {
		let t = String(e ?? "").trim();
		if (!t) return null;
		let n = Number(t);
		if (Number.isFinite(n) && n >= 0) return Math.round(n);
		let r = t.match(/^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i);
		if (!r || !r.slice(1).some(Boolean)) return null;
		let i = Number(r[1] || 0) * 86400 + Number(r[2] || 0) * 3600 + Number(r[3] || 0) * 60 + Number(r[4] || 0);
		return Number.isFinite(i) ? Math.round(i) : null;
	}, f = null, p = [], m = [], h = "", g = [...e.querySelectorAll("script[type=\"application/ld+json\"]")].slice(0, 20);
	for (let e of g) if (!(e.textContent.length > 1e6)) try {
		let n = [JSON.parse(e.textContent)];
		for (let e = 0; n.length && e < 500; e += 1) {
			let e = n.shift();
			if (!e || typeof e != "object") continue;
			if (Array.isArray(e)) {
				n.push(...e);
				continue;
			}
			let r = (Array.isArray(e["@type"]) ? e["@type"] : [e["@type"]]).map((e) => String(e || "").toLowerCase()), a = l(e.logo);
			a && m.length < 16 && m.push(a), h || (r.some((e) => [
				"website",
				"organization",
				"corporation",
				"onlinebusiness"
			].includes(e)) && (h = c(e.name)), h ||= c(e.publisher || e.provider || e.isPartOf));
			let s = e.mainEntityOfPage?.["@id"] || e.mainEntityOfPage;
			if (!s) {
				let n = e.url || e["@id"];
				try {
					let e = new URL(typeof n == "string" ? n : "", t);
					n && e.origin === new URL(t).origin && !/\.(?:mp4|webm|m4a|mp3|jpe?g|png|webp)$/i.test(e.pathname) && (s = n);
				} catch {}
			}
			let u = s ? typeof s == "string" && i(s) === i(t) : o;
			!f && u && r.some((e) => e === "videoobject" || e === "audioobject") && (f = e);
			let d = r.some((e) => [
				"article",
				"newsarticle",
				"blogposting",
				"socialmediaposting",
				"photograph",
				"profilepage",
				"person",
				"imagegallery"
			].includes(e)), g = s || e.url || e["@id"], _ = g ? typeof g == "string" && i(g) === i(t) : o, v = r.includes("person") && !g;
			if (d && _ && !v && p.length < 12) {
				let t = e.image || e.primaryImageOfPage || e.mainEntity?.image;
				for (let e of (Array.isArray(t) ? t : [t]).slice(0, 8)) {
					let t = l(e);
					t && p.push(t);
				}
			}
			n.push(...Object.values(e));
		}
	} catch {}
	let _ = e.querySelectorAll("video").length, v = e.querySelectorAll("audio").length, y = (() => {
		try {
			let e = new URL(t);
			return /(^|\.)youtube\.com$/i.test(e.hostname) && e.pathname === "/watch" ? e : null;
		} catch {
			return null;
		}
	})(), b = y ? e.querySelector("ytd-watch-flexy[video-id]") : null, x = b && b.getAttribute("video-id") === y.searchParams.get("v"), S = !(!b || x);
	S && (f = null);
	let C = x ? n(b.querySelector("ytd-watch-metadata h1, #title h1")?.textContent) : "", w = b ? x ? b.querySelector("video") : null : e.querySelector("video"), T = w || e.querySelector("audio"), E = s("meta[property=\"og:type\"]").toLowerCase(), D = (Array.isArray(f?.["@type"]) ? f["@type"] : [f?.["@type"]]).map((e) => String(e || "").toLowerCase()), O = _ > 0 || E.includes("video") || D.includes("videoobject"), k = v > 0 || E.includes("audio") || D.includes("audioobject"), A = O && k ? "mixed" : O ? "video" : k ? "audio" : "", j = [...e.querySelectorAll("main video, [role=\"main\"] video, article video")].filter((e) => !e.closest?.("aside, nav, footer, header, [aria-hidden=\"true\"]")), M = x ? w : o && j.length === 1 ? j[0] : o && _ === 1 && (f || E.includes("video")) ? w : null, N = /^https?:\/\/(?:www\.)?instagram\.com\//i.test(t) && /^https?:\/\/[^/]+\/(?:p|reels?|tv)\/[^/?#]+/i.test(t), P = e.querySelector("[role=\"dialog\"]") || e, ee = N && P.querySelectorAll("article").length <= 1 ? [...P.querySelectorAll("article img, main img, [role=\"main\"] img")].filter((e) => e.complete && e.naturalWidth >= 160 && e.naturalHeight >= 160).map((e) => l(e.currentSrc || e.src)).filter(Boolean).slice(0, 4) : [], F = r("meta[property=\"og:url\"]"), I = F ? i(F) === i(t) : o, te = r("meta[name=\"twitter:url\"]"), ne = te ? i(te) === i(t) : I, L = [
		...I ? [r("meta[property=\"og:image:secure_url\"]"), r("meta[property=\"og:image\"]")] : [],
		...ne ? [r("meta[name=\"twitter:image\"]")] : [],
		...o ? [s("meta[itemprop=\"thumbnailUrl\"]"), e.querySelector("link[rel=\"image_src\"]")?.href] : []
	].map(l).filter(Boolean), R = f?.thumbnailUrl || f?.image, z = [...new Set([
		...(Array.isArray(R) ? R : [R]).slice(0, 8).map(l),
		...p,
		...L
	].filter(Boolean))], re = [...new Set([
		...ee,
		...z,
		l(M?.poster)
	].filter(Boolean))];
	if (y) {
		let t = [
			w?.poster,
			r("meta[property=\"og:image:secure_url\"]"),
			r("meta[property=\"og:image\"]"),
			r("meta[name=\"twitter:image\"]"),
			r("meta[itemprop=\"thumbnailUrl\"]"),
			e.querySelector("link[itemprop=\"thumbnailUrl\"]")?.href,
			f?.thumbnailUrl,
			e.querySelector("link[rel=\"image_src\"]")?.href
		];
		re = [...new Set(t.map(l).filter(Boolean))].filter((e) => {
			let t = new URL(e), n = t.pathname.match(/\/(?:vi|vi_webp)\/([^/]+)\//)?.[1];
			return n && /(^|\.)ytimg\.com$/i.test(t.hostname) ? n === y.searchParams.get("v") : o && !S;
		});
	}
	return {
		schemaVersion: 3,
		url: l(t),
		canonicalUrl: o ? l(a) : "",
		siteName: n(r("meta[property=\"og:site_name\"]") || r("meta[name=\"application-name\"]") || h),
		iconUrl: l(e.querySelector("link[rel~=\"icon\"]")?.href || e.querySelector("link[rel=\"apple-touch-icon\"]")?.href),
		title: S ? "" : n(C || (y ? e.title : "") || s("meta[property=\"og:title\"]") || s("meta[name=\"twitter:title\"]") || f?.name || f?.headline || e.title),
		thumbnailUrl: re[0] || "",
		thumbnailCandidates: re,
		thumbnailMetadataCandidates: z,
		brandingImageUrls: [...new Set(m)],
		creator: c(s("meta[name=\"author\"]") || f?.author || f?.creator || f?.publisher),
		uploadDate: n(f?.uploadDate || f?.datePublished),
		description: n(s("meta[property=\"og:description\"]") || s("meta[name=\"twitter:description\"]") || s("meta[name=\"description\"]") || f?.description),
		contentUrl: l(f?.contentUrl),
		embedUrl: l(f?.embedUrl),
		mediaDurationSeconds: d(M?.duration ?? (_ === 0 ? T?.duration : null)) ?? d(f?.duration),
		mediaWidth: u(M?.videoWidth) || u(s("meta[property=\"og:video:width\"]")) || u(f?.width),
		mediaHeight: u(M?.videoHeight) || u(s("meta[property=\"og:video:height\"]")) || u(f?.height),
		mediaKind: A,
		mediaElementCount: _ + v
	};
}
// src/shared/youtube-page-thumbnail.js
function Bt() {
	let e = new URL(location.href);
	if (!/(^|\.)youtube\.com$/i.test(e.hostname)) return null;
	let t = e.pathname === "/watch" ? e.searchParams.get("v") : e.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
	if (!/^[\w-]{11}$/.test(t || "")) return null;
	let n = [], r = (e, r = "") => {
		if (!(typeof e?.url != "string" || e.url.length > 4096)) try {
			let i = new URL(e.url, location.href);
			if (i.protocol !== "https:" || !/(^|\.)ytimg\.com$/i.test(i.hostname)) return;
			let a = i.pathname.match(/\/(?:vi|vi_webp)\/([^/]+)\//)?.[1];
			if (a ? a !== t : r !== t) return;
			n.push({
				url: i.href,
				width: Number(e.width) || 0
			});
		} catch {}
	}, i = (e) => {
		let n = e?.videoDetails;
		if (n?.videoId === t && Array.isArray(n.thumbnail?.thumbnails)) for (let e of n.thumbnail.thumbnails.slice(0, 16)) r(e, t);
	};
	try {
		i(document.getElementById("movie_player")?.getPlayerResponse?.());
	} catch {}
	let a = [.../* @__PURE__ */ new Set([...document.querySelectorAll(`[is-active] .html5-video-player, [video-id="${t}"] .html5-video-player`), ...document.querySelectorAll(".html5-video-player")])].slice(0, 12);
	for (let e of a) try {
		i(e.getPlayerResponse?.());
	} catch {}
	if (e.pathname.startsWith("/shorts/")) {
		let e = [
			"data",
			"videoDetails",
			"playerResponse",
			"playerData",
			"reelWatchEndpoint",
			"watchEndpoint",
			"navigationEndpoint",
			"onTap",
			"innertubeCommand",
			"command",
			"endpoint",
			"thumbnail",
			"thumbnails",
			"thumbnailViewModel",
			"image",
			"sources",
			"reelItemRenderer",
			"shortsLockupViewModel"
		], n = [], i = [.../* @__PURE__ */ new Set([...document.querySelectorAll("ytd-reel-video-renderer[is-active], ytd-shorts-video-renderer[is-active], shorts-video[is-active]"), ...document.querySelectorAll("ytd-reel-video-renderer, ytd-shorts-video-renderer, ytm-reel-video-renderer, shorts-video")])].slice(0, 12);
		for (let e of i) try {
			let t = e.getAttribute("video-id") || "";
			n.push({
				value: e.data,
				ownerId: t
			}, {
				value: e.playerResponse,
				ownerId: t
			}, {
				value: e.playerData,
				ownerId: t
			});
		} catch {}
		let a = /* @__PURE__ */ new Set();
		for (let i = 0; n.length && i < 400; i += 1) {
			let { value: i, ownerId: o } = n.shift();
			if (!i || typeof i != "object" || a.has(i)) continue;
			a.add(i);
			let s = i.videoId || i.videoDetails?.videoId || o;
			if (!(s && s !== t)) {
				if (r(i, s), Array.isArray(i)) for (let e of i.slice(0, 16)) n.push({
					value: e,
					ownerId: s
				});
				else for (let t of e) try {
					i[t] && n.push({
						value: i[t],
						ownerId: s
					});
				} catch {}
			}
		}
	}
	for (let e of [...document.querySelectorAll("img[src*=\"ytimg.com\"], video[poster], .ytp-cued-thumbnail-overlay-image")].slice(0, 64)) {
		let t = e.style?.backgroundImage?.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
		for (let n of [
			e.currentSrc,
			e.src,
			e.poster,
			t
		]) n && r({
			url: n,
			width: e.naturalWidth || 0
		});
	}
	for (let e of [...document.querySelectorAll("meta[property=\"og:image\"], meta[property=\"og:image:secure_url\"], meta[name=\"twitter:image\"], link[itemprop=\"thumbnailUrl\"]")].slice(0, 8)) r({ url: e.content || e.href });
	try {
		i(window.ytInitialPlayerResponse);
	} catch {}
	return n.sort((e, t) => t.width - e.width), {
		url: location.href,
		videoId: t,
		thumbnailCandidates: [...new Set(n.map((e) => e.url))].slice(0, 8)
	};
}
function Vt(e) {
	try {
		let t = new URL(e);
		if (!/(^|\.)youtube\.com$/i.test(t.hostname)) return "";
		let n = t.pathname === "/watch" ? t.searchParams.get("v") : t.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
		return /^[\w-]{11}$/.test(n || "") ? n : "";
	} catch {
		return "";
	}
}
function Ht(e) {
	let t = Vt(e?.url);
	if (!t || new URL(e.url).pathname.replace(/\/+$/, "") !== `/shorts/${t}`) return e;
	let n = [...e.thumbnailCandidates || [], ...e.thumbnailUrl ? [e.thumbnailUrl] : []].filter((e) => {
		if (typeof e != "string" || e.length > 4096) return !1;
		try {
			let n = new URL(e);
			return n.protocol === "https:" && /(^|\.)ytimg\.com$/i.test(n.hostname) && n.pathname.match(/\/(?:vi|vi_webp)\/([^/]+)\//)?.[1] === t;
		} catch {
			return !1;
		}
	}), r = [.../* @__PURE__ */ new Set([
		...n,
		`https://i.ytimg.com/vi/${t}/hqdefault.jpg`,
		`https://i.ytimg.com/vi/${t}/mqdefault.jpg`
	])];
	return {
		...e,
		thumbnailUrl: r[0],
		thumbnailCandidates: r
	};
}
function Ut(e, t) {
	let n = Vt(e?.url);
	if (!n || n !== t?.videoId || n !== Vt(t?.url)) return e;
	let r = (Array.isArray(t.thumbnailCandidates) ? t.thumbnailCandidates : []).slice(0, 8).filter((e) => {
		if (typeof e != "string" || e.length > 4096) return !1;
		try {
			let t = new URL(e), r = t.pathname.match(/\/(?:vi|vi_webp)\/([^/]+)\//)?.[1];
			return t.protocol === "https:" && /(^|\.)ytimg\.com$/i.test(t.hostname) && (!r || r === n);
		} catch {
			return !1;
		}
	});
	if (!r.length) return e;
	let i = [.../* @__PURE__ */ new Set([...r, ...e.thumbnailCandidates || []])];
	return {
		...e,
		thumbnailUrl: i[0],
		thumbnailCandidates: i
	};
}
// src/shared/twitter-page-thumbnail.js
function Wt(e = document, t = location.href) {
	let n = (e) => {
		if (typeof e != "string" || !e) return "";
		try {
			let n = new URL(e, t);
			return /(^|\.)(?:x|twitter)\.com$/i.test(n.hostname) && n.pathname.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/)?.[1] || "";
		} catch {
			return "";
		}
	}, r = n(t);
	if (!r) return null;
	let i = (e) => {
		if (typeof e != "string" || !e || e.length > 4096) return "";
		try {
			let n = new URL(e, t);
			return n.protocol === "https:" && n.hostname === "pbs.twimg.com" && /^\/(?:media|ext_tw_video_thumb|amplify_video_thumb|tweet_video_thumb)\//.test(n.pathname) ? n.href : "";
		} catch {
			return "";
		}
	}, a = (e, t) => {
		if (e.closest("article") !== t || e.closest("[data-testid=\"quoteTweet\"], [data-testid=\"card.wrapper\"]")) return !1;
		for (let n = e.parentElement; n && n !== t; n = n.parentElement) if (n.tagName !== "A" && n.getAttribute("role") === "link" && n.querySelector("[data-testid=\"User-Name\"], [data-testid=\"Tweet-User-Avatar\"]")) return !1;
		return !0;
	}, o = [...e.querySelectorAll("article[data-testid=\"tweet\"], article[role=\"article\"]")].slice(0, 100).filter((e) => [...e.querySelectorAll("a[href]")].slice(0, 80).some((t) => a(t, e) && n(t.href) === r && (t.querySelector("time") || t.querySelector("[data-testid=\"tweetPhoto\"], [data-testid=\"videoPlayer\"], video[poster]")))), s = o.find((e) => [...e.querySelectorAll("time")].some((t) => a(t, e) && n(t.closest("a[href]")?.href) === r)) || o[0], c = [];
	if (s) {
		let e = [...s.querySelectorAll("video[poster], [data-testid=\"tweetPhoto\"] img, [data-testid=\"videoPlayer\"] img")].slice(0, 24).filter((e) => a(e, s)), o = new URL(t).pathname.match(/\/(photo|video)\/(\d+)\/?$/), l = o ? `/${o[1]}/${o[2]}` : "";
		e.sort((e, i) => {
			let a = (e) => {
				let i = e.closest("a[href]")?.href;
				return i && n(i) === r && new URL(i, t).pathname.endsWith(l);
			};
			return l ? Number(!!a(i)) - Number(!!a(e)) : 0;
		});
		for (let t of e) {
			let e = i(t.poster || t.currentSrc || t.src);
			e && c.push(e);
		}
	}
	let l = [e.querySelector("meta[property=\"og:url\"]")?.content, e.querySelector("link[rel=\"canonical\"]")?.href].filter(Boolean), u = l.length > 0 && l.every((e) => n(e) === r), d = s && [...s.querySelectorAll("video, [data-testid=\"tweetPhoto\"], [data-testid=\"videoPlayer\"]")].some((e) => a(e, s));
	if (!c.length && u && (!s || d)) for (let t of [
		"meta[property=\"og:image:secure_url\"]",
		"meta[property=\"og:image\"]",
		"meta[name=\"twitter:image\"]"
	]) {
		let n = i(e.querySelector(t)?.content);
		n && c.push(n);
	}
	return {
		url: t,
		postId: r,
		thumbnailCandidates: [...new Set(c)].slice(0, 8)
	};
}
function Gt(e) {
	try {
		let t = new URL(e);
		return /(^|\.)(?:x|twitter)\.com$/i.test(t.hostname) && t.pathname.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/)?.[1] || "";
	} catch {
		return "";
	}
}
function Kt(e, t) {
	let n = Gt(e?.url);
	if (!n) return e;
	let r = t?.postId === n && Gt(t?.url) === n && Array.isArray(t.thumbnailCandidates) ? [...new Set(t.thumbnailCandidates.slice(0, 8).filter((e) => {
		if (typeof e != "string" || e.length > 4096) return !1;
		try {
			let t = new URL(e);
			return t.protocol === "https:" && t.hostname === "pbs.twimg.com" && /^\/(?:media|ext_tw_video_thumb|amplify_video_thumb|tweet_video_thumb)\//.test(t.pathname);
		} catch {
			return !1;
		}
	}))] : [];
	return {
		...e,
		thumbnailUrl: r[0] || "",
		thumbnailCandidates: r
	};
}
function qt(e) {
	try {
		let t = new URL(e);
		if (!/(^|\.)(?:x|twitter)\.com$/i.test(t.hostname)) return "";
		let n = t.pathname.match(/^\/([\w]{1,15})(?:\/(?:media|with_replies|highlights))?\/?$/)?.[1]?.toLowerCase();
		return n && ![
			"home",
			"explore",
			"notifications",
			"messages",
			"search",
			"settings",
			"compose",
			"i",
			"login",
			"signup",
			"tos",
			"privacy"
		].includes(n) ? n : "";
	} catch {
		return "";
	}
}
function Jt(e = document, t = location.href) {
	let n = (e) => {
		if (typeof e != "string" || !e) return "";
		try {
			let n = new URL(e, t);
			return /(^|\.)(?:x|twitter)\.com$/i.test(n.hostname) && n.pathname.match(/^\/([\w]{1,15})(?:\/(?:media|with_replies|highlights|photo|header_photo))?\/?$/)?.[1]?.toLowerCase() || "";
		} catch {
			return "";
		}
	}, r = n(t);
	if (!r) return null;
	let i = (e) => {
		if (typeof e != "string" || e.length > 4096) return "";
		try {
			let n = new URL(e, t);
			return n.protocol === "https:" && n.hostname === "pbs.twimg.com" && /^\/(?:profile_images|profile_banners)\//.test(n.pathname) ? n.href : "";
		} catch {
			return "";
		}
	}, a = e.querySelector("[data-testid=\"primaryColumn\"]") || e.querySelector("main") || e, o = [], s = [...a.querySelectorAll("a[href]")].slice(0, 200).filter((e) => !e.closest("article") && !e.closest("[data-testid=\"UserCell\"]") && n(e.href) === r);
	for (let e of ["/photo", "/header_photo"]) for (let n of s.filter((n) => new URL(n.href, t).pathname.replace(/\/+$/, "").endsWith(e))) for (let e of [...n.querySelectorAll("img")].slice(0, 4)) {
		let t = i(e.currentSrc || e.src);
		t && o.push(t);
	}
	for (let e of [...a.querySelectorAll(`[data-testid="UserAvatar-Container-${r}"] img`)].slice(0, 4)) {
		if (e.closest("article") || e.closest("[data-testid=\"UserCell\"]")) continue;
		let t = i(e.currentSrc || e.src);
		t && o.push(t);
	}
	let c = [e.querySelector("meta[property=\"og:url\"]")?.content, e.querySelector("link[rel=\"canonical\"]")?.href].filter(Boolean), l = [];
	if (c.length && c.every((e) => n(e) === r)) for (let t of ["meta[property=\"og:image\"]", "meta[name=\"twitter:image\"]"]) {
		let n = i(e.querySelector(t)?.content);
		n && l.push(n);
	}
	return {
		url: t,
		profileHandle: r,
		thumbnailCandidates: [.../* @__PURE__ */ new Set([...l, ...o])].slice(0, 8)
	};
}
function Yt(e, t) {
	let n = qt(e?.url);
	if (!n) return e;
	let r = t?.profileHandle === n && qt(t?.url) === n, i = [.../* @__PURE__ */ new Set([...e.thumbnailMetadataCandidates || [], ...r && Array.isArray(t.thumbnailCandidates) ? t.thumbnailCandidates : []])].slice(0, 20).filter((e) => {
		if (typeof e != "string" || e.length > 4096) return !1;
		try {
			let t = new URL(e);
			return t.protocol === "https:" && t.hostname === "pbs.twimg.com" && /^\/(?:profile_images|profile_banners)\//.test(t.pathname);
		} catch {
			return !1;
		}
	}).slice(0, 8);
	return {
		...e,
		thumbnailUrl: i[0] || "",
		thumbnailCandidates: i
	};
}
// src/shared/page-thumbnail-policy.js
function Xt(e) {
	if (!e) return e;
	let t = (e) => {
		try {
			let t = new URL(e);
			return `${t.origin}${t.pathname}`;
		} catch {
			return "";
		}
	}, n = new Set([e.iconUrl, ...e.brandingImageUrls || []].map(t).filter(Boolean)), r = [e.thumbnailUrl, ...e.thumbnailCandidates || []], i = [...new Set(r.filter((e) => {
		if (typeof e != "string" || !e || e.length > 4096) return !1;
		try {
			let r = new URL(e);
			return !(!["http:", "https:"].includes(r.protocol) || r.username || r.password || n.has(t(e)) || r.hostname === "abs.twimg.com" && /^\/(?:rweb\/|sticky\/default_profile_images\/)/.test(r.pathname));
		} catch {
			return !1;
		}
	}))].slice(0, 12);
	return {
		...e,
		thumbnailUrl: i[0] || "",
		thumbnailCandidates: i
	};
}
// src/shared/capture-page-preview.js
async function Zt(e) {
	if (!Number.isInteger(e) || !chrome.scripting?.executeScript) return null;
	let t = async (t, n = "ISOLATED") => {
		let [r] = await chrome.scripting.executeScript({
			target: { tabId: e },
			func: t,
			world: n
		});
		return r?.result;
	};
	try {
		let e = await t(zt);
		if (!(e?.schemaVersion >= 1 && e.schemaVersion <= 3)) return null;
		let n = e;
		if (Gt(e.url)) {
			let r = null;
			try {
				r = await t(Wt);
			} catch {}
			n = Kt(e, r);
		} else if (qt(e.url)) {
			let r = null;
			try {
				r = await t(Jt);
			} catch {}
			n = Yt(e, r);
		} else if (Vt(e.url)) {
			let r = null;
			try {
				r = await t(Bt, "MAIN");
			} catch {}
			n = Ht(Ut(e, r));
		}
		return Xt(n);
	} catch {
		return null;
	}
}
// src/popup/popup-page-source.js
function Qt({ captureSnapshot: e, onPage: t, onSnapshot: n, onError: r }) {
	let i = 0, a = !1, o = null, s, c, l = (e, t) => e?.id === t?.id && Ae(e?.url) === Ae(t?.url);
	async function u(t, r) {
		let o = await e(t.id);
		if (a || r !== i) return;
		let s = await chrome.tabs.get(t.id);
		a || r !== i || (l(t, s) ? o?.url && Ae(o.url) !== Ae(s.url) || n(s, o) : await d(s));
	}
	async function d(e, n = !1) {
		if (a) return;
		let s = ++i;
		clearTimeout(c);
		let d = n || !l(o, e);
		o = e, t(e, d, n);
		try {
			if (e.status === "loading") return;
			await u(e, s), !a && s === i && (c = setTimeout(() => {
				u(e, s).catch((e) => {
					!a && s === i && r(e);
				});
			}, 600));
		} catch (e) {
			!a && s === i && r(e);
		}
	}
	async function f() {
		let e = ++i;
		clearTimeout(s), clearTimeout(c);
		try {
			let [t] = await chrome.tabs.query({
				active: !0,
				currentWindow: !0
			});
			!a && e === i && Number.isInteger(t?.id) && await d(t);
		} catch (t) {
			!a && e === i && r(t);
		}
	}
	function p(e, t, n) {
		a || e !== o?.id || (t.status === "loading" ? d(n, !0) : t.url ? d(n) : (t.title !== void 0 || t.status === "complete") && (clearTimeout(s), s = setTimeout(() => {
			f();
		}, 100)));
	}
	function m(e) {
		o && e.windowId !== o.windowId || f();
	}
	return {
		async start() {
			chrome.tabs.onUpdated.addListener(p), chrome.tabs.onActivated.addListener(m), await f();
		},
		refresh: f,
		destroy() {
			a = !0, i += 1, clearTimeout(s), clearTimeout(c), chrome.tabs.onUpdated.removeListener(p), chrome.tabs.onActivated.removeListener(m);
		}
	};
}
// src/popup/popup-result-list.js
function $t(e) {
	let t = (e.analysisByBackend.y?.items || []).map((e, t) => ({
		backend: "y",
		index: t,
		key: `y:${t}`,
		item: e
	})), n = De(e.analysisByBackend.g?.items || [], e.sourceUrl).map((e, t) => ({
		backend: "g",
		index: t,
		key: `g:${e.key}`,
		item: e
	}));
	return [...t, ...n];
}
function en(e, t, n = $t(e).length) {
	if (n === 1) return !0;
	let r = e.selectionsByBackend[t.backend];
	return t.backend === "y" ? r.has(t.index) : t.item.sourceItemIndices.every((e) => r.has(e));
}
function tn(e) {
	let t = $t(e);
	return t.filter((n) => en(e, n, t.length));
}
function nn(e, t) {
	return it(e.galleryModes[t.key] ?? e.galleryDownloadMode);
}
function rn(e) {
	let t = tn(e);
	return {
		selected: t,
		browserOnly: t.length > 0 && t.every((t) => t.backend === "g" && ot(nn(e, t.item))),
		disabled: !t.length || e.busy || e.analysisRunning || e.downloadRunning || t.some((t) => t.backend === "g" && !ot(nn(e, t.item)) && !t.item.downloadUrl)
	};
}
// src/shared/analysis-tool-preferences.js
var an = "analysisToolPreferences", on = "analysisToolDetection";
function sn(e) {
	return {
		y: e?.y !== !1,
		g: e?.g !== !1
	};
}
function cn(e) {
	let t = sn(e);
	return ["y", "g"].filter((e) => t[e]);
}
function ln(e, t = Date.now()) {
	return {
		y: typeof e?.ytDlpAvailable == "boolean" ? e.ytDlpAvailable : null,
		g: typeof e?.galleryDlAvailable == "boolean" ? e.galleryDlAvailable : null,
		checkedAt: t
	};
}
function un(e) {
	return {
		y: e.y !== !1,
		g: e.g !== !1
	};
}
// src/options/options-source.js
var dn = "optionsSource";
async function fn(e, t) {
	let n = null;
	if (Number.isInteger(e)) try {
		n = {
			tabId: e,
			origin: new URL(Ne(t)).origin
		};
	} catch {}
	await chrome.storage.session.set({ [dn]: n }), await chrome.runtime.openOptionsPage();
}
async function pn() {
	let e = (await chrome.storage.session.get(dn))[dn];
	return e !== void 0 && await chrome.storage.session.remove(dn), e;
}
async function mn(e) {
	if (!e || !Number.isInteger(e.tabId)) return "";
	let t = await chrome.tabs.get(e.tabId).catch(() => null);
	try {
		let n = Ne(t?.url);
		return new URL(n).origin === e.origin ? n : "";
	} catch {
		return "";
	}
}
// src/popup/popup-controller.js
var hn = "YT_DLP_GUI_ANALYSIS_EVENT";
function gn() {
	return {
		analysisView: "idle",
		recognized: null,
		recognitionPending: !0,
		analysis: null,
		unifiedAnalysis: null,
		analysisStorageScope: null,
		analysisByBackend: {
			y: null,
			g: null
		},
		analysisErrors: {
			y: "",
			g: ""
		},
		selectionsByBackend: {
			y: /* @__PURE__ */ new Set(),
			g: /* @__PURE__ */ new Set()
		},
		knownCountsByBackend: {
			y: 0,
			g: 0
		},
		busy: !1,
		analysisRunning: !1,
		downloadRunning: !1,
		currentTask: { state: "idle" },
		browserDownloadTask: { state: "idle" },
		sourceUrl: "",
		sourceSiteName: Q("recognizing"),
		sourceSiteIconUrl: "",
		sourcePageTitle: "",
		sourcePageSnapshot: null,
		pageResetRevision: 0,
		sourceTabId: null,
		choices: {},
		playlistScope: "current",
		playlistSelectable: !1,
		playlistItemLimit: 32,
		outputDirectory: "",
		galleryDownloadMode: "browser-files",
		galleryModes: {},
		galleryRanges: {},
		recognitionText: Q("recognizing"),
		recognitionVisible: !0,
		messageText: "",
		messageError: !1,
		helpUrl: "",
		analysisPhase: "preparing",
		cookieSaveRunning: !1,
		cookieSaveMessage: "",
		cookieSaveError: !1,
		preferencesLoaded: !1,
		albumWheelMode: "zoom",
		albumPreferenceSaving: !1,
		albumSettingsMessage: "",
		analysisTools: sn(),
		toolDetection: null,
		toolDetectionRunning: !1,
		toolPreferenceSaving: !1,
		toolSettingsMessage: "",
		toolSettingsError: !1
	};
}
function _n(e) {
	return Math.max(1, Math.min(100, Math.round(Number(e) || 32)));
}
function vn(e, t = "off") {
	return [
		"off",
		"download",
		"embed"
	].includes(e) ? e : t;
}
function yn(e, t = "off") {
	return [
		"off",
		"download",
		"embed"
	].includes(e.chapterMode) ? e.chapterMode : e.chapters === "split" ? "download" : e.chapters === "full" ? "off" : vn(t);
}
function bn(e) {
	return chrome.runtime.sendMessage({
		type: "YT_DLP_GUI_NATIVE_REQUEST",
		request: e
	}).then((e) => {
		if (!e?.ok) {
			let t = Error(e?.message || Q("hostRejected"));
			throw t.helpUrl = e?.helpUrl || "", t;
		}
		return e;
	});
}
function xn() {
	let e = ae(gn()), n, r = chrome.runtime.getURL("resources/extractor-index.json"), i = 0, a = 0, o = "", s = !1, c = (t) => e.update((e) => ({
		...e,
		...t
	})), l = Qt({
		captureSnapshot: Zt,
		onPage(n, r, i) {
			if (c({
				sourceTabId: n.id,
				sourceUrl: n.url || ""
			}), !r) return;
			let a = t(e);
			c({
				pageResetRevision: a.pageResetRevision + +!!i,
				sourcePageSnapshot: null,
				sourcePageTitle: "",
				sourceSiteIconUrl: chrome.runtime.getURL(tt(n.url || "") || "resources/site-icons/Web.svg"),
				analysisRunning: !1,
				busy: !a.analysisRunning && a.busy,
				messageText: "",
				messageError: !1,
				helpUrl: ""
			}), D(n.url || "").catch((r) => {
				!s && t(e).sourceUrl === (n.url || "") && d(r.message, !0);
			});
		},
		onSnapshot(e, t) {
			c({
				sourcePageSnapshot: t,
				sourcePageTitle: String(t?.title || e.title || "").trim()
			});
		},
		onError(e) {
			d(e.message, !0);
		}
	}), u = (e) => {
		o = e.message || Q("matcherIndexLoadFailed"), s || c({
			recognized: null,
			recognitionPending: !1,
			recognitionText: o,
			recognitionVisible: !0
		});
	}, d = (e = "", t = !1, n = "") => c({
		messageText: e,
		messageError: t,
		helpUrl: n
	}), f = (n, r = "", i = t(e)) => {
		let a = String(n || "").trim(), o = a.toLowerCase(), s = "";
		try {
			s = new URL(i.sourceUrl).hostname.toLowerCase().replace(/^www\./, "");
		} catch {}
		let c = i.sourcePageSnapshot, l = !!(c?.mediaKind || Number(c?.mediaElementCount)), u = o.includes("no media found"), f = (s === "reddit.com" || s.endsWith(".reddit.com")) && !!c && !l && o.includes("[generic]") && o.includes("http error 403") && o.includes("blocked"), p = u || f;
		d(p ? Q("noDownloadableMedia") : Q("analysisFailed", { message: a }), !p, p ? "" : r);
	}, p = (n, r = t(e)) => `${n}:tab:${r.sourceTabId}:${r.analysisStorageScope ?? r.playlistScope}:${Ae(r.sourceUrl)}`;
	function m(e, t) {
		return !!(t && (e.subtitles || []).find((e) => e.language === t)?.automatic);
	}
	function h(n, r = {}) {
		let i = r.contentKind === "audio" && Ct(n, "audio").length ? "audio" : "video", a = It(n, i), o = _t(n, r), s = o.length ? null : mt(r), c = vn(r.thumbnailMode ?? t(e).analysis?.thumbnailMode), l = i === "video" && r.subtitleLanguage || "", u = l ? vn(r.subtitleMode, r.subtitleLanguage ? "download" : "off") : "off", d = !s && o.length === 0 && n.chapterCount > 0 ? yn(r, t(e).analysis?.chapterMode) : "off", f = r.outputFormat || a.outputFormat;
		return {
			...a,
			fileName: typeof r.fileName == "string" ? r.fileName : n.title || "",
			rangeStartSeconds: s?.startSeconds ?? null,
			rangeEndSeconds: s?.endSeconds ?? null,
			chapterIndices: o,
			videoFormatId: i === "video" ? r.videoFormat || a.videoFormatId : "",
			audioFormatId: r.audioFormat || a.audioFormatId,
			subtitleLanguage: l,
			subtitleAutomatic: i === "video" && m(n, r.subtitleLanguage),
			subtitleMode: u,
			chapterMode: d,
			splitChapters: ["download", "embed"].includes(d),
			useAria2: !1,
			thumbnailMode: c,
			outputFormat: c === "embed" && f === "webm" ? "mkv" : f
		};
	}
	function g(n, r) {
		let i = t(e), a = i.analysis?.items?.[n];
		if (!a) return null;
		let o = i.choices[n] || {}, s = _t(a, o), c = s.length ? null : mt(o), l = Tt(a), u = r && l.includes(r) ? r : o.contentKind === "audio" && l.includes("audio") ? "audio" : "video", d = Ct(a, "video"), f = u === "audio" ? Ct(a, "audio") : Ct(a, "audio").filter((e) => e.kind === "audio"), p = d.some((e) => e.id === o.videoFormat) ? o.videoFormat : wt(a, "video"), g = f.some((e) => e.id === o.audioFormat) ? o.audioFormat : wt(a, "audio"), _ = {
			...h(a, o),
			contentKind: u,
			videoFormatId: u === "video" ? p : "",
			audioFormatId: g
		}, v = Pt(a, _), y = Ft(a, _), b = v.includes(o.outputFormat) ? o.outputFormat : v.includes(y) ? y : v[0] || "", x = vn(o.thumbnailMode ?? i.analysis?.thumbnailMode), S = u === "video" && o.subtitleLanguage || "", C = S ? vn(o.subtitleMode, o.subtitleLanguage ? "download" : "off") : "off", w = !c && s.length === 0 && a.chapterCount > 0 ? yn(o, i.analysis?.chapterMode) : "off";
		return x === "embed" && b === "webm" && (b = "mkv"), {
			...o,
			fileName: typeof o.fileName == "string" ? o.fileName : a.title || "",
			rangeStartSeconds: c?.startSeconds ?? null,
			rangeEndSeconds: c?.endSeconds ?? null,
			chapterIndices: s,
			contentKind: u,
			videoFormat: p,
			audioFormat: g,
			subtitleLanguage: S,
			subtitleAutomatic: u === "video" && m(a, o.subtitleLanguage),
			subtitleMode: C,
			chapterMode: w,
			chapters: ["download", "embed"].includes(w) ? "split" : "full",
			useAria2: !1,
			thumbnailMode: x,
			outputFormat: b
		};
	}
	function _(e) {
		c({ choices: e }), chrome.storage.session.set({ [p("choices")]: e });
	}
	function v(n, r, i = !0) {
		let a = t(e), o = a.choices[n] || {}, s = { ...r };
		[
			"off",
			"download",
			"embed"
		].includes(s.chapterMode) && (s.chapters = s.chapterMode === "off" ? "full" : "split", s.chapterMode !== "off" && (s.rangeStartSeconds = null, s.rangeEndSeconds = null, s.chapterIndices = [])), s.thumbnailMode === "embed" && (s.outputFormat ?? o.outputFormat) === "webm" ? s.outputFormat = "mkv" : s.outputFormat === "webm" && (s.thumbnailMode ?? o.thumbnailMode) === "embed" && (s.thumbnailMode = "download");
		let l = {
			...a.choices,
			[n]: {
				...o,
				...s
			}
		};
		if (c({ choices: l }), i) {
			let e = g(n, l[n].contentKind);
			e && (l[n] = e);
		}
		_({ ...l });
	}
	function y(e, t) {
		if (!e) return !1;
		try {
			return Rt(e, h(e, t)), !0;
		} catch {
			return !1;
		}
	}
	function b(n, r) {
		let i = t(e), a = De(i.analysisByBackend.g?.items, i.sourceUrl)[n];
		if (!a) return;
		let o = new Set(i.selectionsByBackend.g);
		for (let e of a.sourceItemIndices) r ? o.add(e) : o.delete(e);
		c({ selectionsByBackend: {
			...i.selectionsByBackend,
			g: new Set(o)
		} }), chrome.storage.session.set({ [`${p("selection", i)}:g`]: [...o].sort((e, t) => e - t) });
	}
	function x(n, r = t(e)) {
		if (r.playlistScope !== "current" || n.items?.length !== 1 || !r.sourcePageSnapshot) return;
		let i = n.items[0];
		!String(i.title || "").trim() && r.sourcePageSnapshot.title && (i.title = r.sourcePageSnapshot.title), !String(i.thumbnail || "").trim() && r.sourcePageSnapshot.thumbnailUrl && (i.thumbnail = r.sourcePageSnapshot.thumbnailUrl), !String(i.creator || "").trim() && r.sourcePageSnapshot.creator && (i.creator = r.sourcePageSnapshot.creator), !String(i.duration || "").trim() && Number.isFinite(r.sourcePageSnapshot.mediaDurationSeconds) && r.sourcePageSnapshot.mediaDurationSeconds >= 0 && (i.duration = String(r.sourcePageSnapshot.mediaDurationSeconds));
	}
	function S(n) {
		if (!n?.ok || !n.data?.request) {
			n?.message && f(n.message, n.helpUrl);
			return;
		}
		let r = n.data, i = t(e), a = i.unifiedAnalysis ? {
			ok: !0,
			data: i.unifiedAnalysis
		} : null;
		if (Me(a, n)?.data !== r) return;
		c({
			unifiedAnalysis: r,
			analysisStorageScope: r.request.playlistScope ?? i.analysisStorageScope ?? i.playlistScope
		});
		for (let n of ["y", "g"]) {
			let i = r[n === "y" ? "yt-dlp" : "gallery-dl"], a = i?.status || "pending", o = i?.info || {}, s = ["pending", "analyzing"].includes(a);
			C(n, {
				...o,
				items: i?.items || [],
				backend: n,
				status: a,
				analyzing: s,
				phase: o.phase || (s ? "preparing" : "complete"),
				host: r.request.host,
				schemaVersion: 22,
				startedAt: r.request.startedAt,
				updatedAt: r.request.updatedAt
			}), c({ analysisErrors: {
				...t(e).analysisErrors,
				[n]: ["failed", "interrupted"].includes(a) ? o.message || r.request.message || Q("nativeAnalysisFailed") : ""
			} });
		}
		let o = ["y", "g"].filter((e) => ![
			"notMatched",
			"disabled",
			"pending"
		].includes(r[e === "y" ? "yt-dlp" : "gallery-dl"]?.status)), s = r.request.status === "analyzing";
		if (c({ analysisRunning: s }), !s && r["yt-dlp"]?.info?.playlistRequired && c({
			playlistScope: "playlist",
			playlistSelectable: !1,
			scopeLabel: Q("fullPlaylist")
		}), !s && !o.length) c({
			analysis: null,
			analysisView: "idle",
			analysisPhase: "complete"
		}), d(Q("noMatchingExtractor"), !0);
		else if (!s && o.length && !o.some((n) => t(e).analysisByBackend[n]?.items?.length)) {
			let i = o.map((e) => r[e === "y" ? "yt-dlp" : "gallery-dl"]?.info?.message || "").filter(Boolean).join(" / ");
			i && !Object.values(t(e).analysisErrors).some(Boolean) && f(i, n.helpUrl);
		}
	}
	function C(n, r) {
		if (!["y", "g"].includes(n)) return;
		let i = t(e);
		if (!dt(i, n, r)) return;
		n === "y" && x(r, i);
		let a = {
			...i.analysisByBackend,
			[n]: r
		}, o = new Set(i.selectionsByBackend[n]), s = i.knownCountsByBackend[n] || 0;
		for (let e = s; e < r.items.length; e += 1) o.add(e);
		for (let e of o) e >= r.items.length && o.delete(e);
		let l = Object.values(a).some((e) => !!e?.analyzing);
		if (c({
			analysisByBackend: a,
			analysis: a.y,
			selectionsByBackend: {
				...i.selectionsByBackend,
				[n]: o
			},
			knownCountsByBackend: {
				...i.knownCountsByBackend,
				[n]: Math.max(s, r.items.length)
			},
			analysisPhase: Object.values(a).find((e) => e?.analyzing)?.phase || "complete",
			analysisView: Object.values(a).some((e) => e?.items?.length) ? "results" : l ? "loading" : "idle",
			analysisRunning: l
		}), !r.analyzing && !r.stopped) {
			let e = `${p("selection")}${n === "g" ? ":g" : ""}`;
			chrome.storage.session.set({ [e]: [...o].sort((e, t) => e - t) });
		}
	}
	async function w(n = i) {
		let r = ++a, o = t(e);
		if (!Number.isInteger(o.sourceTabId) || !o.sourceUrl) return;
		let l = p("choices", o), u = p("selection", o), d = p("galleryModes", o), [f, m] = await Promise.all([chrome.storage.session.get([
			l,
			u,
			`${u}:g`,
			d,
			p("galleryRanges", o)
		]), chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_ANALYSIS_SNAPSHOT",
			request: {
				sourceTabId: o.sourceTabId,
				playlistScope: o.analysisStorageScope ?? o.playlistScope,
				url: o.sourceUrl
			}
		}).catch(() => null)]);
		if (s || n !== i || r !== a) return;
		let h = t(e);
		if (h.unifiedAnalysis !== o.unifiedAnalysis || h.sourceTabId !== o.sourceTabId || h.playlistScope !== o.playlistScope || Ae(h.sourceUrl) !== Ae(o.sourceUrl)) return;
		let g = {
			y: new Set(f[u] || []),
			g: new Set(f[`${u}:g`] || [])
		};
		c({
			choices: f[l] || {},
			galleryModes: f[d] || {},
			galleryRanges: f[p("galleryRanges", o)] || {},
			selectionsByBackend: g,
			knownCountsByBackend: {
				y: Array.isArray(f[u]) && m?.data?.data?.["yt-dlp"]?.items?.length || 0,
				g: Array.isArray(f[`${u}:g`]) && m?.data?.data?.["gallery-dl"]?.items?.length || 0
			},
			analysisStorageScope: o.analysisStorageScope ?? o.playlistScope,
			analysisByBackend: {
				y: null,
				g: null
			},
			unifiedAnalysis: null,
			analysisErrors: {
				y: "",
				g: ""
			}
		}), m?.ok && m.data && S(m.data);
	}
	function T(n = { state: "idle" }) {
		let r = ["running", "stopping"].includes(n.state) || ["running", "stopping"].includes(t(e).browserDownloadTask.state);
		if (c({
			currentTask: n,
			downloadRunning: r
		}), n.state === "running") {
			let e = Math.max(0, Math.min(100, Number(n.percent) || 0)), t = [
				n.itemCount > 1 ? `${n.completedItems + 1} / ${n.itemCount}` : "",
				n.downloaded && n.total ? `${n.downloaded} / ${n.total}` : n.downloaded,
				n.speed,
				n.eta ? Q("remaining", { eta: n.eta }) : ""
			].filter(Boolean).join(" · ");
			d(`${n.title || Q("downloading")} · ${e.toFixed(0)}%${t ? ` · ${t}` : ""}`);
		} else n.state === "stopping" ? d(Q("downloadStopping")) : n.state === "stopped" ? d(Q("downloadStopped")) : n.state === "completed" ? d(n.itemCount > 1 ? Q("completedItems", { count: n.itemCount }) : Q("completedValue", { value: n.outputPath || n.title || Q("downloadComplete") })) : n.state === "failed" && d(n.message || Q("downloadFailed"), !0, n.helpUrl);
	}
	function E(e, t) {
		if (t.value === "playlist") return "fullPlaylist";
		try {
			let t = new URL(e).hostname.toLowerCase().replace(/^www\./, "");
			if (t === "youtube.com" || t.endsWith(".youtube.com") || t === "youtu.be") return "currentVideo";
		} catch {}
		return "currentPage";
	}
	async function D(a) {
		let s = ++i, l = a.trim();
		c({
			recognized: null,
			recognitionPending: !0,
			analysis: null,
			unifiedAnalysis: null,
			analysisStorageScope: null,
			analysisByBackend: {
				y: null,
				g: null
			},
			analysisErrors: {
				y: "",
				g: ""
			},
			selectionsByBackend: {
				y: /* @__PURE__ */ new Set(),
				g: /* @__PURE__ */ new Set()
			},
			knownCountsByBackend: {
				y: 0,
				g: 0
			},
			choices: {},
			galleryModes: {},
			galleryRanges: {},
			sourceUrl: l,
			sourceSiteName: Q("recognizing"),
			recognitionText: Q("recognizing"),
			recognitionVisible: !0,
			analysisView: "idle"
		});
		try {
			Ne(l);
			let n = Lt(l), r = new URL(l).hostname.toLowerCase(), i = r.startsWith("www.") ? r.slice(4) : r, a = String(t(e).sourcePageSnapshot?.siteName || "").trim();
			c({
				sourceSiteName: a || i || Q("genericDownload"),
				playlistScope: n.value,
				playlistSelectable: n.selectable,
				scopeLabel: Q(E(l, n))
			});
		} catch (e) {
			c({
				recognized: null,
				recognitionPending: !1,
				sourceSiteName: Q("unavailable"),
				recognitionText: e.message,
				recognitionVisible: !0
			});
			return;
		}
		o ? c({
			recognitionPending: !1,
			recognitionText: o,
			recognitionVisible: !0
		}) : n.postMessage({
			id: s,
			url: l,
			indexUrl: r
		}), await w(s);
	}
	let O = async ({ data: n }) => {
		if (s || n.id !== i) return;
		if (n.error) {
			c({
				recognized: null,
				recognitionPending: !1,
				recognitionText: n.error,
				recognitionVisible: !0
			});
			return;
		}
		let r = lt(n.result, t(e).sourceUrl), a = String(r.name || "").trim(), o = t(e), l = String(o.sourcePageSnapshot?.siteName || "").trim(), u = o.unifiedAnalysis?.["yt-dlp"]?.info?.playlistRequired ? {
			value: "playlist",
			selectable: !1
		} : Lt(o.sourceUrl, r.y?.sourceScope), d = "";
		try {
			d = new URL(o.sourceUrl).hostname.toLowerCase().replace(/^www\./, "");
		} catch {}
		let f = r.kind === "known" ? {
			youtube: "YouTube",
			reddit: "Reddit",
			twitter: "X / Twitter"
		}[a.toLowerCase()] || a || Q("supportedSite") : l || d || Q("genericDownload");
		c({
			recognized: r,
			playlistScope: u.value,
			playlistSelectable: u.selectable,
			scopeLabel: Q(E(o.sourceUrl, u)),
			recognitionPending: !1,
			sourceSiteName: f,
			recognitionText: r.kind === "known" ? "" : Q("generic"),
			recognitionVisible: r.kind !== "known"
		}), u.value !== o.playlistScope && !o.unifiedAnalysis && (c({ analysisStorageScope: u.value }), await w(n.id));
	};
	function k(n = { state: "idle" }) {
		let r = t(e);
		(n.revision || 0) < (r.browserDownloadTask.revision || 0) || (c({
			browserDownloadTask: n,
			downloadRunning: ["running", "stopping"].includes(n.state) || ["running", "stopping"].includes(r.currentTask.state)
		}), n.state === "failed" && d(n.message || Q("downloadFailed"), !0));
	}
	let A = (e) => {
		e?.type === "YT_DLP_GUI_TASK_EVENT" ? T(e.task) : e?.type === "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT" ? k(e.task) : e?.type === hn && e.key === p("analysis") && S(e.response);
	}, j = (e, t) => {
		t === "local" && (e.v2DownloadDirectory || e.playlistItemLimit || e.galleryDownloadMode || e.analysisToolPreferences || e.analysisToolDetection || e.albumWheelMode) && M();
	};
	async function M() {
		let e = await chrome.storage.local.get([
			"v2DownloadDirectory",
			"playlistItemLimit",
			nt,
			an,
			on,
			le
		]);
		c({
			playlistItemLimit: _n(e.playlistItemLimit),
			outputDirectory: e.v2DownloadDirectory || "",
			galleryDownloadMode: it(e[nt]),
			analysisTools: sn(e[an]),
			albumWheelMode: me(e[le]),
			toolDetection: e.analysisToolDetection || null,
			preferencesLoaded: !0
		});
	}
	async function N(n) {
		let r = t(e);
		if (!r.preferencesLoaded || r.albumPreferenceSaving) return;
		let i = me(n);
		c({
			albumWheelMode: i,
			albumPreferenceSaving: !0,
			albumSettingsMessage: ""
		});
		try {
			await chrome.storage.local.set({ [le]: i });
		} catch (e) {
			c({
				albumWheelMode: r.albumWheelMode,
				albumSettingsMessage: Q("albumSettingsFailed", { message: e.message })
			});
		} finally {
			c({ albumPreferenceSaving: !1 });
		}
	}
	async function P(n, r) {
		let i = t(e);
		if (!["y", "g"].includes(n) || !i.preferencesLoaded || i.busy || i.analysisRunning || i.downloadRunning || i.toolDetectionRunning || i.toolPreferenceSaving) return;
		let a = {
			...i.analysisTools,
			[n]: !!r
		};
		c({
			analysisTools: a,
			toolPreferenceSaving: !0
		});
		try {
			await chrome.storage.local.set({ [an]: a }), c({
				analysisTools: a,
				toolSettingsMessage: "",
				toolSettingsError: !1
			});
		} catch (e) {
			c({
				analysisTools: i.analysisTools,
				toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
				toolSettingsError: !0
			});
		} finally {
			c({ toolPreferenceSaving: !1 });
		}
	}
	async function ee() {
		let n = t(e);
		if (!(!n.preferencesLoaded || n.busy || n.analysisRunning || n.downloadRunning || n.toolDetectionRunning || n.toolPreferenceSaving)) {
			c({
				toolDetectionRunning: !0,
				toolSettingsMessage: "",
				toolSettingsError: !1
			});
			try {
				let e = ln((await bn({ action: "status" })).data), t = await chrome.storage.local.get(an);
				await chrome.storage.local.set({
					[on]: e,
					...t.analysisToolPreferences == null ? { [an]: un(e) } : {}
				}), await M(), c({ toolSettingsMessage: e.g == null ? Q("toolDetectionLegacy") : Q("toolDetectionDone") });
			} catch (e) {
				c({
					toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
					toolSettingsError: !0
				});
			} finally {
				c({ toolDetectionRunning: !1 });
			}
		}
	}
	function F(n, r = t(e)) {
		return it(r.galleryModes[n.key] ?? r.galleryDownloadMode);
	}
	async function I(n, r) {
		let i = t(e);
		if (i.busy || i.downloadRunning || i.analysisRunning) return;
		let a = {
			...i.galleryRanges,
			[n]: je(r)
		};
		c({ galleryRanges: a });
		try {
			await chrome.storage.session.set({ [p("galleryRanges", i)]: a });
		} catch (e) {
			c({ galleryRanges: i.galleryRanges }), d(e.message, !0);
		}
	}
	function te(e, t) {
		let n = Ee([e], t.sourceSiteName, t.sourceUrl);
		return n.timeline &&= {
			...n.timeline,
			range: ke(e, t),
			sourceTabId: t.sourceTabId
		}, n;
	}
	async function ne(n, r) {
		let i = t(e);
		if (!De(i.analysisByBackend.g?.items, i.sourceUrl).find((e) => e.key === r) || i.downloadRunning || i.analysisRunning || i.busy) return;
		let a = it(n), o = { ...i.galleryModes };
		for (let e of De(i.analysisByBackend.g?.items, i.sourceUrl)) o[e.key] = F(e, i);
		o[r] = a, c({
			galleryDownloadMode: a,
			galleryModes: o
		});
		try {
			await Promise.all([chrome.storage.local.set({ [nt]: a }), chrome.storage.session.set({ [p("galleryModes", i)]: o })]);
		} catch (e) {
			d(Q("galleryDownloadChoiceSaveFailed", { message: e.message }), !0);
		}
	}
	async function L() {
		await Promise.all([chrome.runtime.sendMessage({ type: "YT_DLP_GUI_TASK_STATUS" }).then((e) => {
			e?.ok && T(e.data.task);
		}), chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS" }).then((e) => {
			e?.ok && k(e.task);
		})]);
	}
	async function R(n = null) {
		let r = t(e), o = i;
		if (!r.preferencesLoaded || r.toolDetectionRunning || r.toolPreferenceSaving || r.busy || r.analysisRunning || r.downloadRunning || r.recognitionPending || !r.recognized || n != null && (!["y", "g"].includes(n) || !r.analysisErrors[n])) return;
		let l = n ? [n] : cn(r.analysisTools);
		if (!l.length) {
			d(Q("selectAnalysisTool"), !0);
			return;
		}
		if (!await Pe([new URL(r.sourceUrl).origin + "/*"])) {
			d(Q("permissionRequired"), !0);
			return;
		}
		if (s || o !== i) return;
		let u = t(e);
		if (u.busy || u.analysisRunning || u.downloadRunning || u.recognitionPending || u.recognized !== r.recognized || u.playlistScope !== r.playlistScope || n && u.unifiedAnalysis !== r.unifiedAnalysis) return;
		let p = n ? r.analysisStorageScope ?? r.playlistScope : r.playlistScope;
		a += 1;
		let m = ut(l, r.playlistItemLimit), h = n ? {
			...r.analysisByBackend,
			[n]: m[n]
		} : m;
		c({
			busy: !0,
			analysisStorageScope: p,
			unifiedAnalysis: n ? r.unifiedAnalysis : null,
			analysis: h.y,
			analysisByBackend: h,
			analysisRunning: !0,
			analysisErrors: n ? {
				...r.analysisErrors,
				[n]: ""
			} : {
				y: "",
				g: ""
			},
			selectionsByBackend: n ? {
				...r.selectionsByBackend,
				[n]: /* @__PURE__ */ new Set()
			} : {
				y: /* @__PURE__ */ new Set(),
				g: /* @__PURE__ */ new Set()
			},
			knownCountsByBackend: n ? {
				...r.knownCountsByBackend,
				[n]: 0
			} : {
				y: 0,
				g: 0
			},
			analysisView: "loading",
			analysisPhase: "preparing"
		}), d();
		try {
			let a = await bn({
				action: "analyzeIndexedSources",
				analysisTools: l,
				...n ? {
					retryBackend: n,
					retryStartedAt: r.unifiedAnalysis?.request?.startedAt
				} : {},
				url: r.sourceUrl,
				playlistScope: p,
				itemLimit: r.playlistItemLimit,
				sourceTabId: r.sourceTabId
			});
			!s && o === i && r.sourceUrl === t(e).sourceUrl && S(a.data);
		} catch (a) {
			if (!s && o === i && r.sourceUrl === t(e).sourceUrl) {
				if (n) {
					let { switchTo: r, ...i } = ft(t(e), n, a.message);
					c(i);
				} else f(a.message, a.helpUrl);
			}
		} finally {
			!s && o === i && r.sourceUrl === t(e).sourceUrl && c({ busy: !1 });
		}
	}
	async function z() {
		let n = t(e);
		if (!n.busy && n.analysisRunning) {
			c({ busy: !0 });
			try {
				try {
					S((await bn({
						action: "cancelAnalysis",
						url: n.sourceUrl,
						playlistScope: n.analysisStorageScope ?? n.playlistScope,
						sourceTabId: n.sourceTabId
					})).data);
				} catch (e) {
					f(e.message, e.helpUrl);
				}
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function re() {
		let n = t(e);
		if (n.busy || n.downloadRunning || n.analysisRunning) return;
		let r = tn(n);
		if (r.length) try {
			let e = r.filter((e) => e.backend === "g").map((e) => ({
				group: e.item,
				mode: F(e.item, n),
				key: e.key,
				index: e.index
			})), t = e.filter(({ mode: e }) => !ot(e)), i = e.filter(({ mode: e }) => ot(e)), a = n.analysisByBackend.g?.host?.capabilities || [];
			if (e.some(({ group: e }) => e.sourceScope === "timeline") && !a.includes("gallery.timeline.v1")) {
				d(Q("galleryTimelineUpgradeRequired"), !0);
				return;
			}
			if (t.length && !a.includes("download.gallery-post.v1")) {
				d(Q("nativeGalleryDownloadUpgradeRequired"), !0);
				return;
			}
			let o = t.flatMap(({ group: e, key: t, index: r }) => ct([{
				...e,
				index: r
			}], n).map((e) => ({
				...e,
				sourceItemKey: t,
				sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
			})));
			if (o.length !== t.length) {
				d(Q("galleryDownloadUrlUnavailable"), !0);
				return;
			}
			let s = r.filter((e) => e.backend === "y").map((e) => ({
				...Rt(e.item, h(e.item, n.choices[e.index])),
				sourcePageUrl: n.sourceUrl,
				sourceTabId: n.sourceTabId,
				sourceItemIndex: e.index,
				sourceItemKey: e.key,
				sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
			})), l = [...s, ...o];
			if (l.length > 100) {
				d(Q("downloadListInvalid"), !0);
				return;
			}
			let u = i.map(({ group: e }) => e), f = [.../* @__PURE__ */ new Set([...st(u), ...s.map((e) => `${new URL(e.url).origin}/*`)])];
			if (!await Pe(f)) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let p = (e) => te(e, n);
			c({ busy: !0 });
			try {
				if (i.length) {
					let e = await chrome.runtime.sendMessage({
						type: "YT_DLP_GUI_BROWSER_DOWNLOAD_START",
						jobs: i.map(({ group: e, mode: t, key: n }) => ({
							gallery: p(e),
							mode: t,
							key: n
						})),
						sourceTabId: n.sourceTabId,
						sourcePageUrl: n.sourceUrl,
						sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
					});
					if (!e?.ok) throw Error(e?.message || Q("browserDownloadUnavailable"));
					k(e.task);
				}
				l.length && T((await bn({
					action: "downloadBatch",
					requests: l
				})).data.task);
			} catch (e) {
				d(e.message || Q("browserDownloadUnavailable"), !0, e.helpUrl);
			} finally {
				c({ busy: !1 });
			}
		} catch (e) {
			d(e.message, !0, e.helpUrl);
		}
	}
	async function B(n) {
		let r = t(e), i = De(r.analysisByBackend.g?.items, r.sourceUrl)[n];
		if (i) try {
			if (i.sourceScope === "timeline" && !r.analysisByBackend.g?.host?.capabilities?.includes("gallery.timeline.v1")) throw Error(Q("galleryTimelineUpgradeRequired"));
			if (!await Pe(st([i]))) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: te(i, r)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			d(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function ie() {
		let n = t(e), r = De(n.analysisByBackend.g?.items, n.sourceUrl);
		if (!(r.length < 2 || n.busy || n.analysisRunning)) try {
			if (!await Pe(st(r))) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: Ee(r, n.sourceSiteName, n.sourceUrl)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			d(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function V() {
		let n = t(e);
		if (!n.busy && n.downloadRunning && n.currentTask?.state !== "stopping") {
			c({ busy: !0 });
			try {
				if (["running", "stopping"].includes(n.browserDownloadTask.state)) {
					let e = await chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STOP" });
					if (!e?.ok) throw Error(e?.message || Q("downloadStopFailed"));
					k(e.task);
				}
				["running", "stopping"].includes(n.currentTask.state) && T((await bn({ action: "cancelDownload" })).data.task);
			} catch (e) {
				d(Q("downloadStopFailed", { message: e.message }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function H(n) {
		let r = t(e);
		r.busy || r.analysisRunning || r.downloadRunning || r.playlistScope === n || (c({
			playlistScope: n,
			analysisStorageScope: n,
			analysis: null,
			unifiedAnalysis: null,
			analysisByBackend: {
				y: null,
				g: null
			},
			analysisErrors: {
				y: "",
				g: ""
			},
			choices: {},
			galleryModes: {},
			selectionsByBackend: {
				y: /* @__PURE__ */ new Set(),
				g: /* @__PURE__ */ new Set()
			},
			galleryRanges: {},
			knownCountsByBackend: {
				y: 0,
				g: 0
			},
			analysisView: "idle"
		}), d(), await w());
	}
	async function oe(e) {
		let t = _n(e);
		c({ playlistItemLimit: t }), await chrome.storage.local.set({ playlistItemLimit: t });
	}
	function se(n, r) {
		let i = t(e), a = new Set(i.selectionsByBackend.y);
		r ? a.add(n) : a.delete(n), c({ selectionsByBackend: {
			...i.selectionsByBackend,
			y: new Set(a)
		} }), chrome.storage.session.set({ [p("selection")]: [...a].sort((e, t) => e - t) });
	}
	function ce(n) {
		let r = g(n);
		r && _({
			...t(e).choices,
			[n]: r
		});
	}
	async function U(n) {
		let r = t(e);
		if (!(r.busy || r.analysisRunning || r.downloadRunning || r.cookieSaveRunning)) {
			c({
				cookieSaveRunning: !0,
				cookieSaveMessage: "",
				cookieSaveError: !1
			});
			try {
				let e = await mn(n);
				if (!e) {
					c({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let t = await we(e);
				if (!await Pe(t)) {
					c({
						cookieSaveMessage: Q("permissionRequired"),
						cookieSaveError: !0
					});
					return;
				}
				let r = await mn(n);
				if (!r) {
					c({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let i = await bn({
					action: "saveBrowserCookies",
					url: r,
					sourceTabId: n.tabId
				});
				c({
					cookieSaveMessage: Q(i.data?.autoUpdateEnabled === !0 ? "cookieSaveSuccess" : "cookieSaveAutoUpdateUnavailable"),
					cookieSaveError: i.data?.autoUpdateEnabled !== !0
				});
			} catch (e) {
				c({
					cookieSaveMessage: e.message || Q("cookieSaveFailed"),
					cookieSaveError: !0
				});
			} finally {
				c({ cookieSaveRunning: !1 });
			}
		}
	}
	async function W() {
		let n = t(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning)) {
			c({ busy: !0 });
			try {
				await bn({ action: "chooseDirectory" }), await M();
			} catch (e) {
				d(e.message, !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function ue() {
		let n = t(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning || !n.outputDirectory)) {
			c({ busy: !0 });
			try {
				await bn({ action: "openDirectory" });
			} catch (e) {
				d(Q("openFolderFailed", { message: e.message }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	function de() {
		s = !0, i += 1, l.destroy(), n?.terminate(), chrome.runtime.onMessage.removeListener(A), chrome.storage.onChanged.removeListener(j);
	}
	function G() {
		return document.documentElement.lang = chrome.i18n.getUILanguage?.() || "en", chrome.storage.onChanged.addListener(j), M().catch((e) => c({
			toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
			toolSettingsError: !0
		}));
	}
	async function fe() {
		n = new Worker(chrome.runtime.getURL("build/matcher-worker.js"), { type: "module" }), n.onerror = u, n.onmessage = O, chrome.runtime.onMessage.addListener(A), await Promise.all([
			G(),
			l.start(),
			L()
		]);
	}
	return {
		subscribe: e.subscribe,
		init: fe,
		initOptions: G,
		destroy: de,
		analyze: R,
		retryAnalysis: (e) => R(e),
		stopAnalysis: z,
		setGalleryDownloadMode: ne,
		setGalleryRange: I,
		galleryModeForGroup: F,
		toggleGalleryGroup: b,
		downloadSelected: re,
		openGalleryAlbum: B,
		openGalleryAlbumAll: ie,
		stopDownload: V,
		setPlaylistScope: H,
		setPlaylistItemLimit: oe,
		toggleSelection: se,
		prepareDetail: ce,
		setChoice: v,
		chooseDirectory: W,
		openDirectory: ue,
		saveSiteCookies: U,
		setAnalysisTool: P,
		setAlbumWheelMode: N,
		detectAnalysisTools: ee,
		storedDownloadChoice: h,
		downloadChoiceAvailable: y
	};
}
// src/popup/popup-runtime.js
var $ = xn();
// src/shared/format-display.js
function Sn(e) {
	let t = String(e || "").trim().toLowerCase();
	return t ? /^(av01|av1)/.test(t) ? "AV1" : /^(avc|h\.264|h264)/.test(t) ? "H.264" : /^(hev|hvc|h\.265|h265)/.test(t) ? "H.265" : /^(vp09|vp9)/.test(t) ? "VP9" : /^(vp08|vp8)/.test(t) ? "VP8" : /^(mp4a|aac)/.test(t) ? "AAC" : t.startsWith("opus") ? "Opus" : t.startsWith("vorbis") ? "Vorbis" : t.startsWith("mp3") ? "MP3" : t.split(".")[0].toUpperCase() : "";
}
function Cn(e) {
	let t = Number(e) / 1e3;
	return !Number.isFinite(t) || t <= 0 ? "" : `${Number.isInteger(t) ? t.toFixed(0) : t.toFixed(1)} kHz`;
}
function wn(e) {
	let t = String(e ?? "").trim();
	if (!t) return "";
	let n;
	if (t.includes(":")) {
		let e = t.split(":").map((e) => Number(e.trim()));
		if (e.length < 2 || e.length > 3 || e.some((e) => !Number.isInteger(e) || e < 0)) return t;
		n = e.reduce((e, t) => e * 60 + t, 0);
	} else {
		let e = Number(t);
		if (!Number.isFinite(e) || e < 0) return t;
		n = Math.round(e);
	}
	let r = Math.floor(n / 3600), i = Math.floor(n % 3600 / 60), a = n % 60;
	return r > 0 ? `${r}:${String(i).padStart(2, "0")}:${String(a).padStart(2, "0")}` : `${String(i).padStart(2, "0")}:${String(a).padStart(2, "0")}`;
}
function Tn(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? `${Math.round(t)} kbps` : "";
}
function En(e, t = !1) {
	let n = Number(e);
	if (!Number.isFinite(n) || n <= 0) return "";
	let r = n >= 0x40000000 ? `${(n / 0x40000000).toFixed(1)} GB` : `${(n / 1048576).toFixed(n >= 0x6400000 ? 0 : 1)} MB`;
	return t ? Q("approximate", { value: r }) : r;
}
function Dn(e, t) {
	if (!e) return Q("noFormats");
	if (t) return [
		e.kind === "muxed" ? "V+A" : "",
		String(e.language || "").trim(),
		Cn(e.sampleRate),
		Sn(e.audioCodec || e.codec),
		Tn(e.bitrate),
		En(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
	let n = [Sn(e.codec), e.kind === "muxed" ? Sn(e.audioCodec) : ""].filter(Boolean).join(" + ");
	return [
		e.kind === "muxed" ? "V+A" : "",
		e.resolution,
		e.fps ? `${e.fps} fps` : "",
		n,
		En(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
}
// src/popup/popup-view-model.js
function On(e) {
	let t = {
		preparing: "analysisPrepareBrowser",
		connectingHost: "analysisConnectHost",
		validatingHost: "analysisValidateTools",
		startingYtDlp: "analysisLaunchYtDlp",
		startingGalleryDl: "analysisLaunchGalleryDl",
		readingMedia: "analysisReadMedia",
		readingPlaylist: "analysisReadPlaylist"
	}[e.analysisPhase] || "analysisPrepareBrowser";
	return e.analysisPhase === "readingPlaylist" ? `${Q(t)} · ${Q("analysisPlaylistLimitDetail", { count: e.playlistItemLimit })}` : Q(t);
}
function kn(e) {
	let t = Object.values(e.analysisByBackend).find((e) => e?.analyzing) || e.analysisByBackend.y || e.analysisByBackend.g;
	if (!t) return "";
	if (t.backend === "g") return t.stopped ? Q("stoppedCount", { count: t.items.length }) : t.items.length ? Q("galleryMediaCount", { count: t.items.length }) : "";
	let n = t.itemLimit || e.playlistItemLimit || 32;
	return t.analyzing ? Q("analyzedCount", {
		count: t.items.length,
		limit: n
	}) : t.stopped ? Q("stoppedCount", { count: t.items.length }) : t.truncated ? Q("showFirstItems", { count: n }) : t.items.length > 1 ? Q("mediaCountLimit", {
		count: t.items.length,
		limit: n
	}) : "";
}
function An(e) {
	let t = e.sourcePageSnapshot;
	if (!t) return "";
	let n = Number(t.mediaWidth), r = Number(t.mediaHeight), i = Number.isFinite(n) && n > 0 && Number.isFinite(r) && r > 0 ? `${Math.round(n)}×${Math.round(r)}` : "";
	return [t.creator, i].filter(Boolean).join(" · ");
}
function jn(e, t, n) {
	let r = n(e, t), i = e.formats || [], a = i.find((e) => e.id === r.videoFormatId), o = i.find((e) => e.id === r.audioFormatId), s = Ft(e, r).toUpperCase();
	if (r.contentKind === "audio") return {
		stream: [
			String(o?.language || "").trim(),
			Cn(o?.sampleRate),
			Sn(o?.audioCodec || o?.codec)
		].filter(Boolean).join(" · ") || Q("audioSummary"),
		container: s,
		size: En(o?.filesize, o?.filesizeApproximate)
	};
	let c = a?.kind === "muxed" ? a : o, l = [a?.resolution, Sn(a?.codec)].filter(Boolean).join(" · "), u = [
		String(c?.language || "").trim(),
		Cn(c?.sampleRate),
		Sn(c?.audioCodec || (c?.kind === "audio" ? c?.codec : ""))
	].filter(Boolean).join(" · "), d = u ? `${l} + ${u}` : `${l} · ${kt(e) === "absent" ? Q("noAudio") : Q("audioUnknown")}`, f = a?.kind !== "muxed" && o;
	return {
		stream: d,
		container: s,
		size: En(a?.filesize && (!f || o?.filesize) ? a.filesize + (f ? o.filesize : 0) : 0, !!(a?.filesizeApproximate || f && o?.filesizeApproximate))
	};
}
function Mn(e, t) {
	let n = e.analysis?.items?.[t];
	if (!n) return null;
	let r = e.choices[t] || {}, i = r.contentKind || "video", a = Ct(n, "video"), o = i === "audio" ? Ct(n, "audio") : Ct(n, "audio").filter((e) => e.kind === "audio"), s = a.find((e) => e.id === r.videoFormat), c = o.find((e) => e.id === r.audioFormat), l = {
		contentKind: i,
		videoFormatId: r.videoFormat || "",
		audioFormatId: r.audioFormat || "",
		outputFormat: r.outputFormat || ""
	}, u = mt(r), d = _t(n, r);
	return {
		item: n,
		choice: r,
		contentKinds: Tt(n),
		videoFormats: a,
		audioFormats: o,
		selectedVideo: s,
		selectedAudio: c,
		showAudioFormat: At(i, o, s),
		outputs: Pt(n, l),
		subtitles: Et(n),
		timeRange: u,
		timeRangeSummary: u ? `${gt(u.startSeconds)}–${gt(u.endSeconds)}` : Q("fullVideo"),
		chapterIndices: d,
		chapterRangeSummary: d.length ? Q("selectedChapters", { count: d.length }) : Q("fullVideo"),
		videoSummary: Dn(s, !1),
		audioSummary: Dn(c, !0)
	};
}
function Nn(e, t, n) {
	let r = Mn(e, t);
	if (!r) return [];
	let i = n(r.item, r.choice), a = e.analysis?.host, o = [], s = (e, t) => Q(`${e}${t === "embed" ? "Embed" : t === "download" ? "Download" : "Off"}`);
	if (["download", "embed"].includes(i.thumbnailMode) && Oe(a, "postprocess.thumbnail-mode.v1") && o.push({
		label: Q("thumbnailMode"),
		value: s("thumbnail", i.thumbnailMode)
	}), i.contentKind === "video" && r.subtitles.length && ["download", "embed"].includes(i.subtitleMode)) {
		let e = r.subtitles.find((e) => e.language === i.subtitleLanguage);
		o.push({
			label: Q("subtitles"),
			value: `${e?.label || i.subtitleLanguage} · ${s("subtitle", i.subtitleMode)}`
		});
	}
	return r.item.chapterCount > 0 && ["download", "embed"].includes(i.chapterMode) && Oe(a, "postprocess.chapter-mode.v1") && o.push({
		label: Q("chapterMode"),
		value: s("chapter", i.chapterMode)
	}), (i.chapterIndices?.length || r.timeRange) && o.push({
		label: Q("downloadRange"),
		value: i.chapterIndices?.length ? r.chapterRangeSummary : r.timeRangeSummary
	}), o;
}
function Pn(e, t, n = `y:${t}`) {
	let r = e.browserDownloadTask, i = n.startsWith("g:") && r && (n === r.currentSourceItemKey || r.completedSourceItemKeys?.includes(n)) ? r : e.currentTask;
	if (!(Number.isInteger(i.sourceTabId) ? i.sourceTabId === e.sourceTabId : i.sourcePageUrl === e.sourceUrl) || i.sourceAnalysisStartedAt && i.sourceAnalysisStartedAt !== e.unifiedAnalysis?.request?.startedAt) return null;
	let a = ["running", "stopping"].includes(i.state);
	if (new Set(i.completedSourceItemKeys || []).has(n)) return {
		state: "completed",
		percent: 100,
		label: Q("completed")
	};
	if (n === i.currentSourceItemKey && (a || ["failed", "stopped"].includes(i.state))) {
		let e = Math.max(0, Math.min(100, Number(i.itemPercent) || 0)), t = i.state === "failed" ? Q("downloadFailed") : i.state === "stopped" ? Q("downloadStopped") : i.state === "stopping" ? Q("stopping") : [
			`${e.toFixed(0)}%`,
			i.speed,
			i.eta ? Q("remaining", { eta: i.eta }) : ""
		].filter(Boolean).join(" · ");
		return {
			state: i.state,
			percent: e,
			label: t
		};
	}
	return null;
}
// src/popup/components/SourcePreview.svelte
var Fn = L("<img class=\"blur-cover svelte-147hc70\" alt=\"\" aria-hidden=\"true\"/>"), In = L("<!> <img class=\"foreground svelte-147hc70\" alt=\"\"/>", 1), Ln = L("<img class=\"fallback-icon svelte-147hc70\" alt=\"\"/>"), Rn = L("<span class=\"fallback-glyph svelte-147hc70\" aria-hidden=\"true\">▧</span>"), zn = L("<div><!></div>");
function Bn(e, t) {
	w(t, !1);
	let n = Z(), r = s(t, "sources", 24, () => []), i = s(t, "siteIcon", 8, ""), a = Z(0), c = Z(!1), l = Z(!1), u = Z("");
	function d() {
		Y(l, !1), Y(a, I(a) + 1);
	}
	z(() => K(r()), () => {
		Y(n, [...new Set(r().filter((e) => typeof e == "string" && e))]);
	}), z(() => (I(n), I(u)), () => {
		I(n).join("\n") !== I(u) && (Y(u, I(n).join("\n")), Y(a, 0), Y(l, !1), Y(c, !1));
	}), fe(), m();
	var f = zn();
	let h;
	var g = V(f), _ = (e) => {
		var t = In(), r = B(t), i = (e) => {
			var t = Fn();
			U(() => p(t, "src", (I(n), I(a), q(() => I(n)[I(a)])))), y(e, t);
		};
		O(r, (e) => {
			I(l) && e(i);
		});
		var o = J(r, 2);
		U(() => p(o, "src", (I(n), I(a), q(() => I(n)[I(a)])))), N("load", o, () => {
			Y(l, !0);
		}), N("error", o, d), de(o), y(e, t);
	}, v = (e) => {
		var t = Ln();
		U(() => p(t, "src", i())), N("error", t, () => {
			Y(c, !0);
		}), de(t), y(e, t);
	}, b = (e) => {
		var t = Rn();
		y(e, t);
	};
	O(g, (e) => {
		I(a), I(n), q(() => I(a) < I(n).length) ? e(_) : i() && !I(c) ? e(v, 1) : e(b, -1);
	}), o(f), U(() => h = T(f, 1, "source-cover svelte-147hc70", null, h, { loaded: I(l) })), y(e, f), xe();
}
// ../assets/icons/Check.svg?raw
var Vn = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Check\">\n  <path d=\"M9,16.17L4.83,12L3.41,13.41L9,19L21,7L19.59,5.59L9,16.17Z\" fill=\"currentColor\"/>\n</svg>\n", Hn = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Close\">\n  <path d=\"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z\" fill=\"currentColor\"/>\n</svg>\n", Un = ve("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14 3h7v7M21 3L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5\"></path></svg>"), Wn = ve("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4z\"></path></svg>"), Gn = L("<span class=\"action-icon svelte-jns3ii\" aria-hidden=\"true\"><!></span>");
function Kn(t, n) {
	w(n, !1);
	let r = s(n, "name", 8, "next");
	m();
	var i = Gn(), a = V(i), c = (e) => {
		var t = Un();
		y(e, t);
	}, l = (t) => {
		var n = e(), i = B(n);
		u(i, () => (K(r()), K(Vn), K(Hn), q(() => (r() === "check" ? Vn : Hn).replace(/<\?xml[^?]*\?>\s*/, "")))), y(t, n);
	}, d = (e) => {
		var t = Wn();
		y(e, t);
	};
	O(a, (e) => {
		r() === "external" ? e(c) : r() === "check" || r() === "close" ? e(l, 1) : e(d, -1);
	}), o(i), y(t, i), xe();
}
// src/popup/components/ResultCard.svelte
var qn = L("<label class=\"result-select-toggle\"><input type=\"checkbox\"/> <!></label>"), Jn = L("<span class=\"cover-status\">✓</span>"), Yn = L("<span class=\"cover-count\"> </span>"), Xn = L("<span class=\"result-title-icon\"><img class=\"site-icon\" alt=\"\"/></span>"), Zn = L("<span class=\"result-format-summary\"> </span>"), Qn = L("<span class=\"result-date\"> </span><span class=\"result-format-summary\"> </span> <!>", 1), $n = L("<div class=\"result-media-row\"><span class=\"result-media-label\"> </span><span> </span><span class=\"result-output\"> </span></div>"), er = L("<!> <!>", 1), tr = L("<span><!><span class=\"result-title-text\"> </span></span> <div><!></div>", 1), nr = L("<div class=\"result-album-actions\"><button class=\"result-album-button\"><span> </span><!></button></div>"), rr = L("<div><dt> </dt><dd> </dd></div>"), ir = L("<dl class=\"result-options\"></dl>"), ar = L("<progress max=\"100\"></progress>"), or = L("<div class=\"result-task\" role=\"status\"> </div> <!>", 1), sr = L("<article class=\"result-card\"><div class=\"result-cover\"><div class=\"result-preview\"><!> <!> <!> <!></div> <span> </span></div> <div class=\"result-content\"><!> <!> <!> <!></div></article>");
function cr(e, t) {
	w(t, !1);
	let n = Z(), r = Z(), i = Z(), a = Z(), c = Z(), l = Z(), u = Z(), h = Z(), g = Z(), _ = Z(), v = Z(), x = Z(), C = Z(), E = Z(), D = Z(), A = Z(), M = Z(), N = s(t, "result", 8), P = s(t, "state", 8), ee = s(t, "count", 8);
	function F(e) {
		I(r) ? $.toggleGalleryGroup(N().index, e.currentTarget.checked) : $.toggleSelection(N().index, e.currentTarget.checked);
	}
	function te() {
		I(r) || $.prepareDetail(N().index);
	}
	z(() => K(N()), () => {
		Y(n, N().item);
	}), z(() => K(N()), () => {
		Y(r, N().backend === "g");
	}), z(() => K(P()), () => {
		Y(i, P().busy || P().analysisRunning || P().downloadRunning);
	}), z(() => (K(P()), K(N())), () => {
		Y(a, Pn(P(), N().index, N().key));
	}), z(() => (I(r), I(n), K(P()), K(N()), $), () => {
		Y(c, I(r) ? null : jn(I(n), P().choices[N().index] || {}, $.storedDownloadChoice));
	}), z(() => (I(r), I(n), K(P()), K(N())), () => {
		Y(l, I(r) ? null : $.storedDownloadChoice(I(n), P().choices[N().index] || {}));
	}), z(() => (I(r), K(P()), K(N()), $), () => {
		Y(u, I(r) ? [] : Nn(P(), N().index, $.storedDownloadChoice));
	}), z(() => (K(P()), K(N()), K(ee())), () => {
		Y(h, en(P(), N(), ee()));
	}), z(() => (I(n), I(l)), () => {
		Y(g, I(n).formats?.find((e) => e.id === I(l)?.videoFormatId));
	}), z(() => (I(n), I(l)), () => {
		Y(_, I(n).formats?.find((e) => e.id === I(l)?.audioFormatId));
	}), z(() => (I(r), I(l), I(n), I(g)), () => {
		Y(v, !I(r) && At(I(l).contentKind, Ct(I(n), "audio").filter((e) => e.kind === "audio"), I(g)));
	}), z(() => (I(r), I(v), I(l)), () => {
		Y(x, !I(r) && (I(v) || I(l).contentKind === "audio"));
	}), z(() => (I(r), K(N())), () => {
		Y(C, I(r) ? `/gallery/${N().index}/` : `/item/${N().index}/`);
	}), z(() => (I(r), I(n), K(P())), () => {
		Y(E, I(r) ? $.galleryModeForGroup(I(n), P()) : "");
	}), z(() => (I(r), I(E)), () => {
		Y(D, I(r) ? Q(at(I(E))) : "");
	}), z(() => (I(r), I(n), K(P())), () => {
		Y(A, I(r) ? I(n).canonicalTitle || [P().sourceSiteName, I(n).creator && `@${I(n).creator.replace(/^@/, "")}`].filter(Boolean).join(" · ") || I(n).title : I(n).title || I(n).url);
	}), z(() => I(n), () => {
		Y(M, String(I(n).date || "").replace("T", " ").replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, ""));
	}), fe(), m();
	var ne = sr(), L = V(ne), R = V(L), re = V(R);
	{
		let e = S(() => (I(n), q(() => [I(n).thumbnail].filter(Boolean))));
		Bn(re, {
			get sources() {
				return I(e);
			},
			get siteIcon() {
				return K(P()), q(() => P().sourceSiteIconUrl);
			}
		});
	}
	var ae = J(re, 2), oe = (e) => {
		var t = qn(), n = V(t);
		d(n);
		var r = J(n, 2), a = (e) => {
			Kn(e, { name: "check" });
		};
		O(r, (e) => {
			I(h) && e(a);
		}), o(t), U(() => {
			p(n, "aria-label", I(A)), b(n, I(h)), n.disabled = I(i);
		}), H("change", n, F), y(e, t);
	};
	O(ae, (e) => {
		ee() > 1 && e(oe);
	});
	var se = J(ae, 2), ce = (e) => {
		var t = Jn();
		U((e) => p(t, "aria-label", e), [() => (K(Q), q(() => Q("completed")))]), y(e, t);
	};
	O(se, (e) => {
		I(a), q(() => I(a)?.state === "completed") && e(ce);
	});
	var le = J(se, 2), W = (e) => {
		var t = Yn(), i = j(t, !0);
		U((e) => k(i, e), [() => (I(r), K(Q), I(n), K(wn), q(() => I(r) ? Q("galleryMediaCount", { count: I(n).media.length }) : wn(I(n).duration)))]), y(e, t);
	};
	O(le, (e) => {
		I(r), I(n), q(() => I(r) || I(n).duration) && e(W);
	}), o(R);
	var ue = J(R, 2);
	let de;
	var G = j(ue, !0);
	o(L);
	var me = J(L, 2), he = V(me);
	{
		let e = S(() => I(i) ? !0 : void 0), t = S(() => I(i) ? -1 : void 0), a = S(() => (K(Q), I(A), q(() => `${Q("downloadContent")} · ${I(A)}`)));
		ie(he, {
			get href() {
				return I(C);
			},
			class: "result-summary",
			get disabled() {
				return I(e);
			},
			get tabindex() {
				return I(t);
			},
			onClick: te,
			get "aria-label"() {
				return I(a);
			},
			children: (e, t) => {
				var i = tr(), a = B(i);
				let s;
				var u = V(a), d = (e) => {
					var t = Xn(), n = j(t);
					U(() => p(n, "src", (K(P()), q(() => P().sourceSiteIconUrl)))), y(e, t);
				};
				O(u, (e) => {
					K(P()), q(() => P().sourceSiteIconUrl) && e(d);
				});
				var f = J(u), m = j(f, !0);
				o(a);
				var h = J(a, 2);
				let v;
				var b = V(h), S = (e) => {
					var t = Qn(), r = B(t), i = j(r, !0), a = J(r), o = j(a, !0), s = J(a, 2), c = (e) => {
						var t = Zn(), r = j(t, !0);
						U((e) => k(r, e), [() => (K(Te), K(ke), I(n), K(P()), q(() => Te(ke(I(n), P()))))]), y(e, t);
					};
					O(s, (e) => {
						I(n), q(() => I(n).sourceScope === "timeline") && e(c);
					}), U(() => {
						k(i, I(M)), k(o, I(D));
					}), y(e, t);
				}, C = (e) => {
					var t = er(), n = B(t), r = (e) => {
						var t = $n(), n = V(t), r = j(n, !0), i = J(n), a = j(i, !0), s = J(i), l = j(s, !0);
						o(t), U((e, t) => {
							k(r, e), k(a, t), k(l, (I(x), I(c), q(() => I(x) ? "" : I(c).container)));
						}, [() => (K(Q), q(() => Q("summaryVideo"))), () => (K(Dn), I(g), q(() => Dn(I(g), !1)))]), y(e, t);
					};
					O(n, (e) => {
						I(l), q(() => I(l).contentKind !== "audio") && e(r);
					});
					var i = J(n, 2), a = (e) => {
						var t = $n(), n = V(t), r = j(n, !0), i = J(n), a = j(i, !0), s = J(i), l = j(s, !0);
						o(t), U((e, t) => {
							k(r, e), k(a, t), k(l, (I(c), q(() => I(c).container)));
						}, [() => (K(Q), q(() => Q("summaryAudio"))), () => (K(Dn), I(_), q(() => Dn(I(_), !0)))]), y(e, t);
					};
					O(i, (e) => {
						I(x) && e(a);
					}), y(e, t);
				};
				O(b, (e) => {
					I(r) ? e(S) : e(C, -1);
				}), o(h), U((e) => {
					s = T(a, 1, "result-title", null, s, { "has-site-icon": e }), k(m, I(A)), v = T(h, 1, "result-summary-details", null, v, { "result-media-summary": !I(r) });
				}, [() => !!P().sourceSiteIconUrl]), y(e, i);
			},
			$$slots: { default: !0 }
		});
	}
	var ge = J(he, 2), _e = (e) => {
		var t = nr(), n = V(t), r = V(n), a = j(r, !0);
		Kn(J(r), { name: "external" }), o(n), o(t), U((e) => {
			n.disabled = I(i), k(a, e);
		}, [() => (K(Q), q(() => Q("album")))]), H("click", n, () => $.openGalleryAlbum(N().index)), y(e, t);
	};
	O(ge, (e) => {
		I(r) && e(_e);
	});
	var ve = J(ge, 2), ye = (e) => {
		var t = ir();
		f(t, 5, () => I(u), pe, (e, t) => {
			var n = rr(), r = V(n), i = j(r, !0), a = J(r), s = j(a, !0);
			o(n), U(() => {
				k(i, (I(t), q(() => I(t).label))), k(s, (I(t), q(() => I(t).value)));
			}), y(e, n);
		}), o(t), y(e, t);
	};
	O(ve, (e) => {
		I(u), q(() => I(u).length) && e(ye);
	});
	var be = J(ve, 2), Se = (e) => {
		var t = or(), n = B(t), i = j(n, !0), o = J(n, 2), s = (e) => {
			var t = ar();
			U(() => {
				Ce(t, (I(a), q(() => I(a).percent))), p(t, "aria-label", (I(a), q(() => I(a).label)));
			}), y(e, t);
		};
		O(o, (e) => {
			I(r) || e(s);
		}), U((e) => k(i, e), [() => (I(r), I(a), K(Q), q(() => I(r) && I(a).state === "running" ? Q("downloading") : I(a).label))]), y(e, t);
	};
	O(be, (e) => {
		I(a), q(() => I(a) && I(a).state !== "completed") && e(Se);
	}), o(me), o(ne), U(() => {
		p(ne, "aria-label", `${I(r) ? "gallery-dl" : "yt-dlp"} · ${I(A)}`), de = T(ue, 1, "backend-label", null, de, {
			"backend-gallery": I(r),
			"backend-video": !I(r)
		}), k(G, I(r) ? "gallery-dl" : "yt-dlp");
	}), y(e, ne), xe();
}
he(["change", "click"]);
// ../assets/icons/PlayBoxOutline.svg?raw
var lr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlayBoxOutline\"><path fill=\"currentColor\" d=\"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M10,8V16L15,12L10,8Z\"/></svg>\n", ur = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlaylistPlay\"><path fill=\"currentColor\" d=\"M3 10H14V12H3V10M3 6H14V8H3V6M3 14H10V16H3V14M16 13V21L22 17L16 13Z\"/></svg>\n", dr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-label=\"ImageMultipleOutline\">\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <rect x=\"6\" y=\"3\" width=\"15\" height=\"15\" rx=\"2\"/>\n    <path d=\"M3 7v12a2 2 0 0 0 2 2h12M7 16l4-5 3 3 2-2 4 4\"/>\n    <circle cx=\"16.5\" cy=\"7.5\" r=\"1\"/>\n  </g>\n</svg>\n", fr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Multimedia\">\n  <path d=\"M9 13V5C9 3.9 9.9 3 11 3H20C21.1 3 22 3.9 22 5V11H18.57L17.29 9.26C17.23 9.17 17.11 9.17 17.05 9.26L15.06 12C15 12.06 14.88 12.07 14.82 12L13.39 10.25C13.33 10.18 13.22 10.18 13.16 10.25L11.05 12.91C10.97 13 11.04 13.15 11.16 13.15H17.5V15H11C9.89 15 9 14.11 9 13M6 22V21H4V22H2V2H4V3H6V2H8.39C7.54 2.74 7 3.8 7 5V13C7 15.21 8.79 17 11 17H15.7C14.67 17.83 14 19.08 14 20.5C14 21.03 14.11 21.53 14.28 22H6M4 7H6V5H4V7M4 11H6V9H4V11M4 15H6V13H4V15M6 19V17H4V19H6M23 13V15H21V20.5C21 21.88 19.88 23 18.5 23S16 21.88 16 20.5 17.12 18 18.5 18C18.86 18 19.19 18.07 19.5 18.21V13H23Z\" fill=\"currentColor\"/>\n</svg>\n";
// src/shared/source-capabilities.js
function pr(e, t) {
	let n = [], r = e?.y;
	if (r && !r.approximate && r.working !== !1) {
		let e = {
			single: "video",
			playlist: "playlist",
			any: "media"
		}[r.sourceScope];
		e && n.push({
			kind: "video",
			name: e
		});
	}
	return e?.g && t?.g === !0 && n.push({
		kind: "gallery",
		name: "gallery"
	}), n;
}
// src/popup/components/SourceCapabilities.svelte
var mr = L("<span role=\"img\"></span>"), hr = L("<span class=\"source-capabilities\"></span>");
function gr(e, t) {
	w(t, !1);
	let n = Z(), r = s(t, "recognized", 8), i = s(t, "detection", 8), a = {
		video: lr,
		playlist: ur,
		gallery: dr,
		media: fr
	};
	z(() => (K(r()), K(i())), () => {
		Y(n, pr(r(), i()));
	}), fe(), m();
	var c = hr();
	f(c, 5, () => I(n), pe, (e, t) => {
		var n = mr();
		u(n, () => (I(t), q(() => a[I(t).name].replace(/<\?xml[^?]*\?>\s*/, ""))), !0), o(n), U(() => {
			T(n, 1, `source-capability capability-${I(t), q(() => I(t).kind) ?? ""}`), p(n, "aria-label", (I(t), q(() => I(t).kind === "gallery" ? "gallery-dl" : "yt-dlp")));
		}), y(e, n);
	}), o(c), y(e, c), xe();
}
// src/popup/pages/HomePage.svelte
var _r = L("<img class=\"site-icon\" alt=\"\"/>"), vr = L("<span class=\"site-identity\"><!> <span class=\"site-name\"> </span></span>"), yr = L("<!> ", 1), br = L("<!> <!>", 1), xr = L("<div class=\"analysis-error-actions\"><span> </span> <!></div> <div> </div>", 1), Sr = L("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-heading\"><div class=\"source-card-title\"> </div> <!></div> <span class=\"result-date\"> </span></div></article>"), Cr = L("<div class=\"analysis-status\" role=\"status\" aria-live=\"polite\"><!><span> <!></span></div>"), wr = L("<div class=\"result-card-stack\"><!> <!></div>"), Tr = L(" <!>", 1), Er = L("<div class=\"download-toolbar\"><!> <button class=\"download-location result-field\"> </button> <!></div>"), Dr = L("<!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <!>", 1);
function Or(t, n) {
	w(n, !1);
	let r = () => oe($, "$controller", a), [a, s] = g(), l = Z(), u = Z(), d = Z(), h = Z(), _ = Z(), v = Z("");
	async function b() {
		Y(v, "");
		try {
			await fn(I(l).sourceTabId, I(l).sourceUrl);
		} catch {
			Y(v, Q("optionsOpenFailed"));
		}
	}
	z(() => r(), () => {
		Y(l, r());
	}), z(() => I(l), () => {
		Y(u, $t(I(l)));
	}), z(() => I(l), () => {
		Y(d, rn(I(l)));
	}), z(() => I(l), () => {
		Y(h, I(l).sourcePageSnapshot);
	}), z(() => I(l), () => {
		Y(_, De(I(l).analysisByBackend.g?.items || [], I(l).sourceUrl));
	}), fe(), m(), F(t, {
		name: "home",
		class: "home-page",
		children: (t, n) => {
			var r = Dr(), a = B(r);
			se(a, {
				class: "home-navbar",
				children: (e, t) => {
					var n = br(), r = B(n);
					ye(r, {
						children: (e, t) => {
							var n = vr(), r = V(n), i = (e) => {
								var t = _r();
								U(() => p(t, "src", (I(l), q(() => I(l).sourceSiteIconUrl)))), y(e, t);
							};
							O(r, (e) => {
								I(l), q(() => I(l).sourceSiteIconUrl) && e(i);
							});
							var a = J(r, 2), s = j(a, !0);
							o(n), U(() => k(s, (I(l), q(() => I(l).sourceSiteName || "yt-dlp-gui")))), y(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = J(r, 2);
					te(i, {
						children: (e, t) => {
							var n = br(), r = B(n);
							{
								let e = S(() => (I(l), q(() => I(l).busy || I(l).analysisRunning || I(l).downloadRunning)));
								A(r, {
									small: !0,
									onClick: b,
									get disabled() {
										return I(e);
									},
									children: (e, t) => {
										c();
										var n = W();
										U((e) => k(n, e), [() => (K(Q), q(() => Q("settings")))]), y(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							var i = J(r, 2), a = (e) => {
								A(e, {
									small: !0,
									fill: !0,
									get disabled() {
										return I(l), q(() => I(l).busy);
									},
									onClick: () => $.stopAnalysis(),
									children: (e, t) => {
										var n = yr(), r = B(n);
										be(r, {});
										var i = J(r);
										U((e) => k(i, ` ${e ?? ""}`), [() => (K(Q), q(() => Q("stop")))]), y(e, n);
									},
									$$slots: { default: !0 }
								});
							}, o = (e) => {
								{
									let t = S(() => (I(l), q(() => !I(l).preferencesLoaded || I(l).toolDetectionRunning || I(l).toolPreferenceSaving || !I(l).analysisTools.y && !I(l).analysisTools.g || !I(l).recognized || I(l).recognitionPending || I(l).busy || I(l).downloadRunning)));
									A(e, {
										small: !0,
										fill: !0,
										get disabled() {
											return I(t);
										},
										onClick: () => $.analyze(),
										children: (e, t) => {
											c();
											var n = W();
											U((e) => k(n, e), [() => (K(Q), q(() => Q("analyze")))]), y(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							O(i, (e) => {
								I(l), q(() => I(l).analysisRunning) ? e(a) : e(o, -1);
							}), y(e, n);
						},
						$$slots: { default: !0 }
					}), y(e, n);
				},
				$$slots: { default: !0 }
			});
			var s = J(a, 2), m = (e) => {
				X(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						c();
						var n = W();
						U(() => k(n, I(v))), y(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			O(s, (e) => {
				I(v) && e(m);
			});
			var g = J(s, 2), x = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						c();
						var n = W();
						U((e) => k(n, e), [() => (K(Q), q(() => Q("selectAnalysisTool")))]), y(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			O(g, (e) => {
				I(l), q(() => I(l).preferencesLoaded && !I(l).analysisTools.y && !I(l).analysisTools.g) && e(x);
			});
			var C = J(g, 2);
			f(C, 0, () => ["y", "g"], pe, (t, n) => {
				var r = e(), i = B(r), a = (e) => {
					X(e, {
						strong: !0,
						inset: !0,
						children: (e, t) => {
							var r = xr(), i = B(r), a = V(i), s = j(a, !0), u = J(a, 2);
							{
								let e = S(() => (I(l), q(() => I(l).busy || I(l).analysisRunning || I(l).downloadRunning || I(l).recognitionPending)));
								A(u, {
									small: !0,
									outline: !0,
									get disabled() {
										return I(e);
									},
									onClick: () => $.retryAnalysis(n),
									children: (e, t) => {
										c();
										var n = W();
										U((e) => k(n, e), [() => (K(Q), q(() => Q("retryAnalysis")))]), y(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							o(i);
							var d = J(i, 2), f = j(d, !0);
							U((e) => {
								k(s, n === "y" ? "yt-dlp" : "gallery-dl"), k(f, e);
							}, [() => (I(l), K(Q), q(() => n === "g" && I(l).analysisByBackend.g?.items?.length ? Q("galleryAnalysisWarning", { message: I(l).analysisErrors[n] }) : I(l).analysisErrors[n]))]), y(e, r);
						},
						$$slots: { default: !0 }
					});
				};
				O(i, (e) => {
					I(l), q(() => I(l).analysisErrors[n]) && e(a);
				}), y(t, r);
			});
			var w = J(C, 2), T = (e) => {
				X(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						c();
						var n = W();
						U(() => k(n, (I(l), q(() => I(l).recognitionText)))), y(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			O(w, (e) => {
				I(l), q(() => !I(l).recognitionPending && !I(l).recognized) && e(T);
			});
			var E = J(w, 2), D = (e) => {
				var t = Sr(), n = V(t);
				{
					let e = S(() => (I(h), q(() => I(h)?.thumbnailCandidates?.length ? I(h).thumbnailCandidates : [I(h)?.thumbnailUrl])));
					Bn(n, {
						get sources() {
							return I(e);
						},
						get siteIcon() {
							return I(l), q(() => I(l).sourceSiteIconUrl);
						}
					});
				}
				var r = J(n, 2), i = V(r), a = V(i), s = j(a, !0);
				gr(J(a, 2), {
					get recognized() {
						return I(l), q(() => I(l).recognized);
					},
					get detection() {
						return I(l), q(() => I(l).toolDetection);
					}
				}), o(i);
				var c = J(i, 2), u = j(c, !0);
				o(r), o(t), U((e) => {
					k(s, (I(h), I(l), q(() => I(h)?.title || I(l).sourceSiteName))), k(u, e);
				}, [() => (K(An), I(l), q(() => An(I(l))))]), y(e, t);
			};
			O(E, (e) => {
				I(u), I(l), I(h), q(() => !I(u).length && (I(l).recognized || I(h)?.title || I(h)?.thumbnailUrl || I(h)?.thumbnailCandidates?.length)) && e(D);
			});
			var M = J(E, 2), N = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						ge(e, {
							strong: !0,
							children: (e, t) => {
								var n = br(), r = B(n);
								{
									let e = S(() => (I(l), q(() => I(l).playlistScope === "current")));
									A(r, {
										get active() {
											return I(e);
										},
										onClick: () => $.setPlaylistScope("current"),
										children: (e, t) => {
											c();
											var n = W();
											U((e) => k(n, e), [() => (K(Q), q(() => Q("currentVideo")))]), y(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								var i = J(r, 2);
								{
									let e = S(() => (I(l), q(() => I(l).playlistScope === "playlist")));
									A(i, {
										get active() {
											return I(e);
										},
										onClick: () => $.setPlaylistScope("playlist"),
										children: (e, t) => {
											c();
											var n = W();
											U((e) => k(n, e), [() => (K(Q), q(() => Q("fullPlaylist")))]), y(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								y(e, n);
							},
							$$slots: { default: !0 }
						});
					},
					$$slots: { default: !0 }
				});
			};
			O(M, (e) => {
				I(l), q(() => I(l).playlistSelectable) && e(N);
			});
			var P = J(M, 2), ee = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						{
							let t = S(() => (I(l), q(() => I(l).busy || I(l).analysisRunning)));
							A(e, {
								outline: !0,
								get disabled() {
									return I(t);
								},
								onClick: () => $.openGalleryAlbumAll(),
								children: (e, t) => {
									c();
									var n = W();
									U((e) => k(n, e), [() => (K(Q), q(() => Q("openAllPostsInNewTab")))]), y(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					},
					$$slots: { default: !0 }
				});
			};
			O(P, (e) => {
				I(_), q(() => I(_).length > 1) && e(ee);
			});
			var F = J(P, 2), ne = (e) => {
				var t = wr(), n = V(t);
				f(n, 1, () => I(u), (e) => e.key, (e, t) => {
					cr(e, {
						get result() {
							return I(t);
						},
						get state() {
							return I(l);
						},
						get count() {
							return I(u), q(() => I(u).length);
						}
					});
				});
				var r = J(n, 2), a = (e) => {
					var t = Cr(), n = V(t);
					be(n, {});
					var r = J(n), a = V(r, !0), s = J(a), c = (e) => {
						var t = W();
						U((e) => k(t, `· ${e ?? ""}`), [() => (K(kn), I(l), q(() => kn(I(l))))]), y(e, t);
					}, u = i(() => (K(kn), I(l), q(() => kn(I(l)))));
					O(s, (e) => {
						I(u) && e(c);
					}), o(r), o(t), U((e) => k(a, e), [() => (K(On), I(l), q(() => On(I(l))))]), y(e, t);
				};
				O(r, (e) => {
					I(l), q(() => I(l).analysisRunning) && e(a);
				}), o(t), U(() => p(t, "aria-busy", (I(l), q(() => I(l).analysisRunning)))), y(e, t);
			};
			O(F, (e) => {
				I(u), I(l), q(() => I(u).length || I(l).analysisRunning) && e(ne);
			});
			var L = J(F, 2), R = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					role: "status",
					children: (e, t) => {
						c();
						var n = Tr(), r = B(n), i = J(r), a = (e) => {
							A(e, {
								get href() {
									return I(l), q(() => I(l).helpUrl);
								},
								target: "_blank",
								external: !0,
								children: (e, t) => {
									c();
									var n = W();
									U((e) => k(n, e), [() => (K(Q), q(() => Q("nativeHostGitHub")))]), y(e, n);
								},
								$$slots: { default: !0 }
							});
						};
						O(i, (e) => {
							I(l), q(() => I(l).helpUrl) && e(a);
						}), U(() => k(r, `${I(l), q(() => I(l).messageText) ?? ""} `)), y(e, n);
					},
					$$slots: { default: !0 }
				});
			}, z = i(() => (I(l), q(() => I(l).messageText && (I(l).messageError || ![
				"running",
				"stopping",
				"completed"
			].includes(I(l).currentTask?.state)))));
			O(L, (e) => {
				I(z) && e(R);
			});
			var re = J(L, 2);
			ue(re, {
				bottom: !0,
				class: "download-toolbar-shell",
				children: (e, t) => {
					var n = Er(), r = V(n);
					{
						let e = S(() => (I(l), I(d), q(() => I(l).busy || I(l).analysisRunning || I(l).downloadRunning || I(d).browserOnly)));
						A(r, {
							small: !0,
							fill: !0,
							get disabled() {
								return I(e);
							},
							onClick: () => $.chooseDirectory(),
							children: (e, t) => {
								c();
								var n = W();
								U((e) => k(n, e), [() => (K(Q), q(() => Q("chooseFolder")))]), y(e, n);
							},
							$$slots: { default: !0 }
						});
					}
					var i = J(r, 2), a = j(i, !0), s = J(i, 2), u = (e) => {
						{
							let t = S(() => (I(l), q(() => I(l).busy || I(l).currentTask?.state === "stopping")));
							A(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return I(t);
								},
								onClick: () => $.stopDownload(),
								children: (e, t) => {
									c();
									var n = W();
									U((e) => k(n, e), [() => (I(l), K(Q), q(() => I(l).currentTask?.state === "stopping" ? Q("stopping") : Q("stop")))]), y(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					}, f = (e) => {
						A(e, {
							small: !0,
							fill: !0,
							class: "primary-action",
							get disabled() {
								return I(d), q(() => I(d).disabled);
							},
							onClick: () => $.downloadSelected(),
							children: (e, t) => {
								c();
								var n = W();
								U((e) => k(n, e), [() => (K(Q), q(() => Q("download")))]), y(e, n);
							},
							$$slots: { default: !0 }
						});
					};
					O(s, (e) => {
						I(l), q(() => I(l).downloadRunning) ? e(u) : e(f, -1);
					}), o(n), U((e, t) => {
						i.disabled = (I(l), I(d), q(() => I(l).busy || I(l).analysisRunning || I(l).downloadRunning || I(d).browserOnly || !I(l).outputDirectory)), p(i, "aria-label", e), k(a, t);
					}, [() => (K(Q), q(() => Q("openDownloadFolder"))), () => (I(d), K(Q), I(l), q(() => I(d).browserOnly ? Q("browserDownloadDestination") : I(l).outputDirectory || Q("downloadLocation")))]), H("click", i, () => $.openDirectory()), y(e, n);
				},
				$$slots: { default: !0 }
			}), y(t, r);
		},
		$$slots: { default: !0 }
	}), xe(), s();
}
he(["click"]);
// src/popup/pages/DetailPage.svelte
var kr = L("<!> <!>", 1), Ar = L("<div class=\"file-name-value\"><div class=\"file-name-editor\"><textarea rows=\"3\" wrap=\"soft\" maxlength=\"200\" spellcheck=\"false\"></textarea> <button type=\"button\" class=\"file-name-clear\"><!></button></div> <span class=\"file-name-hint\"> </span></div>"), jr = L("<span class=\"format-choice-summary\"> </span>"), Mr = L("<option> </option>"), Nr = L("<select></select>"), Pr = L("<select><option> </option><option> </option><option> </option></select>"), Fr = L("<select><option> </option><!></select>"), Ir = L("<!> <!> <!> <!> <!> <!> <!> <!> <!>", 1), Lr = L("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!> <!>", 1);
function Rr(t, r) {
	w(r, !1);
	let i = () => oe($, "$controller", a), [a, l] = g(), u = Z(), d = Z(), _ = Z(), v = Z(), b = Z(), x = Z(), C = s(r, "itemIndex", 8), T = Z();
	function D(e) {
		$.setChoice(I(u), { contentKind: e });
	}
	function M(e) {
		let t = e.currentTarget.value.replace(/[\r\n]+/g, " ");
		t !== e.currentTarget.value && (e.currentTarget.value = t), $.setChoice(I(u), { fileName: t }, !1);
	}
	function N(e) {
		e.key === "Enter" && !e.isComposing && e.preventDefault();
	}
	function P() {
		$.setChoice(I(u), { fileName: "" }, !1), I(T)?.focus();
	}
	function ee(e) {
		$.setChoice(I(u), { outputFormat: e.currentTarget.value });
	}
	function te(e) {
		$.setChoice(I(u), { thumbnailMode: e.currentTarget.value });
	}
	function L(e) {
		let t = e.currentTarget.value, n = I(_)?.subtitles.find((e) => e.language === t), r = I(b) && ["download", "embed"].includes(I(d).analysis?.subtitleMode) ? I(d).analysis.subtitleMode : "download", i = ["download", "embed"].includes(I(_)?.choice.subtitleMode) ? I(_).choice.subtitleMode : r;
		$.setChoice(I(u), {
			subtitleLanguage: t,
			subtitleAutomatic: !!n?.automatic,
			subtitleMode: t ? i : "off"
		}, !1);
	}
	function ie(e) {
		let t = e.currentTarget.value;
		$.setChoice(I(u), {
			subtitleMode: t,
			...t === "off" ? {
				subtitleLanguage: "",
				subtitleAutomatic: !1
			} : {}
		}, !1);
	}
	function ae(e) {
		let t = e.currentTarget.checked;
		$.setChoice(I(u), { chapterMode: t ? "download" : "off" });
	}
	function ce(e) {
		$.setChoice(I(u), { chapterMode: e.currentTarget.value });
	}
	z(() => K(C()), () => {
		Y(u, Number(C()));
	}), z(() => i(), () => {
		Y(d, i());
	}), z(() => (I(d), I(u)), () => {
		Y(_, Mn(I(d), I(u)));
	}), z(() => I(d), () => {
		Y(v, Oe(I(d).analysis?.host, "postprocess.thumbnail-mode.v1"));
	}), z(() => I(d), () => {
		Y(b, Oe(I(d).analysis?.host, "postprocess.subtitle-mode.v1"));
	}), z(() => I(d), () => {
		Y(x, Oe(I(d).analysis?.host, "postprocess.chapter-mode.v1"));
	}), fe(), m(), F(t, {
		name: "detail",
		children: (t, r) => {
			var i = kr(), a = B(i);
			{
				let e = S(() => (K(Q), q(() => Q("downloadContent"))));
				se(a, {
					get title() {
						return I(e);
					},
					backLink: !0
				});
			}
			var s = J(a, 2), l = (t) => {
				var r = Lr(), i = B(r), a = V(i);
				{
					let e = S(() => (I(_), q(() => [I(_).item.thumbnail].filter(Boolean))));
					Bn(a, {
						get sources() {
							return I(e);
						},
						get siteIcon() {
							return I(d), q(() => I(d).sourceSiteIconUrl);
						}
					});
				}
				var s = J(a, 2), l = V(s), m = j(l, !0), g = J(l), C = j(g, !0);
				o(s), o(i);
				var w = J(i, 2), F = (e) => {
					X(e, {
						inset: !0,
						children: (e, t) => {
							ge(e, {
								strong: !0,
								children: (e, t) => {
									var n = kr(), r = B(n);
									{
										let e = S(() => (I(_), q(() => I(_).choice.contentKind === "video")));
										A(r, {
											get active() {
												return I(e);
											},
											onClick: () => D("video"),
											children: (e, t) => {
												c();
												var n = W();
												U((e) => k(n, e), [() => (K(Q), q(() => Q("video")))]), y(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									var i = J(r, 2);
									{
										let e = S(() => (I(_), q(() => I(_).choice.contentKind === "audio")));
										A(i, {
											get active() {
												return I(e);
											},
											onClick: () => D("audio"),
											children: (e, t) => {
												c();
												var n = W();
												U((e) => k(n, e), [() => (K(Q), q(() => Q("audioOnly")))]), y(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									y(e, n);
								},
								$$slots: { default: !0 }
							});
						},
						$$slots: { default: !0 }
					});
				};
				O(w, (e) => {
					I(_), q(() => I(_).contentKinds.length > 1) && e(F);
				});
				var z = J(w, 2);
				R(z, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (t, r) => {
						var i = Ir(), a = B(i);
						{
							let e = (e) => {
								var t = Ar(), n = V(t), r = V(n);
								ne(r), h(r, (e) => Y(T, e), () => I(T));
								var i = J(r, 2);
								Kn(V(i), { name: "close" }), o(i), o(n);
								var a = J(n, 2), s = j(a, !0);
								o(t), U((e, t, n) => {
									p(r, "id", `file-name-${I(u)}`), p(r, "aria-label", e), p(r, "aria-describedby", `file-name-hint-${I(u)}`), Ce(r, (I(_), q(() => I(_).choice.fileName))), p(i, "aria-label", t), p(i, "aria-controls", `file-name-${I(u)}`), i.disabled = (I(_), q(() => !I(_).choice.fileName)), p(a, "id", `file-name-hint-${I(u)}`), k(s, n);
								}, [
									() => (K(Q), q(() => Q("fileName"))),
									() => (K(Q), q(() => Q("clearFileName"))),
									() => (K(Q), q(() => Q("fileNameBaseHint")))
								]), H("input", r, M), H("keydown", r, N), H("click", i, P), y(e, t);
							}, t = S(() => (K(Q), q(() => Q("fileName"))));
							G(a, {
								class: "file-name-option",
								get title() {
									return I(t);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var s = J(a, 2), c = (e) => {
							{
								let t = (e) => {
									var t = jr(), n = j(t, !0);
									U(() => k(n, (I(_), q(() => I(_).videoSummary)))), y(e, t);
								}, n = S(() => (K(Q), q(() => Q("videoFormat")))), r = S(() => `/item/${I(u)}/format/video/`);
								G(e, {
									get title() {
										return I(n);
									},
									get link() {
										return I(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						O(s, (e) => {
							I(_), q(() => I(_).choice.contentKind === "video") && e(c);
						});
						var l = J(s, 2), d = (e) => {
							{
								let t = (e) => {
									var t = jr(), n = j(t, !0);
									U(() => k(n, (I(_), q(() => I(_).audioSummary)))), y(e, t);
								}, n = S(() => (K(Q), q(() => Q("audioFormat")))), r = S(() => `/item/${I(u)}/format/audio/`);
								G(e, {
									get title() {
										return I(n);
									},
									get link() {
										return I(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						O(l, (e) => {
							I(_), q(() => I(_).choice.contentKind === "audio" || I(_).showAudioFormat) && e(d);
						});
						var m = J(l, 2);
						{
							let e = S(() => (K(Q), q(() => Q("output")))), t = S(() => (K(Q), q(() => ({
								openIn: "page",
								pageTitle: Q("output"),
								searchbar: !1,
								scrollToSelectedItem: !0
							}))));
							G(m, {
								get title() {
									return I(e);
								},
								smartSelect: !0,
								get smartSelectParams() {
									return I(t);
								},
								children: (e, t) => {
									var r = Nr();
									f(r, 5, () => (I(_), q(() => I(_).outputs)), pe, (e, t) => {
										var n = Mr(), r = j(n, !0), i = {};
										U((e) => {
											k(r, e), i !== (i = I(t)) && (n.value = (n.__value = i) ?? "");
										}, [() => (I(t), q(() => I(t).toUpperCase()))]), y(e, n);
									}), o(r);
									var i;
									n(r), U(() => {
										p(r, "name", `output-format-${I(u)}`), i !== (i = (I(_), q(() => I(_).choice.outputFormat))) && (r.value = (r.__value = i) ?? "", E(r, i));
									}), H("change", r, ee), y(e, r);
								},
								$$slots: { default: !0 }
							});
						}
						var g = J(m, 2), C = (e) => {
							{
								let t = S(() => (K(Q), q(() => Q("thumbnailMode")))), r = S(() => (K(Q), q(() => ({
									openIn: "page",
									pageTitle: Q("thumbnailMode"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								G(e, {
									get title() {
										return I(t);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return I(r);
									},
									children: (e, t) => {
										var r = Pr(), i = V(r), a = j(i, !0);
										i.value = i.__value = "off";
										var s = J(i), c = j(s, !0);
										s.value = s.__value = "download";
										var l = J(s), d = j(l, !0);
										l.value = l.__value = "embed", o(r);
										var f;
										n(r), U((e, t, n) => {
											p(r, "name", `thumbnail-mode-${I(u)}`), k(a, e), k(c, t), k(d, n), f !== (f = (I(_), q(() => I(_).choice.thumbnailMode))) && (r.value = (r.__value = f) ?? "", E(r, f));
										}, [
											() => (K(Q), q(() => Q("thumbnailOff"))),
											() => (K(Q), q(() => Q("thumbnailDownload"))),
											() => (K(Q), q(() => Q("thumbnailEmbed")))
										]), H("change", r, te), y(e, r);
									},
									$$slots: { default: !0 }
								});
							}
						};
						O(g, (e) => {
							I(v) && e(C);
						});
						var w = J(g, 2), D = (e) => {
							var t = kr(), r = B(t);
							{
								let e = S(() => (K(Q), q(() => Q("subtitles")))), t = S(() => (K(Q), q(() => ({
									openIn: "page",
									pageTitle: Q("subtitles"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								G(r, {
									get title() {
										return I(e);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return I(t);
									},
									children: (e, t) => {
										var r = Fr(), i = V(r), a = j(i, !0);
										i.value = i.__value = "";
										var s = J(i);
										f(s, 1, () => (I(_), q(() => I(_).subtitles)), pe, (e, t) => {
											var n = Mr(), r = j(n), i = {};
											U((e) => {
												k(r, `${I(t), q(() => I(t).label || I(t).language) ?? ""}${e ?? ""}`), i !== (i = (I(t), q(() => I(t).language))) && (n.value = (n.__value = i) ?? "");
											}, [() => (I(t), K(Q), q(() => I(t).automatic ? ` · ${Q("automatic")}` : ""))]), y(e, n);
										}), o(r);
										var c;
										n(r), U((e) => {
											p(r, "name", `subtitle-${I(u)}`), k(a, e), c !== (c = (I(_), q(() => I(_).choice.subtitleLanguage || ""))) && (r.value = (r.__value = c) ?? "", E(r, c));
										}, [() => (K(Q), q(() => Q("noSubtitles")))]), H("change", r, L), y(e, r);
									},
									$$slots: { default: !0 }
								});
							}
							var i = J(r, 2), a = (e) => {
								{
									let t = S(() => (K(Q), q(() => Q("subtitleMode")))), r = S(() => (K(Q), q(() => ({
										openIn: "page",
										pageTitle: Q("subtitleMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									G(e, {
										get title() {
											return I(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return I(r);
										},
										children: (e, t) => {
											var r = Pr(), i = V(r), a = j(i, !0);
											i.value = i.__value = "off";
											var s = J(i), c = j(s, !0);
											s.value = s.__value = "download";
											var l = J(s), d = j(l, !0);
											l.value = l.__value = "embed", o(r);
											var f;
											n(r), U((e, t, n) => {
												p(r, "name", `subtitle-mode-${I(u)}`), k(a, e), k(c, t), k(d, n), f !== (f = (I(_), q(() => I(_).choice.subtitleMode))) && (r.value = (r.__value = f) ?? "", E(r, f));
											}, [
												() => (K(Q), q(() => Q("subtitleOff"))),
												() => (K(Q), q(() => Q("subtitleDownload"))),
												() => (K(Q), q(() => Q("subtitleEmbed")))
											]), H("change", r, ie), y(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							};
							O(i, (e) => {
								I(b), I(_), q(() => I(b) && I(_).choice.subtitleLanguage) && e(a);
							}), y(e, t);
						};
						O(w, (e) => {
							I(_), q(() => I(_).choice.contentKind === "video" && I(_).subtitles.length > 0) && e(D);
						});
						var A = J(w, 2);
						{
							let e = (e) => {
								var t = jr(), n = j(t, !0);
								U(() => k(n, (I(_), q(() => I(_).timeRangeSummary)))), y(e, t);
							}, t = S(() => (K(Q), q(() => Q("downloadRange")))), n = S(() => `/item/${I(u)}/time-range/`);
							G(A, {
								get title() {
									return I(t);
								},
								get link() {
									return I(n);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var F = J(A, 2), R = (e) => {
							{
								let t = (e) => {
									var t = jr(), n = j(t, !0);
									U(() => k(n, (I(_), q(() => I(_).chapterRangeSummary)))), y(e, t);
								}, n = S(() => (K(Q), q(() => Q("chapterRange")))), r = S(() => `/item/${I(u)}/chapter-range/`);
								G(e, {
									get title() {
										return I(n);
									},
									get link() {
										return I(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						O(F, (e) => {
							I(_), q(() => I(_).item.chapters?.length) && e(R);
						});
						var z = J(F, 2), oe = (t) => {
							var r = e(), i = B(r), a = (e) => {
								{
									let t = S(() => (K(Q), q(() => Q("chapterMode")))), r = S(() => (K(Q), q(() => ({
										openIn: "page",
										pageTitle: Q("chapterMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									G(e, {
										get title() {
											return I(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return I(r);
										},
										children: (e, t) => {
											var r = Pr(), i = V(r), a = j(i, !0);
											i.value = i.__value = "off";
											var s = J(i), c = j(s, !0);
											s.value = s.__value = "download";
											var l = J(s), d = j(l, !0);
											l.value = l.__value = "embed", o(r);
											var f;
											n(r), U((e, t, n) => {
												p(r, "name", `chapter-mode-${I(u)}`), k(a, e), k(c, t), k(d, n), f !== (f = (I(_), q(() => I(_).choice.chapterMode))) && (r.value = (r.__value = f) ?? "", E(r, f));
											}, [
												() => (K(Q), q(() => Q("chapterOff"))),
												() => (K(Q), q(() => Q("chapterDownload"))),
												() => (K(Q), q(() => Q("chapterEmbed")))
											]), H("change", r, ce), y(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}, s = (e) => {
								{
									let t = (e) => {
										{
											let t = S(() => (I(_), q(() => I(_).choice.chapters === "split")));
											re(e, {
												get checked() {
													return I(t);
												},
												onChange: ae
											});
										}
									}, n = S(() => (K(Q), q(() => Q("chapters"))));
									G(e, {
										get title() {
											return I(n);
										},
										after: t,
										$$slots: { after: !0 }
									});
								}
							};
							O(i, (e) => {
								I(x) ? e(a) : e(s, -1);
							}), y(t, r);
						};
						O(z, (e) => {
							I(_), q(() => I(_).item.chapterCount > 0) && e(oe);
						}), y(t, i);
					},
					$$slots: { default: !0 }
				}), U((e) => {
					k(m, (I(_), q(() => I(_).item.title || I(_).item.url))), k(C, e);
				}, [() => (K(wn), I(_), q(() => wn(I(_).item.duration)))]), y(t, r);
			}, m = (e) => {
				R(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = S(() => (K(Q), q(() => Q("noFormats"))));
							G(e, { get title() {
								return I(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			O(s, (e) => {
				I(_) ? e(l) : e(m, -1);
			}), y(t, i);
		},
		$$slots: { default: !0 }
	}), xe(), l();
}
he([
	"input",
	"keydown",
	"click",
	"change"
]);
// src/popup/pages/GalleryDetailPage.svelte
var zr = L("<span class=\"format-choice-summary\"> </span>"), Br = L("<!> <!>", 1), Vr = L("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!>", 1);
function Hr(e, t) {
	w(t, !1);
	let n = () => oe($, "$controller", r), [r, i] = g(), a = Z(), c = Z(), l = Z(), u = Z(), d = Z(), f = s(t, "galleryIndex", 8);
	z(() => K(f()), () => {
		Y(a, Number(f()));
	}), z(() => n(), () => {
		Y(c, n());
	}), z(() => I(c), () => {
		Y(l, De(I(c).analysisByBackend.g?.items || [], I(c).sourceUrl));
	}), z(() => (I(l), I(a)), () => {
		Y(u, I(l)[I(a)]);
	}), z(() => (I(u), I(c)), () => {
		Y(d, I(u) ? $.galleryModeForGroup(I(u), I(c)) : "browser-files");
	}), fe(), m(), F(e, {
		name: "gallery-detail",
		children: (e, t) => {
			var n = Br(), r = B(n);
			{
				let e = S(() => (K(Q), q(() => Q("downloadContent"))));
				se(r, {
					get title() {
						return I(e);
					},
					backLink: !0
				});
			}
			var i = J(r, 2), s = (e) => {
				var t = Vr(), n = B(t), r = V(n);
				{
					let e = S(() => (I(u), q(() => [I(u).thumbnail].filter(Boolean))));
					Bn(r, {
						get sources() {
							return I(e);
						},
						get siteIcon() {
							return I(c), q(() => I(c).sourceSiteIconUrl);
						}
					});
				}
				var i = J(r, 2), s = V(i), l = j(s, !0), f = J(s), p = j(f, !0);
				o(i), o(n);
				var m = J(n, 2);
				R(m, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Br(), r = B(n), i = (e) => {
							{
								let t = (e) => {
									var t = zr(), n = j(t, !0);
									U((e) => k(n, e), [() => (K(Te), K(ke), I(u), I(c), q(() => Te(ke(I(u), I(c)))))]), y(e, t);
								}, n = S(() => (K(Q), q(() => Q("downloadRange")))), r = S(() => `/gallery/${I(a)}/range/`), i = S(() => (I(c), q(() => I(c).busy || I(c).downloadRunning || I(c).analysisRunning)));
								G(e, {
									get title() {
										return I(n);
									},
									get link() {
										return I(r);
									},
									get disabled() {
										return I(i);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						O(r, (e) => {
							I(u), q(() => I(u).sourceScope === "timeline") && e(i);
						});
						var o = J(r, 2);
						{
							let e = (e) => {
								var t = zr(), n = j(t, !0);
								U((e) => k(n, e), [() => (K(Q), K(at), I(d), q(() => Q(at(I(d)))))]), y(e, t);
							}, t = S(() => (K(Q), q(() => Q("galleryDownloadMode")))), n = S(() => `/gallery/${I(a)}/format/`), r = S(() => (I(c), q(() => I(c).busy || I(c).downloadRunning || I(c).analysisRunning)));
							G(o, {
								get title() {
									return I(t);
								},
								get link() {
									return I(n);
								},
								get disabled() {
									return I(r);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						y(e, n);
					},
					$$slots: { default: !0 }
				}), U((e) => {
					k(l, (I(u), q(() => I(u).title || I(u).sourcePageUrl))), k(p, e);
				}, [() => (I(u), K(Q), q(() => [I(u).date, Q("galleryMediaCount", { count: I(u).media.length })].filter(Boolean).join(" · ")))]), y(e, t);
			}, l = (e) => {
				R(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = S(() => (K(Q), q(() => Q("noFormats"))));
							G(e, { get title() {
								return I(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			O(i, (e) => {
				I(u) ? e(s) : e(l, -1);
			}), y(e, n);
		},
		$$slots: { default: !0 }
	}), xe(), i();
}
// src/popup/pages/GalleryFormatPage.svelte
var Ur = L("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <span> </span>", 1), Wr = L("<div class=\"gallery-format-choices\" role=\"radiogroup\"></div>"), Gr = L("<!> <!>", 1);
function Kr(e, t) {
	w(t, !1);
	let n = () => oe($, "$controller", r), [r, i] = g(), a = Z(), l = Z(), u = Z(), h = Z(), _ = s(t, "galleryIndex", 8);
	z(() => K(_()), () => {
		Y(a, Number(_()));
	}), z(() => n(), () => {
		Y(l, n());
	}), z(() => (I(l), I(a)), () => {
		Y(u, De(I(l).analysisByBackend.g?.items || [], I(l).sourceUrl)[I(a)]);
	}), z(() => (I(u), I(l)), () => {
		Y(h, I(u) ? $.galleryModeForGroup(I(u), I(l)) : "");
	}), fe(), m(), F(e, {
		name: "gallery-format",
		children: (e, t) => {
			var n = Gr(), r = B(n);
			{
				let e = S(() => (K(Q), q(() => Q("galleryDownloadMode"))));
				se(r, {
					get title() {
						return I(e);
					},
					backLink: !0
				});
			}
			var i = J(r, 2), s = (e) => {
				var t = Wr();
				f(t, 5, () => rt, pe, (e, t) => {
					{
						let n = S(() => `gallery-format-row${I(h) === I(t) ? " selected" : ""}`), r = S(() => I(h) === I(t));
						ie(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return I(n);
							},
							role: "radio",
							get "aria-checked"() {
								return I(r);
							},
							onClick: () => $.setGalleryDownloadMode(I(t), I(u).key),
							children: (e, n) => {
								var r = Ur(), i = B(r), s = V(i);
								d(s), o(i);
								var c = J(i, 2), l = j(c, !0);
								U((e) => {
									p(s, "name", `gallery-format-${I(a)}`), Ce(s, I(t)), b(s, I(h) === I(t)), k(l, e);
								}, [() => (K(Q), K(at), I(t), q(() => Q(at(I(t)))))]), y(e, r);
							},
							$$slots: { default: !0 }
						});
					}
				}), o(t), U((e) => p(t, "aria-label", e), [() => (K(Q), q(() => Q("galleryDownloadMode")))]), y(e, t);
			}, l = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						c();
						var n = W();
						U((e) => k(n, e), [() => (K(Q), q(() => Q("noFormats")))]), y(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			O(i, (e) => {
				I(u) ? e(s) : e(l, -1);
			}), y(e, n);
		},
		$$slots: { default: !0 }
	}), xe(), i();
}
// src/popup/pages/GalleryRangePage.svelte
var qr = L("<option> </option><option> </option><option> </option><option> </option>", 1), Jr = L("<!> <!>", 1), Yr = L("<div class=\"range-actions\"><!></div>"), Xr = L("<!> <!> <!> <!>", 1);
function Zr(t, n) {
	w(n, !1);
	let r = () => oe($, "$controller", i), [i, a] = g(), l = Z(), u = Z(), d = Z(), p = Z(), h = s(n, "galleryIndex", 8), _ = Z(!1), v = Z("posts"), b = Z(10), x = Z(7), C = Z("");
	function T(e) {
		try {
			return je(e), !0;
		} catch {
			return !1;
		}
	}
	z(() => r(), () => {
		Y(l, r());
	}), z(() => (I(l), K(h())), () => {
		Y(u, De(I(l).analysisByBackend.g?.items || [], I(l).sourceUrl)[Number(h())]);
	}), z(() => (I(u), I(_), I(l)), () => {
		if (I(u) && !I(_)) {
			let e = ke(I(u), I(l));
			Y(v, e.kind), Y(b, e.count || 10), Y(x, e.days || 7), Y(C, e.date || ""), Y(_, !0);
		}
	}), z(() => (I(v), I(b), I(x), I(C)), () => {
		Y(d, I(v) === "posts" ? {
			kind: I(v),
			count: Number(I(b))
		} : I(v) === "recent" ? {
			kind: I(v),
			days: Number(I(x))
		} : I(v) === "since" ? {
			kind: I(v),
			date: I(C)
		} : { kind: I(v) });
	}), z(() => I(d), () => {
		Y(p, T(I(d)));
	}), fe(), m(), F(t, {
		name: "gallery-range",
		children: (t, n) => {
			var r = Jr(), i = B(r);
			{
				let e = S(() => (K(Q), q(() => Q("downloadRange"))));
				se(i, {
					get title() {
						return I(e);
					},
					backLink: !0
				});
			}
			var a = J(i, 2), s = (t) => {
				var n = Xr(), r = B(n);
				R(r, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Jr(), r = B(n);
						{
							let e = S(() => (K(Q), q(() => Q("timelineRangeMethod"))));
							ce(r, {
								get label() {
									return I(e);
								},
								type: "select",
								get value() {
									return I(v);
								},
								onChange: (e) => Y(v, e.currentTarget.value),
								children: (e, t) => {
									var n = qr(), r = B(n), i = j(r, !0);
									r.value = r.__value = "posts";
									var a = J(r), o = j(a, !0);
									a.value = a.__value = "recent";
									var s = J(a), c = j(s, !0);
									s.value = s.__value = "since";
									var l = J(s), u = j(l, !0);
									l.value = l.__value = "all", U((e, t, n, r) => {
										k(i, e), k(o, t), k(c, n), k(u, r);
									}, [
										() => (K(Q), q(() => Q("rangePosts"))),
										() => (K(Q), q(() => Q("rangeTime"))),
										() => (K(Q), q(() => Q("rangeSinceChoice"))),
										() => (K(Q), q(() => Q("rangeAll")))
									]), y(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						var i = J(r, 2), a = (e) => {
							{
								let t = S(() => (K(Q), q(() => Q("rangeCount"))));
								ce(e, {
									get label() {
										return I(t);
									},
									type: "number",
									min: "1",
									step: "1",
									get value() {
										return I(b);
									},
									onInput: (e) => Y(b, e.currentTarget.value)
								});
							}
						}, o = (e) => {
							{
								let t = S(() => (K(Q), q(() => Q("rangeDays"))));
								ce(e, {
									get label() {
										return I(t);
									},
									type: "number",
									min: "1",
									max: "36500",
									step: "1",
									get value() {
										return I(x);
									},
									onInput: (e) => Y(x, e.currentTarget.value)
								});
							}
						}, s = (e) => {
							{
								let t = S(() => (K(Q), q(() => Q("rangeDate"))));
								ce(e, {
									get label() {
										return I(t);
									},
									type: "date",
									get value() {
										return I(C);
									},
									onInput: (e) => Y(C, e.currentTarget.value)
								});
							}
						};
						O(i, (e) => {
							I(v) === "posts" ? e(a) : I(v) === "recent" ? e(o, 1) : I(v) === "since" && e(s, 2);
						}), y(e, n);
					},
					$$slots: { default: !0 }
				});
				var i = J(r, 2), a = (t) => {
					X(t, {
						inset: !0,
						class: "range-actions range-presets",
						children: (t, n) => {
							var r = e(), i = B(r);
							f(i, 0, () => [
								10,
								50,
								100
							], pe, (e, t) => {
								{
									let n = S(() => (I(b), q(() => Number(I(b)) === t ? "button button-fill" : "button button-outline")));
									ie(e, {
										get class() {
											return I(n);
										},
										onClick: () => Y(b, t),
										children: (e, n) => {
											c();
											var r = W();
											U((e) => k(r, e), [() => (K(Q), q(() => Q("rangeLatest", { count: t })))]), y(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), y(t, r);
						},
						$$slots: { default: !0 }
					});
				}, s = (t) => {
					X(t, {
						inset: !0,
						class: "range-actions range-presets",
						children: (t, n) => {
							var r = e(), i = B(r);
							f(i, 0, () => [
								1,
								7,
								30
							], pe, (e, t) => {
								{
									let n = S(() => (I(x), q(() => Number(I(x)) === t ? "button button-fill" : "button button-outline")));
									ie(e, {
										get class() {
											return I(n);
										},
										onClick: () => Y(x, t),
										children: (e, n) => {
											c();
											var r = W();
											U((e) => k(r, e), [() => (K(Q), q(() => Q("rangeRecentDays", { days: t })))]), y(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), y(t, r);
						},
						$$slots: { default: !0 }
					});
				};
				O(i, (e) => {
					I(v) === "posts" ? e(a) : I(v) === "recent" && e(s, 1);
				});
				var l = J(i, 2), m = (e) => {
					X(e, {
						class: "range-error",
						children: (e, t) => {
							c();
							var n = W();
							U((e) => k(n, e), [() => (K(Q), q(() => Q("rangeInvalid")))]), y(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				O(l, (e) => {
					I(p) || e(m);
				});
				var h = J(l, 2);
				ue(h, {
					bottom: !0,
					class: "range-toolbar",
					children: (e, t) => {
						var n = Yr(), r = V(n);
						{
							let e = S(() => !I(p) || void 0);
							ie(r, {
								back: !0,
								href: "#",
								class: "button button-fill",
								get disabled() {
									return I(e);
								},
								onClick: () => I(p) && $.setGalleryRange(I(u).key, I(d)),
								children: (e, t) => {
									c();
									var n = W();
									U((e) => k(n, e), [() => (K(Q), q(() => Q("confirm")))]), y(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						o(n), y(e, n);
					},
					$$slots: { default: !0 }
				}), y(t, n);
			};
			O(a, (e) => {
				I(u), q(() => I(u)?.sourceScope === "timeline") && e(s);
			}), y(t, r);
		},
		$$slots: { default: !0 }
	}), xe(), a();
}
// src/popup/pages/FormatPage.svelte
var Qr = L("<span> </span> <span> </span> <span> </span> <span> </span> <span> </span>", 1), $r = L("<span> </span> <span> </span> <span> </span> <span> </span>", 1), ei = L("<span class=\"format-cell\"> </span>"), ti = L("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <!>", 1), ni = L("<div role=\"radiogroup\"><div class=\"format-header\" role=\"row\"><span aria-hidden=\"true\"></span> <!></div> <!></div>"), ri = L("<!> <!>", 1);
function ii(e, t) {
	w(t, !1);
	let n = () => oe($, "$controller", r), [r, i] = g(), a = Z(), l = Z(), u = Z(), h = Z(), _ = Z(), v = Z(), x = Z(), C = s(t, "itemIndex", 8), E = s(t, "formatKind", 8);
	function D(e) {
		if (I(l)) return [
			String(e.language || "").trim() || "—",
			Cn(e.sampleRate) || "—",
			Sn(e.audioCodec || e.codec) || "—",
			Tn(e.bitrate) || "—",
			En(e.filesize, e.filesizeApproximate) || "—"
		];
		let t = [Sn(e.codec), e.kind === "muxed" ? Sn(e.audioCodec) : ""].filter(Boolean).join(" + ");
		return [
			e.resolution || "—",
			e.fps ? String(e.fps) : "—",
			t || "—",
			En(e.filesize, e.filesizeApproximate) || "—"
		];
	}
	function A(e) {
		$.setChoice(I(a), { [I(l) ? "audioFormat" : "videoFormat"]: String(e) });
	}
	z(() => K(C()), () => {
		Y(a, Number(C()));
	}), z(() => K(E()), () => {
		Y(l, E() === "audio");
	}), z(() => n(), () => {
		Y(u, n());
	}), z(() => (I(u), I(a)), () => {
		Y(h, Mn(I(u), I(a)));
	}), z(() => (I(h), I(l)), () => {
		Y(_, I(h) ? I(l) ? I(h).audioFormats : I(h).videoFormats : []);
	}), z(() => (I(h), I(l)), () => {
		Y(v, I(h) ? String(I(l) ? I(h).choice.audioFormat || "" : I(h).choice.videoFormat || "") : "");
	}), z(() => I(l), () => {
		Y(x, Q(I(l) ? "audioFormat" : "videoFormat"));
	}), fe(), m(), F(e, {
		name: "format-grid",
		children: (e, t) => {
			var n = ri(), r = B(n);
			se(r, {
				get title() {
					return I(x);
				},
				backLink: !0
			});
			var i = J(r, 2), s = (e) => {
				var t = ni();
				let n;
				var r = V(t), i = J(V(r), 2), s = (e) => {
					var t = Qr(), n = B(t), r = j(n, !0), i = J(n, 2), a = j(i, !0), o = J(i, 2), s = j(o, !0), c = J(o, 2), l = j(c, !0), u = J(c, 2), d = j(u, !0);
					U((e, t, n, i, o) => {
						k(r, e), k(a, t), k(s, n), k(l, i), k(d, o);
					}, [
						() => (K(Q), q(() => Q("language"))),
						() => (K(Q), q(() => Q("sampleRate"))),
						() => (K(Q), q(() => Q("codec"))),
						() => (K(Q), q(() => Q("bitrate"))),
						() => (K(Q), q(() => Q("size")))
					]), y(e, t);
				}, c = (e) => {
					var t = $r(), n = B(t), r = j(n, !0), i = J(n, 2), a = j(i, !0), o = J(i, 2), s = j(o, !0), c = J(o, 2), l = j(c, !0);
					U((e, t, n, i) => {
						k(r, e), k(a, t), k(s, n), k(l, i);
					}, [
						() => (K(Q), q(() => Q("resolution"))),
						() => (K(Q), q(() => Q("fps"))),
						() => (K(Q), q(() => Q("codec"))),
						() => (K(Q), q(() => Q("size")))
					]), y(e, t);
				};
				O(i, (e) => {
					I(l) ? e(s) : e(c, -1);
				}), o(r);
				var u = J(r, 2);
				f(u, 1, () => I(_), pe, (e, t) => {
					let n = S(() => (I(t), q(() => String(I(t).id)))), r = S(() => (I(t), q(() => D(I(t)))));
					{
						let t = S(() => `format-row${I(n) === I(v) ? " selected" : ""}`), i = S(() => I(n) === I(v));
						ie(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return I(t);
							},
							role: "radio",
							get "aria-checked"() {
								return I(i);
							},
							onClick: () => A(I(n)),
							children: (e, t) => {
								var i = ti(), s = B(i), c = V(s);
								d(c), o(s);
								var l = J(s, 2);
								f(l, 1, () => I(r), pe, (e, t) => {
									var n = ei(), r = j(n, !0);
									U(() => k(r, I(t))), y(e, n);
								}), U(() => {
									p(c, "name", `${E()}-format-${I(a)}`), Ce(c, I(n)), b(c, I(n) === I(v));
								}), y(e, i);
							},
							$$slots: { default: !0 }
						});
					}
				}), o(t), U(() => {
					n = T(t, 1, "format-grid", null, n, { "audio-grid": I(l) }), p(t, "aria-label", I(x));
				}), y(e, t);
			}, u = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						c();
						var n = W();
						U((e) => k(n, e), [() => (K(Q), q(() => Q("noFormats")))]), y(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			O(i, (e) => {
				I(_), q(() => I(_).length) ? e(s) : e(u, -1);
			}), y(e, n);
		},
		$$slots: { default: !0 }
	}), xe(), i();
}
// src/popup/pages/TimeRangePage.svelte
var ai = L("<!> <!>", 1), oi = L("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), si = L("<div class=\"range-actions\"><!> <!></div>"), ci = L("<!> <!> <!> <!> <!>", 1);
function li(e, t) {
	w(t, !1);
	let n = () => oe($, "$controller", r), [r, i] = g(), a = Z(), l = Z(), u = Z(), d = Z(), f = Z(), p = Z(), h = Z(), _ = Z(), v = s(t, "itemIndex", 8), b = Z(!1), x = Z("00:00:00"), C = Z("");
	function T(e) {
		Y(x, e.currentTarget.value);
	}
	function E(e) {
		Y(C, e.currentTarget.value);
	}
	function D() {
		I(_) && $.setChoice(I(a), {
			rangeStartSeconds: I(d),
			rangeEndSeconds: I(f),
			chapterIndices: [],
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function A() {
		$.setChoice(I(a), {
			rangeStartSeconds: null,
			rangeEndSeconds: null
		}, !1);
	}
	z(() => K(v()), () => {
		Y(a, Number(v()));
	}), z(() => n(), () => {
		Y(l, n());
	}), z(() => (I(l), I(a)), () => {
		Y(u, Mn(I(l), I(a)));
	}), z(() => (I(u), I(b), ht), () => {
		if (I(u) && !I(b)) {
			Y(x, gt(I(u).timeRange?.startSeconds || 0));
			let e = ht(I(u).item.duration);
			Y(C, I(u).timeRange ? gt(I(u).timeRange.endSeconds) : e === null ? "" : gt(e)), Y(b, !0);
		}
	}), z(() => I(x), () => {
		Y(d, ht(I(x)));
	}), z(() => I(C), () => {
		Y(f, ht(I(C)));
	}), z(() => I(u), () => {
		Y(p, ht(I(u)?.item.duration));
	}), z(() => (I(d), I(f), I(p)), () => {
		Y(h, I(d) === null || I(f) === null ? "timeRangeInvalid" : I(f) <= I(d) ? "timeRangeOrderInvalid" : I(p) !== null && I(f) > I(p) ? "timeRangeBeyondDuration" : "");
	}), z(() => I(h), () => {
		Y(_, !I(h));
	}), fe(), m(), F(e, {
		name: "time-range",
		children: (e, t) => {
			var n = ci(), r = B(n);
			{
				let e = S(() => (K(Q), q(() => Q("downloadRange"))));
				se(r, {
					get title() {
						return I(e);
					},
					backLink: !0
				});
			}
			var i = J(r, 2);
			X(i, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					c();
					var n = W();
					U((e) => k(n, e), [() => (K(Q), q(() => Q("timeRangeHint")))]), y(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = J(i, 2);
			R(a, {
				strong: !0,
				inset: !0,
				class: "option-list",
				children: (e, t) => {
					var n = ai(), r = B(n);
					{
						let e = S(() => (K(Q), q(() => Q("rangeStart"))));
						ce(r, {
							get label() {
								return I(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return I(x);
							},
							placeholder: "00:00:00",
							onInput: T
						});
					}
					var i = J(r, 2);
					{
						let e = S(() => (K(Q), q(() => Q("rangeEnd"))));
						ce(i, {
							get label() {
								return I(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return I(C);
							},
							placeholder: "00:00:00",
							onInput: E
						});
					}
					y(e, n);
				},
				$$slots: { default: !0 }
			});
			var s = J(a, 2), l = (e) => {
				X(e, {
					inset: !0,
					class: "range-error",
					children: (e, t) => {
						c();
						var n = W();
						U((e) => k(n, e), [() => (K(Q), I(h), q(() => Q(I(h))))]), y(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			O(s, (e) => {
				I(h) && e(l);
			});
			var u = J(s, 2);
			ue(u, {
				bottom: !0,
				class: "range-toolbar",
				children: (e, t) => {
					var n = si(), r = V(n);
					ie(r, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: A,
						children: (e, t) => {
							c();
							var n = W();
							U((e) => k(n, e), [() => (K(Q), q(() => Q("fullVideo")))]), y(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = J(r, 2), a = (e) => {
						ie(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: D,
							children: (e, t) => {
								c();
								var n = W();
								U((e) => k(n, e), [() => (K(Q), q(() => Q("confirm")))]), y(e, n);
							},
							$$slots: { default: !0 }
						});
					}, s = (e) => {
						var t = oi(), n = j(t, !0);
						U((e) => k(n, e), [() => (K(Q), q(() => Q("confirm")))]), y(e, t);
					};
					O(i, (e) => {
						I(_) ? e(a) : e(s, -1);
					}), o(n), y(e, n);
				},
				$$slots: { default: !0 }
			}), y(e, n);
		},
		$$slots: { default: !0 }
	}), xe(), i();
}
// src/popup/pages/ChapterRangePage.svelte
var ui = L("<!> <!>", 1), di = L("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), fi = L("<div class=\"chapter-range-actions\"><!> <!></div>"), pi = L("<!> <!> <!> <!> <!>", 1);
function mi(t, n) {
	w(n, !1);
	let r = () => oe($, "$controller", i), [i, a] = g(), l = Z(), u = Z(), d = Z(), p = Z(), h = s(n, "itemIndex", 8), _ = Z(!1), v = Z(/* @__PURE__ */ new Set());
	function b(e) {
		return `${gt(Math.floor(e.startMillis / 1e3))}–${gt(Math.floor(e.endMillis / 1e3))}`;
	}
	function x(e, t) {
		let n = new Set(I(v));
		t.currentTarget.checked ? n.add(e) : n.delete(e), Y(v, n);
	}
	function C() {
		Y(v, new Set(I(p).map((e, t) => t)));
	}
	function T() {
		Y(v, /* @__PURE__ */ new Set());
	}
	function E() {
		I(v).size && $.setChoice(I(l), {
			chapterIndices: [...I(v)].sort((e, t) => e - t),
			rangeStartSeconds: null,
			rangeEndSeconds: null,
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function D() {
		$.setChoice(I(l), { chapterIndices: [] }, !1);
	}
	z(() => K(h()), () => {
		Y(l, Number(h()));
	}), z(() => r(), () => {
		Y(u, r());
	}), z(() => (I(u), I(l)), () => {
		Y(d, Mn(I(u), I(l)));
	}), z(() => I(d), () => {
		Y(p, I(d)?.item.chapters || []);
	}), z(() => (I(d), I(_)), () => {
		I(d) && !I(_) && (Y(v, new Set(I(d).chapterIndices)), Y(_, !0));
	}), fe(), m(), F(t, {
		name: "chapter-range",
		children: (t, n) => {
			var r = pi(), i = B(r);
			{
				let e = S(() => (K(Q), q(() => Q("chapterRange"))));
				se(i, {
					get title() {
						return I(e);
					},
					backLink: !0
				});
			}
			var a = J(i, 2);
			X(a, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					c();
					var n = W();
					U((e) => k(n, e), [() => (K(Q), q(() => Q("chapterRangeHint")))]), y(e, n);
				},
				$$slots: { default: !0 }
			});
			var s = J(a, 2);
			X(s, {
				inset: !0,
				children: (e, t) => {
					ge(e, {
						strong: !0,
						children: (e, t) => {
							var n = ui(), r = B(n);
							A(r, {
								onClick: C,
								children: (e, t) => {
									c();
									var n = W();
									U((e) => k(n, e), [() => (K(Q), q(() => Q("selectAll")))]), y(e, n);
								},
								$$slots: { default: !0 }
							});
							var i = J(r, 2);
							A(i, {
								onClick: T,
								children: (e, t) => {
									c();
									var n = W();
									U((e) => k(n, e), [() => (K(Q), q(() => Q("clearSelection")))]), y(e, n);
								},
								$$slots: { default: !0 }
							}), y(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var l = J(s, 2);
			R(l, {
				strong: !0,
				dividers: !0,
				outline: !0,
				inset: !0,
				children: (t, n) => {
					var r = e(), i = B(r);
					f(i, 1, () => I(p), pe, (e, t, n) => {
						{
							let r = S(() => (I(v), q(() => I(v).has(n)))), i = S(() => (I(t), K(Q), q(() => I(t).title || Q("chapterNumber", { number: n + 1 })))), a = S(() => (I(t), q(() => b(I(t)))));
							G(e, {
								checkbox: !0,
								get checked() {
									return I(r);
								},
								get title() {
									return I(i);
								},
								get after() {
									return I(a);
								},
								onChange: (e) => x(n, e)
							});
						}
					}), y(t, r);
				},
				$$slots: { default: !0 }
			});
			var u = J(l, 2);
			ue(u, {
				bottom: !0,
				class: "chapter-range-toolbar",
				children: (e, t) => {
					var n = fi(), r = V(n);
					ie(r, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: D,
						children: (e, t) => {
							c();
							var n = W();
							U((e) => k(n, e), [() => (K(Q), q(() => Q("fullVideo")))]), y(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = J(r, 2), a = (e) => {
						ie(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: E,
							children: (e, t) => {
								c();
								var n = W();
								U((e) => k(n, e), [() => (K(Q), q(() => Q("confirm")))]), y(e, n);
							},
							$$slots: { default: !0 }
						});
					}, s = (e) => {
						var t = di(), n = j(t, !0);
						U((e) => k(n, e), [() => (K(Q), q(() => Q("confirm")))]), y(e, t);
					};
					O(i, (e) => {
						I(v), q(() => I(v).size) ? e(a) : e(s, -1);
					}), o(n), y(e, n);
				},
				$$slots: { default: !0 }
			}), y(t, r);
		},
		$$slots: { default: !0 }
	}), xe(), a();
}
// src/popup/routes.js
var hi = [
	{
		path: "/",
		component: Or
	},
	{
		path: "/item/:itemIndex/",
		component: Rr
	},
	{
		path: "/gallery/:galleryIndex/",
		component: Hr
	},
	{
		path: "/gallery/:galleryIndex/format/",
		component: Kr
	},
	{
		path: "/gallery/:galleryIndex/range/",
		component: Zr
	},
	{
		path: "/item/:itemIndex/format/:formatKind/",
		component: ii
	},
	{
		path: "/item/:itemIndex/time-range/",
		component: li
	},
	{
		path: "/item/:itemIndex/chapter-range/",
		component: mi
	}
];
// src/popup/export-operation-diagnostics.js
async function gi() {
	let e = await chrome.runtime.sendMessage({ type: "GET_OPERATION_DIAGNOSTICS" });
	if (!e?.ok || !Array.isArray(e.data)) throw Error("Diagnostic journal unavailable.");
	let t = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(e.data, null, 2));
	await chrome.downloads.download({
		url: t,
		filename: "yt-dlp-gui-extension-diagnostics.json",
		saveAs: !0
	});
}
// src/options/ExtensionSettings.svelte
var _i = L("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span> <span class=\"tool-availability\"> </span></label>"), vi = L("<!> ", 1), yi = L("<p class=\"tool-settings-hint\"> </p>"), bi = L("<p role=\"status\"> </p>"), xi = L("<div class=\"tool-settings-heading\"> </div> <!> <p class=\"tool-settings-hint\"> </p> <!> <!> <!>", 1), Si = L("<div class=\"tool-settings-heading\">yt-dlp</div> <!>", 1), Ci = L("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"album-wheel\"/> <span> </span></label>"), wi = L("<p role=\"status\" class=\"error-message\"> </p>"), Ti = L("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <p class=\"tool-settings-hint\"> </p> <!>", 1), Ei = L("<!> <!>", 1), Di = L("<div class=\"tool-settings-heading\">Diagnostics</div> <!> <!>", 1), Oi = L("<span> </span>"), ki = L("<!> <!> <!> <!> <!> <!> <!>", 1);
function Ai(t, n) {
	w(n, !1);
	let r = () => oe($, "$controller", i), [i, a] = g(), s = Z(), l = Z(), u = Z(""), p = Z(null);
	C(() => {
		let e = async () => {
			let e = await pn().catch(() => void 0);
			e !== void 0 && Y(p, e);
		};
		return e(), window.addEventListener("focus", e), () => window.removeEventListener("focus", e);
	});
	async function h() {
		try {
			await gi(), Y(u, "Diagnostic export requested.");
		} catch {
			Y(u, "Could not export diagnostics.");
		}
	}
	let _ = chrome.runtime.getManifest().version;
	z(() => r(), () => {
		Y(s, r());
	}), z(() => I(s), () => {
		Y(l, !I(s).preferencesLoaded || I(s).busy || I(s).analysisRunning || I(s).downloadRunning || I(s).toolDetectionRunning || I(s).toolPreferenceSaving);
	}), fe(), m();
	var v = ki(), x = B(v);
	X(x, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = xi(), r = B(n), i = j(r, !0), a = J(r, 2);
			f(a, 0, () => ["y", "g"], pe, (e, t) => {
				var n = _i(), r = V(n);
				d(r);
				var i = J(r, 2), a = j(i, !0), c = J(i, 2), u = j(c, !0);
				o(n), U((e) => {
					b(r, (I(s), q(() => I(s).analysisTools[t]))), r.disabled = I(l), k(a, t === "y" ? "yt-dlp" : "gallery-dl"), k(u, e);
				}, [() => (K(Q), I(s), q(() => Q(I(s).toolDetection?.[t] === !0 ? "toolAvailable" : I(s).toolDetection?.[t] === !1 ? "toolUnavailable" : "toolNotDetected")))]), H("change", r, (e) => $.setAnalysisTool(t, e.currentTarget.checked)), y(e, n);
			});
			var c = J(a, 2), u = j(c, !0), p = J(c, 2);
			A(p, {
				small: !0,
				fill: !0,
				get disabled() {
					return I(l);
				},
				onClick: () => $.detectAnalysisTools(),
				children: (e, t) => {
					var n = vi(), r = B(n), i = (e) => {
						be(e, {});
					};
					O(r, (e) => {
						I(s), q(() => I(s).toolDetectionRunning) && e(i);
					});
					var a = J(r, 1, !0);
					U((e) => k(a, e), [() => (K(Q), q(() => Q("detectTools")))]), y(e, n);
				},
				$$slots: { default: !0 }
			});
			var m = J(p, 2), h = (e) => {
				var t = yi(), n = j(t, !0);
				U((e) => k(n, e), [() => (K(Q), I(s), q(() => Q("lastToolDetection", { date: new Date(I(s).toolDetection.checkedAt).toLocaleString() })))]), y(e, t);
			};
			O(m, (e) => {
				I(s), q(() => I(s).toolDetection?.checkedAt) && e(h);
			});
			var g = J(m, 2), _ = (e) => {
				var t = bi();
				let n;
				var r = j(t, !0);
				U(() => {
					n = T(t, 1, "", null, n, { "error-message": I(s).toolSettingsError }), k(r, (I(s), q(() => I(s).toolSettingsMessage)));
				}), y(e, t);
			};
			O(g, (e) => {
				I(s), q(() => I(s).toolSettingsMessage) && e(_);
			}), U((e, t) => {
				k(i, e), k(u, t);
			}, [() => (K(Q), q(() => Q("analysisTools"))), () => (K(Q), q(() => Q("analysisToolsHint")))]), y(e, n);
		},
		$$slots: { default: !0 }
	});
	var E = J(x, 2);
	X(E, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Si(), r = J(B(n), 2);
			R(r, {
				strong: !0,
				dividers: !0,
				outline: !0,
				class: "option-list",
				children: (e, t) => {
					{
						let t = S(() => (K(Q), q(() => Q("ytDlpFetchLimit")))), n = S(() => (I(s), q(() => String(I(s).playlistItemLimit)))), r = S(() => (K(Q), q(() => Q("ytDlpFetchLimitHint"))));
						ce(e, {
							get label() {
								return I(t);
							},
							type: "number",
							min: "1",
							max: "100",
							step: "1",
							get disabled() {
								return I(l);
							},
							get value() {
								return I(n);
							},
							get info() {
								return I(r);
							},
							onChange: (e) => $.setPlaylistItemLimit(e.currentTarget.value)
						});
					}
				},
				$$slots: { default: !0 }
			}), y(e, n);
		},
		$$slots: { default: !0 }
	});
	var D = J(E, 2);
	X(D, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Ti(), r = B(n), i = j(r, !0), a = J(r, 2), c = j(a, !0), l = J(a, 2);
			f(l, 0, () => ["zoom", "navigate"], pe, (e, t) => {
				var n = Ci(), r = V(n);
				d(r);
				var i = J(r, 2), a = j(i, !0);
				o(n), U((e) => {
					Ce(r, t), b(r, (I(s), q(() => I(s).albumWheelMode === t))), r.disabled = (I(s), q(() => !I(s).preferencesLoaded || I(s).albumPreferenceSaving)), k(a, e);
				}, [() => (K(Q), q(() => Q(t === "zoom" ? "albumWheelZoom" : "albumWheelNavigate")))]), H("change", r, () => $.setAlbumWheelMode(t)), y(e, n);
			});
			var u = J(l, 2), p = j(u, !0), m = J(u, 2), h = (e) => {
				var t = wi(), n = j(t, !0);
				U(() => k(n, (I(s), q(() => I(s).albumSettingsMessage)))), y(e, t);
			};
			O(m, (e) => {
				I(s), q(() => I(s).albumSettingsMessage) && e(h);
			}), U((e, t, n) => {
				k(i, e), k(c, t), k(p, n);
			}, [
				() => (K(Q), q(() => Q("albumSettings"))),
				() => (K(Q), q(() => Q("albumWheelOperation"))),
				() => (K(Q), q(() => Q("albumWheelHint")))
			]), y(e, n);
		},
		$$slots: { default: !0 }
	});
	var M = J(D, 2);
	R(M, {
		strong: !0,
		dividers: !0,
		outline: !0,
		inset: !0,
		children: (t, n) => {
			var r = Ei(), i = B(r);
			{
				let t = (t) => {
					var n = e(), r = B(n), i = (e) => {
						be(e, {});
					}, a = (e) => {
						{
							let t = S(() => !I(p));
							A(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return I(t);
								},
								onClick: () => $.saveSiteCookies(I(p)),
								children: (e, t) => {
									c();
									var n = W();
									U((e) => k(n, e), [() => (K(Q), q(() => Q("save")))]), y(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					};
					O(r, (e) => {
						I(s), q(() => I(s).cookieSaveRunning) ? e(i) : e(a, -1);
					}), y(t, n);
				}, n = S(() => (K(Q), q(() => Q("saveSiteCookies")))), r = S(() => (K(Q), q(() => Q("saveSiteCookiesHint"))));
				G(i, {
					get title() {
						return I(n);
					},
					get footer() {
						return I(r);
					},
					after: t,
					$$slots: { after: !0 }
				});
			}
			var a = J(i, 2);
			{
				let e = S(() => (I(p), K(Q), q(() => I(p) ? new URL(I(p).origin).hostname : Q("cookieSaveNoPage"))));
				G(a, { get title() {
					return I(e);
				} });
			}
			y(t, r);
		},
		$$slots: { default: !0 }
	});
	var N = J(M, 2);
	X(N, {
		inset: !0,
		class: "extension-version",
		children: (e, t) => {
			c();
			var n = W();
			U(() => k(n, `yt-dlp-gui v${_ ?? ""}`)), y(e, n);
		},
		$$slots: { default: !0 }
	});
	var P = J(N, 2);
	X(P, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Di(), r = J(B(n), 2);
			A(r, {
				small: !0,
				fill: !0,
				onClick: h,
				children: (e, t) => {
					c();
					var n = W("Export diagnostics");
					y(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = J(r, 2), a = (e) => {
				var t = bi(), n = j(t, !0);
				U(() => k(n, I(u))), y(e, t);
			};
			O(i, (e) => {
				I(u) && e(a);
			}), y(e, n);
		},
		$$slots: { default: !0 }
	});
	var ee = J(P, 2), F = (e) => {
		X(e, {
			strong: !0,
			inset: !0,
			children: (e, t) => {
				var n = Oi();
				let r;
				var i = j(n, !0);
				U(() => {
					r = T(n, 1, "", null, r, { "error-message": I(s).cookieSaveError }), k(i, (I(s), q(() => I(s).cookieSaveMessage)));
				}), y(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	O(ee, (e) => {
		I(s), q(() => I(s).cookieSaveMessage) && e(F);
	}), y(t, v), xe(), a();
}
he(["change"]);
// src/options/SharedSettings.svelte
var ji = L("<div class=\"tool-settings-heading\"> </div> <div class=\"shared-setting-path\"> </div> <!>", 1), Mi = L("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"cache-mode\"/> <span> </span></label>"), Ni = L("<div class=\"shared-setting-path\"> </div> <!>", 1), Pi = L("<div class=\"tool-settings-heading\"> </div> <!> <!> <p class=\"tool-settings-hint\"> </p>", 1), Fi = L("<p class=\"tool-settings-hint\"> </p>"), Ii = L("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label> <!>", 1), Li = L("<div class=\"tool-settings-heading\"> </div> <label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label> <!>", 1), Ri = L("<!> <!> <!> <!> <!>", 1), zi = L("<!> <!> <!>", 1);
function Bi(t, n) {
	w(n, !1);
	let r = Z(), a = [], s = Z(), u = Z({}), p = Z({}), h = Z(!1), g = Z(""), b = Z(!1), x = [
		["v2_cache", "sharedCacheCustom"],
		["yt_dlp_default", "sharedCacheDefault"],
		["windows_temp", "sharedCacheWindows"]
	];
	C(() => {
		D();
	});
	function T(e) {
		Y(s, e);
		let { cacheMode: t, cacheDirectory: n, proxyEnabled: r, proxyUrl: i, autoUpdateDependencies: a } = e;
		Y(u, {
			cacheMode: t,
			cacheDirectory: n,
			proxyEnabled: r,
			proxyUrl: i,
			autoUpdateDependencies: a
		}), Y(p, { ...I(u) });
	}
	async function E(e, t, n) {
		if (!I(h)) {
			Y(h, !0), Y(g, ""), Y(b, !1);
			try {
				let r = await chrome.runtime.sendMessage({
					type: "YT_DLP_GUI_NATIVE_REQUEST",
					request: {
						action: e,
						...t
					}
				});
				if (!r?.ok) throw Error(r?.message || Q("hostRejected"));
				n(r.data);
			} catch (e) {
				Y(g, Q("sharedSettingsFailed", { message: e.message })), Y(b, !0);
			} finally {
				Y(h, !1);
			}
		}
	}
	function D() {
		return E("getSharedSettings", {}, T);
	}
	function M() {
		return E("updateSharedSettings", { settings: I(r) }, (e) => {
			T(e), Y(g, Q("sharedSettingsSaved"));
		});
	}
	z(() => (I(p), I(u)), () => {
		Y(r, Object.fromEntries(Object.entries(I(p)).filter(([e, t]) => I(u)[e] !== t)));
	}), fe(), m();
	var N = zi(), P = B(N), F = (t) => {
		var n = Ri(), u = B(n);
		X(u, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = ji(), r = B(n), i = j(r, !0), a = J(r, 2), o = j(a, !0), l = J(a, 2);
				A(l, {
					small: !0,
					outline: !0,
					get disabled() {
						return I(h);
					},
					onClick: () => E("chooseDirectory", {}, ({ directory: e }) => {
						e && Y(s, {
							...I(s),
							downloadDirectory: e
						});
					}),
					children: (e, t) => {
						c();
						var n = W();
						U((e) => k(n, e), [() => (K(Q), q(() => Q("sharedChooseFolder")))]), y(e, n);
					},
					$$slots: { default: !0 }
				}), U((e) => {
					k(i, e), k(o, (I(s), q(() => I(s).downloadDirectory)));
				}, [() => (K(Q), q(() => Q("sharedDownloadDirectory")))]), y(e, n);
			},
			$$slots: { default: !0 }
		});
		var m = J(u, 2);
		X(m, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = Pi(), r = B(n), s = j(r, !0), u = J(r, 2);
				f(u, 1, () => x, pe, (e, t) => {
					var n = i(() => _(I(t), 2));
					let r = () => I(n)[0], s = () => I(n)[1];
					var c = Mi(), u = V(c);
					d(u);
					var f, m = J(u, 2), g = j(m, !0);
					o(c), U((e) => {
						u.disabled = I(h), f !== (f = r()) && (u.value = (u.__value = f) ?? ""), k(g, e);
					}, [() => (K(Q), s(), q(() => Q(s())))]), l(a, [], u, () => (r(), I(p).cacheMode), (e) => ee(p, I(p).cacheMode = e)), y(e, c);
				});
				var m = J(u, 2), g = (e) => {
					var t = Ni(), n = B(t), r = j(n, !0), i = J(n, 2);
					A(i, {
						small: !0,
						outline: !0,
						get disabled() {
							return I(h);
						},
						onClick: () => E("chooseSharedCacheDirectory", {}, ({ cacheDirectory: e }) => {
							e && ee(p, I(p).cacheDirectory = e);
						}),
						children: (e, t) => {
							c();
							var n = W();
							U((e) => k(n, e), [() => (K(Q), q(() => Q("sharedChooseFolder")))]), y(e, n);
						},
						$$slots: { default: !0 }
					}), U(() => k(r, (I(p), q(() => I(p).cacheDirectory)))), y(e, t);
				};
				O(m, (e) => {
					I(p), q(() => I(p).cacheMode === "v2_cache") && e(g);
				});
				var v = J(m, 2), b = j(v, !0);
				U((e, t) => {
					k(s, e), k(b, t);
				}, [() => (K(Q), q(() => Q("sharedCache"))), () => (K(Q), q(() => Q("sharedCacheRestartHint")))]), y(e, n);
			},
			$$slots: { default: !0 }
		});
		var g = J(m, 2);
		X(g, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = Ii(), r = B(n), i = V(r);
				d(i);
				var a = J(i, 2), s = j(a, !0);
				o(r);
				var c = J(r, 2), l = (e) => {
					R(e, {
						strong: !0,
						dividers: !0,
						outline: !0,
						class: "option-list",
						children: (e, t) => {
							{
								let t = S(() => (K(Q), q(() => Q("sharedProxyUrl"))));
								ce(e, {
									get label() {
										return I(t);
									},
									type: "text",
									get disabled() {
										return I(h);
									},
									get value() {
										return I(p), q(() => I(p).proxyUrl);
									},
									onInput: (e) => ee(p, I(p).proxyUrl = e.currentTarget.value)
								});
							}
						},
						$$slots: { default: !0 }
					});
				}, u = (e) => {
					var t = Fi(), n = j(t, !0);
					U((e) => k(n, e), [() => (K(Q), q(() => Q("sharedProxyDesktopOnly")))]), y(e, t);
				};
				O(c, (e) => {
					I(p), q(() => I(p).proxyUrl !== null) ? e(l) : e(u, -1);
				}), U((e) => {
					i.disabled = I(h), k(s, e);
				}, [() => (K(Q), q(() => Q("sharedProxyEnabled")))]), v(i, () => I(p).proxyEnabled, (e) => ee(p, I(p).proxyEnabled = e)), y(e, n);
			},
			$$slots: { default: !0 }
		});
		var b = J(g, 2);
		X(b, {
			inset: !0,
			class: "tool-settings",
			children: (t, n) => {
				var r = Li(), i = B(r), a = j(i, !0), c = J(i, 2), l = V(c);
				d(l);
				var u = J(l, 2), m = j(u, !0);
				o(c);
				var g = J(c, 2);
				R(g, {
					strong: !0,
					dividers: !0,
					outline: !0,
					children: (t, n) => {
						var r = e(), i = B(r);
						f(i, 1, () => (I(s), q(() => I(s).dependencies)), (e) => e.name, (e, t) => {
							{
								let n = S(() => (K(Q), I(t), q(() => Q(I(t).available ? "toolAvailable" : "toolUnavailable"))));
								G(e, {
									get title() {
										return I(t), q(() => I(t).name);
									},
									get after() {
										return I(n);
									}
								});
							}
						}), y(t, r);
					},
					$$slots: { default: !0 }
				}), U((e, t) => {
					k(a, e), l.disabled = I(h), k(m, t);
				}, [() => (K(Q), q(() => Q("sharedDependencyTools"))), () => (K(Q), q(() => Q("sharedAutoUpdateDependencies")))]), v(l, () => I(p).autoUpdateDependencies, (e) => ee(p, I(p).autoUpdateDependencies = e)), y(t, r);
			},
			$$slots: { default: !0 }
		});
		var C = J(b, 2);
		X(C, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				{
					let t = S(() => (I(h), I(r), q(() => I(h) || !Object.keys(I(r)).length)));
					A(e, {
						small: !0,
						fill: !0,
						get disabled() {
							return I(t);
						},
						onClick: M,
						children: (e, t) => {
							c();
							var n = W();
							U((e) => k(n, e), [() => (K(Q), q(() => Q("save")))]), y(e, n);
						},
						$$slots: { default: !0 }
					});
				}
			},
			$$slots: { default: !0 }
		}), y(t, n);
	}, te = (e) => {
		X(e, {
			inset: !0,
			children: (e, t) => {
				A(e, {
					small: !0,
					outline: !0,
					onClick: D,
					children: (e, t) => {
						c();
						var n = W();
						U((e) => k(n, e), [() => (K(Q), q(() => Q("sharedReloadSettings")))]), y(e, n);
					},
					$$slots: { default: !0 }
				});
			},
			$$slots: { default: !0 }
		});
	};
	O(P, (e) => {
		I(s) ? e(F) : I(h) || e(te, 1);
	});
	var ne = J(P, 2), L = (e) => {
		X(e, {
			inset: !0,
			role: "status",
			children: (e, t) => {
				c();
				var n = W();
				U((e) => k(n, e), [() => (K(Q), q(() => Q("sharedSettingsWorking")))]), y(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	O(ne, (e) => {
		I(h) && e(L);
	});
	var re = J(ne, 2), ie = (e) => {
		{
			let t = S(() => I(b) ? "error-message" : "");
			X(e, {
				inset: !0,
				role: "status",
				get class() {
					return I(t);
				},
				children: (e, t) => {
					c();
					var n = W();
					U(() => k(n, I(g))), y(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	};
	O(re, (e) => {
		I(g) && e(ie);
	}), y(t, N), xe();
}
// src/options/SettingsPage.svelte
var Vi = L("<button type=\"button\"> </button> <button type=\"button\"> </button>", 1), Hi = L("<div><!></div>"), Ui = L("<!> <div class=\"options-content\"><!> <!> <div><!></div></div>", 1);
function Wi(e, t) {
	w(t, !1);
	let n = Z("extension"), r = Z(!1);
	C(() => {
		document.title = `${Q("settings")} · yt-dlp-gui`;
	});
	function i() {
		Y(n, "shared"), Y(r, !0);
	}
	m(), F(e, {
		name: "settings",
		class: "options-page",
		children: (e, t) => {
			var a = Ui(), s = B(a);
			{
				let e = S(() => Q("settings"));
				se(s, { get title() {
					return I(e);
				} });
			}
			var c = J(s, 2), l = V(c);
			X(l, {
				inset: !0,
				children: (e, t) => {
					ge(e, {
						strong: !0,
						children: (e, t) => {
							var r = Vi(), a = B(r);
							let o;
							var s = j(a, !0), c = J(a, 2);
							let l;
							var u = j(c, !0);
							U((e, t) => {
								o = T(a, 1, "button", null, o, { "button-active": I(n) === "extension" }), p(a, "aria-pressed", I(n) === "extension"), k(s, e), l = T(c, 1, "button", null, l, { "button-active": I(n) === "shared" }), p(c, "aria-pressed", I(n) === "shared"), k(u, t);
							}, [() => Q("extensionOptionsTab"), () => Q("sharedOptionsTab")]), H("click", a, () => Y(n, "extension")), H("click", c, i), y(e, r);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var u = J(l, 2), d = (e) => {
				var t = Hi();
				Bi(V(t), {}), o(t), U(() => p(t, "hidden", I(n) !== "shared")), y(e, t);
			};
			O(u, (e) => {
				I(r) && e(d);
			});
			var f = J(u, 2);
			Ai(V(f), {}), o(f), o(c), U(() => p(f, "hidden", I(n) !== "extension")), y(e, a);
		},
		$$slots: { default: !0 }
	}), xe();
}
he(["click"]);
// src/popup/App.svelte
function Gi(e, t) {
	w(t, !1);
	let n = s(t, "navigation", 28, () => ({
		key: null,
		route: "/"
	})), r = s(t, "options", 8, !1), i = matchMedia("(prefers-color-scheme: dark)"), o = Z(i.matches), c = {
		name: "yt-dlp-gui",
		id: "me.kannagi.ytdlpgui.extension",
		theme: "md",
		touch: _e,
		routes: r() ? [{
			path: "/",
			component: Wi
		}] : hi,
		smartSelect: {
			openIn: "page",
			closeOnSelect: !0,
			scrollToSelectedItem: !0,
			searchbar: !1
		}
	};
	C(() => {
		let e = (e) => {
			Y(o, e.matches);
		};
		if (i.addEventListener("change", e), r()) return $.initOptions(), () => {
			i.removeEventListener("change", e), $.destroy();
		};
		let t = !1, a = null, s = 0, c = $.subscribe((e) => {
			e.pageResetRevision !== s && (s = e.pageResetRevision, n(n().route = "/", !0), a && a.currentRoute?.url !== "/" && a.back("/", {
				force: !0,
				animate: !1
			}));
		}), l = (e) => {
			t || $e(chrome.storage.session, n(), e?.url).catch(() => {});
		};
		return x((e) => {
			t || (a = e.views.main?.router, a && (n().route !== "/" && a.navigate(n().route, { animate: !1 }), a.on("routeChange", l)));
		}), $.init(), () => {
			i.removeEventListener("change", e), t = !0, c(), a?.off("routeChange", l), $.destroy();
		};
	}), m(), P(e, a(() => c, {
		get dark() {
			return I(o);
		},
		children: (e, t) => {
			Se(e, {
				main: !0,
				url: "/",
				class: "popup-view"
			});
		},
		$$slots: { default: !0 }
	})), xe();
}
// src/popup/main.js
r.use(M);
var Ki = document.getElementById("app");
if (Ki.hasAttribute("data-options")) D(Gi, {
	target: Ki,
	props: { options: !0 }
});
else {
	let e = Ke(Ki), t = await Qe(chrome.tabs, chrome.storage.session, (e, t) => chrome.runtime.sendMessage({
		type: "YT_DLP_GUI_ANALYSIS_SNAPSHOT",
		request: {
			sourceTabId: e,
			url: t,
			playlistScope: "current"
		}
	})).catch(() => ({
		key: null,
		route: "/"
	}));
	D(Gi, {
		target: Ki,
		props: { navigation: t }
	}), window.addEventListener("unload", e, { once: !0 });
}
