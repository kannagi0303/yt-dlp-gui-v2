import { $ as e, A as t, B as n, Ct as r, D as i, Dt as a, E as o, Et as s, F as c, G as l, I as u, J as d, L as f, M as p, N as m, O as h, P as g, Q as _, R as v, S as y, St as b, T as x, Tt as S, U as C, V as w, W as T, X as E, Y as D, Z as O, _ as k, _t as A, a as j, at as M, b as ee, bt as N, c as P, ct as F, d as I, dt as L, et as R, f as z, ft as B, g as V, gt as H, h as te, ht as U, it as ne, j as re, k as W, l as ie, lt as G, m as ae, mt as K, n as oe, nt as q, o as se, ot as J, p as ce, pt as Y, q as X, r as le, rt as ue, s as de, t as fe, tt as pe, u as me, ut as he, v as ge, vt as _e, w as ve, wt as ye, x as be, xt as xe, y as Se, yt as Z, z as Ce } from "./chunks/framework7-interaction-policy-DAAAblpC.js";
import { C as we, S as Te, T as Ee, _ as De, a as Oe, b as ke, d as Ae, f as je, h as Me, i as Ne, m as Pe, p as Fe, t as Ie, u as Le, v as Re, w as ze, y as Be } from "./chunks/native-host-BTO3Uq3V.js";
import { t as Ve } from "./chunks/url-validation-DQZ5Xl6t.js";
import { n as Q, t as He } from "./chunks/i18n-BntAeK70.js";
import { t as Ue } from "./chunks/site-permission-request-Bs_ZK7_e.js";
// src/popup/popup-host.js
var We = 480, Ge = 25, Ke = 600;
function qe(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t : 0;
}
function Je(e) {
	return Math.max(Ge, Math.min(Ke, Math.ceil(e)));
}
function Ye(e) {
	return e.querySelector(".page-current") || e.querySelector(".page");
}
function Xe(e) {
	return e?.querySelector(":scope > .page-content") || null;
}
function Ze(e) {
	return e?.dataset.name || "";
}
function Qe(e) {
	return [
		"format-grid",
		"smart-select-page",
		"time-range",
		"chapter-range",
		"gallery-format"
	].includes(Ze(e));
}
function $e(e) {
	let t = e.getBoundingClientRect(), n = getComputedStyle(e), r = qe(n.paddingTop), i = qe(n.paddingBottom), a = r;
	for (let n of e.children) {
		if (!n.getClientRects().length) continue;
		let r = n.getBoundingClientRect(), i = getComputedStyle(n), o = r.bottom - t.top + e.scrollTop;
		a = Math.max(a, o + qe(i.marginBottom));
	}
	return Je(a + i);
}
function et(e, t) {
	let n = `${Je(e)}px`;
	document.documentElement.style.height = n, document.body.style.height = n, t.style.height = n;
}
function tt(e) {
	if (!e) return () => {};
	document.documentElement.style.width = `${We}px`, document.body.style.width = `${We}px`, e.style.width = `${We}px`, et(Ge, e);
	let t = 0, n = !1, r = null, i = () => {
		if (t = 0, n) return;
		let i = Ye(e), a = Xe(i);
		if (!a) return;
		let o = Ze(i);
		o === "detail" || o === "gallery-detail" ? (r = $e(a), et(r, e)) : r != null && Qe(i) ? et(r, e) : (r = null, et($e(a), e));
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
var nt = "popupRoute", rt = /^\/gallery\/(0|[1-9]\d*)\/(?:format\/)?$/, it = /^\/item\/(0|[1-9]\d*)\/(?:format\/(video|audio)\/|range\/|subtitle\/)$/, at = /^\/item\/(0|[1-9]\d*)\/(?:time-range|chapter-range)\/$/;
function ot(e) {
	if (typeof e != "string") return "/";
	let t = e.match(at);
	return t ? `/item/${t[1]}/range/` : it.test(e) || rt.test(e) ? e : "/";
}
function st(e, t) {
	return `${nt}:tab:${e}:${Ee(t)}`;
}
async function ct(e, t, n = async () => {}) {
	let [r] = await e.query({
		active: !0,
		currentWindow: !0
	}), i = Number.isInteger(r?.id) ? r.id : null, a = Ee(r?.url || "");
	if (i === null || !a) return {
		key: null,
		route: "/"
	};
	await n(i, a);
	let o = st(i, a);
	return r.status === "loading" ? {
		key: o,
		route: "/"
	} : {
		key: o,
		route: ot((await t.get(o))[o]?.route)
	};
}
function lt(e, t, n) {
	return !t?.key || ot(n) !== n ? Promise.resolve() : e.set({ [t.key]: { route: ot(n) } });
}
// ../assets/site-icons/catalog.json
var ut = [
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
function dt(e) {
	let t;
	try {
		let n = new URL(e);
		if (!["http:", "https:"].includes(n.protocol)) return "";
		t = n.hostname.toLowerCase();
	} catch {
		return "";
	}
	let n = ut.find((e) => e.hosts.some((e) => t === e || t.endsWith(`.${e}`)));
	return n ? `resources/site-icons/${n.file}` : "";
}
// src/shared/gallery-download-mode.js
var ft = "galleryDownloadMode", pt = Object.freeze(["browser-files", "v2-direct"]);
function mt(e) {
	return e === "v2-zip" ? "v2-direct" : pt.includes(e) ? e : "browser-files";
}
function ht(e) {
	return mt(e) === "v2-direct" ? "galleryModeV2Direct" : "galleryModeBrowserFiles";
}
function gt(e) {
	return mt(e) === "browser-files";
}
function _t(e) {
	return [...new Set(e.flatMap((e) => e.media || []).map((e) => {
		let t = new URL(e.url);
		if (!["http:", "https:"].includes(t.protocol) || t.username || t.password) throw Error("Invalid media download URL.");
		return `${t.origin}/*`;
	}))];
}
function vt(e, t) {
	return e.filter((e) => e.downloadUrl).map((e) => ({
		action: "download",
		backend: "g",
		url: e.downloadUrl,
		archiveMode: "files",
		title: e.title,
		sourcePageUrl: t.sourceUrl,
		...e.sourceScope === "timeline" ? { timelineRange: Re(e, t) } : {},
		sourceTabId: t.sourceTabId,
		sourceItemIndex: e.index
	}));
}
// src/shared/analysis-backend-routing.js
function yt(e) {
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
function bt(e, t) {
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
function xt(e, t, n) {
	if (!["y", "g"].includes(t) || !n || !Array.isArray(n.items)) return !1;
	let r = e.analysisByBackend?.[t];
	if (!r) return !0;
	let i = Number(r.startedAt || 0), a = Number(n.startedAt || 0);
	return i && a && i !== a ? a > i : !(!r.analyzing && n.analyzing && i === a);
}
function St(e, t, n) {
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
// src/shared/download-chapter-range.js
function Ct(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters.length : 0;
	return !Array.isArray(t.chapterIndices) || n === 0 ? [] : [...new Set(t.chapterIndices)].filter((e) => Number.isSafeInteger(e) && e >= 0 && e < n).sort((e, t) => e - t);
}
function wt(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters : [], r = Ct(e, t), i = [];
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
// src/shared/download-time-range.js
function Tt(e) {
	if (e == null || e === "") return null;
	let t = Number(e);
	return Number.isSafeInteger(t) && t >= 0 ? t : null;
}
function Et(e = {}) {
	let t = Tt(e.rangeStartSeconds), n = Tt(e.rangeEndSeconds);
	return t !== null && n !== null && n > t ? {
		startSeconds: t,
		endSeconds: n
	} : null;
}
function Dt(e) {
	let t = String(e || "").trim();
	if (!t) return null;
	let n = t.split(":");
	if (n.length < 1 || n.length > 3 || n.some((e) => !/^\d+$/.test(e))) return null;
	let r = n.map(Number);
	return r.some((e) => !Number.isSafeInteger(e)) || n.length >= 2 && r.at(-1) >= 60 || n.length === 3 && r[1] >= 60 ? null : n.length === 1 ? r[0] : n.length === 2 ? r[0] * 60 + r[1] : r[0] * 3600 + r[1] * 60 + r[2];
}
function Ot(e) {
	let t = Tt(e) || 0;
	return [
		Math.floor(t / 3600),
		Math.floor(t % 3600 / 60),
		t % 60
	].map((e) => String(e).padStart(2, "0")).join(":");
}
// src/shared/download-sections.js
function kt(e) {
	if (Number.isSafeInteger(e?.durationMillis) && e.durationMillis > 0) return e.durationMillis;
	let t = Dt(e?.duration), n = Math.max(0, ...(e?.chapters || []).map((e) => Number(e.endMillis) || 0));
	return Math.max(t === null ? 0 : t * 1e3, n) || null;
}
function At(e, t = {}) {
	let n = Et(t), r = Array.isArray(t.customTimeRanges) ? t.customTimeRanges : n ? [{
		startMillis: n.startSeconds * 1e3,
		endMillis: n.endSeconds * 1e3
	}] : [], i = kt(e);
	return jt(r.filter((e) => e && Number.isSafeInteger(e.startMillis) && Number.isSafeInteger(e.endMillis) && e.startMillis >= 0 && e.endMillis > e.startMillis && (i === null || e.endMillis <= i)));
}
function jt(e) {
	let t = /* @__PURE__ */ new Set();
	return e.map(({ startMillis: e, endMillis: t }) => ({
		startMillis: e,
		endMillis: t
	})).sort((e, t) => e.startMillis - t.startMillis).filter((e) => {
		let n = `${e.startMillis}:${e.endMillis}`;
		return !t.has(n) && (t.add(n), !0);
	});
}
function Mt(e, t) {
	return jt([...wt(e, t), ...At(e, t)]);
}
function Nt(e, t) {
	let n = Ct(e, t).length, r = At(e, t).length;
	if (!n && !r) return Q("fullVideo");
	let i = Math.max(1, Mt(e, t).length);
	return Q(n && r ? "rangeSummaryCombined" : n ? "rangeSummaryChapters" : "rangeSummaryCustom", {
		chapters: n,
		ranges: r,
		outputs: i
	});
}
function Pt(e) {
	return Ot(Math.floor(e / 1e3)) + (e % 1e3 ? `.${String(e % 1e3).padStart(3, "0")}` : "");
}
function Ft(e, t, n, r) {
	let i = Math.max(0, Math.min(t, Math.round(e)));
	if (!t || n <= 0 || i === 0 || i === t) return i;
	let a = r.flatMap((e) => [e.startMillis, e.endMillis]).filter((e) => Number.isFinite(e) && e > 0 && e < t).sort((e, t) => e - t);
	if (!a.length) return i;
	let o = a.reduce((e, t) => Math.abs(t - i) < Math.abs(e - i) ? t : e, a[0]);
	return Math.abs(o - i) <= Math.round(t * 10 / n) ? o : i;
}
// src/shared/media-download-options.js
function It(e) {
	let t = String(e.resolution || "").match(/(\d+)\s*x\s*(\d+)/i);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function Lt(e, t) {
	let n = Number(e[t]);
	return Number.isFinite(n) ? n : 0;
}
function Rt(e, t) {
	return It(t) - It(e) || Lt(t, "fps") - Lt(e, "fps") || Lt(t, "bitrate") - Lt(e, "bitrate") || Lt(t, "filesize") - Lt(e, "filesize");
}
function zt(e, t) {
	return Lt(t, "bitrate") - Lt(e, "bitrate") || Lt(t, "sampleRate") - Lt(e, "sampleRate") || Lt(t, "filesize") - Lt(e, "filesize");
}
function Bt(e, t) {
	let n = e.formats || [];
	if (t === "audio") {
		let e = n.filter((e) => e.kind === "audio" && Ut(e)), t = n.filter((e) => e.kind === "muxed" && Ut(e));
		return (e.length ? e : t).slice().sort(zt);
	}
	return n.filter((e) => e.kind === "video" || e.kind === "muxed").slice().sort(Rt);
}
function Vt(e) {
	return ["video", "audio"].filter((t) => Bt(e, t).length > 0);
}
function Ht(e) {
	return (e.subtitles || []).filter((e) => e.language?.toLowerCase() !== "live_chat");
}
function Ut(e) {
	return Wt(e) === "present";
}
function Wt(e) {
	if ([
		"present",
		"absent",
		"unknown"
	].includes(e.audioPresence)) return e.audioPresence;
	let t = String(e.audioCodec || (e.kind === "audio" ? e.codec : "")).trim().toLowerCase();
	return t && t !== "none" || Number(e.sampleRate) > 0 ? "present" : e.kind === "video" ? "unknown" : "absent";
}
function Gt(e, t) {
	let n = String(e || "").trim().toLowerCase();
	return t.some((e) => n.startsWith(e));
}
function Kt(e) {
	return [...new Set(e.filter(Boolean))];
}
function qt(e) {
	let t = e?.audioCodec || e?.codec;
	return Gt(t, ["mp4a", "aac"]) ? "m4a" : Gt(t, ["opus"]) ? "opus" : Gt(t, ["vorbis"]) ? "vorbis" : Gt(t, ["mp3"]) ? "mp3" : [
		"m4a",
		"opus",
		"aac",
		"mp3",
		"flac",
		"vorbis",
		"alac"
	].includes(e?.audioExt || e?.ext) ? e.audioExt || e.ext : "m4a";
}
function Jt(e, t) {
	let n = e.formats || [];
	if (t.contentKind === "audio") return Kt([
		qt(n.find((e) => e.id === t.audioFormatId)),
		"mp3",
		"m4a",
		"flac",
		"opus",
		"aac",
		"vorbis",
		"alac"
	]);
	let r = n.find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : n.find((e) => e.id === t.audioFormatId), a = [];
	return Gt(r?.codec, [
		"h264",
		"h.264",
		"avc",
		"hevc",
		"h265",
		"h.265",
		"av1",
		"av01"
	]) && Gt(i?.audioCodec || i?.codec, [
		"aac",
		"mp4a",
		"mp3"
	]) && a.push("mp4"), Gt(r?.codec, [
		"vp8",
		"vp9",
		"vp09",
		"av1",
		"av01"
	]) && Gt(i?.audioCodec || i?.codec, ["opus", "vorbis"]) && a.push("webm"), r?.kind === "muxed" && [
		"mp4",
		"webm",
		"mkv"
	].includes(r.ext) && a.unshift(r.ext), !i && [
		"mp4",
		"webm",
		"mkv"
	].includes(r?.ext) && a.unshift(r.ext), Kt([...a, "mkv"]);
}
function Yt(e, t) {
	return t.outputFormat ? t.outputFormat : Jt(e, t).at(0) || (t.contentKind === "audio" ? "m4a" : "mkv");
}
function Xt(e, t = "unknown") {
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
function Zt(e, t) {
	if (!t.contentKind) throw Error(Q("noFormats"));
	let n = t.contentKind === "audio", r = e.formats || [], i = n ? null : r.find((e) => e.id === t.videoFormatId), a = r.find((e) => e.id === t.audioFormatId);
	if (n && !a) throw Error(Q("selectAudioFormat"));
	if (!n && !i) throw Error(Q("selectVideoFormat"));
	let o = r.some((e) => e.kind === "audio" && Ut(e));
	if (!n && i.kind === "video" && o && (!a || a.kind !== "audio")) throw Error(Q("selectMergeAudioFormat"));
	let s = !n && i.kind === "muxed", c = Mt(e, t), l = [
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
		subtitleAutoTranslated: !n && !!(t.subtitleAutomatic && t.subtitleAutoTranslated),
		subtitleMode: !n && t.subtitleLanguage && ["download", "embed"].includes(t.subtitleMode) ? t.subtitleMode : "off",
		thumbnailMode: [
			"off",
			"download",
			"embed"
		].includes(t.thumbnailMode) ? t.thumbnailMode : "off",
		chapterMode: l,
		splitChapters: l !== "off",
		downloadTimeRange: null,
		downloadChapterRanges: c,
		outputFormat: t.outputFormat || Yt(e, t),
		playlistScope: "current"
	};
}
// src/popup/subtitle-picker-model.js
var Qt = (e) => e ? e.automatic ? "automatic" : "original" : "none", $t = (e) => e ? JSON.stringify([!!e.automatic, e.language]) : "", en = (e) => String(e.sourceLanguage || e.language || ""), tn = (e) => `${e.sourceLabel || e.label || e.language} (${en(e)})`;
function nn(e) {
	return e.targetLanguage ? e.targetLabel ? `${e.targetLabel} (${e.targetLanguage})` : e.targetLanguage : e.autoTranslated ? e.label || e.language : Q("subtitleNoTranslation");
}
function rn(e) {
	return e ? `${Q(e.automatic ? "subtitleAutomaticTab" : "subtitleOriginalTab")} / ${nn(e)}` : Q("noSubtitles");
}
function an(e, t = {}) {
	return typeof t.subtitleTrackKey == "string" ? e.find((e) => $t(e) === t.subtitleTrackKey) : e.find((e) => e.language === t.subtitleLanguage && (typeof t.subtitleAutomatic != "boolean" || !!e.automatic === t.subtitleAutomatic));
}
var on = (e, t) => e < t ? -1 : +(e > t);
function sn(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) Qt(r) === t && !n.has(en(r)) && n.set(en(r), r);
	return [...n.values()].sort((e, t) => on(e.sourceLabel || e.label || e.language, t.sourceLabel || t.label || t.language) || on(en(e), en(t)));
}
function cn(e, t) {
	let n = (e) => e.targetLanguage ? `${e.targetLabel || e.targetLanguage} (${e.targetLanguage})` : e.autoTranslated ? e.label || e.language : "No translation";
	return e.filter((e) => e.automatic && en(e) === t).sort((e, t) => Number(!!(e.targetLanguage || e.autoTranslated)) - Number(!!(t.targetLanguage || t.autoTranslated)) || on(n(e), n(t)));
}
// src/shared/page-snapshot.js
function ln(e = document, t = location.href) {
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
	let C = x ? n(b.querySelector("ytd-watch-metadata h1, #title h1")?.textContent) : "", w = b ? x ? b.querySelector("video") : null : e.querySelector("video"), T = w || e.querySelector("audio"), E = s("meta[property=\"og:type\"]").toLowerCase(), D = (Array.isArray(f?.["@type"]) ? f["@type"] : [f?.["@type"]]).map((e) => String(e || "").toLowerCase()), O = _ > 0 || E.includes("video") || D.includes("videoobject"), k = v > 0 || E.includes("audio") || D.includes("audioobject"), A = O && k ? "mixed" : O ? "video" : k ? "audio" : "", j = [...e.querySelectorAll("main video, [role=\"main\"] video, article video")].filter((e) => !e.closest?.("aside, nav, footer, header, [aria-hidden=\"true\"]")), M = x ? w : o && j.length === 1 ? j[0] : o && _ === 1 && (f || E.includes("video")) ? w : null, ee = /^https?:\/\/(?:www\.)?instagram\.com\//i.test(t) && /^https?:\/\/[^/]+\/(?:p|reels?|tv)\/[^/?#]+/i.test(t), N = e.querySelector("[role=\"dialog\"]") || e, P = ee && N.querySelectorAll("article").length <= 1 ? [...N.querySelectorAll("article img, main img, [role=\"main\"] img")].filter((e) => e.complete && e.naturalWidth >= 160 && e.naturalHeight >= 160).map((e) => l(e.currentSrc || e.src)).filter(Boolean).slice(0, 4) : [], F = r("meta[property=\"og:url\"]"), I = F ? i(F) === i(t) : o, L = r("meta[name=\"twitter:url\"]"), R = L ? i(L) === i(t) : I, z = [
		...I ? [r("meta[property=\"og:image:secure_url\"]"), r("meta[property=\"og:image\"]")] : [],
		...R ? [r("meta[name=\"twitter:image\"]")] : [],
		...o ? [s("meta[itemprop=\"thumbnailUrl\"]"), e.querySelector("link[rel=\"image_src\"]")?.href] : []
	].map(l).filter(Boolean), B = f?.thumbnailUrl || f?.image, V = [...new Set([
		...(Array.isArray(B) ? B : [B]).slice(0, 8).map(l),
		...p,
		...z
	].filter(Boolean))], H = [...new Set([
		...P,
		...V,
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
		H = [...new Set(t.map(l).filter(Boolean))].filter((e) => {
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
		thumbnailUrl: H[0] || "",
		thumbnailCandidates: H,
		thumbnailMetadataCandidates: V,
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
function un() {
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
function dn(e) {
	try {
		let t = new URL(e);
		if (!/(^|\.)youtube\.com$/i.test(t.hostname)) return "";
		let n = t.pathname === "/watch" ? t.searchParams.get("v") : t.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
		return /^[\w-]{11}$/.test(n || "") ? n : "";
	} catch {
		return "";
	}
}
function fn(e) {
	let t = dn(e?.url);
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
function pn(e, t) {
	let n = dn(e?.url);
	if (!n || n !== t?.videoId || n !== dn(t?.url)) return e;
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
function mn(e = document, t = location.href) {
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
function hn(e) {
	try {
		let t = new URL(e);
		return /(^|\.)(?:x|twitter)\.com$/i.test(t.hostname) && t.pathname.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/)?.[1] || "";
	} catch {
		return "";
	}
}
function gn(e, t) {
	let n = hn(e?.url);
	if (!n) return e;
	let r = t?.postId === n && hn(t?.url) === n && Array.isArray(t.thumbnailCandidates) ? [...new Set(t.thumbnailCandidates.slice(0, 8).filter((e) => {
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
function _n(e) {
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
function vn(e = document, t = location.href) {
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
function yn(e, t) {
	let n = _n(e?.url);
	if (!n) return e;
	let r = t?.profileHandle === n && _n(t?.url) === n, i = [.../* @__PURE__ */ new Set([...e.thumbnailMetadataCandidates || [], ...r && Array.isArray(t.thumbnailCandidates) ? t.thumbnailCandidates : []])].slice(0, 20).filter((e) => {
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
function bn(e) {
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
async function xn(e) {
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
		let e = await t(ln);
		if (!(e?.schemaVersion >= 1 && e.schemaVersion <= 3)) return null;
		let n = e;
		if (hn(e.url)) {
			let r = null;
			try {
				r = await t(mn);
			} catch {}
			n = gn(e, r);
		} else if (_n(e.url)) {
			let r = null;
			try {
				r = await t(vn);
			} catch {}
			n = yn(e, r);
		} else if (dn(e.url)) {
			let r = null;
			try {
				r = await t(un, "MAIN");
			} catch {}
			n = fn(pn(e, r));
		}
		return bn(n);
	} catch {
		return null;
	}
}
// src/popup/popup-track-export.js
var Sn = [
	"mp4",
	"mkv",
	"webm",
	"mov",
	"flv"
], Cn = [
	"mp3",
	"m4a",
	"flac",
	"wav",
	"opus",
	"aac",
	"vorbis",
	"alac"
], wn = (e, ...t) => t.map((e) => String(e || "").trim().toLowerCase().replace(/^\./, "")).find((t) => e.includes(t));
function Tn(e, t, n) {
	let r = Bt(e, "video").find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : Bt(e, "audio").find((e) => e.id === t.audioFormatId), a = an(Ht(e), t);
	return n === "video" && !r || n === "audio" && !i || n === "subtitle" && !a || ![
		"video",
		"audio",
		"subtitle"
	].includes(n) ? null : {
		video: r,
		audio: i,
		subtitle: a,
		preferredExtension: n === "video" ? wn(Sn, r.ext) || "mkv" : n === "audio" ? wn(Cn, i.audioCodec || i.codec, i.audioExt, i.ext) || "m4a" : "srt"
	};
}
function En(e, t, n) {
	let r = Tn(e, t, n);
	if (!r) return null;
	let { video: i, audio: a, subtitle: o, preferredExtension: s } = r;
	return {
		action: "exportTrack",
		exportKind: n,
		url: e.url,
		title: e.title,
		fileName: t.fileName || e.title,
		preferredExtension: s,
		uploadDate: e.uploadDate || "",
		contentKind: n === "audio" ? "audio" : "video",
		videoFormatId: n === "video" ? i.id : "",
		audioFormatId: n === "audio" ? a.id : "",
		videoExt: i?.ext || "",
		audioExt: a?.audioExt || a?.ext || "",
		videoIsMuxed: !1,
		subtitleLanguage: n === "subtitle" ? o.language : "",
		subtitleAutomatic: n === "subtitle" && !!o.automatic,
		subtitleAutoTranslated: n === "subtitle" && !!o.autoTranslated,
		thumbnailMode: n === "video" ? t.thumbnailMode : "off",
		downloadTimeRange: null,
		downloadChapterRanges: n === "subtitle" ? [] : Mt(e, t),
		playlistScope: "current"
	};
}
// src/popup/popup-download-choice.js
var Dn = [
	"off",
	"download",
	"embed"
];
function On(e, t = "off") {
	return Dn.includes(e) ? e : t;
}
function kn(e, t, n) {
	return [t, n].find((t) => e.some((e) => e.id === t)) || e[0]?.id || "";
}
function An(e, t) {
	let n = Bt(e, "audio");
	return t === "audio" ? n : n.filter((e) => e.kind === "audio");
}
function jn(e) {
	return JSON.stringify([Ee(e.url), String(e.id || "")]);
}
function Mn(e, t = {}) {
	return !t.sourceItemIdentity || t.sourceItemIdentity === jn(e) ? t : {};
}
function Nn(e, t = {}, n) {
	t = Mn(e, t);
	let r = Bt(e, "video"), i = Bt(e, "audio"), a = r.length ? "video" : i.length ? "audio" : "", o = {
		contentKind: a,
		videoFormatId: a === "video" ? kn(r, t.videoFormat, e.defaultVideo) : "",
		audioFormatId: kn(a === "audio" ? i : i.filter((e) => e.kind === "audio"), t.audioFormat, e.defaultAudio)
	}, s = Ct(e, t), c = At(e, t), l = On(n?.thumbnailMode), u = a === "video" ? an(Ht(e), t) : null, d = !c.length && !s.length && e.chapterCount > 0 ? On(n?.chapterMode) : "off", f = a ? Jt(e, o) : [], p = f.includes(t.outputFormat) ? t.outputFormat : f[0] || "", m = l === "embed" && p === "webm" && t.outputFormat === "webm" ? "download" : l;
	return {
		...o,
		fileName: typeof t.fileName == "string" ? t.fileName : e.title || "",
		rangeStartSeconds: null,
		rangeEndSeconds: null,
		customTimeRanges: c,
		chapterIndices: s,
		subtitleTrackKey: $t(u),
		subtitleLanguage: u?.language || "",
		subtitleAutomatic: !!u?.automatic,
		subtitleAutoTranslated: !!(u?.automatic && u?.autoTranslated),
		subtitleMode: u ? On(n?.subtitleMode) : "off",
		chapterMode: d,
		splitChapters: d !== "off",
		thumbnailMode: m,
		outputFormat: m === "embed" && p === "webm" ? "mkv" : p
	};
}
function Pn(e, t) {
	return JSON.stringify([
		jn(e),
		t.contentKind,
		t.videoFormatId,
		t.audioFormatId,
		t.subtitleLanguage,
		t.subtitleAutomatic,
		t.fileName,
		t.outputFormat,
		t.rangeStartSeconds,
		t.rangeEndSeconds,
		t.chapterIndices,
		t.thumbnailMode,
		t.subtitleMode,
		t.chapterMode,
		...t.customTimeRanges?.length ? [t.customTimeRanges] : []
	]);
}
// src/popup/popup-page-source.js
function Fn({ captureSnapshot: e, onPage: t, onSnapshot: n, onError: r }) {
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
function In(e, t) {
	let n = e.analysisByBackend.y?.items?.[t], r = e.removedQueueItems;
	return !!(n && r && r.startedAt === e.unifiedAnalysis?.request?.startedAt && r.items?.[t] === jn(n));
}
function Ln(e) {
	let t = (e.analysisByBackend.y?.items || []).map((e, t) => ({
		backend: "y",
		index: t,
		key: `y:${t}`,
		item: e
	})).filter((t) => !In(e, t.index)), n = ze(e.analysisByBackend.g?.items || [], e.sourceUrl).map((e, t) => ({
		backend: "g",
		index: t,
		key: `g:${e.key}`,
		item: e
	})).filter((t) => e.removedQueueItems?.startedAt !== e.unifiedAnalysis?.request?.startedAt || !e.removedQueueItems?.items?.[t.key]);
	return [...t, ...n];
}
function Rn(e, t, n = Ln(e).length) {
	if (n === 1) return !0;
	let r = e.selectionsByBackend[t.backend];
	return t.backend === "y" ? r.has(t.index) : t.item.sourceItemIndices.every((e) => r.has(e));
}
function zn(e) {
	let t = Ln(e);
	return t.filter((n) => Rn(e, n, t.length));
}
function Bn(e, t) {
	return mt(e.galleryModes[t.key] ?? e.galleryDownloadMode);
}
function Vn(e) {
	let t = zn(e);
	return {
		selected: t,
		browserOnly: t.length > 0 && t.every((t) => t.backend === "g" && gt(Bn(e, t.item))),
		disabled: !t.length || e.busy || e.analysisRunning || e.downloadRunning || t.some((t) => t.backend === "y" && !Nn(t.item, e.choices[t.index], e.analysis).contentKind) || t.some((t) => t.backend === "g" && !gt(Bn(e, t.item)) && !t.item.downloadUrl)
	};
}
// src/options/options-source.js
var Hn = "optionsSource";
async function Un(e, t, n) {
	let r = null;
	if (Number.isInteger(e)) try {
		r = {
			tabId: e,
			origin: new URL(Ve(t)).origin
		};
	} catch {}
	await chrome.storage.session.set({ [Hn]: r }), n === "about" ? await chrome.tabs.create({ url: chrome.runtime.getURL("options.html#about") }) : await chrome.runtime.openOptionsPage();
}
async function Wn() {
	let e = (await chrome.storage.session.get(Hn))[Hn];
	return e !== void 0 && await chrome.storage.session.remove(Hn), e;
}
async function Gn(e) {
	if (!e || !Number.isInteger(e.tabId)) return "";
	let t = await chrome.tabs.get(e.tabId).catch(() => null);
	try {
		let n = Ve(t?.url);
		return new URL(n).origin === e.origin ? n : "";
	} catch {
		return "";
	}
}
// src/popup/popup-view-model.js
function Kn(e) {
	let t = e.sourcePageSnapshot;
	if (!t) return "";
	let n = Number(t.mediaWidth), r = Number(t.mediaHeight), i = Number.isFinite(n) && n > 0 && Number.isFinite(r) && r > 0 ? `${Math.round(n)}×${Math.round(r)}` : "";
	return [t.creator, i].filter(Boolean).join(" · ");
}
function qn(e, t) {
	let n = e.analysis?.items?.[t];
	if (!n || In(e, t)) return null;
	let r = Nn(n, e.choices[t], e.analysis), { contentKind: i } = r, a = Bt(n, "video"), o = An(n, i), s = a.find((e) => e.id === r.videoFormatId), c = o.find((e) => e.id === r.audioFormatId), l = At(n, r), u = Ct(n, r), d = !!n.chapters?.length;
	return {
		item: n,
		choice: r,
		contentKinds: Vt(n),
		videoFormats: a,
		audioFormats: o,
		selectedVideo: s,
		selectedAudio: c,
		host: e.analysis?.host,
		outputs: i ? Jt(n, r) : [],
		subtitles: Ht(n),
		customTimeRanges: l,
		chapterIndices: u,
		hasChapters: d,
		showRange: !!(l.length || u.length || d || e.analysis?.alwaysShowDownloadRange),
		rangeSummary: Nt(n, r)
	};
}
function Jn(e, t) {
	let n = ["running", "stopping"].includes(e?.state) && !Number.isFinite(e?.streamProgress?.postprocess), r = (t) => Number.isFinite(e?.streamProgress?.[t]) ? Math.max(0, Math.min(100, e.streamProgress[t])) : 0, i = r("video"), a = r("audio"), o = Math.max(i, a), s = !e?.exportKind || [i, a].some((e) => e > 0 && e < 100);
	return {
		visible: n && s && (i > 0 || a > 0),
		video: t ? o : i,
		audio: t ? o : a
	};
}
function Yn(e) {
	return {
		sourceTabId: e.sourceTabId,
		sourcePageUrl: e.sourceUrl,
		sourceAnalysisStartedAt: e.unifiedAnalysis?.request?.startedAt
	};
}
function Xn(e, t) {
	return !(!e || Number.isInteger(e.sourceTabId) && e.sourceTabId !== t.sourceTabId || Ee(e.sourcePageUrl) !== Ee(t.sourceUrl) || e.sourceAnalysisStartedAt && e.sourceAnalysisStartedAt !== t.unifiedAnalysis?.request?.startedAt);
}
function Zn(e, t, n = `y:${t}`) {
	let r = n.startsWith("y:"), i = e.browserDownloadTask, a = e.currentTask, o = (t) => Xn(t, e) && (n === t.currentSourceItemKey || t.queuedSourceItemKeys?.includes(n) || t.completedSourceItemKeys?.includes(n)), s = (e) => o(e) && ["running", "stopping"].includes(e.state) && (n === e.currentSourceItemKey || e.queuedSourceItemKeys?.includes(n)), c = !r && (s(i) || !s(a) && o(i) && (!o(a) || (i.startedAt || 0) >= (a.startedAt || 0))) ? i : a, l = Xn(c, e), u = l && ["running", "stopping"].includes(c.state), d = c === i ? "browser" : "native";
	if (u && n === c.currentSourceItemKey) {
		let e = Math.max(0, Math.min(100, Number(c.itemPercent) || 0)), t = c.itemStoppingKey === n ? "stopping" : c.state;
		return {
			state: t,
			transport: d,
			percent: e,
			label: t === "stopping" ? Q("stopping") : [
				`${e.toFixed(0)}%`,
				c.speed,
				c.eta ? Q("remaining", { eta: c.eta }) : ""
			].filter(Boolean).join(" · "),
			streamProgress: c.streamProgress,
			exportKind: c.exportKind,
			galleryFeedback: r ? void 0 : c.galleryFeedback
		};
	}
	if (u && c.queuedSourceItemKeys?.includes(n) && (r || !c.completedSourceItemKeys?.includes(n))) return {
		state: "queued",
		transport: d
	};
	if (r) {
		let r = Le(e.currentTask, Yn(e), n), i = qn(e, t);
		if (r && i && r.selectionKey === Pn(i.item, i.choice)) return {
			state: "completed",
			percent: 100,
			label: Q("completed")
		};
	}
	if (l && n === c.currentSourceItemKey && !c.dialogDismissed) {
		if (c.state === "failed") return {
			state: "failed",
			label: c.message || Q("downloadFailed")
		};
		if (c.state === "stopped" && !c.exportKind) return {
			state: "stopped",
			label: Q("downloadStopped")
		};
	}
	return l && !c.exportKind && c.stoppedSourceItemKeys?.includes(n) ? {
		state: "stopped",
		label: Q("downloadStopped")
	} : null;
}
function Qn(e, t, n) {
	let r = gt(n) ? e.browserDownloadTask : e.currentTask;
	return Ne(r, Yn(e), t);
}
function $n(e, t, n) {
	let r = Zn(e, t.index, t.key);
	if (r || !n || n.superseded) return r;
	let i = t.item.sourceScope === "timeline" ? Re(t.item, e) : null;
	return n.rangeKey === Oe(i) ? {
		state: "completed",
		label: Q("completed"),
		galleryFeedback: n
	} : null;
}
function er(e, t) {
	if (!e.analysis?.items?.[t] || In(e, t)) return null;
	let n = Le(e.currentTask, Yn(e), `y:${t}`);
	return n ? {
		taskId: n.taskId,
		path: n.path
	} : null;
}
function tr(e) {
	return [
		"queued",
		"running",
		"stopping"
	].includes(e?.state) ? "pending" : e?.state === "completed" ? "completed" : e?.state === "failed" ? "failed" : "ready";
}
function nr(e) {
	let t = Number(e?.streamProgress?.subtitle) || 0;
	return {
		percent: t,
		visible: ["running", "stopping"].includes(e?.state) && !Number.isFinite(e?.streamProgress?.postprocess) && t > 0 && t < 100
	};
}
function rr(e) {
	let t = e?.streamProgress?.postprocess, n = Number.isFinite(t) ? Math.max(0, Math.min(100, t)) : 0;
	return {
		percent: n,
		visible: ["running", "stopping"].includes(e?.state) && n > 0 && n < 100
	};
}
function ir(e, t) {
	return !!(e.busy || e.analysisRunning || In(e, t) || [
		"queued",
		"running",
		"stopping"
	].includes(Zn(e, t)?.state));
}
function ar(e, t) {
	return !t || e.busy || e.analysisRunning || [
		"queued",
		"running",
		"stopping"
	].includes(Zn(e, t.index, t.key)?.state);
}
// src/popup/popup-controller.js
var or = "YT_DLP_GUI_ANALYSIS_EVENT";
function sr() {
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
		removedQueueItems: null,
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
		cookieSaveRunning: !1,
		cookieSaveMessage: "",
		cookieSaveError: !1,
		preferencesLoaded: !1,
		albumWheelMode: "zoom",
		albumPreferenceSaving: !1,
		albumSettingsMessage: "",
		analysisTools: Me(),
		toolDetection: null,
		toolDetectionRunning: !1,
		toolPreferenceSaving: !1,
		toolSettingsMessage: "",
		toolSettingsError: !1
	};
}
function cr(e) {
	return Math.max(1, Math.min(100, Math.round(Number(e) || 32)));
}
function lr(e) {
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
function ur() {
	let e = t(sr()), n, r = chrome.runtime.getURL("resources/extractor-index.json"), i = 0, a = 0, o = "", s = !1, c = (t) => e.update((e) => ({
		...e,
		...t
	})), l = Fn({
		captureSnapshot: xn,
		onPage(t, n, r) {
			if (c({
				sourceTabId: t.id,
				sourceUrl: t.url || ""
			}), !n) return;
			let i = W(e);
			c({
				pageResetRevision: i.pageResetRevision + +!!r,
				sourcePageSnapshot: null,
				sourcePageTitle: "",
				sourceSiteIconUrl: chrome.runtime.getURL(dt(t.url || "") || "resources/site-icons/Web.svg"),
				analysisRunning: !1,
				busy: !i.analysisRunning && i.busy,
				messageText: "",
				messageError: !1,
				helpUrl: ""
			}), w(t.url || "").catch((n) => {
				!s && W(e).sourceUrl === (t.url || "") && d(n.message, !0);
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
	}), f = (e, t = "") => {
		let n = String(e || "").trim();
		d(Q("analysisFailed", { message: n }), !0, t);
	}, p = (t, n = W(e)) => `${t}:tab:${n.sourceTabId}:${n.analysisStorageScope ?? n.playlistScope}:${Ee(n.sourceUrl)}`;
	function m(e) {
		c({ choices: e }), chrome.storage.session.set({ [p("choices")]: e });
	}
	function h(t, n) {
		let r = W(e).analysis?.items?.[t];
		if (!r) return;
		let i = Ht(r).find((e) => $t(e) === n);
		(!n || i) && g(t, {
			subtitleTrackKey: $t(i),
			subtitleLanguage: i?.language || "",
			subtitleAutomatic: !!i?.automatic
		});
	}
	function g(t, n) {
		let r = W(e), i = r.analysis?.items?.[t];
		if (!i || ir(r, t)) return;
		let a = Mn(i, r.choices[t]);
		m({
			...r.choices,
			[t]: {
				...a,
				...n,
				sourceItemIdentity: jn(i)
			}
		});
	}
	function _(t, n) {
		let r = W(e), i = Ln(r).find((e) => e.backend === "g" && e.index === t);
		if (ar(r, i)) return;
		let a = new Set(r.selectionsByBackend.g);
		for (let e of i.item.sourceItemIndices) n ? a.add(e) : a.delete(e);
		c({ selectionsByBackend: {
			...r.selectionsByBackend,
			g: new Set(a)
		} }), chrome.storage.session.set({ [`${p("selection", r)}:g`]: [...a].sort((e, t) => e - t) });
	}
	function v(t, n = W(e)) {
		if (n.playlistScope !== "current" || t.items?.length !== 1 || !n.sourcePageSnapshot) return;
		let r = t.items[0];
		!String(r.title || "").trim() && n.sourcePageSnapshot.title && (r.title = n.sourcePageSnapshot.title), !String(r.thumbnail || "").trim() && n.sourcePageSnapshot.thumbnailUrl && (r.thumbnail = n.sourcePageSnapshot.thumbnailUrl), !String(r.creator || "").trim() && n.sourcePageSnapshot.creator && (r.creator = n.sourcePageSnapshot.creator), !String(r.duration || "").trim() && Number.isFinite(n.sourcePageSnapshot.mediaDurationSeconds) && n.sourcePageSnapshot.mediaDurationSeconds >= 0 && (r.duration = String(n.sourcePageSnapshot.mediaDurationSeconds));
	}
	function y(t) {
		if (!t?.ok || !t.data?.request) {
			t?.message && f(t.message, t.helpUrl);
			return;
		}
		let n = t.data, r = W(e), i = r.unifiedAnalysis ? {
			ok: !0,
			data: r.unifiedAnalysis
		} : null;
		if (Te(i, t)?.data !== n) return;
		c({
			unifiedAnalysis: n,
			analysisStorageScope: n.request.playlistScope ?? r.analysisStorageScope ?? r.playlistScope
		});
		for (let t of ["y", "g"]) {
			let r = n[t === "y" ? "yt-dlp" : "gallery-dl"], i = r?.status || "pending", a = r?.info || {}, o = ["pending", "analyzing"].includes(i);
			b(t, {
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
			}), c({ analysisErrors: {
				...W(e).analysisErrors,
				[t]: ["failed", "interrupted"].includes(i) || i === "unavailable" && n.request.status === "unavailable" ? a.message || n.request.message || Q("nativeAnalysisFailed") : ""
			} });
		}
		let a = ["y", "g"].filter((e) => ![
			"notMatched",
			"disabled",
			"pending",
			"unavailable"
		].includes(n[e === "y" ? "yt-dlp" : "gallery-dl"]?.status)), o = n.request.status === "analyzing";
		if (c({ analysisRunning: o }), !o && n["yt-dlp"]?.info?.playlistRequired && c({
			playlistScope: "playlist",
			playlistSelectable: !1,
			scopeLabel: Q("fullPlaylist")
		}), !o && n.request.status === "notFound") d(Q("noDownloadableMedia"));
		else if (!o && n.request.status === "unavailable") d();
		else if (!o && n.request.status === "notMatched") c({
			analysis: null,
			analysisView: "idle"
		}), d(Q("noMatchingExtractor"), !0);
		else if (!o && a.length && !a.some((t) => W(e).analysisByBackend[t]?.items?.length)) {
			let r = a.map((e) => n[e === "y" ? "yt-dlp" : "gallery-dl"]?.info?.message || "").filter(Boolean).join(" / ");
			r && !Object.values(W(e).analysisErrors).some(Boolean) && f(r, t.helpUrl);
		}
	}
	function b(t, n) {
		if (!["y", "g"].includes(t)) return;
		let r = W(e);
		if (!xt(r, t, n)) return;
		t === "y" && v(n, r);
		let i = {
			...r.analysisByBackend,
			[t]: n
		}, a = new Set(r.selectionsByBackend[t]), o = r.knownCountsByBackend[t] || 0;
		for (let e = o; e < n.items.length; e += 1) a.add(e);
		for (let e of a) e >= n.items.length && a.delete(e);
		let s = Object.values(i).some((e) => !!e?.analyzing);
		if (c({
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
			analysisView: Object.values(i).some((e) => e?.items?.length) ? "results" : s ? "loading" : "idle",
			analysisRunning: s
		}), !n.analyzing && !n.stopped) {
			let e = `${p("selection")}${t === "g" ? ":g" : ""}`;
			chrome.storage.session.set({ [e]: [...a].sort((e, t) => e - t) });
		}
	}
	async function x(t = i) {
		let n = ++a, r = W(e);
		if (!Number.isInteger(r.sourceTabId) || !r.sourceUrl) return;
		let o = p("choices", r), l = p("removedVideoItems", r), u = p("selection", r), d = p("galleryModes", r), [f, m] = await Promise.all([chrome.storage.session.get([
			o,
			l,
			u,
			`${u}:g`,
			d,
			p("galleryRanges", r)
		]), chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_ANALYSIS_SNAPSHOT",
			request: {
				sourceTabId: r.sourceTabId,
				playlistScope: r.analysisStorageScope ?? r.playlistScope,
				url: r.sourceUrl
			}
		}).catch(() => null)]);
		if (s || t !== i || n !== a) return;
		let h = W(e);
		if (h.unifiedAnalysis !== r.unifiedAnalysis || h.sourceTabId !== r.sourceTabId || h.playlistScope !== r.playlistScope || Ee(h.sourceUrl) !== Ee(r.sourceUrl)) return;
		let g = {
			y: new Set(f[u] || []),
			g: new Set(f[`${u}:g`] || [])
		};
		c({
			choices: f[o] || {},
			removedQueueItems: f[l] || null,
			galleryModes: f[d] || {},
			galleryRanges: f[p("galleryRanges", r)] || {},
			selectionsByBackend: g,
			knownCountsByBackend: {
				y: Array.isArray(f[u]) && m?.data?.data?.["yt-dlp"]?.items?.length || 0,
				g: Array.isArray(f[`${u}:g`]) && m?.data?.data?.["gallery-dl"]?.items?.length || 0
			},
			analysisStorageScope: r.analysisStorageScope ?? r.playlistScope,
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
	function S(t = { state: "idle" }) {
		let n = W(e).currentTask;
		if (n.id && (!t.id || t.id !== n.id && (t.startedAt || 0) < (n.startedAt || 0)) || t.id && t.id === n.id && (t.revision || 0) <= (n.revision || 0)) return;
		let r = ["running", "stopping"].includes(t.state) || ["running", "stopping"].includes(W(e).browserDownloadTask.state);
		if (c({
			currentTask: t,
			downloadRunning: r
		}), t.state === "running") {
			let e = Math.max(0, Math.min(100, Number(t.percent) || 0)), n = [
				t.itemCount > 1 ? `${Math.min(t.itemCount, t.itemIndex || t.completedItems + 1)} / ${t.itemCount}` : "",
				t.downloaded && t.total ? `${t.downloaded} / ${t.total}` : t.downloaded,
				t.speed,
				t.eta ? Q("remaining", { eta: t.eta }) : ""
			].filter(Boolean).join(" · ");
			d(`${t.title || Q("downloading")} · ${e.toFixed(0)}%${n ? ` · ${n}` : ""}`);
		} else t.state === "stopping" ? d(Q("downloadStopping")) : t.state === "stopped" ? d(t.dialogDismissed ? "" : Q("downloadStopped")) : t.state === "completed" ? d(t.itemCount > 1 ? Q("completedItems", { count: t.itemCount }) : Q("completedValue", { value: t.outputPath || t.title || Q("downloadComplete") })) : t.state === "failed" && d(t.message || Q("downloadFailed"), !0, t.helpUrl);
	}
	function C(e, t) {
		if (t.value === "playlist") return "fullPlaylist";
		try {
			let t = new URL(e).hostname.toLowerCase().replace(/^www\./, "");
			if (t === "youtube.com" || t.endsWith(".youtube.com") || t === "youtu.be") return "currentVideo";
		} catch {}
		return "currentPage";
	}
	async function w(t) {
		let a = ++i, s = t.trim();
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
			removedQueueItems: null,
			galleryModes: {},
			galleryRanges: {},
			sourceUrl: s,
			sourceSiteName: Q("recognizing"),
			recognitionText: Q("recognizing"),
			recognitionVisible: !0,
			analysisView: "idle"
		});
		try {
			Ve(s);
			let t = Xt(s), n = new URL(s).hostname.toLowerCase(), r = n.startsWith("www.") ? n.slice(4) : n, i = String(W(e).sourcePageSnapshot?.siteName || "").trim();
			c({
				sourceSiteName: i || r || Q("genericDownload"),
				playlistScope: t.value,
				playlistSelectable: t.selectable,
				scopeLabel: Q(C(s, t))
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
			id: a,
			url: s,
			indexUrl: r
		}), await x(a);
	}
	let T = async ({ data: t }) => {
		if (s || t.id !== i) return;
		if (t.error) {
			c({
				recognized: null,
				recognitionPending: !1,
				recognitionText: t.error,
				recognitionVisible: !0
			});
			return;
		}
		let n = yt(t.result, W(e).sourceUrl), r = String(n.name || "").trim(), a = W(e), o = String(a.sourcePageSnapshot?.siteName || "").trim(), l = a.unifiedAnalysis?.["yt-dlp"]?.info?.playlistRequired ? {
			value: "playlist",
			selectable: !1
		} : Xt(a.sourceUrl, n.y?.sourceScope), u = "";
		try {
			u = new URL(a.sourceUrl).hostname.toLowerCase().replace(/^www\./, "");
		} catch {}
		let d = n.kind === "known" ? {
			youtube: "YouTube",
			reddit: "Reddit",
			twitter: "X / Twitter"
		}[r.toLowerCase()] || r || Q("supportedSite") : o || u || Q("genericDownload");
		c({
			recognized: n,
			playlistScope: l.value,
			playlistSelectable: l.selectable,
			scopeLabel: Q(C(a.sourceUrl, l)),
			recognitionPending: !1,
			sourceSiteName: d,
			recognitionText: n.kind === "known" ? "" : Q("generic"),
			recognitionVisible: n.kind !== "known"
		}), l.value !== a.playlistScope && !a.unifiedAnalysis && (c({ analysisStorageScope: l.value }), await x(t.id));
	};
	function E(t = { state: "idle" }) {
		let n = W(e);
		(t.revision || 0) < (n.browserDownloadTask.revision || 0) || (c({
			browserDownloadTask: t,
			downloadRunning: ["running", "stopping"].includes(t.state) || ["running", "stopping"].includes(n.currentTask.state)
		}), t.state === "failed" && d(t.message || Q("downloadFailed"), !0));
	}
	let D = (e) => {
		e?.type === "YT_DLP_GUI_TASK_EVENT" ? S(e.task) : e?.type === "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT" ? E(e.task) : e?.type === or && e.key === p("analysis") && y(e.response);
	}, O = (e, t) => {
		t === "session" && e.activeTask?.newValue && S(e.activeTask.newValue), t === "session" && e.browserDownloadTask?.newValue && E(e.browserDownloadTask.newValue), t === "local" && (e.v2DownloadDirectory || e.playlistItemLimit || e.galleryDownloadMode || e.analysisToolPreferences || e.analysisToolDetection || e.albumWheelMode) && k();
	};
	async function k() {
		let e = await chrome.storage.local.get([
			"v2DownloadDirectory",
			"playlistItemLimit",
			ft,
			je,
			Ae,
			oe
		]);
		c({
			playlistItemLimit: cr(e.playlistItemLimit),
			outputDirectory: e.v2DownloadDirectory || "",
			galleryDownloadMode: mt(e[ft]),
			analysisTools: Me(e[je]),
			albumWheelMode: le(e[oe]),
			toolDetection: e.analysisToolDetection || null,
			preferencesLoaded: !0
		});
	}
	async function A(t) {
		let n = W(e);
		if (!n.preferencesLoaded || n.albumPreferenceSaving) return;
		let r = le(t);
		c({
			albumWheelMode: r,
			albumPreferenceSaving: !0,
			albumSettingsMessage: ""
		});
		try {
			await chrome.storage.local.set({ [oe]: r });
		} catch (e) {
			c({
				albumWheelMode: n.albumWheelMode,
				albumSettingsMessage: Q("albumSettingsFailed", { message: e.message })
			});
		} finally {
			c({ albumPreferenceSaving: !1 });
		}
	}
	async function j(t, n) {
		let r = W(e);
		if (!["y", "g"].includes(t) || !r.preferencesLoaded || r.busy || r.analysisRunning || r.downloadRunning || r.toolDetectionRunning || r.toolPreferenceSaving) return;
		let i = {
			...r.analysisTools,
			[t]: !!n
		};
		c({
			analysisTools: i,
			toolPreferenceSaving: !0
		});
		try {
			await chrome.storage.local.set({ [je]: i }), c({
				analysisTools: i,
				toolSettingsMessage: "",
				toolSettingsError: !1
			});
		} catch (e) {
			c({
				analysisTools: r.analysisTools,
				toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
				toolSettingsError: !0
			});
		} finally {
			c({ toolPreferenceSaving: !1 });
		}
	}
	async function M() {
		let t = W(e);
		if (!(!t.preferencesLoaded || t.busy || t.analysisRunning || t.downloadRunning || t.toolDetectionRunning || t.toolPreferenceSaving)) {
			c({
				toolDetectionRunning: !0,
				toolSettingsMessage: "",
				toolSettingsError: !1
			});
			try {
				let e = await z();
				if (!e) throw Error(Q("hostRejected"));
				c({ toolSettingsMessage: e.g == null ? Q("toolDetectionLegacy") : Q("toolDetectionDone") });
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
	function ee(t, n = W(e)) {
		return mt(n.galleryModes[t.key] ?? n.galleryDownloadMode);
	}
	async function N(t, n) {
		let r = W(e), i = Ln(r).find((e) => e.key === `g:${t}`);
		if (ar(r, i) || i.item.sourceScope !== "timeline") return;
		let a = {
			...r.galleryRanges,
			[t]: Be(n)
		};
		c({ galleryRanges: a });
		try {
			await chrome.storage.session.set({ [p("galleryRanges", r)]: a });
		} catch (e) {
			c({ galleryRanges: r.galleryRanges }), d(e.message, !0);
		}
	}
	function P(e, t) {
		let n = we([e], t.sourceSiteName, t.sourceUrl);
		return n.timeline &&= {
			...n.timeline,
			range: Re(e, t),
			sourceTabId: t.sourceTabId
		}, n;
	}
	async function F(t, n) {
		let r = W(e);
		if (ar(r, Ln(r).find((e) => e.key === `g:${n}`))) return;
		let i = mt(t), a = { ...r.galleryModes };
		for (let e of ze(r.analysisByBackend.g?.items, r.sourceUrl)) a[e.key] = ee(e, r);
		a[n] = i, c({
			galleryDownloadMode: i,
			galleryModes: a
		});
		try {
			await Promise.all([chrome.storage.local.set({ [ft]: i }), chrome.storage.session.set({ [p("galleryModes", r)]: a })]);
		} catch (e) {
			d(Q("galleryDownloadChoiceSaveFailed", { message: e.message }), !0);
		}
	}
	function I() {
		!s && document.visibilityState === "visible" && B().catch((e) => console.warn("[download-status]", e?.name || "Error"));
	}
	let L;
	function R() {
		!s && document.visibilityState === "visible" && z();
	}
	function z() {
		return L ||= lr({ action: "status" }).then((e) => {
			let t = Fe(e.data);
			return s || c({ toolDetection: t }), t;
		}).catch(() => (s || c({ toolDetection: null }), null)).finally(() => {
			L = null;
		}), L;
	}
	async function B() {
		await Promise.all([chrome.runtime.sendMessage({ type: "YT_DLP_GUI_TASK_STATUS" }).then((e) => {
			e?.ok && S(e.data.task);
		}), chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS" }).then((e) => {
			e?.ok && E(e.task);
		})]);
	}
	async function V(t = null) {
		let n = W(e), r = i;
		if (!n.preferencesLoaded || n.toolDetectionRunning || n.toolPreferenceSaving || n.busy || n.analysisRunning || n.downloadRunning || n.recognitionPending || !n.recognized || t != null && (!["y", "g"].includes(t) || !n.analysisErrors[t])) return;
		let o = t ? [t] : Pe(n.analysisTools);
		if (!o.length) {
			d(Q("selectAnalysisTool"), !0);
			return;
		}
		if (!await Ue([new URL(n.sourceUrl).origin + "/*"])) {
			d(Q("permissionRequired"), !0);
			return;
		}
		if (s || r !== i) return;
		let l = W(e);
		if (l.busy || l.analysisRunning || l.downloadRunning || l.recognitionPending || l.recognized !== n.recognized || l.playlistScope !== n.playlistScope || t && l.unifiedAnalysis !== n.unifiedAnalysis) return;
		let u = t ? n.analysisStorageScope ?? n.playlistScope : n.playlistScope;
		if (a += 1, o.includes("y")) {
			c({ removedQueueItems: null }), chrome.storage.session.remove(p("removedVideoItems", {
				...n,
				analysisStorageScope: u
			})).catch(console.warn);
			let e = { ...l.choices };
			for (let [t, n] of Object.entries(e)) {
				if (n.sourceItemIdentity) continue;
				let r = l.analysis?.items?.[t];
				r ? e[t] = {
					...n,
					sourceItemIdentity: jn(r)
				} : delete e[t];
			}
			m(e);
		}
		let h = bt(o, n.playlistItemLimit), g = t ? {
			...n.analysisByBackend,
			[t]: h[t]
		} : h;
		c({
			busy: !0,
			analysisStorageScope: u,
			unifiedAnalysis: t ? n.unifiedAnalysis : null,
			analysis: g.y,
			analysisByBackend: g,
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
			analysisView: "loading"
		}), d();
		try {
			let a = await lr({
				action: "analyzeIndexedSources",
				analysisTools: o,
				...t ? {
					retryBackend: t,
					retryStartedAt: n.unifiedAnalysis?.request?.startedAt
				} : {},
				url: n.sourceUrl,
				playlistScope: u,
				itemLimit: n.playlistItemLimit,
				sourceTabId: n.sourceTabId
			});
			!s && r === i && n.sourceUrl === W(e).sourceUrl && y(a.data);
		} catch (a) {
			if (!s && r === i && n.sourceUrl === W(e).sourceUrl) {
				if (t) {
					let { switchTo: n, ...r } = St(W(e), t, a.message);
					c(r);
				} else f(a.message, a.helpUrl);
			}
		} finally {
			!s && r === i && n.sourceUrl === W(e).sourceUrl && c({ busy: !1 });
		}
	}
	async function H() {
		let t = W(e);
		if (!t.busy && t.analysisRunning) {
			c({ busy: !0 });
			try {
				try {
					y((await lr({
						action: "cancelAnalysis",
						url: t.sourceUrl,
						playlistScope: t.analysisStorageScope ?? t.playlistScope,
						sourceTabId: t.sourceTabId
					})).data);
				} catch (e) {
					f(e.message, e.helpUrl);
				}
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function te(t) {
		let n = W(e), r = Ln(n), a = r.find((e) => e.key === t);
		if (!a || n.busy || n.analysisRunning) return;
		let o = Zn(n, a.index, t), l = o?.state === "running", u = o?.state === "queued", f = o?.transport === "browser", m = f ? n.browserDownloadTask : n.currentTask;
		if (o?.state === "stopping" || u && m.state !== "running" || !l && r.length <= 1) return;
		let h = n.unifiedAnalysis?.request?.startedAt;
		if (h == null) return;
		let g = i, _ = p("removedVideoItems", n);
		c({ busy: !0 });
		try {
			let n = {
				sourceItemKey: t,
				operation: l ? "stop" : "remove"
			};
			if ((l || u) && f) {
				let e = await chrome.runtime.sendMessage({
					type: "YT_DLP_GUI_BROWSER_DOWNLOAD_ITEM",
					traceId: m.traceId,
					...n
				});
				if (!e?.ok) throw Error(e?.message || Q("downloadItemChanged"));
				E(e.task);
			} else (l || u) && S((await lr({
				action: "changeDownloadItem",
				taskId: m.id,
				...n
			})).data.task);
			if (!l) {
				let n = W(e);
				if (s || g !== i || h !== n.unifiedAnalysis?.request?.startedAt) return;
				let r = n.removedQueueItems?.startedAt === h ? n.removedQueueItems.items : {}, o = a.backend === "y" ? { [a.index]: jn(a.item) } : { [t]: !0 }, l = {
					startedAt: h,
					items: {
						...r,
						...o
					}
				};
				c({ removedQueueItems: l }), await chrome.storage.session.set({ [_]: l });
			}
		} catch (e) {
			d(e.message, !0, e.helpUrl);
		} finally {
			c({ busy: !1 });
		}
	}
	async function U(t, n) {
		let r = W(e), i = Ln(r).find((e) => e.backend === "g" && e.index === t);
		if (ar(r, i)) return;
		let a = Qn(r, i.key, ee(i.item, r));
		if (a && a.taskId === n?.taskId && a.sourceItemKey === n?.sourceItemKey) try {
			if (Number.isInteger(a.lastId)) {
				let e = await chrome.downloads.search({ id: a.lastId });
				if (e[0]?.state !== "complete" || e[0]?.exists === !1) throw Error(Q("downloadItemChanged"));
				await chrome.downloads.show(a.lastId);
			} else if (a.folder) await lr({
				action: "itemOutputAction",
				operation: "folder",
				taskId: a.taskId,
				sourceItemKey: i.key
			});
			else return;
			d(Q("outputFolderOpened"));
		} catch (e) {
			d(e.message, !0, e.helpUrl);
		}
	}
	async function ne(t, n, r) {
		let i = W(e), a = er(i, t);
		if (!a || a.taskId !== r?.taskId || a.path !== r?.path || ir(i, t)) return null;
		try {
			if (n === "copy") return await navigator.clipboard.writeText(a.path), d(Q("outputPathCopied")), null;
			let e = await lr({
				action: "itemOutputAction",
				taskId: a.taskId,
				sourceItemKey: `y:${t}`,
				operation: n
			});
			return e.data?.menu || d(e.data?.openedFolder ? Q("outputFolderOpened") : Q("outputFileOpened")), e.data;
		} catch (e) {
			return d(e.message, !0, e.helpUrl), null;
		}
	}
	async function re(t, n) {
		let r = W(e);
		if (r.busy || r.analysisRunning || r.downloadRunning) return;
		let i = r.analysis?.items?.[t];
		if (!i || In(r, t)) return;
		let a = En(i, Nn(i, r.choices[t], r.analysis), n);
		if (a) {
			c({ busy: !0 });
			try {
				if (!await Ue([`${new URL(i.url).origin}/*`])) {
					d(Q("permissionRequired"), !0);
					return;
				}
				if (!(await lr({ action: "status" })).data?.protocol?.capabilities?.includes("download.track-export.v1")) {
					d(Q("nativeTrackExportUpgradeRequired"), !0);
					return;
				}
				S((await lr({
					...a,
					sourcePageUrl: r.sourceUrl,
					sourceTabId: r.sourceTabId,
					sourceItemIndex: t,
					sourceItemKey: `y:${t}`,
					sourceAnalysisStartedAt: r.unifiedAnalysis?.request?.startedAt
				})).data.task);
			} catch (e) {
				d(e.message || Q("downloadFailed"), !0, e.helpUrl);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function ie(t = null) {
		let n = W(e);
		if (n.busy || n.downloadRunning || n.analysisRunning) return;
		let r = t === null ? zn(n) : Ln(n).filter((e) => e.backend === "g" && e.index === t);
		if (r.length) try {
			let e = r.filter((e) => e.backend === "g").map((e) => ({
				group: e.item,
				mode: ee(e.item, n),
				key: e.key,
				index: e.index
			})), t = e.filter(({ mode: e }) => !gt(e)), i = e.filter(({ mode: e }) => gt(e)), a = n.analysisByBackend.g?.host?.capabilities || [];
			if (e.some(({ group: e }) => e.sourceScope === "timeline") && !a.includes("gallery.timeline.v1")) {
				d(Q("galleryTimelineUpgradeRequired"), !0);
				return;
			}
			if (t.length && !a.includes("download.gallery-post.v1")) {
				d(Q("nativeGalleryDownloadUpgradeRequired"), !0);
				return;
			}
			let o = t.flatMap(({ group: e, key: t, index: r }) => vt([{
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
			let s = r.filter((e) => e.backend === "y").map((e) => {
				let t = Nn(e.item, n.choices[e.index], n.analysis);
				return {
					...Zt(e.item, t),
					sourceSelectionKey: Pn(e.item, t),
					sourcePageUrl: n.sourceUrl,
					sourceTabId: n.sourceTabId,
					sourceItemIndex: e.index,
					sourceItemKey: e.key,
					sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
				};
			}), l = [...s, ...o];
			if (l.length > 100) {
				d(Q("downloadListInvalid"), !0);
				return;
			}
			let u = i.map(({ group: e }) => e), f = [.../* @__PURE__ */ new Set([..._t(u), ...s.map((e) => `${new URL(e.url).origin}/*`)])];
			if (!await Ue(f)) {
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
				l.length && S((await lr({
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
	async function G(t) {
		let n = W(e), r = ze(n.analysisByBackend.g?.items, n.sourceUrl)[t];
		if (r) try {
			if (r.sourceScope === "timeline" && !n.analysisByBackend.g?.host?.capabilities?.includes("gallery.timeline.v1")) throw Error(Q("galleryTimelineUpgradeRequired"));
			if (!await Ue(_t([r]))) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: P(r, n)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			d(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function ae() {
		let t = W(e), n = ze(t.analysisByBackend.g?.items, t.sourceUrl);
		if (!(n.length < 2 || t.busy || t.analysisRunning)) try {
			if (!await Ue(_t(n))) {
				d(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: we(n, t.sourceSiteName, t.sourceUrl)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			d(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function K() {
		let t = W(e);
		if (!t.busy && t.downloadRunning) {
			c({ busy: !0 });
			try {
				let e = [];
				t.browserDownloadTask.state === "running" && e.push(chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STOP" }).then((e) => {
					if (!e?.ok) throw Error(e?.message || Q("downloadStopFailed"));
					E(e.task);
				})), t.currentTask.state === "running" && e.push(lr({ action: "cancelDownload" }).then((e) => S(e.data.task)));
				let n = (await Promise.allSettled(e)).filter((e) => e.status === "rejected").map((e) => String(e.reason?.message || e.reason));
				n.length && d(Q("downloadStopFailed", { message: n.join(" / ") }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function q(t) {
		let n = W(e);
		n.busy || n.analysisRunning || n.downloadRunning || n.playlistScope === t || (c({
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
			removedQueueItems: null,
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
	async function se(e) {
		let t = cr(e);
		c({ playlistItemLimit: t }), await chrome.storage.local.set({ playlistItemLimit: t });
	}
	function J(t, n) {
		let r = W(e);
		if (ir(r, t)) return;
		let i = new Set(r.selectionsByBackend.y);
		n ? i.add(t) : i.delete(t), c({ selectionsByBackend: {
			...r.selectionsByBackend,
			y: new Set(i)
		} }), chrome.storage.session.set({ [p("selection")]: [...i].sort((e, t) => e - t) });
	}
	async function ce(t) {
		let n = W(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning || n.cookieSaveRunning)) {
			c({
				cookieSaveRunning: !0,
				cookieSaveMessage: "",
				cookieSaveError: !1
			});
			try {
				let e = await Gn(t);
				if (!e) {
					c({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let n = await De(e);
				if (!await Ue(n)) {
					c({
						cookieSaveMessage: Q("permissionRequired"),
						cookieSaveError: !0
					});
					return;
				}
				let r = await Gn(t);
				if (!r) {
					c({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let i = await lr({
					action: "saveBrowserCookies",
					url: r,
					sourceTabId: t.tabId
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
	async function Y() {
		let t = W(e);
		if (!(t.busy || t.analysisRunning || t.downloadRunning)) {
			c({ busy: !0 });
			try {
				await lr({ action: "chooseDirectory" }), await k();
			} catch (e) {
				d(e.message, !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	async function X() {
		let t = W(e);
		if (!(t.busy || t.analysisRunning || t.downloadRunning || !t.outputDirectory)) {
			c({ busy: !0 });
			try {
				await lr({ action: "openDirectory" });
			} catch (e) {
				d(Q("openFolderFailed", { message: e.message }), !0);
			} finally {
				c({ busy: !1 });
			}
		}
	}
	function ue() {
		s = !0, i += 1, l.destroy(), n?.terminate(), chrome.runtime.onMessage.removeListener(D), chrome.storage.onChanged.removeListener(O), window.removeEventListener("focus", I), window.removeEventListener("focus", R), document.removeEventListener("visibilitychange", R), document.removeEventListener("visibilitychange", I);
	}
	async function de() {
		chrome.storage.onChanged.addListener(O), window.addEventListener("focus", R), document.addEventListener("visibilitychange", R), await k().catch((e) => c({
			toolSettingsMessage: Q("toolSettingsFailed", { message: e.message }),
			toolSettingsError: !0
		})), await z();
	}
	async function fe() {
		n = new Worker(chrome.runtime.getURL("build/matcher-worker.js"), { type: "module" }), n.onerror = u, n.onmessage = T, chrome.runtime.onMessage.addListener(D), window.addEventListener("focus", I), document.addEventListener("visibilitychange", I), await Promise.all([
			de(),
			l.start(),
			B()
		]);
	}
	return {
		subscribe: e.subscribe,
		init: fe,
		initOptions: de,
		destroy: ue,
		analyze: V,
		retryAnalysis: (e) => V(e),
		stopAnalysis: H,
		setGalleryDownloadMode: F,
		setGalleryRange: N,
		galleryModeForGroup: ee,
		toggleGalleryGroup: _,
		downloadSelected: ie,
		downloadGalleryItem: (e) => ie(e),
		exportTrack: re,
		queueItemAction: te,
		outputItemAction: ne,
		galleryOutputAction: U,
		openGalleryAlbum: G,
		openGalleryAlbumAll: ae,
		stopDownload: K,
		setPlaylistScope: q,
		setPlaylistItemLimit: se,
		toggleSelection: J,
		setChoice: g,
		setSubtitle: h,
		chooseDirectory: Y,
		openDirectory: X,
		saveSiteCookies: ce,
		setAnalysisTool: j,
		setAlbumWheelMode: A,
		detectAnalysisTools: M
	};
}
// src/popup/popup-runtime.js
var $ = ur(), dr = _("<img class=\"blur-cover svelte-147hc70\" alt=\"\" aria-hidden=\"true\"/>"), fr = _("<!> <img class=\"foreground svelte-147hc70\" alt=\"\"/>", 1), pr = _("<img class=\"fallback-icon svelte-147hc70\" alt=\"\"/>"), mr = _("<span class=\"fallback-glyph svelte-147hc70\" aria-hidden=\"true\">▧</span>"), hr = _("<div><!></div>");
function gr(e, t) {
	r(t, !1);
	let n = A(), i = x(t, "sources", 24, () => []), a = x(t, "siteIcon", 8, ""), o = A(0), s = A(!1), l = A(!1), u = A("");
	function d() {
		Z(l, !1), Z(o, J(o) + 1);
	}
	G(() => M(i()), () => {
		Z(n, [...new Set(i().filter((e) => typeof e == "string" && e))]);
	}), G(() => (J(n), J(u)), () => {
		J(n).join("\n") !== J(u) && (Z(u, J(n).join("\n")), Z(o, 0), Z(l, !1), Z(s, !1));
	}), he(), re();
	var f = hr();
	let p;
	var m = Y(f), h = (e) => {
		var t = fr(), r = K(t), i = (e) => {
			var t = dr();
			L(() => c(t, "src", (J(n), J(o), F(() => J(n)[J(o)])))), E(e, t);
		};
		X(r, (e) => {
			J(l) && e(i);
		});
		var a = H(r, 2);
		L(() => c(a, "src", (J(n), J(o), F(() => J(n)[J(o)])))), ue("load", a, () => {
			Z(l, !0);
		}), ue("error", a, d), ne(a), E(e, t);
	}, g = (e) => {
		var t = pr();
		L(() => c(t, "src", a())), ue("error", t, () => {
			Z(s, !0);
		}), ne(t), E(e, t);
	}, _ = (e) => {
		var t = mr();
		E(e, t);
	};
	X(m, (e) => {
		J(o), J(n), F(() => J(o) < J(n).length) ? e(h) : a() && !J(s) ? e(g, 1) : e(_, -1);
	}), S(f), L(() => p = w(f, 1, "source-cover svelte-147hc70", null, p, { loaded: J(l) })), E(e, f), b();
}
// ../assets/icons/Download.svg?raw
var _r = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Download\">\n  <path d=\"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z\" fill=\"currentColor\"/>\n</svg>\n", vr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Check\">\n  <path d=\"M9,16.17L4.83,12L3.41,13.41L9,19L21,7L19.59,5.59L9,16.17Z\" fill=\"currentColor\"/>\n</svg>\n", yr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Close\">\n  <path d=\"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z\" fill=\"currentColor\"/>\n</svg>\n", br = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\">\n  <path fill=\"currentColor\" d=\"M6 6h12v12H6Z\"/>\n</svg>\n", xr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M12 4l1.41 1.41L8.83 10H20v2H8.83l4.58 4.59L12 18l-7-7 7-7z\" transform=\"rotate(180 12 11)\"/></svg>", Sr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"WindowClose\">\n  <path d=\"M13.46,12L19,17.54V19H17.54L12,13.46L6.46,19H5V17.54L10.54,12L5,6.46V5H6.46L12,10.54L17.54,5H19V6.46L13.46,12Z\" fill=\"currentColor\"/>\n</svg>\n", Cr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"LinkVariant\">\n  <path d=\"M10.59,13.41C11,13.8 11,14.44 10.59,14.83C10.2,15.22 9.56,15.22 9.17,14.83C7.22,12.88 7.22,9.71 9.17,7.76V7.76L12.71,4.22C14.66,2.27 17.83,2.27 19.78,4.22C21.73,6.17 21.73,9.34 19.78,11.29L18.29,12.78C18.3,11.96 18.17,11.14 17.89,10.36L18.36,9.88C19.54,8.71 19.54,6.81 18.36,5.64C17.19,4.46 15.29,4.46 14.12,5.64L10.59,9.17C9.41,10.34 9.41,12.24 10.59,13.41M13.41,9.17C13.8,8.78 14.44,8.78 14.83,9.17C16.78,11.12 16.78,14.29 14.83,16.24V16.24L11.29,19.78C9.34,21.73 6.17,21.73 4.22,19.78C2.27,17.83 2.27,14.66 4.22,12.71L5.71,11.22C5.7,12.04 5.83,12.86 6.11,13.65L5.64,14.12C4.46,15.29 4.46,17.19 5.64,18.36C6.81,19.54 8.71,19.54 9.88,18.36L13.41,14.83C14.59,13.66 14.59,11.76 13.41,10.59C13,10.2 13,9.56 13.41,9.17Z\" fill=\"currentColor\"/>\n</svg>\n", wr = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14 3h7v7M21 3L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5\"></path></svg>"), Tr = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4z\"></path></svg>"), Er = _("<span class=\"action-icon svelte-jns3ii\" aria-hidden=\"true\"><!></span>");
function Dr(e, t) {
	r(t, !1);
	let n = x(t, "name", 8, "next");
	re();
	var i = Er(), a = Y(i), o = (e) => {
		var t = wr();
		E(e, t);
	}, s = (e) => {
		var t = O(), n = K(t);
		C(n, () => (M(Cr), F(() => Cr.replace(/<\?xml[^?]*\?>\s*/, "")))), E(e, t);
	}, c = (e) => {
		var t = O(), r = K(t);
		C(r, () => (M(n()), M(_r), M(vr), M(br), M(Sr), M(xr), M(yr), F(() => (n() === "download" ? _r : n() === "check" ? vr : n() === "stop" ? br : n() === "window-close" ? Sr : n() === "arrow-right" ? xr : yr).replace(/<\?xml[^?]*\?>\s*/, "")))), E(e, t);
	}, l = (e) => {
		var t = Tr();
		E(e, t);
	};
	X(a, (e) => {
		n() === "external" ? e(o) : n() === "link-variant" ? e(s, 1) : n() === "download" || n() === "check" || n() === "close" || n() === "stop" || n() === "window-close" || n() === "arrow-right" ? e(c, 2) : e(l, -1);
	}), S(i), E(e, i), b();
}
// src/popup/components/QueueOutputAction.svelte
var Or = _("<button type=\"button\" class=\"output-arrow svelte-7jzuq7\"><!></button>"), kr = _("<div class=\"output-menu svelte-7jzuq7\"><button type=\"button\" class=\"svelte-7jzuq7\"> </button> <button type=\"button\" class=\"svelte-7jzuq7\"> </button> <button type=\"button\" class=\"svelte-7jzuq7\"> </button></div>"), Ar = _("<div class=\"output-action svelte-7jzuq7\"><!> <!></div>");
function jr(e, t) {
	r(t, !1);
	let n = x(t, "index", 8), i = x(t, "record", 8, null), a = x(t, "locked", 8, !1), o = A(null), s = A(!1), l = A(null), u = A();
	async function d() {
		if (J(s) || a() || !i()) return;
		if (J(o)) {
			Z(o, null);
			return;
		}
		let e = i();
		Z(s, !0);
		try {
			let t = await $.outputItemAction(n(), "prepare", e);
			t?.menu && !a() && i()?.taskId === e.taskId && i()?.path === e.path && (Z(l, e), Z(o, t));
		} finally {
			Z(s, !1);
		}
	}
	async function f(e) {
		let t = J(l);
		Z(o, null), await $.outputItemAction(n(), e, t);
	}
	G(() => (M(a()), M(i()), J(l)), () => {
		(a() || i()?.taskId !== J(l)?.taskId || i()?.path !== J(l)?.path) && Z(o, null);
	}), he(), re();
	var m = Ar();
	ue("pointerdown", B, (e) => {
		J(o) && !J(u)?.contains(e.target) && Z(o, null);
	}), ue("keydown", B, (e) => {
		e.key === "Escape" && Z(o, null);
	});
	var h = Y(m), g = (e) => {
		var t = Or();
		Dr(Y(t), { name: "arrow-right" }), S(t), L((e, n, r) => {
			c(t, "title", e), c(t, "aria-label", n), c(t, "aria-expanded", r), c(t, "aria-busy", J(s)), t.disabled = a() || !i();
		}, [
			() => (M(Q), F(() => Q("outputActions"))),
			() => (M(Q), F(() => Q("outputActions"))),
			() => (J(o), F(() => !!J(o)))
		]), q("click", t, d), E(e, t);
	};
	X(h, (e) => {
		(a() || i()) && e(g);
	});
	var _ = H(h, 2), v = (e) => {
		var t = kr(), n = Y(t), r = U(n, !0), i = H(n, 2), a = U(i, !0), s = H(i, 2), c = U(s, !0);
		S(t), L((e, t, s) => {
			n.disabled = (J(o), F(() => !J(o).fileExists)), D(r, e), i.disabled = (J(o), F(() => !J(o).folderExists)), D(a, t), D(c, s);
		}, [
			() => (M(Q), F(() => Q("outputOpenFile"))),
			() => (M(Q), F(() => Q("outputOpenFolder"))),
			() => (M(Q), F(() => Q("outputCopyPath")))
		]), q("click", n, () => f("file")), q("click", i, () => f("folder")), q("click", s, () => f("copy")), E(e, t);
	};
	X(_, (e) => {
		J(o) && e(v);
	}), S(m), p(m, (e) => Z(u, e), () => J(u)), q("focusout", m, (e) => {
		e.currentTarget.contains(e.relatedTarget) || Z(o, null);
	}), E(e, m), b();
}
pe(["focusout", "click"]);
// src/shared/format-display.js
function Mr(e) {
	let t = String(e || "").trim().toLowerCase();
	return t ? /^(av01|av1)/.test(t) ? "AV1" : /^(avc|h\.264|h264)/.test(t) ? "H.264" : /^(hev|hvc|h\.265|h265)/.test(t) ? "H.265" : /^(vp09|vp9)/.test(t) ? "VP9" : /^(vp08|vp8)/.test(t) ? "VP8" : /^(mp4a|aac)/.test(t) ? "AAC" : t.startsWith("opus") ? "Opus" : t.startsWith("vorbis") ? "Vorbis" : t.startsWith("mp3") ? "MP3" : t.split(".")[0].toUpperCase() : "";
}
function Nr(e) {
	let t = Number(e) / 1e3;
	return !Number.isFinite(t) || t <= 0 ? "" : `${Number.isInteger(t) ? t.toFixed(0) : t.toFixed(1)} kHz`;
}
function Pr(e) {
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
function Fr(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? `${Math.round(t)} kbps` : "";
}
function Ir(e, t = !1) {
	let n = Number(e);
	if (!Number.isFinite(n) || n <= 0) return "";
	let r = n >= 0x40000000 ? `${(n / 0x40000000).toFixed(1)} GB` : `${(n / 1048576).toFixed(n >= 0x6400000 ? 0 : 1)} MB`;
	return t ? Q("approximate", { value: r }) : r;
}
function Lr(e, t) {
	if (!e) return Q("noFormats");
	if (t) return [
		e.kind === "muxed" ? "V+A" : "",
		String(e.language || "").trim(),
		Nr(e.sampleRate),
		Mr(e.audioCodec || e.codec),
		Fr(e.bitrate),
		Ir(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
	let n = [Mr(e.codec), e.kind === "muxed" ? Mr(e.audioCodec) : ""].filter(Boolean).join(" + ");
	return [
		e.kind === "muxed" ? "V+A" : "",
		e.resolution,
		e.dynamicRange,
		e.fps ? `${e.fps} fps` : "",
		n,
		Ir(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
}
// src/popup/components/VideoQueueFields.svelte
var Rr = _("<div class=\"result-task\"> </div>"), zr = _("<div class=\"result-field queue-progress svelte-jd0a12\" role=\"progressbar\"><span class=\"field-value\"> </span> <span class=\"queue-progress-inverted svelte-jd0a12\" aria-hidden=\"true\"><span class=\"field-value\"> </span></span></div>"), Br = _("<span class=\"result-field muxed-audio svelte-jd0a12\" aria-disabled=\"true\"> </span>"), Vr = _("<span class=\"field-value\"> </span>"), Hr = _("<span class=\"queue-label svelte-jd0a12\"> </span> <!> <button type=\"button\" class=\"queue-export svelte-jd0a12\"><!></button>", 1), Ur = _("<span class=\"queue-label svelte-jd0a12\"> </span> <!>", 1), Wr = _("<div class=\"result-field queue-progress queue-file-display svelte-jd0a12\" role=\"progressbar\"><span class=\"field-value\"> </span> <span class=\"queue-progress-inverted svelte-jd0a12\" aria-hidden=\"true\"><span class=\"field-value\"> </span></span></div>"), Gr = _("<span class=\"result-field queue-file-display svelte-jd0a12\"><span class=\"field-value\"> </span></span>"), Kr = _("<input type=\"text\" class=\"shared-text-field svelte-jd0a12\" maxlength=\"200\" spellcheck=\"false\"/>"), qr = _("<option> </option>"), Jr = _("<div class=\"result-fields svelte-jd0a12\"><!> <!> <!> <label class=\"queue-label svelte-jd0a12\"> </label> <div class=\"queue-file svelte-jd0a12\"><!> <select class=\"shared-select-field svelte-jd0a12\"></select></div> <!></div>");
function Yr(e, t) {
	r(t, !1);
	let i = A(), a = A(), o = A(), s = A(), l = A(), u = A(), d = A(), p = A(), m = A(), h = A(), _ = A(), y = A(), C = A(), w = A(), k = A(), j = A(), ee = x(t, "model", 8), P = x(t, "index", 8), I = x(t, "locked", 8), R = x(t, "task", 8), z = x(t, "outputRecord", 8, null), B = x(t, "exportLocked", 8, !1);
	G(() => (J(i), J(a), J(o), J(s), J(l), J(u), J(d), M(ee())), () => {
		((e) => {
			Z(i, e.item), Z(a, e.choice), Z(o, e.selectedVideo), Z(s, e.selectedAudio), Z(l, e.audioFormats), Z(u, e.subtitles), Z(d, e.outputs);
		})(ee());
	}), G(() => (J(a), J(o)), () => {
		Z(p, J(a).contentKind === "video" && J(o)?.kind === "muxed");
	}), G(() => (J(a), J(l)), () => {
		Z(m, J(a).contentKind === "audio" || J(l).length > 0);
	}), G(() => (M(R()), J(p)), () => {
		Z(h, Jn(R(), J(p)));
	}), G(() => M(R()), () => {
		Z(_, nr(R()));
	}), G(() => M(R()), () => {
		Z(y, rr(R()));
	}), G(() => (J(a), J(i)), () => {
		Z(C, J(a).fileName || J(i).title || "");
	}), G(() => (J(u), J(a)), () => {
		Z(w, an(J(u), J(a)));
	}), G(() => J(w), () => {
		Z(k, rn(J(w)));
	}), G(() => (J(a), J(o), J(m), J(p), J(s)), () => {
		Z(j, [...J(a).contentKind === "video" ? [{
			kind: "video",
			label: Q("summaryVideo"),
			format: J(o)
		}] : [], ...J(m) ? [{
			kind: "audio",
			label: Q("summaryAudio"),
			format: J(p) ? J(o) : J(s)
		}] : []]);
	}), he(), re();
	var V = O(), ne = K(V), W = (e) => {
		var t = Rr(), n = U(t, !0);
		L((e) => D(n, e), [() => (M(Q), F(() => Q("noFormats")))]), E(e, t);
	}, ie = (e) => {
		var t = Jr(), r = Y(t);
		T(r, 1, () => J(j), (e) => e.kind, (e, t) => {
			let r = N(() => (J(t), J(p), M(Q), M(Lr), F(() => J(t).kind === "audio" && J(p) ? Q("audioFromVideo") : Lr(J(t).format, J(t).kind === "audio")))), o = N(() => (J(h), J(t), F(() => J(h)[J(t).kind])));
			var s = Hr(), l = K(s), u = U(l, !0), d = H(l, 2), f = (e) => {
				var i = zr();
				c(i, "aria-valuemin", 0), c(i, "aria-valuemax", 100);
				let a;
				var s = Y(i), l = U(s, !0), u = H(s, 2), d = Y(u), f = U(d, !0);
				S(u), S(i), L(() => {
					c(i, "aria-label", (J(t), M(J(r)), F(() => `${J(t).label} · ${J(r)}`))), c(i, "aria-valuenow", J(o)), c(i, "title", J(r)), a = n(i, "", a, { "--queue-progress": `${J(o)}%` }), D(l, J(r)), D(f, J(r));
				}), E(e, i);
			}, m = (e) => {
				var t = Br(), n = U(t, !0);
				L(() => {
					c(t, "title", J(r)), D(n, J(r));
				}), E(e, t);
			}, g = (e) => {
				{
					let n = N(() => (M(P()), J(t), F(() => `/item/${P()}/format/${J(t).kind}/`))), i = N(() => I() ? !0 : void 0), a = N(() => I() ? -1 : void 0), o = N(() => (J(t), M(J(r)), F(() => `${J(t).label} · ${J(r)}`)));
					te(e, {
						get href() {
							return J(n);
						},
						class: "result-field queue-format",
						get disabled() {
							return J(i);
						},
						get tabindex() {
							return J(a);
						},
						get title() {
							return J(r);
						},
						get "aria-label"() {
							return J(o);
						},
						children: (e, t) => {
							var n = Vr(), i = U(n, !0);
							L(() => D(i, J(r))), E(e, n);
						},
						$$slots: { default: !0 }
					});
				}
			};
			X(d, (e) => {
				J(h), F(() => J(h).visible) ? e(f) : (J(t), J(p), F(() => J(t).kind === "audio" && J(p)) ? e(m, 1) : e(g, -1));
			});
			var _ = H(d, 2);
			Dr(Y(_), { name: "download" }), S(_), L((e, n, r) => {
				D(u, (J(t), F(() => J(t).label))), c(_, "title", e), c(_, "aria-label", n), _.disabled = r;
			}, [
				() => (M(Q), J(t), F(() => `${Q("download")} · ${J(t).label}`)),
				() => (M(Q), J(t), F(() => `${Q("download")} · ${J(t).label}`)),
				() => (M(I()), M(B()), M(Tn), J(i), J(a), J(t), F(() => I() || B() || !Tn(J(i), J(a), J(t).kind)))
			]), q("click", _, () => $.exportTrack(P(), J(t).kind)), E(e, s);
		});
		var o = H(r, 2), s = (e) => {
			var t = Hr(), r = K(t), i = U(r, !0), a = H(r, 2), o = (e) => {
				var t = zr();
				c(t, "aria-valuemin", 0), c(t, "aria-valuemax", 100);
				let r;
				var i = Y(t), a = U(i, !0), o = H(i, 2), s = Y(o), l = U(s, !0);
				S(o), S(t), L((e) => {
					c(t, "id", `queue-subtitle-${P()}`), c(t, "aria-label", e), c(t, "aria-valuenow", (J(_), F(() => J(_).percent))), c(t, "title", J(k)), r = n(t, "", r, { "--queue-progress": (J(_), F(() => `${J(_).percent}%`)) }), D(a, J(k)), D(l, J(k));
				}, [() => (M(Q), J(k), F(() => `${Q("subtitles")} · ${J(k)}`))]), E(e, t);
			}, s = (e) => {
				{
					let t = N(() => `/item/${P()}/subtitle/`), n = N(() => I() ? !0 : void 0), r = N(() => I() ? -1 : void 0), i = N(() => (M(Q), J(k), F(() => `${Q("subtitles")} · ${J(k)}`)));
					te(e, {
						get href() {
							return J(t);
						},
						class: "result-field queue-format",
						get disabled() {
							return J(n);
						},
						get tabindex() {
							return J(r);
						},
						get title() {
							return J(k);
						},
						get "aria-label"() {
							return J(i);
						},
						children: (e, t) => {
							var n = Vr(), r = U(n, !0);
							L(() => D(r, J(k))), E(e, n);
						},
						$$slots: { default: !0 }
					});
				}
			};
			X(a, (e) => {
				J(_), F(() => J(_).visible) ? e(o) : e(s, -1);
			});
			var l = H(a, 2);
			Dr(Y(l), { name: "download" }), S(l), L((e, t, n) => {
				D(i, e), c(l, "title", t), c(l, "aria-label", n), l.disabled = I() || B() || !J(w);
			}, [
				() => (M(Q), F(() => Q("subtitles"))),
				() => (M(Q), F(() => `${Q("download")} · ${Q("subtitles")}`)),
				() => (M(Q), F(() => `${Q("download")} · ${Q("subtitles")}`))
			]), q("click", l, () => $.exportTrack(P(), "subtitle")), E(e, t);
		};
		X(o, (e) => {
			J(a), J(u), F(() => J(a).contentKind === "video" && J(u).length) && e(s);
		});
		var l = H(o, 2), m = (e) => {
			var t = Ur(), n = K(t), r = U(n, !0), i = H(n, 2);
			{
				let e = N(() => `/item/${P()}/range/`), t = N(() => I() ? !0 : void 0), n = N(() => I() ? -1 : void 0), r = N(() => (M(Q), M(ee()), F(() => `${Q("downloadRange")} · ${ee().rangeSummary}`)));
				te(i, {
					get href() {
						return J(e);
					},
					class: "result-field queue-format queue-range",
					get disabled() {
						return J(t);
					},
					get tabindex() {
						return J(n);
					},
					get title() {
						return M(ee()), F(() => ee().rangeSummary);
					},
					get "aria-label"() {
						return J(r);
					},
					children: (e, t) => {
						var n = Vr(), r = U(n, !0);
						L(() => D(r, (M(ee()), F(() => ee().rangeSummary)))), E(e, n);
					},
					$$slots: { default: !0 }
				});
			}
			L((e) => D(r, e), [() => (M(Q), F(() => Q("downloadRange")))]), E(e, t);
		};
		X(l, (e) => {
			M(ee()), F(() => ee().showRange) && e(m);
		});
		var b = H(l, 2), x = U(b, !0), O = H(b, 2), A = Y(O), R = (e) => {
			var t = Wr();
			c(t, "aria-valuemin", 0), c(t, "aria-valuemax", 100);
			let r;
			var i = Y(t), a = U(i, !0), o = H(i, 2), s = Y(o), l = U(s, !0);
			S(o), S(t), L((e) => {
				c(t, "id", `queue-file-${P()}`), c(t, "aria-label", e), c(t, "aria-valuenow", (J(y), F(() => J(y).percent))), c(t, "title", J(C)), r = n(t, "", r, { "--queue-progress": (J(y), F(() => `${J(y).percent}%`)) }), D(a, J(C)), D(l, J(C));
			}, [() => (M(Q), J(C), F(() => `${Q("fileName")} · ${J(C)}`))]), E(e, t);
		}, V = (e) => {
			var t = Gr(), n = Y(t), r = U(n, !0);
			S(t), L(() => {
				c(t, "id", `queue-file-${P()}`), c(t, "title", J(C)), D(r, J(C));
			}), E(e, t);
		}, ne = (e) => {
			var t = Kr();
			g(t), L(() => {
				c(t, "id", `queue-file-${P()}`), f(t, (J(a), F(() => J(a).fileName))), c(t, "placeholder", (J(i), F(() => J(i).title || ""))), t.disabled = I();
			}), q("input", t, (e) => $.setChoice(P(), { fileName: e.currentTarget.value })), E(e, t);
		};
		X(A, (e) => {
			M(I()), J(y), F(() => I() && J(y).visible) ? e(R) : I() ? e(V, 1) : e(ne, -1);
		});
		var re = H(A, 2);
		T(re, 5, () => J(d), (e) => e, (e, t) => {
			var n = qr(), r = U(n), i = {};
			L(() => {
				D(r, `.${J(t) ?? ""}`), i !== (i = J(t)) && (n.value = (n.__value = i) ?? "");
			}), E(e, n);
		}), S(re);
		var W;
		v(re), S(O), jr(H(O, 2), {
			get index() {
				return P();
			},
			get record() {
				return z();
			},
			get locked() {
				return I();
			}
		}), S(t), L((e, t) => {
			c(b, "for", `queue-file-${P()}`), D(x, e), c(re, "aria-label", t), re.disabled = I(), W !== (W = (J(a), F(() => J(a).outputFormat))) && (re.value = (re.__value = W) ?? "", Ce(re, W));
		}, [() => (M(Q), F(() => Q("fileName"))), () => (M(Q), F(() => Q("output")))]), q("change", re, (e) => $.setChoice(P(), { outputFormat: e.currentTarget.value })), E(e, t);
	};
	X(ne, (e) => {
		J(a), F(() => !J(a).contentKind) ? e(W) : e(ie, -1);
	}), E(e, V), b();
}
pe([
	"click",
	"input",
	"change"
]);
// src/popup/gallery-item-view-model.js
function Xr(e, t, n, r, i) {
	let a = e.sourceScope === "timeline", o = gt(r), s = n?.state === "running" ? Q("downloading") : n?.state === "stopping" ? Q("stopping") : n?.state === "queued" ? Q("galleryQueueWaiting") : n?.state === "completed" ? Q("completed") : n?.state === "failed" ? Q("downloadFailed") : n?.state === "stopped" ? Q("downloadStopped") : Q("galleryQueueReady"), c = n?.galleryFeedback, l = Number.isInteger(c?.mediaCount) && c.mediaCount >= 0 ? c.mediaCount : null, u = Number.isInteger(c?.total) && c.total >= 0 ? c.total : !a && e.media?.length && l !== null && l <= e.media.length ? e.media.length : null, d = a ? Re(e, t) : null, f = c?.postCount, p = l === null ? "" : a || u === null ? Q("galleryMediaCount", { count: l }) : `${l}/${u}`;
	return a && Number.isInteger(f) && f >= 0 && (p = d.kind === "posts" && n?.state !== "completed" ? `${f}/${d.count}` : Q("galleryPostCount", { count: f })), {
		timeline: a,
		status: c?.date ? `${s} · ${c.date}` : s,
		range: d ? ke(d) : "",
		counter: p,
		modeLabel: Q(ht(r)),
		folder: c?.folder || i?.folder || Q(o ? "browserDownloadDestination" : "galleryFolderPending"),
		canDownload: !t.busy && !t.analysisRunning && !t.downloadRunning && (o || !!e.downloadUrl)
	};
}
// src/popup/components/GalleryQueueFields.svelte
var Zr = _("<span class=\"field-value\"> </span><span class=\"gallery-counter svelte-jpcz87\"> </span>", 1), Qr = _("<div class=\"result-field gallery-summary\"><span class=\"field-value\"> </span><span class=\"gallery-counter svelte-jpcz87\"> </span></div>"), $r = _("<span aria-hidden=\"true\"></span>"), ei = _("<button type=\"button\" class=\"gallery-action svelte-jpcz87\"><!></button>"), ti = _("<span class=\"field-value\"> </span>"), ni = _("<div class=\"result-fields gallery-fields svelte-jpcz87\"><span class=\"gallery-label svelte-jpcz87\"> </span> <!> <!> <span class=\"gallery-label svelte-jpcz87\"> </span> <div class=\"result-field gallery-summary\"><span class=\"field-value\"> </span></div> <button type=\"button\" class=\"gallery-action svelte-jpcz87\"><!></button> <span class=\"gallery-label svelte-jpcz87\"> </span> <!></div>");
function ri(e, t) {
	r(t, !1);
	let n = A(), i = A(), a = x(t, "item", 8), o = x(t, "index", 8), s = x(t, "state", 8), l = x(t, "task", 8), u = x(t, "mode", 8), d = x(t, "locked", 8), f = x(t, "output", 8);
	G(() => (M(a()), M(s()), M(l()), M(u()), M(f())), () => {
		Z(n, Xr(a(), s(), l(), u(), f()));
	}), G(() => M(l()), () => {
		Z(i, l()?.state === "running" || l()?.state === "stopping");
	}), he(), re();
	var p = ni(), m = Y(p), h = U(m, !0), g = H(m, 2), _ = (e) => {
		{
			let t = N(() => `/gallery/${o()}/range/`), r = N(() => (M(l()), J(n), F(() => l() ? `${J(n).status} · ${J(n).range}` : J(n).range)));
			te(e, {
				class: "result-field gallery-summary",
				get href() {
					return J(t);
				},
				get title() {
					return J(r);
				},
				children: (e, t) => {
					var r = Zr(), i = K(r), a = U(i, !0), o = H(i), s = U(o, !0);
					L(() => {
						D(a, (M(l()), J(n), F(() => l() ? `${J(n).status} · ${J(n).range}` : J(n).range))), D(s, (J(n), F(() => J(n).counter)));
					}), E(e, r);
				},
				$$slots: { default: !0 }
			});
		}
	}, v = (e) => {
		var t = Qr(), r = Y(t), i = U(r, !0), a = H(r), o = U(a, !0);
		S(t), L(() => {
			c(t, "title", (M(l()), J(n), F(() => l() ? J(n).status : J(n).range || J(n).status))), D(i, (M(l()), J(n), F(() => l() ? J(n).status : J(n).range || J(n).status))), D(o, (J(n), F(() => J(n).counter)));
		}), E(e, t);
	};
	X(g, (e) => {
		J(n), M(d()), F(() => J(n).timeline && !d()) ? e(_) : e(v, -1);
	});
	var y = H(g, 2), C = (e) => {
		var t = $r();
		E(e, t);
	}, w = (e) => {
		var t = ei();
		Dr(Y(t), { name: "download" }), S(t), L((e, r) => {
			t.disabled = (J(n), F(() => !J(n).canDownload)), c(t, "title", e), c(t, "aria-label", r);
		}, [() => (M(Q), F(() => Q("download"))), () => (M(Q), F(() => Q("download")))]), q("click", t, () => $.downloadGalleryItem(o())), E(e, t);
	};
	X(y, (e) => {
		J(i) ? e(C) : e(w, -1);
	});
	var T = H(y, 2), O = U(T, !0), k = H(T, 2), j = Y(k), ee = U(j, !0);
	S(k);
	var P = H(k, 2);
	Dr(Y(P), { name: "arrow-right" }), S(P);
	var I = H(P, 2), R = U(I, !0), z = H(I, 2);
	{
		let e = N(() => `/gallery/${o()}/format/`), t = N(() => d() ? !0 : void 0), r = N(() => d() ? -1 : void 0);
		te(z, {
			class: "result-field gallery-summary gallery-mode",
			get href() {
				return J(e);
			},
			get disabled() {
				return J(t);
			},
			get tabindex() {
				return J(r);
			},
			get title() {
				return J(n), F(() => J(n).modeLabel);
			},
			children: (e, t) => {
				var r = ti(), i = U(r, !0);
				L(() => D(i, (J(n), F(() => J(n).modeLabel)))), E(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	S(p), L((e, t, r, i, a) => {
		D(h, e), D(O, t), c(k, "title", (J(n), F(() => J(n).folder))), D(ee, (J(n), F(() => J(n).folder))), P.disabled = !f() || d(), c(P, "title", r), c(P, "aria-label", i), D(R, a);
	}, [
		() => (M(Q), J(n), F(() => Q(J(n).timeline ? "downloadRange" : "galleryQueueStatus"))),
		() => (M(Q), F(() => Q("galleryQueueFolder"))),
		() => (M(Q), F(() => Q("outputOpenFolder"))),
		() => (M(Q), F(() => Q("outputOpenFolder"))),
		() => (M(Q), F(() => Q("galleryDownloadMode")))
	]), q("click", P, () => $.galleryOutputAction(o(), f())), E(e, p), b();
}
pe(["click"]);
// src/popup/components/ResultCard.svelte
var ii = _("<span class=\"result-title-icon\"><img class=\"site-icon\" alt=\"\"/></span>"), ai = _("<span><!> <span class=\"result-title-text\"> </span></span>"), oi = _("<label class=\"result-select-toggle\"><input type=\"checkbox\"/> <!></label>"), si = _("<span class=\"cover-count\"> </span>"), ci = _("<span class=\"backend-label backend-gallery\">gallery-dl</span>"), li = _("<button type=\"button\"><!></button>"), ui = _("<span class=\"result-date\"> </span>"), di = _("<!> <!> <div class=\"result-album-actions\"><button class=\"result-album-button\"><span> </span><!></button></div>", 1), fi = _("<div class=\"result-task queue-error svelte-imn4zi\" role=\"status\"> </div>"), pi = _("<!> <!>", 1), mi = _("<article><div class=\"result-cover svelte-imn4zi\"><div class=\"result-preview\"><!> <!> <!></div> <!></div> <div class=\"result-content svelte-imn4zi\"><div><!> <!></div> <!> <!></div></article>");
function hi(e, t) {
	r(t, !1);
	let n = A(), i = A(), a = A(), o = A(), l = A(), d = A(), f = A(), p = A(), m = A(), h = A(), _ = A(), v = A(), y = A(), C = A(), T = A(), O = A(), k = A(), j = A(), ee = (e, t = s) => {
		var n = ai();
		let r;
		var i = Y(n), a = (e) => {
			var t = ii(), n = U(t);
			L(() => c(n, "src", (M(I()), F(() => I().sourceSiteIconUrl)))), E(e, t);
		};
		X(i, (e) => {
			t(), M(I()), F(() => t() && I().sourceSiteIconUrl) && e(a);
		});
		var o = H(i, 2), u = U(o, !0);
		S(n), L((e) => {
			r = w(n, 1, "result-title svelte-imn4zi", null, r, {
				"has-site-icon": e,
				"queue-title-pending": J(f) === "pending",
				"queue-title-completed": J(f) === "completed",
				"queue-title-failed": J(f) === "failed",
				"queue-title-ready": J(f) === "ready"
			}), c(o, "title", (J(l), J(k), F(() => J(l)?.label ? `${J(k)} · ${J(l).label}` : J(k)))), D(u, J(k));
		}, [() => t() && !!I().sourceSiteIconUrl]), E(e, n);
	}, P = x(t, "result", 8), I = x(t, "state", 8), R = x(t, "count", 8);
	function z(e) {
		J(i) ? $.toggleGalleryGroup(P().index, e.currentTarget.checked) : $.toggleSelection(P().index, e.currentTarget.checked);
	}
	G(() => M(P()), () => {
		Z(n, P().item);
	}), G(() => M(P()), () => {
		Z(i, P().backend === "g");
	}), G(() => (J(i), M(I()), M(P()), ir), () => {
		Z(a, J(i) ? ar(I(), P()) : ir(I(), P().index));
	}), G(() => (J(i), J(n), M(I())), () => {
		Z(O, J(i) ? $.galleryModeForGroup(J(n), I()) : "");
	}), G(() => (J(i), M(I()), M(P()), J(O)), () => {
		Z(o, J(i) ? Qn(I(), P().key, J(O)) : null);
	}), G(() => (J(i), M(I()), M(P()), J(o), Zn), () => {
		Z(l, J(i) ? $n(I(), P(), J(o)) : Zn(I(), P().index, P().key));
	}), G(() => (J(i), M(I()), M(P())), () => {
		Z(d, J(i) ? null : qn(I(), P().index));
	}), G(() => J(l), () => {
		Z(f, tr(J(l)));
	}), G(() => (J(i), M(I()), M(P())), () => {
		Z(p, J(i) ? null : er(I(), P().index));
	}), G(() => J(l), () => {
		Z(m, J(l)?.state === "stopping");
	}), G(() => (J(l), J(m)), () => {
		Z(h, J(l)?.state === "running" || J(m));
	}), G(() => (J(h), M(R())), () => {
		Z(_, J(h) || R() > 1);
	}), G(() => (J(m), J(h)), () => {
		Z(v, J(m) ? Q("stopping") : J(h) ? Q("stop") : Q("removeQueueItem"));
	}), G(() => (J(l), M(I())), () => {
		Z(y, J(l)?.transport === "browser" ? I().browserDownloadTask : I().currentTask);
	}), G(() => (M(I()), J(m), J(l), J(y)), () => {
		Z(C, I().busy || I().analysisRunning || J(m) || J(l)?.state === "queued" && J(y).state !== "running");
	}), G(() => (M(I()), M(P()), M(R())), () => {
		Z(T, Rn(I(), P(), R()));
	}), G(() => (J(i), J(n), M(I())), () => {
		Z(k, J(i) ? J(n).canonicalTitle || [I().sourceSiteName, J(n).creator && `@${J(n).creator.replace(/^@/, "")}`].filter(Boolean).join(" · ") || J(n).title : J(n).title || J(n).url);
	}), G(() => J(n), () => {
		Z(j, String(J(n).date || "").replace("T", " ").replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, ""));
	}), he(), re();
	var B = mi();
	let V;
	var te = Y(B), ne = Y(te), W = Y(ne);
	{
		let e = N(() => (J(n), F(() => [J(n).thumbnail].filter(Boolean))));
		gr(W, {
			get sources() {
				return J(e);
			},
			get siteIcon() {
				return M(I()), F(() => I().sourceSiteIconUrl);
			}
		});
	}
	var ie = H(W, 2), ae = (e) => {
		var t = oi(), n = Y(t);
		g(n);
		var r = H(n, 2), i = (e) => {
			Dr(e, { name: "check" });
		};
		X(r, (e) => {
			J(T) && e(i);
		}), S(t), L(() => {
			c(n, "aria-label", J(k)), u(n, J(T)), n.disabled = J(a);
		}), q("change", n, z), E(e, t);
	};
	X(ie, (e) => {
		R() > 1 && e(ae);
	});
	var oe = H(ie, 2), se = (e) => {
		var t = si(), r = U(t, !0);
		L((e) => D(r, e), [() => (J(i), M(Q), J(n), M(Pr), F(() => J(i) ? Q("galleryMediaCount", { count: J(n).media.length }) : Pr(J(n).duration)))]), E(e, t);
	};
	X(oe, (e) => {
		J(i), J(n), F(() => J(i) || J(n).duration) && e(se);
	}), S(ne);
	var ce = H(ne, 2), le = (e) => {
		var t = ci();
		E(e, t);
	};
	X(ce, (e) => {
		J(i) && e(le);
	}), S(te);
	var ue = H(te, 2), de = Y(ue);
	let fe;
	var pe = Y(de);
	ee(pe, () => J(i));
	var me = H(pe, 2), ge = (e) => {
		var t = li();
		let n;
		var r = Y(t);
		{
			let e = N(() => J(h) ? "stop" : "window-close");
			Dr(r, { get name() {
				return J(e);
			} });
		}
		S(t), L(() => {
			n = w(t, 1, "queue-item-action svelte-imn4zi", null, n, { remove: !J(h) }), c(t, "title", J(v)), c(t, "aria-label", J(v)), t.disabled = J(C);
		}), q("click", t, () => $.queueItemAction(P().key)), E(e, t);
	};
	X(me, (e) => {
		J(_) && e(ge);
	}), S(de);
	var _e = H(de, 2), ve = (e) => {
		var t = di(), r = K(t), i = (e) => {
			var t = ui(), n = U(t, !0);
			L(() => D(n, J(j))), E(e, t);
		};
		X(r, (e) => {
			J(j) && !J(l) && e(i);
		});
		var s = H(r, 2);
		ri(s, {
			get item() {
				return J(n);
			},
			get index() {
				return M(P()), F(() => P().index);
			},
			get state() {
				return I();
			},
			get task() {
				return J(l);
			},
			get mode() {
				return J(O);
			},
			get locked() {
				return J(a);
			},
			get output() {
				return J(o);
			}
		});
		var c = H(s, 2), u = Y(c), d = Y(u), f = U(d, !0);
		Dr(H(d), { name: "external" }), S(u), S(c), L((e) => {
			u.disabled = J(a), D(f, e);
		}, [() => (M(Q), F(() => Q("album")))]), q("click", u, () => $.openGalleryAlbum(P().index)), E(e, t);
	}, ye = (e) => {
		var t = pi(), n = K(t), r = (e) => {
			var t = fi(), n = U(t, !0);
			L(() => D(n, (J(l), F(() => J(l).label)))), E(e, t);
		};
		X(n, (e) => {
			J(l), F(() => J(l)?.state === "failed") && e(r);
		}), Yr(H(n, 2), {
			get model() {
				return J(d);
			},
			get index() {
				return M(P()), F(() => P().index);
			},
			get locked() {
				return J(a);
			},
			get task() {
				return J(l);
			},
			get outputRecord() {
				return J(p);
			},
			get exportLocked() {
				return M(I()), F(() => I().downloadRunning);
			}
		}), E(e, t);
	};
	X(_e, (e) => {
		J(i) ? e(ve) : J(d) && e(ye, 1);
	});
	var be = H(_e, 2), xe = (e) => {
		var t = fi(), n = U(t, !0);
		L(() => D(n, (J(l), F(() => J(l).label)))), E(e, t);
	};
	X(be, (e) => {
		J(i), J(l), F(() => J(i) && J(l)?.state === "failed") && e(xe);
	}), S(ue), S(B), L(() => {
		V = w(B, 1, "result-card svelte-imn4zi", null, V, { "video-queue-item": !J(i) }), c(B, "aria-label", `${J(i) ? "gallery-dl" : "yt-dlp"} · ${J(k)}`), fe = w(de, 1, "queue-title-row svelte-imn4zi", null, fe, { "with-action": J(_) });
	}), E(e, B), b();
}
pe(["change", "click"]);
// src/popup/components/AnalysisQueueCard.svelte
var gi = _("<article class=\"result-card analysis-queue-item svelte-7gxr0w\"><!> <div class=\"result-content\"><div class=\"pending-title svelte-7gxr0w\" role=\"status\"><!> <span> </span></div></div></article>");
function _i(e, t) {
	r(t, !1);
	let n = A(), i = A(), a = x(t, "state", 8);
	G(() => M(a()), () => {
		Z(n, a().sourcePageSnapshot);
	}), G(() => (J(n), M(a())), () => {
		Z(i, J(n)?.title || a().sourcePageTitle || a().sourceSiteName);
	}), he(), re();
	var o = gi(), s = Y(o);
	{
		let e = N(() => (J(n), F(() => J(n)?.thumbnailCandidates?.length ? J(n).thumbnailCandidates : [J(n)?.thumbnailUrl])));
		gr(s, {
			get sources() {
				return J(e);
			},
			get siteIcon() {
				return M(a()), F(() => a().sourceSiteIconUrl);
			}
		});
	}
	var l = H(s, 2), u = Y(l), d = Y(u);
	k(d, {});
	var f = H(d, 2), p = U(f, !0);
	S(u), S(l), S(o), L((e) => {
		c(u, "aria-label", e), D(p, J(i));
	}, [() => (M(Q), F(() => Q("analyzingPage")))]), E(e, o), b();
}
// ../assets/icons/PlayBoxOutline.svg?raw
var vi = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlayBoxOutline\"><path fill=\"currentColor\" d=\"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M10,8V16L15,12L10,8Z\"/></svg>\n", yi = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlaylistPlay\"><path fill=\"currentColor\" d=\"M3 10H14V12H3V10M3 6H14V8H3V6M3 14H10V16H3V14M16 13V21L22 17L16 13Z\"/></svg>\n", bi = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-label=\"ImageMultipleOutline\">\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <rect x=\"6\" y=\"3\" width=\"15\" height=\"15\" rx=\"2\"/>\n    <path d=\"M3 7v12a2 2 0 0 0 2 2h12M7 16l4-5 3 3 2-2 4 4\"/>\n    <circle cx=\"16.5\" cy=\"7.5\" r=\"1\"/>\n  </g>\n</svg>\n", xi = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Multimedia\">\n  <path d=\"M9 13V5C9 3.9 9.9 3 11 3H20C21.1 3 22 3.9 22 5V11H18.57L17.29 9.26C17.23 9.17 17.11 9.17 17.05 9.26L15.06 12C15 12.06 14.88 12.07 14.82 12L13.39 10.25C13.33 10.18 13.22 10.18 13.16 10.25L11.05 12.91C10.97 13 11.04 13.15 11.16 13.15H17.5V15H11C9.89 15 9 14.11 9 13M6 22V21H4V22H2V2H4V3H6V2H8.39C7.54 2.74 7 3.8 7 5V13C7 15.21 8.79 17 11 17H15.7C14.67 17.83 14 19.08 14 20.5C14 21.03 14.11 21.53 14.28 22H6M4 7H6V5H4V7M4 11H6V9H4V11M4 15H6V13H4V15M6 19V17H4V19H6M23 13V15H21V20.5C21 21.88 19.88 23 18.5 23S16 21.88 16 20.5 17.12 18 18.5 18C18.86 18 19.19 18.07 19.5 18.21V13H23Z\" fill=\"currentColor\"/>\n</svg>\n";
// src/shared/source-capabilities.js
function Si(e, t) {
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
var Ci = _("<span role=\"img\"></span>"), wi = _("<span class=\"source-capabilities\"></span>");
function Ti(e, t) {
	r(t, !1);
	let n = A(), i = x(t, "recognized", 8), a = x(t, "detection", 8), o = {
		video: vi,
		playlist: yi,
		gallery: bi,
		media: xi
	};
	G(() => (M(i()), M(a())), () => {
		Z(n, Si(i(), a()));
	}), he(), re();
	var s = wi();
	T(s, 5, () => J(n), l, (e, t) => {
		var n = Ci();
		C(n, () => (J(t), F(() => o[J(t).name].replace(/<\?xml[^?]*\?>\s*/, ""))), !0), S(n), L(() => {
			w(n, 1, `source-capability capability-${J(t), F(() => J(t).kind) ?? ""}`), c(n, "aria-label", (J(t), F(() => J(t).kind === "gallery" ? "gallery-dl" : "yt-dlp")));
		}), E(e, n);
	}), S(s), E(e, s), b();
}
// src/popup/pages/HomePage.svelte
var Ei = _("<img class=\"site-icon\" alt=\"\"/>"), Di = _("<span class=\"site-identity\"><!> <span class=\"site-name\"> </span></span>"), Oi = _("<!> <!>", 1), ki = _("<div class=\"analysis-error-actions\"><span> </span> <!></div> <div> </div>", 1), Ai = _("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-heading\"><div class=\"source-card-title\"> </div> <!></div> <span class=\"result-date\"> </span></div></article>"), ji = _("<div class=\"result-card-stack\"><!> <!></div>"), Mi = _(" <!>", 1), Ni = _("<button type=\"button\" class=\"button button-small button-fill primary-action\"> </button>"), Pi = _("<div class=\"download-toolbar\"><!> <button class=\"download-location result-field\"> </button> <!></div>"), Fi = _("<!> <!> <!> <!> <!> <!> <!> <!> <!> <!> <!>", 1);
function Ii(e, t) {
	r(t, !1);
	let n = () => h($, "$controller", a), [a, o] = i(), s = A(), u = A(), d = A(), f = A(), p = A(), m = A("");
	async function g(e) {
		Z(m, "");
		try {
			await Un(J(s).sourceTabId, J(s).sourceUrl, e);
		} catch {
			Z(m, Q("optionsOpenFailed"));
		}
	}
	G(() => n(), () => {
		Z(s, n());
	}), G(() => J(s), () => {
		Z(u, Ln(J(s)));
	}), G(() => J(s), () => {
		Z(d, Vn(J(s)));
	}), G(() => J(s), () => {
		Z(f, J(s).sourcePageSnapshot);
	}), G(() => J(s), () => {
		Z(p, ze(J(s).analysisByBackend.g?.items || [], J(s).sourceUrl));
	}), he(), re(), P(e, {
		name: "home",
		class: "home-page",
		children: (e, t) => {
			var n = Fi(), r = K(n);
			ie(r, {
				class: "home-navbar",
				children: (e, t) => {
					var n = Oi(), r = K(n);
					me(r, {
						children: (e, t) => {
							var n = Di(), r = Y(n), i = (e) => {
								var t = Ei();
								L(() => c(t, "src", (J(s), F(() => J(s).sourceSiteIconUrl)))), E(e, t);
							};
							X(r, (e) => {
								J(s), F(() => J(s).sourceSiteIconUrl) && e(i);
							});
							var a = H(r, 2), o = U(a, !0);
							S(n), L(() => D(o, (J(s), F(() => J(s).sourceSiteName || "yt-dlp-gui")))), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = H(r, 2);
					I(i, {
						children: (e, t) => {
							var n = Oi(), r = K(n);
							{
								let e = N(() => (J(s), F(() => J(s).busy || J(s).analysisRunning || J(s).downloadRunning)));
								V(r, {
									small: !0,
									onClick: g,
									get disabled() {
										return J(e);
									},
									children: (e, t) => {
										ye();
										var n = R();
										L((e) => D(n, e), [() => (M(Q), F(() => Q("settings")))]), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							var i = H(r, 2), a = (e) => {
								V(e, {
									small: !0,
									fill: !0,
									get disabled() {
										return J(s), F(() => J(s).busy);
									},
									onClick: () => $.stopAnalysis(),
									children: (e, t) => {
										ye();
										var n = R();
										L((e) => D(n, e), [() => (M(Q), F(() => Q("stop")))]), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}, o = (e) => {
								{
									let t = N(() => (J(s), F(() => !J(s).preferencesLoaded || J(s).toolDetectionRunning || J(s).toolPreferenceSaving || !J(s).analysisTools.y && !J(s).analysisTools.g || !J(s).recognized || J(s).recognitionPending || J(s).busy || J(s).downloadRunning)));
									V(e, {
										small: !0,
										fill: !0,
										get disabled() {
											return J(t);
										},
										onClick: () => $.analyze(),
										children: (e, t) => {
											ye();
											var n = R();
											L((e) => D(n, e), [() => (M(Q), F(() => Q("analyze")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							X(i, (e) => {
								J(s), F(() => J(s).analysisRunning) ? e(a) : e(o, -1);
							}), E(e, n);
						},
						$$slots: { default: !0 }
					}), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = H(r, 2), a = (e) => {
				ge(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						ye();
						var n = R();
						L(() => D(n, J(m))), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			X(i, (e) => {
				J(m) && e(a);
			});
			var o = H(i, 2), h = (e) => {
				ge(e, {
					inset: !0,
					children: (e, t) => {
						ye();
						var n = R();
						L((e) => D(n, e), [() => (M(Q), F(() => Q("selectAnalysisTool")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			X(o, (e) => {
				J(s), F(() => J(s).preferencesLoaded && !J(s).analysisTools.y && !J(s).analysisTools.g) && e(h);
			});
			var _ = H(o, 2);
			T(_, 0, () => ["y", "g"], l, (e, t) => {
				let n = N(() => t === "y" ? "yt-dlp" : "gallery-dl"), r = N(() => (J(s), M(J(n)), F(() => J(s).unifiedAnalysis?.[J(n)]?.info?.reason === "dependencyMissing")));
				var i = O(), a = K(i), o = (e) => {
					ge(e, {
						strong: !0,
						inset: !0,
						children: (e, i) => {
							var a = ki(), o = K(a), c = Y(o), l = U(c, !0), u = H(c, 2), d = (e) => {
								V(e, {
									small: !0,
									outline: !0,
									onClick: () => g("about"),
									children: (e, t) => {
										ye();
										var n = R();
										L((e) => D(n, e), [() => (M(Q), F(() => Q("sharedDependencyTools")))]), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}, f = (e) => {
								{
									let n = N(() => (J(s), F(() => J(s).busy || J(s).analysisRunning || J(s).downloadRunning || J(s).recognitionPending)));
									V(e, {
										small: !0,
										outline: !0,
										get disabled() {
											return J(n);
										},
										onClick: () => $.retryAnalysis(t),
										children: (e, t) => {
											ye();
											var n = R();
											L((e) => D(n, e), [() => (M(Q), F(() => Q("retryAnalysis")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							X(u, (e) => {
								J(r) ? e(d) : e(f, -1);
							}), S(o);
							var p = H(o, 2), m = U(p, !0);
							L((e) => {
								D(l, J(n)), D(m, e);
							}, [() => (M(J(r)), M(Q), M(J(n)), J(s), F(() => J(r) ? Q("applicationDependencyMissing", { tool: J(n) }) : t === "g" && J(s).analysisByBackend.g?.items?.length ? Q("galleryAnalysisWarning", { message: J(s).analysisErrors[t] }) : J(s).analysisErrors[t]))]), E(e, a);
						},
						$$slots: { default: !0 }
					});
				};
				X(a, (e) => {
					J(s), F(() => J(s).analysisErrors[t]) && e(o);
				}), E(e, i);
			});
			var v = H(_, 2), y = (e) => {
				ge(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						ye();
						var n = R();
						L(() => D(n, (J(s), F(() => J(s).recognitionText)))), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			X(v, (e) => {
				J(s), F(() => !J(s).recognitionPending && !J(s).recognized) && e(y);
			});
			var b = H(v, 2), x = (e) => {
				var t = Ai(), n = Y(t);
				{
					let e = N(() => (J(f), F(() => J(f)?.thumbnailCandidates?.length ? J(f).thumbnailCandidates : [J(f)?.thumbnailUrl])));
					gr(n, {
						get sources() {
							return J(e);
						},
						get siteIcon() {
							return J(s), F(() => J(s).sourceSiteIconUrl);
						}
					});
				}
				var r = H(n, 2), i = Y(r), a = Y(i), o = U(a, !0);
				Ti(H(a, 2), {
					get recognized() {
						return J(s), F(() => J(s).recognized);
					},
					get detection() {
						return J(s), F(() => J(s).toolDetection);
					}
				}), S(i);
				var c = H(i, 2), l = U(c, !0);
				S(r), S(t), L((e) => {
					D(o, (J(f), J(s), F(() => J(f)?.title || J(s).sourceSiteName))), D(l, e);
				}, [() => (M(Kn), J(s), F(() => Kn(J(s))))]), E(e, t);
			};
			X(b, (e) => {
				J(u), J(s), J(f), F(() => !J(u).length && !J(s).analysisRunning && (J(s).recognized || J(f)?.title || J(f)?.thumbnailUrl || J(f)?.thumbnailCandidates?.length)) && e(x);
			});
			var C = H(b, 2), w = (e) => {
				ge(e, {
					inset: !0,
					children: (e, t) => {
						de(e, {
							strong: !0,
							children: (e, t) => {
								var n = Oi(), r = K(n);
								{
									let e = N(() => (J(s), F(() => J(s).playlistScope === "current")));
									V(r, {
										get active() {
											return J(e);
										},
										onClick: () => $.setPlaylistScope("current"),
										children: (e, t) => {
											ye();
											var n = R();
											L((e) => D(n, e), [() => (M(Q), F(() => Q("currentVideo")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
								var i = H(r, 2);
								{
									let e = N(() => (J(s), F(() => J(s).playlistScope === "playlist")));
									V(i, {
										get active() {
											return J(e);
										},
										onClick: () => $.setPlaylistScope("playlist"),
										children: (e, t) => {
											ye();
											var n = R();
											L((e) => D(n, e), [() => (M(Q), F(() => Q("fullPlaylist")))]), E(e, n);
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
			X(C, (e) => {
				J(s), F(() => J(s).playlistSelectable) && e(w);
			});
			var k = H(C, 2), A = (e) => {
				ge(e, {
					inset: !0,
					children: (e, t) => {
						{
							let t = N(() => (J(s), F(() => J(s).busy || J(s).analysisRunning)));
							V(e, {
								outline: !0,
								get disabled() {
									return J(t);
								},
								onClick: () => $.openGalleryAlbumAll(),
								children: (e, t) => {
									ye();
									var n = R();
									L((e) => D(n, e), [() => (M(Q), F(() => Q("openAllPostsInNewTab")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					},
					$$slots: { default: !0 }
				});
			};
			X(k, (e) => {
				J(p), F(() => J(p).length > 1) && e(A);
			});
			var j = H(k, 2), ee = (e) => {
				var t = ji(), n = Y(t);
				T(n, 1, () => J(u), (e) => e.key, (e, t) => {
					hi(e, {
						get result() {
							return J(t);
						},
						get state() {
							return J(s);
						},
						get count() {
							return J(u), F(() => J(u).length);
						}
					});
				});
				var r = H(n, 2), i = (e) => {
					_i(e, { get state() {
						return J(s);
					} });
				};
				X(r, (e) => {
					J(s), F(() => J(s).analysisRunning) && e(i);
				}), S(t), L(() => c(t, "aria-busy", (J(s), F(() => J(s).analysisRunning)))), E(e, t);
			};
			X(j, (e) => {
				J(u), J(s), F(() => J(u).length || J(s).analysisRunning) && e(ee);
			});
			var P = H(j, 2), z = (e) => {
				ge(e, {
					strong: !0,
					inset: !0,
					role: "status",
					children: (e, t) => {
						ye();
						var n = Mi(), r = K(n), i = H(r), a = (e) => {
							V(e, {
								get href() {
									return J(s), F(() => J(s).helpUrl);
								},
								target: "_blank",
								external: !0,
								children: (e, t) => {
									ye();
									var n = R();
									L((e) => D(n, e), [() => (M(Q), F(() => Q("nativeHostGitHub")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						};
						X(i, (e) => {
							J(s), F(() => J(s).helpUrl) && e(a);
						}), L(() => D(r, `${J(s), F(() => J(s).messageText) ?? ""} `)), E(e, n);
					},
					$$slots: { default: !0 }
				});
			}, B = xe(() => (J(s), F(() => J(s).messageText && (J(s).messageError || ![
				"running",
				"stopping",
				"completed"
			].includes(J(s).currentTask?.state)))));
			X(P, (e) => {
				J(B) && e(z);
			});
			var te = H(P, 2);
			se(te, {
				bottom: !0,
				class: "download-toolbar-shell",
				children: (e, t) => {
					var n = Pi(), r = Y(n);
					{
						let e = N(() => (J(s), J(d), F(() => J(s).busy || J(s).analysisRunning || J(s).downloadRunning || J(d).browserOnly)));
						V(r, {
							small: !0,
							fill: !0,
							get disabled() {
								return J(e);
							},
							onClick: () => $.chooseDirectory(),
							children: (e, t) => {
								ye();
								var n = R();
								L((e) => D(n, e), [() => (M(Q), F(() => Q("chooseFolder")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
					var i = H(r, 2), a = U(i, !0), o = H(i, 2), l = (e) => {
						{
							let t = N(() => (J(s), F(() => J(s).busy || J(s).currentTask?.state === "stopping")));
							V(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return J(t);
								},
								onClick: () => $.stopDownload(),
								children: (e, t) => {
									ye();
									var n = R();
									L((e) => D(n, e), [() => (J(s), M(Q), F(() => J(s).currentTask?.state === "stopping" ? Q("stopping") : Q("stop")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					}, u = (e) => {
						var t = Ni(), n = U(t, !0);
						L((e) => {
							t.disabled = (J(d), F(() => J(d).disabled)), D(n, e);
						}, [() => (M(Q), F(() => Q("download")))]), q("click", t, () => $.downloadSelected()), E(e, t);
					};
					X(o, (e) => {
						J(s), F(() => J(s).downloadRunning) ? e(l) : e(u, -1);
					}), S(n), L((e, t) => {
						i.disabled = (J(s), J(d), F(() => J(s).busy || J(s).analysisRunning || J(s).downloadRunning || J(d).browserOnly || !J(s).outputDirectory)), c(i, "aria-label", e), D(a, t);
					}, [() => (M(Q), F(() => Q("openDownloadFolder"))), () => (J(d), M(Q), J(s), F(() => J(d).browserOnly ? Q("browserDownloadDestination") : J(s).outputDirectory || Q("downloadLocation")))]), q("click", i, () => $.openDirectory()), E(e, n);
				},
				$$slots: { default: !0 }
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), o();
}
pe(["click"]);
// src/popup/pages/GalleryDetailPage.svelte
var Li = _("<span class=\"format-choice-summary\"> </span>"), Ri = _("<!> <!>", 1), zi = _("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!>", 1);
function Bi(e, t) {
	r(t, !1);
	let n = () => h($, "$controller", a), [a, o] = i(), s = A(), c = A(), l = A(), u = A(), d = A(), f = x(t, "galleryIndex", 8);
	G(() => M(f()), () => {
		Z(s, Number(f()));
	}), G(() => n(), () => {
		Z(c, n());
	}), G(() => J(c), () => {
		Z(l, ze(J(c).analysisByBackend.g?.items || [], J(c).sourceUrl));
	}), G(() => (J(l), J(s)), () => {
		Z(u, J(l)[J(s)]);
	}), G(() => (J(u), J(c)), () => {
		Z(d, J(u) ? $.galleryModeForGroup(J(u), J(c)) : "browser-files");
	}), he(), re(), P(e, {
		name: "gallery-detail",
		children: (e, t) => {
			var n = Ri(), r = K(n);
			{
				let e = N(() => (M(Q), F(() => Q("downloadContent"))));
				ie(r, {
					get title() {
						return J(e);
					},
					backLink: !0
				});
			}
			var i = H(r, 2), a = (e) => {
				var t = zi(), n = K(t), r = Y(n);
				{
					let e = N(() => (J(u), F(() => [J(u).thumbnail].filter(Boolean))));
					gr(r, {
						get sources() {
							return J(e);
						},
						get siteIcon() {
							return J(c), F(() => J(c).sourceSiteIconUrl);
						}
					});
				}
				var i = H(r, 2), a = Y(i), o = U(a, !0), l = H(a), f = U(l, !0);
				S(i), S(n);
				var p = H(n, 2);
				z(p, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Ri(), r = K(n), i = (e) => {
							{
								let t = (e) => {
									var t = Li(), n = U(t, !0);
									L((e) => D(n, e), [() => (M(ke), M(Re), J(u), J(c), F(() => ke(Re(J(u), J(c)))))]), E(e, t);
								}, n = N(() => (M(Q), F(() => Q("downloadRange")))), r = N(() => `/gallery/${J(s)}/range/`), i = N(() => (J(c), F(() => J(c).busy || J(c).downloadRunning || J(c).analysisRunning)));
								ce(e, {
									get title() {
										return J(n);
									},
									get link() {
										return J(r);
									},
									get disabled() {
										return J(i);
									},
									after: t,
									$$slots: { after: !0 }
								});
							}
						};
						X(r, (e) => {
							J(u), F(() => J(u).sourceScope === "timeline") && e(i);
						});
						var a = H(r, 2);
						{
							let e = (e) => {
								var t = Li(), n = U(t, !0);
								L((e) => D(n, e), [() => (M(Q), M(ht), J(d), F(() => Q(ht(J(d)))))]), E(e, t);
							}, t = N(() => (M(Q), F(() => Q("galleryDownloadMode")))), n = N(() => `/gallery/${J(s)}/format/`), r = N(() => (J(c), F(() => J(c).busy || J(c).downloadRunning || J(c).analysisRunning)));
							ce(a, {
								get title() {
									return J(t);
								},
								get link() {
									return J(n);
								},
								get disabled() {
									return J(r);
								},
								after: e,
								$$slots: { after: !0 }
							});
						}
						E(e, n);
					},
					$$slots: { default: !0 }
				}), L((e) => {
					D(o, (J(u), F(() => J(u).title || J(u).sourcePageUrl))), D(f, e);
				}, [() => (J(u), M(Q), F(() => [J(u).date, Q("galleryMediaCount", { count: J(u).media.length })].filter(Boolean).join(" · ")))]), E(e, t);
			}, o = (e) => {
				z(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = N(() => (M(Q), F(() => Q("noFormats"))));
							ce(e, { get title() {
								return J(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			X(i, (e) => {
				J(u) ? e(a) : e(o, -1);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), o();
}
// src/popup/pages/GalleryFormatPage.svelte
var Vi = _("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <span> </span>", 1), Hi = _("<div class=\"gallery-format-choices\" role=\"radiogroup\"></div>"), Ui = _("<!> <!>", 1);
function Wi(e, t) {
	r(t, !1);
	let n = () => h($, "$controller", a), [a, o] = i(), s = A(), d = A(), p = A(), m = A(), _ = x(t, "galleryIndex", 8);
	G(() => M(_()), () => {
		Z(s, Number(_()));
	}), G(() => n(), () => {
		Z(d, n());
	}), G(() => (J(d), J(s)), () => {
		Z(p, ze(J(d).analysisByBackend.g?.items || [], J(d).sourceUrl)[J(s)]);
	}), G(() => (J(p), J(d)), () => {
		Z(m, J(p) ? $.galleryModeForGroup(J(p), J(d)) : "");
	}), he(), re(), P(e, {
		name: "gallery-format",
		children: (e, t) => {
			var n = Ui(), r = K(n);
			{
				let e = N(() => (M(Q), F(() => Q("galleryDownloadMode"))));
				ie(r, {
					get title() {
						return J(e);
					},
					backLink: !0
				});
			}
			var i = H(r, 2), a = (e) => {
				var t = Hi();
				T(t, 5, () => pt, l, (e, t) => {
					{
						let n = N(() => `gallery-format-row${J(m) === J(t) ? " selected" : ""}`), r = N(() => J(m) === J(t));
						te(e, {
							href: "#",
							back: !0,
							noLinkClass: !0,
							get class() {
								return J(n);
							},
							role: "radio",
							get "aria-checked"() {
								return J(r);
							},
							onClick: () => $.setGalleryDownloadMode(J(t), J(p).key),
							children: (e, n) => {
								var r = Vi(), i = K(r), a = Y(i);
								g(a), S(i);
								var o = H(i, 2), l = U(o, !0);
								L((e) => {
									c(a, "name", `gallery-format-${J(s)}`), f(a, J(t)), u(a, J(m) === J(t)), D(l, e);
								}, [() => (M(Q), M(ht), J(t), F(() => Q(ht(J(t)))))]), E(e, r);
							},
							$$slots: { default: !0 }
						});
					}
				}), S(t), L((e) => c(t, "aria-label", e), [() => (M(Q), F(() => Q("galleryDownloadMode")))]), E(e, t);
			}, o = (e) => {
				ge(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						ye();
						var n = R();
						L((e) => D(n, e), [() => (M(Q), F(() => Q("noFormats")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			X(i, (e) => {
				J(p) ? e(a) : e(o, -1);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), o();
}
// src/popup/pages/GalleryRangePage.svelte
var Gi = _("<option> </option><option> </option><option> </option><option> </option>", 1), Ki = _("<!> <!>", 1), qi = _("<div class=\"range-actions\"><!></div>"), Ji = _("<!> <!> <!> <!>", 1);
function Yi(e, t) {
	r(t, !1);
	let n = () => h($, "$controller", a), [a, o] = i(), s = A(), c = A(), u = A(), d = A(), f = x(t, "galleryIndex", 8), p = A(!1), m = A("posts"), g = A(10), _ = A(7), v = A("");
	function y(e) {
		try {
			return Be(e), !0;
		} catch {
			return !1;
		}
	}
	G(() => n(), () => {
		Z(s, n());
	}), G(() => (J(s), M(f())), () => {
		Z(c, ze(J(s).analysisByBackend.g?.items || [], J(s).sourceUrl)[Number(f())]);
	}), G(() => (J(c), J(p), J(s)), () => {
		if (J(c) && !J(p)) {
			let e = Re(J(c), J(s));
			Z(m, e.kind), Z(g, e.count || 10), Z(_, e.days || 7), Z(v, e.date || ""), Z(p, !0);
		}
	}), G(() => (J(m), J(g), J(_), J(v)), () => {
		Z(u, J(m) === "posts" ? {
			kind: J(m),
			count: Number(J(g))
		} : J(m) === "recent" ? {
			kind: J(m),
			days: Number(J(_))
		} : J(m) === "since" ? {
			kind: J(m),
			date: J(v)
		} : { kind: J(m) });
	}), G(() => J(u), () => {
		Z(d, y(J(u)));
	}), he(), re(), P(e, {
		name: "gallery-range",
		children: (e, t) => {
			var n = Ki(), r = K(n);
			{
				let e = N(() => (M(Q), F(() => Q("downloadRange"))));
				ie(r, {
					get title() {
						return J(e);
					},
					backLink: !0
				});
			}
			var i = H(r, 2), a = (e) => {
				var t = Ji(), n = K(t);
				z(n, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Ki(), r = K(n);
						{
							let e = N(() => (M(Q), F(() => Q("timelineRangeMethod"))));
							ae(r, {
								get label() {
									return J(e);
								},
								type: "select",
								get value() {
									return J(m);
								},
								onChange: (e) => Z(m, e.currentTarget.value),
								children: (e, t) => {
									var n = Gi(), r = K(n), i = U(r, !0);
									r.value = r.__value = "posts";
									var a = H(r), o = U(a, !0);
									a.value = a.__value = "recent";
									var s = H(a), c = U(s, !0);
									s.value = s.__value = "since";
									var l = H(s), u = U(l, !0);
									l.value = l.__value = "all", L((e, t, n, r) => {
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
						var i = H(r, 2), a = (e) => {
							{
								let t = N(() => (M(Q), F(() => Q("rangeCount"))));
								ae(e, {
									get label() {
										return J(t);
									},
									type: "number",
									min: "1",
									step: "1",
									get value() {
										return J(g);
									},
									onInput: (e) => Z(g, e.currentTarget.value)
								});
							}
						}, o = (e) => {
							{
								let t = N(() => (M(Q), F(() => Q("rangeDays"))));
								ae(e, {
									get label() {
										return J(t);
									},
									type: "number",
									min: "1",
									max: "36500",
									step: "1",
									get value() {
										return J(_);
									},
									onInput: (e) => Z(_, e.currentTarget.value)
								});
							}
						}, s = (e) => {
							{
								let t = N(() => (M(Q), F(() => Q("rangeDate"))));
								ae(e, {
									get label() {
										return J(t);
									},
									type: "date",
									get value() {
										return J(v);
									},
									onInput: (e) => Z(v, e.currentTarget.value)
								});
							}
						};
						X(i, (e) => {
							J(m) === "posts" ? e(a) : J(m) === "recent" ? e(o, 1) : J(m) === "since" && e(s, 2);
						}), E(e, n);
					},
					$$slots: { default: !0 }
				});
				var r = H(n, 2), i = (e) => {
					ge(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = O(), r = K(n);
							T(r, 0, () => [
								10,
								50,
								100
							], l, (e, t) => {
								{
									let n = N(() => (J(g), F(() => Number(J(g)) === t ? "button button-active" : "button button-outline")));
									te(e, {
										get class() {
											return J(n);
										},
										onClick: () => Z(g, t),
										children: (e, n) => {
											ye();
											var r = R();
											L((e) => D(r, e), [() => (M(Q), F(() => Q("rangeLatest", { count: t })))]), E(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), E(e, n);
						},
						$$slots: { default: !0 }
					});
				}, a = (e) => {
					ge(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = O(), r = K(n);
							T(r, 0, () => [
								1,
								7,
								30
							], l, (e, t) => {
								{
									let n = N(() => (J(_), F(() => Number(J(_)) === t ? "button button-active" : "button button-outline")));
									te(e, {
										get class() {
											return J(n);
										},
										onClick: () => Z(_, t),
										children: (e, n) => {
											ye();
											var r = R();
											L((e) => D(r, e), [() => (M(Q), F(() => Q("rangeRecentDays", { days: t })))]), E(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), E(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				X(r, (e) => {
					J(m) === "posts" ? e(i) : J(m) === "recent" && e(a, 1);
				});
				var o = H(r, 2), s = (e) => {
					ge(e, {
						class: "range-error",
						children: (e, t) => {
							ye();
							var n = R();
							L((e) => D(n, e), [() => (M(Q), F(() => Q("rangeInvalid")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				X(o, (e) => {
					J(d) || e(s);
				});
				var f = H(o, 2);
				se(f, {
					bottom: !0,
					class: "range-toolbar",
					children: (e, t) => {
						var n = qi(), r = Y(n);
						{
							let e = N(() => !J(d) || void 0);
							te(r, {
								back: !0,
								href: "#",
								class: "button button-fill",
								get disabled() {
									return J(e);
								},
								onClick: () => J(d) && $.setGalleryRange(J(c).key, J(u)),
								children: (e, t) => {
									ye();
									var n = R();
									L((e) => D(n, e), [() => (M(Q), F(() => Q("confirm")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						S(n), E(e, n);
					},
					$$slots: { default: !0 }
				}), E(e, t);
			};
			X(i, (e) => {
				J(c), F(() => J(c)?.sourceScope === "timeline") && e(a);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), o();
}
// src/popup/format-picker-display.js
function Xi(e, t) {
	let n = String(t && e.audioCodec || e.codec || "");
	if (t) {
		if (n.startsWith("mp4a")) return "AAC";
		if (n.startsWith("opus")) return "OPUS";
	} else {
		let e = n.toLowerCase();
		if (e.startsWith("vp9") || e.startsWith("vp09")) return "VP9";
		if (e.startsWith("av01")) return "AV1";
		if (e.startsWith("avc")) return "H.264";
	}
	return n;
}
function Zi(e) {
	return e.fps != null && Number.isFinite(Number(e.fps)) ? `${Number(e.fps)}fps` : "";
}
function Qi(e) {
	return e.sampleRate != null && Number.isInteger(Number(e.sampleRate)) ? `${Number(e.sampleRate)}Hz` : "Unknow";
}
function $i(e) {
	if (e?.filesize == null || e.filesize === "") return "";
	let t = Number(e.filesize);
	if (!Number.isFinite(t) || t < 0) return "";
	let n = [
		"B",
		"KB",
		"MB",
		"GB",
		"TB"
	], r = 0;
	for (; t >= 1024 && r < n.length - 1;) t /= 1024, r++;
	return `${r === 0 ? Math.trunc(t) : t.toFixed(2)} ${n[r]}`;
}
function ea(e) {
	let t = String(e || "").match(/^(\d+)x(\d+)$/);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function ta(e) {
	let [t, n] = $i(e).split(" ");
	return Math.trunc(Number(t || 0) * 1024 ** Math.max(0, [
		"B",
		"KB",
		"MB",
		"GB",
		"TB"
	].indexOf(n)));
}
function na(e, t, n) {
	let r = new Set(t), i = (e?.formats || []).filter((e) => r.has(e));
	return n ? i : i.sort((e, t) => ea(t.resolution) - ea(e.resolution) || ta(t) - ta(e) || (String(e.id) < String(t.id) ? -1 : +(String(e.id) > String(t.id))));
}
function ra(e, t) {
	return (t ? [
		String(e.language || "").trim(),
		Qi(e),
		Xi(e, !0),
		$i(e)
	] : [
		e.resolution,
		e.dynamicRange,
		Zi(e),
		Xi(e, !1),
		$i(e)
	]).map((e) => e || "—");
}
// src/popup/format-picker-filters.js
function ia(e) {
	let t = e.replace(/[^0-9]/g, "");
	return t ? Number(t) : NaN;
}
function aa(e) {
	let t = e.split("x");
	return t.length === 2 && t.every((e) => /^\d+$/.test(e.trim())) ? Number(t[0]) * Number(t[1]) : NaN;
}
var oa = {
	resolution: {
		label: "resolution",
		value: (e) => e.resolution,
		number: aa
	},
	fps: {
		label: "fps",
		value: Zi,
		number: ia
	},
	videoCodec: {
		label: "codec",
		value: (e) => Xi(e, !1)
	},
	dynamicRange: {
		label: "formatDynamicRange",
		value: (e) => e.dynamicRange
	},
	language: {
		label: "language",
		value: (e) => e.language?.trim()
	},
	sampleRate: {
		label: "sampleRate",
		value: Qi,
		number: ia
	},
	audioCodec: {
		label: "codec",
		value: (e) => Xi(e, !0)
	}
}, sa = {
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
function ca(e, t) {
	return oa[t].value(e) || "";
}
function la(e, t) {
	return e ? Object.fromEntries(t.map((t) => [t, ca(e, t)])) : {};
}
function ua(e, t, n) {
	return Object.entries(t).every(([t, r]) => t === n || !r || ca(e, t) === r);
}
function da(e, t, n) {
	return t.map((t) => {
		let { label: r } = oa[t], i = [...new Set(e.map((e) => ca(e, t)).filter(Boolean))], a = new Set(e.filter((e) => ua(e, n, t)).map((e) => ca(e, t)));
		return {
			key: t,
			label: r,
			selected: n[t],
			values: i.map((e) => ({
				value: e,
				text: e,
				compatible: a.has(e)
			}))
		};
	}).filter((e) => e.values.length);
}
function fa(e, t, n) {
	if (!t) return;
	if (n === "table") return e.find((e) => String(e.id) === t.id);
	let r = e.filter((e) => ua(e, t.filters));
	return r.length === 1 ? r[0] : r.find((e) => String(e.id) === t.id);
}
function pa(e, t) {
	return {
		id: e ? String(e.id) : "",
		filters: la(e, t)
	};
}
function ma(e, t, n, r) {
	return t.reduce((t, i) => {
		let a = r[i], o = ca(e, i);
		if (i === n || !a) return t;
		if (a === o) return t + 1e4;
		let s = oa[i].number, c = s ? Math.abs(s(a) - s(o)) : NaN;
		return t + (Number.isFinite(c) ? 5e3 - c : 0);
	}, 0);
}
function ha(e, t, n, r, i) {
	let a = n[r] === i, o = {
		...n,
		[r]: a ? "" : i
	}, s = e.filter((e) => ua(e, o));
	if (s.length || a) return !a && s.length === 1 ? pa(s[0], t) : {
		filters: o,
		id: s[0] ? String(s[0].id) : ""
	};
	let c, l = -1e400;
	for (let a of e) {
		if (ca(a, r) !== i) continue;
		let e = ma(a, t, r, n);
		e >= l && (c = a, l = e);
	}
	return c ? pa(c, t) : {
		filters: { [r]: i },
		id: ""
	};
}
// src/popup/components/FormatFilters.svelte
var ga = _("<button type=\"button\"> </button>"), _a = _("<section class=\"svelte-19xgdn9\"><div class=\"filter-label svelte-19xgdn9\"> </div> <!></section>"), va = _("<span aria-hidden=\"true\"></span>"), ya = _("<div class=\"filter-columns svelte-19xgdn9\"><!> <!></div>");
function ba(e, t) {
	r(t, !1);
	let i = A(), a = A(), o = x(t, "formats", 8), s = x(t, "keys", 8), l = x(t, "filters", 8), u = x(t, "locked", 8, !1), d = x(t, "onPick", 8);
	G(() => (M(o()), M(s()), M(l())), () => {
		Z(i, da(o(), s(), l()));
	}), G(() => J(i), () => {
		Z(a, J(i).slice(0, -1).flatMap((e, t) => {
			let n = J(i)[t + 1], r = e.values.findIndex((t) => t.value === e.selected), a = n.values.findIndex((e) => e.value === n.selected);
			return r < 0 || a < 0 ? [] : [{
				from: e.key,
				to: n.key,
				rises: r > a
			}];
		}));
	}), he(), re();
	var f = ya(), p = Y(f);
	T(p, 1, () => J(i), (e) => e.key, (e, t) => {
		var r = _a(), i = Y(r), a = U(i, !0), o = H(i, 2);
		T(o, 1, () => (J(t), F(() => J(t).values)), (e) => e.value, (e, r) => {
			let i = N(() => (J(t), J(r), F(() => J(t).selected === J(r).value)));
			var a = ga();
			let o, s;
			var l = U(a, !0);
			L(() => {
				o = w(a, 1, "button svelte-19xgdn9", null, o, {
					"button-active": J(i),
					incompatible: !J(r).compatible
				}), c(a, "aria-pressed", J(i)), a.disabled = u(), s = n(a, "", s, { "anchor-name": (M(J(i)), J(t), F(() => J(i) ? `--format-${J(t).key}` : "none")) }), D(l, (J(r), F(() => J(r).text)));
			}), q("click", a, () => d()(J(t).key, J(r).value)), E(e, a);
		}), S(r), L((e) => {
			c(r, "aria-labelledby", (J(t), F(() => `format-stage-${J(t).key}`))), c(i, "id", (J(t), F(() => `format-stage-${J(t).key}`))), D(a, e);
		}, [() => (M(Q), J(t), F(() => Q(J(t).label)))]), E(e, r);
	});
	var m = H(p, 2);
	T(m, 1, () => J(a), ({ from: e, to: t, rises: n }) => e, (e, t) => {
		let r = () => J(t).from, i = () => J(t).to, a = () => J(t).rises;
		var o = va();
		let s, c;
		L(() => {
			s = w(o, 1, "connector svelte-19xgdn9", null, s, { rises: a() }), c = n(o, "", c, {
				"--from": `--format-${r()}`,
				"--to": `--format-${i()}`
			});
		}), E(e, o);
	}), S(f), E(e, f), b();
}
pe(["click"]);
// src/popup/pages/FormatPage.svelte
var xa = _("<div class=\"format-view-modes svelte-s2plk5\"><button type=\"button\"> </button> <button type=\"button\"> </button></div> <span class=\"format-candidate-size svelte-s2plk5\" role=\"status\"> </span> <button type=\"button\" class=\"button format-dialog-action\"> </button>", 1), Sa = _("<span> </span>"), Ca = _("<div class=\"format-picker-actions svelte-s2plk5\" role=\"group\"><!> <!></div>"), wa = _("<span> </span> <span> </span> <span> </span> <span> </span>", 1), Ta = _("<span> </span> <span> </span> <span> </span> <span> </span> <span> </span>", 1), Ea = _("<span class=\"format-cell svelte-s2plk5\"> </span>"), Da = _("<button type=\"button\"><span class=\"muxed-marker svelte-s2plk5\"><!></span> <!></button>"), Oa = _("<div class=\"format-table-scroll svelte-s2plk5\"><div role=\"group\"><div class=\"format-header svelte-s2plk5\"><span aria-hidden=\"true\"></span> <!></div> <!></div></div>"), ka = _("<!> <!>", 1);
function Aa(e, t) {
	r(t, !1);
	let n = () => h($, "$controller", a), [a, o] = i(), s = A(), u = A(), d = A(), f = A(), p = A(), m = A(), g = A(), _ = A(), v = A(), y = A(), C = A(), O = A(), k = A(), j = A(), ee = x(t, "itemIndex", 8), I = x(t, "formatKind", 8), z = "formatPickerViewMode", B = A("filter"), V = !1, ne = A(null), W = A(null);
	ve(() => {
		chrome.storage.local.get(z).then((e) => {
			!V && e[z] === "table" && Z(B, "table");
		}).catch(console.warn);
	});
	function ae(e) {
		e !== J(B) && J(k) && (J(y) && Z(W, pa(J(y), J(d))), V = !0, Z(B, e), chrome.storage.local.set({ [z]: e }).catch(console.warn));
	}
	function oe(e, t) {
		J(k) && Z(W, ha(J(g), J(d), J(W).filters, e, t));
	}
	function se(e) {
		J(k) && Z(W, pa(e, J(d)));
	}
	function ce(e) {
		J(k) && e && J(g).some((t) => String(t.id) === String(e.id)) && ($.setChoice(J(s), { [J(u) ? "audioFormat" : "videoFormat"]: String(e.id) }), be((e) => e.views.main?.router.back()));
	}
	G(() => M(ee()), () => {
		Z(s, Number(ee()));
	}), G(() => M(I()), () => {
		Z(u, I() === "audio");
	}), G(() => J(u), () => {
		Z(d, sa[J(u) ? "audio" : "video"]);
	}), G(() => n(), () => {
		Z(f, n());
	}), G(() => (J(f), J(s)), () => {
		Z(p, qn(J(f), J(s)));
	}), G(() => (J(f), J(s)), () => {
		Z(m, ir(J(f), J(s)));
	}), G(() => (J(p), J(u)), () => {
		Z(g, J(p) ? na(J(p).item, J(u) ? J(p).audioFormats : J(p).videoFormats, J(u)) : []);
	}), G(() => (J(p), J(u)), () => {
		Z(_, J(p) ? String(J(u) ? J(p).choice.audioFormatId : J(p).choice.videoFormatId) : "");
	}), G(() => (J(p), J(f), J(s), M(I()), jn), () => {
		Z(v, J(p) ? JSON.stringify([
			J(f).sourceTabId,
			J(f).sourceUrl,
			J(f).unifiedAnalysis?.request?.startedAt,
			J(s),
			I(),
			jn(J(p).item)
		]) : null);
	}), G(() => (J(v), J(ne), J(W), J(g), J(_), J(d)), () => {
		(J(v) !== J(ne) || !J(W) && J(g).length) && (Z(ne, J(v)), Z(W, J(v) && J(g).length ? pa(J(g).find((e) => String(e.id) === J(_)), J(d)) : null));
	}), G(() => (J(g), J(W), J(B)), () => {
		Z(y, fa(J(g), J(W), J(B)));
	}), G(() => J(y), () => {
		Z(C, $i(J(y)));
	}), G(() => J(u), () => {
		Z(O, Q(J(u) ? "audioFormat" : "videoFormat"));
	}), G(() => (J(p), J(W), J(v), J(ne), J(m)), () => {
		Z(k, !!(J(p) && J(W) && J(v) === J(ne) && !J(m)));
	}), G(() => (J(k), J(y)), () => {
		Z(j, J(k) && !!J(y));
	}), he(), re(), P(e, {
		name: "format-grid",
		children: (e, t) => {
			var n = ka(), r = K(n);
			ie(r, {
				children: (e, t) => {
					var n = Ca(), r = Y(n);
					te(r, {
						href: "#",
						back: !0,
						noLinkClass: !0,
						class: "button format-dialog-action",
						children: (e, t) => {
							ye();
							var n = R();
							L((e) => D(n, e), [() => (M(Q), F(() => Q("back")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = H(r, 2), a = (e) => {
						var t = xa(), n = K(t), r = Y(n);
						let i;
						var a = U(r, !0), o = H(r, 2);
						let s;
						var l = U(o, !0);
						S(n);
						var u = H(n, 2), d = U(u), f = H(u, 2), p = U(f, !0);
						L((e, t, n, u) => {
							i = w(r, 1, "button svelte-s2plk5", null, i, { "button-active": J(B) === "filter" }), c(r, "aria-pressed", J(B) === "filter"), r.disabled = !J(k), D(a, e), s = w(o, 1, "button svelte-s2plk5", null, s, { "button-active": J(B) === "table" }), c(o, "aria-pressed", J(B) === "table"), o.disabled = !J(k), D(l, t), D(d, `${n ?? ""} ${(J(C) || "—") ?? ""}`), f.disabled = !J(j), D(p, u);
						}, [
							() => (M(Q), F(() => Q("formatPickerFilter"))),
							() => (M(Q), F(() => Q("formatPickerTable"))),
							() => (M(Q), F(() => Q("size"))),
							() => (M(Q), F(() => Q("confirm")))
						]), q("click", r, () => ae("filter")), q("click", o, () => ae("table")), q("click", f, () => ce(J(y))), E(e, t);
					}, o = (e) => {
						var t = Sa(), n = U(t, !0);
						L(() => D(n, J(O))), E(e, t);
					};
					X(i, (e) => {
						J(g), F(() => J(g).length) ? e(a) : e(o, -1);
					}), S(n), L(() => c(n, "aria-label", J(O))), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = H(r, 2), a = (e) => {
				{
					let t = N(() => !J(k));
					ba(e, {
						get formats() {
							return J(g);
						},
						get keys() {
							return J(d);
						},
						get filters() {
							return J(W), F(() => J(W).filters);
						},
						get locked() {
							return J(t);
						},
						onPick: oe
					});
				}
			}, o = (e) => {
				var t = Oa(), n = Y(t);
				let r;
				var i = Y(n), a = H(Y(i), 2), o = (e) => {
					var t = wa(), n = K(t), r = U(n, !0), i = H(n, 2), a = U(i, !0), o = H(i, 2), s = U(o, !0), c = H(o, 2), l = U(c, !0);
					L((e, t, n, i) => {
						D(r, e), D(a, t), D(s, n), D(l, i);
					}, [
						() => (M(Q), F(() => Q("language"))),
						() => (M(Q), F(() => Q("sampleRate"))),
						() => (M(Q), F(() => Q("codec"))),
						() => (M(Q), F(() => Q("size")))
					]), E(e, t);
				}, s = (e) => {
					var t = Ta(), n = K(t), r = U(n, !0), i = H(n, 2), a = U(i, !0), o = H(i, 2), s = U(o, !0), c = H(o, 2), l = U(c, !0), u = H(c, 2), d = U(u, !0);
					L((e, t, n, i, o) => {
						D(r, e), D(a, t), D(s, n), D(l, i), D(d, o);
					}, [
						() => (M(Q), F(() => Q("resolution"))),
						() => (M(Q), F(() => Q("formatDynamicRange"))),
						() => (M(Q), F(() => Q("fps"))),
						() => (M(Q), F(() => Q("codec"))),
						() => (M(Q), F(() => Q("size")))
					]), E(e, t);
				};
				X(a, (e) => {
					J(u) ? e(o) : e(s, -1);
				}), S(i);
				var d = H(i, 2);
				T(d, 1, () => J(g), l, (e, t) => {
					let n = N(() => (J(t), J(y), F(() => String(J(t).id) === String(J(y)?.id))));
					var r = Da();
					let i;
					var a = Y(r), o = Y(a), s = (e) => {
						Dr(e, { name: "link-variant" });
					};
					X(o, (e) => {
						J(t), F(() => J(t).kind === "muxed") && e(s);
					}), S(a);
					var d = H(a, 2);
					T(d, 1, () => (M(ra), J(t), J(u), F(() => ra(J(t), J(u)))), l, (e, t) => {
						var n = Ea(), r = U(n, !0);
						L(() => {
							c(n, "title", J(t)), D(r, J(t));
						}), E(e, n);
					}), S(r), L(() => {
						i = w(r, 1, "format-row svelte-s2plk5", null, i, { selected: J(n) }), c(r, "aria-pressed", J(n)), r.disabled = !J(k);
					}), q("click", r, () => se(J(t))), q("dblclick", r, () => ce(J(t))), E(e, r);
				}), S(n), S(t), L(() => {
					r = w(n, 1, "format-grid svelte-s2plk5", null, r, {
						"audio-grid": J(u),
						"video-grid": !J(u)
					}), c(n, "aria-label", J(O));
				}), E(e, t);
			}, s = (e) => {
				ge(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						ye();
						var n = R();
						L((e) => D(n, e), [() => (M(Q), F(() => Q("noFormats")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			X(i, (e) => {
				J(g), J(W), J(B), F(() => J(g).length && J(W) && J(B) === "filter") ? e(a) : (J(g), J(W), F(() => J(g).length && J(W)) ? e(o, 1) : e(s, -1));
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), o();
}
pe(["click", "dblclick"]);
// src/popup/pages/DownloadRangePage.svelte
var ja = _("<div class=\"range-header svelte-1naa3yb\"><!> <div class=\"range-tabs svelte-1naa3yb\"><button type=\"button\"> </button> <button type=\"button\"> </button></div> <button type=\"button\" class=\"button\"> </button></div>"), Ma = _("<div class=\"range-error\"> </div>"), Na = _("<label><input type=\"checkbox\" class=\"svelte-1naa3yb\"/> <span class=\"svelte-1naa3yb\"> </span></label>"), Pa = _("<div class=\"range-list svelte-1naa3yb\"></div>"), Fa = _("<p> </p>"), Ia = _("<span class=\"timeline-span chapter-span svelte-1naa3yb\"></span>"), La = _("<span class=\"timeline-span saved-span svelte-1naa3yb\"></span>"), Ra = _("<span class=\"timeline-span pending-span svelte-1naa3yb\"></span>"), za = _("<span class=\"marker svelte-1naa3yb\"></span>"), Ba = _("<button type=\"button\" class=\"chapter-marker svelte-1naa3yb\"> </button>"), Va = _("<div class=\"saved-row svelte-1naa3yb\"><button type=\"button\" class=\"button\">×</button><span> </span></div>"), Ha = _("<div class=\"timeline svelte-1naa3yb\"><div class=\"timeline-track svelte-1naa3yb\"><!> <!> <!> <!> <!></div> <input type=\"range\" min=\"0\" step=\"1\" class=\"svelte-1naa3yb\"/> <div class=\"timeline-chapters svelte-1naa3yb\"></div></div> <div class=\"timeline-times svelte-1naa3yb\"><span> </span><span> </span><span> </span></div> <div class=\"range-buttons svelte-1naa3yb\"><button type=\"button\" class=\"button svelte-1naa3yb\"> </button> <button type=\"button\" class=\"button svelte-1naa3yb\"> </button> <button type=\"button\" class=\"button svelte-1naa3yb\"> </button></div> <div class=\"range-list svelte-1naa3yb\"></div>", 1), Ua = _("<div class=\"range-body svelte-1naa3yb\"><div class=\"range-summary svelte-1naa3yb\"><span class=\"svelte-1naa3yb\"> </span><button type=\"button\" class=\"button svelte-1naa3yb\"> </button></div> <!> <!></div>"), Wa = _("<!> <!>", 1);
function Ga(e, t) {
	r(t, !1);
	let a = () => h($, "$controller", o), [o, s] = i(), d = A(), p = A(), _ = A(), v = A(), y = A(), C = A(), k = A(), j = A(), ee = A(), N = A(), I = A(), z = A(), B = A(), V = A(), ne = A(), W = x(t, "itemIndex", 8), ae = A(null), oe = A("time"), se = A([]), ce = A([]), le = A(0), ue = A(null), de = A(null), fe = A(0);
	function pe(e) {
		J(j) && Z(se, J(se).includes(e) ? J(se).filter((t) => t !== e) : [...J(se), e].sort((e, t) => e - t));
	}
	function me() {
		J(j) && (Z(se, []), Z(ce, []), Z(ue, Z(de, null)));
	}
	function ge() {
		J(j) && (Z(ue, J(le)), J(de) !== null && J(de) <= J(ue) && Z(de, null));
	}
	function _e() {
		J(j) && J(ne) && (Z(ce, At(J(_).item, { customTimeRanges: [...J(ce), {
			startMillis: J(ue),
			endMillis: J(de)
		}] })), Z(le, J(de)), Z(ue, Z(de, null)));
	}
	function ve() {
		J(B) && ($.setChoice(J(d), {
			chapterIndices: J(se),
			customTimeRanges: J(ce),
			rangeStartSeconds: null,
			rangeEndSeconds: null
		}), be((e) => e.views.main?.router.back()));
	}
	function xe(e, t) {
		return `${100 * Math.min(t, Math.max(0, e)) / t}%`;
	}
	G(() => M(W()), () => {
		Z(d, Number(W()));
	}), G(() => a(), () => {
		Z(p, a());
	}), G(() => (J(p), J(d)), () => {
		Z(_, qn(J(p), J(d)));
	}), G(() => J(_), () => {
		Z(v, J(_)?.item.chapters || []);
	}), G(() => J(_), () => {
		Z(y, kt(J(_)?.item));
	}), G(() => (J(_), J(p), J(d), jn), () => {
		Z(C, J(_) ? JSON.stringify([
			J(p).sourceTabId,
			J(p).sourceUrl,
			J(p).unifiedAnalysis?.request?.startedAt,
			J(d),
			jn(J(_).item)
		]) : null);
	}), G(() => (J(C), J(ae), J(v), J(_), J(ce)), () => {
		J(C) !== J(ae) && (Z(ae, J(C)), Z(oe, J(v).length ? "chapters" : "time"), Z(se, J(_)?.chapterIndices.slice() || []), Z(ce, J(_)?.customTimeRanges.slice() || []), Z(le, J(ce)[0]?.startMillis || 0), Z(ue, Z(de, null)));
	}), G(() => (J(p), J(d)), () => {
		Z(k, ir(J(p), J(d)));
	}), G(() => (J(_), J(C), J(ae), J(k)), () => {
		Z(j, !(!J(_)?.choice.contentKind || J(C) !== J(ae) || J(k)));
	}), G(() => (J(se), J(ce)), () => {
		Z(ee, {
			chapterIndices: J(se),
			customTimeRanges: J(ce)
		});
	}), G(() => (J(_), J(ee)), () => {
		Z(N, J(_) ? Mt(J(_).item, J(ee)) : []);
	}), G(() => (J(_), J(ee)), () => {
		Z(I, J(_) ? Nt(J(_).item, J(ee)) : "");
	}), G(() => (J(_), J(ee)), () => {
		Z(z, J(_) ? wt(J(_).item, J(ee)) : []);
	}), G(() => (J(j), J(N)), () => {
		Z(B, J(j) && J(N).length <= 300);
	}), G(() => (J(ue), J(le)), () => {
		Z(V, J(ue) !== null && J(le) > J(ue));
	}), G(() => (J(ue), J(de)), () => {
		Z(ne, J(ue) !== null && J(de) !== null && J(de) > J(ue));
	}), he(), re(), P(e, {
		name: "download-range",
		children: (e, t) => {
			var r = Wa(), i = K(r);
			ie(i, {
				children: (e, t) => {
					var n = ja(), r = Y(n);
					te(r, {
						href: "#",
						back: !0,
						noLinkClass: !0,
						class: "button",
						children: (e, t) => {
							ye();
							var n = R();
							L((e) => D(n, e), [() => (M(Q), F(() => Q("back")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = H(r, 2), a = Y(i);
					let o;
					var s = U(a, !0), c = H(a, 2);
					let l;
					var u = U(c, !0);
					S(i);
					var d = H(i, 2), f = U(d, !0);
					S(n), L((e, t, n) => {
						o = w(a, 1, "button", null, o, { "button-active": J(oe) === "chapters" }), a.disabled = !J(j), D(s, e), l = w(c, 1, "button", null, l, { "button-active": J(oe) === "time" }), c.disabled = !J(j), D(u, t), d.disabled = !J(B), D(f, n);
					}, [
						() => (M(Q), F(() => Q("chapters"))),
						() => (M(Q), F(() => Q("timeRange"))),
						() => (M(Q), F(() => Q("confirm")))
					]), q("click", a, () => Z(oe, "chapters")), q("click", c, () => Z(oe, "time")), q("click", d, ve), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = H(i, 2), o = (e) => {
				var t = Ua(), r = Y(t), i = Y(r), a = U(i, !0), o = H(i), s = U(o, !0);
				S(r);
				var d = H(r, 2), p = (e) => {
					var t = Ma(), n = U(t, !0);
					L((e) => D(n, e), [() => (M(Q), F(() => Q("rangeLimit")))]), E(e, t);
				};
				X(d, (e) => {
					J(N), F(() => J(N).length > 300) && e(p);
				});
				var h = H(d, 2), _ = (e) => {
					var t = O(), n = K(t), r = (e) => {
						var t = Pa();
						T(t, 5, () => J(v), l, (e, t, n) => {
							var r = Na();
							let i;
							var a = Y(r);
							g(a);
							var o = H(a, 2), s = U(o);
							S(r), L((e, n, l, d) => {
								i = w(r, 1, "chapter-row svelte-1naa3yb", null, i, { selected: e }), u(a, n), a.disabled = !J(j), c(o, "title", (J(t), F(() => J(t).title || ""))), D(s, `${l ?? ""}–${d ?? ""} ${J(t), F(() => J(t).title || "") ?? ""}`);
							}, [
								() => J(se).includes(n),
								() => (J(se), F(() => J(se).includes(n))),
								() => (M(Pt), J(t), F(() => Pt(J(t).startMillis))),
								() => (M(Pt), J(t), F(() => Pt(J(t).endMillis)))
							]), q("change", a, () => pe(n)), E(e, r);
						}), S(t), E(e, t);
					}, i = (e) => {
						var t = Fa(), n = U(t, !0);
						L((e) => D(n, e), [() => (M(Q), F(() => Q("rangeNoChapters")))]), E(e, t);
					};
					X(n, (e) => {
						J(v), F(() => J(v).length) ? e(r) : e(i, -1);
					}), E(e, t);
				}, b = (e) => {
					var t = Ha(), r = K(t), i = Y(r), a = Y(i);
					T(a, 1, () => J(z), l, (e, t) => {
						var r = Ia();
						let i;
						L((e, t) => i = n(r, "", i, {
							left: e,
							width: t
						}), [() => (J(t), J(y), F(() => xe(J(t).startMillis, J(y)))), () => (J(t), J(y), F(() => xe(J(t).endMillis - J(t).startMillis, J(y))))]), E(e, r);
					});
					var o = H(a, 2);
					T(o, 1, () => J(ce), l, (e, t) => {
						var r = La();
						let i;
						L((e, t) => i = n(r, "", i, {
							left: e,
							width: t
						}), [() => (J(t), J(y), F(() => xe(J(t).startMillis, J(y)))), () => (J(t), J(y), F(() => xe(J(t).endMillis - J(t).startMillis, J(y))))]), E(e, r);
					});
					var s = H(o, 2), u = (e) => {
						var t = Ra();
						let r;
						L((e, i) => r = n(t, "", r, {
							left: e,
							width: i
						}), [() => (J(ue), J(y), F(() => xe(J(ue), J(y)))), () => (J(de), J(ue), J(y), F(() => xe(J(de) - J(ue), J(y))))]), E(e, t);
					};
					X(s, (e) => {
						J(ne) && e(u);
					});
					var d = H(s, 2), p = (e) => {
						var t = za();
						let r;
						L((e) => r = n(t, "", r, { left: e }), [() => (J(ue), J(y), F(() => xe(J(ue), J(y))))]), E(e, t);
					};
					X(d, (e) => {
						J(ue) !== null && e(p);
					});
					var h = H(d, 2), _ = (e) => {
						var t = za();
						let r;
						L((e) => r = n(t, "", r, { left: e }), [() => (J(de), J(y), F(() => xe(J(de), J(y))))]), E(e, t);
					};
					X(h, (e) => {
						J(de) !== null && e(_);
					}), S(i);
					var b = H(i, 2);
					g(b);
					var x = H(b, 2);
					T(x, 5, () => J(v), l, (e, t, r) => {
						var i = Ba();
						let a;
						var o = U(i, !0);
						L((e, t, s) => {
							i.disabled = !J(j), c(i, "title", e), c(i, "aria-label", t), a = n(i, "", a, { left: s }), D(o, (J(v), F(() => J(v).length <= 24 ? r + 1 : "·")));
						}, [
							() => (J(t), M(Pt), F(() => J(t).title || Pt(J(t).startMillis))),
							() => (J(t), M(Pt), F(() => J(t).title || Pt(J(t).startMillis))),
							() => (J(t), J(y), F(() => xe(J(t).startMillis, J(y))))
						]), q("click", i, () => Z(le, Math.max(0, Math.min(J(y), J(t).startMillis)))), E(e, i);
					}), S(x), S(r);
					var C = H(r, 2), w = Y(C), O = U(w, !0), k = H(w), A = U(k, !0), ee = H(k), N = U(ee, !0);
					S(C);
					var P = H(C, 2), I = Y(P), R = U(I, !0), B = H(I, 2), te = U(B, !0), re = H(B, 2), W = U(re, !0);
					S(P);
					var ie = H(P, 2);
					T(ie, 5, () => J(ce), l, (e, t, n) => {
						var r = Va(), i = Y(r), a = H(i), o = U(a);
						S(r), L((e, t, n) => {
							c(i, "aria-label", e), i.disabled = !J(j), D(o, `${t ?? ""}–${n ?? ""}`);
						}, [
							() => (M(Q), F(() => Q("removeQueueItem"))),
							() => (M(Pt), J(t), F(() => Pt(J(t).startMillis))),
							() => (M(Pt), J(t), F(() => Pt(J(t).endMillis)))
						]), q("click", i, () => Z(ce, J(ce).filter((e, t) => t !== n))), E(e, r);
					}), S(ie), L((e, t, n, r, i, a, o) => {
						c(b, "max", J(y)), f(b, J(le)), b.disabled = !J(j), c(b, "aria-label", e), D(O, t), D(A, n), D(N, r), I.disabled = !J(j), D(R, i), B.disabled = !J(j) || !J(V), D(te, a), re.disabled = !J(j) || !J(ne), D(W, o);
					}, [
						() => (M(Q), F(() => Q("rangePlayhead"))),
						() => (M(Pt), F(() => Pt(0))),
						() => (M(Pt), J(le), F(() => Pt(J(le)))),
						() => (M(Pt), J(y), F(() => Pt(J(y)))),
						() => (M(Q), F(() => Q("rangeSetStart"))),
						() => (M(Q), F(() => Q("rangeSetEnd"))),
						() => (M(Q), F(() => Q("rangeAdd")))
					]), m(i, "clientWidth", (e) => Z(fe, e)), q("input", b, (e) => {
						let t = e.currentTarget;
						Z(le, Ft(Number(t.value), J(y), J(fe), J(v))), t.value = String(J(le));
					}), q("click", I, ge), q("click", B, () => Z(de, J(le))), q("click", re, _e), E(e, t);
				}, x = (e) => {
					var t = Fa(), n = U(t, !0);
					L((e) => D(n, e), [() => (M(Q), F(() => Q("rangeDurationUnavailable")))]), E(e, t);
				};
				X(h, (e) => {
					J(oe) === "chapters" ? e(_) : J(y) ? e(b, 1) : e(x, -1);
				}), S(t), L((e) => {
					D(a, J(I)), o.disabled = (J(j), J(se), J(ce), J(ue), F(() => !J(j) || !J(se).length && !J(ce).length && J(ue) === null)), D(s, e);
				}, [() => (M(Q), F(() => Q("clearSelection")))]), q("click", o, me), E(e, t);
			};
			X(a, (e) => {
				J(_), F(() => J(_)?.choice.contentKind) && e(o);
			}), E(e, r);
		},
		$$slots: { default: !0 }
	}), b(), s();
}
pe([
	"click",
	"change",
	"input"
]);
// src/popup/pages/SubtitlePage.svelte
var Ka = _("<div class=\"subtitle-picker-actions svelte-jif6ja\" role=\"group\"><!> <span class=\"subtitle-page-title svelte-jif6ja\"> </span> <button type=\"button\" class=\"button subtitle-dialog-action\"> </button></div>"), qa = _("<button type=\"button\"> </button>"), Ja = _("<div class=\"subtitle-section svelte-jif6ja\"> </div>"), Ya = _("<div class=\"subtitle-section svelte-jif6ja\"><div> </div> <div class=\"subtitle-sources svelte-jif6ja\" role=\"group\"></div></div> <div class=\"subtitle-section subtitle-target-section svelte-jif6ja\"><div> </div> <div class=\"subtitle-tip svelte-jif6ja\"> </div></div>", 1), Xa = _("<button type=\"button\"><span class=\"svelte-jif6ja\"> </span> <span class=\"svelte-jif6ja\"> </span></button>"), Za = _("<div class=\"subtitle-table\" role=\"group\"><div class=\"subtitle-table-header svelte-jif6ja\"><span> </span> <span> </span></div> <!></div>"), Qa = _("<!> <!>", 1), $a = _("<!> <div class=\"subtitle-tabs svelte-jif6ja\" role=\"group\"></div> <!>", 1);
function eo(e, t) {
	r(t, !1);
	let n = () => h($, "$controller", o), [o, s] = i(), u = A(), d = A(), f = A(), p = A(), m = A(), g = A(), _ = A(), v = A(), y = A(), C = A(), k = A(), j = x(t, "itemIndex", 8), ee = [
		["none", "noSubtitles"],
		["original", "subtitleOriginalTab"],
		["automatic", "subtitleAutomaticTab"]
	], I = A(null), z = A(null);
	function B(e) {
		J(C) && e !== J(z).tab && Z(z, {
			tab: e,
			source: "",
			key: ""
		});
	}
	function V(e) {
		J(C) && en(e) !== J(_) && Z(z, {
			...J(z),
			source: en(e),
			key: ""
		});
	}
	function ne(e) {
		J(C) && Z(z, {
			...J(z),
			source: en(e),
			key: $t(e)
		});
	}
	function W(e = J(y)) {
		J(C) && (J(z).tab === "none" || e && J(v).some((t) => $t(t) === $t(e))) && ($.setSubtitle(J(u), J(z).tab === "none" ? "" : $t(e)), be((e) => e.views.main?.router.back()));
	}
	G(() => M(j()), () => {
		Z(u, Number(j()));
	}), G(() => n(), () => {
		Z(d, n());
	}), G(() => (J(d), J(u)), () => {
		Z(f, qn(J(d), J(u)));
	}), G(() => J(f), () => {
		Z(p, J(f)?.subtitles || []);
	}), G(() => (J(f), J(d), J(u), jn), () => {
		Z(m, J(f) ? JSON.stringify([
			J(d).sourceTabId,
			J(d).sourceUrl,
			J(d).unifiedAnalysis?.request?.startedAt,
			J(u),
			jn(J(f).item)
		]) : null);
	}), G(() => (J(m), J(I), J(f), J(p), $t), () => {
		if (J(m) !== J(I)) {
			Z(I, J(m));
			let e = J(f) && an(J(p), J(f).choice);
			Z(z, J(m) ? {
				tab: Qt(e),
				source: e ? en(e) : "",
				key: $t(e)
			} : null);
		}
	}), G(() => (J(z), J(p)), () => {
		Z(g, J(z) ? sn(J(p), J(z).tab) : []);
	}), G(() => (J(g), J(z)), () => {
		Z(_, J(g).some((e) => en(e) === J(z)?.source) ? J(z).source : J(g).length ? en(J(g)[0]) : "");
	}), G(() => (J(z), J(g), J(p), J(_)), () => {
		Z(v, J(z)?.tab === "original" ? J(g) : J(z)?.tab === "automatic" ? cn(J(p), J(_)) : []);
	}), G(() => (J(v), J(z)), () => {
		Z(y, J(v).find((e) => $t(e) === J(z)?.key));
	}), G(() => (J(f), J(z), J(m), J(I), J(d), J(u)), () => {
		Z(C, !!(J(f) && J(z) && J(m) === J(I) && !ir(J(d), J(u))));
	}), G(() => (J(C), J(z), J(y)), () => {
		Z(k, J(C) && (J(z)?.tab === "none" || !!J(y)));
	}), he(), re(), P(e, {
		name: "subtitle-picker",
		children: (e, t) => {
			var n = $a(), r = K(n);
			ie(r, {
				children: (e, t) => {
					var n = Ka(), r = Y(n);
					te(r, {
						href: "#",
						back: !0,
						noLinkClass: !0,
						class: "button subtitle-dialog-action",
						children: (e, t) => {
							ye();
							var n = R();
							L((e) => D(n, e), [() => (M(Q), F(() => Q("back")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = H(r, 2), a = U(i, !0), o = H(i, 2), s = U(o, !0);
					S(n), L((e, t, r) => {
						c(n, "aria-label", e), D(a, t), o.disabled = !J(k), D(s, r);
					}, [
						() => (M(Q), F(() => Q("subtitles"))),
						() => (M(Q), F(() => Q("subtitles"))),
						() => (M(Q), F(() => Q("confirm")))
					]), q("click", o, () => W()), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = H(r, 2);
			T(i, 5, () => ee, l, (e, t) => {
				var n = xe(() => a(J(t), 2));
				let r = () => J(n)[0], i = () => J(n)[1];
				var o = qa();
				let s;
				var l = U(o, !0);
				L((e) => {
					s = w(o, 1, "button svelte-jif6ja", null, s, { "button-active": J(z)?.tab === r() }), c(o, "aria-pressed", (J(z), r(), F(() => J(z)?.tab === r()))), o.disabled = !J(C), D(l, e);
				}, [() => (M(Q), i(), F(() => Q(i())))]), q("click", o, () => B(r())), E(e, o);
			}), S(i);
			var o = H(i, 2), s = (e) => {
				var t = Ja(), n = U(t, !0);
				L((e) => D(n, e), [() => (M(Q), F(() => Q("subtitleNoneHint")))]), E(e, t);
			}, u = (e) => {
				var t = O(), n = K(t), r = (e) => {
					var t = Ja(), n = U(t, !0);
					L((e) => D(n, e), [() => (M(Q), F(() => Q("subtitleEmptyTab")))]), E(e, t);
				}, i = (e) => {
					var t = Qa(), n = K(t), r = (e) => {
						var t = Ya(), n = K(t), r = Y(n), i = U(r, !0), a = H(r, 2);
						T(a, 5, () => J(g), l, (e, t) => {
							var n = qa();
							let r;
							var i = U(n, !0);
							L((e, t, a) => {
								r = w(n, 1, "button svelte-jif6ja", null, r, { "button-active": e }), c(n, "aria-pressed", t), n.disabled = !J(C), D(i, a);
							}, [
								() => en(J(t)) === J(_),
								() => (M(en), J(t), J(_), F(() => en(J(t)) === J(_))),
								() => (M(tn), J(t), F(() => tn(J(t))))
							]), q("click", n, () => V(J(t))), E(e, n);
						}), S(a), S(n);
						var o = H(n, 2), s = Y(o), u = U(s, !0), d = H(s, 2), f = U(d, !0);
						S(o), L((e, t, n, r) => {
							D(i, e), c(a, "aria-label", t), D(u, n), D(f, r);
						}, [
							() => (M(Q), F(() => Q("subtitleSourceLanguage"))),
							() => (M(Q), F(() => Q("subtitleSourceLanguage"))),
							() => (M(Q), F(() => Q("subtitleTranslationTarget"))),
							() => (M(Q), F(() => Q("subtitleTranslationTip")))
						]), E(e, t);
					}, i = (e) => {
						var t = Ja(), n = U(t, !0);
						L((e) => D(n, e), [() => (M(Q), F(() => Q("subtitleAvailable")))]), E(e, t);
					};
					X(n, (e) => {
						J(z), F(() => J(z).tab === "automatic") ? e(r) : e(i, -1);
					});
					var a = H(n, 2), o = (e) => {
						var t = Za(), n = Y(t), r = Y(n), i = U(r, !0), a = H(r, 2), o = U(a, !0);
						S(n);
						var s = H(n, 2);
						T(s, 1, () => J(v), (e) => $t(e), (e, t) => {
							let n = N(() => (M($t), J(t), J(z), F(() => $t(J(t)) === J(z).key)));
							var r = Xa();
							let i;
							var a = Y(r), o = U(a, !0), s = H(a, 2), l = U(s, !0);
							S(r), L((e) => {
								i = w(r, 1, "subtitle-table-row svelte-jif6ja", null, i, { selected: J(n) }), c(r, "aria-pressed", J(n)), r.disabled = !J(C), D(o, e), D(l, (J(t), F(() => J(t).ext || "—")));
							}, [() => (J(z), M(nn), J(t), M(tn), F(() => J(z).tab === "automatic" ? nn(J(t)) : tn(J(t))))]), q("click", r, () => ne(J(t))), q("dblclick", r, () => W(J(t))), E(e, r);
						}), S(t), L((e, n, r) => {
							c(t, "aria-label", e), D(i, n), D(o, r);
						}, [
							() => (M(Q), F(() => Q("subtitles"))),
							() => (M(Q), J(z), F(() => Q(J(z).tab === "automatic" ? "subtitleTarget" : "language"))),
							() => (M(Q), F(() => Q("subtitleFormat")))
						]), E(e, t);
					}, s = (e) => {
						var t = Ja(), n = U(t, !0);
						L((e) => D(n, e), [() => (M(Q), F(() => Q("subtitleEmptySource")))]), E(e, t);
					};
					X(a, (e) => {
						J(v), F(() => J(v).length) ? e(o) : e(s, -1);
					}), E(e, t);
				};
				X(n, (e) => {
					J(g), F(() => !J(g).length) ? e(r) : e(i, -1);
				}), E(e, t);
			};
			X(o, (e) => {
				J(z), F(() => J(z)?.tab === "none") ? e(s) : J(z) && e(u, 1);
			}), L((e) => c(i, "aria-label", e), [() => (M(Q), F(() => Q("subtitles")))]), E(e, n);
		},
		$$slots: { default: !0 }
	}), b(), s();
}
pe(["click", "dblclick"]);
// src/popup/routes.js
var to = [
	{
		path: "/",
		component: Ii
	},
	{
		path: "/gallery/:galleryIndex/",
		component: Bi
	},
	{
		path: "/gallery/:galleryIndex/format/",
		component: Wi
	},
	{
		path: "/gallery/:galleryIndex/range/",
		component: Yi
	},
	{
		path: "/item/:itemIndex/format/:formatKind/",
		component: Aa
	},
	{
		path: "/item/:itemIndex/range/",
		component: Ga
	},
	{
		path: "/item/:itemIndex/subtitle/",
		component: eo
	}
], no = _("<input type=\"number\" step=\"1\"/>");
function ro(e, t) {
	r(t, !1);
	let n = x(t, "id", 8), i = x(t, "descriptionId", 8), a = x(t, "value", 8), o = x(t, "min", 8), s = x(t, "max", 8), l = x(t, "disabled", 8, !1), u = x(t, "onCommit", 8), d = A(!1), p = A(""), m = A();
	function h(e) {
		return Math.max(o(), Math.min(s(), Math.round(e)));
	}
	function _() {
		let e = J(p).trim() === "" ? a() : Number(J(p)), t = Number.isFinite(e) ? h(e) : a();
		Z(m, void 0), Z(d, !1), Z(p, String(t)), t !== a() && u()(t);
	}
	function v(e) {
		(e.key === "Enter" || e.key === "Escape") && (e.preventDefault(), e.key === "Escape" && Z(p, String(a())), e.currentTarget.blur());
	}
	function y(e) {
		e.pointerType !== "mouse" || e.button !== 0 || J(d) || (Z(m, {
			pointer: e.pointerId,
			startX: e.clientX,
			value: a(),
			moved: !1
		}), e.currentTarget.setPointerCapture(e.pointerId));
	}
	function S(e) {
		if (J(m)?.pointer !== e.pointerId) return;
		let t = e.clientX - J(m).startX;
		!J(m).moved && Math.abs(t) < 4 || (_e(m, J(m).moved = !0), Z(p, String(h(J(m).value + t))));
	}
	function C(e) {
		if (J(m)?.pointer !== e.pointerId) return;
		let t = J(m).moved;
		Z(m, void 0), t && e.currentTarget.blur();
	}
	function T(e) {
		J(m)?.pointer === e.pointerId && (Z(p, String(a())), C(e));
	}
	G(() => (J(d), M(a())), () => {
		J(d) || Z(p, String(a()));
	}), he(), re();
	var D = no();
	g(D);
	let O;
	L(() => {
		c(D, "id", n()), O = w(D, 1, "egui-number-control", null, O, { dragging: J(m)?.moved }), c(D, "min", o()), c(D, "max", s()), D.disabled = l(), c(D, "aria-describedby", i()), f(D, J(p));
	}), ue("focus", D, () => Z(d, !0)), ue("blur", D, _), q("input", D, (e) => Z(p, e.currentTarget.value)), q("keydown", D, v), q("pointerdown", D, y), q("pointermove", D, S), q("pointerup", D, C), ue("pointercancel", D, T), E(e, D), b();
}
pe([
	"input",
	"keydown",
	"pointerdown",
	"pointermove",
	"pointerup"
]);
// src/options/ExtensionSettings.svelte
var io = _("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span> <span class=\"tool-availability\"> </span></label>"), ao = _("<!> ", 1), oo = _("<p class=\"tool-settings-hint\"> </p>"), so = _("<p role=\"status\"> </p>"), co = _("<div class=\"tool-settings-heading\"> </div> <!> <p class=\"tool-settings-hint\"> </p> <!> <!> <!>", 1), lo = _("<div class=\"tool-settings-heading\">yt-dlp</div> <div class=\"tool-number-setting\"><label for=\"yt-dlp-fetch-limit\"> </label> <!></div> <p id=\"yt-dlp-fetch-limit-hint\" class=\"tool-settings-hint\"> </p>", 1), uo = _("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"album-wheel\"/> <span> </span></label>"), fo = _("<p role=\"status\" class=\"error-message\"> </p>"), po = _("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <p class=\"tool-settings-hint\"> </p> <!>", 1), mo = _("<!> <!>", 1), ho = _("<span> </span>"), go = _("<!> <!> <!> <!> <!>", 1);
function _o(e, t) {
	r(t, !1);
	let n = () => h($, "$controller", a), [a, o] = i(), s = A(), c = A(), d = A(null);
	ve(() => {
		let e = async () => {
			let e = await Wn().catch(() => void 0);
			e !== void 0 && Z(d, e);
		};
		return e(), window.addEventListener("focus", e), () => window.removeEventListener("focus", e);
	}), G(() => n(), () => {
		Z(s, n());
	}), G(() => J(s), () => {
		Z(c, !J(s).preferencesLoaded || J(s).busy || J(s).analysisRunning || J(s).downloadRunning || J(s).toolDetectionRunning || J(s).toolPreferenceSaving);
	}), he(), re();
	var p = go(), m = K(p);
	ge(m, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = co(), r = K(n), i = U(r, !0), a = H(r, 2);
			T(a, 0, () => ["y", "g"], l, (e, t) => {
				var n = io(), r = Y(n);
				g(r);
				var i = H(r, 2), a = U(i, !0), o = H(i, 2), l = U(o, !0);
				S(n), L((e) => {
					u(r, (J(s), F(() => J(s).analysisTools[t]))), r.disabled = J(c), D(a, t === "y" ? "yt-dlp" : "gallery-dl"), D(l, e);
				}, [() => (M(Q), J(s), F(() => Q(J(s).toolDetection?.[t] === !0 ? "toolAvailable" : J(s).toolDetection?.[t] === !1 ? "toolUnavailable" : "toolNotDetected")))]), q("change", r, (e) => $.setAnalysisTool(t, e.currentTarget.checked)), E(e, n);
			});
			var o = H(a, 2), d = U(o, !0), f = H(o, 2);
			V(f, {
				small: !0,
				fill: !0,
				get disabled() {
					return J(c);
				},
				onClick: () => $.detectAnalysisTools(),
				children: (e, t) => {
					var n = ao(), r = K(n), i = (e) => {
						k(e, {});
					};
					X(r, (e) => {
						J(s), F(() => J(s).toolDetectionRunning) && e(i);
					});
					var a = H(r, 1, !0);
					L((e) => D(a, e), [() => (M(Q), F(() => Q("detectTools")))]), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var p = H(f, 2), m = (e) => {
				var t = oo(), n = U(t, !0);
				L((e) => D(n, e), [() => (M(Q), J(s), F(() => Q("lastToolDetection", { date: new Date(J(s).toolDetection.checkedAt).toLocaleString() })))]), E(e, t);
			};
			X(p, (e) => {
				J(s), F(() => J(s).toolDetection?.checkedAt) && e(m);
			});
			var h = H(p, 2), _ = (e) => {
				var t = so();
				let n;
				var r = U(t, !0);
				L(() => {
					n = w(t, 1, "", null, n, { "error-message": J(s).toolSettingsError }), D(r, (J(s), F(() => J(s).toolSettingsMessage)));
				}), E(e, t);
			};
			X(h, (e) => {
				J(s), F(() => J(s).toolSettingsMessage) && e(_);
			}), L((e, t) => {
				D(i, e), D(d, t);
			}, [() => (M(Q), F(() => Q("analysisTools"))), () => (M(Q), F(() => Q("analysisToolsHint")))]), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var _ = H(m, 2);
	ge(_, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = lo(), r = H(K(n), 2), i = Y(r), a = U(i, !0);
			ro(H(i, 2), {
				id: "yt-dlp-fetch-limit",
				descriptionId: "yt-dlp-fetch-limit-hint",
				min: 1,
				max: 100,
				get disabled() {
					return J(c);
				},
				get value() {
					return J(s), F(() => J(s).playlistItemLimit);
				},
				get onCommit() {
					return M($), F(() => $.setPlaylistItemLimit);
				}
			}), S(r);
			var o = H(r, 2), l = U(o, !0);
			L((e, t) => {
				D(a, e), D(l, t);
			}, [() => (M(Q), F(() => Q("ytDlpFetchLimit"))), () => (M(Q), F(() => Q("ytDlpFetchLimitHint")))]), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var v = H(_, 2);
	ge(v, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = po(), r = K(n), i = U(r, !0), a = H(r, 2), o = U(a, !0), c = H(a, 2);
			T(c, 0, () => ["zoom", "navigate"], l, (e, t) => {
				var n = uo(), r = Y(n);
				g(r);
				var i = H(r, 2), a = U(i, !0);
				S(n), L((e) => {
					f(r, t), u(r, (J(s), F(() => J(s).albumWheelMode === t))), r.disabled = (J(s), F(() => !J(s).preferencesLoaded || J(s).albumPreferenceSaving)), D(a, e);
				}, [() => (M(Q), F(() => Q(t === "zoom" ? "albumWheelZoom" : "albumWheelNavigate")))]), q("change", r, () => $.setAlbumWheelMode(t)), E(e, n);
			});
			var d = H(c, 2), p = U(d, !0), m = H(d, 2), h = (e) => {
				var t = fo(), n = U(t, !0);
				L(() => D(n, (J(s), F(() => J(s).albumSettingsMessage)))), E(e, t);
			};
			X(m, (e) => {
				J(s), F(() => J(s).albumSettingsMessage) && e(h);
			}), L((e, t, n) => {
				D(i, e), D(o, t), D(p, n);
			}, [
				() => (M(Q), F(() => Q("albumSettings"))),
				() => (M(Q), F(() => Q("albumWheelOperation"))),
				() => (M(Q), F(() => Q("albumWheelHint")))
			]), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var y = H(v, 2);
	z(y, {
		strong: !0,
		dividers: !0,
		outline: !0,
		inset: !0,
		children: (e, t) => {
			var n = mo(), r = K(n);
			{
				let e = (e) => {
					var t = O(), n = K(t), r = (e) => {
						k(e, {});
					}, i = (e) => {
						{
							let t = N(() => !J(d));
							V(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return J(t);
								},
								onClick: () => $.saveSiteCookies(J(d)),
								children: (e, t) => {
									ye();
									var n = R();
									L((e) => D(n, e), [() => (M(Q), F(() => Q("save")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					};
					X(n, (e) => {
						J(s), F(() => J(s).cookieSaveRunning) ? e(r) : e(i, -1);
					}), E(e, t);
				}, t = N(() => (M(Q), F(() => Q("saveSiteCookies")))), n = N(() => (M(Q), F(() => Q("saveSiteCookiesHint"))));
				ce(r, {
					get title() {
						return J(t);
					},
					get footer() {
						return J(n);
					},
					after: e,
					$$slots: { after: !0 }
				});
			}
			var i = H(r, 2);
			{
				let e = N(() => (J(d), M(Q), F(() => J(d) ? new URL(J(d).origin).hostname : Q("cookieSaveNoPage"))));
				ce(i, { get title() {
					return J(e);
				} });
			}
			E(e, n);
		},
		$$slots: { default: !0 }
	});
	var x = H(y, 2), C = (e) => {
		ge(e, {
			strong: !0,
			inset: !0,
			children: (e, t) => {
				var n = ho();
				let r;
				var i = U(n, !0);
				L(() => {
					r = w(n, 1, "", null, r, { "error-message": J(s).cookieSaveError }), D(i, (J(s), F(() => J(s).cookieSaveMessage)));
				}), E(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	X(x, (e) => {
		J(s), F(() => J(s).cookieSaveMessage) && e(C);
	}), E(e, p), b(), o();
}
pe(["change"]);
// src/popup/export-operation-diagnostics.js
async function vo() {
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
var yo = _("<p role=\"status\"> </p>"), bo = _("<div class=\"tool-settings-heading\"> </div> <!> <!>", 1), xo = _("<!> <!>", 1);
function So(e, t) {
	r(t, !1);
	let n = chrome.runtime.getManifest().version, i = A("");
	async function a() {
		try {
			await vo(), Z(i, Q("optionsDiagnosticsRequested"));
		} catch {
			Z(i, Q("optionsDiagnosticsFailed"));
		}
	}
	re();
	var o = xo(), s = K(o);
	ge(s, {
		inset: !0,
		class: "extension-version",
		children: (e, t) => {
			ye();
			var r = R();
			L(() => D(r, `yt-dlp-gui v${n ?? ""}`)), E(e, r);
		},
		$$slots: { default: !0 }
	});
	var c = H(s, 2);
	ge(c, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = bo(), r = K(n), o = U(r, !0), s = H(r, 2);
			V(s, {
				small: !0,
				fill: !0,
				onClick: a,
				children: (e, t) => {
					ye();
					var n = R();
					L((e) => D(n, e), [() => Q("optionsExportDiagnostics")]), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var c = H(s, 2), l = (e) => {
				var t = yo(), n = U(t, !0);
				L(() => D(n, J(i))), E(e, t);
			};
			X(c, (e) => {
				J(i) && e(l);
			}), L((e) => D(o, e), [() => Q("optionsDiagnostics")]), E(e, n);
		},
		$$slots: { default: !0 }
	}), E(e, o), b();
}
// src/options/AppUpdateSettings.svelte
var Co = _("<p role=\"status\"> </p> <!>", 1), wo = _("<p role=\"status\"> </p>"), To = _("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <!> <!>", 1);
function Eo(e, t) {
	r(t, !1);
	let n = x(t, "version", 8), i = x(t, "pauseWatch", 8), a = x(t, "resumeWatch", 8), o = A(), s = A(), c, l = A(""), u = A(!1);
	async function d(e) {
		let t = await chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_NATIVE_REQUEST",
			request: { action: e }
		});
		if (!t?.ok) throw Error(t?.message || Q("hostRejected"));
		return t.data;
	}
	function f() {
		if (c) return c;
		let e = chrome.runtime.connect({ name: "yt-dlp-gui-app-update" });
		return c = e, e.onMessage.addListener((t) => {
			if (e !== c) return;
			if (!t?.ok) {
				Z(l, t?.message || Q("hostRejected")), Z(s, void 0);
				return;
			}
			let n = t.data;
			n?.event === "appUpdateActive" ? (Z(s, n.request.action), n.progress && Z(o, n.progress)) : n?.event === "appUpdateProgress" ? Z(o, n.progress) : n?.event === "appUpdateComplete" && (Z(o, n.status), Z(s, void 0));
		}), e.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError?.message;
			e === c && (c = void 0, J(s) && Z(l, t || Q("hostRejected")), Z(s, void 0));
		}), e;
	}
	ve(() => (f(), d("getAppUpdateStatus").then((e) => {
		!J(s) && !J(o) && Z(o, e);
	}).catch((e) => {
		Z(l, e.message);
	}), () => {
		let e = c;
		c = void 0, e?.disconnect();
	}));
	function p(e) {
		Z(s, e), Z(l, "");
		try {
			f().postMessage({ action: e });
		} catch (e) {
			Z(l, e.message), Z(s, void 0);
		}
	}
	async function m() {
		Z(s, "applyAppUpdate"), Z(l, ""), i()();
		try {
			await d("applyAppUpdate"), Z(u, !0), Z(o, void 0);
		} catch (e) {
			Z(l, e.message), a()();
		} finally {
			Z(s, void 0);
		}
	}
	async function h() {
		Z(s, "getAppUpdateStatus"), Z(l, "");
		try {
			Z(o, await d("getAppUpdateStatus")), Z(u, !1), J(o).status !== "Applying" && a()();
		} catch (e) {
			Z(l, e.message);
		} finally {
			Z(s, void 0);
		}
	}
	re(), ge(e, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var r = To(), i = K(r), a = U(i, !0), c = H(i, 2), d = U(c, !0), f = H(c, 2), g = (e) => {
				var t = Co(), n = K(t), r = U(n, !0), i = H(n, 2), a = (e) => {
					{
						let t = N(() => !!J(s));
						V(e, {
							small: !0,
							outline: !0,
							get disabled() {
								return J(t);
							},
							onClick: h,
							children: (e, t) => {
								ye();
								var n = R();
								L((e) => D(n, e), [() => (M(Q), F(() => Q("applicationRefreshUpdateStatus")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				};
				X(i, (e) => {
					(J(u) || !J(s)) && e(a);
				}), L((e) => D(r, e), [() => (M(Q), J(u), F(() => Q(J(u) ? "applicationUpdateScheduled" : "applicationUpdateInProgress")))]), E(e, t);
			}, _ = (e) => {
				var t = O(), n = K(t), r = (e) => {
					{
						let t = N(() => !!J(s));
						V(e, {
							small: !0,
							fill: !0,
							get disabled() {
								return J(t);
							},
							onClick: m,
							children: (e, t) => {
								ye();
								var n = R();
								L((e) => D(n, e), [() => (M(Q), F(() => Q("applicationApplyUpdate")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				}, i = (e) => {
					{
						let t = N(() => !!J(s));
						V(e, {
							small: !0,
							fill: !0,
							get disabled() {
								return J(t);
							},
							onClick: () => p("stageAppUpdate"),
							children: (e, t) => {
								ye();
								var n = R();
								L((e) => D(n, `${e ?? ""} ${J(o), F(() => J(o).latestVersion) ?? ""}`), [() => (M(Q), F(() => Q("sharedUpdateDependencyTool")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				}, a = (e) => {
					{
						let t = N(() => !!J(s));
						V(e, {
							small: !0,
							outline: !0,
							get disabled() {
								return J(t);
							},
							onClick: () => p("checkAppUpdate"),
							children: (e, t) => {
								ye();
								var n = R();
								L((e) => D(n, e), [() => (M(Q), F(() => Q("sharedCheckDependencyTools")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				};
				X(n, (e) => {
					J(o), F(() => J(o).status === "PendingRestart") ? e(r) : (J(o), F(() => J(o).status === "UpdateAvailable") ? e(i, 1) : e(a, -1));
				}), E(e, t);
			};
			X(f, (e) => {
				J(u), J(o), F(() => J(u) || J(o)?.status === "Applying") ? e(g) : (J(o), F(() => J(o)?.enabled) && e(_, 1));
			});
			var v = H(f, 2), y = (e) => {
				var t = wo(), n = U(t, !0);
				L((e) => D(n, e), [() => (J(o), M(Q), F(() => J(o)?.status === "Downloading" && J(o).progress != null ? `${Q("sharedToolDownloading")} ${J(o).progress}%` : Q("sharedSettingsWorking")))]), E(e, t);
			}, b = (e) => {
				var t = wo(), n = U(t, !0);
				L((e) => D(n, e), [() => (M(Q), F(() => Q("applicationUpToDate")))]), E(e, t);
			};
			X(v, (e) => {
				J(s) ? e(y) : (J(u), J(o), F(() => !J(u) && J(o)?.status === "UpToDate") && e(b, 1));
			});
			var x = H(v, 2), S = (e) => {
				var t = wo();
				let n;
				var r = U(t, !0);
				L((e) => {
					n = w(t, 1, "", null, n, { "error-message": e }), D(r, (J(l), J(o), F(() => J(l) || J(o).message)));
				}, [() => !!J(l) || ["Failed", "PendingRestart"].includes(J(o)?.status)]), E(e, t);
			};
			X(x, (e) => {
				J(l), J(o), F(() => J(l) || J(o)?.message) && e(S);
			}), L((e) => {
				D(a, e), D(d, n());
			}, [() => (M(Q), F(() => Q("applicationUpdate")))]), E(e, r);
		},
		$$slots: { default: !0 }
	}), b();
}
// src/options/ConversionSettings.svelte
var Do = _("<button type=\"button\"> </button>"), Oo = _("<span class=\"svelte-vg3lmt\"> </span> <div class=\"conversion-choices svelte-vg3lmt\" role=\"group\"></div>", 1), ko = _("<div class=\"conversion-header svelte-vg3lmt\"><button type=\"button\" class=\"button svelte-vg3lmt\"> </button> <h2 class=\"svelte-vg3lmt\"> </h2></div> <div class=\"conversion-form svelte-vg3lmt\"></div>", 1);
function Ao(e, t) {
	r(t, !1);
	let n = x(t, "conversion", 8), i = x(t, "disabled", 8), a = x(t, "onEdit", 8), o = x(t, "onBack", 8), s = {
		video: "conversionVideo",
		audio: "conversionAudio",
		container: "conversionContainer",
		subtitle: "conversionSubtitle"
	}, l = {
		h264: "H.264",
		hevc: "HEVC",
		av1: "AV1",
		aac: "AAC",
		opus: "Opus",
		flac: "FLAC",
		mp4: "MP4",
		mkv: "MKV",
		mov: "MOV"
	};
	function u(e) {
		return e === "auto" || e === "preserve" ? Q("conversionOriginal") : e === "embed" ? Q("conversionEmbed") : e === "burn" ? Q("conversionBurn") : l[e] ?? e;
	}
	re(), ge(e, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var r = ko(), l = K(r), d = Y(l), f = U(d, !0), p = H(d, 2), m = U(p, !0);
			S(l);
			var h = H(l, 2);
			T(h, 5, () => (M(n()), F(() => n().rows)), (e) => e.field, (e, t) => {
				var n = Oo(), r = K(n), o = U(r, !0), l = H(r, 2);
				T(l, 5, () => (J(t), F(() => J(t).choices)), (e) => e.choice.value, (e, t) => {
					var n = Do();
					let r;
					var o = U(n, !0);
					L((e) => {
						r = w(n, 1, "button svelte-vg3lmt", null, r, {
							"button-active": J(t).selected,
							incompatible: !J(t).compatible && !J(t).selected
						}), c(n, "aria-pressed", (J(t), F(() => J(t).selected))), n.disabled = i(), D(o, e);
					}, [() => (J(t), F(() => u(J(t).choice.value)))]), q("click", n, () => a()({ conversionChoice: J(t).request })), E(e, n);
				}), S(l), L((e) => {
					c(r, "id", (J(t), F(() => "conversion-" + J(t).field))), D(o, e), c(l, "aria-labelledby", (J(t), F(() => "conversion-" + J(t).field)));
				}, [() => (M(Q), J(t), F(() => Q(s[J(t).field])))]), E(e, n);
			}), S(h), L((e, t) => {
				D(f, e), D(m, t);
			}, [() => (M(Q), F(() => Q("back"))), () => (M(Q), F(() => Q("advancedDownloadConversion")))]), q("click", d, function(...e) {
				o()?.apply(this, e);
			}), E(e, r);
		},
		$$slots: { default: !0 }
	}), b();
}
pe(["click"]);
// src/options/AdvancedSettings.svelte
var jo = _("<label class=\"tool-settings-row svelte-mq9zdz\"><input type=\"checkbox\"/> <span class=\"svelte-mq9zdz\"> </span></label>"), Mo = _("<button type=\"button\"> </button>"), No = _("<span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-post-process svelte-mq9zdz\" role=\"group\"></div>", 1), Po = _("<input class=\"shared-text-field svelte-mq9zdz\" type=\"text\" spellcheck=\"false\"/>"), Fo = _("<option> </option>"), Io = _("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"yt-dlp-config\" class=\"svelte-mq9zdz\"> </label> <select id=\"yt-dlp-config\" class=\"shared-select-field svelte-mq9zdz\"><option> </option><!><!></select> <span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Lo = _("<p class=\"tool-settings-hint\"> </p>"), Ro = _("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-field-stack svelte-mq9zdz\"><!> <!></div> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-impersonate\" class=\"svelte-mq9zdz\">--impersonate</label> <!></div>", 1), zo = _("<div class=\"shared-post-process svelte-mq9zdz\"><label class=\"tool-settings-row svelte-mq9zdz\"><input type=\"checkbox\"/> <span class=\"svelte-mq9zdz\"> </span></label> <button type=\"button\" class=\"button svelte-mq9zdz\"> </button></div>"), Bo = _("<h2 class=\"svelte-mq9zdz\"> </h2> <!> <div class=\"shared-form svelte-mq9zdz\"><!> <!> <!> <span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Vo = _("<span class=\"svelte-mq9zdz\"> </span> <!>", 1), Ho = _("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"shared-concurrent-fragments\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-concurrent-fragments\" class=\"shared-select-field svelte-mq9zdz\"></select> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-limit-rate\" class=\"svelte-mq9zdz\"> </label> <!> <span class=\"svelte-mq9zdz\"> </span> <!> <!> <label for=\"shared-file-time\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-file-time\" class=\"shared-select-field svelte-mq9zdz\"></select></div>", 1), Uo = _("<h2 class=\"svelte-mq9zdz\">Aria2</h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Wo = _("<!> <!> <!> <!> <!>", 1);
function Go(e, t) {
	r(t, !1);
	let n = A(), i = (e, t = s, n = s) => {
		var r = jo(), i = Y(r);
		g(i);
		var a = H(i, 2), o = U(a, !0);
		S(r), L((e) => {
			u(i, (M(m()), t(), F(() => m()[t()]))), i.disabled = h(), D(o, e);
		}, [() => (M(Q), n(), F(() => Q(n())))]), q("change", i, (e) => _()(t(), e.currentTarget.checked)), E(e, r);
	}, o = (e, t = s, n = s) => {
		var r = No(), i = K(r), o = U(i, !0), u = H(i, 2);
		T(u, 5, () => P, l, (e, n) => {
			var r = xe(() => a(J(n), 2));
			let i = () => J(r)[0], o = () => J(r)[1];
			var s = Mo();
			let l;
			var u = U(s, !0);
			L((e, n) => {
				l = w(s, 1, "button svelte-mq9zdz", null, l, { "button-active": m()[t()] === i() }), c(s, "aria-pressed", (M(m()), t(), i(), F(() => m()[t()] === i()))), s.disabled = e, D(u, n);
			}, [() => (M(h()), M(p()), t(), F(() => h() || !Object.hasOwn(p(), t()))), () => (M(Q), o(), F(() => Q(o())))]), q("click", s, () => _()(t(), i())), E(e, s);
		}), S(u), L((e) => {
			c(i, "id", "shared-" + t()), D(o, e), c(u, "aria-labelledby", "shared-" + t());
		}, [() => (M(Q), n(), F(() => Q(n())))]), E(e, r);
	}, d = (e, t = s, n = s, r = s, i = s) => {
		var a = Po();
		g(a), L(() => {
			c(a, "id", t()), a.disabled = h(), f(a, (M(m()), n(), F(() => m()[n()]))), c(a, "aria-label", i()), c(a, "placeholder", r());
		}), q("input", a, (e) => _()(n(), e.currentTarget.value, !1)), ue("blur", a, () => y()(n())), q("keydown", a, (e) => {
			e.key === "Enter" && !e.isComposing && y()(n());
		}), E(e, a);
	}, p = x(t, "settings", 8), m = x(t, "draft", 8), h = x(t, "busy", 8), _ = x(t, "onEdit", 8), y = x(t, "onCommit", 8), C = x(t, "conversionSaving", 8), k = x(t, "onConversionEdit", 8), j = A(!1), ee = [
		["none", "advancedFileTimeNone"],
		["use_upload_date", "advancedFileTimeUpload"],
		["use_download_time", "advancedFileTimeDownload"]
	], P = [
		["off", "advancedNone"],
		["download", "advancedDownload"],
		["embed", "advancedEmbed"]
	];
	G(() => M(p()), () => {
		Z(n, [
			"thumbnailMode",
			"subtitleMode",
			"chapterMode"
		].every((e) => Object.hasOwn(p(), e)));
	}), he(), re();
	var I = O(), R = K(I), z = (e) => {
		{
			let t = N(() => h() || C());
			Ao(e, {
				get conversion() {
					return M(p()), F(() => p().downloadConversion);
				},
				get disabled() {
					return J(t);
				},
				get onEdit() {
					return k();
				},
				onBack: () => Z(j, !1)
			});
		}
	}, B = (e) => {
		var t = Wo(), r = K(t);
		ge(r, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var n = Io(), r = K(n), a = U(r, !0), o = H(r, 2), s = Y(o), c = U(s, !0), l = H(s, 2), u = Y(l), d = U(u, !0);
				u.value = u.__value = "";
				var f = H(u), g = (e) => {
					var t = Fo(), n = U(t, !0), r = {};
					L((e) => {
						D(n, e), r !== (r = (M(m()), F(() => m().ytDlpConfigPath))) && (t.value = (t.__value = r) ?? "");
					}, [() => (M(m()), F(() => m().ytDlpConfigPath.split(/[\\/]/).at(-1)))]), E(e, t);
				}, y = xe(() => (M(m()), M(p()), F(() => m().ytDlpConfigPath && !p().configFiles?.some((e) => e.path === m().ytDlpConfigPath))));
				X(f, (e) => {
					J(y) && e(g);
				});
				var b = H(f);
				T(b, 1, () => (M(p()), F(() => p().configFiles ?? [])), (e) => e.path, (e, t) => {
					var n = Fo(), r = U(n, !0), i = {};
					L(() => {
						D(r, (J(t), F(() => J(t).name))), i !== (i = (J(t), F(() => J(t).path))) && (n.value = (n.__value = i) ?? "");
					}), E(e, n);
				}), S(l);
				var x;
				v(l);
				var C = H(l, 2), w = U(C, !0), O = H(C, 2);
				i(O, () => "forceAnalysis", () => "advancedForceAnalysis"), S(o), L((e, t, n, r) => {
					D(a, e), D(c, t), l.disabled = h(), D(d, n), x !== (x = (M(m()), F(() => m().ytDlpConfigPath))) && (l.value = (l.__value = x) ?? "", Ce(l, x)), D(w, r);
				}, [
					() => (M(Q), F(() => Q("advancedSource"))),
					() => (M(Q), F(() => Q("advancedConfig"))),
					() => (M(Q), F(() => Q("advancedNone"))),
					() => (M(Q), F(() => Q("advancedAnalysis")))
				]), q("change", l, (e) => _()("ytDlpConfigPath", e.currentTarget.value)), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var s = H(r, 2);
		ge(s, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var n = Ro(), r = K(n), a = U(r, !0), o = H(r, 2), s = Y(o), c = U(s, !0), l = H(s, 2), u = Y(l);
				i(u, () => "proxyEnabled", () => "advancedEnableProxy");
				var f = H(u, 2), p = (e) => {
					{
						let t = N(() => (M(Q), F(() => Q("sharedProxyUrl"))));
						d(e, () => "shared-proxy-url", () => "proxyUrl", () => "protocol://ip:port", () => J(t));
					}
				}, h = (e) => {
					var t = Lo(), n = U(t, !0);
					L((e) => D(n, e), [() => (M(Q), F(() => Q("sharedProxyDesktopOnly")))]), E(e, t);
				};
				X(f, (e) => {
					M(m()), F(() => m().proxyUrl !== null) ? e(p) : e(h, -1);
				}), S(l);
				var g = H(l, 2), _ = U(g, !0), v = H(g, 2);
				i(v, () => "noCheckCertificates", () => "advancedSkipCertificate");
				var y = H(v, 4);
				d(y, () => "shared-impersonate", () => "impersonate", () => "chrome", () => "--impersonate"), S(o), L((e, t, n) => {
					D(a, e), D(c, t), D(_, n);
				}, [
					() => (M(Q), F(() => Q("advancedNetwork"))),
					() => (M(Q), F(() => Q("advancedProxy"))),
					() => (M(Q), F(() => Q("advancedCertificate")))
				]), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var c = H(s, 2);
		ge(c, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var r = Bo(), i = K(r), a = U(i, !0), s = H(i, 2), c = (e) => {
					var t = Lo(), n = U(t, !0);
					L((e) => D(n, e), [() => (M(Q), F(() => Q("advancedPostProcessingHostUpdate")))]), E(e, t);
				};
				X(s, (e) => {
					J(n) || e(c);
				});
				var l = H(s, 2), d = Y(l);
				o(d, () => "thumbnailMode", () => "advancedThumbnail");
				var f = H(d, 2);
				o(f, () => "subtitleMode", () => "advancedSubtitles");
				var m = H(f, 2);
				o(m, () => "chapterMode", () => "advancedChapters");
				var _ = H(m, 2), v = U(_, !0), y = H(_, 2), b = (e) => {
					var t = zo(), n = Y(t), r = Y(n);
					g(r);
					var i = H(r, 2), a = U(i, !0);
					S(n);
					var o = H(n, 2), s = U(o);
					S(t), L((e, t) => {
						u(r, (M(p()), F(() => p().downloadConversion.enabled))), r.disabled = h() || C(), D(a, e), D(s, `${t ?? ""} ›`);
					}, [() => (M(Q), F(() => Q("conversionEnable"))), () => (M(Q), F(() => Q("settings")))]), q("change", r, (e) => {
						let t = e.currentTarget.checked;
						e.currentTarget.checked = p().downloadConversion.enabled, k()({ conversionEnabled: t });
					}), q("click", o, () => Z(j, !0)), E(e, t);
				}, x = (e) => {
					var t = Lo(), n = U(t, !0);
					L((e) => D(n, e), [() => (M(Q), F(() => Q("advancedPostProcessingHostUpdate")))]), E(e, t);
				};
				X(y, (e) => {
					M(p()), F(() => p().downloadConversion) ? e(b) : e(x, -1);
				}), S(l), L((e, t) => {
					D(a, e), D(v, t);
				}, [() => (M(Q), F(() => Q("advancedPostProcessing"))), () => (M(Q), F(() => Q("advancedDownloadConversion")))]), E(e, r);
			},
			$$slots: { default: !0 }
		});
		var f = H(c, 2);
		ge(f, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var n = Ho(), r = K(n), o = U(r, !0), s = H(r, 2), c = Y(s), u = U(c, !0), f = H(c, 2);
				T(f, 4, () => [
					1,
					2,
					4,
					8
				], l, (e, t) => {
					var n = Fo(), r = U(n, !0), i = {};
					L(() => {
						D(r, t), i !== (i = t) && (n.value = (n.__value = i) ?? "");
					}), E(e, n);
				}), S(f);
				var g;
				v(f);
				var y = H(f, 2), b = U(y, !0), x = H(y, 2);
				i(x, () => "liveFromStart", () => "advancedLiveFromStart");
				var C = H(x, 2), w = U(C, !0), O = H(C, 2);
				{
					let e = N(() => (M(Q), F(() => Q("advancedRateLimitHint")))), t = N(() => (M(Q), F(() => Q("advancedRateLimit"))));
					d(O, () => "shared-limit-rate", () => "limitRate", () => J(e), () => J(t));
				}
				var k = H(O, 2), A = U(k, !0), j = H(k, 2);
				i(j, () => "chapterCompatibilityMode", () => "advancedChapterCompatibility");
				var P = H(j, 2), I = (e) => {
					var t = Vo(), n = K(t), r = U(n, !0), a = H(n, 2);
					i(a, () => "alwaysShowDownloadRange", () => "alwaysShowDownloadRange"), L((e) => D(r, e), [() => (M(Q), F(() => Q("downloadRange")))]), E(e, t);
				}, R = xe(() => (M(p()), F(() => Object.hasOwn(p(), "alwaysShowDownloadRange"))));
				X(P, (e) => {
					J(R) && e(I);
				});
				var z = H(P, 2), B = U(z, !0), V = H(z, 2);
				T(V, 5, () => ee, l, (e, t) => {
					var n = xe(() => a(J(t), 2));
					let r = () => J(n)[0], i = () => J(n)[1];
					var o = Fo(), s = U(o, !0), c = {};
					L((e) => {
						D(s, e), c !== (c = r()) && (o.value = (o.__value = c) ?? "");
					}, [() => (M(Q), i(), F(() => Q(i())))]), E(e, o);
				}), S(V);
				var te;
				v(V), S(s), L((e, t, n, r, i, a) => {
					D(o, e), D(u, t), f.disabled = h(), g !== (g = (M(m()), F(() => m().concurrentFragments))) && (f.value = (f.__value = g) ?? "", Ce(f, g)), D(b, n), D(w, r), D(A, i), D(B, a), V.disabled = h(), te !== (te = (M(m()), F(() => m().fileTimeMode))) && (V.value = (V.__value = te) ?? "", Ce(V, te));
				}, [
					() => (M(Q), F(() => Q("advancedDownloadControl"))),
					() => (M(Q), F(() => Q("advancedConcurrentFragments"))),
					() => (M(Q), F(() => Q("advancedLiveStreams"))),
					() => (M(Q), F(() => Q("advancedRateLimit"))),
					() => (M(Q), F(() => Q("advancedChapters"))),
					() => (M(Q), F(() => Q("advancedFileTime")))
				]), q("change", f, (e) => _()("concurrentFragments", Number(e.currentTarget.value))), q("change", V, (e) => _()("fileTimeMode", e.currentTarget.value)), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var y = H(f, 2);
		ge(y, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var n = Uo(), r = H(K(n), 2), a = Y(r), o = U(a, !0), s = H(a, 2);
				i(s, () => "useAria2", () => "advancedUseAria2"), S(r), L((e) => D(o, e), [() => (M(Q), F(() => Q("advancedExternalDownloader")))]), E(e, n);
			},
			$$slots: { default: !0 }
		}), E(e, t);
	};
	X(R, (e) => {
		J(j), M(p()), F(() => J(j) && p().downloadConversion) ? e(z) : e(B, -1);
	}), E(e, I), b();
}
pe([
	"change",
	"click",
	"input",
	"keydown"
]);
// src/options/DependencyTools.svelte
var Ko = _("<span role=\"status\"> </span>"), qo = _("<span role=\"status\" class=\"error-message\"> </span>"), Jo = _("<div class=\"dependency-version\"> </div> <div class=\"dependency-version\"> </div> <div> </div>", 1), Yo = _("<button type=\"button\" class=\"button button-small button-outline\"> </button> <button type=\"button\" class=\"button button-small button-fill\"> </button>", 1), Xo = _("<button type=\"button\" class=\"button button-small button-fill\"> </button>"), Zo = _("<button type=\"button\" class=\"button button-small error-message\"> </button>"), Qo = _("<tr><th scope=\"row\"> </th><td><span class=\"dependency-path\"> </span></td><td><div> </div> <!></td><td><div class=\"dependency-actions\"><!> <!></div></td></tr>"), $o = _("<div class=\"dependency-toolbar\"><button type=\"button\" class=\"button button-small button-outline\"> </button> <!> <!></div> <div class=\"dependency-table-scroll\"><table class=\"dependency-table\"><thead><tr><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th></tr></thead><tbody></tbody></table></div>", 1);
function es(e, t) {
	r(t, !1);
	let n = x(t, "tools", 24, () => []), i = x(t, "disabled", 8, !1), a = x(t, "onRows", 8), o = A(null), s = A({}), l = A({}), u = A({}), d;
	ve(() => (h(), () => d?.disconnect()));
	function f(e) {
		let t = J(o)?.tool || "check";
		Z(l, {
			...J(l),
			[t]: e || Q("hostRejected")
		}), J(o)?.action === "updateDependencyTool" && Z(u, {
			...J(u),
			[t]: J(o).action
		});
	}
	function p() {
		Z(o, null), Z(s, {});
	}
	async function m(e) {
		Z(o, {
			tool: e,
			action: "selectDependencyToolPath"
		}), Z(l, {
			...J(l),
			[e]: ""
		});
		try {
			let t = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_NATIVE_REQUEST",
				request: {
					action: J(o).action,
					tool: e
				}
			});
			if (!t?.ok) throw Error(t?.message || Q("hostRejected"));
			a()(t.data.dependencies);
		} catch (e) {
			f(e.message);
		} finally {
			p();
		}
	}
	function h() {
		if (d) return d;
		try {
			let e = chrome.runtime.connect({ name: "yt-dlp-gui-dependency-tools" });
			return d = e, e.onDisconnect.addListener(() => {
				let t = chrome.runtime.lastError?.message;
				d === e && (d = null, J(o) && f(t), p());
			}), e.onMessage.addListener((t) => {
				if (d === e) {
					if (!t?.ok) f(t?.message), p();
					else if (t.data?.event === "dependencyActive") Z(o, t.data.request), Z(s, t.data.steps);
					else if (t.data?.event === "dependencyProgress") {
						let e = t.data.progress;
						Z(s, {
							...J(s),
							[e.tool]: e
						});
					} else if (t.data?.event === "dependencyComplete") {
						let { tool: e, action: n } = J(o) || {};
						a()(t.data.dependencies), Z(l, {
							...J(l),
							...t.data.errors
						}), t.data.errors?.[e] && n === "updateDependencyTool" && Z(u, {
							...J(u),
							[e]: n
						}), p();
					}
				}
			}), e;
		} catch (e) {
			f(e.message), p();
		}
	}
	function g(e, t) {
		Z(o, {
			action: e,
			tool: t
		}), Z(l, t ? {
			...J(l),
			[t]: ""
		} : {}), Z(u, t ? {
			...J(u),
			[t]: ""
		} : {});
		try {
			h()?.postMessage({
				action: e,
				tool: t
			});
		} catch (e) {
			f(e.message), p();
		}
	}
	function _(e) {
		return e.checkStatus === "failed" ? Q("sharedDependencyCheckFailed") : e.checkStatus === "upToDate" ? Q("sharedDependencyUpToDate") : e.checkStatus === "updateAvailable" ? Q("sharedUpdateDependencyTool") : e.checkStatus === "installed" ? Q("sharedDependencyCheckedInstalled") : Q("sharedDependencyNotChecked");
	}
	function v(e) {
		return e?.phase === "Downloading" && e.percent != null ? `${Q("sharedToolDownloading")} ${e.percent}%` : e?.phase === "Applying" ? Q("sharedToolApplying") : Q("sharedSettingsWorking");
	}
	re();
	var y = $o(), C = K(y), O = Y(C), k = U(O, !0), j = H(O, 2), ee = (e) => {
		var t = Ko(), n = U(t, !0);
		L((e) => D(n, e), [() => (M(Q), F(() => Q("sharedSettingsWorking")))]), E(e, t);
	};
	X(j, (e) => {
		J(o), F(() => J(o)?.action === "checkDependencyTools") && e(ee);
	});
	var N = H(j, 2), P = (e) => {
		var t = qo(), n = U(t, !0);
		L(() => {
			c(t, "title", (J(l), F(() => J(l).check))), D(n, (J(l), F(() => J(l).check)));
		}), E(e, t);
	};
	X(N, (e) => {
		J(l), F(() => J(l).check) && e(P);
	}), S(C);
	var I = H(C, 2), R = Y(I), z = Y(R), B = Y(z), V = Y(B), te = U(V, !0), ne = H(V), W = U(ne, !0), ie = H(ne), G = U(ie, !0), ae = H(ie), oe = U(ae, !0);
	S(B), S(z);
	var se = H(z);
	T(se, 5, n, (e) => e.id, (e, t) => {
		var n = Qo(), r = Y(n), a = U(r, !0), d = H(r), f = Y(d), p = U(f, !0);
		S(d);
		var h = H(d), y = Y(h), b = U(y, !0), x = H(y, 2), C = (e) => {
			var n = Jo(), r = K(n), i = U(r), a = H(r, 2), o = U(a), s = H(a, 2);
			let l;
			var u = U(s, !0);
			L((e, n, d) => {
				c(r, "title", (J(t), F(() => J(t).localVersion || ""))), D(i, `${e ?? ""}: ${J(t), F(() => J(t).localVersion || "—") ?? ""}`), c(a, "title", (J(t), F(() => J(t).latestVersion || ""))), D(o, `${n ?? ""}: ${J(t), F(() => J(t).latestVersion || "—") ?? ""}`), l = w(s, 1, "dependency-version", null, l, { "error-message": J(t).checkStatus === "failed" }), D(u, d);
			}, [
				() => (M(Q), F(() => Q("sharedDependencyLocalVersion"))),
				() => (M(Q), F(() => Q("sharedDependencyRemoteVersion"))),
				() => (J(t), F(() => _(J(t))))
			]), E(e, n);
		};
		X(x, (e) => {
			J(t), F(() => J(t).available && J(t).managed) && e(C);
		}), S(h);
		var T = H(h), O = Y(T), k = Y(O), A = (e) => {
			var n = Ko(), r = U(n, !0);
			L((e) => D(r, e), [() => (J(s), J(t), F(() => v(J(s)[J(t).id])))]), E(e, n);
		}, j = (e) => {
			var n = Yo(), r = K(n), a = U(r, !0), s = H(r, 2), c = U(s, !0);
			L((e, t) => {
				r.disabled = i() || !!J(o), D(a, e), s.disabled = i() || !!J(o), D(c, t);
			}, [() => (M(Q), F(() => Q("sharedChooseDependencyPath"))), () => (M(Q), F(() => Q("sharedInstallDependencyTool")))]), q("click", r, () => m(J(t).id)), q("click", s, () => g("installDependencyTool", J(t).id)), E(e, n);
		}, ee = (e) => {
			var n = Xo(), r = U(n, !0);
			L((e) => {
				n.disabled = i() || !!J(o), D(r, e);
			}, [() => (M(Q), F(() => Q("sharedUpdateDependencyTool")))]), q("click", n, () => g("updateDependencyTool", J(t).id)), E(e, n);
		}, N = (e) => {
			var n = Xo(), r = U(n, !0);
			L((e) => {
				n.disabled = i() || !!J(o), D(r, e);
			}, [() => (M(Q), F(() => Q("sharedReloadSettings")))]), q("click", n, () => g(J(u)[J(t).id], J(t).id)), E(e, n);
		};
		X(k, (e) => {
			J(o), J(t), F(() => J(o)?.tool === J(t).id) ? e(A) : (J(t), F(() => !J(t).available) ? e(j, 1) : (J(t), F(() => J(t).updateAvailable) ? e(ee, 2) : (J(u), J(t), F(() => J(u)[J(t).id]) && e(N, 3))));
		});
		var P = H(k, 2), I = (e) => {
			var n = Zo(), r = U(n, !0);
			L((e) => {
				c(n, "title", (J(l), J(t), F(() => J(l)[J(t).id]))), D(r, e);
			}, [() => (M(Q), F(() => Q("sharedToolError")))]), q("click", n, () => window.alert(J(l)[J(t).id])), E(e, n);
		};
		X(P, (e) => {
			J(l), J(t), F(() => J(l)[J(t).id]) && e(I);
		}), S(O), S(T), S(n), L((e) => {
			D(a, (J(t), F(() => J(t).name))), c(f, "title", (J(t), F(() => J(t).path || ""))), D(p, (J(t), F(() => J(t).path || "—"))), D(b, e);
		}, [() => (J(t), M(Q), F(() => J(t).available ? Q("sharedDependencyReady") : J(t).required ? Q("sharedDependencyMissing") : ""))]), E(e, n);
	}), S(se), S(R), S(I), L((e, t, n, r, a, s) => {
		O.disabled = i() || !!J(o), D(k, e), c(R, "aria-label", t), D(te, n), D(W, r), D(G, a), D(oe, s);
	}, [
		() => (M(Q), F(() => Q("sharedCheckDependencyTools"))),
		() => (M(Q), F(() => Q("sharedDependencyTools"))),
		() => (M(Q), F(() => Q("sharedDependencyName"))),
		() => (M(Q), F(() => Q("sharedDependencyPath"))),
		() => (M(Q), F(() => Q("sharedDependencyStatus"))),
		() => (M(Q), F(() => Q("sharedDependencyAction")))
	]), q("click", O, () => g("checkDependencyTools")), E(e, y), b();
}
pe(["click"]);
// src/options/SharedSettings.svelte
var ts = _("<!> <!>", 1), ns = _("<div class=\"tool-settings-heading\"> </div> <div class=\"shared-setting-path\"> </div> <!>", 1), rs = _("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"cache-mode\"/> <span> </span></label>"), is = _("<div class=\"shared-setting-path\"> </div> <!>", 1), as = _("<div class=\"shared-setting-path\"> </div>"), os = _("<div class=\"tool-settings-heading\"> </div> <!> <!> <p class=\"tool-settings-hint\"> </p>", 1), ss = _("<label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label>"), cs = _("<div class=\"tool-settings-heading\"> </div> <!>", 1), ls = _("<!> <div><!> <!> <!></div> <div><!></div> <!>", 1), us = _("<!> <!> <!> <!> <!>", 1);
function ds(e, t) {
	r(t, !1);
	let n = A(), i = x(t, "section", 8), o = A(), s = A({}), d = A({}), p = A(!1), m = A(""), h = A(!1), _, v, y = A(!1), C = A(0), w = !1, O = Promise.resolve(), k = A(!1), j = [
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
		"chapterMode",
		"alwaysShowDownloadRange"
	], ee = [
		"cacheMode",
		"cacheDirectory",
		"autoUpdateDependencies"
	], P = [...j, ...ee], I = [
		["yt_dlp_default", "sharedCacheDefault"],
		["windows_temp", "sharedCacheWindows"],
		["v2_cache", "sharedCacheCustom"]
	];
	ve(() => (ae(), () => {
		w = !0, clearTimeout(v), _?.disconnect();
	}));
	function z(e, t = {}) {
		e.downloadDirectory && e.downloadDirectory !== J(o)?.downloadDirectory && chrome.storage.local.set({ v2DownloadDirectory: e.downloadDirectory }).catch(console.warn), Z(o, e), chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_TOOL_STATUS",
			data: { dependencies: e.dependencies }
		}).catch(console.warn);
		let n = Object.fromEntries(P.filter((t) => t in e).map((t) => [t, e[t]]));
		Z(d, Object.fromEntries(Object.entries(n).map(([e, n]) => [e, !(e in J(d)) || n === null || J(d)[e] === J(s)[e] || J(d)[e] === t[e] ? n : J(d)[e]]))), Z(s, n);
	}
	async function B(e, t = {}) {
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
	function te(e) {
		Z(m, Q("sharedSettingsFailed", { message: e.message })), Z(h, !0);
	}
	function ne() {
		if (w || _) return;
		let e = chrome.runtime.connectNative(Ie);
		_ = e, e.onMessage.addListener((t) => {
			if (!w) {
				if (t.ok) Z(C, J(C) + 1), Z(y, !1), z(t.data);
				else {
					if (_ = void 0, e.disconnect(), !J(C) && /action is not supported/i.test(t.message || "")) {
						Z(y, !0);
						return;
					}
					te(Error(t.message || Q("hostRejected"))), J(C) && (v = setTimeout(ne, 1500));
				}
			}
		}), e.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError;
			w || _ !== e || (_ = void 0, J(C) ? v = setTimeout(ne, 1500) : t && te(t));
		}), e.postMessage({ action: "watchSharedSettings" });
	}
	function W() {
		clearTimeout(v);
		let e = _;
		_ = void 0, e?.disconnect();
	}
	async function ie(e, t, n) {
		if (!J(p)) {
			Z(p, !0), Z(m, ""), Z(h, !1);
			try {
				n(await B(e, t));
			} catch (e) {
				te(e);
			} finally {
				Z(p, !1);
			}
		}
	}
	function ae() {
		return ie("getSharedSettings", {}, (e) => {
			z(e), ne();
		});
	}
	function oe(e, t, n = !0) {
		Object.hasOwn(J(s), e) && (Z(d, {
			...J(d),
			[e]: t
		}), n && le([e]));
	}
	function se() {
		return ie("chooseSharedCacheDirectory", {}, ({ cacheDirectory: e }) => {
			e && (Z(d, {
				...J(d),
				cacheMode: "v2_cache",
				cacheDirectory: e
			}), le(["cacheMode", "cacheDirectory"]));
		});
	}
	function ce(e) {
		w || J(p) || J(k) || !J(o)?.downloadConversion || (Z(k, !0), Z(m, ""), Z(h, !1), O = O.then(async () => {
			try {
				if (w) return;
				let t = J(C), n = await B("updateSharedSettings", { settings: e });
				if (w) return;
				t === J(C) && z({
					...n,
					protocol: n.protocol ?? J(o).protocol,
					applicationVersion: n.applicationVersion ?? J(o).applicationVersion
				}), Z(m, Q("sharedSettingsSaved")), Z(h, !1);
			} catch (e) {
				w || te(e);
			} finally {
				Z(k, !1);
			}
		}));
	}
	function le(e) {
		let t = Object.fromEntries(e.map((e) => [e, J(d)[e]]));
		O = O.then(async () => {
			if (w) return;
			let e = Object.fromEntries(Object.entries(t).filter(([e, t]) => t !== J(s)[e]));
			if (!Object.keys(e).length) return;
			let n = J(C);
			try {
				let t = await B("updateSharedSettings", { settings: e });
				z(n === J(C) ? {
					...t,
					protocol: t.protocol ?? J(o).protocol,
					applicationVersion: t.applicationVersion ?? J(o).applicationVersion
				} : J(o), e), Z(m, Q("sharedSettingsSaved")), Z(h, !1);
			} catch (e) {
				te(e);
			}
		});
	}
	G(() => (M(i()), J(d), J(s)), () => {
		Z(n, (i() === "advanced" ? j : ee).filter((e) => e in J(d) && J(d)[e] !== J(s)[e]));
	}), he(), re();
	var ue = us(), de = K(ue), fe = (e) => {
		var t = ts(), n = K(t);
		So(n, {});
		var r = H(n, 2), i = (e) => {
			Eo(e, {
				get version() {
					return J(o), F(() => J(o).applicationVersion);
				},
				pauseWatch: W,
				resumeWatch: ne
			});
		}, a = xe(() => (J(o), F(() => J(o)?.protocol?.capabilities?.includes("application.update.v1")))), s = (e) => {
			ge(e, {
				inset: !0,
				class: "tool-settings-hint",
				children: (e, t) => {
					ye();
					var n = R();
					L((e) => D(n, e), [() => (M(Q), F(() => Q("applicationUpdateUnavailable")))]), E(e, n);
				},
				$$slots: { default: !0 }
			});
		};
		X(r, (e) => {
			J(a) ? e(i) : J(o) && e(s, 1);
		}), E(e, t);
	};
	X(de, (e) => {
		i() === "about" && e(fe);
	});
	var pe = H(de, 2), me = (e) => {
		var t = ls(), r = K(t), s = (e) => {
			Go(e, {
				get settings() {
					return J(o);
				},
				get draft() {
					return J(d);
				},
				get busy() {
					return J(p);
				},
				get conversionSaving() {
					return J(k);
				},
				onEdit: oe,
				onCommit: (e) => le([e]),
				onConversionEdit: ce
			});
		};
		X(r, (e) => {
			i() === "advanced" && e(s);
		});
		var m = H(r, 2), _ = Y(m);
		ge(_, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = ns(), r = K(n), i = U(r, !0), a = H(r, 2), s = U(a, !0), c = H(a, 2);
				V(c, {
					small: !0,
					outline: !0,
					get disabled() {
						return J(p);
					},
					onClick: () => {
						let e = J(C);
						return ie("chooseDirectory", {}, ({ directory: t }) => {
							t && e === J(C) && Z(o, {
								...J(o),
								downloadDirectory: t
							});
						});
					},
					children: (e, t) => {
						ye();
						var n = R();
						L((e) => D(n, e), [() => (M(Q), F(() => Q("sharedChooseFolder")))]), E(e, n);
					},
					$$slots: { default: !0 }
				}), L((e) => {
					D(i, e), D(s, (J(o), F(() => J(o).downloadDirectory)));
				}, [() => (M(Q), F(() => Q("sharedDownloadDirectory")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var v = H(_, 2);
		ge(v, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = os(), r = K(n), i = U(r, !0), s = H(r, 2);
				T(s, 1, () => I, l, (e, t) => {
					var n = xe(() => a(J(t), 2));
					let r = () => J(n)[0], i = () => J(n)[1];
					var s = rs(), c = Y(s);
					g(c);
					var l = H(c, 2), m = U(l, !0);
					S(s), L((e) => {
						f(c, r()), u(c, (J(d), r(), F(() => J(d).cacheMode === r()))), c.disabled = J(p), D(m, e);
					}, [() => (M(Q), i(), F(() => Q(i())))]), q("click", c, (e) => {
						r() === "v2_cache" && J(d).cacheDirectory === J(o).cacheDefaultDirectory && (e.preventDefault(), se());
					}), q("change", c, () => oe("cacheMode", r())), E(e, s);
				});
				var c = H(s, 2), m = (e) => {
					var t = is(), n = K(t), r = U(n, !0), i = H(n, 2);
					V(i, {
						small: !0,
						outline: !0,
						get disabled() {
							return J(p);
						},
						onClick: se,
						children: (e, t) => {
							ye();
							var n = R();
							L((e) => D(n, e), [() => (M(Q), F(() => Q("sharedChooseFolder")))]), E(e, n);
						},
						$$slots: { default: !0 }
					}), L(() => D(r, (J(d), F(() => J(d).cacheDirectory)))), E(e, t);
				}, h = (e) => {
					var t = as(), n = U(t, !0);
					L(() => D(n, (J(o), F(() => J(o).cacheDefaultDirectory)))), E(e, t);
				}, _ = (e) => {
					var t = as(), n = U(t, !0);
					L(() => D(n, (J(o), F(() => J(o).cacheWindowsDirectory)))), E(e, t);
				};
				X(c, (e) => {
					J(d), F(() => J(d).cacheMode === "v2_cache") ? e(m) : (J(d), J(o), F(() => J(d).cacheMode === "yt_dlp_default" && J(o).cacheDefaultDirectory) ? e(h, 1) : (J(d), J(o), F(() => J(d).cacheMode === "windows_temp" && J(o).cacheWindowsDirectory) && e(_, 2)));
				});
				var v = H(c, 2), y = U(v, !0);
				L((e, t) => {
					D(i, e), D(y, t);
				}, [() => (M(Q), F(() => Q("sharedCache"))), () => (M(Q), F(() => Q("sharedCacheRestartHint")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var y = H(v, 2);
		ge(y, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = ss(), r = Y(n);
				g(r);
				var i = H(r, 2), a = U(i, !0);
				S(n), L((e) => {
					u(r, (J(d), F(() => J(d).autoUpdateDependencies))), r.disabled = J(p), D(a, e);
				}, [() => (M(Q), F(() => Q("sharedAutoUpdateDependencies")))]), q("change", r, (e) => oe("autoUpdateDependencies", e.currentTarget.checked)), E(e, n);
			},
			$$slots: { default: !0 }
		}), S(m);
		var b = H(m, 2), x = Y(b);
		ge(x, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = cs(), r = K(n), i = U(r, !0);
				es(H(r, 2), {
					get tools() {
						return J(o), F(() => J(o).dependencies);
					},
					get disabled() {
						return J(p);
					},
					onRows: (e) => Z(o, {
						...J(o),
						dependencies: e
					})
				}), L((e) => D(i, e), [() => (M(Q), F(() => Q("sharedDependencyTools")))]), E(e, n);
			},
			$$slots: { default: !0 }
		}), S(b);
		var w = H(b, 2), O = (e) => {
			ge(e, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					V(e, {
						small: !0,
						fill: !0,
						get disabled() {
							return J(p);
						},
						onClick: () => le(J(n)),
						children: (e, t) => {
							ye();
							var n = R();
							L((e) => D(n, e), [() => (M(Q), F(() => Q("save")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		};
		X(w, (e) => {
			J(h), J(n), M(i()), F(() => J(h) && J(n).length && (i() === "advanced" || i() === "options")) && e(O);
		}), L(() => {
			c(m, "hidden", i() !== "options"), c(b, "hidden", i() !== "about");
		}), E(e, t);
	}, _e = (e) => {
		ge(e, {
			inset: !0,
			children: (e, t) => {
				V(e, {
					small: !0,
					outline: !0,
					onClick: ae,
					children: (e, t) => {
						ye();
						var n = R();
						L((e) => D(n, e), [() => (M(Q), F(() => Q("sharedReloadSettings")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			},
			$$slots: { default: !0 }
		});
	};
	X(pe, (e) => {
		J(o) ? e(me) : J(p) || e(_e, 1);
	});
	var be = H(pe, 2), Se = (e) => {
		ge(e, {
			inset: !0,
			role: "status",
			children: (e, t) => {
				ye();
				var n = R();
				L((e) => D(n, e), [() => (M(Q), F(() => Q("sharedSettingsWorking")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	X(be, (e) => {
		(J(p) || J(k)) && e(Se);
	});
	var Ce = H(be, 2), we = (e) => {
		ge(e, {
			inset: !0,
			class: "tool-settings-hint",
			children: (e, t) => {
				ye();
				var n = R();
				L((e) => D(n, e), [() => (M(Q), F(() => Q("sharedSettingsWatchUnavailable")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	X(Ce, (e) => {
		J(y) && e(we);
	});
	var Te = H(Ce, 2), Ee = (e) => {
		{
			let t = N(() => J(h) ? "error-message" : "");
			ge(e, {
				inset: !0,
				role: "status",
				get class() {
					return J(t);
				},
				children: (e, t) => {
					ye();
					var n = R();
					L(() => D(n, J(m))), E(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	};
	X(Te, (e) => {
		J(m) && e(Ee);
	}), E(e, ue), b();
}
pe(["click", "change"]);
// src/options/SettingsPage.svelte
var fs = _("<button type=\"button\"> </button>"), ps = _("<div><!></div>"), ms = _("<!> <div class=\"options-content\"><!> <!> <div><!></div></div>", 1);
function hs(e, t) {
	r(t, !1);
	let n = A(location.hash === "#about" ? "about" : "extension"), i = A(J(n) !== "extension"), o = [
		["extension", "extensionOptionsTab"],
		["advanced", "advancedOptionsTab"],
		["options", "generalOptionsTab"],
		["about", "aboutOptionsTab"]
	];
	ve(() => {
		document.title = `${Q("settings")} · yt-dlp-gui`;
	});
	function s(e) {
		Z(n, e), e !== "extension" && Z(i, !0);
	}
	re(), P(e, {
		name: "settings",
		class: "options-page",
		children: (e, t) => {
			var r = ms(), u = K(r);
			{
				let e = N(() => Q("settings"));
				ie(u, { get title() {
					return J(e);
				} });
			}
			var d = H(u, 2), f = Y(d);
			ge(f, {
				inset: !0,
				children: (e, t) => {
					de(e, {
						strong: !0,
						children: (e, t) => {
							var r = O(), i = K(r);
							T(i, 1, () => o, l, (e, t) => {
								var r = xe(() => a(J(t), 2));
								let i = () => J(r)[0], o = () => J(r)[1];
								var l = fs();
								let u;
								var d = U(l, !0);
								L((e) => {
									u = w(l, 1, "button", null, u, { "button-active": J(n) === i() }), c(l, "aria-pressed", J(n) === i()), D(d, e);
								}, [() => Q(o())]), q("click", l, () => s(i())), E(e, l);
							}), E(e, r);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var p = H(f, 2), m = (e) => {
				var t = ps();
				ds(Y(t), { get section() {
					return J(n);
				} }), S(t), L(() => c(t, "hidden", J(n) === "extension")), E(e, t);
			};
			X(p, (e) => {
				J(i) && e(m);
			});
			var h = H(p, 2);
			_o(Y(h), {}), S(h), S(d), L(() => c(h, "hidden", J(n) !== "extension")), E(e, r);
		},
		$$slots: { default: !0 }
	}), b();
}
pe(["click"]);
// src/popup/App.svelte
function gs(e, t) {
	r(t, !1);
	let n = x(t, "navigation", 28, () => ({
		key: null,
		route: "/"
	})), i = x(t, "options", 8, !1), a = matchMedia("(prefers-color-scheme: dark)"), s = A(a.matches), c = {
		name: "yt-dlp-gui",
		id: "me.kannagi.ytdlpgui.extension",
		theme: "md",
		touch: fe,
		routes: i() ? [{
			path: "/",
			component: hs
		}] : to,
		smartSelect: {
			openIn: "page",
			closeOnSelect: !0,
			scrollToSelectedItem: !0,
			searchbar: !1
		}
	};
	ve(() => {
		let e = (e) => {
			Z(s, e.matches);
		};
		if (a.addEventListener("change", e), i()) return $.initOptions(), () => {
			a.removeEventListener("change", e), $.destroy();
		};
		let t = !1, r = null, o = 0, c = $.subscribe((e) => {
			e.pageResetRevision !== o && (o = e.pageResetRevision, n(n().route = "/", !0), r && r.currentRoute?.url !== "/" && r.back("/", {
				force: !0,
				animate: !1
			}));
		}), l = (e) => {
			t || lt(chrome.storage.session, n(), e?.url).catch(() => {});
		};
		return be((e) => {
			t || (r = e.views.main?.router, r && (n().route !== "/" && r.navigate(n().route, { animate: !1 }), r.on("routeChange", l)));
		}), $.init(), () => {
			a.removeEventListener("change", e), t = !0, c(), r?.off("routeChange", l), $.destroy();
		};
	}), re(), Se(e, o(() => c, {
		get dark() {
			return J(s);
		},
		children: (e, t) => {
			ee(e, {
				main: !0,
				url: "/",
				class: "popup-view"
			});
		},
		$$slots: { default: !0 }
	})), b();
}
y.use(j), He();
var _s = document.getElementById("app");
if (_s.hasAttribute("data-options")) d(gs, {
	target: _s,
	props: { options: !0 }
});
else {
	let e = tt(_s), t = await ct(chrome.tabs, chrome.storage.session, (e, t) => chrome.runtime.sendMessage({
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
	d(gs, {
		target: _s,
		props: { navigation: t }
	}), window.addEventListener("unload", e, { once: !0 });
}
