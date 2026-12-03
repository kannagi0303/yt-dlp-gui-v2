import { $ as e, A as t, C as n, Ct as r, D as i, Dt as a, E as o, Et as s, F as c, G as l, I as u, J as d, L as f, M as p, N as m, O as h, P as g, Q as _, R as v, S as y, St as b, T as x, Tt as S, U as C, V as w, W as T, X as E, Y as D, Z as O, _ as k, _t as A, a as j, at as M, b as ee, bt as N, c as P, ct as F, d as I, dt as L, et as R, f as te, ft as z, g as ne, gt as B, h as re, ht as V, it as ie, j as ae, k as oe, l as se, lt as ce, m as le, mt as H, n as ue, nt as U, o as de, ot as W, p as G, pt as K, q, r as fe, rt as pe, s as me, t as he, tt as ge, u as _e, ut as J, v as ve, vt as ye, wt as Y, x as be, xt as xe, y as X, yt as Z, z as Se } from "./chunks/framework7-interaction-policy-CT0xx2iE.js";
import { c as Ce, d as we, f as Te, l as Ee, m as De, o as Oe, p as ke, r as Ae, s as je, t as Me } from "./chunks/native-host-Dg-aOS3U.js";
import { t as Ne } from "./chunks/url-validation-B8GQGj7t.js";
import { n as Q, t as Pe } from "./chunks/i18n-DagM1LPZ.js";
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
	return `${Je}:tab:${e}:${De(t)}`;
}
async function $e(e, t, n = async () => {}) {
	let [r] = await e.query({
		active: !0,
		currentWindow: !0
	}), i = Number.isInteger(r?.id) ? r.id : null, a = De(r?.url || "");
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
		...e.sourceScope === "timeline" ? { timelineRange: je(e, t) } : {},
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
	let C = x ? n(b.querySelector("ytd-watch-metadata h1, #title h1")?.textContent) : "", w = b ? x ? b.querySelector("video") : null : e.querySelector("video"), T = w || e.querySelector("audio"), E = s("meta[property=\"og:type\"]").toLowerCase(), D = (Array.isArray(f?.["@type"]) ? f["@type"] : [f?.["@type"]]).map((e) => String(e || "").toLowerCase()), O = _ > 0 || E.includes("video") || D.includes("videoobject"), k = v > 0 || E.includes("audio") || D.includes("audioobject"), A = O && k ? "mixed" : O ? "video" : k ? "audio" : "", j = [...e.querySelectorAll("main video, [role=\"main\"] video, article video")].filter((e) => !e.closest?.("aside, nav, footer, header, [aria-hidden=\"true\"]")), M = x ? w : o && j.length === 1 ? j[0] : o && _ === 1 && (f || E.includes("video")) ? w : null, ee = /^https?:\/\/(?:www\.)?instagram\.com\//i.test(t) && /^https?:\/\/[^/]+\/(?:p|reels?|tv)\/[^/?#]+/i.test(t), N = e.querySelector("[role=\"dialog\"]") || e, P = ee && N.querySelectorAll("article").length <= 1 ? [...N.querySelectorAll("article img, main img, [role=\"main\"] img")].filter((e) => e.complete && e.naturalWidth >= 160 && e.naturalHeight >= 160).map((e) => l(e.currentSrc || e.src)).filter(Boolean).slice(0, 4) : [], F = r("meta[property=\"og:url\"]"), I = F ? i(F) === i(t) : o, L = r("meta[name=\"twitter:url\"]"), R = L ? i(L) === i(t) : I, te = [
		...I ? [r("meta[property=\"og:image:secure_url\"]"), r("meta[property=\"og:image\"]")] : [],
		...R ? [r("meta[name=\"twitter:image\"]")] : [],
		...o ? [s("meta[itemprop=\"thumbnailUrl\"]"), e.querySelector("link[rel=\"image_src\"]")?.href] : []
	].map(l).filter(Boolean), z = f?.thumbnailUrl || f?.image, ne = [...new Set([
		...(Array.isArray(z) ? z : [z]).slice(0, 8).map(l),
		...p,
		...te
	].filter(Boolean))], B = [...new Set([
		...P,
		...ne,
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
		B = [...new Set(t.map(l).filter(Boolean))].filter((e) => {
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
		thumbnailUrl: B[0] || "",
		thumbnailCandidates: B,
		thumbnailMetadataCandidates: ne,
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
	let i = 0, a = !1, o = null, s, c, l = (e, t) => e?.id === t?.id && De(e?.url) === De(t?.url);
	async function u(t, r) {
		let o = await e(t.id);
		if (a || r !== i) return;
		let s = await chrome.tabs.get(t.id);
		a || r !== i || (l(t, s) ? o?.url && De(o.url) !== De(s.url) || n(s, o) : await d(s));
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
	})), n = ke(e.analysisByBackend.g?.items || [], e.sourceUrl).map((e, t) => ({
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
async function pn(e, t, n) {
	let r = null;
	if (Number.isInteger(e)) try {
		r = {
			tabId: e,
			origin: new URL(Ne(t)).origin
		};
	} catch {}
	await chrome.storage.session.set({ [fn]: r }), n === "about" ? await chrome.tabs.create({ url: chrome.runtime.getURL("options.html#about") }) : await chrome.runtime.openOptionsPage();
}
async function mn() {
	let e = (await chrome.storage.session.get(fn))[fn];
	return e !== void 0 && await chrome.storage.session.remove(fn), e;
}
async function hn(e) {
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
	let e = ae(_n()), n, r = chrome.runtime.getURL("resources/extractor-index.json"), i = 0, a = 0, o = "", s = !1, c = (t) => e.update((e) => ({
		...e,
		...t
	})), l = $t({
		captureSnapshot: Qt,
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
				sourceSiteIconUrl: chrome.runtime.getURL(nt(n.url || "") || "resources/site-icons/Web.svg"),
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
	}, p = (n, r = t(e)) => `${n}:tab:${r.sourceTabId}:${r.analysisStorageScope ?? r.playlistScope}:${De(r.sourceUrl)}`;
	function m(e, t) {
		return !!(t && (e.subtitles || []).find((e) => e.language === t)?.automatic);
	}
	function h(n, r = {}) {
		let i = r.contentKind === "audio" && wt(n, "audio").length ? "audio" : "video", a = Lt(n, i), o = vt(n, r), s = o.length ? null : ht(r), c = yn(r.thumbnailMode ?? t(e).analysis?.thumbnailMode), l = i === "video" && r.subtitleLanguage || "", u = l ? yn(r.subtitleMode, r.subtitleLanguage ? "download" : "off") : "off", d = !s && o.length === 0 && n.chapterCount > 0 ? bn(r, t(e).analysis?.chapterMode) : "off", f = r.outputFormat || a.outputFormat;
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
			thumbnailMode: c,
			outputFormat: c === "embed" && f === "webm" ? "mkv" : f
		};
	}
	function g(n, r) {
		let i = t(e), a = i.analysis?.items?.[n];
		if (!a) return null;
		let o = i.choices[n] || {}, s = vt(a, o), c = s.length ? null : ht(o), l = Et(a), u = r && l.includes(r) ? r : o.contentKind === "audio" && l.includes("audio") ? "audio" : "video", d = wt(a, "video"), f = u === "audio" ? wt(a, "audio") : wt(a, "audio").filter((e) => e.kind === "audio"), p = d.some((e) => e.id === o.videoFormat) ? o.videoFormat : Tt(a, "video"), g = f.some((e) => e.id === o.audioFormat) ? o.audioFormat : Tt(a, "audio"), _ = {
			...h(a, o),
			contentKind: u,
			videoFormatId: u === "video" ? p : "",
			audioFormatId: g
		}, v = Ft(a, _), y = It(a, _), b = v.includes(o.outputFormat) ? o.outputFormat : v.includes(y) ? y : v[0] || "", x = yn(o.thumbnailMode ?? i.analysis?.thumbnailMode), S = u === "video" && o.subtitleLanguage || "", C = S ? yn(o.subtitleMode, o.subtitleLanguage ? "download" : "off") : "off", w = !c && s.length === 0 && a.chapterCount > 0 ? bn(o, i.analysis?.chapterMode) : "off";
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
			return zt(e, h(e, t)), !0;
		} catch {
			return !1;
		}
	}
	function b(n, r) {
		let i = t(e), a = ke(i.analysisByBackend.g?.items, i.sourceUrl)[n];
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
		if (we(a, n)?.data !== r) return;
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
		if (!ft(i, n, r)) return;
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
		if (h.unifiedAnalysis !== o.unifiedAnalysis || h.sourceTabId !== o.sourceTabId || h.playlistScope !== o.playlistScope || De(h.sourceUrl) !== De(o.sourceUrl)) return;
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
			let n = Rt(l), r = new URL(l).hostname.toLowerCase(), i = r.startsWith("www.") ? r.slice(4) : r, a = String(t(e).sourcePageSnapshot?.siteName || "").trim();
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
		let r = ut(n.result, t(e).sourceUrl), a = String(r.name || "").trim(), o = t(e), l = String(o.sourcePageSnapshot?.siteName || "").trim(), u = o.unifiedAnalysis?.["yt-dlp"]?.info?.playlistRequired ? {
			value: "playlist",
			selectable: !1
		} : Rt(o.sourceUrl, r.y?.sourceScope), d = "";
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
		e?.type === "YT_DLP_GUI_TASK_EVENT" ? T(e.task) : e?.type === "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT" ? k(e.task) : e?.type === gn && e.key === p("analysis") && S(e.response);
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
		c({
			playlistItemLimit: vn(e.playlistItemLimit),
			outputDirectory: e.v2DownloadDirectory || "",
			galleryDownloadMode: at(e[rt]),
			analysisTools: cn(e[on]),
			albumWheelMode: fe(e[ue]),
			toolDetection: e.analysisToolDetection || null,
			preferencesLoaded: !0
		});
	}
	async function ee(n) {
		let r = t(e);
		if (!r.preferencesLoaded || r.albumPreferenceSaving) return;
		let i = fe(n);
		c({
			albumWheelMode: i,
			albumPreferenceSaving: !0,
			albumSettingsMessage: ""
		});
		try {
			await chrome.storage.local.set({ [ue]: i });
		} catch (e) {
			c({
				albumWheelMode: r.albumWheelMode,
				albumSettingsMessage: Q("albumSettingsFailed", { message: e.message })
			});
		} finally {
			c({ albumPreferenceSaving: !1 });
		}
	}
	async function N(n, r) {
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
			await chrome.storage.local.set({ [on]: a }), c({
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
	async function P() {
		let n = t(e);
		if (!(!n.preferencesLoaded || n.busy || n.analysisRunning || n.downloadRunning || n.toolDetectionRunning || n.toolPreferenceSaving)) {
			c({
				toolDetectionRunning: !0,
				toolSettingsMessage: "",
				toolSettingsError: !1
			});
			try {
				let e = un((await xn({ action: "status" })).data), t = await chrome.storage.local.get(on);
				await chrome.storage.local.set({
					[sn]: e,
					...t.analysisToolPreferences == null ? { [on]: dn(e) } : {}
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
		return at(r.galleryModes[n.key] ?? r.galleryDownloadMode);
	}
	async function I(n, r) {
		let i = t(e);
		if (i.busy || i.downloadRunning || i.analysisRunning) return;
		let a = {
			...i.galleryRanges,
			[n]: Ce(r)
		};
		c({ galleryRanges: a });
		try {
			await chrome.storage.session.set({ [p("galleryRanges", i)]: a });
		} catch (e) {
			c({ galleryRanges: i.galleryRanges }), d(e.message, !0);
		}
	}
	function L(e, t) {
		let n = Te([e], t.sourceSiteName, t.sourceUrl);
		return n.timeline &&= {
			...n.timeline,
			range: je(e, t),
			sourceTabId: t.sourceTabId
		}, n;
	}
	async function R(n, r) {
		let i = t(e);
		if (!ke(i.analysisByBackend.g?.items, i.sourceUrl).find((e) => e.key === r) || i.downloadRunning || i.analysisRunning || i.busy) return;
		let a = at(n), o = { ...i.galleryModes };
		for (let e of ke(i.analysisByBackend.g?.items, i.sourceUrl)) o[e.key] = F(e, i);
		o[r] = a, c({
			galleryDownloadMode: a,
			galleryModes: o
		});
		try {
			await Promise.all([chrome.storage.local.set({ [rt]: a }), chrome.storage.session.set({ [p("galleryModes", i)]: o })]);
		} catch (e) {
			d(Q("galleryDownloadChoiceSaveFailed", { message: e.message }), !0);
		}
	}
	async function te() {
		await Promise.all([chrome.runtime.sendMessage({ type: "YT_DLP_GUI_TASK_STATUS" }).then((e) => {
			e?.ok && T(e.data.task);
		}), chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS" }).then((e) => {
			e?.ok && k(e.task);
		})]);
	}
	async function z(n = null) {
		let r = t(e), o = i;
		if (!r.preferencesLoaded || r.toolDetectionRunning || r.toolPreferenceSaving || r.busy || r.analysisRunning || r.downloadRunning || r.recognitionPending || !r.recognized || n != null && (!["y", "g"].includes(n) || !r.analysisErrors[n])) return;
		let l = n ? [n] : ln(r.analysisTools);
		if (!l.length) {
			d(Q("selectAnalysisTool"), !0);
			return;
		}
		if (!await Fe([new URL(r.sourceUrl).origin + "/*"])) {
			d(Q("permissionRequired"), !0);
			return;
		}
		if (s || o !== i) return;
		let u = t(e);
		if (u.busy || u.analysisRunning || u.downloadRunning || u.recognitionPending || u.recognized !== r.recognized || u.playlistScope !== r.playlistScope || n && u.unifiedAnalysis !== r.unifiedAnalysis) return;
		let p = n ? r.analysisStorageScope ?? r.playlistScope : r.playlistScope;
		a += 1;
		let m = dt(l, r.playlistItemLimit), h = n ? {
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
			let a = await xn({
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
					let { switchTo: r, ...i } = pt(t(e), n, a.message);
					c(i);
				} else f(a.message, a.helpUrl);
			}
		} finally {
			!s && o === i && r.sourceUrl === t(e).sourceUrl && c({ busy: !1 });
		}
	}
	async function ne() {
		let n = t(e);
		if (!n.busy && n.analysisRunning) {
			c({ busy: !0 });
			try {
				try {
					S((await xn({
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
	async function B() {
		let n = t(e);
		if (n.busy || n.downloadRunning || n.analysisRunning) return;
		let r = nn(n);
		if (r.length) try {
			let e = r.filter((e) => e.backend === "g").map((e) => ({
				group: e.item,
				mode: F(e.item, n),
				key: e.key,
				index: e.index
			})), t = e.filter(({ mode: e }) => !st(e)), i = e.filter(({ mode: e }) => st(e)), a = n.analysisByBackend.g?.host?.capabilities || [];
			if (e.some(({ group: e }) => e.sourceScope === "timeline") && !a.includes("gallery.timeline.v1")) {
				d(Q("galleryTimelineUpgradeRequired"), !0);
				return;
			}
			if (t.length && !a.includes("download.gallery-post.v1")) {
				d(Q("nativeGalleryDownloadUpgradeRequired"), !0);
				return;
			}
			let o = t.flatMap(({ group: e, key: t, index: r }) => lt([{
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
				...zt(e.item, h(e.item, n.choices[e.index])),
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
			let u = i.map(({ group: e }) => e), f = [.../* @__PURE__ */ new Set([...ct(u), ...s.map((e) => `${new URL(e.url).origin}/*`)])];
			if (!await Fe(f)) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let p = (e) => L(e, n);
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
				l.length && T((await xn({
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
	async function re(n) {
		let r = t(e), i = ke(r.analysisByBackend.g?.items, r.sourceUrl)[n];
		if (i) try {
			if (i.sourceScope === "timeline" && !r.analysisByBackend.g?.host?.capabilities?.includes("gallery.timeline.v1")) throw Error(Q("galleryTimelineUpgradeRequired"));
			if (!await Fe(ct([i]))) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: L(i, r)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			d(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function V() {
		let n = t(e), r = ke(n.analysisByBackend.g?.items, n.sourceUrl);
		if (!(r.length < 2 || n.busy || n.analysisRunning)) try {
			if (!await Fe(ct(r))) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: Te(r, n.sourceSiteName, n.sourceUrl)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			d(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function ie() {
		let n = t(e);
		if (!n.busy && n.downloadRunning && n.currentTask?.state !== "stopping") {
			c({ busy: !0 });
			try {
				if (["running", "stopping"].includes(n.browserDownloadTask.state)) {
					let e = await chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STOP" });
					if (!e?.ok) throw Error(e?.message || Q("downloadStopFailed"));
					k(e.task);
				}
				["running", "stopping"].includes(n.currentTask.state) && T((await xn({ action: "cancelDownload" })).data.task);
			} catch (e) {
				d(Q("downloadStopFailed", { message: e.message }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function oe(n) {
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
	async function se(e) {
		let t = vn(e);
		c({ playlistItemLimit: t }), await chrome.storage.local.set({ playlistItemLimit: t });
	}
	function ce(n, r) {
		let i = t(e), a = new Set(i.selectionsByBackend.y);
		r ? a.add(n) : a.delete(n), c({ selectionsByBackend: {
			...i.selectionsByBackend,
			y: new Set(a)
		} }), chrome.storage.session.set({ [p("selection")]: [...a].sort((e, t) => e - t) });
	}
	function le(n) {
		let r = g(n);
		r && _({
			...t(e).choices,
			[n]: r
		});
	}
	async function H(n) {
		let r = t(e);
		if (!(r.busy || r.analysisRunning || r.downloadRunning || r.cookieSaveRunning)) {
			c({
				cookieSaveRunning: !0,
				cookieSaveMessage: "",
				cookieSaveError: !1
			});
			try {
				let e = await hn(n);
				if (!e) {
					c({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let t = await Oe(e);
				if (!await Fe(t)) {
					c({
						cookieSaveMessage: Q("permissionRequired"),
						cookieSaveError: !0
					});
					return;
				}
				let r = await hn(n);
				if (!r) {
					c({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let i = await xn({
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
	async function U() {
		let n = t(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning)) {
			c({ busy: !0 });
			try {
				await xn({ action: "chooseDirectory" }), await M();
			} catch (e) {
				d(e.message, !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function de() {
		let n = t(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning || !n.outputDirectory)) {
			c({ busy: !0 });
			try {
				await xn({ action: "openDirectory" });
			} catch (e) {
				d(Q("openFolderFailed", { message: e.message }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	function W() {
		s = !0, i += 1, l.destroy(), n?.terminate(), chrome.runtime.onMessage.removeListener(A), chrome.storage.onChanged.removeListener(j);
	}
	function G() {
		return chrome.storage.onChanged.addListener(j), M().catch((e) => c({
			toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
			toolSettingsError: !0
		}));
	}
	async function K() {
		n = new Worker(chrome.runtime.getURL("build/matcher-worker.js"), { type: "module" }), n.onerror = u, n.onmessage = O, chrome.runtime.onMessage.addListener(A), await Promise.all([
			G(),
			l.start(),
			te()
		]);
	}
	return {
		subscribe: e.subscribe,
		init: K,
		initOptions: G,
		destroy: W,
		analyze: z,
		retryAnalysis: (e) => z(e),
		stopAnalysis: ne,
		setGalleryDownloadMode: R,
		setGalleryRange: I,
		galleryModeForGroup: F,
		toggleGalleryGroup: b,
		downloadSelected: B,
		openGalleryAlbum: re,
		openGalleryAlbumAll: V,
		stopDownload: ie,
		setPlaylistScope: oe,
		setPlaylistItemLimit: se,
		toggleSelection: ce,
		prepareDetail: le,
		setChoice: v,
		chooseDirectory: U,
		openDirectory: de,
		saveSiteCookies: H,
		setAnalysisTool: N,
		setAlbumWheelMode: ee,
		detectAnalysisTools: P,
		storedDownloadChoice: h,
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
	if (["download", "embed"].includes(i.thumbnailMode) && Ae(a, "postprocess.thumbnail-mode.v1") && o.push({
		label: Q("thumbnailMode"),
		value: s("thumbnail", i.thumbnailMode)
	}), i.contentKind === "video" && r.subtitles.length && ["download", "embed"].includes(i.subtitleMode)) {
		let e = r.subtitles.find((e) => e.language === i.subtitleLanguage);
		o.push({
			label: Q("subtitles"),
			value: `${e?.label || i.subtitleLanguage} · ${s("subtitle", i.subtitleMode)}`
		});
	}
	return r.item.chapterCount > 0 && ["download", "embed"].includes(i.chapterMode) && Ae(a, "postprocess.chapter-mode.v1") && o.push({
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
var In = _("<img class=\"blur-cover svelte-147hc70\" alt=\"\" aria-hidden=\"true\"/>"), Ln = _("<!> <img class=\"foreground svelte-147hc70\" alt=\"\"/>", 1), Rn = _("<img class=\"fallback-icon svelte-147hc70\" alt=\"\"/>"), zn = _("<span class=\"fallback-glyph svelte-147hc70\" aria-hidden=\"true\">▧</span>"), Bn = _("<div><!></div>");
function Vn(e, t) {
	r(t, !1);
	let n = A(), i = o(t, "sources", 24, () => []), a = o(t, "siteIcon", 8, ""), s = A(0), l = A(!1), u = A(!1), d = A("");
	function f() {
		Z(u, !1), Z(s, W(s) + 1);
	}
	J(() => M(i()), () => {
		Z(n, [...new Set(i().filter((e) => typeof e == "string" && e))]);
	}), J(() => (W(n), W(d)), () => {
		W(n).join("\n") !== W(d) && (Z(d, W(n).join("\n")), Z(s, 0), Z(u, !1), Z(l, !1));
	}), L(), p();
	var m = Bn();
	let h;
	var g = K(m), _ = (e) => {
		var t = Ln(), r = H(t), i = (e) => {
			var t = In();
			z(() => c(t, "src", (W(n), W(s), F(() => W(n)[W(s)])))), E(e, t);
		};
		q(r, (e) => {
			W(u) && e(i);
		});
		var a = B(r, 2);
		z(() => c(a, "src", (W(n), W(s), F(() => W(n)[W(s)])))), pe("load", a, () => {
			Z(u, !0);
		}), pe("error", a, f), ie(a), E(e, t);
	}, v = (e) => {
		var t = Rn();
		z(() => c(t, "src", a())), pe("error", t, () => {
			Z(l, !0);
		}), ie(t), E(e, t);
	}, y = (e) => {
		var t = zn();
		E(e, t);
	};
	q(g, (e) => {
		W(s), W(n), F(() => W(s) < W(n).length) ? e(_) : a() && !W(l) ? e(v, 1) : e(y, -1);
	}), S(m), z(() => h = w(m, 1, "source-cover svelte-147hc70", null, h, { loaded: W(u) })), E(e, m), b();
}
// ../assets/icons/Check.svg?raw
var Hn = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Check\">\n  <path d=\"M9,16.17L4.83,12L3.41,13.41L9,19L21,7L19.59,5.59L9,16.17Z\" fill=\"currentColor\"/>\n</svg>\n", Un = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Close\">\n  <path d=\"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z\" fill=\"currentColor\"/>\n</svg>\n", Wn = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14 3h7v7M21 3L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5\"></path></svg>"), Gn = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4z\"></path></svg>"), Kn = _("<span class=\"action-icon svelte-jns3ii\" aria-hidden=\"true\"><!></span>");
function qn(e, t) {
	r(t, !1);
	let n = o(t, "name", 8, "next");
	p();
	var i = Kn(), a = K(i), s = (e) => {
		var t = Wn();
		E(e, t);
	}, c = (e) => {
		var t = O(), r = H(t);
		C(r, () => (M(n()), M(Hn), M(Un), F(() => (n() === "check" ? Hn : Un).replace(/<\?xml[^?]*\?>\s*/, "")))), E(e, t);
	}, l = (e) => {
		var t = Gn();
		E(e, t);
	};
	q(a, (e) => {
		n() === "external" ? e(s) : n() === "check" || n() === "close" ? e(c, 1) : e(l, -1);
	}), S(i), E(e, i), b();
}
// src/popup/components/ResultCard.svelte
var Jn = _("<label class=\"result-select-toggle\"><input type=\"checkbox\"/> <!></label>"), Yn = _("<span class=\"cover-status\">✓</span>"), Xn = _("<span class=\"cover-count\"> </span>"), Zn = _("<span class=\"result-title-icon\"><img class=\"site-icon\" alt=\"\"/></span>"), Qn = _("<span class=\"result-format-summary\"> </span>"), $n = _("<span class=\"result-date\"> </span><span class=\"result-format-summary\"> </span> <!>", 1), er = _("<div class=\"result-media-row\"><span class=\"result-media-label\"> </span><span> </span><span class=\"result-output\"> </span></div>"), tr = _("<!> <!>", 1), nr = _("<span><!><span class=\"result-title-text\"> </span></span> <div><!></div>", 1), rr = _("<div class=\"result-album-actions\"><button class=\"result-album-button\"><span> </span><!></button></div>"), ir = _("<div><dt> </dt><dd> </dd></div>"), ar = _("<dl class=\"result-options\"></dl>"), or = _("<progress max=\"100\"></progress>"), sr = _("<div class=\"result-task\" role=\"status\"> </div> <!>", 1), cr = _("<article class=\"result-card\"><div class=\"result-cover\"><div class=\"result-preview\"><!> <!> <!> <!></div> <span> </span></div> <div class=\"result-content\"><!> <!> <!> <!></div></article>");
function lr(e, t) {
	r(t, !1);
	let n = A(), i = A(), a = A(), s = A(), d = A(), m = A(), h = A(), _ = A(), v = A(), y = A(), x = A(), C = A(), O = A(), k = A(), j = A(), ee = A(), P = A(), I = o(t, "result", 8), R = o(t, "state", 8), te = o(t, "count", 8);
	function ne(e) {
		W(i) ? $.toggleGalleryGroup(I().index, e.currentTarget.checked) : $.toggleSelection(I().index, e.currentTarget.checked);
	}
	function ie() {
		W(i) || $.prepareDetail(I().index);
	}
	J(() => M(I()), () => {
		Z(n, I().item);
	}), J(() => M(I()), () => {
		Z(i, I().backend === "g");
	}), J(() => M(R()), () => {
		Z(a, R().busy || R().analysisRunning || R().downloadRunning);
	}), J(() => (M(R()), M(I())), () => {
		Z(s, Fn(R(), I().index, I().key));
	}), J(() => (W(i), W(n), M(R()), M(I()), $), () => {
		Z(d, W(i) ? null : Mn(W(n), R().choices[I().index] || {}, $.storedDownloadChoice));
	}), J(() => (W(i), W(n), M(R()), M(I())), () => {
		Z(m, W(i) ? null : $.storedDownloadChoice(W(n), R().choices[I().index] || {}));
	}), J(() => (W(i), M(R()), M(I()), $), () => {
		Z(h, W(i) ? [] : Pn(R(), I().index, $.storedDownloadChoice));
	}), J(() => (M(R()), M(I()), M(te())), () => {
		Z(_, tn(R(), I(), te()));
	}), J(() => (W(n), W(m)), () => {
		Z(v, W(n).formats?.find((e) => e.id === W(m)?.videoFormatId));
	}), J(() => (W(n), W(m)), () => {
		Z(y, W(n).formats?.find((e) => e.id === W(m)?.audioFormatId));
	}), J(() => (W(i), W(m), W(n), W(v)), () => {
		Z(x, !W(i) && jt(W(m).contentKind, wt(W(n), "audio").filter((e) => e.kind === "audio"), W(v)));
	}), J(() => (W(i), W(x), W(m)), () => {
		Z(C, !W(i) && (W(x) || W(m).contentKind === "audio"));
	}), J(() => (W(i), M(I())), () => {
		Z(O, W(i) ? `/gallery/${I().index}/` : `/item/${I().index}/`);
	}), J(() => (W(i), W(n), M(R())), () => {
		Z(k, W(i) ? $.galleryModeForGroup(W(n), R()) : "");
	}), J(() => (W(i), W(k)), () => {
		Z(j, W(i) ? Q(ot(W(k))) : "");
	}), J(() => (W(i), W(n), M(R())), () => {
		Z(ee, W(i) ? W(n).canonicalTitle || [R().sourceSiteName, W(n).creator && `@${W(n).creator.replace(/^@/, "")}`].filter(Boolean).join(" · ") || W(n).title : W(n).title || W(n).url);
	}), J(() => W(n), () => {
		Z(P, String(W(n).date || "").replace("T", " ").replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, ""));
	}), L(), p();
	var ae = cr(), oe = K(ae), se = K(oe), ce = K(se);
	{
		let e = N(() => (W(n), F(() => [W(n).thumbnail].filter(Boolean))));
		Vn(ce, {
			get sources() {
				return W(e);
			},
			get siteIcon() {
				return M(R()), F(() => R().sourceSiteIconUrl);
			}
		});
	}
	var le = B(ce, 2), ue = (e) => {
		var t = Jn(), n = K(t);
		g(n);
		var r = B(n, 2), i = (e) => {
			qn(e, { name: "check" });
		};
		q(r, (e) => {
			W(_) && e(i);
		}), S(t), z(() => {
			c(n, "aria-label", W(ee)), u(n, W(_)), n.disabled = W(a);
		}), U("change", n, ne), E(e, t);
	};
	q(le, (e) => {
		te() > 1 && e(ue);
	});
	var de = B(le, 2), G = (e) => {
		var t = Yn();
		z((e) => c(t, "aria-label", e), [() => (M(Q), F(() => Q("completed")))]), E(e, t);
	};
	q(de, (e) => {
		W(s), F(() => W(s)?.state === "completed") && e(G);
	});
	var fe = B(de, 2), pe = (e) => {
		var t = Xn(), r = V(t, !0);
		z((e) => D(r, e), [() => (W(i), M(Q), W(n), M(Tn), F(() => W(i) ? Q("galleryMediaCount", { count: W(n).media.length }) : Tn(W(n).duration)))]), E(e, t);
	};
	q(fe, (e) => {
		W(i), W(n), F(() => W(i) || W(n).duration) && e(pe);
	}), S(se);
	var me = B(se, 2);
	let he;
	var ge = V(me, !0);
	S(oe);
	var _e = B(oe, 2), ve = K(_e);
	{
		let e = N(() => W(a) ? !0 : void 0), t = N(() => W(a) ? -1 : void 0), r = N(() => (M(Q), W(ee), F(() => `${Q("downloadContent")} · ${W(ee)}`)));
		re(ve, {
			get href() {
				return W(O);
			},
			class: "result-summary",
			get disabled() {
				return W(e);
			},
			get tabindex() {
				return W(t);
			},
			onClick: ie,
			get "aria-label"() {
				return W(r);
			},
			children: (e, t) => {
				var r = nr(), a = H(r);
				let o;
				var s = K(a), l = (e) => {
					var t = Zn(), n = V(t);
					z(() => c(n, "src", (M(R()), F(() => R().sourceSiteIconUrl)))), E(e, t);
				};
				q(s, (e) => {
					M(R()), F(() => R().sourceSiteIconUrl) && e(l);
				});
				var u = B(s), f = V(u, !0);
				S(a);
				var p = B(a, 2);
				let h;
				var g = K(p), _ = (e) => {
					var t = $n(), r = H(t), i = V(r, !0), a = B(r), o = V(a, !0), s = B(a, 2), c = (e) => {
						var t = Qn(), r = V(t, !0);
						z((e) => D(r, e), [() => (M(Ee), M(je), W(n), M(R()), F(() => Ee(je(W(n), R()))))]), E(e, t);
					};
					q(s, (e) => {
						W(n), F(() => W(n).sourceScope === "timeline") && e(c);
					}), z(() => {
						D(i, W(P)), D(o, W(j));
					}), E(e, t);
				}, b = (e) => {
					var t = tr(), n = H(t), r = (e) => {
						var t = er(), n = K(t), r = V(n, !0), i = B(n), a = V(i, !0), o = B(i), s = V(o, !0);
						S(t), z((e, t) => {
							D(r, e), D(a, t), D(s, (W(C), W(d), F(() => W(C) ? "" : W(d).container)));
						}, [() => (M(Q), F(() => Q("summaryVideo"))), () => (M(On), W(v), F(() => On(W(v), !1)))]), E(e, t);
					};
					q(n, (e) => {
						W(m), F(() => W(m).contentKind !== "audio") && e(r);
					});
					var i = B(n, 2), a = (e) => {
						var t = er(), n = K(t), r = V(n, !0), i = B(n), a = V(i, !0), o = B(i), s = V(o, !0);
						S(t), z((e, t) => {
							D(r, e), D(a, t), D(s, (W(d), F(() => W(d).container)));
						}, [() => (M(Q), F(() => Q("summaryAudio"))), () => (M(On), W(y), F(() => On(W(y), !0)))]), E(e, t);
					};
					q(i, (e) => {
						W(C) && e(a);
					}), E(e, t);
				};
				q(g, (e) => {
					W(i) ? e(_) : e(b, -1);
				}), S(p), z((e) => {
					o = w(a, 1, "result-title", null, o, { "has-site-icon": e }), D(f, W(ee)), h = w(p, 1, "result-summary-details", null, h, { "result-media-summary": !W(i) });
				}, [() => !!R().sourceSiteIconUrl]), E(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	var ye = B(ve, 2), Y = (e) => {
		var t = rr(), n = K(t), r = K(n), i = V(r, !0);
		qn(B(r), { name: "external" }), S(n), S(t), z((e) => {
			n.disabled = W(a), D(i, e);
		}, [() => (M(Q), F(() => Q("album")))]), U("click", n, () => $.openGalleryAlbum(I().index)), E(e, t);
	};
	q(ye, (e) => {
		W(i) && e(Y);
	});
	var be = B(ye, 2), xe = (e) => {
		var t = ar();
		T(t, 5, () => W(h), l, (e, t) => {
			var n = ir(), r = K(n), i = V(r, !0), a = B(r), o = V(a, !0);
			S(n), z(() => {
				D(i, (W(t), F(() => W(t).label))), D(o, (W(t), F(() => W(t).value)));
			}), E(e, n);
		}), S(t), E(e, t);
	};
	q(be, (e) => {
		W(h), F(() => W(h).length) && e(xe);
	});
	var X = B(be, 2), Se = (e) => {
		var t = sr(), n = H(t), r = V(n, !0), a = B(n, 2), o = (e) => {
			var t = or();
			z(() => {
				f(t, (W(s), F(() => W(s).percent))), c(t, "aria-label", (W(s), F(() => W(s).label)));
			}), E(e, t);
		};
		q(a, (e) => {
			W(i) || e(o);
		}), z((e) => D(r, e), [() => (W(i), W(s), M(Q), F(() => W(i) && W(s).state === "running" ? Q("downloading") : W(s).label))]), E(e, t);
	};
	q(X, (e) => {
		W(s), F(() => W(s) && W(s).state !== "completed") && e(Se);
	}), S(_e), S(ae), z(() => {
		c(ae, "aria-label", `${W(i) ? "gallery-dl" : "yt-dlp"} · ${W(ee)}`), he = w(me, 1, "backend-label", null, he, {
			"backend-gallery": W(i),
			"backend-video": !W(i)
		}), D(ge, W(i) ? "gallery-dl" : "yt-dlp");
	}), E(e, ae), b();
}
ge(["change", "click"]);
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
var hr = _("<span role=\"img\"></span>"), gr = _("<span class=\"source-capabilities\"></span>");
function _r(e, t) {
	r(t, !1);
	let n = A(), i = o(t, "recognized", 8), a = o(t, "detection", 8), s = {
		video: ur,
		playlist: dr,
		gallery: fr,
		media: pr
	};
	J(() => (M(i()), M(a())), () => {
		Z(n, mr(i(), a()));
	}), L(), p();
	var u = gr();
	T(u, 5, () => W(n), l, (e, t) => {
		var n = hr();
		C(n, () => (W(t), F(() => s[W(t).name].replace(/<\?xml[^?]*\?>\s*/, ""))), !0), S(n), z(() => {
			w(n, 1, `source-capability capability-${W(t), F(() => W(t).kind) ?? ""}`), c(n, "aria-label", (W(t), F(() => W(t).kind === "gallery" ? "gallery-dl" : "yt-dlp")));
		}), E(e, n);
	}), S(u), E(e, u), b();
}
// src/popup/pages/HomePage.svelte
var vr = _("<img class=\"site-icon\" alt=\"\"/>"), yr = _("<span class=\"site-identity\"><!> <span class=\"site-name\"> </span></span>"), br = _("<!> ", 1), xr = _("<!> <!>", 1), Sr = _("<div class=\"analysis-error-actions\"><span> </span> <!></div> <div> </div>", 1), Cr = _("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-heading\"><div class=\"source-card-title\"> </div> <!></div> <span class=\"result-date\"> </span></div></article>"), wr = _("<div class=\"analysis-status\" role=\"status\" aria-live=\"polite\"><!><span> <!></span></div>"), Tr = _("<div class=\"result-card-stack\"><!> <!></div>"), Er = _(" <!>", 1), Dr = _("<div class=\"download-toolbar\"><!> <button class=\"download-location result-field\"> </button> <!></div>"), Or = _("<!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <!>", 1);
function kr(e, t) {
	r(t, !1);
	let n = () => oe($, "$controller", i), [i, a] = h(), o = A(), s = A(), u = A(), d = A(), f = A(), m = A("");
	async function g(e) {
		Z(m, "");
		try {
			await pn(W(o).sourceTabId, W(o).sourceUrl, e);
		} catch {
			Z(m, Q("optionsOpenFailed"));
		}
	}
	J(() => n(), () => {
		Z(o, n());
	}), J(() => W(o), () => {
		Z(s, en(W(o)));
	}), J(() => W(o), () => {
		Z(u, an(W(o)));
	}), J(() => W(o), () => {
		Z(d, W(o).sourcePageSnapshot);
	}), J(() => W(o), () => {
		Z(f, ke(W(o).analysisByBackend.g?.items || [], W(o).sourceUrl));
	}), L(), p(), P(e, {
		name: "home",
		class: "home-page",
		children: (e, t) => {
			var n = Or(), r = H(n);
			se(r, {
				class: "home-navbar",
				children: (e, t) => {
					var n = xr(), r = H(n);
					_e(r, {
						children: (e, t) => {
							var n = yr(), r = K(n), i = (e) => {
								var t = vr();
								z(() => c(t, "src", (W(o), F(() => W(o).sourceSiteIconUrl)))), E(e, t);
							};
							q(r, (e) => {
								W(o), F(() => W(o).sourceSiteIconUrl) && e(i);
							});
							var a = B(r, 2), s = V(a, !0);
							S(n), z(() => D(s, (W(o), F(() => W(o).sourceSiteName || "yt-dlp-gui")))), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = B(r, 2);
					I(i, {
						children: (e, t) => {
							var n = xr(), r = H(n);
							{
								let e = N(() => (W(o), F(() => W(o).busy || W(o).analysisRunning || W(o).downloadRunning)));
								k(r, {
									small: !0,
									onClick: g,
									get disabled() {
										return W(e);
									},
									children: (e, t) => {
										Y();
										var n = R();
										z((e) => D(n, e), [() => (M(Q), F(() => Q("settings")))]), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							var i = B(r, 2), a = (e) => {
								k(e, {
									small: !0,
									fill: !0,
									get disabled() {
										return W(o), F(() => W(o).busy);
									},
									onClick: () => $.stopAnalysis(),
									children: (e, t) => {
										var n = br(), r = H(n);
										ve(r, {});
										var i = B(r);
										z((e) => D(i, ` ${e ?? ""}`), [() => (M(Q), F(() => Q("stop")))]), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}, s = (e) => {
								{
									let t = N(() => (W(o), F(() => !W(o).preferencesLoaded || W(o).toolDetectionRunning || W(o).toolPreferenceSaving || !W(o).analysisTools.y && !W(o).analysisTools.g || !W(o).recognized || W(o).recognitionPending || W(o).busy || W(o).downloadRunning)));
									k(e, {
										small: !0,
										fill: !0,
										get disabled() {
											return W(t);
										},
										onClick: () => $.analyze(),
										children: (e, t) => {
											Y();
											var n = R();
											z((e) => D(n, e), [() => (M(Q), F(() => Q("analyze")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							q(i, (e) => {
								W(o), F(() => W(o).analysisRunning) ? e(a) : e(s, -1);
							}), E(e, n);
						},
						$$slots: { default: !0 }
					}), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = B(r, 2), a = (e) => {
				X(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						Y();
						var n = R();
						z(() => D(n, W(m))), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				W(m) && e(a);
			});
			var p = B(i, 2), h = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						Y();
						var n = R();
						z((e) => D(n, e), [() => (M(Q), F(() => Q("selectAnalysisTool")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(p, (e) => {
				W(o), F(() => W(o).preferencesLoaded && !W(o).analysisTools.y && !W(o).analysisTools.g) && e(h);
			});
			var _ = B(p, 2);
			T(_, 0, () => ["y", "g"], l, (e, t) => {
				let n = N(() => t === "y" ? "yt-dlp" : "gallery-dl"), r = N(() => (W(o), M(W(n)), F(() => W(o).unifiedAnalysis?.[W(n)]?.info?.reason === "dependencyMissing")));
				var i = O(), a = H(i), s = (e) => {
					X(e, {
						strong: !0,
						inset: !0,
						children: (e, i) => {
							var a = Sr(), s = H(a), c = K(s), l = V(c, !0), u = B(c, 2), d = (e) => {
								k(e, {
									small: !0,
									outline: !0,
									onClick: () => g("about"),
									children: (e, t) => {
										Y();
										var n = R();
										z((e) => D(n, e), [() => (M(Q), F(() => Q("sharedDependencyTools")))]), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}, f = (e) => {
								{
									let n = N(() => (W(o), F(() => W(o).busy || W(o).analysisRunning || W(o).downloadRunning || W(o).recognitionPending)));
									k(e, {
										small: !0,
										outline: !0,
										get disabled() {
											return W(n);
										},
										onClick: () => $.retryAnalysis(t),
										children: (e, t) => {
											Y();
											var n = R();
											z((e) => D(n, e), [() => (M(Q), F(() => Q("retryAnalysis")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							q(u, (e) => {
								W(r) ? e(d) : e(f, -1);
							}), S(s);
							var p = B(s, 2), m = V(p, !0);
							z((e) => {
								D(l, W(n)), D(m, e);
							}, [() => (M(W(r)), M(Q), M(W(n)), W(o), F(() => W(r) ? Q("applicationDependencyMissing", { tool: W(n) }) : t === "g" && W(o).analysisByBackend.g?.items?.length ? Q("galleryAnalysisWarning", { message: W(o).analysisErrors[t] }) : W(o).analysisErrors[t]))]), E(e, a);
						},
						$$slots: { default: !0 }
					});
				};
				q(a, (e) => {
					W(o), F(() => W(o).analysisErrors[t]) && e(s);
				}), E(e, i);
			});
			var v = B(_, 2), y = (e) => {
				X(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						Y();
						var n = R();
						z(() => D(n, (W(o), F(() => W(o).recognitionText)))), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(v, (e) => {
				W(o), F(() => !W(o).recognitionPending && !W(o).recognized) && e(y);
			});
			var b = B(v, 2), x = (e) => {
				var t = Cr(), n = K(t);
				{
					let e = N(() => (W(d), F(() => W(d)?.thumbnailCandidates?.length ? W(d).thumbnailCandidates : [W(d)?.thumbnailUrl])));
					Vn(n, {
						get sources() {
							return W(e);
						},
						get siteIcon() {
							return W(o), F(() => W(o).sourceSiteIconUrl);
						}
					});
				}
				var r = B(n, 2), i = K(r), a = K(i), s = V(a, !0);
				_r(B(a, 2), {
					get recognized() {
						return W(o), F(() => W(o).recognized);
					},
					get detection() {
						return W(o), F(() => W(o).toolDetection);
					}
				}), S(i);
				var c = B(i, 2), l = V(c, !0);
				S(r), S(t), z((e) => {
					D(s, (W(d), W(o), F(() => W(d)?.title || W(o).sourceSiteName))), D(l, e);
				}, [() => (M(jn), W(o), F(() => jn(W(o))))]), E(e, t);
			};
			q(b, (e) => {
				W(s), W(o), W(d), F(() => !W(s).length && (W(o).recognized || W(d)?.title || W(d)?.thumbnailUrl || W(d)?.thumbnailCandidates?.length)) && e(x);
			});
			var C = B(b, 2), w = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						me(e, {
							strong: !0,
							children: (e, t) => {
								var n = xr(), r = H(n);
								{
									let e = N(() => (W(o), F(() => W(o).playlistScope === "current")));
									k(r, {
										get active() {
											return W(e);
										},
										onClick: () => $.setPlaylistScope("current"),
										children: (e, t) => {
											Y();
											var n = R();
											z((e) => D(n, e), [() => (M(Q), F(() => Q("currentVideo")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								var i = B(r, 2);
								{
									let e = N(() => (W(o), F(() => W(o).playlistScope === "playlist")));
									k(i, {
										get active() {
											return W(e);
										},
										onClick: () => $.setPlaylistScope("playlist"),
										children: (e, t) => {
											Y();
											var n = R();
											z((e) => D(n, e), [() => (M(Q), F(() => Q("fullPlaylist")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								E(e, n);
							},
							$$slots: { default: !0 }
						});
					},
					$$slots: { default: !0 }
				});
			};
			q(C, (e) => {
				W(o), F(() => W(o).playlistSelectable) && e(w);
			});
			var A = B(C, 2), j = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						{
							let t = N(() => (W(o), F(() => W(o).busy || W(o).analysisRunning)));
							k(e, {
								outline: !0,
								get disabled() {
									return W(t);
								},
								onClick: () => $.openGalleryAlbumAll(),
								children: (e, t) => {
									Y();
									var n = R();
									z((e) => D(n, e), [() => (M(Q), F(() => Q("openAllPostsInNewTab")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					},
					$$slots: { default: !0 }
				});
			};
			q(A, (e) => {
				W(f), F(() => W(f).length > 1) && e(j);
			});
			var ee = B(A, 2), P = (e) => {
				var t = Tr(), n = K(t);
				T(n, 1, () => W(s), (e) => e.key, (e, t) => {
					lr(e, {
						get result() {
							return W(t);
						},
						get state() {
							return W(o);
						},
						get count() {
							return W(s), F(() => W(s).length);
						}
					});
				});
				var r = B(n, 2), i = (e) => {
					var t = wr(), n = K(t);
					ve(n, {});
					var r = B(n), i = K(r, !0), a = B(i), s = (e) => {
						var t = R();
						z((e) => D(t, `· ${e ?? ""}`), [() => (M(An), W(o), F(() => An(W(o))))]), E(e, t);
					}, c = xe(() => (M(An), W(o), F(() => An(W(o)))));
					q(a, (e) => {
						W(c) && e(s);
					}), S(r), S(t), z((e) => D(i, e), [() => (M(kn), W(o), F(() => kn(W(o))))]), E(e, t);
				};
				q(r, (e) => {
					W(o), F(() => W(o).analysisRunning) && e(i);
				}), S(t), z(() => c(t, "aria-busy", (W(o), F(() => W(o).analysisRunning)))), E(e, t);
			};
			q(ee, (e) => {
				W(s), W(o), F(() => W(s).length || W(o).analysisRunning) && e(P);
			});
			var L = B(ee, 2), te = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					role: "status",
					children: (e, t) => {
						Y();
						var n = Er(), r = H(n), i = B(r), a = (e) => {
							k(e, {
								get href() {
									return W(o), F(() => W(o).helpUrl);
								},
								target: "_blank",
								external: !0,
								children: (e, t) => {
									Y();
									var n = R();
									z((e) => D(n, e), [() => (M(Q), F(() => Q("nativeHostGitHub")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						};
						q(i, (e) => {
							W(o), F(() => W(o).helpUrl) && e(a);
						}), z(() => D(r, `${W(o), F(() => W(o).messageText) ?? ""} `)), E(e, n);
					},
					$$slots: { default: !0 }
				});
			}, ne = xe(() => (W(o), F(() => W(o).messageText && (W(o).messageError || ![
				"running",
				"stopping",
				"completed"
			].includes(W(o).currentTask?.state)))));
			q(L, (e) => {
				W(ne) && e(te);
			});
			var re = B(L, 2);
			de(re, {
				bottom: !0,
				class: "download-toolbar-shell",
				children: (e, t) => {
					var n = Dr(), r = K(n);
					{
						let e = N(() => (W(o), W(u), F(() => W(o).busy || W(o).analysisRunning || W(o).downloadRunning || W(u).browserOnly)));
						k(r, {
							small: !0,
							fill: !0,
							get disabled() {
								return W(e);
							},
							onClick: () => $.chooseDirectory(),
							children: (e, t) => {
								Y();
								var n = R();
								z((e) => D(n, e), [() => (M(Q), F(() => Q("chooseFolder")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
					var i = B(r, 2), a = V(i, !0), s = B(i, 2), l = (e) => {
						{
							let t = N(() => (W(o), F(() => W(o).busy || W(o).currentTask?.state === "stopping")));
							k(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return W(t);
								},
								onClick: () => $.stopDownload(),
								children: (e, t) => {
									Y();
									var n = R();
									z((e) => D(n, e), [() => (W(o), M(Q), F(() => W(o).currentTask?.state === "stopping" ? Q("stopping") : Q("stop")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					}, d = (e) => {
						k(e, {
							small: !0,
							fill: !0,
							class: "primary-action",
							get disabled() {
								return W(u), F(() => W(u).disabled);
							},
							onClick: () => $.downloadSelected(),
							children: (e, t) => {
								Y();
								var n = R();
								z((e) => D(n, e), [() => (M(Q), F(() => Q("download")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					};
					q(s, (e) => {
						W(o), F(() => W(o).downloadRunning) ? e(l) : e(d, -1);
					}), S(n), z((e, t) => {
						i.disabled = (W(o), W(u), F(() => W(o).busy || W(o).analysisRunning || W(o).downloadRunning || W(u).browserOnly || !W(o).outputDirectory)), c(i, "aria-label", e), D(a, t);
					}, [() => (M(Q), F(() => Q("openDownloadFolder"))), () => (W(u), M(Q), W(o), F(() => W(u).browserOnly ? Q("browserDownloadDestination") : W(o).outputDirectory || Q("downloadLocation")))]), U("click", i, () => $.openDirectory()), E(e, n);
				},
				$$slots: { default: !0 }
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), a();
}
ge(["click"]);
// src/popup/pages/DetailPage.svelte
var Ar = _("<!> <!>", 1), jr = _("<div class=\"file-name-value\"><div class=\"file-name-editor\"><textarea rows=\"3\" wrap=\"soft\" maxlength=\"200\" spellcheck=\"false\"></textarea> <button type=\"button\" class=\"file-name-clear\"><!></button></div> <span class=\"file-name-hint\"> </span></div>"), Mr = _("<span class=\"format-choice-summary\"> </span>"), Nr = _("<option> </option>"), Pr = _("<select></select>"), Fr = _("<select><option> </option><option> </option><option> </option></select>"), Ir = _("<select><option> </option><!></select>"), Lr = _("<!> <!> <!> <!> <!> <!> <!> <!> <!>", 1), Rr = _("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!> <!>", 1);
function zr(e, t) {
	r(t, !1);
	let n = () => oe($, "$controller", i), [i, a] = h(), s = A(), u = A(), d = A(), g = A(), _ = A(), y = A(), x = o(t, "itemIndex", 8), C = A();
	function w(e) {
		$.setChoice(W(s), { contentKind: e });
	}
	function j(e) {
		let t = e.currentTarget.value.replace(/[\r\n]+/g, " ");
		t !== e.currentTarget.value && (e.currentTarget.value = t), $.setChoice(W(s), { fileName: t }, !1);
	}
	function ee(e) {
		e.key === "Enter" && !e.isComposing && e.preventDefault();
	}
	function I() {
		$.setChoice(W(s), { fileName: "" }, !1), W(C)?.focus();
	}
	function re(e) {
		$.setChoice(W(s), { outputFormat: e.currentTarget.value });
	}
	function ie(e) {
		$.setChoice(W(s), { thumbnailMode: e.currentTarget.value });
	}
	function ae(e) {
		let t = e.currentTarget.value, n = W(d)?.subtitles.find((e) => e.language === t), r = W(_) && ["download", "embed"].includes(W(u).analysis?.subtitleMode) ? W(u).analysis.subtitleMode : "download", i = ["download", "embed"].includes(W(d)?.choice.subtitleMode) ? W(d).choice.subtitleMode : r;
		$.setChoice(W(s), {
			subtitleLanguage: t,
			subtitleAutomatic: !!n?.automatic,
			subtitleMode: t ? i : "off"
		}, !1);
	}
	function le(e) {
		let t = e.currentTarget.value;
		$.setChoice(W(s), {
			subtitleMode: t,
			...t === "off" ? {
				subtitleLanguage: "",
				subtitleAutomatic: !1
			} : {}
		}, !1);
	}
	function ue(e) {
		let t = e.currentTarget.checked;
		$.setChoice(W(s), { chapterMode: t ? "download" : "off" });
	}
	function de(e) {
		$.setChoice(W(s), { chapterMode: e.currentTarget.value });
	}
	J(() => M(x()), () => {
		Z(s, Number(x()));
	}), J(() => n(), () => {
		Z(u, n());
	}), J(() => (W(u), W(s)), () => {
		Z(d, Nn(W(u), W(s)));
	}), J(() => W(u), () => {
		Z(g, Ae(W(u).analysis?.host, "postprocess.thumbnail-mode.v1"));
	}), J(() => W(u), () => {
		Z(_, Ae(W(u).analysis?.host, "postprocess.subtitle-mode.v1"));
	}), J(() => W(u), () => {
		Z(y, Ae(W(u).analysis?.host, "postprocess.chapter-mode.v1"));
	}), L(), p(), P(e, {
		name: "detail",
		children: (e, t) => {
			var n = Ar(), r = H(n);
			{
				let e = N(() => (M(Q), F(() => Q("downloadContent"))));
				se(r, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var i = B(r, 2), a = (e) => {
				var t = Rr(), n = H(t), r = K(n);
				{
					let e = N(() => (W(d), F(() => [W(d).item.thumbnail].filter(Boolean))));
					Vn(r, {
						get sources() {
							return W(e);
						},
						get siteIcon() {
							return W(u), F(() => W(u).sourceSiteIconUrl);
						}
					});
				}
				var i = B(r, 2), a = K(i), o = V(a, !0), p = B(a), h = V(p, !0);
				S(i), S(n);
				var b = B(n, 2), x = (e) => {
					X(e, {
						inset: !0,
						children: (e, t) => {
							me(e, {
								strong: !0,
								children: (e, t) => {
									var n = Ar(), r = H(n);
									{
										let e = N(() => (W(d), F(() => W(d).choice.contentKind === "video")));
										k(r, {
											get active() {
												return W(e);
											},
											onClick: () => w("video"),
											children: (e, t) => {
												Y();
												var n = R();
												z((e) => D(n, e), [() => (M(Q), F(() => Q("video")))]), E(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									var i = B(r, 2);
									{
										let e = N(() => (W(d), F(() => W(d).choice.contentKind === "audio")));
										k(i, {
											get active() {
												return W(e);
											},
											onClick: () => w("audio"),
											children: (e, t) => {
												Y();
												var n = R();
												z((e) => D(n, e), [() => (M(Q), F(() => Q("audioOnly")))]), E(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									E(e, n);
								},
								$$slots: { default: !0 }
							});
						},
						$$slots: { default: !0 }
					});
				};
				q(b, (e) => {
					W(d), F(() => W(d).contentKinds.length > 1) && e(x);
				});
				var A = B(b, 2);
				te(A, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Lr(), r = H(n);
						{
							let e = (e) => {
								var t = jr(), n = K(t), r = K(n);
								ce(r), m(r, (e) => Z(C, e), () => W(C));
								var i = B(r, 2);
								qn(K(i), { name: "close" }), S(i), S(n);
								var a = B(n, 2), o = V(a, !0);
								S(t), z((e, t, n) => {
									c(r, "id", `file-name-${W(s)}`), c(r, "aria-label", e), c(r, "aria-describedby", `file-name-hint-${W(s)}`), f(r, (W(d), F(() => W(d).choice.fileName))), c(i, "aria-label", t), c(i, "aria-controls", `file-name-${W(s)}`), i.disabled = (W(d), F(() => !W(d).choice.fileName)), c(a, "id", `file-name-hint-${W(s)}`), D(o, n);
								}, [
									() => (M(Q), F(() => Q("fileName"))),
									() => (M(Q), F(() => Q("clearFileName"))),
									() => (M(Q), F(() => Q("fileNameBaseHint")))
								]), U("input", r, j), U("keydown", r, ee), U("click", i, I), E(e, t);
							}, t = N(() => (M(Q), F(() => Q("fileName"))));
							G(r, {
								class: "file-name-option",
								get title() {
									return W(t);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var i = B(r, 2), a = (e) => {
							{
								let t = (e) => {
									var t = Mr(), n = V(t, !0);
									z(() => D(n, (W(d), F(() => W(d).videoSummary)))), E(e, t);
								}, n = N(() => (M(Q), F(() => Q("videoFormat")))), r = N(() => `/item/${W(s)}/format/video/`);
								G(e, {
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
						};
						q(i, (e) => {
							W(d), F(() => W(d).choice.contentKind === "video") && e(a);
						});
						var o = B(i, 2), u = (e) => {
							{
								let t = (e) => {
									var t = Mr(), n = V(t, !0);
									z(() => D(n, (W(d), F(() => W(d).audioSummary)))), E(e, t);
								}, n = N(() => (M(Q), F(() => Q("audioFormat")))), r = N(() => `/item/${W(s)}/format/audio/`);
								G(e, {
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
						};
						q(o, (e) => {
							W(d), F(() => W(d).choice.contentKind === "audio" || W(d).showAudioFormat) && e(u);
						});
						var p = B(o, 2);
						{
							let e = N(() => (M(Q), F(() => Q("output")))), t = N(() => (M(Q), F(() => ({
								openIn: "page",
								pageTitle: Q("output"),
								searchbar: !1,
								scrollToSelectedItem: !0
							}))));
							G(p, {
								get title() {
									return W(e);
								},
								smartSelect: !0,
								get smartSelectParams() {
									return W(t);
								},
								children: (e, t) => {
									var n = Pr();
									T(n, 5, () => (W(d), F(() => W(d).outputs)), l, (e, t) => {
										var n = Nr(), r = V(n, !0), i = {};
										z((e) => {
											D(r, e), i !== (i = W(t)) && (n.value = (n.__value = i) ?? "");
										}, [() => (W(t), F(() => W(t).toUpperCase()))]), E(e, n);
									}), S(n);
									var r;
									v(n), z(() => {
										c(n, "name", `output-format-${W(s)}`), r !== (r = (W(d), F(() => W(d).choice.outputFormat))) && (n.value = (n.__value = r) ?? "", Se(n, r));
									}), U("change", n, re), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						var h = B(p, 2), b = (e) => {
							{
								let t = N(() => (M(Q), F(() => Q("thumbnailMode")))), n = N(() => (M(Q), F(() => ({
									openIn: "page",
									pageTitle: Q("thumbnailMode"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								G(e, {
									get title() {
										return W(t);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return W(n);
									},
									children: (e, t) => {
										var n = Fr(), r = K(n), i = V(r, !0);
										r.value = r.__value = "off";
										var a = B(r), o = V(a, !0);
										a.value = a.__value = "download";
										var l = B(a), u = V(l, !0);
										l.value = l.__value = "embed", S(n);
										var f;
										v(n), z((e, t, r) => {
											c(n, "name", `thumbnail-mode-${W(s)}`), D(i, e), D(o, t), D(u, r), f !== (f = (W(d), F(() => W(d).choice.thumbnailMode))) && (n.value = (n.__value = f) ?? "", Se(n, f));
										}, [
											() => (M(Q), F(() => Q("thumbnailOff"))),
											() => (M(Q), F(() => Q("thumbnailDownload"))),
											() => (M(Q), F(() => Q("thumbnailEmbed")))
										]), U("change", n, ie), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}
						};
						q(h, (e) => {
							W(g) && e(b);
						});
						var x = B(h, 2), w = (e) => {
							var t = Ar(), n = H(t);
							{
								let e = N(() => (M(Q), F(() => Q("subtitles")))), t = N(() => (M(Q), F(() => ({
									openIn: "page",
									pageTitle: Q("subtitles"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								G(n, {
									get title() {
										return W(e);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return W(t);
									},
									children: (e, t) => {
										var n = Ir(), r = K(n), i = V(r, !0);
										r.value = r.__value = "";
										var a = B(r);
										T(a, 1, () => (W(d), F(() => W(d).subtitles)), l, (e, t) => {
											var n = Nr(), r = V(n), i = {};
											z((e) => {
												D(r, `${W(t), F(() => W(t).label || W(t).language) ?? ""}${e ?? ""}`), i !== (i = (W(t), F(() => W(t).language))) && (n.value = (n.__value = i) ?? "");
											}, [() => (W(t), M(Q), F(() => W(t).automatic ? ` · ${Q("automatic")}` : ""))]), E(e, n);
										}), S(n);
										var o;
										v(n), z((e) => {
											c(n, "name", `subtitle-${W(s)}`), D(i, e), o !== (o = (W(d), F(() => W(d).choice.subtitleLanguage || ""))) && (n.value = (n.__value = o) ?? "", Se(n, o));
										}, [() => (M(Q), F(() => Q("noSubtitles")))]), U("change", n, ae), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							var r = B(n, 2), i = (e) => {
								{
									let t = N(() => (M(Q), F(() => Q("subtitleMode")))), n = N(() => (M(Q), F(() => ({
										openIn: "page",
										pageTitle: Q("subtitleMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									G(e, {
										get title() {
											return W(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return W(n);
										},
										children: (e, t) => {
											var n = Fr(), r = K(n), i = V(r, !0);
											r.value = r.__value = "off";
											var a = B(r), o = V(a, !0);
											a.value = a.__value = "download";
											var l = B(a), u = V(l, !0);
											l.value = l.__value = "embed", S(n);
											var f;
											v(n), z((e, t, r) => {
												c(n, "name", `subtitle-mode-${W(s)}`), D(i, e), D(o, t), D(u, r), f !== (f = (W(d), F(() => W(d).choice.subtitleMode))) && (n.value = (n.__value = f) ?? "", Se(n, f));
											}, [
												() => (M(Q), F(() => Q("subtitleOff"))),
												() => (M(Q), F(() => Q("subtitleDownload"))),
												() => (M(Q), F(() => Q("subtitleEmbed")))
											]), U("change", n, le), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							q(r, (e) => {
								W(_), W(d), F(() => W(_) && W(d).choice.subtitleLanguage) && e(i);
							}), E(e, t);
						};
						q(x, (e) => {
							W(d), F(() => W(d).choice.contentKind === "video" && W(d).subtitles.length > 0) && e(w);
						});
						var k = B(x, 2);
						{
							let e = (e) => {
								var t = Mr(), n = V(t, !0);
								z(() => D(n, (W(d), F(() => W(d).timeRangeSummary)))), E(e, t);
							}, t = N(() => (M(Q), F(() => Q("downloadRange")))), n = N(() => `/item/${W(s)}/time-range/`);
							G(k, {
								get title() {
									return W(t);
								},
								get link() {
									return W(n);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var A = B(k, 2), P = (e) => {
							{
								let t = (e) => {
									var t = Mr(), n = V(t, !0);
									z(() => D(n, (W(d), F(() => W(d).chapterRangeSummary)))), E(e, t);
								}, n = N(() => (M(Q), F(() => Q("chapterRange")))), r = N(() => `/item/${W(s)}/chapter-range/`);
								G(e, {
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
						};
						q(A, (e) => {
							W(d), F(() => W(d).item.chapters?.length) && e(P);
						});
						var L = B(A, 2), R = (e) => {
							var t = O(), n = H(t), r = (e) => {
								{
									let t = N(() => (M(Q), F(() => Q("chapterMode")))), n = N(() => (M(Q), F(() => ({
										openIn: "page",
										pageTitle: Q("chapterMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									G(e, {
										get title() {
											return W(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return W(n);
										},
										children: (e, t) => {
											var n = Fr(), r = K(n), i = V(r, !0);
											r.value = r.__value = "off";
											var a = B(r), o = V(a, !0);
											a.value = a.__value = "download";
											var l = B(a), u = V(l, !0);
											l.value = l.__value = "embed", S(n);
											var f;
											v(n), z((e, t, r) => {
												c(n, "name", `chapter-mode-${W(s)}`), D(i, e), D(o, t), D(u, r), f !== (f = (W(d), F(() => W(d).choice.chapterMode))) && (n.value = (n.__value = f) ?? "", Se(n, f));
											}, [
												() => (M(Q), F(() => Q("chapterOff"))),
												() => (M(Q), F(() => Q("chapterDownload"))),
												() => (M(Q), F(() => Q("chapterEmbed")))
											]), U("change", n, de), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							}, i = (e) => {
								{
									let t = (e) => {
										{
											let t = N(() => (W(d), F(() => W(d).choice.chapters === "split")));
											ne(e, {
												get checked() {
													return W(t);
												},
												onChange: ue
											});
										}
									}, n = N(() => (M(Q), F(() => Q("chapters"))));
									G(e, {
										get title() {
											return W(n);
										},
										after: t,
										$$slots: { after: !0 }
									});
								}
							};
							q(n, (e) => {
								W(y) ? e(r) : e(i, -1);
							}), E(e, t);
						};
						q(L, (e) => {
							W(d), F(() => W(d).item.chapterCount > 0) && e(R);
						}), E(e, n);
					},
					$$slots: { default: !0 }
				}), z((e) => {
					D(o, (W(d), F(() => W(d).item.title || W(d).item.url))), D(h, e);
				}, [() => (M(Tn), W(d), F(() => Tn(W(d).item.duration)))]), E(e, t);
			}, o = (e) => {
				te(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = N(() => (M(Q), F(() => Q("noFormats"))));
							G(e, { get title() {
								return W(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				W(d) ? e(a) : e(o, -1);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), a();
}
ge([
	"input",
	"keydown",
	"click",
	"change"
]);
// src/popup/pages/GalleryDetailPage.svelte
var Br = _("<span class=\"format-choice-summary\"> </span>"), Vr = _("<!> <!>", 1), Hr = _("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!>", 1);
function Ur(e, t) {
	r(t, !1);
	let n = () => oe($, "$controller", i), [i, a] = h(), s = A(), c = A(), l = A(), u = A(), d = A(), f = o(t, "galleryIndex", 8);
	J(() => M(f()), () => {
		Z(s, Number(f()));
	}), J(() => n(), () => {
		Z(c, n());
	}), J(() => W(c), () => {
		Z(l, ke(W(c).analysisByBackend.g?.items || [], W(c).sourceUrl));
	}), J(() => (W(l), W(s)), () => {
		Z(u, W(l)[W(s)]);
	}), J(() => (W(u), W(c)), () => {
		Z(d, W(u) ? $.galleryModeForGroup(W(u), W(c)) : "browser-files");
	}), L(), p(), P(e, {
		name: "gallery-detail",
		children: (e, t) => {
			var n = Vr(), r = H(n);
			{
				let e = N(() => (M(Q), F(() => Q("downloadContent"))));
				se(r, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var i = B(r, 2), a = (e) => {
				var t = Hr(), n = H(t), r = K(n);
				{
					let e = N(() => (W(u), F(() => [W(u).thumbnail].filter(Boolean))));
					Vn(r, {
						get sources() {
							return W(e);
						},
						get siteIcon() {
							return W(c), F(() => W(c).sourceSiteIconUrl);
						}
					});
				}
				var i = B(r, 2), a = K(i), o = V(a, !0), l = B(a), f = V(l, !0);
				S(i), S(n);
				var p = B(n, 2);
				te(p, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Vr(), r = H(n), i = (e) => {
							{
								let t = (e) => {
									var t = Br(), n = V(t, !0);
									z((e) => D(n, e), [() => (M(Ee), M(je), W(u), W(c), F(() => Ee(je(W(u), W(c)))))]), E(e, t);
								}, n = N(() => (M(Q), F(() => Q("downloadRange")))), r = N(() => `/gallery/${W(s)}/range/`), i = N(() => (W(c), F(() => W(c).busy || W(c).downloadRunning || W(c).analysisRunning)));
								G(e, {
									get title() {
										return W(n);
									},
									get link() {
										return W(r);
									},
									get disabled() {
										return W(i);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						q(r, (e) => {
							W(u), F(() => W(u).sourceScope === "timeline") && e(i);
						});
						var a = B(r, 2);
						{
							let e = (e) => {
								var t = Br(), n = V(t, !0);
								z((e) => D(n, e), [() => (M(Q), M(ot), W(d), F(() => Q(ot(W(d)))))]), E(e, t);
							}, t = N(() => (M(Q), F(() => Q("galleryDownloadMode")))), n = N(() => `/gallery/${W(s)}/format/`), r = N(() => (W(c), F(() => W(c).busy || W(c).downloadRunning || W(c).analysisRunning)));
							G(a, {
								get title() {
									return W(t);
								},
								get link() {
									return W(n);
								},
								get disabled() {
									return W(r);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						E(e, n);
					},
					$$slots: { default: !0 }
				}), z((e) => {
					D(o, (W(u), F(() => W(u).title || W(u).sourcePageUrl))), D(f, e);
				}, [() => (W(u), M(Q), F(() => [W(u).date, Q("galleryMediaCount", { count: W(u).media.length })].filter(Boolean).join(" · ")))]), E(e, t);
			}, o = (e) => {
				te(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = N(() => (M(Q), F(() => Q("noFormats"))));
							G(e, { get title() {
								return W(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				W(u) ? e(a) : e(o, -1);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), a();
}
// src/popup/pages/GalleryFormatPage.svelte
var Wr = _("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <span> </span>", 1), Gr = _("<div class=\"gallery-format-choices\" role=\"radiogroup\"></div>"), Kr = _("<!> <!>", 1);
function qr(e, t) {
	r(t, !1);
	let n = () => oe($, "$controller", i), [i, a] = h(), s = A(), d = A(), m = A(), _ = A(), v = o(t, "galleryIndex", 8);
	J(() => M(v()), () => {
		Z(s, Number(v()));
	}), J(() => n(), () => {
		Z(d, n());
	}), J(() => (W(d), W(s)), () => {
		Z(m, ke(W(d).analysisByBackend.g?.items || [], W(d).sourceUrl)[W(s)]);
	}), J(() => (W(m), W(d)), () => {
		Z(_, W(m) ? $.galleryModeForGroup(W(m), W(d)) : "");
	}), L(), p(), P(e, {
		name: "gallery-format",
		children: (e, t) => {
			var n = Kr(), r = H(n);
			{
				let e = N(() => (M(Q), F(() => Q("galleryDownloadMode"))));
				se(r, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var i = B(r, 2), a = (e) => {
				var t = Gr();
				T(t, 5, () => it, l, (e, t) => {
					{
						let n = N(() => `gallery-format-row${W(_) === W(t) ? " selected" : ""}`), r = N(() => W(_) === W(t));
						re(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return W(n);
							},
							role: "radio",
							get "aria-checked"() {
								return W(r);
							},
							onClick: () => $.setGalleryDownloadMode(W(t), W(m).key),
							children: (e, n) => {
								var r = Wr(), i = H(r), a = K(i);
								g(a), S(i);
								var o = B(i, 2), l = V(o, !0);
								z((e) => {
									c(a, "name", `gallery-format-${W(s)}`), f(a, W(t)), u(a, W(_) === W(t)), D(l, e);
								}, [() => (M(Q), M(ot), W(t), F(() => Q(ot(W(t)))))]), E(e, r);
							},
							$$slots: { default: !0 }
						});
					}
				}), S(t), z((e) => c(t, "aria-label", e), [() => (M(Q), F(() => Q("galleryDownloadMode")))]), E(e, t);
			}, o = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						Y();
						var n = R();
						z((e) => D(n, e), [() => (M(Q), F(() => Q("noFormats")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				W(m) ? e(a) : e(o, -1);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), a();
}
// src/popup/pages/GalleryRangePage.svelte
var Jr = _("<option> </option><option> </option><option> </option><option> </option>", 1), Yr = _("<!> <!>", 1), Xr = _("<div class=\"range-actions\"><!></div>"), Zr = _("<!> <!> <!> <!>", 1);
function Qr(e, t) {
	r(t, !1);
	let n = () => oe($, "$controller", i), [i, a] = h(), s = A(), c = A(), u = A(), d = A(), f = o(t, "galleryIndex", 8), m = A(!1), g = A("posts"), _ = A(10), v = A(7), y = A("");
	function x(e) {
		try {
			return Ce(e), !0;
		} catch {
			return !1;
		}
	}
	J(() => n(), () => {
		Z(s, n());
	}), J(() => (W(s), M(f())), () => {
		Z(c, ke(W(s).analysisByBackend.g?.items || [], W(s).sourceUrl)[Number(f())]);
	}), J(() => (W(c), W(m), W(s)), () => {
		if (W(c) && !W(m)) {
			let e = je(W(c), W(s));
			Z(g, e.kind), Z(_, e.count || 10), Z(v, e.days || 7), Z(y, e.date || ""), Z(m, !0);
		}
	}), J(() => (W(g), W(_), W(v), W(y)), () => {
		Z(u, W(g) === "posts" ? {
			kind: W(g),
			count: Number(W(_))
		} : W(g) === "recent" ? {
			kind: W(g),
			days: Number(W(v))
		} : W(g) === "since" ? {
			kind: W(g),
			date: W(y)
		} : { kind: W(g) });
	}), J(() => W(u), () => {
		Z(d, x(W(u)));
	}), L(), p(), P(e, {
		name: "gallery-range",
		children: (e, t) => {
			var n = Yr(), r = H(n);
			{
				let e = N(() => (M(Q), F(() => Q("downloadRange"))));
				se(r, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var i = B(r, 2), a = (e) => {
				var t = Zr(), n = H(t);
				te(n, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Yr(), r = H(n);
						{
							let e = N(() => (M(Q), F(() => Q("timelineRangeMethod"))));
							le(r, {
								get label() {
									return W(e);
								},
								type: "select",
								get value() {
									return W(g);
								},
								onChange: (e) => Z(g, e.currentTarget.value),
								children: (e, t) => {
									var n = Jr(), r = H(n), i = V(r, !0);
									r.value = r.__value = "posts";
									var a = B(r), o = V(a, !0);
									a.value = a.__value = "recent";
									var s = B(a), c = V(s, !0);
									s.value = s.__value = "since";
									var l = B(s), u = V(l, !0);
									l.value = l.__value = "all", z((e, t, n, r) => {
										D(i, e), D(o, t), D(c, n), D(u, r);
									}, [
										() => (M(Q), F(() => Q("rangePosts"))),
										() => (M(Q), F(() => Q("rangeTime"))),
										() => (M(Q), F(() => Q("rangeSinceChoice"))),
										() => (M(Q), F(() => Q("rangeAll")))
									]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						var i = B(r, 2), a = (e) => {
							{
								let t = N(() => (M(Q), F(() => Q("rangeCount"))));
								le(e, {
									get label() {
										return W(t);
									},
									type: "number",
									min: "1",
									step: "1",
									get value() {
										return W(_);
									},
									onInput: (e) => Z(_, e.currentTarget.value)
								});
							}
						}, o = (e) => {
							{
								let t = N(() => (M(Q), F(() => Q("rangeDays"))));
								le(e, {
									get label() {
										return W(t);
									},
									type: "number",
									min: "1",
									max: "36500",
									step: "1",
									get value() {
										return W(v);
									},
									onInput: (e) => Z(v, e.currentTarget.value)
								});
							}
						}, s = (e) => {
							{
								let t = N(() => (M(Q), F(() => Q("rangeDate"))));
								le(e, {
									get label() {
										return W(t);
									},
									type: "date",
									get value() {
										return W(y);
									},
									onInput: (e) => Z(y, e.currentTarget.value)
								});
							}
						};
						q(i, (e) => {
							W(g) === "posts" ? e(a) : W(g) === "recent" ? e(o, 1) : W(g) === "since" && e(s, 2);
						}), E(e, n);
					},
					$$slots: { default: !0 }
				});
				var r = B(n, 2), i = (e) => {
					X(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = O(), r = H(n);
							T(r, 0, () => [
								10,
								50,
								100
							], l, (e, t) => {
								{
									let n = N(() => (W(_), F(() => Number(W(_)) === t ? "button button-active" : "button button-outline")));
									re(e, {
										get class() {
											return W(n);
										},
										onClick: () => Z(_, t),
										children: (e, n) => {
											Y();
											var r = R();
											z((e) => D(r, e), [() => (M(Q), F(() => Q("rangeLatest", { count: t })))]), E(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), E(e, n);
						},
						$$slots: { default: !0 }
					});
				}, a = (e) => {
					X(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = O(), r = H(n);
							T(r, 0, () => [
								1,
								7,
								30
							], l, (e, t) => {
								{
									let n = N(() => (W(v), F(() => Number(W(v)) === t ? "button button-active" : "button button-outline")));
									re(e, {
										get class() {
											return W(n);
										},
										onClick: () => Z(v, t),
										children: (e, n) => {
											Y();
											var r = R();
											z((e) => D(r, e), [() => (M(Q), F(() => Q("rangeRecentDays", { days: t })))]), E(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), E(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				q(r, (e) => {
					W(g) === "posts" ? e(i) : W(g) === "recent" && e(a, 1);
				});
				var o = B(r, 2), s = (e) => {
					X(e, {
						class: "range-error",
						children: (e, t) => {
							Y();
							var n = R();
							z((e) => D(n, e), [() => (M(Q), F(() => Q("rangeInvalid")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				q(o, (e) => {
					W(d) || e(s);
				});
				var f = B(o, 2);
				de(f, {
					bottom: !0,
					class: "range-toolbar",
					children: (e, t) => {
						var n = Xr(), r = K(n);
						{
							let e = N(() => !W(d) || void 0);
							re(r, {
								back: !0,
								href: "#",
								class: "button button-fill",
								get disabled() {
									return W(e);
								},
								onClick: () => W(d) && $.setGalleryRange(W(c).key, W(u)),
								children: (e, t) => {
									Y();
									var n = R();
									z((e) => D(n, e), [() => (M(Q), F(() => Q("confirm")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						S(n), E(e, n);
					},
					$$slots: { default: !0 }
				}), E(e, t);
			};
			q(i, (e) => {
				W(c), F(() => W(c)?.sourceScope === "timeline") && e(a);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), a();
}
// src/popup/pages/FormatPage.svelte
var $r = _("<span> </span> <span> </span> <span> </span> <span> </span> <span> </span>", 1), ei = _("<span> </span> <span> </span> <span> </span> <span> </span>", 1), ti = _("<span class=\"format-cell\"> </span>"), ni = _("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <!>", 1), ri = _("<div role=\"radiogroup\"><div class=\"format-header\" role=\"row\"><span aria-hidden=\"true\"></span> <!></div> <!></div>"), ii = _("<!> <!>", 1);
function ai(e, t) {
	r(t, !1);
	let n = () => oe($, "$controller", i), [i, a] = h(), s = A(), d = A(), m = A(), _ = A(), v = A(), y = A(), x = A(), C = o(t, "itemIndex", 8), O = o(t, "formatKind", 8);
	function k(e) {
		if (W(d)) return [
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
	function j(e) {
		$.setChoice(W(s), { [W(d) ? "audioFormat" : "videoFormat"]: String(e) });
	}
	J(() => M(C()), () => {
		Z(s, Number(C()));
	}), J(() => M(O()), () => {
		Z(d, O() === "audio");
	}), J(() => n(), () => {
		Z(m, n());
	}), J(() => (W(m), W(s)), () => {
		Z(_, Nn(W(m), W(s)));
	}), J(() => (W(_), W(d)), () => {
		Z(v, W(_) ? W(d) ? W(_).audioFormats : W(_).videoFormats : []);
	}), J(() => (W(_), W(d)), () => {
		Z(y, W(_) ? String(W(d) ? W(_).choice.audioFormat || "" : W(_).choice.videoFormat || "") : "");
	}), J(() => W(d), () => {
		Z(x, Q(W(d) ? "audioFormat" : "videoFormat"));
	}), L(), p(), P(e, {
		name: "format-grid",
		children: (e, t) => {
			var n = ii(), r = H(n);
			se(r, {
				get title() {
					return W(x);
				},
				backLink: !0
			});
			var i = B(r, 2), a = (e) => {
				var t = ri();
				let n;
				var r = K(t), i = B(K(r), 2), a = (e) => {
					var t = $r(), n = H(t), r = V(n, !0), i = B(n, 2), a = V(i, !0), o = B(i, 2), s = V(o, !0), c = B(o, 2), l = V(c, !0), u = B(c, 2), d = V(u, !0);
					z((e, t, n, i, o) => {
						D(r, e), D(a, t), D(s, n), D(l, i), D(d, o);
					}, [
						() => (M(Q), F(() => Q("language"))),
						() => (M(Q), F(() => Q("sampleRate"))),
						() => (M(Q), F(() => Q("codec"))),
						() => (M(Q), F(() => Q("bitrate"))),
						() => (M(Q), F(() => Q("size")))
					]), E(e, t);
				}, o = (e) => {
					var t = ei(), n = H(t), r = V(n, !0), i = B(n, 2), a = V(i, !0), o = B(i, 2), s = V(o, !0), c = B(o, 2), l = V(c, !0);
					z((e, t, n, i) => {
						D(r, e), D(a, t), D(s, n), D(l, i);
					}, [
						() => (M(Q), F(() => Q("resolution"))),
						() => (M(Q), F(() => Q("fps"))),
						() => (M(Q), F(() => Q("codec"))),
						() => (M(Q), F(() => Q("size")))
					]), E(e, t);
				};
				q(i, (e) => {
					W(d) ? e(a) : e(o, -1);
				}), S(r);
				var p = B(r, 2);
				T(p, 1, () => W(v), l, (e, t) => {
					let n = N(() => (W(t), F(() => String(W(t).id)))), r = N(() => (W(t), F(() => k(W(t)))));
					{
						let t = N(() => `format-row${W(n) === W(y) ? " selected" : ""}`), i = N(() => W(n) === W(y));
						re(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return W(t);
							},
							role: "radio",
							get "aria-checked"() {
								return W(i);
							},
							onClick: () => j(W(n)),
							children: (e, t) => {
								var i = ni(), a = H(i), o = K(a);
								g(o), S(a);
								var d = B(a, 2);
								T(d, 1, () => W(r), l, (e, t) => {
									var n = ti(), r = V(n, !0);
									z(() => D(r, W(t))), E(e, n);
								}), z(() => {
									c(o, "name", `${O()}-format-${W(s)}`), f(o, W(n)), u(o, W(n) === W(y));
								}), E(e, i);
							},
							$$slots: { default: !0 }
						});
					}
				}), S(t), z(() => {
					n = w(t, 1, "format-grid", null, n, { "audio-grid": W(d) }), c(t, "aria-label", W(x));
				}), E(e, t);
			}, o = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						Y();
						var n = R();
						z((e) => D(n, e), [() => (M(Q), F(() => Q("noFormats")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				W(v), F(() => W(v).length) ? e(a) : e(o, -1);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), a();
}
// src/popup/pages/TimeRangePage.svelte
var oi = _("<!> <!>", 1), si = _("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), ci = _("<div class=\"range-actions\"><!> <!></div>"), li = _("<!> <!> <!> <!> <!>", 1);
function ui(e, t) {
	r(t, !1);
	let n = () => oe($, "$controller", i), [i, a] = h(), s = A(), c = A(), l = A(), u = A(), d = A(), f = A(), m = A(), g = A(), _ = o(t, "itemIndex", 8), v = A(!1), y = A("00:00:00"), x = A("");
	function C(e) {
		Z(y, e.currentTarget.value);
	}
	function w(e) {
		Z(x, e.currentTarget.value);
	}
	function T() {
		W(g) && $.setChoice(W(s), {
			rangeStartSeconds: W(u),
			rangeEndSeconds: W(d),
			chapterIndices: [],
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function O() {
		$.setChoice(W(s), {
			rangeStartSeconds: null,
			rangeEndSeconds: null
		}, !1);
	}
	J(() => M(_()), () => {
		Z(s, Number(_()));
	}), J(() => n(), () => {
		Z(c, n());
	}), J(() => (W(c), W(s)), () => {
		Z(l, Nn(W(c), W(s)));
	}), J(() => (W(l), W(v), gt), () => {
		if (W(l) && !W(v)) {
			Z(y, _t(W(l).timeRange?.startSeconds || 0));
			let e = gt(W(l).item.duration);
			Z(x, W(l).timeRange ? _t(W(l).timeRange.endSeconds) : e === null ? "" : _t(e)), Z(v, !0);
		}
	}), J(() => W(y), () => {
		Z(u, gt(W(y)));
	}), J(() => W(x), () => {
		Z(d, gt(W(x)));
	}), J(() => W(l), () => {
		Z(f, gt(W(l)?.item.duration));
	}), J(() => (W(u), W(d), W(f)), () => {
		Z(m, W(u) === null || W(d) === null ? "timeRangeInvalid" : W(d) <= W(u) ? "timeRangeOrderInvalid" : W(f) !== null && W(d) > W(f) ? "timeRangeBeyondDuration" : "");
	}), J(() => W(m), () => {
		Z(g, !W(m));
	}), L(), p(), P(e, {
		name: "time-range",
		children: (e, t) => {
			var n = li(), r = H(n);
			{
				let e = N(() => (M(Q), F(() => Q("downloadRange"))));
				se(r, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var i = B(r, 2);
			X(i, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					Y();
					var n = R();
					z((e) => D(n, e), [() => (M(Q), F(() => Q("timeRangeHint")))]), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = B(i, 2);
			te(a, {
				strong: !0,
				inset: !0,
				class: "option-list",
				children: (e, t) => {
					var n = oi(), r = H(n);
					{
						let e = N(() => (M(Q), F(() => Q("rangeStart"))));
						le(r, {
							get label() {
								return W(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return W(y);
							},
							placeholder: "00:00:00",
							onInput: C
						});
					}
					var i = B(r, 2);
					{
						let e = N(() => (M(Q), F(() => Q("rangeEnd"))));
						le(i, {
							get label() {
								return W(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return W(x);
							},
							placeholder: "00:00:00",
							onInput: w
						});
					}
					E(e, n);
				},
				$$slots: { default: !0 }
			});
			var o = B(a, 2), s = (e) => {
				X(e, {
					inset: !0,
					class: "range-error",
					children: (e, t) => {
						Y();
						var n = R();
						z((e) => D(n, e), [() => (M(Q), W(m), F(() => Q(W(m))))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(o, (e) => {
				W(m) && e(s);
			});
			var c = B(o, 2);
			de(c, {
				bottom: !0,
				class: "range-toolbar",
				children: (e, t) => {
					var n = ci(), r = K(n);
					re(r, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: O,
						children: (e, t) => {
							Y();
							var n = R();
							z((e) => D(n, e), [() => (M(Q), F(() => Q("fullVideo")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = B(r, 2), a = (e) => {
						re(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: T,
							children: (e, t) => {
								Y();
								var n = R();
								z((e) => D(n, e), [() => (M(Q), F(() => Q("confirm")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}, o = (e) => {
						var t = si(), n = V(t, !0);
						z((e) => D(n, e), [() => (M(Q), F(() => Q("confirm")))]), E(e, t);
					};
					q(i, (e) => {
						W(g) ? e(a) : e(o, -1);
					}), S(n), E(e, n);
				},
				$$slots: { default: !0 }
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), a();
}
// src/popup/pages/ChapterRangePage.svelte
var di = _("<!> <!>", 1), fi = _("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), pi = _("<div class=\"chapter-range-actions\"><!> <!></div>"), mi = _("<!> <!> <!> <!> <!>", 1);
function hi(e, t) {
	r(t, !1);
	let n = () => oe($, "$controller", i), [i, a] = h(), s = A(), c = A(), u = A(), d = A(), f = o(t, "itemIndex", 8), m = A(!1), g = A(/* @__PURE__ */ new Set());
	function _(e) {
		return `${_t(Math.floor(e.startMillis / 1e3))}–${_t(Math.floor(e.endMillis / 1e3))}`;
	}
	function v(e, t) {
		let n = new Set(W(g));
		t.currentTarget.checked ? n.add(e) : n.delete(e), Z(g, n);
	}
	function y() {
		Z(g, new Set(W(d).map((e, t) => t)));
	}
	function x() {
		Z(g, /* @__PURE__ */ new Set());
	}
	function C() {
		W(g).size && $.setChoice(W(s), {
			chapterIndices: [...W(g)].sort((e, t) => e - t),
			rangeStartSeconds: null,
			rangeEndSeconds: null,
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function w() {
		$.setChoice(W(s), { chapterIndices: [] }, !1);
	}
	J(() => M(f()), () => {
		Z(s, Number(f()));
	}), J(() => n(), () => {
		Z(c, n());
	}), J(() => (W(c), W(s)), () => {
		Z(u, Nn(W(c), W(s)));
	}), J(() => W(u), () => {
		Z(d, W(u)?.item.chapters || []);
	}), J(() => (W(u), W(m)), () => {
		W(u) && !W(m) && (Z(g, new Set(W(u).chapterIndices)), Z(m, !0));
	}), L(), p(), P(e, {
		name: "chapter-range",
		children: (e, t) => {
			var n = mi(), r = H(n);
			{
				let e = N(() => (M(Q), F(() => Q("chapterRange"))));
				se(r, {
					get title() {
						return W(e);
					},
					backLink: !0
				});
			}
			var i = B(r, 2);
			X(i, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					Y();
					var n = R();
					z((e) => D(n, e), [() => (M(Q), F(() => Q("chapterRangeHint")))]), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = B(i, 2);
			X(a, {
				inset: !0,
				children: (e, t) => {
					me(e, {
						strong: !0,
						children: (e, t) => {
							var n = di(), r = H(n);
							k(r, {
								onClick: y,
								children: (e, t) => {
									Y();
									var n = R();
									z((e) => D(n, e), [() => (M(Q), F(() => Q("selectAll")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
							var i = B(r, 2);
							k(i, {
								onClick: x,
								children: (e, t) => {
									Y();
									var n = R();
									z((e) => D(n, e), [() => (M(Q), F(() => Q("clearSelection")))]), E(e, n);
								},
								$$slots: { default: !0 }
							}), E(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var o = B(a, 2);
			te(o, {
				strong: !0,
				dividers: !0,
				outline: !0,
				inset: !0,
				children: (e, t) => {
					var n = O(), r = H(n);
					T(r, 1, () => W(d), l, (e, t, n) => {
						{
							let r = N(() => (W(g), F(() => W(g).has(n)))), i = N(() => (W(t), M(Q), F(() => W(t).title || Q("chapterNumber", { number: n + 1 })))), a = N(() => (W(t), F(() => _(W(t)))));
							G(e, {
								checkbox: !0,
								get checked() {
									return W(r);
								},
								get title() {
									return W(i);
								},
								get after() {
									return W(a);
								},
								onChange: (e) => v(n, e)
							});
						}
					}), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var s = B(o, 2);
			de(s, {
				bottom: !0,
				class: "chapter-range-toolbar",
				children: (e, t) => {
					var n = pi(), r = K(n);
					re(r, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: w,
						children: (e, t) => {
							Y();
							var n = R();
							z((e) => D(n, e), [() => (M(Q), F(() => Q("fullVideo")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = B(r, 2), a = (e) => {
						re(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: C,
							children: (e, t) => {
								Y();
								var n = R();
								z((e) => D(n, e), [() => (M(Q), F(() => Q("confirm")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}, o = (e) => {
						var t = fi(), n = V(t, !0);
						z((e) => D(n, e), [() => (M(Q), F(() => Q("confirm")))]), E(e, t);
					};
					q(i, (e) => {
						W(g), F(() => W(g).size) ? e(a) : e(o, -1);
					}), S(n), E(e, n);
				},
				$$slots: { default: !0 }
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), a();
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
], _i = _("<input type=\"number\" step=\"1\"/>");
function vi(e, t) {
	r(t, !1);
	let n = o(t, "id", 8), i = o(t, "descriptionId", 8), a = o(t, "value", 8), s = o(t, "min", 8), l = o(t, "max", 8), u = o(t, "disabled", 8, !1), d = o(t, "onCommit", 8), m = A(!1), h = A(""), _ = A();
	function v(e) {
		return Math.max(s(), Math.min(l(), Math.round(e)));
	}
	function y() {
		let e = W(h).trim() === "" ? a() : Number(W(h)), t = Number.isFinite(e) ? v(e) : a();
		Z(_, void 0), Z(m, !1), Z(h, String(t)), t !== a() && d()(t);
	}
	function x(e) {
		(e.key === "Enter" || e.key === "Escape") && (e.preventDefault(), e.key === "Escape" && Z(h, String(a())), e.currentTarget.blur());
	}
	function S(e) {
		e.pointerType !== "mouse" || e.button !== 0 || W(m) || (Z(_, {
			pointer: e.pointerId,
			startX: e.clientX,
			value: a(),
			moved: !1
		}), e.currentTarget.setPointerCapture(e.pointerId));
	}
	function C(e) {
		if (W(_)?.pointer !== e.pointerId) return;
		let t = e.clientX - W(_).startX;
		!W(_).moved && Math.abs(t) < 4 || (ye(_, W(_).moved = !0), Z(h, String(v(W(_).value + t))));
	}
	function T(e) {
		if (W(_)?.pointer !== e.pointerId) return;
		let t = W(_).moved;
		Z(_, void 0), t && e.currentTarget.blur();
	}
	function D(e) {
		W(_)?.pointer === e.pointerId && (Z(h, String(a())), T(e));
	}
	J(() => (W(m), M(a())), () => {
		W(m) || Z(h, String(a()));
	}), L(), p();
	var O = _i();
	g(O);
	let k;
	z(() => {
		c(O, "id", n()), k = w(O, 1, "egui-number-control", null, k, { dragging: W(_)?.moved }), c(O, "min", s()), c(O, "max", l()), O.disabled = u(), c(O, "aria-describedby", i()), f(O, W(h));
	}), pe("focus", O, () => Z(m, !0)), pe("blur", O, y), U("input", O, (e) => Z(h, e.currentTarget.value)), U("keydown", O, x), U("pointerdown", O, S), U("pointermove", O, C), U("pointerup", O, T), pe("pointercancel", O, D), E(e, O), b();
}
ge([
	"input",
	"keydown",
	"pointerdown",
	"pointermove",
	"pointerup"
]);
// src/options/ExtensionSettings.svelte
var yi = _("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span> <span class=\"tool-availability\"> </span></label>"), bi = _("<!> ", 1), xi = _("<p class=\"tool-settings-hint\"> </p>"), Si = _("<p role=\"status\"> </p>"), Ci = _("<div class=\"tool-settings-heading\"> </div> <!> <p class=\"tool-settings-hint\"> </p> <!> <!> <!>", 1), wi = _("<div class=\"tool-settings-heading\">yt-dlp</div> <div class=\"tool-number-setting\"><label for=\"yt-dlp-fetch-limit\"> </label> <!></div> <p id=\"yt-dlp-fetch-limit-hint\" class=\"tool-settings-hint\"> </p>", 1), Ti = _("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"album-wheel\"/> <span> </span></label>"), Ei = _("<p role=\"status\" class=\"error-message\"> </p>"), Di = _("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <p class=\"tool-settings-hint\"> </p> <!>", 1), Oi = _("<!> <!>", 1), ki = _("<span> </span>"), Ai = _("<!> <!> <!> <!> <!>", 1);
function ji(e, t) {
	r(t, !1);
	let n = () => oe($, "$controller", i), [i, a] = h(), o = A(), s = A(), c = A(null);
	x(() => {
		let e = async () => {
			let e = await mn().catch(() => void 0);
			e !== void 0 && Z(c, e);
		};
		return e(), window.addEventListener("focus", e), () => window.removeEventListener("focus", e);
	}), J(() => n(), () => {
		Z(o, n());
	}), J(() => W(o), () => {
		Z(s, !W(o).preferencesLoaded || W(o).busy || W(o).analysisRunning || W(o).downloadRunning || W(o).toolDetectionRunning || W(o).toolPreferenceSaving);
	}), L(), p();
	var d = Ai(), m = H(d);
	X(m, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Ci(), r = H(n), i = V(r, !0), a = B(r, 2);
			T(a, 0, () => ["y", "g"], l, (e, t) => {
				var n = yi(), r = K(n);
				g(r);
				var i = B(r, 2), a = V(i, !0), c = B(i, 2), l = V(c, !0);
				S(n), z((e) => {
					u(r, (W(o), F(() => W(o).analysisTools[t]))), r.disabled = W(s), D(a, t === "y" ? "yt-dlp" : "gallery-dl"), D(l, e);
				}, [() => (M(Q), W(o), F(() => Q(W(o).toolDetection?.[t] === !0 ? "toolAvailable" : W(o).toolDetection?.[t] === !1 ? "toolUnavailable" : "toolNotDetected")))]), U("change", r, (e) => $.setAnalysisTool(t, e.currentTarget.checked)), E(e, n);
			});
			var c = B(a, 2), d = V(c, !0), f = B(c, 2);
			k(f, {
				small: !0,
				fill: !0,
				get disabled() {
					return W(s);
				},
				onClick: () => $.detectAnalysisTools(),
				children: (e, t) => {
					var n = bi(), r = H(n), i = (e) => {
						ve(e, {});
					};
					q(r, (e) => {
						W(o), F(() => W(o).toolDetectionRunning) && e(i);
					});
					var a = B(r, 1, !0);
					z((e) => D(a, e), [() => (M(Q), F(() => Q("detectTools")))]), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var p = B(f, 2), m = (e) => {
				var t = xi(), n = V(t, !0);
				z((e) => D(n, e), [() => (M(Q), W(o), F(() => Q("lastToolDetection", { date: new Date(W(o).toolDetection.checkedAt).toLocaleString() })))]), E(e, t);
			};
			q(p, (e) => {
				W(o), F(() => W(o).toolDetection?.checkedAt) && e(m);
			});
			var h = B(p, 2), _ = (e) => {
				var t = Si();
				let n;
				var r = V(t, !0);
				z(() => {
					n = w(t, 1, "", null, n, { "error-message": W(o).toolSettingsError }), D(r, (W(o), F(() => W(o).toolSettingsMessage)));
				}), E(e, t);
			};
			q(h, (e) => {
				W(o), F(() => W(o).toolSettingsMessage) && e(_);
			}), z((e, t) => {
				D(i, e), D(d, t);
			}, [() => (M(Q), F(() => Q("analysisTools"))), () => (M(Q), F(() => Q("analysisToolsHint")))]), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var _ = B(m, 2);
	X(_, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = wi(), r = B(H(n), 2), i = K(r), a = V(i, !0);
			vi(B(i, 2), {
				id: "yt-dlp-fetch-limit",
				descriptionId: "yt-dlp-fetch-limit-hint",
				min: 1,
				max: 100,
				get disabled() {
					return W(s);
				},
				get value() {
					return W(o), F(() => W(o).playlistItemLimit);
				},
				get onCommit() {
					return M($), F(() => $.setPlaylistItemLimit);
				}
			}), S(r);
			var c = B(r, 2), l = V(c, !0);
			z((e, t) => {
				D(a, e), D(l, t);
			}, [() => (M(Q), F(() => Q("ytDlpFetchLimit"))), () => (M(Q), F(() => Q("ytDlpFetchLimitHint")))]), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var v = B(_, 2);
	X(v, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Di(), r = H(n), i = V(r, !0), a = B(r, 2), s = V(a, !0), c = B(a, 2);
			T(c, 0, () => ["zoom", "navigate"], l, (e, t) => {
				var n = Ti(), r = K(n);
				g(r);
				var i = B(r, 2), a = V(i, !0);
				S(n), z((e) => {
					f(r, t), u(r, (W(o), F(() => W(o).albumWheelMode === t))), r.disabled = (W(o), F(() => !W(o).preferencesLoaded || W(o).albumPreferenceSaving)), D(a, e);
				}, [() => (M(Q), F(() => Q(t === "zoom" ? "albumWheelZoom" : "albumWheelNavigate")))]), U("change", r, () => $.setAlbumWheelMode(t)), E(e, n);
			});
			var d = B(c, 2), p = V(d, !0), m = B(d, 2), h = (e) => {
				var t = Ei(), n = V(t, !0);
				z(() => D(n, (W(o), F(() => W(o).albumSettingsMessage)))), E(e, t);
			};
			q(m, (e) => {
				W(o), F(() => W(o).albumSettingsMessage) && e(h);
			}), z((e, t, n) => {
				D(i, e), D(s, t), D(p, n);
			}, [
				() => (M(Q), F(() => Q("albumSettings"))),
				() => (M(Q), F(() => Q("albumWheelOperation"))),
				() => (M(Q), F(() => Q("albumWheelHint")))
			]), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var y = B(v, 2);
	te(y, {
		strong: !0,
		dividers: !0,
		outline: !0,
		inset: !0,
		children: (e, t) => {
			var n = Oi(), r = H(n);
			{
				let e = (e) => {
					var t = O(), n = H(t), r = (e) => {
						ve(e, {});
					}, i = (e) => {
						{
							let t = N(() => !W(c));
							k(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return W(t);
								},
								onClick: () => $.saveSiteCookies(W(c)),
								children: (e, t) => {
									Y();
									var n = R();
									z((e) => D(n, e), [() => (M(Q), F(() => Q("save")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					};
					q(n, (e) => {
						W(o), F(() => W(o).cookieSaveRunning) ? e(r) : e(i, -1);
					}), E(e, t);
				}, t = N(() => (M(Q), F(() => Q("saveSiteCookies")))), n = N(() => (M(Q), F(() => Q("saveSiteCookiesHint"))));
				G(r, {
					get title() {
						return W(t);
					},
					get footer() {
						return W(n);
					},
					after: e,
					$$slots: { after: !0 }
				});
			}
			var i = B(r, 2);
			{
				let e = N(() => (W(c), M(Q), F(() => W(c) ? new URL(W(c).origin).hostname : Q("cookieSaveNoPage"))));
				G(i, { get title() {
					return W(e);
				} });
			}
			E(e, n);
		},
		$$slots: { default: !0 }
	});
	var C = B(y, 2), j = (e) => {
		X(e, {
			strong: !0,
			inset: !0,
			children: (e, t) => {
				var n = ki();
				let r;
				var i = V(n, !0);
				z(() => {
					r = w(n, 1, "", null, r, { "error-message": W(o).cookieSaveError }), D(i, (W(o), F(() => W(o).cookieSaveMessage)));
				}), E(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	q(C, (e) => {
		W(o), F(() => W(o).cookieSaveMessage) && e(j);
	}), E(e, d), b(), a();
}
ge(["change"]);
// src/popup/export-operation-diagnostics.js
async function Mi() {
	let e = await chrome.runtime.sendMessage({ type: "GET_OPERATION_DIAGNOSTICS" });
	if (!e?.ok || !Array.isArray(e.data)) throw Error("Diagnostic journal unavailable.");
	let t = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(e.data, null, 2));
	await chrome.downloads.download({
		url: t,
		filename: "yt-dlp-gui-extension-diagnostics.json",
		saveAs: !0
	});
}
// src/options/AboutSettings.svelte
var Ni = _("<p role=\"status\"> </p>"), Pi = _("<div class=\"tool-settings-heading\"> </div> <!> <!>", 1), Fi = _("<!> <!>", 1);
function Ii(e, t) {
	r(t, !1);
	let n = chrome.runtime.getManifest().version, i = A("");
	async function a() {
		try {
			await Mi(), Z(i, Q("optionsDiagnosticsRequested"));
		} catch {
			Z(i, Q("optionsDiagnosticsFailed"));
		}
	}
	p();
	var o = Fi(), s = H(o);
	X(s, {
		inset: !0,
		class: "extension-version",
		children: (e, t) => {
			Y();
			var r = R();
			z(() => D(r, `yt-dlp-gui v${n ?? ""}`)), E(e, r);
		},
		$$slots: { default: !0 }
	});
	var c = B(s, 2);
	X(c, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Pi(), r = H(n), o = V(r, !0), s = B(r, 2);
			k(s, {
				small: !0,
				fill: !0,
				onClick: a,
				children: (e, t) => {
					Y();
					var n = R();
					z((e) => D(n, e), [() => Q("optionsExportDiagnostics")]), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var c = B(s, 2), l = (e) => {
				var t = Ni(), n = V(t, !0);
				z(() => D(n, W(i))), E(e, t);
			};
			q(c, (e) => {
				W(i) && e(l);
			}), z((e) => D(o, e), [() => Q("optionsDiagnostics")]), E(e, n);
		},
		$$slots: { default: !0 }
	}), E(e, o), b();
}
// src/options/AppUpdateSettings.svelte
var Li = _("<p role=\"status\"> </p> <!>", 1), Ri = _("<p role=\"status\"> </p>"), zi = _("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <!> <!>", 1);
function Bi(e, t) {
	r(t, !1);
	let n = o(t, "version", 8), i = o(t, "pauseWatch", 8), a = o(t, "resumeWatch", 8), s = A(), c = A(), l, u = A(""), d = A(!1);
	async function f(e) {
		let t = await chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_NATIVE_REQUEST",
			request: { action: e }
		});
		if (!t?.ok) throw Error(t?.message || Q("hostRejected"));
		return t.data;
	}
	function m() {
		if (l) return l;
		let e = chrome.runtime.connect({ name: "yt-dlp-gui-app-update" });
		return l = e, e.onMessage.addListener((t) => {
			if (e !== l) return;
			if (!t?.ok) {
				Z(u, t?.message || Q("hostRejected")), Z(c, void 0);
				return;
			}
			let n = t.data;
			n?.event === "appUpdateActive" ? (Z(c, n.request.action), n.progress && Z(s, n.progress)) : n?.event === "appUpdateProgress" ? Z(s, n.progress) : n?.event === "appUpdateComplete" && (Z(s, n.status), Z(c, void 0));
		}), e.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError?.message;
			e === l && (l = void 0, W(c) && Z(u, t || Q("hostRejected")), Z(c, void 0));
		}), e;
	}
	x(() => (m(), f("getAppUpdateStatus").then((e) => {
		!W(c) && !W(s) && Z(s, e);
	}).catch((e) => {
		Z(u, e.message);
	}), () => {
		let e = l;
		l = void 0, e?.disconnect();
	}));
	function h(e) {
		Z(c, e), Z(u, "");
		try {
			m().postMessage({ action: e });
		} catch (e) {
			Z(u, e.message), Z(c, void 0);
		}
	}
	async function g() {
		Z(c, "applyAppUpdate"), Z(u, ""), i()();
		try {
			await f("applyAppUpdate"), Z(d, !0), Z(s, void 0);
		} catch (e) {
			Z(u, e.message), a()();
		} finally {
			Z(c, void 0);
		}
	}
	async function _() {
		Z(c, "getAppUpdateStatus"), Z(u, "");
		try {
			Z(s, await f("getAppUpdateStatus")), Z(d, !1), W(s).status !== "Applying" && a()();
		} catch (e) {
			Z(u, e.message);
		} finally {
			Z(c, void 0);
		}
	}
	p(), X(e, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var r = zi(), i = H(r), a = V(i, !0), o = B(i, 2), l = V(o, !0), f = B(o, 2), p = (e) => {
				var t = Li(), n = H(t), r = V(n, !0), i = B(n, 2), a = (e) => {
					{
						let t = N(() => !!W(c));
						k(e, {
							small: !0,
							outline: !0,
							get disabled() {
								return W(t);
							},
							onClick: _,
							children: (e, t) => {
								Y();
								var n = R();
								z((e) => D(n, e), [() => (M(Q), F(() => Q("applicationRefreshUpdateStatus")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				};
				q(i, (e) => {
					(W(d) || !W(c)) && e(a);
				}), z((e) => D(r, e), [() => (M(Q), W(d), F(() => Q(W(d) ? "applicationUpdateScheduled" : "applicationUpdateInProgress")))]), E(e, t);
			}, m = (e) => {
				var t = O(), n = H(t), r = (e) => {
					{
						let t = N(() => !!W(c));
						k(e, {
							small: !0,
							fill: !0,
							get disabled() {
								return W(t);
							},
							onClick: g,
							children: (e, t) => {
								Y();
								var n = R();
								z((e) => D(n, e), [() => (M(Q), F(() => Q("applicationApplyUpdate")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				}, i = (e) => {
					{
						let t = N(() => !!W(c));
						k(e, {
							small: !0,
							fill: !0,
							get disabled() {
								return W(t);
							},
							onClick: () => h("stageAppUpdate"),
							children: (e, t) => {
								Y();
								var n = R();
								z((e) => D(n, `${e ?? ""} ${W(s), F(() => W(s).latestVersion) ?? ""}`), [() => (M(Q), F(() => Q("sharedUpdateDependencyTool")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				}, a = (e) => {
					{
						let t = N(() => !!W(c));
						k(e, {
							small: !0,
							outline: !0,
							get disabled() {
								return W(t);
							},
							onClick: () => h("checkAppUpdate"),
							children: (e, t) => {
								Y();
								var n = R();
								z((e) => D(n, e), [() => (M(Q), F(() => Q("sharedCheckDependencyTools")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				};
				q(n, (e) => {
					W(s), F(() => W(s).status === "PendingRestart") ? e(r) : (W(s), F(() => W(s).status === "UpdateAvailable") ? e(i, 1) : e(a, -1));
				}), E(e, t);
			};
			q(f, (e) => {
				W(d), W(s), F(() => W(d) || W(s)?.status === "Applying") ? e(p) : (W(s), F(() => W(s)?.enabled) && e(m, 1));
			});
			var v = B(f, 2), y = (e) => {
				var t = Ri(), n = V(t, !0);
				z((e) => D(n, e), [() => (W(s), M(Q), F(() => W(s)?.status === "Downloading" && W(s).progress != null ? `${Q("sharedToolDownloading")} ${W(s).progress}%` : Q("sharedSettingsWorking")))]), E(e, t);
			}, b = (e) => {
				var t = Ri(), n = V(t, !0);
				z((e) => D(n, e), [() => (M(Q), F(() => Q("applicationUpToDate")))]), E(e, t);
			};
			q(v, (e) => {
				W(c) ? e(y) : (W(d), W(s), F(() => !W(d) && W(s)?.status === "UpToDate") && e(b, 1));
			});
			var x = B(v, 2), S = (e) => {
				var t = Ri();
				let n;
				var r = V(t, !0);
				z((e) => {
					n = w(t, 1, "", null, n, { "error-message": e }), D(r, (W(u), W(s), F(() => W(u) || W(s).message)));
				}, [() => !!W(u) || ["Failed", "PendingRestart"].includes(W(s)?.status)]), E(e, t);
			};
			q(x, (e) => {
				W(u), W(s), F(() => W(u) || W(s)?.message) && e(S);
			}), z((e) => {
				D(a, e), D(l, n());
			}, [() => (M(Q), F(() => Q("applicationUpdate")))]), E(e, r);
		},
		$$slots: { default: !0 }
	}), b();
}
// src/options/AdvancedSettings.svelte
var Vi = _("<label class=\"tool-settings-row svelte-mq9zdz\"><input type=\"checkbox\"/> <span class=\"svelte-mq9zdz\"> </span></label>"), Hi = _("<button type=\"button\"> </button>"), Ui = _("<span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-post-process svelte-mq9zdz\" role=\"group\"></div>", 1), Wi = _("<input class=\"shared-text-field svelte-mq9zdz\" type=\"text\" spellcheck=\"false\"/>"), Gi = _("<option> </option>"), Ki = _("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"yt-dlp-config\" class=\"svelte-mq9zdz\"> </label> <select id=\"yt-dlp-config\" class=\"shared-select-field svelte-mq9zdz\"><option> </option><!><!></select> <span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), qi = _("<p class=\"tool-settings-hint\"> </p>"), Ji = _("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-field-stack svelte-mq9zdz\"><!> <!></div> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-impersonate\" class=\"svelte-mq9zdz\">--impersonate</label> <!></div>", 1), Yi = _("<h2 class=\"svelte-mq9zdz\"> </h2> <!> <div class=\"shared-form svelte-mq9zdz\"><!> <!> <!></div>", 1), Xi = _("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"shared-concurrent-fragments\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-concurrent-fragments\" class=\"shared-select-field svelte-mq9zdz\"></select> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-limit-rate\" class=\"svelte-mq9zdz\"> </label> <!> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-file-time\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-file-time\" class=\"shared-select-field svelte-mq9zdz\"></select></div>", 1), Zi = _("<h2 class=\"svelte-mq9zdz\">Aria2</h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Qi = _("<!> <!> <!> <!> <!>", 1);
function $i(e, t) {
	r(t, !1);
	let n = A(), i = (e, t = s, n = s) => {
		var r = Vi(), i = K(r);
		g(i);
		var a = B(i, 2), o = V(a, !0);
		S(r), z((e) => {
			u(i, (M(_()), t(), F(() => _()[t()]))), i.disabled = y(), D(o, e);
		}, [() => (M(Q), n(), F(() => Q(n())))]), U("change", i, (e) => x()(t(), e.currentTarget.checked)), E(e, r);
	}, d = (e, t = s, n = s) => {
		var r = Ui(), i = H(r), o = V(i, !0), u = B(i, 2);
		T(u, 5, () => k, l, (e, n) => {
			var r = xe(() => a(W(n), 2));
			let i = () => W(r)[0], o = () => W(r)[1];
			var s = Hi();
			let l;
			var u = V(s, !0);
			z((e, n) => {
				l = w(s, 1, "button svelte-mq9zdz", null, l, { "button-active": _()[t()] === i() }), c(s, "aria-pressed", (M(_()), t(), i(), F(() => _()[t()] === i()))), s.disabled = e, D(u, n);
			}, [() => (M(y()), M(h()), t(), F(() => y() || !Object.hasOwn(h(), t()))), () => (M(Q), o(), F(() => Q(o())))]), U("click", s, () => x()(t(), i())), E(e, s);
		}), S(u), z((e) => {
			c(i, "id", "shared-" + t()), D(o, e), c(u, "aria-labelledby", "shared-" + t());
		}, [() => (M(Q), n(), F(() => Q(n())))]), E(e, r);
	}, m = (e, t = s, n = s, r = s, i = s) => {
		var a = Wi();
		g(a), z(() => {
			c(a, "id", t()), a.disabled = y(), f(a, (M(_()), n(), F(() => _()[n()]))), c(a, "aria-label", i()), c(a, "placeholder", r());
		}), U("input", a, (e) => x()(n(), e.currentTarget.value, !1)), pe("blur", a, () => C()(n())), U("keydown", a, (e) => {
			e.key === "Enter" && !e.isComposing && C()(n());
		}), E(e, a);
	}, h = o(t, "settings", 8), _ = o(t, "draft", 8), y = o(t, "busy", 8), x = o(t, "onEdit", 8), C = o(t, "onCommit", 8), O = [
		["none", "advancedFileTimeNone"],
		["use_upload_date", "advancedFileTimeUpload"],
		["use_download_time", "advancedFileTimeDownload"]
	], k = [
		["off", "advancedNone"],
		["download", "advancedDownload"],
		["embed", "advancedEmbed"]
	];
	J(() => M(h()), () => {
		Z(n, [
			"thumbnailMode",
			"subtitleMode",
			"chapterMode"
		].every((e) => Object.hasOwn(h(), e)));
	}), L(), p();
	var j = Qi(), ee = H(j);
	X(ee, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Ki(), r = H(n), a = V(r, !0), o = B(r, 2), s = K(o), c = V(s, !0), l = B(s, 2), u = K(l), d = V(u, !0);
			u.value = u.__value = "";
			var f = B(u), p = (e) => {
				var t = Gi(), n = V(t, !0), r = {};
				z((e) => {
					D(n, e), r !== (r = (M(_()), F(() => _().ytDlpConfigPath))) && (t.value = (t.__value = r) ?? "");
				}, [() => (M(_()), F(() => _().ytDlpConfigPath.split(/[\\/]/).at(-1)))]), E(e, t);
			}, m = xe(() => (M(_()), M(h()), F(() => _().ytDlpConfigPath && !h().configFiles?.some((e) => e.path === _().ytDlpConfigPath))));
			q(f, (e) => {
				W(m) && e(p);
			});
			var g = B(f);
			T(g, 1, () => (M(h()), F(() => h().configFiles ?? [])), (e) => e.path, (e, t) => {
				var n = Gi(), r = V(n, !0), i = {};
				z(() => {
					D(r, (W(t), F(() => W(t).name))), i !== (i = (W(t), F(() => W(t).path))) && (n.value = (n.__value = i) ?? "");
				}), E(e, n);
			}), S(l);
			var b;
			v(l);
			var C = B(l, 2), w = V(C, !0), O = B(C, 2);
			i(O, () => "forceAnalysis", () => "advancedForceAnalysis"), S(o), z((e, t, n, r) => {
				D(a, e), D(c, t), l.disabled = y(), D(d, n), b !== (b = (M(_()), F(() => _().ytDlpConfigPath))) && (l.value = (l.__value = b) ?? "", Se(l, b)), D(w, r);
			}, [
				() => (M(Q), F(() => Q("advancedSource"))),
				() => (M(Q), F(() => Q("advancedConfig"))),
				() => (M(Q), F(() => Q("advancedNone"))),
				() => (M(Q), F(() => Q("advancedAnalysis")))
			]), U("change", l, (e) => x()("ytDlpConfigPath", e.currentTarget.value)), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var P = B(ee, 2);
	X(P, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Ji(), r = H(n), a = V(r, !0), o = B(r, 2), s = K(o), c = V(s, !0), l = B(s, 2), u = K(l);
			i(u, () => "proxyEnabled", () => "advancedEnableProxy");
			var d = B(u, 2), f = (e) => {
				{
					let t = N(() => (M(Q), F(() => Q("sharedProxyUrl"))));
					m(e, () => "shared-proxy-url", () => "proxyUrl", () => "protocol://ip:port", () => W(t));
				}
			}, p = (e) => {
				var t = qi(), n = V(t, !0);
				z((e) => D(n, e), [() => (M(Q), F(() => Q("sharedProxyDesktopOnly")))]), E(e, t);
			};
			q(d, (e) => {
				M(_()), F(() => _().proxyUrl !== null) ? e(f) : e(p, -1);
			}), S(l);
			var h = B(l, 2), g = V(h, !0), v = B(h, 2);
			i(v, () => "noCheckCertificates", () => "advancedSkipCertificate");
			var y = B(v, 4);
			m(y, () => "shared-impersonate", () => "impersonate", () => "chrome", () => "--impersonate"), S(o), z((e, t, n) => {
				D(a, e), D(c, t), D(g, n);
			}, [
				() => (M(Q), F(() => Q("advancedNetwork"))),
				() => (M(Q), F(() => Q("advancedProxy"))),
				() => (M(Q), F(() => Q("advancedCertificate")))
			]), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var I = B(P, 2);
	X(I, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var r = Yi(), i = H(r), a = V(i, !0), o = B(i, 2), s = (e) => {
				var t = qi(), n = V(t, !0);
				z((e) => D(n, e), [() => (M(Q), F(() => Q("advancedPostProcessingHostUpdate")))]), E(e, t);
			};
			q(o, (e) => {
				W(n) || e(s);
			});
			var c = B(o, 2), l = K(c);
			d(l, () => "thumbnailMode", () => "advancedThumbnail");
			var u = B(l, 2);
			d(u, () => "subtitleMode", () => "advancedSubtitles");
			var f = B(u, 2);
			d(f, () => "chapterMode", () => "advancedChapters"), S(c), z((e) => D(a, e), [() => (M(Q), F(() => Q("advancedPostProcessing")))]), E(e, r);
		},
		$$slots: { default: !0 }
	});
	var R = B(I, 2);
	X(R, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Xi(), r = H(n), o = V(r, !0), s = B(r, 2), c = K(s), u = V(c, !0), d = B(c, 2);
			T(d, 4, () => [
				1,
				2,
				4,
				8
			], l, (e, t) => {
				var n = Gi(), r = V(n, !0), i = {};
				z(() => {
					D(r, t), i !== (i = t) && (n.value = (n.__value = i) ?? "");
				}), E(e, n);
			}), S(d);
			var f;
			v(d);
			var p = B(d, 2), h = V(p, !0), g = B(p, 2);
			i(g, () => "liveFromStart", () => "advancedLiveFromStart");
			var b = B(g, 2), C = V(b, !0), w = B(b, 2);
			{
				let e = N(() => (M(Q), F(() => Q("advancedRateLimitHint")))), t = N(() => (M(Q), F(() => Q("advancedRateLimit"))));
				m(w, () => "shared-limit-rate", () => "limitRate", () => W(e), () => W(t));
			}
			var k = B(w, 2), A = V(k, !0), j = B(k, 2);
			i(j, () => "chapterCompatibilityMode", () => "advancedChapterCompatibility");
			var ee = B(j, 2), P = V(ee, !0), I = B(ee, 2);
			T(I, 5, () => O, l, (e, t) => {
				var n = xe(() => a(W(t), 2));
				let r = () => W(n)[0], i = () => W(n)[1];
				var o = Gi(), s = V(o, !0), c = {};
				z((e) => {
					D(s, e), c !== (c = r()) && (o.value = (o.__value = c) ?? "");
				}, [() => (M(Q), i(), F(() => Q(i())))]), E(e, o);
			}), S(I);
			var L;
			v(I), S(s), z((e, t, n, r, i, a) => {
				D(o, e), D(u, t), d.disabled = y(), f !== (f = (M(_()), F(() => _().concurrentFragments))) && (d.value = (d.__value = f) ?? "", Se(d, f)), D(h, n), D(C, r), D(A, i), D(P, a), I.disabled = y(), L !== (L = (M(_()), F(() => _().fileTimeMode))) && (I.value = (I.__value = L) ?? "", Se(I, L));
			}, [
				() => (M(Q), F(() => Q("advancedDownloadControl"))),
				() => (M(Q), F(() => Q("advancedConcurrentFragments"))),
				() => (M(Q), F(() => Q("advancedLiveStreams"))),
				() => (M(Q), F(() => Q("advancedRateLimit"))),
				() => (M(Q), F(() => Q("advancedChapters"))),
				() => (M(Q), F(() => Q("advancedFileTime")))
			]), U("change", d, (e) => x()("concurrentFragments", Number(e.currentTarget.value))), U("change", I, (e) => x()("fileTimeMode", e.currentTarget.value)), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var te = B(R, 2);
	X(te, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Zi(), r = B(H(n), 2), a = K(r), o = V(a, !0), s = B(a, 2);
			i(s, () => "useAria2", () => "advancedUseAria2"), S(r), z((e) => D(o, e), [() => (M(Q), F(() => Q("advancedExternalDownloader")))]), E(e, n);
		},
		$$slots: { default: !0 }
	}), E(e, j), b();
}
ge([
	"change",
	"click",
	"input",
	"keydown"
]);
// src/options/DependencyTools.svelte
var ea = _("<span role=\"status\"> </span>"), ta = _("<span role=\"status\" class=\"error-message\"> </span>"), na = _("<button type=\"button\" class=\"button button-small button-outline\"> </button> <button type=\"button\" class=\"button button-small button-fill\"> </button>", 1), ra = _("<button type=\"button\" class=\"button button-small button-fill\"> </button>"), ia = _("<button type=\"button\" class=\"button button-small error-message\"> </button>"), aa = _("<tr><th scope=\"row\"> </th><td><span class=\"dependency-path\"> </span></td><td> </td><td><div class=\"dependency-actions\"><!> <!></div></td></tr>"), oa = _("<div class=\"dependency-toolbar\"><button type=\"button\" class=\"button button-small button-outline\"> </button> <!> <!></div> <div class=\"dependency-table-scroll\"><table class=\"dependency-table\"><thead><tr><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th></tr></thead><tbody></tbody></table></div>", 1);
function sa(e, t) {
	r(t, !1);
	let n = o(t, "tools", 24, () => []), i = o(t, "disabled", 8, !1), a = o(t, "onRows", 8), s = A(null), l = A({}), u = A({}), d = A({}), f;
	x(() => (_(), () => f?.disconnect()));
	function m(e) {
		let t = W(s)?.tool || "check";
		Z(u, {
			...W(u),
			[t]: e || Q("hostRejected")
		}), W(s)?.action === "updateDependencyTool" && Z(d, {
			...W(d),
			[t]: W(s).action
		});
	}
	function h() {
		Z(s, null), Z(l, {});
	}
	async function g(e) {
		Z(s, {
			tool: e,
			action: "selectDependencyToolPath"
		}), Z(u, {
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
			a()(t.data.dependencies);
		} catch (e) {
			m(e.message);
		} finally {
			h();
		}
	}
	function _() {
		if (f) return f;
		try {
			let e = chrome.runtime.connect({ name: "yt-dlp-gui-dependency-tools" });
			return f = e, e.onDisconnect.addListener(() => {
				let t = chrome.runtime.lastError?.message;
				f === e && (f = null, W(s) && m(t), h());
			}), e.onMessage.addListener((t) => {
				if (f === e) {
					if (!t?.ok) m(t?.message), h();
					else if (t.data?.event === "dependencyActive") Z(s, t.data.request), Z(l, t.data.steps);
					else if (t.data?.event === "dependencyProgress") {
						let e = t.data.progress;
						Z(l, {
							...W(l),
							[e.tool]: e
						});
					} else if (t.data?.event === "dependencyComplete") {
						let { tool: e, action: n } = W(s) || {};
						a()(t.data.dependencies), Z(u, {
							...W(u),
							...t.data.errors
						}), t.data.errors?.[e] && n === "updateDependencyTool" && Z(d, {
							...W(d),
							[e]: n
						}), h();
					}
				}
			}), e;
		} catch (e) {
			m(e.message), h();
		}
	}
	function v(e, t) {
		Z(s, {
			action: e,
			tool: t
		}), Z(u, t ? {
			...W(u),
			[t]: ""
		} : {}), Z(d, t ? {
			...W(d),
			[t]: ""
		} : {});
		try {
			_()?.postMessage({
				action: e,
				tool: t
			});
		} catch (e) {
			m(e.message), h();
		}
	}
	function y(e) {
		return e?.phase === "Downloading" && e.percent != null ? `${Q("sharedToolDownloading")} ${e.percent}%` : e?.phase === "Applying" ? Q("sharedToolApplying") : Q("sharedSettingsWorking");
	}
	p();
	var C = oa(), w = H(C), O = K(w), k = V(O, !0), j = B(O, 2), ee = (e) => {
		var t = ea(), n = V(t, !0);
		z((e) => D(n, e), [() => (M(Q), F(() => Q("sharedSettingsWorking")))]), E(e, t);
	};
	q(j, (e) => {
		W(s), F(() => W(s)?.action === "checkDependencyTools") && e(ee);
	});
	var N = B(j, 2), P = (e) => {
		var t = ta(), n = V(t, !0);
		z(() => {
			c(t, "title", (W(u), F(() => W(u).check))), D(n, (W(u), F(() => W(u).check)));
		}), E(e, t);
	};
	q(N, (e) => {
		W(u), F(() => W(u).check) && e(P);
	}), S(w);
	var I = B(w, 2), L = K(I), R = K(L), te = K(R), ne = K(te), re = V(ne, !0), ie = B(ne), ae = V(ie, !0), oe = B(ie), se = V(oe, !0), ce = B(oe), le = V(ce, !0);
	S(te), S(R);
	var ue = B(R);
	T(ue, 5, n, (e) => e.id, (e, t) => {
		var n = aa(), r = K(n), a = V(r, !0), o = B(r), f = K(o), p = V(f, !0);
		S(o);
		var m = B(o), h = V(m, !0), _ = B(m), b = K(_), x = K(b), C = (e) => {
			var n = ea(), r = V(n, !0);
			z((e) => D(r, e), [() => (W(l), W(t), F(() => y(W(l)[W(t).id])))]), E(e, n);
		}, w = (e) => {
			var n = na(), r = H(n), a = V(r, !0), o = B(r, 2), c = V(o, !0);
			z((e, t) => {
				r.disabled = i() || !!W(s), D(a, e), o.disabled = i() || !!W(s), D(c, t);
			}, [() => (M(Q), F(() => Q("sharedChooseDependencyPath"))), () => (M(Q), F(() => Q("sharedInstallDependencyTool")))]), U("click", r, () => g(W(t).id)), U("click", o, () => v("installDependencyTool", W(t).id)), E(e, n);
		}, T = (e) => {
			var n = ra(), r = V(n, !0);
			z((e) => {
				n.disabled = i() || !!W(s), D(r, e);
			}, [() => (M(Q), F(() => Q("sharedUpdateDependencyTool")))]), U("click", n, () => v("updateDependencyTool", W(t).id)), E(e, n);
		}, O = (e) => {
			var n = ra(), r = V(n, !0);
			z((e) => {
				n.disabled = i() || !!W(s), D(r, e);
			}, [() => (M(Q), F(() => Q("sharedReloadSettings")))]), U("click", n, () => v(W(d)[W(t).id], W(t).id)), E(e, n);
		};
		q(x, (e) => {
			W(s), W(t), F(() => W(s)?.tool === W(t).id) ? e(C) : (W(t), F(() => !W(t).available) ? e(w, 1) : (W(t), F(() => W(t).updateAvailable) ? e(T, 2) : (W(d), W(t), F(() => W(d)[W(t).id]) && e(O, 3))));
		});
		var k = B(x, 2), A = (e) => {
			var n = ia(), r = V(n, !0);
			z((e) => {
				c(n, "title", (W(u), W(t), F(() => W(u)[W(t).id]))), D(r, e);
			}, [() => (M(Q), F(() => Q("sharedToolError")))]), U("click", n, () => window.alert(W(u)[W(t).id])), E(e, n);
		};
		q(k, (e) => {
			W(u), W(t), F(() => W(u)[W(t).id]) && e(A);
		}), S(b), S(_), S(n), z((e) => {
			D(a, (W(t), F(() => W(t).name))), c(f, "title", (W(t), F(() => W(t).path || ""))), D(p, (W(t), F(() => W(t).path || "—"))), D(h, e);
		}, [() => (W(t), M(Q), F(() => W(t).available ? Q("sharedDependencyReady") : W(t).required ? Q("sharedDependencyMissing") : ""))]), E(e, n);
	}), S(ue), S(L), S(I), z((e, t, n, r, a, o) => {
		O.disabled = i() || !!W(s), D(k, e), c(L, "aria-label", t), D(re, n), D(ae, r), D(se, a), D(le, o);
	}, [
		() => (M(Q), F(() => Q("sharedCheckDependencyTools"))),
		() => (M(Q), F(() => Q("sharedDependencyTools"))),
		() => (M(Q), F(() => Q("sharedDependencyName"))),
		() => (M(Q), F(() => Q("sharedDependencyPath"))),
		() => (M(Q), F(() => Q("sharedDependencyStatus"))),
		() => (M(Q), F(() => Q("sharedDependencyAction")))
	]), U("click", O, () => v("checkDependencyTools")), E(e, C), b();
}
ge(["click"]);
// src/options/SharedSettings.svelte
var ca = _("<!> <!>", 1), la = _("<div class=\"tool-settings-heading\"> </div> <div class=\"shared-setting-path\"> </div> <!>", 1), ua = _("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"cache-mode\"/> <span> </span></label>"), da = _("<div class=\"shared-setting-path\"> </div> <!>", 1), fa = _("<div class=\"shared-setting-path\"> </div>"), pa = _("<div class=\"tool-settings-heading\"> </div> <!> <!> <p class=\"tool-settings-hint\"> </p>", 1), ma = _("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label>"), ha = _("<div class=\"tool-settings-heading\"> </div> <!>", 1), ga = _("<!> <div><!> <!> <!></div> <div><!></div> <!>", 1), _a = _("<!> <!> <!> <!> <!>", 1);
function va(e, t) {
	r(t, !1);
	let n = A(), i = o(t, "section", 8), s = A(), d = A({}), m = A({}), h = A(!1), _ = A(""), v = A(!1), y, C, w = A(!1), O = A(0), j = !1, ee = Promise.resolve(), P = [
		"ytDlpConfigPath",
		"forceAnalysis",
		"proxyEnabled",
		"proxyUrl",
		"noCheckCertificates",
		"impersonate",
		"concurrentFragments",
		"liveFromStart",
		"limitRate",
		"chapterCompatibilityMode",
		"fileTimeMode",
		"useAria2",
		"thumbnailMode",
		"subtitleMode",
		"chapterMode"
	], I = [
		"cacheMode",
		"cacheDirectory",
		"autoUpdateDependencies"
	], te = [...P, ...I], ne = [
		["yt_dlp_default", "sharedCacheDefault"],
		["windows_temp", "sharedCacheWindows"],
		["v2_cache", "sharedCacheCustom"]
	];
	x(() => (le(), () => {
		j = !0, clearTimeout(C), y?.disconnect();
	}));
	function re(e, t = {}) {
		e.downloadDirectory && e.downloadDirectory !== W(s)?.downloadDirectory && chrome.storage.local.set({ v2DownloadDirectory: e.downloadDirectory }).catch(console.warn), Z(s, e);
		let n = Object.fromEntries(te.filter((t) => t in e).map((t) => [t, e[t]]));
		Z(m, Object.fromEntries(Object.entries(n).map(([e, n]) => [e, !(e in W(m)) || n === null || W(m)[e] === W(d)[e] || W(m)[e] === t[e] ? n : W(m)[e]]))), Z(d, n);
	}
	async function ie(e, t = {}) {
		let n = await chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_NATIVE_REQUEST",
			request: {
				action: e,
				...t
			}
		});
		if (!n?.ok) throw Error(n?.message || Q("hostRejected"));
		return n.data;
	}
	function ae(e) {
		Z(_, Q("sharedSettingsFailed", { message: e.message })), Z(v, !0);
	}
	function oe() {
		if (j || y) return;
		let e = chrome.runtime.connectNative(Me);
		y = e, e.onMessage.addListener((t) => {
			if (!j) {
				if (t.ok) Z(O, W(O) + 1), Z(w, !1), re(t.data);
				else {
					if (y = void 0, e.disconnect(), !W(O) && /action is not supported/i.test(t.message || "")) {
						Z(w, !0);
						return;
					}
					ae(Error(t.message || Q("hostRejected"))), W(O) && (C = setTimeout(oe, 1500));
				}
			}
		}), e.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError;
			j || y !== e || (y = void 0, W(O) ? C = setTimeout(oe, 1500) : t && ae(t));
		}), e.postMessage({ action: "watchSharedSettings" });
	}
	function se() {
		clearTimeout(C);
		let e = y;
		y = void 0, e?.disconnect();
	}
	async function ce(e, t, n) {
		if (!W(h)) {
			Z(h, !0), Z(_, ""), Z(v, !1);
			try {
				n(await ie(e, t));
			} catch (e) {
				ae(e);
			} finally {
				Z(h, !1);
			}
		}
	}
	function le() {
		return ce("getSharedSettings", {}, (e) => {
			re(e), oe();
		});
	}
	function ue(e, t, n = !0) {
		Object.hasOwn(W(d), e) && (Z(m, {
			...W(m),
			[e]: t
		}), n && G([e]));
	}
	function de() {
		return ce("chooseSharedCacheDirectory", {}, ({ cacheDirectory: e }) => {
			e && (Z(m, {
				...W(m),
				cacheMode: "v2_cache",
				cacheDirectory: e
			}), G(["cacheMode", "cacheDirectory"]));
		});
	}
	function G(e) {
		let t = Object.fromEntries(e.map((e) => [e, W(m)[e]]));
		ee = ee.then(async () => {
			if (j) return;
			let e = Object.fromEntries(Object.entries(t).filter(([e, t]) => t !== W(d)[e]));
			if (!Object.keys(e).length) return;
			let n = W(O);
			try {
				let t = await ie("updateSharedSettings", { settings: e });
				re(n === W(O) ? {
					...t,
					protocol: t.protocol ?? W(s).protocol,
					applicationVersion: t.applicationVersion ?? W(s).applicationVersion
				} : W(s), e), Z(_, Q("sharedSettingsSaved")), Z(v, !1);
			} catch (e) {
				ae(e);
			}
		});
	}
	J(() => (M(i()), W(m), W(d)), () => {
		Z(n, (i() === "advanced" ? P : I).filter((e) => e in W(m) && W(m)[e] !== W(d)[e]));
	}), L(), p();
	var fe = _a(), pe = H(fe), me = (e) => {
		var t = ca(), n = H(t);
		Ii(n, {});
		var r = B(n, 2), i = (e) => {
			Bi(e, {
				get version() {
					return W(s), F(() => W(s).applicationVersion);
				},
				pauseWatch: se,
				resumeWatch: oe
			});
		}, a = xe(() => (W(s), F(() => W(s)?.protocol?.capabilities?.includes("application.update.v1")))), o = (e) => {
			X(e, {
				inset: !0,
				class: "tool-settings-hint",
				children: (e, t) => {
					Y();
					var n = R();
					z((e) => D(n, e), [() => (M(Q), F(() => Q("applicationUpdateUnavailable")))]), E(e, n);
				},
				$$slots: { default: !0 }
			});
		};
		q(r, (e) => {
			W(a) ? e(i) : W(s) && e(o, 1);
		}), E(e, t);
	};
	q(pe, (e) => {
		i() === "about" && e(me);
	});
	var he = B(pe, 2), ge = (e) => {
		var t = ga(), r = H(t), o = (e) => {
			$i(e, {
				get settings() {
					return W(s);
				},
				get draft() {
					return W(m);
				},
				get busy() {
					return W(h);
				},
				onEdit: ue,
				onCommit: (e) => G([e])
			});
		};
		q(r, (e) => {
			i() === "advanced" && e(o);
		});
		var d = B(r, 2), p = K(d);
		X(p, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = la(), r = H(n), i = V(r, !0), a = B(r, 2), o = V(a, !0), c = B(a, 2);
				k(c, {
					small: !0,
					outline: !0,
					get disabled() {
						return W(h);
					},
					onClick: () => {
						let e = W(O);
						return ce("chooseDirectory", {}, ({ directory: t }) => {
							t && e === W(O) && Z(s, {
								...W(s),
								downloadDirectory: t
							});
						});
					},
					children: (e, t) => {
						Y();
						var n = R();
						z((e) => D(n, e), [() => (M(Q), F(() => Q("sharedChooseFolder")))]), E(e, n);
					},
					$$slots: { default: !0 }
				}), z((e) => {
					D(i, e), D(o, (W(s), F(() => W(s).downloadDirectory)));
				}, [() => (M(Q), F(() => Q("sharedDownloadDirectory")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var _ = B(p, 2);
		X(_, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = pa(), r = H(n), i = V(r, !0), o = B(r, 2);
				T(o, 1, () => ne, l, (e, t) => {
					var n = xe(() => a(W(t), 2));
					let r = () => W(n)[0], i = () => W(n)[1];
					var o = ua(), c = K(o);
					g(c);
					var l = B(c, 2), d = V(l, !0);
					S(o), z((e) => {
						f(c, r()), u(c, (W(m), r(), F(() => W(m).cacheMode === r()))), c.disabled = W(h), D(d, e);
					}, [() => (M(Q), i(), F(() => Q(i())))]), U("click", c, (e) => {
						r() === "v2_cache" && W(m).cacheDirectory === W(s).cacheDefaultDirectory && (e.preventDefault(), de());
					}), U("change", c, () => ue("cacheMode", r())), E(e, o);
				});
				var c = B(o, 2), d = (e) => {
					var t = da(), n = H(t), r = V(n, !0), i = B(n, 2);
					k(i, {
						small: !0,
						outline: !0,
						get disabled() {
							return W(h);
						},
						onClick: de,
						children: (e, t) => {
							Y();
							var n = R();
							z((e) => D(n, e), [() => (M(Q), F(() => Q("sharedChooseFolder")))]), E(e, n);
						},
						$$slots: { default: !0 }
					}), z(() => D(r, (W(m), F(() => W(m).cacheDirectory)))), E(e, t);
				}, p = (e) => {
					var t = fa(), n = V(t, !0);
					z(() => D(n, (W(s), F(() => W(s).cacheDefaultDirectory)))), E(e, t);
				}, _ = (e) => {
					var t = fa(), n = V(t, !0);
					z(() => D(n, (W(s), F(() => W(s).cacheWindowsDirectory)))), E(e, t);
				};
				q(c, (e) => {
					W(m), F(() => W(m).cacheMode === "v2_cache") ? e(d) : (W(m), W(s), F(() => W(m).cacheMode === "yt_dlp_default" && W(s).cacheDefaultDirectory) ? e(p, 1) : (W(m), W(s), F(() => W(m).cacheMode === "windows_temp" && W(s).cacheWindowsDirectory) && e(_, 2)));
				});
				var v = B(c, 2), y = V(v, !0);
				z((e, t) => {
					D(i, e), D(y, t);
				}, [() => (M(Q), F(() => Q("sharedCache"))), () => (M(Q), F(() => Q("sharedCacheRestartHint")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var y = B(_, 2);
		X(y, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = ma(), r = K(n);
				g(r);
				var i = B(r, 2), a = V(i, !0);
				S(n), z((e) => {
					u(r, (W(m), F(() => W(m).autoUpdateDependencies))), r.disabled = W(h), D(a, e);
				}, [() => (M(Q), F(() => Q("sharedAutoUpdateDependencies")))]), U("change", r, (e) => ue("autoUpdateDependencies", e.currentTarget.checked)), E(e, n);
			},
			$$slots: { default: !0 }
		}), S(d);
		var b = B(d, 2), x = K(b);
		X(x, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = ha(), r = H(n), i = V(r, !0);
				sa(B(r, 2), {
					get tools() {
						return W(s), F(() => W(s).dependencies);
					},
					get disabled() {
						return W(h);
					},
					onRows: (e) => Z(s, {
						...W(s),
						dependencies: e
					})
				}), z((e) => D(i, e), [() => (M(Q), F(() => Q("sharedDependencyTools")))]), E(e, n);
			},
			$$slots: { default: !0 }
		}), S(b);
		var C = B(b, 2), w = (e) => {
			X(e, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					k(e, {
						small: !0,
						fill: !0,
						get disabled() {
							return W(h);
						},
						onClick: () => G(W(n)),
						children: (e, t) => {
							Y();
							var n = R();
							z((e) => D(n, e), [() => (M(Q), F(() => Q("save")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		};
		q(C, (e) => {
			W(v), W(n), M(i()), F(() => W(v) && W(n).length && (i() === "advanced" || i() === "options")) && e(w);
		}), z(() => {
			c(d, "hidden", i() !== "options"), c(b, "hidden", i() !== "about");
		}), E(e, t);
	}, _e = (e) => {
		X(e, {
			inset: !0,
			children: (e, t) => {
				k(e, {
					small: !0,
					outline: !0,
					onClick: le,
					children: (e, t) => {
						Y();
						var n = R();
						z((e) => D(n, e), [() => (M(Q), F(() => Q("sharedReloadSettings")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			},
			$$slots: { default: !0 }
		});
	};
	q(he, (e) => {
		W(s) ? e(ge) : W(h) || e(_e, 1);
	});
	var ve = B(he, 2), ye = (e) => {
		X(e, {
			inset: !0,
			role: "status",
			children: (e, t) => {
				Y();
				var n = R();
				z((e) => D(n, e), [() => (M(Q), F(() => Q("sharedSettingsWorking")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	q(ve, (e) => {
		W(h) && e(ye);
	});
	var be = B(ve, 2), Se = (e) => {
		X(e, {
			inset: !0,
			class: "tool-settings-hint",
			children: (e, t) => {
				Y();
				var n = R();
				z((e) => D(n, e), [() => (M(Q), F(() => Q("sharedSettingsWatchUnavailable")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	q(be, (e) => {
		W(w) && e(Se);
	});
	var Ce = B(be, 2), we = (e) => {
		{
			let t = N(() => W(v) ? "error-message" : "");
			X(e, {
				inset: !0,
				role: "status",
				get class() {
					return W(t);
				},
				children: (e, t) => {
					Y();
					var n = R();
					z(() => D(n, W(_))), E(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	};
	q(Ce, (e) => {
		W(_) && e(we);
	}), E(e, fe), b();
}
ge(["click", "change"]);
// src/options/SettingsPage.svelte
var ya = _("<button type=\"button\"> </button>"), ba = _("<div><!></div>"), xa = _("<!> <div class=\"options-content\"><!> <!> <div><!></div></div>", 1);
function Sa(e, t) {
	r(t, !1);
	let n = A(location.hash === "#about" ? "about" : "extension"), i = A(W(n) !== "extension"), o = [
		["extension", "extensionOptionsTab"],
		["advanced", "advancedOptionsTab"],
		["options", "generalOptionsTab"],
		["about", "aboutOptionsTab"]
	];
	x(() => {
		document.title = `${Q("settings")} · yt-dlp-gui`;
	});
	function s(e) {
		Z(n, e), e !== "extension" && Z(i, !0);
	}
	p(), P(e, {
		name: "settings",
		class: "options-page",
		children: (e, t) => {
			var r = xa(), u = H(r);
			{
				let e = N(() => Q("settings"));
				se(u, { get title() {
					return W(e);
				} });
			}
			var d = B(u, 2), f = K(d);
			X(f, {
				inset: !0,
				children: (e, t) => {
					me(e, {
						strong: !0,
						children: (e, t) => {
							var r = O(), i = H(r);
							T(i, 1, () => o, l, (e, t) => {
								var r = xe(() => a(W(t), 2));
								let i = () => W(r)[0], o = () => W(r)[1];
								var l = ya();
								let u;
								var d = V(l, !0);
								z((e) => {
									u = w(l, 1, "button", null, u, { "button-active": W(n) === i() }), c(l, "aria-pressed", W(n) === i()), D(d, e);
								}, [() => Q(o())]), U("click", l, () => s(i())), E(e, l);
							}), E(e, r);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var p = B(f, 2), m = (e) => {
				var t = ba();
				va(K(t), { get section() {
					return W(n);
				} }), S(t), z(() => c(t, "hidden", W(n) === "extension")), E(e, t);
			};
			q(p, (e) => {
				W(i) && e(m);
			});
			var h = B(p, 2);
			ji(K(h), {}), S(h), S(d), z(() => c(h, "hidden", W(n) !== "extension")), E(e, r);
		},
		$$slots: { default: !0 }
	}), b();
}
ge(["click"]);
// src/popup/App.svelte
function Ca(e, t) {
	r(t, !1);
	let n = o(t, "navigation", 28, () => ({
		key: null,
		route: "/"
	})), a = o(t, "options", 8, !1), s = matchMedia("(prefers-color-scheme: dark)"), c = A(s.matches), l = {
		name: "yt-dlp-gui",
		id: "me.kannagi.ytdlpgui.extension",
		theme: "md",
		touch: he,
		routes: a() ? [{
			path: "/",
			component: Sa
		}] : gi,
		smartSelect: {
			openIn: "page",
			closeOnSelect: !0,
			scrollToSelectedItem: !0,
			searchbar: !1
		}
	};
	x(() => {
		let e = (e) => {
			Z(c, e.matches);
		};
		if (s.addEventListener("change", e), a()) return $.initOptions(), () => {
			s.removeEventListener("change", e), $.destroy();
		};
		let t = !1, r = null, i = 0, o = $.subscribe((e) => {
			e.pageResetRevision !== i && (i = e.pageResetRevision, n(n().route = "/", !0), r && r.currentRoute?.url !== "/" && r.back("/", {
				force: !0,
				animate: !1
			}));
		}), l = (e) => {
			t || et(chrome.storage.session, n(), e?.url).catch(() => {});
		};
		return y((e) => {
			t || (r = e.views.main?.router, r && (n().route !== "/" && r.navigate(n().route, { animate: !1 }), r.on("routeChange", l)));
		}), $.init(), () => {
			s.removeEventListener("change", e), t = !0, o(), r?.off("routeChange", l), $.destroy();
		};
	}), p(), ee(e, i(() => l, {
		get dark() {
			return W(c);
		},
		children: (e, t) => {
			be(e, {
				main: !0,
				url: "/",
				class: "popup-view"
			});
		},
		$$slots: { default: !0 }
	})), b();
}
n.use(j), Pe();
var wa = document.getElementById("app");
if (wa.hasAttribute("data-options")) d(Ca, {
	target: wa,
	props: { options: !0 }
});
else {
	let e = qe(wa), t = await $e(chrome.tabs, chrome.storage.session, (e, t) => chrome.runtime.sendMessage({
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
	d(Ca, {
		target: wa,
		props: { navigation: t }
	}), window.addEventListener("unload", e, { once: !0 });
}
