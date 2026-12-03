import { $ as e, A as t, B as n, C as r, Ct as i, D as a, Dt as o, E as s, Et as c, F as l, G as u, H as d, I as f, J as p, K as m, L as h, M as g, N as _, O as v, Ot as y, P as b, Q as x, R as S, S as C, St as w, T, Tt as E, W as D, X as O, Y as k, Z as A, _ as j, _t as M, a as ee, at as N, b as P, bt as F, c as I, d as te, dt as L, et as ne, f as re, ft as ie, g as ae, gt as R, h as oe, ht as z, it as se, j as B, k as ce, l as le, lt as V, m as ue, mt as H, n as de, nt as fe, o as pe, ot as U, p as W, pt as G, r as me, rt as K, s as he, st as q, t as ge, tt as J, u as _e, ut as ve, v as ye, vt as Y, wt as be, x as xe, xt as X, y as Z, yt as Se, z as Ce } from "./chunks/framework7-interaction-policy-DrnCzUEB.js";
import { c as we, d as Te, f as Ee, l as De, m as Oe, o as ke, p as Ae, r as je, s as Me, t as Ne } from "./chunks/native-host-CVQsrFlC.js";
import { t as Pe } from "./chunks/url-validation-DHR7gj0j.js";
import { n as Q, t as Fe } from "./chunks/i18n-CPKiUbhi.js";
import { t as Ie } from "./chunks/site-permission-request-Bs_ZK7_e.js";
// src/popup/popup-host.js
var Le = 480, Re = 25, ze = 600;
function Be(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t : 0;
}
function Ve(e) {
	return Math.max(Re, Math.min(ze, Math.ceil(e)));
}
function He(e) {
	return e.querySelector(".page-current") || e.querySelector(".page");
}
function Ue(e) {
	return e?.querySelector(":scope > .page-content") || null;
}
function We(e) {
	return e?.dataset.name || "";
}
function Ge(e) {
	return [
		"format-grid",
		"smart-select-page",
		"time-range",
		"chapter-range",
		"gallery-format"
	].includes(We(e));
}
function Ke(e) {
	let t = e.getBoundingClientRect(), n = getComputedStyle(e), r = Be(n.paddingTop), i = Be(n.paddingBottom), a = r;
	for (let n of e.children) {
		if (!n.getClientRects().length) continue;
		let r = n.getBoundingClientRect(), i = getComputedStyle(n), o = r.bottom - t.top + e.scrollTop;
		a = Math.max(a, o + Be(i.marginBottom));
	}
	return Ve(a + i);
}
function qe(e, t) {
	let n = `${Ve(e)}px`;
	document.documentElement.style.height = n, document.body.style.height = n, t.style.height = n;
}
function Je(e) {
	if (!e) return () => {};
	document.documentElement.style.width = `${Le}px`, document.body.style.width = `${Le}px`, e.style.width = `${Le}px`, qe(Re, e);
	let t = 0, n = !1, r = null, i = () => {
		if (t = 0, n) return;
		let i = He(e), a = Ue(i);
		if (!a) return;
		let o = We(i);
		o === "detail" || o === "gallery-detail" ? (r = Ke(a), qe(r, e)) : r != null && Ge(i) ? qe(r, e) : (r = null, qe(Ke(a), e));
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
var Ye = "popupRoute", Xe = /^\/gallery\/(0|[1-9]\d*)\/(?:format\/)?$/, Ze = /^\/item\/(0|[1-9]\d*)\/(?:format\/(video|audio)\/|time-range\/|chapter-range\/)?$/;
function Qe(e) {
	return e === "/" || typeof e == "string" && (Ze.test(e) || Xe.test(e)) ? e : "/";
}
function $e(e, t) {
	return `${Ye}:tab:${e}:${Oe(t)}`;
}
async function et(e, t, n = async () => {}) {
	let [r] = await e.query({
		active: !0,
		currentWindow: !0
	}), i = Number.isInteger(r?.id) ? r.id : null, a = Oe(r?.url || "");
	if (i === null || !a) return {
		key: null,
		route: "/"
	};
	await n(i, a);
	let o = $e(i, a);
	return r.status === "loading" ? {
		key: o,
		route: "/"
	} : {
		key: o,
		route: Qe((await t.get(o))[o]?.route)
	};
}
function tt(e, t, n) {
	return !t?.key || Qe(n) !== n ? Promise.resolve() : e.set({ [t.key]: { route: Qe(n) } });
}
// ../assets/site-icons/catalog.json
var nt = [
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
function rt(e) {
	let t;
	try {
		let n = new URL(e);
		if (!["http:", "https:"].includes(n.protocol)) return "";
		t = n.hostname.toLowerCase();
	} catch {
		return "";
	}
	let n = nt.find((e) => e.hosts.some((e) => t === e || t.endsWith(`.${e}`)));
	return n ? `resources/site-icons/${n.file}` : "";
}
// src/shared/gallery-download-mode.js
var it = "galleryDownloadMode", at = Object.freeze(["browser-files", "v2-direct"]);
function ot(e) {
	return e === "v2-zip" ? "v2-direct" : at.includes(e) ? e : "browser-files";
}
function st(e) {
	return ot(e) === "v2-direct" ? "galleryModeV2Direct" : "galleryModeBrowserFiles";
}
function ct(e) {
	return ot(e) === "browser-files";
}
function lt(e) {
	return [...new Set(e.flatMap((e) => e.media || []).map((e) => {
		let t = new URL(e.url);
		if (!["http:", "https:"].includes(t.protocol) || t.username || t.password) throw Error("Invalid media download URL.");
		return `${t.origin}/*`;
	}))];
}
function ut(e, t) {
	return e.filter((e) => e.downloadUrl).map((e) => ({
		action: "download",
		backend: "g",
		url: e.downloadUrl,
		archiveMode: "files",
		title: e.title,
		sourcePageUrl: t.sourceUrl,
		...e.sourceScope === "timeline" ? { timelineRange: Me(e, t) } : {},
		sourceTabId: t.sourceTabId,
		sourceItemIndex: e.index
	}));
}
// src/shared/analysis-backend-routing.js
function dt(e) {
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
function ft(e, t) {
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
function pt(e, t, n) {
	if (!["y", "g"].includes(t) || !n || !Array.isArray(n.items)) return !1;
	let r = e.analysisByBackend?.[t];
	if (!r) return !0;
	let i = Number(r.startedAt || 0), a = Number(n.startedAt || 0);
	return i && a && i !== a ? a > i : !(!r.analyzing && n.analyzing && i === a);
}
function mt(e, t, n) {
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
function ht(e) {
	let t = Number(e);
	return Number.isSafeInteger(t) && t >= 0 ? t : null;
}
function gt(e = {}) {
	let t = ht(e.rangeStartSeconds), n = ht(e.rangeEndSeconds);
	return t !== null && n !== null && n > t ? {
		startSeconds: t,
		endSeconds: n
	} : null;
}
function _t(e) {
	let t = String(e || "").trim();
	if (!t) return null;
	let n = t.split(":");
	if (n.length < 1 || n.length > 3 || n.some((e) => !/^\d+$/.test(e))) return null;
	let r = n.map(Number);
	return r.some((e) => !Number.isSafeInteger(e)) || n.length >= 2 && r.at(-1) >= 60 || n.length === 3 && r[1] >= 60 ? null : n.length === 1 ? r[0] : n.length === 2 ? r[0] * 60 + r[1] : r[0] * 3600 + r[1] * 60 + r[2];
}
function vt(e) {
	let t = ht(e) || 0;
	return [
		Math.floor(t / 3600),
		Math.floor(t % 3600 / 60),
		t % 60
	].map((e) => String(e).padStart(2, "0")).join(":");
}
// src/shared/download-chapter-range.js
function yt(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters.length : 0;
	return !Array.isArray(t.chapterIndices) || n === 0 ? [] : [...new Set(t.chapterIndices)].filter((e) => Number.isSafeInteger(e) && e >= 0 && e < n).sort((e, t) => e - t);
}
function bt(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters : [], r = yt(e, t), i = [];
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
function xt(e) {
	let t = String(e.resolution || "").match(/(\d+)\s*x\s*(\d+)/i);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function St(e, t) {
	let n = Number(e[t]);
	return Number.isFinite(n) ? n : 0;
}
function Ct(e, t) {
	return xt(t) - xt(e) || St(t, "fps") - St(e, "fps") || St(t, "bitrate") - St(e, "bitrate") || St(t, "filesize") - St(e, "filesize");
}
function wt(e, t) {
	return St(t, "bitrate") - St(e, "bitrate") || St(t, "sampleRate") - St(e, "sampleRate") || St(t, "filesize") - St(e, "filesize");
}
function Tt(e, t) {
	let n = e.formats || [];
	if (t === "audio") {
		let e = n.filter((e) => e.kind === "audio" && kt(e)), t = n.filter((e) => e.kind === "muxed" && kt(e));
		return (e.length ? e : t).slice().sort(wt);
	}
	return n.filter((e) => e.kind === "video" || e.kind === "muxed").slice().sort(Ct);
}
function Et(e, t) {
	let n = Tt(e, t), r = t === "audio" ? e.defaultAudio : e.defaultVideo;
	return n.some((e) => e.id === r) ? r : n.at(0)?.id || "";
}
function Dt(e) {
	return ["video", "audio"].filter((t) => Tt(e, t).length > 0);
}
function Ot(e) {
	return (e.subtitles || []).filter((e) => e.language?.toLowerCase() !== "live_chat");
}
function kt(e) {
	return At(e) === "present";
}
function At(e) {
	if ([
		"present",
		"absent",
		"unknown"
	].includes(e.audioPresence)) return e.audioPresence;
	let t = String(e.audioCodec || (e.kind === "audio" ? e.codec : "")).trim().toLowerCase();
	return t && t !== "none" || Number(e.sampleRate) > 0 ? "present" : e.kind === "video" ? "unknown" : "absent";
}
function jt(e) {
	let t = (e.formats || []).map(At);
	return t.includes("present") ? "present" : t.includes("unknown") ? "unknown" : "absent";
}
function Mt(e, t, n) {
	return e === "video" ? n?.kind !== "muxed" && t.length > 0 : t.length !== 1 || t[0].kind !== "muxed";
}
function Nt(e, t) {
	let n = String(e || "").trim().toLowerCase();
	return t.some((e) => n.startsWith(e));
}
function Pt(e) {
	return [...new Set(e.filter(Boolean))];
}
function Ft(e) {
	let t = e?.audioCodec || e?.codec;
	return Nt(t, ["mp4a", "aac"]) ? "m4a" : Nt(t, ["opus"]) ? "opus" : Nt(t, ["vorbis"]) ? "vorbis" : Nt(t, ["mp3"]) ? "mp3" : [
		"m4a",
		"opus",
		"aac",
		"mp3",
		"flac",
		"vorbis",
		"alac"
	].includes(e?.audioExt || e?.ext) ? e.audioExt || e.ext : "m4a";
}
function It(e, t) {
	let n = e.formats || [];
	if (t.contentKind === "audio") return Pt([
		Ft(n.find((e) => e.id === t.audioFormatId)),
		"mp3",
		"m4a",
		"flac",
		"opus",
		"aac",
		"vorbis",
		"alac"
	]);
	let r = n.find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : n.find((e) => e.id === t.audioFormatId), a = [];
	return Nt(r?.codec, [
		"h264",
		"h.264",
		"avc",
		"hevc",
		"h265",
		"h.265",
		"av1",
		"av01"
	]) && Nt(i?.audioCodec || i?.codec, [
		"aac",
		"mp4a",
		"mp3"
	]) && a.push("mp4"), Nt(r?.codec, [
		"vp8",
		"vp9",
		"vp09",
		"av1",
		"av01"
	]) && Nt(i?.audioCodec || i?.codec, ["opus", "vorbis"]) && a.push("webm"), r?.kind === "muxed" && [
		"mp4",
		"webm",
		"mkv"
	].includes(r.ext) && a.unshift(r.ext), !i && [
		"mp4",
		"webm",
		"mkv"
	].includes(r?.ext) && a.unshift(r.ext), Pt([...a, "mkv"]);
}
function Lt(e, t) {
	return t.outputFormat ? t.outputFormat : It(e, t).at(0) || (t.contentKind === "audio" ? "m4a" : "mkv");
}
function Rt(e, t) {
	let n = {
		contentKind: t,
		videoFormatId: t === "video" ? Et(e, "video") : "",
		audioFormatId: Et(e, "audio"),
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
	return n.outputFormat = Lt(e, n), n;
}
function zt(e, t = "unknown") {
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
function Bt(e, t) {
	let n = t.contentKind === "audio", r = e.formats || [], i = n ? null : r.find((e) => e.id === t.videoFormatId), a = r.find((e) => e.id === t.audioFormatId);
	if (n && !a) throw Error(Q("selectAudioFormat"));
	if (!n && !i) throw Error(Q("selectVideoFormat"));
	let o = r.some((e) => e.kind === "audio" && kt(e));
	if (!n && i.kind === "video" && o && (!a || a.kind !== "audio")) throw Error(Q("selectMergeAudioFormat"));
	let s = !n && i.kind === "muxed", c = gt(t), l = bt(e, t), u = [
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
		outputFormat: t.outputFormat || Lt(e, t),
		playlistScope: "current"
	};
}
// src/shared/page-snapshot.js
function Vt(e = document, t = location.href) {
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
	let C = x ? n(b.querySelector("ytd-watch-metadata h1, #title h1")?.textContent) : "", w = b ? x ? b.querySelector("video") : null : e.querySelector("video"), T = w || e.querySelector("audio"), E = s("meta[property=\"og:type\"]").toLowerCase(), D = (Array.isArray(f?.["@type"]) ? f["@type"] : [f?.["@type"]]).map((e) => String(e || "").toLowerCase()), O = _ > 0 || E.includes("video") || D.includes("videoobject"), k = v > 0 || E.includes("audio") || D.includes("audioobject"), A = O && k ? "mixed" : O ? "video" : k ? "audio" : "", j = [...e.querySelectorAll("main video, [role=\"main\"] video, article video")].filter((e) => !e.closest?.("aside, nav, footer, header, [aria-hidden=\"true\"]")), M = x ? w : o && j.length === 1 ? j[0] : o && _ === 1 && (f || E.includes("video")) ? w : null, ee = /^https?:\/\/(?:www\.)?instagram\.com\//i.test(t) && /^https?:\/\/[^/]+\/(?:p|reels?|tv)\/[^/?#]+/i.test(t), N = e.querySelector("[role=\"dialog\"]") || e, P = ee && N.querySelectorAll("article").length <= 1 ? [...N.querySelectorAll("article img, main img, [role=\"main\"] img")].filter((e) => e.complete && e.naturalWidth >= 160 && e.naturalHeight >= 160).map((e) => l(e.currentSrc || e.src)).filter(Boolean).slice(0, 4) : [], F = r("meta[property=\"og:url\"]"), I = F ? i(F) === i(t) : o, te = r("meta[name=\"twitter:url\"]"), L = te ? i(te) === i(t) : I, ne = [
		...I ? [r("meta[property=\"og:image:secure_url\"]"), r("meta[property=\"og:image\"]")] : [],
		...L ? [r("meta[name=\"twitter:image\"]")] : [],
		...o ? [s("meta[itemprop=\"thumbnailUrl\"]"), e.querySelector("link[rel=\"image_src\"]")?.href] : []
	].map(l).filter(Boolean), re = f?.thumbnailUrl || f?.image, ie = [...new Set([
		...(Array.isArray(re) ? re : [re]).slice(0, 8).map(l),
		...p,
		...ne
	].filter(Boolean))], ae = [...new Set([
		...P,
		...ie,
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
		ae = [...new Set(t.map(l).filter(Boolean))].filter((e) => {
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
		thumbnailUrl: ae[0] || "",
		thumbnailCandidates: ae,
		thumbnailMetadataCandidates: ie,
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
function Ht() {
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
function Ut(e) {
	try {
		let t = new URL(e);
		if (!/(^|\.)youtube\.com$/i.test(t.hostname)) return "";
		let n = t.pathname === "/watch" ? t.searchParams.get("v") : t.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
		return /^[\w-]{11}$/.test(n || "") ? n : "";
	} catch {
		return "";
	}
}
function Wt(e) {
	let t = Ut(e?.url);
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
function Gt(e, t) {
	let n = Ut(e?.url);
	if (!n || n !== t?.videoId || n !== Ut(t?.url)) return e;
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
function Kt(e = document, t = location.href) {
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
function qt(e) {
	try {
		let t = new URL(e);
		return /(^|\.)(?:x|twitter)\.com$/i.test(t.hostname) && t.pathname.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/)?.[1] || "";
	} catch {
		return "";
	}
}
function Jt(e, t) {
	let n = qt(e?.url);
	if (!n) return e;
	let r = t?.postId === n && qt(t?.url) === n && Array.isArray(t.thumbnailCandidates) ? [...new Set(t.thumbnailCandidates.slice(0, 8).filter((e) => {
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
function Yt(e) {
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
function Xt(e = document, t = location.href) {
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
function Zt(e, t) {
	let n = Yt(e?.url);
	if (!n) return e;
	let r = t?.profileHandle === n && Yt(t?.url) === n, i = [.../* @__PURE__ */ new Set([...e.thumbnailMetadataCandidates || [], ...r && Array.isArray(t.thumbnailCandidates) ? t.thumbnailCandidates : []])].slice(0, 20).filter((e) => {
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
function Qt(e) {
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
async function $t(e) {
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
		let e = await t(Vt);
		if (!(e?.schemaVersion >= 1 && e.schemaVersion <= 3)) return null;
		let n = e;
		if (qt(e.url)) {
			let r = null;
			try {
				r = await t(Kt);
			} catch {}
			n = Jt(e, r);
		} else if (Yt(e.url)) {
			let r = null;
			try {
				r = await t(Xt);
			} catch {}
			n = Zt(e, r);
		} else if (Ut(e.url)) {
			let r = null;
			try {
				r = await t(Ht, "MAIN");
			} catch {}
			n = Wt(Gt(e, r));
		}
		return Qt(n);
	} catch {
		return null;
	}
}
// src/popup/popup-page-source.js
function en({ captureSnapshot: e, onPage: t, onSnapshot: n, onError: r }) {
	let i = 0, a = !1, o = null, s, c, l = (e, t) => e?.id === t?.id && Oe(e?.url) === Oe(t?.url);
	async function u(t, r) {
		let o = await e(t.id);
		if (a || r !== i) return;
		let s = await chrome.tabs.get(t.id);
		a || r !== i || (l(t, s) ? o?.url && Oe(o.url) !== Oe(s.url) || n(s, o) : await d(s));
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
function tn(e) {
	let t = (e.analysisByBackend.y?.items || []).map((e, t) => ({
		backend: "y",
		index: t,
		key: `y:${t}`,
		item: e
	})), n = Ae(e.analysisByBackend.g?.items || [], e.sourceUrl).map((e, t) => ({
		backend: "g",
		index: t,
		key: `g:${e.key}`,
		item: e
	}));
	return [...t, ...n];
}
function nn(e, t, n = tn(e).length) {
	if (n === 1) return !0;
	let r = e.selectionsByBackend[t.backend];
	return t.backend === "y" ? r.has(t.index) : t.item.sourceItemIndices.every((e) => r.has(e));
}
function rn(e) {
	let t = tn(e);
	return t.filter((n) => nn(e, n, t.length));
}
function an(e, t) {
	return ot(e.galleryModes[t.key] ?? e.galleryDownloadMode);
}
function on(e) {
	let t = rn(e);
	return {
		selected: t,
		browserOnly: t.length > 0 && t.every((t) => t.backend === "g" && ct(an(e, t.item))),
		disabled: !t.length || e.busy || e.analysisRunning || e.downloadRunning || t.some((t) => t.backend === "g" && !ct(an(e, t.item)) && !t.item.downloadUrl)
	};
}
// src/shared/analysis-tool-preferences.js
var sn = "analysisToolPreferences", cn = "analysisToolDetection";
function ln(e) {
	return {
		y: e?.y !== !1,
		g: e?.g !== !1
	};
}
function un(e) {
	let t = ln(e);
	return ["y", "g"].filter((e) => t[e]);
}
function dn(e, t = Date.now()) {
	return {
		y: typeof e?.ytDlpAvailable == "boolean" ? e.ytDlpAvailable : null,
		g: typeof e?.galleryDlAvailable == "boolean" ? e.galleryDlAvailable : null,
		checkedAt: t
	};
}
function fn(e) {
	return {
		y: e.y !== !1,
		g: e.g !== !1
	};
}
// src/options/options-source.js
var pn = "optionsSource";
async function mn(e, t) {
	let n = null;
	if (Number.isInteger(e)) try {
		n = {
			tabId: e,
			origin: new URL(Pe(t)).origin
		};
	} catch {}
	await chrome.storage.session.set({ [pn]: n }), await chrome.runtime.openOptionsPage();
}
async function hn() {
	let e = (await chrome.storage.session.get(pn))[pn];
	return e !== void 0 && await chrome.storage.session.remove(pn), e;
}
async function gn(e) {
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
var _n = "YT_DLP_GUI_ANALYSIS_EVENT";
function vn() {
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
		analysisTools: ln(),
		toolDetection: null,
		toolDetectionRunning: !1,
		toolPreferenceSaving: !1,
		toolSettingsMessage: "",
		toolSettingsError: !1
	};
}
function yn(e) {
	return Math.max(1, Math.min(100, Math.round(Number(e) || 32)));
}
function bn(e, t = "off") {
	return [
		"off",
		"download",
		"embed"
	].includes(e) ? e : t;
}
function xn(e, t = "off") {
	return [
		"off",
		"download",
		"embed"
	].includes(e.chapterMode) ? e.chapterMode : e.chapters === "split" ? "download" : e.chapters === "full" ? "off" : bn(t);
}
function Sn(e) {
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
function Cn() {
	let e = g(vn()), t, n = chrome.runtime.getURL("resources/extractor-index.json"), r = 0, i = 0, a = "", o = !1, s = (t) => e.update((e) => ({
		...e,
		...t
	})), c = en({
		captureSnapshot: $t,
		onPage(t, n, r) {
			if (s({
				sourceTabId: t.id,
				sourceUrl: t.url || ""
			}), !n) return;
			let i = B(e);
			s({
				pageResetRevision: i.pageResetRevision + +!!r,
				sourcePageSnapshot: null,
				sourcePageTitle: "",
				sourceSiteIconUrl: chrome.runtime.getURL(rt(t.url || "") || "resources/site-icons/Web.svg"),
				analysisRunning: !1,
				busy: !i.analysisRunning && i.busy,
				messageText: "",
				messageError: !1,
				helpUrl: ""
			}), D(t.url || "").catch((n) => {
				!o && B(e).sourceUrl === (t.url || "") && u(n.message, !0);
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
	}), d = (t, n = "", r = B(e)) => {
		let i = String(t || "").trim(), a = i.toLowerCase(), o = "";
		try {
			o = new URL(r.sourceUrl).hostname.toLowerCase().replace(/^www\./, "");
		} catch {}
		let s = r.sourcePageSnapshot, c = !!(s?.mediaKind || Number(s?.mediaElementCount)), l = a.includes("no media found"), d = (o === "reddit.com" || o.endsWith(".reddit.com")) && !!s && !c && a.includes("[generic]") && a.includes("http error 403") && a.includes("blocked"), f = l || d;
		u(f ? Q("noDownloadableMedia") : Q("analysisFailed", { message: i }), !f, f ? "" : n);
	}, f = (t, n = B(e)) => `${t}:tab:${n.sourceTabId}:${n.analysisStorageScope ?? n.playlistScope}:${Oe(n.sourceUrl)}`;
	function p(e, t) {
		return !!(t && (e.subtitles || []).find((e) => e.language === t)?.automatic);
	}
	function m(t, n = {}) {
		let r = n.contentKind === "audio" && Tt(t, "audio").length ? "audio" : "video", i = Rt(t, r), a = yt(t, n), o = a.length ? null : gt(n), s = bn(n.thumbnailMode ?? B(e).analysis?.thumbnailMode), c = r === "video" && n.subtitleLanguage || "", l = c ? bn(n.subtitleMode, n.subtitleLanguage ? "download" : "off") : "off", u = !o && a.length === 0 && t.chapterCount > 0 ? xn(n, B(e).analysis?.chapterMode) : "off", d = n.outputFormat || i.outputFormat;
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
			thumbnailMode: s,
			outputFormat: s === "embed" && d === "webm" ? "mkv" : d
		};
	}
	function h(t, n) {
		let r = B(e), i = r.analysis?.items?.[t];
		if (!i) return null;
		let a = r.choices[t] || {}, o = yt(i, a), s = o.length ? null : gt(a), c = Dt(i), l = n && c.includes(n) ? n : a.contentKind === "audio" && c.includes("audio") ? "audio" : "video", u = Tt(i, "video"), d = l === "audio" ? Tt(i, "audio") : Tt(i, "audio").filter((e) => e.kind === "audio"), f = u.some((e) => e.id === a.videoFormat) ? a.videoFormat : Et(i, "video"), h = d.some((e) => e.id === a.audioFormat) ? a.audioFormat : Et(i, "audio"), g = {
			...m(i, a),
			contentKind: l,
			videoFormatId: l === "video" ? f : "",
			audioFormatId: h
		}, _ = It(i, g), v = Lt(i, g), y = _.includes(a.outputFormat) ? a.outputFormat : _.includes(v) ? v : _[0] || "", b = bn(a.thumbnailMode ?? r.analysis?.thumbnailMode), x = l === "video" && a.subtitleLanguage || "", S = x ? bn(a.subtitleMode, a.subtitleLanguage ? "download" : "off") : "off", C = !s && o.length === 0 && i.chapterCount > 0 ? xn(a, r.analysis?.chapterMode) : "off";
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
			thumbnailMode: b,
			outputFormat: y
		};
	}
	function _(e) {
		s({ choices: e }), chrome.storage.session.set({ [f("choices")]: e });
	}
	function v(t, n, r = !0) {
		let i = B(e), a = i.choices[t] || {}, o = { ...n };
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
			let e = h(t, c[t].contentKind);
			e && (c[t] = e);
		}
		_({ ...c });
	}
	function y(e, t) {
		if (!e) return !1;
		try {
			return Bt(e, m(e, t)), !0;
		} catch {
			return !1;
		}
	}
	function b(t, n) {
		let r = B(e), i = Ae(r.analysisByBackend.g?.items, r.sourceUrl)[t];
		if (!i) return;
		let a = new Set(r.selectionsByBackend.g);
		for (let e of i.sourceItemIndices) n ? a.add(e) : a.delete(e);
		s({ selectionsByBackend: {
			...r.selectionsByBackend,
			g: new Set(a)
		} }), chrome.storage.session.set({ [`${f("selection", r)}:g`]: [...a].sort((e, t) => e - t) });
	}
	function x(t, n = B(e)) {
		if (n.playlistScope !== "current" || t.items?.length !== 1 || !n.sourcePageSnapshot) return;
		let r = t.items[0];
		!String(r.title || "").trim() && n.sourcePageSnapshot.title && (r.title = n.sourcePageSnapshot.title), !String(r.thumbnail || "").trim() && n.sourcePageSnapshot.thumbnailUrl && (r.thumbnail = n.sourcePageSnapshot.thumbnailUrl), !String(r.creator || "").trim() && n.sourcePageSnapshot.creator && (r.creator = n.sourcePageSnapshot.creator), !String(r.duration || "").trim() && Number.isFinite(n.sourcePageSnapshot.mediaDurationSeconds) && n.sourcePageSnapshot.mediaDurationSeconds >= 0 && (r.duration = String(n.sourcePageSnapshot.mediaDurationSeconds));
	}
	function S(t) {
		if (!t?.ok || !t.data?.request) {
			t?.message && d(t.message, t.helpUrl);
			return;
		}
		let n = t.data, r = B(e), i = r.unifiedAnalysis ? {
			ok: !0,
			data: r.unifiedAnalysis
		} : null;
		if (Te(i, t)?.data !== n) return;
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
				...B(e).analysisErrors,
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
		else if (!o && a.length && !a.some((t) => B(e).analysisByBackend[t]?.items?.length)) {
			let r = a.map((e) => n[e === "y" ? "yt-dlp" : "gallery-dl"]?.info?.message || "").filter(Boolean).join(" / ");
			r && !Object.values(B(e).analysisErrors).some(Boolean) && d(r, t.helpUrl);
		}
	}
	function C(t, n) {
		if (!["y", "g"].includes(t)) return;
		let r = B(e);
		if (!pt(r, t, n)) return;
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
		let n = ++i, a = B(e);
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
		let m = B(e);
		if (m.unifiedAnalysis !== a.unifiedAnalysis || m.sourceTabId !== a.sourceTabId || m.playlistScope !== a.playlistScope || Oe(m.sourceUrl) !== Oe(a.sourceUrl)) return;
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
		let n = ["running", "stopping"].includes(t.state) || ["running", "stopping"].includes(B(e).browserDownloadTask.state);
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
			let t = zt(c), n = new URL(c).hostname.toLowerCase(), r = n.startsWith("www.") ? n.slice(4) : n, i = String(B(e).sourcePageSnapshot?.siteName || "").trim();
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
		let n = dt(t.result, B(e).sourceUrl), i = String(n.name || "").trim(), a = B(e), c = String(a.sourcePageSnapshot?.siteName || "").trim(), l = a.unifiedAnalysis?.["yt-dlp"]?.info?.playlistRequired ? {
			value: "playlist",
			selectable: !1
		} : zt(a.sourceUrl, n.y?.sourceScope), u = "";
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
		let n = B(e);
		(t.revision || 0) < (n.browserDownloadTask.revision || 0) || (s({
			browserDownloadTask: t,
			downloadRunning: ["running", "stopping"].includes(t.state) || ["running", "stopping"].includes(n.currentTask.state)
		}), t.state === "failed" && u(t.message || Q("downloadFailed"), !0));
	}
	let A = (e) => {
		e?.type === "YT_DLP_GUI_TASK_EVENT" ? T(e.task) : e?.type === "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT" ? k(e.task) : e?.type === _n && e.key === f("analysis") && S(e.response);
	}, j = (e, t) => {
		t === "local" && (e.v2DownloadDirectory || e.playlistItemLimit || e.galleryDownloadMode || e.analysisToolPreferences || e.analysisToolDetection || e.albumWheelMode) && M();
	};
	async function M() {
		let e = await chrome.storage.local.get([
			"v2DownloadDirectory",
			"playlistItemLimit",
			it,
			sn,
			cn,
			de
		]);
		s({
			playlistItemLimit: yn(e.playlistItemLimit),
			outputDirectory: e.v2DownloadDirectory || "",
			galleryDownloadMode: ot(e[it]),
			analysisTools: ln(e[sn]),
			albumWheelMode: me(e[de]),
			toolDetection: e.analysisToolDetection || null,
			preferencesLoaded: !0
		});
	}
	async function ee(t) {
		let n = B(e);
		if (!n.preferencesLoaded || n.albumPreferenceSaving) return;
		let r = me(t);
		s({
			albumWheelMode: r,
			albumPreferenceSaving: !0,
			albumSettingsMessage: ""
		});
		try {
			await chrome.storage.local.set({ [de]: r });
		} catch (e) {
			s({
				albumWheelMode: n.albumWheelMode,
				albumSettingsMessage: Q("albumSettingsFailed", { message: e.message })
			});
		} finally {
			s({ albumPreferenceSaving: !1 });
		}
	}
	async function N(t, n) {
		let r = B(e);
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
			await chrome.storage.local.set({ [sn]: i }), s({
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
		let t = B(e);
		if (!(!t.preferencesLoaded || t.busy || t.analysisRunning || t.downloadRunning || t.toolDetectionRunning || t.toolPreferenceSaving)) {
			s({
				toolDetectionRunning: !0,
				toolSettingsMessage: "",
				toolSettingsError: !1
			});
			try {
				let e = dn((await Sn({ action: "status" })).data), t = await chrome.storage.local.get(sn);
				await chrome.storage.local.set({
					[cn]: e,
					...t.analysisToolPreferences == null ? { [sn]: fn(e) } : {}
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
	function F(t, n = B(e)) {
		return ot(n.galleryModes[t.key] ?? n.galleryDownloadMode);
	}
	async function I(t, n) {
		let r = B(e);
		if (r.busy || r.downloadRunning || r.analysisRunning) return;
		let i = {
			...r.galleryRanges,
			[t]: we(n)
		};
		s({ galleryRanges: i });
		try {
			await chrome.storage.session.set({ [f("galleryRanges", r)]: i });
		} catch (e) {
			s({ galleryRanges: r.galleryRanges }), u(e.message, !0);
		}
	}
	function te(e, t) {
		let n = Ee([e], t.sourceSiteName, t.sourceUrl);
		return n.timeline &&= {
			...n.timeline,
			range: Me(e, t),
			sourceTabId: t.sourceTabId
		}, n;
	}
	async function L(t, n) {
		let r = B(e);
		if (!Ae(r.analysisByBackend.g?.items, r.sourceUrl).find((e) => e.key === n) || r.downloadRunning || r.analysisRunning || r.busy) return;
		let i = ot(t), a = { ...r.galleryModes };
		for (let e of Ae(r.analysisByBackend.g?.items, r.sourceUrl)) a[e.key] = F(e, r);
		a[n] = i, s({
			galleryDownloadMode: i,
			galleryModes: a
		});
		try {
			await Promise.all([chrome.storage.local.set({ [it]: i }), chrome.storage.session.set({ [f("galleryModes", r)]: a })]);
		} catch (e) {
			u(Q("galleryDownloadChoiceSaveFailed", { message: e.message }), !0);
		}
	}
	async function ne() {
		await Promise.all([chrome.runtime.sendMessage({ type: "YT_DLP_GUI_TASK_STATUS" }).then((e) => {
			e?.ok && T(e.data.task);
		}), chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS" }).then((e) => {
			e?.ok && k(e.task);
		})]);
	}
	async function re(t = null) {
		let n = B(e), a = r;
		if (!n.preferencesLoaded || n.toolDetectionRunning || n.toolPreferenceSaving || n.busy || n.analysisRunning || n.downloadRunning || n.recognitionPending || !n.recognized || t != null && (!["y", "g"].includes(t) || !n.analysisErrors[t])) return;
		let c = t ? [t] : un(n.analysisTools);
		if (!c.length) {
			u(Q("selectAnalysisTool"), !0);
			return;
		}
		if (!await Ie([new URL(n.sourceUrl).origin + "/*"])) {
			u(Q("permissionRequired"), !0);
			return;
		}
		if (o || a !== r) return;
		let l = B(e);
		if (l.busy || l.analysisRunning || l.downloadRunning || l.recognitionPending || l.recognized !== n.recognized || l.playlistScope !== n.playlistScope || t && l.unifiedAnalysis !== n.unifiedAnalysis) return;
		let f = t ? n.analysisStorageScope ?? n.playlistScope : n.playlistScope;
		i += 1;
		let p = ft(c, n.playlistItemLimit), m = t ? {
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
			let i = await Sn({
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
			!o && a === r && n.sourceUrl === B(e).sourceUrl && S(i.data);
		} catch (i) {
			if (!o && a === r && n.sourceUrl === B(e).sourceUrl) {
				if (t) {
					let { switchTo: n, ...r } = mt(B(e), t, i.message);
					s(r);
				} else d(i.message, i.helpUrl);
			}
		} finally {
			!o && a === r && n.sourceUrl === B(e).sourceUrl && s({ busy: !1 });
		}
	}
	async function ie() {
		let t = B(e);
		if (!t.busy && t.analysisRunning) {
			s({ busy: !0 });
			try {
				try {
					S((await Sn({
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
	async function ae() {
		let t = B(e);
		if (t.busy || t.downloadRunning || t.analysisRunning) return;
		let n = rn(t);
		if (n.length) try {
			let e = n.filter((e) => e.backend === "g").map((e) => ({
				group: e.item,
				mode: F(e.item, t),
				key: e.key,
				index: e.index
			})), r = e.filter(({ mode: e }) => !ct(e)), i = e.filter(({ mode: e }) => ct(e)), a = t.analysisByBackend.g?.host?.capabilities || [];
			if (e.some(({ group: e }) => e.sourceScope === "timeline") && !a.includes("gallery.timeline.v1")) {
				u(Q("galleryTimelineUpgradeRequired"), !0);
				return;
			}
			if (r.length && !a.includes("download.gallery-post.v1")) {
				u(Q("nativeGalleryDownloadUpgradeRequired"), !0);
				return;
			}
			let o = r.flatMap(({ group: e, key: n, index: r }) => ut([{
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
				...Bt(e.item, m(e.item, t.choices[e.index])),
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
			let d = i.map(({ group: e }) => e), f = [.../* @__PURE__ */ new Set([...lt(d), ...c.map((e) => `${new URL(e.url).origin}/*`)])];
			if (!await Ie(f)) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let p = (e) => te(e, t);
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
				l.length && T((await Sn({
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
	async function R(t) {
		let n = B(e), r = Ae(n.analysisByBackend.g?.items, n.sourceUrl)[t];
		if (r) try {
			if (r.sourceScope === "timeline" && !n.analysisByBackend.g?.host?.capabilities?.includes("gallery.timeline.v1")) throw Error(Q("galleryTimelineUpgradeRequired"));
			if (!await Ie(lt([r]))) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: te(r, n)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			u(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function oe() {
		let t = B(e), n = Ae(t.analysisByBackend.g?.items, t.sourceUrl);
		if (!(n.length < 2 || t.busy || t.analysisRunning)) try {
			if (!await Ie(lt(n))) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: Ee(n, t.sourceSiteName, t.sourceUrl)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			u(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function z() {
		let t = B(e);
		if (!t.busy && t.downloadRunning && t.currentTask?.state !== "stopping") {
			s({ busy: !0 });
			try {
				if (["running", "stopping"].includes(t.browserDownloadTask.state)) {
					let e = await chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STOP" });
					if (!e?.ok) throw Error(e?.message || Q("downloadStopFailed"));
					k(e.task);
				}
				["running", "stopping"].includes(t.currentTask.state) && T((await Sn({ action: "cancelDownload" })).data.task);
			} catch (e) {
				u(Q("downloadStopFailed", { message: e.message }), !0);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	async function se(t) {
		let n = B(e);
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
	async function ce(e) {
		let t = yn(e);
		s({ playlistItemLimit: t }), await chrome.storage.local.set({ playlistItemLimit: t });
	}
	function le(t, n) {
		let r = B(e), i = new Set(r.selectionsByBackend.y);
		n ? i.add(t) : i.delete(t), s({ selectionsByBackend: {
			...r.selectionsByBackend,
			y: new Set(i)
		} }), chrome.storage.session.set({ [f("selection")]: [...i].sort((e, t) => e - t) });
	}
	function V(t) {
		let n = h(t);
		n && _({
			...B(e).choices,
			[t]: n
		});
	}
	async function ue(t) {
		let n = B(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning || n.cookieSaveRunning)) {
			s({
				cookieSaveRunning: !0,
				cookieSaveMessage: "",
				cookieSaveError: !1
			});
			try {
				let e = await gn(t);
				if (!e) {
					s({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let n = await ke(e);
				if (!await Ie(n)) {
					s({
						cookieSaveMessage: Q("permissionRequired"),
						cookieSaveError: !0
					});
					return;
				}
				let r = await gn(t);
				if (!r) {
					s({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let i = await Sn({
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
	async function H() {
		let t = B(e);
		if (!(t.busy || t.analysisRunning || t.downloadRunning)) {
			s({ busy: !0 });
			try {
				await Sn({ action: "chooseDirectory" }), await M();
			} catch (e) {
				u(e.message, !0);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	async function fe() {
		let t = B(e);
		if (!(t.busy || t.analysisRunning || t.downloadRunning || !t.outputDirectory)) {
			s({ busy: !0 });
			try {
				await Sn({ action: "openDirectory" });
			} catch (e) {
				u(Q("openFolderFailed", { message: e.message }), !0);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	function pe() {
		o = !0, r += 1, c.destroy(), t?.terminate(), chrome.runtime.onMessage.removeListener(A), chrome.storage.onChanged.removeListener(j);
	}
	function U() {
		return chrome.storage.onChanged.addListener(j), M().catch((e) => s({
			toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
			toolSettingsError: !0
		}));
	}
	async function W() {
		t = new Worker(chrome.runtime.getURL("build/matcher-worker.js"), { type: "module" }), t.onerror = l, t.onmessage = O, chrome.runtime.onMessage.addListener(A), await Promise.all([
			U(),
			c.start(),
			ne()
		]);
	}
	return {
		subscribe: e.subscribe,
		init: W,
		initOptions: U,
		destroy: pe,
		analyze: re,
		retryAnalysis: (e) => re(e),
		stopAnalysis: ie,
		setGalleryDownloadMode: L,
		setGalleryRange: I,
		galleryModeForGroup: F,
		toggleGalleryGroup: b,
		downloadSelected: ae,
		openGalleryAlbum: R,
		openGalleryAlbumAll: oe,
		stopDownload: z,
		setPlaylistScope: se,
		setPlaylistItemLimit: ce,
		toggleSelection: le,
		prepareDetail: V,
		setChoice: v,
		chooseDirectory: H,
		openDirectory: fe,
		saveSiteCookies: ue,
		setAnalysisTool: N,
		setAlbumWheelMode: ee,
		detectAnalysisTools: P,
		storedDownloadChoice: m,
		downloadChoiceAvailable: y
	};
}
// src/popup/popup-runtime.js
var $ = Cn();
// src/shared/format-display.js
function wn(e) {
	let t = String(e || "").trim().toLowerCase();
	return t ? /^(av01|av1)/.test(t) ? "AV1" : /^(avc|h\.264|h264)/.test(t) ? "H.264" : /^(hev|hvc|h\.265|h265)/.test(t) ? "H.265" : /^(vp09|vp9)/.test(t) ? "VP9" : /^(vp08|vp8)/.test(t) ? "VP8" : /^(mp4a|aac)/.test(t) ? "AAC" : t.startsWith("opus") ? "Opus" : t.startsWith("vorbis") ? "Vorbis" : t.startsWith("mp3") ? "MP3" : t.split(".")[0].toUpperCase() : "";
}
function Tn(e) {
	let t = Number(e) / 1e3;
	return !Number.isFinite(t) || t <= 0 ? "" : `${Number.isInteger(t) ? t.toFixed(0) : t.toFixed(1)} kHz`;
}
function En(e) {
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
function Dn(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? `${Math.round(t)} kbps` : "";
}
function On(e, t = !1) {
	let n = Number(e);
	if (!Number.isFinite(n) || n <= 0) return "";
	let r = n >= 0x40000000 ? `${(n / 0x40000000).toFixed(1)} GB` : `${(n / 1048576).toFixed(n >= 0x6400000 ? 0 : 1)} MB`;
	return t ? Q("approximate", { value: r }) : r;
}
function kn(e, t) {
	if (!e) return Q("noFormats");
	if (t) return [
		e.kind === "muxed" ? "V+A" : "",
		String(e.language || "").trim(),
		Tn(e.sampleRate),
		wn(e.audioCodec || e.codec),
		Dn(e.bitrate),
		On(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
	let n = [wn(e.codec), e.kind === "muxed" ? wn(e.audioCodec) : ""].filter(Boolean).join(" + ");
	return [
		e.kind === "muxed" ? "V+A" : "",
		e.resolution,
		e.fps ? `${e.fps} fps` : "",
		n,
		On(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
}
// src/popup/popup-view-model.js
function An(e) {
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
function jn(e) {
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
function Mn(e) {
	let t = e.sourcePageSnapshot;
	if (!t) return "";
	let n = Number(t.mediaWidth), r = Number(t.mediaHeight), i = Number.isFinite(n) && n > 0 && Number.isFinite(r) && r > 0 ? `${Math.round(n)}×${Math.round(r)}` : "";
	return [t.creator, i].filter(Boolean).join(" · ");
}
function Nn(e, t, n) {
	let r = n(e, t), i = e.formats || [], a = i.find((e) => e.id === r.videoFormatId), o = i.find((e) => e.id === r.audioFormatId), s = Lt(e, r).toUpperCase();
	if (r.contentKind === "audio") return {
		stream: [
			String(o?.language || "").trim(),
			Tn(o?.sampleRate),
			wn(o?.audioCodec || o?.codec)
		].filter(Boolean).join(" · ") || Q("audioSummary"),
		container: s,
		size: On(o?.filesize, o?.filesizeApproximate)
	};
	let c = a?.kind === "muxed" ? a : o, l = [a?.resolution, wn(a?.codec)].filter(Boolean).join(" · "), u = [
		String(c?.language || "").trim(),
		Tn(c?.sampleRate),
		wn(c?.audioCodec || (c?.kind === "audio" ? c?.codec : ""))
	].filter(Boolean).join(" · "), d = u ? `${l} + ${u}` : `${l} · ${jt(e) === "absent" ? Q("noAudio") : Q("audioUnknown")}`, f = a?.kind !== "muxed" && o;
	return {
		stream: d,
		container: s,
		size: On(a?.filesize && (!f || o?.filesize) ? a.filesize + (f ? o.filesize : 0) : 0, !!(a?.filesizeApproximate || f && o?.filesizeApproximate))
	};
}
function Pn(e, t) {
	let n = e.analysis?.items?.[t];
	if (!n) return null;
	let r = e.choices[t] || {}, i = r.contentKind || "video", a = Tt(n, "video"), o = i === "audio" ? Tt(n, "audio") : Tt(n, "audio").filter((e) => e.kind === "audio"), s = a.find((e) => e.id === r.videoFormat), c = o.find((e) => e.id === r.audioFormat), l = {
		contentKind: i,
		videoFormatId: r.videoFormat || "",
		audioFormatId: r.audioFormat || "",
		outputFormat: r.outputFormat || ""
	}, u = gt(r), d = yt(n, r);
	return {
		item: n,
		choice: r,
		contentKinds: Dt(n),
		videoFormats: a,
		audioFormats: o,
		selectedVideo: s,
		selectedAudio: c,
		showAudioFormat: Mt(i, o, s),
		outputs: It(n, l),
		subtitles: Ot(n),
		timeRange: u,
		timeRangeSummary: u ? `${vt(u.startSeconds)}–${vt(u.endSeconds)}` : Q("fullVideo"),
		chapterIndices: d,
		chapterRangeSummary: d.length ? Q("selectedChapters", { count: d.length }) : Q("fullVideo"),
		videoSummary: kn(s, !1),
		audioSummary: kn(c, !0)
	};
}
function Fn(e, t, n) {
	let r = Pn(e, t);
	if (!r) return [];
	let i = n(r.item, r.choice), a = e.analysis?.host, o = [], s = (e, t) => Q(`${e}${t === "embed" ? "Embed" : t === "download" ? "Download" : "Off"}`);
	if (["download", "embed"].includes(i.thumbnailMode) && je(a, "postprocess.thumbnail-mode.v1") && o.push({
		label: Q("thumbnailMode"),
		value: s("thumbnail", i.thumbnailMode)
	}), i.contentKind === "video" && r.subtitles.length && ["download", "embed"].includes(i.subtitleMode)) {
		let e = r.subtitles.find((e) => e.language === i.subtitleLanguage);
		o.push({
			label: Q("subtitles"),
			value: `${e?.label || i.subtitleLanguage} · ${s("subtitle", i.subtitleMode)}`
		});
	}
	return r.item.chapterCount > 0 && ["download", "embed"].includes(i.chapterMode) && je(a, "postprocess.chapter-mode.v1") && o.push({
		label: Q("chapterMode"),
		value: s("chapter", i.chapterMode)
	}), (i.chapterIndices?.length || r.timeRange) && o.push({
		label: Q("downloadRange"),
		value: i.chapterIndices?.length ? r.chapterRangeSummary : r.timeRangeSummary
	}), o;
}
function In(e, t, n = `y:${t}`) {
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
var Ln = e("<img class=\"blur-cover svelte-147hc70\" alt=\"\" aria-hidden=\"true\"/>"), Rn = e("<!> <img class=\"foreground svelte-147hc70\" alt=\"\"/>", 1), zn = e("<img class=\"fallback-icon svelte-147hc70\" alt=\"\"/>"), Bn = e("<span class=\"fallback-glyph svelte-147hc70\" aria-hidden=\"true\">▧</span>"), Vn = e("<div><!></div>");
function Hn(e, t) {
	be(t, !1);
	let n = Y(), r = a(t, "sources", 24, () => []), o = a(t, "siteIcon", 8, ""), s = Y(0), l = Y(!1), u = Y(!1), m = Y("");
	function h() {
		F(u, !1), F(s, q(s) + 1);
	}
	L(() => U(r()), () => {
		F(n, [...new Set(r().filter((e) => typeof e == "string" && e))]);
	}), L(() => (q(n), q(m)), () => {
		q(n).join("\n") !== q(m) && (F(m, q(n).join("\n")), F(s, 0), F(u, !1), F(l, !1));
	}), ie(), _();
	var g = Vn();
	let v;
	var y = H(g), b = (e) => {
		var t = Rn(), r = z(t), i = (e) => {
			var t = Ln();
			G(() => f(t, "src", (q(n), q(s), V(() => q(n)[q(s)])))), A(e, t);
		};
		p(r, (e) => {
			q(u) && e(i);
		});
		var a = M(r, 2);
		G(() => f(a, "src", (q(n), q(s), V(() => q(n)[q(s)])))), se("load", a, () => {
			F(u, !0);
		}), se("error", a, h), N(a), A(e, t);
	}, x = (e) => {
		var t = zn();
		G(() => f(t, "src", o())), se("error", t, () => {
			F(l, !0);
		}), N(t), A(e, t);
	}, S = (e) => {
		var t = Bn();
		A(e, t);
	};
	p(y, (e) => {
		q(s), q(n), V(() => q(s) < q(n).length) ? e(b) : o() && !q(l) ? e(x, 1) : e(S, -1);
	}), c(g), G(() => v = d(g, 1, "source-cover svelte-147hc70", null, v, { loaded: q(u) })), A(e, g), i();
}
// ../assets/icons/Check.svg?raw
var Un = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Check\">\n  <path d=\"M9,16.17L4.83,12L3.41,13.41L9,19L21,7L19.59,5.59L9,16.17Z\" fill=\"currentColor\"/>\n</svg>\n", Wn = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Close\">\n  <path d=\"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z\" fill=\"currentColor\"/>\n</svg>\n", Gn = ne("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14 3h7v7M21 3L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5\"></path></svg>"), Kn = ne("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4z\"></path></svg>"), qn = e("<span class=\"action-icon svelte-jns3ii\" aria-hidden=\"true\"><!></span>");
function Jn(e, t) {
	be(t, !1);
	let n = a(t, "name", 8, "next");
	_();
	var r = qn(), o = H(r), s = (e) => {
		var t = Gn();
		A(e, t);
	}, l = (e) => {
		var t = x(), r = z(t);
		D(r, () => (U(n()), U(Un), U(Wn), V(() => (n() === "check" ? Un : Wn).replace(/<\?xml[^?]*\?>\s*/, "")))), A(e, t);
	}, u = (e) => {
		var t = Kn();
		A(e, t);
	};
	p(o, (e) => {
		n() === "external" ? e(s) : n() === "check" || n() === "close" ? e(l, 1) : e(u, -1);
	}), c(r), A(e, r), i();
}
// src/popup/components/ResultCard.svelte
var Yn = e("<label class=\"result-select-toggle\"><input type=\"checkbox\"/> <!></label>"), Xn = e("<span class=\"cover-status\">✓</span>"), Zn = e("<span class=\"cover-count\"> </span>"), Qn = e("<span class=\"result-title-icon\"><img class=\"site-icon\" alt=\"\"/></span>"), $n = e("<span class=\"result-format-summary\"> </span>"), er = e("<span class=\"result-date\"> </span><span class=\"result-format-summary\"> </span> <!>", 1), tr = e("<div class=\"result-media-row\"><span class=\"result-media-label\"> </span><span> </span><span class=\"result-output\"> </span></div>"), nr = e("<!> <!>", 1), rr = e("<span><!><span class=\"result-title-text\"> </span></span> <div><!></div>", 1), ir = e("<div class=\"result-album-actions\"><button class=\"result-album-button\"><span> </span><!></button></div>"), ar = e("<div><dt> </dt><dd> </dd></div>"), or = e("<dl class=\"result-options\"></dl>"), sr = e("<progress max=\"100\"></progress>"), cr = e("<div class=\"result-task\" role=\"status\"> </div> <!>", 1), lr = e("<article class=\"result-card\"><div class=\"result-cover\"><div class=\"result-preview\"><!> <!> <!> <!></div> <span> </span></div> <div class=\"result-content\"><!> <!> <!> <!></div></article>");
function ur(e, t) {
	be(t, !1);
	let n = Y(), r = Y(), o = Y(), s = Y(), g = Y(), v = Y(), y = Y(), b = Y(), x = Y(), C = Y(), w = Y(), T = Y(), E = Y(), D = Y(), k = Y(), j = Y(), ee = Y(), N = a(t, "result", 8), P = a(t, "state", 8), I = a(t, "count", 8);
	function te(e) {
		q(r) ? $.toggleGalleryGroup(N().index, e.currentTarget.checked) : $.toggleSelection(N().index, e.currentTarget.checked);
	}
	function ne() {
		q(r) || $.prepareDetail(N().index);
	}
	L(() => U(N()), () => {
		F(n, N().item);
	}), L(() => U(N()), () => {
		F(r, N().backend === "g");
	}), L(() => U(P()), () => {
		F(o, P().busy || P().analysisRunning || P().downloadRunning);
	}), L(() => (U(P()), U(N())), () => {
		F(s, In(P(), N().index, N().key));
	}), L(() => (q(r), q(n), U(P()), U(N()), $), () => {
		F(g, q(r) ? null : Nn(q(n), P().choices[N().index] || {}, $.storedDownloadChoice));
	}), L(() => (q(r), q(n), U(P()), U(N())), () => {
		F(v, q(r) ? null : $.storedDownloadChoice(q(n), P().choices[N().index] || {}));
	}), L(() => (q(r), U(P()), U(N()), $), () => {
		F(y, q(r) ? [] : Fn(P(), N().index, $.storedDownloadChoice));
	}), L(() => (U(P()), U(N()), U(I())), () => {
		F(b, nn(P(), N(), I()));
	}), L(() => (q(n), q(v)), () => {
		F(x, q(n).formats?.find((e) => e.id === q(v)?.videoFormatId));
	}), L(() => (q(n), q(v)), () => {
		F(C, q(n).formats?.find((e) => e.id === q(v)?.audioFormatId));
	}), L(() => (q(r), q(v), q(n), q(x)), () => {
		F(w, !q(r) && Mt(q(v).contentKind, Tt(q(n), "audio").filter((e) => e.kind === "audio"), q(x)));
	}), L(() => (q(r), q(w), q(v)), () => {
		F(T, !q(r) && (q(w) || q(v).contentKind === "audio"));
	}), L(() => (q(r), U(N())), () => {
		F(E, q(r) ? `/gallery/${N().index}/` : `/item/${N().index}/`);
	}), L(() => (q(r), q(n), U(P())), () => {
		F(D, q(r) ? $.galleryModeForGroup(q(n), P()) : "");
	}), L(() => (q(r), q(D)), () => {
		F(k, q(r) ? Q(st(q(D))) : "");
	}), L(() => (q(r), q(n), U(P())), () => {
		F(j, q(r) ? q(n).canonicalTitle || [P().sourceSiteName, q(n).creator && `@${q(n).creator.replace(/^@/, "")}`].filter(Boolean).join(" · ") || q(n).title : q(n).title || q(n).url);
	}), L(() => q(n), () => {
		F(ee, String(q(n).date || "").replace("T", " ").replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, ""));
	}), ie(), _();
	var re = lr(), ae = H(re), se = H(ae), B = H(se);
	{
		let e = X(() => (q(n), V(() => [q(n).thumbnail].filter(Boolean))));
		Hn(B, {
			get sources() {
				return q(e);
			},
			get siteIcon() {
				return U(P()), V(() => P().sourceSiteIconUrl);
			}
		});
	}
	var ce = M(B, 2), le = (e) => {
		var t = Yn(), n = H(t);
		l(n);
		var r = M(n, 2), i = (e) => {
			Jn(e, { name: "check" });
		};
		p(r, (e) => {
			q(b) && e(i);
		}), c(t), G(() => {
			f(n, "aria-label", q(j)), h(n, q(b)), n.disabled = q(o);
		}), K("change", n, te), A(e, t);
	};
	p(ce, (e) => {
		I() > 1 && e(le);
	});
	var ue = M(ce, 2), de = (e) => {
		var t = Xn();
		G((e) => f(t, "aria-label", e), [() => (U(Q), V(() => Q("completed")))]), A(e, t);
	};
	p(ue, (e) => {
		q(s), V(() => q(s)?.state === "completed") && e(de);
	});
	var fe = M(ue, 2), pe = (e) => {
		var t = Zn(), i = R(t, !0);
		G((e) => O(i, e), [() => (q(r), U(Q), q(n), U(En), V(() => q(r) ? Q("galleryMediaCount", { count: q(n).media.length }) : En(q(n).duration)))]), A(e, t);
	};
	p(fe, (e) => {
		q(r), q(n), V(() => q(r) || q(n).duration) && e(pe);
	}), c(se);
	var W = M(se, 2);
	let me;
	var he = R(W, !0);
	c(ae);
	var ge = M(ae, 2), J = H(ge);
	{
		let e = X(() => q(o) ? !0 : void 0), t = X(() => q(o) ? -1 : void 0), i = X(() => (U(Q), q(j), V(() => `${Q("downloadContent")} · ${q(j)}`)));
		oe(J, {
			get href() {
				return q(E);
			},
			class: "result-summary",
			get disabled() {
				return q(e);
			},
			get tabindex() {
				return q(t);
			},
			onClick: ne,
			get "aria-label"() {
				return q(i);
			},
			children: (e, t) => {
				var i = rr(), a = z(i);
				let o;
				var s = H(a), l = (e) => {
					var t = Qn(), n = R(t);
					G(() => f(n, "src", (U(P()), V(() => P().sourceSiteIconUrl)))), A(e, t);
				};
				p(s, (e) => {
					U(P()), V(() => P().sourceSiteIconUrl) && e(l);
				});
				var u = M(s), m = R(u, !0);
				c(a);
				var h = M(a, 2);
				let _;
				var y = H(h), b = (e) => {
					var t = er(), r = z(t), i = R(r, !0), a = M(r), o = R(a, !0), s = M(a, 2), c = (e) => {
						var t = $n(), r = R(t, !0);
						G((e) => O(r, e), [() => (U(De), U(Me), q(n), U(P()), V(() => De(Me(q(n), P()))))]), A(e, t);
					};
					p(s, (e) => {
						q(n), V(() => q(n).sourceScope === "timeline") && e(c);
					}), G(() => {
						O(i, q(ee)), O(o, q(k));
					}), A(e, t);
				}, S = (e) => {
					var t = nr(), n = z(t), r = (e) => {
						var t = tr(), n = H(t), r = R(n, !0), i = M(n), a = R(i, !0), o = M(i), s = R(o, !0);
						c(t), G((e, t) => {
							O(r, e), O(a, t), O(s, (q(T), q(g), V(() => q(T) ? "" : q(g).container)));
						}, [() => (U(Q), V(() => Q("summaryVideo"))), () => (U(kn), q(x), V(() => kn(q(x), !1)))]), A(e, t);
					};
					p(n, (e) => {
						q(v), V(() => q(v).contentKind !== "audio") && e(r);
					});
					var i = M(n, 2), a = (e) => {
						var t = tr(), n = H(t), r = R(n, !0), i = M(n), a = R(i, !0), o = M(i), s = R(o, !0);
						c(t), G((e, t) => {
							O(r, e), O(a, t), O(s, (q(g), V(() => q(g).container)));
						}, [() => (U(Q), V(() => Q("summaryAudio"))), () => (U(kn), q(C), V(() => kn(q(C), !0)))]), A(e, t);
					};
					p(i, (e) => {
						q(T) && e(a);
					}), A(e, t);
				};
				p(y, (e) => {
					q(r) ? e(b) : e(S, -1);
				}), c(h), G((e) => {
					o = d(a, 1, "result-title", null, o, { "has-site-icon": e }), O(m, q(j)), _ = d(h, 1, "result-summary-details", null, _, { "result-media-summary": !q(r) });
				}, [() => !!P().sourceSiteIconUrl]), A(e, i);
			},
			$$slots: { default: !0 }
		});
	}
	var _e = M(J, 2), ve = (e) => {
		var t = ir(), n = H(t), r = H(n), i = R(r, !0);
		Jn(M(r), { name: "external" }), c(n), c(t), G((e) => {
			n.disabled = q(o), O(i, e);
		}, [() => (U(Q), V(() => Q("album")))]), K("click", n, () => $.openGalleryAlbum(N().index)), A(e, t);
	};
	p(_e, (e) => {
		q(r) && e(ve);
	});
	var ye = M(_e, 2), xe = (e) => {
		var t = or();
		u(t, 5, () => q(y), m, (e, t) => {
			var n = ar(), r = H(n), i = R(r, !0), a = M(r), o = R(a, !0);
			c(n), G(() => {
				O(i, (q(t), V(() => q(t).label))), O(o, (q(t), V(() => q(t).value)));
			}), A(e, n);
		}), c(t), A(e, t);
	};
	p(ye, (e) => {
		q(y), V(() => q(y).length) && e(xe);
	});
	var Z = M(ye, 2), Se = (e) => {
		var t = cr(), n = z(t), i = R(n, !0), a = M(n, 2), o = (e) => {
			var t = sr();
			G(() => {
				S(t, (q(s), V(() => q(s).percent))), f(t, "aria-label", (q(s), V(() => q(s).label)));
			}), A(e, t);
		};
		p(a, (e) => {
			q(r) || e(o);
		}), G((e) => O(i, e), [() => (q(r), q(s), U(Q), V(() => q(r) && q(s).state === "running" ? Q("downloading") : q(s).label))]), A(e, t);
	};
	p(Z, (e) => {
		q(s), V(() => q(s) && q(s).state !== "completed") && e(Se);
	}), c(ge), c(re), G(() => {
		f(re, "aria-label", `${q(r) ? "gallery-dl" : "yt-dlp"} · ${q(j)}`), me = d(W, 1, "backend-label", null, me, {
			"backend-gallery": q(r),
			"backend-video": !q(r)
		}), O(he, q(r) ? "gallery-dl" : "yt-dlp");
	}), A(e, re), i();
}
fe(["change", "click"]);
// ../assets/icons/PlayBoxOutline.svg?raw
var dr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlayBoxOutline\"><path fill=\"currentColor\" d=\"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M10,8V16L15,12L10,8Z\"/></svg>\n", fr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlaylistPlay\"><path fill=\"currentColor\" d=\"M3 10H14V12H3V10M3 6H14V8H3V6M3 14H10V16H3V14M16 13V21L22 17L16 13Z\"/></svg>\n", pr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-label=\"ImageMultipleOutline\">\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <rect x=\"6\" y=\"3\" width=\"15\" height=\"15\" rx=\"2\"/>\n    <path d=\"M3 7v12a2 2 0 0 0 2 2h12M7 16l4-5 3 3 2-2 4 4\"/>\n    <circle cx=\"16.5\" cy=\"7.5\" r=\"1\"/>\n  </g>\n</svg>\n", mr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Multimedia\">\n  <path d=\"M9 13V5C9 3.9 9.9 3 11 3H20C21.1 3 22 3.9 22 5V11H18.57L17.29 9.26C17.23 9.17 17.11 9.17 17.05 9.26L15.06 12C15 12.06 14.88 12.07 14.82 12L13.39 10.25C13.33 10.18 13.22 10.18 13.16 10.25L11.05 12.91C10.97 13 11.04 13.15 11.16 13.15H17.5V15H11C9.89 15 9 14.11 9 13M6 22V21H4V22H2V2H4V3H6V2H8.39C7.54 2.74 7 3.8 7 5V13C7 15.21 8.79 17 11 17H15.7C14.67 17.83 14 19.08 14 20.5C14 21.03 14.11 21.53 14.28 22H6M4 7H6V5H4V7M4 11H6V9H4V11M4 15H6V13H4V15M6 19V17H4V19H6M23 13V15H21V20.5C21 21.88 19.88 23 18.5 23S16 21.88 16 20.5 17.12 18 18.5 18C18.86 18 19.19 18.07 19.5 18.21V13H23Z\" fill=\"currentColor\"/>\n</svg>\n";
// src/shared/source-capabilities.js
function hr(e, t) {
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
var gr = e("<span role=\"img\"></span>"), _r = e("<span class=\"source-capabilities\"></span>");
function vr(e, t) {
	be(t, !1);
	let n = Y(), r = a(t, "recognized", 8), o = a(t, "detection", 8), s = {
		video: dr,
		playlist: fr,
		gallery: pr,
		media: mr
	};
	L(() => (U(r()), U(o())), () => {
		F(n, hr(r(), o()));
	}), ie(), _();
	var l = _r();
	u(l, 5, () => q(n), m, (e, t) => {
		var n = gr();
		D(n, () => (q(t), V(() => s[q(t).name].replace(/<\?xml[^?]*\?>\s*/, ""))), !0), c(n), G(() => {
			d(n, 1, `source-capability capability-${q(t), V(() => q(t).kind) ?? ""}`), f(n, "aria-label", (q(t), V(() => q(t).kind === "gallery" ? "gallery-dl" : "yt-dlp")));
		}), A(e, n);
	}), c(l), A(e, l), i();
}
// src/popup/pages/HomePage.svelte
var yr = e("<img class=\"site-icon\" alt=\"\"/>"), br = e("<span class=\"site-identity\"><!> <span class=\"site-name\"> </span></span>"), xr = e("<!> ", 1), Sr = e("<!> <!>", 1), Cr = e("<div class=\"analysis-error-actions\"><span> </span> <!></div> <div> </div>", 1), wr = e("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-heading\"><div class=\"source-card-title\"> </div> <!></div> <span class=\"result-date\"> </span></div></article>"), Tr = e("<div class=\"analysis-status\" role=\"status\" aria-live=\"polite\"><!><span> <!></span></div>"), Er = e("<div class=\"result-card-stack\"><!> <!></div>"), Dr = e(" <!>", 1), Or = e("<div class=\"download-toolbar\"><!> <button class=\"download-location result-field\"> </button> <!></div>"), kr = e("<!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <!>", 1);
function Ar(e, n) {
	be(n, !1);
	let r = () => t($, "$controller", a), [a, o] = ce(), s = Y(), l = Y(), d = Y(), h = Y(), g = Y(), v = Y("");
	async function y() {
		F(v, "");
		try {
			await mn(q(s).sourceTabId, q(s).sourceUrl);
		} catch {
			F(v, Q("optionsOpenFailed"));
		}
	}
	L(() => r(), () => {
		F(s, r());
	}), L(() => q(s), () => {
		F(l, tn(q(s)));
	}), L(() => q(s), () => {
		F(d, on(q(s)));
	}), L(() => q(s), () => {
		F(h, q(s).sourcePageSnapshot);
	}), L(() => q(s), () => {
		F(g, Ae(q(s).analysisByBackend.g?.items || [], q(s).sourceUrl));
	}), ie(), _(), I(e, {
		name: "home",
		class: "home-page",
		children: (e, t) => {
			var n = kr(), r = z(n);
			le(r, {
				class: "home-navbar",
				children: (e, t) => {
					var n = Sr(), r = z(n);
					_e(r, {
						children: (e, t) => {
							var n = br(), r = H(n), i = (e) => {
								var t = yr();
								G(() => f(t, "src", (q(s), V(() => q(s).sourceSiteIconUrl)))), A(e, t);
							};
							p(r, (e) => {
								q(s), V(() => q(s).sourceSiteIconUrl) && e(i);
							});
							var a = M(r, 2), o = R(a, !0);
							c(n), G(() => O(o, (q(s), V(() => q(s).sourceSiteName || "yt-dlp-gui")))), A(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = M(r, 2);
					te(i, {
						children: (e, t) => {
							var n = Sr(), r = z(n);
							{
								let e = X(() => (q(s), V(() => q(s).busy || q(s).analysisRunning || q(s).downloadRunning)));
								j(r, {
									small: !0,
									onClick: y,
									get disabled() {
										return q(e);
									},
									children: (e, t) => {
										E();
										var n = J();
										G((e) => O(n, e), [() => (U(Q), V(() => Q("settings")))]), A(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							var i = M(r, 2), a = (e) => {
								j(e, {
									small: !0,
									fill: !0,
									get disabled() {
										return q(s), V(() => q(s).busy);
									},
									onClick: () => $.stopAnalysis(),
									children: (e, t) => {
										var n = xr(), r = z(n);
										ye(r, {});
										var i = M(r);
										G((e) => O(i, ` ${e ?? ""}`), [() => (U(Q), V(() => Q("stop")))]), A(e, n);
									},
									$$slots: { default: !0 }
								});
							}, o = (e) => {
								{
									let t = X(() => (q(s), V(() => !q(s).preferencesLoaded || q(s).toolDetectionRunning || q(s).toolPreferenceSaving || !q(s).analysisTools.y && !q(s).analysisTools.g || !q(s).recognized || q(s).recognitionPending || q(s).busy || q(s).downloadRunning)));
									j(e, {
										small: !0,
										fill: !0,
										get disabled() {
											return q(t);
										},
										onClick: () => $.analyze(),
										children: (e, t) => {
											E();
											var n = J();
											G((e) => O(n, e), [() => (U(Q), V(() => Q("analyze")))]), A(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							p(i, (e) => {
								q(s), V(() => q(s).analysisRunning) ? e(a) : e(o, -1);
							}), A(e, n);
						},
						$$slots: { default: !0 }
					}), A(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = M(r, 2), a = (e) => {
				Z(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						E();
						var n = J();
						G(() => O(n, q(v))), A(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			p(i, (e) => {
				q(v) && e(a);
			});
			var o = M(i, 2), _ = (e) => {
				Z(e, {
					inset: !0,
					children: (e, t) => {
						E();
						var n = J();
						G((e) => O(n, e), [() => (U(Q), V(() => Q("selectAnalysisTool")))]), A(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			p(o, (e) => {
				q(s), V(() => q(s).preferencesLoaded && !q(s).analysisTools.y && !q(s).analysisTools.g) && e(_);
			});
			var b = M(o, 2);
			u(b, 0, () => ["y", "g"], m, (e, t) => {
				var n = x(), r = z(n), i = (e) => {
					Z(e, {
						strong: !0,
						inset: !0,
						children: (e, n) => {
							var r = Cr(), i = z(r), a = H(i), o = R(a, !0), l = M(a, 2);
							{
								let e = X(() => (q(s), V(() => q(s).busy || q(s).analysisRunning || q(s).downloadRunning || q(s).recognitionPending)));
								j(l, {
									small: !0,
									outline: !0,
									get disabled() {
										return q(e);
									},
									onClick: () => $.retryAnalysis(t),
									children: (e, t) => {
										E();
										var n = J();
										G((e) => O(n, e), [() => (U(Q), V(() => Q("retryAnalysis")))]), A(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							c(i);
							var u = M(i, 2), d = R(u, !0);
							G((e) => {
								O(o, t === "y" ? "yt-dlp" : "gallery-dl"), O(d, e);
							}, [() => (q(s), U(Q), V(() => t === "g" && q(s).analysisByBackend.g?.items?.length ? Q("galleryAnalysisWarning", { message: q(s).analysisErrors[t] }) : q(s).analysisErrors[t]))]), A(e, r);
						},
						$$slots: { default: !0 }
					});
				};
				p(r, (e) => {
					q(s), V(() => q(s).analysisErrors[t]) && e(i);
				}), A(e, n);
			});
			var S = M(b, 2), C = (e) => {
				Z(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						E();
						var n = J();
						G(() => O(n, (q(s), V(() => q(s).recognitionText)))), A(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			p(S, (e) => {
				q(s), V(() => !q(s).recognitionPending && !q(s).recognized) && e(C);
			});
			var T = M(S, 2), D = (e) => {
				var t = wr(), n = H(t);
				{
					let e = X(() => (q(h), V(() => q(h)?.thumbnailCandidates?.length ? q(h).thumbnailCandidates : [q(h)?.thumbnailUrl])));
					Hn(n, {
						get sources() {
							return q(e);
						},
						get siteIcon() {
							return q(s), V(() => q(s).sourceSiteIconUrl);
						}
					});
				}
				var r = M(n, 2), i = H(r), a = H(i), o = R(a, !0);
				vr(M(a, 2), {
					get recognized() {
						return q(s), V(() => q(s).recognized);
					},
					get detection() {
						return q(s), V(() => q(s).toolDetection);
					}
				}), c(i);
				var l = M(i, 2), u = R(l, !0);
				c(r), c(t), G((e) => {
					O(o, (q(h), q(s), V(() => q(h)?.title || q(s).sourceSiteName))), O(u, e);
				}, [() => (U(Mn), q(s), V(() => Mn(q(s))))]), A(e, t);
			};
			p(T, (e) => {
				q(l), q(s), q(h), V(() => !q(l).length && (q(s).recognized || q(h)?.title || q(h)?.thumbnailUrl || q(h)?.thumbnailCandidates?.length)) && e(D);
			});
			var k = M(T, 2), ee = (e) => {
				Z(e, {
					inset: !0,
					children: (e, t) => {
						he(e, {
							strong: !0,
							children: (e, t) => {
								var n = Sr(), r = z(n);
								{
									let e = X(() => (q(s), V(() => q(s).playlistScope === "current")));
									j(r, {
										get active() {
											return q(e);
										},
										onClick: () => $.setPlaylistScope("current"),
										children: (e, t) => {
											E();
											var n = J();
											G((e) => O(n, e), [() => (U(Q), V(() => Q("currentVideo")))]), A(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								var i = M(r, 2);
								{
									let e = X(() => (q(s), V(() => q(s).playlistScope === "playlist")));
									j(i, {
										get active() {
											return q(e);
										},
										onClick: () => $.setPlaylistScope("playlist"),
										children: (e, t) => {
											E();
											var n = J();
											G((e) => O(n, e), [() => (U(Q), V(() => Q("fullPlaylist")))]), A(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								A(e, n);
							},
							$$slots: { default: !0 }
						});
					},
					$$slots: { default: !0 }
				});
			};
			p(k, (e) => {
				q(s), V(() => q(s).playlistSelectable) && e(ee);
			});
			var N = M(k, 2), P = (e) => {
				Z(e, {
					inset: !0,
					children: (e, t) => {
						{
							let t = X(() => (q(s), V(() => q(s).busy || q(s).analysisRunning)));
							j(e, {
								outline: !0,
								get disabled() {
									return q(t);
								},
								onClick: () => $.openGalleryAlbumAll(),
								children: (e, t) => {
									E();
									var n = J();
									G((e) => O(n, e), [() => (U(Q), V(() => Q("openAllPostsInNewTab")))]), A(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					},
					$$slots: { default: !0 }
				});
			};
			p(N, (e) => {
				q(g), V(() => q(g).length > 1) && e(P);
			});
			var F = M(N, 2), I = (e) => {
				var t = Er(), n = H(t);
				u(n, 1, () => q(l), (e) => e.key, (e, t) => {
					ur(e, {
						get result() {
							return q(t);
						},
						get state() {
							return q(s);
						},
						get count() {
							return q(l), V(() => q(l).length);
						}
					});
				});
				var r = M(n, 2), i = (e) => {
					var t = Tr(), n = H(t);
					ye(n, {});
					var r = M(n), i = H(r, !0), a = M(i), o = (e) => {
						var t = J();
						G((e) => O(t, `· ${e ?? ""}`), [() => (U(jn), q(s), V(() => jn(q(s))))]), A(e, t);
					}, l = w(() => (U(jn), q(s), V(() => jn(q(s)))));
					p(a, (e) => {
						q(l) && e(o);
					}), c(r), c(t), G((e) => O(i, e), [() => (U(An), q(s), V(() => An(q(s))))]), A(e, t);
				};
				p(r, (e) => {
					q(s), V(() => q(s).analysisRunning) && e(i);
				}), c(t), G(() => f(t, "aria-busy", (q(s), V(() => q(s).analysisRunning)))), A(e, t);
			};
			p(F, (e) => {
				q(l), q(s), V(() => q(l).length || q(s).analysisRunning) && e(I);
			});
			var L = M(F, 2), ne = (e) => {
				Z(e, {
					strong: !0,
					inset: !0,
					role: "status",
					children: (e, t) => {
						E();
						var n = Dr(), r = z(n), i = M(r), a = (e) => {
							j(e, {
								get href() {
									return q(s), V(() => q(s).helpUrl);
								},
								target: "_blank",
								external: !0,
								children: (e, t) => {
									E();
									var n = J();
									G((e) => O(n, e), [() => (U(Q), V(() => Q("nativeHostGitHub")))]), A(e, n);
								},
								$$slots: { default: !0 }
							});
						};
						p(i, (e) => {
							q(s), V(() => q(s).helpUrl) && e(a);
						}), G(() => O(r, `${q(s), V(() => q(s).messageText) ?? ""} `)), A(e, n);
					},
					$$slots: { default: !0 }
				});
			}, re = w(() => (q(s), V(() => q(s).messageText && (q(s).messageError || ![
				"running",
				"stopping",
				"completed"
			].includes(q(s).currentTask?.state)))));
			p(L, (e) => {
				q(re) && e(ne);
			});
			var ie = M(L, 2);
			pe(ie, {
				bottom: !0,
				class: "download-toolbar-shell",
				children: (e, t) => {
					var n = Or(), r = H(n);
					{
						let e = X(() => (q(s), q(d), V(() => q(s).busy || q(s).analysisRunning || q(s).downloadRunning || q(d).browserOnly)));
						j(r, {
							small: !0,
							fill: !0,
							get disabled() {
								return q(e);
							},
							onClick: () => $.chooseDirectory(),
							children: (e, t) => {
								E();
								var n = J();
								G((e) => O(n, e), [() => (U(Q), V(() => Q("chooseFolder")))]), A(e, n);
							},
							$$slots: { default: !0 }
						});
					}
					var i = M(r, 2), a = R(i, !0), o = M(i, 2), l = (e) => {
						{
							let t = X(() => (q(s), V(() => q(s).busy || q(s).currentTask?.state === "stopping")));
							j(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return q(t);
								},
								onClick: () => $.stopDownload(),
								children: (e, t) => {
									E();
									var n = J();
									G((e) => O(n, e), [() => (q(s), U(Q), V(() => q(s).currentTask?.state === "stopping" ? Q("stopping") : Q("stop")))]), A(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					}, u = (e) => {
						j(e, {
							small: !0,
							fill: !0,
							class: "primary-action",
							get disabled() {
								return q(d), V(() => q(d).disabled);
							},
							onClick: () => $.downloadSelected(),
							children: (e, t) => {
								E();
								var n = J();
								G((e) => O(n, e), [() => (U(Q), V(() => Q("download")))]), A(e, n);
							},
							$$slots: { default: !0 }
						});
					};
					p(o, (e) => {
						q(s), V(() => q(s).downloadRunning) ? e(l) : e(u, -1);
					}), c(n), G((e, t) => {
						i.disabled = (q(s), q(d), V(() => q(s).busy || q(s).analysisRunning || q(s).downloadRunning || q(d).browserOnly || !q(s).outputDirectory)), f(i, "aria-label", e), O(a, t);
					}, [() => (U(Q), V(() => Q("openDownloadFolder"))), () => (q(d), U(Q), q(s), V(() => q(d).browserOnly ? Q("browserDownloadDestination") : q(s).outputDirectory || Q("downloadLocation")))]), K("click", i, () => $.openDirectory()), A(e, n);
				},
				$$slots: { default: !0 }
			}), A(e, n);
		},
		$$slots: { default: !0 }
	}), i(), o();
}
fe(["click"]);
// src/popup/pages/DetailPage.svelte
var jr = e("<!> <!>", 1), Mr = e("<div class=\"file-name-value\"><div class=\"file-name-editor\"><textarea rows=\"3\" wrap=\"soft\" maxlength=\"200\" spellcheck=\"false\"></textarea> <button type=\"button\" class=\"file-name-clear\"><!></button></div> <span class=\"file-name-hint\"> </span></div>"), Nr = e("<span class=\"format-choice-summary\"> </span>"), Pr = e("<option> </option>"), Fr = e("<select></select>"), Ir = e("<select><option> </option><option> </option><option> </option></select>"), Lr = e("<select><option> </option><!></select>"), Rr = e("<!> <!> <!> <!> <!> <!> <!> <!> <!>", 1), zr = e("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!> <!>", 1);
function Br(e, r) {
	be(r, !1);
	let o = () => t($, "$controller", s), [s, l] = ce(), d = Y(), h = Y(), g = Y(), v = Y(), y = Y(), C = Y(), w = a(r, "itemIndex", 8), T = Y();
	function D(e) {
		$.setChoice(q(d), { contentKind: e });
	}
	function k(e) {
		let t = e.currentTarget.value.replace(/[\r\n]+/g, " ");
		t !== e.currentTarget.value && (e.currentTarget.value = t), $.setChoice(q(d), { fileName: t }, !1);
	}
	function ee(e) {
		e.key === "Enter" && !e.isComposing && e.preventDefault();
	}
	function N() {
		$.setChoice(q(d), { fileName: "" }, !1), q(T)?.focus();
	}
	function P(e) {
		$.setChoice(q(d), { outputFormat: e.currentTarget.value });
	}
	function te(e) {
		$.setChoice(q(d), { thumbnailMode: e.currentTarget.value });
	}
	function ne(e) {
		let t = e.currentTarget.value, n = q(g)?.subtitles.find((e) => e.language === t), r = q(y) && ["download", "embed"].includes(q(h).analysis?.subtitleMode) ? q(h).analysis.subtitleMode : "download", i = ["download", "embed"].includes(q(g)?.choice.subtitleMode) ? q(g).choice.subtitleMode : r;
		$.setChoice(q(d), {
			subtitleLanguage: t,
			subtitleAutomatic: !!n?.automatic,
			subtitleMode: t ? i : "off"
		}, !1);
	}
	function oe(e) {
		let t = e.currentTarget.value;
		$.setChoice(q(d), {
			subtitleMode: t,
			...t === "off" ? {
				subtitleLanguage: "",
				subtitleAutomatic: !1
			} : {}
		}, !1);
	}
	function se(e) {
		let t = e.currentTarget.checked;
		$.setChoice(q(d), { chapterMode: t ? "download" : "off" });
	}
	function B(e) {
		$.setChoice(q(d), { chapterMode: e.currentTarget.value });
	}
	L(() => U(w()), () => {
		F(d, Number(w()));
	}), L(() => o(), () => {
		F(h, o());
	}), L(() => (q(h), q(d)), () => {
		F(g, Pn(q(h), q(d)));
	}), L(() => q(h), () => {
		F(v, je(q(h).analysis?.host, "postprocess.thumbnail-mode.v1"));
	}), L(() => q(h), () => {
		F(y, je(q(h).analysis?.host, "postprocess.subtitle-mode.v1"));
	}), L(() => q(h), () => {
		F(C, je(q(h).analysis?.host, "postprocess.chapter-mode.v1"));
	}), ie(), _(), I(e, {
		name: "detail",
		children: (e, t) => {
			var r = jr(), i = z(r);
			{
				let e = X(() => (U(Q), V(() => Q("downloadContent"))));
				le(i, {
					get title() {
						return q(e);
					},
					backLink: !0
				});
			}
			var a = M(i, 2), o = (e) => {
				var t = zr(), r = z(t), i = H(r);
				{
					let e = X(() => (q(g), V(() => [q(g).item.thumbnail].filter(Boolean))));
					Hn(i, {
						get sources() {
							return q(e);
						},
						get siteIcon() {
							return q(h), V(() => q(h).sourceSiteIconUrl);
						}
					});
				}
				var a = M(i, 2), o = H(a), s = R(o, !0), l = M(o), _ = R(l, !0);
				c(a), c(r);
				var w = M(r, 2), I = (e) => {
					Z(e, {
						inset: !0,
						children: (e, t) => {
							he(e, {
								strong: !0,
								children: (e, t) => {
									var n = jr(), r = z(n);
									{
										let e = X(() => (q(g), V(() => q(g).choice.contentKind === "video")));
										j(r, {
											get active() {
												return q(e);
											},
											onClick: () => D("video"),
											children: (e, t) => {
												E();
												var n = J();
												G((e) => O(n, e), [() => (U(Q), V(() => Q("video")))]), A(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									var i = M(r, 2);
									{
										let e = X(() => (q(g), V(() => q(g).choice.contentKind === "audio")));
										j(i, {
											get active() {
												return q(e);
											},
											onClick: () => D("audio"),
											children: (e, t) => {
												E();
												var n = J();
												G((e) => O(n, e), [() => (U(Q), V(() => Q("audioOnly")))]), A(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									A(e, n);
								},
								$$slots: { default: !0 }
							});
						},
						$$slots: { default: !0 }
					});
				};
				p(w, (e) => {
					q(g), V(() => q(g).contentKinds.length > 1) && e(I);
				});
				var L = M(w, 2);
				re(L, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var r = Rr(), i = z(r);
						{
							let e = (e) => {
								var t = Mr(), n = H(t), r = H(n);
								ve(r), b(r, (e) => F(T, e), () => q(T));
								var i = M(r, 2);
								Jn(H(i), { name: "close" }), c(i), c(n);
								var a = M(n, 2), o = R(a, !0);
								c(t), G((e, t, n) => {
									f(r, "id", `file-name-${q(d)}`), f(r, "aria-label", e), f(r, "aria-describedby", `file-name-hint-${q(d)}`), S(r, (q(g), V(() => q(g).choice.fileName))), f(i, "aria-label", t), f(i, "aria-controls", `file-name-${q(d)}`), i.disabled = (q(g), V(() => !q(g).choice.fileName)), f(a, "id", `file-name-hint-${q(d)}`), O(o, n);
								}, [
									() => (U(Q), V(() => Q("fileName"))),
									() => (U(Q), V(() => Q("clearFileName"))),
									() => (U(Q), V(() => Q("fileNameBaseHint")))
								]), K("input", r, k), K("keydown", r, ee), K("click", i, N), A(e, t);
							}, t = X(() => (U(Q), V(() => Q("fileName"))));
							W(i, {
								class: "file-name-option",
								get title() {
									return q(t);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var a = M(i, 2), o = (e) => {
							{
								let t = (e) => {
									var t = Nr(), n = R(t, !0);
									G(() => O(n, (q(g), V(() => q(g).videoSummary)))), A(e, t);
								}, n = X(() => (U(Q), V(() => Q("videoFormat")))), r = X(() => `/item/${q(d)}/format/video/`);
								W(e, {
									get title() {
										return q(n);
									},
									get link() {
										return q(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						p(a, (e) => {
							q(g), V(() => q(g).choice.contentKind === "video") && e(o);
						});
						var s = M(a, 2), l = (e) => {
							{
								let t = (e) => {
									var t = Nr(), n = R(t, !0);
									G(() => O(n, (q(g), V(() => q(g).audioSummary)))), A(e, t);
								}, n = X(() => (U(Q), V(() => Q("audioFormat")))), r = X(() => `/item/${q(d)}/format/audio/`);
								W(e, {
									get title() {
										return q(n);
									},
									get link() {
										return q(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						p(s, (e) => {
							q(g), V(() => q(g).choice.contentKind === "audio" || q(g).showAudioFormat) && e(l);
						});
						var h = M(s, 2);
						{
							let e = X(() => (U(Q), V(() => Q("output")))), t = X(() => (U(Q), V(() => ({
								openIn: "page",
								pageTitle: Q("output"),
								searchbar: !1,
								scrollToSelectedItem: !0
							}))));
							W(h, {
								get title() {
									return q(e);
								},
								smartSelect: !0,
								get smartSelectParams() {
									return q(t);
								},
								children: (e, t) => {
									var r = Fr();
									u(r, 5, () => (q(g), V(() => q(g).outputs)), m, (e, t) => {
										var n = Pr(), r = R(n, !0), i = {};
										G((e) => {
											O(r, e), i !== (i = q(t)) && (n.value = (n.__value = i) ?? "");
										}, [() => (q(t), V(() => q(t).toUpperCase()))]), A(e, n);
									}), c(r);
									var i;
									Ce(r), G(() => {
										f(r, "name", `output-format-${q(d)}`), i !== (i = (q(g), V(() => q(g).choice.outputFormat))) && (r.value = (r.__value = i) ?? "", n(r, i));
									}), K("change", r, P), A(e, r);
								},
								$$slots: { default: !0 }
							});
						}
						var _ = M(h, 2), w = (e) => {
							{
								let t = X(() => (U(Q), V(() => Q("thumbnailMode")))), r = X(() => (U(Q), V(() => ({
									openIn: "page",
									pageTitle: Q("thumbnailMode"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								W(e, {
									get title() {
										return q(t);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return q(r);
									},
									children: (e, t) => {
										var r = Ir(), i = H(r), a = R(i, !0);
										i.value = i.__value = "off";
										var o = M(i), s = R(o, !0);
										o.value = o.__value = "download";
										var l = M(o), u = R(l, !0);
										l.value = l.__value = "embed", c(r);
										var p;
										Ce(r), G((e, t, i) => {
											f(r, "name", `thumbnail-mode-${q(d)}`), O(a, e), O(s, t), O(u, i), p !== (p = (q(g), V(() => q(g).choice.thumbnailMode))) && (r.value = (r.__value = p) ?? "", n(r, p));
										}, [
											() => (U(Q), V(() => Q("thumbnailOff"))),
											() => (U(Q), V(() => Q("thumbnailDownload"))),
											() => (U(Q), V(() => Q("thumbnailEmbed")))
										]), K("change", r, te), A(e, r);
									},
									$$slots: { default: !0 }
								});
							}
						};
						p(_, (e) => {
							q(v) && e(w);
						});
						var E = M(_, 2), D = (e) => {
							var t = jr(), r = z(t);
							{
								let e = X(() => (U(Q), V(() => Q("subtitles")))), t = X(() => (U(Q), V(() => ({
									openIn: "page",
									pageTitle: Q("subtitles"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								W(r, {
									get title() {
										return q(e);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return q(t);
									},
									children: (e, t) => {
										var r = Lr(), i = H(r), a = R(i, !0);
										i.value = i.__value = "";
										var o = M(i);
										u(o, 1, () => (q(g), V(() => q(g).subtitles)), m, (e, t) => {
											var n = Pr(), r = R(n), i = {};
											G((e) => {
												O(r, `${q(t), V(() => q(t).label || q(t).language) ?? ""}${e ?? ""}`), i !== (i = (q(t), V(() => q(t).language))) && (n.value = (n.__value = i) ?? "");
											}, [() => (q(t), U(Q), V(() => q(t).automatic ? ` · ${Q("automatic")}` : ""))]), A(e, n);
										}), c(r);
										var s;
										Ce(r), G((e) => {
											f(r, "name", `subtitle-${q(d)}`), O(a, e), s !== (s = (q(g), V(() => q(g).choice.subtitleLanguage || ""))) && (r.value = (r.__value = s) ?? "", n(r, s));
										}, [() => (U(Q), V(() => Q("noSubtitles")))]), K("change", r, ne), A(e, r);
									},
									$$slots: { default: !0 }
								});
							}
							var i = M(r, 2), a = (e) => {
								{
									let t = X(() => (U(Q), V(() => Q("subtitleMode")))), r = X(() => (U(Q), V(() => ({
										openIn: "page",
										pageTitle: Q("subtitleMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									W(e, {
										get title() {
											return q(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return q(r);
										},
										children: (e, t) => {
											var r = Ir(), i = H(r), a = R(i, !0);
											i.value = i.__value = "off";
											var o = M(i), s = R(o, !0);
											o.value = o.__value = "download";
											var l = M(o), u = R(l, !0);
											l.value = l.__value = "embed", c(r);
											var p;
											Ce(r), G((e, t, i) => {
												f(r, "name", `subtitle-mode-${q(d)}`), O(a, e), O(s, t), O(u, i), p !== (p = (q(g), V(() => q(g).choice.subtitleMode))) && (r.value = (r.__value = p) ?? "", n(r, p));
											}, [
												() => (U(Q), V(() => Q("subtitleOff"))),
												() => (U(Q), V(() => Q("subtitleDownload"))),
												() => (U(Q), V(() => Q("subtitleEmbed")))
											]), K("change", r, oe), A(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							};
							p(i, (e) => {
								q(y), q(g), V(() => q(y) && q(g).choice.subtitleLanguage) && e(a);
							}), A(e, t);
						};
						p(E, (e) => {
							q(g), V(() => q(g).choice.contentKind === "video" && q(g).subtitles.length > 0) && e(D);
						});
						var j = M(E, 2);
						{
							let e = (e) => {
								var t = Nr(), n = R(t, !0);
								G(() => O(n, (q(g), V(() => q(g).timeRangeSummary)))), A(e, t);
							}, t = X(() => (U(Q), V(() => Q("downloadRange")))), n = X(() => `/item/${q(d)}/time-range/`);
							W(j, {
								get title() {
									return q(t);
								},
								get link() {
									return q(n);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var I = M(j, 2), L = (e) => {
							{
								let t = (e) => {
									var t = Nr(), n = R(t, !0);
									G(() => O(n, (q(g), V(() => q(g).chapterRangeSummary)))), A(e, t);
								}, n = X(() => (U(Q), V(() => Q("chapterRange")))), r = X(() => `/item/${q(d)}/chapter-range/`);
								W(e, {
									get title() {
										return q(n);
									},
									get link() {
										return q(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						p(I, (e) => {
							q(g), V(() => q(g).item.chapters?.length) && e(L);
						});
						var re = M(I, 2), ie = (e) => {
							var t = x(), r = z(t), i = (e) => {
								{
									let t = X(() => (U(Q), V(() => Q("chapterMode")))), r = X(() => (U(Q), V(() => ({
										openIn: "page",
										pageTitle: Q("chapterMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									W(e, {
										get title() {
											return q(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return q(r);
										},
										children: (e, t) => {
											var r = Ir(), i = H(r), a = R(i, !0);
											i.value = i.__value = "off";
											var o = M(i), s = R(o, !0);
											o.value = o.__value = "download";
											var l = M(o), u = R(l, !0);
											l.value = l.__value = "embed", c(r);
											var p;
											Ce(r), G((e, t, i) => {
												f(r, "name", `chapter-mode-${q(d)}`), O(a, e), O(s, t), O(u, i), p !== (p = (q(g), V(() => q(g).choice.chapterMode))) && (r.value = (r.__value = p) ?? "", n(r, p));
											}, [
												() => (U(Q), V(() => Q("chapterOff"))),
												() => (U(Q), V(() => Q("chapterDownload"))),
												() => (U(Q), V(() => Q("chapterEmbed")))
											]), K("change", r, B), A(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}, a = (e) => {
								{
									let t = (e) => {
										{
											let t = X(() => (q(g), V(() => q(g).choice.chapters === "split")));
											ae(e, {
												get checked() {
													return q(t);
												},
												onChange: se
											});
										}
									}, n = X(() => (U(Q), V(() => Q("chapters"))));
									W(e, {
										get title() {
											return q(n);
										},
										after: t,
										$$slots: { after: !0 }
									});
								}
							};
							p(r, (e) => {
								q(C) ? e(i) : e(a, -1);
							}), A(e, t);
						};
						p(re, (e) => {
							q(g), V(() => q(g).item.chapterCount > 0) && e(ie);
						}), A(e, r);
					},
					$$slots: { default: !0 }
				}), G((e) => {
					O(s, (q(g), V(() => q(g).item.title || q(g).item.url))), O(_, e);
				}, [() => (U(En), q(g), V(() => En(q(g).item.duration)))]), A(e, t);
			}, s = (e) => {
				re(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = X(() => (U(Q), V(() => Q("noFormats"))));
							W(e, { get title() {
								return q(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			p(a, (e) => {
				q(g) ? e(o) : e(s, -1);
			}), A(e, r);
		},
		$$slots: { default: !0 }
	}), i(), l();
}
fe([
	"input",
	"keydown",
	"click",
	"change"
]);
// src/popup/pages/GalleryDetailPage.svelte
var Vr = e("<span class=\"format-choice-summary\"> </span>"), Hr = e("<!> <!>", 1), Ur = e("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!>", 1);
function Wr(e, n) {
	be(n, !1);
	let r = () => t($, "$controller", o), [o, s] = ce(), l = Y(), u = Y(), d = Y(), f = Y(), m = Y(), h = a(n, "galleryIndex", 8);
	L(() => U(h()), () => {
		F(l, Number(h()));
	}), L(() => r(), () => {
		F(u, r());
	}), L(() => q(u), () => {
		F(d, Ae(q(u).analysisByBackend.g?.items || [], q(u).sourceUrl));
	}), L(() => (q(d), q(l)), () => {
		F(f, q(d)[q(l)]);
	}), L(() => (q(f), q(u)), () => {
		F(m, q(f) ? $.galleryModeForGroup(q(f), q(u)) : "browser-files");
	}), ie(), _(), I(e, {
		name: "gallery-detail",
		children: (e, t) => {
			var n = Hr(), r = z(n);
			{
				let e = X(() => (U(Q), V(() => Q("downloadContent"))));
				le(r, {
					get title() {
						return q(e);
					},
					backLink: !0
				});
			}
			var i = M(r, 2), a = (e) => {
				var t = Ur(), n = z(t), r = H(n);
				{
					let e = X(() => (q(f), V(() => [q(f).thumbnail].filter(Boolean))));
					Hn(r, {
						get sources() {
							return q(e);
						},
						get siteIcon() {
							return q(u), V(() => q(u).sourceSiteIconUrl);
						}
					});
				}
				var i = M(r, 2), a = H(i), o = R(a, !0), s = M(a), d = R(s, !0);
				c(i), c(n);
				var h = M(n, 2);
				re(h, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Hr(), r = z(n), i = (e) => {
							{
								let t = (e) => {
									var t = Vr(), n = R(t, !0);
									G((e) => O(n, e), [() => (U(De), U(Me), q(f), q(u), V(() => De(Me(q(f), q(u)))))]), A(e, t);
								}, n = X(() => (U(Q), V(() => Q("downloadRange")))), r = X(() => `/gallery/${q(l)}/range/`), i = X(() => (q(u), V(() => q(u).busy || q(u).downloadRunning || q(u).analysisRunning)));
								W(e, {
									get title() {
										return q(n);
									},
									get link() {
										return q(r);
									},
									get disabled() {
										return q(i);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						p(r, (e) => {
							q(f), V(() => q(f).sourceScope === "timeline") && e(i);
						});
						var a = M(r, 2);
						{
							let e = (e) => {
								var t = Vr(), n = R(t, !0);
								G((e) => O(n, e), [() => (U(Q), U(st), q(m), V(() => Q(st(q(m)))))]), A(e, t);
							}, t = X(() => (U(Q), V(() => Q("galleryDownloadMode")))), n = X(() => `/gallery/${q(l)}/format/`), r = X(() => (q(u), V(() => q(u).busy || q(u).downloadRunning || q(u).analysisRunning)));
							W(a, {
								get title() {
									return q(t);
								},
								get link() {
									return q(n);
								},
								get disabled() {
									return q(r);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						A(e, n);
					},
					$$slots: { default: !0 }
				}), G((e) => {
					O(o, (q(f), V(() => q(f).title || q(f).sourcePageUrl))), O(d, e);
				}, [() => (q(f), U(Q), V(() => [q(f).date, Q("galleryMediaCount", { count: q(f).media.length })].filter(Boolean).join(" · ")))]), A(e, t);
			}, o = (e) => {
				re(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = X(() => (U(Q), V(() => Q("noFormats"))));
							W(e, { get title() {
								return q(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			p(i, (e) => {
				q(f) ? e(a) : e(o, -1);
			}), A(e, n);
		},
		$$slots: { default: !0 }
	}), i(), s();
}
// src/popup/pages/GalleryFormatPage.svelte
var Gr = e("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <span> </span>", 1), Kr = e("<div class=\"gallery-format-choices\" role=\"radiogroup\"></div>"), qr = e("<!> <!>", 1);
function Jr(e, n) {
	be(n, !1);
	let r = () => t($, "$controller", o), [o, s] = ce(), d = Y(), g = Y(), v = Y(), y = Y(), b = a(n, "galleryIndex", 8);
	L(() => U(b()), () => {
		F(d, Number(b()));
	}), L(() => r(), () => {
		F(g, r());
	}), L(() => (q(g), q(d)), () => {
		F(v, Ae(q(g).analysisByBackend.g?.items || [], q(g).sourceUrl)[q(d)]);
	}), L(() => (q(v), q(g)), () => {
		F(y, q(v) ? $.galleryModeForGroup(q(v), q(g)) : "");
	}), ie(), _(), I(e, {
		name: "gallery-format",
		children: (e, t) => {
			var n = qr(), r = z(n);
			{
				let e = X(() => (U(Q), V(() => Q("galleryDownloadMode"))));
				le(r, {
					get title() {
						return q(e);
					},
					backLink: !0
				});
			}
			var i = M(r, 2), a = (e) => {
				var t = Kr();
				u(t, 5, () => at, m, (e, t) => {
					{
						let n = X(() => `gallery-format-row${q(y) === q(t) ? " selected" : ""}`), r = X(() => q(y) === q(t));
						oe(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return q(n);
							},
							role: "radio",
							get "aria-checked"() {
								return q(r);
							},
							onClick: () => $.setGalleryDownloadMode(q(t), q(v).key),
							children: (e, n) => {
								var r = Gr(), i = z(r), a = H(i);
								l(a), c(i);
								var o = M(i, 2), s = R(o, !0);
								G((e) => {
									f(a, "name", `gallery-format-${q(d)}`), S(a, q(t)), h(a, q(y) === q(t)), O(s, e);
								}, [() => (U(Q), U(st), q(t), V(() => Q(st(q(t)))))]), A(e, r);
							},
							$$slots: { default: !0 }
						});
					}
				}), c(t), G((e) => f(t, "aria-label", e), [() => (U(Q), V(() => Q("galleryDownloadMode")))]), A(e, t);
			}, o = (e) => {
				Z(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						E();
						var n = J();
						G((e) => O(n, e), [() => (U(Q), V(() => Q("noFormats")))]), A(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			p(i, (e) => {
				q(v) ? e(a) : e(o, -1);
			}), A(e, n);
		},
		$$slots: { default: !0 }
	}), i(), s();
}
// src/popup/pages/GalleryRangePage.svelte
var Yr = e("<option> </option><option> </option><option> </option><option> </option>", 1), Xr = e("<!> <!>", 1), Zr = e("<div class=\"range-actions\"><!></div>"), Qr = e("<!> <!> <!> <!>", 1);
function $r(e, n) {
	be(n, !1);
	let r = () => t($, "$controller", o), [o, s] = ce(), l = Y(), d = Y(), f = Y(), h = Y(), g = a(n, "galleryIndex", 8), v = Y(!1), y = Y("posts"), b = Y(10), S = Y(7), C = Y("");
	function w(e) {
		try {
			return we(e), !0;
		} catch {
			return !1;
		}
	}
	L(() => r(), () => {
		F(l, r());
	}), L(() => (q(l), U(g())), () => {
		F(d, Ae(q(l).analysisByBackend.g?.items || [], q(l).sourceUrl)[Number(g())]);
	}), L(() => (q(d), q(v), q(l)), () => {
		if (q(d) && !q(v)) {
			let e = Me(q(d), q(l));
			F(y, e.kind), F(b, e.count || 10), F(S, e.days || 7), F(C, e.date || ""), F(v, !0);
		}
	}), L(() => (q(y), q(b), q(S), q(C)), () => {
		F(f, q(y) === "posts" ? {
			kind: q(y),
			count: Number(q(b))
		} : q(y) === "recent" ? {
			kind: q(y),
			days: Number(q(S))
		} : q(y) === "since" ? {
			kind: q(y),
			date: q(C)
		} : { kind: q(y) });
	}), L(() => q(f), () => {
		F(h, w(q(f)));
	}), ie(), _(), I(e, {
		name: "gallery-range",
		children: (e, t) => {
			var n = Xr(), r = z(n);
			{
				let e = X(() => (U(Q), V(() => Q("downloadRange"))));
				le(r, {
					get title() {
						return q(e);
					},
					backLink: !0
				});
			}
			var i = M(r, 2), a = (e) => {
				var t = Qr(), n = z(t);
				re(n, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Xr(), r = z(n);
						{
							let e = X(() => (U(Q), V(() => Q("timelineRangeMethod"))));
							ue(r, {
								get label() {
									return q(e);
								},
								type: "select",
								get value() {
									return q(y);
								},
								onChange: (e) => F(y, e.currentTarget.value),
								children: (e, t) => {
									var n = Yr(), r = z(n), i = R(r, !0);
									r.value = r.__value = "posts";
									var a = M(r), o = R(a, !0);
									a.value = a.__value = "recent";
									var s = M(a), c = R(s, !0);
									s.value = s.__value = "since";
									var l = M(s), u = R(l, !0);
									l.value = l.__value = "all", G((e, t, n, r) => {
										O(i, e), O(o, t), O(c, n), O(u, r);
									}, [
										() => (U(Q), V(() => Q("rangePosts"))),
										() => (U(Q), V(() => Q("rangeTime"))),
										() => (U(Q), V(() => Q("rangeSinceChoice"))),
										() => (U(Q), V(() => Q("rangeAll")))
									]), A(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						var i = M(r, 2), a = (e) => {
							{
								let t = X(() => (U(Q), V(() => Q("rangeCount"))));
								ue(e, {
									get label() {
										return q(t);
									},
									type: "number",
									min: "1",
									step: "1",
									get value() {
										return q(b);
									},
									onInput: (e) => F(b, e.currentTarget.value)
								});
							}
						}, o = (e) => {
							{
								let t = X(() => (U(Q), V(() => Q("rangeDays"))));
								ue(e, {
									get label() {
										return q(t);
									},
									type: "number",
									min: "1",
									max: "36500",
									step: "1",
									get value() {
										return q(S);
									},
									onInput: (e) => F(S, e.currentTarget.value)
								});
							}
						}, s = (e) => {
							{
								let t = X(() => (U(Q), V(() => Q("rangeDate"))));
								ue(e, {
									get label() {
										return q(t);
									},
									type: "date",
									get value() {
										return q(C);
									},
									onInput: (e) => F(C, e.currentTarget.value)
								});
							}
						};
						p(i, (e) => {
							q(y) === "posts" ? e(a) : q(y) === "recent" ? e(o, 1) : q(y) === "since" && e(s, 2);
						}), A(e, n);
					},
					$$slots: { default: !0 }
				});
				var r = M(n, 2), i = (e) => {
					Z(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = x(), r = z(n);
							u(r, 0, () => [
								10,
								50,
								100
							], m, (e, t) => {
								{
									let n = X(() => (q(b), V(() => Number(q(b)) === t ? "button button-active" : "button button-outline")));
									oe(e, {
										get class() {
											return q(n);
										},
										onClick: () => F(b, t),
										children: (e, n) => {
											E();
											var r = J();
											G((e) => O(r, e), [() => (U(Q), V(() => Q("rangeLatest", { count: t })))]), A(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), A(e, n);
						},
						$$slots: { default: !0 }
					});
				}, a = (e) => {
					Z(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = x(), r = z(n);
							u(r, 0, () => [
								1,
								7,
								30
							], m, (e, t) => {
								{
									let n = X(() => (q(S), V(() => Number(q(S)) === t ? "button button-active" : "button button-outline")));
									oe(e, {
										get class() {
											return q(n);
										},
										onClick: () => F(S, t),
										children: (e, n) => {
											E();
											var r = J();
											G((e) => O(r, e), [() => (U(Q), V(() => Q("rangeRecentDays", { days: t })))]), A(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), A(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				p(r, (e) => {
					q(y) === "posts" ? e(i) : q(y) === "recent" && e(a, 1);
				});
				var o = M(r, 2), s = (e) => {
					Z(e, {
						class: "range-error",
						children: (e, t) => {
							E();
							var n = J();
							G((e) => O(n, e), [() => (U(Q), V(() => Q("rangeInvalid")))]), A(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				p(o, (e) => {
					q(h) || e(s);
				});
				var l = M(o, 2);
				pe(l, {
					bottom: !0,
					class: "range-toolbar",
					children: (e, t) => {
						var n = Zr(), r = H(n);
						{
							let e = X(() => !q(h) || void 0);
							oe(r, {
								back: !0,
								href: "#",
								class: "button button-fill",
								get disabled() {
									return q(e);
								},
								onClick: () => q(h) && $.setGalleryRange(q(d).key, q(f)),
								children: (e, t) => {
									E();
									var n = J();
									G((e) => O(n, e), [() => (U(Q), V(() => Q("confirm")))]), A(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						c(n), A(e, n);
					},
					$$slots: { default: !0 }
				}), A(e, t);
			};
			p(i, (e) => {
				q(d), V(() => q(d)?.sourceScope === "timeline") && e(a);
			}), A(e, n);
		},
		$$slots: { default: !0 }
	}), i(), s();
}
// src/popup/pages/FormatPage.svelte
var ei = e("<span> </span> <span> </span> <span> </span> <span> </span> <span> </span>", 1), ti = e("<span> </span> <span> </span> <span> </span> <span> </span>", 1), ni = e("<span class=\"format-cell\"> </span>"), ri = e("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <!>", 1), ii = e("<div role=\"radiogroup\"><div class=\"format-header\" role=\"row\"><span aria-hidden=\"true\"></span> <!></div> <!></div>"), ai = e("<!> <!>", 1);
function oi(e, n) {
	be(n, !1);
	let r = () => t($, "$controller", o), [o, s] = ce(), g = Y(), v = Y(), y = Y(), b = Y(), x = Y(), C = Y(), w = Y(), T = a(n, "itemIndex", 8), D = a(n, "formatKind", 8);
	function k(e) {
		if (q(v)) return [
			String(e.language || "").trim() || "—",
			Tn(e.sampleRate) || "—",
			wn(e.audioCodec || e.codec) || "—",
			Dn(e.bitrate) || "—",
			On(e.filesize, e.filesizeApproximate) || "—"
		];
		let t = [wn(e.codec), e.kind === "muxed" ? wn(e.audioCodec) : ""].filter(Boolean).join(" + ");
		return [
			e.resolution || "—",
			e.fps ? String(e.fps) : "—",
			t || "—",
			On(e.filesize, e.filesizeApproximate) || "—"
		];
	}
	function j(e) {
		$.setChoice(q(g), { [q(v) ? "audioFormat" : "videoFormat"]: String(e) });
	}
	L(() => U(T()), () => {
		F(g, Number(T()));
	}), L(() => U(D()), () => {
		F(v, D() === "audio");
	}), L(() => r(), () => {
		F(y, r());
	}), L(() => (q(y), q(g)), () => {
		F(b, Pn(q(y), q(g)));
	}), L(() => (q(b), q(v)), () => {
		F(x, q(b) ? q(v) ? q(b).audioFormats : q(b).videoFormats : []);
	}), L(() => (q(b), q(v)), () => {
		F(C, q(b) ? String(q(v) ? q(b).choice.audioFormat || "" : q(b).choice.videoFormat || "") : "");
	}), L(() => q(v), () => {
		F(w, Q(q(v) ? "audioFormat" : "videoFormat"));
	}), ie(), _(), I(e, {
		name: "format-grid",
		children: (e, t) => {
			var n = ai(), r = z(n);
			le(r, {
				get title() {
					return q(w);
				},
				backLink: !0
			});
			var i = M(r, 2), a = (e) => {
				var t = ii();
				let n;
				var r = H(t), i = M(H(r), 2), a = (e) => {
					var t = ei(), n = z(t), r = R(n, !0), i = M(n, 2), a = R(i, !0), o = M(i, 2), s = R(o, !0), c = M(o, 2), l = R(c, !0), u = M(c, 2), d = R(u, !0);
					G((e, t, n, i, o) => {
						O(r, e), O(a, t), O(s, n), O(l, i), O(d, o);
					}, [
						() => (U(Q), V(() => Q("language"))),
						() => (U(Q), V(() => Q("sampleRate"))),
						() => (U(Q), V(() => Q("codec"))),
						() => (U(Q), V(() => Q("bitrate"))),
						() => (U(Q), V(() => Q("size")))
					]), A(e, t);
				}, o = (e) => {
					var t = ti(), n = z(t), r = R(n, !0), i = M(n, 2), a = R(i, !0), o = M(i, 2), s = R(o, !0), c = M(o, 2), l = R(c, !0);
					G((e, t, n, i) => {
						O(r, e), O(a, t), O(s, n), O(l, i);
					}, [
						() => (U(Q), V(() => Q("resolution"))),
						() => (U(Q), V(() => Q("fps"))),
						() => (U(Q), V(() => Q("codec"))),
						() => (U(Q), V(() => Q("size")))
					]), A(e, t);
				};
				p(i, (e) => {
					q(v) ? e(a) : e(o, -1);
				}), c(r);
				var s = M(r, 2);
				u(s, 1, () => q(x), m, (e, t) => {
					let n = X(() => (q(t), V(() => String(q(t).id)))), r = X(() => (q(t), V(() => k(q(t)))));
					{
						let t = X(() => `format-row${q(n) === q(C) ? " selected" : ""}`), i = X(() => q(n) === q(C));
						oe(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return q(t);
							},
							role: "radio",
							get "aria-checked"() {
								return q(i);
							},
							onClick: () => j(q(n)),
							children: (e, t) => {
								var i = ri(), a = z(i), o = H(a);
								l(o), c(a);
								var s = M(a, 2);
								u(s, 1, () => q(r), m, (e, t) => {
									var n = ni(), r = R(n, !0);
									G(() => O(r, q(t))), A(e, n);
								}), G(() => {
									f(o, "name", `${D()}-format-${q(g)}`), S(o, q(n)), h(o, q(n) === q(C));
								}), A(e, i);
							},
							$$slots: { default: !0 }
						});
					}
				}), c(t), G(() => {
					n = d(t, 1, "format-grid", null, n, { "audio-grid": q(v) }), f(t, "aria-label", q(w));
				}), A(e, t);
			}, o = (e) => {
				Z(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						E();
						var n = J();
						G((e) => O(n, e), [() => (U(Q), V(() => Q("noFormats")))]), A(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			p(i, (e) => {
				q(x), V(() => q(x).length) ? e(a) : e(o, -1);
			}), A(e, n);
		},
		$$slots: { default: !0 }
	}), i(), s();
}
// src/popup/pages/TimeRangePage.svelte
var si = e("<!> <!>", 1), ci = e("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), li = e("<div class=\"range-actions\"><!> <!></div>"), ui = e("<!> <!> <!> <!> <!>", 1);
function di(e, n) {
	be(n, !1);
	let r = () => t($, "$controller", o), [o, s] = ce(), l = Y(), u = Y(), d = Y(), f = Y(), m = Y(), h = Y(), g = Y(), v = Y(), y = a(n, "itemIndex", 8), b = Y(!1), x = Y("00:00:00"), S = Y("");
	function C(e) {
		F(x, e.currentTarget.value);
	}
	function w(e) {
		F(S, e.currentTarget.value);
	}
	function T() {
		q(v) && $.setChoice(q(l), {
			rangeStartSeconds: q(f),
			rangeEndSeconds: q(m),
			chapterIndices: [],
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function D() {
		$.setChoice(q(l), {
			rangeStartSeconds: null,
			rangeEndSeconds: null
		}, !1);
	}
	L(() => U(y()), () => {
		F(l, Number(y()));
	}), L(() => r(), () => {
		F(u, r());
	}), L(() => (q(u), q(l)), () => {
		F(d, Pn(q(u), q(l)));
	}), L(() => (q(d), q(b), _t), () => {
		if (q(d) && !q(b)) {
			F(x, vt(q(d).timeRange?.startSeconds || 0));
			let e = _t(q(d).item.duration);
			F(S, q(d).timeRange ? vt(q(d).timeRange.endSeconds) : e === null ? "" : vt(e)), F(b, !0);
		}
	}), L(() => q(x), () => {
		F(f, _t(q(x)));
	}), L(() => q(S), () => {
		F(m, _t(q(S)));
	}), L(() => q(d), () => {
		F(h, _t(q(d)?.item.duration));
	}), L(() => (q(f), q(m), q(h)), () => {
		F(g, q(f) === null || q(m) === null ? "timeRangeInvalid" : q(m) <= q(f) ? "timeRangeOrderInvalid" : q(h) !== null && q(m) > q(h) ? "timeRangeBeyondDuration" : "");
	}), L(() => q(g), () => {
		F(v, !q(g));
	}), ie(), _(), I(e, {
		name: "time-range",
		children: (e, t) => {
			var n = ui(), r = z(n);
			{
				let e = X(() => (U(Q), V(() => Q("downloadRange"))));
				le(r, {
					get title() {
						return q(e);
					},
					backLink: !0
				});
			}
			var i = M(r, 2);
			Z(i, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					E();
					var n = J();
					G((e) => O(n, e), [() => (U(Q), V(() => Q("timeRangeHint")))]), A(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = M(i, 2);
			re(a, {
				strong: !0,
				inset: !0,
				class: "option-list",
				children: (e, t) => {
					var n = si(), r = z(n);
					{
						let e = X(() => (U(Q), V(() => Q("rangeStart"))));
						ue(r, {
							get label() {
								return q(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return q(x);
							},
							placeholder: "00:00:00",
							onInput: C
						});
					}
					var i = M(r, 2);
					{
						let e = X(() => (U(Q), V(() => Q("rangeEnd"))));
						ue(i, {
							get label() {
								return q(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return q(S);
							},
							placeholder: "00:00:00",
							onInput: w
						});
					}
					A(e, n);
				},
				$$slots: { default: !0 }
			});
			var o = M(a, 2), s = (e) => {
				Z(e, {
					inset: !0,
					class: "range-error",
					children: (e, t) => {
						E();
						var n = J();
						G((e) => O(n, e), [() => (U(Q), q(g), V(() => Q(q(g))))]), A(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			p(o, (e) => {
				q(g) && e(s);
			});
			var l = M(o, 2);
			pe(l, {
				bottom: !0,
				class: "range-toolbar",
				children: (e, t) => {
					var n = li(), r = H(n);
					oe(r, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: D,
						children: (e, t) => {
							E();
							var n = J();
							G((e) => O(n, e), [() => (U(Q), V(() => Q("fullVideo")))]), A(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = M(r, 2), a = (e) => {
						oe(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: T,
							children: (e, t) => {
								E();
								var n = J();
								G((e) => O(n, e), [() => (U(Q), V(() => Q("confirm")))]), A(e, n);
							},
							$$slots: { default: !0 }
						});
					}, o = (e) => {
						var t = ci(), n = R(t, !0);
						G((e) => O(n, e), [() => (U(Q), V(() => Q("confirm")))]), A(e, t);
					};
					p(i, (e) => {
						q(v) ? e(a) : e(o, -1);
					}), c(n), A(e, n);
				},
				$$slots: { default: !0 }
			}), A(e, n);
		},
		$$slots: { default: !0 }
	}), i(), s();
}
// src/popup/pages/ChapterRangePage.svelte
var fi = e("<!> <!>", 1), pi = e("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), mi = e("<div class=\"chapter-range-actions\"><!> <!></div>"), hi = e("<!> <!> <!> <!> <!>", 1);
function gi(e, n) {
	be(n, !1);
	let r = () => t($, "$controller", o), [o, s] = ce(), l = Y(), d = Y(), f = Y(), h = Y(), g = a(n, "itemIndex", 8), v = Y(!1), y = Y(/* @__PURE__ */ new Set());
	function b(e) {
		return `${vt(Math.floor(e.startMillis / 1e3))}–${vt(Math.floor(e.endMillis / 1e3))}`;
	}
	function S(e, t) {
		let n = new Set(q(y));
		t.currentTarget.checked ? n.add(e) : n.delete(e), F(y, n);
	}
	function C() {
		F(y, new Set(q(h).map((e, t) => t)));
	}
	function w() {
		F(y, /* @__PURE__ */ new Set());
	}
	function T() {
		q(y).size && $.setChoice(q(l), {
			chapterIndices: [...q(y)].sort((e, t) => e - t),
			rangeStartSeconds: null,
			rangeEndSeconds: null,
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function D() {
		$.setChoice(q(l), { chapterIndices: [] }, !1);
	}
	L(() => U(g()), () => {
		F(l, Number(g()));
	}), L(() => r(), () => {
		F(d, r());
	}), L(() => (q(d), q(l)), () => {
		F(f, Pn(q(d), q(l)));
	}), L(() => q(f), () => {
		F(h, q(f)?.item.chapters || []);
	}), L(() => (q(f), q(v)), () => {
		q(f) && !q(v) && (F(y, new Set(q(f).chapterIndices)), F(v, !0));
	}), ie(), _(), I(e, {
		name: "chapter-range",
		children: (e, t) => {
			var n = hi(), r = z(n);
			{
				let e = X(() => (U(Q), V(() => Q("chapterRange"))));
				le(r, {
					get title() {
						return q(e);
					},
					backLink: !0
				});
			}
			var i = M(r, 2);
			Z(i, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					E();
					var n = J();
					G((e) => O(n, e), [() => (U(Q), V(() => Q("chapterRangeHint")))]), A(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = M(i, 2);
			Z(a, {
				inset: !0,
				children: (e, t) => {
					he(e, {
						strong: !0,
						children: (e, t) => {
							var n = fi(), r = z(n);
							j(r, {
								onClick: C,
								children: (e, t) => {
									E();
									var n = J();
									G((e) => O(n, e), [() => (U(Q), V(() => Q("selectAll")))]), A(e, n);
								},
								$$slots: { default: !0 }
							});
							var i = M(r, 2);
							j(i, {
								onClick: w,
								children: (e, t) => {
									E();
									var n = J();
									G((e) => O(n, e), [() => (U(Q), V(() => Q("clearSelection")))]), A(e, n);
								},
								$$slots: { default: !0 }
							}), A(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var o = M(a, 2);
			re(o, {
				strong: !0,
				dividers: !0,
				outline: !0,
				inset: !0,
				children: (e, t) => {
					var n = x(), r = z(n);
					u(r, 1, () => q(h), m, (e, t, n) => {
						{
							let r = X(() => (q(y), V(() => q(y).has(n)))), i = X(() => (q(t), U(Q), V(() => q(t).title || Q("chapterNumber", { number: n + 1 })))), a = X(() => (q(t), V(() => b(q(t)))));
							W(e, {
								checkbox: !0,
								get checked() {
									return q(r);
								},
								get title() {
									return q(i);
								},
								get after() {
									return q(a);
								},
								onChange: (e) => S(n, e)
							});
						}
					}), A(e, n);
				},
				$$slots: { default: !0 }
			});
			var s = M(o, 2);
			pe(s, {
				bottom: !0,
				class: "chapter-range-toolbar",
				children: (e, t) => {
					var n = mi(), r = H(n);
					oe(r, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: D,
						children: (e, t) => {
							E();
							var n = J();
							G((e) => O(n, e), [() => (U(Q), V(() => Q("fullVideo")))]), A(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = M(r, 2), a = (e) => {
						oe(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: T,
							children: (e, t) => {
								E();
								var n = J();
								G((e) => O(n, e), [() => (U(Q), V(() => Q("confirm")))]), A(e, n);
							},
							$$slots: { default: !0 }
						});
					}, o = (e) => {
						var t = pi(), n = R(t, !0);
						G((e) => O(n, e), [() => (U(Q), V(() => Q("confirm")))]), A(e, t);
					};
					p(i, (e) => {
						q(y), V(() => q(y).size) ? e(a) : e(o, -1);
					}), c(n), A(e, n);
				},
				$$slots: { default: !0 }
			}), A(e, n);
		},
		$$slots: { default: !0 }
	}), i(), s();
}
// src/popup/routes.js
var _i = [
	{
		path: "/",
		component: Ar
	},
	{
		path: "/item/:itemIndex/",
		component: Br
	},
	{
		path: "/gallery/:galleryIndex/",
		component: Wr
	},
	{
		path: "/gallery/:galleryIndex/format/",
		component: Jr
	},
	{
		path: "/gallery/:galleryIndex/range/",
		component: $r
	},
	{
		path: "/item/:itemIndex/format/:formatKind/",
		component: oi
	},
	{
		path: "/item/:itemIndex/time-range/",
		component: di
	},
	{
		path: "/item/:itemIndex/chapter-range/",
		component: gi
	}
], vi = e("<input type=\"number\" step=\"1\"/>");
function yi(e, t) {
	be(t, !1);
	let n = a(t, "id", 8), r = a(t, "descriptionId", 8), o = a(t, "value", 8), s = a(t, "min", 8), c = a(t, "max", 8), u = a(t, "disabled", 8, !1), p = a(t, "onCommit", 8), m = Y(!1), h = Y(""), g = Y();
	function v(e) {
		return Math.max(s(), Math.min(c(), Math.round(e)));
	}
	function y() {
		let e = q(h).trim() === "" ? o() : Number(q(h)), t = Number.isFinite(e) ? v(e) : o();
		F(g, void 0), F(m, !1), F(h, String(t)), t !== o() && p()(t);
	}
	function b(e) {
		(e.key === "Enter" || e.key === "Escape") && (e.preventDefault(), e.key === "Escape" && F(h, String(o())), e.currentTarget.blur());
	}
	function x(e) {
		e.pointerType !== "mouse" || e.button !== 0 || q(m) || (F(g, {
			pointer: e.pointerId,
			startX: e.clientX,
			value: o(),
			moved: !1
		}), e.currentTarget.setPointerCapture(e.pointerId));
	}
	function C(e) {
		if (q(g)?.pointer !== e.pointerId) return;
		let t = e.clientX - q(g).startX;
		!q(g).moved && Math.abs(t) < 4 || (Se(g, q(g).moved = !0), F(h, String(v(q(g).value + t))));
	}
	function w(e) {
		if (q(g)?.pointer !== e.pointerId) return;
		let t = q(g).moved;
		F(g, void 0), t && e.currentTarget.blur();
	}
	function T(e) {
		q(g)?.pointer === e.pointerId && (F(h, String(o())), w(e));
	}
	L(() => (q(m), U(o())), () => {
		q(m) || F(h, String(o()));
	}), ie(), _();
	var E = vi();
	l(E);
	let D;
	G(() => {
		f(E, "id", n()), D = d(E, 1, "egui-number-control", null, D, { dragging: q(g)?.moved }), f(E, "min", s()), f(E, "max", c()), E.disabled = u(), f(E, "aria-describedby", r()), S(E, q(h));
	}), se("focus", E, () => F(m, !0)), se("blur", E, y), K("input", E, (e) => F(h, e.currentTarget.value)), K("keydown", E, b), K("pointerdown", E, x), K("pointermove", E, C), K("pointerup", E, w), se("pointercancel", E, T), A(e, E), i();
}
fe([
	"input",
	"keydown",
	"pointerdown",
	"pointermove",
	"pointerup"
]);
// src/options/ExtensionSettings.svelte
var bi = e("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span> <span class=\"tool-availability\"> </span></label>"), xi = e("<!> ", 1), Si = e("<p class=\"tool-settings-hint\"> </p>"), Ci = e("<p role=\"status\"> </p>"), wi = e("<div class=\"tool-settings-heading\"> </div> <!> <p class=\"tool-settings-hint\"> </p> <!> <!> <!>", 1), Ti = e("<div class=\"tool-settings-heading\">yt-dlp</div> <div class=\"tool-number-setting\"><label for=\"yt-dlp-fetch-limit\"> </label> <!></div> <p id=\"yt-dlp-fetch-limit-hint\" class=\"tool-settings-hint\"> </p>", 1), Ei = e("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"album-wheel\"/> <span> </span></label>"), Di = e("<p role=\"status\" class=\"error-message\"> </p>"), Oi = e("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <p class=\"tool-settings-hint\"> </p> <!>", 1), ki = e("<!> <!>", 1), Ai = e("<span> </span>"), ji = e("<!> <!> <!> <!> <!>", 1);
function Mi(e, n) {
	be(n, !1);
	let r = () => t($, "$controller", a), [a, o] = ce(), f = Y(), g = Y(), v = Y(null);
	s(() => {
		let e = async () => {
			let e = await hn().catch(() => void 0);
			e !== void 0 && F(v, e);
		};
		return e(), window.addEventListener("focus", e), () => window.removeEventListener("focus", e);
	}), L(() => r(), () => {
		F(f, r());
	}), L(() => q(f), () => {
		F(g, !q(f).preferencesLoaded || q(f).busy || q(f).analysisRunning || q(f).downloadRunning || q(f).toolDetectionRunning || q(f).toolPreferenceSaving);
	}), ie(), _();
	var y = ji(), b = z(y);
	Z(b, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = wi(), r = z(n), i = R(r, !0), a = M(r, 2);
			u(a, 0, () => ["y", "g"], m, (e, t) => {
				var n = bi(), r = H(n);
				l(r);
				var i = M(r, 2), a = R(i, !0), o = M(i, 2), s = R(o, !0);
				c(n), G((e) => {
					h(r, (q(f), V(() => q(f).analysisTools[t]))), r.disabled = q(g), O(a, t === "y" ? "yt-dlp" : "gallery-dl"), O(s, e);
				}, [() => (U(Q), q(f), V(() => Q(q(f).toolDetection?.[t] === !0 ? "toolAvailable" : q(f).toolDetection?.[t] === !1 ? "toolUnavailable" : "toolNotDetected")))]), K("change", r, (e) => $.setAnalysisTool(t, e.currentTarget.checked)), A(e, n);
			});
			var o = M(a, 2), s = R(o, !0), _ = M(o, 2);
			j(_, {
				small: !0,
				fill: !0,
				get disabled() {
					return q(g);
				},
				onClick: () => $.detectAnalysisTools(),
				children: (e, t) => {
					var n = xi(), r = z(n), i = (e) => {
						ye(e, {});
					};
					p(r, (e) => {
						q(f), V(() => q(f).toolDetectionRunning) && e(i);
					});
					var a = M(r, 1, !0);
					G((e) => O(a, e), [() => (U(Q), V(() => Q("detectTools")))]), A(e, n);
				},
				$$slots: { default: !0 }
			});
			var v = M(_, 2), y = (e) => {
				var t = Si(), n = R(t, !0);
				G((e) => O(n, e), [() => (U(Q), q(f), V(() => Q("lastToolDetection", { date: new Date(q(f).toolDetection.checkedAt).toLocaleString() })))]), A(e, t);
			};
			p(v, (e) => {
				q(f), V(() => q(f).toolDetection?.checkedAt) && e(y);
			});
			var b = M(v, 2), x = (e) => {
				var t = Ci();
				let n;
				var r = R(t, !0);
				G(() => {
					n = d(t, 1, "", null, n, { "error-message": q(f).toolSettingsError }), O(r, (q(f), V(() => q(f).toolSettingsMessage)));
				}), A(e, t);
			};
			p(b, (e) => {
				q(f), V(() => q(f).toolSettingsMessage) && e(x);
			}), G((e, t) => {
				O(i, e), O(s, t);
			}, [() => (U(Q), V(() => Q("analysisTools"))), () => (U(Q), V(() => Q("analysisToolsHint")))]), A(e, n);
		},
		$$slots: { default: !0 }
	});
	var C = M(b, 2);
	Z(C, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Ti(), r = M(z(n), 2), i = H(r), a = R(i, !0);
			yi(M(i, 2), {
				id: "yt-dlp-fetch-limit",
				descriptionId: "yt-dlp-fetch-limit-hint",
				min: 1,
				max: 100,
				get disabled() {
					return q(g);
				},
				get value() {
					return q(f), V(() => q(f).playlistItemLimit);
				},
				get onCommit() {
					return U($), V(() => $.setPlaylistItemLimit);
				}
			}), c(r);
			var o = M(r, 2), s = R(o, !0);
			G((e, t) => {
				O(a, e), O(s, t);
			}, [() => (U(Q), V(() => Q("ytDlpFetchLimit"))), () => (U(Q), V(() => Q("ytDlpFetchLimitHint")))]), A(e, n);
		},
		$$slots: { default: !0 }
	});
	var w = M(C, 2);
	Z(w, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Oi(), r = z(n), i = R(r, !0), a = M(r, 2), o = R(a, !0), s = M(a, 2);
			u(s, 0, () => ["zoom", "navigate"], m, (e, t) => {
				var n = Ei(), r = H(n);
				l(r);
				var i = M(r, 2), a = R(i, !0);
				c(n), G((e) => {
					S(r, t), h(r, (q(f), V(() => q(f).albumWheelMode === t))), r.disabled = (q(f), V(() => !q(f).preferencesLoaded || q(f).albumPreferenceSaving)), O(a, e);
				}, [() => (U(Q), V(() => Q(t === "zoom" ? "albumWheelZoom" : "albumWheelNavigate")))]), K("change", r, () => $.setAlbumWheelMode(t)), A(e, n);
			});
			var d = M(s, 2), g = R(d, !0), _ = M(d, 2), v = (e) => {
				var t = Di(), n = R(t, !0);
				G(() => O(n, (q(f), V(() => q(f).albumSettingsMessage)))), A(e, t);
			};
			p(_, (e) => {
				q(f), V(() => q(f).albumSettingsMessage) && e(v);
			}), G((e, t, n) => {
				O(i, e), O(o, t), O(g, n);
			}, [
				() => (U(Q), V(() => Q("albumSettings"))),
				() => (U(Q), V(() => Q("albumWheelOperation"))),
				() => (U(Q), V(() => Q("albumWheelHint")))
			]), A(e, n);
		},
		$$slots: { default: !0 }
	});
	var T = M(w, 2);
	re(T, {
		strong: !0,
		dividers: !0,
		outline: !0,
		inset: !0,
		children: (e, t) => {
			var n = ki(), r = z(n);
			{
				let e = (e) => {
					var t = x(), n = z(t), r = (e) => {
						ye(e, {});
					}, i = (e) => {
						{
							let t = X(() => !q(v));
							j(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return q(t);
								},
								onClick: () => $.saveSiteCookies(q(v)),
								children: (e, t) => {
									E();
									var n = J();
									G((e) => O(n, e), [() => (U(Q), V(() => Q("save")))]), A(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					};
					p(n, (e) => {
						q(f), V(() => q(f).cookieSaveRunning) ? e(r) : e(i, -1);
					}), A(e, t);
				}, t = X(() => (U(Q), V(() => Q("saveSiteCookies")))), n = X(() => (U(Q), V(() => Q("saveSiteCookiesHint"))));
				W(r, {
					get title() {
						return q(t);
					},
					get footer() {
						return q(n);
					},
					after: e,
					$$slots: { after: !0 }
				});
			}
			var i = M(r, 2);
			{
				let e = X(() => (q(v), U(Q), V(() => q(v) ? new URL(q(v).origin).hostname : Q("cookieSaveNoPage"))));
				W(i, { get title() {
					return q(e);
				} });
			}
			A(e, n);
		},
		$$slots: { default: !0 }
	});
	var D = M(T, 2), k = (e) => {
		Z(e, {
			strong: !0,
			inset: !0,
			children: (e, t) => {
				var n = Ai();
				let r;
				var i = R(n, !0);
				G(() => {
					r = d(n, 1, "", null, r, { "error-message": q(f).cookieSaveError }), O(i, (q(f), V(() => q(f).cookieSaveMessage)));
				}), A(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	p(D, (e) => {
		q(f), V(() => q(f).cookieSaveMessage) && e(k);
	}), A(e, y), i(), o();
}
fe(["change"]);
// src/popup/export-operation-diagnostics.js
async function Ni() {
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
var Pi = e("<p role=\"status\"> </p>"), Fi = e("<div class=\"tool-settings-heading\"> </div> <!> <!>", 1), Ii = e("<!> <!>", 1);
function Li(e, t) {
	be(t, !1);
	let n = chrome.runtime.getManifest().version, r = Y("");
	async function a() {
		try {
			await Ni(), F(r, Q("optionsDiagnosticsRequested"));
		} catch {
			F(r, Q("optionsDiagnosticsFailed"));
		}
	}
	_();
	var o = Ii(), s = z(o);
	Z(s, {
		inset: !0,
		class: "extension-version",
		children: (e, t) => {
			E();
			var r = J();
			G(() => O(r, `yt-dlp-gui v${n ?? ""}`)), A(e, r);
		},
		$$slots: { default: !0 }
	});
	var c = M(s, 2);
	Z(c, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Fi(), i = z(n), o = R(i, !0), s = M(i, 2);
			j(s, {
				small: !0,
				fill: !0,
				onClick: a,
				children: (e, t) => {
					E();
					var n = J();
					G((e) => O(n, e), [() => Q("optionsExportDiagnostics")]), A(e, n);
				},
				$$slots: { default: !0 }
			});
			var c = M(s, 2), l = (e) => {
				var t = Pi(), n = R(t, !0);
				G(() => O(n, q(r))), A(e, t);
			};
			p(c, (e) => {
				q(r) && e(l);
			}), G((e) => O(o, e), [() => Q("optionsDiagnostics")]), A(e, n);
		},
		$$slots: { default: !0 }
	}), A(e, o), i();
}
// src/options/AdvancedSettings.svelte
var Ri = e("<label class=\"tool-settings-row svelte-mq9zdz\"><input type=\"checkbox\"/> <span class=\"svelte-mq9zdz\"> </span></label>"), zi = e("<button type=\"button\"> </button>"), Bi = e("<span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-post-process svelte-mq9zdz\" role=\"group\"></div>", 1), Vi = e("<input class=\"shared-text-field svelte-mq9zdz\" type=\"text\" spellcheck=\"false\"/>"), Hi = e("<option> </option>"), Ui = e("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"yt-dlp-config\" class=\"svelte-mq9zdz\"> </label> <select id=\"yt-dlp-config\" class=\"shared-select-field svelte-mq9zdz\"><option> </option><!><!></select> <span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Wi = e("<p class=\"tool-settings-hint\"> </p>"), Gi = e("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-field-stack svelte-mq9zdz\"><!> <!></div> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-impersonate\" class=\"svelte-mq9zdz\">--impersonate</label> <!></div>", 1), Ki = e("<h2 class=\"svelte-mq9zdz\"> </h2> <!> <div class=\"shared-form svelte-mq9zdz\"><!> <!> <!></div>", 1), qi = e("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"shared-concurrent-fragments\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-concurrent-fragments\" class=\"shared-select-field svelte-mq9zdz\"></select> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-limit-rate\" class=\"svelte-mq9zdz\"> </label> <!> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-file-time\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-file-time\" class=\"shared-select-field svelte-mq9zdz\"></select></div>", 1), Ji = e("<h2 class=\"svelte-mq9zdz\">Aria2</h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Yi = e("<!> <!> <!> <!> <!>", 1);
function Xi(e, t) {
	be(t, !1);
	let r = Y(), s = (e, t = o, n = o) => {
		var r = Ri(), i = H(r);
		l(i);
		var a = M(i, 2), s = R(a, !0);
		c(r), G((e) => {
			h(i, (U(x()), t(), V(() => x()[t()]))), i.disabled = C(), O(s, e);
		}, [() => (U(Q), n(), V(() => Q(n())))]), K("change", i, (e) => T()(t(), e.currentTarget.checked)), A(e, r);
	}, g = (e, t = o, n = o) => {
		var r = Bi(), i = z(r), a = R(i, !0), s = M(i, 2);
		u(s, 5, () => k, m, (e, n) => {
			var r = w(() => y(q(n), 2));
			let i = () => q(r)[0], a = () => q(r)[1];
			var o = zi();
			let s;
			var c = R(o, !0);
			G((e, n) => {
				s = d(o, 1, "button svelte-mq9zdz", null, s, { "button-active": x()[t()] === i() }), f(o, "aria-pressed", (U(x()), t(), i(), V(() => x()[t()] === i()))), o.disabled = e, O(c, n);
			}, [() => (U(C()), U(b()), t(), V(() => C() || !Object.hasOwn(b(), t()))), () => (U(Q), a(), V(() => Q(a())))]), K("click", o, () => T()(t(), i())), A(e, o);
		}), c(s), G((e) => {
			f(i, "id", "shared-" + t()), O(a, e), f(s, "aria-labelledby", "shared-" + t());
		}, [() => (U(Q), n(), V(() => Q(n())))]), A(e, r);
	}, v = (e, t = o, n = o, r = o, i = o) => {
		var a = Vi();
		l(a), G(() => {
			f(a, "id", t()), a.disabled = C(), S(a, (U(x()), n(), V(() => x()[n()]))), f(a, "aria-label", i()), f(a, "placeholder", r());
		}), K("input", a, (e) => T()(n(), e.currentTarget.value, !1)), se("blur", a, () => E()(n())), K("keydown", a, (e) => {
			e.key === "Enter" && !e.isComposing && E()(n());
		}), A(e, a);
	}, b = a(t, "settings", 8), x = a(t, "draft", 8), C = a(t, "busy", 8), T = a(t, "onEdit", 8), E = a(t, "onCommit", 8), D = [
		["none", "advancedFileTimeNone"],
		["use_upload_date", "advancedFileTimeUpload"],
		["use_download_time", "advancedFileTimeDownload"]
	], k = [
		["off", "advancedNone"],
		["download", "advancedDownload"],
		["embed", "advancedEmbed"]
	];
	L(() => U(b()), () => {
		F(r, [
			"thumbnailMode",
			"subtitleMode",
			"chapterMode"
		].every((e) => Object.hasOwn(b(), e)));
	}), ie(), _();
	var j = Yi(), ee = z(j);
	Z(ee, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var r = Ui(), i = z(r), a = R(i, !0), o = M(i, 2), l = H(o), d = R(l, !0), f = M(l, 2), m = H(f), h = R(m, !0);
			m.value = m.__value = "";
			var g = M(m), _ = (e) => {
				var t = Hi(), n = R(t, !0), r = {};
				G((e) => {
					O(n, e), r !== (r = (U(x()), V(() => x().ytDlpConfigPath))) && (t.value = (t.__value = r) ?? "");
				}, [() => (U(x()), V(() => x().ytDlpConfigPath.split(/[\\/]/).at(-1)))]), A(e, t);
			}, v = w(() => (U(x()), U(b()), V(() => x().ytDlpConfigPath && !b().configFiles?.some((e) => e.path === x().ytDlpConfigPath))));
			p(g, (e) => {
				q(v) && e(_);
			});
			var y = M(g);
			u(y, 1, () => (U(b()), V(() => b().configFiles ?? [])), (e) => e.path, (e, t) => {
				var n = Hi(), r = R(n, !0), i = {};
				G(() => {
					O(r, (q(t), V(() => q(t).name))), i !== (i = (q(t), V(() => q(t).path))) && (n.value = (n.__value = i) ?? "");
				}), A(e, n);
			}), c(f);
			var S;
			Ce(f);
			var E = M(f, 2), D = R(E, !0), k = M(E, 2);
			s(k, () => "forceAnalysis", () => "advancedForceAnalysis"), c(o), G((e, t, r, i) => {
				O(a, e), O(d, t), f.disabled = C(), O(h, r), S !== (S = (U(x()), V(() => x().ytDlpConfigPath))) && (f.value = (f.__value = S) ?? "", n(f, S)), O(D, i);
			}, [
				() => (U(Q), V(() => Q("advancedSource"))),
				() => (U(Q), V(() => Q("advancedConfig"))),
				() => (U(Q), V(() => Q("advancedNone"))),
				() => (U(Q), V(() => Q("advancedAnalysis")))
			]), K("change", f, (e) => T()("ytDlpConfigPath", e.currentTarget.value)), A(e, r);
		},
		$$slots: { default: !0 }
	});
	var N = M(ee, 2);
	Z(N, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Gi(), r = z(n), i = R(r, !0), a = M(r, 2), o = H(a), l = R(o, !0), u = M(o, 2), d = H(u);
			s(d, () => "proxyEnabled", () => "advancedEnableProxy");
			var f = M(d, 2), m = (e) => {
				{
					let t = X(() => (U(Q), V(() => Q("sharedProxyUrl"))));
					v(e, () => "shared-proxy-url", () => "proxyUrl", () => "protocol://ip:port", () => q(t));
				}
			}, h = (e) => {
				var t = Wi(), n = R(t, !0);
				G((e) => O(n, e), [() => (U(Q), V(() => Q("sharedProxyDesktopOnly")))]), A(e, t);
			};
			p(f, (e) => {
				U(x()), V(() => x().proxyUrl !== null) ? e(m) : e(h, -1);
			}), c(u);
			var g = M(u, 2), _ = R(g, !0), y = M(g, 2);
			s(y, () => "noCheckCertificates", () => "advancedSkipCertificate");
			var b = M(y, 4);
			v(b, () => "shared-impersonate", () => "impersonate", () => "chrome", () => "--impersonate"), c(a), G((e, t, n) => {
				O(i, e), O(l, t), O(_, n);
			}, [
				() => (U(Q), V(() => Q("advancedNetwork"))),
				() => (U(Q), V(() => Q("advancedProxy"))),
				() => (U(Q), V(() => Q("advancedCertificate")))
			]), A(e, n);
		},
		$$slots: { default: !0 }
	});
	var P = M(N, 2);
	Z(P, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Ki(), i = z(n), a = R(i, !0), o = M(i, 2), s = (e) => {
				var t = Wi(), n = R(t, !0);
				G((e) => O(n, e), [() => (U(Q), V(() => Q("advancedPostProcessingHostUpdate")))]), A(e, t);
			};
			p(o, (e) => {
				q(r) || e(s);
			});
			var l = M(o, 2), u = H(l);
			g(u, () => "thumbnailMode", () => "advancedThumbnail");
			var d = M(u, 2);
			g(d, () => "subtitleMode", () => "advancedSubtitles");
			var f = M(d, 2);
			g(f, () => "chapterMode", () => "advancedChapters"), c(l), G((e) => O(a, e), [() => (U(Q), V(() => Q("advancedPostProcessing")))]), A(e, n);
		},
		$$slots: { default: !0 }
	});
	var I = M(P, 2);
	Z(I, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var r = qi(), i = z(r), a = R(i, !0), o = M(i, 2), l = H(o), d = R(l, !0), f = M(l, 2);
			u(f, 4, () => [
				1,
				2,
				4,
				8
			], m, (e, t) => {
				var n = Hi(), r = R(n, !0), i = {};
				G(() => {
					O(r, t), i !== (i = t) && (n.value = (n.__value = i) ?? "");
				}), A(e, n);
			}), c(f);
			var p;
			Ce(f);
			var h = M(f, 2), g = R(h, !0), _ = M(h, 2);
			s(_, () => "liveFromStart", () => "advancedLiveFromStart");
			var b = M(_, 2), S = R(b, !0), E = M(b, 2);
			{
				let e = X(() => (U(Q), V(() => Q("advancedRateLimitHint")))), t = X(() => (U(Q), V(() => Q("advancedRateLimit"))));
				v(E, () => "shared-limit-rate", () => "limitRate", () => q(e), () => q(t));
			}
			var k = M(E, 2), j = R(k, !0), ee = M(k, 2);
			s(ee, () => "chapterCompatibilityMode", () => "advancedChapterCompatibility");
			var N = M(ee, 2), P = R(N, !0), F = M(N, 2);
			u(F, 5, () => D, m, (e, t) => {
				var n = w(() => y(q(t), 2));
				let r = () => q(n)[0], i = () => q(n)[1];
				var a = Hi(), o = R(a, !0), s = {};
				G((e) => {
					O(o, e), s !== (s = r()) && (a.value = (a.__value = s) ?? "");
				}, [() => (U(Q), i(), V(() => Q(i())))]), A(e, a);
			}), c(F);
			var I;
			Ce(F), c(o), G((e, t, r, i, o, s) => {
				O(a, e), O(d, t), f.disabled = C(), p !== (p = (U(x()), V(() => x().concurrentFragments))) && (f.value = (f.__value = p) ?? "", n(f, p)), O(g, r), O(S, i), O(j, o), O(P, s), F.disabled = C(), I !== (I = (U(x()), V(() => x().fileTimeMode))) && (F.value = (F.__value = I) ?? "", n(F, I));
			}, [
				() => (U(Q), V(() => Q("advancedDownloadControl"))),
				() => (U(Q), V(() => Q("advancedConcurrentFragments"))),
				() => (U(Q), V(() => Q("advancedLiveStreams"))),
				() => (U(Q), V(() => Q("advancedRateLimit"))),
				() => (U(Q), V(() => Q("advancedChapters"))),
				() => (U(Q), V(() => Q("advancedFileTime")))
			]), K("change", f, (e) => T()("concurrentFragments", Number(e.currentTarget.value))), K("change", F, (e) => T()("fileTimeMode", e.currentTarget.value)), A(e, r);
		},
		$$slots: { default: !0 }
	});
	var te = M(I, 2);
	Z(te, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Ji(), r = M(z(n), 2), i = H(r), a = R(i, !0), o = M(i, 2);
			s(o, () => "useAria2", () => "advancedUseAria2"), c(r), G((e) => O(a, e), [() => (U(Q), V(() => Q("advancedExternalDownloader")))]), A(e, n);
		},
		$$slots: { default: !0 }
	}), A(e, j), i();
}
fe([
	"change",
	"click",
	"input",
	"keydown"
]);
// src/options/DependencyTools.svelte
var Zi = e("<span role=\"status\"> </span>"), Qi = e("<span role=\"status\" class=\"error-message\"> </span>"), $i = e("<button type=\"button\" class=\"button button-small button-outline\"> </button> <button type=\"button\" class=\"button button-small button-fill\"> </button>", 1), ea = e("<button type=\"button\" class=\"button button-small button-fill\"> </button>"), ta = e("<button type=\"button\" class=\"button button-small error-message\"> </button>"), na = e("<tr><th scope=\"row\"> </th><td><span class=\"dependency-path\"> </span></td><td> </td><td><div class=\"dependency-actions\"><!> <!></div></td></tr>"), ra = e("<div class=\"dependency-toolbar\"><button type=\"button\" class=\"button button-small button-outline\"> </button> <!> <!></div> <div class=\"dependency-table-scroll\"><table class=\"dependency-table\"><thead><tr><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th></tr></thead><tbody></tbody></table></div>", 1);
function ia(e, t) {
	be(t, !1);
	let n = a(t, "tools", 24, () => []), r = a(t, "disabled", 8, !1), o = a(t, "onRows", 8), s = Y(null), l = Y({}), d = Y({}), m = Y({}), h;
	T(() => h?.disconnect());
	function g(e) {
		let t = q(s)?.tool || "check";
		F(d, {
			...q(d),
			[t]: e || Q("hostRejected")
		}), q(s)?.action === "updateDependencyTool" && F(m, {
			...q(m),
			[t]: q(s).action
		});
	}
	function v() {
		F(s, null), F(l, {});
		let e = h;
		h = null, e?.disconnect();
	}
	async function y(e) {
		F(s, {
			tool: e,
			action: "selectDependencyToolPath"
		}), F(d, {
			...q(d),
			[e]: ""
		});
		try {
			let t = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_NATIVE_REQUEST",
				request: {
					action: q(s).action,
					tool: e
				}
			});
			if (!t?.ok) throw Error(t?.message || Q("hostRejected"));
			o()(t.data.dependencies);
		} catch (e) {
			g(e.message);
		} finally {
			v();
		}
	}
	function b(e, t) {
		F(s, {
			action: e,
			tool: t
		}), F(d, t ? {
			...q(d),
			[t]: ""
		} : {}), F(m, t ? {
			...q(m),
			[t]: ""
		} : {});
		try {
			let n = chrome.runtime.connect({ name: "yt-dlp-gui-dependency-tools" });
			h = n, n.onDisconnect.addListener(() => {
				let e = chrome.runtime.lastError?.message;
				h === n && (h = null, g(e), v());
			}), n.onMessage.addListener((r) => {
				if (h === n) {
					if (!r?.ok) g(r?.message), v();
					else if (r.data?.event === "dependencyProgress") {
						let e = r.data.progress;
						F(l, {
							...q(l),
							[e.tool]: e
						});
					} else r.data?.event === "dependencyComplete" && (o()(r.data.dependencies), F(d, {
						...q(d),
						...r.data.errors
					}), r.data.errors?.[t] && e === "updateDependencyTool" && F(m, {
						...q(m),
						[t]: e
					}), v());
				}
			}), n.postMessage({
				action: e,
				tool: t
			});
		} catch (e) {
			g(e.message), v();
		}
	}
	function x(e) {
		return e?.phase === "Downloading" && e.percent != null ? `${Q("sharedToolDownloading")} ${e.percent}%` : e?.phase === "Applying" ? Q("sharedToolApplying") : Q("sharedSettingsWorking");
	}
	_();
	var S = ra(), C = z(S), w = H(C), E = R(w, !0), D = M(w, 2), k = (e) => {
		var t = Zi(), n = R(t, !0);
		G((e) => O(n, e), [() => (U(Q), V(() => Q("sharedSettingsWorking")))]), A(e, t);
	};
	p(D, (e) => {
		q(s), V(() => q(s)?.action === "checkDependencyTools") && e(k);
	});
	var j = M(D, 2), ee = (e) => {
		var t = Qi(), n = R(t, !0);
		G(() => {
			f(t, "title", (q(d), V(() => q(d).check))), O(n, (q(d), V(() => q(d).check)));
		}), A(e, t);
	};
	p(j, (e) => {
		q(d), V(() => q(d).check) && e(ee);
	}), c(C);
	var N = M(C, 2), P = H(N), I = H(P), te = H(I), L = H(te), ne = R(L, !0), re = M(L), ie = R(re, !0), ae = M(re), oe = R(ae, !0), se = M(ae), B = R(se, !0);
	c(te), c(I);
	var ce = M(I);
	u(ce, 5, n, (e) => e.id, (e, t) => {
		var n = na(), i = H(n), a = R(i, !0), o = M(i), u = H(o), h = R(u, !0);
		c(o);
		var g = M(o), _ = R(g, !0), v = M(g), S = H(v), C = H(S), w = (e) => {
			var n = Zi(), r = R(n, !0);
			G((e) => O(r, e), [() => (q(l), q(t), V(() => x(q(l)[q(t).id])))]), A(e, n);
		}, T = (e) => {
			var n = $i(), i = z(n), a = R(i, !0), o = M(i, 2), c = R(o, !0);
			G((e, t) => {
				i.disabled = r() || !!q(s), O(a, e), o.disabled = r() || !!q(s), O(c, t);
			}, [() => (U(Q), V(() => Q("sharedChooseDependencyPath"))), () => (U(Q), V(() => Q("sharedInstallDependencyTool")))]), K("click", i, () => y(q(t).id)), K("click", o, () => b("installDependencyTool", q(t).id)), A(e, n);
		}, E = (e) => {
			var n = ea(), i = R(n, !0);
			G((e) => {
				n.disabled = r() || !!q(s), O(i, e);
			}, [() => (U(Q), V(() => Q("sharedUpdateDependencyTool")))]), K("click", n, () => b("updateDependencyTool", q(t).id)), A(e, n);
		}, D = (e) => {
			var n = ea(), i = R(n, !0);
			G((e) => {
				n.disabled = r() || !!q(s), O(i, e);
			}, [() => (U(Q), V(() => Q("sharedReloadSettings")))]), K("click", n, () => b(q(m)[q(t).id], q(t).id)), A(e, n);
		};
		p(C, (e) => {
			q(s), q(t), V(() => q(s)?.tool === q(t).id) ? e(w) : (q(t), V(() => !q(t).available) ? e(T, 1) : (q(t), V(() => q(t).updateAvailable) ? e(E, 2) : (q(m), q(t), V(() => q(m)[q(t).id]) && e(D, 3))));
		});
		var k = M(C, 2), j = (e) => {
			var n = ta(), r = R(n, !0);
			G((e) => {
				f(n, "title", (q(d), q(t), V(() => q(d)[q(t).id]))), O(r, e);
			}, [() => (U(Q), V(() => Q("sharedToolError")))]), K("click", n, () => window.alert(q(d)[q(t).id])), A(e, n);
		};
		p(k, (e) => {
			q(d), q(t), V(() => q(d)[q(t).id]) && e(j);
		}), c(S), c(v), c(n), G((e) => {
			O(a, (q(t), V(() => q(t).name))), f(u, "title", (q(t), V(() => q(t).path || ""))), O(h, (q(t), V(() => q(t).path || "—"))), O(_, e);
		}, [() => (q(t), U(Q), V(() => q(t).available ? Q("sharedDependencyReady") : q(t).required ? Q("sharedDependencyMissing") : ""))]), A(e, n);
	}), c(ce), c(P), c(N), G((e, t, n, i, a, o) => {
		w.disabled = r() || !!q(s), O(E, e), f(P, "aria-label", t), O(ne, n), O(ie, i), O(oe, a), O(B, o);
	}, [
		() => (U(Q), V(() => Q("sharedCheckDependencyTools"))),
		() => (U(Q), V(() => Q("sharedDependencyTools"))),
		() => (U(Q), V(() => Q("sharedDependencyName"))),
		() => (U(Q), V(() => Q("sharedDependencyPath"))),
		() => (U(Q), V(() => Q("sharedDependencyStatus"))),
		() => (U(Q), V(() => Q("sharedDependencyAction")))
	]), K("click", w, () => b("checkDependencyTools")), A(e, S), i();
}
fe(["click"]);
// src/options/SharedSettings.svelte
var aa = e("<div class=\"tool-settings-heading\"> </div> <div class=\"shared-setting-path\"> </div> <!>", 1), oa = e("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"cache-mode\"/> <span> </span></label>"), sa = e("<div class=\"shared-setting-path\"> </div> <!>", 1), ca = e("<div class=\"shared-setting-path\"> </div>"), la = e("<div class=\"tool-settings-heading\"> </div> <!> <!> <p class=\"tool-settings-hint\"> </p>", 1), ua = e("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label>"), da = e("<div class=\"tool-settings-heading\"> </div> <!>", 1), fa = e("<!> <div><!> <!> <!></div> <div><!></div> <!>", 1), pa = e("<!> <!> <!> <!>", 1);
function ma(e, t) {
	be(t, !1);
	let n = Y(), r = a(t, "section", 8), o = Y(), d = Y({}), g = Y({}), v = Y(!1), b = Y(""), x = Y(!1), C, T, D = Y(0), k = !1, ee = Promise.resolve(), N = [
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
	], P = [
		"cacheMode",
		"cacheDirectory",
		"autoUpdateDependencies"
	], I = [...N, ...P], te = [
		["yt_dlp_default", "sharedCacheDefault"],
		["windows_temp", "sharedCacheWindows"],
		["v2_cache", "sharedCacheCustom"]
	];
	s(() => (B(), () => {
		k = !0, clearTimeout(T), C?.disconnect();
	}));
	function ne(e, t = {}) {
		e.downloadDirectory && e.downloadDirectory !== q(o)?.downloadDirectory && chrome.storage.local.set({ v2DownloadDirectory: e.downloadDirectory }).catch(console.warn), F(o, e);
		let n = Object.fromEntries(I.filter((t) => t in e).map((t) => [t, e[t]]));
		F(g, Object.fromEntries(Object.entries(n).map(([e, n]) => [e, !(e in q(g)) || n === null || q(g)[e] === q(d)[e] || q(g)[e] === t[e] ? n : q(g)[e]]))), F(d, n);
	}
	async function re(e, t = {}) {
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
		F(b, Q("sharedSettingsFailed", { message: e.message })), F(x, !0);
	}
	function oe() {
		if (k || C) return;
		let e = chrome.runtime.connectNative(Ne);
		C = e, e.onMessage.addListener((t) => {
			k || (t.ok ? (F(D, q(D) + 1), ne(t.data)) : (ae(Error(t.message || Q("hostRejected"))), C = void 0, e.disconnect(), q(D) && (T = setTimeout(oe, 1500))));
		}), e.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError;
			k || C !== e || (C = void 0, q(D) ? T = setTimeout(oe, 1500) : t && ae(t));
		}), e.postMessage({ action: "watchSharedSettings" });
	}
	async function se(e, t, n) {
		if (!q(v)) {
			F(v, !0), F(b, ""), F(x, !1);
			try {
				n(await re(e, t));
			} catch (e) {
				ae(e);
			} finally {
				F(v, !1);
			}
		}
	}
	function B() {
		return se("getSharedSettings", {}, (e) => {
			ne(e), oe();
		});
	}
	function ce(e, t, n = !0) {
		Object.hasOwn(q(d), e) && (F(g, {
			...q(g),
			[e]: t
		}), n && ue([e]));
	}
	function le() {
		return se("chooseSharedCacheDirectory", {}, ({ cacheDirectory: e }) => {
			e && (F(g, {
				...q(g),
				cacheMode: "v2_cache",
				cacheDirectory: e
			}), ue(["cacheMode", "cacheDirectory"]));
		});
	}
	function ue(e) {
		let t = Object.fromEntries(e.map((e) => [e, q(g)[e]]));
		ee = ee.then(async () => {
			if (k) return;
			let e = Object.fromEntries(Object.entries(t).filter(([e, t]) => t !== q(d)[e]));
			if (!Object.keys(e).length) return;
			let n = q(D);
			try {
				let t = await re("updateSharedSettings", { settings: e });
				ne(n === q(D) ? t : q(o), e), F(b, Q("sharedSettingsSaved")), F(x, !1);
			} catch (e) {
				ae(e);
			}
		});
	}
	L(() => (U(r()), q(g), q(d)), () => {
		F(n, (r() === "advanced" ? N : P).filter((e) => e in q(g) && q(g)[e] !== q(d)[e]));
	}), ie(), _();
	var de = pa(), fe = z(de), pe = (e) => {
		Li(e, {});
	};
	p(fe, (e) => {
		r() === "about" && e(pe);
	});
	var W = M(fe, 2), me = (e) => {
		var t = fa(), i = z(t), a = (e) => {
			Xi(e, {
				get settings() {
					return q(o);
				},
				get draft() {
					return q(g);
				},
				get busy() {
					return q(v);
				},
				onEdit: ce,
				onCommit: (e) => ue([e])
			});
		};
		p(i, (e) => {
			r() === "advanced" && e(a);
		});
		var s = M(i, 2), d = H(s);
		Z(d, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = aa(), r = z(n), i = R(r, !0), a = M(r, 2), s = R(a, !0), c = M(a, 2);
				j(c, {
					small: !0,
					outline: !0,
					get disabled() {
						return q(v);
					},
					onClick: () => {
						let e = q(D);
						return se("chooseDirectory", {}, ({ directory: t }) => {
							t && e === q(D) && F(o, {
								...q(o),
								downloadDirectory: t
							});
						});
					},
					children: (e, t) => {
						E();
						var n = J();
						G((e) => O(n, e), [() => (U(Q), V(() => Q("sharedChooseFolder")))]), A(e, n);
					},
					$$slots: { default: !0 }
				}), G((e) => {
					O(i, e), O(s, (q(o), V(() => q(o).downloadDirectory)));
				}, [() => (U(Q), V(() => Q("sharedDownloadDirectory")))]), A(e, n);
			},
			$$slots: { default: !0 }
		});
		var _ = M(d, 2);
		Z(_, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = la(), r = z(n), i = R(r, !0), a = M(r, 2);
				u(a, 1, () => te, m, (e, t) => {
					var n = w(() => y(q(t), 2));
					let r = () => q(n)[0], i = () => q(n)[1];
					var a = oa(), s = H(a);
					l(s);
					var u = M(s, 2), d = R(u, !0);
					c(a), G((e) => {
						S(s, r()), h(s, (q(g), r(), V(() => q(g).cacheMode === r()))), s.disabled = q(v), O(d, e);
					}, [() => (U(Q), i(), V(() => Q(i())))]), K("click", s, (e) => {
						r() === "v2_cache" && q(g).cacheDirectory === q(o).cacheDefaultDirectory && (e.preventDefault(), le());
					}), K("change", s, () => ce("cacheMode", r())), A(e, a);
				});
				var s = M(a, 2), d = (e) => {
					var t = sa(), n = z(t), r = R(n, !0), i = M(n, 2);
					j(i, {
						small: !0,
						outline: !0,
						get disabled() {
							return q(v);
						},
						onClick: le,
						children: (e, t) => {
							E();
							var n = J();
							G((e) => O(n, e), [() => (U(Q), V(() => Q("sharedChooseFolder")))]), A(e, n);
						},
						$$slots: { default: !0 }
					}), G(() => O(r, (q(g), V(() => q(g).cacheDirectory)))), A(e, t);
				}, f = (e) => {
					var t = ca(), n = R(t, !0);
					G(() => O(n, (q(o), V(() => q(o).cacheDefaultDirectory)))), A(e, t);
				}, _ = (e) => {
					var t = ca(), n = R(t, !0);
					G(() => O(n, (q(o), V(() => q(o).cacheWindowsDirectory)))), A(e, t);
				};
				p(s, (e) => {
					q(g), V(() => q(g).cacheMode === "v2_cache") ? e(d) : (q(g), q(o), V(() => q(g).cacheMode === "yt_dlp_default" && q(o).cacheDefaultDirectory) ? e(f, 1) : (q(g), q(o), V(() => q(g).cacheMode === "windows_temp" && q(o).cacheWindowsDirectory) && e(_, 2)));
				});
				var b = M(s, 2), x = R(b, !0);
				G((e, t) => {
					O(i, e), O(x, t);
				}, [() => (U(Q), V(() => Q("sharedCache"))), () => (U(Q), V(() => Q("sharedCacheRestartHint")))]), A(e, n);
			},
			$$slots: { default: !0 }
		});
		var b = M(_, 2);
		Z(b, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = ua(), r = H(n);
				l(r);
				var i = M(r, 2), a = R(i, !0);
				c(n), G((e) => {
					h(r, (q(g), V(() => q(g).autoUpdateDependencies))), r.disabled = q(v), O(a, e);
				}, [() => (U(Q), V(() => Q("sharedAutoUpdateDependencies")))]), K("change", r, (e) => ce("autoUpdateDependencies", e.currentTarget.checked)), A(e, n);
			},
			$$slots: { default: !0 }
		}), c(s);
		var C = M(s, 2), T = H(C);
		Z(T, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = da(), r = z(n), i = R(r, !0);
				ia(M(r, 2), {
					get tools() {
						return q(o), V(() => q(o).dependencies);
					},
					get disabled() {
						return q(v);
					},
					onRows: (e) => F(o, {
						...q(o),
						dependencies: e
					})
				}), G((e) => O(i, e), [() => (U(Q), V(() => Q("sharedDependencyTools")))]), A(e, n);
			},
			$$slots: { default: !0 }
		}), c(C);
		var k = M(C, 2), ee = (e) => {
			Z(e, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					j(e, {
						small: !0,
						fill: !0,
						get disabled() {
							return q(v);
						},
						onClick: () => ue(q(n)),
						children: (e, t) => {
							E();
							var n = J();
							G((e) => O(n, e), [() => (U(Q), V(() => Q("save")))]), A(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		};
		p(k, (e) => {
			q(x), q(n), U(r()), V(() => q(x) && q(n).length && (r() === "advanced" || r() === "options")) && e(ee);
		}), G(() => {
			f(s, "hidden", r() !== "options"), f(C, "hidden", r() !== "about");
		}), A(e, t);
	}, he = (e) => {
		Z(e, {
			inset: !0,
			children: (e, t) => {
				j(e, {
					small: !0,
					outline: !0,
					onClick: B,
					children: (e, t) => {
						E();
						var n = J();
						G((e) => O(n, e), [() => (U(Q), V(() => Q("sharedReloadSettings")))]), A(e, n);
					},
					$$slots: { default: !0 }
				});
			},
			$$slots: { default: !0 }
		});
	};
	p(W, (e) => {
		q(o) ? e(me) : q(v) || e(he, 1);
	});
	var ge = M(W, 2), _e = (e) => {
		Z(e, {
			inset: !0,
			role: "status",
			children: (e, t) => {
				E();
				var n = J();
				G((e) => O(n, e), [() => (U(Q), V(() => Q("sharedSettingsWorking")))]), A(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	p(ge, (e) => {
		q(v) && e(_e);
	});
	var ve = M(ge, 2), ye = (e) => {
		{
			let t = X(() => q(x) ? "error-message" : "");
			Z(e, {
				inset: !0,
				role: "status",
				get class() {
					return q(t);
				},
				children: (e, t) => {
					E();
					var n = J();
					G(() => O(n, q(b))), A(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	};
	p(ve, (e) => {
		q(b) && e(ye);
	}), A(e, de), i();
}
fe(["click", "change"]);
// src/options/SettingsPage.svelte
var ha = e("<button type=\"button\"> </button>"), ga = e("<div><!></div>"), _a = e("<!> <div class=\"options-content\"><!> <!> <div><!></div></div>", 1);
function va(e, t) {
	be(t, !1);
	let n = Y("extension"), r = Y(!1), a = [
		["extension", "extensionOptionsTab"],
		["advanced", "advancedOptionsTab"],
		["options", "generalOptionsTab"],
		["about", "aboutOptionsTab"]
	];
	s(() => {
		document.title = `${Q("settings")} · yt-dlp-gui`;
	});
	function o(e) {
		F(n, e), e !== "extension" && F(r, !0);
	}
	_(), I(e, {
		name: "settings",
		class: "options-page",
		children: (e, t) => {
			var i = _a(), s = z(i);
			{
				let e = X(() => Q("settings"));
				le(s, { get title() {
					return q(e);
				} });
			}
			var l = M(s, 2), h = H(l);
			Z(h, {
				inset: !0,
				children: (e, t) => {
					he(e, {
						strong: !0,
						children: (e, t) => {
							var r = x(), i = z(r);
							u(i, 1, () => a, m, (e, t) => {
								var r = w(() => y(q(t), 2));
								let i = () => q(r)[0], a = () => q(r)[1];
								var s = ha();
								let c;
								var l = R(s, !0);
								G((e) => {
									c = d(s, 1, "button", null, c, { "button-active": q(n) === i() }), f(s, "aria-pressed", q(n) === i()), O(l, e);
								}, [() => Q(a())]), K("click", s, () => o(i())), A(e, s);
							}), A(e, r);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var g = M(h, 2), _ = (e) => {
				var t = ga();
				ma(H(t), { get section() {
					return q(n);
				} }), c(t), G(() => f(t, "hidden", q(n) === "extension")), A(e, t);
			};
			p(g, (e) => {
				q(r) && e(_);
			});
			var v = M(g, 2);
			Mi(H(v), {}), c(v), c(l), G(() => f(v, "hidden", q(n) !== "extension")), A(e, i);
		},
		$$slots: { default: !0 }
	}), i();
}
fe(["click"]);
// src/popup/App.svelte
function ya(e, t) {
	be(t, !1);
	let n = a(t, "navigation", 28, () => ({
		key: null,
		route: "/"
	})), r = a(t, "options", 8, !1), o = matchMedia("(prefers-color-scheme: dark)"), c = Y(o.matches), l = {
		name: "yt-dlp-gui",
		id: "me.kannagi.ytdlpgui.extension",
		theme: "md",
		touch: ge,
		routes: r() ? [{
			path: "/",
			component: va
		}] : _i,
		smartSelect: {
			openIn: "page",
			closeOnSelect: !0,
			scrollToSelectedItem: !0,
			searchbar: !1
		}
	};
	s(() => {
		let e = (e) => {
			F(c, e.matches);
		};
		if (o.addEventListener("change", e), r()) return $.initOptions(), () => {
			o.removeEventListener("change", e), $.destroy();
		};
		let t = !1, i = null, a = 0, s = $.subscribe((e) => {
			e.pageResetRevision !== a && (a = e.pageResetRevision, n(n().route = "/", !0), i && i.currentRoute?.url !== "/" && i.back("/", {
				force: !0,
				animate: !1
			}));
		}), l = (e) => {
			t || tt(chrome.storage.session, n(), e?.url).catch(() => {});
		};
		return C((e) => {
			t || (i = e.views.main?.router, i && (n().route !== "/" && i.navigate(n().route, { animate: !1 }), i.on("routeChange", l)));
		}), $.init(), () => {
			o.removeEventListener("change", e), t = !0, s(), i?.off("routeChange", l), $.destroy();
		};
	}), _(), P(e, v(() => l, {
		get dark() {
			return q(c);
		},
		children: (e, t) => {
			xe(e, {
				main: !0,
				url: "/",
				class: "popup-view"
			});
		},
		$$slots: { default: !0 }
	})), i();
}
r.use(ee), Fe();
var ba = document.getElementById("app");
if (ba.hasAttribute("data-options")) k(ya, {
	target: ba,
	props: { options: !0 }
});
else {
	let e = Je(ba), t = await et(chrome.tabs, chrome.storage.session, (e, t) => chrome.runtime.sendMessage({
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
	k(ya, {
		target: ba,
		props: { navigation: t }
	}), window.addEventListener("unload", e, { once: !0 });
}
