import { $ as e, A as t, C as n, Ct as r, D as i, E as a, F as o, G as s, I as c, J as l, L as u, M as d, N as f, O as p, P as m, Q as h, R as g, S as _, St as v, T as y, U as b, V as x, W as S, X as C, Y as w, Z as T, _ as E, _t as D, a as O, at as k, b as A, bt as ee, c as j, ct as M, d as N, dt as P, et as F, f as I, ft as L, g as te, gt as R, h as z, ht as B, it as ne, j as re, k as ie, l as ae, lt as oe, m as se, mt as V, n as ce, nt as le, o as ue, ot as H, p as U, pt as W, q as G, r as de, rt as fe, s as pe, t as me, tt as he, u as ge, ut as K, v as _e, vt as q, wt as J, x as ve, xt as Y, y as X, yt as Z, z as ye } from "./chunks/framework7-interaction-policy--tETpBNO.js";
import { a as be, c as xe, d as Se, f as Ce, n as we, o as Te, p as Ee, s as De, u as Oe } from "./chunks/native-protocol-CfwP0oyB.js";
import { t as ke } from "./chunks/url-validation-CPbLw0ym.js";
import { t as Q } from "./chunks/i18n-AbxOa6Bv.js";
import { t as Ae } from "./chunks/site-permission-request-Bs_ZK7_e.js";
// src/popup/popup-host.js
var je = 480, Me = 25, Ne = 600;
function Pe(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t : 0;
}
function Fe(e) {
	return Math.max(Me, Math.min(Ne, Math.ceil(e)));
}
function Ie(e) {
	return e.querySelector(".page-current") || e.querySelector(".page");
}
function Le(e) {
	return e?.querySelector(":scope > .page-content") || null;
}
function Re(e) {
	return e?.dataset.name || "";
}
function ze(e) {
	return [
		"format-grid",
		"smart-select-page",
		"time-range",
		"chapter-range",
		"gallery-format"
	].includes(Re(e));
}
function Be(e) {
	let t = e.getBoundingClientRect(), n = getComputedStyle(e), r = Pe(n.paddingTop), i = Pe(n.paddingBottom), a = r;
	for (let n of e.children) {
		if (!n.getClientRects().length) continue;
		let r = n.getBoundingClientRect(), i = getComputedStyle(n), o = r.bottom - t.top + e.scrollTop;
		a = Math.max(a, o + Pe(i.marginBottom));
	}
	return Fe(a + i);
}
function Ve(e, t) {
	let n = `${Fe(e)}px`;
	document.documentElement.style.height = n, document.body.style.height = n, t.style.height = n;
}
function He(e) {
	if (!e) return () => {};
	document.documentElement.style.width = `${je}px`, document.body.style.width = `${je}px`, e.style.width = `${je}px`, Ve(Me, e);
	let t = 0, n = !1, r = null, i = () => {
		if (t = 0, n) return;
		let i = Ie(e), a = Le(i);
		if (!a) return;
		let o = Re(i);
		o === "detail" || o === "gallery-detail" ? (r = Be(a), Ve(r, e)) : r != null && ze(i) ? Ve(r, e) : (r = null, Ve(Be(a), e));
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
var Ue = "popupRoute", We = /^\/gallery\/(0|[1-9]\d*)\/(?:format\/)?$/, Ge = /^\/item\/(0|[1-9]\d*)\/(?:format\/(video|audio)\/|time-range\/|chapter-range\/)?$/;
function Ke(e) {
	return e === "/" || e === "/settings/" || typeof e == "string" && (Ge.test(e) || We.test(e)) ? e : "/";
}
function qe(e, t) {
	return `${Ue}:tab:${e}:${Ee(t)}`;
}
async function Je(e, t, n = async () => {}) {
	let [r] = await e.query({
		active: !0,
		currentWindow: !0
	}), i = Number.isInteger(r?.id) ? r.id : null, a = Ee(r?.url || "");
	if (i === null || !a) return {
		key: null,
		route: "/"
	};
	await n(i, a);
	let o = qe(i, a);
	return r.status === "loading" ? {
		key: o,
		route: "/"
	} : {
		key: o,
		route: Ke((await t.get(o))[o]?.route)
	};
}
function Ye(e, t, n) {
	return !t?.key || Ke(n) !== n ? Promise.resolve() : e.set({ [t.key]: { route: Ke(n) } });
}
// ../assets/site-icons/catalog.json
var Xe = [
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
function Ze(e) {
	let t;
	try {
		let n = new URL(e);
		if (!["http:", "https:"].includes(n.protocol)) return "";
		t = n.hostname.toLowerCase();
	} catch {
		return "";
	}
	let n = Xe.find((e) => e.hosts.some((e) => t === e || t.endsWith(`.${e}`)));
	return n ? `resources/site-icons/${n.file}` : "";
}
// src/shared/gallery-download-mode.js
var Qe = "galleryDownloadMode", $e = Object.freeze(["browser-files", "v2-direct"]);
function et(e) {
	return e === "v2-zip" ? "v2-direct" : $e.includes(e) ? e : "browser-files";
}
function tt(e) {
	return et(e) === "v2-direct" ? "galleryModeV2Direct" : "galleryModeBrowserFiles";
}
function nt(e) {
	return et(e) === "browser-files";
}
function rt(e) {
	return [...new Set(e.flatMap((e) => e.media || []).map((e) => {
		let t = new URL(e.url);
		if (!["http:", "https:"].includes(t.protocol) || t.username || t.password) throw Error("Invalid media download URL.");
		return `${t.origin}/*`;
	}))];
}
function it(e, t) {
	return e.filter((e) => e.downloadUrl).map((e) => ({
		action: "download",
		backend: "g",
		url: e.downloadUrl,
		archiveMode: "files",
		title: e.title,
		sourcePageUrl: t.sourceUrl,
		...e.sourceScope === "timeline" ? { timelineRange: Te(e, t) } : {},
		sourceTabId: t.sourceTabId,
		sourceItemIndex: e.index
	}));
}
// src/shared/analysis-backend-routing.js
function at(e) {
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
function ot(e, t) {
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
function st(e, t, n) {
	if (!["y", "g"].includes(t) || !n || !Array.isArray(n.items)) return !1;
	let r = e.analysisByBackend?.[t];
	if (!r) return !0;
	let i = Number(r.startedAt || 0), a = Number(n.startedAt || 0);
	return i && a && i !== a ? a > i : !(!r.analyzing && n.analyzing && i === a);
}
function ct(e, t, n) {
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
function lt(e) {
	let t = Number(e);
	return Number.isSafeInteger(t) && t >= 0 ? t : null;
}
function ut(e = {}) {
	let t = lt(e.rangeStartSeconds), n = lt(e.rangeEndSeconds);
	return t !== null && n !== null && n > t ? {
		startSeconds: t,
		endSeconds: n
	} : null;
}
function dt(e) {
	let t = String(e || "").trim();
	if (!t) return null;
	let n = t.split(":");
	if (n.length < 1 || n.length > 3 || n.some((e) => !/^\d+$/.test(e))) return null;
	let r = n.map(Number);
	return r.some((e) => !Number.isSafeInteger(e)) || n.length >= 2 && r.at(-1) >= 60 || n.length === 3 && r[1] >= 60 ? null : n.length === 1 ? r[0] : n.length === 2 ? r[0] * 60 + r[1] : r[0] * 3600 + r[1] * 60 + r[2];
}
function ft(e) {
	let t = lt(e) || 0;
	return [
		Math.floor(t / 3600),
		Math.floor(t % 3600 / 60),
		t % 60
	].map((e) => String(e).padStart(2, "0")).join(":");
}
// src/shared/download-chapter-range.js
function pt(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters.length : 0;
	return !Array.isArray(t.chapterIndices) || n === 0 ? [] : [...new Set(t.chapterIndices)].filter((e) => Number.isSafeInteger(e) && e >= 0 && e < n).sort((e, t) => e - t);
}
function mt(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters : [], r = pt(e, t), i = [];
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
function ht(e) {
	let t = String(e.resolution || "").match(/(\d+)\s*x\s*(\d+)/i);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function gt(e, t) {
	let n = Number(e[t]);
	return Number.isFinite(n) ? n : 0;
}
function _t(e, t) {
	return ht(t) - ht(e) || gt(t, "fps") - gt(e, "fps") || gt(t, "bitrate") - gt(e, "bitrate") || gt(t, "filesize") - gt(e, "filesize");
}
function vt(e, t) {
	return gt(t, "bitrate") - gt(e, "bitrate") || gt(t, "sampleRate") - gt(e, "sampleRate") || gt(t, "filesize") - gt(e, "filesize");
}
function yt(e, t) {
	let n = e.formats || [];
	if (t === "audio") {
		let e = n.filter((e) => e.kind === "audio" && Ct(e)), t = n.filter((e) => e.kind === "muxed" && Ct(e));
		return (e.length ? e : t).slice().sort(vt);
	}
	return n.filter((e) => e.kind === "video" || e.kind === "muxed").slice().sort(_t);
}
function bt(e, t) {
	let n = yt(e, t), r = t === "audio" ? e.defaultAudio : e.defaultVideo;
	return n.some((e) => e.id === r) ? r : n.at(0)?.id || "";
}
function xt(e) {
	return ["video", "audio"].filter((t) => yt(e, t).length > 0);
}
function St(e) {
	return (e.subtitles || []).filter((e) => e.language?.toLowerCase() !== "live_chat");
}
function Ct(e) {
	return wt(e) === "present";
}
function wt(e) {
	if ([
		"present",
		"absent",
		"unknown"
	].includes(e.audioPresence)) return e.audioPresence;
	let t = String(e.audioCodec || (e.kind === "audio" ? e.codec : "")).trim().toLowerCase();
	return t && t !== "none" || Number(e.sampleRate) > 0 ? "present" : e.kind === "video" ? "unknown" : "absent";
}
function Tt(e) {
	let t = (e.formats || []).map(wt);
	return t.includes("present") ? "present" : t.includes("unknown") ? "unknown" : "absent";
}
function Et(e, t, n) {
	return e === "video" ? n?.kind !== "muxed" && t.length > 0 : t.length !== 1 || t[0].kind !== "muxed";
}
function Dt(e, t) {
	let n = String(e || "").trim().toLowerCase();
	return t.some((e) => n.startsWith(e));
}
function Ot(e) {
	return [...new Set(e.filter(Boolean))];
}
function kt(e) {
	let t = e?.audioCodec || e?.codec;
	return Dt(t, ["mp4a", "aac"]) ? "m4a" : Dt(t, ["opus"]) ? "opus" : Dt(t, ["vorbis"]) ? "vorbis" : Dt(t, ["mp3"]) ? "mp3" : [
		"m4a",
		"opus",
		"aac",
		"mp3",
		"flac",
		"vorbis",
		"alac"
	].includes(e?.audioExt || e?.ext) ? e.audioExt || e.ext : "m4a";
}
function At(e, t) {
	let n = e.formats || [];
	if (t.contentKind === "audio") return Ot([
		kt(n.find((e) => e.id === t.audioFormatId)),
		"mp3",
		"m4a",
		"flac",
		"opus",
		"aac",
		"vorbis",
		"alac"
	]);
	let r = n.find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : n.find((e) => e.id === t.audioFormatId), a = [];
	return Dt(r?.codec, [
		"h264",
		"h.264",
		"avc",
		"hevc",
		"h265",
		"h.265",
		"av1",
		"av01"
	]) && Dt(i?.audioCodec || i?.codec, [
		"aac",
		"mp4a",
		"mp3"
	]) && a.push("mp4"), Dt(r?.codec, [
		"vp8",
		"vp9",
		"vp09",
		"av1",
		"av01"
	]) && Dt(i?.audioCodec || i?.codec, ["opus", "vorbis"]) && a.push("webm"), r?.kind === "muxed" && [
		"mp4",
		"webm",
		"mkv"
	].includes(r.ext) && a.unshift(r.ext), !i && [
		"mp4",
		"webm",
		"mkv"
	].includes(r?.ext) && a.unshift(r.ext), Ot([...a, "mkv"]);
}
function jt(e, t) {
	return t.outputFormat ? t.outputFormat : At(e, t).at(0) || (t.contentKind === "audio" ? "m4a" : "mkv");
}
function Mt(e, t) {
	let n = {
		contentKind: t,
		videoFormatId: t === "video" ? bt(e, "video") : "",
		audioFormatId: bt(e, "audio"),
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
	return n.outputFormat = jt(e, n), n;
}
function Nt(e, t = "unknown") {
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
function Pt(e, t) {
	let n = t.contentKind === "audio", r = e.formats || [], i = n ? null : r.find((e) => e.id === t.videoFormatId), a = r.find((e) => e.id === t.audioFormatId);
	if (n && !a) throw Error(Q("selectAudioFormat"));
	if (!n && !i) throw Error(Q("selectVideoFormat"));
	let o = r.some((e) => e.kind === "audio" && Ct(e));
	if (!n && i.kind === "video" && o && (!a || a.kind !== "audio")) throw Error(Q("selectMergeAudioFormat"));
	let s = !n && i.kind === "muxed", c = ut(t), l = mt(e, t), u = [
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
		outputFormat: t.outputFormat || jt(e, t),
		playlistScope: "current"
	};
}
// src/shared/page-snapshot.js
function Ft(e = document, t = location.href) {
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
	let C = x ? n(b.querySelector("ytd-watch-metadata h1, #title h1")?.textContent) : "", w = b ? x ? b.querySelector("video") : null : e.querySelector("video"), T = w || e.querySelector("audio"), E = s("meta[property=\"og:type\"]").toLowerCase(), D = (Array.isArray(f?.["@type"]) ? f["@type"] : [f?.["@type"]]).map((e) => String(e || "").toLowerCase()), O = _ > 0 || E.includes("video") || D.includes("videoobject"), k = v > 0 || E.includes("audio") || D.includes("audioobject"), A = O && k ? "mixed" : O ? "video" : k ? "audio" : "", ee = [...e.querySelectorAll("main video, [role=\"main\"] video, article video")].filter((e) => !e.closest?.("aside, nav, footer, header, [aria-hidden=\"true\"]")), j = x ? w : o && ee.length === 1 ? ee[0] : o && _ === 1 && (f || E.includes("video")) ? w : null, M = /^https?:\/\/(?:www\.)?instagram\.com\//i.test(t) && /^https?:\/\/[^/]+\/(?:p|reels?|tv)\/[^/?#]+/i.test(t), N = e.querySelector("[role=\"dialog\"]") || e, P = M && N.querySelectorAll("article").length <= 1 ? [...N.querySelectorAll("article img, main img, [role=\"main\"] img")].filter((e) => e.complete && e.naturalWidth >= 160 && e.naturalHeight >= 160).map((e) => l(e.currentSrc || e.src)).filter(Boolean).slice(0, 4) : [], F = r("meta[property=\"og:url\"]"), I = F ? i(F) === i(t) : o, L = r("meta[name=\"twitter:url\"]"), te = L ? i(L) === i(t) : I, R = [
		...I ? [r("meta[property=\"og:image:secure_url\"]"), r("meta[property=\"og:image\"]")] : [],
		...te ? [r("meta[name=\"twitter:image\"]")] : [],
		...o ? [s("meta[itemprop=\"thumbnailUrl\"]"), e.querySelector("link[rel=\"image_src\"]")?.href] : []
	].map(l).filter(Boolean), z = f?.thumbnailUrl || f?.image, B = [...new Set([
		...(Array.isArray(z) ? z : [z]).slice(0, 8).map(l),
		...p,
		...R
	].filter(Boolean))], ne = [...new Set([
		...P,
		...B,
		l(j?.poster)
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
		thumbnailMetadataCandidates: B,
		brandingImageUrls: [...new Set(m)],
		creator: c(s("meta[name=\"author\"]") || f?.author || f?.creator || f?.publisher),
		uploadDate: n(f?.uploadDate || f?.datePublished),
		description: n(s("meta[property=\"og:description\"]") || s("meta[name=\"twitter:description\"]") || s("meta[name=\"description\"]") || f?.description),
		contentUrl: l(f?.contentUrl),
		embedUrl: l(f?.embedUrl),
		mediaDurationSeconds: d(j?.duration ?? (_ === 0 ? T?.duration : null)) ?? d(f?.duration),
		mediaWidth: u(j?.videoWidth) || u(s("meta[property=\"og:video:width\"]")) || u(f?.width),
		mediaHeight: u(j?.videoHeight) || u(s("meta[property=\"og:video:height\"]")) || u(f?.height),
		mediaKind: A,
		mediaElementCount: _ + v
	};
}
// src/shared/youtube-page-thumbnail.js
function It() {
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
function Lt(e) {
	try {
		let t = new URL(e);
		if (!/(^|\.)youtube\.com$/i.test(t.hostname)) return "";
		let n = t.pathname === "/watch" ? t.searchParams.get("v") : t.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
		return /^[\w-]{11}$/.test(n || "") ? n : "";
	} catch {
		return "";
	}
}
function Rt(e) {
	let t = Lt(e?.url);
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
function zt(e, t) {
	let n = Lt(e?.url);
	if (!n || n !== t?.videoId || n !== Lt(t?.url)) return e;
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
function Bt(e = document, t = location.href) {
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
function Vt(e) {
	try {
		let t = new URL(e);
		return /(^|\.)(?:x|twitter)\.com$/i.test(t.hostname) && t.pathname.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/)?.[1] || "";
	} catch {
		return "";
	}
}
function Ht(e, t) {
	let n = Vt(e?.url);
	if (!n) return e;
	let r = t?.postId === n && Vt(t?.url) === n && Array.isArray(t.thumbnailCandidates) ? [...new Set(t.thumbnailCandidates.slice(0, 8).filter((e) => {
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
function Ut(e) {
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
function Wt(e = document, t = location.href) {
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
function Gt(e, t) {
	let n = Ut(e?.url);
	if (!n) return e;
	let r = t?.profileHandle === n && Ut(t?.url) === n, i = [.../* @__PURE__ */ new Set([...e.thumbnailMetadataCandidates || [], ...r && Array.isArray(t.thumbnailCandidates) ? t.thumbnailCandidates : []])].slice(0, 20).filter((e) => {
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
function Kt(e) {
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
async function qt(e) {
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
		let e = await t(Ft);
		if (!(e?.schemaVersion >= 1 && e.schemaVersion <= 3)) return null;
		let n = e;
		if (Vt(e.url)) {
			let r = null;
			try {
				r = await t(Bt);
			} catch {}
			n = Ht(e, r);
		} else if (Ut(e.url)) {
			let r = null;
			try {
				r = await t(Wt);
			} catch {}
			n = Gt(e, r);
		} else if (Lt(e.url)) {
			let r = null;
			try {
				r = await t(It, "MAIN");
			} catch {}
			n = Rt(zt(e, r));
		}
		return Kt(n);
	} catch {
		return null;
	}
}
// src/popup/popup-page-source.js
function Jt({ captureSnapshot: e, onPage: t, onSnapshot: n, onError: r }) {
	let i = 0, a = !1, o = null, s, c, l = (e, t) => e?.id === t?.id && Ee(e?.url) === Ee(t?.url);
	async function u(t, r) {
		let o = await e(t.id);
		if (a || r !== i) return;
		let s = await chrome.tabs.get(t.id);
		a || r !== i || (l(t, s) ? o?.url && Ee(o.url) !== Ee(s.url) || n(s, o) : await d(s));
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
function Yt(e) {
	let t = (e.analysisByBackend.y?.items || []).map((e, t) => ({
		backend: "y",
		index: t,
		key: `y:${t}`,
		item: e
	})), n = Ce(e.analysisByBackend.g?.items || [], e.sourceUrl).map((e, t) => ({
		backend: "g",
		index: t,
		key: `g:${e.key}`,
		item: e
	}));
	return [...t, ...n];
}
function Xt(e, t, n = Yt(e).length) {
	if (n === 1) return !0;
	let r = e.selectionsByBackend[t.backend];
	return t.backend === "y" ? r.has(t.index) : t.item.sourceItemIndices.every((e) => r.has(e));
}
function Zt(e) {
	let t = Yt(e);
	return t.filter((n) => Xt(e, n, t.length));
}
function Qt(e, t) {
	return et(e.galleryModes[t.key] ?? e.galleryDownloadMode);
}
function $t(e) {
	let t = Zt(e);
	return {
		selected: t,
		browserOnly: t.length > 0 && t.every((t) => t.backend === "g" && nt(Qt(e, t.item))),
		disabled: !t.length || e.busy || e.analysisRunning || e.downloadRunning || t.some((t) => t.backend === "g" && !nt(Qt(e, t.item)) && !t.item.downloadUrl)
	};
}
// src/shared/analysis-tool-preferences.js
var en = "analysisToolPreferences", tn = "analysisToolDetection";
function nn(e) {
	return {
		y: e?.y !== !1,
		g: e?.g !== !1
	};
}
function rn(e) {
	let t = nn(e);
	return ["y", "g"].filter((e) => t[e]);
}
function an(e, t = Date.now()) {
	return {
		y: typeof e?.ytDlpAvailable == "boolean" ? e.ytDlpAvailable : null,
		g: typeof e?.galleryDlAvailable == "boolean" ? e.galleryDlAvailable : null,
		checkedAt: t
	};
}
function on(e) {
	return {
		y: e.y !== !1,
		g: e.g !== !1
	};
}
// src/popup/popup-controller.js
var sn = "YT_DLP_GUI_ANALYSIS_EVENT";
function cn() {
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
		analysisTools: nn(),
		toolDetection: null,
		toolDetectionRunning: !1,
		toolPreferenceSaving: !1,
		toolSettingsMessage: "",
		toolSettingsError: !1
	};
}
function ln(e) {
	return Math.max(1, Math.min(100, Math.round(Number(e) || 32)));
}
function un(e, t = "off") {
	return [
		"off",
		"download",
		"embed"
	].includes(e) ? e : t;
}
function dn(e, t = "off") {
	return [
		"off",
		"download",
		"embed"
	].includes(e.chapterMode) ? e.chapterMode : e.chapters === "split" ? "download" : e.chapters === "full" ? "off" : un(t);
}
function fn(e) {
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
function pn() {
	let e = re(cn()), n = new Worker(chrome.runtime.getURL("build/matcher-worker.js"), { type: "module" }), r = chrome.runtime.getURL("resources/extractor-index.json"), i = 0, a = 0, o = "", s = !1, c = (t) => e.update((e) => ({
		...e,
		...t
	})), l = Jt({
		captureSnapshot: qt,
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
				sourceSiteIconUrl: chrome.runtime.getURL(Ze(n.url || "") || "resources/site-icons/Web.svg"),
				analysisRunning: !1,
				busy: !a.analysisRunning && a.busy,
				messageText: "",
				messageError: !1,
				helpUrl: ""
			}), E(n.url || "").catch((r) => {
				!s && t(e).sourceUrl === (n.url || "") && u(r.message, !0);
			});
		},
		onSnapshot(e, t) {
			c({
				sourcePageSnapshot: t,
				sourcePageTitle: String(t?.title || e.title || "").trim()
			});
		},
		onError(e) {
			u(e.message, !0);
		}
	});
	n.onerror = (e) => {
		o = e.message || Q("matcherIndexLoadFailed"), s || c({
			recognized: null,
			recognitionPending: !1,
			recognitionText: o,
			recognitionVisible: !0
		});
	};
	let u = (e = "", t = !1, n = "") => c({
		messageText: e,
		messageError: t,
		helpUrl: n
	}), d = (n, r = "", i = t(e)) => {
		let a = String(n || "").trim(), o = a.toLowerCase(), s = "";
		try {
			s = new URL(i.sourceUrl).hostname.toLowerCase().replace(/^www\./, "");
		} catch {}
		let c = i.sourcePageSnapshot, l = !!(c?.mediaKind || Number(c?.mediaElementCount)), d = o.includes("no media found"), f = (s === "reddit.com" || s.endsWith(".reddit.com")) && !!c && !l && o.includes("[generic]") && o.includes("http error 403") && o.includes("blocked"), p = d || f;
		u(p ? Q("noDownloadableMedia") : Q("analysisFailed", { message: a }), !p, p ? "" : r);
	}, f = (n, r = t(e)) => `${n}:tab:${r.sourceTabId}:${r.analysisStorageScope ?? r.playlistScope}:${Ee(r.sourceUrl)}`;
	function p(e, t) {
		return !!(t && (e.subtitles || []).find((e) => e.language === t)?.automatic);
	}
	function m(n, r = {}) {
		let i = r.contentKind === "audio" && yt(n, "audio").length ? "audio" : "video", a = Mt(n, i), o = pt(n, r), s = o.length ? null : ut(r), c = un(r.thumbnailMode ?? t(e).analysis?.thumbnailMode), l = i === "video" && r.subtitleLanguage || "", u = l ? un(r.subtitleMode, r.subtitleLanguage ? "download" : "off") : "off", d = !s && o.length === 0 && n.chapterCount > 0 ? dn(r, t(e).analysis?.chapterMode) : "off", f = r.outputFormat || a.outputFormat;
		return {
			...a,
			fileName: typeof r.fileName == "string" ? r.fileName : n.title || "",
			rangeStartSeconds: s?.startSeconds ?? null,
			rangeEndSeconds: s?.endSeconds ?? null,
			chapterIndices: o,
			videoFormatId: i === "video" ? r.videoFormat || a.videoFormatId : "",
			audioFormatId: r.audioFormat || a.audioFormatId,
			subtitleLanguage: l,
			subtitleAutomatic: i === "video" && p(n, r.subtitleLanguage),
			subtitleMode: u,
			chapterMode: d,
			splitChapters: ["download", "embed"].includes(d),
			useAria2: !1,
			thumbnailMode: c,
			outputFormat: c === "embed" && f === "webm" ? "mkv" : f
		};
	}
	function h(n, r) {
		let i = t(e), a = i.analysis?.items?.[n];
		if (!a) return null;
		let o = i.choices[n] || {}, s = pt(a, o), c = s.length ? null : ut(o), l = xt(a), u = r && l.includes(r) ? r : o.contentKind === "audio" && l.includes("audio") ? "audio" : "video", d = yt(a, "video"), f = u === "audio" ? yt(a, "audio") : yt(a, "audio").filter((e) => e.kind === "audio"), h = d.some((e) => e.id === o.videoFormat) ? o.videoFormat : bt(a, "video"), g = f.some((e) => e.id === o.audioFormat) ? o.audioFormat : bt(a, "audio"), _ = {
			...m(a, o),
			contentKind: u,
			videoFormatId: u === "video" ? h : "",
			audioFormatId: g
		}, v = At(a, _), y = jt(a, _), b = v.includes(o.outputFormat) ? o.outputFormat : v.includes(y) ? y : v[0] || "", x = un(o.thumbnailMode ?? i.analysis?.thumbnailMode), S = u === "video" && o.subtitleLanguage || "", C = S ? un(o.subtitleMode, o.subtitleLanguage ? "download" : "off") : "off", w = !c && s.length === 0 && a.chapterCount > 0 ? dn(o, i.analysis?.chapterMode) : "off";
		return x === "embed" && b === "webm" && (b = "mkv"), {
			...o,
			fileName: typeof o.fileName == "string" ? o.fileName : a.title || "",
			rangeStartSeconds: c?.startSeconds ?? null,
			rangeEndSeconds: c?.endSeconds ?? null,
			chapterIndices: s,
			contentKind: u,
			videoFormat: h,
			audioFormat: g,
			subtitleLanguage: S,
			subtitleAutomatic: u === "video" && p(a, o.subtitleLanguage),
			subtitleMode: C,
			chapterMode: w,
			chapters: ["download", "embed"].includes(w) ? "split" : "full",
			useAria2: !1,
			thumbnailMode: x,
			outputFormat: b
		};
	}
	function g(e) {
		c({ choices: e }), chrome.storage.session.set({ [f("choices")]: e });
	}
	function _(n, r, i = !0) {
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
			let e = h(n, l[n].contentKind);
			e && (l[n] = e);
		}
		g({ ...l });
	}
	function v(e, t) {
		if (!e) return !1;
		try {
			return Pt(e, m(e, t)), !0;
		} catch {
			return !1;
		}
	}
	function y(n, r) {
		let i = t(e), a = Ce(i.analysisByBackend.g?.items, i.sourceUrl)[n];
		if (!a) return;
		let o = new Set(i.selectionsByBackend.g);
		for (let e of a.sourceItemIndices) r ? o.add(e) : o.delete(e);
		c({ selectionsByBackend: {
			...i.selectionsByBackend,
			g: new Set(o)
		} }), chrome.storage.session.set({ [`${f("selection", i)}:g`]: [...o].sort((e, t) => e - t) });
	}
	function b(n, r = t(e)) {
		if (r.playlistScope !== "current" || n.items?.length !== 1 || !r.sourcePageSnapshot) return;
		let i = n.items[0];
		!String(i.title || "").trim() && r.sourcePageSnapshot.title && (i.title = r.sourcePageSnapshot.title), !String(i.thumbnail || "").trim() && r.sourcePageSnapshot.thumbnailUrl && (i.thumbnail = r.sourcePageSnapshot.thumbnailUrl), !String(i.creator || "").trim() && r.sourcePageSnapshot.creator && (i.creator = r.sourcePageSnapshot.creator), !String(i.duration || "").trim() && Number.isFinite(r.sourcePageSnapshot.mediaDurationSeconds) && r.sourcePageSnapshot.mediaDurationSeconds >= 0 && (i.duration = String(r.sourcePageSnapshot.mediaDurationSeconds));
	}
	function x(n) {
		if (!n?.ok || !n.data?.request) {
			n?.message && d(n.message, n.helpUrl);
			return;
		}
		let r = n.data, i = t(e), a = i.unifiedAnalysis ? {
			ok: !0,
			data: i.unifiedAnalysis
		} : null;
		if (Oe(a, n)?.data !== r) return;
		c({
			unifiedAnalysis: r,
			analysisStorageScope: r.request.playlistScope ?? i.analysisStorageScope ?? i.playlistScope
		});
		for (let n of ["y", "g"]) {
			let i = r[n === "y" ? "yt-dlp" : "gallery-dl"], a = i?.status || "pending", o = i?.info || {}, s = ["pending", "analyzing"].includes(a);
			S(n, {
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
		}), u(Q("noMatchingExtractor"), !0);
		else if (!s && o.length && !o.some((n) => t(e).analysisByBackend[n]?.items?.length)) {
			let i = o.map((e) => r[e === "y" ? "yt-dlp" : "gallery-dl"]?.info?.message || "").filter(Boolean).join(" / ");
			i && !Object.values(t(e).analysisErrors).some(Boolean) && d(i, n.helpUrl);
		}
	}
	function S(n, r) {
		if (!["y", "g"].includes(n)) return;
		let i = t(e);
		if (!st(i, n, r)) return;
		n === "y" && b(r, i);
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
			let e = `${f("selection")}${n === "g" ? ":g" : ""}`;
			chrome.storage.session.set({ [e]: [...o].sort((e, t) => e - t) });
		}
	}
	async function C(n = i) {
		let r = ++a, o = t(e);
		if (!Number.isInteger(o.sourceTabId) || !o.sourceUrl) return;
		let l = f("choices", o), u = f("selection", o), d = f("galleryModes", o), [p, m] = await Promise.all([chrome.storage.session.get([
			l,
			u,
			`${u}:g`,
			d,
			f("galleryRanges", o)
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
		if (h.unifiedAnalysis !== o.unifiedAnalysis || h.sourceTabId !== o.sourceTabId || h.playlistScope !== o.playlistScope || Ee(h.sourceUrl) !== Ee(o.sourceUrl)) return;
		let g = {
			y: new Set(p[u] || []),
			g: new Set(p[`${u}:g`] || [])
		};
		c({
			choices: p[l] || {},
			galleryModes: p[d] || {},
			galleryRanges: p[f("galleryRanges", o)] || {},
			selectionsByBackend: g,
			knownCountsByBackend: {
				y: Array.isArray(p[u]) && m?.data?.data?.["yt-dlp"]?.items?.length || 0,
				g: Array.isArray(p[`${u}:g`]) && m?.data?.data?.["gallery-dl"]?.items?.length || 0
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
		}), m?.ok && m.data && x(m.data);
	}
	function w(n = { state: "idle" }) {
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
			u(`${n.title || Q("downloading")} · ${e.toFixed(0)}%${t ? ` · ${t}` : ""}`);
		} else n.state === "stopping" ? u(Q("downloadStopping")) : n.state === "stopped" ? u(Q("downloadStopped")) : n.state === "completed" ? u(n.itemCount > 1 ? Q("completedItems", { count: n.itemCount }) : Q("completedValue", { value: n.outputPath || n.title || Q("downloadComplete") })) : n.state === "failed" && u(n.message || Q("downloadFailed"), !0, n.helpUrl);
	}
	function T(e, t) {
		if (t.value === "playlist") return "fullPlaylist";
		try {
			let t = new URL(e).hostname.toLowerCase().replace(/^www\./, "");
			if (t === "youtube.com" || t.endsWith(".youtube.com") || t === "youtu.be") return "currentVideo";
		} catch {}
		return "currentPage";
	}
	async function E(a) {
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
			ke(l);
			let n = Nt(l), r = new URL(l).hostname.toLowerCase(), i = r.startsWith("www.") ? r.slice(4) : r, a = String(t(e).sourcePageSnapshot?.siteName || "").trim();
			c({
				sourceSiteName: a || i || Q("genericDownload"),
				playlistScope: n.value,
				playlistSelectable: n.selectable,
				scopeLabel: Q(T(l, n))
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
		}), await C(s);
	}
	n.onmessage = async ({ data: n }) => {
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
		let r = at(n.result, t(e).sourceUrl), a = String(r.name || "").trim(), o = t(e), l = String(o.sourcePageSnapshot?.siteName || "").trim(), u = o.unifiedAnalysis?.["yt-dlp"]?.info?.playlistRequired ? {
			value: "playlist",
			selectable: !1
		} : Nt(o.sourceUrl, r.y?.sourceScope), d = "";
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
			scopeLabel: Q(T(o.sourceUrl, u)),
			recognitionPending: !1,
			sourceSiteName: f,
			recognitionText: r.kind === "known" ? "" : Q("generic"),
			recognitionVisible: r.kind !== "known"
		}), u.value !== o.playlistScope && !o.unifiedAnalysis && (c({ analysisStorageScope: u.value }), await C(n.id));
	};
	function D(n = { state: "idle" }) {
		let r = t(e);
		(n.revision || 0) < (r.browserDownloadTask.revision || 0) || (c({
			browserDownloadTask: n,
			downloadRunning: ["running", "stopping"].includes(n.state) || ["running", "stopping"].includes(r.currentTask.state)
		}), n.state === "failed" && u(n.message || Q("downloadFailed"), !0));
	}
	let O = (e) => {
		e?.type === "YT_DLP_GUI_TASK_EVENT" ? w(e.task) : e?.type === "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT" ? D(e.task) : e?.type === sn && e.key === f("analysis") && x(e.response);
	}, k = (e, t) => {
		t === "local" && (e.v2DownloadDirectory || e.galleryDownloadMode || e.analysisToolPreferences || e.analysisToolDetection || e.albumWheelMode) && A();
	};
	async function A() {
		let e = await chrome.storage.local.get([
			"v2DownloadDirectory",
			"playlistItemLimit",
			Qe,
			en,
			tn,
			ce
		]);
		c({
			playlistItemLimit: ln(e.playlistItemLimit),
			outputDirectory: e.v2DownloadDirectory || "",
			galleryDownloadMode: et(e[Qe]),
			analysisTools: nn(e[en]),
			albumWheelMode: de(e[ce]),
			toolDetection: e.analysisToolDetection || null,
			preferencesLoaded: !0
		});
	}
	async function ee(n) {
		let r = t(e);
		if (!r.preferencesLoaded || r.albumPreferenceSaving) return;
		let i = de(n);
		c({
			albumWheelMode: i,
			albumPreferenceSaving: !0,
			albumSettingsMessage: ""
		});
		try {
			await chrome.storage.local.set({ [ce]: i });
		} catch (e) {
			c({
				albumWheelMode: r.albumWheelMode,
				albumSettingsMessage: Q("albumSettingsFailed", { message: e.message })
			});
		} finally {
			c({ albumPreferenceSaving: !1 });
		}
	}
	async function j(n, r) {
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
			await chrome.storage.local.set({ [en]: a }), c({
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
	async function M() {
		let n = t(e);
		if (!(!n.preferencesLoaded || n.busy || n.analysisRunning || n.downloadRunning || n.toolDetectionRunning || n.toolPreferenceSaving)) {
			c({
				toolDetectionRunning: !0,
				toolSettingsMessage: "",
				toolSettingsError: !1
			});
			try {
				let e = an((await fn({ action: "status" })).data), t = await chrome.storage.local.get(en);
				await chrome.storage.local.set({
					[tn]: e,
					...t.analysisToolPreferences == null ? { [en]: on(e) } : {}
				}), await A(), c({ toolSettingsMessage: e.g == null ? Q("toolDetectionLegacy") : Q("toolDetectionDone") });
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
	function N(n, r = t(e)) {
		return et(r.galleryModes[n.key] ?? r.galleryDownloadMode);
	}
	async function P(n, r) {
		let i = t(e);
		if (i.busy || i.downloadRunning || i.analysisRunning) return;
		let a = {
			...i.galleryRanges,
			[n]: De(r)
		};
		c({ galleryRanges: a });
		try {
			await chrome.storage.session.set({ [f("galleryRanges", i)]: a });
		} catch (e) {
			c({ galleryRanges: i.galleryRanges }), u(e.message, !0);
		}
	}
	function F(e, t) {
		let n = Se([e], t.sourceSiteName, t.sourceUrl);
		return n.timeline &&= {
			...n.timeline,
			range: Te(e, t),
			sourceTabId: t.sourceTabId
		}, n;
	}
	async function I(n, r) {
		let i = t(e);
		if (!Ce(i.analysisByBackend.g?.items, i.sourceUrl).find((e) => e.key === r) || i.downloadRunning || i.analysisRunning || i.busy) return;
		let a = et(n), o = { ...i.galleryModes };
		for (let e of Ce(i.analysisByBackend.g?.items, i.sourceUrl)) o[e.key] = N(e, i);
		o[r] = a, c({
			galleryDownloadMode: a,
			galleryModes: o
		});
		try {
			await Promise.all([chrome.storage.local.set({ [Qe]: a }), chrome.storage.session.set({ [f("galleryModes", i)]: o })]);
		} catch (e) {
			u(Q("galleryDownloadChoiceSaveFailed", { message: e.message }), !0);
		}
	}
	async function L() {
		await Promise.all([chrome.runtime.sendMessage({ type: "YT_DLP_GUI_TASK_STATUS" }).then((e) => {
			e?.ok && w(e.data.task);
		}), chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS" }).then((e) => {
			e?.ok && D(e.task);
		})]);
	}
	async function te(n = null) {
		let r = t(e), o = i;
		if (!r.preferencesLoaded || r.toolDetectionRunning || r.toolPreferenceSaving || r.busy || r.analysisRunning || r.downloadRunning || r.recognitionPending || !r.recognized || n != null && (!["y", "g"].includes(n) || !r.analysisErrors[n])) return;
		let l = n ? [n] : rn(r.analysisTools);
		if (!l.length) {
			u(Q("selectAnalysisTool"), !0);
			return;
		}
		if (!await Ae([new URL(r.sourceUrl).origin + "/*"])) {
			u(Q("permissionRequired"), !0);
			return;
		}
		if (s || o !== i) return;
		let f = t(e);
		if (f.busy || f.analysisRunning || f.downloadRunning || f.recognitionPending || f.recognized !== r.recognized || f.playlistScope !== r.playlistScope || n && f.unifiedAnalysis !== r.unifiedAnalysis) return;
		let p = n ? r.analysisStorageScope ?? r.playlistScope : r.playlistScope;
		a += 1;
		let m = ot(l, r.playlistItemLimit), h = n ? {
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
		}), u();
		try {
			let a = await fn({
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
			!s && o === i && r.sourceUrl === t(e).sourceUrl && x(a.data);
		} catch (a) {
			if (!s && o === i && r.sourceUrl === t(e).sourceUrl) {
				if (n) {
					let { switchTo: r, ...i } = ct(t(e), n, a.message);
					c(i);
				} else d(a.message, a.helpUrl);
			}
		} finally {
			!s && o === i && r.sourceUrl === t(e).sourceUrl && c({ busy: !1 });
		}
	}
	async function R() {
		let n = t(e);
		if (!n.busy && n.analysisRunning) {
			c({ busy: !0 });
			try {
				try {
					x((await fn({
						action: "cancelAnalysis",
						url: n.sourceUrl,
						playlistScope: n.analysisStorageScope ?? n.playlistScope,
						sourceTabId: n.sourceTabId
					})).data);
				} catch (e) {
					d(e.message, e.helpUrl);
				}
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function z() {
		let n = t(e);
		if (n.busy || n.downloadRunning || n.analysisRunning) return;
		let r = Zt(n);
		if (r.length) try {
			let e = r.filter((e) => e.backend === "g").map((e) => ({
				group: e.item,
				mode: N(e.item, n),
				key: e.key,
				index: e.index
			})), t = e.filter(({ mode: e }) => !nt(e)), i = e.filter(({ mode: e }) => nt(e)), a = n.analysisByBackend.g?.host?.capabilities || [];
			if (e.some(({ group: e }) => e.sourceScope === "timeline") && !a.includes("gallery.timeline.v1")) {
				u(Q("galleryTimelineUpgradeRequired"), !0);
				return;
			}
			if (t.length && !a.includes("download.gallery-post.v1")) {
				u(Q("nativeGalleryDownloadUpgradeRequired"), !0);
				return;
			}
			let o = t.flatMap(({ group: e, key: t, index: r }) => it([{
				...e,
				index: r
			}], n).map((e) => ({
				...e,
				sourceItemKey: t,
				sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
			})));
			if (o.length !== t.length) {
				u(Q("galleryDownloadUrlUnavailable"), !0);
				return;
			}
			let s = r.filter((e) => e.backend === "y").map((e) => ({
				...Pt(e.item, m(e.item, n.choices[e.index])),
				sourcePageUrl: n.sourceUrl,
				sourceTabId: n.sourceTabId,
				sourceItemIndex: e.index,
				sourceItemKey: e.key,
				sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
			})), l = [...s, ...o];
			if (l.length > 100) {
				u(Q("downloadListInvalid"), !0);
				return;
			}
			let d = i.map(({ group: e }) => e), f = [.../* @__PURE__ */ new Set([...rt(d), ...s.map((e) => `${new URL(e.url).origin}/*`)])];
			if (!await Ae(f)) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let p = (e) => F(e, n);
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
					D(e.task);
				}
				l.length && w((await fn({
					action: "downloadBatch",
					requests: l
				})).data.task);
			} catch (e) {
				u(e.message || Q("browserDownloadUnavailable"), !0, e.helpUrl);
			} finally {
				c({ busy: !1 });
			}
		} catch (e) {
			u(e.message, !0, e.helpUrl);
		}
	}
	async function B(n) {
		let r = t(e), i = Ce(r.analysisByBackend.g?.items, r.sourceUrl)[n];
		if (i) try {
			if (i.sourceScope === "timeline" && !r.analysisByBackend.g?.host?.capabilities?.includes("gallery.timeline.v1")) throw Error(Q("galleryTimelineUpgradeRequired"));
			if (!await Ae(rt([i]))) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: F(i, r)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			u(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function ne() {
		let n = t(e), r = Ce(n.analysisByBackend.g?.items, n.sourceUrl);
		if (!(r.length < 2 || n.busy || n.analysisRunning)) try {
			if (!await Ae(rt(r))) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: Se(r, n.sourceSiteName, n.sourceUrl)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			u(e.message || Q("galleryAlbumOpenFailed"), !0);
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
					D(e.task);
				}
				["running", "stopping"].includes(n.currentTask.state) && w((await fn({ action: "cancelDownload" })).data.task);
			} catch (e) {
				u(Q("downloadStopFailed", { message: e.message }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function ae(n) {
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
		}), u(), await C());
	}
	async function oe(e) {
		let t = ln(e);
		c({ playlistItemLimit: t }), await chrome.storage.local.set({ playlistItemLimit: t });
	}
	function se(n, r) {
		let i = t(e), a = new Set(i.selectionsByBackend.y);
		r ? a.add(n) : a.delete(n), c({ selectionsByBackend: {
			...i.selectionsByBackend,
			y: new Set(a)
		} }), chrome.storage.session.set({ [f("selection")]: [...a].sort((e, t) => e - t) });
	}
	function V(n) {
		let r = h(n);
		r && g({
			...t(e).choices,
			[n]: r
		});
	}
	async function le() {
		let n = t(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning || n.cookieSaveRunning)) {
			if (!n.sourceUrl || !Number.isInteger(n.sourceTabId)) c({
				cookieSaveMessage: Q("cookieSaveNoPage"),
				cookieSaveError: !0
			});
			else {
				c({
					cookieSaveRunning: !0,
					cookieSaveMessage: "",
					cookieSaveError: !1
				});
				try {
					let e = await be(n.sourceUrl);
					if (!await Ae(e)) {
						c({
							cookieSaveMessage: Q("permissionRequired"),
							cookieSaveError: !0
						});
						return;
					}
					let t = await fn({
						action: "saveBrowserCookies",
						url: n.sourceUrl,
						sourceTabId: n.sourceTabId
					});
					c({
						cookieSaveMessage: Q(t.data?.autoUpdateEnabled === !0 ? "cookieSaveSuccess" : "cookieSaveAutoUpdateUnavailable"),
						cookieSaveError: t.data?.autoUpdateEnabled !== !0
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
	}
	async function ue() {
		let n = t(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning)) {
			c({ busy: !0 });
			try {
				await fn({ action: "chooseDirectory" }), await A();
			} catch (e) {
				u(e.message, !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function H() {
		let n = t(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning || !n.outputDirectory)) {
			c({ busy: !0 });
			try {
				await fn({ action: "openDirectory" });
			} catch (e) {
				u(Q("openFolderFailed", { message: e.message }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	function U() {
		s = !0, i += 1, l.destroy(), n.terminate(), chrome.runtime.onMessage.removeListener(O), chrome.storage.onChanged.removeListener(k);
	}
	async function W() {
		document.documentElement.lang = chrome.i18n.getUILanguage?.() || "en", chrome.runtime.onMessage.addListener(O), chrome.storage.onChanged.addListener(k), await Promise.all([
			A(),
			l.start(),
			L()
		]);
	}
	return {
		subscribe: e.subscribe,
		init: W,
		destroy: U,
		analyze: te,
		retryAnalysis: (e) => te(e),
		stopAnalysis: R,
		setGalleryDownloadMode: I,
		setGalleryRange: P,
		galleryModeForGroup: N,
		toggleGalleryGroup: y,
		downloadSelected: z,
		openGalleryAlbum: B,
		openGalleryAlbumAll: ne,
		stopDownload: ie,
		setPlaylistScope: ae,
		setPlaylistItemLimit: oe,
		toggleSelection: se,
		prepareDetail: V,
		setChoice: _,
		chooseDirectory: ue,
		openDirectory: H,
		saveSiteCookies: le,
		setAnalysisTool: j,
		setAlbumWheelMode: ee,
		detectAnalysisTools: M,
		storedDownloadChoice: m,
		downloadChoiceAvailable: v
	};
}
// src/popup/popup-runtime.js
var $ = pn();
// src/shared/format-display.js
function mn(e) {
	let t = String(e || "").trim().toLowerCase();
	return t ? /^(av01|av1)/.test(t) ? "AV1" : /^(avc|h\.264|h264)/.test(t) ? "H.264" : /^(hev|hvc|h\.265|h265)/.test(t) ? "H.265" : /^(vp09|vp9)/.test(t) ? "VP9" : /^(vp08|vp8)/.test(t) ? "VP8" : /^(mp4a|aac)/.test(t) ? "AAC" : t.startsWith("opus") ? "Opus" : t.startsWith("vorbis") ? "Vorbis" : t.startsWith("mp3") ? "MP3" : t.split(".")[0].toUpperCase() : "";
}
function hn(e) {
	let t = Number(e) / 1e3;
	return !Number.isFinite(t) || t <= 0 ? "" : `${Number.isInteger(t) ? t.toFixed(0) : t.toFixed(1)} kHz`;
}
function gn(e) {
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
function _n(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? `${Math.round(t)} kbps` : "";
}
function vn(e, t = !1) {
	let n = Number(e);
	if (!Number.isFinite(n) || n <= 0) return "";
	let r = n >= 0x40000000 ? `${(n / 0x40000000).toFixed(1)} GB` : `${(n / 1048576).toFixed(n >= 0x6400000 ? 0 : 1)} MB`;
	return t ? Q("approximate", { value: r }) : r;
}
function yn(e, t) {
	if (!e) return Q("noFormats");
	if (t) return [
		e.kind === "muxed" ? "V+A" : "",
		String(e.language || "").trim(),
		hn(e.sampleRate),
		mn(e.audioCodec || e.codec),
		_n(e.bitrate),
		vn(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
	let n = [mn(e.codec), e.kind === "muxed" ? mn(e.audioCodec) : ""].filter(Boolean).join(" + ");
	return [
		e.kind === "muxed" ? "V+A" : "",
		e.resolution,
		e.fps ? `${e.fps} fps` : "",
		n,
		vn(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
}
// src/popup/popup-view-model.js
function bn(e) {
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
function xn(e) {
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
function Sn(e) {
	let t = e.sourcePageSnapshot;
	if (!t) return "";
	let n = Number(t.mediaWidth), r = Number(t.mediaHeight), i = Number.isFinite(n) && n > 0 && Number.isFinite(r) && r > 0 ? `${Math.round(n)}×${Math.round(r)}` : "";
	return [t.creator, i].filter(Boolean).join(" · ");
}
function Cn(e, t, n) {
	let r = n(e, t), i = e.formats || [], a = i.find((e) => e.id === r.videoFormatId), o = i.find((e) => e.id === r.audioFormatId), s = jt(e, r).toUpperCase();
	if (r.contentKind === "audio") return {
		stream: [
			String(o?.language || "").trim(),
			hn(o?.sampleRate),
			mn(o?.audioCodec || o?.codec)
		].filter(Boolean).join(" · ") || Q("audioSummary"),
		container: s,
		size: vn(o?.filesize, o?.filesizeApproximate)
	};
	let c = a?.kind === "muxed" ? a : o, l = [a?.resolution, mn(a?.codec)].filter(Boolean).join(" · "), u = [
		String(c?.language || "").trim(),
		hn(c?.sampleRate),
		mn(c?.audioCodec || (c?.kind === "audio" ? c?.codec : ""))
	].filter(Boolean).join(" · "), d = u ? `${l} + ${u}` : `${l} · ${Tt(e) === "absent" ? Q("noAudio") : Q("audioUnknown")}`, f = a?.kind !== "muxed" && o;
	return {
		stream: d,
		container: s,
		size: vn(a?.filesize && (!f || o?.filesize) ? a.filesize + (f ? o.filesize : 0) : 0, !!(a?.filesizeApproximate || f && o?.filesizeApproximate))
	};
}
function wn(e, t) {
	let n = e.analysis?.items?.[t];
	if (!n) return null;
	let r = e.choices[t] || {}, i = r.contentKind || "video", a = yt(n, "video"), o = i === "audio" ? yt(n, "audio") : yt(n, "audio").filter((e) => e.kind === "audio"), s = a.find((e) => e.id === r.videoFormat), c = o.find((e) => e.id === r.audioFormat), l = {
		contentKind: i,
		videoFormatId: r.videoFormat || "",
		audioFormatId: r.audioFormat || "",
		outputFormat: r.outputFormat || ""
	}, u = ut(r), d = pt(n, r);
	return {
		item: n,
		choice: r,
		contentKinds: xt(n),
		videoFormats: a,
		audioFormats: o,
		selectedVideo: s,
		selectedAudio: c,
		showAudioFormat: Et(i, o, s),
		outputs: At(n, l),
		subtitles: St(n),
		timeRange: u,
		timeRangeSummary: u ? `${ft(u.startSeconds)}–${ft(u.endSeconds)}` : Q("fullVideo"),
		chapterIndices: d,
		chapterRangeSummary: d.length ? Q("selectedChapters", { count: d.length }) : Q("fullVideo"),
		videoSummary: yn(s, !1),
		audioSummary: yn(c, !0)
	};
}
function Tn(e, t, n) {
	let r = wn(e, t);
	if (!r) return [];
	let i = n(r.item, r.choice), a = e.analysis?.host, o = [], s = (e, t) => Q(`${e}${t === "embed" ? "Embed" : t === "download" ? "Download" : "Off"}`);
	if (["download", "embed"].includes(i.thumbnailMode) && we(a, "postprocess.thumbnail-mode.v1") && o.push({
		label: Q("thumbnailMode"),
		value: s("thumbnail", i.thumbnailMode)
	}), i.contentKind === "video" && r.subtitles.length && ["download", "embed"].includes(i.subtitleMode)) {
		let e = r.subtitles.find((e) => e.language === i.subtitleLanguage);
		o.push({
			label: Q("subtitles"),
			value: `${e?.label || i.subtitleLanguage} · ${s("subtitle", i.subtitleMode)}`
		});
	}
	return r.item.chapterCount > 0 && ["download", "embed"].includes(i.chapterMode) && we(a, "postprocess.chapter-mode.v1") && o.push({
		label: Q("chapterMode"),
		value: s("chapter", i.chapterMode)
	}), (i.chapterIndices?.length || r.timeRange) && o.push({
		label: Q("downloadRange"),
		value: i.chapterIndices?.length ? r.chapterRangeSummary : r.timeRangeSummary
	}), o;
}
function En(e, t, n = `y:${t}`) {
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
var Dn = h("<img class=\"blur-cover svelte-147hc70\" alt=\"\" aria-hidden=\"true\"/>"), On = h("<!> <img class=\"foreground svelte-147hc70\" alt=\"\"/>", 1), kn = h("<img class=\"fallback-icon svelte-147hc70\" alt=\"\"/>"), An = h("<span class=\"fallback-glyph svelte-147hc70\" aria-hidden=\"true\">▧</span>"), jn = h("<div><!></div>");
function Mn(e, t) {
	v(t, !1);
	let n = D(), r = a(t, "sources", 24, () => []), i = a(t, "siteIcon", 8, ""), s = D(0), c = D(!1), l = D(!1), u = D("");
	function f() {
		q(l, !1), q(s, H(s) + 1);
	}
	K(() => k(r()), () => {
		q(n, [...new Set(r().filter((e) => typeof e == "string" && e))]);
	}), K(() => (H(n), H(u)), () => {
		H(n).join("\n") !== H(u) && (q(u, H(n).join("\n")), q(s, 0), q(l, !1), q(c, !1));
	}), P(), d();
	var p = jn();
	let m;
	var h = W(p), g = (e) => {
		var t = On(), r = V(t), i = (e) => {
			var t = Dn();
			L(() => o(t, "src", (H(n), H(s), M(() => H(n)[H(s)])))), C(e, t);
		};
		G(r, (e) => {
			H(l) && e(i);
		});
		var a = R(r, 2);
		L(() => o(a, "src", (H(n), H(s), M(() => H(n)[H(s)])))), fe("load", a, () => {
			q(l, !0);
		}), fe("error", a, f), ne(a), C(e, t);
	}, _ = (e) => {
		var t = kn();
		L(() => o(t, "src", i())), fe("error", t, () => {
			q(c, !0);
		}), ne(t), C(e, t);
	}, y = (e) => {
		var t = An();
		C(e, t);
	};
	G(h, (e) => {
		H(s), H(n), M(() => H(s) < H(n).length) ? e(g) : i() && !H(c) ? e(_, 1) : e(y, -1);
	}), J(p), L(() => m = x(p, 1, "source-cover svelte-147hc70", null, m, { loaded: H(l) })), C(e, p), Y();
}
// ../assets/icons/Check.svg?raw
var Nn = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Check\">\n  <path d=\"M9,16.17L4.83,12L3.41,13.41L9,19L21,7L19.59,5.59L9,16.17Z\" fill=\"currentColor\"/>\n</svg>\n", Pn = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Close\">\n  <path d=\"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z\" fill=\"currentColor\"/>\n</svg>\n", Fn = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14 3h7v7M21 3L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5\"></path></svg>"), In = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4z\"></path></svg>"), Ln = h("<span class=\"action-icon svelte-jns3ii\" aria-hidden=\"true\"><!></span>");
function Rn(e, t) {
	v(t, !1);
	let n = a(t, "name", 8, "next");
	d();
	var r = Ln(), i = W(r), o = (e) => {
		var t = Fn();
		C(e, t);
	}, s = (e) => {
		var t = T(), r = V(t);
		b(r, () => (k(n()), k(Nn), k(Pn), M(() => (n() === "check" ? Nn : Pn).replace(/<\?xml[^?]*\?>\s*/, "")))), C(e, t);
	}, c = (e) => {
		var t = In();
		C(e, t);
	};
	G(i, (e) => {
		n() === "external" ? e(o) : n() === "check" || n() === "close" ? e(s, 1) : e(c, -1);
	}), J(r), C(e, r), Y();
}
// src/popup/components/ResultCard.svelte
var zn = h("<label class=\"result-select-toggle\"><input type=\"checkbox\"/> <!></label>"), Bn = h("<span class=\"cover-status\">✓</span>"), Vn = h("<span class=\"cover-count\"> </span>"), Hn = h("<span class=\"result-title-icon\"><img class=\"site-icon\" alt=\"\"/></span>"), Un = h("<span class=\"result-format-summary\"> </span>"), Wn = h("<span class=\"result-date\"> </span><span class=\"result-format-summary\"> </span> <!>", 1), Gn = h("<div class=\"result-media-row\"><span class=\"result-media-label\"> </span><span> </span><span class=\"result-output\"> </span></div>"), Kn = h("<!> <!>", 1), qn = h("<span><!><span class=\"result-title-text\"> </span></span> <div><!></div>", 1), Jn = h("<div class=\"result-album-actions\"><button class=\"result-album-button\"><span> </span><!></button></div>"), Yn = h("<div><dt> </dt><dd> </dd></div>"), Xn = h("<dl class=\"result-options\"></dl>"), Zn = h("<progress max=\"100\"></progress>"), Qn = h("<div class=\"result-task\" role=\"status\"> </div> <!>", 1), $n = h("<article class=\"result-card\"><div class=\"result-cover\"><div class=\"result-preview\"><!> <!> <!> <!></div> <span> </span></div> <div class=\"result-content\"><!> <!> <!> <!></div></article>");
function er(e, t) {
	v(t, !1);
	let n = D(), r = D(), i = D(), l = D(), f = D(), p = D(), h = D(), g = D(), _ = D(), y = D(), b = D(), T = D(), E = D(), O = D(), A = D(), ee = D(), j = D(), N = a(t, "result", 8), F = a(t, "state", 8), I = a(t, "count", 8);
	function te(e) {
		H(r) ? $.toggleGalleryGroup(N().index, e.currentTarget.checked) : $.toggleSelection(N().index, e.currentTarget.checked);
	}
	function ne() {
		H(r) || $.prepareDetail(N().index);
	}
	K(() => k(N()), () => {
		q(n, N().item);
	}), K(() => k(N()), () => {
		q(r, N().backend === "g");
	}), K(() => k(F()), () => {
		q(i, F().busy || F().analysisRunning || F().downloadRunning);
	}), K(() => (k(F()), k(N())), () => {
		q(l, En(F(), N().index, N().key));
	}), K(() => (H(r), H(n), k(F()), k(N()), $), () => {
		q(f, H(r) ? null : Cn(H(n), F().choices[N().index] || {}, $.storedDownloadChoice));
	}), K(() => (H(r), H(n), k(F()), k(N())), () => {
		q(p, H(r) ? null : $.storedDownloadChoice(H(n), F().choices[N().index] || {}));
	}), K(() => (H(r), k(F()), k(N()), $), () => {
		q(h, H(r) ? [] : Tn(F(), N().index, $.storedDownloadChoice));
	}), K(() => (k(F()), k(N()), k(I())), () => {
		q(g, Xt(F(), N(), I()));
	}), K(() => (H(n), H(p)), () => {
		q(_, H(n).formats?.find((e) => e.id === H(p)?.videoFormatId));
	}), K(() => (H(n), H(p)), () => {
		q(y, H(n).formats?.find((e) => e.id === H(p)?.audioFormatId));
	}), K(() => (H(r), H(p), H(n), H(_)), () => {
		q(b, !H(r) && Et(H(p).contentKind, yt(H(n), "audio").filter((e) => e.kind === "audio"), H(_)));
	}), K(() => (H(r), H(b), H(p)), () => {
		q(T, !H(r) && (H(b) || H(p).contentKind === "audio"));
	}), K(() => (H(r), k(N())), () => {
		q(E, H(r) ? `/gallery/${N().index}/` : `/item/${N().index}/`);
	}), K(() => (H(r), H(n), k(F())), () => {
		q(O, H(r) ? $.galleryModeForGroup(H(n), F()) : "");
	}), K(() => (H(r), H(O)), () => {
		q(A, H(r) ? Q(tt(H(O))) : "");
	}), K(() => (H(r), H(n), k(F())), () => {
		q(ee, H(r) ? H(n).canonicalTitle || [F().sourceSiteName, H(n).creator && `@${H(n).creator.replace(/^@/, "")}`].filter(Boolean).join(" · ") || H(n).title : H(n).title || H(n).url);
	}), K(() => H(n), () => {
		q(j, String(H(n).date || "").replace("T", " ").replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, ""));
	}), P(), d();
	var re = $n(), ie = W(re), ae = W(ie), oe = W(ae);
	{
		let e = Z(() => (H(n), M(() => [H(n).thumbnail].filter(Boolean))));
		Mn(oe, {
			get sources() {
				return H(e);
			},
			get siteIcon() {
				return k(F()), M(() => F().sourceSiteIconUrl);
			}
		});
	}
	var se = R(oe, 2), ce = (e) => {
		var t = zn(), n = W(t);
		m(n);
		var r = R(n, 2), a = (e) => {
			Rn(e, { name: "check" });
		};
		G(r, (e) => {
			H(g) && e(a);
		}), J(t), L(() => {
			o(n, "aria-label", H(ee)), c(n, H(g)), n.disabled = H(i);
		}), le("change", n, te), C(e, t);
	};
	G(se, (e) => {
		I() > 1 && e(ce);
	});
	var ue = R(se, 2), U = (e) => {
		var t = Bn();
		L((e) => o(t, "aria-label", e), [() => (k(Q), M(() => Q("completed")))]), C(e, t);
	};
	G(ue, (e) => {
		H(l), M(() => H(l)?.state === "completed") && e(U);
	});
	var de = R(ue, 2), fe = (e) => {
		var t = Vn(), i = B(t, !0);
		L((e) => w(i, e), [() => (H(r), k(Q), H(n), k(gn), M(() => H(r) ? Q("galleryMediaCount", { count: H(n).media.length }) : gn(H(n).duration)))]), C(e, t);
	};
	G(de, (e) => {
		H(r), H(n), M(() => H(r) || H(n).duration) && e(fe);
	}), J(ae);
	var pe = R(ae, 2);
	let me;
	var he = B(pe, !0);
	J(ie);
	var ge = R(ie, 2), _e = W(ge);
	{
		let e = Z(() => H(i) ? !0 : void 0), t = Z(() => H(i) ? -1 : void 0), a = Z(() => (k(Q), H(ee), M(() => `${Q("downloadContent")} · ${H(ee)}`)));
		z(_e, {
			get href() {
				return H(E);
			},
			class: "result-summary",
			get disabled() {
				return H(e);
			},
			get tabindex() {
				return H(t);
			},
			onClick: ne,
			get "aria-label"() {
				return H(a);
			},
			children: (e, t) => {
				var i = qn(), a = V(i);
				let s;
				var c = W(a), l = (e) => {
					var t = Hn(), n = B(t);
					L(() => o(n, "src", (k(F()), M(() => F().sourceSiteIconUrl)))), C(e, t);
				};
				G(c, (e) => {
					k(F()), M(() => F().sourceSiteIconUrl) && e(l);
				});
				var u = R(c), d = B(u, !0);
				J(a);
				var m = R(a, 2);
				let h;
				var g = W(m), v = (e) => {
					var t = Wn(), r = V(t), i = B(r, !0), a = R(r), o = B(a, !0), s = R(a, 2), c = (e) => {
						var t = Un(), r = B(t, !0);
						L((e) => w(r, e), [() => (k(xe), k(Te), H(n), k(F()), M(() => xe(Te(H(n), F()))))]), C(e, t);
					};
					G(s, (e) => {
						H(n), M(() => H(n).sourceScope === "timeline") && e(c);
					}), L(() => {
						w(i, H(j)), w(o, H(A));
					}), C(e, t);
				}, b = (e) => {
					var t = Kn(), n = V(t), r = (e) => {
						var t = Gn(), n = W(t), r = B(n, !0), i = R(n), a = B(i, !0), o = R(i), s = B(o, !0);
						J(t), L((e, t) => {
							w(r, e), w(a, t), w(s, (H(T), H(f), M(() => H(T) ? "" : H(f).container)));
						}, [() => (k(Q), M(() => Q("summaryVideo"))), () => (k(yn), H(_), M(() => yn(H(_), !1)))]), C(e, t);
					};
					G(n, (e) => {
						H(p), M(() => H(p).contentKind !== "audio") && e(r);
					});
					var i = R(n, 2), a = (e) => {
						var t = Gn(), n = W(t), r = B(n, !0), i = R(n), a = B(i, !0), o = R(i), s = B(o, !0);
						J(t), L((e, t) => {
							w(r, e), w(a, t), w(s, (H(f), M(() => H(f).container)));
						}, [() => (k(Q), M(() => Q("summaryAudio"))), () => (k(yn), H(y), M(() => yn(H(y), !0)))]), C(e, t);
					};
					G(i, (e) => {
						H(T) && e(a);
					}), C(e, t);
				};
				G(g, (e) => {
					H(r) ? e(v) : e(b, -1);
				}), J(m), L((e) => {
					s = x(a, 1, "result-title", null, s, { "has-site-icon": e }), w(d, H(ee)), h = x(m, 1, "result-summary-details", null, h, { "result-media-summary": !H(r) });
				}, [() => !!F().sourceSiteIconUrl]), C(e, i);
			},
			$$slots: { default: !0 }
		});
	}
	var ve = R(_e, 2), X = (e) => {
		var t = Jn(), n = W(t), r = W(n), a = B(r, !0);
		Rn(R(r), { name: "external" }), J(n), J(t), L((e) => {
			n.disabled = H(i), w(a, e);
		}, [() => (k(Q), M(() => Q("album")))]), le("click", n, () => $.openGalleryAlbum(N().index)), C(e, t);
	};
	G(ve, (e) => {
		H(r) && e(X);
	});
	var ye = R(ve, 2), be = (e) => {
		var t = Xn();
		S(t, 5, () => H(h), s, (e, t) => {
			var n = Yn(), r = W(n), i = B(r, !0), a = R(r), o = B(a, !0);
			J(n), L(() => {
				w(i, (H(t), M(() => H(t).label))), w(o, (H(t), M(() => H(t).value)));
			}), C(e, n);
		}), J(t), C(e, t);
	};
	G(ye, (e) => {
		H(h), M(() => H(h).length) && e(be);
	});
	var Se = R(ye, 2), Ce = (e) => {
		var t = Qn(), n = V(t), i = B(n, !0), a = R(n, 2), s = (e) => {
			var t = Zn();
			L(() => {
				u(t, (H(l), M(() => H(l).percent))), o(t, "aria-label", (H(l), M(() => H(l).label)));
			}), C(e, t);
		};
		G(a, (e) => {
			H(r) || e(s);
		}), L((e) => w(i, e), [() => (H(r), H(l), k(Q), M(() => H(r) && H(l).state === "running" ? Q("downloading") : H(l).label))]), C(e, t);
	};
	G(Se, (e) => {
		H(l), M(() => H(l) && H(l).state !== "completed") && e(Ce);
	}), J(ge), J(re), L(() => {
		o(re, "aria-label", `${H(r) ? "gallery-dl" : "yt-dlp"} · ${H(ee)}`), me = x(pe, 1, "backend-label", null, me, {
			"backend-gallery": H(r),
			"backend-video": !H(r)
		}), w(he, H(r) ? "gallery-dl" : "yt-dlp");
	}), C(e, re), Y();
}
he(["change", "click"]);
// ../assets/icons/PlayBoxOutline.svg?raw
var tr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlayBoxOutline\"><path fill=\"currentColor\" d=\"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M10,8V16L15,12L10,8Z\"/></svg>\n", nr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlaylistPlay\"><path fill=\"currentColor\" d=\"M3 10H14V12H3V10M3 6H14V8H3V6M3 14H10V16H3V14M16 13V21L22 17L16 13Z\"/></svg>\n", rr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-label=\"ImageMultipleOutline\">\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <rect x=\"6\" y=\"3\" width=\"15\" height=\"15\" rx=\"2\"/>\n    <path d=\"M3 7v12a2 2 0 0 0 2 2h12M7 16l4-5 3 3 2-2 4 4\"/>\n    <circle cx=\"16.5\" cy=\"7.5\" r=\"1\"/>\n  </g>\n</svg>\n", ir = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Multimedia\">\n  <path d=\"M9 13V5C9 3.9 9.9 3 11 3H20C21.1 3 22 3.9 22 5V11H18.57L17.29 9.26C17.23 9.17 17.11 9.17 17.05 9.26L15.06 12C15 12.06 14.88 12.07 14.82 12L13.39 10.25C13.33 10.18 13.22 10.18 13.16 10.25L11.05 12.91C10.97 13 11.04 13.15 11.16 13.15H17.5V15H11C9.89 15 9 14.11 9 13M6 22V21H4V22H2V2H4V3H6V2H8.39C7.54 2.74 7 3.8 7 5V13C7 15.21 8.79 17 11 17H15.7C14.67 17.83 14 19.08 14 20.5C14 21.03 14.11 21.53 14.28 22H6M4 7H6V5H4V7M4 11H6V9H4V11M4 15H6V13H4V15M6 19V17H4V19H6M23 13V15H21V20.5C21 21.88 19.88 23 18.5 23S16 21.88 16 20.5 17.12 18 18.5 18C18.86 18 19.19 18.07 19.5 18.21V13H23Z\" fill=\"currentColor\"/>\n</svg>\n";
// src/shared/source-capabilities.js
function ar(e, t) {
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
var or = h("<span role=\"img\"></span>"), sr = h("<span class=\"source-capabilities\"></span>");
function cr(e, t) {
	v(t, !1);
	let n = D(), r = a(t, "recognized", 8), i = a(t, "detection", 8), c = {
		video: tr,
		playlist: nr,
		gallery: rr,
		media: ir
	};
	K(() => (k(r()), k(i())), () => {
		q(n, ar(r(), i()));
	}), P(), d();
	var l = sr();
	S(l, 5, () => H(n), s, (e, t) => {
		var n = or();
		b(n, () => (H(t), M(() => c[H(t).name].replace(/<\?xml[^?]*\?>\s*/, ""))), !0), J(n), L(() => {
			x(n, 1, `source-capability capability-${H(t), M(() => H(t).kind) ?? ""}`), o(n, "aria-label", (H(t), M(() => H(t).kind === "gallery" ? "gallery-dl" : "yt-dlp")));
		}), C(e, n);
	}), J(l), C(e, l), Y();
}
// src/popup/pages/HomePage.svelte
var lr = h("<img class=\"site-icon\" alt=\"\"/>"), ur = h("<span class=\"site-identity\"><!> <span class=\"site-name\"> </span></span>"), dr = h("<!> ", 1), fr = h("<!> <!>", 1), pr = h("<div class=\"analysis-error-actions\"><span> </span> <!></div> <div> </div>", 1), mr = h("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-heading\"><div class=\"source-card-title\"> </div> <!></div> <span class=\"result-date\"> </span></div></article>"), hr = h("<div class=\"analysis-status\" role=\"status\" aria-live=\"polite\"><!><span> <!></span></div>"), gr = h("<div class=\"result-card-stack\"><!> <!></div>"), _r = h(" <!>", 1), vr = h("<div class=\"download-toolbar\"><!> <button class=\"download-location result-field\"> </button> <!></div>"), yr = h("<!> <!> <!> <!> <!> <!> <!> <!> <!> <!>", 1);
function br(e, t) {
	v(t, !1);
	let n = () => ie($, "$controller", i), [i, a] = p(), c = D(), l = D(), u = D(), f = D(), m = D();
	K(() => n(), () => {
		q(c, n());
	}), K(() => H(c), () => {
		q(l, Yt(H(c)));
	}), K(() => H(c), () => {
		q(u, $t(H(c)));
	}), K(() => H(c), () => {
		q(f, H(c).sourcePageSnapshot);
	}), K(() => H(c), () => {
		q(m, Ce(H(c).analysisByBackend.g?.items || [], H(c).sourceUrl));
	}), P(), d(), j(e, {
		name: "home",
		class: "home-page",
		children: (e, t) => {
			var n = yr(), i = V(n);
			ae(i, {
				class: "home-navbar",
				children: (e, t) => {
					var n = fr(), i = V(n);
					ge(i, {
						children: (e, t) => {
							var n = ur(), r = W(n), i = (e) => {
								var t = lr();
								L(() => o(t, "src", (H(c), M(() => H(c).sourceSiteIconUrl)))), C(e, t);
							};
							G(r, (e) => {
								H(c), M(() => H(c).sourceSiteIconUrl) && e(i);
							});
							var a = R(r, 2), s = B(a, !0);
							J(n), L(() => w(s, (H(c), M(() => H(c).sourceSiteName || "yt-dlp-gui")))), C(e, n);
						},
						$$slots: { default: !0 }
					});
					var a = R(i, 2);
					N(a, {
						children: (e, t) => {
							var n = fr(), i = V(n);
							{
								let e = Z(() => (H(c), M(() => H(c).busy || H(c).analysisRunning || H(c).downloadRunning)));
								E(i, {
									small: !0,
									href: "/settings/",
									get disabled() {
										return H(e);
									},
									children: (e, t) => {
										r();
										var n = F();
										L((e) => w(n, e), [() => (k(Q), M(() => Q("settings")))]), C(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							var a = R(i, 2), o = (e) => {
								E(e, {
									small: !0,
									fill: !0,
									get disabled() {
										return H(c), M(() => H(c).busy);
									},
									onClick: () => $.stopAnalysis(),
									children: (e, t) => {
										var n = dr(), r = V(n);
										_e(r, {});
										var i = R(r);
										L((e) => w(i, ` ${e ?? ""}`), [() => (k(Q), M(() => Q("stop")))]), C(e, n);
									},
									$$slots: { default: !0 }
								});
							}, s = (e) => {
								{
									let t = Z(() => (H(c), M(() => !H(c).preferencesLoaded || H(c).toolDetectionRunning || H(c).toolPreferenceSaving || !H(c).analysisTools.y && !H(c).analysisTools.g || !H(c).recognized || H(c).recognitionPending || H(c).busy || H(c).downloadRunning)));
									E(e, {
										small: !0,
										fill: !0,
										get disabled() {
											return H(t);
										},
										onClick: () => $.analyze(),
										children: (e, t) => {
											r();
											var n = F();
											L((e) => w(n, e), [() => (k(Q), M(() => Q("analyze")))]), C(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							G(a, (e) => {
								H(c), M(() => H(c).analysisRunning) ? e(o) : e(s, -1);
							}), C(e, n);
						},
						$$slots: { default: !0 }
					}), C(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = R(i, 2), d = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						r();
						var n = F();
						L((e) => w(n, e), [() => (k(Q), M(() => Q("selectAnalysisTool")))]), C(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			G(a, (e) => {
				H(c), M(() => H(c).preferencesLoaded && !H(c).analysisTools.y && !H(c).analysisTools.g) && e(d);
			});
			var p = R(a, 2);
			S(p, 0, () => ["y", "g"], s, (e, t) => {
				var n = T(), i = V(n), a = (e) => {
					X(e, {
						strong: !0,
						inset: !0,
						children: (e, n) => {
							var i = pr(), a = V(i), o = W(a), s = B(o, !0), l = R(o, 2);
							{
								let e = Z(() => (H(c), M(() => H(c).busy || H(c).analysisRunning || H(c).downloadRunning || H(c).recognitionPending)));
								E(l, {
									small: !0,
									outline: !0,
									get disabled() {
										return H(e);
									},
									onClick: () => $.retryAnalysis(t),
									children: (e, t) => {
										r();
										var n = F();
										L((e) => w(n, e), [() => (k(Q), M(() => Q("retryAnalysis")))]), C(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							J(a);
							var u = R(a, 2), d = B(u, !0);
							L((e) => {
								w(s, t === "y" ? "yt-dlp" : "gallery-dl"), w(d, e);
							}, [() => (H(c), k(Q), M(() => t === "g" && H(c).analysisByBackend.g?.items?.length ? Q("galleryAnalysisWarning", { message: H(c).analysisErrors[t] }) : H(c).analysisErrors[t]))]), C(e, i);
						},
						$$slots: { default: !0 }
					});
				};
				G(i, (e) => {
					H(c), M(() => H(c).analysisErrors[t]) && e(a);
				}), C(e, n);
			});
			var h = R(p, 2), g = (e) => {
				X(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						r();
						var n = F();
						L(() => w(n, (H(c), M(() => H(c).recognitionText)))), C(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			G(h, (e) => {
				H(c), M(() => !H(c).recognitionPending && !H(c).recognized) && e(g);
			});
			var _ = R(h, 2), v = (e) => {
				var t = mr(), n = W(t);
				{
					let e = Z(() => (H(f), M(() => H(f)?.thumbnailCandidates?.length ? H(f).thumbnailCandidates : [H(f)?.thumbnailUrl])));
					Mn(n, {
						get sources() {
							return H(e);
						},
						get siteIcon() {
							return H(c), M(() => H(c).sourceSiteIconUrl);
						}
					});
				}
				var r = R(n, 2), i = W(r), a = W(i), o = B(a, !0);
				cr(R(a, 2), {
					get recognized() {
						return H(c), M(() => H(c).recognized);
					},
					get detection() {
						return H(c), M(() => H(c).toolDetection);
					}
				}), J(i);
				var s = R(i, 2), l = B(s, !0);
				J(r), J(t), L((e) => {
					w(o, (H(f), H(c), M(() => H(f)?.title || H(c).sourceSiteName))), w(l, e);
				}, [() => (k(Sn), H(c), M(() => Sn(H(c))))]), C(e, t);
			};
			G(_, (e) => {
				H(l), H(c), H(f), M(() => !H(l).length && (H(c).recognized || H(f)?.title || H(f)?.thumbnailUrl || H(f)?.thumbnailCandidates?.length)) && e(v);
			});
			var y = R(_, 2), b = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						pe(e, {
							strong: !0,
							children: (e, t) => {
								var n = fr(), i = V(n);
								{
									let e = Z(() => (H(c), M(() => H(c).playlistScope === "current")));
									E(i, {
										get active() {
											return H(e);
										},
										onClick: () => $.setPlaylistScope("current"),
										children: (e, t) => {
											r();
											var n = F();
											L((e) => w(n, e), [() => (k(Q), M(() => Q("currentVideo")))]), C(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								var a = R(i, 2);
								{
									let e = Z(() => (H(c), M(() => H(c).playlistScope === "playlist")));
									E(a, {
										get active() {
											return H(e);
										},
										onClick: () => $.setPlaylistScope("playlist"),
										children: (e, t) => {
											r();
											var n = F();
											L((e) => w(n, e), [() => (k(Q), M(() => Q("fullPlaylist")))]), C(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								C(e, n);
							},
							$$slots: { default: !0 }
						});
					},
					$$slots: { default: !0 }
				});
			};
			G(y, (e) => {
				H(c), M(() => H(c).playlistSelectable) && e(b);
			});
			var x = R(y, 2), D = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						{
							let t = Z(() => (H(c), M(() => H(c).busy || H(c).analysisRunning)));
							E(e, {
								outline: !0,
								get disabled() {
									return H(t);
								},
								onClick: () => $.openGalleryAlbumAll(),
								children: (e, t) => {
									r();
									var n = F();
									L((e) => w(n, e), [() => (k(Q), M(() => Q("openAllPostsInNewTab")))]), C(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					},
					$$slots: { default: !0 }
				});
			};
			G(x, (e) => {
				H(m), M(() => H(m).length > 1) && e(D);
			});
			var O = R(x, 2), A = (e) => {
				var t = gr(), n = W(t);
				S(n, 1, () => H(l), (e) => e.key, (e, t) => {
					er(e, {
						get result() {
							return H(t);
						},
						get state() {
							return H(c);
						},
						get count() {
							return H(l), M(() => H(l).length);
						}
					});
				});
				var r = R(n, 2), i = (e) => {
					var t = hr(), n = W(t);
					_e(n, {});
					var r = R(n), i = W(r, !0), a = R(i), o = (e) => {
						var t = F();
						L((e) => w(t, `· ${e ?? ""}`), [() => (k(xn), H(c), M(() => xn(H(c))))]), C(e, t);
					}, s = ee(() => (k(xn), H(c), M(() => xn(H(c)))));
					G(a, (e) => {
						H(s) && e(o);
					}), J(r), J(t), L((e) => w(i, e), [() => (k(bn), H(c), M(() => bn(H(c))))]), C(e, t);
				};
				G(r, (e) => {
					H(c), M(() => H(c).analysisRunning) && e(i);
				}), J(t), L(() => o(t, "aria-busy", (H(c), M(() => H(c).analysisRunning)))), C(e, t);
			};
			G(O, (e) => {
				H(l), H(c), M(() => H(l).length || H(c).analysisRunning) && e(A);
			});
			var j = R(O, 2), P = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					role: "status",
					children: (e, t) => {
						r();
						var n = _r(), i = V(n), a = R(i), o = (e) => {
							E(e, {
								get href() {
									return H(c), M(() => H(c).helpUrl);
								},
								target: "_blank",
								external: !0,
								children: (e, t) => {
									r();
									var n = F();
									L((e) => w(n, e), [() => (k(Q), M(() => Q("nativeHostGitHub")))]), C(e, n);
								},
								$$slots: { default: !0 }
							});
						};
						G(a, (e) => {
							H(c), M(() => H(c).helpUrl) && e(o);
						}), L(() => w(i, `${H(c), M(() => H(c).messageText) ?? ""} `)), C(e, n);
					},
					$$slots: { default: !0 }
				});
			}, I = ee(() => (H(c), M(() => H(c).messageText && (H(c).messageError || ![
				"running",
				"stopping",
				"completed"
			].includes(H(c).currentTask?.state)))));
			G(j, (e) => {
				H(I) && e(P);
			});
			var te = R(j, 2);
			ue(te, {
				bottom: !0,
				class: "download-toolbar-shell",
				children: (e, t) => {
					var n = vr(), i = W(n);
					{
						let e = Z(() => (H(c), H(u), M(() => H(c).busy || H(c).analysisRunning || H(c).downloadRunning || H(u).browserOnly)));
						E(i, {
							small: !0,
							fill: !0,
							get disabled() {
								return H(e);
							},
							onClick: () => $.chooseDirectory(),
							children: (e, t) => {
								r();
								var n = F();
								L((e) => w(n, e), [() => (k(Q), M(() => Q("chooseFolder")))]), C(e, n);
							},
							$$slots: { default: !0 }
						});
					}
					var a = R(i, 2), s = B(a, !0), l = R(a, 2), d = (e) => {
						{
							let t = Z(() => (H(c), M(() => H(c).busy || H(c).currentTask?.state === "stopping")));
							E(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return H(t);
								},
								onClick: () => $.stopDownload(),
								children: (e, t) => {
									r();
									var n = F();
									L((e) => w(n, e), [() => (H(c), k(Q), M(() => H(c).currentTask?.state === "stopping" ? Q("stopping") : Q("stop")))]), C(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					}, f = (e) => {
						E(e, {
							small: !0,
							fill: !0,
							class: "primary-action",
							get disabled() {
								return H(u), M(() => H(u).disabled);
							},
							onClick: () => $.downloadSelected(),
							children: (e, t) => {
								r();
								var n = F();
								L((e) => w(n, e), [() => (k(Q), M(() => Q("download")))]), C(e, n);
							},
							$$slots: { default: !0 }
						});
					};
					G(l, (e) => {
						H(c), M(() => H(c).downloadRunning) ? e(d) : e(f, -1);
					}), J(n), L((e, t) => {
						a.disabled = (H(c), H(u), M(() => H(c).busy || H(c).analysisRunning || H(c).downloadRunning || H(u).browserOnly || !H(c).outputDirectory)), o(a, "aria-label", e), w(s, t);
					}, [() => (k(Q), M(() => Q("openDownloadFolder"))), () => (H(u), k(Q), H(c), M(() => H(u).browserOnly ? Q("browserDownloadDestination") : H(c).outputDirectory || Q("downloadLocation")))]), le("click", a, () => $.openDirectory()), C(e, n);
				},
				$$slots: { default: !0 }
			}), C(e, n);
		},
		$$slots: { default: !0 }
	}), Y(), a();
}
he(["click"]);
// src/popup/pages/DetailPage.svelte
var xr = h("<!> <!>", 1), Sr = h("<div class=\"file-name-value\"><div class=\"file-name-editor\"><textarea rows=\"3\" wrap=\"soft\" maxlength=\"200\" spellcheck=\"false\"></textarea> <button type=\"button\" class=\"file-name-clear\"><!></button></div> <span class=\"file-name-hint\"> </span></div>"), Cr = h("<span class=\"format-choice-summary\"> </span>"), wr = h("<option> </option>"), Tr = h("<select></select>"), Er = h("<select><option> </option><option> </option><option> </option></select>"), Dr = h("<select><option> </option><!></select>"), Or = h("<!> <!> <!> <!> <!> <!> <!> <!> <!>", 1), kr = h("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!> <!>", 1);
function Ar(e, t) {
	v(t, !1);
	let n = () => ie($, "$controller", i), [i, c] = p(), l = D(), m = D(), h = D(), _ = D(), y = D(), b = D(), x = a(t, "itemIndex", 8), O = D();
	function A(e) {
		$.setChoice(H(l), { contentKind: e });
	}
	function ee(e) {
		let t = e.currentTarget.value.replace(/[\r\n]+/g, " ");
		t !== e.currentTarget.value && (e.currentTarget.value = t), $.setChoice(H(l), { fileName: t }, !1);
	}
	function N(e) {
		e.key === "Enter" && !e.isComposing && e.preventDefault();
	}
	function z() {
		$.setChoice(H(l), { fileName: "" }, !1), H(O)?.focus();
	}
	function ne(e) {
		$.setChoice(H(l), { outputFormat: e.currentTarget.value });
	}
	function re(e) {
		$.setChoice(H(l), { thumbnailMode: e.currentTarget.value });
	}
	function se(e) {
		let t = e.currentTarget.value, n = H(h)?.subtitles.find((e) => e.language === t), r = H(y) && ["download", "embed"].includes(H(m).analysis?.subtitleMode) ? H(m).analysis.subtitleMode : "download", i = ["download", "embed"].includes(H(h)?.choice.subtitleMode) ? H(h).choice.subtitleMode : r;
		$.setChoice(H(l), {
			subtitleLanguage: t,
			subtitleAutomatic: !!n?.automatic,
			subtitleMode: t ? i : "off"
		}, !1);
	}
	function ce(e) {
		let t = e.currentTarget.value;
		$.setChoice(H(l), {
			subtitleMode: t,
			...t === "off" ? {
				subtitleLanguage: "",
				subtitleAutomatic: !1
			} : {}
		}, !1);
	}
	function ue(e) {
		let t = e.currentTarget.checked;
		$.setChoice(H(l), { chapterMode: t ? "download" : "off" });
	}
	function de(e) {
		$.setChoice(H(l), { chapterMode: e.currentTarget.value });
	}
	K(() => k(x()), () => {
		q(l, Number(x()));
	}), K(() => n(), () => {
		q(m, n());
	}), K(() => (H(m), H(l)), () => {
		q(h, wn(H(m), H(l)));
	}), K(() => H(m), () => {
		q(_, we(H(m).analysis?.host, "postprocess.thumbnail-mode.v1"));
	}), K(() => H(m), () => {
		q(y, we(H(m).analysis?.host, "postprocess.subtitle-mode.v1"));
	}), K(() => H(m), () => {
		q(b, we(H(m).analysis?.host, "postprocess.chapter-mode.v1"));
	}), P(), d(), j(e, {
		name: "detail",
		children: (e, t) => {
			var n = xr(), i = V(n);
			{
				let e = Z(() => (k(Q), M(() => Q("downloadContent"))));
				ae(i, {
					get title() {
						return H(e);
					},
					backLink: !0
				});
			}
			var a = R(i, 2), c = (e) => {
				var t = kr(), n = V(t), i = W(n);
				{
					let e = Z(() => (H(h), M(() => [H(h).item.thumbnail].filter(Boolean))));
					Mn(i, {
						get sources() {
							return H(e);
						},
						get siteIcon() {
							return H(m), M(() => H(m).sourceSiteIconUrl);
						}
					});
				}
				var a = R(i, 2), c = W(a), d = B(c, !0), p = R(c), v = B(p, !0);
				J(a), J(n);
				var x = R(n, 2), D = (e) => {
					X(e, {
						inset: !0,
						children: (e, t) => {
							pe(e, {
								strong: !0,
								children: (e, t) => {
									var n = xr(), i = V(n);
									{
										let e = Z(() => (H(h), M(() => H(h).choice.contentKind === "video")));
										E(i, {
											get active() {
												return H(e);
											},
											onClick: () => A("video"),
											children: (e, t) => {
												r();
												var n = F();
												L((e) => w(n, e), [() => (k(Q), M(() => Q("video")))]), C(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									var a = R(i, 2);
									{
										let e = Z(() => (H(h), M(() => H(h).choice.contentKind === "audio")));
										E(a, {
											get active() {
												return H(e);
											},
											onClick: () => A("audio"),
											children: (e, t) => {
												r();
												var n = F();
												L((e) => w(n, e), [() => (k(Q), M(() => Q("audioOnly")))]), C(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									C(e, n);
								},
								$$slots: { default: !0 }
							});
						},
						$$slots: { default: !0 }
					});
				};
				G(x, (e) => {
					H(h), M(() => H(h).contentKinds.length > 1) && e(D);
				});
				var j = R(x, 2);
				I(j, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Or(), r = V(n);
						{
							let e = (e) => {
								var t = Sr(), n = W(t), r = W(n);
								oe(r), f(r, (e) => q(O, e), () => H(O));
								var i = R(r, 2);
								Rn(W(i), { name: "close" }), J(i), J(n);
								var a = R(n, 2), s = B(a, !0);
								J(t), L((e, t, n) => {
									o(r, "id", `file-name-${H(l)}`), o(r, "aria-label", e), o(r, "aria-describedby", `file-name-hint-${H(l)}`), u(r, (H(h), M(() => H(h).choice.fileName))), o(i, "aria-label", t), o(i, "aria-controls", `file-name-${H(l)}`), i.disabled = (H(h), M(() => !H(h).choice.fileName)), o(a, "id", `file-name-hint-${H(l)}`), w(s, n);
								}, [
									() => (k(Q), M(() => Q("fileName"))),
									() => (k(Q), M(() => Q("clearFileName"))),
									() => (k(Q), M(() => Q("fileNameBaseHint")))
								]), le("input", r, ee), le("keydown", r, N), le("click", i, z), C(e, t);
							}, t = Z(() => (k(Q), M(() => Q("fileName"))));
							U(r, {
								class: "file-name-option",
								get title() {
									return H(t);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var i = R(r, 2), a = (e) => {
							{
								let t = (e) => {
									var t = Cr(), n = B(t, !0);
									L(() => w(n, (H(h), M(() => H(h).videoSummary)))), C(e, t);
								}, n = Z(() => (k(Q), M(() => Q("videoFormat")))), r = Z(() => `/item/${H(l)}/format/video/`);
								U(e, {
									get title() {
										return H(n);
									},
									get link() {
										return H(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						G(i, (e) => {
							H(h), M(() => H(h).choice.contentKind === "video") && e(a);
						});
						var c = R(i, 2), d = (e) => {
							{
								let t = (e) => {
									var t = Cr(), n = B(t, !0);
									L(() => w(n, (H(h), M(() => H(h).audioSummary)))), C(e, t);
								}, n = Z(() => (k(Q), M(() => Q("audioFormat")))), r = Z(() => `/item/${H(l)}/format/audio/`);
								U(e, {
									get title() {
										return H(n);
									},
									get link() {
										return H(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						G(c, (e) => {
							H(h), M(() => H(h).choice.contentKind === "audio" || H(h).showAudioFormat) && e(d);
						});
						var p = R(c, 2);
						{
							let e = Z(() => (k(Q), M(() => Q("output")))), t = Z(() => (k(Q), M(() => ({
								openIn: "page",
								pageTitle: Q("output"),
								searchbar: !1,
								scrollToSelectedItem: !0
							}))));
							U(p, {
								get title() {
									return H(e);
								},
								smartSelect: !0,
								get smartSelectParams() {
									return H(t);
								},
								children: (e, t) => {
									var n = Tr();
									S(n, 5, () => (H(h), M(() => H(h).outputs)), s, (e, t) => {
										var n = wr(), r = B(n, !0), i = {};
										L((e) => {
											w(r, e), i !== (i = H(t)) && (n.value = (n.__value = i) ?? "");
										}, [() => (H(t), M(() => H(t).toUpperCase()))]), C(e, n);
									}), J(n);
									var r;
									g(n), L(() => {
										o(n, "name", `output-format-${H(l)}`), r !== (r = (H(h), M(() => H(h).choice.outputFormat))) && (n.value = (n.__value = r) ?? "", ye(n, r));
									}), le("change", n, ne), C(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						var m = R(p, 2), v = (e) => {
							{
								let t = Z(() => (k(Q), M(() => Q("thumbnailMode")))), n = Z(() => (k(Q), M(() => ({
									openIn: "page",
									pageTitle: Q("thumbnailMode"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								U(e, {
									get title() {
										return H(t);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return H(n);
									},
									children: (e, t) => {
										var n = Er(), r = W(n), i = B(r, !0);
										r.value = r.__value = "off";
										var a = R(r), s = B(a, !0);
										a.value = a.__value = "download";
										var c = R(a), u = B(c, !0);
										c.value = c.__value = "embed", J(n);
										var d;
										g(n), L((e, t, r) => {
											o(n, "name", `thumbnail-mode-${H(l)}`), w(i, e), w(s, t), w(u, r), d !== (d = (H(h), M(() => H(h).choice.thumbnailMode))) && (n.value = (n.__value = d) ?? "", ye(n, d));
										}, [
											() => (k(Q), M(() => Q("thumbnailOff"))),
											() => (k(Q), M(() => Q("thumbnailDownload"))),
											() => (k(Q), M(() => Q("thumbnailEmbed")))
										]), le("change", n, re), C(e, n);
									},
									$$slots: { default: !0 }
								});
							}
						};
						G(m, (e) => {
							H(_) && e(v);
						});
						var x = R(m, 2), E = (e) => {
							var t = xr(), n = V(t);
							{
								let e = Z(() => (k(Q), M(() => Q("subtitles")))), t = Z(() => (k(Q), M(() => ({
									openIn: "page",
									pageTitle: Q("subtitles"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								U(n, {
									get title() {
										return H(e);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return H(t);
									},
									children: (e, t) => {
										var n = Dr(), r = W(n), i = B(r, !0);
										r.value = r.__value = "";
										var a = R(r);
										S(a, 1, () => (H(h), M(() => H(h).subtitles)), s, (e, t) => {
											var n = wr(), r = B(n), i = {};
											L((e) => {
												w(r, `${H(t), M(() => H(t).label || H(t).language) ?? ""}${e ?? ""}`), i !== (i = (H(t), M(() => H(t).language))) && (n.value = (n.__value = i) ?? "");
											}, [() => (H(t), k(Q), M(() => H(t).automatic ? ` · ${Q("automatic")}` : ""))]), C(e, n);
										}), J(n);
										var c;
										g(n), L((e) => {
											o(n, "name", `subtitle-${H(l)}`), w(i, e), c !== (c = (H(h), M(() => H(h).choice.subtitleLanguage || ""))) && (n.value = (n.__value = c) ?? "", ye(n, c));
										}, [() => (k(Q), M(() => Q("noSubtitles")))]), le("change", n, se), C(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							var r = R(n, 2), i = (e) => {
								{
									let t = Z(() => (k(Q), M(() => Q("subtitleMode")))), n = Z(() => (k(Q), M(() => ({
										openIn: "page",
										pageTitle: Q("subtitleMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									U(e, {
										get title() {
											return H(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return H(n);
										},
										children: (e, t) => {
											var n = Er(), r = W(n), i = B(r, !0);
											r.value = r.__value = "off";
											var a = R(r), s = B(a, !0);
											a.value = a.__value = "download";
											var c = R(a), u = B(c, !0);
											c.value = c.__value = "embed", J(n);
											var d;
											g(n), L((e, t, r) => {
												o(n, "name", `subtitle-mode-${H(l)}`), w(i, e), w(s, t), w(u, r), d !== (d = (H(h), M(() => H(h).choice.subtitleMode))) && (n.value = (n.__value = d) ?? "", ye(n, d));
											}, [
												() => (k(Q), M(() => Q("subtitleOff"))),
												() => (k(Q), M(() => Q("subtitleDownload"))),
												() => (k(Q), M(() => Q("subtitleEmbed")))
											]), le("change", n, ce), C(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							G(r, (e) => {
								H(y), H(h), M(() => H(y) && H(h).choice.subtitleLanguage) && e(i);
							}), C(e, t);
						};
						G(x, (e) => {
							H(h), M(() => H(h).choice.contentKind === "video" && H(h).subtitles.length > 0) && e(E);
						});
						var D = R(x, 2);
						{
							let e = (e) => {
								var t = Cr(), n = B(t, !0);
								L(() => w(n, (H(h), M(() => H(h).timeRangeSummary)))), C(e, t);
							}, t = Z(() => (k(Q), M(() => Q("downloadRange")))), n = Z(() => `/item/${H(l)}/time-range/`);
							U(D, {
								get title() {
									return H(t);
								},
								get link() {
									return H(n);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var A = R(D, 2), j = (e) => {
							{
								let t = (e) => {
									var t = Cr(), n = B(t, !0);
									L(() => w(n, (H(h), M(() => H(h).chapterRangeSummary)))), C(e, t);
								}, n = Z(() => (k(Q), M(() => Q("chapterRange")))), r = Z(() => `/item/${H(l)}/chapter-range/`);
								U(e, {
									get title() {
										return H(n);
									},
									get link() {
										return H(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						G(A, (e) => {
							H(h), M(() => H(h).item.chapters?.length) && e(j);
						});
						var P = R(A, 2), F = (e) => {
							var t = T(), n = V(t), r = (e) => {
								{
									let t = Z(() => (k(Q), M(() => Q("chapterMode")))), n = Z(() => (k(Q), M(() => ({
										openIn: "page",
										pageTitle: Q("chapterMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									U(e, {
										get title() {
											return H(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return H(n);
										},
										children: (e, t) => {
											var n = Er(), r = W(n), i = B(r, !0);
											r.value = r.__value = "off";
											var a = R(r), s = B(a, !0);
											a.value = a.__value = "download";
											var c = R(a), u = B(c, !0);
											c.value = c.__value = "embed", J(n);
											var d;
											g(n), L((e, t, r) => {
												o(n, "name", `chapter-mode-${H(l)}`), w(i, e), w(s, t), w(u, r), d !== (d = (H(h), M(() => H(h).choice.chapterMode))) && (n.value = (n.__value = d) ?? "", ye(n, d));
											}, [
												() => (k(Q), M(() => Q("chapterOff"))),
												() => (k(Q), M(() => Q("chapterDownload"))),
												() => (k(Q), M(() => Q("chapterEmbed")))
											]), le("change", n, de), C(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							}, i = (e) => {
								{
									let t = (e) => {
										{
											let t = Z(() => (H(h), M(() => H(h).choice.chapters === "split")));
											te(e, {
												get checked() {
													return H(t);
												},
												onChange: ue
											});
										}
									}, n = Z(() => (k(Q), M(() => Q("chapters"))));
									U(e, {
										get title() {
											return H(n);
										},
										after: t,
										$$slots: { after: !0 }
									});
								}
							};
							G(n, (e) => {
								H(b) ? e(r) : e(i, -1);
							}), C(e, t);
						};
						G(P, (e) => {
							H(h), M(() => H(h).item.chapterCount > 0) && e(F);
						}), C(e, n);
					},
					$$slots: { default: !0 }
				}), L((e) => {
					w(d, (H(h), M(() => H(h).item.title || H(h).item.url))), w(v, e);
				}, [() => (k(gn), H(h), M(() => gn(H(h).item.duration)))]), C(e, t);
			}, d = (e) => {
				I(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = Z(() => (k(Q), M(() => Q("noFormats"))));
							U(e, { get title() {
								return H(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			G(a, (e) => {
				H(h) ? e(c) : e(d, -1);
			}), C(e, n);
		},
		$$slots: { default: !0 }
	}), Y(), c();
}
he([
	"input",
	"keydown",
	"click",
	"change"
]);
// src/popup/pages/GalleryDetailPage.svelte
var jr = h("<span class=\"format-choice-summary\"> </span>"), Mr = h("<!> <!>", 1), Nr = h("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!>", 1);
function Pr(e, t) {
	v(t, !1);
	let n = () => ie($, "$controller", r), [r, i] = p(), o = D(), s = D(), c = D(), l = D(), u = D(), f = a(t, "galleryIndex", 8);
	K(() => k(f()), () => {
		q(o, Number(f()));
	}), K(() => n(), () => {
		q(s, n());
	}), K(() => H(s), () => {
		q(c, Ce(H(s).analysisByBackend.g?.items || [], H(s).sourceUrl));
	}), K(() => (H(c), H(o)), () => {
		q(l, H(c)[H(o)]);
	}), K(() => (H(l), H(s)), () => {
		q(u, H(l) ? $.galleryModeForGroup(H(l), H(s)) : "browser-files");
	}), P(), d(), j(e, {
		name: "gallery-detail",
		children: (e, t) => {
			var n = Mr(), r = V(n);
			{
				let e = Z(() => (k(Q), M(() => Q("downloadContent"))));
				ae(r, {
					get title() {
						return H(e);
					},
					backLink: !0
				});
			}
			var i = R(r, 2), a = (e) => {
				var t = Nr(), n = V(t), r = W(n);
				{
					let e = Z(() => (H(l), M(() => [H(l).thumbnail].filter(Boolean))));
					Mn(r, {
						get sources() {
							return H(e);
						},
						get siteIcon() {
							return H(s), M(() => H(s).sourceSiteIconUrl);
						}
					});
				}
				var i = R(r, 2), a = W(i), c = B(a, !0), d = R(a), f = B(d, !0);
				J(i), J(n);
				var p = R(n, 2);
				I(p, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Mr(), r = V(n), i = (e) => {
							{
								let t = (e) => {
									var t = jr(), n = B(t, !0);
									L((e) => w(n, e), [() => (k(xe), k(Te), H(l), H(s), M(() => xe(Te(H(l), H(s)))))]), C(e, t);
								}, n = Z(() => (k(Q), M(() => Q("downloadRange")))), r = Z(() => `/gallery/${H(o)}/range/`), i = Z(() => (H(s), M(() => H(s).busy || H(s).downloadRunning || H(s).analysisRunning)));
								U(e, {
									get title() {
										return H(n);
									},
									get link() {
										return H(r);
									},
									get disabled() {
										return H(i);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						G(r, (e) => {
							H(l), M(() => H(l).sourceScope === "timeline") && e(i);
						});
						var a = R(r, 2);
						{
							let e = (e) => {
								var t = jr(), n = B(t, !0);
								L((e) => w(n, e), [() => (k(Q), k(tt), H(u), M(() => Q(tt(H(u)))))]), C(e, t);
							}, t = Z(() => (k(Q), M(() => Q("galleryDownloadMode")))), n = Z(() => `/gallery/${H(o)}/format/`), r = Z(() => (H(s), M(() => H(s).busy || H(s).downloadRunning || H(s).analysisRunning)));
							U(a, {
								get title() {
									return H(t);
								},
								get link() {
									return H(n);
								},
								get disabled() {
									return H(r);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						C(e, n);
					},
					$$slots: { default: !0 }
				}), L((e) => {
					w(c, (H(l), M(() => H(l).title || H(l).sourcePageUrl))), w(f, e);
				}, [() => (H(l), k(Q), M(() => [H(l).date, Q("galleryMediaCount", { count: H(l).media.length })].filter(Boolean).join(" · ")))]), C(e, t);
			}, c = (e) => {
				I(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = Z(() => (k(Q), M(() => Q("noFormats"))));
							U(e, { get title() {
								return H(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			G(i, (e) => {
				H(l) ? e(a) : e(c, -1);
			}), C(e, n);
		},
		$$slots: { default: !0 }
	}), Y(), i();
}
// src/popup/pages/GalleryFormatPage.svelte
var Fr = h("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <span> </span>", 1), Ir = h("<div class=\"gallery-format-choices\" role=\"radiogroup\"></div>"), Lr = h("<!> <!>", 1);
function Rr(e, t) {
	v(t, !1);
	let n = () => ie($, "$controller", i), [i, l] = p(), f = D(), h = D(), g = D(), _ = D(), y = a(t, "galleryIndex", 8);
	K(() => k(y()), () => {
		q(f, Number(y()));
	}), K(() => n(), () => {
		q(h, n());
	}), K(() => (H(h), H(f)), () => {
		q(g, Ce(H(h).analysisByBackend.g?.items || [], H(h).sourceUrl)[H(f)]);
	}), K(() => (H(g), H(h)), () => {
		q(_, H(g) ? $.galleryModeForGroup(H(g), H(h)) : "");
	}), P(), d(), j(e, {
		name: "gallery-format",
		children: (e, t) => {
			var n = Lr(), i = V(n);
			{
				let e = Z(() => (k(Q), M(() => Q("galleryDownloadMode"))));
				ae(i, {
					get title() {
						return H(e);
					},
					backLink: !0
				});
			}
			var a = R(i, 2), l = (e) => {
				var t = Ir();
				S(t, 5, () => $e, s, (e, t) => {
					{
						let n = Z(() => `gallery-format-row${H(_) === H(t) ? " selected" : ""}`), r = Z(() => H(_) === H(t));
						z(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return H(n);
							},
							role: "radio",
							get "aria-checked"() {
								return H(r);
							},
							onClick: () => $.setGalleryDownloadMode(H(t), H(g).key),
							children: (e, n) => {
								var r = Fr(), i = V(r), a = W(i);
								m(a), J(i);
								var s = R(i, 2), l = B(s, !0);
								L((e) => {
									o(a, "name", `gallery-format-${H(f)}`), u(a, H(t)), c(a, H(_) === H(t)), w(l, e);
								}, [() => (k(Q), k(tt), H(t), M(() => Q(tt(H(t)))))]), C(e, r);
							},
							$$slots: { default: !0 }
						});
					}
				}), J(t), L((e) => o(t, "aria-label", e), [() => (k(Q), M(() => Q("galleryDownloadMode")))]), C(e, t);
			}, d = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						r();
						var n = F();
						L((e) => w(n, e), [() => (k(Q), M(() => Q("noFormats")))]), C(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			G(a, (e) => {
				H(g) ? e(l) : e(d, -1);
			}), C(e, n);
		},
		$$slots: { default: !0 }
	}), Y(), l();
}
// src/popup/pages/GalleryRangePage.svelte
var zr = h("<option> </option><option> </option><option> </option><option> </option>", 1), Br = h("<!> <!>", 1), Vr = h("<div class=\"range-actions\"><!></div>"), Hr = h("<!> <!> <!> <!>", 1);
function Ur(e, t) {
	v(t, !1);
	let n = () => ie($, "$controller", i), [i, o] = p(), c = D(), l = D(), u = D(), f = D(), m = a(t, "galleryIndex", 8), h = D(!1), g = D("posts"), _ = D(10), y = D(7), b = D("");
	function x(e) {
		try {
			return De(e), !0;
		} catch {
			return !1;
		}
	}
	K(() => n(), () => {
		q(c, n());
	}), K(() => (H(c), k(m())), () => {
		q(l, Ce(H(c).analysisByBackend.g?.items || [], H(c).sourceUrl)[Number(m())]);
	}), K(() => (H(l), H(h), H(c)), () => {
		if (H(l) && !H(h)) {
			let e = Te(H(l), H(c));
			q(g, e.kind), q(_, e.count || 10), q(y, e.days || 7), q(b, e.date || ""), q(h, !0);
		}
	}), K(() => (H(g), H(_), H(y), H(b)), () => {
		q(u, H(g) === "posts" ? {
			kind: H(g),
			count: Number(H(_))
		} : H(g) === "recent" ? {
			kind: H(g),
			days: Number(H(y))
		} : H(g) === "since" ? {
			kind: H(g),
			date: H(b)
		} : { kind: H(g) });
	}), K(() => H(u), () => {
		q(f, x(H(u)));
	}), P(), d(), j(e, {
		name: "gallery-range",
		children: (e, t) => {
			var n = Br(), i = V(n);
			{
				let e = Z(() => (k(Q), M(() => Q("downloadRange"))));
				ae(i, {
					get title() {
						return H(e);
					},
					backLink: !0
				});
			}
			var a = R(i, 2), o = (e) => {
				var t = Hr(), n = V(t);
				I(n, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Br(), r = V(n);
						{
							let e = Z(() => (k(Q), M(() => Q("timelineRangeMethod"))));
							se(r, {
								get label() {
									return H(e);
								},
								type: "select",
								get value() {
									return H(g);
								},
								onChange: (e) => q(g, e.currentTarget.value),
								children: (e, t) => {
									var n = zr(), r = V(n), i = B(r, !0);
									r.value = r.__value = "posts";
									var a = R(r), o = B(a, !0);
									a.value = a.__value = "recent";
									var s = R(a), c = B(s, !0);
									s.value = s.__value = "since";
									var l = R(s), u = B(l, !0);
									l.value = l.__value = "all", L((e, t, n, r) => {
										w(i, e), w(o, t), w(c, n), w(u, r);
									}, [
										() => (k(Q), M(() => Q("rangePosts"))),
										() => (k(Q), M(() => Q("rangeTime"))),
										() => (k(Q), M(() => Q("rangeSinceChoice"))),
										() => (k(Q), M(() => Q("rangeAll")))
									]), C(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						var i = R(r, 2), a = (e) => {
							{
								let t = Z(() => (k(Q), M(() => Q("rangeCount"))));
								se(e, {
									get label() {
										return H(t);
									},
									type: "number",
									min: "1",
									step: "1",
									get value() {
										return H(_);
									},
									onInput: (e) => q(_, e.currentTarget.value)
								});
							}
						}, o = (e) => {
							{
								let t = Z(() => (k(Q), M(() => Q("rangeDays"))));
								se(e, {
									get label() {
										return H(t);
									},
									type: "number",
									min: "1",
									max: "36500",
									step: "1",
									get value() {
										return H(y);
									},
									onInput: (e) => q(y, e.currentTarget.value)
								});
							}
						}, s = (e) => {
							{
								let t = Z(() => (k(Q), M(() => Q("rangeDate"))));
								se(e, {
									get label() {
										return H(t);
									},
									type: "date",
									get value() {
										return H(b);
									},
									onInput: (e) => q(b, e.currentTarget.value)
								});
							}
						};
						G(i, (e) => {
							H(g) === "posts" ? e(a) : H(g) === "recent" ? e(o, 1) : H(g) === "since" && e(s, 2);
						}), C(e, n);
					},
					$$slots: { default: !0 }
				});
				var i = R(n, 2), a = (e) => {
					X(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = T(), i = V(n);
							S(i, 0, () => [
								10,
								50,
								100
							], s, (e, t) => {
								{
									let n = Z(() => (H(_), M(() => Number(H(_)) === t ? "button button-fill" : "button button-outline")));
									z(e, {
										get class() {
											return H(n);
										},
										onClick: () => q(_, t),
										children: (e, n) => {
											r();
											var i = F();
											L((e) => w(i, e), [() => (k(Q), M(() => Q("rangeLatest", { count: t })))]), C(e, i);
										},
										$$slots: { default: !0 }
									});
								}
							}), C(e, n);
						},
						$$slots: { default: !0 }
					});
				}, o = (e) => {
					X(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = T(), i = V(n);
							S(i, 0, () => [
								1,
								7,
								30
							], s, (e, t) => {
								{
									let n = Z(() => (H(y), M(() => Number(H(y)) === t ? "button button-fill" : "button button-outline")));
									z(e, {
										get class() {
											return H(n);
										},
										onClick: () => q(y, t),
										children: (e, n) => {
											r();
											var i = F();
											L((e) => w(i, e), [() => (k(Q), M(() => Q("rangeRecentDays", { days: t })))]), C(e, i);
										},
										$$slots: { default: !0 }
									});
								}
							}), C(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				G(i, (e) => {
					H(g) === "posts" ? e(a) : H(g) === "recent" && e(o, 1);
				});
				var c = R(i, 2), d = (e) => {
					X(e, {
						class: "range-error",
						children: (e, t) => {
							r();
							var n = F();
							L((e) => w(n, e), [() => (k(Q), M(() => Q("rangeInvalid")))]), C(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				G(c, (e) => {
					H(f) || e(d);
				});
				var p = R(c, 2);
				ue(p, {
					bottom: !0,
					class: "range-toolbar",
					children: (e, t) => {
						var n = Vr(), i = W(n);
						{
							let e = Z(() => !H(f) || void 0);
							z(i, {
								back: !0,
								href: "#",
								class: "button button-fill",
								get disabled() {
									return H(e);
								},
								onClick: () => H(f) && $.setGalleryRange(H(l).key, H(u)),
								children: (e, t) => {
									r();
									var n = F();
									L((e) => w(n, e), [() => (k(Q), M(() => Q("confirm")))]), C(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						J(n), C(e, n);
					},
					$$slots: { default: !0 }
				}), C(e, t);
			};
			G(a, (e) => {
				H(l), M(() => H(l)?.sourceScope === "timeline") && e(o);
			}), C(e, n);
		},
		$$slots: { default: !0 }
	}), Y(), o();
}
// src/popup/pages/FormatPage.svelte
var Wr = h("<span> </span> <span> </span> <span> </span> <span> </span> <span> </span>", 1), Gr = h("<span> </span> <span> </span> <span> </span> <span> </span>", 1), Kr = h("<span class=\"format-cell\"> </span>"), qr = h("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <!>", 1), Jr = h("<div role=\"radiogroup\"><div class=\"format-header\" role=\"row\"><span aria-hidden=\"true\"></span> <!></div> <!></div>"), Yr = h("<!> <!>", 1);
function Xr(e, t) {
	v(t, !1);
	let n = () => ie($, "$controller", i), [i, l] = p(), f = D(), h = D(), g = D(), _ = D(), y = D(), b = D(), T = D(), E = a(t, "itemIndex", 8), O = a(t, "formatKind", 8);
	function A(e) {
		if (H(h)) return [
			String(e.language || "").trim() || "—",
			hn(e.sampleRate) || "—",
			mn(e.audioCodec || e.codec) || "—",
			_n(e.bitrate) || "—",
			vn(e.filesize, e.filesizeApproximate) || "—"
		];
		let t = [mn(e.codec), e.kind === "muxed" ? mn(e.audioCodec) : ""].filter(Boolean).join(" + ");
		return [
			e.resolution || "—",
			e.fps ? String(e.fps) : "—",
			t || "—",
			vn(e.filesize, e.filesizeApproximate) || "—"
		];
	}
	function ee(e) {
		$.setChoice(H(f), { [H(h) ? "audioFormat" : "videoFormat"]: String(e) });
	}
	K(() => k(E()), () => {
		q(f, Number(E()));
	}), K(() => k(O()), () => {
		q(h, O() === "audio");
	}), K(() => n(), () => {
		q(g, n());
	}), K(() => (H(g), H(f)), () => {
		q(_, wn(H(g), H(f)));
	}), K(() => (H(_), H(h)), () => {
		q(y, H(_) ? H(h) ? H(_).audioFormats : H(_).videoFormats : []);
	}), K(() => (H(_), H(h)), () => {
		q(b, H(_) ? String(H(h) ? H(_).choice.audioFormat || "" : H(_).choice.videoFormat || "") : "");
	}), K(() => H(h), () => {
		q(T, Q(H(h) ? "audioFormat" : "videoFormat"));
	}), P(), d(), j(e, {
		name: "format-grid",
		children: (e, t) => {
			var n = Yr(), i = V(n);
			ae(i, {
				get title() {
					return H(T);
				},
				backLink: !0
			});
			var a = R(i, 2), l = (e) => {
				var t = Jr();
				let n;
				var r = W(t), i = R(W(r), 2), a = (e) => {
					var t = Wr(), n = V(t), r = B(n, !0), i = R(n, 2), a = B(i, !0), o = R(i, 2), s = B(o, !0), c = R(o, 2), l = B(c, !0), u = R(c, 2), d = B(u, !0);
					L((e, t, n, i, o) => {
						w(r, e), w(a, t), w(s, n), w(l, i), w(d, o);
					}, [
						() => (k(Q), M(() => Q("language"))),
						() => (k(Q), M(() => Q("sampleRate"))),
						() => (k(Q), M(() => Q("codec"))),
						() => (k(Q), M(() => Q("bitrate"))),
						() => (k(Q), M(() => Q("size")))
					]), C(e, t);
				}, l = (e) => {
					var t = Gr(), n = V(t), r = B(n, !0), i = R(n, 2), a = B(i, !0), o = R(i, 2), s = B(o, !0), c = R(o, 2), l = B(c, !0);
					L((e, t, n, i) => {
						w(r, e), w(a, t), w(s, n), w(l, i);
					}, [
						() => (k(Q), M(() => Q("resolution"))),
						() => (k(Q), M(() => Q("fps"))),
						() => (k(Q), M(() => Q("codec"))),
						() => (k(Q), M(() => Q("size")))
					]), C(e, t);
				};
				G(i, (e) => {
					H(h) ? e(a) : e(l, -1);
				}), J(r);
				var d = R(r, 2);
				S(d, 1, () => H(y), s, (e, t) => {
					let n = Z(() => (H(t), M(() => String(H(t).id)))), r = Z(() => (H(t), M(() => A(H(t)))));
					{
						let t = Z(() => `format-row${H(n) === H(b) ? " selected" : ""}`), i = Z(() => H(n) === H(b));
						z(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return H(t);
							},
							role: "radio",
							get "aria-checked"() {
								return H(i);
							},
							onClick: () => ee(H(n)),
							children: (e, t) => {
								var i = qr(), a = V(i), l = W(a);
								m(l), J(a);
								var d = R(a, 2);
								S(d, 1, () => H(r), s, (e, t) => {
									var n = Kr(), r = B(n, !0);
									L(() => w(r, H(t))), C(e, n);
								}), L(() => {
									o(l, "name", `${O()}-format-${H(f)}`), u(l, H(n)), c(l, H(n) === H(b));
								}), C(e, i);
							},
							$$slots: { default: !0 }
						});
					}
				}), J(t), L(() => {
					n = x(t, 1, "format-grid", null, n, { "audio-grid": H(h) }), o(t, "aria-label", H(T));
				}), C(e, t);
			}, d = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						r();
						var n = F();
						L((e) => w(n, e), [() => (k(Q), M(() => Q("noFormats")))]), C(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			G(a, (e) => {
				H(y), M(() => H(y).length) ? e(l) : e(d, -1);
			}), C(e, n);
		},
		$$slots: { default: !0 }
	}), Y(), l();
}
// src/popup/pages/TimeRangePage.svelte
var Zr = h("<!> <!>", 1), Qr = h("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), $r = h("<div class=\"range-actions\"><!> <!></div>"), ei = h("<!> <!> <!> <!> <!>", 1);
function ti(e, t) {
	v(t, !1);
	let n = () => ie($, "$controller", i), [i, o] = p(), s = D(), c = D(), l = D(), u = D(), f = D(), m = D(), h = D(), g = D(), _ = a(t, "itemIndex", 8), y = D(!1), b = D("00:00:00"), x = D("");
	function S(e) {
		q(b, e.currentTarget.value);
	}
	function T(e) {
		q(x, e.currentTarget.value);
	}
	function E() {
		H(g) && $.setChoice(H(s), {
			rangeStartSeconds: H(u),
			rangeEndSeconds: H(f),
			chapterIndices: [],
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function O() {
		$.setChoice(H(s), {
			rangeStartSeconds: null,
			rangeEndSeconds: null
		}, !1);
	}
	K(() => k(_()), () => {
		q(s, Number(_()));
	}), K(() => n(), () => {
		q(c, n());
	}), K(() => (H(c), H(s)), () => {
		q(l, wn(H(c), H(s)));
	}), K(() => (H(l), H(y), dt), () => {
		if (H(l) && !H(y)) {
			q(b, ft(H(l).timeRange?.startSeconds || 0));
			let e = dt(H(l).item.duration);
			q(x, H(l).timeRange ? ft(H(l).timeRange.endSeconds) : e === null ? "" : ft(e)), q(y, !0);
		}
	}), K(() => H(b), () => {
		q(u, dt(H(b)));
	}), K(() => H(x), () => {
		q(f, dt(H(x)));
	}), K(() => H(l), () => {
		q(m, dt(H(l)?.item.duration));
	}), K(() => (H(u), H(f), H(m)), () => {
		q(h, H(u) === null || H(f) === null ? "timeRangeInvalid" : H(f) <= H(u) ? "timeRangeOrderInvalid" : H(m) !== null && H(f) > H(m) ? "timeRangeBeyondDuration" : "");
	}), K(() => H(h), () => {
		q(g, !H(h));
	}), P(), d(), j(e, {
		name: "time-range",
		children: (e, t) => {
			var n = ei(), i = V(n);
			{
				let e = Z(() => (k(Q), M(() => Q("downloadRange"))));
				ae(i, {
					get title() {
						return H(e);
					},
					backLink: !0
				});
			}
			var a = R(i, 2);
			X(a, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					r();
					var n = F();
					L((e) => w(n, e), [() => (k(Q), M(() => Q("timeRangeHint")))]), C(e, n);
				},
				$$slots: { default: !0 }
			});
			var o = R(a, 2);
			I(o, {
				strong: !0,
				inset: !0,
				class: "option-list",
				children: (e, t) => {
					var n = Zr(), r = V(n);
					{
						let e = Z(() => (k(Q), M(() => Q("rangeStart"))));
						se(r, {
							get label() {
								return H(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return H(b);
							},
							placeholder: "00:00:00",
							onInput: S
						});
					}
					var i = R(r, 2);
					{
						let e = Z(() => (k(Q), M(() => Q("rangeEnd"))));
						se(i, {
							get label() {
								return H(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return H(x);
							},
							placeholder: "00:00:00",
							onInput: T
						});
					}
					C(e, n);
				},
				$$slots: { default: !0 }
			});
			var s = R(o, 2), c = (e) => {
				X(e, {
					inset: !0,
					class: "range-error",
					children: (e, t) => {
						r();
						var n = F();
						L((e) => w(n, e), [() => (k(Q), H(h), M(() => Q(H(h))))]), C(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			G(s, (e) => {
				H(h) && e(c);
			});
			var l = R(s, 2);
			ue(l, {
				bottom: !0,
				class: "range-toolbar",
				children: (e, t) => {
					var n = $r(), i = W(n);
					z(i, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: O,
						children: (e, t) => {
							r();
							var n = F();
							L((e) => w(n, e), [() => (k(Q), M(() => Q("fullVideo")))]), C(e, n);
						},
						$$slots: { default: !0 }
					});
					var a = R(i, 2), o = (e) => {
						z(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: E,
							children: (e, t) => {
								r();
								var n = F();
								L((e) => w(n, e), [() => (k(Q), M(() => Q("confirm")))]), C(e, n);
							},
							$$slots: { default: !0 }
						});
					}, s = (e) => {
						var t = Qr(), n = B(t, !0);
						L((e) => w(n, e), [() => (k(Q), M(() => Q("confirm")))]), C(e, t);
					};
					G(a, (e) => {
						H(g) ? e(o) : e(s, -1);
					}), J(n), C(e, n);
				},
				$$slots: { default: !0 }
			}), C(e, n);
		},
		$$slots: { default: !0 }
	}), Y(), o();
}
// src/popup/pages/ChapterRangePage.svelte
var ni = h("<!> <!>", 1), ri = h("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), ii = h("<div class=\"chapter-range-actions\"><!> <!></div>"), ai = h("<!> <!> <!> <!> <!>", 1);
function oi(e, t) {
	v(t, !1);
	let n = () => ie($, "$controller", i), [i, o] = p(), c = D(), l = D(), u = D(), f = D(), m = a(t, "itemIndex", 8), h = D(!1), g = D(/* @__PURE__ */ new Set());
	function _(e) {
		return `${ft(Math.floor(e.startMillis / 1e3))}–${ft(Math.floor(e.endMillis / 1e3))}`;
	}
	function y(e, t) {
		let n = new Set(H(g));
		t.currentTarget.checked ? n.add(e) : n.delete(e), q(g, n);
	}
	function b() {
		q(g, new Set(H(f).map((e, t) => t)));
	}
	function x() {
		q(g, /* @__PURE__ */ new Set());
	}
	function O() {
		H(g).size && $.setChoice(H(c), {
			chapterIndices: [...H(g)].sort((e, t) => e - t),
			rangeStartSeconds: null,
			rangeEndSeconds: null,
			chapterMode: "off",
			chapters: "full"
		}, !1);
	}
	function A() {
		$.setChoice(H(c), { chapterIndices: [] }, !1);
	}
	K(() => k(m()), () => {
		q(c, Number(m()));
	}), K(() => n(), () => {
		q(l, n());
	}), K(() => (H(l), H(c)), () => {
		q(u, wn(H(l), H(c)));
	}), K(() => H(u), () => {
		q(f, H(u)?.item.chapters || []);
	}), K(() => (H(u), H(h)), () => {
		H(u) && !H(h) && (q(g, new Set(H(u).chapterIndices)), q(h, !0));
	}), P(), d(), j(e, {
		name: "chapter-range",
		children: (e, t) => {
			var n = ai(), i = V(n);
			{
				let e = Z(() => (k(Q), M(() => Q("chapterRange"))));
				ae(i, {
					get title() {
						return H(e);
					},
					backLink: !0
				});
			}
			var a = R(i, 2);
			X(a, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					r();
					var n = F();
					L((e) => w(n, e), [() => (k(Q), M(() => Q("chapterRangeHint")))]), C(e, n);
				},
				$$slots: { default: !0 }
			});
			var o = R(a, 2);
			X(o, {
				inset: !0,
				children: (e, t) => {
					pe(e, {
						strong: !0,
						children: (e, t) => {
							var n = ni(), i = V(n);
							E(i, {
								onClick: b,
								children: (e, t) => {
									r();
									var n = F();
									L((e) => w(n, e), [() => (k(Q), M(() => Q("selectAll")))]), C(e, n);
								},
								$$slots: { default: !0 }
							});
							var a = R(i, 2);
							E(a, {
								onClick: x,
								children: (e, t) => {
									r();
									var n = F();
									L((e) => w(n, e), [() => (k(Q), M(() => Q("clearSelection")))]), C(e, n);
								},
								$$slots: { default: !0 }
							}), C(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var c = R(o, 2);
			I(c, {
				strong: !0,
				dividers: !0,
				outline: !0,
				inset: !0,
				children: (e, t) => {
					var n = T(), r = V(n);
					S(r, 1, () => H(f), s, (e, t, n) => {
						{
							let r = Z(() => (H(g), M(() => H(g).has(n)))), i = Z(() => (H(t), k(Q), M(() => H(t).title || Q("chapterNumber", { number: n + 1 })))), a = Z(() => (H(t), M(() => _(H(t)))));
							U(e, {
								checkbox: !0,
								get checked() {
									return H(r);
								},
								get title() {
									return H(i);
								},
								get after() {
									return H(a);
								},
								onChange: (e) => y(n, e)
							});
						}
					}), C(e, n);
				},
				$$slots: { default: !0 }
			});
			var l = R(c, 2);
			ue(l, {
				bottom: !0,
				class: "chapter-range-toolbar",
				children: (e, t) => {
					var n = ii(), i = W(n);
					z(i, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: A,
						children: (e, t) => {
							r();
							var n = F();
							L((e) => w(n, e), [() => (k(Q), M(() => Q("fullVideo")))]), C(e, n);
						},
						$$slots: { default: !0 }
					});
					var a = R(i, 2), o = (e) => {
						z(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: O,
							children: (e, t) => {
								r();
								var n = F();
								L((e) => w(n, e), [() => (k(Q), M(() => Q("confirm")))]), C(e, n);
							},
							$$slots: { default: !0 }
						});
					}, s = (e) => {
						var t = ri(), n = B(t, !0);
						L((e) => w(n, e), [() => (k(Q), M(() => Q("confirm")))]), C(e, t);
					};
					G(a, (e) => {
						H(g), M(() => H(g).size) ? e(o) : e(s, -1);
					}), J(n), C(e, n);
				},
				$$slots: { default: !0 }
			}), C(e, n);
		},
		$$slots: { default: !0 }
	}), Y(), o();
}
// src/popup/export-operation-diagnostics.js
async function si() {
	let e = await chrome.runtime.sendMessage({ type: "GET_OPERATION_DIAGNOSTICS" });
	if (!e?.ok || !Array.isArray(e.data)) throw Error("Diagnostic journal unavailable.");
	let t = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(e.data, null, 2));
	await chrome.downloads.download({
		url: t,
		filename: "yt-dlp-gui-extension-diagnostics.json",
		saveAs: !0
	});
}
// src/popup/pages/SettingsPage.svelte
var ci = h("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span> <span class=\"tool-availability\"> </span></label>"), li = h("<!> ", 1), ui = h("<p class=\"tool-settings-hint\"> </p>"), di = h("<p role=\"status\"> </p>"), fi = h("<div class=\"tool-settings-heading\"> </div> <!> <p class=\"tool-settings-hint\"> </p> <!> <!> <!>", 1), pi = h("<div class=\"tool-settings-heading\">yt-dlp</div> <!>", 1), mi = h("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"album-wheel\"/> <span> </span></label>"), hi = h("<p role=\"status\" class=\"error-message\"> </p>"), gi = h("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <p class=\"tool-settings-hint\"> </p> <!>", 1), _i = h("<div class=\"tool-settings-heading\">Diagnostics</div> <!> <!>", 1), vi = h("<span> </span>"), yi = h("<!> <!> <!> <!> <!> <!> <!> <!>", 1);
function bi(e, t) {
	v(t, !1);
	let n = () => ie($, "$controller", i), [i, a] = p(), o = D(), l = D(), f = D("");
	async function h() {
		try {
			await si(), q(f, "Diagnostic export requested.");
		} catch {
			q(f, "Could not export diagnostics.");
		}
	}
	let g = chrome.runtime.getManifest().version;
	K(() => n(), () => {
		q(o, n());
	}), K(() => H(o), () => {
		q(l, !H(o).preferencesLoaded || H(o).busy || H(o).analysisRunning || H(o).downloadRunning || H(o).toolDetectionRunning || H(o).toolPreferenceSaving);
	}), P(), d(), j(e, {
		name: "settings",
		children: (e, t) => {
			var n = yi(), i = V(n);
			{
				let e = Z(() => (k(Q), M(() => Q("settings"))));
				ae(i, {
					get title() {
						return H(e);
					},
					backLink: !0
				});
			}
			var a = R(i, 2);
			X(a, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					var n = fi(), r = V(n), i = B(r, !0), a = R(r, 2);
					S(a, 0, () => ["y", "g"], s, (e, t) => {
						var n = ci(), r = W(n);
						m(r);
						var i = R(r, 2), a = B(i, !0), s = R(i, 2), u = B(s, !0);
						J(n), L((e) => {
							c(r, (H(o), M(() => H(o).analysisTools[t]))), r.disabled = H(l), w(a, t === "y" ? "yt-dlp" : "gallery-dl"), w(u, e);
						}, [() => (k(Q), H(o), M(() => Q(H(o).toolDetection?.[t] === !0 ? "toolAvailable" : H(o).toolDetection?.[t] === !1 ? "toolUnavailable" : "toolNotDetected")))]), le("change", r, (e) => $.setAnalysisTool(t, e.currentTarget.checked)), C(e, n);
					});
					var u = R(a, 2), d = B(u, !0), f = R(u, 2);
					E(f, {
						small: !0,
						fill: !0,
						get disabled() {
							return H(l);
						},
						onClick: () => $.detectAnalysisTools(),
						children: (e, t) => {
							var n = li(), r = V(n), i = (e) => {
								_e(e, {});
							};
							G(r, (e) => {
								H(o), M(() => H(o).toolDetectionRunning) && e(i);
							});
							var a = R(r, 1, !0);
							L((e) => w(a, e), [() => (k(Q), M(() => Q("detectTools")))]), C(e, n);
						},
						$$slots: { default: !0 }
					});
					var p = R(f, 2), h = (e) => {
						var t = ui(), n = B(t, !0);
						L((e) => w(n, e), [() => (k(Q), H(o), M(() => Q("lastToolDetection", { date: new Date(H(o).toolDetection.checkedAt).toLocaleString() })))]), C(e, t);
					};
					G(p, (e) => {
						H(o), M(() => H(o).toolDetection?.checkedAt) && e(h);
					});
					var g = R(p, 2), _ = (e) => {
						var t = di();
						let n;
						var r = B(t, !0);
						L(() => {
							n = x(t, 1, "", null, n, { "error-message": H(o).toolSettingsError }), w(r, (H(o), M(() => H(o).toolSettingsMessage)));
						}), C(e, t);
					};
					G(g, (e) => {
						H(o), M(() => H(o).toolSettingsMessage) && e(_);
					}), L((e, t) => {
						w(i, e), w(d, t);
					}, [() => (k(Q), M(() => Q("analysisTools"))), () => (k(Q), M(() => Q("analysisToolsHint")))]), C(e, n);
				},
				$$slots: { default: !0 }
			});
			var d = R(a, 2);
			X(d, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					var n = pi(), r = R(V(n), 2);
					I(r, {
						strong: !0,
						dividers: !0,
						outline: !0,
						class: "option-list",
						children: (e, t) => {
							{
								let t = Z(() => (k(Q), M(() => Q("ytDlpFetchLimit")))), n = Z(() => (H(o), M(() => String(H(o).playlistItemLimit)))), r = Z(() => (k(Q), M(() => Q("ytDlpFetchLimitHint"))));
								se(e, {
									get label() {
										return H(t);
									},
									type: "number",
									min: "1",
									max: "100",
									step: "1",
									get disabled() {
										return H(l);
									},
									get value() {
										return H(n);
									},
									get info() {
										return H(r);
									},
									onChange: (e) => $.setPlaylistItemLimit(e.currentTarget.value)
								});
							}
						},
						$$slots: { default: !0 }
					}), C(e, n);
				},
				$$slots: { default: !0 }
			});
			var p = R(d, 2);
			X(p, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					var n = gi(), r = V(n), i = B(r, !0), a = R(r, 2), l = B(a, !0), d = R(a, 2);
					S(d, 0, () => ["zoom", "navigate"], s, (e, t) => {
						var n = mi(), r = W(n);
						m(r);
						var i = R(r, 2), a = B(i, !0);
						J(n), L((e) => {
							u(r, t), c(r, (H(o), M(() => H(o).albumWheelMode === t))), r.disabled = (H(o), M(() => !H(o).preferencesLoaded || H(o).albumPreferenceSaving)), w(a, e);
						}, [() => (k(Q), M(() => Q(t === "zoom" ? "albumWheelZoom" : "albumWheelNavigate")))]), le("change", r, () => $.setAlbumWheelMode(t)), C(e, n);
					});
					var f = R(d, 2), p = B(f, !0), h = R(f, 2), g = (e) => {
						var t = hi(), n = B(t, !0);
						L(() => w(n, (H(o), M(() => H(o).albumSettingsMessage)))), C(e, t);
					};
					G(h, (e) => {
						H(o), M(() => H(o).albumSettingsMessage) && e(g);
					}), L((e, t, n) => {
						w(i, e), w(l, t), w(p, n);
					}, [
						() => (k(Q), M(() => Q("albumSettings"))),
						() => (k(Q), M(() => Q("albumWheelOperation"))),
						() => (k(Q), M(() => Q("albumWheelHint")))
					]), C(e, n);
				},
				$$slots: { default: !0 }
			});
			var _ = R(p, 2);
			I(_, {
				strong: !0,
				dividers: !0,
				outline: !0,
				inset: !0,
				children: (e, t) => {
					{
						let t = (e) => {
							var t = T(), n = V(t), i = (e) => {
								_e(e, {});
							}, a = (e) => {
								{
									let t = Z(() => (H(o), M(() => H(o).busy || H(o).analysisRunning || H(o).downloadRunning)));
									E(e, {
										small: !0,
										fill: !0,
										get disabled() {
											return H(t);
										},
										onClick: () => $.saveSiteCookies(),
										children: (e, t) => {
											r();
											var n = F();
											L((e) => w(n, e), [() => (k(Q), M(() => Q("save")))]), C(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							G(n, (e) => {
								H(o), M(() => H(o).cookieSaveRunning) ? e(i) : e(a, -1);
							}), C(e, t);
						}, n = Z(() => (k(Q), M(() => Q("saveSiteCookies")))), i = Z(() => (k(Q), M(() => Q("saveSiteCookiesHint"))));
						U(e, {
							get title() {
								return H(n);
							},
							get footer() {
								return H(i);
							},
							after: t,
							$$slots: { after: !0 }
						});
					}
				},
				$$slots: { default: !0 }
			});
			var v = R(_, 2);
			X(v, {
				inset: !0,
				class: "extension-version",
				children: (e, t) => {
					r();
					var n = F();
					L(() => w(n, `v${g ?? ""} · F7 + Spotlight album`)), C(e, n);
				},
				$$slots: { default: !0 }
			});
			var y = R(v, 2);
			X(y, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					var n = _i(), i = R(V(n), 2);
					E(i, {
						small: !0,
						fill: !0,
						onClick: h,
						children: (e, t) => {
							r();
							var n = F("Export diagnostics");
							C(e, n);
						},
						$$slots: { default: !0 }
					});
					var a = R(i, 2), o = (e) => {
						var t = di(), n = B(t, !0);
						L(() => w(n, H(f))), C(e, t);
					};
					G(a, (e) => {
						H(f) && e(o);
					}), C(e, n);
				},
				$$slots: { default: !0 }
			});
			var b = R(y, 2), D = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						var n = vi();
						let r;
						var i = B(n, !0);
						L(() => {
							r = x(n, 1, "", null, r, { "error-message": H(o).cookieSaveError }), w(i, (H(o), M(() => H(o).cookieSaveMessage)));
						}), C(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			G(b, (e) => {
				H(o), M(() => H(o).cookieSaveMessage) && e(D);
			}), C(e, n);
		},
		$$slots: { default: !0 }
	}), Y(), a();
}
he(["change"]);
// src/popup/routes.js
var xi = [
	{
		path: "/",
		component: br
	},
	{
		path: "/item/:itemIndex/",
		component: Ar
	},
	{
		path: "/gallery/:galleryIndex/",
		component: Pr
	},
	{
		path: "/gallery/:galleryIndex/format/",
		component: Rr
	},
	{
		path: "/gallery/:galleryIndex/range/",
		component: Ur
	},
	{
		path: "/item/:itemIndex/format/:formatKind/",
		component: Xr
	},
	{
		path: "/item/:itemIndex/time-range/",
		component: ti
	},
	{
		path: "/item/:itemIndex/chapter-range/",
		component: oi
	},
	{
		path: "/settings/",
		component: bi
	}
];
// src/popup/App.svelte
function Si(e, t) {
	v(t, !1);
	let n = a(t, "navigation", 28, () => ({
		key: null,
		route: "/"
	})), r = matchMedia("(prefers-color-scheme: dark)"), o = D(r.matches), s = {
		name: "yt-dlp-gui",
		id: "me.kannagi.ytdlpgui.extension",
		theme: "md",
		touch: me,
		routes: xi,
		smartSelect: {
			openIn: "page",
			closeOnSelect: !0,
			scrollToSelectedItem: !0,
			searchbar: !1
		}
	};
	y(() => {
		let e = (e) => {
			q(o, e.matches);
		};
		r.addEventListener("change", e);
		let t = !1, i = null, a = 0, s = $.subscribe((e) => {
			e.pageResetRevision !== a && (a = e.pageResetRevision, n(n().route = "/", !0), i && i.currentRoute?.url !== "/" && i.back("/", {
				force: !0,
				animate: !1
			}));
		}), c = (e) => {
			t || Ye(chrome.storage.session, n(), e?.url).catch(() => {});
		};
		return _((e) => {
			t || (i = e.views.main?.router, i && (n().route !== "/" && i.navigate(n().route, { animate: !1 }), i.on("routeChange", c)));
		}), $.init(), () => {
			r.removeEventListener("change", e), t = !0, s(), i?.off("routeChange", c), $.destroy();
		};
	}), d(), A(e, i(() => s, {
		get dark() {
			return H(o);
		},
		children: (e, t) => {
			ve(e, {
				main: !0,
				url: "/",
				class: "popup-view"
			});
		},
		$$slots: { default: !0 }
	})), Y();
}
// src/popup/main.js
n.use(O);
var Ci = document.getElementById("app"), wi = He(Ci), Ti = await Je(chrome.tabs, chrome.storage.session, (e, t) => chrome.runtime.sendMessage({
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
l(Si, {
	target: Ci,
	props: { navigation: Ti }
}), window.addEventListener("unload", wi, { once: !0 });
