import { $ as e, A as t, B as n, C as r, Ct as i, D as a, Dt as o, E as s, Et as c, F as l, G as u, I as d, J as f, L as p, M as m, N as h, O as g, P as _, Q as v, R as y, S as b, St as x, T as S, Tt as C, U as w, V as T, W as E, X as D, Y as O, Z as k, _ as A, _t as j, a as M, at as N, b as ee, bt as P, c as F, ct as I, d as te, dt as L, et as R, f as z, ft as B, g as ne, gt as V, h as re, ht as H, it as ie, j as ae, k as oe, l as se, lt as ce, m as le, mt as U, n as ue, nt as W, o as de, ot as G, p as fe, pt as K, q, r as pe, rt as me, s as he, t as ge, tt as _e, u as ve, ut as J, v as ye, vt as be, wt as Y, x as xe, xt as Se, y as X, yt as Z, z as Ce } from "./chunks/framework7-interaction-policy-CT0xx2iE.js";
import { a as we, c as Te, d as Ee, f as De, l as Oe, m as ke, p as Ae, r as je, s as Me, t as Ne } from "./chunks/native-host-BMV9T5cO.js";
import { t as Pe } from "./chunks/url-validation-Dg3RJUq9.js";
import { n as Q, t as Fe } from "./chunks/i18n-Ctw1Doew.js";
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
	return `${Ye}:tab:${e}:${ke(t)}`;
}
async function et(e, t, n = async () => {}) {
	let [r] = await e.query({
		active: !0,
		currentWindow: !0
	}), i = Number.isInteger(r?.id) ? r.id : null, a = ke(r?.url || "");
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
		let e = n.filter((e) => e.kind === "audio" && Ot(e)), t = n.filter((e) => e.kind === "muxed" && Ot(e));
		return (e.length ? e : t).slice().sort(wt);
	}
	return n.filter((e) => e.kind === "video" || e.kind === "muxed").slice().sort(Ct);
}
function Et(e) {
	return ["video", "audio"].filter((t) => Tt(e, t).length > 0);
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
function It(e, t = "unknown") {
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
function Lt(e, t) {
	if (!t.contentKind) throw Error(Q("noFormats"));
	let n = t.contentKind === "audio", r = e.formats || [], i = n ? null : r.find((e) => e.id === t.videoFormatId), a = r.find((e) => e.id === t.audioFormatId);
	if (n && !a) throw Error(Q("selectAudioFormat"));
	if (!n && !i) throw Error(Q("selectVideoFormat"));
	let o = r.some((e) => e.kind === "audio" && Ot(e));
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
		outputFormat: t.outputFormat || Ft(e, t),
		playlistScope: "current"
	};
}
// src/shared/page-snapshot.js
function Rt(e = document, t = location.href) {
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
	let C = x ? n(b.querySelector("ytd-watch-metadata h1, #title h1")?.textContent) : "", w = b ? x ? b.querySelector("video") : null : e.querySelector("video"), T = w || e.querySelector("audio"), E = s("meta[property=\"og:type\"]").toLowerCase(), D = (Array.isArray(f?.["@type"]) ? f["@type"] : [f?.["@type"]]).map((e) => String(e || "").toLowerCase()), O = _ > 0 || E.includes("video") || D.includes("videoobject"), k = v > 0 || E.includes("audio") || D.includes("audioobject"), A = O && k ? "mixed" : O ? "video" : k ? "audio" : "", j = [...e.querySelectorAll("main video, [role=\"main\"] video, article video")].filter((e) => !e.closest?.("aside, nav, footer, header, [aria-hidden=\"true\"]")), M = x ? w : o && j.length === 1 ? j[0] : o && _ === 1 && (f || E.includes("video")) ? w : null, N = /^https?:\/\/(?:www\.)?instagram\.com\//i.test(t) && /^https?:\/\/[^/]+\/(?:p|reels?|tv)\/[^/?#]+/i.test(t), ee = e.querySelector("[role=\"dialog\"]") || e, P = N && ee.querySelectorAll("article").length <= 1 ? [...ee.querySelectorAll("article img, main img, [role=\"main\"] img")].filter((e) => e.complete && e.naturalWidth >= 160 && e.naturalHeight >= 160).map((e) => l(e.currentSrc || e.src)).filter(Boolean).slice(0, 4) : [], F = r("meta[property=\"og:url\"]"), I = F ? i(F) === i(t) : o, te = r("meta[name=\"twitter:url\"]"), L = te ? i(te) === i(t) : I, R = [
		...I ? [r("meta[property=\"og:image:secure_url\"]"), r("meta[property=\"og:image\"]")] : [],
		...L ? [r("meta[name=\"twitter:image\"]")] : [],
		...o ? [s("meta[itemprop=\"thumbnailUrl\"]"), e.querySelector("link[rel=\"image_src\"]")?.href] : []
	].map(l).filter(Boolean), z = f?.thumbnailUrl || f?.image, B = [...new Set([
		...(Array.isArray(z) ? z : [z]).slice(0, 8).map(l),
		...p,
		...R
	].filter(Boolean))], ne = [...new Set([
		...P,
		...B,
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
		thumbnailMetadataCandidates: B,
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
function zt() {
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
function Bt(e) {
	try {
		let t = new URL(e);
		if (!/(^|\.)youtube\.com$/i.test(t.hostname)) return "";
		let n = t.pathname === "/watch" ? t.searchParams.get("v") : t.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
		return /^[\w-]{11}$/.test(n || "") ? n : "";
	} catch {
		return "";
	}
}
function Vt(e) {
	let t = Bt(e?.url);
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
function Ht(e, t) {
	let n = Bt(e?.url);
	if (!n || n !== t?.videoId || n !== Bt(t?.url)) return e;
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
function Ut(e = document, t = location.href) {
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
function Wt(e) {
	try {
		let t = new URL(e);
		return /(^|\.)(?:x|twitter)\.com$/i.test(t.hostname) && t.pathname.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/)?.[1] || "";
	} catch {
		return "";
	}
}
function Gt(e, t) {
	let n = Wt(e?.url);
	if (!n) return e;
	let r = t?.postId === n && Wt(t?.url) === n && Array.isArray(t.thumbnailCandidates) ? [...new Set(t.thumbnailCandidates.slice(0, 8).filter((e) => {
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
function Kt(e) {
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
function qt(e = document, t = location.href) {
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
function Jt(e, t) {
	let n = Kt(e?.url);
	if (!n) return e;
	let r = t?.profileHandle === n && Kt(t?.url) === n, i = [.../* @__PURE__ */ new Set([...e.thumbnailMetadataCandidates || [], ...r && Array.isArray(t.thumbnailCandidates) ? t.thumbnailCandidates : []])].slice(0, 20).filter((e) => {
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
function Yt(e) {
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
async function Xt(e) {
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
		let e = await t(Rt);
		if (!(e?.schemaVersion >= 1 && e.schemaVersion <= 3)) return null;
		let n = e;
		if (Wt(e.url)) {
			let r = null;
			try {
				r = await t(Ut);
			} catch {}
			n = Gt(e, r);
		} else if (Kt(e.url)) {
			let r = null;
			try {
				r = await t(qt);
			} catch {}
			n = Jt(e, r);
		} else if (Bt(e.url)) {
			let r = null;
			try {
				r = await t(zt, "MAIN");
			} catch {}
			n = Vt(Ht(e, r));
		}
		return Yt(n);
	} catch {
		return null;
	}
}
// src/popup/popup-download-choice.js
var Zt = [
	"off",
	"download",
	"embed"
];
function Qt(e, t = "off") {
	return Zt.includes(e) ? e : t;
}
function $t(e, t) {
	return Zt.includes(e.chapterMode) ? e.chapterMode : e.chapters === "split" ? "download" : e.chapters === "full" ? "off" : Qt(t);
}
function en(e, t, n) {
	return [t, n].find((t) => e.some((e) => e.id === t)) || e[0]?.id || "";
}
function tn(e, t) {
	let n = Tt(e, "audio");
	return t === "audio" ? n : n.filter((e) => e.kind === "audio");
}
function nn(e) {
	return JSON.stringify([ke(e.url), String(e.id || "")]);
}
function rn(e, t = {}) {
	return !t.sourceItemIdentity || t.sourceItemIdentity === nn(e) ? t : {};
}
function an(e, t = {}, n) {
	t = rn(e, t);
	let r = Tt(e, "video"), i = Tt(e, "audio"), a = t.contentKind === "audio" && i.length ? "audio" : r.length ? "video" : i.length ? "audio" : "", o = {
		contentKind: a,
		videoFormatId: a === "video" ? en(r, t.videoFormat, e.defaultVideo) : "",
		audioFormatId: en(a === "audio" ? i : i.filter((e) => e.kind === "audio"), t.audioFormat, e.defaultAudio)
	}, s = yt(e, t), c = s.length ? null : gt(t), l = Qt(t.thumbnailMode ?? n?.thumbnailMode), u = a === "video" ? Dt(e).find((e) => e.language === t.subtitleLanguage) : null, d = !c && !s.length && e.chapterCount > 0 ? $t(t, n?.chapterMode) : "off", f = a ? Pt(e, o) : [], p = f.includes(t.outputFormat) ? t.outputFormat : f[0] || "";
	return {
		...o,
		fileName: typeof t.fileName == "string" ? t.fileName : e.title || "",
		rangeStartSeconds: c?.startSeconds ?? null,
		rangeEndSeconds: c?.endSeconds ?? null,
		chapterIndices: s,
		subtitleLanguage: u?.language || "",
		subtitleAutomatic: !!u?.automatic,
		subtitleMode: u ? Qt(t.subtitleMode, "download") : "off",
		chapterMode: d,
		splitChapters: d !== "off",
		thumbnailMode: l,
		outputFormat: l === "embed" && p === "webm" ? "mkv" : p
	};
}
// src/popup/popup-page-source.js
function on({ captureSnapshot: e, onPage: t, onSnapshot: n, onError: r }) {
	let i = 0, a = !1, o = null, s, c, l = (e, t) => e?.id === t?.id && ke(e?.url) === ke(t?.url);
	async function u(t, r) {
		let o = await e(t.id);
		if (a || r !== i) return;
		let s = await chrome.tabs.get(t.id);
		a || r !== i || (l(t, s) ? o?.url && ke(o.url) !== ke(s.url) || n(s, o) : await d(s));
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
function sn(e) {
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
function cn(e, t, n = sn(e).length) {
	if (n === 1) return !0;
	let r = e.selectionsByBackend[t.backend];
	return t.backend === "y" ? r.has(t.index) : t.item.sourceItemIndices.every((e) => r.has(e));
}
function ln(e) {
	let t = sn(e);
	return t.filter((n) => cn(e, n, t.length));
}
function un(e, t) {
	return ot(e.galleryModes[t.key] ?? e.galleryDownloadMode);
}
function dn(e) {
	let t = ln(e);
	return {
		selected: t,
		browserOnly: t.length > 0 && t.every((t) => t.backend === "g" && ct(un(e, t.item))),
		disabled: !t.length || e.busy || e.analysisRunning || e.downloadRunning || t.some((t) => t.backend === "y" && !an(t.item, e.choices[t.index], e.analysis).contentKind) || t.some((t) => t.backend === "g" && !ct(un(e, t.item)) && !t.item.downloadUrl)
	};
}
// src/shared/analysis-tool-preferences.js
var fn = "analysisToolPreferences", pn = "analysisToolDetection";
function mn(e) {
	return {
		y: e?.y !== !1,
		g: e?.g !== !1
	};
}
function hn(e) {
	let t = mn(e);
	return ["y", "g"].filter((e) => t[e]);
}
function gn(e, t = Date.now()) {
	return {
		y: typeof e?.ytDlpAvailable == "boolean" ? e.ytDlpAvailable : null,
		g: typeof e?.galleryDlAvailable == "boolean" ? e.galleryDlAvailable : null,
		checkedAt: t
	};
}
function _n(e) {
	return {
		y: e.y !== !1,
		g: e.g !== !1
	};
}
// src/options/options-source.js
var vn = "optionsSource";
async function yn(e, t, n) {
	let r = null;
	if (Number.isInteger(e)) try {
		r = {
			tabId: e,
			origin: new URL(Pe(t)).origin
		};
	} catch {}
	await chrome.storage.session.set({ [vn]: r }), n === "about" ? await chrome.tabs.create({ url: chrome.runtime.getURL("options.html#about") }) : await chrome.runtime.openOptionsPage();
}
async function bn() {
	let e = (await chrome.storage.session.get(vn))[vn];
	return e !== void 0 && await chrome.storage.session.remove(vn), e;
}
async function xn(e) {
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
var Sn = "YT_DLP_GUI_ANALYSIS_EVENT";
function Cn() {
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
		analysisTools: mn(),
		toolDetection: null,
		toolDetectionRunning: !1,
		toolPreferenceSaving: !1,
		toolSettingsMessage: "",
		toolSettingsError: !1
	};
}
function wn(e) {
	return Math.max(1, Math.min(100, Math.round(Number(e) || 32)));
}
function Tn(e) {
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
function En() {
	let e = ae(Cn()), n, r = chrome.runtime.getURL("resources/extractor-index.json"), i = 0, a = 0, o = "", s = !1, c = (t) => e.update((e) => ({
		...e,
		...t
	})), l = on({
		captureSnapshot: Xt,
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
				sourceSiteIconUrl: chrome.runtime.getURL(rt(n.url || "") || "resources/site-icons/Web.svg"),
				analysisRunning: !1,
				busy: !a.analysisRunning && a.busy,
				messageText: "",
				messageError: !1,
				helpUrl: ""
			}), w(n.url || "").catch((r) => {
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
	}, p = (n, r = t(e)) => `${n}:tab:${r.sourceTabId}:${r.analysisStorageScope ?? r.playlistScope}:${ke(r.sourceUrl)}`;
	function m(e) {
		c({ choices: e }), chrome.storage.session.set({ [p("choices")]: e });
	}
	function h(n, r) {
		let i = t(e), a = i.analysis?.items?.[n];
		if (!a) return;
		let o = Dt(a).find((e) => e.language === r), s = ["download", "embed"], c = i.analysis?.subtitleMode, l = rn(a, i.choices[n]).subtitleMode, u = we(i.analysis?.host, "postprocess.subtitle-mode.v1") && s.includes(c) ? c : "download";
		g(n, {
			subtitleLanguage: o?.language || "",
			subtitleAutomatic: !!o?.automatic,
			subtitleMode: o ? s.includes(l) ? l : u : "off"
		});
	}
	function g(n, r) {
		let i = t(e), a = i.analysis?.items?.[n];
		if (!a) return;
		let o = rn(a, i.choices[n]), s = { ...r };
		if ([
			"off",
			"download",
			"embed"
		].includes(s.chapterMode) && (s.chapters = s.chapterMode === "off" ? "full" : "split", s.chapterMode !== "off" && (s.rangeStartSeconds = null, s.rangeEndSeconds = null, s.chapterIndices = [])), s.thumbnailMode === "embed" || s.outputFormat === "webm") {
			let e = an(a, o, i.analysis);
			s.thumbnailMode === "embed" && (s.outputFormat ?? e.outputFormat) === "webm" ? s.outputFormat = "mkv" : s.outputFormat === "webm" && (s.thumbnailMode ?? e.thumbnailMode) === "embed" && (s.thumbnailMode = "download");
		}
		m({
			...i.choices,
			[n]: {
				...o,
				...s,
				sourceItemIdentity: nn(a)
			}
		});
	}
	function _(n, r) {
		let i = t(e), a = Ae(i.analysisByBackend.g?.items, i.sourceUrl)[n];
		if (!a) return;
		let o = new Set(i.selectionsByBackend.g);
		for (let e of a.sourceItemIndices) r ? o.add(e) : o.delete(e);
		c({ selectionsByBackend: {
			...i.selectionsByBackend,
			g: new Set(o)
		} }), chrome.storage.session.set({ [`${p("selection", i)}:g`]: [...o].sort((e, t) => e - t) });
	}
	function v(n, r = t(e)) {
		if (r.playlistScope !== "current" || n.items?.length !== 1 || !r.sourcePageSnapshot) return;
		let i = n.items[0];
		!String(i.title || "").trim() && r.sourcePageSnapshot.title && (i.title = r.sourcePageSnapshot.title), !String(i.thumbnail || "").trim() && r.sourcePageSnapshot.thumbnailUrl && (i.thumbnail = r.sourcePageSnapshot.thumbnailUrl), !String(i.creator || "").trim() && r.sourcePageSnapshot.creator && (i.creator = r.sourcePageSnapshot.creator), !String(i.duration || "").trim() && Number.isFinite(r.sourcePageSnapshot.mediaDurationSeconds) && r.sourcePageSnapshot.mediaDurationSeconds >= 0 && (i.duration = String(r.sourcePageSnapshot.mediaDurationSeconds));
	}
	function y(n) {
		if (!n?.ok || !n.data?.request) {
			n?.message && f(n.message, n.helpUrl);
			return;
		}
		let r = n.data, i = t(e), a = i.unifiedAnalysis ? {
			ok: !0,
			data: i.unifiedAnalysis
		} : null;
		if (Ee(a, n)?.data !== r) return;
		c({
			unifiedAnalysis: r,
			analysisStorageScope: r.request.playlistScope ?? i.analysisStorageScope ?? i.playlistScope
		});
		for (let n of ["y", "g"]) {
			let i = r[n === "y" ? "yt-dlp" : "gallery-dl"], a = i?.status || "pending", o = i?.info || {}, s = ["pending", "analyzing"].includes(a);
			b(n, {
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
	function b(n, r) {
		if (!["y", "g"].includes(n)) return;
		let i = t(e);
		if (!pt(i, n, r)) return;
		n === "y" && v(r, i);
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
	async function x(n = i) {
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
		if (h.unifiedAnalysis !== o.unifiedAnalysis || h.sourceTabId !== o.sourceTabId || h.playlistScope !== o.playlistScope || ke(h.sourceUrl) !== ke(o.sourceUrl)) return;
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
		}), m?.ok && m.data && y(m.data);
	}
	function S(n = { state: "idle" }) {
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
	function C(e, t) {
		if (t.value === "playlist") return "fullPlaylist";
		try {
			let t = new URL(e).hostname.toLowerCase().replace(/^www\./, "");
			if (t === "youtube.com" || t.endsWith(".youtube.com") || t === "youtu.be") return "currentVideo";
		} catch {}
		return "currentPage";
	}
	async function w(a) {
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
			Pe(l);
			let n = It(l), r = new URL(l).hostname.toLowerCase(), i = r.startsWith("www.") ? r.slice(4) : r, a = String(t(e).sourcePageSnapshot?.siteName || "").trim();
			c({
				sourceSiteName: a || i || Q("genericDownload"),
				playlistScope: n.value,
				playlistSelectable: n.selectable,
				scopeLabel: Q(C(l, n))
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
		}), await x(s);
	}
	let T = async ({ data: n }) => {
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
		let r = dt(n.result, t(e).sourceUrl), a = String(r.name || "").trim(), o = t(e), l = String(o.sourcePageSnapshot?.siteName || "").trim(), u = o.unifiedAnalysis?.["yt-dlp"]?.info?.playlistRequired ? {
			value: "playlist",
			selectable: !1
		} : It(o.sourceUrl, r.y?.sourceScope), d = "";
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
			scopeLabel: Q(C(o.sourceUrl, u)),
			recognitionPending: !1,
			sourceSiteName: f,
			recognitionText: r.kind === "known" ? "" : Q("generic"),
			recognitionVisible: r.kind !== "known"
		}), u.value !== o.playlistScope && !o.unifiedAnalysis && (c({ analysisStorageScope: u.value }), await x(n.id));
	};
	function E(n = { state: "idle" }) {
		let r = t(e);
		(n.revision || 0) < (r.browserDownloadTask.revision || 0) || (c({
			browserDownloadTask: n,
			downloadRunning: ["running", "stopping"].includes(n.state) || ["running", "stopping"].includes(r.currentTask.state)
		}), n.state === "failed" && d(n.message || Q("downloadFailed"), !0));
	}
	let D = (e) => {
		e?.type === "YT_DLP_GUI_TASK_EVENT" ? S(e.task) : e?.type === "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT" ? E(e.task) : e?.type === Sn && e.key === p("analysis") && y(e.response);
	}, O = (e, t) => {
		t === "local" && (e.v2DownloadDirectory || e.playlistItemLimit || e.galleryDownloadMode || e.analysisToolPreferences || e.analysisToolDetection || e.albumWheelMode) && k();
	};
	async function k() {
		let e = await chrome.storage.local.get([
			"v2DownloadDirectory",
			"playlistItemLimit",
			it,
			fn,
			pn,
			ue
		]);
		c({
			playlistItemLimit: wn(e.playlistItemLimit),
			outputDirectory: e.v2DownloadDirectory || "",
			galleryDownloadMode: ot(e[it]),
			analysisTools: mn(e[fn]),
			albumWheelMode: pe(e[ue]),
			toolDetection: e.analysisToolDetection || null,
			preferencesLoaded: !0
		});
	}
	async function A(n) {
		let r = t(e);
		if (!r.preferencesLoaded || r.albumPreferenceSaving) return;
		let i = pe(n);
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
			await chrome.storage.local.set({ [fn]: a }), c({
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
				let e = gn((await Tn({ action: "status" })).data), t = await chrome.storage.local.get(fn);
				await chrome.storage.local.set({
					[pn]: e,
					...t.analysisToolPreferences == null ? { [fn]: _n(e) } : {}
				}), await k(), c({ toolSettingsMessage: e.g == null ? Q("toolDetectionLegacy") : Q("toolDetectionDone") });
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
		return ot(r.galleryModes[n.key] ?? r.galleryDownloadMode);
	}
	async function ee(n, r) {
		let i = t(e);
		if (i.busy || i.downloadRunning || i.analysisRunning) return;
		let a = {
			...i.galleryRanges,
			[n]: Te(r)
		};
		c({ galleryRanges: a });
		try {
			await chrome.storage.session.set({ [p("galleryRanges", i)]: a });
		} catch (e) {
			c({ galleryRanges: i.galleryRanges }), d(e.message, !0);
		}
	}
	function P(e, t) {
		let n = De([e], t.sourceSiteName, t.sourceUrl);
		return n.timeline &&= {
			...n.timeline,
			range: Me(e, t),
			sourceTabId: t.sourceTabId
		}, n;
	}
	async function F(n, r) {
		let i = t(e);
		if (!Ae(i.analysisByBackend.g?.items, i.sourceUrl).find((e) => e.key === r) || i.downloadRunning || i.analysisRunning || i.busy) return;
		let a = ot(n), o = { ...i.galleryModes };
		for (let e of Ae(i.analysisByBackend.g?.items, i.sourceUrl)) o[e.key] = N(e, i);
		o[r] = a, c({
			galleryDownloadMode: a,
			galleryModes: o
		});
		try {
			await Promise.all([chrome.storage.local.set({ [it]: a }), chrome.storage.session.set({ [p("galleryModes", i)]: o })]);
		} catch (e) {
			d(Q("galleryDownloadChoiceSaveFailed", { message: e.message }), !0);
		}
	}
	async function I() {
		await Promise.all([chrome.runtime.sendMessage({ type: "YT_DLP_GUI_TASK_STATUS" }).then((e) => {
			e?.ok && S(e.data.task);
		}), chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS" }).then((e) => {
			e?.ok && E(e.task);
		})]);
	}
	async function te(n = null) {
		let r = t(e), o = i;
		if (!r.preferencesLoaded || r.toolDetectionRunning || r.toolPreferenceSaving || r.busy || r.analysisRunning || r.downloadRunning || r.recognitionPending || !r.recognized || n != null && (!["y", "g"].includes(n) || !r.analysisErrors[n])) return;
		let l = n ? [n] : hn(r.analysisTools);
		if (!l.length) {
			d(Q("selectAnalysisTool"), !0);
			return;
		}
		if (!await Ie([new URL(r.sourceUrl).origin + "/*"])) {
			d(Q("permissionRequired"), !0);
			return;
		}
		if (s || o !== i) return;
		let u = t(e);
		if (u.busy || u.analysisRunning || u.downloadRunning || u.recognitionPending || u.recognized !== r.recognized || u.playlistScope !== r.playlistScope || n && u.unifiedAnalysis !== r.unifiedAnalysis) return;
		let p = n ? r.analysisStorageScope ?? r.playlistScope : r.playlistScope;
		if (a += 1, l.includes("y")) {
			let e = { ...u.choices };
			for (let [t, n] of Object.entries(e)) {
				if (n.sourceItemIdentity) continue;
				let r = u.analysis?.items?.[t];
				r ? e[t] = {
					...n,
					sourceItemIdentity: nn(r)
				} : delete e[t];
			}
			m(e);
		}
		let h = ft(l, r.playlistItemLimit), g = n ? {
			...r.analysisByBackend,
			[n]: h[n]
		} : h;
		c({
			busy: !0,
			analysisStorageScope: p,
			unifiedAnalysis: n ? r.unifiedAnalysis : null,
			analysis: g.y,
			analysisByBackend: g,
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
			let a = await Tn({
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
			!s && o === i && r.sourceUrl === t(e).sourceUrl && y(a.data);
		} catch (a) {
			if (!s && o === i && r.sourceUrl === t(e).sourceUrl) {
				if (n) {
					let { switchTo: r, ...i } = mt(t(e), n, a.message);
					c(i);
				} else f(a.message, a.helpUrl);
			}
		} finally {
			!s && o === i && r.sourceUrl === t(e).sourceUrl && c({ busy: !1 });
		}
	}
	async function L() {
		let n = t(e);
		if (!n.busy && n.analysisRunning) {
			c({ busy: !0 });
			try {
				try {
					y((await Tn({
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
	async function R() {
		let n = t(e);
		if (n.busy || n.downloadRunning || n.analysisRunning) return;
		let r = ln(n);
		if (r.length) try {
			let e = r.filter((e) => e.backend === "g").map((e) => ({
				group: e.item,
				mode: N(e.item, n),
				key: e.key,
				index: e.index
			})), t = e.filter(({ mode: e }) => !ct(e)), i = e.filter(({ mode: e }) => ct(e)), a = n.analysisByBackend.g?.host?.capabilities || [];
			if (e.some(({ group: e }) => e.sourceScope === "timeline") && !a.includes("gallery.timeline.v1")) {
				d(Q("galleryTimelineUpgradeRequired"), !0);
				return;
			}
			if (t.length && !a.includes("download.gallery-post.v1")) {
				d(Q("nativeGalleryDownloadUpgradeRequired"), !0);
				return;
			}
			let o = t.flatMap(({ group: e, key: t, index: r }) => ut([{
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
				...Lt(e.item, an(e.item, n.choices[e.index], n.analysis)),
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
			let u = i.map(({ group: e }) => e), f = [.../* @__PURE__ */ new Set([...lt(u), ...s.map((e) => `${new URL(e.url).origin}/*`)])];
			if (!await Ie(f)) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let p = (e) => P(e, n);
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
					E(e.task);
				}
				l.length && S((await Tn({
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
	async function z(n) {
		let r = t(e), i = Ae(r.analysisByBackend.g?.items, r.sourceUrl)[n];
		if (i) try {
			if (i.sourceScope === "timeline" && !r.analysisByBackend.g?.host?.capabilities?.includes("gallery.timeline.v1")) throw Error(Q("galleryTimelineUpgradeRequired"));
			if (!await Ie(lt([i]))) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: P(i, r)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			d(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function B() {
		let n = t(e), r = Ae(n.analysisByBackend.g?.items, n.sourceUrl);
		if (!(r.length < 2 || n.busy || n.analysisRunning)) try {
			if (!await Ie(lt(r))) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: De(r, n.sourceSiteName, n.sourceUrl)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			d(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function ne() {
		let n = t(e);
		if (!n.busy && n.downloadRunning && n.currentTask?.state !== "stopping") {
			c({ busy: !0 });
			try {
				if (["running", "stopping"].includes(n.browserDownloadTask.state)) {
					let e = await chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STOP" });
					if (!e?.ok) throw Error(e?.message || Q("downloadStopFailed"));
					E(e.task);
				}
				["running", "stopping"].includes(n.currentTask.state) && S((await Tn({ action: "cancelDownload" })).data.task);
			} catch (e) {
				d(Q("downloadStopFailed", { message: e.message }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function V(n) {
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
		}), d(), await x());
	}
	async function re(e) {
		let t = wn(e);
		c({ playlistItemLimit: t }), await chrome.storage.local.set({ playlistItemLimit: t });
	}
	function H(n, r) {
		let i = t(e), a = new Set(i.selectionsByBackend.y);
		r ? a.add(n) : a.delete(n), c({ selectionsByBackend: {
			...i.selectionsByBackend,
			y: new Set(a)
		} }), chrome.storage.session.set({ [p("selection")]: [...a].sort((e, t) => e - t) });
	}
	async function ie(n) {
		let r = t(e);
		if (!(r.busy || r.analysisRunning || r.downloadRunning || r.cookieSaveRunning)) {
			c({
				cookieSaveRunning: !0,
				cookieSaveMessage: "",
				cookieSaveError: !1
			});
			try {
				let e = await xn(n);
				if (!e) {
					c({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let t = await je(e);
				if (!await Ie(t)) {
					c({
						cookieSaveMessage: Q("permissionRequired"),
						cookieSaveError: !0
					});
					return;
				}
				let r = await xn(n);
				if (!r) {
					c({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let i = await Tn({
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
	async function oe() {
		let n = t(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning)) {
			c({ busy: !0 });
			try {
				await Tn({ action: "chooseDirectory" }), await k();
			} catch (e) {
				d(e.message, !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function se() {
		let n = t(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning || !n.outputDirectory)) {
			c({ busy: !0 });
			try {
				await Tn({ action: "openDirectory" });
			} catch (e) {
				d(Q("openFolderFailed", { message: e.message }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	function ce() {
		s = !0, i += 1, l.destroy(), n?.terminate(), chrome.runtime.onMessage.removeListener(D), chrome.storage.onChanged.removeListener(O);
	}
	function le() {
		return chrome.storage.onChanged.addListener(O), k().catch((e) => c({
			toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
			toolSettingsError: !0
		}));
	}
	async function U() {
		n = new Worker(chrome.runtime.getURL("build/matcher-worker.js"), { type: "module" }), n.onerror = u, n.onmessage = T, chrome.runtime.onMessage.addListener(D), await Promise.all([
			le(),
			l.start(),
			I()
		]);
	}
	return {
		subscribe: e.subscribe,
		init: U,
		initOptions: le,
		destroy: ce,
		analyze: te,
		retryAnalysis: (e) => te(e),
		stopAnalysis: L,
		setGalleryDownloadMode: F,
		setGalleryRange: ee,
		galleryModeForGroup: N,
		toggleGalleryGroup: _,
		downloadSelected: R,
		openGalleryAlbum: z,
		openGalleryAlbumAll: B,
		stopDownload: ne,
		setPlaylistScope: V,
		setPlaylistItemLimit: re,
		toggleSelection: H,
		setChoice: g,
		setSubtitle: h,
		chooseDirectory: oe,
		openDirectory: se,
		saveSiteCookies: ie,
		setAnalysisTool: j,
		setAlbumWheelMode: A,
		detectAnalysisTools: M
	};
}
// src/popup/popup-runtime.js
var $ = En();
// src/shared/format-display.js
function Dn(e) {
	let t = String(e || "").trim().toLowerCase();
	return t ? /^(av01|av1)/.test(t) ? "AV1" : /^(avc|h\.264|h264)/.test(t) ? "H.264" : /^(hev|hvc|h\.265|h265)/.test(t) ? "H.265" : /^(vp09|vp9)/.test(t) ? "VP9" : /^(vp08|vp8)/.test(t) ? "VP8" : /^(mp4a|aac)/.test(t) ? "AAC" : t.startsWith("opus") ? "Opus" : t.startsWith("vorbis") ? "Vorbis" : t.startsWith("mp3") ? "MP3" : t.split(".")[0].toUpperCase() : "";
}
function On(e) {
	let t = Number(e) / 1e3;
	return !Number.isFinite(t) || t <= 0 ? "" : `${Number.isInteger(t) ? t.toFixed(0) : t.toFixed(1)} kHz`;
}
function kn(e) {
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
function An(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? `${Math.round(t)} kbps` : "";
}
function jn(e, t = !1) {
	let n = Number(e);
	if (!Number.isFinite(n) || n <= 0) return "";
	let r = n >= 0x40000000 ? `${(n / 0x40000000).toFixed(1)} GB` : `${(n / 1048576).toFixed(n >= 0x6400000 ? 0 : 1)} MB`;
	return t ? Q("approximate", { value: r }) : r;
}
function Mn(e, t) {
	if (!e) return Q("noFormats");
	if (t) return [
		e.kind === "muxed" ? "V+A" : "",
		String(e.language || "").trim(),
		On(e.sampleRate),
		Dn(e.audioCodec || e.codec),
		An(e.bitrate),
		jn(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
	let n = [Dn(e.codec), e.kind === "muxed" ? Dn(e.audioCodec) : ""].filter(Boolean).join(" + ");
	return [
		e.kind === "muxed" ? "V+A" : "",
		e.resolution,
		e.dynamicRange,
		e.fps ? `${e.fps} fps` : "",
		n,
		jn(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
}
// src/popup/popup-view-model.js
function Nn(e) {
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
function Pn(e) {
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
function Fn(e) {
	let t = e.sourcePageSnapshot;
	if (!t) return "";
	let n = Number(t.mediaWidth), r = Number(t.mediaHeight), i = Number.isFinite(n) && n > 0 && Number.isFinite(r) && r > 0 ? `${Math.round(n)}×${Math.round(r)}` : "";
	return [t.creator, i].filter(Boolean).join(" · ");
}
function In(e, t) {
	let n = e.analysis?.items?.[t];
	if (!n) return null;
	let r = an(n, e.choices[t], e.analysis), i = {
		...r,
		videoFormat: r.videoFormatId,
		audioFormat: r.audioFormatId,
		chapters: r.splitChapters ? "split" : "full"
	}, { contentKind: a } = i, o = Tt(n, "video"), s = tn(n, a), c = o.find((e) => e.id === i.videoFormat), l = s.find((e) => e.id === i.audioFormat), u = gt(i), d = yt(n, i);
	return {
		item: n,
		choice: i,
		contentKinds: Et(n),
		videoFormats: o,
		audioFormats: s,
		selectedVideo: c,
		selectedAudio: l,
		showAudioFormat: At(a, s, c),
		outputs: a ? Pt(n, r) : [],
		subtitles: Dt(n),
		timeRange: u,
		timeRangeSummary: u ? `${vt(u.startSeconds)}–${vt(u.endSeconds)}` : Q("fullVideo"),
		chapterIndices: d,
		chapterRangeSummary: d.length ? Q("selectedChapters", { count: d.length }) : Q("fullVideo"),
		videoSummary: Mn(c, !1),
		audioSummary: Mn(l, !0)
	};
}
function Ln(e, t) {
	let n = In(e, t);
	if (!n?.choice.contentKind) return [];
	let { choice: r } = n, i = e.analysis?.host, a = [], o = (e, t) => Q(`${e}${t === "embed" ? "Embed" : t === "download" ? "Download" : "Off"}`);
	return ["download", "embed"].includes(r.thumbnailMode) && we(i, "postprocess.thumbnail-mode.v1") && a.push({
		label: Q("thumbnailMode"),
		value: o("thumbnail", r.thumbnailMode)
	}), r.contentKind === "video" && n.subtitles.length && ["download", "embed"].includes(r.subtitleMode) && a.push({
		label: Q("subtitleMode"),
		value: o("subtitle", r.subtitleMode)
	}), n.item.chapterCount > 0 && ["download", "embed"].includes(r.chapterMode) && we(i, "postprocess.chapter-mode.v1") && a.push({
		label: Q("chapterMode"),
		value: o("chapter", r.chapterMode)
	}), (r.chapterIndices?.length || n.timeRange) && a.push({
		label: Q("downloadRange"),
		value: r.chapterIndices?.length ? n.chapterRangeSummary : n.timeRangeSummary
	}), a;
}
function Rn(e, t, n = `y:${t}`) {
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
var zn = v("<img class=\"blur-cover svelte-147hc70\" alt=\"\" aria-hidden=\"true\"/>"), Bn = v("<!> <img class=\"foreground svelte-147hc70\" alt=\"\"/>", 1), Vn = v("<img class=\"fallback-icon svelte-147hc70\" alt=\"\"/>"), Hn = v("<span class=\"fallback-glyph svelte-147hc70\" aria-hidden=\"true\">▧</span>"), Un = v("<div><!></div>");
function Wn(e, t) {
	i(t, !1);
	let n = j(), r = s(t, "sources", 24, () => []), a = s(t, "siteIcon", 8, ""), o = j(0), c = j(!1), u = j(!1), d = j("");
	function f() {
		Z(u, !1), Z(o, G(o) + 1);
	}
	J(() => N(r()), () => {
		Z(n, [...new Set(r().filter((e) => typeof e == "string" && e))]);
	}), J(() => (G(n), G(d)), () => {
		G(n).join("\n") !== G(d) && (Z(d, G(n).join("\n")), Z(o, 0), Z(u, !1), Z(c, !1));
	}), L(), m();
	var p = Un();
	let h;
	var g = K(p), _ = (e) => {
		var t = Bn(), r = U(t), i = (e) => {
			var t = zn();
			B(() => l(t, "src", (G(n), G(o), I(() => G(n)[G(o)])))), D(e, t);
		};
		q(r, (e) => {
			G(u) && e(i);
		});
		var a = V(r, 2);
		B(() => l(a, "src", (G(n), G(o), I(() => G(n)[G(o)])))), me("load", a, () => {
			Z(u, !0);
		}), me("error", a, f), ie(a), D(e, t);
	}, v = (e) => {
		var t = Vn();
		B(() => l(t, "src", a())), me("error", t, () => {
			Z(c, !0);
		}), ie(t), D(e, t);
	}, y = (e) => {
		var t = Hn();
		D(e, t);
	};
	q(g, (e) => {
		G(o), G(n), I(() => G(o) < G(n).length) ? e(_) : a() && !G(c) ? e(v, 1) : e(y, -1);
	}), C(p), B(() => h = T(p, 1, "source-cover svelte-147hc70", null, h, { loaded: G(u) })), D(e, p), x();
}
// ../assets/icons/Check.svg?raw
var Gn = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Check\">\n  <path d=\"M9,16.17L4.83,12L3.41,13.41L9,19L21,7L19.59,5.59L9,16.17Z\" fill=\"currentColor\"/>\n</svg>\n", Kn = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Close\">\n  <path d=\"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z\" fill=\"currentColor\"/>\n</svg>\n", qn = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14 3h7v7M21 3L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5\"></path></svg>"), Jn = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4z\"></path></svg>"), Yn = v("<span class=\"action-icon svelte-jns3ii\" aria-hidden=\"true\"><!></span>");
function Xn(e, t) {
	i(t, !1);
	let n = s(t, "name", 8, "next");
	m();
	var r = Yn(), a = K(r), o = (e) => {
		var t = qn();
		D(e, t);
	}, c = (e) => {
		var t = k(), r = U(t);
		w(r, () => (N(n()), N(Gn), N(Kn), I(() => (n() === "check" ? Gn : Kn).replace(/<\?xml[^?]*\?>\s*/, "")))), D(e, t);
	}, l = (e) => {
		var t = Jn();
		D(e, t);
	};
	q(a, (e) => {
		n() === "external" ? e(o) : n() === "check" || n() === "close" ? e(c, 1) : e(l, -1);
	}), C(r), D(e, r), x();
}
// src/popup/components/VideoQueueFields.svelte
var Zn = v("<div class=\"result-task\"> </div>"), Qn = v("<span class=\"field-value\"> </span>"), $n = v("<span class=\"queue-label svelte-jd0a12\"> </span> <!>", 1), er = v("<option> </option>"), tr = v("<label class=\"queue-label svelte-jd0a12\"> </label> <select class=\"shared-select-field svelte-jd0a12\"><option> </option><!></select>", 1), nr = v("<div class=\"result-fields svelte-jd0a12\"><!> <!> <label class=\"queue-label svelte-jd0a12\"> </label> <div class=\"queue-file svelte-jd0a12\"><input type=\"text\" class=\"shared-text-field svelte-jd0a12\" maxlength=\"200\" spellcheck=\"false\"/> <select class=\"shared-select-field svelte-jd0a12\"></select></div></div>");
function rr(e, t) {
	i(t, !1);
	let n = j(), r = j(), a = j(), o = j(), c = j(), d = j(), f = j(), h = j(), g = s(t, "item", 8), v = s(t, "index", 8), b = s(t, "saved", 8), S = s(t, "analysis", 8), w = s(t, "locked", 8);
	J(() => (N(g()), N(b()), N(S())), () => {
		Z(n, an(g(), b(), S()));
	}), J(() => (N(g()), G(n)), () => {
		Z(r, g().formats?.find((e) => e.id === G(n).videoFormatId));
	}), J(() => (N(g()), G(n)), () => {
		Z(a, g().formats?.find((e) => e.id === G(n).audioFormatId));
	}), J(() => (N(g()), G(n)), () => {
		Z(o, tn(g(), G(n).contentKind));
	}), J(() => (G(n), G(o), G(r)), () => {
		Z(c, G(n).contentKind === "audio" || At(G(n).contentKind, G(o), G(r)));
	}), J(() => N(g()), () => {
		Z(d, Dt(g()));
	}), J(() => (N(g()), G(n)), () => {
		Z(f, Pt(g(), G(n)));
	}), J(() => (G(n), G(r), G(c), G(a)), () => {
		Z(h, [...G(n).contentKind === "video" ? [{
			kind: "video",
			label: Q("summaryVideo"),
			format: G(r)
		}] : [], ...G(c) ? [{
			kind: "audio",
			label: Q("summaryAudio"),
			format: G(a)
		}] : []]);
	}), L(), m();
	var T = k(), A = U(T), M = (e) => {
		var t = Zn(), n = H(t, !0);
		B((e) => O(n, e), [() => (N(Q), I(() => Q("noFormats")))]), D(e, t);
	}, ee = (e) => {
		var t = nr(), r = K(t);
		E(r, 1, () => G(h), (e) => e.kind, (e, t) => {
			let n = P(() => (N(Mn), G(t), I(() => Mn(G(t).format, G(t).kind === "audio"))));
			var r = $n(), i = U(r), a = H(i, !0), o = V(i, 2);
			{
				let e = P(() => (N(v()), G(t), I(() => `/item/${v()}/format/${G(t).kind}/`))), r = P(() => w() ? !0 : void 0), i = P(() => w() ? -1 : void 0), a = P(() => (G(t), N(G(n)), I(() => `${G(t).label} · ${G(n)}`)));
				re(o, {
					get href() {
						return G(e);
					},
					class: "result-field queue-format",
					get disabled() {
						return G(r);
					},
					get tabindex() {
						return G(i);
					},
					get title() {
						return G(n);
					},
					get "aria-label"() {
						return G(a);
					},
					children: (e, t) => {
						var r = Qn(), i = H(r, !0);
						B(() => O(i, G(n))), D(e, r);
					},
					$$slots: { default: !0 }
				});
			}
			B(() => O(a, (G(t), I(() => G(t).label)))), D(e, r);
		});
		var i = V(r, 2), a = (e) => {
			var t = tr(), r = U(t), i = H(r, !0), a = V(r, 2), o = K(a), s = H(o, !0);
			o.value = o.__value = "";
			var c = V(o);
			E(c, 1, () => G(d), u, (e, t) => {
				var n = er(), r = H(n), i = {};
				B((e) => {
					O(r, `${G(t), I(() => G(t).label || G(t).language) ?? ""}${e ?? ""}`), i !== (i = (G(t), I(() => G(t).language))) && (n.value = (n.__value = i) ?? "");
				}, [() => (G(t), N(Q), I(() => G(t).automatic ? ` · ${Q("automatic")}` : ""))]), D(e, n);
			}), C(a);
			var f;
			y(a), B((e, t) => {
				l(r, "for", `queue-subtitle-${v()}`), O(i, e), l(a, "id", `queue-subtitle-${v()}`), a.disabled = w(), O(s, t), f !== (f = (G(n), I(() => G(n).subtitleLanguage))) && (a.value = (a.__value = f) ?? "", Ce(a, f));
			}, [() => (N(Q), I(() => Q("subtitles"))), () => (N(Q), I(() => Q("noSubtitles")))]), W("change", a, (e) => $.setSubtitle(v(), e.currentTarget.value)), D(e, t);
		};
		q(i, (e) => {
			G(n), G(d), I(() => G(n).contentKind === "video" && G(d).length) && e(a);
		});
		var o = V(i, 2), s = H(o, !0), c = V(o, 2), m = K(c);
		_(m);
		var b = V(m, 2);
		E(b, 5, () => G(f), (e) => e, (e, t) => {
			var n = er(), r = H(n), i = {};
			B(() => {
				O(r, `.${G(t) ?? ""}`), i !== (i = G(t)) && (n.value = (n.__value = i) ?? "");
			}), D(e, n);
		}), C(b);
		var x;
		y(b), C(c), C(t), B((e, t) => {
			l(o, "for", `queue-file-${v()}`), O(s, e), l(m, "id", `queue-file-${v()}`), p(m, (G(n), I(() => G(n).fileName))), l(m, "placeholder", (N(g()), I(() => g().title || ""))), m.disabled = w(), l(b, "aria-label", t), b.disabled = w(), x !== (x = (G(n), I(() => G(n).outputFormat))) && (b.value = (b.__value = x) ?? "", Ce(b, x));
		}, [() => (N(Q), I(() => Q("fileName"))), () => (N(Q), I(() => Q("output")))]), W("input", m, (e) => $.setChoice(v(), { fileName: e.currentTarget.value })), W("change", b, (e) => $.setChoice(v(), { outputFormat: e.currentTarget.value })), D(e, t);
	};
	q(A, (e) => {
		G(n), I(() => !G(n).contentKind) ? e(M) : e(ee, -1);
	}), D(e, T), x();
}
_e(["change", "input"]);
// src/popup/components/ResultCard.svelte
var ir = v("<span class=\"result-title-icon\"><img class=\"site-icon\" alt=\"\"/></span>"), ar = v("<span><!> <span class=\"result-title-text\"> </span></span>"), or = v("<label class=\"result-select-toggle\"><input type=\"checkbox\"/> <!></label>"), sr = v("<span class=\"cover-status\">✓</span>"), cr = v("<span class=\"cover-count\"> </span>"), lr = v("<span class=\"backend-label backend-gallery\">gallery-dl</span>"), ur = v("<span class=\"result-format-summary\"> </span>"), dr = v("<!> <div class=\"result-summary-details\"><span class=\"result-date\"> </span><span class=\"result-format-summary\"> </span> <!></div>", 1), fr = v("<!> <div class=\"result-album-actions\"><button class=\"result-album-button\"><span> </span><!></button></div>", 1), pr = v("<!> <!>", 1), mr = v("<div><dt> </dt><dd> </dd></div>"), hr = v("<dl class=\"result-options\"></dl>"), gr = v("<progress max=\"100\"></progress>"), _r = v("<div class=\"result-task\" role=\"status\"> </div> <!>", 1), vr = v("<article><div class=\"result-cover svelte-imn4zi\"><div class=\"result-preview\"><!> <!> <!> <!></div> <!></div> <div class=\"result-content\"><!> <!> <!></div></article>");
function yr(e, t) {
	i(t, !1);
	let n = j(), r = j(), a = j(), o = j(), f = j(), h = j(), g = j(), v = j(), y = j(), b = j(), S = j(), w = (e, t = c) => {
		var n = ar();
		let r;
		var i = K(n), a = (e) => {
			var t = ir(), n = H(t);
			B(() => l(n, "src", (N(A()), I(() => A().sourceSiteIconUrl)))), D(e, t);
		};
		q(i, (e) => {
			t(), N(A()), I(() => t() && A().sourceSiteIconUrl) && e(a);
		});
		var o = V(i, 2), s = H(o, !0);
		C(n), B((e) => {
			r = T(n, 1, "result-title", null, r, { "has-site-icon": e }), O(s, G(b));
		}, [() => t() && !!A().sourceSiteIconUrl]), D(e, n);
	}, k = s(t, "result", 8), A = s(t, "state", 8), M = s(t, "count", 8);
	function ee(e) {
		G(r) ? $.toggleGalleryGroup(k().index, e.currentTarget.checked) : $.toggleSelection(k().index, e.currentTarget.checked);
	}
	J(() => N(k()), () => {
		Z(n, k().item);
	}), J(() => N(k()), () => {
		Z(r, k().backend === "g");
	}), J(() => N(A()), () => {
		Z(a, A().busy || A().analysisRunning || A().downloadRunning);
	}), J(() => (N(A()), N(k())), () => {
		Z(o, Rn(A(), k().index, k().key));
	}), J(() => (G(r), N(A()), N(k())), () => {
		Z(f, G(r) ? [] : Ln(A(), k().index));
	}), J(() => (N(A()), N(k()), N(M())), () => {
		Z(h, cn(A(), k(), M()));
	}), J(() => (G(r), N(k())), () => {
		Z(g, G(r) ? `/gallery/${k().index}/` : `/item/${k().index}/`);
	}), J(() => (G(r), G(n), N(A())), () => {
		Z(v, G(r) ? $.galleryModeForGroup(G(n), A()) : "");
	}), J(() => (G(r), G(v)), () => {
		Z(y, G(r) ? Q(st(G(v))) : "");
	}), J(() => (G(r), G(n), N(A())), () => {
		Z(b, G(r) ? G(n).canonicalTitle || [A().sourceSiteName, G(n).creator && `@${G(n).creator.replace(/^@/, "")}`].filter(Boolean).join(" · ") || G(n).title : G(n).title || G(n).url);
	}), J(() => G(n), () => {
		Z(S, String(G(n).date || "").replace("T", " ").replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, ""));
	}), L(), m();
	var F = vr();
	let te;
	var R = K(F), z = K(R), ne = K(z);
	{
		let e = P(() => (G(n), I(() => [G(n).thumbnail].filter(Boolean))));
		Wn(ne, {
			get sources() {
				return G(e);
			},
			get siteIcon() {
				return N(A()), I(() => A().sourceSiteIconUrl);
			}
		});
	}
	var ie = V(ne, 2), ae = (e) => {
		var t = or(), n = K(t);
		_(n);
		var r = V(n, 2), i = (e) => {
			Xn(e, { name: "check" });
		};
		q(r, (e) => {
			G(h) && e(i);
		}), C(t), B(() => {
			l(n, "aria-label", G(b)), d(n, G(h)), n.disabled = G(a);
		}), W("change", n, ee), D(e, t);
	};
	q(ie, (e) => {
		M() > 1 && e(ae);
	});
	var oe = V(ie, 2), se = (e) => {
		var t = sr();
		B((e) => l(t, "aria-label", e), [() => (N(Q), I(() => Q("completed")))]), D(e, t);
	};
	q(oe, (e) => {
		G(o), I(() => G(o)?.state === "completed") && e(se);
	});
	var ce = V(oe, 2), le = (e) => {
		var t = cr(), i = H(t, !0);
		B((e) => O(i, e), [() => (G(r), N(Q), G(n), N(kn), I(() => G(r) ? Q("galleryMediaCount", { count: G(n).media.length }) : kn(G(n).duration)))]), D(e, t);
	};
	q(ce, (e) => {
		G(r), G(n), I(() => G(r) || G(n).duration) && e(le);
	}), C(z);
	var ue = V(z, 2), de = (e) => {
		var t = lr();
		D(e, t);
	};
	q(ue, (e) => {
		G(r) && e(de);
	}), C(R);
	var fe = V(R, 2), pe = K(fe), me = (e) => {
		var t = fr(), r = U(t);
		{
			let e = P(() => G(a) ? !0 : void 0), t = P(() => G(a) ? -1 : void 0), i = P(() => (N(Q), G(b), I(() => `${Q("downloadContent")} · ${G(b)}`)));
			re(r, {
				get href() {
					return G(g);
				},
				class: "result-summary",
				get disabled() {
					return G(e);
				},
				get tabindex() {
					return G(t);
				},
				get "aria-label"() {
					return G(i);
				},
				children: (e, t) => {
					var r = dr(), i = U(r);
					w(i, () => !0);
					var a = V(i, 2), o = K(a), s = H(o, !0), c = V(o), l = H(c, !0), u = V(c, 2), d = (e) => {
						var t = ur(), r = H(t, !0);
						B((e) => O(r, e), [() => (N(Oe), N(Me), G(n), N(A()), I(() => Oe(Me(G(n), A()))))]), D(e, t);
					};
					q(u, (e) => {
						G(n), I(() => G(n).sourceScope === "timeline") && e(d);
					}), C(a), B(() => {
						O(s, G(S)), O(l, G(y));
					}), D(e, r);
				},
				$$slots: { default: !0 }
			});
		}
		var i = V(r, 2), o = K(i), s = K(o), c = H(s, !0);
		Xn(V(s), { name: "external" }), C(o), C(i), B((e) => {
			o.disabled = G(a), O(c, e);
		}, [() => (N(Q), I(() => Q("album")))]), W("click", o, () => $.openGalleryAlbum(k().index)), D(e, t);
	}, he = (e) => {
		var t = pr(), r = U(t);
		{
			let e = P(() => G(a) ? !0 : void 0), t = P(() => G(a) ? -1 : void 0), n = P(() => (N(Q), G(b), I(() => `${Q("downloadContent")} · ${G(b)}`)));
			re(r, {
				get href() {
					return G(g);
				},
				class: "queue-title-link",
				get disabled() {
					return G(e);
				},
				get tabindex() {
					return G(t);
				},
				get "aria-label"() {
					return G(n);
				},
				children: (e, t) => {
					w(e, () => !1);
				},
				$$slots: { default: !0 }
			});
		}
		rr(V(r, 2), {
			get item() {
				return G(n);
			},
			get index() {
				return N(k()), I(() => k().index);
			},
			get saved() {
				return N(A()), N(k()), I(() => A().choices[k().index]);
			},
			get analysis() {
				return N(A()), I(() => A().analysis);
			},
			get locked() {
				return G(a);
			}
		}), D(e, t);
	};
	q(pe, (e) => {
		G(r) ? e(me) : e(he, -1);
	});
	var ge = V(pe, 2), _e = (e) => {
		var t = hr();
		E(t, 5, () => G(f), u, (e, t) => {
			var n = mr(), r = K(n), i = H(r, !0), a = V(r), o = H(a, !0);
			C(n), B(() => {
				O(i, (G(t), I(() => G(t).label))), O(o, (G(t), I(() => G(t).value)));
			}), D(e, n);
		}), C(t), D(e, t);
	};
	q(ge, (e) => {
		G(f), I(() => G(f).length) && e(_e);
	});
	var ve = V(ge, 2), ye = (e) => {
		var t = _r(), n = U(t), i = H(n, !0), a = V(n, 2), s = (e) => {
			var t = gr();
			B(() => {
				p(t, (G(o), I(() => G(o).percent))), l(t, "aria-label", (G(o), I(() => G(o).label)));
			}), D(e, t);
		};
		q(a, (e) => {
			G(r) || e(s);
		}), B((e) => O(i, e), [() => (G(r), G(o), N(Q), I(() => G(r) && G(o).state === "running" ? Q("downloading") : G(o).label))]), D(e, t);
	};
	q(ve, (e) => {
		G(o), I(() => G(o) && G(o).state !== "completed") && e(ye);
	}), C(fe), C(F), B(() => {
		te = T(F, 1, "result-card svelte-imn4zi", null, te, { "video-queue-item": !G(r) }), l(F, "aria-label", `${G(r) ? "gallery-dl" : "yt-dlp"} · ${G(b)}`);
	}), D(e, F), x();
}
_e(["change", "click"]);
// ../assets/icons/PlayBoxOutline.svg?raw
var br = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlayBoxOutline\"><path fill=\"currentColor\" d=\"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M10,8V16L15,12L10,8Z\"/></svg>\n", xr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlaylistPlay\"><path fill=\"currentColor\" d=\"M3 10H14V12H3V10M3 6H14V8H3V6M3 14H10V16H3V14M16 13V21L22 17L16 13Z\"/></svg>\n", Sr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-label=\"ImageMultipleOutline\">\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <rect x=\"6\" y=\"3\" width=\"15\" height=\"15\" rx=\"2\"/>\n    <path d=\"M3 7v12a2 2 0 0 0 2 2h12M7 16l4-5 3 3 2-2 4 4\"/>\n    <circle cx=\"16.5\" cy=\"7.5\" r=\"1\"/>\n  </g>\n</svg>\n", Cr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Multimedia\">\n  <path d=\"M9 13V5C9 3.9 9.9 3 11 3H20C21.1 3 22 3.9 22 5V11H18.57L17.29 9.26C17.23 9.17 17.11 9.17 17.05 9.26L15.06 12C15 12.06 14.88 12.07 14.82 12L13.39 10.25C13.33 10.18 13.22 10.18 13.16 10.25L11.05 12.91C10.97 13 11.04 13.15 11.16 13.15H17.5V15H11C9.89 15 9 14.11 9 13M6 22V21H4V22H2V2H4V3H6V2H8.39C7.54 2.74 7 3.8 7 5V13C7 15.21 8.79 17 11 17H15.7C14.67 17.83 14 19.08 14 20.5C14 21.03 14.11 21.53 14.28 22H6M4 7H6V5H4V7M4 11H6V9H4V11M4 15H6V13H4V15M6 19V17H4V19H6M23 13V15H21V20.5C21 21.88 19.88 23 18.5 23S16 21.88 16 20.5 17.12 18 18.5 18C18.86 18 19.19 18.07 19.5 18.21V13H23Z\" fill=\"currentColor\"/>\n</svg>\n";
// src/shared/source-capabilities.js
function wr(e, t) {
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
var Tr = v("<span role=\"img\"></span>"), Er = v("<span class=\"source-capabilities\"></span>");
function Dr(e, t) {
	i(t, !1);
	let n = j(), r = s(t, "recognized", 8), a = s(t, "detection", 8), o = {
		video: br,
		playlist: xr,
		gallery: Sr,
		media: Cr
	};
	J(() => (N(r()), N(a())), () => {
		Z(n, wr(r(), a()));
	}), L(), m();
	var c = Er();
	E(c, 5, () => G(n), u, (e, t) => {
		var n = Tr();
		w(n, () => (G(t), I(() => o[G(t).name].replace(/<\?xml[^?]*\?>\s*/, ""))), !0), C(n), B(() => {
			T(n, 1, `source-capability capability-${G(t), I(() => G(t).kind) ?? ""}`), l(n, "aria-label", (G(t), I(() => G(t).kind === "gallery" ? "gallery-dl" : "yt-dlp")));
		}), D(e, n);
	}), C(c), D(e, c), x();
}
// src/popup/pages/HomePage.svelte
var Or = v("<img class=\"site-icon\" alt=\"\"/>"), kr = v("<span class=\"site-identity\"><!> <span class=\"site-name\"> </span></span>"), Ar = v("<!> ", 1), jr = v("<!> <!>", 1), Mr = v("<div class=\"analysis-error-actions\"><span> </span> <!></div> <div> </div>", 1), Nr = v("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-heading\"><div class=\"source-card-title\"> </div> <!></div> <span class=\"result-date\"> </span></div></article>"), Pr = v("<div class=\"analysis-status\" role=\"status\" aria-live=\"polite\"><!><span> <!></span></div>"), Fr = v("<div class=\"result-card-stack\"><!> <!></div>"), Ir = v(" <!>", 1), Lr = v("<button type=\"button\" class=\"button button-small button-fill primary-action\"> </button>"), Rr = v("<div class=\"download-toolbar\"><!> <button class=\"download-location result-field\"> </button> <!></div>"), zr = v("<!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <!>", 1);
function Br(e, t) {
	i(t, !1);
	let n = () => oe($, "$controller", r), [r, a] = g(), o = j(), s = j(), c = j(), d = j(), f = j(), p = j("");
	async function h(e) {
		Z(p, "");
		try {
			await yn(G(o).sourceTabId, G(o).sourceUrl, e);
		} catch {
			Z(p, Q("optionsOpenFailed"));
		}
	}
	J(() => n(), () => {
		Z(o, n());
	}), J(() => G(o), () => {
		Z(s, sn(G(o)));
	}), J(() => G(o), () => {
		Z(c, dn(G(o)));
	}), J(() => G(o), () => {
		Z(d, G(o).sourcePageSnapshot);
	}), J(() => G(o), () => {
		Z(f, Ae(G(o).analysisByBackend.g?.items || [], G(o).sourceUrl));
	}), L(), m(), F(e, {
		name: "home",
		class: "home-page",
		children: (e, t) => {
			var n = zr(), r = U(n);
			se(r, {
				class: "home-navbar",
				children: (e, t) => {
					var n = jr(), r = U(n);
					ve(r, {
						children: (e, t) => {
							var n = kr(), r = K(n), i = (e) => {
								var t = Or();
								B(() => l(t, "src", (G(o), I(() => G(o).sourceSiteIconUrl)))), D(e, t);
							};
							q(r, (e) => {
								G(o), I(() => G(o).sourceSiteIconUrl) && e(i);
							});
							var a = V(r, 2), s = H(a, !0);
							C(n), B(() => O(s, (G(o), I(() => G(o).sourceSiteName || "yt-dlp-gui")))), D(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = V(r, 2);
					te(i, {
						children: (e, t) => {
							var n = jr(), r = U(n);
							{
								let e = P(() => (G(o), I(() => G(o).busy || G(o).analysisRunning || G(o).downloadRunning)));
								A(r, {
									small: !0,
									onClick: h,
									get disabled() {
										return G(e);
									},
									children: (e, t) => {
										Y();
										var n = R();
										B((e) => O(n, e), [() => (N(Q), I(() => Q("settings")))]), D(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							var i = V(r, 2), a = (e) => {
								A(e, {
									small: !0,
									fill: !0,
									get disabled() {
										return G(o), I(() => G(o).busy);
									},
									onClick: () => $.stopAnalysis(),
									children: (e, t) => {
										var n = Ar(), r = U(n);
										ye(r, {});
										var i = V(r);
										B((e) => O(i, ` ${e ?? ""}`), [() => (N(Q), I(() => Q("stop")))]), D(e, n);
									},
									$$slots: { default: !0 }
								});
							}, s = (e) => {
								{
									let t = P(() => (G(o), I(() => !G(o).preferencesLoaded || G(o).toolDetectionRunning || G(o).toolPreferenceSaving || !G(o).analysisTools.y && !G(o).analysisTools.g || !G(o).recognized || G(o).recognitionPending || G(o).busy || G(o).downloadRunning)));
									A(e, {
										small: !0,
										fill: !0,
										get disabled() {
											return G(t);
										},
										onClick: () => $.analyze(),
										children: (e, t) => {
											Y();
											var n = R();
											B((e) => O(n, e), [() => (N(Q), I(() => Q("analyze")))]), D(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							q(i, (e) => {
								G(o), I(() => G(o).analysisRunning) ? e(a) : e(s, -1);
							}), D(e, n);
						},
						$$slots: { default: !0 }
					}), D(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = V(r, 2), a = (e) => {
				X(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						Y();
						var n = R();
						B(() => O(n, G(p))), D(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				G(p) && e(a);
			});
			var m = V(i, 2), g = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						Y();
						var n = R();
						B((e) => O(n, e), [() => (N(Q), I(() => Q("selectAnalysisTool")))]), D(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(m, (e) => {
				G(o), I(() => G(o).preferencesLoaded && !G(o).analysisTools.y && !G(o).analysisTools.g) && e(g);
			});
			var _ = V(m, 2);
			E(_, 0, () => ["y", "g"], u, (e, t) => {
				let n = P(() => t === "y" ? "yt-dlp" : "gallery-dl"), r = P(() => (G(o), N(G(n)), I(() => G(o).unifiedAnalysis?.[G(n)]?.info?.reason === "dependencyMissing")));
				var i = k(), a = U(i), s = (e) => {
					X(e, {
						strong: !0,
						inset: !0,
						children: (e, i) => {
							var a = Mr(), s = U(a), c = K(s), l = H(c, !0), u = V(c, 2), d = (e) => {
								A(e, {
									small: !0,
									outline: !0,
									onClick: () => h("about"),
									children: (e, t) => {
										Y();
										var n = R();
										B((e) => O(n, e), [() => (N(Q), I(() => Q("sharedDependencyTools")))]), D(e, n);
									},
									$$slots: { default: !0 }
								});
							}, f = (e) => {
								{
									let n = P(() => (G(o), I(() => G(o).busy || G(o).analysisRunning || G(o).downloadRunning || G(o).recognitionPending)));
									A(e, {
										small: !0,
										outline: !0,
										get disabled() {
											return G(n);
										},
										onClick: () => $.retryAnalysis(t),
										children: (e, t) => {
											Y();
											var n = R();
											B((e) => O(n, e), [() => (N(Q), I(() => Q("retryAnalysis")))]), D(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							q(u, (e) => {
								G(r) ? e(d) : e(f, -1);
							}), C(s);
							var p = V(s, 2), m = H(p, !0);
							B((e) => {
								O(l, G(n)), O(m, e);
							}, [() => (N(G(r)), N(Q), N(G(n)), G(o), I(() => G(r) ? Q("applicationDependencyMissing", { tool: G(n) }) : t === "g" && G(o).analysisByBackend.g?.items?.length ? Q("galleryAnalysisWarning", { message: G(o).analysisErrors[t] }) : G(o).analysisErrors[t]))]), D(e, a);
						},
						$$slots: { default: !0 }
					});
				};
				q(a, (e) => {
					G(o), I(() => G(o).analysisErrors[t]) && e(s);
				}), D(e, i);
			});
			var v = V(_, 2), y = (e) => {
				X(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						Y();
						var n = R();
						B(() => O(n, (G(o), I(() => G(o).recognitionText)))), D(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(v, (e) => {
				G(o), I(() => !G(o).recognitionPending && !G(o).recognized) && e(y);
			});
			var b = V(v, 2), x = (e) => {
				var t = Nr(), n = K(t);
				{
					let e = P(() => (G(d), I(() => G(d)?.thumbnailCandidates?.length ? G(d).thumbnailCandidates : [G(d)?.thumbnailUrl])));
					Wn(n, {
						get sources() {
							return G(e);
						},
						get siteIcon() {
							return G(o), I(() => G(o).sourceSiteIconUrl);
						}
					});
				}
				var r = V(n, 2), i = K(r), a = K(i), s = H(a, !0);
				Dr(V(a, 2), {
					get recognized() {
						return G(o), I(() => G(o).recognized);
					},
					get detection() {
						return G(o), I(() => G(o).toolDetection);
					}
				}), C(i);
				var c = V(i, 2), l = H(c, !0);
				C(r), C(t), B((e) => {
					O(s, (G(d), G(o), I(() => G(d)?.title || G(o).sourceSiteName))), O(l, e);
				}, [() => (N(Fn), G(o), I(() => Fn(G(o))))]), D(e, t);
			};
			q(b, (e) => {
				G(s), G(o), G(d), I(() => !G(s).length && (G(o).recognized || G(d)?.title || G(d)?.thumbnailUrl || G(d)?.thumbnailCandidates?.length)) && e(x);
			});
			var S = V(b, 2), w = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						he(e, {
							strong: !0,
							children: (e, t) => {
								var n = jr(), r = U(n);
								{
									let e = P(() => (G(o), I(() => G(o).playlistScope === "current")));
									A(r, {
										get active() {
											return G(e);
										},
										onClick: () => $.setPlaylistScope("current"),
										children: (e, t) => {
											Y();
											var n = R();
											B((e) => O(n, e), [() => (N(Q), I(() => Q("currentVideo")))]), D(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								var i = V(r, 2);
								{
									let e = P(() => (G(o), I(() => G(o).playlistScope === "playlist")));
									A(i, {
										get active() {
											return G(e);
										},
										onClick: () => $.setPlaylistScope("playlist"),
										children: (e, t) => {
											Y();
											var n = R();
											B((e) => O(n, e), [() => (N(Q), I(() => Q("fullPlaylist")))]), D(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								D(e, n);
							},
							$$slots: { default: !0 }
						});
					},
					$$slots: { default: !0 }
				});
			};
			q(S, (e) => {
				G(o), I(() => G(o).playlistSelectable) && e(w);
			});
			var T = V(S, 2), j = (e) => {
				X(e, {
					inset: !0,
					children: (e, t) => {
						{
							let t = P(() => (G(o), I(() => G(o).busy || G(o).analysisRunning)));
							A(e, {
								outline: !0,
								get disabled() {
									return G(t);
								},
								onClick: () => $.openGalleryAlbumAll(),
								children: (e, t) => {
									Y();
									var n = R();
									B((e) => O(n, e), [() => (N(Q), I(() => Q("openAllPostsInNewTab")))]), D(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					},
					$$slots: { default: !0 }
				});
			};
			q(T, (e) => {
				G(f), I(() => G(f).length > 1) && e(j);
			});
			var M = V(T, 2), ee = (e) => {
				var t = Fr(), n = K(t);
				E(n, 1, () => G(s), (e) => e.key, (e, t) => {
					yr(e, {
						get result() {
							return G(t);
						},
						get state() {
							return G(o);
						},
						get count() {
							return G(s), I(() => G(s).length);
						}
					});
				});
				var r = V(n, 2), i = (e) => {
					var t = Pr(), n = K(t);
					ye(n, {});
					var r = V(n), i = K(r, !0), a = V(i), s = (e) => {
						var t = R();
						B((e) => O(t, `· ${e ?? ""}`), [() => (N(Pn), G(o), I(() => Pn(G(o))))]), D(e, t);
					}, c = Se(() => (N(Pn), G(o), I(() => Pn(G(o)))));
					q(a, (e) => {
						G(c) && e(s);
					}), C(r), C(t), B((e) => O(i, e), [() => (N(Nn), G(o), I(() => Nn(G(o))))]), D(e, t);
				};
				q(r, (e) => {
					G(o), I(() => G(o).analysisRunning) && e(i);
				}), C(t), B(() => l(t, "aria-busy", (G(o), I(() => G(o).analysisRunning)))), D(e, t);
			};
			q(M, (e) => {
				G(s), G(o), I(() => G(s).length || G(o).analysisRunning) && e(ee);
			});
			var F = V(M, 2), L = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					role: "status",
					children: (e, t) => {
						Y();
						var n = Ir(), r = U(n), i = V(r), a = (e) => {
							A(e, {
								get href() {
									return G(o), I(() => G(o).helpUrl);
								},
								target: "_blank",
								external: !0,
								children: (e, t) => {
									Y();
									var n = R();
									B((e) => O(n, e), [() => (N(Q), I(() => Q("nativeHostGitHub")))]), D(e, n);
								},
								$$slots: { default: !0 }
							});
						};
						q(i, (e) => {
							G(o), I(() => G(o).helpUrl) && e(a);
						}), B(() => O(r, `${G(o), I(() => G(o).messageText) ?? ""} `)), D(e, n);
					},
					$$slots: { default: !0 }
				});
			}, z = Se(() => (G(o), I(() => G(o).messageText && (G(o).messageError || ![
				"running",
				"stopping",
				"completed"
			].includes(G(o).currentTask?.state)))));
			q(F, (e) => {
				G(z) && e(L);
			});
			var ne = V(F, 2);
			de(ne, {
				bottom: !0,
				class: "download-toolbar-shell",
				children: (e, t) => {
					var n = Rr(), r = K(n);
					{
						let e = P(() => (G(o), G(c), I(() => G(o).busy || G(o).analysisRunning || G(o).downloadRunning || G(c).browserOnly)));
						A(r, {
							small: !0,
							fill: !0,
							get disabled() {
								return G(e);
							},
							onClick: () => $.chooseDirectory(),
							children: (e, t) => {
								Y();
								var n = R();
								B((e) => O(n, e), [() => (N(Q), I(() => Q("chooseFolder")))]), D(e, n);
							},
							$$slots: { default: !0 }
						});
					}
					var i = V(r, 2), a = H(i, !0), s = V(i, 2), u = (e) => {
						{
							let t = P(() => (G(o), I(() => G(o).busy || G(o).currentTask?.state === "stopping")));
							A(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return G(t);
								},
								onClick: () => $.stopDownload(),
								children: (e, t) => {
									Y();
									var n = R();
									B((e) => O(n, e), [() => (G(o), N(Q), I(() => G(o).currentTask?.state === "stopping" ? Q("stopping") : Q("stop")))]), D(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					}, d = (e) => {
						var t = Lr(), n = H(t, !0);
						B((e) => {
							t.disabled = (G(c), I(() => G(c).disabled)), O(n, e);
						}, [() => (N(Q), I(() => Q("download")))]), W("click", t, () => $.downloadSelected()), D(e, t);
					};
					q(s, (e) => {
						G(o), I(() => G(o).downloadRunning) ? e(u) : e(d, -1);
					}), C(n), B((e, t) => {
						i.disabled = (G(o), G(c), I(() => G(o).busy || G(o).analysisRunning || G(o).downloadRunning || G(c).browserOnly || !G(o).outputDirectory)), l(i, "aria-label", e), O(a, t);
					}, [() => (N(Q), I(() => Q("openDownloadFolder"))), () => (G(c), N(Q), G(o), I(() => G(c).browserOnly ? Q("browserDownloadDestination") : G(o).outputDirectory || Q("downloadLocation")))]), W("click", i, () => $.openDirectory()), D(e, n);
				},
				$$slots: { default: !0 }
			}), D(e, n);
		},
		$$slots: { default: !0 }
	}), x(), a();
}
_e(["click"]);
// src/popup/pages/DetailPage.svelte
var Vr = v("<!> <!>", 1), Hr = v("<div class=\"file-name-value\"><div class=\"file-name-editor\"><textarea rows=\"3\" wrap=\"soft\" maxlength=\"200\" spellcheck=\"false\"></textarea> <button type=\"button\" class=\"file-name-clear\"><!></button></div> <span class=\"file-name-hint\"> </span></div>"), Ur = v("<span class=\"format-choice-summary\"> </span>"), Wr = v("<option> </option>"), Gr = v("<select></select>"), Kr = v("<select><option> </option><option> </option><option> </option></select>"), qr = v("<select><option> </option><!></select>"), Jr = v("<!> <!> <!> <!> <!> <!> <!> <!> <!>", 1), Yr = v("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!> <!>", 1);
function Xr(e, t) {
	i(t, !1);
	let n = () => oe($, "$controller", r), [r, a] = g(), o = j(), c = j(), d = j(), f = j(), _ = j(), v = j(), b = s(t, "itemIndex", 8), S = j();
	function w(e) {
		$.setChoice(G(o), { contentKind: e });
	}
	function T(e) {
		let t = e.currentTarget.value.replace(/[\r\n]+/g, " ");
		t !== e.currentTarget.value && (e.currentTarget.value = t), $.setChoice(G(o), { fileName: t });
	}
	function M(e) {
		e.key === "Enter" && !e.isComposing && e.preventDefault();
	}
	function ee() {
		$.setChoice(G(o), { fileName: "" }), G(S)?.focus();
	}
	function te(e) {
		$.setChoice(G(o), { outputFormat: e.currentTarget.value });
	}
	function re(e) {
		$.setChoice(G(o), { thumbnailMode: e.currentTarget.value });
	}
	function ie(e) {
		$.setSubtitle(G(o), e.currentTarget.value);
	}
	function ae(e) {
		let t = e.currentTarget.value;
		$.setChoice(G(o), {
			subtitleMode: t,
			...t === "off" ? {
				subtitleLanguage: "",
				subtitleAutomatic: !1
			} : {}
		});
	}
	function le(e) {
		let t = e.currentTarget.checked;
		$.setChoice(G(o), { chapterMode: t ? "download" : "off" });
	}
	function ue(e) {
		$.setChoice(G(o), { chapterMode: e.currentTarget.value });
	}
	J(() => N(b()), () => {
		Z(o, Number(b()));
	}), J(() => n(), () => {
		Z(c, n());
	}), J(() => (G(c), G(o)), () => {
		Z(d, In(G(c), G(o)));
	}), J(() => G(c), () => {
		Z(f, we(G(c).analysis?.host, "postprocess.thumbnail-mode.v1"));
	}), J(() => G(c), () => {
		Z(_, we(G(c).analysis?.host, "postprocess.subtitle-mode.v1"));
	}), J(() => G(c), () => {
		Z(v, we(G(c).analysis?.host, "postprocess.chapter-mode.v1"));
	}), L(), m(), F(e, {
		name: "detail",
		children: (e, t) => {
			var n = Vr(), r = U(n);
			{
				let e = P(() => (N(Q), I(() => Q("downloadContent"))));
				se(r, {
					get title() {
						return G(e);
					},
					backLink: !0
				});
			}
			var i = V(r, 2), a = (e) => {
				var t = Yr(), n = U(t), r = K(n);
				{
					let e = P(() => (G(d), I(() => [G(d).item.thumbnail].filter(Boolean))));
					Wn(r, {
						get sources() {
							return G(e);
						},
						get siteIcon() {
							return G(c), I(() => G(c).sourceSiteIconUrl);
						}
					});
				}
				var i = V(r, 2), a = K(i), s = H(a, !0), m = V(a), g = H(m, !0);
				C(i), C(n);
				var b = V(n, 2), x = (e) => {
					X(e, {
						inset: !0,
						children: (e, t) => {
							he(e, {
								strong: !0,
								children: (e, t) => {
									var n = Vr(), r = U(n);
									{
										let e = P(() => (G(d), I(() => G(d).choice.contentKind === "video")));
										A(r, {
											get active() {
												return G(e);
											},
											onClick: () => w("video"),
											children: (e, t) => {
												Y();
												var n = R();
												B((e) => O(n, e), [() => (N(Q), I(() => Q("video")))]), D(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									var i = V(r, 2);
									{
										let e = P(() => (G(d), I(() => G(d).choice.contentKind === "audio")));
										A(i, {
											get active() {
												return G(e);
											},
											onClick: () => w("audio"),
											children: (e, t) => {
												Y();
												var n = R();
												B((e) => O(n, e), [() => (N(Q), I(() => Q("audioOnly")))]), D(e, n);
											},
											$$slots: { default: !0 }
										});
									}
									D(e, n);
								},
								$$slots: { default: !0 }
							});
						},
						$$slots: { default: !0 }
					});
				};
				q(b, (e) => {
					G(d), I(() => G(d).contentKinds.length > 1) && e(x);
				});
				var j = V(b, 2);
				z(j, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Jr(), r = U(n);
						{
							let e = (e) => {
								var t = Hr(), n = K(t), r = K(n);
								ce(r), h(r, (e) => Z(S, e), () => G(S));
								var i = V(r, 2);
								Xn(K(i), { name: "close" }), C(i), C(n);
								var a = V(n, 2), s = H(a, !0);
								C(t), B((e, t, n) => {
									l(r, "id", `file-name-${G(o)}`), l(r, "aria-label", e), l(r, "aria-describedby", `file-name-hint-${G(o)}`), p(r, (G(d), I(() => G(d).choice.fileName))), l(i, "aria-label", t), l(i, "aria-controls", `file-name-${G(o)}`), i.disabled = (G(d), I(() => !G(d).choice.fileName)), l(a, "id", `file-name-hint-${G(o)}`), O(s, n);
								}, [
									() => (N(Q), I(() => Q("fileName"))),
									() => (N(Q), I(() => Q("clearFileName"))),
									() => (N(Q), I(() => Q("fileNameBaseHint")))
								]), W("input", r, T), W("keydown", r, M), W("click", i, ee), D(e, t);
							}, t = P(() => (N(Q), I(() => Q("fileName"))));
							fe(r, {
								class: "file-name-option",
								get title() {
									return G(t);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var i = V(r, 2), a = (e) => {
							{
								let t = (e) => {
									var t = Ur(), n = H(t, !0);
									B(() => O(n, (G(d), I(() => G(d).videoSummary)))), D(e, t);
								}, n = P(() => (N(Q), I(() => Q("videoFormat")))), r = P(() => `/item/${G(o)}/format/video/`);
								fe(e, {
									get title() {
										return G(n);
									},
									get link() {
										return G(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						q(i, (e) => {
							G(d), I(() => G(d).choice.contentKind === "video") && e(a);
						});
						var s = V(i, 2), c = (e) => {
							{
								let t = (e) => {
									var t = Ur(), n = H(t, !0);
									B(() => O(n, (G(d), I(() => G(d).audioSummary)))), D(e, t);
								}, n = P(() => (N(Q), I(() => Q("audioFormat")))), r = P(() => `/item/${G(o)}/format/audio/`);
								fe(e, {
									get title() {
										return G(n);
									},
									get link() {
										return G(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						q(s, (e) => {
							G(d), I(() => G(d).choice.contentKind === "audio" || G(d).showAudioFormat) && e(c);
						});
						var m = V(s, 2);
						{
							let e = P(() => (N(Q), I(() => Q("output")))), t = P(() => (N(Q), I(() => ({
								openIn: "page",
								pageTitle: Q("output"),
								searchbar: !1,
								scrollToSelectedItem: !0
							}))));
							fe(m, {
								get title() {
									return G(e);
								},
								smartSelect: !0,
								get smartSelectParams() {
									return G(t);
								},
								children: (e, t) => {
									var n = Gr();
									E(n, 5, () => (G(d), I(() => G(d).outputs)), u, (e, t) => {
										var n = Wr(), r = H(n, !0), i = {};
										B((e) => {
											O(r, e), i !== (i = G(t)) && (n.value = (n.__value = i) ?? "");
										}, [() => (G(t), I(() => G(t).toUpperCase()))]), D(e, n);
									}), C(n);
									var r;
									y(n), B(() => {
										l(n, "name", `output-format-${G(o)}`), r !== (r = (G(d), I(() => G(d).choice.outputFormat))) && (n.value = (n.__value = r) ?? "", Ce(n, r));
									}), W("change", n, te), D(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						var g = V(m, 2), b = (e) => {
							{
								let t = P(() => (N(Q), I(() => Q("thumbnailMode")))), n = P(() => (N(Q), I(() => ({
									openIn: "page",
									pageTitle: Q("thumbnailMode"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								fe(e, {
									get title() {
										return G(t);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return G(n);
									},
									children: (e, t) => {
										var n = Kr(), r = K(n), i = H(r, !0);
										r.value = r.__value = "off";
										var a = V(r), s = H(a, !0);
										a.value = a.__value = "download";
										var c = V(a), u = H(c, !0);
										c.value = c.__value = "embed", C(n);
										var f;
										y(n), B((e, t, r) => {
											l(n, "name", `thumbnail-mode-${G(o)}`), O(i, e), O(s, t), O(u, r), f !== (f = (G(d), I(() => G(d).choice.thumbnailMode))) && (n.value = (n.__value = f) ?? "", Ce(n, f));
										}, [
											() => (N(Q), I(() => Q("thumbnailOff"))),
											() => (N(Q), I(() => Q("thumbnailDownload"))),
											() => (N(Q), I(() => Q("thumbnailEmbed")))
										]), W("change", n, re), D(e, n);
									},
									$$slots: { default: !0 }
								});
							}
						};
						q(g, (e) => {
							G(f) && e(b);
						});
						var x = V(g, 2), w = (e) => {
							var t = Vr(), n = U(t);
							{
								let e = P(() => (N(Q), I(() => Q("subtitles")))), t = P(() => (N(Q), I(() => ({
									openIn: "page",
									pageTitle: Q("subtitles"),
									searchbar: !1,
									scrollToSelectedItem: !0
								}))));
								fe(n, {
									get title() {
										return G(e);
									},
									smartSelect: !0,
									get smartSelectParams() {
										return G(t);
									},
									children: (e, t) => {
										var n = qr(), r = K(n), i = H(r, !0);
										r.value = r.__value = "";
										var a = V(r);
										E(a, 1, () => (G(d), I(() => G(d).subtitles)), u, (e, t) => {
											var n = Wr(), r = H(n), i = {};
											B((e) => {
												O(r, `${G(t), I(() => G(t).label || G(t).language) ?? ""}${e ?? ""}`), i !== (i = (G(t), I(() => G(t).language))) && (n.value = (n.__value = i) ?? "");
											}, [() => (G(t), N(Q), I(() => G(t).automatic ? ` · ${Q("automatic")}` : ""))]), D(e, n);
										}), C(n);
										var s;
										y(n), B((e) => {
											l(n, "name", `subtitle-${G(o)}`), O(i, e), s !== (s = (G(d), I(() => G(d).choice.subtitleLanguage || ""))) && (n.value = (n.__value = s) ?? "", Ce(n, s));
										}, [() => (N(Q), I(() => Q("noSubtitles")))]), W("change", n, ie), D(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							var r = V(n, 2), i = (e) => {
								{
									let t = P(() => (N(Q), I(() => Q("subtitleMode")))), n = P(() => (N(Q), I(() => ({
										openIn: "page",
										pageTitle: Q("subtitleMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									fe(e, {
										get title() {
											return G(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return G(n);
										},
										children: (e, t) => {
											var n = Kr(), r = K(n), i = H(r, !0);
											r.value = r.__value = "off";
											var a = V(r), s = H(a, !0);
											a.value = a.__value = "download";
											var c = V(a), u = H(c, !0);
											c.value = c.__value = "embed", C(n);
											var f;
											y(n), B((e, t, r) => {
												l(n, "name", `subtitle-mode-${G(o)}`), O(i, e), O(s, t), O(u, r), f !== (f = (G(d), I(() => G(d).choice.subtitleMode))) && (n.value = (n.__value = f) ?? "", Ce(n, f));
											}, [
												() => (N(Q), I(() => Q("subtitleOff"))),
												() => (N(Q), I(() => Q("subtitleDownload"))),
												() => (N(Q), I(() => Q("subtitleEmbed")))
											]), W("change", n, ae), D(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							q(r, (e) => {
								G(_), G(d), I(() => G(_) && G(d).choice.subtitleLanguage) && e(i);
							}), D(e, t);
						};
						q(x, (e) => {
							G(d), I(() => G(d).choice.contentKind === "video" && G(d).subtitles.length > 0) && e(w);
						});
						var A = V(x, 2);
						{
							let e = (e) => {
								var t = Ur(), n = H(t, !0);
								B(() => O(n, (G(d), I(() => G(d).timeRangeSummary)))), D(e, t);
							}, t = P(() => (N(Q), I(() => Q("downloadRange")))), n = P(() => `/item/${G(o)}/time-range/`);
							fe(A, {
								get title() {
									return G(t);
								},
								get link() {
									return G(n);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						var j = V(A, 2), F = (e) => {
							{
								let t = (e) => {
									var t = Ur(), n = H(t, !0);
									B(() => O(n, (G(d), I(() => G(d).chapterRangeSummary)))), D(e, t);
								}, n = P(() => (N(Q), I(() => Q("chapterRange")))), r = P(() => `/item/${G(o)}/chapter-range/`);
								fe(e, {
									get title() {
										return G(n);
									},
									get link() {
										return G(r);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						q(j, (e) => {
							G(d), I(() => G(d).item.chapters?.length) && e(F);
						});
						var L = V(j, 2), R = (e) => {
							var t = k(), n = U(t), r = (e) => {
								{
									let t = P(() => (N(Q), I(() => Q("chapterMode")))), n = P(() => (N(Q), I(() => ({
										openIn: "page",
										pageTitle: Q("chapterMode"),
										searchbar: !1,
										scrollToSelectedItem: !0
									}))));
									fe(e, {
										get title() {
											return G(t);
										},
										smartSelect: !0,
										get smartSelectParams() {
											return G(n);
										},
										children: (e, t) => {
											var n = Kr(), r = K(n), i = H(r, !0);
											r.value = r.__value = "off";
											var a = V(r), s = H(a, !0);
											a.value = a.__value = "download";
											var c = V(a), u = H(c, !0);
											c.value = c.__value = "embed", C(n);
											var f;
											y(n), B((e, t, r) => {
												l(n, "name", `chapter-mode-${G(o)}`), O(i, e), O(s, t), O(u, r), f !== (f = (G(d), I(() => G(d).choice.chapterMode))) && (n.value = (n.__value = f) ?? "", Ce(n, f));
											}, [
												() => (N(Q), I(() => Q("chapterOff"))),
												() => (N(Q), I(() => Q("chapterDownload"))),
												() => (N(Q), I(() => Q("chapterEmbed")))
											]), W("change", n, ue), D(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							}, i = (e) => {
								{
									let t = (e) => {
										{
											let t = P(() => (G(d), I(() => G(d).choice.chapters === "split")));
											ne(e, {
												get checked() {
													return G(t);
												},
												onChange: le
											});
										}
									}, n = P(() => (N(Q), I(() => Q("chapters"))));
									fe(e, {
										get title() {
											return G(n);
										},
										after: t,
										$$slots: { after: !0 }
									});
								}
							};
							q(n, (e) => {
								G(v) ? e(r) : e(i, -1);
							}), D(e, t);
						};
						q(L, (e) => {
							G(d), I(() => G(d).item.chapterCount > 0) && e(R);
						}), D(e, n);
					},
					$$slots: { default: !0 }
				}), B((e) => {
					O(s, (G(d), I(() => G(d).item.title || G(d).item.url))), O(g, e);
				}, [() => (N(kn), G(d), I(() => kn(G(d).item.duration)))]), D(e, t);
			}, s = (e) => {
				z(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = P(() => (N(Q), I(() => Q("noFormats"))));
							fe(e, { get title() {
								return G(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				G(d), I(() => G(d)?.choice.contentKind) ? e(a) : e(s, -1);
			}), D(e, n);
		},
		$$slots: { default: !0 }
	}), x(), a();
}
_e([
	"input",
	"keydown",
	"click",
	"change"
]);
// src/popup/pages/GalleryDetailPage.svelte
var Zr = v("<span class=\"format-choice-summary\"> </span>"), Qr = v("<!> <!>", 1), $r = v("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!>", 1);
function ei(e, t) {
	i(t, !1);
	let n = () => oe($, "$controller", r), [r, a] = g(), o = j(), c = j(), l = j(), u = j(), d = j(), f = s(t, "galleryIndex", 8);
	J(() => N(f()), () => {
		Z(o, Number(f()));
	}), J(() => n(), () => {
		Z(c, n());
	}), J(() => G(c), () => {
		Z(l, Ae(G(c).analysisByBackend.g?.items || [], G(c).sourceUrl));
	}), J(() => (G(l), G(o)), () => {
		Z(u, G(l)[G(o)]);
	}), J(() => (G(u), G(c)), () => {
		Z(d, G(u) ? $.galleryModeForGroup(G(u), G(c)) : "browser-files");
	}), L(), m(), F(e, {
		name: "gallery-detail",
		children: (e, t) => {
			var n = Qr(), r = U(n);
			{
				let e = P(() => (N(Q), I(() => Q("downloadContent"))));
				se(r, {
					get title() {
						return G(e);
					},
					backLink: !0
				});
			}
			var i = V(r, 2), a = (e) => {
				var t = $r(), n = U(t), r = K(n);
				{
					let e = P(() => (G(u), I(() => [G(u).thumbnail].filter(Boolean))));
					Wn(r, {
						get sources() {
							return G(e);
						},
						get siteIcon() {
							return G(c), I(() => G(c).sourceSiteIconUrl);
						}
					});
				}
				var i = V(r, 2), a = K(i), s = H(a, !0), l = V(a), f = H(l, !0);
				C(i), C(n);
				var p = V(n, 2);
				z(p, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Qr(), r = U(n), i = (e) => {
							{
								let t = (e) => {
									var t = Zr(), n = H(t, !0);
									B((e) => O(n, e), [() => (N(Oe), N(Me), G(u), G(c), I(() => Oe(Me(G(u), G(c)))))]), D(e, t);
								}, n = P(() => (N(Q), I(() => Q("downloadRange")))), r = P(() => `/gallery/${G(o)}/range/`), i = P(() => (G(c), I(() => G(c).busy || G(c).downloadRunning || G(c).analysisRunning)));
								fe(e, {
									get title() {
										return G(n);
									},
									get link() {
										return G(r);
									},
									get disabled() {
										return G(i);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						q(r, (e) => {
							G(u), I(() => G(u).sourceScope === "timeline") && e(i);
						});
						var a = V(r, 2);
						{
							let e = (e) => {
								var t = Zr(), n = H(t, !0);
								B((e) => O(n, e), [() => (N(Q), N(st), G(d), I(() => Q(st(G(d)))))]), D(e, t);
							}, t = P(() => (N(Q), I(() => Q("galleryDownloadMode")))), n = P(() => `/gallery/${G(o)}/format/`), r = P(() => (G(c), I(() => G(c).busy || G(c).downloadRunning || G(c).analysisRunning)));
							fe(a, {
								get title() {
									return G(t);
								},
								get link() {
									return G(n);
								},
								get disabled() {
									return G(r);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						D(e, n);
					},
					$$slots: { default: !0 }
				}), B((e) => {
					O(s, (G(u), I(() => G(u).title || G(u).sourcePageUrl))), O(f, e);
				}, [() => (G(u), N(Q), I(() => [G(u).date, Q("galleryMediaCount", { count: G(u).media.length })].filter(Boolean).join(" · ")))]), D(e, t);
			}, s = (e) => {
				z(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = P(() => (N(Q), I(() => Q("noFormats"))));
							fe(e, { get title() {
								return G(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				G(u) ? e(a) : e(s, -1);
			}), D(e, n);
		},
		$$slots: { default: !0 }
	}), x(), a();
}
// src/popup/pages/GalleryFormatPage.svelte
var ti = v("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <span> </span>", 1), ni = v("<div class=\"gallery-format-choices\" role=\"radiogroup\"></div>"), ri = v("<!> <!>", 1);
function ii(e, t) {
	i(t, !1);
	let n = () => oe($, "$controller", r), [r, a] = g(), o = j(), c = j(), f = j(), h = j(), v = s(t, "galleryIndex", 8);
	J(() => N(v()), () => {
		Z(o, Number(v()));
	}), J(() => n(), () => {
		Z(c, n());
	}), J(() => (G(c), G(o)), () => {
		Z(f, Ae(G(c).analysisByBackend.g?.items || [], G(c).sourceUrl)[G(o)]);
	}), J(() => (G(f), G(c)), () => {
		Z(h, G(f) ? $.galleryModeForGroup(G(f), G(c)) : "");
	}), L(), m(), F(e, {
		name: "gallery-format",
		children: (e, t) => {
			var n = ri(), r = U(n);
			{
				let e = P(() => (N(Q), I(() => Q("galleryDownloadMode"))));
				se(r, {
					get title() {
						return G(e);
					},
					backLink: !0
				});
			}
			var i = V(r, 2), a = (e) => {
				var t = ni();
				E(t, 5, () => at, u, (e, t) => {
					{
						let n = P(() => `gallery-format-row${G(h) === G(t) ? " selected" : ""}`), r = P(() => G(h) === G(t));
						re(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return G(n);
							},
							role: "radio",
							get "aria-checked"() {
								return G(r);
							},
							onClick: () => $.setGalleryDownloadMode(G(t), G(f).key),
							children: (e, n) => {
								var r = ti(), i = U(r), a = K(i);
								_(a), C(i);
								var s = V(i, 2), c = H(s, !0);
								B((e) => {
									l(a, "name", `gallery-format-${G(o)}`), p(a, G(t)), d(a, G(h) === G(t)), O(c, e);
								}, [() => (N(Q), N(st), G(t), I(() => Q(st(G(t)))))]), D(e, r);
							},
							$$slots: { default: !0 }
						});
					}
				}), C(t), B((e) => l(t, "aria-label", e), [() => (N(Q), I(() => Q("galleryDownloadMode")))]), D(e, t);
			}, s = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						Y();
						var n = R();
						B((e) => O(n, e), [() => (N(Q), I(() => Q("noFormats")))]), D(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				G(f) ? e(a) : e(s, -1);
			}), D(e, n);
		},
		$$slots: { default: !0 }
	}), x(), a();
}
// src/popup/pages/GalleryRangePage.svelte
var ai = v("<option> </option><option> </option><option> </option><option> </option>", 1), oi = v("<!> <!>", 1), si = v("<div class=\"range-actions\"><!></div>"), ci = v("<!> <!> <!> <!>", 1);
function li(e, t) {
	i(t, !1);
	let n = () => oe($, "$controller", r), [r, a] = g(), o = j(), c = j(), l = j(), d = j(), f = s(t, "galleryIndex", 8), p = j(!1), h = j("posts"), _ = j(10), v = j(7), y = j("");
	function b(e) {
		try {
			return Te(e), !0;
		} catch {
			return !1;
		}
	}
	J(() => n(), () => {
		Z(o, n());
	}), J(() => (G(o), N(f())), () => {
		Z(c, Ae(G(o).analysisByBackend.g?.items || [], G(o).sourceUrl)[Number(f())]);
	}), J(() => (G(c), G(p), G(o)), () => {
		if (G(c) && !G(p)) {
			let e = Me(G(c), G(o));
			Z(h, e.kind), Z(_, e.count || 10), Z(v, e.days || 7), Z(y, e.date || ""), Z(p, !0);
		}
	}), J(() => (G(h), G(_), G(v), G(y)), () => {
		Z(l, G(h) === "posts" ? {
			kind: G(h),
			count: Number(G(_))
		} : G(h) === "recent" ? {
			kind: G(h),
			days: Number(G(v))
		} : G(h) === "since" ? {
			kind: G(h),
			date: G(y)
		} : { kind: G(h) });
	}), J(() => G(l), () => {
		Z(d, b(G(l)));
	}), L(), m(), F(e, {
		name: "gallery-range",
		children: (e, t) => {
			var n = oi(), r = U(n);
			{
				let e = P(() => (N(Q), I(() => Q("downloadRange"))));
				se(r, {
					get title() {
						return G(e);
					},
					backLink: !0
				});
			}
			var i = V(r, 2), a = (e) => {
				var t = ci(), n = U(t);
				z(n, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = oi(), r = U(n);
						{
							let e = P(() => (N(Q), I(() => Q("timelineRangeMethod"))));
							le(r, {
								get label() {
									return G(e);
								},
								type: "select",
								get value() {
									return G(h);
								},
								onChange: (e) => Z(h, e.currentTarget.value),
								children: (e, t) => {
									var n = ai(), r = U(n), i = H(r, !0);
									r.value = r.__value = "posts";
									var a = V(r), o = H(a, !0);
									a.value = a.__value = "recent";
									var s = V(a), c = H(s, !0);
									s.value = s.__value = "since";
									var l = V(s), u = H(l, !0);
									l.value = l.__value = "all", B((e, t, n, r) => {
										O(i, e), O(o, t), O(c, n), O(u, r);
									}, [
										() => (N(Q), I(() => Q("rangePosts"))),
										() => (N(Q), I(() => Q("rangeTime"))),
										() => (N(Q), I(() => Q("rangeSinceChoice"))),
										() => (N(Q), I(() => Q("rangeAll")))
									]), D(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						var i = V(r, 2), a = (e) => {
							{
								let t = P(() => (N(Q), I(() => Q("rangeCount"))));
								le(e, {
									get label() {
										return G(t);
									},
									type: "number",
									min: "1",
									step: "1",
									get value() {
										return G(_);
									},
									onInput: (e) => Z(_, e.currentTarget.value)
								});
							}
						}, o = (e) => {
							{
								let t = P(() => (N(Q), I(() => Q("rangeDays"))));
								le(e, {
									get label() {
										return G(t);
									},
									type: "number",
									min: "1",
									max: "36500",
									step: "1",
									get value() {
										return G(v);
									},
									onInput: (e) => Z(v, e.currentTarget.value)
								});
							}
						}, s = (e) => {
							{
								let t = P(() => (N(Q), I(() => Q("rangeDate"))));
								le(e, {
									get label() {
										return G(t);
									},
									type: "date",
									get value() {
										return G(y);
									},
									onInput: (e) => Z(y, e.currentTarget.value)
								});
							}
						};
						q(i, (e) => {
							G(h) === "posts" ? e(a) : G(h) === "recent" ? e(o, 1) : G(h) === "since" && e(s, 2);
						}), D(e, n);
					},
					$$slots: { default: !0 }
				});
				var r = V(n, 2), i = (e) => {
					X(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = k(), r = U(n);
							E(r, 0, () => [
								10,
								50,
								100
							], u, (e, t) => {
								{
									let n = P(() => (G(_), I(() => Number(G(_)) === t ? "button button-active" : "button button-outline")));
									re(e, {
										get class() {
											return G(n);
										},
										onClick: () => Z(_, t),
										children: (e, n) => {
											Y();
											var r = R();
											B((e) => O(r, e), [() => (N(Q), I(() => Q("rangeLatest", { count: t })))]), D(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), D(e, n);
						},
						$$slots: { default: !0 }
					});
				}, a = (e) => {
					X(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = k(), r = U(n);
							E(r, 0, () => [
								1,
								7,
								30
							], u, (e, t) => {
								{
									let n = P(() => (G(v), I(() => Number(G(v)) === t ? "button button-active" : "button button-outline")));
									re(e, {
										get class() {
											return G(n);
										},
										onClick: () => Z(v, t),
										children: (e, n) => {
											Y();
											var r = R();
											B((e) => O(r, e), [() => (N(Q), I(() => Q("rangeRecentDays", { days: t })))]), D(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), D(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				q(r, (e) => {
					G(h) === "posts" ? e(i) : G(h) === "recent" && e(a, 1);
				});
				var o = V(r, 2), s = (e) => {
					X(e, {
						class: "range-error",
						children: (e, t) => {
							Y();
							var n = R();
							B((e) => O(n, e), [() => (N(Q), I(() => Q("rangeInvalid")))]), D(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				q(o, (e) => {
					G(d) || e(s);
				});
				var f = V(o, 2);
				de(f, {
					bottom: !0,
					class: "range-toolbar",
					children: (e, t) => {
						var n = si(), r = K(n);
						{
							let e = P(() => !G(d) || void 0);
							re(r, {
								back: !0,
								href: "#",
								class: "button button-fill",
								get disabled() {
									return G(e);
								},
								onClick: () => G(d) && $.setGalleryRange(G(c).key, G(l)),
								children: (e, t) => {
									Y();
									var n = R();
									B((e) => O(n, e), [() => (N(Q), I(() => Q("confirm")))]), D(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						C(n), D(e, n);
					},
					$$slots: { default: !0 }
				}), D(e, t);
			};
			q(i, (e) => {
				G(c), I(() => G(c)?.sourceScope === "timeline") && e(a);
			}), D(e, n);
		},
		$$slots: { default: !0 }
	}), x(), a();
}
// src/popup/format-picker-filters.js
var ui = {
	resolution: {
		label: "resolution",
		value: (e) => e.resolution?.trim(),
		number: pi
	},
	fps: {
		label: "fps",
		value: (e) => fi(e.fps),
		number: Number,
		display: (e) => `${e}fps`
	},
	videoCodec: {
		label: "codec",
		value: (e) => Dn(e.codec)
	},
	dynamicRange: {
		label: "formatDynamicRange",
		value: (e) => e.dynamicRange?.trim()
	},
	language: {
		label: "language",
		value: (e) => e.language?.trim()
	},
	sampleRate: {
		label: "sampleRate",
		value: (e) => fi(e.sampleRate),
		number: Number,
		display: On
	},
	audioCodec: {
		label: "codec",
		value: (e) => Dn(e.audioCodec || e.codec)
	}
}, di = {
	video: [
		"resolution",
		"fps",
		"videoCodec",
		"dynamicRange"
	],
	audio: [
		"language",
		"sampleRate",
		"audioCodec"
	]
};
function fi(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? String(t) : "";
}
function pi(e) {
	let t = e.split(/x|×/i).map(Number);
	return t.length === 2 ? t[0] * t[1] : NaN;
}
function mi(e, t) {
	return ui[t].value(e) || "";
}
function hi(e, t) {
	return e ? Object.fromEntries(t.map((t) => [t, mi(e, t)])) : {};
}
function gi(e, t, n) {
	return Object.entries(t).every(([t, r]) => t === n || !r || mi(e, t) === r);
}
function _i(e, t, n) {
	return t.map((t) => {
		let { label: r, display: i } = ui[t], a = [...new Set(e.map((e) => mi(e, t)).filter(Boolean))], o = new Set(e.filter((e) => gi(e, n, t)).map((e) => mi(e, t)));
		return {
			key: t,
			label: r,
			selected: n[t],
			values: a.map((e) => ({
				value: e,
				text: i?.(e) || e,
				compatible: o.has(e)
			}))
		};
	});
}
function vi(e, t, n, r) {
	return t.reduce((t, i) => {
		let a = r[i], o = mi(e, i);
		if (i === n || !a || !o) return t;
		if (a === o) return t + 1e4;
		let s = ui[i].number, c = s ? Math.abs(s(a) - s(o)) : NaN;
		return t + (Number.isFinite(c) ? 5e3 - c : 0);
	}, 0);
}
function yi(e, t, n, r, i) {
	let a = n[r] === i, o = {
		...n,
		[r]: a ? "" : i
	}, s = e.filter((e) => gi(e, o));
	if (s.length || a) return {
		filters: !a && s.length === 1 ? hi(s[0], t) : o,
		format: s[0]
	};
	let c, l = -1e400;
	for (let a of e) {
		if (mi(a, r) !== i) continue;
		let e = vi(a, t, r, n);
		e >= l && (c = a, l = e);
	}
	return {
		filters: c ? hi(c, t) : o,
		format: c
	};
}
// src/popup/components/FormatFilters.svelte
var bi = v("<button type=\"button\"> </button>"), xi = v("<span class=\"unavailable svelte-19xgdn9\">—</span>"), Si = v("<section class=\"svelte-19xgdn9\"><div class=\"filter-label svelte-19xgdn9\"> </div> <!></section>"), Ci = v("<span aria-hidden=\"true\"></span>"), wi = v("<div class=\"filter-columns svelte-19xgdn9\"><!> <!></div>");
function Ti(e, t) {
	i(t, !1);
	let r = j(), a = j(), o = j(), c = j(), u = j(), d = s(t, "formats", 8), f = s(t, "audio", 8), p = s(t, "selectedId", 8), h = s(t, "candidate", 12), g = j();
	function _(e, t) {
		Z(g, yi(d(), G(r), G(o), e, t));
	}
	J(() => N(f()), () => {
		Z(r, di[f() ? "audio" : "video"]);
	}), J(() => (N(d()), N(p())), () => {
		Z(a, d().find((e) => String(e.id) === p()) || d()[0]);
	}), J(() => (G(g), N(d()), G(a)), () => {
		h(G(g) && d().includes(G(g).format) ? G(g).format : G(a));
	}), J(() => (G(g), N(d()), G(a), G(r)), () => {
		Z(o, G(g) && d().includes(G(g).format) ? G(g).filters : hi(G(a), G(r)));
	}), J(() => (N(d()), G(r), G(o)), () => {
		Z(c, _i(d(), G(r), G(o)));
	}), J(() => G(c), () => {
		Z(u, G(c).slice(0, -1).flatMap((e, t) => {
			let n = G(c)[t + 1], r = e.values.findIndex((t) => t.value === e.selected), i = n.values.findIndex((e) => e.value === n.selected);
			return r < 0 || i < 0 ? [] : [{
				from: e.key,
				to: n.key,
				rises: r > i
			}];
		}));
	}), L(), m();
	var v = wi(), y = K(v);
	E(y, 1, () => G(c), (e) => e.key, (e, t) => {
		var r = Si(), i = K(r), a = H(i, !0), o = V(i, 2);
		E(o, 1, () => (G(t), I(() => G(t).values)), (e) => e.value, (e, r) => {
			let i = P(() => (G(t), G(r), I(() => G(t).selected === G(r).value)));
			var a = bi();
			let o, s;
			var c = H(a, !0);
			B(() => {
				o = T(a, 1, "button svelte-19xgdn9", null, o, {
					"button-active": G(i),
					incompatible: !G(r).compatible
				}), l(a, "aria-pressed", G(i)), s = n(a, "", s, { "anchor-name": (N(G(i)), G(t), I(() => G(i) ? `--format-${G(t).key}` : "none")) }), O(c, (G(r), I(() => G(r).text)));
			}), W("click", a, () => _(G(t).key, G(r).value)), D(e, a);
		}, (e) => {
			var t = xi();
			B((e) => l(t, "title", e), [() => (N(Q), I(() => Q("formatMetadataUnavailable")))]), D(e, t);
		}), C(r), B((e) => {
			l(r, "aria-labelledby", (G(t), I(() => `format-stage-${G(t).key}`))), l(i, "id", (G(t), I(() => `format-stage-${G(t).key}`))), O(a, e);
		}, [() => (N(Q), G(t), I(() => Q(G(t).label)))]), D(e, r);
	});
	var b = V(y, 2);
	E(b, 1, () => G(u), ({ from: e, to: t, rises: n }) => e, (e, t) => {
		let r = () => G(t).from, i = () => G(t).to, a = () => G(t).rises;
		var o = Ci();
		let s, c;
		B(() => {
			s = T(o, 1, "connector svelte-19xgdn9", null, s, { rises: a() }), c = n(o, "", c, {
				"--from": `--format-${r()}`,
				"--to": `--format-${i()}`
			});
		}), D(e, o);
	}), C(v), D(e, v), x();
}
_e(["click"]);
// src/popup/pages/FormatPage.svelte
var Ei = v("<div class=\"format-view-modes svelte-s2plk5\"><button type=\"button\"> </button> <button type=\"button\"> </button></div> <span class=\"format-candidate-size svelte-s2plk5\" role=\"status\"> </span> <!>", 1), Di = v("<span> </span>"), Oi = v("<div class=\"format-picker-actions svelte-s2plk5\" role=\"group\"><!> <!></div>"), ki = v("<span> </span> <span> </span> <span> </span> <span> </span> <span> </span>", 1), Ai = v("<span class=\"format-cell\"> </span>"), ji = v("<label><span class=\"radio-cell\"><input type=\"radio\"/></span> <!></label>"), Mi = v("<div role=\"radiogroup\"><div class=\"format-header\" role=\"row\"><span aria-hidden=\"true\"></span> <!></div> <!></div>"), Ni = v("<!> <!>", 1);
function Pi(e, t) {
	i(t, !1);
	let n = () => oe($, "$controller", r), [r, a] = g(), o = j(), c = j(), f = j(), h = j(), v = j(), y = j(), b = j(), w = j(), k = j(), A = j(), M = s(t, "itemIndex", 8), ee = s(t, "formatKind", 8), te = "formatPickerViewMode", z = j("filter"), ne = !1, ie = j(""), ae = j();
	S(() => {
		chrome.storage.local.get(te).then((e) => {
			!ne && e[te] === "table" && Z(z, "table");
		}).catch(console.warn);
	});
	function ce(e) {
		e !== G(z) && (G(z) === "filter" && G(ae) && Z(ie, String(G(ae).id)), ne = !0, Z(z, e), chrome.storage.local.set({ [te]: e }).catch(console.warn));
	}
	function le(e) {
		if (G(c)) return [
			String(e.language || "").trim() || "—",
			On(e.sampleRate) || "—",
			Dn(e.audioCodec || e.codec) || "—",
			An(e.bitrate) || "—",
			jn(e.filesize, e.filesizeApproximate) || "—"
		];
		let t = [Dn(e.codec), e.kind === "muxed" ? Dn(e.audioCodec) : ""].filter(Boolean).join(" + ");
		return [
			e.resolution || "—",
			e.dynamicRange || "—",
			e.fps ? `${e.fps}fps` : "—",
			t || "—",
			jn(e.filesize, e.filesizeApproximate) || "—"
		];
	}
	function ue(e) {
		$.setChoice(G(o), { [G(c) ? "audioFormat" : "videoFormat"]: String(e) });
	}
	J(() => N(M()), () => {
		Z(o, Number(M()));
	}), J(() => N(ee()), () => {
		Z(c, ee() === "audio");
	}), J(() => n(), () => {
		Z(f, n());
	}), J(() => (G(f), G(o)), () => {
		Z(h, In(G(f), G(o)));
	}), J(() => (G(h), G(c)), () => {
		Z(v, G(h) ? G(c) ? G(h).audioFormats : G(h).videoFormats : []);
	}), J(() => (G(h), G(c)), () => {
		Z(y, G(h) ? String(G(c) ? G(h).choice.audioFormat || "" : G(h).choice.videoFormat || "") : "");
	}), J(() => (G(v), G(ie), G(y)), () => {
		Z(b, G(v).find((e) => String(e.id) === (G(ie) || G(y))) || G(v)[0]);
	}), J(() => (G(z), G(v), G(ae), G(b)), () => {
		Z(w, G(z) === "filter" && G(v).includes(G(ae)) ? G(ae) : G(b));
	}), J(() => G(w), () => {
		Z(k, jn(G(w)?.filesize, G(w)?.filesizeApproximate));
	}), J(() => G(c), () => {
		Z(A, Q(G(c) ? "audioFormat" : "videoFormat"));
	}), L(), m(), F(e, {
		name: "format-grid",
		children: (e, t) => {
			var n = Ni(), r = U(n);
			se(r, {
				children: (e, t) => {
					var n = Oi(), r = K(n);
					re(r, {
						href: "#",
						back: !0,
						noLinkClass: !0,
						class: "button format-dialog-action",
						children: (e, t) => {
							Y();
							var n = R();
							B((e) => O(n, e), [() => (N(Q), I(() => Q("back")))]), D(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = V(r, 2), a = (e) => {
						var t = Ei(), n = U(t), r = K(n);
						let i;
						var a = H(r, !0), o = V(r, 2);
						let s;
						var c = H(o, !0);
						C(n);
						var u = V(n, 2), d = H(u), f = V(u, 2);
						re(f, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							class: "button format-dialog-action",
							onClick: () => ue(G(w).id),
							children: (e, t) => {
								Y();
								var n = R();
								B((e) => O(n, e), [() => (N(Q), I(() => Q("confirm")))]), D(e, n);
							},
							$$slots: { default: !0 }
						}), B((e, t, n) => {
							i = T(r, 1, "button svelte-s2plk5", null, i, { "button-active": G(z) === "filter" }), l(r, "aria-pressed", G(z) === "filter"), O(a, e), s = T(o, 1, "button svelte-s2plk5", null, s, { "button-active": G(z) === "table" }), l(o, "aria-pressed", G(z) === "table"), O(c, t), O(d, `${n ?? ""} ${(G(k) || "—") ?? ""}`);
						}, [
							() => (N(Q), I(() => Q("formatPickerFilter"))),
							() => (N(Q), I(() => Q("formatPickerTable"))),
							() => (N(Q), I(() => Q("size")))
						]), W("click", r, () => ce("filter")), W("click", o, () => ce("table")), D(e, t);
					}, o = (e) => {
						var t = Di(), n = H(t, !0);
						B(() => O(n, G(A))), D(e, t);
					};
					q(i, (e) => {
						G(v), I(() => G(v).length) ? e(a) : e(o, -1);
					}), C(n), B(() => l(n, "aria-label", G(A))), D(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = V(r, 2), a = (e) => {
				{
					let t = P(() => (G(b), I(() => String(G(b).id))));
					Ti(e, {
						get formats() {
							return G(v);
						},
						get audio() {
							return G(c);
						},
						get selectedId() {
							return G(t);
						},
						get candidate() {
							return G(ae);
						},
						set candidate(e) {
							Z(ae, e);
						},
						$$legacy: !0
					});
				}
			}, s = (e) => {
				var t = Mi();
				let n;
				var r = K(t), i = V(K(r), 2), a = (e) => {
					var t = ki(), n = U(t), r = H(n, !0), i = V(n, 2), a = H(i, !0), o = V(i, 2), s = H(o, !0), c = V(o, 2), l = H(c, !0), u = V(c, 2), d = H(u, !0);
					B((e, t, n, i, o) => {
						O(r, e), O(a, t), O(s, n), O(l, i), O(d, o);
					}, [
						() => (N(Q), I(() => Q("language"))),
						() => (N(Q), I(() => Q("sampleRate"))),
						() => (N(Q), I(() => Q("codec"))),
						() => (N(Q), I(() => Q("bitrate"))),
						() => (N(Q), I(() => Q("size")))
					]), D(e, t);
				}, s = (e) => {
					var t = ki(), n = U(t), r = H(n, !0), i = V(n, 2), a = H(i, !0), o = V(i, 2), s = H(o, !0), c = V(o, 2), l = H(c, !0), u = V(c, 2), d = H(u, !0);
					B((e, t, n, i, o) => {
						O(r, e), O(a, t), O(s, n), O(l, i), O(d, o);
					}, [
						() => (N(Q), I(() => Q("resolution"))),
						() => (N(Q), I(() => Q("formatDynamicRange"))),
						() => (N(Q), I(() => Q("fps"))),
						() => (N(Q), I(() => Q("codec"))),
						() => (N(Q), I(() => Q("size")))
					]), D(e, t);
				};
				q(i, (e) => {
					G(c) ? e(a) : e(s, -1);
				}), C(r);
				var f = V(r, 2);
				E(f, 1, () => G(v), u, (e, t) => {
					let n = P(() => (G(t), I(() => String(G(t).id)))), r = P(() => (G(t), I(() => le(G(t)))));
					var i = ji();
					let a;
					var s = K(i), c = K(s);
					_(c), C(s);
					var f = V(s, 2);
					E(f, 1, () => G(r), u, (e, t) => {
						var n = Ai(), r = H(n, !0);
						B(() => O(r, G(t))), D(e, n);
					}), C(i), B(() => {
						a = T(i, 1, "format-row svelte-s2plk5", null, a, { selected: G(t) === G(b) }), l(c, "name", `${ee()}-format-${G(o)}`), p(c, G(n)), d(c, G(t) === G(b));
					}), W("change", c, () => {
						Z(ie, G(n));
					}), D(e, i);
				}), C(t), B(() => {
					n = T(t, 1, "format-grid svelte-s2plk5", null, n, {
						"audio-grid": G(c),
						"video-grid": !G(c)
					}), l(t, "aria-label", G(A));
				}), D(e, t);
			}, f = (e) => {
				X(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						Y();
						var n = R();
						B((e) => O(n, e), [() => (N(Q), I(() => Q("noFormats")))]), D(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(i, (e) => {
				G(v), G(z), I(() => G(v).length && G(z) === "filter") ? e(a) : (G(v), I(() => G(v).length) ? e(s, 1) : e(f, -1));
			}), D(e, n);
		},
		$$slots: { default: !0 }
	}), x(), a();
}
_e(["click", "change"]);
// src/popup/pages/TimeRangePage.svelte
var Fi = v("<!> <!>", 1), Ii = v("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), Li = v("<div class=\"range-actions\"><!> <!></div>"), Ri = v("<!> <!> <!> <!> <!>", 1);
function zi(e, t) {
	i(t, !1);
	let n = () => oe($, "$controller", r), [r, a] = g(), o = j(), c = j(), l = j(), u = j(), d = j(), f = j(), p = j(), h = j(), _ = s(t, "itemIndex", 8), v = j(!1), y = j("00:00:00"), b = j("");
	function S(e) {
		Z(y, e.currentTarget.value);
	}
	function w(e) {
		Z(b, e.currentTarget.value);
	}
	function T() {
		G(h) && $.setChoice(G(o), {
			rangeStartSeconds: G(u),
			rangeEndSeconds: G(d),
			chapterIndices: [],
			chapterMode: "off",
			chapters: "full"
		});
	}
	function E() {
		$.setChoice(G(o), {
			rangeStartSeconds: null,
			rangeEndSeconds: null
		});
	}
	J(() => N(_()), () => {
		Z(o, Number(_()));
	}), J(() => n(), () => {
		Z(c, n());
	}), J(() => (G(c), G(o)), () => {
		Z(l, In(G(c), G(o)));
	}), J(() => (G(l), G(v), _t), () => {
		if (G(l) && !G(v)) {
			Z(y, vt(G(l).timeRange?.startSeconds || 0));
			let e = _t(G(l).item.duration);
			Z(b, G(l).timeRange ? vt(G(l).timeRange.endSeconds) : e === null ? "" : vt(e)), Z(v, !0);
		}
	}), J(() => G(y), () => {
		Z(u, _t(G(y)));
	}), J(() => G(b), () => {
		Z(d, _t(G(b)));
	}), J(() => G(l), () => {
		Z(f, _t(G(l)?.item.duration));
	}), J(() => (G(u), G(d), G(f)), () => {
		Z(p, G(u) === null || G(d) === null ? "timeRangeInvalid" : G(d) <= G(u) ? "timeRangeOrderInvalid" : G(f) !== null && G(d) > G(f) ? "timeRangeBeyondDuration" : "");
	}), J(() => G(p), () => {
		Z(h, !G(p));
	}), L(), m(), F(e, {
		name: "time-range",
		children: (e, t) => {
			var n = Ri(), r = U(n);
			{
				let e = P(() => (N(Q), I(() => Q("downloadRange"))));
				se(r, {
					get title() {
						return G(e);
					},
					backLink: !0
				});
			}
			var i = V(r, 2);
			X(i, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					Y();
					var n = R();
					B((e) => O(n, e), [() => (N(Q), I(() => Q("timeRangeHint")))]), D(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = V(i, 2);
			z(a, {
				strong: !0,
				inset: !0,
				class: "option-list",
				children: (e, t) => {
					var n = Fi(), r = U(n);
					{
						let e = P(() => (N(Q), I(() => Q("rangeStart"))));
						le(r, {
							get label() {
								return G(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return G(y);
							},
							placeholder: "00:00:00",
							onInput: S
						});
					}
					var i = V(r, 2);
					{
						let e = P(() => (N(Q), I(() => Q("rangeEnd"))));
						le(i, {
							get label() {
								return G(e);
							},
							type: "text",
							inputmode: "numeric",
							get value() {
								return G(b);
							},
							placeholder: "00:00:00",
							onInput: w
						});
					}
					D(e, n);
				},
				$$slots: { default: !0 }
			});
			var o = V(a, 2), s = (e) => {
				X(e, {
					inset: !0,
					class: "range-error",
					children: (e, t) => {
						Y();
						var n = R();
						B((e) => O(n, e), [() => (N(Q), G(p), I(() => Q(G(p))))]), D(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			q(o, (e) => {
				G(p) && e(s);
			});
			var c = V(o, 2);
			de(c, {
				bottom: !0,
				class: "range-toolbar",
				children: (e, t) => {
					var n = Li(), r = K(n);
					re(r, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: E,
						children: (e, t) => {
							Y();
							var n = R();
							B((e) => O(n, e), [() => (N(Q), I(() => Q("fullVideo")))]), D(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = V(r, 2), a = (e) => {
						re(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: T,
							children: (e, t) => {
								Y();
								var n = R();
								B((e) => O(n, e), [() => (N(Q), I(() => Q("confirm")))]), D(e, n);
							},
							$$slots: { default: !0 }
						});
					}, o = (e) => {
						var t = Ii(), n = H(t, !0);
						B((e) => O(n, e), [() => (N(Q), I(() => Q("confirm")))]), D(e, t);
					};
					q(i, (e) => {
						G(h) ? e(a) : e(o, -1);
					}), C(n), D(e, n);
				},
				$$slots: { default: !0 }
			}), D(e, n);
		},
		$$slots: { default: !0 }
	}), x(), a();
}
// src/popup/pages/ChapterRangePage.svelte
var Bi = v("<!> <!>", 1), Vi = v("<span class=\"button button-fill disabled\" aria-disabled=\"true\"> </span>"), Hi = v("<div class=\"chapter-range-actions\"><!> <!></div>"), Ui = v("<!> <!> <!> <!> <!>", 1);
function Wi(e, t) {
	i(t, !1);
	let n = () => oe($, "$controller", r), [r, a] = g(), o = j(), c = j(), l = j(), d = j(), f = s(t, "itemIndex", 8), p = j(!1), h = j(/* @__PURE__ */ new Set());
	function _(e) {
		return `${vt(Math.floor(e.startMillis / 1e3))}–${vt(Math.floor(e.endMillis / 1e3))}`;
	}
	function v(e, t) {
		let n = new Set(G(h));
		t.currentTarget.checked ? n.add(e) : n.delete(e), Z(h, n);
	}
	function y() {
		Z(h, new Set(G(d).map((e, t) => t)));
	}
	function b() {
		Z(h, /* @__PURE__ */ new Set());
	}
	function S() {
		G(h).size && $.setChoice(G(o), {
			chapterIndices: [...G(h)].sort((e, t) => e - t),
			rangeStartSeconds: null,
			rangeEndSeconds: null,
			chapterMode: "off",
			chapters: "full"
		});
	}
	function w() {
		$.setChoice(G(o), { chapterIndices: [] });
	}
	J(() => N(f()), () => {
		Z(o, Number(f()));
	}), J(() => n(), () => {
		Z(c, n());
	}), J(() => (G(c), G(o)), () => {
		Z(l, In(G(c), G(o)));
	}), J(() => G(l), () => {
		Z(d, G(l)?.item.chapters || []);
	}), J(() => (G(l), G(p)), () => {
		G(l) && !G(p) && (Z(h, new Set(G(l).chapterIndices)), Z(p, !0));
	}), L(), m(), F(e, {
		name: "chapter-range",
		children: (e, t) => {
			var n = Ui(), r = U(n);
			{
				let e = P(() => (N(Q), I(() => Q("chapterRange"))));
				se(r, {
					get title() {
						return G(e);
					},
					backLink: !0
				});
			}
			var i = V(r, 2);
			X(i, {
				strong: !0,
				inset: !0,
				children: (e, t) => {
					Y();
					var n = R();
					B((e) => O(n, e), [() => (N(Q), I(() => Q("chapterRangeHint")))]), D(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = V(i, 2);
			X(a, {
				inset: !0,
				children: (e, t) => {
					he(e, {
						strong: !0,
						children: (e, t) => {
							var n = Bi(), r = U(n);
							A(r, {
								onClick: y,
								children: (e, t) => {
									Y();
									var n = R();
									B((e) => O(n, e), [() => (N(Q), I(() => Q("selectAll")))]), D(e, n);
								},
								$$slots: { default: !0 }
							});
							var i = V(r, 2);
							A(i, {
								onClick: b,
								children: (e, t) => {
									Y();
									var n = R();
									B((e) => O(n, e), [() => (N(Q), I(() => Q("clearSelection")))]), D(e, n);
								},
								$$slots: { default: !0 }
							}), D(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var o = V(a, 2);
			z(o, {
				strong: !0,
				dividers: !0,
				outline: !0,
				inset: !0,
				children: (e, t) => {
					var n = k(), r = U(n);
					E(r, 1, () => G(d), u, (e, t, n) => {
						{
							let r = P(() => (G(h), I(() => G(h).has(n)))), i = P(() => (G(t), N(Q), I(() => G(t).title || Q("chapterNumber", { number: n + 1 })))), a = P(() => (G(t), I(() => _(G(t)))));
							fe(e, {
								checkbox: !0,
								get checked() {
									return G(r);
								},
								get title() {
									return G(i);
								},
								get after() {
									return G(a);
								},
								onChange: (e) => v(n, e)
							});
						}
					}), D(e, n);
				},
				$$slots: { default: !0 }
			});
			var s = V(o, 2);
			de(s, {
				bottom: !0,
				class: "chapter-range-toolbar",
				children: (e, t) => {
					var n = Hi(), r = K(n);
					re(r, {
						href: "#",
						back: !0,
						class: "button button-outline",
						onClick: w,
						children: (e, t) => {
							Y();
							var n = R();
							B((e) => O(n, e), [() => (N(Q), I(() => Q("fullVideo")))]), D(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = V(r, 2), a = (e) => {
						re(e, {
							href: "#",
							back: !0,
							class: "button button-fill",
							onClick: S,
							children: (e, t) => {
								Y();
								var n = R();
								B((e) => O(n, e), [() => (N(Q), I(() => Q("confirm")))]), D(e, n);
							},
							$$slots: { default: !0 }
						});
					}, o = (e) => {
						var t = Vi(), n = H(t, !0);
						B((e) => O(n, e), [() => (N(Q), I(() => Q("confirm")))]), D(e, t);
					};
					q(i, (e) => {
						G(h), I(() => G(h).size) ? e(a) : e(o, -1);
					}), C(n), D(e, n);
				},
				$$slots: { default: !0 }
			}), D(e, n);
		},
		$$slots: { default: !0 }
	}), x(), a();
}
// src/popup/routes.js
var Gi = [
	{
		path: "/",
		component: Br
	},
	{
		path: "/item/:itemIndex/",
		component: Xr
	},
	{
		path: "/gallery/:galleryIndex/",
		component: ei
	},
	{
		path: "/gallery/:galleryIndex/format/",
		component: ii
	},
	{
		path: "/gallery/:galleryIndex/range/",
		component: li
	},
	{
		path: "/item/:itemIndex/format/:formatKind/",
		component: Pi
	},
	{
		path: "/item/:itemIndex/time-range/",
		component: zi
	},
	{
		path: "/item/:itemIndex/chapter-range/",
		component: Wi
	}
], Ki = v("<input type=\"number\" step=\"1\"/>");
function qi(e, t) {
	i(t, !1);
	let n = s(t, "id", 8), r = s(t, "descriptionId", 8), a = s(t, "value", 8), o = s(t, "min", 8), c = s(t, "max", 8), u = s(t, "disabled", 8, !1), d = s(t, "onCommit", 8), f = j(!1), h = j(""), g = j();
	function v(e) {
		return Math.max(o(), Math.min(c(), Math.round(e)));
	}
	function y() {
		let e = G(h).trim() === "" ? a() : Number(G(h)), t = Number.isFinite(e) ? v(e) : a();
		Z(g, void 0), Z(f, !1), Z(h, String(t)), t !== a() && d()(t);
	}
	function b(e) {
		(e.key === "Enter" || e.key === "Escape") && (e.preventDefault(), e.key === "Escape" && Z(h, String(a())), e.currentTarget.blur());
	}
	function S(e) {
		e.pointerType !== "mouse" || e.button !== 0 || G(f) || (Z(g, {
			pointer: e.pointerId,
			startX: e.clientX,
			value: a(),
			moved: !1
		}), e.currentTarget.setPointerCapture(e.pointerId));
	}
	function C(e) {
		if (G(g)?.pointer !== e.pointerId) return;
		let t = e.clientX - G(g).startX;
		!G(g).moved && Math.abs(t) < 4 || (be(g, G(g).moved = !0), Z(h, String(v(G(g).value + t))));
	}
	function w(e) {
		if (G(g)?.pointer !== e.pointerId) return;
		let t = G(g).moved;
		Z(g, void 0), t && e.currentTarget.blur();
	}
	function E(e) {
		G(g)?.pointer === e.pointerId && (Z(h, String(a())), w(e));
	}
	J(() => (G(f), N(a())), () => {
		G(f) || Z(h, String(a()));
	}), L(), m();
	var O = Ki();
	_(O);
	let k;
	B(() => {
		l(O, "id", n()), k = T(O, 1, "egui-number-control", null, k, { dragging: G(g)?.moved }), l(O, "min", o()), l(O, "max", c()), O.disabled = u(), l(O, "aria-describedby", r()), p(O, G(h));
	}), me("focus", O, () => Z(f, !0)), me("blur", O, y), W("input", O, (e) => Z(h, e.currentTarget.value)), W("keydown", O, b), W("pointerdown", O, S), W("pointermove", O, C), W("pointerup", O, w), me("pointercancel", O, E), D(e, O), x();
}
_e([
	"input",
	"keydown",
	"pointerdown",
	"pointermove",
	"pointerup"
]);
// src/options/ExtensionSettings.svelte
var Ji = v("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span> <span class=\"tool-availability\"> </span></label>"), Yi = v("<!> ", 1), Xi = v("<p class=\"tool-settings-hint\"> </p>"), Zi = v("<p role=\"status\"> </p>"), Qi = v("<div class=\"tool-settings-heading\"> </div> <!> <p class=\"tool-settings-hint\"> </p> <!> <!> <!>", 1), $i = v("<div class=\"tool-settings-heading\">yt-dlp</div> <div class=\"tool-number-setting\"><label for=\"yt-dlp-fetch-limit\"> </label> <!></div> <p id=\"yt-dlp-fetch-limit-hint\" class=\"tool-settings-hint\"> </p>", 1), ea = v("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"album-wheel\"/> <span> </span></label>"), ta = v("<p role=\"status\" class=\"error-message\"> </p>"), na = v("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <p class=\"tool-settings-hint\"> </p> <!>", 1), ra = v("<!> <!>", 1), ia = v("<span> </span>"), aa = v("<!> <!> <!> <!> <!>", 1);
function oa(e, t) {
	i(t, !1);
	let n = () => oe($, "$controller", r), [r, a] = g(), o = j(), s = j(), c = j(null);
	S(() => {
		let e = async () => {
			let e = await bn().catch(() => void 0);
			e !== void 0 && Z(c, e);
		};
		return e(), window.addEventListener("focus", e), () => window.removeEventListener("focus", e);
	}), J(() => n(), () => {
		Z(o, n());
	}), J(() => G(o), () => {
		Z(s, !G(o).preferencesLoaded || G(o).busy || G(o).analysisRunning || G(o).downloadRunning || G(o).toolDetectionRunning || G(o).toolPreferenceSaving);
	}), L(), m();
	var l = aa(), f = U(l);
	X(f, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = Qi(), r = U(n), i = H(r, !0), a = V(r, 2);
			E(a, 0, () => ["y", "g"], u, (e, t) => {
				var n = Ji(), r = K(n);
				_(r);
				var i = V(r, 2), a = H(i, !0), c = V(i, 2), l = H(c, !0);
				C(n), B((e) => {
					d(r, (G(o), I(() => G(o).analysisTools[t]))), r.disabled = G(s), O(a, t === "y" ? "yt-dlp" : "gallery-dl"), O(l, e);
				}, [() => (N(Q), G(o), I(() => Q(G(o).toolDetection?.[t] === !0 ? "toolAvailable" : G(o).toolDetection?.[t] === !1 ? "toolUnavailable" : "toolNotDetected")))]), W("change", r, (e) => $.setAnalysisTool(t, e.currentTarget.checked)), D(e, n);
			});
			var c = V(a, 2), l = H(c, !0), f = V(c, 2);
			A(f, {
				small: !0,
				fill: !0,
				get disabled() {
					return G(s);
				},
				onClick: () => $.detectAnalysisTools(),
				children: (e, t) => {
					var n = Yi(), r = U(n), i = (e) => {
						ye(e, {});
					};
					q(r, (e) => {
						G(o), I(() => G(o).toolDetectionRunning) && e(i);
					});
					var a = V(r, 1, !0);
					B((e) => O(a, e), [() => (N(Q), I(() => Q("detectTools")))]), D(e, n);
				},
				$$slots: { default: !0 }
			});
			var p = V(f, 2), m = (e) => {
				var t = Xi(), n = H(t, !0);
				B((e) => O(n, e), [() => (N(Q), G(o), I(() => Q("lastToolDetection", { date: new Date(G(o).toolDetection.checkedAt).toLocaleString() })))]), D(e, t);
			};
			q(p, (e) => {
				G(o), I(() => G(o).toolDetection?.checkedAt) && e(m);
			});
			var h = V(p, 2), g = (e) => {
				var t = Zi();
				let n;
				var r = H(t, !0);
				B(() => {
					n = T(t, 1, "", null, n, { "error-message": G(o).toolSettingsError }), O(r, (G(o), I(() => G(o).toolSettingsMessage)));
				}), D(e, t);
			};
			q(h, (e) => {
				G(o), I(() => G(o).toolSettingsMessage) && e(g);
			}), B((e, t) => {
				O(i, e), O(l, t);
			}, [() => (N(Q), I(() => Q("analysisTools"))), () => (N(Q), I(() => Q("analysisToolsHint")))]), D(e, n);
		},
		$$slots: { default: !0 }
	});
	var h = V(f, 2);
	X(h, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = $i(), r = V(U(n), 2), i = K(r), a = H(i, !0);
			qi(V(i, 2), {
				id: "yt-dlp-fetch-limit",
				descriptionId: "yt-dlp-fetch-limit-hint",
				min: 1,
				max: 100,
				get disabled() {
					return G(s);
				},
				get value() {
					return G(o), I(() => G(o).playlistItemLimit);
				},
				get onCommit() {
					return N($), I(() => $.setPlaylistItemLimit);
				}
			}), C(r);
			var c = V(r, 2), l = H(c, !0);
			B((e, t) => {
				O(a, e), O(l, t);
			}, [() => (N(Q), I(() => Q("ytDlpFetchLimit"))), () => (N(Q), I(() => Q("ytDlpFetchLimitHint")))]), D(e, n);
		},
		$$slots: { default: !0 }
	});
	var v = V(h, 2);
	X(v, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = na(), r = U(n), i = H(r, !0), a = V(r, 2), s = H(a, !0), c = V(a, 2);
			E(c, 0, () => ["zoom", "navigate"], u, (e, t) => {
				var n = ea(), r = K(n);
				_(r);
				var i = V(r, 2), a = H(i, !0);
				C(n), B((e) => {
					p(r, t), d(r, (G(o), I(() => G(o).albumWheelMode === t))), r.disabled = (G(o), I(() => !G(o).preferencesLoaded || G(o).albumPreferenceSaving)), O(a, e);
				}, [() => (N(Q), I(() => Q(t === "zoom" ? "albumWheelZoom" : "albumWheelNavigate")))]), W("change", r, () => $.setAlbumWheelMode(t)), D(e, n);
			});
			var l = V(c, 2), f = H(l, !0), m = V(l, 2), h = (e) => {
				var t = ta(), n = H(t, !0);
				B(() => O(n, (G(o), I(() => G(o).albumSettingsMessage)))), D(e, t);
			};
			q(m, (e) => {
				G(o), I(() => G(o).albumSettingsMessage) && e(h);
			}), B((e, t, n) => {
				O(i, e), O(s, t), O(f, n);
			}, [
				() => (N(Q), I(() => Q("albumSettings"))),
				() => (N(Q), I(() => Q("albumWheelOperation"))),
				() => (N(Q), I(() => Q("albumWheelHint")))
			]), D(e, n);
		},
		$$slots: { default: !0 }
	});
	var y = V(v, 2);
	z(y, {
		strong: !0,
		dividers: !0,
		outline: !0,
		inset: !0,
		children: (e, t) => {
			var n = ra(), r = U(n);
			{
				let e = (e) => {
					var t = k(), n = U(t), r = (e) => {
						ye(e, {});
					}, i = (e) => {
						{
							let t = P(() => !G(c));
							A(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return G(t);
								},
								onClick: () => $.saveSiteCookies(G(c)),
								children: (e, t) => {
									Y();
									var n = R();
									B((e) => O(n, e), [() => (N(Q), I(() => Q("save")))]), D(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					};
					q(n, (e) => {
						G(o), I(() => G(o).cookieSaveRunning) ? e(r) : e(i, -1);
					}), D(e, t);
				}, t = P(() => (N(Q), I(() => Q("saveSiteCookies")))), n = P(() => (N(Q), I(() => Q("saveSiteCookiesHint"))));
				fe(r, {
					get title() {
						return G(t);
					},
					get footer() {
						return G(n);
					},
					after: e,
					$$slots: { after: !0 }
				});
			}
			var i = V(r, 2);
			{
				let e = P(() => (G(c), N(Q), I(() => G(c) ? new URL(G(c).origin).hostname : Q("cookieSaveNoPage"))));
				fe(i, { get title() {
					return G(e);
				} });
			}
			D(e, n);
		},
		$$slots: { default: !0 }
	});
	var b = V(y, 2), w = (e) => {
		X(e, {
			strong: !0,
			inset: !0,
			children: (e, t) => {
				var n = ia();
				let r;
				var i = H(n, !0);
				B(() => {
					r = T(n, 1, "", null, r, { "error-message": G(o).cookieSaveError }), O(i, (G(o), I(() => G(o).cookieSaveMessage)));
				}), D(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	q(b, (e) => {
		G(o), I(() => G(o).cookieSaveMessage) && e(w);
	}), D(e, l), x(), a();
}
_e(["change"]);
// src/popup/export-operation-diagnostics.js
async function sa() {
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
var ca = v("<p role=\"status\"> </p>"), la = v("<div class=\"tool-settings-heading\"> </div> <!> <!>", 1), ua = v("<!> <!>", 1);
function da(e, t) {
	i(t, !1);
	let n = chrome.runtime.getManifest().version, r = j("");
	async function a() {
		try {
			await sa(), Z(r, Q("optionsDiagnosticsRequested"));
		} catch {
			Z(r, Q("optionsDiagnosticsFailed"));
		}
	}
	m();
	var o = ua(), s = U(o);
	X(s, {
		inset: !0,
		class: "extension-version",
		children: (e, t) => {
			Y();
			var r = R();
			B(() => O(r, `yt-dlp-gui v${n ?? ""}`)), D(e, r);
		},
		$$slots: { default: !0 }
	});
	var c = V(s, 2);
	X(c, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = la(), i = U(n), o = H(i, !0), s = V(i, 2);
			A(s, {
				small: !0,
				fill: !0,
				onClick: a,
				children: (e, t) => {
					Y();
					var n = R();
					B((e) => O(n, e), [() => Q("optionsExportDiagnostics")]), D(e, n);
				},
				$$slots: { default: !0 }
			});
			var c = V(s, 2), l = (e) => {
				var t = ca(), n = H(t, !0);
				B(() => O(n, G(r))), D(e, t);
			};
			q(c, (e) => {
				G(r) && e(l);
			}), B((e) => O(o, e), [() => Q("optionsDiagnostics")]), D(e, n);
		},
		$$slots: { default: !0 }
	}), D(e, o), x();
}
// src/options/AppUpdateSettings.svelte
var fa = v("<p role=\"status\"> </p> <!>", 1), pa = v("<p role=\"status\"> </p>"), ma = v("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <!> <!>", 1);
function ha(e, t) {
	i(t, !1);
	let n = s(t, "version", 8), r = s(t, "pauseWatch", 8), a = s(t, "resumeWatch", 8), o = j(), c = j(), l, u = j(""), d = j(!1);
	async function f(e) {
		let t = await chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_NATIVE_REQUEST",
			request: { action: e }
		});
		if (!t?.ok) throw Error(t?.message || Q("hostRejected"));
		return t.data;
	}
	function p() {
		if (l) return l;
		let e = chrome.runtime.connect({ name: "yt-dlp-gui-app-update" });
		return l = e, e.onMessage.addListener((t) => {
			if (e !== l) return;
			if (!t?.ok) {
				Z(u, t?.message || Q("hostRejected")), Z(c, void 0);
				return;
			}
			let n = t.data;
			n?.event === "appUpdateActive" ? (Z(c, n.request.action), n.progress && Z(o, n.progress)) : n?.event === "appUpdateProgress" ? Z(o, n.progress) : n?.event === "appUpdateComplete" && (Z(o, n.status), Z(c, void 0));
		}), e.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError?.message;
			e === l && (l = void 0, G(c) && Z(u, t || Q("hostRejected")), Z(c, void 0));
		}), e;
	}
	S(() => (p(), f("getAppUpdateStatus").then((e) => {
		!G(c) && !G(o) && Z(o, e);
	}).catch((e) => {
		Z(u, e.message);
	}), () => {
		let e = l;
		l = void 0, e?.disconnect();
	}));
	function h(e) {
		Z(c, e), Z(u, "");
		try {
			p().postMessage({ action: e });
		} catch (e) {
			Z(u, e.message), Z(c, void 0);
		}
	}
	async function g() {
		Z(c, "applyAppUpdate"), Z(u, ""), r()();
		try {
			await f("applyAppUpdate"), Z(d, !0), Z(o, void 0);
		} catch (e) {
			Z(u, e.message), a()();
		} finally {
			Z(c, void 0);
		}
	}
	async function _() {
		Z(c, "getAppUpdateStatus"), Z(u, "");
		try {
			Z(o, await f("getAppUpdateStatus")), Z(d, !1), G(o).status !== "Applying" && a()();
		} catch (e) {
			Z(u, e.message);
		} finally {
			Z(c, void 0);
		}
	}
	m(), X(e, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var r = ma(), i = U(r), a = H(i, !0), s = V(i, 2), l = H(s, !0), f = V(s, 2), p = (e) => {
				var t = fa(), n = U(t), r = H(n, !0), i = V(n, 2), a = (e) => {
					{
						let t = P(() => !!G(c));
						A(e, {
							small: !0,
							outline: !0,
							get disabled() {
								return G(t);
							},
							onClick: _,
							children: (e, t) => {
								Y();
								var n = R();
								B((e) => O(n, e), [() => (N(Q), I(() => Q("applicationRefreshUpdateStatus")))]), D(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				};
				q(i, (e) => {
					(G(d) || !G(c)) && e(a);
				}), B((e) => O(r, e), [() => (N(Q), G(d), I(() => Q(G(d) ? "applicationUpdateScheduled" : "applicationUpdateInProgress")))]), D(e, t);
			}, m = (e) => {
				var t = k(), n = U(t), r = (e) => {
					{
						let t = P(() => !!G(c));
						A(e, {
							small: !0,
							fill: !0,
							get disabled() {
								return G(t);
							},
							onClick: g,
							children: (e, t) => {
								Y();
								var n = R();
								B((e) => O(n, e), [() => (N(Q), I(() => Q("applicationApplyUpdate")))]), D(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				}, i = (e) => {
					{
						let t = P(() => !!G(c));
						A(e, {
							small: !0,
							fill: !0,
							get disabled() {
								return G(t);
							},
							onClick: () => h("stageAppUpdate"),
							children: (e, t) => {
								Y();
								var n = R();
								B((e) => O(n, `${e ?? ""} ${G(o), I(() => G(o).latestVersion) ?? ""}`), [() => (N(Q), I(() => Q("sharedUpdateDependencyTool")))]), D(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				}, a = (e) => {
					{
						let t = P(() => !!G(c));
						A(e, {
							small: !0,
							outline: !0,
							get disabled() {
								return G(t);
							},
							onClick: () => h("checkAppUpdate"),
							children: (e, t) => {
								Y();
								var n = R();
								B((e) => O(n, e), [() => (N(Q), I(() => Q("sharedCheckDependencyTools")))]), D(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				};
				q(n, (e) => {
					G(o), I(() => G(o).status === "PendingRestart") ? e(r) : (G(o), I(() => G(o).status === "UpdateAvailable") ? e(i, 1) : e(a, -1));
				}), D(e, t);
			};
			q(f, (e) => {
				G(d), G(o), I(() => G(d) || G(o)?.status === "Applying") ? e(p) : (G(o), I(() => G(o)?.enabled) && e(m, 1));
			});
			var v = V(f, 2), y = (e) => {
				var t = pa(), n = H(t, !0);
				B((e) => O(n, e), [() => (G(o), N(Q), I(() => G(o)?.status === "Downloading" && G(o).progress != null ? `${Q("sharedToolDownloading")} ${G(o).progress}%` : Q("sharedSettingsWorking")))]), D(e, t);
			}, b = (e) => {
				var t = pa(), n = H(t, !0);
				B((e) => O(n, e), [() => (N(Q), I(() => Q("applicationUpToDate")))]), D(e, t);
			};
			q(v, (e) => {
				G(c) ? e(y) : (G(d), G(o), I(() => !G(d) && G(o)?.status === "UpToDate") && e(b, 1));
			});
			var x = V(v, 2), S = (e) => {
				var t = pa();
				let n;
				var r = H(t, !0);
				B((e) => {
					n = T(t, 1, "", null, n, { "error-message": e }), O(r, (G(u), G(o), I(() => G(u) || G(o).message)));
				}, [() => !!G(u) || ["Failed", "PendingRestart"].includes(G(o)?.status)]), D(e, t);
			};
			q(x, (e) => {
				G(u), G(o), I(() => G(u) || G(o)?.message) && e(S);
			}), B((e) => {
				O(a, e), O(l, n());
			}, [() => (N(Q), I(() => Q("applicationUpdate")))]), D(e, r);
		},
		$$slots: { default: !0 }
	}), x();
}
// src/options/AdvancedSettings.svelte
var ga = v("<label class=\"tool-settings-row svelte-mq9zdz\"><input type=\"checkbox\"/> <span class=\"svelte-mq9zdz\"> </span></label>"), _a = v("<button type=\"button\"> </button>"), va = v("<span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-post-process svelte-mq9zdz\" role=\"group\"></div>", 1), ya = v("<input class=\"shared-text-field svelte-mq9zdz\" type=\"text\" spellcheck=\"false\"/>"), ba = v("<option> </option>"), xa = v("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"yt-dlp-config\" class=\"svelte-mq9zdz\"> </label> <select id=\"yt-dlp-config\" class=\"shared-select-field svelte-mq9zdz\"><option> </option><!><!></select> <span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Sa = v("<p class=\"tool-settings-hint\"> </p>"), Ca = v("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-field-stack svelte-mq9zdz\"><!> <!></div> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-impersonate\" class=\"svelte-mq9zdz\">--impersonate</label> <!></div>", 1), wa = v("<h2 class=\"svelte-mq9zdz\"> </h2> <!> <div class=\"shared-form svelte-mq9zdz\"><!> <!> <!></div>", 1), Ta = v("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"shared-concurrent-fragments\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-concurrent-fragments\" class=\"shared-select-field svelte-mq9zdz\"></select> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-limit-rate\" class=\"svelte-mq9zdz\"> </label> <!> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-file-time\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-file-time\" class=\"shared-select-field svelte-mq9zdz\"></select></div>", 1), Ea = v("<h2 class=\"svelte-mq9zdz\">Aria2</h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Da = v("<!> <!> <!> <!> <!>", 1);
function Oa(e, t) {
	i(t, !1);
	let n = j(), r = (e, t = c, n = c) => {
		var r = ga(), i = K(r);
		_(i);
		var a = V(i, 2), o = H(a, !0);
		C(r), B((e) => {
			d(i, (N(g()), t(), I(() => g()[t()]))), i.disabled = v(), O(o, e);
		}, [() => (N(Q), n(), I(() => Q(n())))]), W("change", i, (e) => b()(t(), e.currentTarget.checked)), D(e, r);
	}, a = (e, t = c, n = c) => {
		var r = va(), i = U(r), a = H(i, !0), s = V(i, 2);
		E(s, 5, () => k, u, (e, n) => {
			var r = Se(() => o(G(n), 2));
			let i = () => G(r)[0], a = () => G(r)[1];
			var s = _a();
			let c;
			var u = H(s, !0);
			B((e, n) => {
				c = T(s, 1, "button svelte-mq9zdz", null, c, { "button-active": g()[t()] === i() }), l(s, "aria-pressed", (N(g()), t(), i(), I(() => g()[t()] === i()))), s.disabled = e, O(u, n);
			}, [() => (N(v()), N(h()), t(), I(() => v() || !Object.hasOwn(h(), t()))), () => (N(Q), a(), I(() => Q(a())))]), W("click", s, () => b()(t(), i())), D(e, s);
		}), C(s), B((e) => {
			l(i, "id", "shared-" + t()), O(a, e), l(s, "aria-labelledby", "shared-" + t());
		}, [() => (N(Q), n(), I(() => Q(n())))]), D(e, r);
	}, f = (e, t = c, n = c, r = c, i = c) => {
		var a = ya();
		_(a), B(() => {
			l(a, "id", t()), a.disabled = v(), p(a, (N(g()), n(), I(() => g()[n()]))), l(a, "aria-label", i()), l(a, "placeholder", r());
		}), W("input", a, (e) => b()(n(), e.currentTarget.value, !1)), me("blur", a, () => S()(n())), W("keydown", a, (e) => {
			e.key === "Enter" && !e.isComposing && S()(n());
		}), D(e, a);
	}, h = s(t, "settings", 8), g = s(t, "draft", 8), v = s(t, "busy", 8), b = s(t, "onEdit", 8), S = s(t, "onCommit", 8), w = [
		["none", "advancedFileTimeNone"],
		["use_upload_date", "advancedFileTimeUpload"],
		["use_download_time", "advancedFileTimeDownload"]
	], k = [
		["off", "advancedNone"],
		["download", "advancedDownload"],
		["embed", "advancedEmbed"]
	];
	J(() => N(h()), () => {
		Z(n, [
			"thumbnailMode",
			"subtitleMode",
			"chapterMode"
		].every((e) => Object.hasOwn(h(), e)));
	}), L(), m();
	var A = Da(), M = U(A);
	X(M, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = xa(), i = U(n), a = H(i, !0), o = V(i, 2), s = K(o), c = H(s, !0), l = V(s, 2), u = K(l), d = H(u, !0);
			u.value = u.__value = "";
			var f = V(u), p = (e) => {
				var t = ba(), n = H(t, !0), r = {};
				B((e) => {
					O(n, e), r !== (r = (N(g()), I(() => g().ytDlpConfigPath))) && (t.value = (t.__value = r) ?? "");
				}, [() => (N(g()), I(() => g().ytDlpConfigPath.split(/[\\/]/).at(-1)))]), D(e, t);
			}, m = Se(() => (N(g()), N(h()), I(() => g().ytDlpConfigPath && !h().configFiles?.some((e) => e.path === g().ytDlpConfigPath))));
			q(f, (e) => {
				G(m) && e(p);
			});
			var _ = V(f);
			E(_, 1, () => (N(h()), I(() => h().configFiles ?? [])), (e) => e.path, (e, t) => {
				var n = ba(), r = H(n, !0), i = {};
				B(() => {
					O(r, (G(t), I(() => G(t).name))), i !== (i = (G(t), I(() => G(t).path))) && (n.value = (n.__value = i) ?? "");
				}), D(e, n);
			}), C(l);
			var x;
			y(l);
			var S = V(l, 2), w = H(S, !0), T = V(S, 2);
			r(T, () => "forceAnalysis", () => "advancedForceAnalysis"), C(o), B((e, t, n, r) => {
				O(a, e), O(c, t), l.disabled = v(), O(d, n), x !== (x = (N(g()), I(() => g().ytDlpConfigPath))) && (l.value = (l.__value = x) ?? "", Ce(l, x)), O(w, r);
			}, [
				() => (N(Q), I(() => Q("advancedSource"))),
				() => (N(Q), I(() => Q("advancedConfig"))),
				() => (N(Q), I(() => Q("advancedNone"))),
				() => (N(Q), I(() => Q("advancedAnalysis")))
			]), W("change", l, (e) => b()("ytDlpConfigPath", e.currentTarget.value)), D(e, n);
		},
		$$slots: { default: !0 }
	});
	var ee = V(M, 2);
	X(ee, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Ca(), i = U(n), a = H(i, !0), o = V(i, 2), s = K(o), c = H(s, !0), l = V(s, 2), u = K(l);
			r(u, () => "proxyEnabled", () => "advancedEnableProxy");
			var d = V(u, 2), p = (e) => {
				{
					let t = P(() => (N(Q), I(() => Q("sharedProxyUrl"))));
					f(e, () => "shared-proxy-url", () => "proxyUrl", () => "protocol://ip:port", () => G(t));
				}
			}, m = (e) => {
				var t = Sa(), n = H(t, !0);
				B((e) => O(n, e), [() => (N(Q), I(() => Q("sharedProxyDesktopOnly")))]), D(e, t);
			};
			q(d, (e) => {
				N(g()), I(() => g().proxyUrl !== null) ? e(p) : e(m, -1);
			}), C(l);
			var h = V(l, 2), _ = H(h, !0), v = V(h, 2);
			r(v, () => "noCheckCertificates", () => "advancedSkipCertificate");
			var y = V(v, 4);
			f(y, () => "shared-impersonate", () => "impersonate", () => "chrome", () => "--impersonate"), C(o), B((e, t, n) => {
				O(a, e), O(c, t), O(_, n);
			}, [
				() => (N(Q), I(() => Q("advancedNetwork"))),
				() => (N(Q), I(() => Q("advancedProxy"))),
				() => (N(Q), I(() => Q("advancedCertificate")))
			]), D(e, n);
		},
		$$slots: { default: !0 }
	});
	var F = V(ee, 2);
	X(F, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var r = wa(), i = U(r), o = H(i, !0), s = V(i, 2), c = (e) => {
				var t = Sa(), n = H(t, !0);
				B((e) => O(n, e), [() => (N(Q), I(() => Q("advancedPostProcessingHostUpdate")))]), D(e, t);
			};
			q(s, (e) => {
				G(n) || e(c);
			});
			var l = V(s, 2), u = K(l);
			a(u, () => "thumbnailMode", () => "advancedThumbnail");
			var d = V(u, 2);
			a(d, () => "subtitleMode", () => "advancedSubtitles");
			var f = V(d, 2);
			a(f, () => "chapterMode", () => "advancedChapters"), C(l), B((e) => O(o, e), [() => (N(Q), I(() => Q("advancedPostProcessing")))]), D(e, r);
		},
		$$slots: { default: !0 }
	});
	var te = V(F, 2);
	X(te, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Ta(), i = U(n), a = H(i, !0), s = V(i, 2), c = K(s), l = H(c, !0), d = V(c, 2);
			E(d, 4, () => [
				1,
				2,
				4,
				8
			], u, (e, t) => {
				var n = ba(), r = H(n, !0), i = {};
				B(() => {
					O(r, t), i !== (i = t) && (n.value = (n.__value = i) ?? "");
				}), D(e, n);
			}), C(d);
			var p;
			y(d);
			var m = V(d, 2), h = H(m, !0), _ = V(m, 2);
			r(_, () => "liveFromStart", () => "advancedLiveFromStart");
			var x = V(_, 2), S = H(x, !0), T = V(x, 2);
			{
				let e = P(() => (N(Q), I(() => Q("advancedRateLimitHint")))), t = P(() => (N(Q), I(() => Q("advancedRateLimit"))));
				f(T, () => "shared-limit-rate", () => "limitRate", () => G(e), () => G(t));
			}
			var k = V(T, 2), A = H(k, !0), j = V(k, 2);
			r(j, () => "chapterCompatibilityMode", () => "advancedChapterCompatibility");
			var M = V(j, 2), ee = H(M, !0), F = V(M, 2);
			E(F, 5, () => w, u, (e, t) => {
				var n = Se(() => o(G(t), 2));
				let r = () => G(n)[0], i = () => G(n)[1];
				var a = ba(), s = H(a, !0), c = {};
				B((e) => {
					O(s, e), c !== (c = r()) && (a.value = (a.__value = c) ?? "");
				}, [() => (N(Q), i(), I(() => Q(i())))]), D(e, a);
			}), C(F);
			var te;
			y(F), C(s), B((e, t, n, r, i, o) => {
				O(a, e), O(l, t), d.disabled = v(), p !== (p = (N(g()), I(() => g().concurrentFragments))) && (d.value = (d.__value = p) ?? "", Ce(d, p)), O(h, n), O(S, r), O(A, i), O(ee, o), F.disabled = v(), te !== (te = (N(g()), I(() => g().fileTimeMode))) && (F.value = (F.__value = te) ?? "", Ce(F, te));
			}, [
				() => (N(Q), I(() => Q("advancedDownloadControl"))),
				() => (N(Q), I(() => Q("advancedConcurrentFragments"))),
				() => (N(Q), I(() => Q("advancedLiveStreams"))),
				() => (N(Q), I(() => Q("advancedRateLimit"))),
				() => (N(Q), I(() => Q("advancedChapters"))),
				() => (N(Q), I(() => Q("advancedFileTime")))
			]), W("change", d, (e) => b()("concurrentFragments", Number(e.currentTarget.value))), W("change", F, (e) => b()("fileTimeMode", e.currentTarget.value)), D(e, n);
		},
		$$slots: { default: !0 }
	});
	var R = V(te, 2);
	X(R, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Ea(), i = V(U(n), 2), a = K(i), o = H(a, !0), s = V(a, 2);
			r(s, () => "useAria2", () => "advancedUseAria2"), C(i), B((e) => O(o, e), [() => (N(Q), I(() => Q("advancedExternalDownloader")))]), D(e, n);
		},
		$$slots: { default: !0 }
	}), D(e, A), x();
}
_e([
	"change",
	"click",
	"input",
	"keydown"
]);
// src/options/DependencyTools.svelte
var ka = v("<span role=\"status\"> </span>"), Aa = v("<span role=\"status\" class=\"error-message\"> </span>"), ja = v("<button type=\"button\" class=\"button button-small button-outline\"> </button> <button type=\"button\" class=\"button button-small button-fill\"> </button>", 1), Ma = v("<button type=\"button\" class=\"button button-small button-fill\"> </button>"), Na = v("<button type=\"button\" class=\"button button-small error-message\"> </button>"), Pa = v("<tr><th scope=\"row\"> </th><td><span class=\"dependency-path\"> </span></td><td> </td><td><div class=\"dependency-actions\"><!> <!></div></td></tr>"), Fa = v("<div class=\"dependency-toolbar\"><button type=\"button\" class=\"button button-small button-outline\"> </button> <!> <!></div> <div class=\"dependency-table-scroll\"><table class=\"dependency-table\"><thead><tr><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th></tr></thead><tbody></tbody></table></div>", 1);
function Ia(e, t) {
	i(t, !1);
	let n = s(t, "tools", 24, () => []), r = s(t, "disabled", 8, !1), a = s(t, "onRows", 8), o = j(null), c = j({}), u = j({}), d = j({}), f;
	S(() => (_(), () => f?.disconnect()));
	function p(e) {
		let t = G(o)?.tool || "check";
		Z(u, {
			...G(u),
			[t]: e || Q("hostRejected")
		}), G(o)?.action === "updateDependencyTool" && Z(d, {
			...G(d),
			[t]: G(o).action
		});
	}
	function h() {
		Z(o, null), Z(c, {});
	}
	async function g(e) {
		Z(o, {
			tool: e,
			action: "selectDependencyToolPath"
		}), Z(u, {
			...G(u),
			[e]: ""
		});
		try {
			let t = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_NATIVE_REQUEST",
				request: {
					action: G(o).action,
					tool: e
				}
			});
			if (!t?.ok) throw Error(t?.message || Q("hostRejected"));
			a()(t.data.dependencies);
		} catch (e) {
			p(e.message);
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
				f === e && (f = null, G(o) && p(t), h());
			}), e.onMessage.addListener((t) => {
				if (f === e) {
					if (!t?.ok) p(t?.message), h();
					else if (t.data?.event === "dependencyActive") Z(o, t.data.request), Z(c, t.data.steps);
					else if (t.data?.event === "dependencyProgress") {
						let e = t.data.progress;
						Z(c, {
							...G(c),
							[e.tool]: e
						});
					} else if (t.data?.event === "dependencyComplete") {
						let { tool: e, action: n } = G(o) || {};
						a()(t.data.dependencies), Z(u, {
							...G(u),
							...t.data.errors
						}), t.data.errors?.[e] && n === "updateDependencyTool" && Z(d, {
							...G(d),
							[e]: n
						}), h();
					}
				}
			}), e;
		} catch (e) {
			p(e.message), h();
		}
	}
	function v(e, t) {
		Z(o, {
			action: e,
			tool: t
		}), Z(u, t ? {
			...G(u),
			[t]: ""
		} : {}), Z(d, t ? {
			...G(d),
			[t]: ""
		} : {});
		try {
			_()?.postMessage({
				action: e,
				tool: t
			});
		} catch (e) {
			p(e.message), h();
		}
	}
	function y(e) {
		return e?.phase === "Downloading" && e.percent != null ? `${Q("sharedToolDownloading")} ${e.percent}%` : e?.phase === "Applying" ? Q("sharedToolApplying") : Q("sharedSettingsWorking");
	}
	m();
	var b = Fa(), w = U(b), T = K(w), k = H(T, !0), A = V(T, 2), M = (e) => {
		var t = ka(), n = H(t, !0);
		B((e) => O(n, e), [() => (N(Q), I(() => Q("sharedSettingsWorking")))]), D(e, t);
	};
	q(A, (e) => {
		G(o), I(() => G(o)?.action === "checkDependencyTools") && e(M);
	});
	var ee = V(A, 2), P = (e) => {
		var t = Aa(), n = H(t, !0);
		B(() => {
			l(t, "title", (G(u), I(() => G(u).check))), O(n, (G(u), I(() => G(u).check)));
		}), D(e, t);
	};
	q(ee, (e) => {
		G(u), I(() => G(u).check) && e(P);
	}), C(w);
	var F = V(w, 2), te = K(F), L = K(te), R = K(L), z = K(R), ne = H(z, !0), re = V(z), ie = H(re, !0), ae = V(re), oe = H(ae, !0), se = V(ae), ce = H(se, !0);
	C(R), C(L);
	var le = V(L);
	E(le, 5, n, (e) => e.id, (e, t) => {
		var n = Pa(), i = K(n), a = H(i, !0), s = V(i), f = K(s), p = H(f, !0);
		C(s);
		var m = V(s), h = H(m, !0), _ = V(m), b = K(_), x = K(b), S = (e) => {
			var n = ka(), r = H(n, !0);
			B((e) => O(r, e), [() => (G(c), G(t), I(() => y(G(c)[G(t).id])))]), D(e, n);
		}, w = (e) => {
			var n = ja(), i = U(n), a = H(i, !0), s = V(i, 2), c = H(s, !0);
			B((e, t) => {
				i.disabled = r() || !!G(o), O(a, e), s.disabled = r() || !!G(o), O(c, t);
			}, [() => (N(Q), I(() => Q("sharedChooseDependencyPath"))), () => (N(Q), I(() => Q("sharedInstallDependencyTool")))]), W("click", i, () => g(G(t).id)), W("click", s, () => v("installDependencyTool", G(t).id)), D(e, n);
		}, T = (e) => {
			var n = Ma(), i = H(n, !0);
			B((e) => {
				n.disabled = r() || !!G(o), O(i, e);
			}, [() => (N(Q), I(() => Q("sharedUpdateDependencyTool")))]), W("click", n, () => v("updateDependencyTool", G(t).id)), D(e, n);
		}, E = (e) => {
			var n = Ma(), i = H(n, !0);
			B((e) => {
				n.disabled = r() || !!G(o), O(i, e);
			}, [() => (N(Q), I(() => Q("sharedReloadSettings")))]), W("click", n, () => v(G(d)[G(t).id], G(t).id)), D(e, n);
		};
		q(x, (e) => {
			G(o), G(t), I(() => G(o)?.tool === G(t).id) ? e(S) : (G(t), I(() => !G(t).available) ? e(w, 1) : (G(t), I(() => G(t).updateAvailable) ? e(T, 2) : (G(d), G(t), I(() => G(d)[G(t).id]) && e(E, 3))));
		});
		var k = V(x, 2), A = (e) => {
			var n = Na(), r = H(n, !0);
			B((e) => {
				l(n, "title", (G(u), G(t), I(() => G(u)[G(t).id]))), O(r, e);
			}, [() => (N(Q), I(() => Q("sharedToolError")))]), W("click", n, () => window.alert(G(u)[G(t).id])), D(e, n);
		};
		q(k, (e) => {
			G(u), G(t), I(() => G(u)[G(t).id]) && e(A);
		}), C(b), C(_), C(n), B((e) => {
			O(a, (G(t), I(() => G(t).name))), l(f, "title", (G(t), I(() => G(t).path || ""))), O(p, (G(t), I(() => G(t).path || "—"))), O(h, e);
		}, [() => (G(t), N(Q), I(() => G(t).available ? Q("sharedDependencyReady") : G(t).required ? Q("sharedDependencyMissing") : ""))]), D(e, n);
	}), C(le), C(te), C(F), B((e, t, n, i, a, s) => {
		T.disabled = r() || !!G(o), O(k, e), l(te, "aria-label", t), O(ne, n), O(ie, i), O(oe, a), O(ce, s);
	}, [
		() => (N(Q), I(() => Q("sharedCheckDependencyTools"))),
		() => (N(Q), I(() => Q("sharedDependencyTools"))),
		() => (N(Q), I(() => Q("sharedDependencyName"))),
		() => (N(Q), I(() => Q("sharedDependencyPath"))),
		() => (N(Q), I(() => Q("sharedDependencyStatus"))),
		() => (N(Q), I(() => Q("sharedDependencyAction")))
	]), W("click", T, () => v("checkDependencyTools")), D(e, b), x();
}
_e(["click"]);
// src/options/SharedSettings.svelte
var La = v("<!> <!>", 1), Ra = v("<div class=\"tool-settings-heading\"> </div> <div class=\"shared-setting-path\"> </div> <!>", 1), za = v("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"cache-mode\"/> <span> </span></label>"), Ba = v("<div class=\"shared-setting-path\"> </div> <!>", 1), Va = v("<div class=\"shared-setting-path\"> </div>"), Ha = v("<div class=\"tool-settings-heading\"> </div> <!> <!> <p class=\"tool-settings-hint\"> </p>", 1), Ua = v("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label>"), Wa = v("<div class=\"tool-settings-heading\"> </div> <!>", 1), Ga = v("<!> <div><!> <!> <!></div> <div><!></div> <!>", 1), Ka = v("<!> <!> <!> <!> <!>", 1);
function qa(e, t) {
	i(t, !1);
	let n = j(), r = s(t, "section", 8), a = j(), c = j({}), f = j({}), h = j(!1), g = j(""), v = j(!1), y, b, w = j(!1), T = j(0), k = !1, M = Promise.resolve(), ee = [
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
	], F = [
		"cacheMode",
		"cacheDirectory",
		"autoUpdateDependencies"
	], te = [...ee, ...F], z = [
		["yt_dlp_default", "sharedCacheDefault"],
		["windows_temp", "sharedCacheWindows"],
		["v2_cache", "sharedCacheCustom"]
	];
	S(() => (ce(), () => {
		k = !0, clearTimeout(b), y?.disconnect();
	}));
	function ne(e, t = {}) {
		e.downloadDirectory && e.downloadDirectory !== G(a)?.downloadDirectory && chrome.storage.local.set({ v2DownloadDirectory: e.downloadDirectory }).catch(console.warn), Z(a, e);
		let n = Object.fromEntries(te.filter((t) => t in e).map((t) => [t, e[t]]));
		Z(f, Object.fromEntries(Object.entries(n).map(([e, n]) => [e, !(e in G(f)) || n === null || G(f)[e] === G(c)[e] || G(f)[e] === t[e] ? n : G(f)[e]]))), Z(c, n);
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
	function ie(e) {
		Z(g, Q("sharedSettingsFailed", { message: e.message })), Z(v, !0);
	}
	function ae() {
		if (k || y) return;
		let e = chrome.runtime.connectNative(Ne);
		y = e, e.onMessage.addListener((t) => {
			if (!k) {
				if (t.ok) Z(T, G(T) + 1), Z(w, !1), ne(t.data);
				else {
					if (y = void 0, e.disconnect(), !G(T) && /action is not supported/i.test(t.message || "")) {
						Z(w, !0);
						return;
					}
					ie(Error(t.message || Q("hostRejected"))), G(T) && (b = setTimeout(ae, 1500));
				}
			}
		}), e.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError;
			k || y !== e || (y = void 0, G(T) ? b = setTimeout(ae, 1500) : t && ie(t));
		}), e.postMessage({ action: "watchSharedSettings" });
	}
	function oe() {
		clearTimeout(b);
		let e = y;
		y = void 0, e?.disconnect();
	}
	async function se(e, t, n) {
		if (!G(h)) {
			Z(h, !0), Z(g, ""), Z(v, !1);
			try {
				n(await re(e, t));
			} catch (e) {
				ie(e);
			} finally {
				Z(h, !1);
			}
		}
	}
	function ce() {
		return se("getSharedSettings", {}, (e) => {
			ne(e), ae();
		});
	}
	function le(e, t, n = !0) {
		Object.hasOwn(G(c), e) && (Z(f, {
			...G(f),
			[e]: t
		}), n && de([e]));
	}
	function ue() {
		return se("chooseSharedCacheDirectory", {}, ({ cacheDirectory: e }) => {
			e && (Z(f, {
				...G(f),
				cacheMode: "v2_cache",
				cacheDirectory: e
			}), de(["cacheMode", "cacheDirectory"]));
		});
	}
	function de(e) {
		let t = Object.fromEntries(e.map((e) => [e, G(f)[e]]));
		M = M.then(async () => {
			if (k) return;
			let e = Object.fromEntries(Object.entries(t).filter(([e, t]) => t !== G(c)[e]));
			if (!Object.keys(e).length) return;
			let n = G(T);
			try {
				let t = await re("updateSharedSettings", { settings: e });
				ne(n === G(T) ? {
					...t,
					protocol: t.protocol ?? G(a).protocol,
					applicationVersion: t.applicationVersion ?? G(a).applicationVersion
				} : G(a), e), Z(g, Q("sharedSettingsSaved")), Z(v, !1);
			} catch (e) {
				ie(e);
			}
		});
	}
	J(() => (N(r()), G(f), G(c)), () => {
		Z(n, (r() === "advanced" ? ee : F).filter((e) => e in G(f) && G(f)[e] !== G(c)[e]));
	}), L(), m();
	var fe = Ka(), pe = U(fe), me = (e) => {
		var t = La(), n = U(t);
		da(n, {});
		var r = V(n, 2), i = (e) => {
			ha(e, {
				get version() {
					return G(a), I(() => G(a).applicationVersion);
				},
				pauseWatch: oe,
				resumeWatch: ae
			});
		}, o = Se(() => (G(a), I(() => G(a)?.protocol?.capabilities?.includes("application.update.v1")))), s = (e) => {
			X(e, {
				inset: !0,
				class: "tool-settings-hint",
				children: (e, t) => {
					Y();
					var n = R();
					B((e) => O(n, e), [() => (N(Q), I(() => Q("applicationUpdateUnavailable")))]), D(e, n);
				},
				$$slots: { default: !0 }
			});
		};
		q(r, (e) => {
			G(o) ? e(i) : G(a) && e(s, 1);
		}), D(e, t);
	};
	q(pe, (e) => {
		r() === "about" && e(me);
	});
	var he = V(pe, 2), ge = (e) => {
		var t = Ga(), i = U(t), s = (e) => {
			Oa(e, {
				get settings() {
					return G(a);
				},
				get draft() {
					return G(f);
				},
				get busy() {
					return G(h);
				},
				onEdit: le,
				onCommit: (e) => de([e])
			});
		};
		q(i, (e) => {
			r() === "advanced" && e(s);
		});
		var c = V(i, 2), m = K(c);
		X(m, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = Ra(), r = U(n), i = H(r, !0), o = V(r, 2), s = H(o, !0), c = V(o, 2);
				A(c, {
					small: !0,
					outline: !0,
					get disabled() {
						return G(h);
					},
					onClick: () => {
						let e = G(T);
						return se("chooseDirectory", {}, ({ directory: t }) => {
							t && e === G(T) && Z(a, {
								...G(a),
								downloadDirectory: t
							});
						});
					},
					children: (e, t) => {
						Y();
						var n = R();
						B((e) => O(n, e), [() => (N(Q), I(() => Q("sharedChooseFolder")))]), D(e, n);
					},
					$$slots: { default: !0 }
				}), B((e) => {
					O(i, e), O(s, (G(a), I(() => G(a).downloadDirectory)));
				}, [() => (N(Q), I(() => Q("sharedDownloadDirectory")))]), D(e, n);
			},
			$$slots: { default: !0 }
		});
		var g = V(m, 2);
		X(g, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = Ha(), r = U(n), i = H(r, !0), s = V(r, 2);
				E(s, 1, () => z, u, (e, t) => {
					var n = Se(() => o(G(t), 2));
					let r = () => G(n)[0], i = () => G(n)[1];
					var s = za(), c = K(s);
					_(c);
					var l = V(c, 2), u = H(l, !0);
					C(s), B((e) => {
						p(c, r()), d(c, (G(f), r(), I(() => G(f).cacheMode === r()))), c.disabled = G(h), O(u, e);
					}, [() => (N(Q), i(), I(() => Q(i())))]), W("click", c, (e) => {
						r() === "v2_cache" && G(f).cacheDirectory === G(a).cacheDefaultDirectory && (e.preventDefault(), ue());
					}), W("change", c, () => le("cacheMode", r())), D(e, s);
				});
				var c = V(s, 2), l = (e) => {
					var t = Ba(), n = U(t), r = H(n, !0), i = V(n, 2);
					A(i, {
						small: !0,
						outline: !0,
						get disabled() {
							return G(h);
						},
						onClick: ue,
						children: (e, t) => {
							Y();
							var n = R();
							B((e) => O(n, e), [() => (N(Q), I(() => Q("sharedChooseFolder")))]), D(e, n);
						},
						$$slots: { default: !0 }
					}), B(() => O(r, (G(f), I(() => G(f).cacheDirectory)))), D(e, t);
				}, m = (e) => {
					var t = Va(), n = H(t, !0);
					B(() => O(n, (G(a), I(() => G(a).cacheDefaultDirectory)))), D(e, t);
				}, g = (e) => {
					var t = Va(), n = H(t, !0);
					B(() => O(n, (G(a), I(() => G(a).cacheWindowsDirectory)))), D(e, t);
				};
				q(c, (e) => {
					G(f), I(() => G(f).cacheMode === "v2_cache") ? e(l) : (G(f), G(a), I(() => G(f).cacheMode === "yt_dlp_default" && G(a).cacheDefaultDirectory) ? e(m, 1) : (G(f), G(a), I(() => G(f).cacheMode === "windows_temp" && G(a).cacheWindowsDirectory) && e(g, 2)));
				});
				var v = V(c, 2), y = H(v, !0);
				B((e, t) => {
					O(i, e), O(y, t);
				}, [() => (N(Q), I(() => Q("sharedCache"))), () => (N(Q), I(() => Q("sharedCacheRestartHint")))]), D(e, n);
			},
			$$slots: { default: !0 }
		});
		var y = V(g, 2);
		X(y, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = Ua(), r = K(n);
				_(r);
				var i = V(r, 2), a = H(i, !0);
				C(n), B((e) => {
					d(r, (G(f), I(() => G(f).autoUpdateDependencies))), r.disabled = G(h), O(a, e);
				}, [() => (N(Q), I(() => Q("sharedAutoUpdateDependencies")))]), W("change", r, (e) => le("autoUpdateDependencies", e.currentTarget.checked)), D(e, n);
			},
			$$slots: { default: !0 }
		}), C(c);
		var b = V(c, 2), x = K(b);
		X(x, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = Wa(), r = U(n), i = H(r, !0);
				Ia(V(r, 2), {
					get tools() {
						return G(a), I(() => G(a).dependencies);
					},
					get disabled() {
						return G(h);
					},
					onRows: (e) => Z(a, {
						...G(a),
						dependencies: e
					})
				}), B((e) => O(i, e), [() => (N(Q), I(() => Q("sharedDependencyTools")))]), D(e, n);
			},
			$$slots: { default: !0 }
		}), C(b);
		var S = V(b, 2), w = (e) => {
			X(e, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					A(e, {
						small: !0,
						fill: !0,
						get disabled() {
							return G(h);
						},
						onClick: () => de(G(n)),
						children: (e, t) => {
							Y();
							var n = R();
							B((e) => O(n, e), [() => (N(Q), I(() => Q("save")))]), D(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		};
		q(S, (e) => {
			G(v), G(n), N(r()), I(() => G(v) && G(n).length && (r() === "advanced" || r() === "options")) && e(w);
		}), B(() => {
			l(c, "hidden", r() !== "options"), l(b, "hidden", r() !== "about");
		}), D(e, t);
	}, _e = (e) => {
		X(e, {
			inset: !0,
			children: (e, t) => {
				A(e, {
					small: !0,
					outline: !0,
					onClick: ce,
					children: (e, t) => {
						Y();
						var n = R();
						B((e) => O(n, e), [() => (N(Q), I(() => Q("sharedReloadSettings")))]), D(e, n);
					},
					$$slots: { default: !0 }
				});
			},
			$$slots: { default: !0 }
		});
	};
	q(he, (e) => {
		G(a) ? e(ge) : G(h) || e(_e, 1);
	});
	var ve = V(he, 2), ye = (e) => {
		X(e, {
			inset: !0,
			role: "status",
			children: (e, t) => {
				Y();
				var n = R();
				B((e) => O(n, e), [() => (N(Q), I(() => Q("sharedSettingsWorking")))]), D(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	q(ve, (e) => {
		G(h) && e(ye);
	});
	var be = V(ve, 2), xe = (e) => {
		X(e, {
			inset: !0,
			class: "tool-settings-hint",
			children: (e, t) => {
				Y();
				var n = R();
				B((e) => O(n, e), [() => (N(Q), I(() => Q("sharedSettingsWatchUnavailable")))]), D(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	q(be, (e) => {
		G(w) && e(xe);
	});
	var Ce = V(be, 2), we = (e) => {
		{
			let t = P(() => G(v) ? "error-message" : "");
			X(e, {
				inset: !0,
				role: "status",
				get class() {
					return G(t);
				},
				children: (e, t) => {
					Y();
					var n = R();
					B(() => O(n, G(g))), D(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	};
	q(Ce, (e) => {
		G(g) && e(we);
	}), D(e, fe), x();
}
_e(["click", "change"]);
// src/options/SettingsPage.svelte
var Ja = v("<button type=\"button\"> </button>"), Ya = v("<div><!></div>"), Xa = v("<!> <div class=\"options-content\"><!> <!> <div><!></div></div>", 1);
function Za(e, t) {
	i(t, !1);
	let n = j(location.hash === "#about" ? "about" : "extension"), r = j(G(n) !== "extension"), a = [
		["extension", "extensionOptionsTab"],
		["advanced", "advancedOptionsTab"],
		["options", "generalOptionsTab"],
		["about", "aboutOptionsTab"]
	];
	S(() => {
		document.title = `${Q("settings")} · yt-dlp-gui`;
	});
	function s(e) {
		Z(n, e), e !== "extension" && Z(r, !0);
	}
	m(), F(e, {
		name: "settings",
		class: "options-page",
		children: (e, t) => {
			var i = Xa(), c = U(i);
			{
				let e = P(() => Q("settings"));
				se(c, { get title() {
					return G(e);
				} });
			}
			var d = V(c, 2), f = K(d);
			X(f, {
				inset: !0,
				children: (e, t) => {
					he(e, {
						strong: !0,
						children: (e, t) => {
							var r = k(), i = U(r);
							E(i, 1, () => a, u, (e, t) => {
								var r = Se(() => o(G(t), 2));
								let i = () => G(r)[0], a = () => G(r)[1];
								var c = Ja();
								let u;
								var d = H(c, !0);
								B((e) => {
									u = T(c, 1, "button", null, u, { "button-active": G(n) === i() }), l(c, "aria-pressed", G(n) === i()), O(d, e);
								}, [() => Q(a())]), W("click", c, () => s(i())), D(e, c);
							}), D(e, r);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var p = V(f, 2), m = (e) => {
				var t = Ya();
				qa(K(t), { get section() {
					return G(n);
				} }), C(t), B(() => l(t, "hidden", G(n) === "extension")), D(e, t);
			};
			q(p, (e) => {
				G(r) && e(m);
			});
			var h = V(p, 2);
			oa(K(h), {}), C(h), C(d), B(() => l(h, "hidden", G(n) !== "extension")), D(e, i);
		},
		$$slots: { default: !0 }
	}), x();
}
_e(["click"]);
// src/popup/App.svelte
function Qa(e, t) {
	i(t, !1);
	let n = s(t, "navigation", 28, () => ({
		key: null,
		route: "/"
	})), r = s(t, "options", 8, !1), o = matchMedia("(prefers-color-scheme: dark)"), c = j(o.matches), l = {
		name: "yt-dlp-gui",
		id: "me.kannagi.ytdlpgui.extension",
		theme: "md",
		touch: ge,
		routes: r() ? [{
			path: "/",
			component: Za
		}] : Gi,
		smartSelect: {
			openIn: "page",
			closeOnSelect: !0,
			scrollToSelectedItem: !0,
			searchbar: !1
		}
	};
	S(() => {
		let e = (e) => {
			Z(c, e.matches);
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
		return b((e) => {
			t || (i = e.views.main?.router, i && (n().route !== "/" && i.navigate(n().route, { animate: !1 }), i.on("routeChange", l)));
		}), $.init(), () => {
			o.removeEventListener("change", e), t = !0, s(), i?.off("routeChange", l), $.destroy();
		};
	}), m(), ee(e, a(() => l, {
		get dark() {
			return G(c);
		},
		children: (e, t) => {
			xe(e, {
				main: !0,
				url: "/",
				class: "popup-view"
			});
		},
		$$slots: { default: !0 }
	})), x();
}
r.use(M), Fe();
var $a = document.getElementById("app");
if ($a.hasAttribute("data-options")) f(Qa, {
	target: $a,
	props: { options: !0 }
});
else {
	let e = Je($a), t = await et(chrome.tabs, chrome.storage.session, (e, t) => chrome.runtime.sendMessage({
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
	f(Qa, {
		target: $a,
		props: { navigation: t }
	}), window.addEventListener("unload", e, { once: !0 });
}
