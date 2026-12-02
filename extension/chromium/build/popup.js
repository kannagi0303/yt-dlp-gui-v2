import { $ as e, A as t, B as n, C as r, Ct as i, D as a, Dt as o, E as s, Et as c, F as l, H as u, I as d, J as f, K as p, L as m, M as h, N as g, O as _, Ot as v, P as y, Q as b, R as x, S, St as C, T as w, Tt as T, V as E, W as D, X as O, Z as k, _ as A, _t as j, a as M, at as N, b as ee, bt as P, c as F, ct as I, d as L, dt as R, et as z, f as B, ft as te, g as ne, gt as V, h as re, ht as H, it as ie, j as U, k as ae, kt as oe, l as se, lt as W, m as ce, mt as le, n as ue, nt as de, o as fe, ot as pe, p as G, pt as K, q as me, r as he, rt as q, s as ge, st as _e, t as ve, tt as J, u as ye, v as be, vt as Y, wt as xe, x as Se, xt as Ce, y as X, yt as Z, z as we } from "./chunks/framework7-interaction-policy-D03aOWRd.js";
import { a as Te, c as Ee, d as De, f as Oe, n as ke, o as Ae, p as je, s as Me, u as Ne } from "./chunks/native-protocol-D6BjS4u6.js";
import { t as Pe } from "./chunks/url-validation-C_f4A-2G.js";
import { t as Q } from "./chunks/i18n-l988ANnP.js";
import { t as Fe } from "./chunks/site-permission-request-Bs_ZK7_e.js";
// src/popup/popup-host.js
var Ie = 480, Le = 25, Re = 600;
function ze(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t : 0;
}
function Be(e) {
	return Math.max(Le, Math.min(Re, Math.ceil(e)));
}
function Ve(e) {
	return e.querySelector(".page-current") || e.querySelector(".page");
}
function He(e) {
	return e?.querySelector(":scope > .page-content") || null;
}
function Ue(e) {
	return e?.dataset.name || "";
}
function We(e) {
	return [
		"format-grid",
		"smart-select-page",
		"time-range",
		"chapter-range",
		"gallery-format"
	].includes(Ue(e));
}
function Ge(e) {
	let t = e.getBoundingClientRect(), n = getComputedStyle(e), r = ze(n.paddingTop), i = ze(n.paddingBottom), a = r;
	for (let n of e.children) {
		if (!n.getClientRects().length) continue;
		let r = n.getBoundingClientRect(), i = getComputedStyle(n), o = r.bottom - t.top + e.scrollTop;
		a = Math.max(a, o + ze(i.marginBottom));
	}
	return Be(a + i);
}
function Ke(e, t) {
	let n = `${Be(e)}px`;
	document.documentElement.style.height = n, document.body.style.height = n, t.style.height = n;
}
function qe(e) {
	if (!e) return () => {};
	document.documentElement.style.width = `${Ie}px`, document.body.style.width = `${Ie}px`, e.style.width = `${Ie}px`, Ke(Le, e);
	let t = 0, n = !1, r = null, i = () => {
		if (t = 0, n) return;
		let i = Ve(e), a = He(i);
		if (!a) return;
		let o = Ue(i);
		o === "detail" || o === "gallery-detail" ? (r = Ge(a), Ke(r, e)) : r != null && We(i) ? Ke(r, e) : (r = null, Ke(Ge(a), e));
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
var Je = "popupRoute", Ye = /^\/gallery\/(0|[1-9]\d*)\/(?:format\/)?$/, Xe = /^\/item\/(0|[1-9]\d*)\/(?:format\/(video|audio)\/|time-range\/|chapter-range\/)?$/;
function Ze(e) {
	return e === "/" || typeof e == "string" && (Xe.test(e) || Ye.test(e)) ? e : "/";
}
function Qe(e, t) {
	return `${Je}:tab:${e}:${je(t)}`;
}
async function $e(e, t, n = async () => {}) {
	let [r] = await e.query({
		active: !0,
		currentWindow: !0
	}), i = Number.isInteger(r?.id) ? r.id : null, a = je(r?.url || "");
	if (i === null || !a) return {
		key: null,
		route: "/"
	};
	await n(i, a);
	let o = Qe(i, a);
	return r.status === "loading" ? {
		key: o,
		route: "/"
	} : {
		key: o,
		route: Ze((await t.get(o))[o]?.route)
	};
}
function et(e, t, n) {
	return !t?.key || Ze(n) !== n ? Promise.resolve() : e.set({ [t.key]: { route: Ze(n) } });
}
// ../assets/site-icons/catalog.json
var tt = [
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
function nt(e) {
	let t;
	try {
		let n = new URL(e);
		if (!["http:", "https:"].includes(n.protocol)) return "";
		t = n.hostname.toLowerCase();
	} catch {
		return "";
	}
	let n = tt.find((e) => e.hosts.some((e) => t === e || t.endsWith(`.${e}`)));
	return n ? `resources/site-icons/${n.file}` : "";
}
// src/shared/gallery-download-mode.js
var rt = "galleryDownloadMode", it = Object.freeze(["browser-files", "v2-direct"]);
function at(e) {
	return e === "v2-zip" ? "v2-direct" : it.includes(e) ? e : "browser-files";
}
function ot(e) {
	return at(e) === "v2-direct" ? "galleryModeV2Direct" : "galleryModeBrowserFiles";
}
function st(e) {
	return at(e) === "browser-files";
}
function ct(e) {
	return [...new Set(e.flatMap((e) => e.media || []).map((e) => {
		let t = new URL(e.url);
		if (!["http:", "https:"].includes(t.protocol) || t.username || t.password) throw Error("Invalid media download URL.");
		return `${t.origin}/*`;
	}))];
}
function lt(e, t) {
	return e.filter((e) => e.downloadUrl).map((e) => ({
		action: "download",
		backend: "g",
		url: e.downloadUrl,
		archiveMode: "files",
		title: e.title,
		sourcePageUrl: t.sourceUrl,
		...e.sourceScope === "timeline" ? { timelineRange: Ae(e, t) } : {},
		sourceTabId: t.sourceTabId,
		sourceItemIndex: e.index
	}));
}
// src/shared/analysis-backend-routing.js
function ut(e) {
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
function dt(e, t) {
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
function ft(e, t, n) {
	if (!["y", "g"].includes(t) || !n || !Array.isArray(n.items)) return !1;
	let r = e.analysisByBackend?.[t];
	if (!r) return !0;
	let i = Number(r.startedAt || 0), a = Number(n.startedAt || 0);
	return i && a && i !== a ? a > i : !(!r.analyzing && n.analyzing && i === a);
}
function pt(e, t, n) {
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
function mt(e) {
	let t = Number(e);
	return Number.isSafeInteger(t) && t >= 0 ? t : null;
}
function ht(e = {}) {
	let t = mt(e.rangeStartSeconds), n = mt(e.rangeEndSeconds);
	return t !== null && n !== null && n > t ? {
		startSeconds: t,
		endSeconds: n
	} : null;
}
function gt(e) {
	let t = String(e || "").trim();
	if (!t) return null;
	let n = t.split(":");
	if (n.length < 1 || n.length > 3 || n.some((e) => !/^\d+$/.test(e))) return null;
	let r = n.map(Number);
	return r.some((e) => !Number.isSafeInteger(e)) || n.length >= 2 && r.at(-1) >= 60 || n.length === 3 && r[1] >= 60 ? null : n.length === 1 ? r[0] : n.length === 2 ? r[0] * 60 + r[1] : r[0] * 3600 + r[1] * 60 + r[2];
}
function _t(e) {
	let t = mt(e) || 0;
	return [
		Math.floor(t / 3600),
		Math.floor(t % 3600 / 60),
		t % 60
	].map((e) => String(e).padStart(2, "0")).join(":");
}
// src/shared/download-chapter-range.js
function vt(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters.length : 0;
	return !Array.isArray(t.chapterIndices) || n === 0 ? [] : [...new Set(t.chapterIndices)].filter((e) => Number.isSafeInteger(e) && e >= 0 && e < n).sort((e, t) => e - t);
}
function yt(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters : [], r = vt(e, t), i = [];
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
function bt(e) {
	let t = String(e.resolution || "").match(/(\d+)\s*x\s*(\d+)/i);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function xt(e, t) {
	let n = Number(e[t]);
	return Number.isFinite(n) ? n : 0;
}
function St(e, t) {
	return bt(t) - bt(e) || xt(t, "fps") - xt(e, "fps") || xt(t, "bitrate") - xt(e, "bitrate") || xt(t, "filesize") - xt(e, "filesize");
}
function Ct(e, t) {
	return xt(t, "bitrate") - xt(e, "bitrate") || xt(t, "sampleRate") - xt(e, "sampleRate") || xt(t, "filesize") - xt(e, "filesize");
}
function wt(e, t) {
	let n = e.formats || [];
	if (t === "audio") {
		let e = n.filter((e) => e.kind === "audio" && Ot(e)), t = n.filter((e) => e.kind === "muxed" && Ot(e));
		return (e.length ? e : t).slice().sort(Ct);
	}
	return n.filter((e) => e.kind === "video" || e.kind === "muxed").slice().sort(St);
}
function Tt(e, t) {
	let n = wt(e, t), r = t === "audio" ? e.defaultAudio : e.defaultVideo;
	return n.some((e) => e.id === r) ? r : n.at(0)?.id || "";
}
function Et(e) {
	return ["video", "audio"].filter((t) => wt(e, t).length > 0);
}
function Dt(e) {
	return (e.subtitles || []).filter((e) => e.language?.toLowerCase() !== "live_chat");
}
function Ot(e) {
	return kt(e) === "present";
}
function kt(e) {
	if ([
		"present",
		"absent",
		"unknown"
	].includes(e.audioPresence)) return e.audioPresence;
	let t = String(e.audioCodec || (e.kind === "audio" ? e.codec : "")).trim().toLowerCase();
	return t && t !== "none" || Number(e.sampleRate) > 0 ? "present" : e.kind === "video" ? "unknown" : "absent";
}
function At(e) {
	let t = (e.formats || []).map(kt);
	return t.includes("present") ? "present" : t.includes("unknown") ? "unknown" : "absent";
}
function jt(e, t, n) {
	return e === "video" ? n?.kind !== "muxed" && t.length > 0 : t.length !== 1 || t[0].kind !== "muxed";
}
function Mt(e, t) {
	let n = String(e || "").trim().toLowerCase();
	return t.some((e) => n.startsWith(e));
}
function Nt(e) {
	return [...new Set(e.filter(Boolean))];
}
function Pt(e) {
	let t = e?.audioCodec || e?.codec;
	return Mt(t, ["mp4a", "aac"]) ? "m4a" : Mt(t, ["opus"]) ? "opus" : Mt(t, ["vorbis"]) ? "vorbis" : Mt(t, ["mp3"]) ? "mp3" : [
		"m4a",
		"opus",
		"aac",
		"mp3",
		"flac",
		"vorbis",
		"alac"
	].includes(e?.audioExt || e?.ext) ? e.audioExt || e.ext : "m4a";
}
function Ft(e, t) {
	let n = e.formats || [];
	if (t.contentKind === "audio") return Nt([
		Pt(n.find((e) => e.id === t.audioFormatId)),
		"mp3",
		"m4a",
		"flac",
		"opus",
		"aac",
		"vorbis",
		"alac"
	]);
	let r = n.find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : n.find((e) => e.id === t.audioFormatId), a = [];
	return Mt(r?.codec, [
		"h264",
		"h.264",
		"avc",
		"hevc",
		"h265",
		"h.265",
		"av1",
		"av01"
	]) && Mt(i?.audioCodec || i?.codec, [
		"aac",
		"mp4a",
		"mp3"
	]) && a.push("mp4"), Mt(r?.codec, [
		"vp8",
		"vp9",
		"vp09",
		"av1",
		"av01"
	]) && Mt(i?.audioCodec || i?.codec, ["opus", "vorbis"]) && a.push("webm"), r?.kind === "muxed" && [
		"mp4",
		"webm",
		"mkv"
	].includes(r.ext) && a.unshift(r.ext), !i && [
		"mp4",
		"webm",
		"mkv"
	].includes(r?.ext) && a.unshift(r.ext), Nt([...a, "mkv"]);
}
function It(e, t) {
	return t.outputFormat ? t.outputFormat : Ft(e, t).at(0) || (t.contentKind === "audio" ? "m4a" : "mkv");
}
function Lt(e, t) {
	let n = {
		contentKind: t,
		videoFormatId: t === "video" ? Tt(e, "video") : "",
		audioFormatId: Tt(e, "audio"),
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
	return n.outputFormat = It(e, n), n;
}
function Rt(e, t = "unknown") {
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
function zt(e, t) {
	let n = t.contentKind === "audio", r = e.formats || [], i = n ? null : r.find((e) => e.id === t.videoFormatId), a = r.find((e) => e.id === t.audioFormatId);
	if (n && !a) throw Error(Q("selectAudioFormat"));
	if (!n && !i) throw Error(Q("selectVideoFormat"));
	let o = r.some((e) => e.kind === "audio" && Ot(e));
	if (!n && i.kind === "video" && o && (!a || a.kind !== "audio")) throw Error(Q("selectMergeAudioFormat"));
	let s = !n && i.kind === "muxed", c = ht(t), l = yt(e, t), u = [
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
		outputFormat: t.outputFormat || It(e, t),
		playlistScope: "current"
	};
}
// src/shared/page-snapshot.js
function Bt(e = document, t = location.href) {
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
	let C = x ? n(b.querySelector("ytd-watch-metadata h1, #title h1")?.textContent) : "", w = b ? x ? b.querySelector("video") : null : e.querySelector("video"), T = w || e.querySelector("audio"), E = s("meta[property=\"og:type\"]").toLowerCase(), D = (Array.isArray(f?.["@type"]) ? f["@type"] : [f?.["@type"]]).map((e) => String(e || "").toLowerCase()), O = _ > 0 || E.includes("video") || D.includes("videoobject"), k = v > 0 || E.includes("audio") || D.includes("audioobject"), A = O && k ? "mixed" : O ? "video" : k ? "audio" : "", j = [...e.querySelectorAll("main video, [role=\"main\"] video, article video")].filter((e) => !e.closest?.("aside, nav, footer, header, [aria-hidden=\"true\"]")), M = x ? w : o && j.length === 1 ? j[0] : o && _ === 1 && (f || E.includes("video")) ? w : null, N = /^https?:\/\/(?:www\.)?instagram\.com\//i.test(t) && /^https?:\/\/[^/]+\/(?:p|reels?|tv)\/[^/?#]+/i.test(t), ee = e.querySelector("[role=\"dialog\"]") || e, P = N && ee.querySelectorAll("article").length <= 1 ? [...ee.querySelectorAll("article img, main img, [role=\"main\"] img")].filter((e) => e.complete && e.naturalWidth >= 160 && e.naturalHeight >= 160).map((e) => l(e.currentSrc || e.src)).filter(Boolean).slice(0, 4) : [], F = r("meta[property=\"og:url\"]"), I = F ? i(F) === i(t) : o, L = r("meta[name=\"twitter:url\"]"), R = L ? i(L) === i(t) : I, z = [
		...I ? [r("meta[property=\"og:image:secure_url\"]"), r("meta[property=\"og:image\"]")] : [],
		...R ? [r("meta[name=\"twitter:image\"]")] : [],
		...o ? [s("meta[itemprop=\"thumbnailUrl\"]"), e.querySelector("link[rel=\"image_src\"]")?.href] : []
	].map(l).filter(Boolean), B = f?.thumbnailUrl || f?.image, te = [...new Set([
		...(Array.isArray(B) ? B : [B]).slice(0, 8).map(l),
		...p,
		...z
	].filter(Boolean))], ne = [...new Set([
		...P,
		...te,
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
		ne = [...new Set(t.map(l).filter(Boolean))].filter((e) => {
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
		thumbnailUrl: ne[0] || "",
		thumbnailCandidates: ne,
		thumbnailMetadataCandidates: te,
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
function Vt() {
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
function Ht(e) {
	try {
		let t = new URL(e);
		if (!/(^|\.)youtube\.com$/i.test(t.hostname)) return "";
		let n = t.pathname === "/watch" ? t.searchParams.get("v") : t.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
		return /^[\w-]{11}$/.test(n || "") ? n : "";
	} catch {
		return "";
	}
}
function Ut(e) {
	let t = Ht(e?.url);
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
function Wt(e, t) {
	let n = Ht(e?.url);
	if (!n || n !== t?.videoId || n !== Ht(t?.url)) return e;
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
function Gt(e = document, t = location.href) {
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
function Kt(e) {
	try {
		let t = new URL(e);
		return /(^|\.)(?:x|twitter)\.com$/i.test(t.hostname) && t.pathname.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/)?.[1] || "";
	} catch {
		return "";
	}
}
function qt(e, t) {
	let n = Kt(e?.url);
	if (!n) return e;
	let r = t?.postId === n && Kt(t?.url) === n && Array.isArray(t.thumbnailCandidates) ? [...new Set(t.thumbnailCandidates.slice(0, 8).filter((e) => {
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
function Jt(e) {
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
function Yt(e = document, t = location.href) {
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
function Xt(e, t) {
	let n = Jt(e?.url);
	if (!n) return e;
	let r = t?.profileHandle === n && Jt(t?.url) === n, i = [.../* @__PURE__ */ new Set([...e.thumbnailMetadataCandidates || [], ...r && Array.isArray(t.thumbnailCandidates) ? t.thumbnailCandidates : []])].slice(0, 20).filter((e) => {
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
function Zt(e) {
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
async function Qt(e) {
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
		let e = await t(Bt);
		if (!(e?.schemaVersion >= 1 && e.schemaVersion <= 3)) return null;
		let n = e;
		if (Kt(e.url)) {
			let r = null;
			try {
				r = await t(Gt);
			} catch {}
			n = qt(e, r);
		} else if (Jt(e.url)) {
			let r = null;
			try {
				r = await t(Yt);
			} catch {}
			n = Xt(e, r);
		} else if (Ht(e.url)) {
			let r = null;
			try {
				r = await t(Vt, "MAIN");
			} catch {}
			n = Ut(Wt(e, r));
		}
		return Zt(n);
	} catch {
		return null;
	}
}
// src/popup/popup-page-source.js
function $t({ captureSnapshot: e, onPage: t, onSnapshot: n, onError: r }) {
	let i = 0, a = !1, o = null, s, c, l = (e, t) => e?.id === t?.id && je(e?.url) === je(t?.url);
	async function u(t, r) {
		let o = await e(t.id);
		if (a || r !== i) return;
		let s = await chrome.tabs.get(t.id);
		a || r !== i || (l(t, s) ? o?.url && je(o.url) !== je(s.url) || n(s, o) : await d(s));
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
function en(e) {
	let t = (e.analysisByBackend.y?.items || []).map((e, t) => ({
		backend: "y",
		index: t,
		key: `y:${t}`,
		item: e
	})), n = Oe(e.analysisByBackend.g?.items || [], e.sourceUrl).map((e, t) => ({
		backend: "g",
		index: t,
		key: `g:${e.key}`,
		item: e
	}));
	return [...t, ...n];
}
function tn(e, t, n = en(e).length) {
	if (n === 1) return !0;
	let r = e.selectionsByBackend[t.backend];
	return t.backend === "y" ? r.has(t.index) : t.item.sourceItemIndices.every((e) => r.has(e));
}
function nn(e) {
	let t = en(e);
	return t.filter((n) => tn(e, n, t.length));
}
function rn(e, t) {
	return at(e.galleryModes[t.key] ?? e.galleryDownloadMode);
}
function an(e) {
	let t = nn(e);
	return {
		selected: t,
		browserOnly: t.length > 0 && t.every((t) => t.backend === "g" && st(rn(e, t.item))),
		disabled: !t.length || e.busy || e.analysisRunning || e.downloadRunning || t.some((t) => t.backend === "g" && !st(rn(e, t.item)) && !t.item.downloadUrl)
	};
}
// src/shared/analysis-tool-preferences.js
var on = "analysisToolPreferences", sn = "analysisToolDetection";
function cn(e) {
	return {
		y: e?.y !== !1,
		g: e?.g !== !1
	};
}
function ln(e) {
	let t = cn(e);
	return ["y", "g"].filter((e) => t[e]);
}
function un(e, t = Date.now()) {
	return {
		y: typeof e?.ytDlpAvailable == "boolean" ? e.ytDlpAvailable : null,
		g: typeof e?.galleryDlAvailable == "boolean" ? e.galleryDlAvailable : null,
		checkedAt: t
	};
}
function dn(e) {
	return {
		y: e.y !== !1,
		g: e.g !== !1
	};
}
// src/options/options-source.js
var fn = "optionsSource";
async function pn(e, t) {
	let n = null;
	if (Number.isInteger(e)) try {
		n = {
			tabId: e,
			origin: new URL(Pe(t)).origin
		};
	} catch {}
	await chrome.storage.session.set({ [fn]: n }), await chrome.runtime.openOptionsPage();
}
async function mn() {
	let e = (await chrome.storage.session.get(fn))[fn];
	return e !== void 0 && await chrome.storage.session.remove(fn), e;
}
async function hn(e) {
	if (!e || !Number.isInteger(e.tabId)) return "";
	let t = await chrome.tabs.get(e.tabId).catch(() => null);
	try {
		let n = Pe(t?.url);
		return new URL(n).origin === e.origin ? n : "";
	} catch {
		return "";
	}
}
// src/popup/popup-controller.js
var gn = "YT_DLP_GUI_ANALYSIS_EVENT";
function _n() {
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
		analysisTools: cn(),
		toolDetection: null,
		toolDetectionRunning: !1,
		toolPreferenceSaving: !1,
		toolSettingsMessage: "",
		toolSettingsError: !1
	};
}
function vn(e) {
	return Math.max(1, Math.min(100, Math.round(Number(e) || 32)));
}
function yn(e, t = "off") {
	return [
		"off",
		"download",
		"embed"
	].includes(e) ? e : t;
}
function bn(e, t = "off") {
	return [
		"off",
		"download",
		"embed"
	].includes(e.chapterMode) ? e.chapterMode : e.chapters === "split" ? "download" : e.chapters === "full" ? "off" : yn(t);
}
function xn(e) {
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
function Sn() {
	let e = h(_n()), t, n = chrome.runtime.getURL("resources/extractor-index.json"), r = 0, i = 0, a = "", o = !1, s = (t) => e.update((e) => ({
		...e,
		...t
	})), c = $t({
		captureSnapshot: Qt,
		onPage(t, n, r) {
			if (s({
				sourceTabId: t.id,
				sourceUrl: t.url || ""
			}), !n) return;
			let i = U(e);
			s({
				pageResetRevision: i.pageResetRevision + +!!r,
				sourcePageSnapshot: null,
				sourcePageTitle: "",
				sourceSiteIconUrl: chrome.runtime.getURL(nt(t.url || "") || "resources/site-icons/Web.svg"),
				analysisRunning: !1,
				busy: !i.analysisRunning && i.busy,
				messageText: "",
				messageError: !1,
				helpUrl: ""
			}), D(t.url || "").catch((n) => {
				!o && U(e).sourceUrl === (t.url || "") && u(n.message, !0);
			});
		},
		onSnapshot(e, t) {
			s({
				sourcePageSnapshot: t,
				sourcePageTitle: String(t?.title || e.title || "").trim()
			});
		},
		onError(e) {
			u(e.message, !0);
		}
	}), l = (e) => {
		a = e.message || Q("matcherIndexLoadFailed"), o || s({
			recognized: null,
			recognitionPending: !1,
			recognitionText: a,
			recognitionVisible: !0
		});
	}, u = (e = "", t = !1, n = "") => s({
		messageText: e,
		messageError: t,
		helpUrl: n
	}), d = (t, n = "", r = U(e)) => {
		let i = String(t || "").trim(), a = i.toLowerCase(), o = "";
		try {
			o = new URL(r.sourceUrl).hostname.toLowerCase().replace(/^www\./, "");
		} catch {}
		let s = r.sourcePageSnapshot, c = !!(s?.mediaKind || Number(s?.mediaElementCount)), l = a.includes("no media found"), d = (o === "reddit.com" || o.endsWith(".reddit.com")) && !!s && !c && a.includes("[generic]") && a.includes("http error 403") && a.includes("blocked"), f = l || d;
		u(f ? Q("noDownloadableMedia") : Q("analysisFailed", { message: i }), !f, f ? "" : n);
	}, f = (t, n = U(e)) => `${t}:tab:${n.sourceTabId}:${n.analysisStorageScope ?? n.playlistScope}:${je(n.sourceUrl)}`;
	function p(e, t) {
		return !!(t && (e.subtitles || []).find((e) => e.language === t)?.automatic);
	}
	function m(t, n = {}) {
		let r = n.contentKind === "audio" && wt(t, "audio").length ? "audio" : "video", i = Lt(t, r), a = vt(t, n), o = a.length ? null : ht(n), s = yn(n.thumbnailMode ?? U(e).analysis?.thumbnailMode), c = r === "video" && n.subtitleLanguage || "", l = c ? yn(n.subtitleMode, n.subtitleLanguage ? "download" : "off") : "off", u = !o && a.length === 0 && t.chapterCount > 0 ? bn(n, U(e).analysis?.chapterMode) : "off", d = n.outputFormat || i.outputFormat;
		return {
			...i,
			fileName: typeof n.fileName == "string" ? n.fileName : t.title || "",
			rangeStartSeconds: o?.startSeconds ?? null,
			rangeEndSeconds: o?.endSeconds ?? null,
			chapterIndices: a,
			videoFormatId: r === "video" ? n.videoFormat || i.videoFormatId : "",
			audioFormatId: n.audioFormat || i.audioFormatId,
			subtitleLanguage: c,
			subtitleAutomatic: r === "video" && p(t, n.subtitleLanguage),
			subtitleMode: l,
			chapterMode: u,
			splitChapters: ["download", "embed"].includes(u),
			useAria2: !1,
			thumbnailMode: s,
			outputFormat: s === "embed" && d === "webm" ? "mkv" : d
		};
	}
	function g(t, n) {
		let r = U(e), i = r.analysis?.items?.[t];
		if (!i) return null;
		let a = r.choices[t] || {}, o = vt(i, a), s = o.length ? null : ht(a), c = Et(i), l = n && c.includes(n) ? n : a.contentKind === "audio" && c.includes("audio") ? "audio" : "video", u = wt(i, "video"), d = l === "audio" ? wt(i, "audio") : wt(i, "audio").filter((e) => e.kind === "audio"), f = u.some((e) => e.id === a.videoFormat) ? a.videoFormat : Tt(i, "video"), h = d.some((e) => e.id === a.audioFormat) ? a.audioFormat : Tt(i, "audio"), g = {
			...m(i, a),
			contentKind: l,
			videoFormatId: l === "video" ? f : "",
			audioFormatId: h
		}, _ = Ft(i, g), v = It(i, g), y = _.includes(a.outputFormat) ? a.outputFormat : _.includes(v) ? v : _[0] || "", b = yn(a.thumbnailMode ?? r.analysis?.thumbnailMode), x = l === "video" && a.subtitleLanguage || "", S = x ? yn(a.subtitleMode, a.subtitleLanguage ? "download" : "off") : "off", C = !s && o.length === 0 && i.chapterCount > 0 ? bn(a, r.analysis?.chapterMode) : "off";
		return b === "embed" && y === "webm" && (y = "mkv"), {
			...a,
			fileName: typeof a.fileName == "string" ? a.fileName : i.title || "",
			rangeStartSeconds: s?.startSeconds ?? null,
			rangeEndSeconds: s?.endSeconds ?? null,
			chapterIndices: o,
			contentKind: l,
			videoFormat: f,
			audioFormat: h,
			subtitleLanguage: x,
			subtitleAutomatic: l === "video" && p(i, a.subtitleLanguage),
			subtitleMode: S,
			chapterMode: C,
			chapters: ["download", "embed"].includes(C) ? "split" : "full",
			useAria2: !1,
			thumbnailMode: b,
			outputFormat: y
		};
	}
	function _(e) {
		s({ choices: e }), chrome.storage.session.set({ [f("choices")]: e });
	}
	function v(t, n, r = !0) {
		let i = U(e), a = i.choices[t] || {}, o = { ...n };
		[
			"off",
			"download",
			"embed"
		].includes(o.chapterMode) && (o.chapters = o.chapterMode === "off" ? "full" : "split", o.chapterMode !== "off" && (o.rangeStartSeconds = null, o.rangeEndSeconds = null, o.chapterIndices = [])), o.thumbnailMode === "embed" && (o.outputFormat ?? a.outputFormat) === "webm" ? o.outputFormat = "mkv" : o.outputFormat === "webm" && (o.thumbnailMode ?? a.thumbnailMode) === "embed" && (o.thumbnailMode = "download");
		let c = {
			...i.choices,
			[t]: {
				...a,
				...o
			}
		};
		if (s({ choices: c }), r) {
			let e = g(t, c[t].contentKind);
			e && (c[t] = e);
		}
		_({ ...c });
	}
	function y(e, t) {
		if (!e) return !1;
		try {
			return zt(e, m(e, t)), !0;
		} catch {
			return !1;
		}
	}
	function b(t, n) {
		let r = U(e), i = Oe(r.analysisByBackend.g?.items, r.sourceUrl)[t];
		if (!i) return;
		let a = new Set(r.selectionsByBackend.g);
		for (let e of i.sourceItemIndices) n ? a.add(e) : a.delete(e);
		s({ selectionsByBackend: {
			...r.selectionsByBackend,
			g: new Set(a)
		} }), chrome.storage.session.set({ [`${f("selection", r)}:g`]: [...a].sort((e, t) => e - t) });
	}
	function x(t, n = U(e)) {
		if (n.playlistScope !== "current" || t.items?.length !== 1 || !n.sourcePageSnapshot) return;
		let r = t.items[0];
		!String(r.title || "").trim() && n.sourcePageSnapshot.title && (r.title = n.sourcePageSnapshot.title), !String(r.thumbnail || "").trim() && n.sourcePageSnapshot.thumbnailUrl && (r.thumbnail = n.sourcePageSnapshot.thumbnailUrl), !String(r.creator || "").trim() && n.sourcePageSnapshot.creator && (r.creator = n.sourcePageSnapshot.creator), !String(r.duration || "").trim() && Number.isFinite(n.sourcePageSnapshot.mediaDurationSeconds) && n.sourcePageSnapshot.mediaDurationSeconds >= 0 && (r.duration = String(n.sourcePageSnapshot.mediaDurationSeconds));
	}
	function S(t) {
		if (!t?.ok || !t.data?.request) {
			t?.message && d(t.message, t.helpUrl);
			return;
		}
		let n = t.data, r = U(e), i = r.unifiedAnalysis ? {
			ok: !0,
			data: r.unifiedAnalysis
		} : null;
		if (Ne(i, t)?.data !== n) return;
		s({
			unifiedAnalysis: n,
			analysisStorageScope: n.request.playlistScope ?? r.analysisStorageScope ?? r.playlistScope
		});
		for (let t of ["y", "g"]) {
			let r = n[t === "y" ? "yt-dlp" : "gallery-dl"], i = r?.status || "pending", a = r?.info || {}, o = ["pending", "analyzing"].includes(i);
			C(t, {
				...a,
				items: r?.items || [],
				backend: t,
				status: i,
				analyzing: o,
				phase: a.phase || (o ? "preparing" : "complete"),
				host: n.request.host,
				schemaVersion: 22,
				startedAt: n.request.startedAt,
				updatedAt: n.request.updatedAt
			}), s({ analysisErrors: {
				...U(e).analysisErrors,
				[t]: ["failed", "interrupted"].includes(i) ? a.message || n.request.message || Q("nativeAnalysisFailed") : ""
			} });
		}
		let a = ["y", "g"].filter((e) => ![
			"notMatched",
			"disabled",
			"pending"
		].includes(n[e === "y" ? "yt-dlp" : "gallery-dl"]?.status)), o = n.request.status === "analyzing";
		if (s({ analysisRunning: o }), !o && n["yt-dlp"]?.info?.playlistRequired && s({
			playlistScope: "playlist",
			playlistSelectable: !1,
			scopeLabel: Q("fullPlaylist")
		}), !o && !a.length) s({
			analysis: null,
			analysisView: "idle",
			analysisPhase: "complete"
		}), u(Q("noMatchingExtractor"), !0);
		else if (!o && a.length && !a.some((t) => U(e).analysisByBackend[t]?.items?.length)) {
			let r = a.map((e) => n[e === "y" ? "yt-dlp" : "gallery-dl"]?.info?.message || "").filter(Boolean).join(" / ");
			r && !Object.values(U(e).analysisErrors).some(Boolean) && d(r, t.helpUrl);
		}
	}
	function C(t, n) {
		if (!["y", "g"].includes(t)) return;
		let r = U(e);
		if (!ft(r, t, n)) return;
		t === "y" && x(n, r);
		let i = {
			...r.analysisByBackend,
			[t]: n
		}, a = new Set(r.selectionsByBackend[t]), o = r.knownCountsByBackend[t] || 0;
		for (let e = o; e < n.items.length; e += 1) a.add(e);
		for (let e of a) e >= n.items.length && a.delete(e);
		let c = Object.values(i).some((e) => !!e?.analyzing);
		if (s({
			analysisByBackend: i,
			analysis: i.y,
			selectionsByBackend: {
				...r.selectionsByBackend,
				[t]: a
			},
			knownCountsByBackend: {
				...r.knownCountsByBackend,
				[t]: Math.max(o, n.items.length)
			},
			analysisPhase: Object.values(i).find((e) => e?.analyzing)?.phase || "complete",
			analysisView: Object.values(i).some((e) => e?.items?.length) ? "results" : c ? "loading" : "idle",
			analysisRunning: c
		}), !n.analyzing && !n.stopped) {
			let e = `${f("selection")}${t === "g" ? ":g" : ""}`;
			chrome.storage.session.set({ [e]: [...a].sort((e, t) => e - t) });
		}
	}
	async function w(t = r) {
		let n = ++i, a = U(e);
		if (!Number.isInteger(a.sourceTabId) || !a.sourceUrl) return;
		let c = f("choices", a), l = f("selection", a), u = f("galleryModes", a), [d, p] = await Promise.all([chrome.storage.session.get([
			c,
			l,
			`${l}:g`,
			u,
			f("galleryRanges", a)
		]), chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_ANALYSIS_SNAPSHOT",
			request: {
				sourceTabId: a.sourceTabId,
				playlistScope: a.analysisStorageScope ?? a.playlistScope,
				url: a.sourceUrl
			}
		}).catch(() => null)]);
		if (o || t !== r || n !== i) return;
		let m = U(e);
		if (m.unifiedAnalysis !== a.unifiedAnalysis || m.sourceTabId !== a.sourceTabId || m.playlistScope !== a.playlistScope || je(m.sourceUrl) !== je(a.sourceUrl)) return;
		let h = {
			y: new Set(d[l] || []),
			g: new Set(d[`${l}:g`] || [])
		};
		s({
			choices: d[c] || {},
			galleryModes: d[u] || {},
			galleryRanges: d[f("galleryRanges", a)] || {},
			selectionsByBackend: h,
			knownCountsByBackend: {
				y: Array.isArray(d[l]) && p?.data?.data?.["yt-dlp"]?.items?.length || 0,
				g: Array.isArray(d[`${l}:g`]) && p?.data?.data?.["gallery-dl"]?.items?.length || 0
			},
			analysisStorageScope: a.analysisStorageScope ?? a.playlistScope,
			analysisByBackend: {
				y: null,
				g: null
			},
			unifiedAnalysis: null,
			analysisErrors: {
				y: "",
				g: ""
			}
		}), p?.ok && p.data && S(p.data);
	}
	function T(t = { state: "idle" }) {
		let n = ["running", "stopping"].includes(t.state) || ["running", "stopping"].includes(U(e).browserDownloadTask.state);
		if (s({
			currentTask: t,
			downloadRunning: n
		}), t.state === "running") {
			let e = Math.max(0, Math.min(100, Number(t.percent) || 0)), n = [
				t.itemCount > 1 ? `${t.completedItems + 1} / ${t.itemCount}` : "",
				t.downloaded && t.total ? `${t.downloaded} / ${t.total}` : t.downloaded,
				t.speed,
				t.eta ? Q("remaining", { eta: t.eta }) : ""
			].filter(Boolean).join(" · ");
			u(`${t.title || Q("downloading")} · ${e.toFixed(0)}%${n ? ` · ${n}` : ""}`);
		} else t.state === "stopping" ? u(Q("downloadStopping")) : t.state === "stopped" ? u(Q("downloadStopped")) : t.state === "completed" ? u(t.itemCount > 1 ? Q("completedItems", { count: t.itemCount }) : Q("completedValue", { value: t.outputPath || t.title || Q("downloadComplete") })) : t.state === "failed" && u(t.message || Q("downloadFailed"), !0, t.helpUrl);
	}
	function E(e, t) {
		if (t.value === "playlist") return "fullPlaylist";
		try {
			let t = new URL(e).hostname.toLowerCase().replace(/^www\./, "");
			if (t === "youtube.com" || t.endsWith(".youtube.com") || t === "youtu.be") return "currentVideo";
		} catch {}
		return "currentPage";
	}
	async function D(i) {
		let o = ++r, c = i.trim();
		s({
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
			sourceUrl: c,
			sourceSiteName: Q("recognizing"),
			recognitionText: Q("recognizing"),
			recognitionVisible: !0,
			analysisView: "idle"
		});
		try {
			Pe(c);
			let t = Rt(c), n = new URL(c).hostname.toLowerCase(), r = n.startsWith("www.") ? n.slice(4) : n, i = String(U(e).sourcePageSnapshot?.siteName || "").trim();
			s({
				sourceSiteName: i || r || Q("genericDownload"),
				playlistScope: t.value,
				playlistSelectable: t.selectable,
				scopeLabel: Q(E(c, t))
			});
		} catch (e) {
			s({
				recognized: null,
				recognitionPending: !1,
				sourceSiteName: Q("unavailable"),
				recognitionText: e.message,
				recognitionVisible: !0
			});
			return;
		}
		a ? s({
			recognitionPending: !1,
			recognitionText: a,
			recognitionVisible: !0
		}) : t.postMessage({
			id: o,
			url: c,
			indexUrl: n
		}), await w(o);
	}
	let O = async ({ data: t }) => {
		if (o || t.id !== r) return;
		if (t.error) {
			s({
				recognized: null,
				recognitionPending: !1,
				recognitionText: t.error,
				recognitionVisible: !0
			});
			return;
		}
		let n = ut(t.result, U(e).sourceUrl), i = String(n.name || "").trim(), a = U(e), c = String(a.sourcePageSnapshot?.siteName || "").trim(), l = a.unifiedAnalysis?.["yt-dlp"]?.info?.playlistRequired ? {
			value: "playlist",
			selectable: !1
		} : Rt(a.sourceUrl, n.y?.sourceScope), u = "";
		try {
			u = new URL(a.sourceUrl).hostname.toLowerCase().replace(/^www\./, "");
		} catch {}
		let d = n.kind === "known" ? {
			youtube: "YouTube",
			reddit: "Reddit",
			twitter: "X / Twitter"
		}[i.toLowerCase()] || i || Q("supportedSite") : c || u || Q("genericDownload");
		s({
			recognized: n,
			playlistScope: l.value,
			playlistSelectable: l.selectable,
			scopeLabel: Q(E(a.sourceUrl, l)),
			recognitionPending: !1,
			sourceSiteName: d,
			recognitionText: n.kind === "known" ? "" : Q("generic"),
			recognitionVisible: n.kind !== "known"
		}), l.value !== a.playlistScope && !a.unifiedAnalysis && (s({ analysisStorageScope: l.value }), await w(t.id));
	};
	function k(t = { state: "idle" }) {
		let n = U(e);
		(t.revision || 0) < (n.browserDownloadTask.revision || 0) || (s({
			browserDownloadTask: t,
			downloadRunning: ["running", "stopping"].includes(t.state) || ["running", "stopping"].includes(n.currentTask.state)
		}), t.state === "failed" && u(t.message || Q("downloadFailed"), !0));
	}
	let A = (e) => {
		e?.type === "YT_DLP_GUI_TASK_EVENT" ? T(e.task) : e?.type === "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT" ? k(e.task) : e?.type === gn && e.key === f("analysis") && S(e.response);
	}, j = (e, t) => {
		t === "local" && (e.v2DownloadDirectory || e.playlistItemLimit || e.galleryDownloadMode || e.analysisToolPreferences || e.analysisToolDetection || e.albumWheelMode) && M();
	};
	async function M() {
		let e = await chrome.storage.local.get([
			"v2DownloadDirectory",
			"playlistItemLimit",
			rt,
			on,
			sn,
			ue
		]);
		s({
			playlistItemLimit: vn(e.playlistItemLimit),
			outputDirectory: e.v2DownloadDirectory || "",
			galleryDownloadMode: at(e[rt]),
			analysisTools: cn(e[on]),
			albumWheelMode: he(e[ue]),
			toolDetection: e.analysisToolDetection || null,
			preferencesLoaded: !0
		});
	}
	async function N(t) {
		let n = U(e);
		if (!n.preferencesLoaded || n.albumPreferenceSaving) return;
		let r = he(t);
		s({
			albumWheelMode: r,
			albumPreferenceSaving: !0,
			albumSettingsMessage: ""
		});
		try {
			await chrome.storage.local.set({ [ue]: r });
		} catch (e) {
			s({
				albumWheelMode: n.albumWheelMode,
				albumSettingsMessage: Q("albumSettingsFailed", { message: e.message })
			});
		} finally {
			s({ albumPreferenceSaving: !1 });
		}
	}
	async function ee(t, n) {
		let r = U(e);
		if (!["y", "g"].includes(t) || !r.preferencesLoaded || r.busy || r.analysisRunning || r.downloadRunning || r.toolDetectionRunning || r.toolPreferenceSaving) return;
		let i = {
			...r.analysisTools,
			[t]: !!n
		};
		s({
			analysisTools: i,
			toolPreferenceSaving: !0
		});
		try {
			await chrome.storage.local.set({ [on]: i }), s({
				analysisTools: i,
				toolSettingsMessage: "",
				toolSettingsError: !1
			});
		} catch (e) {
			s({
				analysisTools: r.analysisTools,
				toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
				toolSettingsError: !0
			});
		} finally {
			s({ toolPreferenceSaving: !1 });
		}
	}
	async function P() {
		let t = U(e);
		if (!(!t.preferencesLoaded || t.busy || t.analysisRunning || t.downloadRunning || t.toolDetectionRunning || t.toolPreferenceSaving)) {
			s({
				toolDetectionRunning: !0,
				toolSettingsMessage: "",
				toolSettingsError: !1
			});
			try {
				let e = un((await xn({ action: "status" })).data), t = await chrome.storage.local.get(on);
				await chrome.storage.local.set({
					[sn]: e,
					...t.analysisToolPreferences == null ? { [on]: dn(e) } : {}
				}), await M(), s({ toolSettingsMessage: e.g == null ? Q("toolDetectionLegacy") : Q("toolDetectionDone") });
			} catch (e) {
				s({
					toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
					toolSettingsError: !0
				});
			} finally {
				s({ toolDetectionRunning: !1 });
			}
		}
	}
	function F(t, n = U(e)) {
		return at(n.galleryModes[t.key] ?? n.galleryDownloadMode);
	}
	async function I(t, n) {
		let r = U(e);
		if (r.busy || r.downloadRunning || r.analysisRunning) return;
		let i = {
			...r.galleryRanges,
			[t]: Me(n)
		};
		s({ galleryRanges: i });
		try {
			await chrome.storage.session.set({ [f("galleryRanges", r)]: i });
		} catch (e) {
			s({ galleryRanges: r.galleryRanges }), u(e.message, !0);
		}
	}
	function L(e, t) {
		let n = De([e], t.sourceSiteName, t.sourceUrl);
		return n.timeline &&= {
			...n.timeline,
			range: Ae(e, t),
			sourceTabId: t.sourceTabId
		}, n;
	}
	async function R(t, n) {
		let r = U(e);
		if (!Oe(r.analysisByBackend.g?.items, r.sourceUrl).find((e) => e.key === n) || r.downloadRunning || r.analysisRunning || r.busy) return;
		let i = at(t), a = { ...r.galleryModes };
		for (let e of Oe(r.analysisByBackend.g?.items, r.sourceUrl)) a[e.key] = F(e, r);
		a[n] = i, s({
			galleryDownloadMode: i,
			galleryModes: a
		});
		try {
			await Promise.all([chrome.storage.local.set({ [rt]: i }), chrome.storage.session.set({ [f("galleryModes", r)]: a })]);
		} catch (e) {
			u(Q("galleryDownloadChoiceSaveFailed", { message: e.message }), !0);
		}
	}
	async function z() {
		await Promise.all([chrome.runtime.sendMessage({ type: "YT_DLP_GUI_TASK_STATUS" }).then((e) => {
			e?.ok && T(e.data.task);
		}), chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS" }).then((e) => {
			e?.ok && k(e.task);
		})]);
	}
	async function B(t = null) {
		let n = U(e), a = r;
		if (!n.preferencesLoaded || n.toolDetectionRunning || n.toolPreferenceSaving || n.busy || n.analysisRunning || n.downloadRunning || n.recognitionPending || !n.recognized || t != null && (!["y", "g"].includes(t) || !n.analysisErrors[t])) return;
		let c = t ? [t] : ln(n.analysisTools);
		if (!c.length) {
			u(Q("selectAnalysisTool"), !0);
			return;
		}
		if (!await Fe([new URL(n.sourceUrl).origin + "/*"])) {
			u(Q("permissionRequired"), !0);
			return;
		}
		if (o || a !== r) return;
		let l = U(e);
		if (l.busy || l.analysisRunning || l.downloadRunning || l.recognitionPending || l.recognized !== n.recognized || l.playlistScope !== n.playlistScope || t && l.unifiedAnalysis !== n.unifiedAnalysis) return;
		let f = t ? n.analysisStorageScope ?? n.playlistScope : n.playlistScope;
		i += 1;
		let p = dt(c, n.playlistItemLimit), m = t ? {
			...n.analysisByBackend,
			[t]: p[t]
		} : p;
		s({
			busy: !0,
			analysisStorageScope: f,
			unifiedAnalysis: t ? n.unifiedAnalysis : null,
			analysis: m.y,
			analysisByBackend: m,
			analysisRunning: !0,
			analysisErrors: t ? {
				...n.analysisErrors,
				[t]: ""
			} : {
				y: "",
				g: ""
			},
			selectionsByBackend: t ? {
				...n.selectionsByBackend,
				[t]: /* @__PURE__ */ new Set()
			} : {
				y: /* @__PURE__ */ new Set(),
				g: /* @__PURE__ */ new Set()
			},
			knownCountsByBackend: t ? {
				...n.knownCountsByBackend,
				[t]: 0
			} : {
				y: 0,
				g: 0
			},
			analysisView: "loading",
			analysisPhase: "preparing"
		}), u();
		try {
			let i = await xn({
				action: "analyzeIndexedSources",
				analysisTools: c,
				...t ? {
					retryBackend: t,
					retryStartedAt: n.unifiedAnalysis?.request?.startedAt
				} : {},
				url: n.sourceUrl,
				playlistScope: f,
				itemLimit: n.playlistItemLimit,
				sourceTabId: n.sourceTabId
			});
			!o && a === r && n.sourceUrl === U(e).sourceUrl && S(i.data);
		} catch (i) {
			if (!o && a === r && n.sourceUrl === U(e).sourceUrl) {
				if (t) {
					let { switchTo: n, ...r } = pt(U(e), t, i.message);
					s(r);
				} else d(i.message, i.helpUrl);
			}
		} finally {
			!o && a === r && n.sourceUrl === U(e).sourceUrl && s({ busy: !1 });
		}
	}
	async function te() {
		let t = U(e);
		if (!t.busy && t.analysisRunning) {
			s({ busy: !0 });
			try {
				try {
					S((await xn({
						action: "cancelAnalysis",
						url: t.sourceUrl,
						playlistScope: t.analysisStorageScope ?? t.playlistScope,
						sourceTabId: t.sourceTabId
					})).data);
				} catch (e) {
					d(e.message, e.helpUrl);
				}
			} finally {
				s({ busy: !1 });
			}
		}
	}
	async function ne() {
		let t = U(e);
		if (t.busy || t.downloadRunning || t.analysisRunning) return;
		let n = nn(t);
		if (n.length) try {
			let e = n.filter((e) => e.backend === "g").map((e) => ({
				group: e.item,
				mode: F(e.item, t),
				key: e.key,
				index: e.index
			})), r = e.filter(({ mode: e }) => !st(e)), i = e.filter(({ mode: e }) => st(e)), a = t.analysisByBackend.g?.host?.capabilities || [];
			if (e.some(({ group: e }) => e.sourceScope === "timeline") && !a.includes("gallery.timeline.v1")) {
				u(Q("galleryTimelineUpgradeRequired"), !0);
				return;
			}
			if (r.length && !a.includes("download.gallery-post.v1")) {
				u(Q("nativeGalleryDownloadUpgradeRequired"), !0);
				return;
			}
			let o = r.flatMap(({ group: e, key: n, index: r }) => lt([{
				...e,
				index: r
			}], t).map((e) => ({
				...e,
				sourceItemKey: n,
				sourceAnalysisStartedAt: t.unifiedAnalysis?.request?.startedAt
			})));
			if (o.length !== r.length) {
				u(Q("galleryDownloadUrlUnavailable"), !0);
				return;
			}
			let c = n.filter((e) => e.backend === "y").map((e) => ({
				...zt(e.item, m(e.item, t.choices[e.index])),
				sourcePageUrl: t.sourceUrl,
				sourceTabId: t.sourceTabId,
				sourceItemIndex: e.index,
				sourceItemKey: e.key,
				sourceAnalysisStartedAt: t.unifiedAnalysis?.request?.startedAt
			})), l = [...c, ...o];
			if (l.length > 100) {
				u(Q("downloadListInvalid"), !0);
				return;
			}
			let d = i.map(({ group: e }) => e), f = [.../* @__PURE__ */ new Set([...ct(d), ...c.map((e) => `${new URL(e.url).origin}/*`)])];
			if (!await Fe(f)) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let p = (e) => L(e, t);
			s({ busy: !0 });
			try {
				if (i.length) {
					let e = await chrome.runtime.sendMessage({
						type: "YT_DLP_GUI_BROWSER_DOWNLOAD_START",
						jobs: i.map(({ group: e, mode: t, key: n }) => ({
							gallery: p(e),
							mode: t,
							key: n
						})),
						sourceTabId: t.sourceTabId,
						sourcePageUrl: t.sourceUrl,
						sourceAnalysisStartedAt: t.unifiedAnalysis?.request?.startedAt
					});
					if (!e?.ok) throw Error(e?.message || Q("browserDownloadUnavailable"));
					k(e.task);
				}
				l.length && T((await xn({
					action: "downloadBatch",
					requests: l
				})).data.task);
			} catch (e) {
				u(e.message || Q("browserDownloadUnavailable"), !0, e.helpUrl);
			} finally {
				s({ busy: !1 });
			}
		} catch (e) {
			u(e.message, !0, e.helpUrl);
		}
	}
	async function V(t) {
		let n = U(e), r = Oe(n.analysisByBackend.g?.items, n.sourceUrl)[t];
		if (r) try {
			if (r.sourceScope === "timeline" && !n.analysisByBackend.g?.host?.capabilities?.includes("gallery.timeline.v1")) throw Error(Q("galleryTimelineUpgradeRequired"));
			if (!await Fe(ct([r]))) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: L(r, n)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			u(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function re() {
		let t = U(e), n = Oe(t.analysisByBackend.g?.items, t.sourceUrl);
		if (!(n.length < 2 || t.busy || t.analysisRunning)) try {
			if (!await Fe(ct(n))) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: De(n, t.sourceSiteName, t.sourceUrl)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			u(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function H() {
		let t = U(e);
		if (!t.busy && t.downloadRunning && t.currentTask?.state !== "stopping") {
			s({ busy: !0 });
			try {
				if (["running", "stopping"].includes(t.browserDownloadTask.state)) {
					let e = await chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STOP" });
					if (!e?.ok) throw Error(e?.message || Q("downloadStopFailed"));
					k(e.task);
				}
				["running", "stopping"].includes(t.currentTask.state) && T((await xn({ action: "cancelDownload" })).data.task);
			} catch (e) {
				u(Q("downloadStopFailed", { message: e.message }), !0);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	async function ie(t) {
		let n = U(e);
		n.busy || n.analysisRunning || n.downloadRunning || n.playlistScope === t || (s({
			playlistScope: t,
			analysisStorageScope: t,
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
		}), u(), await w());
	}
	async function ae(e) {
		let t = vn(e);
		s({ playlistItemLimit: t }), await chrome.storage.local.set({ playlistItemLimit: t });
	}
	function oe(t, n) {
		let r = U(e), i = new Set(r.selectionsByBackend.y);
		n ? i.add(t) : i.delete(t), s({ selectionsByBackend: {
			...r.selectionsByBackend,
			y: new Set(i)
		} }), chrome.storage.session.set({ [f("selection")]: [...i].sort((e, t) => e - t) });
	}
	function se(t) {
		let n = g(t);
		n && _({
			...U(e).choices,
			[t]: n
		});
	}
	async function W(t) {
		let n = U(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning || n.cookieSaveRunning)) {
			s({
				cookieSaveRunning: !0,
				cookieSaveMessage: "",
				cookieSaveError: !1
			});
			try {
				let e = await hn(t);
				if (!e) {
					s({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let n = await Te(e);
				if (!await Fe(n)) {
					s({
						cookieSaveMessage: Q("permissionRequired"),
						cookieSaveError: !0
					});
					return;
				}
				let r = await hn(t);
				if (!r) {
					s({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let i = await xn({
					action: "saveBrowserCookies",
					url: r,
					sourceTabId: t.tabId
				});
				s({
					cookieSaveMessage: Q(i.data?.autoUpdateEnabled === !0 ? "cookieSaveSuccess" : "cookieSaveAutoUpdateUnavailable"),
					cookieSaveError: i.data?.autoUpdateEnabled !== !0
				});
			} catch (e) {
				s({
					cookieSaveMessage: e.message || Q("cookieSaveFailed"),
					cookieSaveError: !0
				});
			} finally {
				s({ cookieSaveRunning: !1 });
			}
		}
	}
	async function ce() {
		let t = U(e);
		if (!(t.busy || t.analysisRunning || t.downloadRunning)) {
			s({ busy: !0 });
			try {
				await xn({ action: "chooseDirectory" }), await M();
			} catch (e) {
				u(e.message, !0);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	async function le() {
		let t = U(e);
		if (!(t.busy || t.analysisRunning || t.downloadRunning || !t.outputDirectory)) {
			s({ busy: !0 });
			try {
				await xn({ action: "openDirectory" });
			} catch (e) {
				u(Q("openFolderFailed", { message: e.message }), !0);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	function de() {
		o = !0, r += 1, c.destroy(), t?.terminate(), chrome.runtime.onMessage.removeListener(A), chrome.storage.onChanged.removeListener(j);
	}
	function fe() {
		return document.documentElement.lang = chrome.i18n.getUILanguage?.() || "en", chrome.storage.onChanged.addListener(j), M().catch((e) => s({
			toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
			toolSettingsError: !0
		}));
	}
	async function pe() {
		t = new Worker(chrome.runtime.getURL("build/matcher-worker.js"), { type: "module" }), t.onerror = l, t.onmessage = O, chrome.runtime.onMessage.addListener(A), await Promise.all([
			fe(),
			c.start(),
			z()
		]);
	}
	return {
		subscribe: e.subscribe,
		init: pe,
		initOptions: fe,
		destroy: de,
		analyze: B,
		retryAnalysis: (e) => B(e),
		stopAnalysis: te,
		setGalleryDownloadMode: R,
		setGalleryRange: I,
		galleryModeForGroup: F,
		toggleGalleryGroup: b,
		downloadSelected: ne,
		openGalleryAlbum: V,
		openGalleryAlbumAll: re,
		stopDownload: H,
		setPlaylistScope: ie,
		setPlaylistItemLimit: ae,
		toggleSelection: oe,
		prepareDetail: se,
		setChoice: v,
		chooseDirectory: ce,
		openDirectory: le,
		saveSiteCookies: W,
		setAnalysisTool: ee,
		setAlbumWheelMode: N,
		detectAnalysisTools: P,
		storedDownloadChoice: m,
		downloadChoiceAvailable: y
	};
}
// src/popup/popup-runtime.js
var $ = Sn();
// src/shared/format-display.js
function Cn(e) {
	let t = String(e || "").trim().toLowerCase();
	return t ? /^(av01|av1)/.test(t) ? "AV1" : /^(avc|h\.264|h264)/.test(t) ? "H.264" : /^(hev|hvc|h\.265|h265)/.test(t) ? "H.265" : /^(vp09|vp9)/.test(t) ? "VP9" : /^(vp08|vp8)/.test(t) ? "VP8" : /^(mp4a|aac)/.test(t) ? "AAC" : t.startsWith("opus") ? "Opus" : t.startsWith("vorbis") ? "Vorbis" : t.startsWith("mp3") ? "MP3" : t.split(".")[0].toUpperCase() : "";
}
function wn(e) {
	let t = Number(e) / 1e3;
	return !Number.isFinite(t) || t <= 0 ? "" : `${Number.isInteger(t) ? t.toFixed(0) : t.toFixed(1)} kHz`;
}
function Tn(e) {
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
function En(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? `${Math.round(t)} kbps` : "";
}
function Dn(e, t = !1) {
	let n = Number(e);
	if (!Number.isFinite(n) || n <= 0) return "";
	let r = n >= 0x40000000 ? `${(n / 0x40000000).toFixed(1)} GB` : `${(n / 1048576).toFixed(n >= 0x6400000 ? 0 : 1)} MB`;
	return t ? Q("approximate", { value: r }) : r;
}
function On(e, t) {
	if (!e) return Q("noFormats");
	if (t) return [
		e.kind === "muxed" ? "V+A" : "",
		String(e.language || "").trim(),
		wn(e.sampleRate),
		Cn(e.audioCodec || e.codec),
		En(e.bitrate),
		Dn(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
	let n = [Cn(e.codec), e.kind === "muxed" ? Cn(e.audioCodec) : ""].filter(Boolean).join(" + ");
	return [
		e.kind === "muxed" ? "V+A" : "",
		e.resolution,
		e.fps ? `${e.fps} fps` : "",
		n,
		Dn(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
}
// src/popup/popup-view-model.js
function kn(e) {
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
function An(e) {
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
function jn(e) {
	let t = e.sourcePageSnapshot;
	if (!t) return "";
	let n = Number(t.mediaWidth), r = Number(t.mediaHeight), i = Number.isFinite(n) && n > 0 && Number.isFinite(r) && r > 0 ? `${Math.round(n)}×${Math.round(r)}` : "";
	return [t.creator, i].filter(Boolean).join(" · ");
}
function Mn(e, t, n) {
	let r = n(e, t), i = e.formats || [], a = i.find((e) => e.id === r.videoFormatId), o = i.find((e) => e.id === r.audioFormatId), s = It(e, r).toUpperCase();
	if (r.contentKind === "audio") return {
		stream: [
			String(o?.language || "").trim(),
			wn(o?.sampleRate),
			Cn(o?.audioCodec || o?.codec)
		].filter(Boolean).join(" · ") || Q("audioSummary"),
		container: s,
		size: Dn(o?.filesize, o?.filesizeApproximate)
	};
	let c = a?.kind === "muxed" ? a : o, l = [a?.resolution, Cn(a?.codec)].filter(Boolean).join(" · "), u = [
		String(c?.language || "").trim(),
		wn(c?.sampleRate),
		Cn(c?.audioCodec || (c?.kind === "audio" ? c?.codec : ""))
	].filter(Boolean).join(" · "), d = u ? `${l} + ${u}` : `${l} · ${At(e) === "absent" ? Q("noAudio") : Q("audioUnknown")}`, f = a?.kind !== "muxed" && o;
	return {
		stream: d,
		container: s,
		size: Dn(a?.filesize && (!f || o?.filesize) ? a.filesize + (f ? o.filesize : 0) : 0, !!(a?.filesizeApproximate || f && o?.filesizeApproximate))
	};
}
function Nn(e, t) {
	let n = e.analysis?.items?.[t];
	if (!n) return null;
	let r = e.choices[t] || {}, i = r.contentKind || "video", a = wt(n, "video"), o = i === "audio" ? wt(n, "audio") : wt(n, "audio").filter((e) => e.kind === "audio"), s = a.find((e) => e.id === r.videoFormat), c = o.find((e) => e.id === r.audioFormat), l = {
		contentKind: i,
		videoFormatId: r.videoFormat || "",
		audioFormatId: r.audioFormat || "",
		outputFormat: r.outputFormat || ""
	}, u = ht(r), d = vt(n, r);
	return {
		item: n,
		choice: r,
		contentKinds: Et(n),
		videoFormats: a,
		audioFormats: o,
		selectedVideo: s,
		selectedAudio: c,
		showAudioFormat: jt(i, o, s),
		outputs: Ft(n, l),
		subtitles: Dt(n),
		timeRange: u,
		timeRangeSummary: u ? `${_t(u.startSeconds)}–${_t(u.endSeconds)}` : Q("fullVideo"),
		chapterIndices: d,
		chapterRangeSummary: d.length ? Q("selectedChapters", { count: d.length }) : Q("fullVideo"),
		videoSummary: On(s, !1),
		audioSummary: On(c, !0)
	};
}
function Pn(e, t, n) {
	let r = Nn(e, t);
	if (!r) return [];
	let i = n(r.item, r.choice), a = e.analysis?.host, o = [], s = (e, t) => Q(`${e}${t === "embed" ? "Embed" : t === "download" ? "Download" : "Off"}`);
	if (["download", "embed"].includes(i.thumbnailMode) && ke(a, "postprocess.thumbnail-mode.v1") && o.push({
		label: Q("thumbnailMode"),
		value: s("thumbnail", i.thumbnailMode)
	}), i.contentKind === "video" && r.subtitles.length && ["download", "embed"].includes(i.subtitleMode)) {
		let e = r.subtitles.find((e) => e.language === i.subtitleLanguage);
		o.push({
			label: Q("subtitles"),
			value: `${e?.label || i.subtitleLanguage} · ${s("subtitle", i.subtitleMode)}`
		});
	}
	return r.item.chapterCount > 0 && ["download", "embed"].includes(i.chapterMode) && ke(a, "postprocess.chapter-mode.v1") && o.push({
		label: Q("chapterMode"),
		value: s("chapter", i.chapterMode)
	}), (i.chapterIndices?.length || r.timeRange) && o.push({
		label: Q("downloadRange"),
		value: i.chapterIndices?.length ? r.chapterRangeSummary : r.timeRangeSummary
	}), o;
}
function Fn(e, t, n = `y:${t}`) {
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
var In = J("<img class=\"blur-cover svelte-147hc70\" alt=\"\" aria-hidden=\"true\"/>"), Ln = J("<!> <img class=\"foreground svelte-147hc70\" alt=\"\"/>", 1), Rn = J("<img class=\"fallback-icon svelte-147hc70\" alt=\"\"/>"), zn = J("<span class=\"fallback-glyph svelte-147hc70\" aria-hidden=\"true\">▧</span>"), Bn = J("<div><!></div>");
function Vn(t, n) {
	c(n, !1);
	let r = P(), i = a(n, "sources", 24, () => []), o = a(n, "siteIcon", 8, ""), s = P(0), l = P(!1), u = P(!1), d = P("");
	function f() {
		C(u, !1), C(s, W(s) + 1);
	}
	K(() => I(i()), () => {
		C(r, [...new Set(i().filter((e) => typeof e == "string" && e))]);
	}), K(() => (W(r), W(d)), () => {
		W(r).join("\n") !== W(d) && (C(d, W(r).join("\n")), C(s, 0), C(u, !1), C(l, !1));
	}), le(), g();
	var p = Bn();
	let m;
	var h = V(p), _ = (t) => {
		var n = Ln(), i = j(n), a = (t) => {
			var n = In();
			H(() => x(n, "src", (W(r), W(s), R(() => W(r)[W(s)])))), e(t, n);
		};
		O(i, (e) => {
			W(u) && e(a);
		});
		var o = Z(i, 2);
		H(() => x(o, "src", (W(r), W(s), R(() => W(r)[W(s)])))), pe("load", o, () => {
			C(u, !0);
		}), pe("error", o, f), _e(o), e(t, n);
	}, y = (t) => {
		var n = Rn();
		H(() => x(n, "src", o())), pe("error", n, () => {
			C(l, !0);
		}), _e(n), e(t, n);
	}, b = (t) => {
		var n = zn();
		e(t, n);
	};
	O(h, (e) => {
		W(s), W(r), R(() => W(s) < W(r).length) ? e(_) : o() && !W(l) ? e(y, 1) : e(b, -1);
	}), v(p), H(() => m = D(p, 1, "source-cover svelte-147hc70", null, m, { loaded: W(u) })), e(t, p), T();
}
// ../assets/icons/Check.svg?raw
var Hn = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Check\">\n  <path d=\"M9,16.17L4.83,12L3.41,13.41L9,19L21,7L19.59,5.59L9,16.17Z\" fill=\"currentColor\"/>\n</svg>\n", Un = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Close\">\n  <path d=\"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z\" fill=\"currentColor\"/>\n</svg>\n", Wn = de("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14 3h7v7M21 3L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5\"></path></svg>"), Gn = de("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4z\"></path></svg>"), Kn = J("<span class=\"action-icon svelte-jns3ii\" aria-hidden=\"true\"><!></span>");
function qn(t, n) {
	c(n, !1);
	let r = a(n, "name", 8, "next");
	g();
	var i = Kn(), o = V(i), s = (t) => {
		var n = Wn();
		e(t, n);
	}, l = (t) => {
		var n = z(), i = j(n);
		p(i, () => (I(r()), I(Hn), I(Un), R(() => (r() === "check" ? Hn : Un).replace(/<\?xml[^?]*\?>\s*/, "")))), e(t, n);
	}, u = (t) => {
		var n = Gn();
		e(t, n);
	};
	O(o, (e) => {
		r() === "external" ? e(s) : r() === "check" || r() === "close" ? e(l, 1) : e(u, -1);
	}), v(i), e(t, i), T();
}
// src/popup/components/ResultCard.svelte
var Jn = J("<label class=\"result-select-toggle\"><input type=\"checkbox\"/> <!></label>"), Yn = J("<span class=\"cover-status\">✓</span>"), Xn = J("<span class=\"cover-count\"> </span>"), Zn = J("<span class=\"result-title-icon\"><img class=\"site-icon\" alt=\"\"/></span>"), Qn = J("<span class=\"result-format-summary\"> </span>"), $n = J("<span class=\"result-date\"> </span><span class=\"result-format-summary\"> </span> <!>", 1), er = J("<div class=\"result-media-row\"><span class=\"result-media-label\"> </span><span> </span><span class=\"result-output\"> </span></div>"), tr = J("<!> <!>", 1), nr = J("<span><!><span class=\"result-title-text\"> </span></span> <div><!></div>", 1), rr = J("<div class=\"result-album-actions\"><button class=\"result-album-button\"><span> </span><!></button></div>"), ir = J("<div><dt> </dt><dd> </dd></div>"), ar = J("<dl class=\"result-options\"></dl>"), or = J("<progress max=\"100\"></progress>"), sr = J("<div class=\"result-task\" role=\"status\"> </div> <!>", 1), cr = J("<article class=\"result-card\"><div class=\"result-cover\"><div class=\"result-preview\"><!> <!> <!> <!></div> <span> </span></div> <div class=\"result-content\"><!> <!> <!> <!></div></article>");
function lr(t, r) {
	c(r, !1);
	let o = P(), s = P(), l = P(), u = P(), d = P(), p = P(), h = P(), _ = P(), y = P(), S = P(), w = P(), E = P(), k = P(), A = P(), M = P(), ee = P(), F = P(), L = a(r, "result", 8), z = a(r, "state", 8), B = a(r, "count", 8);
	function te(e) {
		W(s) ? $.toggleGalleryGroup(L().index, e.currentTarget.checked) : $.toggleSelection(L().index, e.currentTarget.checked);
	}
	function ne() {
		W(s) || $.prepareDetail(L().index);
	}
	K(() => I(L()), () => {
		C(o, L().item);
	}), K(() => I(L()), () => {
		C(s, L().backend === "g");
	}), K(() => I(z()), () => {
		C(l, z().busy || z().analysisRunning || z().downloadRunning);
	}), K(() => (I(z()), I(L())), () => {
		C(u, Fn(z(), L().index, L().key));
	}), K(() => (W(s), W(o), I(z()), I(L()), $), () => {
		C(d, W(s) ? null : Mn(W(o), z().choices[L().index] || {}, $.storedDownloadChoice));
	}), K(() => (W(s), W(o), I(z()), I(L())), () => {
		C(p, W(s) ? null : $.storedDownloadChoice(W(o), z().choices[L().index] || {}));
	}), K(() => (W(s), I(z()), I(L()), $), () => {
		C(h, W(s) ? [] : Pn(z(), L().index, $.storedDownloadChoice));
	}), K(() => (I(z()), I(L()), I(B())), () => {
		C(_, tn(z(), L(), B()));
	}), K(() => (W(o), W(p)), () => {
		C(y, W(o).formats?.find((e) => e.id === W(p)?.videoFormatId));
	}), K(() => (W(o), W(p)), () => {
		C(S, W(o).formats?.find((e) => e.id === W(p)?.audioFormatId));
	}), K(() => (W(s), W(p), W(o), W(y)), () => {
		C(w, !W(s) && jt(W(p).contentKind, wt(W(o), "audio").filter((e) => e.kind === "audio"), W(y)));
	}), K(() => (W(s), W(w), W(p)), () => {
		C(E, !W(s) && (W(w) || W(p).contentKind === "audio"));
	}), K(() => (W(s), I(L())), () => {
		C(k, W(s) ? `/gallery/${L().index}/` : `/item/${L().index}/`);
	}), K(() => (W(s), W(o), I(z())), () => {
		C(A, W(s) ? $.galleryModeForGroup(W(o), z()) : "");
	}), K(() => (W(s), W(A)), () => {
		C(M, W(s) ? Q(ot(W(A))) : "");
	}), K(() => (W(s), W(o), I(z())), () => {
		C(ee, W(s) ? W(o).canonicalTitle || [z().sourceSiteName, W(o).creator && `@${W(o).creator.replace(/^@/, "")}`].filter(Boolean).join(" · ") || W(o).title : W(o).title || W(o).url);
	}), K(() => W(o), () => {
		C(F, String(W(o).date || "").replace("T", " ").replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, ""));
	}), le(), g();
	var ie = cr(), U = V(ie), ae = V(U), oe = V(ae);
	{
		let e = i(() => (W(o), R(() => [W(o).thumbnail].filter(Boolean))));
		Vn(oe, {
			get sources() {
				return W(e);
			},
			get siteIcon() {
				return I(z()), R(() => z().sourceSiteIconUrl);
			}
		});
	}
	var se = Z(oe, 2), ce = (t) => {
		var n = Jn(), r = V(n);
		m(r);
		var i = Z(r, 2), a = (e) => {
			qn(e, { name: "check" });
		};
		O(i, (e) => {
			W(_) && e(a);
		}), v(n), H(() => {
			x(r, "aria-label", W(ee)), we(r, W(_)), r.disabled = W(l);
		}), N("change", r, te), e(t, n);
	};
	O(se, (e) => {
		B() > 1 && e(ce);
	});
	var ue = Z(se, 2), de = (t) => {
		var n = Yn();
		H((e) => x(n, "aria-label", e), [() => (I(Q), R(() => Q("completed")))]), e(t, n);
	};
	O(ue, (e) => {
		W(u), R(() => W(u)?.state === "completed") && e(de);
	});
	var fe = Z(ue, 2), pe = (t) => {
		var n = Xn(), r = Y(n, !0);
		H((e) => b(r, e), [() => (W(s), I(Q), W(o), I(Tn), R(() => W(s) ? Q("galleryMediaCount", { count: W(o).media.length }) : Tn(W(o).duration)))]), e(t, n);
	};
	O(fe, (e) => {
		W(s), W(o), R(() => W(s) || W(o).duration) && e(pe);
	}), v(ae);
	var G = Z(ae, 2);
	let he;
	var q = Y(G, !0);
	v(U);
	var ge = Z(U, 2), _e = V(ge);
	{
		let t = i(() => W(l) ? !0 : void 0), n = i(() => W(l) ? -1 : void 0), r = i(() => (I(Q), W(ee), R(() => `${Q("downloadContent")} · ${W(ee)}`)));
		re(_e, {
			get href() {
				return W(k);
			},
			class: "result-summary",
			get disabled() {
				return W(t);
			},
			get tabindex() {
				return W(n);
			},
			onClick: ne,
			get "aria-label"() {
				return W(r);
			},
			children: (t, n) => {
				var r = nr(), i = j(r);
				let a;
				var c = V(i), l = (t) => {
					var n = Zn(), r = Y(n);
					H(() => x(r, "src", (I(z()), R(() => z().sourceSiteIconUrl)))), e(t, n);
				};
				O(c, (e) => {
					I(z()), R(() => z().sourceSiteIconUrl) && e(l);
				});
				var u = Z(c), f = Y(u, !0);
				v(i);
				var m = Z(i, 2);
				let h;
				var g = V(m), _ = (t) => {
					var n = $n(), r = j(n), i = Y(r, !0), a = Z(r), s = Y(a, !0), c = Z(a, 2), l = (t) => {
						var n = Qn(), r = Y(n, !0);
						H((e) => b(r, e), [() => (I(Ee), I(Ae), W(o), I(z()), R(() => Ee(Ae(W(o), z()))))]), e(t, n);
					};
					O(c, (e) => {
						W(o), R(() => W(o).sourceScope === "timeline") && e(l);
					}), H(() => {
						b(i, W(F)), b(s, W(M));
					}), e(t, n);
				}, C = (t) => {
					var n = tr(), r = j(n), i = (t) => {
						var n = er(), r = V(n), i = Y(r, !0), a = Z(r), o = Y(a, !0), s = Z(a), c = Y(s, !0);
						v(n), H((e, t) => {
							b(i, e), b(o, t), b(c, (W(E), W(d), R(() => W(E) ? "" : W(d).container)));
						}, [() => (I(Q), R(() => Q("summaryVideo"))), () => (I(On), W(y), R(() => On(W(y), !1)))]), e(t, n);
					};
					O(r, (e) => {
						W(p), R(() => W(p).contentKind !== "audio") && e(i);
					});
					var a = Z(r, 2), o = (t) => {
						var n = er(), r = V(n), i = Y(r, !0), a = Z(r), o = Y(a, !0), s = Z(a), c = Y(s, !0);
						v(n), H((e, t) => {
							b(i, e), b(o, t), b(c, (W(d), R(() => W(d).container)));
						}, [() => (I(Q), R(() => Q("summaryAudio"))), () => (I(On), W(S), R(() => On(W(S), !0)))]), e(t, n);
					};
					O(a, (e) => {
						W(E) && e(o);
					}), e(t, n);
				};
				O(g, (e) => {
					W(s) ? e(_) : e(C, -1);
				}), v(m), H((e) => {
					a = D(i, 1, "result-title", null, a, { "has-site-icon": e }), b(f, W(ee)), h = D(m, 1, "result-summary-details", null, h, { "result-media-summary": !W(s) });
				}, [() => !!z().sourceSiteIconUrl]), e(t, r);
			},
			$$slots: { default: !0 }
		});
	}
	var ve = Z(_e, 2), J = (t) => {
		var n = rr(), r = V(n), i = V(r), a = Y(i, !0);
		qn(Z(i), { name: "external" }), v(r), v(n), H((e) => {
			r.disabled = W(l), b(a, e);
		}, [() => (I(Q), R(() => Q("album")))]), N("click", r, () => $.openGalleryAlbum(L().index)), e(t, n);
	};
	O(ve, (e) => {
		W(s) && e(J);
	});
	var ye = Z(ve, 2), be = (t) => {
		var n = ar();
		me(n, 5, () => W(h), f, (t, n) => {
			var r = ir(), i = V(r), a = Y(i, !0), o = Z(i), s = Y(o, !0);
			v(r), H(() => {
				b(a, (W(n), R(() => W(n).label))), b(s, (W(n), R(() => W(n).value)));
			}), e(t, r);
		}), v(n), e(t, n);
	};
	O(ye, (e) => {
		W(h), R(() => W(h).length) && e(be);
	});
	var xe = Z(ye, 2), Se = (t) => {
		var r = sr(), i = j(r), a = Y(i, !0), o = Z(i, 2), c = (t) => {
			var r = or();
			H(() => {
				n(r, (W(u), R(() => W(u).percent))), x(r, "aria-label", (W(u), R(() => W(u).label)));
			}), e(t, r);
		};
		O(o, (e) => {
			W(s) || e(c);
		}), H((e) => b(a, e), [() => (W(s), W(u), I(Q), R(() => W(s) && W(u).state === "running" ? Q("downloading") : W(u).label))]), e(t, r);
	};
	O(xe, (e) => {
		W(u), R(() => W(u) && W(u).state !== "completed") && e(Se);
	}), v(ge), v(ie), H(() => {
		x(ie, "aria-label", `${W(s) ? "gallery-dl" : "yt-dlp"} · ${W(ee)}`), he = D(G, 1, "backend-label", null, he, {
			"backend-gallery": W(s),
			"backend-video": !W(s)
		}), b(q, W(s) ? "gallery-dl" : "yt-dlp");
	}), e(t, ie), T();
}
ie(["change", "click"]);
// ../assets/icons/PlayBoxOutline.svg?raw
var ur = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlayBoxOutline\"><path fill=\"currentColor\" d=\"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M10,8V16L15,12L10,8Z\"/></svg>\n", dr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlaylistPlay\"><path fill=\"currentColor\" d=\"M3 10H14V12H3V10M3 6H14V8H3V6M3 14H10V16H3V14M16 13V21L22 17L16 13Z\"/></svg>\n", fr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-label=\"ImageMultipleOutline\">\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <rect x=\"6\" y=\"3\" width=\"15\" height=\"15\" rx=\"2\"/>\n    <path d=\"M3 7v12a2 2 0 0 0 2 2h12M7 16l4-5 3 3 2-2 4 4\"/>\n    <circle cx=\"16.5\" cy=\"7.5\" r=\"1\"/>\n  </g>\n</svg>\n", pr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Multimedia\">\n  <path d=\"M9 13V5C9 3.9 9.9 3 11 3H20C21.1 3 22 3.9 22 5V11H18.57L17.29 9.26C17.23 9.17 17.11 9.17 17.05 9.26L15.06 12C15 12.06 14.88 12.07 14.82 12L13.39 10.25C13.33 10.18 13.22 10.18 13.16 10.25L11.05 12.91C10.97 13 11.04 13.15 11.16 13.15H17.5V15H11C9.89 15 9 14.11 9 13M6 22V21H4V22H2V2H4V3H6V2H8.39C7.54 2.74 7 3.8 7 5V13C7 15.21 8.79 17 11 17H15.7C14.67 17.83 14 19.08 14 20.5C14 21.03 14.11 21.53 14.28 22H6M4 7H6V5H4V7M4 11H6V9H4V11M4 15H6V13H4V15M6 19V17H4V19H6M23 13V15H21V20.5C21 21.88 19.88 23 18.5 23S16 21.88 16 20.5 17.12 18 18.5 18C18.86 18 19.19 18.07 19.5 18.21V13H23Z\" fill=\"currentColor\"/>\n</svg>\n";
// src/shared/source-capabilities.js
function mr(e, t) {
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
var hr = J("<span role=\"img\"></span>"), gr = J("<span class=\"source-capabilities\"></span>");
function _r(t, n) {
	c(n, !1);
	let r = P(), i = a(n, "recognized", 8), o = a(n, "detection", 8), s = {
		video: ur,
		playlist: dr,
		gallery: fr,
		media: pr
	};
	K(() => (I(i()), I(o())), () => {
		C(r, mr(i(), o()));
	}), le(), g();
	var l = gr();
	me(l, 5, () => W(r), f, (t, n) => {
		var r = hr();
		p(r, () => (W(n), R(() => s[W(n).name].replace(/<\?xml[^?]*\?>\s*/, ""))), !0), v(r), H(() => {
			D(r, 1, `source-capability capability-${W(n), R(() => W(n).kind) ?? ""}`), x(r, "aria-label", (W(n), R(() => W(n).kind === "gallery" ? "gallery-dl" : "yt-dlp")));
		}), e(t, r);
	}), v(l), e(t, l), T();
}
// src/popup/pages/HomePage.svelte
var vr = J("<img class=\"site-icon\" alt=\"\"/>"), yr = J("<span class=\"site-identity\"><!> <span class=\"site-name\"> </span></span>"), br = J("<!> ", 1), xr = J("<!> <!>", 1), Sr = J("<div class=\"analysis-error-actions\"><span> </span> <!></div> <div> </div>", 1), Cr = J("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-heading\"><div class=\"source-card-title\"> </div> <!></div> <span class=\"result-date\"> </span></div></article>"), wr = J("<div class=\"analysis-status\" role=\"status\" aria-live=\"polite\"><!><span> <!></span></div>"), Tr = J("<div class=\"result-card-stack\"><!> <!></div>"), Er = J(" <!>", 1), Dr = J("<div class=\"download-toolbar\"><!> <button class=\"download-location result-field\"> </button> <!></div>"), Or = J("<!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <!>", 1);
function kr(n, r) {
	c(r, !1);
	let a = () => t($, "$controller", s), [s, l] = ae(), u = P(), d = P(), p = P(), m = P(), h = P(), _ = P("");
	async function y() {
		C(_, "");
		try {
			await pn(W(u).sourceTabId, W(u).sourceUrl);
		} catch {
			C(_, Q("optionsOpenFailed"));
		}
	}
	K(() => a(), () => {
		C(u, a());
	}), K(() => W(u), () => {
		C(d, en(W(u)));
	}), K(() => W(u), () => {
		C(p, an(W(u)));
	}), K(() => W(u), () => {
		C(m, W(u).sourcePageSnapshot);
	}), K(() => W(u), () => {
		C(h, Oe(W(u).analysisByBackend.g?.items || [], W(u).sourceUrl));
	}), le(), g(), F(n, {
		name: "home",
		class: "home-page",
		children: (t, n) => {
			var r = Or(), a = j(r);
			se(a, {
				class: "home-navbar",
				children: (t, n) => {
					var r = xr(), a = j(r);
					ye(a, {
						children: (t, n) => {
							var r = yr(), i = V(r), a = (t) => {
								var n = vr();
								H(() => x(n, "src", (W(u), R(() => W(u).sourceSiteIconUrl)))), e(t, n);
							};
							O(i, (e) => {
								W(u), R(() => W(u).sourceSiteIconUrl) && e(a);
							});
							var o = Z(i, 2), s = Y(o, !0);
							v(r), H(() => b(s, (W(u), R(() => W(u).sourceSiteName || "yt-dlp-gui")))), e(t, r);
						},
						$$slots: { default: !0 }
					});
					var s = Z(a, 2);
					L(s, {
						children: (t, n) => {
							var r = xr(), a = j(r);
							{
								let t = i(() => (W(u), R(() => W(u).busy || W(u).analysisRunning || W(u).downloadRunning)));
								A(a, {
									small: !0,
									onClick: y,
									get disabled() {
										return W(t);
									},
									children: (t, n) => {
										o();
										var r = q();
										H((e) => b(r, e), [() => (I(Q), R(() => Q("settings")))]), e(t, r);
									},
									$$slots: { default: !0 }
								});
							}
							var s = Z(a, 2), c = (t) => {
								A(t, {
									small: !0,
									fill: !0,
									get disabled() {
										return W(u), R(() => W(u).busy);
									},
									onClick: () => $.stopAnalysis(),
									children: (t, n) => {
										var r = br(), i = j(r);
										be(i, {});
										var a = Z(i);
										H((e) => b(a, ` ${e ?? ""}`), [() => (I(Q), R(() => Q("stop")))]), e(t, r);
									},
									$$slots: { default: !0 }
								});
							}, l = (t) => {
								{
									let n = i(() => (W(u), R(() => !W(u).preferencesLoaded || W(u).toolDetectionRunning || W(u).toolPreferenceSaving || !W(u).analysisTools.y && !W(u).analysisTools.g || !W(u).recognized || W(u).recognitionPending || W(u).busy || W(u).downloadRunning)));
									A(t, {
										small: !0,
										fill: !0,
										get disabled() {
											return W(n);
										},
										onClick: () => $.analyze(),
										children: (t, n) => {
											o();
											var r = q();
											H((e) => b(r, e), [() => (I(Q), R(() => Q("analyze")))]), e(t, r);
										},
										$$slots: { default: !0 }
									});
								}
							};
							O(s, (e) => {
								W(u), R(() => W(u).analysisRunning) ? e(c) : e(l, -1);
							}), e(t, r);
						},
						$$slots: { default: !0 }
					}), e(t, r);
				},
				$$slots: { default: !0 }
			});
			var s = Z(a, 2), c = (t) => {
				X(t, {
					inset: !0,
					role: "alert",
					children: (t, n) => {
						o();
						var r = q();
						H(() => b(r, W(_))), e(t, r);
					},
					$$slots: { default: !0 }
				});
			};
			O(s, (e) => {
				W(_) && e(c);
			});
			var l = Z(s, 2), g = (t) => {
				X(t, {
					inset: !0,
					children: (t, n) => {
						o();
						var r = q();
						H((e) => b(r, e), [() => (I(Q), R(() => Q("selectAnalysisTool")))]), e(t, r);
					},
					$$slots: { default: !0 }
				});
			};
			O(l, (e) => {
				W(u), R(() => W(u).preferencesLoaded && !W(u).analysisTools.y && !W(u).analysisTools.g) && e(g);
			});
			var S = Z(l, 2);
			me(S, 0, () => ["y", "g"], f, (t, n) => {
				var r = z(), a = j(r), s = (t) => {
					X(t, {
						strong: !0,
						inset: !0,
						children: (t, r) => {
							var a = Sr(), s = j(a), c = V(s), l = Y(c, !0), d = Z(c, 2);
							{
								let t = i(() => (W(u), R(() => W(u).busy || W(u).analysisRunning || W(u).downloadRunning || W(u).recognitionPending)));
								A(d, {
									small: !0,
									outline: !0,
									get disabled() {
										return W(t);
									},
									onClick: () => $.retryAnalysis(n),
									children: (t, n) => {
										o();
										var r = q();
										H((e) => b(r, e), [() => (I(Q), R(() => Q("retryAnalysis")))]), e(t, r);
									},
									$$slots: { default: !0 }
								});
							}
							v(s);
							var f = Z(s, 2), p = Y(f, !0);
							H((e) => {
								b(l, n === "y" ? "yt-dlp" : "gallery-dl"), b(p, e);
							}, [() => (W(u), I(Q), R(() => n === "g" && W(u).analysisByBackend.g?.items?.length ? Q("galleryAnalysisWarning", { message: W(u).analysisErrors[n] }) : W(u).analysisErrors[n]))]), e(t, a);
						},
						$$slots: { default: !0 }
					});
				};
				O(a, (e) => {
					W(u), R(() => W(u).analysisErrors[n]) && e(s);
				}), e(t, r);
			});
			var C = Z(S, 2), w = (t) => {
				X(t, {
					inset: !0,
					role: "alert",
					children: (t, n) => {
						o();
						var r = q();
						H(() => b(r, (W(u), R(() => W(u).recognitionText)))), e(t, r);
					},
					$$slots: { default: !0 }
				});
			};
			O(C, (e) => {
				W(u), R(() => !W(u).recognitionPending && !W(u).recognized) && e(w);
			});
			var T = Z(C, 2), E = (t) => {
				var n = Cr(), r = V(n);
				{
					let e = i(() => (W(m), R(() => W(m)?.thumbnailCandidates?.length ? W(m).thumbnailCandidates : [W(m)?.thumbnailUrl])));
					Vn(r, {
						get sources() {
							return W(e);
						},
						get siteIcon() {
							return W(u), R(() => W(u).sourceSiteIconUrl);
						}
					});
				}
				var a = Z(r, 2), o = V(a), s = V(o), c = Y(s, !0);
				_r(Z(s, 2), {
					get recognized() {
						return W(u), R(() => W(u).recognized);
					},
					get detection() {
						return W(u), R(() => W(u).toolDetection);
					}
				}), v(o);
				var l = Z(o, 2), d = Y(l, !0);
				v(a), v(n), H((e) => {
					b(c, (W(m), W(u), R(() => W(m)?.title || W(u).sourceSiteName))), b(d, e);
				}, [() => (I(jn), W(u), R(() => jn(W(u))))]), e(t, n);
			};
			O(T, (e) => {
				W(d), W(u), W(m), R(() => !W(d).length && (W(u).recognized || W(m)?.title || W(m)?.thumbnailUrl || W(m)?.thumbnailCandidates?.length)) && e(E);
			});
			var D = Z(T, 2), k = (t) => {
				X(t, {
					inset: !0,
					children: (t, n) => {
						ge(t, {
							strong: !0,
							children: (t, n) => {
								var r = xr(), a = j(r);
								{
									let t = i(() => (W(u), R(() => W(u).playlistScope === "current")));
									A(a, {
										get active() {
											return W(t);
										},
										onClick: () => $.setPlaylistScope("current"),
										children: (t, n) => {
											o();
											var r = q();
											H((e) => b(r, e), [() => (I(Q), R(() => Q("currentVideo")))]), e(t, r);
										},
										$$slots: { default: !0 }
									});
								}
								var s = Z(a, 2);
								{
									let t = i(() => (W(u), R(() => W(u).playlistScope === "playlist")));
									A(s, {
										get active() {
											return W(t);
										},
										onClick: () => $.setPlaylistScope("playlist"),
										children: (t, n) => {
											o();
											var r = q();
											H((e) => b(r, e), [() => (I(Q), R(() => Q("fullPlaylist")))]), e(t, r);
										},
										$$slots: { default: !0 }
									});
								}
								e(t, r);
							},
							$$slots: { default: !0 }
						});
					},
					$$slots: { default: !0 }
				});
			};
			O(D, (e) => {
				W(u), R(() => W(u).playlistSelectable) && e(k);
			});
			var M = Z(D, 2), ee = (t) => {
				X(t, {
					inset: !0,
					children: (t, n) => {
						{
							let n = i(() => (W(u), R(() => W(u).busy || W(u).analysisRunning)));
							A(t, {
								outline: !0,
								get disabled() {
									return W(n);
								},
								onClick: () => $.openGalleryAlbumAll(),
								children: (t, n) => {
									o();
									var r = q();
									H((e) => b(r, e), [() => (I(Q), R(() => Q("openAllPostsInNewTab")))]), e(t, r);
								},
								$$slots: { default: !0 }
							});
						}
					},
					$$slots: { default: !0 }
				});
			};
			O(M, (e) => {
				W(h), R(() => W(h).length > 1) && e(ee);
			});
			var P = Z(M, 2), F = (t) => {
				var n = Tr(), r = V(n);
				me(r, 1, () => W(d), (e) => e.key, (e, t) => {
					lr(e, {
						get result() {
							return W(t);
						},
						get state() {
							return W(u);
						},
						get count() {
							return W(d), R(() => W(d).length);
						}
					});
				});
				var i = Z(r, 2), a = (t) => {
					var n = wr(), r = V(n);
					be(r, {});
					var i = Z(r), a = V(i, !0), o = Z(a), s = (t) => {
						var n = q();
						H((e) => b(n, `· ${e ?? ""}`), [() => (I(An), W(u), R(() => An(W(u))))]), e(t, n);
					}, c = xe(() => (I(An), W(u), R(() => An(W(u)))));
					O(o, (e) => {
						W(c) && e(s);
					}), v(i), v(n), H((e) => b(a, e), [() => (I(kn), W(u), R(() => kn(W(u))))]), e(t, n);
				};
				O(i, (e) => {
					W(u), R(() => W(u).analysisRunning) && e(a);
				}), v(n), H(() => x(n, "aria-busy", (W(u), R(() => W(u).analysisRunning)))), e(t, n);
			};
			O(P, (e) => {
				W(d), W(u), R(() => W(d).length || W(u).analysisRunning) && e(F);
			});
			var B = Z(P, 2), te = (t) => {
				X(t, {
					strong: !0,
					inset: !0,
					role: "status",
					children: (t, n) => {
						o();
						var r = Er(), i = j(r), a = Z(i), s = (t) => {
							A(t, {
								get href() {
									return W(u), R(() => W(u).helpUrl);
								},
								target: "_blank",
								external: !0,
								children: (t, n) => {
									o();
									var r = q();
									H((e) => b(r, e), [() => (I(Q), R(() => Q("nativeHostGitHub")))]), e(t, r);
								},
								$$slots: { default: !0 }
							});
						};
						O(a, (e) => {
							W(u), R(() => W(u).helpUrl) && e(s);
						}), H(() => b(i, `${W(u), R(() => W(u).messageText) ?? ""} `)), e(t, r);
					},
					$$slots: { default: !0 }
				});
			}, ne = xe(() => (W(u), R(() => W(u).messageText && (W(u).messageError || ![
				"running",
				"stopping",
				"completed"
			].includes(W(u).currentTask?.state)))));
			O(B, (e) => {
				W(ne) && e(te);
			});
			var re = Z(B, 2);
			fe(re, {
				bottom: !0,
				class: "download-toolbar-shell",
				children: (t, n) => {
					var r = Dr(), a = V(r);
					{
						let t = i(() => (W(u), W(p), R(() => W(u).busy || W(u).analysisRunning || W(u).downloadRunning || W(p).browserOnly)));
						A(a, {
							small: !0,
							fill: !0,
							get disabled() {
								return W(t);
							},
							onClick: () => $.chooseDirectory(),
							children: (t, n) => {
								o();
								var r = q();
								H((e) => b(r, e), [() => (I(Q), R(() => Q("chooseFolder")))]), e(t, r);
							},
							$$slots: { default: !0 }
						});
					}
					var s = Z(a, 2), c = Y(s, !0), l = Z(s, 2), d = (t) => {
						{
							let n = i(() => (W(u), R(() => W(u).busy || W(u).currentTask?.state === "stopping")));
							A(t, {
								small: !0,
								fill: !0,
								get disabled() {
									return W(n);
								},
								onClick: () => $.stopDownload(),
								children: (t, n) => {
									o();
									var r = q();
									H((e) => b(r, e), [() => (W(u), I(Q), R(() => W(u).currentTask?.state === "stopping" ? Q("stopping") : Q("stop")))]), e(t, r);
								},
								$$slots: { default: !0 }
							});
						}
					}, f = (t) => {
						A(t, {
							small: !0,
							fill: !0,
							class: "primary-action",
							get disabled() {
								return W(p), R(() => W(p).disabled);
							},
							onClick: () => $.downloadSelected(),
							children: (t, n) => {
								o();
								var r = q();
								H((e) => b(r, e), [() => (I(Q), R(() => Q("download")))]), e(t, r);
							},
							$$slots: { default: !0 }
						});
					};
					O(l, (e) => {
						W(u), R(() => W(u).downloadRunning) ? e(d) : e(f, -1);
					}), v(r), H((e, t) => {
						s.disabled = (W(u), W(p), R(() => W(u).busy || W(u).analysisRunning || W(u).downloadRunning || W(p).browserOnly || !W(u).outputDirectory)), x(s, "aria-label", e), b(c, t);
					}, [() => (I(Q), R(() => Q("openDownloadFolder"))), () => (W(p), I(Q), W(u), R(() => W(p).browserOnly ? Q("browserDownloadDestination") : W(u).outputDirectory || Q("downloadLocation")))]), N("click", s, () => $.openDirectory()), e(t, r);
				},
				$$slots: { default: !0 }
			}), e(t, r);
		},
		$$slots: { default: !0 }
	}), T(), l();
}
ie(["click"]);
// src/popup/pages/DetailPage.svelte
var Ar = J("<!> <!>", 1), jr = J("<div class=\"file-name-value\"><div class=\"file-name-editor\"><textarea rows=\"3\" wrap=\"soft\" maxlength=\"200\" spellcheck=\"false\"></textarea> <button type=\"button\" class=\"file-name-clear\"><!></button></div> <span class=\"file-name-hint\"> </span></div>"), Mr = J("<span class=\"format-choice-summary\"> </span>"), Nr = J("<option> </option>"), Pr = J("<select></select>"), Fr = J("<select><option> </option><option> </option><option> </option></select>"), Ir = J("<select><option> </option><!></select>"), Lr = J("<!> <!> <!> <!> <!> <!> <!> <!> <!>", 1), Rr = J("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!> <!>", 1);
function zr(r, s) {
	c(s, !1);
	let l = () => t($, "$controller", d), [d, p] = ae(), m = P(), h = P(), _ = P(), S = P(), w = P(), D = P(), k = a(s, "itemIndex", 8), M = P();
	function ee(e) {
		$.setChoice(W(m), { contentKind: e });
	}
	function L(e) {
		let t = e.currentTarget.value.replace(/[\r\n]+/g, " ");
		t !== e.currentTarget.value && (e.currentTarget.value = t), $.setChoice(W(m), { fileName: t }, !1);
	}
	function re(e) {
		e.key === "Enter" && !e.isComposing && e.preventDefault();
	}
	function ie() {
		$.setChoice(W(m), { fileName: "" }, !1), W(M)?.focus();
	}
	function U(e) {
		$.setChoice(W(m), { outputFormat: e.currentTarget.value });
	}
	function oe(e) {
		$.setChoice(W(m), { thumbnailMode: e.currentTarget.value });
	}
	function ce(e) {
		let t = e.currentTarget.value, n = W(_)?.subtitles.find((e) => e.language === t), r = W(w) && ["download", "embed"].includes(W(h).analysis?.subtitleMode) ? W(h).analysis.subtitleMode : "download", i = ["download", "embed"].includes(W(_)?.choice.subtitleMode) ? W(_).choice.subtitleMode : r;
		$.setChoice(W(m), {
			subtitleLanguage: t,
			subtitleAutomatic: !!n?.automatic,
			subtitleMode: t ? i : "off"
		}, !1);
	}
	function ue(e) {
		let t = e.currentTarget.value;
		$.setChoice(W(m), {
			subtitleMode: t,
			...t === "off" ? {
				subtitleLanguage: "",
				subtitleAutomatic: !1
			} : {}
		}, !1);
	}
	function de(e) {
		let t = e.currentTarget.checked;
		$.setChoice(W(m), { chapterMode: t ? "download" : "off" });
	}
	function fe(e) {
		$.setChoice(W(m), { chapterMode: e.currentTarget.value });
	}
	K(() => I(k()), () => {
		C(m, Number(k()));
	}), K(() => l(), () => {
		C(h, l());
	}), K(() => (W(h), W(m)), () => {
		C(_, Nn(W(h), W(m)));
	}), K(() => W(h), () => {
		C(S, ke(W(h).analysis?.host, "postprocess.thumbnail-mode.v1"));
	}), K(() => W(h), () => {
		C(w, ke(W(h).analysis?.host, "postprocess.subtitle-mode.v1"));
	}), K(() => W(h), () => {
		C(D, ke(W(h).analysis?.host, "postprocess.chapter-mode.v1"));
	}), le(), g(), F(r, {
		name: "detail",
		children: (t, r) => {
			var a = Ar(), s = j(a);
			{
				let e = i(() => (I(Q), R(() => Q("downloadContent"))));
				se(s, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var c = Z(s, 2), l = (t) => {
				var r = Rr(), a = j(r), s = V(a);
				{
					let e = i(() => (W(_), R(() => [W(_).item.thumbnail].filter(Boolean))));
					Vn(s, {
						get sources() {
							return W(e);
						},
						get siteIcon() {
							return W(h), R(() => W(h).sourceSiteIconUrl);
						}
					});
				}
				var c = Z(s, 2), l = V(c), d = Y(l, !0), p = Z(l), g = Y(p, !0);
				v(c), v(a);
				var T = Z(a, 2), k = (t) => {
					X(t, {
						inset: !0,
						children: (t, n) => {
							ge(t, {
								strong: !0,
								children: (t, n) => {
									var r = Ar(), a = j(r);
									{
										let t = i(() => (W(_), R(() => W(_).choice.contentKind === "video")));
										A(a, {
											get active() {
												return W(t);
											},
											onClick: () => ee("video"),
											children: (t, n) => {
												o();
												var r = q();
												H((e) => b(r, e), [() => (I(Q), R(() => Q("video")))]), e(t, r);
											},
											$$slots: { default: !0 }
										});
									}
									var s = Z(a, 2);
									{
										let t = i(() => (W(_), R(() => W(_).choice.contentKind === "audio")));
										A(s, {
											get active() {
												return W(t);
											},
											onClick: () => ee("audio"),
											children: (t, n) => {
												o();
												var r = q();
												H((e) => b(r, e), [() => (I(Q), R(() => Q("audioOnly")))]), e(t, r);
											},
											$$slots: { default: !0 }
										});
									}
									e(t, r);
								},
								$$slots: { default: !0 }
							});
						},
						$$slots: { default: !0 }
					});
				};
				O(T, (e) => {
					W(_), R(() => W(_).contentKinds.length > 1) && e(k);
				});
				var P = Z(T, 2);
				B(P, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (t, r) => {
						var a = Lr(), o = j(a);
						{
							let t = (t) => {
								var r = jr(), i = V(r), a = V(i);
								te(a), y(a, (e) => C(M, e), () => W(M));
								var o = Z(a, 2);
								qn(V(o), { name: "close" }), v(o), v(i);
								var s = Z(i, 2), c = Y(s, !0);
								v(r), H((e, t, r) => {
									x(a, "id", `file-name-${W(m)}`), x(a, "aria-label", e), x(a, "aria-describedby", `file-name-hint-${W(m)}`), n(a, (W(_), R(() => W(_).choice.fileName))), x(o, "aria-label", t), x(o, "aria-controls", `file-name-${W(m)}`), o.disabled = (W(_), R(() => !W(_).choice.fileName)), x(s, "id", `file-name-hint-${W(m)}`), b(c, r);
								}, [
									() => (I(Q), R(() => Q("fileName"))),
									() => (I(Q), R(() => Q("clearFileName"))),
									() => (I(Q), R(() => Q("fileNameBaseHint")))
								]), N("input", a, L), N("keydown", a, re), N("click", o, ie), e(t, r);
							}, r = i(() => (I(Q), R(() => Q("fileName"))));
							G(o, {
								class: "file-name-option",
								get title() {
									return W(r);
								},
								after: t,
								$$slots: { after: !0 }
							});
						}
						var s = Z(o, 2), c = (t) => {
							{
								let n = (t) => {
									var n = Mr(), r = Y(n, !0);
									H(() => b(r, (W(_), R(() => W(_).videoSummary)))), e(t, n);
								}, r = i(() => (I(Q), R(() => Q("videoFormat")))), a = i(() => `/item/${W(m)}/format/video/`);
								G(t, {
									get title() {
										return W(r);
									},
									get link() {
										return W(a);
									},
									after: n,
									$$slots: { after: !0 }
								});
							}
						};
						O(s, (e) => {
							W(_), R(() => W(_).choice.contentKind === "video") && e(c);
						});
						var l = Z(s, 2), d = (t) => {
							{
								let n = (t) => {
									var n = Mr(), r = Y(n, !0);
									H(() => b(r, (W(_), R(() => W(_).audioSummary)))), e(t, n);
								}, r = i(() => (I(Q), R(() => Q("audioFormat")))), a = i(() => `/item/${W(m)}/format/audio/`);
								G(t, {
									get title() {
										return W(r);
									},
									get link() {
										return W(a);
									},
									after: n,
									$$slots: { after: !0 }
								});
							}
						};
						O(l, (e) => {
							W(_), R(() => W(_).choice.contentKind === "audio" || W(_).showAudioFormat) && e(d);
						});
						var p = Z(l, 2);
						{
							let t = i(() => (I(Q), R(() => Q("output")))), n = i(() => (I(Q), R(() => ({
								openIn: "page",
								pageTitle: Q("output"),
								searchbar: !1,
								scrollToSelectedItem: !0
							}))));
							G(p, {
								get title() {
									return W(t);
								},
								smartSelect: !0,
								get smartSelectParams() {
									return W(n);
								},
								children: (t, n) => {
									var r = Pr();
									me(r, 5, () => (W(_), R(() => W(_).outputs)), f, (t, n) => {
										var r = Nr(), i = Y(r, !0), a = {};
										H((e) => {
											b(i, e), a !== (a = W(n)) && (r.value = (r.__value = a) ?? "");
										}, [() => (W(n), R(() => W(n).toUpperCase()))]), e(t, r);
									}), v(r);
									var i;
									E(r), H(() => {
										x(r, "name", `output-format-${W(m)}`), i !== (i = (W(_), R(() => W(_).choice.outputFormat))) && (r.value = (r.__value = i) ?? "", u(r, i));
									}), N("change", r, U), e(t, r);
								},
								$$slots: { default: !0 }
							});
						}
						var h = Z(p, 2), g = (t) => {
							{
								let n = i(() => (I(Q), R(() => Q("thumbnailMode")))), r = i(() => (I(Q), R(() => ({
									openIn: "page",
									pageTitle: Q("thumbnailMode"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								G(t, {
									get title() {
										return W(n);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return W(r);
									},
									children: (t, n) => {
										var r = Fr(), i = V(r), a = Y(i, !0);
										i.value = i.__value = "off";
										var o = Z(i), s = Y(o, !0);
										o.value = o.__value = "download";
										var c = Z(o), l = Y(c, !0);
										c.value = c.__value = "embed", v(r);
										var d;
										E(r), H((e, t, n) => {
											x(r, "name", `thumbnail-mode-${W(m)}`), b(a, e), b(s, t), b(l, n), d !== (d = (W(_), R(() => W(_).choice.thumbnailMode))) && (r.value = (r.__value = d) ?? "", u(r, d));
										}, [
											() => (I(Q), R(() => Q("thumbnailOff"))),
											() => (I(Q), R(() => Q("thumbnailDownload"))),
											() => (I(Q), R(() => Q("thumbnailEmbed")))
										]), N("change", r, oe), e(t, r);
									},
									$$slots: { default: !0 }
								});
							}
						};
						O(h, (e) => {
							W(S) && e(g);
						});
						var T = Z(h, 2), k = (t) => {
							var n = Ar(), r = j(n);
							{
								let t = i(() => (I(Q), R(() => Q("subtitles")))), n = i(() => (I(Q), R(() => ({
									openIn: "page",
									pageTitle: Q("subtitles"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								G(r, {
									get title() {
										return W(t);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return W(n);
									},
									children: (t, n) => {
										var r = Ir(), i = V(r), a = Y(i, !0);
										i.value = i.__value = "";
										var o = Z(i);
										me(o, 1, () => (W(_), R(() => W(_).subtitles)), f, (t, n) => {
											var r = Nr(), i = Y(r), a = {};
											H((e) => {
												b(i, `${W(n), R(() => W(n).label || W(n).language) ?? ""}${e ?? ""}`), a !== (a = (W(n), R(() => W(n).language))) && (r.value = (r.__value = a) ?? "");
											}, [() => (W(n), I(Q), R(() => W(n).automatic ? ` · ${Q("automatic")}` : ""))]), e(t, r);
										}), v(r);
										var s;
										E(r), H((e) => {
											x(r, "name", `subtitle-${W(m)}`), b(a, e), s !== (s = (W(_), R(() => W(_).choice.subtitleLanguage || ""))) && (r.value = (r.__value = s) ?? "", u(r, s));
										}, [() => (I(Q), R(() => Q("noSubtitles")))]), N("change", r, ce), e(t, r);
									},
									$$slots: { default: !0 }
								});
							}
							var a = Z(r, 2), o = (t) => {
								{
									let n = i(() => (I(Q), R(() => Q("subtitleMode")))), r = i(() => (I(Q), R(() => ({
										openIn: "page",
										pageTitle: Q("subtitleMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									G(t, {
										get title() {
											return W(n);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return W(r);
										},
										children: (t, n) => {
											var r = Fr(), i = V(r), a = Y(i, !0);
											i.value = i.__value = "off";
											var o = Z(i), s = Y(o, !0);
											o.value = o.__value = "download";
											var c = Z(o), l = Y(c, !0);
											c.value = c.__value = "embed", v(r);
											var d;
											E(r), H((e, t, n) => {
												x(r, "name", `subtitle-mode-${W(m)}`), b(a, e), b(s, t), b(l, n), d !== (d = (W(_), R(() => W(_).choice.subtitleMode))) && (r.value = (r.__value = d) ?? "", u(r, d));
											}, [
												() => (I(Q), R(() => Q("subtitleOff"))),
												() => (I(Q), R(() => Q("subtitleDownload"))),
												() => (I(Q), R(() => Q("subtitleEmbed")))
											]), N("change", r, ue), e(t, r);
										},
										$$slots: { default: !0 }
									});
								}
							};
							O(a, (e) => {
								W(w), W(_), R(() => W(w) && W(_).choice.subtitleLanguage) && e(o);
							}), e(t, n);
						};
						O(T, (e) => {
							W(_), R(() => W(_).choice.contentKind === "video" && W(_).subtitles.length > 0) && e(k);
						});
						var A = Z(T, 2);
						{
							let t = (t) => {
								var n = Mr(), r = Y(n, !0);
								H(() => b(r, (W(_), R(() => W(_).timeRangeSummary)))), e(t, n);
							}, n = i(() => (I(Q), R(() => Q("downloadRange")))), r = i(() => `/item/${W(m)}/time-range/`);
							G(A, {
								get title() {
									return W(n);
								},
								get link() {
									return W(r);
								},
								after: t,
								$$slots: { after: !0 }
							});
						}
						var ee = Z(A, 2), P = (t) => {
							{
								let n = (t) => {
									var n = Mr(), r = Y(n, !0);
									H(() => b(r, (W(_), R(() => W(_).chapterRangeSummary)))), e(t, n);
								}, r = i(() => (I(Q), R(() => Q("chapterRange")))), a = i(() => `/item/${W(m)}/chapter-range/`);
								G(t, {
									get title() {
										return W(r);
									},
									get link() {
										return W(a);
									},
									after: n,
									$$slots: { after: !0 }
								});
							}
						};
						O(ee, (e) => {
							W(_), R(() => W(_).item.chapters?.length) && e(P);
						});
						var F = Z(ee, 2), B = (t) => {
							var n = z(), r = j(n), a = (t) => {
								{
									let n = i(() => (I(Q), R(() => Q("chapterMode")))), r = i(() => (I(Q), R(() => ({
										openIn: "page",
										pageTitle: Q("chapterMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									G(t, {
										get title() {
											return W(n);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return W(r);
										},
										children: (t, n) => {
											var r = Fr(), i = V(r), a = Y(i, !0);
											i.value = i.__value = "off";
											var o = Z(i), s = Y(o, !0);
											o.value = o.__value = "download";
											var c = Z(o), l = Y(c, !0);
											c.value = c.__value = "embed", v(r);
											var d;
											E(r), H((e, t, n) => {
												x(r, "name", `chapter-mode-${W(m)}`), b(a, e), b(s, t), b(l, n), d !== (d = (W(_), R(() => W(_).choice.chapterMode))) && (r.value = (r.__value = d) ?? "", u(r, d));
											}, [
												() => (I(Q), R(() => Q("chapterOff"))),
												() => (I(Q), R(() => Q("chapterDownload"))),
												() => (I(Q), R(() => Q("chapterEmbed")))
											]), N("change", r, fe), e(t, r);
										},
										$$slots: { default: !0 }
									});
								}
							}, o = (e) => {
								{
									let t = (e) => {
										{
											let t = i(() => (W(_), R(() => W(_).choice.chapters === "split")));
											ne(e, {
												get checked() {
													return W(t);
												},
												onChange: de
											});
										}
									}, n = i(() => (I(Q), R(() => Q("chapters"))));
									G(e, {
										get title() {
											return W(n);
										},
										after: t,
										$$slots: { after: !0 }
									});
								}
							};
							O(r, (e) => {
								W(D) ? e(a) : e(o, -1);
							}), e(t, n);
						};
						O(F, (e) => {
							W(_), R(() => W(_).item.chapterCount > 0) && e(B);
						}), e(t, a);
					},
					$$slots: { default: !0 }
				}), H((e) => {
					b(d, (W(_), R(() => W(_).item.title || W(_).item.url))), b(g, e);
				}, [() => (I(Tn), W(_), R(() => Tn(W(_).item.duration)))]), e(t, r);
			}, d = (e) => {
				B(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = i(() => (I(Q), R(() => Q("noFormats"))));
							G(e, { get title() {
								return W(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			O(c, (e) => {
				W(_) ? e(l) : e(d, -1);
			}), e(t, a);
		},
		$$slots: { default: !0 }
	}), T(), p();
}
ie([
	"input",
	"keydown",
	"click",
	"change"
]);
// src/popup/pages/GalleryDetailPage.svelte
var Br = J("<span class=\"format-choice-summary\"> </span>"), Vr = J("<!> <!>", 1), Hr = J("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!>", 1);
function Ur(n, r) {
	c(r, !1);
	let o = () => t($, "$controller", s), [s, l] = ae(), u = P(), d = P(), f = P(), p = P(), m = P(), h = a(r, "galleryIndex", 8);
	K(() => I(h()), () => {
		C(u, Number(h()));
	}), K(() => o(), () => {
		C(d, o());
	}), K(() => W(d), () => {
		C(f, Oe(W(d).analysisByBackend.g?.items || [], W(d).sourceUrl));
	}), K(() => (W(f), W(u)), () => {
		C(p, W(f)[W(u)]);
	}), K(() => (W(p), W(d)), () => {
		C(m, W(p) ? $.galleryModeForGroup(W(p), W(d)) : "browser-files");
	}), le(), g(), F(n, {
		name: "gallery-detail",
		children: (t, n) => {
			var r = Vr(), a = j(r);
			{
				let e = i(() => (I(Q), R(() => Q("downloadContent"))));
				se(a, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var o = Z(a, 2), s = (t) => {
				var n = Hr(), r = j(n), a = V(r);
				{
					let e = i(() => (W(p), R(() => [W(p).thumbnail].filter(Boolean))));
					Vn(a, {
						get sources() {
							return W(e);
						},
						get siteIcon() {
							return W(d), R(() => W(d).sourceSiteIconUrl);
						}
					});
				}
				var o = Z(a, 2), s = V(o), c = Y(s, !0), l = Z(s), f = Y(l, !0);
				v(o), v(r);
				var h = Z(r, 2);
				B(h, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (t, n) => {
						var r = Vr(), a = j(r), o = (t) => {
							{
								let n = (t) => {
									var n = Br(), r = Y(n, !0);
									H((e) => b(r, e), [() => (I(Ee), I(Ae), W(p), W(d), R(() => Ee(Ae(W(p), W(d)))))]), e(t, n);
								}, r = i(() => (I(Q), R(() => Q("downloadRange")))), a = i(() => `/gallery/${W(u)}/range/`), o = i(() => (W(d), R(() => W(d).busy || W(d).downloadRunning || W(d).analysisRunning)));
								G(t, {
									get title() {
										return W(r);
									},
									get link() {
										return W(a);
									},
									get disabled() {
										return W(o);
									},
									after: n,
									$$slots: { after: !0 }
								});
							}
						};
						O(a, (e) => {
							W(p), R(() => W(p).sourceScope === "timeline") && e(o);
						});
						var s = Z(a, 2);
						{
							let t = (t) => {
								var n = Br(), r = Y(n, !0);
								H((e) => b(r, e), [() => (I(Q), I(ot), W(m), R(() => Q(ot(W(m)))))]), e(t, n);
							}, n = i(() => (I(Q), R(() => Q("galleryDownloadMode")))), r = i(() => `/gallery/${W(u)}/format/`), a = i(() => (W(d), R(() => W(d).busy || W(d).downloadRunning || W(d).analysisRunning)));
							G(s, {
								get title() {
									return W(n);
								},
								get link() {
									return W(r);
								},
								get disabled() {
									return W(a);
								},
								after: t,
								$$slots: { after: !0 }
							});
						}
						e(t, r);
					},
					$$slots: { default: !0 }
				}), H((e) => {
					b(c, (W(p), R(() => W(p).title || W(p).sourcePageUrl))), b(f, e);
				}, [() => (W(p), I(Q), R(() => [W(p).date, Q("galleryMediaCount", { count: W(p).media.length })].filter(Boolean).join(" · ")))]), e(t, n);
			}, c = (e) => {
				B(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = i(() => (I(Q), R(() => Q("noFormats"))));
							G(e, { get title() {
								return W(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			O(o, (e) => {
				W(p) ? e(s) : e(c, -1);
			}), e(t, r);
		},
		$$slots: { default: !0 }
	}), T(), l();
}
// src/popup/pages/GalleryFormatPage.svelte
var Wr = J("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <span> </span>", 1), Gr = J("<div class=\"gallery-format-choices\" role=\"radiogroup\"></div>"), Kr = J("<!> <!>", 1);
function qr(r, s) {
	c(s, !1);
	let l = () => t($, "$controller", u), [u, d] = ae(), p = P(), h = P(), _ = P(), y = P(), S = a(s, "galleryIndex", 8);
	K(() => I(S()), () => {
		C(p, Number(S()));
	}), K(() => l(), () => {
		C(h, l());
	}), K(() => (W(h), W(p)), () => {
		C(_, Oe(W(h).analysisByBackend.g?.items || [], W(h).sourceUrl)[W(p)]);
	}), K(() => (W(_), W(h)), () => {
		C(y, W(_) ? $.galleryModeForGroup(W(_), W(h)) : "");
	}), le(), g(), F(r, {
		name: "gallery-format",
		children: (t, r) => {
			var a = Kr(), s = j(a);
			{
				let e = i(() => (I(Q), R(() => Q("galleryDownloadMode"))));
				se(s, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var c = Z(s, 2), l = (t) => {
				var r = Gr();
				me(r, 5, () => it, f, (t, r) => {
					{
						let a = i(() => `gallery-format-row${W(y) === W(r) ? " selected" : ""}`), o = i(() => W(y) === W(r));
						re(t, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return W(a);
							},
							role: "radio",
							get "aria-checked"() {
								return W(o);
							},
							onClick: () => $.setGalleryDownloadMode(W(r), W(_).key),
							children: (t, i) => {
								var a = Wr(), o = j(a), s = V(o);
								m(s), v(o);
								var c = Z(o, 2), l = Y(c, !0);
								H((e) => {
									x(s, "name", `gallery-format-${W(p)}`), n(s, W(r)), we(s, W(y) === W(r)), b(l, e);
								}, [() => (I(Q), I(ot), W(r), R(() => Q(ot(W(r)))))]), e(t, a);
							},
							$$slots: { default: !0 }
						});
					}
				}), v(r), H((e) => x(r, "aria-label", e), [() => (I(Q), R(() => Q("galleryDownloadMode")))]), e(t, r);
			}, u = (t) => {
				X(t, {
					strong: !0,
					inset: !0,
					children: (t, n) => {
						o();
						var r = q();
						H((e) => b(r, e), [() => (I(Q), R(() => Q("noFormats")))]), e(t, r);
					},
					$$slots: { default: !0 }
				});
			};
			O(c, (e) => {
				W(_) ? e(l) : e(u, -1);
			}), e(t, a);
		},
		$$slots: { default: !0 }
	}), T(), d();
}
// src/popup/pages/GalleryRangePage.svelte
var Jr = J("<option> </option><option> </option><option> </option><option> </option>", 1), Yr = J("<!> <!>", 1), Xr = J("<div class=\"range-actions\"><!></div>"), Zr = J("<!> <!> <!> <!>", 1);
function Qr(n, r) {
	c(r, !1);
	let s = () => t($, "$controller", l), [l, u] = ae(), d = P(), p = P(), m = P(), h = P(), _ = a(r, "galleryIndex", 8), y = P(!1), x = P("posts"), S = P(10), w = P(7), E = P("");
	function D(e) {
		try {
			return Me(e), !0;
		} catch {
			return !1;
		}
	}
	K(() => s(), () => {
		C(d, s());
	}), K(() => (W(d), I(_())), () => {
		C(p, Oe(W(d).analysisByBackend.g?.items || [], W(d).sourceUrl)[Number(_())]);
	}), K(() => (W(p), W(y), W(d)), () => {
		if (W(p) && !W(y)) {
			let e = Ae(W(p), W(d));
			C(x, e.kind), C(S, e.count || 10), C(w, e.days || 7), C(E, e.date || ""), C(y, !0);
		}
	}), K(() => (W(x), W(S), W(w), W(E)), () => {
		C(m, W(x) === "posts" ? {
			kind: W(x),
			count: Number(W(S))
		} : W(x) === "recent" ? {
			kind: W(x),
			days: Number(W(w))
		} : W(x) === "since" ? {
			kind: W(x),
			date: W(E)
		} : { kind: W(x) });
	}), K(() => W(m), () => {
		C(h, D(W(m)));
	}), le(), g(), F(n, {
		name: "gallery-range",
		children: (t, n) => {
			var r = Yr(), a = j(r);
			{
				let e = i(() => (I(Q), R(() => Q("downloadRange"))));
				se(a, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var s = Z(a, 2), c = (t) => {
				var n = Zr(), r = j(n);
				B(r, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (t, n) => {
						var r = Yr(), a = j(r);
						{
							let t = i(() => (I(Q), R(() => Q("timelineRangeMethod"))));
							ce(a, {
								get label() {
									return W(t);
								},
								type: "select",
								get value() {
									return W(x);
								},
								onChange: (e) => C(x, e.currentTarget.value),
								children: (t, n) => {
									var r = Jr(), i = j(r), a = Y(i, !0);
									i.value = i.__value = "posts";
									var o = Z(i), s = Y(o, !0);
									o.value = o.__value = "recent";
									var c = Z(o), l = Y(c, !0);
									c.value = c.__value = "since";
									var u = Z(c), d = Y(u, !0);
									u.value = u.__value = "all", H((e, t, n, r) => {
										b(a, e), b(s, t), b(l, n), b(d, r);
									}, [
										() => (I(Q), R(() => Q("rangePosts"))),
										() => (I(Q), R(() => Q("rangeTime"))),
										() => (I(Q), R(() => Q("rangeSinceChoice"))),
										() => (I(Q), R(() => Q("rangeAll")))
									]), e(t, r);
								},
								$$slots: { default: !0 }
							});
						}
						var o = Z(a, 2), s = (e) => {
							{
								let t = i(() => (I(Q), R(() => Q("rangeCount"))));
								ce(e, {
									get label() {
										return W(t);
									},
									type: "number",
									min: "1",
									step: "1",
									get value() {
										return W(S);
									},
									onInput: (e) => C(S, e.currentTarget.value)
								});
							}
						}, c = (e) => {
							{
								let t = i(() => (I(Q), R(() => Q("rangeDays"))));
								ce(e, {
									get label() {
										return W(t);
									},
									type: "number",
									min: "1",
									max: "36500",
									step: "1",
									get value() {
										return W(w);
									},
									onInput: (e) => C(w, e.currentTarget.value)
								});
							}
						}, l = (e) => {
							{
								let t = i(() => (I(Q), R(() => Q("rangeDate"))));
								ce(e, {
									get label() {
										return W(t);
									},
									type: "date",
									get value() {
										return W(E);
									},
									onInput: (e) => C(E, e.currentTarget.value)
								});
							}
						};
						O(o, (e) => {
							W(x) === "posts" ? e(s) : W(x) === "recent" ? e(c, 1) : W(x) === "since" && e(l, 2);
						}), e(t, r);
					},
					$$slots: { default: !0 }
				});
				var a = Z(r, 2), s = (t) => {
					X(t, {
						inset: !0,
						class: "range-actions range-presets",
						children: (t, n) => {
							var r = z(), a = j(r);
							me(a, 0, () => [
								10,
								50,
								100
							], f, (t, n) => {
								{
									let r = i(() => (W(S), R(() => Number(W(S)) === n ? "button button-fill" : "button button-outline")));
									re(t, {
										get class() {
											return W(r);
										},
										onClick: () => C(S, n),
										children: (t, r) => {
											o();
											var i = q();
											H((e) => b(i, e), [() => (I(Q), R(() => Q("rangeLatest", { count: n })))]), e(t, i);
										},
										$$slots: { default: !0 }
									});
								}
							}), e(t, r);
						},
						$$slots: { default: !0 }
					});
				}, c = (t) => {
					X(t, {
						inset: !0,
						class: "range-actions range-presets",
						children: (t, n) => {
							var r = z(), a = j(r);
							me(a, 0, () => [
								1,
								7,
								30
							], f, (t, n) => {
								{
									let r = i(() => (W(w), R(() => Number(W(w)) === n ? "button button-fill" : "button button-outline")));
									re(t, {
										get class() {
											return W(r);
										},
										onClick: () => C(w, n),
										children: (t, r) => {
											o();
											var i = q();
											H((e) => b(i, e), [() => (I(Q), R(() => Q("rangeRecentDays", { days: n })))]), e(t, i);
										},
										$$slots: { default: !0 }
									});
								}
							}), e(t, r);
						},
						$$slots: { default: !0 }
					});
				};
				O(a, (e) => {
					W(x) === "posts" ? e(s) : W(x) === "recent" && e(c, 1);
				});
				var l = Z(a, 2), u = (t) => {
					X(t, {
						class: "range-error",
						children: (t, n) => {
							o();
							var r = q();
							H((e) => b(r, e), [() => (I(Q), R(() => Q("rangeInvalid")))]), e(t, r);
						},
						$$slots: { default: !0 }
					});
				};
				O(l, (e) => {
					W(h) || e(u);
				});
				var d = Z(l, 2);
				fe(d, {
					bottom: !0,
					class: "range-toolbar",
					children: (t, n) => {
						var r = Xr(), a = V(r);
						{
							let t = i(() => !W(h) || void 0);
							re(a, {
								back: !0,
								href: "#",
								class: "button button-fill",
								get disabled() {
									return W(t);
								},
								onClick: () => W(h) && $.setGalleryRange(W(p).key, W(m)),
								children: (t, n) => {
									o();
									var r = q();
									H((e) => b(r, e), [() => (I(Q), R(() => Q("confirm")))]), e(t, r);
								},
								$$slots: { default: !0 }
							});
						}
						v(r), e(t, r);
					},
					$$slots: { default: !0 }
				}), e(t, n);
			};
			O(s, (e) => {
				W(p), R(() => W(p)?.sourceScope === "timeline") && e(c);
			}), e(t, r);
		},
		$$slots: { default: !0 }
	}), T(), u();
}
// src/popup/pages/FormatPage.svelte
var $r = J("<span> </span> <span> </span> <span> </span> <span> </span> <span> </span>", 1), ei = J("<span> </span> <span> </span> <span> </span> <span> </span>", 1), ti = J("<span class=\"format-cell\"> </span>"), ni = J("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <!>", 1), ri = J("<div role=\"radiogroup\"><div class=\"format-header\" role=\"row\"><span aria-hidden=\"true\"></span> <!></div> <!></div>"), ii = J("<!> <!>", 1);
function ai(r, s) {
	c(s, !1);
	let l = () => t($, "$controller", u), [u, d] = ae(), p = P(), h = P(), _ = P(), y = P(), S = P(), w = P(), E = P(), k = a(s, "itemIndex", 8), A = a(s, "formatKind", 8);
	function M(e) {
		if (W(h)) return [
			String(e.language || "").trim() || "—",
			wn(e.sampleRate) || "—",
			Cn(e.audioCodec || e.codec) || "—",
			En(e.bitrate) || "—",
			Dn(e.filesize, e.filesizeApproximate) || "—"
		];
		let t = [Cn(e.codec), e.kind === "muxed" ? Cn(e.audioCodec) : ""].filter(Boolean).join(" + ");
		return [
			e.resolution || "—",
			e.fps ? String(e.fps) : "—",
			t || "—",
			Dn(e.filesize, e.filesizeApproximate) || "—"
		];
	}
	function N(e) {
		$.setChoice(W(p), { [W(h) ? "audioFormat" : "videoFormat"]: String(e) });
	}
	K(() => I(k()), () => {
		C(p, Number(k()));
	}), K(() => I(A()), () => {
		C(h, A() === "audio");
	}), K(() => l(), () => {
		C(_, l());
	}), K(() => (W(_), W(p)), () => {
		C(y, Nn(W(_), W(p)));
	}), K(() => (W(y), W(h)), () => {
		C(S, W(y) ? W(h) ? W(y).audioFormats : W(y).videoFormats : []);
	}), K(() => (W(y), W(h)), () => {
		C(w, W(y) ? String(W(h) ? W(y).choice.audioFormat || "" : W(y).choice.videoFormat || "") : "");
	}), K(() => W(h), () => {
		C(E, Q(W(h) ? "audioFormat" : "videoFormat"));
	}), le(), g(), F(r, {
		name: "format-grid",
		children: (t, r) => {
			var a = ii(), s = j(a);
			se(s, {
				get title() {
					return W(E);
				},
				backLink: !0
			});
			var c = Z(s, 2), l = (t) => {
				var r = ri();
				let a;
				var o = V(r), s = Z(V(o), 2), c = (t) => {
					var n = $r(), r = j(n), i = Y(r, !0), a = Z(r, 2), o = Y(a, !0), s = Z(a, 2), c = Y(s, !0), l = Z(s, 2), u = Y(l, !0), d = Z(l, 2), f = Y(d, !0);
					H((e, t, n, r, a) => {
						b(i, e), b(o, t), b(c, n), b(u, r), b(f, a);
					}, [
						() => (I(Q), R(() => Q("language"))),
						() => (I(Q), R(() => Q("sampleRate"))),
						() => (I(Q), R(() => Q("codec"))),
						() => (I(Q), R(() => Q("bitrate"))),
						() => (I(Q), R(() => Q("size")))
					]), e(t, n);
				}, l = (t) => {
					var n = ei(), r = j(n), i = Y(r, !0), a = Z(r, 2), o = Y(a, !0), s = Z(a, 2), c = Y(s, !0), l = Z(s, 2), u = Y(l, !0);
					H((e, t, n, r) => {
						b(i, e), b(o, t), b(c, n), b(u, r);
					}, [
						() => (I(Q), R(() => Q("resolution"))),
						() => (I(Q), R(() => Q("fps"))),
						() => (I(Q), R(() => Q("codec"))),
						() => (I(Q), R(() => Q("size")))
					]), e(t, n);
				};
				O(s, (e) => {
					W(h) ? e(c) : e(l, -1);
				}), v(o);
				var u = Z(o, 2);
				me(u, 1, () => W(S), f, (t, r) => {
					let a = i(() => (W(r), R(() => String(W(r).id)))), o = i(() => (W(r), R(() => M(W(r)))));
					{
						let r = i(() => `format-row${W(a) === W(w) ? " selected" : ""}`), s = i(() => W(a) === W(w));
						re(t, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return W(r);
							},
							role: "radio",
							get "aria-checked"() {
								return W(s);
							},
							onClick: () => N(W(a)),
							children: (t, r) => {
								var i = ni(), s = j(i), c = V(s);
								m(c), v(s);
								var l = Z(s, 2);
								me(l, 1, () => W(o), f, (t, n) => {
									var r = ti(), i = Y(r, !0);
									H(() => b(i, W(n))), e(t, r);
								}), H(() => {
									x(c, "name", `${A()}-format-${W(p)}`), n(c, W(a)), we(c, W(a) === W(w));
								}), e(t, i);
							},
							$$slots: { default: !0 }
						});
					}
				}), v(r), H(() => {
					a = D(r, 1, "format-grid", null, a, { "audio-grid": W(h) }), x(r, "aria-label", W(E));
				}), e(t, r);
			}, u = (t) => {
				X(t, {
					strong: !0,
					inset: !0,
					children: (t, n) => {
						o();
						var r = q();
						H((e) => b(r, e), [() => (I(Q), R(() => Q("noFormats")))]), e(t, r);
					},
					$$slots: { default: !0 }
				});
			};
			O(c, (e) => {
				W(S), R(() => W(S).length) ? e(l) : e(u, -1);
			}), e(t, a);
		},
		$$slots: { default: !0 }
	}), T(), d();
}
// src/popup/pages/TimeRangePage.svelte
var oi = J("<!> <!>", 1), si = J("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), ci = J("<div class=\"range-actions\"><!> <!></div>"), li = J("<!> <!> <!> <!> <!>", 1);
function ui(n, r) {
	c(r, !1);
	let s = () => t($, "$controller", l), [l, u] = ae(), d = P(), f = P(), p = P(), m = P(), h = P(), _ = P(), y = P(), x = P(), S = a(r, "itemIndex", 8), w = P(!1), E = P("00:00:00"), D = P("");
	function k(e) {
		C(E, e.currentTarget.value);
	}
	function A(e) {
		C(D, e.currentTarget.value);
	}
	function M() {
		W(x) && $.setChoice(W(d), {
			rangeStartSeconds: W(m),
			rangeEndSeconds: W(h),
			chapterIndices: [],
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function N() {
		$.setChoice(W(d), {
			rangeStartSeconds: null,
			rangeEndSeconds: null
		}, !1);
	}
	K(() => I(S()), () => {
		C(d, Number(S()));
	}), K(() => s(), () => {
		C(f, s());
	}), K(() => (W(f), W(d)), () => {
		C(p, Nn(W(f), W(d)));
	}), K(() => (W(p), W(w), gt), () => {
		if (W(p) && !W(w)) {
			C(E, _t(W(p).timeRange?.startSeconds || 0));
			let e = gt(W(p).item.duration);
			C(D, W(p).timeRange ? _t(W(p).timeRange.endSeconds) : e === null ? "" : _t(e)), C(w, !0);
		}
	}), K(() => W(E), () => {
		C(m, gt(W(E)));
	}), K(() => W(D), () => {
		C(h, gt(W(D)));
	}), K(() => W(p), () => {
		C(_, gt(W(p)?.item.duration));
	}), K(() => (W(m), W(h), W(_)), () => {
		C(y, W(m) === null || W(h) === null ? "timeRangeInvalid" : W(h) <= W(m) ? "timeRangeOrderInvalid" : W(_) !== null && W(h) > W(_) ? "timeRangeBeyondDuration" : "");
	}), K(() => W(y), () => {
		C(x, !W(y));
	}), le(), g(), F(n, {
		name: "time-range",
		children: (t, n) => {
			var r = li(), a = j(r);
			{
				let e = i(() => (I(Q), R(() => Q("downloadRange"))));
				se(a, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var s = Z(a, 2);
			X(s, {
				strong: !0,
				inset: !0,
				children: (t, n) => {
					o();
					var r = q();
					H((e) => b(r, e), [() => (I(Q), R(() => Q("timeRangeHint")))]), e(t, r);
				},
				$$slots: { default: !0 }
			});
			var c = Z(s, 2);
			B(c, {
				strong: !0,
				inset: !0,
				class: "option-list",
				children: (t, n) => {
					var r = oi(), a = j(r);
					{
						let e = i(() => (I(Q), R(() => Q("rangeStart"))));
						ce(a, {
							get label() {
								return W(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return W(E);
							},
							placeholder: "00:00:00",
							onInput: k
						});
					}
					var o = Z(a, 2);
					{
						let e = i(() => (I(Q), R(() => Q("rangeEnd"))));
						ce(o, {
							get label() {
								return W(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return W(D);
							},
							placeholder: "00:00:00",
							onInput: A
						});
					}
					e(t, r);
				},
				$$slots: { default: !0 }
			});
			var l = Z(c, 2), u = (t) => {
				X(t, {
					inset: !0,
					class: "range-error",
					children: (t, n) => {
						o();
						var r = q();
						H((e) => b(r, e), [() => (I(Q), W(y), R(() => Q(W(y))))]), e(t, r);
					},
					$$slots: { default: !0 }
				});
			};
			O(l, (e) => {
				W(y) && e(u);
			});
			var d = Z(l, 2);
			fe(d, {
				bottom: !0,
				class: "range-toolbar",
				children: (t, n) => {
					var r = ci(), i = V(r);
					re(i, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: N,
						children: (t, n) => {
							o();
							var r = q();
							H((e) => b(r, e), [() => (I(Q), R(() => Q("fullVideo")))]), e(t, r);
						},
						$$slots: { default: !0 }
					});
					var a = Z(i, 2), s = (t) => {
						re(t, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: M,
							children: (t, n) => {
								o();
								var r = q();
								H((e) => b(r, e), [() => (I(Q), R(() => Q("confirm")))]), e(t, r);
							},
							$$slots: { default: !0 }
						});
					}, c = (t) => {
						var n = si(), r = Y(n, !0);
						H((e) => b(r, e), [() => (I(Q), R(() => Q("confirm")))]), e(t, n);
					};
					O(a, (e) => {
						W(x) ? e(s) : e(c, -1);
					}), v(r), e(t, r);
				},
				$$slots: { default: !0 }
			}), e(t, r);
		},
		$$slots: { default: !0 }
	}), T(), u();
}
// src/popup/pages/ChapterRangePage.svelte
var di = J("<!> <!>", 1), fi = J("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), pi = J("<div class=\"chapter-range-actions\"><!> <!></div>"), mi = J("<!> <!> <!> <!> <!>", 1);
function hi(n, r) {
	c(r, !1);
	let s = () => t($, "$controller", l), [l, u] = ae(), d = P(), p = P(), m = P(), h = P(), _ = a(r, "itemIndex", 8), y = P(!1), x = P(/* @__PURE__ */ new Set());
	function S(e) {
		return `${_t(Math.floor(e.startMillis / 1e3))}–${_t(Math.floor(e.endMillis / 1e3))}`;
	}
	function w(e, t) {
		let n = new Set(W(x));
		t.currentTarget.checked ? n.add(e) : n.delete(e), C(x, n);
	}
	function E() {
		C(x, new Set(W(h).map((e, t) => t)));
	}
	function D() {
		C(x, /* @__PURE__ */ new Set());
	}
	function k() {
		W(x).size && $.setChoice(W(d), {
			chapterIndices: [...W(x)].sort((e, t) => e - t),
			rangeStartSeconds: null,
			rangeEndSeconds: null,
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function M() {
		$.setChoice(W(d), { chapterIndices: [] }, !1);
	}
	K(() => I(_()), () => {
		C(d, Number(_()));
	}), K(() => s(), () => {
		C(p, s());
	}), K(() => (W(p), W(d)), () => {
		C(m, Nn(W(p), W(d)));
	}), K(() => W(m), () => {
		C(h, W(m)?.item.chapters || []);
	}), K(() => (W(m), W(y)), () => {
		W(m) && !W(y) && (C(x, new Set(W(m).chapterIndices)), C(y, !0));
	}), le(), g(), F(n, {
		name: "chapter-range",
		children: (t, n) => {
			var r = mi(), a = j(r);
			{
				let e = i(() => (I(Q), R(() => Q("chapterRange"))));
				se(a, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var s = Z(a, 2);
			X(s, {
				strong: !0,
				inset: !0,
				children: (t, n) => {
					o();
					var r = q();
					H((e) => b(r, e), [() => (I(Q), R(() => Q("chapterRangeHint")))]), e(t, r);
				},
				$$slots: { default: !0 }
			});
			var c = Z(s, 2);
			X(c, {
				inset: !0,
				children: (t, n) => {
					ge(t, {
						strong: !0,
						children: (t, n) => {
							var r = di(), i = j(r);
							A(i, {
								onClick: E,
								children: (t, n) => {
									o();
									var r = q();
									H((e) => b(r, e), [() => (I(Q), R(() => Q("selectAll")))]), e(t, r);
								},
								$$slots: { default: !0 }
							});
							var a = Z(i, 2);
							A(a, {
								onClick: D,
								children: (t, n) => {
									o();
									var r = q();
									H((e) => b(r, e), [() => (I(Q), R(() => Q("clearSelection")))]), e(t, r);
								},
								$$slots: { default: !0 }
							}), e(t, r);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var l = Z(c, 2);
			B(l, {
				strong: !0,
				dividers: !0,
				outline: !0,
				inset: !0,
				children: (t, n) => {
					var r = z(), a = j(r);
					me(a, 1, () => W(h), f, (e, t, n) => {
						{
							let r = i(() => (W(x), R(() => W(x).has(n)))), a = i(() => (W(t), I(Q), R(() => W(t).title || Q("chapterNumber", { number: n + 1 })))), o = i(() => (W(t), R(() => S(W(t)))));
							G(e, {
								checkbox: !0,
								get checked() {
									return W(r);
								},
								get title() {
									return W(a);
								},
								get after() {
									return W(o);
								},
								onChange: (e) => w(n, e)
							});
						}
					}), e(t, r);
				},
				$$slots: { default: !0 }
			});
			var u = Z(l, 2);
			fe(u, {
				bottom: !0,
				class: "chapter-range-toolbar",
				children: (t, n) => {
					var r = pi(), i = V(r);
					re(i, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: M,
						children: (t, n) => {
							o();
							var r = q();
							H((e) => b(r, e), [() => (I(Q), R(() => Q("fullVideo")))]), e(t, r);
						},
						$$slots: { default: !0 }
					});
					var a = Z(i, 2), s = (t) => {
						re(t, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: k,
							children: (t, n) => {
								o();
								var r = q();
								H((e) => b(r, e), [() => (I(Q), R(() => Q("confirm")))]), e(t, r);
							},
							$$slots: { default: !0 }
						});
					}, c = (t) => {
						var n = fi(), r = Y(n, !0);
						H((e) => b(r, e), [() => (I(Q), R(() => Q("confirm")))]), e(t, n);
					};
					O(a, (e) => {
						W(x), R(() => W(x).size) ? e(s) : e(c, -1);
					}), v(r), e(t, r);
				},
				$$slots: { default: !0 }
			}), e(t, r);
		},
		$$slots: { default: !0 }
	}), T(), u();
}
// src/popup/routes.js
var gi = [
	{
		path: "/",
		component: kr
	},
	{
		path: "/item/:itemIndex/",
		component: zr
	},
	{
		path: "/gallery/:galleryIndex/",
		component: Ur
	},
	{
		path: "/gallery/:galleryIndex/format/",
		component: qr
	},
	{
		path: "/gallery/:galleryIndex/range/",
		component: Qr
	},
	{
		path: "/item/:itemIndex/format/:formatKind/",
		component: ai
	},
	{
		path: "/item/:itemIndex/time-range/",
		component: ui
	},
	{
		path: "/item/:itemIndex/chapter-range/",
		component: hi
	}
];
// src/popup/export-operation-diagnostics.js
async function _i() {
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
var vi = J("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span> <span class=\"tool-availability\"> </span></label>"), yi = J("<!> ", 1), bi = J("<p class=\"tool-settings-hint\"> </p>"), xi = J("<p role=\"status\"> </p>"), Si = J("<div class=\"tool-settings-heading\"> </div> <!> <p class=\"tool-settings-hint\"> </p> <!> <!> <!>", 1), Ci = J("<div class=\"tool-settings-heading\">yt-dlp</div> <!>", 1), wi = J("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"album-wheel\"/> <span> </span></label>"), Ti = J("<p role=\"status\" class=\"error-message\"> </p>"), Ei = J("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <p class=\"tool-settings-hint\"> </p> <!>", 1), Di = J("<!> <!>", 1), Oi = J("<div class=\"tool-settings-heading\">Diagnostics</div> <!> <!>", 1), ki = J("<span> </span>"), Ai = J("<!> <!> <!> <!> <!> <!> <!>", 1);
function ji(r, a) {
	c(a, !1);
	let l = () => t($, "$controller", u), [u, d] = ae(), p = P(), h = P(), _ = P(""), y = P(null);
	s(() => {
		let e = async () => {
			let e = await mn().catch(() => void 0);
			e !== void 0 && C(y, e);
		};
		return e(), window.addEventListener("focus", e), () => window.removeEventListener("focus", e);
	});
	async function x() {
		try {
			await _i(), C(_, "Diagnostic export requested.");
		} catch {
			C(_, "Could not export diagnostics.");
		}
	}
	let S = chrome.runtime.getManifest().version;
	K(() => l(), () => {
		C(p, l());
	}), K(() => W(p), () => {
		C(h, !W(p).preferencesLoaded || W(p).busy || W(p).analysisRunning || W(p).downloadRunning || W(p).toolDetectionRunning || W(p).toolPreferenceSaving);
	}), le(), g();
	var w = Ai(), E = j(w);
	X(E, {
		inset: !0,
		class: "tool-settings",
		children: (t, n) => {
			var r = Si(), i = j(r), a = Y(i, !0), o = Z(i, 2);
			me(o, 0, () => ["y", "g"], f, (t, n) => {
				var r = vi(), i = V(r);
				m(i);
				var a = Z(i, 2), o = Y(a, !0), s = Z(a, 2), c = Y(s, !0);
				v(r), H((e) => {
					we(i, (W(p), R(() => W(p).analysisTools[n]))), i.disabled = W(h), b(o, n === "y" ? "yt-dlp" : "gallery-dl"), b(c, e);
				}, [() => (I(Q), W(p), R(() => Q(W(p).toolDetection?.[n] === !0 ? "toolAvailable" : W(p).toolDetection?.[n] === !1 ? "toolUnavailable" : "toolNotDetected")))]), N("change", i, (e) => $.setAnalysisTool(n, e.currentTarget.checked)), e(t, r);
			});
			var s = Z(o, 2), c = Y(s, !0), l = Z(s, 2);
			A(l, {
				small: !0,
				fill: !0,
				get disabled() {
					return W(h);
				},
				onClick: () => $.detectAnalysisTools(),
				children: (t, n) => {
					var r = yi(), i = j(r), a = (e) => {
						be(e, {});
					};
					O(i, (e) => {
						W(p), R(() => W(p).toolDetectionRunning) && e(a);
					});
					var o = Z(i, 1, !0);
					H((e) => b(o, e), [() => (I(Q), R(() => Q("detectTools")))]), e(t, r);
				},
				$$slots: { default: !0 }
			});
			var u = Z(l, 2), d = (t) => {
				var n = bi(), r = Y(n, !0);
				H((e) => b(r, e), [() => (I(Q), W(p), R(() => Q("lastToolDetection", { date: new Date(W(p).toolDetection.checkedAt).toLocaleString() })))]), e(t, n);
			};
			O(u, (e) => {
				W(p), R(() => W(p).toolDetection?.checkedAt) && e(d);
			});
			var g = Z(u, 2), _ = (t) => {
				var n = xi();
				let r;
				var i = Y(n, !0);
				H(() => {
					r = D(n, 1, "", null, r, { "error-message": W(p).toolSettingsError }), b(i, (W(p), R(() => W(p).toolSettingsMessage)));
				}), e(t, n);
			};
			O(g, (e) => {
				W(p), R(() => W(p).toolSettingsMessage) && e(_);
			}), H((e, t) => {
				b(a, e), b(c, t);
			}, [() => (I(Q), R(() => Q("analysisTools"))), () => (I(Q), R(() => Q("analysisToolsHint")))]), e(t, r);
		},
		$$slots: { default: !0 }
	});
	var k = Z(E, 2);
	X(k, {
		inset: !0,
		class: "tool-settings",
		children: (t, n) => {
			var r = Ci(), a = Z(j(r), 2);
			B(a, {
				strong: !0,
				dividers: !0,
				outline: !0,
				class: "option-list",
				children: (e, t) => {
					{
						let t = i(() => (I(Q), R(() => Q("ytDlpFetchLimit")))), n = i(() => (W(p), R(() => String(W(p).playlistItemLimit)))), r = i(() => (I(Q), R(() => Q("ytDlpFetchLimitHint"))));
						ce(e, {
							get label() {
								return W(t);
							},
							type: "number",
							min: "1",
							max: "100",
							step: "1",
							get disabled() {
								return W(h);
							},
							get value() {
								return W(n);
							},
							get info() {
								return W(r);
							},
							onChange: (e) => $.setPlaylistItemLimit(e.currentTarget.value)
						});
					}
				},
				$$slots: { default: !0 }
			}), e(t, r);
		},
		$$slots: { default: !0 }
	});
	var M = Z(k, 2);
	X(M, {
		inset: !0,
		class: "tool-settings",
		children: (t, r) => {
			var i = Ei(), a = j(i), o = Y(a, !0), s = Z(a, 2), c = Y(s, !0), l = Z(s, 2);
			me(l, 0, () => ["zoom", "navigate"], f, (t, r) => {
				var i = wi(), a = V(i);
				m(a);
				var o = Z(a, 2), s = Y(o, !0);
				v(i), H((e) => {
					n(a, r), we(a, (W(p), R(() => W(p).albumWheelMode === r))), a.disabled = (W(p), R(() => !W(p).preferencesLoaded || W(p).albumPreferenceSaving)), b(s, e);
				}, [() => (I(Q), R(() => Q(r === "zoom" ? "albumWheelZoom" : "albumWheelNavigate")))]), N("change", a, () => $.setAlbumWheelMode(r)), e(t, i);
			});
			var u = Z(l, 2), d = Y(u, !0), h = Z(u, 2), g = (t) => {
				var n = Ti(), r = Y(n, !0);
				H(() => b(r, (W(p), R(() => W(p).albumSettingsMessage)))), e(t, n);
			};
			O(h, (e) => {
				W(p), R(() => W(p).albumSettingsMessage) && e(g);
			}), H((e, t, n) => {
				b(o, e), b(c, t), b(d, n);
			}, [
				() => (I(Q), R(() => Q("albumSettings"))),
				() => (I(Q), R(() => Q("albumWheelOperation"))),
				() => (I(Q), R(() => Q("albumWheelHint")))
			]), e(t, i);
		},
		$$slots: { default: !0 }
	});
	var ee = Z(M, 2);
	B(ee, {
		strong: !0,
		dividers: !0,
		outline: !0,
		inset: !0,
		children: (t, n) => {
			var r = Di(), a = j(r);
			{
				let t = (t) => {
					var n = z(), r = j(n), a = (e) => {
						be(e, {});
					}, s = (t) => {
						{
							let n = i(() => !W(y));
							A(t, {
								small: !0,
								fill: !0,
								get disabled() {
									return W(n);
								},
								onClick: () => $.saveSiteCookies(W(y)),
								children: (t, n) => {
									o();
									var r = q();
									H((e) => b(r, e), [() => (I(Q), R(() => Q("save")))]), e(t, r);
								},
								$$slots: { default: !0 }
							});
						}
					};
					O(r, (e) => {
						W(p), R(() => W(p).cookieSaveRunning) ? e(a) : e(s, -1);
					}), e(t, n);
				}, n = i(() => (I(Q), R(() => Q("saveSiteCookies")))), r = i(() => (I(Q), R(() => Q("saveSiteCookiesHint"))));
				G(a, {
					get title() {
						return W(n);
					},
					get footer() {
						return W(r);
					},
					after: t,
					$$slots: { after: !0 }
				});
			}
			var s = Z(a, 2);
			{
				let e = i(() => (W(y), I(Q), R(() => W(y) ? new URL(W(y).origin).hostname : Q("cookieSaveNoPage"))));
				G(s, { get title() {
					return W(e);
				} });
			}
			e(t, r);
		},
		$$slots: { default: !0 }
	});
	var F = Z(ee, 2);
	X(F, {
		inset: !0,
		class: "extension-version",
		children: (t, n) => {
			o();
			var r = q();
			H(() => b(r, `yt-dlp-gui v${S ?? ""}`)), e(t, r);
		},
		$$slots: { default: !0 }
	});
	var L = Z(F, 2);
	X(L, {
		inset: !0,
		class: "tool-settings",
		children: (t, n) => {
			var r = Oi(), i = Z(j(r), 2);
			A(i, {
				small: !0,
				fill: !0,
				onClick: x,
				children: (t, n) => {
					o();
					var r = q("Export diagnostics");
					e(t, r);
				},
				$$slots: { default: !0 }
			});
			var a = Z(i, 2), s = (t) => {
				var n = xi(), r = Y(n, !0);
				H(() => b(r, W(_))), e(t, n);
			};
			O(a, (e) => {
				W(_) && e(s);
			}), e(t, r);
		},
		$$slots: { default: !0 }
	});
	var te = Z(L, 2), ne = (t) => {
		X(t, {
			strong: !0,
			inset: !0,
			children: (t, n) => {
				var r = ki();
				let i;
				var a = Y(r, !0);
				H(() => {
					i = D(r, 1, "", null, i, { "error-message": W(p).cookieSaveError }), b(a, (W(p), R(() => W(p).cookieSaveMessage)));
				}), e(t, r);
			},
			$$slots: { default: !0 }
		});
	};
	O(te, (e) => {
		W(p), R(() => W(p).cookieSaveMessage) && e(ne);
	}), e(r, w), T(), d();
}
ie(["change"]);
// src/options/DependencyTools.svelte
var Mi = J("<span role=\"status\"> </span>"), Ni = J("<span role=\"status\" class=\"error-message\"> </span>"), Pi = J("<button type=\"button\" class=\"button button-small button-outline\"> </button> <button type=\"button\" class=\"button button-small button-fill\"> </button>", 1), Fi = J("<button type=\"button\" class=\"button button-small button-fill\"> </button>"), Ii = J("<button type=\"button\" class=\"button button-small error-message\"> </button>"), Li = J("<tr><th scope=\"row\"> </th><td><span class=\"dependency-path\"> </span></td><td> </td><td><div class=\"dependency-actions\"><!> <!></div></td></tr>"), Ri = J("<div class=\"dependency-toolbar\"><button type=\"button\" class=\"button button-small button-outline\"> </button> <!> <!></div> <div class=\"dependency-table-scroll\"><table class=\"dependency-table\"><thead><tr><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th></tr></thead><tbody></tbody></table></div>", 1);
function zi(t, n) {
	c(n, !1);
	let r = a(n, "tools", 24, () => []), i = a(n, "disabled", 8, !1), o = a(n, "onRows", 8), s = P(null), l = P({}), u = P({}), d = P({}), f;
	w(() => f?.disconnect());
	function p(e) {
		let t = W(s)?.tool || "check";
		C(u, {
			...W(u),
			[t]: e || Q("hostRejected")
		}), W(s)?.action === "updateDependencyTool" && C(d, {
			...W(d),
			[t]: W(s).action
		});
	}
	function m() {
		C(s, null), C(l, {});
		let e = f;
		f = null, e?.disconnect();
	}
	async function h(e) {
		C(s, {
			tool: e,
			action: "selectDependencyToolPath"
		}), C(u, {
			...W(u),
			[e]: ""
		});
		try {
			let t = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_NATIVE_REQUEST",
				request: {
					action: W(s).action,
					tool: e
				}
			});
			if (!t?.ok) throw Error(t?.message || Q("hostRejected"));
			o()(t.data.dependencies);
		} catch (e) {
			p(e.message);
		} finally {
			m();
		}
	}
	function _(e, t) {
		C(s, {
			action: e,
			tool: t
		}), C(u, t ? {
			...W(u),
			[t]: ""
		} : {}), C(d, t ? {
			...W(d),
			[t]: ""
		} : {});
		try {
			let n = chrome.runtime.connect({ name: "yt-dlp-gui-dependency-tools" });
			f = n, n.onDisconnect.addListener(() => {
				let e = chrome.runtime.lastError?.message;
				f === n && (f = null, p(e), m());
			}), n.onMessage.addListener((r) => {
				if (f === n) {
					if (!r?.ok) p(r?.message), m();
					else if (r.data?.event === "dependencyProgress") {
						let e = r.data.progress;
						C(l, {
							...W(l),
							[e.tool]: e
						});
					} else r.data?.event === "dependencyComplete" && (o()(r.data.dependencies), C(u, {
						...W(u),
						...r.data.errors
					}), r.data.errors?.[t] && e === "updateDependencyTool" && C(d, {
						...W(d),
						[t]: e
					}), m());
				}
			}), n.postMessage({
				action: e,
				tool: t
			});
		} catch (e) {
			p(e.message), m();
		}
	}
	function y(e) {
		return e?.phase === "Downloading" && e.percent != null ? `${Q("sharedToolDownloading")} ${e.percent}%` : e?.phase === "Applying" ? Q("sharedToolApplying") : Q("sharedSettingsWorking");
	}
	g();
	var S = Ri(), E = j(S), D = V(E), k = Y(D, !0), A = Z(D, 2), M = (t) => {
		var n = Mi(), r = Y(n, !0);
		H((e) => b(r, e), [() => (I(Q), R(() => Q("sharedSettingsWorking")))]), e(t, n);
	};
	O(A, (e) => {
		W(s), R(() => W(s)?.action === "checkDependencyTools") && e(M);
	});
	var ee = Z(A, 2), F = (t) => {
		var n = Ni(), r = Y(n, !0);
		H(() => {
			x(n, "title", (W(u), R(() => W(u).check))), b(r, (W(u), R(() => W(u).check)));
		}), e(t, n);
	};
	O(ee, (e) => {
		W(u), R(() => W(u).check) && e(F);
	}), v(E);
	var L = Z(E, 2), z = V(L), B = V(z), te = V(B), ne = V(te), re = Y(ne, !0), ie = Z(ne), U = Y(ie, !0), ae = Z(ie), oe = Y(ae, !0), se = Z(ae), ce = Y(se, !0);
	v(te), v(B);
	var le = Z(B);
	me(le, 5, r, (e) => e.id, (t, n) => {
		var r = Li(), a = V(r), o = Y(a, !0), c = Z(a), f = V(c), p = Y(f, !0);
		v(c);
		var m = Z(c), g = Y(m, !0), S = Z(m), C = V(S), w = V(C), T = (t) => {
			var r = Mi(), i = Y(r, !0);
			H((e) => b(i, e), [() => (W(l), W(n), R(() => y(W(l)[W(n).id])))]), e(t, r);
		}, E = (t) => {
			var r = Pi(), a = j(r), o = Y(a, !0), c = Z(a, 2), l = Y(c, !0);
			H((e, t) => {
				a.disabled = i() || !!W(s), b(o, e), c.disabled = i() || !!W(s), b(l, t);
			}, [() => (I(Q), R(() => Q("sharedChooseDependencyPath"))), () => (I(Q), R(() => Q("sharedInstallDependencyTool")))]), N("click", a, () => h(W(n).id)), N("click", c, () => _("installDependencyTool", W(n).id)), e(t, r);
		}, D = (t) => {
			var r = Fi(), a = Y(r, !0);
			H((e) => {
				r.disabled = i() || !!W(s), b(a, e);
			}, [() => (I(Q), R(() => Q("sharedUpdateDependencyTool")))]), N("click", r, () => _("updateDependencyTool", W(n).id)), e(t, r);
		}, k = (t) => {
			var r = Fi(), a = Y(r, !0);
			H((e) => {
				r.disabled = i() || !!W(s), b(a, e);
			}, [() => (I(Q), R(() => Q("sharedReloadSettings")))]), N("click", r, () => _(W(d)[W(n).id], W(n).id)), e(t, r);
		};
		O(w, (e) => {
			W(s), W(n), R(() => W(s)?.tool === W(n).id) ? e(T) : (W(n), R(() => !W(n).available) ? e(E, 1) : (W(n), R(() => W(n).updateAvailable) ? e(D, 2) : (W(d), W(n), R(() => W(d)[W(n).id]) && e(k, 3))));
		});
		var A = Z(w, 2), M = (t) => {
			var r = Ii(), i = Y(r, !0);
			H((e) => {
				x(r, "title", (W(u), W(n), R(() => W(u)[W(n).id]))), b(i, e);
			}, [() => (I(Q), R(() => Q("sharedToolError")))]), N("click", r, () => window.alert(W(u)[W(n).id])), e(t, r);
		};
		O(A, (e) => {
			W(u), W(n), R(() => W(u)[W(n).id]) && e(M);
		}), v(C), v(S), v(r), H((e) => {
			b(o, (W(n), R(() => W(n).name))), x(f, "title", (W(n), R(() => W(n).path || ""))), b(p, (W(n), R(() => W(n).path || "—"))), b(g, e);
		}, [() => (W(n), I(Q), R(() => W(n).available ? Q("sharedDependencyReady") : W(n).required ? Q("sharedDependencyMissing") : ""))]), e(t, r);
	}), v(le), v(z), v(L), H((e, t, n, r, a, o) => {
		D.disabled = i() || !!W(s), b(k, e), x(z, "aria-label", t), b(re, n), b(U, r), b(oe, a), b(ce, o);
	}, [
		() => (I(Q), R(() => Q("sharedCheckDependencyTools"))),
		() => (I(Q), R(() => Q("sharedDependencyTools"))),
		() => (I(Q), R(() => Q("sharedDependencyName"))),
		() => (I(Q), R(() => Q("sharedDependencyPath"))),
		() => (I(Q), R(() => Q("sharedDependencyStatus"))),
		() => (I(Q), R(() => Q("sharedDependencyAction")))
	]), N("click", D, () => _("checkDependencyTools")), e(t, S), T();
}
ie(["click"]);
// src/options/SharedSettings.svelte
var Bi = J("<div class=\"tool-settings-heading\"> </div> <div class=\"shared-setting-path\"> </div> <!>", 1), Vi = J("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"cache-mode\"/> <span> </span></label>"), Hi = J("<div class=\"shared-setting-path\"> </div> <!>", 1), Ui = J("<div class=\"tool-settings-heading\"> </div> <!> <!> <p class=\"tool-settings-hint\"> </p>", 1), Wi = J("<p class=\"tool-settings-hint\"> </p>"), Gi = J("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label> <!>", 1), Ki = J("<div class=\"tool-settings-heading\"> </div> <label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label> <!>", 1), qi = J("<!> <!> <!> <!> <!>", 1), Ji = J("<!> <!> <!>", 1);
function Yi(t, n) {
	c(n, !1);
	let r = P(), a = [], u = P(), p = P({}), h = P({}), _ = P(!1), y = P(""), x = P(!1), S = [
		["v2_cache", "sharedCacheCustom"],
		["yt_dlp_default", "sharedCacheDefault"],
		["windows_temp", "sharedCacheWindows"]
	];
	s(() => {
		D();
	});
	function w(e) {
		C(u, e);
		let { cacheMode: t, cacheDirectory: n, proxyEnabled: r, proxyUrl: i, autoUpdateDependencies: a } = e;
		C(p, {
			cacheMode: t,
			cacheDirectory: n,
			proxyEnabled: r,
			proxyUrl: i,
			autoUpdateDependencies: a
		}), C(h, { ...W(p) });
	}
	async function E(e, t, n) {
		if (!W(_)) {
			C(_, !0), C(y, ""), C(x, !1);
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
				C(y, Q("sharedSettingsFailed", { message: e.message })), C(x, !0);
			} finally {
				C(_, !1);
			}
		}
	}
	function D() {
		return E("getSharedSettings", {}, w);
	}
	function k() {
		return E("updateSharedSettings", { settings: W(r) }, (e) => {
			w(e), C(y, Q("sharedSettingsSaved"));
		});
	}
	K(() => (W(h), W(p)), () => {
		C(r, Object.fromEntries(Object.entries(W(h)).filter(([e, t]) => W(p)[e] !== t)));
	}), le(), g();
	var M = Ji(), N = j(M), ee = (t) => {
		var n = qi(), s = j(n);
		X(s, {
			inset: !0,
			class: "tool-settings",
			children: (t, n) => {
				var r = Bi(), i = j(r), a = Y(i, !0), s = Z(i, 2), c = Y(s, !0), l = Z(s, 2);
				A(l, {
					small: !0,
					outline: !0,
					get disabled() {
						return W(_);
					},
					onClick: () => E("chooseDirectory", {}, ({ directory: e }) => {
						e && C(u, {
							...W(u),
							downloadDirectory: e
						});
					}),
					children: (t, n) => {
						o();
						var r = q();
						H((e) => b(r, e), [() => (I(Q), R(() => Q("sharedChooseFolder")))]), e(t, r);
					},
					$$slots: { default: !0 }
				}), H((e) => {
					b(a, e), b(c, (W(u), R(() => W(u).downloadDirectory)));
				}, [() => (I(Q), R(() => Q("sharedDownloadDirectory")))]), e(t, r);
			},
			$$slots: { default: !0 }
		});
		var c = Z(s, 2);
		X(c, {
			inset: !0,
			class: "tool-settings",
			children: (t, n) => {
				var r = Ui(), i = j(r), s = Y(i, !0), c = Z(i, 2);
				me(c, 1, () => S, f, (t, n) => {
					var r = xe(() => oe(W(n), 2));
					let i = () => W(r)[0], o = () => W(r)[1];
					var s = Vi(), c = V(s);
					m(c);
					var l, u = Z(c, 2), f = Y(u, !0);
					v(s), H((e) => {
						c.disabled = W(_), l !== (l = i()) && (c.value = (c.__value = l) ?? ""), b(f, e);
					}, [() => (I(Q), o(), R(() => Q(o())))]), d(a, [], c, () => (i(), W(h).cacheMode), (e) => Ce(h, W(h).cacheMode = e)), e(t, s);
				});
				var l = Z(c, 2), u = (t) => {
					var n = Hi(), r = j(n), i = Y(r, !0), a = Z(r, 2);
					A(a, {
						small: !0,
						outline: !0,
						get disabled() {
							return W(_);
						},
						onClick: () => E("chooseSharedCacheDirectory", {}, ({ cacheDirectory: e }) => {
							e && Ce(h, W(h).cacheDirectory = e);
						}),
						children: (t, n) => {
							o();
							var r = q();
							H((e) => b(r, e), [() => (I(Q), R(() => Q("sharedChooseFolder")))]), e(t, r);
						},
						$$slots: { default: !0 }
					}), H(() => b(i, (W(h), R(() => W(h).cacheDirectory)))), e(t, n);
				};
				O(l, (e) => {
					W(h), R(() => W(h).cacheMode === "v2_cache") && e(u);
				});
				var p = Z(l, 2), g = Y(p, !0);
				H((e, t) => {
					b(s, e), b(g, t);
				}, [() => (I(Q), R(() => Q("sharedCache"))), () => (I(Q), R(() => Q("sharedCacheRestartHint")))]), e(t, r);
			},
			$$slots: { default: !0 }
		});
		var p = Z(c, 2);
		X(p, {
			inset: !0,
			class: "tool-settings",
			children: (t, n) => {
				var r = Gi(), a = j(r), o = V(a);
				m(o);
				var s = Z(o, 2), c = Y(s, !0);
				v(a);
				var u = Z(a, 2), d = (e) => {
					B(e, {
						strong: !0,
						dividers: !0,
						outline: !0,
						class: "option-list",
						children: (e, t) => {
							{
								let t = i(() => (I(Q), R(() => Q("sharedProxyUrl"))));
								ce(e, {
									get label() {
										return W(t);
									},
									type: "text",
									get disabled() {
										return W(_);
									},
									get value() {
										return W(h), R(() => W(h).proxyUrl);
									},
									onInput: (e) => Ce(h, W(h).proxyUrl = e.currentTarget.value)
								});
							}
						},
						$$slots: { default: !0 }
					});
				}, f = (t) => {
					var n = Wi(), r = Y(n, !0);
					H((e) => b(r, e), [() => (I(Q), R(() => Q("sharedProxyDesktopOnly")))]), e(t, n);
				};
				O(u, (e) => {
					W(h), R(() => W(h).proxyUrl !== null) ? e(d) : e(f, -1);
				}), H((e) => {
					o.disabled = W(_), b(c, e);
				}, [() => (I(Q), R(() => Q("sharedProxyEnabled")))]), l(o, () => W(h).proxyEnabled, (e) => Ce(h, W(h).proxyEnabled = e)), e(t, r);
			},
			$$slots: { default: !0 }
		});
		var g = Z(p, 2);
		X(g, {
			inset: !0,
			class: "tool-settings",
			children: (t, n) => {
				var r = Ki(), i = j(r), a = Y(i, !0), o = Z(i, 2), s = V(o);
				m(s);
				var c = Z(s, 2), d = Y(c, !0);
				v(o), zi(Z(o, 2), {
					get tools() {
						return W(u), R(() => W(u).dependencies);
					},
					get disabled() {
						return W(_);
					},
					onRows: (e) => C(u, {
						...W(u),
						dependencies: e
					})
				}), H((e, t) => {
					b(a, e), s.disabled = W(_), b(d, t);
				}, [() => (I(Q), R(() => Q("sharedDependencyTools"))), () => (I(Q), R(() => Q("sharedAutoUpdateDependencies")))]), l(s, () => W(h).autoUpdateDependencies, (e) => Ce(h, W(h).autoUpdateDependencies = e)), e(t, r);
			},
			$$slots: { default: !0 }
		});
		var y = Z(g, 2);
		X(y, {
			inset: !0,
			class: "tool-settings",
			children: (t, n) => {
				{
					let n = i(() => (W(_), W(r), R(() => W(_) || !Object.keys(W(r)).length)));
					A(t, {
						small: !0,
						fill: !0,
						get disabled() {
							return W(n);
						},
						onClick: k,
						children: (t, n) => {
							o();
							var r = q();
							H((e) => b(r, e), [() => (I(Q), R(() => Q("save")))]), e(t, r);
						},
						$$slots: { default: !0 }
					});
				}
			},
			$$slots: { default: !0 }
		}), e(t, n);
	}, F = (t) => {
		X(t, {
			inset: !0,
			children: (t, n) => {
				A(t, {
					small: !0,
					outline: !0,
					onClick: D,
					children: (t, n) => {
						o();
						var r = q();
						H((e) => b(r, e), [() => (I(Q), R(() => Q("sharedReloadSettings")))]), e(t, r);
					},
					$$slots: { default: !0 }
				});
			},
			$$slots: { default: !0 }
		});
	};
	O(N, (e) => {
		W(u) ? e(ee) : W(_) || e(F, 1);
	});
	var L = Z(N, 2), z = (t) => {
		X(t, {
			inset: !0,
			role: "status",
			children: (t, n) => {
				o();
				var r = q();
				H((e) => b(r, e), [() => (I(Q), R(() => Q("sharedSettingsWorking")))]), e(t, r);
			},
			$$slots: { default: !0 }
		});
	};
	O(L, (e) => {
		W(_) && e(z);
	});
	var te = Z(L, 2), ne = (t) => {
		{
			let n = i(() => W(x) ? "error-message" : "");
			X(t, {
				inset: !0,
				role: "status",
				get class() {
					return W(n);
				},
				children: (t, n) => {
					o();
					var r = q();
					H(() => b(r, W(y))), e(t, r);
				},
				$$slots: { default: !0 }
			});
		}
	};
	O(te, (e) => {
		W(y) && e(ne);
	}), e(t, M), T();
}
// src/options/SettingsPage.svelte
var Xi = J("<button type=\"button\"> </button> <button type=\"button\"> </button>", 1), Zi = J("<div><!></div>"), Qi = J("<!> <div class=\"options-content\"><!> <!> <div><!></div></div>", 1);
function $i(t, n) {
	c(n, !1);
	let r = P("extension"), a = P(!1);
	s(() => {
		document.title = `${Q("settings")} · yt-dlp-gui`;
	});
	function o() {
		C(r, "shared"), C(a, !0);
	}
	g(), F(t, {
		name: "settings",
		class: "options-page",
		children: (t, n) => {
			var s = Qi(), c = j(s);
			{
				let e = i(() => Q("settings"));
				se(c, { get title() {
					return W(e);
				} });
			}
			var l = Z(c, 2), u = V(l);
			X(u, {
				inset: !0,
				children: (t, n) => {
					ge(t, {
						strong: !0,
						children: (t, n) => {
							var i = Xi(), a = j(i);
							let s;
							var c = Y(a, !0), l = Z(a, 2);
							let u;
							var d = Y(l, !0);
							H((e, t) => {
								s = D(a, 1, "button", null, s, { "button-active": W(r) === "extension" }), x(a, "aria-pressed", W(r) === "extension"), b(c, e), u = D(l, 1, "button", null, u, { "button-active": W(r) === "shared" }), x(l, "aria-pressed", W(r) === "shared"), b(d, t);
							}, [() => Q("extensionOptionsTab"), () => Q("sharedOptionsTab")]), N("click", a, () => C(r, "extension")), N("click", l, o), e(t, i);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var d = Z(u, 2), f = (t) => {
				var n = Zi();
				Yi(V(n), {}), v(n), H(() => x(n, "hidden", W(r) !== "shared")), e(t, n);
			};
			O(d, (e) => {
				W(a) && e(f);
			});
			var p = Z(d, 2);
			ji(V(p), {}), v(p), v(l), H(() => x(p, "hidden", W(r) !== "extension")), e(t, s);
		},
		$$slots: { default: !0 }
	}), T();
}
ie(["click"]);
// src/popup/App.svelte
function ea(e, t) {
	c(t, !1);
	let n = a(t, "navigation", 28, () => ({
		key: null,
		route: "/"
	})), r = a(t, "options", 8, !1), i = matchMedia("(prefers-color-scheme: dark)"), o = P(i.matches), l = {
		name: "yt-dlp-gui",
		id: "me.kannagi.ytdlpgui.extension",
		theme: "md",
		touch: ve,
		routes: r() ? [{
			path: "/",
			component: $i
		}] : gi,
		smartSelect: {
			openIn: "page",
			closeOnSelect: !0,
			scrollToSelectedItem: !0,
			searchbar: !1
		}
	};
	s(() => {
		let e = (e) => {
			C(o, e.matches);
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
			t || et(chrome.storage.session, n(), e?.url).catch(() => {});
		};
		return S((e) => {
			t || (a = e.views.main?.router, a && (n().route !== "/" && a.navigate(n().route, { animate: !1 }), a.on("routeChange", l)));
		}), $.init(), () => {
			i.removeEventListener("change", e), t = !0, c(), a?.off("routeChange", l), $.destroy();
		};
	}), g(), ee(e, _(() => l, {
		get dark() {
			return W(o);
		},
		children: (e, t) => {
			Se(e, {
				main: !0,
				url: "/",
				class: "popup-view"
			});
		},
		$$slots: { default: !0 }
	})), T();
}
// src/popup/main.js
r.use(M);
var ta = document.getElementById("app");
if (ta.hasAttribute("data-options")) k(ea, {
	target: ta,
	props: { options: !0 }
});
else {
	let e = qe(ta), t = await $e(chrome.tabs, chrome.storage.session, (e, t) => chrome.runtime.sendMessage({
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
	k(ea, {
		target: ta,
		props: { navigation: t }
	}), window.addEventListener("unload", e, { once: !0 });
}
