import { n as e } from "./i18n-DqsKgUCh.js";
// src/shared/recognition-client.ts
var t = "url.recognize";
async function n(e) {
	let n = await chrome.runtime.sendMessage({
		type: t,
		url: e
	});
	if (!n?.ok) throw Error(n?.error || "Background recognition unavailable");
	return n.value;
}
// src/popup/format-picker-display.js
function r(e, t) {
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
function i(e) {
	return e.fps != null && Number.isFinite(Number(e.fps)) ? `${Number(e.fps)}fps` : "";
}
function a(e) {
	return e.sampleRate != null && Number.isInteger(Number(e.sampleRate)) ? `${Number(e.sampleRate)}Hz` : "Unknow";
}
function o(e) {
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
function s(e) {
	let t = String(e || "").match(/^(\d+)x(\d+)$/);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function c(e) {
	let [t, n] = o(e).split(" ");
	return Math.trunc(Number(t || 0) * 1024 ** Math.max(0, [
		"B",
		"KB",
		"MB",
		"GB",
		"TB"
	].indexOf(n)));
}
function l(e, t, n, r) {
	let i = new Set(t), a = (e?.formats || []).filter((e) => i.has(e)), l = (e) => o(e) !== "";
	return r === "filter" && a.some(l) && (a = a.filter(l)), n || e?.formatsSorted ? a : a.sort((e, t) => s(t.resolution) - s(e.resolution) || c(t) - c(e) || (String(e.id) < String(t.id) ? -1 : +(String(e.id) > String(t.id))));
}
function u(e, t) {
	return (t ? [
		String(e.language || "").trim(),
		a(e),
		r(e, !0),
		o(e)
	] : [
		e.resolution,
		e.dynamicRange,
		i(e),
		r(e, !1),
		o(e)
	]).map((e) => e || "—");
}
// src/shared/format-solver.ts
var d = "format-solver";
function f(e) {
	let t = e.formats.map((t) => ({
		id: t.id,
		kind: t.kind,
		ext: t.ext ?? "",
		resolution: t.resolution ?? "",
		dynamicRange: t.dynamicRange ?? "",
		language: t.language?.trim() ?? "",
		codec: r(t, e.audio),
		fps: i(t),
		sampleRate: a(t)
	})), n, o, s = !1, c;
	function l() {
		n?.disconnect(), n = void 0, c?.reject(/* @__PURE__ */ Error("Format solver disconnected")), c = void 0;
	}
	function u() {
		let e = chrome.runtime.connect({ name: d });
		return e.onDisconnect.addListener(() => {
			chrome.runtime.lastError, n === e && l();
		}), e.onMessage.addListener((t) => {
			if (n !== e || !c) return;
			let r = c;
			c = void 0, t.error ? r.reject(Error(t.error)) : (o = t.value.filters, r.resolve(t.value));
		}), e;
	}
	function f(r) {
		return new Promise((i, a) => {
			if (s || c) throw Error("Format solver unavailable");
			let d = n ? void 0 : {
				...e,
				formats: t
			};
			n ??= u(), c = {
				resolve: i,
				reject: a
			};
			try {
				n.postMessage({
					candidates: d,
					change: r,
					filters: o
				});
			} catch {
				l();
			}
		});
	}
	return {
		solve: f,
		close() {
			s = !0, l();
		}
	};
}
// src/shared/download-chapter-range.js
function p(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters.length : 0;
	return !Array.isArray(t.chapterIndices) || n === 0 ? [] : [...new Set(t.chapterIndices)].filter((e) => Number.isSafeInteger(e) && e >= 0 && e < n).sort((e, t) => e - t);
}
function m(e, t = {}) {
	let n = Array.isArray(e?.chapters) ? e.chapters : [], r = p(e, t), i = [];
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
function h(e) {
	if (e == null || e === "") return null;
	let t = Number(e);
	return Number.isSafeInteger(t) && t >= 0 ? t : null;
}
function g(e = {}) {
	let t = h(e.rangeStartSeconds), n = h(e.rangeEndSeconds);
	return t !== null && n !== null && n > t ? {
		startSeconds: t,
		endSeconds: n
	} : null;
}
function _(e) {
	let t = String(e || "").trim();
	if (!t) return null;
	let n = t.split(":");
	if (n.length < 1 || n.length > 3 || n.some((e) => !/^\d+$/.test(e))) return null;
	let r = n.map(Number);
	return r.some((e) => !Number.isSafeInteger(e)) || n.length >= 2 && r.at(-1) >= 60 || n.length === 3 && r[1] >= 60 ? null : n.length === 1 ? r[0] : n.length === 2 ? r[0] * 60 + r[1] : r[0] * 3600 + r[1] * 60 + r[2];
}
function v(e) {
	let t = h(e) || 0;
	return [
		Math.floor(t / 3600),
		Math.floor(t % 3600 / 60),
		t % 60
	].map((e) => String(e).padStart(2, "0")).join(":");
}
// src/shared/download-sections.js
function y(e) {
	if (Number.isSafeInteger(e?.durationMillis) && e.durationMillis > 0) return e.durationMillis;
	let t = _(e?.duration), n = Math.max(0, ...(e?.chapters || []).map((e) => Number(e.endMillis) || 0));
	return Math.max(t === null ? 0 : t * 1e3, n) || null;
}
function b(e, t = {}) {
	let n = g(t), r = Array.isArray(t.customTimeRanges) ? t.customTimeRanges : n ? [{
		startMillis: n.startSeconds * 1e3,
		endMillis: n.endSeconds * 1e3
	}] : [], i = y(e);
	return x(r.filter((e) => e && Number.isSafeInteger(e.startMillis) && Number.isSafeInteger(e.endMillis) && e.startMillis >= 0 && e.endMillis > e.startMillis && (i === null || e.endMillis <= i)));
}
function x(e) {
	let t = /* @__PURE__ */ new Set();
	return e.map(({ startMillis: e, endMillis: t }) => ({
		startMillis: e,
		endMillis: t
	})).sort((e, t) => e.startMillis - t.startMillis).filter((e) => {
		let n = `${e.startMillis}:${e.endMillis}`;
		return !t.has(n) && (t.add(n), !0);
	});
}
function S(e, t) {
	return x([...m(e, t), ...b(e, t)]);
}
function ee(t, n) {
	let r = p(t, n).length, i = b(t, n).length;
	if (!r && !i) return e("fullVideo");
	let a = Math.max(1, S(t, n).length);
	return e(r && i ? "rangeSummaryCombined" : r ? "rangeSummaryChapters" : "rangeSummaryCustom", {
		chapters: r,
		ranges: i,
		outputs: a
	});
}
function C(e) {
	return v(Math.floor(e / 1e3)) + (e % 1e3 ? `.${String(e % 1e3).padStart(3, "0")}` : "");
}
function te(e, t, n, r) {
	let i = Math.max(0, Math.min(t, Math.round(e)));
	if (!t || n <= 0 || i === 0 || i === t) return i;
	let a = r.flatMap((e) => [e.startMillis, e.endMillis]).filter((e) => Number.isFinite(e) && e > 0 && e < t).sort((e, t) => e - t);
	if (!a.length) return i;
	let o = a.reduce((e, t) => Math.abs(t - i) < Math.abs(e - i) ? t : e, a[0]);
	return Math.abs(o - i) <= Math.round(t * 10 / n) ? o : i;
}
// src/shared/media-download-options.js
function w(e) {
	let t = String(e.resolution || "").match(/(\d+)\s*x\s*(\d+)/i);
	return t ? Number(t[1]) * Number(t[2]) : 0;
}
function T(e, t) {
	let n = Number(e[t]);
	return Number.isFinite(n) ? n : 0;
}
function E(e, t) {
	return w(t) - w(e) || T(t, "fps") - T(e, "fps") || T(t, "bitrate") - T(e, "bitrate") || T(t, "filesize") - T(e, "filesize");
}
function D(e, t) {
	return T(t, "bitrate") - T(e, "bitrate") || T(t, "sampleRate") - T(e, "sampleRate") || T(t, "filesize") - T(e, "filesize");
}
function O(e, t) {
	let n = e.formats || [];
	if (t === "audio") {
		let t = n.filter((e) => e.kind === "audio" && j(e)), r = n.filter((e) => e.kind === "muxed" && j(e)), i = t.length ? t : r;
		return e.formatsSorted ? i : i.sort(D);
	}
	let r = n.filter((e) => e.kind === "video" || e.kind === "muxed");
	return e.formatsSorted ? r : r.sort(E);
}
function k(e) {
	return ["video", "audio"].filter((t) => O(e, t).length > 0);
}
function A(e) {
	return (e.subtitles || []).filter((e) => e.language?.toLowerCase() !== "live_chat");
}
function j(e) {
	return M(e) === "present";
}
function M(e) {
	if ([
		"present",
		"absent",
		"unknown"
	].includes(e.audioPresence)) return e.audioPresence;
	let t = String(e.audioCodec || (e.kind === "audio" ? e.codec : "")).trim().toLowerCase();
	return t && t !== "none" || Number(e.sampleRate) > 0 ? "present" : e.kind === "video" ? "unknown" : "absent";
}
function N(e, t) {
	let n = String(e || "").trim().toLowerCase();
	return t.some((e) => n.startsWith(e));
}
function P(e) {
	return [...new Set(e.filter(Boolean))];
}
function F(e) {
	let t = e?.audioCodec || e?.codec;
	return N(t, ["mp4a", "aac"]) ? "m4a" : N(t, ["opus"]) ? "opus" : N(t, ["vorbis"]) ? "vorbis" : N(t, ["mp3"]) ? "mp3" : [
		"m4a",
		"opus",
		"aac",
		"mp3",
		"flac",
		"vorbis",
		"alac"
	].includes(e?.audioExt || e?.ext) ? e.audioExt || e.ext : "m4a";
}
function I(e, t) {
	let n = e.formats || [];
	if (t.contentKind === "audio") return P([
		F(n.find((e) => e.id === t.audioFormatId)),
		"mp3",
		"m4a",
		"flac",
		"opus",
		"aac",
		"vorbis",
		"alac"
	]);
	let r = n.find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : n.find((e) => e.id === t.audioFormatId), a = [
		"mp4",
		"webm",
		"mkv",
		"mov",
		"flv"
	].includes(t.solverOutput) ? [t.solverOutput] : [];
	return N(r?.codec, [
		"h264",
		"h.264",
		"avc",
		"hevc",
		"h265",
		"h.265",
		"av1",
		"av01"
	]) && N(i?.audioCodec || i?.codec, [
		"aac",
		"mp4a",
		"mp3"
	]) && a.push("mp4"), N(r?.codec, [
		"vp8",
		"vp9",
		"vp09",
		"av1",
		"av01"
	]) && N(i?.audioCodec || i?.codec, ["opus", "vorbis"]) && a.push("webm"), r?.kind === "muxed" && [
		"mp4",
		"webm",
		"mkv"
	].includes(r.ext) && a.unshift(r.ext), !i && [
		"mp4",
		"webm",
		"mkv"
	].includes(r?.ext) && a.unshift(r.ext), P([...a, "mkv"]);
}
function L(e, t) {
	return t.outputFormat ? t.outputFormat : I(e, t).at(0) || (t.contentKind === "audio" ? "m4a" : "mkv");
}
function ne(e, t = "unknown") {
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
function R(t, n) {
	if (t.resolution === "resolving") throw Error(e("playlistResolving"));
	if (!n.contentKind) throw Error(e("noFormats"));
	if (n.useRecommendedFormat) return {
		action: "download",
		url: t.url,
		title: t.title,
		fileName: n.fileName?.trim() || t.title,
		contentKind: n.contentKind,
		useRecommendedFormat: !0,
		outputFormat: "",
		playlistScope: "current",
		thumbnailMode: n.thumbnailMode,
		chapterMode: n.chapterMode
	};
	let r = n.contentKind === "audio", i = t.formats || [], a = r ? null : i.find((e) => e.id === n.videoFormatId), o = i.find((e) => e.id === n.audioFormatId);
	if (r && !o) throw Error(e("selectAudioFormat"));
	if (!r && !a) throw Error(e("selectVideoFormat"));
	let s = i.some((e) => e.kind === "audio" && j(e));
	if (!r && a.kind === "video" && s && (!o || o.kind !== "audio")) throw Error(e("selectMergeAudioFormat"));
	let c = !r && a.kind === "muxed", l = S(t, n), u = [
		"off",
		"download",
		"embed"
	].includes(n.chapterMode) ? n.chapterMode : n.splitChapters ? "download" : "off";
	return {
		action: "download",
		url: t.url,
		title: t.title,
		fileName: typeof n.fileName == "string" && n.fileName.trim() ? n.fileName.trim() : t.title,
		contentKind: n.contentKind,
		videoFormatId: r ? "" : a.id,
		videoExt: r ? "" : a.ext || "",
		videoIsMuxed: c,
		audioFormatId: r ? o.id : c ? "" : o?.id || "",
		audioExt: r ? o.audioExt || o.ext || "" : c ? "" : o?.ext || "",
		subtitleLanguage: r ? "" : n.subtitleLanguage || "",
		subtitleAutomatic: !r && !!n.subtitleAutomatic,
		subtitleAutoTranslated: !r && !!(n.subtitleAutomatic && n.subtitleAutoTranslated),
		subtitleMode: !r && n.subtitleLanguage && ["download", "embed"].includes(n.subtitleMode) ? n.subtitleMode : "off",
		thumbnailMode: [
			"off",
			"download",
			"embed"
		].includes(n.thumbnailMode) ? n.thumbnailMode : "off",
		chapterMode: u,
		splitChapters: u !== "off",
		downloadTimeRange: null,
		downloadChapterRanges: l,
		outputFormat: n.outputFormat || L(t, n),
		playlistScope: "current"
	};
}
// src/popup/subtitle-picker-model.js
var z = (e) => e ? e.automatic ? "automatic" : "original" : "none", B = (e) => e ? JSON.stringify([!!e.automatic, e.language]) : "", V = (e) => String(e.sourceLanguage || e.language || ""), re = (e) => `${e.sourceLabel || e.label || e.language} (${V(e)})`;
function ie(t) {
	return t.targetLanguage ? t.targetLabel ? `${t.targetLabel} (${t.targetLanguage})` : t.targetLanguage : t.targetLabel ? t.targetLabel : t.autoTranslated ? t.label || t.language : e("subtitleNoTranslation");
}
function ae(t) {
	return t ? `${e(t.automatic ? "subtitleAutomaticTab" : "subtitleOriginalTab")} / ${ie(t)}` : e("noSubtitles");
}
function oe(e, t = {}) {
	return typeof t.subtitleTrackKey == "string" ? e.find((e) => B(e) === t.subtitleTrackKey) : e.find((e) => e.language === t.subtitleLanguage && (typeof t.subtitleAutomatic != "boolean" || !!e.automatic === t.subtitleAutomatic));
}
var H = (e, t) => e < t ? -1 : +(e > t);
function se(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) z(r) === t && !n.has(V(r)) && n.set(V(r), r);
	return [...n.values()].sort((e, t) => H(e.sourceLabel || e.label || e.language, t.sourceLabel || t.label || t.language) || H(V(e), V(t)));
}
function ce(e, t) {
	let n = (e) => e.targetLanguage ? `${e.targetLabel || e.targetLanguage} (${e.targetLanguage})` : e.autoTranslated ? e.label || e.language : "No translation";
	return e.filter((e) => e.automatic && V(e) === t).sort((e, t) => Number(!!(e.targetLanguage || e.autoTranslated)) - Number(!!(t.targetLanguage || t.autoTranslated)) || H(n(e), n(t)));
}
// src/shared/page-cache-key.js
function U(e) {
	try {
		let t = new URL(e);
		t.hash = "";
		let n = t.hostname.toLowerCase().replace(/^www\./, "");
		return n === "instagram.com" && /^\/(?:p|reel|reels|tv)\/[^/?#]+\/?$/i.test(t.pathname) ? (t.hostname = "www.instagram.com", t.pathname = `${t.pathname.replace(/\/+$/, "")}/`, t.search = "") : (n === "x.com" || n === "twitter.com") && /^\/[^/?#]+\/status\/\d+\/?$/i.test(t.pathname) && (t.search = ""), t.href;
	} catch {
		return String(e || "");
	}
}
// src/popup/popup-download-choice.js
var le = [
	"off",
	"download",
	"embed"
];
function W(e, t = "off") {
	return le.includes(e) ? e : t;
}
function G(e, t, n) {
	return [t, n].find((t) => e.some((e) => e.id === t)) || e[0]?.id || "";
}
function ue(e, t) {
	let n = O(e, "audio");
	return t === "audio" ? n : n.filter((e) => e.kind === "audio");
}
function K(e) {
	return JSON.stringify([U(e.url), String(e.id || "")]);
}
function de(e, t = {}) {
	t.sourceItemIdentity && t.sourceItemIdentity !== K(e) && (t = {});
	let n = e.formatRefresh;
	return !n || t.refreshId === n.id ? t : {
		...t,
		refreshId: n.id,
		videoFormat: n.videoFormat,
		audioFormat: n.audioFormat,
		solverOutput: n.outputFormat
	};
}
function fe(e, t = {}, n) {
	let r = e.formatRefresh && t.refreshId !== e.formatRefresh.id ? e.formatRefresh.outputFormat : null;
	t = de(e, t);
	let i = typeof t.fileName == "string" ? t.fileName : e.defaultFileName || e.title || "", a = W(n?.thumbnailMode);
	if ([
		"basic",
		"resolving",
		"failed"
	].includes(e.resolution)) {
		let t = e.resolution !== "resolving" && !!e.url;
		return {
			contentKind: t ? "video" : "",
			useRecommendedFormat: t,
			videoFormatId: "",
			audioFormatId: "",
			fileName: i,
			outputFormat: "",
			thumbnailMode: a,
			chapterMode: W(n?.chapterMode),
			customTimeRanges: [],
			chapterIndices: []
		};
	}
	let o = O(e, "video"), s = O(e, "audio"), c = o.length ? "video" : s.length ? "audio" : "", l = {
		contentKind: c,
		videoFormatId: c === "video" ? G(o, t.videoFormat, e.defaultVideo) : "",
		audioFormatId: G(c === "audio" ? s : s.filter((e) => e.kind === "audio"), t.audioFormat, e.defaultAudio)
	}, u = p(e, t), d = b(e, t), f = c === "video" ? oe(A(e), t) : null, m = !d.length && !u.length && e.chapterCount > 0 ? W(n?.chapterMode) : "off", h = o.find((e) => e.id === l.videoFormatId), g = (c === "audio" || l.videoFormatId === e.defaultVideo) && (h?.kind === "muxed" || l.audioFormatId === (e.defaultAudio || "")), _ = l.videoFormatId === t.videoFormat && (h?.kind === "muxed" || l.audioFormatId === t.audioFormat);
	l.solverOutput = g ? e.defaultOutput : _ ? t.solverOutput : null;
	let v = c ? I(e, l) : [], y = v.includes(r) ? r : v.includes(t.outputFormat) ? t.outputFormat : v.includes(l.solverOutput) ? l.solverOutput : v[0] || "", x = a === "embed" && y === "webm" && t.outputFormat === "webm" ? "download" : a;
	return {
		...l,
		fileName: i,
		rangeStartSeconds: null,
		rangeEndSeconds: null,
		customTimeRanges: d,
		chapterIndices: u,
		subtitleTrackKey: B(f),
		subtitleLanguage: f?.language || "",
		subtitleAutomatic: !!f?.automatic,
		subtitleAutoTranslated: !!(f?.automatic && f?.autoTranslated),
		subtitleMode: f ? W(n?.subtitleMode) : "off",
		chapterMode: m,
		splitChapters: m !== "off",
		thumbnailMode: x,
		outputFormat: x === "embed" && y === "webm" ? "mkv" : y
	};
}
function pe(e, t) {
	return JSON.stringify([
		K(e),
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
// src/shared/youtube-page-thumbnail.js
function me() {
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
function q(e) {
	try {
		let t = new URL(e);
		if (!/(^|\.)youtube\.com$/i.test(t.hostname)) return "";
		let n = t.pathname === "/watch" ? t.searchParams.get("v") : t.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1];
		return /^[\w-]{11}$/.test(n || "") ? n : "";
	} catch {
		return "";
	}
}
function he(e) {
	let t = q(e?.url);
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
function ge(e, t) {
	let n = q(e?.url);
	if (!n || n !== t?.videoId || n !== q(t?.url)) return e;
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
// src/shared/download-identity.js
function _e(e) {
	let t;
	try {
		t = new URL(e);
	} catch {
		return "";
	}
	if (!["http:", "https:"].includes(t.protocol)) return "";
	if (/(^|\.)youtube\.com$/.test(t.hostname)) {
		let e = q(t);
		if (e) return "yt:" + e;
		let n = t.searchParams.get("list");
		if (n && t.pathname === "/playlist") return "yt-list:" + n;
	} else if (/^(?:www\.)?youtu\.be$/.test(t.hostname)) {
		let e = t.pathname.match(/^\/([\w-]{11})\/?$/)?.[1];
		if (e) return "yt:" + e;
	}
	return t.href;
}
function ve(e) {
	let t = _e(e?.url);
	return t && e.backend === "g" ? "g:" + t : t;
}
// src/shared/item-completion-scope.js
function ye(e, t) {
	return !Number.isInteger(e?.sourceTabId) || !e.sourcePageUrl || !Number.isFinite(e.sourceAnalysisStartedAt) ? null : JSON.stringify([
		e.sourceTabId,
		U(e.sourcePageUrl),
		e.sourceAnalysisStartedAt,
		t
	]);
}
// src/shared/normal-item-completion.js
function J(e, t) {
	return /^y:\d+$/.test(t || "") ? ye(e, t) : null;
}
function be(e, t, n) {
	let r = J(t, n);
	return r && e?.normalItemCompletions?.[r] || null;
}
function xe(e, t) {
	let n = { ...e?.normalItemCompletions };
	for (let e of t) {
		if (e.exportKind || e.action !== "download") continue;
		let t = J(e, e.sourceItemKey);
		t && delete n[t];
	}
	return n;
}
function Se(e, t, n) {
	let r = e.normalItemCompletions || {};
	if (t.exportKind || t.action !== "download" || n.event !== "complete") return r;
	let i = J(t, t.sourceItemKey);
	if (!i || typeof n.outputPath != "string" || !n.outputPath.trim() || typeof t.sourceSelectionKey != "string" || !t.sourceSelectionKey) return r;
	let a = { ...r };
	return delete a[i], a[i] = {
		taskId: e.id,
		sourceItemKey: t.sourceItemKey,
		path: n.outputPath,
		selectionKey: t.sourceSelectionKey
	}, Object.fromEntries(Object.entries(a).slice(-512));
}
function Ce(e, t, n) {
	return Object.values(e?.normalItemCompletions || {}).find((e) => e.taskId === t && e.sourceItemKey === n)?.path || null;
}
// src/shared/gallery-timeline-range.js
function Y(t = {
	kind: "posts",
	count: 10
}) {
	if (t.kind === "all") return { kind: "all" };
	if (t.kind === "posts" && Number.isInteger(Number(t.count)) && Number(t.count) > 0 && Number(t.count) <= 0xffffffff) return {
		kind: "posts",
		count: Number(t.count)
	};
	if (t.kind === "recent" && Number.isInteger(Number(t.days)) && Number(t.days) > 0 && Number(t.days) <= 36500) return {
		kind: "recent",
		days: Number(t.days),
		...t.since != null && t.until != null ? {
			since: t.since,
			until: t.until
		} : {}
	};
	if (t.kind === "since" && /^\d{4}-\d{2}-\d{2}$/.test(t.date) && !t.date.startsWith("0000") && !Number.isNaN(Date.parse(`${t.date}T00:00:00Z`)) && (/* @__PURE__ */ new Date(`${t.date}T00:00:00Z`)).toISOString().slice(0, 10) === t.date) return {
		kind: "since",
		date: t.date
	};
	throw Error(e("rangeInvalid"));
}
function we(t) {
	let n = Y(t);
	return n.kind === "posts" ? e("rangeLatest", { count: n.count }) : n.kind === "recent" ? n.days === 1 ? e("rangeRecent24h") : e("rangeRecentDays", { days: n.days }) : n.kind === "since" ? e("rangeSince", { date: n.date }) : e("rangeAll");
}
function Te(e, t) {
	try {
		return Y(t.galleryRanges?.[e.key]);
	} catch {
		return Y();
	}
}
// src/shared/gallery-item-completion.js
function X(e, t, n) {
	return typeof t == "string" && t.startsWith("g:") ? ye(e, n ? [t, "zip"] : t) : null;
}
function Ee(e) {
	if (!e) return "";
	try {
		return JSON.stringify(Y(e));
	} catch {
		return null;
	}
}
function De(e, t, n) {
	let r = X(t, n);
	return r && e?.galleryItemCompletions?.[r] || null;
}
function Oe(e, t, n, r) {
	let i = X(t, n, r), a = i ? e?.[i] : null;
	return a ? {
		...e,
		[i]: {
			...a,
			superseded: !0
		}
	} : e;
}
function ke(e, t, n, r, i) {
	let a = e.galleryItemCompletions || {}, o = X(t, n, i.archive);
	if (!o || !i.folder && !Number.isInteger(i.lastId)) return a;
	let s = { ...a };
	return delete s[o], s[o] = {
		...i,
		taskId: e.id ?? e.traceId,
		sourceItemKey: n,
		rangeKey: Ee(r)
	}, Object.fromEntries(Object.entries(s).slice(-512));
}
function Ae(e, t, n, r = !1) {
	return Object.values(e?.galleryItemCompletions || {}).find((e) => e.taskId === t && e.sourceItemKey === n && !!e.archive === r)?.folder || null;
}
function je({ sourceTabId: e, url: t }) {
	if (!Number.isInteger(e) || !t) return null;
	let n = `analysis:tab:${e}:source:${U(t)}`;
	return {
		unified: n,
		music: `analysis:tab:${e}:music:${U(t)}`,
		y: `${n}:y`,
		g: `${n}:g`
	};
}
function Me(e, t) {
	let n = (e) => e?.ok && e.data?.request?.schemaVersion === 24;
	if (!n(e)) return t || e || null;
	if (!n(t)) return e;
	let r = e.data.request, i = t.data.request;
	return r.startedAt === i.startedAt ? r.updatedAt === i.updatedAt ? r.status !== "analyzing" && i.status === "analyzing" ? e : t : Number(r.updatedAt || 0) > Number(i.updatedAt || 0) ? e : t : Number(r.startedAt || 0) > Number(i.startedAt || 0) ? e : t;
}
// src/shared/page-snapshot.js
function Ne(e = document, t = location.href) {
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
	let ee = x ? n(b.querySelector("ytd-watch-metadata h1, #title h1")?.textContent) : "", C = b ? x ? b.querySelector("video") : null : e.querySelector("video"), te = C || e.querySelector("audio"), w = s("meta[property=\"og:type\"]").toLowerCase(), T = (Array.isArray(f?.["@type"]) ? f["@type"] : [f?.["@type"]]).map((e) => String(e || "").toLowerCase()), E = _ > 0 || w.includes("video") || T.includes("videoobject"), D = v > 0 || w.includes("audio") || T.includes("audioobject"), O = E && D ? "mixed" : E ? "video" : D ? "audio" : "", k = [...e.querySelectorAll("main video, [role=\"main\"] video, article video")].filter((e) => !e.closest?.("aside, nav, footer, header, [aria-hidden=\"true\"]")), A = x ? C : o && k.length === 1 ? k[0] : o && _ === 1 && (f || w.includes("video")) ? C : null, j = /^https?:\/\/(?:www\.)?instagram\.com\//i.test(t) && /^https?:\/\/[^/]+\/(?:p|reels?|tv)\/[^/?#]+/i.test(t), M = e.querySelector("[role=\"dialog\"]") || e, N = j && M.querySelectorAll("article").length <= 1 ? [...M.querySelectorAll("article img, main img, [role=\"main\"] img")].filter((e) => e.complete && e.naturalWidth >= 160 && e.naturalHeight >= 160).map((e) => l(e.currentSrc || e.src)).filter(Boolean).slice(0, 4) : [], P = r("meta[property=\"og:url\"]"), F = P ? i(P) === i(t) : o, I = r("meta[name=\"twitter:url\"]"), L = I ? i(I) === i(t) : F, ne = [
		...F ? [r("meta[property=\"og:image:secure_url\"]"), r("meta[property=\"og:image\"]")] : [],
		...L ? [r("meta[name=\"twitter:image\"]")] : [],
		...o ? [s("meta[itemprop=\"thumbnailUrl\"]"), e.querySelector("link[rel=\"image_src\"]")?.href] : []
	].map(l).filter(Boolean), R = f?.thumbnailUrl || f?.image, z = [...new Set([
		...(Array.isArray(R) ? R : [R]).slice(0, 8).map(l),
		...p,
		...ne
	].filter(Boolean))], B = [...new Set([
		...N,
		...z,
		l(A?.poster)
	].filter(Boolean))];
	if (y) {
		let t = [
			C?.poster,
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
		title: S ? "" : n(ee || (y ? e.title : "") || s("meta[property=\"og:title\"]") || s("meta[name=\"twitter:title\"]") || f?.name || f?.headline || e.title),
		thumbnailUrl: B[0] || "",
		thumbnailCandidates: B,
		thumbnailMetadataCandidates: z,
		brandingImageUrls: [...new Set(m)],
		creator: c(s("meta[name=\"author\"]") || f?.author || f?.creator || f?.publisher),
		uploadDate: n(f?.uploadDate || f?.datePublished),
		description: n(s("meta[property=\"og:description\"]") || s("meta[name=\"twitter:description\"]") || s("meta[name=\"description\"]") || f?.description),
		contentUrl: l(f?.contentUrl),
		embedUrl: l(f?.embedUrl),
		mediaDurationSeconds: d(A?.duration ?? (_ === 0 ? te?.duration : null)) ?? d(f?.duration),
		mediaWidth: u(A?.videoWidth) || u(s("meta[property=\"og:video:width\"]")) || u(f?.width),
		mediaHeight: u(A?.videoHeight) || u(s("meta[property=\"og:video:height\"]")) || u(f?.height),
		mediaKind: O,
		mediaElementCount: _ + v
	};
}
// src/shared/twitter-page-thumbnail.js
function Pe(e = document, t = location.href) {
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
function Z(e) {
	try {
		let t = new URL(e);
		return /(^|\.)(?:x|twitter)\.com$/i.test(t.hostname) && t.pathname.match(/\/(?:status|statuses)\/(\d+)(?:\/|$)/)?.[1] || "";
	} catch {
		return "";
	}
}
function Fe(e, t) {
	let n = Z(e?.url);
	if (!n) return e;
	let r = t?.postId === n && Z(t?.url) === n && Array.isArray(t.thumbnailCandidates) ? [...new Set(t.thumbnailCandidates.slice(0, 8).filter((e) => {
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
function Q(e) {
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
function Ie(e = document, t = location.href) {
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
function Le(e, t) {
	let n = Q(e?.url);
	if (!n) return e;
	let r = t?.profileHandle === n && Q(t?.url) === n, i = [.../* @__PURE__ */ new Set([...e.thumbnailMetadataCandidates || [], ...r && Array.isArray(t.thumbnailCandidates) ? t.thumbnailCandidates : []])].slice(0, 20).filter((e) => {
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
function Re(e) {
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
async function ze(e) {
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
		let e = await t(Ne);
		if (!(e?.schemaVersion >= 1 && e.schemaVersion <= 3)) return null;
		let n = e;
		if (Z(e.url)) {
			let r = null;
			try {
				r = await t(Pe);
			} catch {}
			n = Fe(e, r);
		} else if (Q(e.url)) {
			let r = null;
			try {
				r = await t(Ie);
			} catch {}
			n = Le(e, r);
		} else if (q(e.url)) {
			let r = null;
			try {
				r = await t(me, "MAIN");
			} catch {}
			n = he(ge(e, r));
		}
		return Re(n);
	} catch {
		return null;
	}
}
// src/shared/analysis-tool-preferences.js
var Be = "analysisToolDetection", Ve = 3e5;
function $(e) {
	return typeof e?.y == "boolean" && typeof e?.g == "boolean";
}
function He(e) {
	if (!$(e) || !Number.isFinite(e.checkedAt)) return !1;
	let t = Date.now() - e.checkedAt;
	return t >= 0 && t < Ve;
}
function Ue(e, t = Date.now()) {
	let n = Array.isArray(e?.dependencies) ? e.dependencies : [], r = (t, r) => {
		let i = typeof e?.[t] == "boolean" ? e[t] : n.find((e) => e.id === r)?.available;
		return typeof i == "boolean" ? i : null;
	};
	return {
		y: r("ytDlpAvailable", "yt-dlp"),
		g: r("galleryDlAvailable", "gallery-dl"),
		checkedAt: t
	};
}
// src/shared/gallery-post-groups.js
function We(e = [], t = "") {
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of e.entries()) {
		if (!i?.url) continue;
		let e = String(t || ""), a = i.sourceScope === "timeline", o = /^https?:\/\/(?:www\.)?instagram\.com\/(?:p|reels?|tv)\/[^/?#]+/i.test(e), s = o || /^https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\/[^/?#]+\/(?:timeline|status\/\d+)(?:[/?#]|$)/i.test(e), c = String(i.postId || "").trim(), l = /^https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\/[^/?#]+(?:[/?#]|$)/i.test(e), u = s || l && /^\d+$/.test(c) ? e : String(i.canonicalMetadata?.source_url || i.sourcePageUrl || t || ""), d = o ? U(u) : u, f = a ? `timeline:${U(i.analysisSourceUrl || t)}` : Number.isInteger(i.analysisPostIndex) ? `probe-post:${i.analysisPostIndex}` : o ? `instagram-post:${d}` : c ? `post:${c}` : d || i.url, p = n.get(f);
		p || (p = {
			key: f,
			sourceScope: i.sourceScope || "unknown",
			postId: c,
			title: i.title || i.filename || u,
			creator: i.canonicalMetadata?.creator_handle || i.creator || "",
			date: i.date || "",
			canonicalTitle: a ? "" : i.canonicalMetadata?.title || "",
			description: i.description || "",
			thumbnail: i.thumbnail || i.url,
			sourcePageUrl: a ? i.analysisSourceUrl || t : u,
			downloadUrl: a ? i.analysisSourceUrl || t : Ge(u, c),
			sourceItemIndices: [],
			media: []
		}, n.set(f, p)), p.sourceItemIndices.push(r);
		let m = {
			url: i.url,
			thumbnail: i.thumbnail || i.url,
			fallbackUrls: Array.isArray(i.fallbackUrls) ? i.fallbackUrls : [],
			filename: i.filename || "",
			extension: i.extension || "",
			relativePath: i.relativePath ?? null,
			mediaType: i.mediaType || "",
			width: i.width,
			height: i.height,
			archiveKey: i.archiveKey || "",
			canonicalMetadata: i.canonicalMetadata || null
		};
		if (a) {
			p.probeComplete = (p.probeComplete ?? !0) && i.analysisProbeComplete !== !1, p.probePostCount = Math.max(p.probePostCount || 0, i.analysisProbePostCount || 0), p.previewPosts ||= [];
			let e = Number.isInteger(i.analysisPostIndex) ? i.analysisPostIndex : 0, t = p.previewPosts.find((t) => t.probeIndex === e);
			if (t || (t = {
				probeIndex: e,
				postId: c,
				title: i.canonicalMetadata?.title || i.title || "",
				creator: i.canonicalMetadata?.creator_handle || i.creator || "",
				date: i.date || "",
				description: i.description || "",
				sourcePageUrl: i.canonicalMetadata?.source_url || i.sourcePageUrl || "",
				media: []
			}, p.previewPosts.push(t)), t.media.push(m), e !== p.previewPosts[0].probeIndex) continue;
		}
		p.media.push(m);
	}
	return [...n.values()];
}
function Ge(e, t) {
	try {
		let n = new URL(e);
		if (!["http:", "https:"].includes(n.protocol)) return "";
		let r = n.hostname.toLowerCase().replace(/^www\./, "");
		if (r === "instagram.com" && !/^\/(?:p|reels?|tv)\/[^/?#]+(?:\/|$)/i.test(n.pathname)) return "";
		if ((r === "x.com" || r === "twitter.com") && t && /^\d+$/.test(t)) {
			let e = n.pathname.split("/").filter(Boolean)[0];
			return e && e !== "i" && !["status", "statuses"].includes(e.toLowerCase()) ? `${n.origin}/${e}/status/${t}` : "";
		}
		return n.href;
	} catch {
		return "";
	}
}
function Ke(t, n = "", r = "") {
	if (!Array.isArray(t) || !t.length) throw Error(e("albumEmpty"));
	let i = t.map((e) => ({
		postId: e.postId || "",
		title: e.title || "",
		creator: e.creator || "",
		date: e.date || "",
		description: e.description || "",
		sourcePageUrl: e.sourcePageUrl || "",
		siteName: n,
		media: e.media || []
	}));
	if (i.length === 1) {
		let e = t[0];
		if (e.sourceScope !== "timeline") return i[0];
		let r = e.previewPosts?.map(({ probeIndex: e, ...t }) => ({
			...t,
			siteName: n
		}));
		return {
			...i[0],
			...r?.length ? { posts: r } : {},
			timeline: {
				url: e.sourcePageUrl,
				postStart: 1,
				hasMore: !0,
				...e.probePostCount ? {
					seedNextStart: e.probePostCount + 1,
					seedHasMore: e.probeComplete === !1 || e.probePostCount >= 2
				} : {}
			}
		};
	}
	return {
		siteName: n,
		sourcePageUrl: r,
		posts: i
	};
}
export { p as $, de as A, k as B, _e as C, K as D, ue as E, se as F, A as G, O as H, ae as I, C as J, b as K, ie as L, oe as M, V as N, pe as O, re as P, _ as Q, ce as R, ve as S, q as T, I as U, R as V, ne as W, S as X, ee as Y, te as Z, we as _, $ as a, l as at, Ce as b, je as c, t as ct, Ae as d, d as et, De as f, Y as g, Te as h, Ue as i, i as it, U as j, fe as k, Me as l, n as lt, Oe as m, We as n, r as nt, He as o, a as ot, Ee as p, y as q, Be as r, o as rt, ze as s, u as st, Ke as t, f as tt, ke as u, xe as v, he as w, be as x, Se as y, B as z };
