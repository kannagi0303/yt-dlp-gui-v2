import { $ as e, A as t, At as n, B as r, C as i, Ct as a, D as o, Dt as s, E as c, Et as l, F as u, G as d, I as f, J as p, L as m, M as h, O as g, Ot as _, P as v, Q as y, R as b, T as x, Tt as S, U as C, V as w, W as T, X as E, Y as D, Z as O, _ as k, _t as A, a as j, at as M, b as N, bt as P, c as F, ct as I, d as L, dt as R, et as z, f as B, g as V, gt as H, h as ee, ht as U, i as te, it as ne, j as re, k as ie, kt as ae, l as oe, lt as W, m as se, mt as G, n as ce, nt as K, o as le, ot as q, p as ue, pt as de, q as J, r as fe, rt as pe, s as me, t as he, tt as ge, u as _e, ut as ve, v as ye, w as Y, wt as be, xt as X, y as xe, yt as Z, z as Se } from "./chunks/framework7-interaction-policy-BochnyzF.js";
import { t as Ce } from "./chunks/PlaylistPlay-DX_DG3Dk.js";
import { b as we, g as Te, h as Ee, i as De, l as Oe, m as ke, p as Ae, r as je, u as Me, v as Ne, x as Pe, y as Fe } from "./chunks/gallery-item-completion-qyLIP-pE.js";
import { t as Ie } from "./chunks/url-validation-S4jxnmfg.js";
import { n as Q, t as Le } from "./chunks/i18n-Q2BHiOAc.js";
import { t as Re } from "./chunks/site-permission-request-Bs_ZK7_e.js";
import { n as ze, t as Be } from "./chunks/album-preferences-B1HVBD53.js";
import { c as Ve, i as He, o as Ue, s as We, t as Ge } from "./chunks/native-host-Dq6s0qJ0.js";
// src/popup/popup-host.js
var Ke = 480, qe = 25, Je = 600;
function Ye(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) ? t : 0;
}
function Xe(e) {
	return Math.max(qe, Math.min(Je, Math.ceil(e)));
}
function Ze(e) {
	return e.querySelector(".page-current") || e.querySelector(".page");
}
function Qe(e) {
	return e?.querySelector(":scope > .page-content") || null;
}
function $e(e) {
	return e?.dataset.name || "";
}
function et(e) {
	return [
		"format-grid",
		"smart-select-page",
		"time-range",
		"chapter-range",
		"gallery-format"
	].includes($e(e));
}
function tt(e) {
	let t = e.getBoundingClientRect(), n = getComputedStyle(e), r = Ye(n.paddingTop), i = Ye(n.paddingBottom), a = r;
	for (let n of e.children) {
		if (!n.getClientRects().length) continue;
		let r = n.getBoundingClientRect(), i = getComputedStyle(n), o = r.bottom - t.top + e.scrollTop;
		a = Math.max(a, o + Ye(i.marginBottom));
	}
	return Xe(a + i);
}
function nt(e, t) {
	let n = `${Xe(e)}px`;
	document.documentElement.style.height = n, document.body.style.height = n, t.style.height = n;
}
function rt(e) {
	if (!e) return () => {};
	document.documentElement.style.width = `${Ke}px`, document.body.style.width = `${Ke}px`, e.style.width = `${Ke}px`, nt(qe, e);
	let t = 0, n = !1, r = null, i = () => {
		if (t = 0, n) return;
		let i = Ze(e), a = Qe(i);
		if (!a) return;
		let o = $e(i);
		o === "detail" || o === "gallery-detail" ? (r = tt(a), nt(r, e)) : r != null && et(i) ? nt(r, e) : (r = null, nt(tt(a), e));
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
var it = "popupRoute", at = /^\/gallery\/(0|[1-9]\d*)\/(?:format\/)?$/, ot = /^\/item\/(0|[1-9]\d*)\/(?:format\/(video|audio)\/|range\/|subtitle\/)$/, st = /^\/item\/(0|[1-9]\d*)\/(?:time-range|chapter-range)\/$/;
function ct(e) {
	if (typeof e != "string") return "/";
	let t = e.match(st);
	return t ? `/item/${t[1]}/range/` : ot.test(e) || at.test(e) ? e : "/";
}
function lt(e, t) {
	return `${it}:tab:${e}:${Pe(t)}`;
}
async function ut(e, t, n = async () => {}) {
	let [r] = await e.query({
		active: !0,
		currentWindow: !0
	}), i = Number.isInteger(r?.id) ? r.id : null, a = Pe(r?.url || "");
	if (i === null || !a) return {
		key: null,
		route: "/"
	};
	await n(i, a);
	let o = lt(i, a);
	return r.status === "loading" ? {
		key: o,
		route: "/"
	} : {
		key: o,
		route: ct((await t.get(o))[o]?.route)
	};
}
function dt(e, t, n) {
	return !t?.key || ct(n) !== n ? Promise.resolve() : e.set({ [t.key]: { route: ct(n) } });
}
// ../assets/site-icons/catalog.json
var ft = [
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
function pt(e) {
	let t;
	try {
		let n = new URL(e);
		if (!["http:", "https:"].includes(n.protocol)) return "";
		t = n.hostname.toLowerCase();
	} catch {
		return "";
	}
	let n = ft.find((e) => e.hosts.some((e) => t === e || t.endsWith(`.${e}`)));
	return n ? `resources/site-icons/${n.file}` : "";
}
// src/shared/gallery-download-mode.js
var mt = "galleryDownloadMode", ht = Object.freeze(["browser-files", "v2-direct"]);
function gt(e) {
	return e === "v2-zip" ? "v2-direct" : ht.includes(e) ? e : "browser-files";
}
function _t(e) {
	return gt(e) === "v2-direct" ? "galleryModeV2Direct" : "galleryModeBrowserFiles";
}
function vt(e) {
	return gt(e) === "browser-files";
}
function yt(e) {
	return [...new Set(e.flatMap((e) => e.media || []).map((e) => {
		let t = new URL(e.url);
		if (!["http:", "https:"].includes(t.protocol) || t.username || t.password) throw Error("Invalid media download URL.");
		return `${t.origin}/*`;
	}))];
}
function bt(e, t) {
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
function xt(e) {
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
function St(e, t) {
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
function Ct(e, t, n) {
	if (!["y", "g"].includes(t) || !n || !Array.isArray(n.items)) return !1;
	let r = e.analysisByBackend?.[t];
	if (!r) return !0;
	let i = Number(r.startedAt || 0), a = Number(n.startedAt || 0);
	return i && a && i !== a ? a > i : !(!r.analyzing && n.analyzing && i === a);
}
function wt(e, t, n) {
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
function Tt(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters.length : 0;
	return !Array.isArray(t.chapterIndices) || n === 0 ? [] : [...new Set(t.chapterIndices)].filter((e) => Number.isSafeInteger(e) && e >= 0 && e < n).sort((e, t) => e - t);
}
function Et(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters : [], r = Tt(e, t), i = [];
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
function Dt(e) {
	if (e == null || e === "") return null;
	let t = Number(e);
	return Number.isSafeInteger(t) && t >= 0 ? t : null;
}
function Ot(e = {}) {
	let t = Dt(e.rangeStartSeconds), n = Dt(e.rangeEndSeconds);
	return t !== null && n !== null && n > t ? {
		startSeconds: t,
		endSeconds: n
	} : null;
}
function kt(e) {
	let t = String(e || "").trim();
	if (!t) return null;
	let n = t.split(":");
	if (n.length < 1 || n.length > 3 || n.some((e) => !/^\d+$/.test(e))) return null;
	let r = n.map(Number);
	return r.some((e) => !Number.isSafeInteger(e)) || n.length >= 2 && r.at(-1) >= 60 || n.length === 3 && r[1] >= 60 ? null : n.length === 1 ? r[0] : n.length === 2 ? r[0] * 60 + r[1] : r[0] * 3600 + r[1] * 60 + r[2];
}
function At(e) {
	let t = Dt(e) || 0;
	return [
		Math.floor(t / 3600),
		Math.floor(t % 3600 / 60),
		t % 60
	].map((e) => String(e).padStart(2, "0")).join(":");
}
// src/shared/download-sections.js
function jt(e) {
	if (Number.isSafeInteger(e?.durationMillis) && e.durationMillis > 0) return e.durationMillis;
	let t = kt(e?.duration), n = Math.max(0, ...(e?.chapters || []).map((e) => Number(e.endMillis) || 0));
	return Math.max(t === null ? 0 : t * 1e3, n) || null;
}
function Mt(e, t = {}) {
	let n = Ot(t), r = Array.isArray(t.customTimeRanges) ? t.customTimeRanges : n ? [{
		startMillis: n.startSeconds * 1e3,
		endMillis: n.endSeconds * 1e3
	}] : [], i = jt(e);
	return Nt(r.filter((e) => e && Number.isSafeInteger(e.startMillis) && Number.isSafeInteger(e.endMillis) && e.startMillis >= 0 && e.endMillis > e.startMillis && (i === null || e.endMillis <= i)));
}
function Nt(e) {
	let t = /* @__PURE__ */ new Set();
	return e.map(({ startMillis: e, endMillis: t }) => ({
		startMillis: e,
		endMillis: t
	})).sort((e, t) => e.startMillis - t.startMillis).filter((e) => {
		let n = `${e.startMillis}:${e.endMillis}`;
		return !t.has(n) && (t.add(n), !0);
	});
}
function Pt(e, t) {
	return Nt([...Et(e, t), ...Mt(e, t)]);
}
function Ft(e, t) {
	let n = Tt(e, t).length, r = Mt(e, t).length;
	if (!n && !r) return Q("fullVideo");
	let i = Math.max(1, Pt(e, t).length);
	return Q(n && r ? "rangeSummaryCombined" : n ? "rangeSummaryChapters" : "rangeSummaryCustom", {
		chapters: n,
		ranges: r,
		outputs: i
	});
}
function It(e) {
	return At(Math.floor(e / 1e3)) + (e % 1e3 ? `.${String(e % 1e3).padStart(3, "0")}` : "");
}
function Lt(e, t, n, r) {
	let i = Math.max(0, Math.min(t, Math.round(e)));
	if (!t || n <= 0 || i === 0 || i === t) return i;
	let a = r.flatMap((e) => [e.startMillis, e.endMillis]).filter((e) => Number.isFinite(e) && e > 0 && e < t).sort((e, t) => e - t);
	if (!a.length) return i;
	let o = a.reduce((e, t) => Math.abs(t - i) < Math.abs(e - i) ? t : e, a[0]);
	return Math.abs(o - i) <= Math.round(t * 10 / n) ? o : i;
}
// src/shared/media-download-options.js
function Rt(e) {
	let t = String(e.resolution || "").match(/(\d+)\s*x\s*(\d+)/i);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function zt(e, t) {
	let n = Number(e[t]);
	return Number.isFinite(n) ? n : 0;
}
function Bt(e, t) {
	return Rt(t) - Rt(e) || zt(t, "fps") - zt(e, "fps") || zt(t, "bitrate") - zt(e, "bitrate") || zt(t, "filesize") - zt(e, "filesize");
}
function Vt(e, t) {
	return zt(t, "bitrate") - zt(e, "bitrate") || zt(t, "sampleRate") - zt(e, "sampleRate") || zt(t, "filesize") - zt(e, "filesize");
}
function Ht(e, t) {
	let n = e.formats || [];
	if (t === "audio") {
		let e = n.filter((e) => e.kind === "audio" && Gt(e)), t = n.filter((e) => e.kind === "muxed" && Gt(e));
		return (e.length ? e : t).slice().sort(Vt);
	}
	return n.filter((e) => e.kind === "video" || e.kind === "muxed").slice().sort(Bt);
}
function Ut(e) {
	return ["video", "audio"].filter((t) => Ht(e, t).length > 0);
}
function Wt(e) {
	return (e.subtitles || []).filter((e) => e.language?.toLowerCase() !== "live_chat");
}
function Gt(e) {
	return Kt(e) === "present";
}
function Kt(e) {
	if ([
		"present",
		"absent",
		"unknown"
	].includes(e.audioPresence)) return e.audioPresence;
	let t = String(e.audioCodec || (e.kind === "audio" ? e.codec : "")).trim().toLowerCase();
	return t && t !== "none" || Number(e.sampleRate) > 0 ? "present" : e.kind === "video" ? "unknown" : "absent";
}
function qt(e, t) {
	let n = String(e || "").trim().toLowerCase();
	return t.some((e) => n.startsWith(e));
}
function Jt(e) {
	return [...new Set(e.filter(Boolean))];
}
function Yt(e) {
	let t = e?.audioCodec || e?.codec;
	return qt(t, ["mp4a", "aac"]) ? "m4a" : qt(t, ["opus"]) ? "opus" : qt(t, ["vorbis"]) ? "vorbis" : qt(t, ["mp3"]) ? "mp3" : [
		"m4a",
		"opus",
		"aac",
		"mp3",
		"flac",
		"vorbis",
		"alac"
	].includes(e?.audioExt || e?.ext) ? e.audioExt || e.ext : "m4a";
}
function Xt(e, t) {
	let n = e.formats || [];
	if (t.contentKind === "audio") return Jt([
		Yt(n.find((e) => e.id === t.audioFormatId)),
		"mp3",
		"m4a",
		"flac",
		"opus",
		"aac",
		"vorbis",
		"alac"
	]);
	let r = n.find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : n.find((e) => e.id === t.audioFormatId), a = [];
	return qt(r?.codec, [
		"h264",
		"h.264",
		"avc",
		"hevc",
		"h265",
		"h.265",
		"av1",
		"av01"
	]) && qt(i?.audioCodec || i?.codec, [
		"aac",
		"mp4a",
		"mp3"
	]) && a.push("mp4"), qt(r?.codec, [
		"vp8",
		"vp9",
		"vp09",
		"av1",
		"av01"
	]) && qt(i?.audioCodec || i?.codec, ["opus", "vorbis"]) && a.push("webm"), r?.kind === "muxed" && [
		"mp4",
		"webm",
		"mkv"
	].includes(r.ext) && a.unshift(r.ext), !i && [
		"mp4",
		"webm",
		"mkv"
	].includes(r?.ext) && a.unshift(r.ext), Jt([...a, "mkv"]);
}
function Zt(e, t) {
	return t.outputFormat ? t.outputFormat : Xt(e, t).at(0) || (t.contentKind === "audio" ? "m4a" : "mkv");
}
function Qt(e, t = "unknown") {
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
function $t(e, t) {
	if (!t.contentKind) throw Error(Q("noFormats"));
	let n = t.contentKind === "audio", r = e.formats || [], i = n ? null : r.find((e) => e.id === t.videoFormatId), a = r.find((e) => e.id === t.audioFormatId);
	if (n && !a) throw Error(Q("selectAudioFormat"));
	if (!n && !i) throw Error(Q("selectVideoFormat"));
	let o = r.some((e) => e.kind === "audio" && Gt(e));
	if (!n && i.kind === "video" && o && (!a || a.kind !== "audio")) throw Error(Q("selectMergeAudioFormat"));
	let s = !n && i.kind === "muxed", c = Pt(e, t), l = [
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
		outputFormat: t.outputFormat || Zt(e, t),
		playlistScope: "current"
	};
}
// src/popup/subtitle-picker-model.js
var en = (e) => e ? e.automatic ? "automatic" : "original" : "none", tn = (e) => e ? JSON.stringify([!!e.automatic, e.language]) : "", nn = (e) => String(e.sourceLanguage || e.language || ""), rn = (e) => `${e.sourceLabel || e.label || e.language} (${nn(e)})`;
function an(e) {
	return e.targetLanguage ? e.targetLabel ? `${e.targetLabel} (${e.targetLanguage})` : e.targetLanguage : e.autoTranslated ? e.label || e.language : Q("subtitleNoTranslation");
}
function on(e) {
	return e ? `${Q(e.automatic ? "subtitleAutomaticTab" : "subtitleOriginalTab")} / ${an(e)}` : Q("noSubtitles");
}
function sn(e, t = {}) {
	return typeof t.subtitleTrackKey == "string" ? e.find((e) => tn(e) === t.subtitleTrackKey) : e.find((e) => e.language === t.subtitleLanguage && (typeof t.subtitleAutomatic != "boolean" || !!e.automatic === t.subtitleAutomatic));
}
var cn = (e, t) => e < t ? -1 : +(e > t);
function ln(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) en(r) === t && !n.has(nn(r)) && n.set(nn(r), r);
	return [...n.values()].sort((e, t) => cn(e.sourceLabel || e.label || e.language, t.sourceLabel || t.label || t.language) || cn(nn(e), nn(t)));
}
function un(e, t) {
	let n = (e) => e.targetLanguage ? `${e.targetLabel || e.targetLanguage} (${e.targetLanguage})` : e.autoTranslated ? e.label || e.language : "No translation";
	return e.filter((e) => e.automatic && nn(e) === t).sort((e, t) => Number(!!(e.targetLanguage || e.autoTranslated)) - Number(!!(t.targetLanguage || t.autoTranslated)) || cn(n(e), n(t)));
}
// src/shared/page-snapshot.js
function dn(e = document, t = location.href) {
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
	let C = x ? n(b.querySelector("ytd-watch-metadata h1, #title h1")?.textContent) : "", w = b ? x ? b.querySelector("video") : null : e.querySelector("video"), T = w || e.querySelector("audio"), E = s("meta[property=\"og:type\"]").toLowerCase(), D = (Array.isArray(f?.["@type"]) ? f["@type"] : [f?.["@type"]]).map((e) => String(e || "").toLowerCase()), O = _ > 0 || E.includes("video") || D.includes("videoobject"), k = v > 0 || E.includes("audio") || D.includes("audioobject"), A = O && k ? "mixed" : O ? "video" : k ? "audio" : "", j = [...e.querySelectorAll("main video, [role=\"main\"] video, article video")].filter((e) => !e.closest?.("aside, nav, footer, header, [aria-hidden=\"true\"]")), M = x ? w : o && j.length === 1 ? j[0] : o && _ === 1 && (f || E.includes("video")) ? w : null, N = /^https?:\/\/(?:www\.)?instagram\.com\//i.test(t) && /^https?:\/\/[^/]+\/(?:p|reels?|tv)\/[^/?#]+/i.test(t), P = e.querySelector("[role=\"dialog\"]") || e, F = N && P.querySelectorAll("article").length <= 1 ? [...P.querySelectorAll("article img, main img, [role=\"main\"] img")].filter((e) => e.complete && e.naturalWidth >= 160 && e.naturalHeight >= 160).map((e) => l(e.currentSrc || e.src)).filter(Boolean).slice(0, 4) : [], I = r("meta[property=\"og:url\"]"), L = I ? i(I) === i(t) : o, R = r("meta[name=\"twitter:url\"]"), z = R ? i(R) === i(t) : L, B = [
		...L ? [r("meta[property=\"og:image:secure_url\"]"), r("meta[property=\"og:image\"]")] : [],
		...z ? [r("meta[name=\"twitter:image\"]")] : [],
		...o ? [s("meta[itemprop=\"thumbnailUrl\"]"), e.querySelector("link[rel=\"image_src\"]")?.href] : []
	].map(l).filter(Boolean), V = f?.thumbnailUrl || f?.image, H = [...new Set([
		...(Array.isArray(V) ? V : [V]).slice(0, 8).map(l),
		...p,
		...B
	].filter(Boolean))], ee = [...new Set([
		...F,
		...H,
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
		ee = [...new Set(t.map(l).filter(Boolean))].filter((e) => {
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
		thumbnailUrl: ee[0] || "",
		thumbnailCandidates: ee,
		thumbnailMetadataCandidates: H,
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
function fn() {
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
function pn(e) {
	try {
		let t = new URL(e);
		if (!/(^|\.)youtube\.com$/i.test(t.hostname)) return "";
		let n = t.pathname === "/watch" ? t.searchParams.get("v") : t.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
		return /^[\w-]{11}$/.test(n || "") ? n : "";
	} catch {
		return "";
	}
}
function mn(e) {
	let t = pn(e?.url);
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
function hn(e, t) {
	let n = pn(e?.url);
	if (!n || n !== t?.videoId || n !== pn(t?.url)) return e;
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
function gn(e = document, t = location.href) {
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
function _n(e) {
	try {
		let t = new URL(e);
		return /(^|\.)(?:x|twitter)\.com$/i.test(t.hostname) && t.pathname.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/)?.[1] || "";
	} catch {
		return "";
	}
}
function vn(e, t) {
	let n = _n(e?.url);
	if (!n) return e;
	let r = t?.postId === n && _n(t?.url) === n && Array.isArray(t.thumbnailCandidates) ? [...new Set(t.thumbnailCandidates.slice(0, 8).filter((e) => {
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
function yn(e) {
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
function bn(e = document, t = location.href) {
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
function xn(e, t) {
	let n = yn(e?.url);
	if (!n) return e;
	let r = t?.profileHandle === n && yn(t?.url) === n, i = [.../* @__PURE__ */ new Set([...e.thumbnailMetadataCandidates || [], ...r && Array.isArray(t.thumbnailCandidates) ? t.thumbnailCandidates : []])].slice(0, 20).filter((e) => {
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
function Sn(e) {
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
async function Cn(e) {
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
		let e = await t(dn);
		if (!(e?.schemaVersion >= 1 && e.schemaVersion <= 3)) return null;
		let n = e;
		if (_n(e.url)) {
			let r = null;
			try {
				r = await t(gn);
			} catch {}
			n = vn(e, r);
		} else if (yn(e.url)) {
			let r = null;
			try {
				r = await t(bn);
			} catch {}
			n = xn(e, r);
		} else if (pn(e.url)) {
			let r = null;
			try {
				r = await t(fn, "MAIN");
			} catch {}
			n = mn(hn(e, r));
		}
		return Sn(n);
	} catch {
		return null;
	}
}
// src/popup/popup-track-export.js
var wn = [
	"mp4",
	"mkv",
	"webm",
	"mov",
	"flv"
], Tn = [
	"mp3",
	"m4a",
	"flac",
	"wav",
	"opus",
	"aac",
	"vorbis",
	"alac"
], En = (e, ...t) => t.map((e) => String(e || "").trim().toLowerCase().replace(/^\./, "")).find((t) => e.includes(t));
function Dn(e, t, n) {
	let r = Ht(e, "video").find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : Ht(e, "audio").find((e) => e.id === t.audioFormatId), a = sn(Wt(e), t);
	return n === "video" && !r || n === "audio" && !i || n === "subtitle" && !a || ![
		"video",
		"audio",
		"subtitle"
	].includes(n) ? null : {
		video: r,
		audio: i,
		subtitle: a,
		preferredExtension: n === "video" ? En(wn, r.ext) || "mkv" : n === "audio" ? En(Tn, i.audioCodec || i.codec, i.audioExt, i.ext) || "m4a" : "srt"
	};
}
function On(e, t, n) {
	let r = Dn(e, t, n);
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
		downloadChapterRanges: n === "subtitle" ? [] : Pt(e, t),
		playlistScope: "current"
	};
}
// src/popup/popup-download-choice.js
var kn = [
	"off",
	"download",
	"embed"
];
function An(e, t = "off") {
	return kn.includes(e) ? e : t;
}
function jn(e, t, n) {
	return [t, n].find((t) => e.some((e) => e.id === t)) || e[0]?.id || "";
}
function Mn(e, t) {
	let n = Ht(e, "audio");
	return t === "audio" ? n : n.filter((e) => e.kind === "audio");
}
function Nn(e) {
	return JSON.stringify([Pe(e.url), String(e.id || "")]);
}
function Pn(e, t = {}) {
	return !t.sourceItemIdentity || t.sourceItemIdentity === Nn(e) ? t : {};
}
function Fn(e, t = {}, n) {
	t = Pn(e, t);
	let r = Ht(e, "video"), i = Ht(e, "audio"), a = r.length ? "video" : i.length ? "audio" : "", o = {
		contentKind: a,
		videoFormatId: a === "video" ? jn(r, t.videoFormat, e.defaultVideo) : "",
		audioFormatId: jn(a === "audio" ? i : i.filter((e) => e.kind === "audio"), t.audioFormat, e.defaultAudio)
	}, s = Tt(e, t), c = Mt(e, t), l = An(n?.thumbnailMode), u = a === "video" ? sn(Wt(e), t) : null, d = !c.length && !s.length && e.chapterCount > 0 ? An(n?.chapterMode) : "off", f = a ? Xt(e, o) : [], p = f.includes(t.outputFormat) ? t.outputFormat : f[0] || "", m = l === "embed" && p === "webm" && t.outputFormat === "webm" ? "download" : l;
	return {
		...o,
		fileName: typeof t.fileName == "string" ? t.fileName : e.title || "",
		rangeStartSeconds: null,
		rangeEndSeconds: null,
		customTimeRanges: c,
		chapterIndices: s,
		subtitleTrackKey: tn(u),
		subtitleLanguage: u?.language || "",
		subtitleAutomatic: !!u?.automatic,
		subtitleAutoTranslated: !!(u?.automatic && u?.autoTranslated),
		subtitleMode: u ? An(n?.subtitleMode) : "off",
		chapterMode: d,
		splitChapters: d !== "off",
		thumbnailMode: m,
		outputFormat: m === "embed" && p === "webm" ? "mkv" : p
	};
}
function In(e, t) {
	return JSON.stringify([
		Nn(e),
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
function Ln({ captureSnapshot: e, onPage: t, onSnapshot: n, onError: r }) {
	let i = 0, a = !1, o = null, s, c, l = (e, t) => e?.id === t?.id && Pe(e?.url) === Pe(t?.url);
	async function u(t, r) {
		let o = await e(t.id);
		if (a || r !== i) return;
		let s = await chrome.tabs.get(t.id);
		a || r !== i || (l(t, s) ? o?.url && Pe(o.url) !== Pe(s.url) || n(s, o) : await d(s));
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
function Rn(e, t) {
	let n = e.analysisByBackend.y?.items?.[t], r = e.removedQueueItems;
	return !!(n && r && r.startedAt === e.unifiedAnalysis?.request?.startedAt && r.items?.[t] === Nn(n));
}
function zn(e) {
	let t = (e.analysisByBackend.y?.items || []).map((e, t) => ({
		backend: "y",
		index: t,
		key: `y:${t}`,
		item: e
	})).filter((t) => !Rn(e, t.index)), n = we(e.analysisByBackend.g?.items || [], e.sourceUrl).map((e, t) => ({
		backend: "g",
		index: t,
		key: `g:${e.key}`,
		item: e
	})).filter((t) => e.removedQueueItems?.startedAt !== e.unifiedAnalysis?.request?.startedAt || !e.removedQueueItems?.items?.[t.key]);
	return [...t, ...n];
}
function Bn(e, t, n = zn(e).length) {
	if (n === 1) return !0;
	let r = e.selectionsByBackend[t.backend];
	return t.backend === "y" ? r.has(t.index) : t.item.sourceItemIndices.every((e) => r.has(e));
}
function Vn(e) {
	let t = zn(e);
	return t.filter((n) => Bn(e, n, t.length));
}
function Hn(e, t) {
	return gt(e.galleryModes[t.key] ?? e.galleryDownloadMode);
}
function Un(e) {
	let t = Vn(e);
	return {
		selected: t,
		browserOnly: t.length > 0 && t.every((t) => t.backend === "g" && vt(Hn(e, t.item))),
		disabled: !t.length || e.busy || e.analysisRunning || e.downloadRunning || t.some((t) => t.backend === "y" && !Fn(t.item, e.choices[t.index], e.analysis).contentKind) || t.some((t) => t.backend === "g" && !vt(Hn(e, t.item)) && !t.item.downloadUrl)
	};
}
// src/options/options-source.js
var Wn = "optionsSource";
async function Gn(e, t, n) {
	let r = null;
	if (Number.isInteger(e)) try {
		r = {
			tabId: e,
			origin: new URL(Ie(t)).origin
		};
	} catch {}
	await chrome.storage.session.set({ [Wn]: r }), n === "about" ? await chrome.tabs.create({ url: chrome.runtime.getURL("options.html#about") }) : await chrome.runtime.openOptionsPage();
}
async function Kn() {
	let e = (await chrome.storage.session.get(Wn))[Wn];
	return e !== void 0 && await chrome.storage.session.remove(Wn), e;
}
async function qn(e) {
	if (!e || !Number.isInteger(e.tabId)) return "";
	let t = await chrome.tabs.get(e.tabId).catch(() => null);
	try {
		let n = Ie(t?.url);
		return new URL(n).origin === e.origin ? n : "";
	} catch {
		return "";
	}
}
// src/popup/popup-view-model.js
function Jn(e) {
	return e.sourcePageSnapshot?.creator || "";
}
function Yn(e, t) {
	let n = e.analysis?.items?.[t];
	if (!n || Rn(e, t)) return null;
	let r = Fn(n, e.choices[t], e.analysis), { contentKind: i } = r, a = Ht(n, "video"), o = Mn(n, i), s = a.find((e) => e.id === r.videoFormatId), c = o.find((e) => e.id === r.audioFormatId), l = Mt(n, r), u = Tt(n, r), d = !!n.chapters?.length;
	return {
		item: n,
		choice: r,
		contentKinds: Ut(n),
		videoFormats: a,
		audioFormats: o,
		selectedVideo: s,
		selectedAudio: c,
		host: e.analysis?.host,
		outputs: i ? Xt(n, r) : [],
		subtitles: Wt(n),
		customTimeRanges: l,
		chapterIndices: u,
		hasChapters: d,
		showRange: !!(l.length || u.length || d || e.analysis?.alwaysShowDownloadRange),
		rangeSummary: Ft(n, r)
	};
}
function Xn(e, t) {
	let n = ["running", "stopping"].includes(e?.state) && !Number.isFinite(e?.streamProgress?.postprocess), r = (t) => Number.isFinite(e?.streamProgress?.[t]) ? Math.max(0, Math.min(100, e.streamProgress[t])) : 0, i = r("video"), a = r("audio"), o = Math.max(i, a), s = !e?.exportKind || [i, a].some((e) => e > 0 && e < 100);
	return {
		visible: n && s && (i > 0 || a > 0),
		video: t ? o : i,
		audio: t ? o : a
	};
}
function Zn(e) {
	return {
		sourceTabId: e.sourceTabId,
		sourcePageUrl: e.sourceUrl,
		sourceAnalysisStartedAt: e.unifiedAnalysis?.request?.startedAt
	};
}
function Qn(e, t) {
	return !(!e || Number.isInteger(e.sourceTabId) && e.sourceTabId !== t.sourceTabId || Pe(e.sourcePageUrl) !== Pe(t.sourceUrl) || e.sourceAnalysisStartedAt && e.sourceAnalysisStartedAt !== t.unifiedAnalysis?.request?.startedAt);
}
function $n(e, t, n = `y:${t}`) {
	let r = n.startsWith("y:"), i = e.browserDownloadTask, a = e.currentTask, o = (t) => Qn(t, e) && (n === t.currentSourceItemKey || t.queuedSourceItemKeys?.includes(n) || t.completedSourceItemKeys?.includes(n)), s = (e) => o(e) && ["running", "stopping"].includes(e.state) && (n === e.currentSourceItemKey || e.queuedSourceItemKeys?.includes(n)), c = !r && (s(i) || !s(a) && o(i) && (!o(a) || (i.startedAt || 0) >= (a.startedAt || 0))) ? i : a, l = Qn(c, e), u = l && ["running", "stopping"].includes(c.state), d = c === i ? "browser" : "native";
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
		let r = Oe(e.currentTask, Zn(e), n), i = Yn(e, t);
		if (r && i && r.selectionKey === In(i.item, i.choice)) return {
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
function er(e, t, n) {
	let r = vt(n) ? e.browserDownloadTask : e.currentTask;
	return je(r, Zn(e), t);
}
function tr(e, t, n) {
	let r = $n(e, t.index, t.key);
	if (r || !n || n.superseded) return r;
	let i = t.item.sourceScope === "timeline" ? ke(t.item, e) : null;
	return n.rangeKey === De(i) ? {
		state: "completed",
		label: Q("completed"),
		galleryFeedback: n
	} : null;
}
function nr(e, t) {
	if (!e.analysis?.items?.[t] || Rn(e, t)) return null;
	let n = Oe(e.currentTask, Zn(e), `y:${t}`);
	return n ? {
		taskId: n.taskId,
		path: n.path
	} : null;
}
function rr(e) {
	return [
		"queued",
		"running",
		"stopping"
	].includes(e?.state) ? "pending" : e?.state === "completed" ? "completed" : e?.state === "failed" ? "failed" : "ready";
}
function ir(e) {
	let t = Number(e?.streamProgress?.subtitle) || 0;
	return {
		percent: t,
		visible: ["running", "stopping"].includes(e?.state) && !Number.isFinite(e?.streamProgress?.postprocess) && t > 0 && t < 100
	};
}
function ar(e) {
	let t = e?.streamProgress?.postprocess, n = Number.isFinite(t) ? Math.max(0, Math.min(100, t)) : 0;
	return {
		percent: n,
		visible: ["running", "stopping"].includes(e?.state) && n > 0 && n < 100
	};
}
function or(e, t) {
	return !!(e.busy || e.analysisRunning || Rn(e, t) || [
		"queued",
		"running",
		"stopping"
	].includes($n(e, t)?.state));
}
function sr(e, t) {
	return !t || e.busy || e.analysisRunning || [
		"queued",
		"running",
		"stopping"
	].includes($n(e, t.index, t.key)?.state);
}
// src/popup/popup-controller.js
var cr = "YT_DLP_GUI_ANALYSIS_EVENT", lr = 32;
function ur() {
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
		toolDetection: null
	};
}
function dr(e) {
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
function fr() {
	let e = ie(ur()), t, n = chrome.runtime.getURL("resources/extractor-index.json"), r = 0, i = 0, a = "", o = !1, s = (t) => e.update((e) => ({
		...e,
		...t
	})), c = Ln({
		captureSnapshot: Cn,
		onPage(t, n, r) {
			if (s({
				sourceTabId: t.id,
				sourceUrl: t.url || ""
			}), !n) return;
			let i = g(e);
			s({
				pageResetRevision: i.pageResetRevision + +!!r,
				sourcePageSnapshot: null,
				sourcePageTitle: "",
				sourceSiteIconUrl: chrome.runtime.getURL(pt(t.url || "") || "resources/site-icons/Web.svg"),
				analysisRunning: !1,
				busy: !i.analysisRunning && i.busy,
				messageText: "",
				messageError: !1,
				helpUrl: ""
			}), w(t.url || "").catch((n) => {
				!o && g(e).sourceUrl === (t.url || "") && u(n.message, !0);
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
	}), d = (e, t = "") => {
		let n = String(e || "").trim();
		u(Q("analysisFailed", { message: n }), !0, t);
	}, f = (t, n = g(e)) => `${t}:tab:${n.sourceTabId}:${n.analysisStorageScope ?? n.playlistScope}:${Pe(n.sourceUrl)}`;
	function p(e) {
		s({ choices: e }), chrome.storage.session.set({ [f("choices")]: e });
	}
	function m(t, n) {
		let r = g(e).analysis?.items?.[t];
		if (!r) return;
		let i = Wt(r).find((e) => tn(e) === n);
		(!n || i) && h(t, {
			subtitleTrackKey: tn(i),
			subtitleLanguage: i?.language || "",
			subtitleAutomatic: !!i?.automatic
		});
	}
	function h(t, n) {
		let r = g(e), i = r.analysis?.items?.[t];
		if (!i || or(r, t)) return;
		let a = Pn(i, r.choices[t]);
		p({
			...r.choices,
			[t]: {
				...a,
				...n,
				sourceItemIdentity: Nn(i)
			}
		});
	}
	function _(t, n) {
		let r = g(e), i = zn(r).find((e) => e.backend === "g" && e.index === t);
		if (sr(r, i)) return;
		let a = new Set(r.selectionsByBackend.g);
		for (let e of i.item.sourceItemIndices) n ? a.add(e) : a.delete(e);
		s({ selectionsByBackend: {
			...r.selectionsByBackend,
			g: new Set(a)
		} }), chrome.storage.session.set({ [`${f("selection", r)}:g`]: [...a].sort((e, t) => e - t) });
	}
	function v(t, n = g(e)) {
		if (n.playlistScope !== "current" || t.items?.length !== 1 || !n.sourcePageSnapshot) return;
		let r = t.items[0];
		!String(r.title || "").trim() && n.sourcePageSnapshot.title && (r.title = n.sourcePageSnapshot.title), !String(r.thumbnail || "").trim() && n.sourcePageSnapshot.thumbnailUrl && (r.thumbnail = n.sourcePageSnapshot.thumbnailUrl), !String(r.creator || "").trim() && n.sourcePageSnapshot.creator && (r.creator = n.sourcePageSnapshot.creator), !String(r.duration || "").trim() && Number.isFinite(n.sourcePageSnapshot.mediaDurationSeconds) && n.sourcePageSnapshot.mediaDurationSeconds >= 0 && (r.duration = String(n.sourcePageSnapshot.mediaDurationSeconds));
	}
	function y(t) {
		if (!t?.ok || !t.data?.request) {
			t?.message && d(t.message, t.helpUrl);
			return;
		}
		let n = t.data, r = g(e), i = r.unifiedAnalysis ? {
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
			}), s({ analysisErrors: {
				...g(e).analysisErrors,
				[t]: ["failed", "interrupted"].includes(i) || i === "unavailable" && n.request.status === "unavailable" ? a.message || n.request.message || Q("nativeAnalysisFailed") : ""
			} });
		}
		let a = ["y", "g"].filter((e) => ![
			"notMatched",
			"disabled",
			"pending",
			"unavailable"
		].includes(n[e === "y" ? "yt-dlp" : "gallery-dl"]?.status)), o = n.request.status === "analyzing";
		if (s({ analysisRunning: o }), !o && n["yt-dlp"]?.info?.playlistRequired && s({
			playlistScope: "playlist",
			playlistSelectable: !1,
			scopeLabel: Q("fullPlaylist")
		}), !o && n.request.status === "notFound") u(Q("noDownloadableMedia"));
		else if (!o && n.request.status === "unavailable") u();
		else if (!o && n.request.status === "notMatched") s({
			analysis: null,
			analysisView: "idle"
		}), u(Q("noMatchingExtractor"), !0);
		else if (!o && a.length && !a.some((t) => g(e).analysisByBackend[t]?.items?.length)) {
			let r = a.map((e) => n[e === "y" ? "yt-dlp" : "gallery-dl"]?.info?.message || "").filter(Boolean).join(" / ");
			r && !Object.values(g(e).analysisErrors).some(Boolean) && d(r, t.helpUrl);
		}
	}
	function b(t, n) {
		if (!["y", "g"].includes(t)) return;
		let r = g(e);
		if (!Ct(r, t, n)) return;
		t === "y" && v(n, r);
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
			analysisView: Object.values(i).some((e) => e?.items?.length) ? "results" : c ? "loading" : "idle",
			analysisRunning: c
		}), !n.analyzing && !n.stopped) {
			let e = `${f("selection")}${t === "g" ? ":g" : ""}`;
			chrome.storage.session.set({ [e]: [...a].sort((e, t) => e - t) });
		}
	}
	async function x(t = r) {
		let n = ++i, a = g(e);
		if (!Number.isInteger(a.sourceTabId) || !a.sourceUrl) return;
		let c = f("choices", a), l = f("removedVideoItems", a), u = f("selection", a), d = f("galleryModes", a), [p, m] = await Promise.all([chrome.storage.session.get([
			c,
			l,
			u,
			`${u}:g`,
			d,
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
		let h = g(e);
		if (h.unifiedAnalysis !== a.unifiedAnalysis || h.sourceTabId !== a.sourceTabId || h.playlistScope !== a.playlistScope || Pe(h.sourceUrl) !== Pe(a.sourceUrl)) return;
		let _ = {
			y: new Set(p[u] || []),
			g: new Set(p[`${u}:g`] || [])
		};
		s({
			choices: p[c] || {},
			removedQueueItems: p[l] || null,
			galleryModes: p[d] || {},
			galleryRanges: p[f("galleryRanges", a)] || {},
			selectionsByBackend: _,
			knownCountsByBackend: {
				y: Array.isArray(p[u]) && m?.data?.data?.["yt-dlp"]?.items?.length || 0,
				g: Array.isArray(p[`${u}:g`]) && m?.data?.data?.["gallery-dl"]?.items?.length || 0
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
		}), m?.ok && m.data && y(m.data);
	}
	function S(t = { state: "idle" }) {
		let n = g(e).currentTask;
		if (n.id && (!t.id || t.id !== n.id && (t.startedAt || 0) < (n.startedAt || 0)) || t.id && t.id === n.id && (t.revision || 0) <= (n.revision || 0)) return;
		let r = ["running", "stopping"].includes(t.state) || ["running", "stopping"].includes(g(e).browserDownloadTask.state);
		if (s({
			currentTask: t,
			downloadRunning: r
		}), t.state === "running") {
			let e = Math.max(0, Math.min(100, Number(t.percent) || 0)), n = [
				t.itemCount > 1 ? `${Math.min(t.itemCount, t.itemIndex || t.completedItems + 1)} / ${t.itemCount}` : "",
				t.downloaded && t.total ? `${t.downloaded} / ${t.total}` : t.downloaded,
				t.speed,
				t.eta ? Q("remaining", { eta: t.eta }) : ""
			].filter(Boolean).join(" · ");
			u(`${t.title || Q("downloading")} · ${e.toFixed(0)}%${n ? ` · ${n}` : ""}`);
		} else t.state === "stopping" ? u(Q("downloadStopping")) : t.state === "stopped" ? u(t.dialogDismissed ? "" : Q("downloadStopped")) : t.state === "completed" ? u(t.itemCount > 1 ? Q("completedItems", { count: t.itemCount }) : Q("completedValue", { value: t.outputPath || t.title || Q("downloadComplete") })) : t.state === "failed" && u(t.message || Q("downloadFailed"), !0, t.helpUrl);
	}
	function C(e, t) {
		if (t.value === "playlist") return "fullPlaylist";
		try {
			let t = new URL(e).hostname.toLowerCase().replace(/^www\./, "");
			if (t === "youtube.com" || t.endsWith(".youtube.com") || t === "youtu.be") return "currentVideo";
		} catch {}
		return "currentPage";
	}
	async function w(i) {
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
			removedQueueItems: null,
			galleryModes: {},
			galleryRanges: {},
			sourceUrl: c,
			sourceSiteName: Q("recognizing"),
			recognitionText: Q("recognizing"),
			recognitionVisible: !0,
			analysisView: "idle"
		});
		try {
			Ie(c);
			let t = Qt(c), n = new URL(c).hostname.toLowerCase(), r = n.startsWith("www.") ? n.slice(4) : n, i = String(g(e).sourcePageSnapshot?.siteName || "").trim();
			s({
				sourceSiteName: i || r || Q("genericDownload"),
				playlistScope: t.value,
				playlistSelectable: t.selectable,
				scopeLabel: Q(C(c, t))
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
		}), await x(o);
	}
	let T = async ({ data: t }) => {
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
		let n = xt(t.result, g(e).sourceUrl), i = String(n.name || "").trim(), a = g(e), c = String(a.sourcePageSnapshot?.siteName || "").trim(), l = a.unifiedAnalysis?.["yt-dlp"]?.info?.playlistRequired ? {
			value: "playlist",
			selectable: !1
		} : Qt(a.sourceUrl, n.y?.sourceScope), u = "";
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
			scopeLabel: Q(C(a.sourceUrl, l)),
			recognitionPending: !1,
			sourceSiteName: d,
			recognitionText: n.kind === "known" ? "" : Q("generic"),
			recognitionVisible: n.kind !== "known"
		}), l.value !== a.playlistScope && !a.unifiedAnalysis && (s({ analysisStorageScope: l.value }), await x(t.id));
	};
	function E(t = { state: "idle" }) {
		let n = g(e);
		(t.revision || 0) < (n.browserDownloadTask.revision || 0) || (s({
			browserDownloadTask: t,
			downloadRunning: ["running", "stopping"].includes(t.state) || ["running", "stopping"].includes(n.currentTask.state)
		}), t.state === "failed" && u(t.message || Q("downloadFailed"), !0));
	}
	let D = (e) => {
		e?.type === "YT_DLP_GUI_TASK_EVENT" ? S(e.task) : e?.type === "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT" ? E(e.task) : e?.type === cr && e.key === f("analysis") && y(e.response);
	}, O = (e, t) => {
		t === "session" && e.activeTask?.newValue && S(e.activeTask.newValue), t === "session" && e.browserDownloadTask?.newValue && E(e.browserDownloadTask.newValue), t === "local" && (e.v2DownloadDirectory || e.galleryDownloadMode || e.analysisToolDetection || e.albumWheelMode) && k();
	};
	async function k() {
		let e = await chrome.storage.local.get([
			"v2DownloadDirectory",
			mt,
			Me,
			Be
		]);
		s({
			outputDirectory: e.v2DownloadDirectory || "",
			galleryDownloadMode: gt(e[mt]),
			albumWheelMode: ze(e[Be]),
			toolDetection: e.analysisToolDetection || null,
			preferencesLoaded: !0
		});
	}
	async function A(t) {
		let n = g(e);
		if (!n.preferencesLoaded || n.albumPreferenceSaving) return;
		let r = ze(t);
		s({
			albumWheelMode: r,
			albumPreferenceSaving: !0,
			albumSettingsMessage: ""
		});
		try {
			await chrome.storage.local.set({ [Be]: r });
		} catch (e) {
			s({
				albumWheelMode: n.albumWheelMode,
				albumSettingsMessage: Q("albumSettingsFailed", { message: e.message })
			});
		} finally {
			s({ albumPreferenceSaving: !1 });
		}
	}
	function j(t, n = g(e)) {
		return gt(n.galleryModes[t.key] ?? n.galleryDownloadMode);
	}
	async function M(t, n) {
		let r = g(e), i = zn(r).find((e) => e.key === `g:${t}`);
		if (sr(r, i) || i.item.sourceScope !== "timeline") return;
		let a = {
			...r.galleryRanges,
			[t]: Ee(n)
		};
		s({ galleryRanges: a });
		try {
			await chrome.storage.session.set({ [f("galleryRanges", r)]: a });
		} catch (e) {
			s({ galleryRanges: r.galleryRanges }), u(e.message, !0);
		}
	}
	function N(e, t) {
		let n = Fe([e], t.sourceSiteName, t.sourceUrl);
		return n.timeline &&= {
			...n.timeline,
			range: ke(e, t),
			sourceTabId: t.sourceTabId
		}, n;
	}
	async function P(t, n) {
		let r = g(e);
		if (sr(r, zn(r).find((e) => e.key === `g:${n}`))) return;
		let i = gt(t), a = { ...r.galleryModes };
		for (let e of we(r.analysisByBackend.g?.items, r.sourceUrl)) a[e.key] = j(e, r);
		a[n] = i, s({
			galleryDownloadMode: i,
			galleryModes: a
		});
		try {
			await Promise.all([chrome.storage.local.set({ [mt]: i }), chrome.storage.session.set({ [f("galleryModes", r)]: a })]);
		} catch (e) {
			u(Q("galleryDownloadChoiceSaveFailed", { message: e.message }), !0);
		}
	}
	function F() {
		!o && document.visibilityState === "visible" && I().catch((e) => console.warn("[download-status]", e?.name || "Error"));
	}
	async function I() {
		await Promise.all([chrome.runtime.sendMessage({ type: "YT_DLP_GUI_TASK_STATUS" }).then((e) => {
			e?.ok && S(e.data.task);
		}), chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS" }).then((e) => {
			e?.ok && E(e.task);
		})]);
	}
	async function L(t = null) {
		let n = g(e), a = r;
		if (!n.preferencesLoaded || n.busy || n.analysisRunning || n.downloadRunning || n.recognitionPending || !n.recognized || t != null && (!["y", "g"].includes(t) || !n.analysisErrors[t])) return;
		let c = t ? [t] : ["y", "g"];
		if (!await Re([new URL(n.sourceUrl).origin + "/*"])) {
			u(Q("permissionRequired"), !0);
			return;
		}
		if (o || a !== r) return;
		let l = g(e);
		if (l.busy || l.analysisRunning || l.downloadRunning || l.recognitionPending || l.recognized !== n.recognized || l.playlistScope !== n.playlistScope || t && l.unifiedAnalysis !== n.unifiedAnalysis) return;
		let m = t ? n.analysisStorageScope ?? n.playlistScope : n.playlistScope, h = t ? n.unifiedAnalysis?.request?.itemLimit ?? lr : lr;
		if (i += 1, c.includes("y")) {
			s({ removedQueueItems: null }), chrome.storage.session.remove(f("removedVideoItems", {
				...n,
				analysisStorageScope: m
			})).catch(console.warn);
			let e = { ...l.choices };
			for (let [t, n] of Object.entries(e)) {
				if (n.sourceItemIdentity) continue;
				let r = l.analysis?.items?.[t];
				r ? e[t] = {
					...n,
					sourceItemIdentity: Nn(r)
				} : delete e[t];
			}
			p(e);
		}
		let _ = St(c, h === "all" ? null : h), v = t ? {
			...n.analysisByBackend,
			[t]: _[t]
		} : _;
		s({
			busy: !0,
			analysisStorageScope: m,
			unifiedAnalysis: t ? n.unifiedAnalysis : null,
			analysis: v.y,
			analysisByBackend: v,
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
		}), u();
		try {
			let i = await dr({
				action: "analyzeIndexedSources",
				analysisTools: c,
				...t ? {
					retryBackend: t,
					retryStartedAt: n.unifiedAnalysis?.request?.startedAt
				} : {},
				url: n.sourceUrl,
				playlistScope: m,
				itemLimit: h,
				usePlaylistSettings: m === "playlist",
				sourceTabId: n.sourceTabId
			});
			!o && a === r && n.sourceUrl === g(e).sourceUrl && y(i.data);
		} catch (i) {
			if (!o && a === r && n.sourceUrl === g(e).sourceUrl) {
				if (t) {
					let { switchTo: n, ...r } = wt(g(e), t, i.message);
					s(r);
				} else g(e).unifiedAnalysis || s({
					analysisRunning: !1,
					analysisView: "idle",
					analysis: null,
					analysisByBackend: {
						y: null,
						g: null
					}
				}), d(i.message, i.helpUrl);
			}
		} finally {
			!o && a === r && n.sourceUrl === g(e).sourceUrl && s({ busy: !1 });
		}
	}
	async function R() {
		let t = g(e);
		if (!t.busy && t.analysisRunning) {
			s({ busy: !0 });
			try {
				try {
					y((await dr({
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
	async function z(t) {
		let n = g(e), i = zn(n), a = i.find((e) => e.key === t);
		if (!a || n.busy || n.analysisRunning) return;
		let c = $n(n, a.index, t), l = c?.state === "running", d = c?.state === "queued", p = c?.transport === "browser", m = p ? n.browserDownloadTask : n.currentTask;
		if (c?.state === "stopping" || d && m.state !== "running" || !l && i.length <= 1) return;
		let h = n.unifiedAnalysis?.request?.startedAt;
		if (h == null) return;
		let _ = r, v = f("removedVideoItems", n);
		s({ busy: !0 });
		try {
			let n = {
				sourceItemKey: t,
				operation: l ? "stop" : "remove"
			};
			if ((l || d) && p) {
				let e = await chrome.runtime.sendMessage({
					type: "YT_DLP_GUI_BROWSER_DOWNLOAD_ITEM",
					traceId: m.traceId,
					...n
				});
				if (!e?.ok) throw Error(e?.message || Q("downloadItemChanged"));
				E(e.task);
			} else (l || d) && S((await dr({
				action: "changeDownloadItem",
				taskId: m.id,
				...n
			})).data.task);
			if (!l) {
				let n = g(e);
				if (o || _ !== r || h !== n.unifiedAnalysis?.request?.startedAt) return;
				let i = n.removedQueueItems?.startedAt === h ? n.removedQueueItems.items : {}, c = a.backend === "y" ? { [a.index]: Nn(a.item) } : { [t]: !0 }, l = {
					startedAt: h,
					items: {
						...i,
						...c
					}
				};
				s({ removedQueueItems: l }), await chrome.storage.session.set({ [v]: l });
			}
		} catch (e) {
			u(e.message, !0, e.helpUrl);
		} finally {
			s({ busy: !1 });
		}
	}
	async function B(t, n) {
		let r = g(e), i = zn(r).find((e) => e.backend === "g" && e.index === t);
		if (sr(r, i)) return;
		let a = er(r, i.key, j(i.item, r));
		if (a && a.taskId === n?.taskId && a.sourceItemKey === n?.sourceItemKey) try {
			if (Number.isInteger(a.lastId)) {
				let e = await chrome.downloads.search({ id: a.lastId });
				if (e[0]?.state !== "complete" || e[0]?.exists === !1) throw Error(Q("downloadItemChanged"));
				await chrome.downloads.show(a.lastId);
			} else if (a.folder) await dr({
				action: "itemOutputAction",
				operation: "folder",
				taskId: a.taskId,
				sourceItemKey: i.key
			});
			else return;
			u(Q("outputFolderOpened"));
		} catch (e) {
			u(e.message, !0, e.helpUrl);
		}
	}
	async function V(t, n, r) {
		let i = g(e), a = nr(i, t);
		if (!a || a.taskId !== r?.taskId || a.path !== r?.path || or(i, t)) return null;
		try {
			if (n === "copy") return await navigator.clipboard.writeText(a.path), u(Q("outputPathCopied")), null;
			let e = await dr({
				action: "itemOutputAction",
				taskId: a.taskId,
				sourceItemKey: `y:${t}`,
				operation: n
			});
			return e.data?.menu || u(e.data?.openedFolder ? Q("outputFolderOpened") : Q("outputFileOpened")), e.data;
		} catch (e) {
			return u(e.message, !0, e.helpUrl), null;
		}
	}
	async function H(t, n) {
		let r = g(e);
		if (r.busy || r.analysisRunning || r.downloadRunning) return;
		let i = r.analysis?.items?.[t];
		if (!i || Rn(r, t)) return;
		let a = On(i, Fn(i, r.choices[t], r.analysis), n);
		if (a) {
			s({ busy: !0 });
			try {
				if (!await Re([`${new URL(i.url).origin}/*`])) {
					u(Q("permissionRequired"), !0);
					return;
				}
				if (!(await dr({ action: "status" })).data?.protocol?.capabilities?.includes("download.track-export.v1")) {
					u(Q("nativeTrackExportUpgradeRequired"), !0);
					return;
				}
				S((await dr({
					...a,
					sourcePageUrl: r.sourceUrl,
					sourceTabId: r.sourceTabId,
					sourceItemIndex: t,
					sourceItemKey: `y:${t}`,
					sourceAnalysisStartedAt: r.unifiedAnalysis?.request?.startedAt
				})).data.task);
			} catch (e) {
				u(e.message || Q("downloadFailed"), !0, e.helpUrl);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	async function ee(t = null) {
		let n = g(e);
		if (n.busy || n.downloadRunning || n.analysisRunning) return;
		let r = t === null ? Vn(n) : zn(n).filter((e) => e.backend === "g" && e.index === t);
		if (r.length) try {
			let e = r.filter((e) => e.backend === "g").map((e) => ({
				group: e.item,
				mode: j(e.item, n),
				key: e.key,
				index: e.index
			})), t = e.filter(({ mode: e }) => !vt(e)), i = e.filter(({ mode: e }) => vt(e)), a = n.analysisByBackend.g?.host?.capabilities || [];
			if (e.some(({ group: e }) => e.sourceScope === "timeline") && !a.includes("gallery.timeline.v1")) {
				u(Q("galleryTimelineUpgradeRequired"), !0);
				return;
			}
			if (t.length && !a.includes("download.gallery-post.v1")) {
				u(Q("nativeGalleryDownloadUpgradeRequired"), !0);
				return;
			}
			let o = t.flatMap(({ group: e, key: t, index: r }) => bt([{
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
			let c = r.filter((e) => e.backend === "y").map((e) => {
				let t = Fn(e.item, n.choices[e.index], n.analysis);
				return {
					...$t(e.item, t),
					sourceSelectionKey: In(e.item, t),
					sourcePageUrl: n.sourceUrl,
					sourceTabId: n.sourceTabId,
					sourceItemIndex: e.index,
					sourceItemKey: e.key,
					sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
				};
			}), l = [...c, ...o], d = i.map(({ group: e }) => e), f = [.../* @__PURE__ */ new Set([...yt(d), ...c.map((e) => `${new URL(e.url).origin}/*`)])];
			if (!await Re(f)) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let p = (e) => N(e, n);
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
						sourceTabId: n.sourceTabId,
						sourcePageUrl: n.sourceUrl,
						sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
					});
					if (!e?.ok) throw Error(e?.message || Q("browserDownloadUnavailable"));
					E(e.task);
				}
				l.length && S((await dr({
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
	async function U(t) {
		let n = g(e), r = we(n.analysisByBackend.g?.items, n.sourceUrl)[t];
		if (r) try {
			if (r.sourceScope === "timeline" && !n.analysisByBackend.g?.host?.capabilities?.includes("gallery.timeline.v1")) throw Error(Q("galleryTimelineUpgradeRequired"));
			if (!await Re(yt([r]))) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: N(r, n)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			u(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function te() {
		let t = g(e), n = we(t.analysisByBackend.g?.items, t.sourceUrl);
		if (!(n.length < 2 || t.busy || t.analysisRunning)) try {
			if (!await Re(yt(n))) {
				u(Q("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: Fe(n, t.sourceSiteName, t.sourceUrl)
			});
			if (!e?.ok) throw Error(e?.message || Q("galleryAlbumOpenFailed"));
		} catch (e) {
			u(e.message || Q("galleryAlbumOpenFailed"), !0);
		}
	}
	async function ne() {
		let t = g(e);
		if (!t.busy && t.downloadRunning) {
			s({ busy: !0 });
			try {
				let e = [];
				t.browserDownloadTask.state === "running" && e.push(chrome.runtime.sendMessage({ type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STOP" }).then((e) => {
					if (!e?.ok) throw Error(e?.message || Q("downloadStopFailed"));
					E(e.task);
				})), t.currentTask.state === "running" && e.push(dr({ action: "cancelDownload" }).then((e) => S(e.data.task)));
				let n = (await Promise.allSettled(e)).filter((e) => e.status === "rejected").map((e) => String(e.reason?.message || e.reason));
				n.length && u(Q("downloadStopFailed", { message: n.join(" / ") }), !0);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	async function re(t) {
		let n = g(e);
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
		}), u(), await x());
	}
	function ae(t, n) {
		let r = g(e);
		if (or(r, t)) return;
		let i = new Set(r.selectionsByBackend.y);
		n ? i.add(t) : i.delete(t), s({ selectionsByBackend: {
			...r.selectionsByBackend,
			y: new Set(i)
		} }), chrome.storage.session.set({ [f("selection")]: [...i].sort((e, t) => e - t) });
	}
	async function oe(t) {
		let n = g(e);
		if (!(n.busy || n.analysisRunning || n.downloadRunning || n.cookieSaveRunning)) {
			s({
				cookieSaveRunning: !0,
				cookieSaveMessage: "",
				cookieSaveError: !1
			});
			try {
				let e = await qn(t);
				if (!e) {
					s({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let n = await Ae(e);
				if (!await Re(n)) {
					s({
						cookieSaveMessage: Q("permissionRequired"),
						cookieSaveError: !0
					});
					return;
				}
				let r = await qn(t);
				if (!r) {
					s({
						cookieSaveMessage: Q("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let i = await dr({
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
	async function W() {
		let t = g(e);
		if (!(t.busy || t.analysisRunning || t.downloadRunning)) {
			s({ busy: !0 });
			try {
				await dr({ action: "chooseDirectory" }), await k();
			} catch (e) {
				u(e.message, !0);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	async function se() {
		let t = g(e);
		if (!(t.busy || t.analysisRunning || t.downloadRunning || !t.outputDirectory)) {
			s({ busy: !0 });
			try {
				await dr({ action: "openDirectory" });
			} catch (e) {
				u(Q("openFolderFailed", { message: e.message }), !0);
			} finally {
				s({ busy: !1 });
			}
		}
	}
	function G() {
		o = !0, r += 1, c.destroy(), t?.terminate(), chrome.runtime.onMessage.removeListener(D), chrome.storage.onChanged.removeListener(O), window.removeEventListener("focus", F), document.removeEventListener("visibilitychange", F);
	}
	async function ce() {
		chrome.storage.onChanged.addListener(O), await k().catch((e) => u(Q("toolSettingsFailed", { message: e.message }), !0));
	}
	async function K() {
		t = new Worker(chrome.runtime.getURL("build/matcher-worker.js"), { type: "module" }), t.onerror = l, t.onmessage = T, chrome.runtime.onMessage.addListener(D), window.addEventListener("focus", F), document.addEventListener("visibilitychange", F), await Promise.all([
			ce(),
			c.start(),
			I()
		]);
	}
	return {
		subscribe: e.subscribe,
		init: K,
		initOptions: ce,
		destroy: G,
		analyze: L,
		retryAnalysis: (e) => L(e),
		stopAnalysis: R,
		setGalleryDownloadMode: P,
		setGalleryRange: M,
		galleryModeForGroup: j,
		toggleGalleryGroup: _,
		downloadSelected: ee,
		downloadGalleryItem: (e) => ee(e),
		exportTrack: H,
		queueItemAction: z,
		outputItemAction: V,
		galleryOutputAction: B,
		openGalleryAlbum: U,
		openGalleryAlbumAll: te,
		stopDownload: ne,
		setPlaylistScope: re,
		toggleSelection: ae,
		setChoice: h,
		setSubtitle: m,
		chooseDirectory: W,
		openDirectory: se,
		saveSiteCookies: oe,
		setAlbumWheelMode: A
	};
}
// src/popup/popup-runtime.js
var $ = fr(), pr = y("<img class=\"blur-cover svelte-147hc70\" alt=\"\" aria-hidden=\"true\"/>"), mr = y("<!> <img class=\"foreground svelte-147hc70\" alt=\"\"/>", 1), hr = y("<img class=\"fallback-icon svelte-147hc70\" alt=\"\"/>"), gr = y("<span class=\"fallback-glyph svelte-147hc70\" aria-hidden=\"true\">▧</span>"), _r = y("<div><!></div>");
function vr(e, n) {
	l(n, !1);
	let r = Z(), i = Y(n, "sources", 24, () => []), a = Y(n, "siteIcon", 8, ""), o = Z(0), s = Z(!1), c = Z(!1), d = Z("");
	function f() {
		X(c, !1), X(o, q(o) + 1);
	}
	W(() => M(i()), () => {
		X(r, [...new Set(i().filter((e) => typeof e == "string" && e))]);
	}), W(() => (q(r), q(d)), () => {
		q(r).join("\n") !== q(d) && (X(d, q(r).join("\n")), X(o, 0), X(c, !1), X(s, !1));
	}), ve(), t();
	var p = _r();
	let m;
	var h = G(p), g = (e) => {
		var t = mr(), n = U(t), i = (e) => {
			var t = pr();
			R(() => u(t, "src", (q(r), q(o), I(() => q(r)[q(o)])))), E(e, t);
		};
		J(n, (e) => {
			q(c) && e(i);
		});
		var a = A(n, 2);
		R(() => u(a, "src", (q(r), q(o), I(() => q(r)[q(o)])))), pe("load", a, () => {
			X(c, !0);
		}), pe("error", a, f), ne(a), E(e, t);
	}, v = (e) => {
		var t = hr();
		R(() => u(t, "src", a())), pe("error", t, () => {
			X(s, !0);
		}), ne(t), E(e, t);
	}, y = (e) => {
		var t = gr();
		E(e, t);
	};
	J(h, (e) => {
		q(o), q(r), I(() => q(o) < q(r).length) ? e(g) : a() && !q(s) ? e(v, 1) : e(y, -1);
	}), _(p), R(() => m = w(p, 1, "source-cover svelte-147hc70", null, m, { loaded: q(c) })), E(e, p), S();
}
// ../assets/icons/Download.svg?raw
var yr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Download\">\n  <path d=\"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z\" fill=\"currentColor\"/>\n</svg>\n", br = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Check\">\n  <path d=\"M9,16.17L4.83,12L3.41,13.41L9,19L21,7L19.59,5.59L9,16.17Z\" fill=\"currentColor\"/>\n</svg>\n", xr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Close\">\n  <path d=\"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z\" fill=\"currentColor\"/>\n</svg>\n", Sr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\">\n  <path fill=\"currentColor\" d=\"M6 6h12v12H6Z\"/>\n</svg>\n", Cr = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M12 4l1.41 1.41L8.83 10H20v2H8.83l4.58 4.59L12 18l-7-7 7-7z\" transform=\"rotate(180 12 11)\"/></svg>", wr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"WindowClose\">\n  <path d=\"M13.46,12L19,17.54V19H17.54L12,13.46L6.46,19H5V17.54L10.54,12L5,6.46V5H6.46L12,10.54L17.54,5H19V6.46L13.46,12Z\" fill=\"currentColor\"/>\n</svg>\n", Tr = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"LinkVariant\">\n  <path d=\"M10.59,13.41C11,13.8 11,14.44 10.59,14.83C10.2,15.22 9.56,15.22 9.17,14.83C7.22,12.88 7.22,9.71 9.17,7.76V7.76L12.71,4.22C14.66,2.27 17.83,2.27 19.78,4.22C21.73,6.17 21.73,9.34 19.78,11.29L18.29,12.78C18.3,11.96 18.17,11.14 17.89,10.36L18.36,9.88C19.54,8.71 19.54,6.81 18.36,5.64C17.19,4.46 15.29,4.46 14.12,5.64L10.59,9.17C9.41,10.34 9.41,12.24 10.59,13.41M13.41,9.17C13.8,8.78 14.44,8.78 14.83,9.17C16.78,11.12 16.78,14.29 14.83,16.24V16.24L11.29,19.78C9.34,21.73 6.17,21.73 4.22,19.78C2.27,17.83 2.27,14.66 4.22,12.71L5.71,11.22C5.7,12.04 5.83,12.86 6.11,13.65L5.64,14.12C4.46,15.29 4.46,17.19 5.64,18.36C6.81,19.54 8.71,19.54 9.88,18.36L13.41,14.83C14.59,13.66 14.59,11.76 13.41,10.59C13,10.2 13,9.56 13.41,9.17Z\" fill=\"currentColor\"/>\n</svg>\n", Er = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M14 3h7v7M21 3L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5\"></path></svg>"), Dr = e("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4z\"></path></svg>"), Or = y("<span class=\"action-icon svelte-jns3ii\" aria-hidden=\"true\"><!></span>");
function kr(e, n) {
	l(n, !1);
	let r = Y(n, "name", 8, "next");
	t();
	var i = Or(), a = G(i), o = (e) => {
		var t = Er();
		E(e, t);
	}, s = (e) => {
		var t = O(), n = U(t);
		C(n, () => (M(Tr), I(() => Tr.replace(/<\?xml[^?]*\?>\s*/, "")))), E(e, t);
	}, c = (e) => {
		var t = O(), n = U(t);
		C(n, () => (M(r()), M(yr), M(br), M(Sr), M(wr), M(Cr), M(xr), I(() => (r() === "download" ? yr : r() === "check" ? br : r() === "stop" ? Sr : r() === "window-close" ? wr : r() === "arrow-right" ? Cr : xr).replace(/<\?xml[^?]*\?>\s*/, "")))), E(e, t);
	}, u = (e) => {
		var t = Dr();
		E(e, t);
	};
	J(a, (e) => {
		r() === "external" ? e(o) : r() === "link-variant" ? e(s, 1) : r() === "download" || r() === "check" || r() === "close" || r() === "stop" || r() === "window-close" || r() === "arrow-right" ? e(c, 2) : e(u, -1);
	}), _(i), E(e, i), S();
}
// src/popup/components/QueueOutputAction.svelte
var Ar = y("<button type=\"button\" class=\"output-arrow svelte-7jzuq7\"><!></button>"), jr = y("<div class=\"output-menu svelte-7jzuq7\"><button type=\"button\" class=\"svelte-7jzuq7\"> </button> <button type=\"button\" class=\"svelte-7jzuq7\"> </button> <button type=\"button\" class=\"svelte-7jzuq7\"> </button></div>"), Mr = y("<div class=\"output-action svelte-7jzuq7\"><!> <!></div>");
function Nr(e, n) {
	l(n, !1);
	let r = Y(n, "index", 8), i = Y(n, "record", 8, null), a = Y(n, "locked", 8, !1), o = Z(null), s = Z(!1), c = Z(null), d = Z();
	async function f() {
		if (q(s) || a() || !i()) return;
		if (q(o)) {
			X(o, null);
			return;
		}
		let e = i();
		X(s, !0);
		try {
			let t = await $.outputItemAction(r(), "prepare", e);
			t?.menu && !a() && i()?.taskId === e.taskId && i()?.path === e.path && (X(c, e), X(o, t));
		} finally {
			X(s, !1);
		}
	}
	async function p(e) {
		let t = q(c);
		X(o, null), await $.outputItemAction(r(), e, t);
	}
	W(() => (M(a()), M(i()), q(c)), () => {
		(a() || i()?.taskId !== q(c)?.taskId || i()?.path !== q(c)?.path) && X(o, null);
	}), ve(), t();
	var m = Mr();
	pe("pointerdown", de, (e) => {
		q(o) && !q(d)?.contains(e.target) && X(o, null);
	}), pe("keydown", de, (e) => {
		e.key === "Escape" && X(o, null);
	});
	var h = G(m), g = (e) => {
		var t = Ar();
		kr(G(t), { name: "arrow-right" }), _(t), R((e, n, r) => {
			u(t, "title", e), u(t, "aria-label", n), u(t, "aria-expanded", r), u(t, "aria-busy", q(s)), t.disabled = a() || !i();
		}, [
			() => (M(Q), I(() => Q("outputActions"))),
			() => (M(Q), I(() => Q("outputActions"))),
			() => (q(o), I(() => !!q(o)))
		]), K("click", t, f), E(e, t);
	};
	J(h, (e) => {
		(a() || i()) && e(g);
	});
	var v = A(h, 2), y = (e) => {
		var t = jr(), n = G(t), r = H(n, !0), i = A(n, 2), a = H(i, !0), s = A(i, 2), c = H(s, !0);
		_(t), R((e, t, s) => {
			n.disabled = (q(o), I(() => !q(o).fileExists)), D(r, e), i.disabled = (q(o), I(() => !q(o).folderExists)), D(a, t), D(c, s);
		}, [
			() => (M(Q), I(() => Q("outputOpenFile"))),
			() => (M(Q), I(() => Q("outputOpenFolder"))),
			() => (M(Q), I(() => Q("outputCopyPath")))
		]), K("click", n, () => p("file")), K("click", i, () => p("folder")), K("click", s, () => p("copy")), E(e, t);
	};
	J(v, (e) => {
		q(o) && e(y);
	}), _(m), re(m, (e) => X(d, e), () => q(d)), K("focusout", m, (e) => {
		e.currentTarget.contains(e.relatedTarget) || X(o, null);
	}), E(e, m), S();
}
ge(["focusout", "click"]);
// src/shared/format-display.js
function Pr(e) {
	let t = String(e || "").trim().toLowerCase();
	return t ? /^(av01|av1)/.test(t) ? "AV1" : /^(avc|h\.264|h264)/.test(t) ? "H.264" : /^(hev|hvc|h\.265|h265)/.test(t) ? "H.265" : /^(vp09|vp9)/.test(t) ? "VP9" : /^(vp08|vp8)/.test(t) ? "VP8" : /^(mp4a|aac)/.test(t) ? "AAC" : t.startsWith("opus") ? "Opus" : t.startsWith("vorbis") ? "Vorbis" : t.startsWith("mp3") ? "MP3" : t.split(".")[0].toUpperCase() : "";
}
function Fr(e) {
	let t = Number(e) / 1e3;
	return !Number.isFinite(t) || t <= 0 ? "" : `${Number.isInteger(t) ? t.toFixed(0) : t.toFixed(1)} kHz`;
}
function Ir(e) {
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
function Lr(e) {
	let t = Number(e);
	return Number.isFinite(t) && t > 0 ? `${Math.round(t)} kbps` : "";
}
function Rr(e, t = !1) {
	let n = Number(e);
	if (!Number.isFinite(n) || n <= 0) return "";
	let r = n >= 0x40000000 ? `${(n / 0x40000000).toFixed(1)} GB` : `${(n / 1048576).toFixed(n >= 0x6400000 ? 0 : 1)} MB`;
	return t ? Q("approximate", { value: r }) : r;
}
function zr(e, t) {
	if (!e) return Q("noFormats");
	if (t) return [
		e.kind === "muxed" ? "V+A" : "",
		String(e.language || "").trim(),
		Fr(e.sampleRate),
		Pr(e.audioCodec || e.codec),
		Lr(e.bitrate),
		Rr(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
	let n = [Pr(e.codec), e.kind === "muxed" ? Pr(e.audioCodec) : ""].filter(Boolean).join(" + ");
	return [
		e.kind === "muxed" ? "V+A" : "",
		e.resolution,
		e.dynamicRange,
		e.fps ? `${e.fps} fps` : "",
		n,
		Rr(e.filesize, e.filesizeApproximate)
	].filter(Boolean).join(" · ") || e.id;
}
// src/popup/components/VideoQueueFields.svelte
var Br = y("<div class=\"result-task\"> </div>"), Vr = y("<div class=\"result-field queue-progress svelte-jd0a12\" role=\"progressbar\"><span class=\"field-value\"> </span> <span class=\"queue-progress-inverted svelte-jd0a12\" aria-hidden=\"true\"><span class=\"field-value\"> </span></span></div>"), Hr = y("<span class=\"result-field muxed-audio svelte-jd0a12\" aria-disabled=\"true\"> </span>"), Ur = y("<span class=\"field-value\"> </span>"), Wr = y("<span class=\"queue-label svelte-jd0a12\"> </span> <!> <button type=\"button\" class=\"queue-export svelte-jd0a12\"><!></button>", 1), Gr = y("<span class=\"queue-label svelte-jd0a12\"> </span> <!>", 1), Kr = y("<div class=\"result-field queue-progress queue-file-display svelte-jd0a12\" role=\"progressbar\"><span class=\"field-value\"> </span> <span class=\"queue-progress-inverted svelte-jd0a12\" aria-hidden=\"true\"><span class=\"field-value\"> </span></span></div>"), qr = y("<span class=\"result-field queue-file-display svelte-jd0a12\"><span class=\"field-value\"> </span></span>"), Jr = y("<input type=\"text\" class=\"shared-text-field svelte-jd0a12\" maxlength=\"200\" spellcheck=\"false\"/>"), Yr = y("<option> </option>"), Xr = y("<div class=\"result-fields svelte-jd0a12\"><!> <!> <!> <label class=\"queue-label svelte-jd0a12\"> </label> <div class=\"queue-file svelte-jd0a12\"><!> <select class=\"shared-select-field svelte-jd0a12\"></select></div> <!></div>");
function Zr(e, n) {
	l(n, !1);
	let i = Z(), o = Z(), s = Z(), c = Z(), d = Z(), f = Z(), p = Z(), h = Z(), g = Z(), y = Z(), x = Z(), C = Z(), w = Z(), k = Z(), j = Z(), N = Z(), P = Y(n, "model", 8), F = Y(n, "index", 8), L = Y(n, "locked", 8), z = Y(n, "task", 8), B = Y(n, "outputRecord", 8, null), V = Y(n, "exportLocked", 8, !1);
	W(() => (q(i), q(o), q(s), q(c), q(d), q(f), q(p), M(P())), () => {
		((e) => {
			X(i, e.item), X(o, e.choice), X(s, e.selectedVideo), X(c, e.selectedAudio), X(d, e.audioFormats), X(f, e.subtitles), X(p, e.outputs);
		})(P());
	}), W(() => (q(o), q(s)), () => {
		X(h, q(o).contentKind === "video" && q(s)?.kind === "muxed");
	}), W(() => (q(o), q(d)), () => {
		X(g, q(o).contentKind === "audio" || q(d).length > 0);
	}), W(() => (M(z()), q(h)), () => {
		X(y, Xn(z(), q(h)));
	}), W(() => M(z()), () => {
		X(x, ir(z()));
	}), W(() => M(z()), () => {
		X(C, ar(z()));
	}), W(() => (q(o), q(i)), () => {
		X(w, q(o).fileName || q(i).title || "");
	}), W(() => (q(f), q(o)), () => {
		X(k, sn(q(f), q(o)));
	}), W(() => q(k), () => {
		X(j, on(q(k)));
	}), W(() => (q(o), q(s), q(g), q(h), q(c)), () => {
		X(N, [...q(o).contentKind === "video" ? [{
			kind: "video",
			label: Q("summaryVideo"),
			format: q(s)
		}] : [], ...q(g) ? [{
			kind: "audio",
			label: Q("summaryAudio"),
			format: q(h) ? q(s) : q(c)
		}] : []]);
	}), ve(), t();
	var ee = O(), te = U(ee), ne = (e) => {
		var t = Br(), n = H(t, !0);
		R((e) => D(n, e), [() => (M(Q), I(() => Q("noFormats")))]), E(e, t);
	}, re = (e) => {
		var t = Xr(), n = G(t);
		T(n, 1, () => q(N), (e) => e.kind, (e, t) => {
			let n = a(() => (q(t), q(h), M(Q), M(zr), I(() => q(t).kind === "audio" && q(h) ? Q("audioFromVideo") : zr(q(t).format, q(t).kind === "audio")))), s = a(() => (q(y), q(t), I(() => q(y)[q(t).kind])));
			var c = Wr(), l = U(c), d = H(l, !0), f = A(l, 2), p = (e) => {
				var i = Vr();
				u(i, "aria-valuemin", 0), u(i, "aria-valuemax", 100);
				let a;
				var o = G(i), c = H(o, !0), l = A(o, 2), d = G(l), f = H(d, !0);
				_(l), _(i), R(() => {
					u(i, "aria-label", (q(t), M(q(n)), I(() => `${q(t).label} · ${q(n)}`))), u(i, "aria-valuenow", q(s)), u(i, "title", q(n)), a = r(i, "", a, { "--queue-progress": `${q(s)}%` }), D(c, q(n)), D(f, q(n));
				}), E(e, i);
			}, m = (e) => {
				var t = Hr(), r = H(t, !0);
				R(() => {
					u(t, "title", q(n)), D(r, q(n));
				}), E(e, t);
			}, g = (e) => {
				{
					let r = a(() => (M(F()), q(t), I(() => `/item/${F()}/format/${q(t).kind}/`))), i = a(() => L() ? !0 : void 0), o = a(() => L() ? -1 : void 0), s = a(() => (q(t), M(q(n)), I(() => `${q(t).label} · ${q(n)}`)));
					ue(e, {
						get href() {
							return q(r);
						},
						class: "result-field queue-format",
						get disabled() {
							return q(i);
						},
						get tabindex() {
							return q(o);
						},
						get title() {
							return q(n);
						},
						get "aria-label"() {
							return q(s);
						},
						children: (e, t) => {
							var r = Ur(), i = H(r, !0);
							R(() => D(i, q(n))), E(e, r);
						},
						$$slots: { default: !0 }
					});
				}
			};
			J(f, (e) => {
				q(y), I(() => q(y).visible) ? e(p) : (q(t), q(h), I(() => q(t).kind === "audio" && q(h)) ? e(m, 1) : e(g, -1));
			});
			var v = A(f, 2);
			kr(G(v), { name: "download" }), _(v), R((e, n, r) => {
				D(d, (q(t), I(() => q(t).label))), u(v, "title", e), u(v, "aria-label", n), v.disabled = r;
			}, [
				() => (M(Q), q(t), I(() => `${Q("download")} · ${q(t).label}`)),
				() => (M(Q), q(t), I(() => `${Q("download")} · ${q(t).label}`)),
				() => (M(L()), M(V()), M(Dn), q(i), q(o), q(t), I(() => L() || V() || !Dn(q(i), q(o), q(t).kind)))
			]), K("click", v, () => $.exportTrack(F(), q(t).kind)), E(e, c);
		});
		var s = A(n, 2), c = (e) => {
			var t = Wr(), n = U(t), i = H(n, !0), o = A(n, 2), s = (e) => {
				var t = Vr();
				u(t, "aria-valuemin", 0), u(t, "aria-valuemax", 100);
				let n;
				var i = G(t), a = H(i, !0), o = A(i, 2), s = G(o), c = H(s, !0);
				_(o), _(t), R((e) => {
					u(t, "id", `queue-subtitle-${F()}`), u(t, "aria-label", e), u(t, "aria-valuenow", (q(x), I(() => q(x).percent))), u(t, "title", q(j)), n = r(t, "", n, { "--queue-progress": (q(x), I(() => `${q(x).percent}%`)) }), D(a, q(j)), D(c, q(j));
				}, [() => (M(Q), q(j), I(() => `${Q("subtitles")} · ${q(j)}`))]), E(e, t);
			}, c = (e) => {
				{
					let t = a(() => `/item/${F()}/subtitle/`), n = a(() => L() ? !0 : void 0), r = a(() => L() ? -1 : void 0), i = a(() => (M(Q), q(j), I(() => `${Q("subtitles")} · ${q(j)}`)));
					ue(e, {
						get href() {
							return q(t);
						},
						class: "result-field queue-format",
						get disabled() {
							return q(n);
						},
						get tabindex() {
							return q(r);
						},
						get title() {
							return q(j);
						},
						get "aria-label"() {
							return q(i);
						},
						children: (e, t) => {
							var n = Ur(), r = H(n, !0);
							R(() => D(r, q(j))), E(e, n);
						},
						$$slots: { default: !0 }
					});
				}
			};
			J(o, (e) => {
				q(x), I(() => q(x).visible) ? e(s) : e(c, -1);
			});
			var l = A(o, 2);
			kr(G(l), { name: "download" }), _(l), R((e, t, n) => {
				D(i, e), u(l, "title", t), u(l, "aria-label", n), l.disabled = L() || V() || !q(k);
			}, [
				() => (M(Q), I(() => Q("subtitles"))),
				() => (M(Q), I(() => `${Q("download")} · ${Q("subtitles")}`)),
				() => (M(Q), I(() => `${Q("download")} · ${Q("subtitles")}`))
			]), K("click", l, () => $.exportTrack(F(), "subtitle")), E(e, t);
		};
		J(s, (e) => {
			q(o), q(f), I(() => q(o).contentKind === "video" && q(f).length) && e(c);
		});
		var l = A(s, 2), d = (e) => {
			var t = Gr(), n = U(t), r = H(n, !0), i = A(n, 2);
			{
				let e = a(() => `/item/${F()}/range/`), t = a(() => L() ? !0 : void 0), n = a(() => L() ? -1 : void 0), r = a(() => (M(Q), M(P()), I(() => `${Q("downloadRange")} · ${P().rangeSummary}`)));
				ue(i, {
					get href() {
						return q(e);
					},
					class: "result-field queue-format queue-range",
					get disabled() {
						return q(t);
					},
					get tabindex() {
						return q(n);
					},
					get title() {
						return M(P()), I(() => P().rangeSummary);
					},
					get "aria-label"() {
						return q(r);
					},
					children: (e, t) => {
						var n = Ur(), r = H(n, !0);
						R(() => D(r, (M(P()), I(() => P().rangeSummary)))), E(e, n);
					},
					$$slots: { default: !0 }
				});
			}
			R((e) => D(r, e), [() => (M(Q), I(() => Q("downloadRange")))]), E(e, t);
		};
		J(l, (e) => {
			M(P()), I(() => P().showRange) && e(d);
		});
		var g = A(l, 2), S = H(g, !0), O = A(g, 2), z = G(O), ee = (e) => {
			var t = Kr();
			u(t, "aria-valuemin", 0), u(t, "aria-valuemax", 100);
			let n;
			var i = G(t), a = H(i, !0), o = A(i, 2), s = G(o), c = H(s, !0);
			_(o), _(t), R((e) => {
				u(t, "id", `queue-file-${F()}`), u(t, "aria-label", e), u(t, "aria-valuenow", (q(C), I(() => q(C).percent))), u(t, "title", q(w)), n = r(t, "", n, { "--queue-progress": (q(C), I(() => `${q(C).percent}%`)) }), D(a, q(w)), D(c, q(w));
			}, [() => (M(Q), q(w), I(() => `${Q("fileName")} · ${q(w)}`))]), E(e, t);
		}, te = (e) => {
			var t = qr(), n = G(t), r = H(n, !0);
			_(t), R(() => {
				u(t, "id", `queue-file-${F()}`), u(t, "title", q(w)), D(r, q(w));
			}), E(e, t);
		}, ne = (e) => {
			var t = Jr();
			v(t), R(() => {
				u(t, "id", `queue-file-${F()}`), m(t, (q(o), I(() => q(o).fileName))), u(t, "placeholder", (q(i), I(() => q(i).title || ""))), t.disabled = L();
			}), K("input", t, (e) => $.setChoice(F(), { fileName: e.currentTarget.value })), E(e, t);
		};
		J(z, (e) => {
			M(L()), q(C), I(() => L() && q(C).visible) ? e(ee) : L() ? e(te, 1) : e(ne, -1);
		});
		var re = A(z, 2);
		T(re, 5, () => q(p), (e) => e, (e, t) => {
			var n = Yr(), r = H(n), i = {};
			R(() => {
				D(r, `.${q(t) ?? ""}`), i !== (i = q(t)) && (n.value = (n.__value = i) ?? "");
			}), E(e, n);
		}), _(re);
		var ie;
		b(re), _(O), Nr(A(O, 2), {
			get index() {
				return F();
			},
			get record() {
				return B();
			},
			get locked() {
				return L();
			}
		}), _(t), R((e, t) => {
			u(g, "for", `queue-file-${F()}`), D(S, e), u(re, "aria-label", t), re.disabled = L(), ie !== (ie = (q(o), I(() => q(o).outputFormat))) && (re.value = (re.__value = ie) ?? "", Se(re, ie));
		}, [() => (M(Q), I(() => Q("fileName"))), () => (M(Q), I(() => Q("output")))]), K("change", re, (e) => $.setChoice(F(), { outputFormat: e.currentTarget.value })), E(e, t);
	};
	J(te, (e) => {
		q(o), I(() => !q(o).contentKind) ? e(ne) : e(re, -1);
	}), E(e, ee), S();
}
ge([
	"click",
	"input",
	"change"
]);
// src/popup/gallery-item-view-model.js
function Qr(e, t, n, r, i) {
	let a = e.sourceScope === "timeline", o = vt(r), s = n?.state === "running" ? Q("downloading") : n?.state === "stopping" ? Q("stopping") : n?.state === "queued" ? Q("galleryQueueWaiting") : n?.state === "completed" ? Q("completed") : n?.state === "failed" ? Q("downloadFailed") : n?.state === "stopped" ? Q("downloadStopped") : Q("galleryQueueReady"), c = n?.galleryFeedback, l = Number.isInteger(c?.mediaCount) && c.mediaCount >= 0 ? c.mediaCount : null, u = Number.isInteger(c?.total) && c.total >= 0 ? c.total : !a && e.media?.length && l !== null && l <= e.media.length ? e.media.length : null, d = a ? ke(e, t) : null, f = c?.postCount, p = l === null ? "" : a || u === null ? Q("galleryMediaCount", { count: l }) : `${l}/${u}`;
	return a && Number.isInteger(f) && f >= 0 && (p = d.kind === "posts" && n?.state !== "completed" ? `${f}/${d.count}` : Q("galleryPostCount", { count: f })), {
		timeline: a,
		status: c?.date ? `${s} · ${c.date}` : s,
		range: d ? Te(d) : "",
		counter: p,
		modeLabel: Q(_t(r)),
		folder: c?.folder || i?.folder || Q(o ? "browserDownloadDestination" : "galleryFolderPending"),
		canDownload: !t.busy && !t.analysisRunning && !t.downloadRunning && (o || !!e.downloadUrl)
	};
}
// src/popup/components/GalleryQueueFields.svelte
var $r = y("<span class=\"field-value\"> </span><span class=\"gallery-counter svelte-jpcz87\"> </span>", 1), ei = y("<div class=\"result-field gallery-summary\"><span class=\"field-value\"> </span><span class=\"gallery-counter svelte-jpcz87\"> </span></div>"), ti = y("<span aria-hidden=\"true\"></span>"), ni = y("<button type=\"button\" class=\"gallery-action svelte-jpcz87\"><!></button>"), ri = y("<span class=\"field-value\"> </span>"), ii = y("<div class=\"result-fields gallery-fields svelte-jpcz87\"><span class=\"gallery-label svelte-jpcz87\"> </span> <!> <!> <span class=\"gallery-label svelte-jpcz87\"> </span> <div class=\"result-field gallery-summary\"><span class=\"field-value\"> </span></div> <button type=\"button\" class=\"gallery-action svelte-jpcz87\"><!></button> <span class=\"gallery-label svelte-jpcz87\"> </span> <!></div>");
function ai(e, n) {
	l(n, !1);
	let r = Z(), i = Z(), o = Y(n, "item", 8), s = Y(n, "index", 8), c = Y(n, "state", 8), d = Y(n, "task", 8), f = Y(n, "mode", 8), p = Y(n, "locked", 8), m = Y(n, "output", 8);
	W(() => (M(o()), M(c()), M(d()), M(f()), M(m())), () => {
		X(r, Qr(o(), c(), d(), f(), m()));
	}), W(() => M(d()), () => {
		X(i, d()?.state === "running" || d()?.state === "stopping");
	}), ve(), t();
	var h = ii(), g = G(h), v = H(g, !0), y = A(g, 2), b = (e) => {
		{
			let t = a(() => `/gallery/${s()}/range/`), n = a(() => (M(d()), q(r), I(() => d() ? `${q(r).status} · ${q(r).range}` : q(r).range)));
			ue(e, {
				class: "result-field gallery-summary",
				get href() {
					return q(t);
				},
				get title() {
					return q(n);
				},
				children: (e, t) => {
					var n = $r(), i = U(n), a = H(i, !0), o = A(i), s = H(o, !0);
					R(() => {
						D(a, (M(d()), q(r), I(() => d() ? `${q(r).status} · ${q(r).range}` : q(r).range))), D(s, (q(r), I(() => q(r).counter)));
					}), E(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	}, x = (e) => {
		var t = ei(), n = G(t), i = H(n, !0), a = A(n), o = H(a, !0);
		_(t), R(() => {
			u(t, "title", (M(d()), q(r), I(() => d() ? q(r).status : q(r).range || q(r).status))), D(i, (M(d()), q(r), I(() => d() ? q(r).status : q(r).range || q(r).status))), D(o, (q(r), I(() => q(r).counter)));
		}), E(e, t);
	};
	J(y, (e) => {
		q(r), M(p()), I(() => q(r).timeline && !p()) ? e(b) : e(x, -1);
	});
	var C = A(y, 2), w = (e) => {
		var t = ti();
		E(e, t);
	}, T = (e) => {
		var t = ni();
		kr(G(t), { name: "download" }), _(t), R((e, n) => {
			t.disabled = (q(r), I(() => !q(r).canDownload)), u(t, "title", e), u(t, "aria-label", n);
		}, [() => (M(Q), I(() => Q("download"))), () => (M(Q), I(() => Q("download")))]), K("click", t, () => $.downloadGalleryItem(s())), E(e, t);
	};
	J(C, (e) => {
		q(i) ? e(w) : e(T, -1);
	});
	var O = A(C, 2), k = H(O, !0), j = A(O, 2), N = G(j), P = H(N, !0);
	_(j);
	var F = A(j, 2);
	kr(G(F), { name: "arrow-right" }), _(F);
	var L = A(F, 2), z = H(L, !0), B = A(L, 2);
	{
		let e = a(() => `/gallery/${s()}/format/`), t = a(() => p() ? !0 : void 0), n = a(() => p() ? -1 : void 0);
		ue(B, {
			class: "result-field gallery-summary gallery-mode",
			get href() {
				return q(e);
			},
			get disabled() {
				return q(t);
			},
			get tabindex() {
				return q(n);
			},
			get title() {
				return q(r), I(() => q(r).modeLabel);
			},
			children: (e, t) => {
				var n = ri(), i = H(n, !0);
				R(() => D(i, (q(r), I(() => q(r).modeLabel)))), E(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	_(h), R((e, t, n, i, a) => {
		D(v, e), D(k, t), u(j, "title", (q(r), I(() => q(r).folder))), D(P, (q(r), I(() => q(r).folder))), F.disabled = !m() || p(), u(F, "title", n), u(F, "aria-label", i), D(z, a);
	}, [
		() => (M(Q), q(r), I(() => Q(q(r).timeline ? "downloadRange" : "galleryQueueStatus"))),
		() => (M(Q), I(() => Q("galleryQueueFolder"))),
		() => (M(Q), I(() => Q("outputOpenFolder"))),
		() => (M(Q), I(() => Q("outputOpenFolder"))),
		() => (M(Q), I(() => Q("galleryDownloadMode")))
	]), K("click", F, () => $.galleryOutputAction(s(), m())), E(e, h), S();
}
ge(["click"]);
// src/popup/components/ResultCard.svelte
var oi = y("<span class=\"result-title-icon\"><img class=\"site-icon\" alt=\"\"/></span>"), si = y("<span><!> <span class=\"result-title-text\"> </span></span>"), ci = y("<label class=\"result-select-toggle\"><input type=\"checkbox\"/> <!></label>"), li = y("<span class=\"cover-count\"> </span>"), ui = y("<span class=\"backend-label backend-gallery\">gallery-dl</span>"), di = y("<button type=\"button\"><!></button>"), fi = y("<span class=\"result-date\"> </span>"), pi = y("<!> <!> <div class=\"result-album-actions\"><button class=\"result-album-button\"><span> </span><!></button></div>", 1), mi = y("<div class=\"result-task queue-error svelte-imn4zi\" role=\"status\"> </div>"), hi = y("<!> <!>", 1), gi = y("<article><div class=\"result-cover svelte-imn4zi\"><div class=\"result-preview\"><!> <!> <!></div> <!></div> <div class=\"result-content svelte-imn4zi\"><div><!> <!></div> <!> <!></div></article>");
function _i(e, n) {
	l(n, !1);
	let r = Z(), i = Z(), o = Z(), s = Z(), c = Z(), d = Z(), p = Z(), m = Z(), h = Z(), g = Z(), y = Z(), b = Z(), x = Z(), C = Z(), T = Z(), O = Z(), k = Z(), j = Z(), N = (e, t = ae) => {
		var n = si();
		let r;
		var i = G(n), a = (e) => {
			var t = oi(), n = H(t);
			R(() => u(n, "src", (M(F()), I(() => F().sourceSiteIconUrl)))), E(e, t);
		};
		J(i, (e) => {
			t(), M(F()), I(() => t() && F().sourceSiteIconUrl) && e(a);
		});
		var o = A(i, 2), s = H(o, !0);
		_(n), R((e) => {
			r = w(n, 1, "result-title svelte-imn4zi", null, r, {
				"has-site-icon": e,
				"queue-title-pending": q(p) === "pending",
				"queue-title-completed": q(p) === "completed",
				"queue-title-failed": q(p) === "failed",
				"queue-title-ready": q(p) === "ready"
			}), u(o, "title", (q(c), q(k), I(() => q(c)?.label ? `${q(k)} · ${q(c).label}` : q(k)))), D(s, q(k));
		}, [() => t() && !!F().sourceSiteIconUrl]), E(e, n);
	}, P = Y(n, "result", 8), F = Y(n, "state", 8), L = Y(n, "count", 8);
	function z(e) {
		q(i) ? $.toggleGalleryGroup(P().index, e.currentTarget.checked) : $.toggleSelection(P().index, e.currentTarget.checked);
	}
	W(() => M(P()), () => {
		X(r, P().item);
	}), W(() => M(P()), () => {
		X(i, P().backend === "g");
	}), W(() => (q(i), M(F()), M(P()), or), () => {
		X(o, q(i) ? sr(F(), P()) : or(F(), P().index));
	}), W(() => (q(i), q(r), M(F())), () => {
		X(O, q(i) ? $.galleryModeForGroup(q(r), F()) : "");
	}), W(() => (q(i), M(F()), M(P()), q(O)), () => {
		X(s, q(i) ? er(F(), P().key, q(O)) : null);
	}), W(() => (q(i), M(F()), M(P()), q(s), $n), () => {
		X(c, q(i) ? tr(F(), P(), q(s)) : $n(F(), P().index, P().key));
	}), W(() => (q(i), M(F()), M(P())), () => {
		X(d, q(i) ? null : Yn(F(), P().index));
	}), W(() => q(c), () => {
		X(p, rr(q(c)));
	}), W(() => (q(i), M(F()), M(P())), () => {
		X(m, q(i) ? null : nr(F(), P().index));
	}), W(() => q(c), () => {
		X(h, q(c)?.state === "stopping");
	}), W(() => (q(c), q(h)), () => {
		X(g, q(c)?.state === "running" || q(h));
	}), W(() => (q(g), M(L())), () => {
		X(y, q(g) || L() > 1);
	}), W(() => (q(h), q(g)), () => {
		X(b, q(h) ? Q("stopping") : q(g) ? Q("stop") : Q("removeQueueItem"));
	}), W(() => (q(c), M(F())), () => {
		X(x, q(c)?.transport === "browser" ? F().browserDownloadTask : F().currentTask);
	}), W(() => (M(F()), q(h), q(c), q(x)), () => {
		X(C, F().busy || F().analysisRunning || q(h) || q(c)?.state === "queued" && q(x).state !== "running");
	}), W(() => (M(F()), M(P()), M(L())), () => {
		X(T, Bn(F(), P(), L()));
	}), W(() => (q(i), q(r), M(F())), () => {
		X(k, q(i) ? q(r).canonicalTitle || [F().sourceSiteName, q(r).creator && `@${q(r).creator.replace(/^@/, "")}`].filter(Boolean).join(" · ") || q(r).title : q(r).title || q(r).url);
	}), W(() => q(r), () => {
		X(j, String(q(r).date || "").replace("T", " ").replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, ""));
	}), ve(), t();
	var B = gi();
	let V;
	var ee = G(B), te = G(ee), ne = G(te);
	{
		let e = a(() => (q(r), I(() => [q(r).thumbnail].filter(Boolean))));
		vr(ne, {
			get sources() {
				return q(e);
			},
			get siteIcon() {
				return M(F()), I(() => F().sourceSiteIconUrl);
			}
		});
	}
	var re = A(ne, 2), ie = (e) => {
		var t = ci(), n = G(t);
		v(n);
		var r = A(n, 2), i = (e) => {
			kr(e, { name: "check" });
		};
		J(r, (e) => {
			q(T) && e(i);
		}), _(t), R(() => {
			u(n, "aria-label", q(k)), f(n, q(T)), n.disabled = q(o);
		}), K("change", n, z), E(e, t);
	};
	J(re, (e) => {
		L() > 1 && e(ie);
	});
	var oe = A(re, 2), se = (e) => {
		var t = li(), n = H(t, !0);
		R((e) => D(n, e), [() => (q(i), M(Q), q(r), M(Ir), I(() => q(i) ? Q("galleryMediaCount", { count: q(r).media.length }) : Ir(q(r).duration)))]), E(e, t);
	};
	J(oe, (e) => {
		q(i), q(r), I(() => q(i) || q(r).duration) && e(se);
	}), _(te);
	var ce = A(te, 2), le = (e) => {
		var t = ui();
		E(e, t);
	};
	J(ce, (e) => {
		q(i) && e(le);
	}), _(ee);
	var ue = A(ee, 2), de = G(ue);
	let fe;
	var pe = G(de);
	N(pe, () => q(i));
	var me = A(pe, 2), he = (e) => {
		var t = di();
		let n;
		var r = G(t);
		{
			let e = a(() => q(g) ? "stop" : "window-close");
			kr(r, { get name() {
				return q(e);
			} });
		}
		_(t), R(() => {
			n = w(t, 1, "queue-item-action svelte-imn4zi", null, n, { remove: !q(g) }), u(t, "title", q(b)), u(t, "aria-label", q(b)), t.disabled = q(C);
		}), K("click", t, () => $.queueItemAction(P().key)), E(e, t);
	};
	J(me, (e) => {
		q(y) && e(he);
	}), _(de);
	var ge = A(de, 2), _e = (e) => {
		var t = pi(), n = U(t), i = (e) => {
			var t = fi(), n = H(t, !0);
			R(() => D(n, q(j))), E(e, t);
		};
		J(n, (e) => {
			q(j) && !q(c) && e(i);
		});
		var a = A(n, 2);
		ai(a, {
			get item() {
				return q(r);
			},
			get index() {
				return M(P()), I(() => P().index);
			},
			get state() {
				return F();
			},
			get task() {
				return q(c);
			},
			get mode() {
				return q(O);
			},
			get locked() {
				return q(o);
			},
			get output() {
				return q(s);
			}
		});
		var l = A(a, 2), u = G(l), d = G(u), f = H(d, !0);
		kr(A(d), { name: "external" }), _(u), _(l), R((e) => {
			u.disabled = q(o), D(f, e);
		}, [() => (M(Q), I(() => Q("album")))]), K("click", u, () => $.openGalleryAlbum(P().index)), E(e, t);
	}, ye = (e) => {
		var t = hi(), n = U(t), r = (e) => {
			var t = mi(), n = H(t, !0);
			R(() => D(n, (q(c), I(() => q(c).label)))), E(e, t);
		};
		J(n, (e) => {
			q(c), I(() => q(c)?.state === "failed") && e(r);
		}), Zr(A(n, 2), {
			get model() {
				return q(d);
			},
			get index() {
				return M(P()), I(() => P().index);
			},
			get locked() {
				return q(o);
			},
			get task() {
				return q(c);
			},
			get outputRecord() {
				return q(m);
			},
			get exportLocked() {
				return M(F()), I(() => F().downloadRunning);
			}
		}), E(e, t);
	};
	J(ge, (e) => {
		q(i) ? e(_e) : q(d) && e(ye, 1);
	});
	var be = A(ge, 2), xe = (e) => {
		var t = mi(), n = H(t, !0);
		R(() => D(n, (q(c), I(() => q(c).label)))), E(e, t);
	};
	J(be, (e) => {
		q(i), q(c), I(() => q(i) && q(c)?.state === "failed") && e(xe);
	}), _(ue), _(B), R(() => {
		V = w(B, 1, "result-card svelte-imn4zi", null, V, { "video-queue-item": !q(i) }), u(B, "aria-label", `${q(i) ? "gallery-dl" : "yt-dlp"} · ${q(k)}`), fe = w(de, 1, "queue-title-row svelte-imn4zi", null, fe, { "with-action": q(y) });
	}), E(e, B), S();
}
ge(["change", "click"]);
// src/popup/components/AnalysisQueueCard.svelte
var vi = y("<article class=\"result-card analysis-queue-item svelte-7gxr0w\"><!> <div class=\"result-content\"><div class=\"pending-title svelte-7gxr0w\" role=\"status\"><!> <span> </span></div></div></article>");
function yi(e, n) {
	l(n, !1);
	let r = Z(), i = Z(), o = Y(n, "state", 8);
	W(() => M(o()), () => {
		X(r, o().sourcePageSnapshot);
	}), W(() => (q(r), M(o())), () => {
		X(i, q(r)?.title || o().sourcePageTitle || o().sourceSiteName);
	}), ve(), t();
	var s = vi(), c = G(s);
	{
		let e = a(() => (q(r), I(() => q(r)?.thumbnailCandidates?.length ? q(r).thumbnailCandidates : [q(r)?.thumbnailUrl])));
		vr(c, {
			get sources() {
				return q(e);
			},
			get siteIcon() {
				return M(o()), I(() => o().sourceSiteIconUrl);
			}
		});
	}
	var d = A(c, 2), f = G(d), p = G(f);
	ee(p, {});
	var m = A(p, 2), h = H(m, !0);
	_(f), _(d), _(s), R((e) => {
		u(f, "aria-label", e), D(h, q(i));
	}, [() => (M(Q), I(() => Q("analyzingPage")))]), E(e, s), S();
}
// ../assets/icons/PlayBoxOutline.svg?raw
var bi = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" role=\"img\" aria-label=\"PlayBoxOutline\"><path fill=\"currentColor\" d=\"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M10,8V16L15,12L10,8Z\"/></svg>\n", xi = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" aria-label=\"ImageMultipleOutline\">\n  <g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <rect x=\"6\" y=\"3\" width=\"15\" height=\"15\" rx=\"2\"/>\n    <path d=\"M3 7v12a2 2 0 0 0 2 2h12M7 16l4-5 3 3 2-2 4 4\"/>\n    <circle cx=\"16.5\" cy=\"7.5\" r=\"1\"/>\n  </g>\n</svg>\n", Si = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Multimedia\">\n  <path d=\"M9 13V5C9 3.9 9.9 3 11 3H20C21.1 3 22 3.9 22 5V11H18.57L17.29 9.26C17.23 9.17 17.11 9.17 17.05 9.26L15.06 12C15 12.06 14.88 12.07 14.82 12L13.39 10.25C13.33 10.18 13.22 10.18 13.16 10.25L11.05 12.91C10.97 13 11.04 13.15 11.16 13.15H17.5V15H11C9.89 15 9 14.11 9 13M6 22V21H4V22H2V2H4V3H6V2H8.39C7.54 2.74 7 3.8 7 5V13C7 15.21 8.79 17 11 17H15.7C14.67 17.83 14 19.08 14 20.5C14 21.03 14.11 21.53 14.28 22H6M4 7H6V5H4V7M4 11H6V9H4V11M4 15H6V13H4V15M6 19V17H4V19H6M23 13V15H21V20.5C21 21.88 19.88 23 18.5 23S16 21.88 16 20.5 17.12 18 18.5 18C18.86 18 19.19 18.07 19.5 18.21V13H23Z\" fill=\"currentColor\"/>\n</svg>\n";
// src/shared/source-capabilities.js
function Ci(e, t) {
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
var wi = y("<span role=\"img\"></span>"), Ti = y("<span class=\"source-capabilities\"></span>");
function Ei(e, n) {
	l(n, !1);
	let r = Z(), i = Y(n, "recognized", 8), a = Y(n, "detection", 8), o = {
		video: bi,
		playlist: Ce,
		gallery: xi,
		media: Si
	};
	W(() => (M(i()), M(a())), () => {
		X(r, Ci(i(), a()));
	}), ve(), t();
	var s = Ti();
	T(s, 5, () => q(r), d, (e, t) => {
		var n = wi();
		C(n, () => (q(t), I(() => o[q(t).name].replace(/<\?xml[^?]*\?>\s*/, ""))), !0), _(n), R(() => {
			w(n, 1, `source-capability capability-${q(t), I(() => q(t).kind) ?? ""}`), u(n, "aria-label", (q(t), I(() => q(t).kind === "gallery" ? "gallery-dl" : "yt-dlp")));
		}), E(e, n);
	}), _(s), E(e, s), S();
}
// src/popup/components/PlaylistScopeControls.svelte
var Di = y("<div class=\"home-action-grid playlist-scope-controls\"><!> <!></div>");
function Oi(e, n) {
	l(n, !1);
	let r = () => o($, "$controller", i), [i, u] = c(), d = Z(), f = Z();
	W(() => r(), () => {
		X(d, r());
	}), W(() => q(d), () => {
		X(f, q(d).busy || q(d).analysisRunning || q(d).downloadRunning);
	}), ve(), t();
	var p = O(), m = U(p), h = (e) => {
		var t = Di(), n = G(t);
		{
			let e = a(() => (q(d), I(() => q(d).playlistScope === "current"))), t = a(() => (q(d), I(() => q(d).playlistScope === "current")));
			se(n, {
				type: "button",
				href: !1,
				get disabled() {
					return q(f);
				},
				get active() {
					return q(e);
				},
				get "aria-pressed"() {
					return q(t);
				},
				onClick: () => $.setPlaylistScope("current"),
				children: (e, t) => {
					s();
					var n = z();
					R((e) => D(n, e), [() => (M(Q), I(() => Q("currentVideo")))]), E(e, n);
				},
				$$slots: { default: !0 }
			});
		}
		var r = A(n, 2);
		{
			let e = a(() => (q(d), I(() => q(d).playlistScope === "playlist"))), t = a(() => (q(d), I(() => q(d).playlistScope === "playlist")));
			se(r, {
				type: "button",
				href: !1,
				get disabled() {
					return q(f);
				},
				get active() {
					return q(e);
				},
				get "aria-pressed"() {
					return q(t);
				},
				onClick: () => $.setPlaylistScope("playlist"),
				children: (e, t) => {
					s();
					var n = z();
					R((e) => D(n, e), [() => (M(Q), I(() => Q("fullPlaylist")))]), E(e, n);
				},
				$$slots: { default: !0 }
			});
		}
		_(t), E(e, t);
	};
	J(m, (e) => {
		q(d), I(() => q(d).playlistSelectable) && e(h);
	}), E(e, p), S(), u();
}
// src/popup/pages/HomePage.svelte
var ki = y("<img class=\"site-icon\" alt=\"\"/>"), Ai = y("<span class=\"site-identity\"><!> <span class=\"site-name\"> </span></span>"), ji = y(" <span class=\"music-count\"> </span>", 1), Mi = y("<!> <!>", 1), Ni = y("<div class=\"home-action-grid home-source-action-grid\"><!> <!></div>"), Pi = y("<!> <!> <!>", 1), Fi = y("<div class=\"analysis-error-actions\"><span> </span> <!></div> <div> </div>", 1), Ii = y("<span class=\"result-date\"> </span>"), Li = y("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-heading\"><div class=\"source-card-title\"> </div> <!></div> <!></div></article>"), Ri = y("<div class=\"result-card-stack\"><!> <!></div>"), zi = y(" <!>", 1), Bi = y("<button type=\"button\" class=\"button button-small button-fill primary-action\"> </button>"), Vi = y("<div class=\"download-toolbar\"><!> <button class=\"download-location result-field\"> </button> <!></div>"), Hi = y("<!> <!> <!> <!> <!> <!> <!> <!> <!> <!>", 1);
function Ui(e, n) {
	l(n, !1);
	let r = () => o($, "$controller", f), [f, p] = c(), m = Z(), h = Z(), g = Z(), v = Z(), y = Z(), b = Z(), x = Z(), C = Z(), w = Z(""), k = Z([]), j = Z(!1), N = Z(!1);
	i(() => {
		let e = !0, t = !1, n = (e) => {
			X(k, e.tracks), X(j, !0);
		}, r = Ve((e) => {
			t = !0, n(e);
		});
		return We().then((r) => {
			e && !t && n(r);
		}).catch(() => {}), () => {
			e = !1, r();
		};
	});
	async function P() {
		X(w, "");
		try {
			await He("open");
		} catch {
			X(w, Q("musicOpenFailed"));
		}
	}
	async function L() {
		if (!q(v)) {
			X(N, !0), X(w, "");
			try {
				await He("append", { tracks: [{
					url: q(m).sourceUrl,
					title: q(x)?.title,
					artist: q(x)?.creator,
					thumbnail: q(x)?.thumbnailUrl,
					duration: q(x)?.mediaDurationSeconds
				}] });
			} catch {
				X(w, Q("musicOperationFailed"));
			} finally {
				X(N, !1);
			}
		}
	}
	async function B(e) {
		X(w, "");
		try {
			await Gn(q(m).sourceTabId, q(m).sourceUrl, e);
		} catch {
			X(w, Q("optionsOpenFailed"));
		}
	}
	W(() => r(), () => {
		X(m, r());
	}), W(() => q(m), () => {
		X(h, Ue(q(m).sourceUrl));
	}), W(() => (q(h), q(k), Ue), () => {
		X(g, !!(q(h) && q(k).some((e) => Ue(e.url) === q(h))));
	}), W(() => (q(j), q(h), q(N), q(g)), () => {
		X(v, !q(j) || !q(h) || q(N) || q(g));
	}), W(() => q(m), () => {
		X(y, zn(q(m)));
	}), W(() => q(m), () => {
		X(b, Un(q(m)));
	}), W(() => q(m), () => {
		X(x, q(m).sourcePageSnapshot);
	}), W(() => q(m), () => {
		X(C, we(q(m).analysisByBackend.g?.items || [], q(m).sourceUrl));
	}), ve(), t(), le(e, {
		name: "home",
		class: "home-page",
		children: (e, t) => {
			var n = Hi(), r = U(n);
			me(r, {
				class: "home-navbar",
				outline: !1,
				children: (e, t) => {
					var n = Pi(), r = U(n);
					F(r, {
						children: (e, t) => {
							var n = Ai(), r = G(n), i = (e) => {
								var t = ki();
								R(() => u(t, "src", (q(m), I(() => q(m).sourceSiteIconUrl)))), E(e, t);
							};
							J(r, (e) => {
								q(m), I(() => q(m).sourceSiteIconUrl) && e(i);
							});
							var a = A(r, 2), o = H(a, !0);
							_(n), R(() => D(o, (q(m), I(() => q(m).sourceSiteName || "yt-dlp-gui")))), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = A(r, 2);
					oe(i, {
						class: "home-navbar-actions",
						children: (e, t) => {
							var n = Mi(), r = U(n);
							se(r, {
								small: !0,
								onClick: P,
								children: (e, t) => {
									s();
									var n = ji(), r = U(n), i = A(r), a = H(i, !0);
									R((e) => {
										D(r, `${e ?? ""} `), D(a, (q(k), I(() => q(k).length)));
									}, [() => (M(Q), I(() => Q("musicTitle")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
							var i = A(r, 2);
							{
								let e = a(() => (q(m), I(() => q(m).busy || q(m).analysisRunning || q(m).downloadRunning)));
								se(i, {
									small: !0,
									onClick: B,
									get disabled() {
										return q(e);
									},
									children: (e, t) => {
										s();
										var n = z();
										R((e) => D(n, e), [() => (M(Q), I(() => Q("settings")))]), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}
							E(e, n);
						},
						$$slots: { default: !0 }
					});
					var o = A(i, 2);
					te(o, {
						class: "home-source-actions",
						inner: !1,
						children: (e, t) => {
							var n = Ni(), r = G(n), i = (e) => {
								{
									let t = a(() => q(v) ? -1 : 0);
									se(e, {
										type: "button",
										small: !0,
										outline: !0,
										get disabled() {
											return q(v);
										},
										get "aria-disabled"() {
											return q(v);
										},
										get tabindex() {
											return q(t);
										},
										onClick: L,
										children: (e, t) => {
											s();
											var n = z();
											R((e) => D(n, e), [() => (M(Q), q(g), I(() => Q(q(g) ? "musicAdded" : "musicAddToPlaylist")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							J(r, (e) => {
								q(m), I(() => !q(m).recognitionPending && q(m).recognized?.y && !q(m).recognized.y.approximate && q(m).recognized.y.working !== !1) && e(i);
							});
							var o = A(r, 2), c = (e) => {
								se(e, {
									small: !0,
									fill: !0,
									get disabled() {
										return q(m), I(() => q(m).busy);
									},
									onClick: () => $.stopAnalysis(),
									children: (e, t) => {
										s();
										var n = z();
										R((e) => D(n, e), [() => (M(Q), I(() => Q("stop")))]), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}, l = (e) => {
								{
									let t = a(() => (q(m), I(() => !q(m).preferencesLoaded || !q(m).recognized || q(m).recognitionPending || q(m).busy || q(m).downloadRunning)));
									se(e, {
										small: !0,
										fill: !0,
										get disabled() {
											return q(t);
										},
										onClick: () => $.analyze(),
										children: (e, t) => {
											s();
											var n = z();
											R((e) => D(n, e), [() => (M(Q), I(() => Q("analyze")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							J(o, (e) => {
								q(m), I(() => q(m).analysisRunning) ? e(c) : e(l, -1);
							}), _(n), E(e, n);
						},
						$$slots: { default: !0 }
					}), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = A(r, 2), o = (e) => {
				V(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						s();
						var n = z();
						R(() => D(n, q(w))), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			J(i, (e) => {
				q(w) && e(o);
			});
			var c = A(i, 2);
			T(c, 0, () => ["y", "g"], d, (e, t) => {
				let n = a(() => t === "y" ? "yt-dlp" : "gallery-dl"), r = a(() => (q(m), M(q(n)), I(() => q(m).unifiedAnalysis?.[q(n)]?.info?.reason === "dependencyMissing")));
				var i = O(), o = U(i), c = (e) => {
					V(e, {
						strong: !0,
						inset: !0,
						children: (e, i) => {
							var o = Fi(), c = U(o), l = G(c), u = H(l, !0), d = A(l, 2), f = (e) => {
								se(e, {
									small: !0,
									outline: !0,
									onClick: () => B("about"),
									children: (e, t) => {
										s();
										var n = z();
										R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedDependencyTools")))]), E(e, n);
									},
									$$slots: { default: !0 }
								});
							}, p = (e) => {
								{
									let n = a(() => (q(m), I(() => q(m).busy || q(m).analysisRunning || q(m).downloadRunning || q(m).recognitionPending)));
									se(e, {
										small: !0,
										outline: !0,
										get disabled() {
											return q(n);
										},
										onClick: () => $.retryAnalysis(t),
										children: (e, t) => {
											s();
											var n = z();
											R((e) => D(n, e), [() => (M(Q), I(() => Q("retryAnalysis")))]), E(e, n);
										},
										$$slots: { default: !0 }
									});
								}
							};
							J(d, (e) => {
								q(r) ? e(f) : e(p, -1);
							}), _(c);
							var h = A(c, 2), g = H(h, !0);
							R((e) => {
								D(u, q(n)), D(g, e);
							}, [() => (M(q(r)), M(Q), M(q(n)), q(m), I(() => q(r) ? Q("applicationDependencyMissing", { tool: q(n) }) : t === "g" && q(m).analysisByBackend.g?.items?.length ? Q("galleryAnalysisWarning", { message: q(m).analysisErrors[t] }) : q(m).analysisErrors[t]))]), E(e, o);
						},
						$$slots: { default: !0 }
					});
				};
				J(o, (e) => {
					q(m), I(() => q(m).analysisErrors[t]) && e(c);
				}), E(e, i);
			});
			var l = A(c, 2), f = (e) => {
				V(e, {
					inset: !0,
					role: "alert",
					children: (e, t) => {
						s();
						var n = z();
						R(() => D(n, (q(m), I(() => q(m).recognitionText)))), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			J(l, (e) => {
				q(m), I(() => !q(m).recognitionPending && !q(m).recognized) && e(f);
			});
			var p = A(l, 2), h = (e) => {
				var t = Li(), n = G(t);
				{
					let e = a(() => (q(x), I(() => q(x)?.thumbnailCandidates?.length ? q(x).thumbnailCandidates : [q(x)?.thumbnailUrl])));
					vr(n, {
						get sources() {
							return q(e);
						},
						get siteIcon() {
							return q(m), I(() => q(m).sourceSiteIconUrl);
						}
					});
				}
				var r = A(n, 2), i = G(r), o = G(i), s = H(o, !0);
				Ei(A(o, 2), {
					get recognized() {
						return q(m), I(() => q(m).recognized);
					},
					get detection() {
						return q(m), I(() => q(m).toolDetection);
					}
				}), _(i);
				var c = A(i, 2), l = (e) => {
					var t = Ii(), n = H(t, !0);
					R((e) => D(n, e), [() => (M(Jn), q(m), I(() => Jn(q(m))))]), E(e, t);
				}, u = be(() => (M(Jn), q(m), I(() => Jn(q(m)))));
				J(c, (e) => {
					q(u) && e(l);
				}), _(r), _(t), R(() => D(s, (q(x), q(m), I(() => q(x)?.title || q(m).sourceSiteName)))), E(e, t);
			};
			J(p, (e) => {
				q(y), q(m), q(x), I(() => !q(y).length && !q(m).analysisRunning && (q(m).recognized || q(x)?.title || q(x)?.thumbnailUrl || q(x)?.thumbnailCandidates?.length)) && e(h);
			});
			var S = A(p, 2), j = (e) => {
				Oi(e, {});
			};
			J(S, (e) => {
				q(m), I(() => q(m).recognized) && e(j);
			});
			var N = A(S, 2), ee = (e) => {
				V(e, {
					inset: !0,
					children: (e, t) => {
						{
							let t = a(() => (q(m), I(() => q(m).busy || q(m).analysisRunning)));
							se(e, {
								outline: !0,
								get disabled() {
									return q(t);
								},
								onClick: () => $.openGalleryAlbumAll(),
								children: (e, t) => {
									s();
									var n = z();
									R((e) => D(n, e), [() => (M(Q), I(() => Q("openAllPostsInNewTab")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					},
					$$slots: { default: !0 }
				});
			};
			J(N, (e) => {
				q(C), I(() => q(C).length > 1) && e(ee);
			});
			var ne = A(N, 2), re = (e) => {
				var t = Ri(), n = G(t);
				T(n, 1, () => q(y), (e) => e.key, (e, t) => {
					_i(e, {
						get result() {
							return q(t);
						},
						get state() {
							return q(m);
						},
						get count() {
							return q(y), I(() => q(y).length);
						}
					});
				});
				var r = A(n, 2), i = (e) => {
					yi(e, { get state() {
						return q(m);
					} });
				};
				J(r, (e) => {
					q(m), I(() => q(m).analysisRunning) && e(i);
				}), _(t), R(() => u(t, "aria-busy", (q(m), I(() => q(m).analysisRunning)))), E(e, t);
			};
			J(ne, (e) => {
				q(y), q(m), I(() => q(y).length || q(m).analysisRunning) && e(re);
			});
			var ie = A(ne, 2), ae = (e) => {
				V(e, {
					strong: !0,
					inset: !0,
					role: "status",
					children: (e, t) => {
						s();
						var n = zi(), r = U(n), i = A(r), a = (e) => {
							se(e, {
								get href() {
									return q(m), I(() => q(m).helpUrl);
								},
								target: "_blank",
								external: !0,
								children: (e, t) => {
									s();
									var n = z();
									R((e) => D(n, e), [() => (M(Q), I(() => Q("nativeHostGitHub")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						};
						J(i, (e) => {
							q(m), I(() => q(m).helpUrl) && e(a);
						}), R(() => D(r, `${q(m), I(() => q(m).messageText) ?? ""} `)), E(e, n);
					},
					$$slots: { default: !0 }
				});
			}, W = be(() => (q(m), I(() => q(m).messageText && (q(m).messageError || ![
				"running",
				"stopping",
				"completed"
			].includes(q(m).currentTask?.state)))));
			J(ie, (e) => {
				q(W) && e(ae);
			});
			var ce = A(ie, 2);
			fe(ce, {
				bottom: !0,
				class: "download-toolbar-shell",
				children: (e, t) => {
					var n = Vi(), r = G(n);
					{
						let e = a(() => (q(m), q(b), I(() => q(m).busy || q(m).analysisRunning || q(m).downloadRunning || q(b).browserOnly)));
						se(r, {
							small: !0,
							fill: !0,
							get disabled() {
								return q(e);
							},
							onClick: () => $.chooseDirectory(),
							children: (e, t) => {
								s();
								var n = z();
								R((e) => D(n, e), [() => (M(Q), I(() => Q("chooseFolder")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
					var i = A(r, 2), o = H(i, !0), c = A(i, 2), l = (e) => {
						{
							let t = a(() => (q(m), I(() => q(m).busy || q(m).currentTask?.state === "stopping")));
							se(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return q(t);
								},
								onClick: () => $.stopDownload(),
								children: (e, t) => {
									s();
									var n = z();
									R((e) => D(n, e), [() => (q(m), M(Q), I(() => q(m).currentTask?.state === "stopping" ? Q("stopping") : Q("stop")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					}, d = (e) => {
						var t = Bi(), n = H(t, !0);
						R((e) => {
							t.disabled = (q(b), I(() => q(b).disabled)), D(n, e);
						}, [() => (M(Q), I(() => Q("download")))]), K("click", t, () => $.downloadSelected()), E(e, t);
					};
					J(c, (e) => {
						q(m), I(() => q(m).downloadRunning) ? e(l) : e(d, -1);
					}), _(n), R((e, t) => {
						i.disabled = (q(m), q(b), I(() => q(m).busy || q(m).analysisRunning || q(m).downloadRunning || q(b).browserOnly || !q(m).outputDirectory)), u(i, "aria-label", e), D(o, t);
					}, [() => (M(Q), I(() => Q("openDownloadFolder"))), () => (q(b), M(Q), q(m), I(() => q(b).browserOnly ? Q("browserDownloadDestination") : q(m).outputDirectory || Q("downloadLocation")))]), K("click", i, () => $.openDirectory()), E(e, n);
				},
				$$slots: { default: !0 }
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), S(), p();
}
ge(["click"]);
// src/popup/pages/GalleryDetailPage.svelte
var Wi = y("<span class=\"format-choice-summary\"> </span>"), Gi = y("<!> <!>", 1), Ki = y("<article class=\"source-card\"><!> <div class=\"source-card-content\"><div class=\"source-card-title\"> </div><span class=\"result-date\"> </span></div></article> <!>", 1);
function qi(e, n) {
	l(n, !1);
	let r = () => o($, "$controller", i), [i, s] = c(), u = Z(), d = Z(), f = Z(), p = Z(), m = Z(), h = Y(n, "galleryIndex", 8);
	W(() => M(h()), () => {
		X(u, Number(h()));
	}), W(() => r(), () => {
		X(d, r());
	}), W(() => q(d), () => {
		X(f, we(q(d).analysisByBackend.g?.items || [], q(d).sourceUrl));
	}), W(() => (q(f), q(u)), () => {
		X(p, q(f)[q(u)]);
	}), W(() => (q(p), q(d)), () => {
		X(m, q(p) ? $.galleryModeForGroup(q(p), q(d)) : "browser-files");
	}), ve(), t(), le(e, {
		name: "gallery-detail",
		children: (e, t) => {
			var n = Gi(), r = U(n);
			{
				let e = a(() => (M(Q), I(() => Q("downloadContent"))));
				me(r, {
					get title() {
						return q(e);
					},
					backLink: !0
				});
			}
			var i = A(r, 2), o = (e) => {
				var t = Ki(), n = U(t), r = G(n);
				{
					let e = a(() => (q(p), I(() => [q(p).thumbnail].filter(Boolean))));
					vr(r, {
						get sources() {
							return q(e);
						},
						get siteIcon() {
							return q(d), I(() => q(d).sourceSiteIconUrl);
						}
					});
				}
				var i = A(r, 2), o = G(i), s = H(o, !0), c = A(o), l = H(c, !0);
				_(i), _(n);
				var f = A(n, 2);
				_e(f, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = Gi(), r = U(n), i = (e) => {
							{
								let t = (e) => {
									var t = Wi(), n = H(t, !0);
									R((e) => D(n, e), [() => (M(Te), M(ke), q(p), q(d), I(() => Te(ke(q(p), q(d)))))]), E(e, t);
								}, n = a(() => (M(Q), I(() => Q("downloadRange")))), r = a(() => `/gallery/${q(u)}/range/`), i = a(() => (q(d), I(() => q(d).busy || q(d).downloadRunning || q(d).analysisRunning)));
								L(e, {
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
						J(r, (e) => {
							q(p), I(() => q(p).sourceScope === "timeline") && e(i);
						});
						var o = A(r, 2);
						{
							let e = (e) => {
								var t = Wi(), n = H(t, !0);
								R((e) => D(n, e), [() => (M(Q), M(_t), q(m), I(() => Q(_t(q(m)))))]), E(e, t);
							}, t = a(() => (M(Q), I(() => Q("galleryDownloadMode")))), n = a(() => `/gallery/${q(u)}/format/`), r = a(() => (q(d), I(() => q(d).busy || q(d).downloadRunning || q(d).analysisRunning)));
							L(o, {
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
						E(e, n);
					},
					$$slots: { default: !0 }
				}), R((e) => {
					D(s, (q(p), I(() => q(p).title || q(p).sourcePageUrl))), D(l, e);
				}, [() => (q(p), M(Q), I(() => [q(p).date, Q("galleryMediaCount", { count: q(p).media.length })].filter(Boolean).join(" · ")))]), E(e, t);
			}, s = (e) => {
				_e(e, {
					strong: !0,
					dividers: !0,
					outline: !0,
					inset: !0,
					children: (e, t) => {
						{
							let t = a(() => (M(Q), I(() => Q("noFormats"))));
							L(e, { get title() {
								return q(t);
							} });
						}
					},
					$$slots: { default: !0 }
				});
			};
			J(i, (e) => {
				q(p) ? e(o) : e(s, -1);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), S(), s();
}
// src/popup/pages/GalleryFormatPage.svelte
var Ji = y("<span class=\"radio-cell\"><input type=\"radio\" tabindex=\"-1\" aria-hidden=\"true\"/></span> <span> </span>", 1), Yi = y("<div class=\"gallery-format-choices\" role=\"radiogroup\"></div>"), Xi = y("<!> <!>", 1);
function Zi(e, n) {
	l(n, !1);
	let r = () => o($, "$controller", i), [i, p] = c(), h = Z(), g = Z(), y = Z(), b = Z(), x = Y(n, "galleryIndex", 8);
	W(() => M(x()), () => {
		X(h, Number(x()));
	}), W(() => r(), () => {
		X(g, r());
	}), W(() => (q(g), q(h)), () => {
		X(y, we(q(g).analysisByBackend.g?.items || [], q(g).sourceUrl)[q(h)]);
	}), W(() => (q(y), q(g)), () => {
		X(b, q(y) ? $.galleryModeForGroup(q(y), q(g)) : "");
	}), ve(), t(), le(e, {
		name: "gallery-format",
		children: (e, t) => {
			var n = Xi(), r = U(n);
			{
				let e = a(() => (M(Q), I(() => Q("galleryDownloadMode"))));
				me(r, {
					get title() {
						return q(e);
					},
					backLink: !0
				});
			}
			var i = A(r, 2), o = (e) => {
				var t = Yi();
				T(t, 5, () => ht, d, (e, t) => {
					{
						let n = a(() => `gallery-format-row${q(b) === q(t) ? " selected" : ""}`), r = a(() => q(b) === q(t));
						ue(e, {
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
							onClick: () => $.setGalleryDownloadMode(q(t), q(y).key),
							children: (e, n) => {
								var r = Ji(), i = U(r), a = G(i);
								v(a), _(i);
								var o = A(i, 2), s = H(o, !0);
								R((e) => {
									u(a, "name", `gallery-format-${q(h)}`), m(a, q(t)), f(a, q(b) === q(t)), D(s, e);
								}, [() => (M(Q), M(_t), q(t), I(() => Q(_t(q(t)))))]), E(e, r);
							},
							$$slots: { default: !0 }
						});
					}
				}), _(t), R((e) => u(t, "aria-label", e), [() => (M(Q), I(() => Q("galleryDownloadMode")))]), E(e, t);
			}, c = (e) => {
				V(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						s();
						var n = z();
						R((e) => D(n, e), [() => (M(Q), I(() => Q("noFormats")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			J(i, (e) => {
				q(y) ? e(o) : e(c, -1);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), S(), p();
}
// src/popup/pages/GalleryRangePage.svelte
var Qi = y("<option> </option><option> </option><option> </option><option> </option>", 1), $i = y("<!> <!>", 1), ea = y("<div class=\"range-actions\"><!></div>"), ta = y("<!> <!> <!> <!>", 1);
function na(e, n) {
	l(n, !1);
	let r = () => o($, "$controller", i), [i, u] = c(), f = Z(), p = Z(), m = Z(), h = Z(), g = Y(n, "galleryIndex", 8), v = Z(!1), y = Z("posts"), b = Z(10), x = Z(7), C = Z("");
	function w(e) {
		try {
			return Ee(e), !0;
		} catch {
			return !1;
		}
	}
	W(() => r(), () => {
		X(f, r());
	}), W(() => (q(f), M(g())), () => {
		X(p, we(q(f).analysisByBackend.g?.items || [], q(f).sourceUrl)[Number(g())]);
	}), W(() => (q(p), q(v), q(f)), () => {
		if (q(p) && !q(v)) {
			let e = ke(q(p), q(f));
			X(y, e.kind), X(b, e.count || 10), X(x, e.days || 7), X(C, e.date || ""), X(v, !0);
		}
	}), W(() => (q(y), q(b), q(x), q(C)), () => {
		X(m, q(y) === "posts" ? {
			kind: q(y),
			count: Number(q(b))
		} : q(y) === "recent" ? {
			kind: q(y),
			days: Number(q(x))
		} : q(y) === "since" ? {
			kind: q(y),
			date: q(C)
		} : { kind: q(y) });
	}), W(() => q(m), () => {
		X(h, w(q(m)));
	}), ve(), t(), le(e, {
		name: "gallery-range",
		children: (e, t) => {
			var n = $i(), r = U(n);
			{
				let e = a(() => (M(Q), I(() => Q("downloadRange"))));
				me(r, {
					get title() {
						return q(e);
					},
					backLink: !0
				});
			}
			var i = A(r, 2), o = (e) => {
				var t = ta(), n = U(t);
				_e(n, {
					strong: !0,
					inset: !0,
					class: "option-list",
					children: (e, t) => {
						var n = $i(), r = U(n);
						{
							let e = a(() => (M(Q), I(() => Q("timelineRangeMethod"))));
							B(r, {
								get label() {
									return q(e);
								},
								type: "select",
								get value() {
									return q(y);
								},
								onChange: (e) => X(y, e.currentTarget.value),
								children: (e, t) => {
									var n = Qi(), r = U(n), i = H(r, !0);
									r.value = r.__value = "posts";
									var a = A(r), o = H(a, !0);
									a.value = a.__value = "recent";
									var s = A(a), c = H(s, !0);
									s.value = s.__value = "since";
									var l = A(s), u = H(l, !0);
									l.value = l.__value = "all", R((e, t, n, r) => {
										D(i, e), D(o, t), D(c, n), D(u, r);
									}, [
										() => (M(Q), I(() => Q("rangePosts"))),
										() => (M(Q), I(() => Q("rangeTime"))),
										() => (M(Q), I(() => Q("rangeSinceChoice"))),
										() => (M(Q), I(() => Q("rangeAll")))
									]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						var i = A(r, 2), o = (e) => {
							{
								let t = a(() => (M(Q), I(() => Q("rangeCount"))));
								B(e, {
									get label() {
										return q(t);
									},
									type: "number",
									min: "1",
									step: "1",
									get value() {
										return q(b);
									},
									onInput: (e) => X(b, e.currentTarget.value)
								});
							}
						}, s = (e) => {
							{
								let t = a(() => (M(Q), I(() => Q("rangeDays"))));
								B(e, {
									get label() {
										return q(t);
									},
									type: "number",
									min: "1",
									max: "36500",
									step: "1",
									get value() {
										return q(x);
									},
									onInput: (e) => X(x, e.currentTarget.value)
								});
							}
						}, c = (e) => {
							{
								let t = a(() => (M(Q), I(() => Q("rangeDate"))));
								B(e, {
									get label() {
										return q(t);
									},
									type: "date",
									get value() {
										return q(C);
									},
									onInput: (e) => X(C, e.currentTarget.value)
								});
							}
						};
						J(i, (e) => {
							q(y) === "posts" ? e(o) : q(y) === "recent" ? e(s, 1) : q(y) === "since" && e(c, 2);
						}), E(e, n);
					},
					$$slots: { default: !0 }
				});
				var r = A(n, 2), i = (e) => {
					V(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = O(), r = U(n);
							T(r, 0, () => [
								10,
								50,
								100
							], d, (e, t) => {
								{
									let n = a(() => (q(b), I(() => Number(q(b)) === t ? "button button-active" : "button button-outline")));
									ue(e, {
										get class() {
											return q(n);
										},
										onClick: () => X(b, t),
										children: (e, n) => {
											s();
											var r = z();
											R((e) => D(r, e), [() => (M(Q), I(() => Q("rangeLatest", { count: t })))]), E(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), E(e, n);
						},
						$$slots: { default: !0 }
					});
				}, o = (e) => {
					V(e, {
						inset: !0,
						class: "range-actions range-presets",
						children: (e, t) => {
							var n = O(), r = U(n);
							T(r, 0, () => [
								1,
								7,
								30
							], d, (e, t) => {
								{
									let n = a(() => (q(x), I(() => Number(q(x)) === t ? "button button-active" : "button button-outline")));
									ue(e, {
										get class() {
											return q(n);
										},
										onClick: () => X(x, t),
										children: (e, n) => {
											s();
											var r = z();
											R((e) => D(r, e), [() => (M(Q), I(() => Q("rangeRecentDays", { days: t })))]), E(e, r);
										},
										$$slots: { default: !0 }
									});
								}
							}), E(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				J(r, (e) => {
					q(y) === "posts" ? e(i) : q(y) === "recent" && e(o, 1);
				});
				var c = A(r, 2), l = (e) => {
					V(e, {
						class: "range-error",
						children: (e, t) => {
							s();
							var n = z();
							R((e) => D(n, e), [() => (M(Q), I(() => Q("rangeInvalid")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				J(c, (e) => {
					q(h) || e(l);
				});
				var u = A(c, 2);
				fe(u, {
					bottom: !0,
					class: "range-toolbar",
					children: (e, t) => {
						var n = ea(), r = G(n);
						{
							let e = a(() => !q(h) || void 0);
							ue(r, {
								back: !0,
								href: "#",
								class: "button button-fill",
								get disabled() {
									return q(e);
								},
								onClick: () => q(h) && $.setGalleryRange(q(p).key, q(m)),
								children: (e, t) => {
									s();
									var n = z();
									R((e) => D(n, e), [() => (M(Q), I(() => Q("confirm")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
						_(n), E(e, n);
					},
					$$slots: { default: !0 }
				}), E(e, t);
			};
			J(i, (e) => {
				q(p), I(() => q(p)?.sourceScope === "timeline") && e(o);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), S(), u();
}
// src/popup/format-picker-display.js
function ra(e, t) {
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
function ia(e) {
	return e.fps != null && Number.isFinite(Number(e.fps)) ? `${Number(e.fps)}fps` : "";
}
function aa(e) {
	return e.sampleRate != null && Number.isInteger(Number(e.sampleRate)) ? `${Number(e.sampleRate)}Hz` : "Unknow";
}
function oa(e) {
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
function sa(e) {
	let t = String(e || "").match(/^(\d+)x(\d+)$/);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function ca(e) {
	let [t, n] = oa(e).split(" ");
	return Math.trunc(Number(t || 0) * 1024 ** Math.max(0, [
		"B",
		"KB",
		"MB",
		"GB",
		"TB"
	].indexOf(n)));
}
function la(e, t, n, r) {
	let i = new Set(t), a = (e?.formats || []).filter((e) => i.has(e)), o = (e) => oa(e) !== "";
	return r === "filter" && a.some(o) && (a = a.filter(o)), n ? a : a.sort((e, t) => sa(t.resolution) - sa(e.resolution) || ca(t) - ca(e) || (String(e.id) < String(t.id) ? -1 : +(String(e.id) > String(t.id))));
}
function ua(e, t) {
	return (t ? [
		String(e.language || "").trim(),
		aa(e),
		ra(e, !0),
		oa(e)
	] : [
		e.resolution,
		e.dynamicRange,
		ia(e),
		ra(e, !1),
		oa(e)
	]).map((e) => e || "—");
}
// src/popup/format-picker-filters.js
function da(e) {
	let t = e.replace(/[^0-9]/g, "");
	return t ? Number(t) : NaN;
}
function fa(e) {
	let t = e.split("x");
	return t.length === 2 && t.every((e) => /^\d+$/.test(e.trim())) ? Number(t[0]) * Number(t[1]) : NaN;
}
var pa = {
	resolution: {
		label: "resolution",
		value: (e) => e.resolution,
		number: fa
	},
	fps: {
		label: "fps",
		value: ia,
		number: da
	},
	videoCodec: {
		label: "codec",
		value: (e) => ra(e, !1)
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
		value: aa,
		number: da
	},
	audioCodec: {
		label: "codec",
		value: (e) => ra(e, !0)
	}
}, ma = {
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
function ha(e, t) {
	return pa[t].value(e) || "";
}
function ga(e, t) {
	return e ? Object.fromEntries(t.map((t) => [t, ha(e, t)])) : {};
}
function _a(e, t, n) {
	return Object.entries(t).every(([t, r]) => t === n || !r || ha(e, t) === r);
}
function va(e, t, n) {
	return t.map((t) => {
		let { label: r } = pa[t], i = [...new Set(e.map((e) => ha(e, t)).filter(Boolean))], a = new Set(e.filter((e) => _a(e, n, t)).map((e) => ha(e, t)));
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
function ya(e, t, n) {
	if (!t) return;
	if (n === "table") return e.find((e) => String(e.id) === t.id);
	let r = e.filter((e) => _a(e, t.filters));
	return r.length === 1 ? r[0] : r.find((e) => String(e.id) === t.id);
}
function ba(e, t) {
	return {
		id: e ? String(e.id) : "",
		filters: ga(e, t)
	};
}
function xa(e, t, n, r) {
	return t.reduce((t, i) => {
		let a = r[i], o = ha(e, i);
		if (i === n || !a) return t;
		if (a === o) return t + 1e4;
		let s = pa[i].number, c = s ? Math.abs(s(a) - s(o)) : NaN;
		return t + (Number.isFinite(c) ? 5e3 - c : 0);
	}, 0);
}
function Sa(e, t, n, r, i) {
	let a = n[r] === i, o = {
		...n,
		[r]: a ? "" : i
	}, s = e.filter((e) => _a(e, o));
	if (s.length || a) return !a && s.length === 1 ? ba(s[0], t) : {
		filters: o,
		id: s[0] ? String(s[0].id) : ""
	};
	let c, l = -1e400;
	for (let a of e) {
		if (ha(a, r) !== i) continue;
		let e = xa(a, t, r, n);
		e >= l && (c = a, l = e);
	}
	return c ? ba(c, t) : {
		filters: { [r]: i },
		id: ""
	};
}
// src/popup/components/FormatFilters.svelte
var Ca = y("<button type=\"button\"> </button>"), wa = y("<section class=\"svelte-19xgdn9\"><div class=\"filter-label svelte-19xgdn9\"> </div> <!></section>"), Ta = y("<span aria-hidden=\"true\"></span>"), Ea = y("<div class=\"filter-columns svelte-19xgdn9\"><!> <!></div>");
function Da(e, n) {
	l(n, !1);
	let i = Z(), o = Z(), s = Y(n, "formats", 8), c = Y(n, "keys", 8), d = Y(n, "filters", 8), f = Y(n, "locked", 8, !1), p = Y(n, "onPick", 8);
	W(() => (M(s()), M(c()), M(d())), () => {
		X(i, va(s(), c(), d()));
	}), W(() => q(i), () => {
		X(o, q(i).slice(0, -1).flatMap((e, t) => {
			let n = q(i)[t + 1], r = e.values.findIndex((t) => t.value === e.selected), a = n.values.findIndex((e) => e.value === n.selected);
			return r < 0 || a < 0 ? [] : [{
				from: e.key,
				to: n.key,
				rises: r > a
			}];
		}));
	}), ve(), t();
	var m = Ea(), h = G(m);
	T(h, 1, () => q(i), (e) => e.key, (e, t) => {
		var n = wa(), i = G(n), o = H(i, !0), s = A(i, 2);
		T(s, 1, () => (q(t), I(() => q(t).values)), (e) => e.value, (e, n) => {
			let i = a(() => (q(t), q(n), I(() => q(t).selected === q(n).value)));
			var o = Ca();
			let s, c;
			var l = H(o, !0);
			R(() => {
				s = w(o, 1, "button svelte-19xgdn9", null, s, {
					"button-active": q(i),
					incompatible: !q(n).compatible
				}), u(o, "aria-pressed", q(i)), o.disabled = f(), c = r(o, "", c, { "anchor-name": (M(q(i)), q(t), I(() => q(i) ? `--format-${q(t).key}` : "none")) }), D(l, (q(n), I(() => q(n).text)));
			}), K("click", o, () => p()(q(t).key, q(n).value)), E(e, o);
		}), _(n), R((e) => {
			u(n, "aria-labelledby", (q(t), I(() => `format-stage-${q(t).key}`))), u(i, "id", (q(t), I(() => `format-stage-${q(t).key}`))), D(o, e);
		}, [() => (M(Q), q(t), I(() => Q(q(t).label)))]), E(e, n);
	});
	var g = A(h, 2);
	T(g, 1, () => q(o), ({ from: e, to: t, rises: n }) => e, (e, t) => {
		let n = () => q(t).from, i = () => q(t).to, a = () => q(t).rises;
		var o = Ta();
		let s, c;
		R(() => {
			s = w(o, 1, "connector svelte-19xgdn9", null, s, { rises: a() }), c = r(o, "", c, {
				"--from": `--format-${n()}`,
				"--to": `--format-${i()}`
			});
		}), E(e, o);
	}), _(m), E(e, m), S();
}
ge(["click"]);
// src/popup/pages/FormatPage.svelte
var Oa = y("<div class=\"format-view-modes svelte-s2plk5\"><button type=\"button\"> </button> <button type=\"button\"> </button></div> <span class=\"format-candidate-size svelte-s2plk5\" role=\"status\"> </span> <button type=\"button\" class=\"button format-dialog-action\"> </button>", 1), ka = y("<span> </span>"), Aa = y("<div class=\"format-picker-actions svelte-s2plk5\" role=\"group\"><!> <!></div>"), ja = y("<span> </span> <span> </span> <span> </span> <span> </span>", 1), Ma = y("<span> </span> <span> </span> <span> </span> <span> </span> <span> </span>", 1), Na = y("<span class=\"format-cell svelte-s2plk5\"> </span>"), Pa = y("<button type=\"button\"><span class=\"muxed-marker svelte-s2plk5\"><!></span> <!></button>"), Fa = y("<div class=\"format-table-scroll svelte-s2plk5\"><div role=\"group\"><div class=\"format-header svelte-s2plk5\"><span aria-hidden=\"true\"></span> <!></div> <!></div></div>"), Ia = y("<!> <!>", 1);
function La(e, n) {
	l(n, !1);
	let r = () => o($, "$controller", f), [f, p] = c(), m = Z(), h = Z(), g = Z(), v = Z(), y = Z(), b = Z(), x = Z(), C = Z(), O = Z(), k = Z(), j = Z(), N = Z(), P = Z(), F = Z(), L = Y(n, "itemIndex", 8), B = Y(n, "formatKind", 8), ee = "formatPickerViewMode", te = Z("filter"), ne = !1, re = Z(null), ie = Z(null);
	i(() => {
		chrome.storage.local.get(ee).then((e) => {
			!ne && e[ee] === "table" && X(te, "table");
		}).catch(console.warn);
	});
	function ae(e) {
		e !== q(te) && q(P) && (q(k) && X(ie, ba(q(k), q(g))), ne = !0, X(te, e), chrome.storage.local.set({ [ee]: e }).catch(console.warn));
	}
	function oe(e, t) {
		q(P) && X(ie, Sa(q(x), q(g), q(ie).filters, e, t));
	}
	function se(e) {
		q(P) && X(ie, ba(e, q(g)));
	}
	function ce(e) {
		q(P) && e && q(x).some((t) => String(t.id) === String(e.id)) && ($.setChoice(q(m), { [q(h) ? "audioFormat" : "videoFormat"]: String(e.id) }), xe((e) => e.views.main?.router.back()));
	}
	W(() => M(L()), () => {
		X(m, Number(L()));
	}), W(() => M(B()), () => {
		X(h, B() === "audio");
	}), W(() => q(h), () => {
		X(g, ma[q(h) ? "audio" : "video"]);
	}), W(() => r(), () => {
		X(v, r());
	}), W(() => (q(v), q(m)), () => {
		X(y, Yn(q(v), q(m)));
	}), W(() => (q(v), q(m)), () => {
		X(b, or(q(v), q(m)));
	}), W(() => (q(y), q(h), q(v)), () => {
		X(x, q(y) ? la(q(y).item, q(h) ? q(y).audioFormats : q(y).videoFormats, q(h), q(v).analysis?.unknownFilesizeFormatPolicy) : []);
	}), W(() => (q(y), q(h)), () => {
		X(C, q(y) ? String(q(h) ? q(y).choice.audioFormatId : q(y).choice.videoFormatId) : "");
	}), W(() => (q(y), q(v), q(m), M(B()), Nn), () => {
		X(O, q(y) ? JSON.stringify([
			q(v).sourceTabId,
			q(v).sourceUrl,
			q(v).unifiedAnalysis?.request?.startedAt,
			q(m),
			B(),
			Nn(q(y).item)
		]) : null);
	}), W(() => (q(O), q(re), q(ie), q(x), q(C), q(g)), () => {
		(q(O) !== q(re) || !q(ie) && q(x).length) && (X(re, q(O)), X(ie, q(O) && q(x).length ? ba(q(x).find((e) => String(e.id) === q(C)), q(g)) : null));
	}), W(() => (q(x), q(ie), q(te)), () => {
		X(k, ya(q(x), q(ie), q(te)));
	}), W(() => q(k), () => {
		X(j, oa(q(k)));
	}), W(() => q(h), () => {
		X(N, Q(q(h) ? "audioFormat" : "videoFormat"));
	}), W(() => (q(y), q(ie), q(O), q(re), q(b)), () => {
		X(P, !!(q(y) && q(ie) && q(O) === q(re) && !q(b)));
	}), W(() => (q(P), q(k)), () => {
		X(F, q(P) && !!q(k));
	}), ve(), t(), le(e, {
		name: "format-grid",
		children: (e, t) => {
			var n = Ia(), r = U(n);
			me(r, {
				children: (e, t) => {
					var n = Aa(), r = G(n);
					ue(r, {
						href: "#",
						back: !0,
						noLinkClass: !0,
						class: "button format-dialog-action",
						children: (e, t) => {
							s();
							var n = z();
							R((e) => D(n, e), [() => (M(Q), I(() => Q("back")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = A(r, 2), a = (e) => {
						var t = Oa(), n = U(t), r = G(n);
						let i;
						var a = H(r, !0), o = A(r, 2);
						let s;
						var c = H(o, !0);
						_(n);
						var l = A(n, 2), d = H(l), f = A(l, 2), p = H(f, !0);
						R((e, t, n, l) => {
							i = w(r, 1, "button svelte-s2plk5", null, i, { "button-active": q(te) === "filter" }), u(r, "aria-pressed", q(te) === "filter"), r.disabled = !q(P), D(a, e), s = w(o, 1, "button svelte-s2plk5", null, s, { "button-active": q(te) === "table" }), u(o, "aria-pressed", q(te) === "table"), o.disabled = !q(P), D(c, t), D(d, `${n ?? ""} ${(q(j) || "—") ?? ""}`), f.disabled = !q(F), D(p, l);
						}, [
							() => (M(Q), I(() => Q("formatPickerFilter"))),
							() => (M(Q), I(() => Q("formatPickerTable"))),
							() => (M(Q), I(() => Q("size"))),
							() => (M(Q), I(() => Q("confirm")))
						]), K("click", r, () => ae("filter")), K("click", o, () => ae("table")), K("click", f, () => ce(q(k))), E(e, t);
					}, o = (e) => {
						var t = ka(), n = H(t, !0);
						R(() => D(n, q(N))), E(e, t);
					};
					J(i, (e) => {
						q(x), I(() => q(x).length) ? e(a) : e(o, -1);
					}), _(n), R(() => u(n, "aria-label", q(N))), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var i = A(r, 2), o = (e) => {
				{
					let t = a(() => !q(P));
					Da(e, {
						get formats() {
							return q(x);
						},
						get keys() {
							return q(g);
						},
						get filters() {
							return q(ie), I(() => q(ie).filters);
						},
						get locked() {
							return q(t);
						},
						onPick: oe
					});
				}
			}, c = (e) => {
				var t = Fa(), n = G(t);
				let r;
				var i = G(n), o = A(G(i), 2), s = (e) => {
					var t = ja(), n = U(t), r = H(n, !0), i = A(n, 2), a = H(i, !0), o = A(i, 2), s = H(o, !0), c = A(o, 2), l = H(c, !0);
					R((e, t, n, i) => {
						D(r, e), D(a, t), D(s, n), D(l, i);
					}, [
						() => (M(Q), I(() => Q("language"))),
						() => (M(Q), I(() => Q("sampleRate"))),
						() => (M(Q), I(() => Q("codec"))),
						() => (M(Q), I(() => Q("size")))
					]), E(e, t);
				}, c = (e) => {
					var t = Ma(), n = U(t), r = H(n, !0), i = A(n, 2), a = H(i, !0), o = A(i, 2), s = H(o, !0), c = A(o, 2), l = H(c, !0), u = A(c, 2), d = H(u, !0);
					R((e, t, n, i, o) => {
						D(r, e), D(a, t), D(s, n), D(l, i), D(d, o);
					}, [
						() => (M(Q), I(() => Q("resolution"))),
						() => (M(Q), I(() => Q("formatDynamicRange"))),
						() => (M(Q), I(() => Q("fps"))),
						() => (M(Q), I(() => Q("codec"))),
						() => (M(Q), I(() => Q("size")))
					]), E(e, t);
				};
				J(o, (e) => {
					q(h) ? e(s) : e(c, -1);
				}), _(i);
				var l = A(i, 2);
				T(l, 1, () => q(x), d, (e, t) => {
					let n = a(() => (q(t), q(k), I(() => String(q(t).id) === String(q(k)?.id))));
					var r = Pa();
					let i;
					var o = G(r), s = G(o), c = (e) => {
						kr(e, { name: "link-variant" });
					};
					J(s, (e) => {
						q(t), I(() => q(t).kind === "muxed") && e(c);
					}), _(o);
					var l = A(o, 2);
					T(l, 1, () => (M(ua), q(t), q(h), I(() => ua(q(t), q(h)))), d, (e, t) => {
						var n = Na(), r = H(n, !0);
						R(() => {
							u(n, "title", q(t)), D(r, q(t));
						}), E(e, n);
					}), _(r), R(() => {
						i = w(r, 1, "format-row svelte-s2plk5", null, i, { selected: q(n) }), u(r, "aria-pressed", q(n)), r.disabled = !q(P);
					}), K("click", r, () => se(q(t))), K("dblclick", r, () => ce(q(t))), E(e, r);
				}), _(n), _(t), R(() => {
					r = w(n, 1, "format-grid svelte-s2plk5", null, r, {
						"audio-grid": q(h),
						"video-grid": !q(h)
					}), u(n, "aria-label", q(N));
				}), E(e, t);
			}, l = (e) => {
				V(e, {
					strong: !0,
					inset: !0,
					children: (e, t) => {
						s();
						var n = z();
						R((e) => D(n, e), [() => (M(Q), I(() => Q("noFormats")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			};
			J(i, (e) => {
				q(x), q(ie), q(te), I(() => q(x).length && q(ie) && q(te) === "filter") ? e(o) : (q(x), q(ie), I(() => q(x).length && q(ie)) ? e(c, 1) : e(l, -1));
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), S(), p();
}
ge(["click", "dblclick"]);
// src/popup/pages/DownloadRangePage.svelte
var Ra = y("<div class=\"range-header svelte-1naa3yb\"><!> <div class=\"range-tabs svelte-1naa3yb\"><button type=\"button\"> </button> <button type=\"button\"> </button></div> <button type=\"button\" class=\"button\"> </button></div>"), za = y("<div class=\"range-error\"> </div>"), Ba = y("<label><input type=\"checkbox\" class=\"svelte-1naa3yb\"/> <span class=\"svelte-1naa3yb\"> </span></label>"), Va = y("<div class=\"range-list svelte-1naa3yb\"></div>"), Ha = y("<p> </p>"), Ua = y("<span class=\"timeline-span chapter-span svelte-1naa3yb\"></span>"), Wa = y("<span class=\"timeline-span saved-span svelte-1naa3yb\"></span>"), Ga = y("<span class=\"timeline-span pending-span svelte-1naa3yb\"></span>"), Ka = y("<span class=\"marker svelte-1naa3yb\"></span>"), qa = y("<button type=\"button\" class=\"chapter-marker svelte-1naa3yb\"> </button>"), Ja = y("<div class=\"saved-row svelte-1naa3yb\"><button type=\"button\" class=\"button\">×</button><span> </span></div>"), Ya = y("<div class=\"timeline svelte-1naa3yb\"><div class=\"timeline-track svelte-1naa3yb\"><!> <!> <!> <!> <!></div> <input type=\"range\" min=\"0\" step=\"1\" class=\"svelte-1naa3yb\"/> <div class=\"timeline-chapters svelte-1naa3yb\"></div></div> <div class=\"timeline-times svelte-1naa3yb\"><span> </span><span> </span><span> </span></div> <div class=\"range-buttons svelte-1naa3yb\"><button type=\"button\" class=\"button svelte-1naa3yb\"> </button> <button type=\"button\" class=\"button svelte-1naa3yb\"> </button> <button type=\"button\" class=\"button svelte-1naa3yb\"> </button></div> <div class=\"range-list svelte-1naa3yb\"></div>", 1), Xa = y("<div class=\"range-body svelte-1naa3yb\"><div class=\"range-summary svelte-1naa3yb\"><span class=\"svelte-1naa3yb\"> </span><button type=\"button\" class=\"button svelte-1naa3yb\"> </button></div> <!> <!></div>"), Za = y("<!> <!>", 1);
function Qa(e, n) {
	l(n, !1);
	let i = () => o($, "$controller", a), [a, p] = c(), g = Z(), y = Z(), b = Z(), x = Z(), C = Z(), k = Z(), j = Z(), N = Z(), P = Z(), F = Z(), L = Z(), B = Z(), V = Z(), ee = Z(), te = Z(), ne = Y(n, "itemIndex", 8), re = Z(null), ie = Z("time"), ae = Z([]), oe = Z([]), se = Z(0), ce = Z(null), de = Z(null), fe = Z(0);
	function pe(e) {
		q(N) && X(ae, q(ae).includes(e) ? q(ae).filter((t) => t !== e) : [...q(ae), e].sort((e, t) => e - t));
	}
	function he() {
		q(N) && (X(ae, []), X(oe, []), X(ce, X(de, null)));
	}
	function ge() {
		q(N) && (X(ce, q(se)), q(de) !== null && q(de) <= q(ce) && X(de, null));
	}
	function _e() {
		q(N) && q(te) && (X(oe, Mt(q(b).item, { customTimeRanges: [...q(oe), {
			startMillis: q(ce),
			endMillis: q(de)
		}] })), X(se, q(de)), X(ce, X(de, null)));
	}
	function ye() {
		q(V) && ($.setChoice(q(g), {
			chapterIndices: q(ae),
			customTimeRanges: q(oe),
			rangeStartSeconds: null,
			rangeEndSeconds: null
		}), xe((e) => e.views.main?.router.back()));
	}
	function be(e, t) {
		return `${100 * Math.min(t, Math.max(0, e)) / t}%`;
	}
	W(() => M(ne()), () => {
		X(g, Number(ne()));
	}), W(() => i(), () => {
		X(y, i());
	}), W(() => (q(y), q(g)), () => {
		X(b, Yn(q(y), q(g)));
	}), W(() => q(b), () => {
		X(x, q(b)?.item.chapters || []);
	}), W(() => q(b), () => {
		X(C, jt(q(b)?.item));
	}), W(() => (q(b), q(y), q(g), Nn), () => {
		X(k, q(b) ? JSON.stringify([
			q(y).sourceTabId,
			q(y).sourceUrl,
			q(y).unifiedAnalysis?.request?.startedAt,
			q(g),
			Nn(q(b).item)
		]) : null);
	}), W(() => (q(k), q(re), q(x), q(b), q(oe)), () => {
		q(k) !== q(re) && (X(re, q(k)), X(ie, q(x).length ? "chapters" : "time"), X(ae, q(b)?.chapterIndices.slice() || []), X(oe, q(b)?.customTimeRanges.slice() || []), X(se, q(oe)[0]?.startMillis || 0), X(ce, X(de, null)));
	}), W(() => (q(y), q(g)), () => {
		X(j, or(q(y), q(g)));
	}), W(() => (q(b), q(k), q(re), q(j)), () => {
		X(N, !(!q(b)?.choice.contentKind || q(k) !== q(re) || q(j)));
	}), W(() => (q(ae), q(oe)), () => {
		X(P, {
			chapterIndices: q(ae),
			customTimeRanges: q(oe)
		});
	}), W(() => (q(b), q(P)), () => {
		X(F, q(b) ? Pt(q(b).item, q(P)) : []);
	}), W(() => (q(b), q(P)), () => {
		X(L, q(b) ? Ft(q(b).item, q(P)) : "");
	}), W(() => (q(b), q(P)), () => {
		X(B, q(b) ? Et(q(b).item, q(P)) : []);
	}), W(() => (q(N), q(F)), () => {
		X(V, q(N) && q(F).length <= 300);
	}), W(() => (q(ce), q(se)), () => {
		X(ee, q(ce) !== null && q(se) > q(ce));
	}), W(() => (q(ce), q(de)), () => {
		X(te, q(ce) !== null && q(de) !== null && q(de) > q(ce));
	}), ve(), t(), le(e, {
		name: "download-range",
		children: (e, t) => {
			var n = Za(), i = U(n);
			me(i, {
				children: (e, t) => {
					var n = Ra(), r = G(n);
					ue(r, {
						href: "#",
						back: !0,
						noLinkClass: !0,
						class: "button",
						children: (e, t) => {
							s();
							var n = z();
							R((e) => D(n, e), [() => (M(Q), I(() => Q("back")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = A(r, 2), a = G(i);
					let o;
					var c = H(a, !0), l = A(a, 2);
					let u;
					var d = H(l, !0);
					_(i);
					var f = A(i, 2), p = H(f, !0);
					_(n), R((e, t, n) => {
						o = w(a, 1, "button", null, o, { "button-active": q(ie) === "chapters" }), a.disabled = !q(N), D(c, e), u = w(l, 1, "button", null, u, { "button-active": q(ie) === "time" }), l.disabled = !q(N), D(d, t), f.disabled = !q(V), D(p, n);
					}, [
						() => (M(Q), I(() => Q("chapters"))),
						() => (M(Q), I(() => Q("timeRange"))),
						() => (M(Q), I(() => Q("confirm")))
					]), K("click", a, () => X(ie, "chapters")), K("click", l, () => X(ie, "time")), K("click", f, ye), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var a = A(i, 2), o = (e) => {
				var t = Xa(), n = G(t), i = G(n), a = H(i, !0), o = A(i), s = H(o, !0);
				_(n);
				var c = A(n, 2), l = (e) => {
					var t = za(), n = H(t, !0);
					R((e) => D(n, e), [() => (M(Q), I(() => Q("rangeLimit")))]), E(e, t);
				};
				J(c, (e) => {
					q(F), I(() => q(F).length > 300) && e(l);
				});
				var p = A(c, 2), g = (e) => {
					var t = O(), n = U(t), r = (e) => {
						var t = Va();
						T(t, 5, () => q(x), d, (e, t, n) => {
							var r = Ba();
							let i;
							var a = G(r);
							v(a);
							var o = A(a, 2), s = H(o);
							_(r), R((e, n, c, l) => {
								i = w(r, 1, "chapter-row svelte-1naa3yb", null, i, { selected: e }), f(a, n), a.disabled = !q(N), u(o, "title", (q(t), I(() => q(t).title || ""))), D(s, `${c ?? ""}–${l ?? ""} ${q(t), I(() => q(t).title || "") ?? ""}`);
							}, [
								() => q(ae).includes(n),
								() => (q(ae), I(() => q(ae).includes(n))),
								() => (M(It), q(t), I(() => It(q(t).startMillis))),
								() => (M(It), q(t), I(() => It(q(t).endMillis)))
							]), K("change", a, () => pe(n)), E(e, r);
						}), _(t), E(e, t);
					}, i = (e) => {
						var t = Ha(), n = H(t, !0);
						R((e) => D(n, e), [() => (M(Q), I(() => Q("rangeNoChapters")))]), E(e, t);
					};
					J(n, (e) => {
						q(x), I(() => q(x).length) ? e(r) : e(i, -1);
					}), E(e, t);
				}, y = (e) => {
					var t = Ya(), n = U(t), i = G(n), a = G(i);
					T(a, 1, () => q(B), d, (e, t) => {
						var n = Ua();
						let i;
						R((e, t) => i = r(n, "", i, {
							left: e,
							width: t
						}), [() => (q(t), q(C), I(() => be(q(t).startMillis, q(C)))), () => (q(t), q(C), I(() => be(q(t).endMillis - q(t).startMillis, q(C))))]), E(e, n);
					});
					var o = A(a, 2);
					T(o, 1, () => q(oe), d, (e, t) => {
						var n = Wa();
						let i;
						R((e, t) => i = r(n, "", i, {
							left: e,
							width: t
						}), [() => (q(t), q(C), I(() => be(q(t).startMillis, q(C)))), () => (q(t), q(C), I(() => be(q(t).endMillis - q(t).startMillis, q(C))))]), E(e, n);
					});
					var s = A(o, 2), c = (e) => {
						var t = Ga();
						let n;
						R((e, i) => n = r(t, "", n, {
							left: e,
							width: i
						}), [() => (q(ce), q(C), I(() => be(q(ce), q(C)))), () => (q(de), q(ce), q(C), I(() => be(q(de) - q(ce), q(C))))]), E(e, t);
					};
					J(s, (e) => {
						q(te) && e(c);
					});
					var l = A(s, 2), f = (e) => {
						var t = Ka();
						let n;
						R((e) => n = r(t, "", n, { left: e }), [() => (q(ce), q(C), I(() => be(q(ce), q(C))))]), E(e, t);
					};
					J(l, (e) => {
						q(ce) !== null && e(f);
					});
					var p = A(l, 2), g = (e) => {
						var t = Ka();
						let n;
						R((e) => n = r(t, "", n, { left: e }), [() => (q(de), q(C), I(() => be(q(de), q(C))))]), E(e, t);
					};
					J(p, (e) => {
						q(de) !== null && e(g);
					}), _(i);
					var y = A(i, 2);
					v(y);
					var b = A(y, 2);
					T(b, 5, () => q(x), d, (e, t, n) => {
						var i = qa();
						let a;
						var o = H(i, !0);
						R((e, t, s) => {
							i.disabled = !q(N), u(i, "title", e), u(i, "aria-label", t), a = r(i, "", a, { left: s }), D(o, (q(x), I(() => q(x).length <= 24 ? n + 1 : "·")));
						}, [
							() => (q(t), M(It), I(() => q(t).title || It(q(t).startMillis))),
							() => (q(t), M(It), I(() => q(t).title || It(q(t).startMillis))),
							() => (q(t), q(C), I(() => be(q(t).startMillis, q(C))))
						]), K("click", i, () => X(se, Math.max(0, Math.min(q(C), q(t).startMillis)))), E(e, i);
					}), _(b), _(n);
					var S = A(n, 2), w = G(S), O = H(w, !0), k = A(w), j = H(k, !0), P = A(k), F = H(P, !0);
					_(S);
					var L = A(S, 2), z = G(L), V = H(z, !0), ne = A(z, 2), re = H(ne, !0), ie = A(ne, 2), ae = H(ie, !0);
					_(L);
					var W = A(L, 2);
					T(W, 5, () => q(oe), d, (e, t, n) => {
						var r = Ja(), i = G(r), a = A(i), o = H(a);
						_(r), R((e, t, n) => {
							u(i, "aria-label", e), i.disabled = !q(N), D(o, `${t ?? ""}–${n ?? ""}`);
						}, [
							() => (M(Q), I(() => Q("removeQueueItem"))),
							() => (M(It), q(t), I(() => It(q(t).startMillis))),
							() => (M(It), q(t), I(() => It(q(t).endMillis)))
						]), K("click", i, () => X(oe, q(oe).filter((e, t) => t !== n))), E(e, r);
					}), _(W), R((e, t, n, r, i, a, o) => {
						u(y, "max", q(C)), m(y, q(se)), y.disabled = !q(N), u(y, "aria-label", e), D(O, t), D(j, n), D(F, r), z.disabled = !q(N), D(V, i), ne.disabled = !q(N) || !q(ee), D(re, a), ie.disabled = !q(N) || !q(te), D(ae, o);
					}, [
						() => (M(Q), I(() => Q("rangePlayhead"))),
						() => (M(It), I(() => It(0))),
						() => (M(It), q(se), I(() => It(q(se)))),
						() => (M(It), q(C), I(() => It(q(C)))),
						() => (M(Q), I(() => Q("rangeSetStart"))),
						() => (M(Q), I(() => Q("rangeSetEnd"))),
						() => (M(Q), I(() => Q("rangeAdd")))
					]), h(i, "clientWidth", (e) => X(fe, e)), K("input", y, (e) => {
						let t = e.currentTarget;
						X(se, Lt(Number(t.value), q(C), q(fe), q(x))), t.value = String(q(se));
					}), K("click", z, ge), K("click", ne, () => X(de, q(se))), K("click", ie, _e), E(e, t);
				}, b = (e) => {
					var t = Ha(), n = H(t, !0);
					R((e) => D(n, e), [() => (M(Q), I(() => Q("rangeDurationUnavailable")))]), E(e, t);
				};
				J(p, (e) => {
					q(ie) === "chapters" ? e(g) : q(C) ? e(y, 1) : e(b, -1);
				}), _(t), R((e) => {
					D(a, q(L)), o.disabled = (q(N), q(ae), q(oe), q(ce), I(() => !q(N) || !q(ae).length && !q(oe).length && q(ce) === null)), D(s, e);
				}, [() => (M(Q), I(() => Q("clearSelection")))]), K("click", o, he), E(e, t);
			};
			J(a, (e) => {
				q(b), I(() => q(b)?.choice.contentKind) && e(o);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), S(), p();
}
ge([
	"click",
	"change",
	"input"
]);
// src/popup/pages/SubtitlePage.svelte
var $a = y("<div class=\"subtitle-picker-actions svelte-jif6ja\" role=\"group\"><!> <span class=\"subtitle-page-title svelte-jif6ja\"> </span> <button type=\"button\" class=\"button subtitle-dialog-action\"> </button></div>"), eo = y("<button type=\"button\"> </button>"), to = y("<div class=\"subtitle-section svelte-jif6ja\"> </div>"), no = y("<div class=\"subtitle-section svelte-jif6ja\"><div> </div> <div class=\"subtitle-sources svelte-jif6ja\" role=\"group\"></div></div> <div class=\"subtitle-section subtitle-target-section svelte-jif6ja\"><div> </div> <div class=\"subtitle-tip svelte-jif6ja\"> </div></div>", 1), ro = y("<button type=\"button\"><span class=\"svelte-jif6ja\"> </span> <span class=\"svelte-jif6ja\"> </span></button>"), io = y("<div class=\"subtitle-table\" role=\"group\"><div class=\"subtitle-table-header svelte-jif6ja\"><span> </span> <span> </span></div> <!></div>"), ao = y("<!> <!>", 1), oo = y("<!> <div class=\"subtitle-tabs svelte-jif6ja\" role=\"group\"></div> <!>", 1);
function so(e, r) {
	l(r, !1);
	let i = () => o($, "$controller", f), [f, p] = c(), m = Z(), h = Z(), g = Z(), v = Z(), y = Z(), b = Z(), x = Z(), C = Z(), k = Z(), j = Z(), N = Z(), P = Y(r, "itemIndex", 8), F = [
		["none", "noSubtitles"],
		["original", "subtitleOriginalTab"],
		["automatic", "subtitleAutomaticTab"]
	], L = Z(null), B = Z(null);
	function V(e) {
		q(j) && e !== q(B).tab && X(B, {
			tab: e,
			source: "",
			key: ""
		});
	}
	function ee(e) {
		q(j) && nn(e) !== q(x) && X(B, {
			...q(B),
			source: nn(e),
			key: ""
		});
	}
	function te(e) {
		q(j) && X(B, {
			...q(B),
			source: nn(e),
			key: tn(e)
		});
	}
	function ne(e = q(k)) {
		q(j) && (q(B).tab === "none" || e && q(C).some((t) => tn(t) === tn(e))) && ($.setSubtitle(q(m), q(B).tab === "none" ? "" : tn(e)), xe((e) => e.views.main?.router.back()));
	}
	W(() => M(P()), () => {
		X(m, Number(P()));
	}), W(() => i(), () => {
		X(h, i());
	}), W(() => (q(h), q(m)), () => {
		X(g, Yn(q(h), q(m)));
	}), W(() => q(g), () => {
		X(v, q(g)?.subtitles || []);
	}), W(() => (q(g), q(h), q(m), Nn), () => {
		X(y, q(g) ? JSON.stringify([
			q(h).sourceTabId,
			q(h).sourceUrl,
			q(h).unifiedAnalysis?.request?.startedAt,
			q(m),
			Nn(q(g).item)
		]) : null);
	}), W(() => (q(y), q(L), q(g), q(v), tn), () => {
		if (q(y) !== q(L)) {
			X(L, q(y));
			let e = q(g) && sn(q(v), q(g).choice);
			X(B, q(y) ? {
				tab: en(e),
				source: e ? nn(e) : "",
				key: tn(e)
			} : null);
		}
	}), W(() => (q(B), q(v)), () => {
		X(b, q(B) ? ln(q(v), q(B).tab) : []);
	}), W(() => (q(b), q(B)), () => {
		X(x, q(b).some((e) => nn(e) === q(B)?.source) ? q(B).source : q(b).length ? nn(q(b)[0]) : "");
	}), W(() => (q(B), q(b), q(v), q(x)), () => {
		X(C, q(B)?.tab === "original" ? q(b) : q(B)?.tab === "automatic" ? un(q(v), q(x)) : []);
	}), W(() => (q(C), q(B)), () => {
		X(k, q(C).find((e) => tn(e) === q(B)?.key));
	}), W(() => (q(g), q(B), q(y), q(L), q(h), q(m)), () => {
		X(j, !!(q(g) && q(B) && q(y) === q(L) && !or(q(h), q(m))));
	}), W(() => (q(j), q(B), q(k)), () => {
		X(N, q(j) && (q(B)?.tab === "none" || !!q(k)));
	}), ve(), t(), le(e, {
		name: "subtitle-picker",
		children: (e, t) => {
			var r = oo(), i = U(r);
			me(i, {
				children: (e, t) => {
					var n = $a(), r = G(n);
					ue(r, {
						href: "#",
						back: !0,
						noLinkClass: !0,
						class: "button subtitle-dialog-action",
						children: (e, t) => {
							s();
							var n = z();
							R((e) => D(n, e), [() => (M(Q), I(() => Q("back")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
					var i = A(r, 2), a = H(i, !0), o = A(i, 2), c = H(o, !0);
					_(n), R((e, t, r) => {
						u(n, "aria-label", e), D(a, t), o.disabled = !q(N), D(c, r);
					}, [
						() => (M(Q), I(() => Q("subtitles"))),
						() => (M(Q), I(() => Q("subtitles"))),
						() => (M(Q), I(() => Q("confirm")))
					]), K("click", o, () => ne()), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var o = A(i, 2);
			T(o, 5, () => F, d, (e, t) => {
				var r = be(() => n(q(t), 2));
				let i = () => q(r)[0], a = () => q(r)[1];
				var o = eo();
				let s;
				var c = H(o, !0);
				R((e) => {
					s = w(o, 1, "button svelte-jif6ja", null, s, { "button-active": q(B)?.tab === i() }), u(o, "aria-pressed", (q(B), i(), I(() => q(B)?.tab === i()))), o.disabled = !q(j), D(c, e);
				}, [() => (M(Q), a(), I(() => Q(a())))]), K("click", o, () => V(i())), E(e, o);
			}), _(o);
			var c = A(o, 2), l = (e) => {
				var t = to(), n = H(t, !0);
				R((e) => D(n, e), [() => (M(Q), I(() => Q("subtitleNoneHint")))]), E(e, t);
			}, f = (e) => {
				var t = O(), n = U(t), r = (e) => {
					var t = to(), n = H(t, !0);
					R((e) => D(n, e), [() => (M(Q), I(() => Q("subtitleEmptyTab")))]), E(e, t);
				}, i = (e) => {
					var t = ao(), n = U(t), r = (e) => {
						var t = no(), n = U(t), r = G(n), i = H(r, !0), a = A(r, 2);
						T(a, 5, () => q(b), d, (e, t) => {
							var n = eo();
							let r;
							var i = H(n, !0);
							R((e, t, a) => {
								r = w(n, 1, "button svelte-jif6ja", null, r, { "button-active": e }), u(n, "aria-pressed", t), n.disabled = !q(j), D(i, a);
							}, [
								() => nn(q(t)) === q(x),
								() => (M(nn), q(t), q(x), I(() => nn(q(t)) === q(x))),
								() => (M(rn), q(t), I(() => rn(q(t))))
							]), K("click", n, () => ee(q(t))), E(e, n);
						}), _(a), _(n);
						var o = A(n, 2), s = G(o), c = H(s, !0), l = A(s, 2), f = H(l, !0);
						_(o), R((e, t, n, r) => {
							D(i, e), u(a, "aria-label", t), D(c, n), D(f, r);
						}, [
							() => (M(Q), I(() => Q("subtitleSourceLanguage"))),
							() => (M(Q), I(() => Q("subtitleSourceLanguage"))),
							() => (M(Q), I(() => Q("subtitleTranslationTarget"))),
							() => (M(Q), I(() => Q("subtitleTranslationTip")))
						]), E(e, t);
					}, i = (e) => {
						var t = to(), n = H(t, !0);
						R((e) => D(n, e), [() => (M(Q), I(() => Q("subtitleAvailable")))]), E(e, t);
					};
					J(n, (e) => {
						q(B), I(() => q(B).tab === "automatic") ? e(r) : e(i, -1);
					});
					var o = A(n, 2), s = (e) => {
						var t = io(), n = G(t), r = G(n), i = H(r, !0), o = A(r, 2), s = H(o, !0);
						_(n);
						var c = A(n, 2);
						T(c, 1, () => q(C), (e) => tn(e), (e, t) => {
							let n = a(() => (M(tn), q(t), q(B), I(() => tn(q(t)) === q(B).key)));
							var r = ro();
							let i;
							var o = G(r), s = H(o, !0), c = A(o, 2), l = H(c, !0);
							_(r), R((e) => {
								i = w(r, 1, "subtitle-table-row svelte-jif6ja", null, i, { selected: q(n) }), u(r, "aria-pressed", q(n)), r.disabled = !q(j), D(s, e), D(l, (q(t), I(() => q(t).ext || "—")));
							}, [() => (q(B), M(an), q(t), M(rn), I(() => q(B).tab === "automatic" ? an(q(t)) : rn(q(t))))]), K("click", r, () => te(q(t))), K("dblclick", r, () => ne(q(t))), E(e, r);
						}), _(t), R((e, n, r) => {
							u(t, "aria-label", e), D(i, n), D(s, r);
						}, [
							() => (M(Q), I(() => Q("subtitles"))),
							() => (M(Q), q(B), I(() => Q(q(B).tab === "automatic" ? "subtitleTarget" : "language"))),
							() => (M(Q), I(() => Q("subtitleFormat")))
						]), E(e, t);
					}, c = (e) => {
						var t = to(), n = H(t, !0);
						R((e) => D(n, e), [() => (M(Q), I(() => Q("subtitleEmptySource")))]), E(e, t);
					};
					J(o, (e) => {
						q(C), I(() => q(C).length) ? e(s) : e(c, -1);
					}), E(e, t);
				};
				J(n, (e) => {
					q(b), I(() => !q(b).length) ? e(r) : e(i, -1);
				}), E(e, t);
			};
			J(c, (e) => {
				q(B), I(() => q(B)?.tab === "none") ? e(l) : q(B) && e(f, 1);
			}), R((e) => u(o, "aria-label", e), [() => (M(Q), I(() => Q("subtitles")))]), E(e, r);
		},
		$$slots: { default: !0 }
	}), S(), p();
}
ge(["click", "dblclick"]);
// src/popup/routes.js
var co = [
	{
		path: "/",
		component: Ui
	},
	{
		path: "/gallery/:galleryIndex/",
		component: qi
	},
	{
		path: "/gallery/:galleryIndex/format/",
		component: Zi
	},
	{
		path: "/gallery/:galleryIndex/range/",
		component: na
	},
	{
		path: "/item/:itemIndex/format/:formatKind/",
		component: La
	},
	{
		path: "/item/:itemIndex/range/",
		component: Qa
	},
	{
		path: "/item/:itemIndex/subtitle/",
		component: so
	}
], lo = y("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"album-wheel\"/> <span> </span></label>"), uo = y("<p role=\"status\" class=\"error-message\"> </p>"), fo = y("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <p class=\"tool-settings-hint\"> </p> <!>", 1), po = y("<!> <!>", 1), mo = y("<span> </span>"), ho = y("<!> <!> <!>", 1);
function go(e, n) {
	l(n, !1);
	let r = () => o($, "$controller", u), [u, p] = c(), h = Z(), g = Z(null);
	i(() => {
		let e = async () => {
			let e = await Kn().catch(() => void 0);
			e !== void 0 && X(g, e);
		};
		return e(), window.addEventListener("focus", e), () => window.removeEventListener("focus", e);
	}), W(() => r(), () => {
		X(h, r());
	}), ve(), t();
	var y = ho(), b = U(y);
	V(b, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = fo(), r = U(n), i = H(r, !0), a = A(r, 2), o = H(a, !0), s = A(a, 2);
			T(s, 0, () => ["zoom", "navigate"], d, (e, t) => {
				var n = lo(), r = G(n);
				v(r);
				var i = A(r, 2), a = H(i, !0);
				_(n), R((e) => {
					m(r, t), f(r, (q(h), I(() => q(h).albumWheelMode === t))), r.disabled = (q(h), I(() => !q(h).preferencesLoaded || q(h).albumPreferenceSaving)), D(a, e);
				}, [() => (M(Q), I(() => Q(t === "zoom" ? "albumWheelZoom" : "albumWheelNavigate")))]), K("change", r, () => $.setAlbumWheelMode(t)), E(e, n);
			});
			var c = A(s, 2), l = H(c, !0), u = A(c, 2), p = (e) => {
				var t = uo(), n = H(t, !0);
				R(() => D(n, (q(h), I(() => q(h).albumSettingsMessage)))), E(e, t);
			};
			J(u, (e) => {
				q(h), I(() => q(h).albumSettingsMessage) && e(p);
			}), R((e, t, n) => {
				D(i, e), D(o, t), D(l, n);
			}, [
				() => (M(Q), I(() => Q("albumSettings"))),
				() => (M(Q), I(() => Q("albumWheelOperation"))),
				() => (M(Q), I(() => Q("albumWheelHint")))
			]), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var x = A(b, 2);
	_e(x, {
		strong: !0,
		dividers: !0,
		outline: !0,
		inset: !0,
		children: (e, t) => {
			var n = po(), r = U(n);
			{
				let e = (e) => {
					var t = O(), n = U(t), r = (e) => {
						ee(e, {});
					}, i = (e) => {
						{
							let t = a(() => !q(g));
							se(e, {
								small: !0,
								fill: !0,
								get disabled() {
									return q(t);
								},
								onClick: () => $.saveSiteCookies(q(g)),
								children: (e, t) => {
									s();
									var n = z();
									R((e) => D(n, e), [() => (M(Q), I(() => Q("save")))]), E(e, n);
								},
								$$slots: { default: !0 }
							});
						}
					};
					J(n, (e) => {
						q(h), I(() => q(h).cookieSaveRunning) ? e(r) : e(i, -1);
					}), E(e, t);
				}, t = a(() => (M(Q), I(() => Q("saveSiteCookies")))), n = a(() => (M(Q), I(() => Q("saveSiteCookiesHint"))));
				L(r, {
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
			var i = A(r, 2);
			{
				let e = a(() => (q(g), M(Q), I(() => q(g) ? new URL(q(g).origin).hostname : Q("cookieSaveNoPage"))));
				L(i, { get title() {
					return q(e);
				} });
			}
			E(e, n);
		},
		$$slots: { default: !0 }
	});
	var C = A(x, 2), k = (e) => {
		V(e, {
			strong: !0,
			inset: !0,
			children: (e, t) => {
				var n = mo();
				let r;
				var i = H(n, !0);
				R(() => {
					r = w(n, 1, "", null, r, { "error-message": q(h).cookieSaveError }), D(i, (q(h), I(() => q(h).cookieSaveMessage)));
				}), E(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	J(C, (e) => {
		q(h), I(() => q(h).cookieSaveMessage) && e(k);
	}), E(e, y), S(), p();
}
ge(["change"]);
// src/popup/export-operation-diagnostics.js
async function _o() {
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
var vo = y("<p role=\"status\"> </p>"), yo = y("<div class=\"tool-settings-heading\"> </div> <!> <!>", 1), bo = y("<!> <!>", 1);
function xo(e, n) {
	l(n, !1);
	let r = chrome.runtime.getManifest().version, i = Z("");
	async function a() {
		try {
			await _o(), X(i, Q("optionsDiagnosticsRequested"));
		} catch {
			X(i, Q("optionsDiagnosticsFailed"));
		}
	}
	t();
	var o = bo(), c = U(o);
	V(c, {
		inset: !0,
		class: "extension-version",
		children: (e, t) => {
			s();
			var n = z();
			R(() => D(n, `yt-dlp-gui v${r ?? ""}`)), E(e, n);
		},
		$$slots: { default: !0 }
	});
	var u = A(c, 2);
	V(u, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = yo(), r = U(n), o = H(r, !0), c = A(r, 2);
			se(c, {
				small: !0,
				fill: !0,
				onClick: a,
				children: (e, t) => {
					s();
					var n = z();
					R((e) => D(n, e), [() => Q("optionsExportDiagnostics")]), E(e, n);
				},
				$$slots: { default: !0 }
			});
			var l = A(c, 2), u = (e) => {
				var t = vo(), n = H(t, !0);
				R(() => D(n, q(i))), E(e, t);
			};
			J(l, (e) => {
				q(i) && e(u);
			}), R((e) => D(o, e), [() => Q("optionsDiagnostics")]), E(e, n);
		},
		$$slots: { default: !0 }
	}), E(e, o), S();
}
// src/options/AppUpdateSettings.svelte
var So = y("<p role=\"status\"> </p> <!>", 1), Co = y("<p role=\"status\"> </p>"), wo = y("<div class=\"tool-settings-heading\"> </div> <div> </div> <!> <!> <!>", 1);
function To(e, n) {
	l(n, !1);
	let r = Y(n, "version", 8), o = Y(n, "pauseWatch", 8), c = Y(n, "resumeWatch", 8), u = Z(), d = Z(), f, p = Z(""), m = Z(!1);
	async function h(e) {
		let t = await chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_NATIVE_REQUEST",
			request: { action: e }
		});
		if (!t?.ok) throw Error(t?.message || Q("hostRejected"));
		return t.data;
	}
	function g() {
		if (f) return f;
		let e = chrome.runtime.connect({ name: "yt-dlp-gui-app-update" });
		return f = e, e.onMessage.addListener((t) => {
			if (e !== f) return;
			if (!t?.ok) {
				X(p, t?.message || Q("hostRejected")), X(d, void 0);
				return;
			}
			let n = t.data;
			n?.event === "appUpdateActive" ? (X(d, n.request.action), n.progress && X(u, n.progress)) : n?.event === "appUpdateProgress" ? X(u, n.progress) : n?.event === "appUpdateComplete" && (X(u, n.status), X(d, void 0));
		}), e.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError?.message;
			e === f && (f = void 0, q(d) && X(p, t || Q("hostRejected")), X(d, void 0));
		}), e;
	}
	i(() => (g(), h("getAppUpdateStatus").then((e) => {
		!q(d) && !q(u) && X(u, e);
	}).catch((e) => {
		X(p, e.message);
	}), () => {
		let e = f;
		f = void 0, e?.disconnect();
	}));
	function _(e) {
		X(d, e), X(p, "");
		try {
			g().postMessage({ action: e });
		} catch (e) {
			X(p, e.message), X(d, void 0);
		}
	}
	async function v() {
		X(d, "applyAppUpdate"), X(p, ""), o()();
		try {
			await h("applyAppUpdate"), X(m, !0), X(u, void 0);
		} catch (e) {
			X(p, e.message), c()();
		} finally {
			X(d, void 0);
		}
	}
	async function y() {
		X(d, "getAppUpdateStatus"), X(p, "");
		try {
			X(u, await h("getAppUpdateStatus")), X(m, !1), q(u).status !== "Applying" && c()();
		} catch (e) {
			X(p, e.message);
		} finally {
			X(d, void 0);
		}
	}
	t(), V(e, {
		inset: !0,
		class: "tool-settings",
		children: (e, t) => {
			var n = wo(), i = U(n), o = H(i, !0), c = A(i, 2), l = H(c, !0), f = A(c, 2), h = (e) => {
				var t = So(), n = U(t), r = H(n, !0), i = A(n, 2), o = (e) => {
					{
						let t = a(() => !!q(d));
						se(e, {
							small: !0,
							outline: !0,
							get disabled() {
								return q(t);
							},
							onClick: y,
							children: (e, t) => {
								s();
								var n = z();
								R((e) => D(n, e), [() => (M(Q), I(() => Q("applicationRefreshUpdateStatus")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				};
				J(i, (e) => {
					(q(m) || !q(d)) && e(o);
				}), R((e) => D(r, e), [() => (M(Q), q(m), I(() => Q(q(m) ? "applicationUpdateScheduled" : "applicationUpdateInProgress")))]), E(e, t);
			}, g = (e) => {
				var t = O(), n = U(t), r = (e) => {
					{
						let t = a(() => !!q(d));
						se(e, {
							small: !0,
							fill: !0,
							get disabled() {
								return q(t);
							},
							onClick: v,
							children: (e, t) => {
								s();
								var n = z();
								R((e) => D(n, e), [() => (M(Q), I(() => Q("applicationApplyUpdate")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				}, i = (e) => {
					{
						let t = a(() => !!q(d));
						se(e, {
							small: !0,
							fill: !0,
							get disabled() {
								return q(t);
							},
							onClick: () => _("stageAppUpdate"),
							children: (e, t) => {
								s();
								var n = z();
								R((e) => D(n, `${e ?? ""} ${q(u), I(() => q(u).latestVersion) ?? ""}`), [() => (M(Q), I(() => Q("sharedUpdateDependencyTool")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				}, o = (e) => {
					{
						let t = a(() => !!q(d));
						se(e, {
							small: !0,
							outline: !0,
							get disabled() {
								return q(t);
							},
							onClick: () => _("checkAppUpdate"),
							children: (e, t) => {
								s();
								var n = z();
								R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedCheckDependencyTools")))]), E(e, n);
							},
							$$slots: { default: !0 }
						});
					}
				};
				J(n, (e) => {
					q(u), I(() => q(u).status === "PendingRestart") ? e(r) : (q(u), I(() => q(u).status === "UpdateAvailable") ? e(i, 1) : e(o, -1));
				}), E(e, t);
			};
			J(f, (e) => {
				q(m), q(u), I(() => q(m) || q(u)?.status === "Applying") ? e(h) : (q(u), I(() => q(u)?.enabled) && e(g, 1));
			});
			var b = A(f, 2), x = (e) => {
				var t = Co(), n = H(t, !0);
				R((e) => D(n, e), [() => (q(u), M(Q), I(() => q(u)?.status === "Downloading" && q(u).progress != null ? `${Q("sharedToolDownloading")} ${q(u).progress}%` : Q("sharedSettingsWorking")))]), E(e, t);
			}, S = (e) => {
				var t = Co(), n = H(t, !0);
				R((e) => D(n, e), [() => (M(Q), I(() => Q("applicationUpToDate")))]), E(e, t);
			};
			J(b, (e) => {
				q(d) ? e(x) : (q(m), q(u), I(() => !q(m) && q(u)?.status === "UpToDate") && e(S, 1));
			});
			var C = A(b, 2), T = (e) => {
				var t = Co();
				let n;
				var r = H(t, !0);
				R((e) => {
					n = w(t, 1, "", null, n, { "error-message": e }), D(r, (q(p), q(u), I(() => q(p) || q(u).message)));
				}, [() => !!q(p) || ["Failed", "PendingRestart"].includes(q(u)?.status)]), E(e, t);
			};
			J(C, (e) => {
				q(p), q(u), I(() => q(p) || q(u)?.message) && e(T);
			}), R((e) => {
				D(o, e), D(l, r());
			}, [() => (M(Q), I(() => Q("applicationUpdate")))]), E(e, n);
		},
		$$slots: { default: !0 }
	}), S();
}
// src/options/ConversionSettings.svelte
var Eo = y("<button type=\"button\"> </button>"), Do = y("<span class=\"svelte-vg3lmt\"> </span> <div class=\"conversion-choices svelte-vg3lmt\" role=\"group\"></div>", 1), Oo = y("<div class=\"conversion-header svelte-vg3lmt\"><button type=\"button\" class=\"button svelte-vg3lmt\"> </button> <h2 class=\"svelte-vg3lmt\"> </h2></div> <div class=\"conversion-form svelte-vg3lmt\"></div>", 1);
function ko(e, n) {
	l(n, !1);
	let r = Y(n, "conversion", 8), i = Y(n, "disabled", 8), a = Y(n, "onEdit", 8), o = Y(n, "onBack", 8), s = {
		video: "conversionVideo",
		audio: "conversionAudio",
		container: "conversionContainer",
		subtitle: "conversionSubtitle"
	}, c = {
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
	function d(e) {
		return e === "auto" || e === "preserve" ? Q("conversionOriginal") : e === "embed" ? Q("conversionEmbed") : e === "burn" ? Q("conversionBurn") : c[e] ?? e;
	}
	t(), V(e, {
		inset: !0,
		class: "tool-settings shared-settings-group",
		children: (e, t) => {
			var n = Oo(), c = U(n), l = G(c), f = H(l, !0), p = A(l, 2), m = H(p, !0);
			_(c);
			var h = A(c, 2);
			T(h, 5, () => (M(r()), I(() => r().rows)), (e) => e.field, (e, t) => {
				var n = Do(), r = U(n), o = H(r, !0), c = A(r, 2);
				T(c, 5, () => (q(t), I(() => q(t).choices)), (e) => e.choice.value, (e, t) => {
					var n = Eo();
					let r;
					var o = H(n, !0);
					R((e) => {
						r = w(n, 1, "button svelte-vg3lmt", null, r, {
							"button-active": q(t).selected,
							incompatible: !q(t).compatible && !q(t).selected
						}), u(n, "aria-pressed", (q(t), I(() => q(t).selected))), n.disabled = i(), D(o, e);
					}, [() => (q(t), I(() => d(q(t).choice.value)))]), K("click", n, () => a()({ conversionChoice: q(t).request })), E(e, n);
				}), _(c), R((e) => {
					u(r, "id", (q(t), I(() => "conversion-" + q(t).field))), D(o, e), u(c, "aria-labelledby", (q(t), I(() => "conversion-" + q(t).field)));
				}, [() => (M(Q), q(t), I(() => Q(s[q(t).field])))]), E(e, n);
			}), _(h), R((e, t) => {
				D(f, e), D(m, t);
			}, [() => (M(Q), I(() => Q("back"))), () => (M(Q), I(() => Q("advancedDownloadConversion")))]), K("click", l, function(...e) {
				o()?.apply(this, e);
			}), E(e, n);
		},
		$$slots: { default: !0 }
	}), S();
}
ge(["click"]);
// src/options/AdvancedSettings.svelte
var Ao = y("<label class=\"tool-settings-row svelte-mq9zdz\"><input type=\"checkbox\"/> <span class=\"svelte-mq9zdz\"> </span></label>"), jo = y("<button type=\"button\"> </button>"), Mo = y("<span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-post-process svelte-mq9zdz\" role=\"group\"></div>", 1), No = y("<input class=\"shared-text-field svelte-mq9zdz\" type=\"text\" spellcheck=\"false\"/>"), Po = y("<option> </option>"), Fo = y("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"yt-dlp-config\" class=\"svelte-mq9zdz\"> </label> <select id=\"yt-dlp-config\" class=\"shared-select-field svelte-mq9zdz\"><option> </option><!><!></select> <span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Io = y("<p class=\"tool-settings-hint\"> </p>"), Lo = y("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <div class=\"shared-field-stack svelte-mq9zdz\"><!> <!></div> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-impersonate\" class=\"svelte-mq9zdz\">--impersonate</label> <!></div>", 1), Ro = y("<div class=\"shared-post-process svelte-mq9zdz\"><label class=\"tool-settings-row svelte-mq9zdz\"><input type=\"checkbox\"/> <span class=\"svelte-mq9zdz\"> </span></label> <button type=\"button\" class=\"button svelte-mq9zdz\"> </button></div>"), zo = y("<h2 class=\"svelte-mq9zdz\"> </h2> <!> <div class=\"shared-form svelte-mq9zdz\"><!> <!> <!> <span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Bo = y("<span class=\"svelte-mq9zdz\"> </span> <!>", 1), Vo = y("<h2 class=\"svelte-mq9zdz\"> </h2> <div class=\"shared-form svelte-mq9zdz\"><label for=\"shared-concurrent-fragments\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-concurrent-fragments\" class=\"shared-select-field svelte-mq9zdz\"></select> <span class=\"svelte-mq9zdz\"> </span> <!> <label for=\"shared-limit-rate\" class=\"svelte-mq9zdz\"> </label> <!> <span class=\"svelte-mq9zdz\"> </span> <!> <!> <label for=\"shared-file-time\" class=\"svelte-mq9zdz\"> </label> <select id=\"shared-file-time\" class=\"shared-select-field svelte-mq9zdz\"></select></div>", 1), Ho = y("<h2 class=\"svelte-mq9zdz\">Aria2</h2> <div class=\"shared-form svelte-mq9zdz\"><span class=\"svelte-mq9zdz\"> </span> <!></div>", 1), Uo = y("<!> <!> <!> <!> <!>", 1);
function Wo(e, r) {
	l(r, !1);
	let i = Z(), o = (e, t = ae, n = ae) => {
		var r = Ao(), i = G(r);
		v(i);
		var a = A(i, 2), o = H(a, !0);
		_(r), R((e) => {
			f(i, (M(h()), t(), I(() => h()[t()]))), i.disabled = g(), D(o, e);
		}, [() => (M(Q), n(), I(() => Q(n())))]), K("change", i, (e) => y()(t(), e.currentTarget.checked)), E(e, r);
	}, s = (e, t = ae, r = ae) => {
		var i = Mo(), a = U(i), o = H(a, !0), s = A(a, 2);
		T(s, 5, () => P, d, (e, r) => {
			var i = be(() => n(q(r), 2));
			let a = () => q(i)[0], o = () => q(i)[1];
			var s = jo();
			let c;
			var l = H(s, !0);
			R((e, n) => {
				c = w(s, 1, "button svelte-mq9zdz", null, c, { "button-active": h()[t()] === a() }), u(s, "aria-pressed", (M(h()), t(), a(), I(() => h()[t()] === a()))), s.disabled = e, D(l, n);
			}, [() => (M(g()), M(p()), t(), I(() => g() || !Object.hasOwn(p(), t()))), () => (M(Q), o(), I(() => Q(o())))]), K("click", s, () => y()(t(), a())), E(e, s);
		}), _(s), R((e) => {
			u(a, "id", "shared-" + t()), D(o, e), u(s, "aria-labelledby", "shared-" + t());
		}, [() => (M(Q), r(), I(() => Q(r())))]), E(e, i);
	}, c = (e, t = ae, n = ae, r = ae, i = ae) => {
		var a = No();
		v(a), R(() => {
			u(a, "id", t()), a.disabled = g(), m(a, (M(h()), n(), I(() => h()[n()]))), u(a, "aria-label", i()), u(a, "placeholder", r());
		}), K("input", a, (e) => y()(n(), e.currentTarget.value, !1)), pe("blur", a, () => x()(n())), K("keydown", a, (e) => {
			e.key === "Enter" && !e.isComposing && x()(n());
		}), E(e, a);
	}, p = Y(r, "settings", 8), h = Y(r, "draft", 8), g = Y(r, "busy", 8), y = Y(r, "onEdit", 8), x = Y(r, "onCommit", 8), C = Y(r, "conversionSaving", 8), k = Y(r, "onConversionEdit", 8), j = Z(!1), N = [
		["none", "advancedFileTimeNone"],
		["use_upload_date", "advancedFileTimeUpload"],
		["use_download_time", "advancedFileTimeDownload"]
	], P = [
		["off", "advancedNone"],
		["download", "advancedDownload"],
		["embed", "advancedEmbed"]
	];
	W(() => M(p()), () => {
		X(i, [
			"thumbnailMode",
			"subtitleMode",
			"chapterMode"
		].every((e) => Object.hasOwn(p(), e)));
	}), ve(), t();
	var F = O(), L = U(F), z = (e) => {
		{
			let t = a(() => g() || C());
			ko(e, {
				get conversion() {
					return M(p()), I(() => p().downloadConversion);
				},
				get disabled() {
					return q(t);
				},
				get onEdit() {
					return k();
				},
				onBack: () => X(j, !1)
			});
		}
	}, B = (e) => {
		var t = Uo(), r = U(t);
		V(r, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var n = Fo(), r = U(n), i = H(r, !0), a = A(r, 2), s = G(a), c = H(s, !0), l = A(s, 2), u = G(l), d = H(u, !0);
				u.value = u.__value = "";
				var f = A(u), m = (e) => {
					var t = Po(), n = H(t, !0), r = {};
					R((e) => {
						D(n, e), r !== (r = (M(h()), I(() => h().ytDlpConfigPath))) && (t.value = (t.__value = r) ?? "");
					}, [() => (M(h()), I(() => h().ytDlpConfigPath.split(/[\\/]/).at(-1)))]), E(e, t);
				}, v = be(() => (M(h()), M(p()), I(() => h().ytDlpConfigPath && !p().configFiles?.some((e) => e.path === h().ytDlpConfigPath))));
				J(f, (e) => {
					q(v) && e(m);
				});
				var x = A(f);
				T(x, 1, () => (M(p()), I(() => p().configFiles ?? [])), (e) => e.path, (e, t) => {
					var n = Po(), r = H(n, !0), i = {};
					R(() => {
						D(r, (q(t), I(() => q(t).name))), i !== (i = (q(t), I(() => q(t).path))) && (n.value = (n.__value = i) ?? "");
					}), E(e, n);
				}), _(l);
				var S;
				b(l);
				var C = A(l, 2), w = H(C, !0), O = A(C, 2);
				o(O, () => "forceAnalysis", () => "advancedForceAnalysis"), _(a), R((e, t, n, r) => {
					D(i, e), D(c, t), l.disabled = g(), D(d, n), S !== (S = (M(h()), I(() => h().ytDlpConfigPath))) && (l.value = (l.__value = S) ?? "", Se(l, S)), D(w, r);
				}, [
					() => (M(Q), I(() => Q("advancedSource"))),
					() => (M(Q), I(() => Q("advancedConfig"))),
					() => (M(Q), I(() => Q("advancedNone"))),
					() => (M(Q), I(() => Q("advancedAnalysis")))
				]), K("change", l, (e) => y()("ytDlpConfigPath", e.currentTarget.value)), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var l = A(r, 2);
		V(l, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var n = Lo(), r = U(n), i = H(r, !0), s = A(r, 2), l = G(s), u = H(l, !0), d = A(l, 2), f = G(d);
				o(f, () => "proxyEnabled", () => "advancedEnableProxy");
				var p = A(f, 2), m = (e) => {
					{
						let t = a(() => (M(Q), I(() => Q("sharedProxyUrl"))));
						c(e, () => "shared-proxy-url", () => "proxyUrl", () => "protocol://ip:port", () => q(t));
					}
				}, g = (e) => {
					var t = Io(), n = H(t, !0);
					R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedProxyDesktopOnly")))]), E(e, t);
				};
				J(p, (e) => {
					M(h()), I(() => h().proxyUrl !== null) ? e(m) : e(g, -1);
				}), _(d);
				var v = A(d, 2), y = H(v, !0), b = A(v, 2);
				o(b, () => "noCheckCertificates", () => "advancedSkipCertificate");
				var x = A(b, 4);
				c(x, () => "shared-impersonate", () => "impersonate", () => "chrome", () => "--impersonate"), _(s), R((e, t, n) => {
					D(i, e), D(u, t), D(y, n);
				}, [
					() => (M(Q), I(() => Q("advancedNetwork"))),
					() => (M(Q), I(() => Q("advancedProxy"))),
					() => (M(Q), I(() => Q("advancedCertificate")))
				]), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var u = A(l, 2);
		V(u, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var n = zo(), r = U(n), a = H(r, !0), o = A(r, 2), c = (e) => {
					var t = Io(), n = H(t, !0);
					R((e) => D(n, e), [() => (M(Q), I(() => Q("advancedPostProcessingHostUpdate")))]), E(e, t);
				};
				J(o, (e) => {
					q(i) || e(c);
				});
				var l = A(o, 2), u = G(l);
				s(u, () => "thumbnailMode", () => "advancedThumbnail");
				var d = A(u, 2);
				s(d, () => "subtitleMode", () => "advancedSubtitles");
				var m = A(d, 2);
				s(m, () => "chapterMode", () => "advancedChapters");
				var h = A(m, 2), y = H(h, !0), b = A(h, 2), x = (e) => {
					var t = Ro(), n = G(t), r = G(n);
					v(r);
					var i = A(r, 2), a = H(i, !0);
					_(n);
					var o = A(n, 2), s = H(o);
					_(t), R((e, t) => {
						f(r, (M(p()), I(() => p().downloadConversion.enabled))), r.disabled = g() || C(), D(a, e), D(s, `${t ?? ""} ›`);
					}, [() => (M(Q), I(() => Q("conversionEnable"))), () => (M(Q), I(() => Q("settings")))]), K("change", r, (e) => {
						let t = e.currentTarget.checked;
						e.currentTarget.checked = p().downloadConversion.enabled, k()({ conversionEnabled: t });
					}), K("click", o, () => X(j, !0)), E(e, t);
				}, S = (e) => {
					var t = Io(), n = H(t, !0);
					R((e) => D(n, e), [() => (M(Q), I(() => Q("advancedPostProcessingHostUpdate")))]), E(e, t);
				};
				J(b, (e) => {
					M(p()), I(() => p().downloadConversion) ? e(x) : e(S, -1);
				}), _(l), R((e, t) => {
					D(a, e), D(y, t);
				}, [() => (M(Q), I(() => Q("advancedPostProcessing"))), () => (M(Q), I(() => Q("advancedDownloadConversion")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var m = A(u, 2);
		V(m, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var r = Vo(), i = U(r), s = H(i, !0), l = A(i, 2), u = G(l), f = H(u, !0), m = A(u, 2);
				T(m, 4, () => [
					1,
					2,
					4,
					8
				], d, (e, t) => {
					var n = Po(), r = H(n, !0), i = {};
					R(() => {
						D(r, t), i !== (i = t) && (n.value = (n.__value = i) ?? "");
					}), E(e, n);
				}), _(m);
				var v;
				b(m);
				var x = A(m, 2), S = H(x, !0), C = A(x, 2);
				o(C, () => "liveFromStart", () => "advancedLiveFromStart");
				var w = A(C, 2), O = H(w, !0), k = A(w, 2);
				{
					let e = a(() => (M(Q), I(() => Q("advancedRateLimitHint")))), t = a(() => (M(Q), I(() => Q("advancedRateLimit"))));
					c(k, () => "shared-limit-rate", () => "limitRate", () => q(e), () => q(t));
				}
				var j = A(k, 2), P = H(j, !0), F = A(j, 2);
				o(F, () => "chapterCompatibilityMode", () => "advancedChapterCompatibility");
				var L = A(F, 2), z = (e) => {
					var t = Bo(), n = U(t), r = H(n, !0), i = A(n, 2);
					o(i, () => "alwaysShowDownloadRange", () => "alwaysShowDownloadRange"), R((e) => D(r, e), [() => (M(Q), I(() => Q("downloadRange")))]), E(e, t);
				}, B = be(() => (M(p()), I(() => Object.hasOwn(p(), "alwaysShowDownloadRange"))));
				J(L, (e) => {
					q(B) && e(z);
				});
				var V = A(L, 2), ee = H(V, !0), te = A(V, 2);
				T(te, 5, () => N, d, (e, t) => {
					var r = be(() => n(q(t), 2));
					let i = () => q(r)[0], a = () => q(r)[1];
					var o = Po(), s = H(o, !0), c = {};
					R((e) => {
						D(s, e), c !== (c = i()) && (o.value = (o.__value = c) ?? "");
					}, [() => (M(Q), a(), I(() => Q(a())))]), E(e, o);
				}), _(te);
				var ne;
				b(te), _(l), R((e, t, n, r, i, a) => {
					D(s, e), D(f, t), m.disabled = g(), v !== (v = (M(h()), I(() => h().concurrentFragments))) && (m.value = (m.__value = v) ?? "", Se(m, v)), D(S, n), D(O, r), D(P, i), D(ee, a), te.disabled = g(), ne !== (ne = (M(h()), I(() => h().fileTimeMode))) && (te.value = (te.__value = ne) ?? "", Se(te, ne));
				}, [
					() => (M(Q), I(() => Q("advancedDownloadControl"))),
					() => (M(Q), I(() => Q("advancedConcurrentFragments"))),
					() => (M(Q), I(() => Q("advancedLiveStreams"))),
					() => (M(Q), I(() => Q("advancedRateLimit"))),
					() => (M(Q), I(() => Q("advancedChapters"))),
					() => (M(Q), I(() => Q("advancedFileTime")))
				]), K("change", m, (e) => y()("concurrentFragments", Number(e.currentTarget.value))), K("change", te, (e) => y()("fileTimeMode", e.currentTarget.value)), E(e, r);
			},
			$$slots: { default: !0 }
		});
		var x = A(m, 2);
		V(x, {
			inset: !0,
			class: "tool-settings shared-settings-group",
			children: (e, t) => {
				var n = Ho(), r = A(U(n), 2), i = G(r), a = H(i, !0), s = A(i, 2);
				o(s, () => "useAria2", () => "advancedUseAria2"), _(r), R((e) => D(a, e), [() => (M(Q), I(() => Q("advancedExternalDownloader")))]), E(e, n);
			},
			$$slots: { default: !0 }
		}), E(e, t);
	};
	J(L, (e) => {
		q(j), M(p()), I(() => q(j) && p().downloadConversion) ? e(z) : e(B, -1);
	}), E(e, F), S();
}
ge([
	"change",
	"click",
	"input",
	"keydown"
]);
// src/options/DependencyTools.svelte
var Go = y("<span role=\"status\"> </span>"), Ko = y("<span role=\"status\" class=\"error-message\"> </span>"), qo = y("<div class=\"dependency-version\"> </div> <div class=\"dependency-version\"> </div> <div> </div>", 1), Jo = y("<button type=\"button\" class=\"button button-small button-outline\"> </button> <button type=\"button\" class=\"button button-small button-fill\"> </button>", 1), Yo = y("<button type=\"button\" class=\"button button-small button-fill\"> </button>"), Xo = y("<button type=\"button\" class=\"button button-small error-message\"> </button>"), Zo = y("<tr><th scope=\"row\"> </th><td><span class=\"dependency-path\"> </span></td><td><div> </div> <!></td><td><div class=\"dependency-actions\"><!> <!></div></td></tr>"), Qo = y("<div class=\"dependency-toolbar\"><button type=\"button\" class=\"button button-small button-outline\"> </button> <!> <!></div> <div class=\"dependency-table-scroll\"><table class=\"dependency-table\"><thead><tr><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th><th scope=\"col\"> </th></tr></thead><tbody></tbody></table></div>", 1);
function $o(e, n) {
	l(n, !1);
	let r = Y(n, "tools", 24, () => []), a = Y(n, "disabled", 8, !1), o = Y(n, "onRows", 8), s = Z(null), c = Z({}), d = Z({}), f = Z({}), p;
	i(() => (v(), () => p?.disconnect()));
	function m(e) {
		let t = q(s)?.tool || "check";
		X(d, {
			...q(d),
			[t]: e || Q("hostRejected")
		}), q(s)?.action === "updateDependencyTool" && X(f, {
			...q(f),
			[t]: q(s).action
		});
	}
	function h() {
		X(s, null), X(c, {});
	}
	async function g(e) {
		X(s, {
			tool: e,
			action: "selectDependencyToolPath"
		}), X(d, {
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
			m(e.message);
		} finally {
			h();
		}
	}
	function v() {
		if (p) return p;
		try {
			let e = chrome.runtime.connect({ name: "yt-dlp-gui-dependency-tools" });
			return p = e, e.onDisconnect.addListener(() => {
				let t = chrome.runtime.lastError?.message;
				p === e && (p = null, q(s) && m(t), h());
			}), e.onMessage.addListener((t) => {
				if (p === e) {
					if (!t?.ok) m(t?.message), h();
					else if (t.data?.event === "dependencyActive") X(s, t.data.request), X(c, t.data.steps);
					else if (t.data?.event === "dependencyProgress") {
						let e = t.data.progress;
						X(c, {
							...q(c),
							[e.tool]: e
						});
					} else if (t.data?.event === "dependencyComplete") {
						let { tool: e, action: n } = q(s) || {};
						o()(t.data.dependencies), X(d, {
							...q(d),
							...t.data.errors
						}), t.data.errors?.[e] && n === "updateDependencyTool" && X(f, {
							...q(f),
							[e]: n
						}), h();
					}
				}
			}), e;
		} catch (e) {
			m(e.message), h();
		}
	}
	function y(e, t) {
		X(s, {
			action: e,
			tool: t
		}), X(d, t ? {
			...q(d),
			[t]: ""
		} : {}), X(f, t ? {
			...q(f),
			[t]: ""
		} : {});
		try {
			v()?.postMessage({
				action: e,
				tool: t
			});
		} catch (e) {
			m(e.message), h();
		}
	}
	function b(e) {
		return e.checkStatus === "failed" ? Q("sharedDependencyCheckFailed") : e.checkStatus === "upToDate" ? Q("sharedDependencyUpToDate") : e.checkStatus === "updateAvailable" ? Q("sharedUpdateDependencyTool") : e.checkStatus === "installed" ? Q("sharedDependencyCheckedInstalled") : Q("sharedDependencyNotChecked");
	}
	function x(e) {
		return e?.phase === "Downloading" && e.percent != null ? `${Q("sharedToolDownloading")} ${e.percent}%` : e?.phase === "Applying" ? Q("sharedToolApplying") : Q("sharedSettingsWorking");
	}
	t();
	var C = Qo(), O = U(C), k = G(O), j = H(k, !0), N = A(k, 2), P = (e) => {
		var t = Go(), n = H(t, !0);
		R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedSettingsWorking")))]), E(e, t);
	};
	J(N, (e) => {
		q(s), I(() => q(s)?.action === "checkDependencyTools") && e(P);
	});
	var F = A(N, 2), L = (e) => {
		var t = Ko(), n = H(t, !0);
		R(() => {
			u(t, "title", (q(d), I(() => q(d).check))), D(n, (q(d), I(() => q(d).check)));
		}), E(e, t);
	};
	J(F, (e) => {
		q(d), I(() => q(d).check) && e(L);
	}), _(O);
	var z = A(O, 2), B = G(z), V = G(B), ee = G(V), te = G(ee), ne = H(te, !0), re = A(te), ie = H(re, !0), ae = A(re), oe = H(ae, !0), W = A(ae), se = H(W, !0);
	_(ee), _(V);
	var ce = A(V);
	T(ce, 5, r, (e) => e.id, (e, t) => {
		var n = Zo(), r = G(n), i = H(r, !0), o = A(r), l = G(o), p = H(l, !0);
		_(o);
		var m = A(o), h = G(m), v = H(h, !0), S = A(h, 2), C = (e) => {
			var n = qo(), r = U(n), i = H(r), a = A(r, 2), o = H(a), s = A(a, 2);
			let c;
			var l = H(s, !0);
			R((e, n, d) => {
				u(r, "title", (q(t), I(() => q(t).localVersion || ""))), D(i, `${e ?? ""}: ${q(t), I(() => q(t).localVersion || "—") ?? ""}`), u(a, "title", (q(t), I(() => q(t).latestVersion || ""))), D(o, `${n ?? ""}: ${q(t), I(() => q(t).latestVersion || "—") ?? ""}`), c = w(s, 1, "dependency-version", null, c, { "error-message": q(t).checkStatus === "failed" }), D(l, d);
			}, [
				() => (M(Q), I(() => Q("sharedDependencyLocalVersion"))),
				() => (M(Q), I(() => Q("sharedDependencyRemoteVersion"))),
				() => (q(t), I(() => b(q(t))))
			]), E(e, n);
		};
		J(S, (e) => {
			q(t), I(() => q(t).available && q(t).managed) && e(C);
		}), _(m);
		var T = A(m), O = G(T), k = G(O), j = (e) => {
			var n = Go(), r = H(n, !0);
			R((e) => D(r, e), [() => (q(c), q(t), I(() => x(q(c)[q(t).id])))]), E(e, n);
		}, N = (e) => {
			var n = Jo(), r = U(n), i = H(r, !0), o = A(r, 2), c = H(o, !0);
			R((e, t) => {
				r.disabled = a() || !!q(s), D(i, e), o.disabled = a() || !!q(s), D(c, t);
			}, [() => (M(Q), I(() => Q("sharedChooseDependencyPath"))), () => (M(Q), I(() => Q("sharedInstallDependencyTool")))]), K("click", r, () => g(q(t).id)), K("click", o, () => y("installDependencyTool", q(t).id)), E(e, n);
		}, P = (e) => {
			var n = Yo(), r = H(n, !0);
			R((e) => {
				n.disabled = a() || !!q(s), D(r, e);
			}, [() => (M(Q), I(() => Q("sharedUpdateDependencyTool")))]), K("click", n, () => y("updateDependencyTool", q(t).id)), E(e, n);
		}, F = (e) => {
			var n = Yo(), r = H(n, !0);
			R((e) => {
				n.disabled = a() || !!q(s), D(r, e);
			}, [() => (M(Q), I(() => Q("sharedReloadSettings")))]), K("click", n, () => y(q(f)[q(t).id], q(t).id)), E(e, n);
		};
		J(k, (e) => {
			q(s), q(t), I(() => q(s)?.tool === q(t).id) ? e(j) : (q(t), I(() => !q(t).available) ? e(N, 1) : (q(t), I(() => q(t).updateAvailable) ? e(P, 2) : (q(f), q(t), I(() => q(f)[q(t).id]) && e(F, 3))));
		});
		var L = A(k, 2), z = (e) => {
			var n = Xo(), r = H(n, !0);
			R((e) => {
				u(n, "title", (q(d), q(t), I(() => q(d)[q(t).id]))), D(r, e);
			}, [() => (M(Q), I(() => Q("sharedToolError")))]), K("click", n, () => window.alert(q(d)[q(t).id])), E(e, n);
		};
		J(L, (e) => {
			q(d), q(t), I(() => q(d)[q(t).id]) && e(z);
		}), _(O), _(T), _(n), R((e) => {
			D(i, (q(t), I(() => q(t).name))), u(l, "title", (q(t), I(() => q(t).path || ""))), D(p, (q(t), I(() => q(t).path || "—"))), D(v, e);
		}, [() => (q(t), M(Q), I(() => q(t).available ? Q("sharedDependencyReady") : q(t).required ? Q("sharedDependencyMissing") : ""))]), E(e, n);
	}), _(ce), _(B), _(z), R((e, t, n, r, i, o) => {
		k.disabled = a() || !!q(s), D(j, e), u(B, "aria-label", t), D(ne, n), D(ie, r), D(oe, i), D(se, o);
	}, [
		() => (M(Q), I(() => Q("sharedCheckDependencyTools"))),
		() => (M(Q), I(() => Q("sharedDependencyTools"))),
		() => (M(Q), I(() => Q("sharedDependencyName"))),
		() => (M(Q), I(() => Q("sharedDependencyPath"))),
		() => (M(Q), I(() => Q("sharedDependencyStatus"))),
		() => (M(Q), I(() => Q("sharedDependencyAction")))
	]), K("click", k, () => y("checkDependencyTools")), E(e, C), S();
}
ge(["click"]);
// src/popup/components/NumberControl.svelte
var es = y("<input type=\"number\" step=\"1\"/>");
function ts(e, n) {
	l(n, !1);
	let r = Y(n, "id", 8), i = Y(n, "label", 8), a = Y(n, "value", 8), o = Y(n, "min", 8), s = Y(n, "max", 8), c = Y(n, "disabled", 8, !1), d = Y(n, "onCommit", 8), f = Z(!1), p = Z(""), h = Z();
	function g(e) {
		return Math.max(o(), Math.min(s(), Math.round(e)));
	}
	function _() {
		let e = q(p).trim() === "" ? a() : Number(q(p)), t = Number.isFinite(e) ? g(e) : a();
		X(h, void 0), X(f, !1), X(p, String(t)), t !== a() && d()(t);
	}
	function y(e) {
		(e.key === "Enter" || e.key === "Escape") && (e.preventDefault(), e.key === "Escape" && X(p, String(a())), e.currentTarget.blur());
	}
	function b(e) {
		e.pointerType !== "mouse" || e.button !== 0 || q(f) || (X(h, {
			pointer: e.pointerId,
			startX: e.clientX,
			value: a(),
			moved: !1
		}), e.currentTarget.setPointerCapture(e.pointerId));
	}
	function x(e) {
		if (q(h)?.pointer !== e.pointerId) return;
		let t = e.clientX - q(h).startX;
		!q(h).moved && Math.abs(t) < 4 || (P(h, q(h).moved = !0), X(p, String(g(q(h).value + t))));
	}
	function C(e) {
		if (q(h)?.pointer !== e.pointerId) return;
		let t = q(h).moved;
		X(h, void 0), t && e.currentTarget.blur();
	}
	function T(e) {
		q(h)?.pointer === e.pointerId && (X(p, String(a())), C(e));
	}
	W(() => (q(f), M(a())), () => {
		q(f) || X(p, String(a()));
	}), ve(), t();
	var D = es();
	v(D);
	let O;
	R(() => {
		u(D, "id", r()), O = w(D, 1, "egui-number-control", null, O, { dragging: q(h)?.moved }), u(D, "min", o()), u(D, "max", s()), D.disabled = c(), u(D, "aria-label", i()), m(D, q(p));
	}), pe("focus", D, () => X(f, !0)), pe("blur", D, _), K("input", D, (e) => X(p, e.currentTarget.value)), K("keydown", D, y), K("pointerdown", D, b), K("pointermove", D, x), K("pointerup", D, C), pe("pointercancel", D, T), E(e, D), S();
}
ge([
	"input",
	"keydown",
	"pointerdown",
	"pointermove",
	"pointerup"
]);
// src/options/SharedSettings.svelte
var ns = y("<!> <!>", 1), rs = y("<div class=\"tool-settings-heading\"> </div> <div class=\"shared-setting-path\"> </div> <!>", 1), is = y("<label class=\"tool-settings-row\"><input type=\"radio\" name=\"cache-mode\"/> <span> </span></label>"), as = y("<div class=\"shared-setting-path\"> </div> <!>", 1), os = y("<div class=\"shared-setting-path\"> </div>"), ss = y("<div class=\"tool-settings-heading\"> </div> <!> <!> <p class=\"tool-settings-hint\"> </p> <!>", 1), cs = y("<div class=\"tool-settings-heading\"> </div> <label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label>", 1), ls = y("<div class=\"tool-settings-heading\"> </div> <div class=\"shared-option-row\"><label for=\"shared-playlist-count\"> </label> <div class=\"playlist-limit-controls\"><label class=\"tool-settings-row\"><input type=\"checkbox\"/> <span> </span></label> <!></div></div>", 1), us = y("<div class=\"tool-settings-heading\"> </div> <div class=\"shared-option-row\"><label for=\"shared-unknown-size-formats\"> </label> <select id=\"shared-unknown-size-formats\" class=\"shared-select-field\"><option> </option><option> </option></select></div>", 1), ds = y("<div class=\"tool-settings-heading\"> </div> <!>", 1), fs = y("<!> <div><!> <!> <!> <!> <!></div> <div><!></div> <!>", 1), ps = y("<!> <!> <!> <!> <!>", 1);
function ms(e, r) {
	l(r, !1);
	let o = Z(), c = Y(r, "section", 8), p = Z(), h = Z({}), g = Z({}), y = Z(!1), x = Z(""), C = Z(!1), w, O, k = Z(!1), j = Z(0), N = !1, P = Promise.resolve(), F = Z(!1), L = [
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
	], B = [
		"cacheMode",
		"cacheDirectory",
		"autoUpdateDependencies",
		"batchLimitEnabled",
		"batchLimitCount",
		"unknownFilesizeFormatPolicy"
	], ee = [...L, ...B], te = [
		["yt_dlp_default", "sharedCacheDefault"],
		["windows_temp", "sharedCacheWindows"],
		["v2_cache", "sharedCacheCustom"]
	];
	i(() => (le(), () => {
		N = !0, clearTimeout(O), w?.disconnect();
	}));
	function ne(e, t = {}) {
		e.downloadDirectory && e.downloadDirectory !== q(p)?.downloadDirectory && chrome.storage.local.set({ v2DownloadDirectory: e.downloadDirectory }).catch(console.warn), X(p, e), chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_TOOL_STATUS",
			data: { dependencies: e.dependencies }
		}).catch(console.warn);
		let n = Object.fromEntries(ee.filter((t) => t in e).map((t) => [t, e[t]]));
		X(g, Object.fromEntries(Object.entries(n).map(([e, n]) => [e, !(e in q(g)) || n === null || q(g)[e] === q(h)[e] || q(g)[e] === t[e] ? n : q(g)[e]]))), X(h, n);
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
		X(x, Q("sharedSettingsFailed", { message: e.message })), X(C, !0);
	}
	function ae() {
		if (N || w) return;
		let e = chrome.runtime.connectNative(Ge);
		w = e, e.onMessage.addListener((t) => {
			if (!N) {
				if (t.ok) X(j, q(j) + 1), X(k, !1), ne(t.data);
				else {
					if (w = void 0, e.disconnect(), !q(j) && /action is not supported/i.test(t.message || "")) {
						X(k, !0);
						return;
					}
					ie(Error(t.message || Q("hostRejected"))), q(j) && (O = setTimeout(ae, 1500));
				}
			}
		}), e.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError;
			N || w !== e || (w = void 0, q(j) ? O = setTimeout(ae, 1500) : t && ie(t));
		}), e.postMessage({ action: "watchSharedSettings" });
	}
	function oe() {
		clearTimeout(O);
		let e = w;
		w = void 0, e?.disconnect();
	}
	async function ce(e, t, n) {
		if (!q(y)) {
			X(y, !0), X(x, ""), X(C, !1);
			try {
				n(await re(e, t));
			} catch (e) {
				ie(e);
			} finally {
				X(y, !1);
			}
		}
	}
	function le() {
		return ce("getSharedSettings", {}, (e) => {
			ne(e), ae();
		});
	}
	function ue(e, t, n = !0) {
		Object.hasOwn(q(h), e) && (X(g, {
			...q(g),
			[e]: t
		}), n && me([e]));
	}
	function de() {
		if (window.confirm(Q("sharedClearCacheConfirm"))) return ce("clearSharedCache", {}, ({ entries: e }) => {
			X(x, Q("sharedCacheCleared", { count: e }));
		});
	}
	function fe() {
		return ce("chooseSharedCacheDirectory", {}, ({ cacheDirectory: e }) => {
			e && (X(g, {
				...q(g),
				cacheMode: "v2_cache",
				cacheDirectory: e
			}), me(["cacheMode", "cacheDirectory"]));
		});
	}
	function pe(e) {
		N || q(y) || q(F) || !q(p)?.downloadConversion || (X(F, !0), X(x, ""), X(C, !1), P = P.then(async () => {
			try {
				if (N) return;
				let t = q(j), n = await re("updateSharedSettings", { settings: e });
				if (N) return;
				t === q(j) && ne({
					...n,
					protocol: n.protocol ?? q(p).protocol,
					applicationVersion: n.applicationVersion ?? q(p).applicationVersion
				}), X(x, Q("sharedSettingsSaved")), X(C, !1);
			} catch (e) {
				N || ie(e);
			} finally {
				X(F, !1);
			}
		}));
	}
	function me(e) {
		let t = Object.fromEntries(e.map((e) => [e, q(g)[e]]));
		P = P.then(async () => {
			if (N) return;
			let e = Object.fromEntries(Object.entries(t).filter(([e, t]) => t !== q(h)[e]));
			if (!Object.keys(e).length) return;
			let n = q(j);
			try {
				let t = await re("updateSharedSettings", { settings: e });
				ne(n === q(j) ? {
					...t,
					protocol: t.protocol ?? q(p).protocol,
					applicationVersion: t.applicationVersion ?? q(p).applicationVersion
				} : q(p), e), X(x, Q("sharedSettingsSaved")), X(C, !1);
			} catch (e) {
				ie(e);
			}
		});
	}
	W(() => (M(c()), q(g), q(h)), () => {
		X(o, (c() === "advanced" ? L : B).filter((e) => e in q(g) && q(g)[e] !== q(h)[e]));
	}), ve(), t();
	var he = ps(), ge = U(he), _e = (e) => {
		var t = ns(), n = U(t);
		xo(n, {});
		var r = A(n, 2), i = (e) => {
			To(e, {
				get version() {
					return q(p), I(() => q(p).applicationVersion);
				},
				pauseWatch: oe,
				resumeWatch: ae
			});
		}, a = be(() => (q(p), I(() => q(p)?.protocol?.capabilities?.includes("application.update.v1")))), o = (e) => {
			V(e, {
				inset: !0,
				class: "tool-settings-hint",
				children: (e, t) => {
					s();
					var n = z();
					R((e) => D(n, e), [() => (M(Q), I(() => Q("applicationUpdateUnavailable")))]), E(e, n);
				},
				$$slots: { default: !0 }
			});
		};
		J(r, (e) => {
			q(a) ? e(i) : q(p) && e(o, 1);
		}), E(e, t);
	};
	J(ge, (e) => {
		c() === "about" && e(_e);
	});
	var ye = A(ge, 2), xe = (e) => {
		var t = fs(), r = U(t), i = (e) => {
			Wo(e, {
				get settings() {
					return q(p);
				},
				get draft() {
					return q(g);
				},
				get busy() {
					return q(y);
				},
				get conversionSaving() {
					return q(F);
				},
				onEdit: ue,
				onCommit: (e) => me([e]),
				onConversionEdit: pe
			});
		};
		J(r, (e) => {
			c() === "advanced" && e(i);
		});
		var l = A(r, 2), h = G(l);
		V(h, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = rs(), r = U(n), i = H(r, !0), a = A(r, 2), o = H(a, !0), c = A(a, 2);
				se(c, {
					small: !0,
					outline: !0,
					get disabled() {
						return q(y);
					},
					onClick: () => {
						let e = q(j);
						return ce("chooseDirectory", {}, ({ directory: t }) => {
							t && e === q(j) && X(p, {
								...q(p),
								downloadDirectory: t
							});
						});
					},
					children: (e, t) => {
						s();
						var n = z();
						R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedChooseFolder")))]), E(e, n);
					},
					$$slots: { default: !0 }
				}), R((e) => {
					D(i, e), D(o, (q(p), I(() => q(p).downloadDirectory)));
				}, [() => (M(Q), I(() => Q("sharedDownloadDirectory")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var x = A(h, 2);
		V(x, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var r = ss(), i = U(r), a = H(i, !0), o = A(i, 2);
				T(o, 1, () => te, d, (e, t) => {
					var r = be(() => n(q(t), 2));
					let i = () => q(r)[0], a = () => q(r)[1];
					var o = is(), s = G(o);
					v(s);
					var c = A(s, 2), l = H(c, !0);
					_(o), R((e) => {
						m(s, i()), f(s, (q(g), i(), I(() => q(g).cacheMode === i()))), s.disabled = q(y), D(l, e);
					}, [() => (M(Q), a(), I(() => Q(a())))]), K("click", s, (e) => {
						i() === "v2_cache" && q(g).cacheDirectory === q(p).cacheDefaultDirectory && (e.preventDefault(), fe());
					}), K("change", s, () => ue("cacheMode", i())), E(e, o);
				});
				var c = A(o, 2), l = (e) => {
					var t = as(), n = U(t), r = H(n, !0), i = A(n, 2);
					se(i, {
						small: !0,
						outline: !0,
						get disabled() {
							return q(y);
						},
						onClick: fe,
						children: (e, t) => {
							s();
							var n = z();
							R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedChooseFolder")))]), E(e, n);
						},
						$$slots: { default: !0 }
					}), R(() => D(r, (q(g), I(() => q(g).cacheDirectory)))), E(e, t);
				}, u = (e) => {
					var t = os(), n = H(t, !0);
					R(() => D(n, (q(p), I(() => q(p).cacheDefaultDirectory)))), E(e, t);
				}, h = (e) => {
					var t = os(), n = H(t, !0);
					R(() => D(n, (q(p), I(() => q(p).cacheWindowsDirectory)))), E(e, t);
				};
				J(c, (e) => {
					q(g), I(() => q(g).cacheMode === "v2_cache") ? e(l) : (q(g), q(p), I(() => q(g).cacheMode === "yt_dlp_default" && q(p).cacheDefaultDirectory) ? e(u, 1) : (q(g), q(p), I(() => q(g).cacheMode === "windows_temp" && q(p).cacheWindowsDirectory) && e(h, 2)));
				});
				var b = A(c, 2), x = H(b, !0), S = A(b, 2), C = (e) => {
					se(e, {
						small: !0,
						outline: !0,
						get disabled() {
							return q(y);
						},
						onClick: de,
						children: (e, t) => {
							s();
							var n = z();
							R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedClearCache")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
				};
				J(S, (e) => {
					q(p), I(() => q(p).canClearCache) && e(C);
				}), R((e, t) => {
					D(a, e), D(x, t);
				}, [() => (M(Q), I(() => Q("sharedCache"))), () => (M(Q), I(() => Q("sharedCacheRestartHint")))]), E(e, r);
			},
			$$slots: { default: !0 }
		});
		var S = A(x, 2);
		V(S, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = cs(), r = U(n), i = H(r, !0), a = A(r, 2), o = G(a);
				v(o);
				var s = A(o, 2), c = H(s, !0);
				_(a), R((e, t) => {
					D(i, e), f(o, (q(g), I(() => q(g).autoUpdateDependencies))), o.disabled = q(y), D(c, t);
				}, [() => (M(Q), I(() => Q("sharedBehavior"))), () => (M(Q), I(() => Q("sharedAutoUpdateDownloadTools")))]), K("change", o, (e) => ue("autoUpdateDependencies", e.currentTarget.checked)), E(e, n);
			},
			$$slots: { default: !0 }
		});
		var w = A(S, 2), O = (e) => {
			V(e, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					var n = ls(), r = U(n), i = H(r, !0), o = A(r, 2), s = G(o), c = H(s, !0), l = A(s, 2), u = G(l), d = G(u);
					v(d);
					var p = A(d, 2), m = H(p, !0);
					_(u);
					var h = A(u, 2);
					{
						let e = a(() => (M(Q), I(() => Q("sharedPlaylistCount")))), t = a(() => (q(y), q(g), I(() => q(y) || !q(g).batchLimitEnabled)));
						ts(h, {
							id: "shared-playlist-count",
							get label() {
								return q(e);
							},
							min: 1,
							max: I(() => 2 ** 53 - 1),
							get disabled() {
								return q(t);
							},
							get value() {
								return q(g), I(() => q(g).batchLimitCount);
							},
							onCommit: (e) => ue("batchLimitCount", e)
						});
					}
					_(l), _(o), R((e, t, n) => {
						D(i, e), D(c, t), f(d, (q(g), I(() => q(g).batchLimitEnabled))), d.disabled = q(y), D(m, n);
					}, [
						() => (M(Q), I(() => Q("sharedPlaylist"))),
						() => (M(Q), I(() => Q("sharedPlaylistCount"))),
						() => (M(Q), I(() => Q("sharedPlaylistLimit")))
					]), K("change", d, (e) => ue("batchLimitEnabled", e.currentTarget.checked)), E(e, n);
				},
				$$slots: { default: !0 }
			});
		};
		J(w, (e) => {
			"batchLimitEnabled" in q(g) && e(O);
		});
		var k = A(w, 2), N = (e) => {
			V(e, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					var n = us(), r = U(n), i = H(r, !0), a = A(r, 2), o = G(a), s = H(o, !0), c = A(o, 2), l = G(c), u = H(l, !0);
					l.value = l.__value = "off";
					var d = A(l), f = H(d, !0);
					d.value = d.__value = "filter", _(c);
					var p;
					b(c), _(a), R((e, t, n, r) => {
						D(i, e), D(s, t), c.disabled = q(y), D(u, n), D(f, r), p !== (p = (q(g), I(() => q(g).unknownFilesizeFormatPolicy))) && (c.value = (c.__value = p) ?? "", Se(c, p));
					}, [
						() => (M(Q), I(() => Q("sharedFormatList"))),
						() => (M(Q), I(() => Q("sharedUnknownSizeFormats"))),
						() => (M(Q), I(() => Q("sharedUnknownSizeShow"))),
						() => (M(Q), I(() => Q("sharedUnknownSizeFilter")))
					]), K("change", c, (e) => ue("unknownFilesizeFormatPolicy", e.currentTarget.value)), E(e, n);
				},
				$$slots: { default: !0 }
			});
		};
		J(k, (e) => {
			"unknownFilesizeFormatPolicy" in q(g) && e(N);
		}), _(l);
		var P = A(l, 2), L = G(P);
		V(L, {
			inset: !0,
			class: "tool-settings",
			children: (e, t) => {
				var n = ds(), r = U(n), i = H(r, !0);
				$o(A(r, 2), {
					get tools() {
						return q(p), I(() => q(p).dependencies);
					},
					get disabled() {
						return q(y);
					},
					onRows: (e) => X(p, {
						...q(p),
						dependencies: e
					})
				}), R((e) => D(i, e), [() => (M(Q), I(() => Q("sharedDependencyTools")))]), E(e, n);
			},
			$$slots: { default: !0 }
		}), _(P);
		var B = A(P, 2), ee = (e) => {
			V(e, {
				inset: !0,
				class: "tool-settings",
				children: (e, t) => {
					se(e, {
						small: !0,
						fill: !0,
						get disabled() {
							return q(y);
						},
						onClick: () => me(q(o)),
						children: (e, t) => {
							s();
							var n = z();
							R((e) => D(n, e), [() => (M(Q), I(() => Q("save")))]), E(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		};
		J(B, (e) => {
			q(C), q(o), M(c()), I(() => q(C) && q(o).length && (c() === "advanced" || c() === "options")) && e(ee);
		}), R(() => {
			u(l, "hidden", c() !== "options"), u(P, "hidden", c() !== "about");
		}), E(e, t);
	}, Ce = (e) => {
		V(e, {
			inset: !0,
			children: (e, t) => {
				se(e, {
					small: !0,
					outline: !0,
					onClick: le,
					children: (e, t) => {
						s();
						var n = z();
						R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedReloadSettings")))]), E(e, n);
					},
					$$slots: { default: !0 }
				});
			},
			$$slots: { default: !0 }
		});
	};
	J(ye, (e) => {
		q(p) ? e(xe) : q(y) || e(Ce, 1);
	});
	var we = A(ye, 2), Te = (e) => {
		V(e, {
			inset: !0,
			role: "status",
			children: (e, t) => {
				s();
				var n = z();
				R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedSettingsWorking")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	J(we, (e) => {
		(q(y) || q(F)) && e(Te);
	});
	var Ee = A(we, 2), De = (e) => {
		V(e, {
			inset: !0,
			class: "tool-settings-hint",
			children: (e, t) => {
				s();
				var n = z();
				R((e) => D(n, e), [() => (M(Q), I(() => Q("sharedSettingsWatchUnavailable")))]), E(e, n);
			},
			$$slots: { default: !0 }
		});
	};
	J(Ee, (e) => {
		q(k) && e(De);
	});
	var Oe = A(Ee, 2), ke = (e) => {
		{
			let t = a(() => q(C) ? "error-message" : "");
			V(e, {
				inset: !0,
				role: "status",
				get class() {
					return q(t);
				},
				children: (e, t) => {
					s();
					var n = z();
					R(() => D(n, q(x))), E(e, n);
				},
				$$slots: { default: !0 }
			});
		}
	};
	J(Oe, (e) => {
		q(x) && e(ke);
	}), E(e, he), S();
}
ge(["click", "change"]);
// src/options/SettingsPage.svelte
var hs = y("<button type=\"button\"> </button>"), gs = y("<div><!></div>"), _s = y("<!> <div class=\"options-content\"><!> <!> <div><!></div></div>", 1);
function vs(e, r) {
	l(r, !1);
	let o = Z(location.hash === "#about" ? "about" : "extension"), s = Z(q(o) !== "extension"), c = [
		["extension", "extensionOptionsTab"],
		["advanced", "advancedOptionsTab"],
		["options", "generalOptionsTab"],
		["about", "aboutOptionsTab"]
	];
	i(() => {
		document.title = `${Q("settings")} · yt-dlp-gui`;
	});
	function f(e) {
		X(o, e), e !== "extension" && X(s, !0);
	}
	t(), le(e, {
		name: "settings",
		class: "options-page",
		children: (e, t) => {
			var r = _s(), i = U(r);
			{
				let e = a(() => Q("settings"));
				me(i, { get title() {
					return q(e);
				} });
			}
			var l = A(i, 2), p = G(l);
			V(p, {
				inset: !0,
				children: (e, t) => {
					j(e, {
						strong: !0,
						children: (e, t) => {
							var r = O(), i = U(r);
							T(i, 1, () => c, d, (e, t) => {
								var r = be(() => n(q(t), 2));
								let i = () => q(r)[0], a = () => q(r)[1];
								var s = hs();
								let c;
								var l = H(s, !0);
								R((e) => {
									c = w(s, 1, "button", null, c, { "button-active": q(o) === i() }), u(s, "aria-pressed", q(o) === i()), D(l, e);
								}, [() => Q(a())]), K("click", s, () => f(i())), E(e, s);
							}), E(e, r);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
			var m = A(p, 2), h = (e) => {
				var t = gs();
				ms(G(t), { get section() {
					return q(o);
				} }), _(t), R(() => u(t, "hidden", q(o) === "extension")), E(e, t);
			};
			J(m, (e) => {
				q(s) && e(h);
			});
			var g = A(m, 2);
			go(G(g), {}), _(g), _(l), R(() => u(g, "hidden", q(o) !== "extension")), E(e, r);
		},
		$$slots: { default: !0 }
	}), S();
}
ge(["click"]);
// src/popup/App.svelte
function ys(e, n) {
	l(n, !1);
	let r = Y(n, "navigation", 28, () => ({
		key: null,
		route: "/"
	})), a = Y(n, "options", 8, !1), o = matchMedia("(prefers-color-scheme: dark)"), s = Z(o.matches), c = {
		name: "yt-dlp-gui",
		id: "me.kannagi.ytdlpgui.extension",
		theme: "md",
		touch: he,
		routes: a() ? [{
			path: "/",
			component: vs
		}] : co,
		smartSelect: {
			openIn: "page",
			closeOnSelect: !0,
			scrollToSelectedItem: !0,
			searchbar: !1
		}
	};
	i(() => {
		let e = (e) => {
			X(s, e.matches);
		};
		if (o.addEventListener("change", e), a()) return $.initOptions(), () => {
			o.removeEventListener("change", e), $.destroy();
		};
		let t = !1, n = null, i = 0, c = $.subscribe((e) => {
			e.pageResetRevision !== i && (i = e.pageResetRevision, r(r().route = "/", !0), n && n.currentRoute?.url !== "/" && n.back("/", {
				force: !0,
				animate: !1
			}));
		}), l = (e) => {
			t || dt(chrome.storage.session, r(), e?.url).catch(() => {});
		};
		return xe((e) => {
			t || (n = e.views.main?.router, n && (r().route !== "/" && n.navigate(r().route, { animate: !1 }), n.on("routeChange", l)));
		}), $.init(), () => {
			o.removeEventListener("change", e), t = !0, c(), n?.off("routeChange", l), $.destroy();
		};
	}), t(), k(e, x(() => c, {
		get dark() {
			return q(s);
		},
		children: (e, t) => {
			ye(e, {
				main: !0,
				url: "/",
				class: "popup-view"
			});
		},
		$$slots: { default: !0 }
	})), S();
}
N.use(ce), Le();
var bs = document.getElementById("app");
if (bs.hasAttribute("data-options")) p(ys, {
	target: bs,
	props: { options: !0 }
});
else {
	let e = rt(bs), t = await ut(chrome.tabs, chrome.storage.session, (e, t) => chrome.runtime.sendMessage({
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
	p(ys, {
		target: bs,
		props: { navigation: t }
	}), window.addEventListener("unload", e, { once: !0 });
}
