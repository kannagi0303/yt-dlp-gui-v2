import { $ as e, A as t, B as n, C as r, D as i, E as a, F as o, G as s, H as c, I as l, J as u, K as d, L as f, M as p, N as m, O as h, P as g, Q as _, R as v, T as y, U as b, V as ee, W as x, X as S, Y as C, Z as te, _ as w, at as ne, f as re, g as T, h as E, it as D, j as O, k as ie, l as ae, lt as oe, n as k, nt as A, ot as j, p as se, q as M, r as ce, rt as N, s as le, st as ue, t as de, tt as fe, x as pe, z as me } from "./chunks/gallery-post-groups-CQI-jOMc.js";
import { a as he, i as ge, l as _e, n as ve, o as ye, s as P } from "./chunks/site-domain-R_r3XLCB.js";
import { n as F, t as be } from "./chunks/i18n-DqsKgUCh.js";
import { t as I } from "./chunks/site-permission-request-Bs_ZK7_e.js";
import { n as xe, t as Se } from "./chunks/album-preferences-B1HVBD53.js";
import { n as Ce, t as we } from "./chunks/options-source-h_pqqeOQ.js";
import { t as L } from "./chunks/icons-Dd5POZh2.js";
import { a as R, i as Te, o as Ee, t as z } from "./chunks/glass-CMvoJg33.js";
import { c as De, o as Oe, r as B, s as ke } from "./chunks/music-library-CGtTmmIr.js";
// ../assets/site-icons/catalog.json
var Ae = [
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
function je(e) {
	let t;
	try {
		let n = new URL(e);
		if (!["http:", "https:"].includes(n.protocol)) return "";
		t = n.hostname.toLowerCase();
	} catch {
		return "";
	}
	let n = Ae.find((e) => e.hosts.some((e) => t === e || t.endsWith(`.${e}`)));
	return n ? `resources/site-icons/${n.file}` : "";
}
// src/shared/gallery-download-mode.js
var Me = "galleryDownloadMode", Ne = Object.freeze(["browser-files", "v2-direct"]);
function Pe(e) {
	return e === "v2-zip" ? "v2-direct" : Ne.includes(e) ? e : "browser-files";
}
function Fe(e) {
	return Pe(e) === "v2-direct" ? "galleryModeV2Direct" : "galleryModeBrowserFiles";
}
function Ie(e) {
	return Pe(e) === "browser-files";
}
function Le(e) {
	return [...new Set(e.flatMap((e) => e.media || []).map((e) => {
		let t = new URL(e.url);
		if (!["http:", "https:"].includes(t.protocol) || t.username || t.password) throw Error("Invalid media download URL.");
		return `${t.origin}/*`;
	}))];
}
function Re(e, t) {
	return e.filter((e) => e.downloadUrl).map((e) => ({
		action: "download",
		backend: "g",
		url: e.downloadUrl,
		archiveMode: "files",
		title: e.title,
		sourcePageUrl: t.sourceUrl,
		...e.sourceScope === "timeline" ? { timelineRange: E(e, t) } : {},
		sourceTabId: t.sourceTabId,
		sourceItemIndex: e.index
	}));
}
// src/shared/analysis-backend-routing.js
function ze(e) {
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
function Be(e, t) {
	let n = {
		y: "",
		g: ""
	};
	if ([
		"analyzing",
		"stopped",
		"awaitingChoice"
	].includes(e.request.status)) return n;
	let r = {
		y: e["yt-dlp"],
		g: e["gallery-dl"]
	}, i = Object.values(r).some((e) => ["found", "collection"].includes(e?.status));
	for (let [a, o] of Object.entries(r)) (["failed", "interrupted"].includes(o?.status) || !i && o?.status === "unavailable") && (n[a] = o.info?.message || e.request.message || t);
	return n;
}
function Ve(e, t, n) {
	let r = t === "y" ? "g" : "y";
	return !!e.analysisErrors[t] && !e.analysisRunning && ["failed", "interrupted"].includes(e.analysisByBackend[t]?.status) && e.analysisByBackend[r]?.status === "found" && n.some((e) => e.backend === r);
}
function He(e, t) {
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
function Ue(e, t, n) {
	if (!["y", "g"].includes(t) || !n || !Array.isArray(n.items)) return !1;
	let r = e.analysisByBackend?.[t];
	if (!r) return !0;
	let i = Number(r.startedAt || 0), a = Number(n.startedAt || 0);
	return i && a && i !== a ? a > i : !(!r.analyzing && n.analyzing && i === a && !(n.updatedAt > r.updatedAt));
}
function We(e, t, n) {
	let r = e.analysisByBackend?.[t], i = r ? {
		...r,
		status: "failed",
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
// src/popup/popup-track-export.js
var Ge = [
	"mp4",
	"mkv",
	"webm",
	"mov",
	"flv"
], Ke = [
	"mp3",
	"m4a",
	"flac",
	"wav",
	"opus",
	"aac",
	"vorbis",
	"alac"
], qe = (e, ...t) => t.map((e) => String(e || "").trim().toLowerCase().replace(/^\./, "")).find((t) => e.includes(t));
function Je(e, t, n) {
	if (e.resolution === "resolving") return null;
	if (t.useRecommendedFormat) return n !== "video" && n !== "audio" ? null : { preferredExtension: n === "audio" ? "m4a" : "mkv" };
	let r = c(e, "video").find((e) => e.id === t.videoFormatId), i = r?.kind === "muxed" ? r : c(e, "audio").find((e) => e.id === t.audioFormatId), a = p(s(e), t);
	return n === "video" && !r || n === "audio" && !i || n === "subtitle" && !a || ![
		"video",
		"audio",
		"subtitle"
	].includes(n) ? null : {
		video: r,
		audio: i,
		subtitle: a,
		preferredExtension: n === "video" ? qe(Ge, r.ext) || "mkv" : n === "audio" ? qe(Ke, i.audioCodec || i.codec, i.audioExt, i.ext) || "m4a" : "srt"
	};
}
function Ye(e, t, n) {
	let r = Je(e, t, n);
	if (!r) return null;
	let { video: i, audio: a, subtitle: o, preferredExtension: s } = r, c = {
		action: "exportTrack",
		exportKind: n,
		url: e.url,
		title: e.title,
		fileName: t.fileName || e.title,
		preferredExtension: s,
		uploadDate: e.uploadDate || "",
		contentKind: n === "audio" ? "audio" : "video",
		thumbnailMode: n === "video" ? t.thumbnailMode : "off",
		playlistScope: "current"
	};
	return t.useRecommendedFormat ? {
		...c,
		useRecommendedFormat: !0
	} : {
		...c,
		videoFormatId: n === "video" ? i.id : "",
		audioFormatId: n === "audio" ? a.id : "",
		videoExt: i?.ext || "",
		audioExt: a?.audioExt || a?.ext || "",
		videoIsMuxed: !1,
		subtitleLanguage: n === "subtitle" ? o.language : "",
		subtitleAutomatic: n === "subtitle" && !!o.automatic,
		subtitleAutoTranslated: n === "subtitle" && !!o.autoTranslated,
		downloadTimeRange: null,
		downloadChapterRanges: n === "subtitle" ? [] : S(e, t)
	};
}
// src/popup/popup-page-source.js
function Xe({ captureSnapshot: e, onPage: t, onSnapshot: n, onError: r }) {
	let i = 0, a = !1, o = null, s, c, l = (e, t) => e?.id === t?.id && O(e?.url) === O(t?.url);
	async function u(t, r, o = !1) {
		let s;
		if (o) {
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_PAGE_PREVIEW",
				request: {
					sourceTabId: t.id,
					url: t.url
				}
			});
			if (!e?.ok || !e.data) return;
			s = e.data;
		} else s = await e(t.id);
		if (a || r !== i) return;
		let c = await chrome.tabs.get(t.id);
		a || r !== i || (l(t, c) ? s?.url && O(s.url) !== O(c.url) || n(c, s, o) : await d(c));
	}
	async function d(e, n = !1) {
		if (a) return;
		let s = ++i;
		clearTimeout(c);
		let d = n || !l(o, e);
		if (o = e, t(e, d, n), y(e.url)) u(e, s, !0).catch((e) => {
			!a && s === i && r(e);
		});
		else try {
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
function Ze(e, t) {
	let n = e.analysisByBackend.y?.items?.[t], r = e.removedQueueItems;
	return !!(n && r && r.startedAt === e.unifiedAnalysis?.request?.startedAt && r.items?.[t] === i(n));
}
function V(e) {
	let t = (e.analysisByBackend.y?.items || []).map((e, t) => ({
		backend: "y",
		index: t,
		key: `y:${t}`,
		item: e
	})).filter((t) => !Ze(e, t.index)), n = k(e.analysisByBackend.g?.items || [], e.sourceUrl).map((e, t) => ({
		backend: "g",
		index: t,
		key: `g:${e.key}`,
		item: e
	})).filter((t) => e.removedQueueItems?.startedAt !== e.unifiedAnalysis?.request?.startedAt || !e.removedQueueItems?.items?.[t.key]);
	return [...t, ...n];
}
function Qe(e, t, n = V(e).length) {
	return t.backend === "y" || n === 1 || t.item.sourceItemIndices.every((t) => e.selectionsByBackend.g.has(t));
}
function $e(e, t = V(e)) {
	return t.filter((n) => Qe(e, n, t.length));
}
function et(e, t) {
	return Pe(e.galleryModes[t.key] ?? e.galleryDownloadMode);
}
function tt(e, t = V(e)) {
	let n = $e(e, t);
	return {
		selected: n,
		browserOnly: n.length > 0 && n.every((t) => t.backend === "g" && Ie(et(e, t.item))),
		disabled: !n.length || e.busy || e.analysisRunning || e.downloadRunning || n.some((t) => t.backend === "y" && !ie(t.item, e.choices[t.index], e.analysis).contentKind) || n.some((t) => t.backend === "g" && !Ie(et(e, t.item)) && !t.item.downloadUrl)
	};
}
// src/popup/popup-view-model.js
function nt(t, r) {
	let i = t.analysis?.items?.[r];
	if (!i || Ze(t, r)) return null;
	let o = ie(i, t.choices[r], t.analysis), { contentKind: l } = o, u = c(i, "video"), f = a(i, l), p = u.find((e) => e.id === o.videoFormatId), m = f.find((e) => e.id === o.audioFormatId), h = d(i, o), g = e(i, o), _ = !!i.chapters?.length;
	return {
		item: i,
		choice: o,
		contentKinds: n(i),
		videoFormats: u,
		audioFormats: f,
		selectedVideo: p,
		selectedAudio: m,
		host: t.analysis?.host,
		outputs: l && !o.useRecommendedFormat ? b(i, o) : [],
		subtitles: s(i),
		customTimeRanges: h,
		chapterIndices: g,
		hasChapters: _,
		showRange: !!(h.length || g.length || _ || t.analysis?.alwaysShowDownloadRange),
		rangeSummary: C(i, o)
	};
}
function rt(e, t) {
	let n = ["running", "stopping"].includes(e?.state) && !Number.isFinite(e?.streamProgress?.postprocess), r = (t) => Number.isFinite(e?.streamProgress?.[t]) ? Math.max(0, Math.min(100, e.streamProgress[t])) : 0, i = r("video"), a = r("audio"), o = Math.max(i, a), s = !e?.exportKind || [i, a].some((e) => e > 0 && e < 100);
	return {
		visible: n && s && (i > 0 || a > 0),
		video: t ? o : i,
		audio: t ? o : a
	};
}
function it(e, t = e.currentTask) {
	return at(t, e) && t.sourceAnalysisStartedAt ? t : {
		sourceTabId: e.sourceTabId,
		sourcePageUrl: e.sourceUrl,
		sourceAnalysisStartedAt: e.unifiedAnalysis?.request?.startedAt
	};
}
function at(e, t) {
	return !(!e?.sourcePageUrl || r(e.sourcePageUrl) !== r(t.sourceUrl) || e.sourceAnalysisStartedAt && e.sourceAnalysisStartedAt !== t.unifiedAnalysis?.request?.startedAt);
}
function H(e, t, n = `y:${t}`) {
	let r = n.startsWith("y:"), i = e.browserDownloadTask, a = e.currentTask, o = (t) => at(t, e) && (n === t.currentSourceItemKey || t.queuedSourceItemKeys?.includes(n) || t.completedSourceItemKeys?.includes(n)), s = (e) => o(e) && ["running", "stopping"].includes(e.state) && (n === e.currentSourceItemKey || e.queuedSourceItemKeys?.includes(n)), c = !r && (s(i) || !s(a) && o(i) && (!o(a) || (i.startedAt || 0) >= (a.startedAt || 0))) ? i : a, l = at(c, e), u = l && ["running", "stopping"].includes(c.state), d = c === i ? "browser" : "native";
	if (u && n === c.currentSourceItemKey) {
		let e = Math.max(0, Math.min(100, Number(c.itemPercent) || 0)), t = c.itemStoppingKey === n ? "stopping" : c.state, i = r && Number.isFinite(c.streamProgress?.postprocess), a = r && c.downloaded ? [c.downloaded, c.total].filter(Boolean).join(" / ") : `${e.toFixed(0)}%`;
		return {
			state: t,
			transport: d,
			percent: e,
			label: t === "stopping" ? F("stopping") : i ? `${c.streamProgress.postprocess.toFixed(0)}%` : [
				a,
				c.speed,
				c.eta ? F("remaining", { eta: c.eta }) : ""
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
		let r = pe(e.currentTask, it(e), n), i = r && nt(e, t);
		if (r && i && r.selectionKey === h(i.item, i.choice)) return {
			state: "completed",
			percent: 100,
			label: F("completed")
		};
	}
	if (l && n === c.currentSourceItemKey && !c.dialogDismissed) {
		if (c.state === "failed") return {
			state: "failed",
			label: c.message || F("downloadFailed")
		};
		if (c.state === "stopped" && !c.exportKind) return {
			state: "stopped",
			label: F("downloadStopped")
		};
	}
	return l && !c.exportKind && c.stoppedSourceItemKeys?.includes(n) ? {
		state: "stopped",
		label: F("downloadStopped")
	} : null;
}
function ot(e, t, n) {
	let r = Ie(n) ? e.browserDownloadTask : e.currentTask;
	return re(r, it(e, r), t);
}
function st(e, t, n) {
	let r = H(e, t.index, t.key);
	if (r || !n || n.superseded) return r;
	let i = t.item.sourceScope === "timeline" ? E(t.item, e) : null;
	return n.rangeKey === se(i) ? {
		state: "completed",
		label: F("completed"),
		galleryFeedback: n
	} : null;
}
function ct(e, t) {
	if (!e.analysis?.items?.[t] || Ze(e, t)) return null;
	let n = pe(e.currentTask, it(e), `y:${t}`);
	return n ? {
		taskId: n.taskId,
		path: n.path
	} : null;
}
function lt(e) {
	return [
		"queued",
		"running",
		"stopping"
	].includes(e?.state) ? "pending" : e?.state === "completed" ? "completed" : e?.state === "failed" ? "failed" : "ready";
}
function ut(e) {
	let t = Number(e?.streamProgress?.subtitle) || 0;
	return {
		percent: t,
		visible: ["running", "stopping"].includes(e?.state) && !Number.isFinite(e?.streamProgress?.postprocess) && t > 0 && t < 100
	};
}
function dt(e) {
	let t = e?.streamProgress?.postprocess, n = Number.isFinite(t) ? Math.max(0, Math.min(100, t)) : 0;
	return {
		percent: n,
		visible: ["running", "stopping"].includes(e?.state) && n > 0 && n < 100
	};
}
function ft(e, t) {
	return !!(e.busy || e.analysisRunning || Ze(e, t) || e.analysis?.items?.[t]?.resolution === "resolving" || [
		"queued",
		"running",
		"stopping"
	].includes(H(e, t)?.state));
}
function pt(e, t) {
	return !t || e.busy || e.analysisRunning || [
		"queued",
		"running",
		"stopping"
	].includes(H(e, t.index, t.key)?.state);
}
// src/popup/popup-controller.js
var mt = "YT_DLP_GUI_ANALYSIS_EVENT";
function ht() {
	return {
		analysisView: "idle",
		recognized: null,
		recognitionPending: !0,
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
		analysisStopping: !1,
		downloadRunning: !1,
		currentTask: { state: "idle" },
		browserDownloadTask: { state: "idle" },
		sourceUrl: "",
		sourceSiteName: F("recognizing"),
		sourceSiteIconUrl: "",
		sourcePageTitle: "",
		sourcePageSnapshot: null,
		pageResetRevision: 0,
		sourceTabId: null,
		choices: {},
		removedQueueItems: null,
		playlistScope: "current",
		playlistSize: 10,
		pendingPlaylistIndex: null,
		outputDirectory: "",
		galleryDownloadMode: "browser-files",
		galleryModes: {},
		galleryRanges: {},
		recognitionText: F("recognizing"),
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
function gt(e, n, r) {
	let i = t(e, r), a = !!(i.videoFormat || i.audioFormat), o = (t) => {
		let n = e.formats.find((e) => e.id === t);
		if (!n) return null;
		let { kind: r, ext: i, codec: a, resolution: o, fps: s, dynamicRange: c, audioCodec: l, language: u, sampleRate: d } = n;
		return {
			id: t,
			kind: r,
			ext: i,
			codec: a,
			resolution: o,
			fps: s,
			dynamicRange: c,
			audioCodec: l,
			language: u,
			sampleRate: d
		};
	}, s = i.outputFormat === n.outputFormat || n.thumbnailMode === "embed" && n.outputFormat === "mkv";
	return {
		id: e.id,
		manual: a,
		explicitOutput: s,
		...a && {
			video: o(n.videoFormatId),
			audio: o(n.audioFormatId)
		}
	};
}
function _t({ unifiedAnalysis: e, choices: t, removedQueueItems: n, galleryModes: r, galleryRanges: i, selectionsByBackend: a }) {
	return {
		unifiedAnalysis: e,
		choices: t,
		removedQueueItems: n,
		galleryModes: r,
		galleryRanges: i,
		selectedGallery: [...a.g]
	};
}
function U(e, t) {
	return chrome.runtime.sendMessage({
		type: "YT_DLP_GUI_NATIVE_REQUEST",
		request: e,
		downloadView: t
	}).then((e) => {
		if (!e?.ok) {
			let t = Error(e?.message || F("hostRejected"));
			throw t.helpUrl = e?.helpUrl || "", t;
		}
		return e;
	});
}
function vt() {
	let e = 0, n = 0, a = /* @__PURE__ */ new Map(), o = !1, c = !1, l = ht(), u = () => l, d = /* @__PURE__ */ new Set();
	function f(e) {
		return d.add(e), e(l), () => d.delete(e);
	}
	let p = (e) => {
		l = {
			...l,
			...e
		}, d.forEach((e) => e(l));
	}, m = Xe({
		captureSnapshot: le,
		onPage(e, t, n) {
			let i = {
				sourceTabId: e.id,
				sourceUrl: e.url || ""
			};
			if (!t && r(i.sourceUrl) === r(u().sourceUrl)) return p(i);
			let s = u(), l = o;
			o = !1, a.clear(), p({
				...i,
				currentTask: { state: "idle" },
				browserDownloadTask: { state: "idle" },
				downloadRunning: !1,
				taskNotice: !1,
				pageResetRevision: s.pageResetRevision + +!!n,
				sourcePageSnapshot: null,
				sourcePageTitle: "",
				sourceSiteIconUrl: chrome.runtime.getURL(je(e.url || "") || "resources/site-icons/Web.svg"),
				analysisRunning: !1,
				analysisStopping: !1,
				busy: !l && s.busy,
				messageText: "",
				messageError: !1,
				helpUrl: ""
			}), Ee().catch((e) => console.warn("[download-status]", e?.name || "Error")), j(e.url || "").catch((t) => {
				!c && u().sourceUrl === (e.url || "") && g(t.message, !0);
			});
		},
		onSnapshot(e, t, n) {
			if (n) {
				let e = u().sourcePageSnapshot, n = t.title?.trim() || e?.title || "", r = t.thumbnailUrl || t.thumbnailCandidates?.length ? t : e;
				p({
					sourcePageTitle: n,
					sourcePageSnapshot: {
						...t,
						title: n,
						thumbnailUrl: r?.thumbnailUrl,
						thumbnailCandidates: r?.thumbnailCandidates,
						mediaDurationSeconds: t.mediaDurationSeconds ?? e?.mediaDurationSeconds,
						creator: t.creator || e?.creator
					}
				});
			} else p({
				sourcePageSnapshot: t,
				sourcePageTitle: String(t?.title || e.title || "").trim()
			});
		},
		onError(e) {
			g(e.message, !0);
		}
	}), g = (e = "", t = !1, n = "", r = !1) => p({
		messageText: e,
		taskNotice: r,
		messageError: t,
		helpUrl: n
	}), _ = (e, t = "") => {
		let n = String(e || "").trim();
		g(F("analysisFailed", { message: n }), !0, t);
	}, v = (e, t = u()) => `${e}:tab:${t.sourceTabId}:source:${O(t.sourceUrl)}`;
	function y(e) {
		p({ choices: e }), chrome.storage.session.set({ [v("choices")]: e });
	}
	function b(e, t) {
		let n = u().analysis?.items?.[e];
		if (!n) return;
		let r = s(n).find((e) => me(e) === t);
		(!t || r) && S(e, {
			subtitleTrackKey: me(r),
			subtitleLanguage: r?.language || "",
			subtitleAutomatic: !!r?.automatic
		});
	}
	function S(e, n) {
		let r = u(), a = r.analysis?.items?.[e];
		if (!a || ft(r, e)) return;
		let o = t(a, r.choices[e]);
		y({
			...r.choices,
			[e]: {
				...o,
				...n,
				sourceItemIdentity: i(a)
			}
		});
	}
	function C(e, t) {
		let n = u(), r = V(n).find((t) => t.backend === "g" && t.index === e);
		if (pt(n, r)) return;
		let i = new Set(n.selectionsByBackend.g);
		for (let e of r.item.sourceItemIndices) t ? i.add(e) : i.delete(e);
		p({ selectionsByBackend: {
			...n.selectionsByBackend,
			g: new Set(i)
		} }), chrome.storage.session.set({ [`${v("selection", n)}:g`]: [...i].sort((e, t) => e - t) });
	}
	function te(e, t = u()) {
		if (t.playlistScope !== "current" || e.items?.length !== 1 || !t.sourcePageSnapshot) return;
		let n = e.items[0];
		!String(n.title || "").trim() && t.sourcePageSnapshot.title && (n.title = t.sourcePageSnapshot.title), !String(n.thumbnail || "").trim() && t.sourcePageSnapshot.thumbnailUrl && (n.thumbnail = t.sourcePageSnapshot.thumbnailUrl), !String(n.creator || "").trim() && t.sourcePageSnapshot.creator && (n.creator = t.sourcePageSnapshot.creator), !String(n.duration || "").trim() && Number.isFinite(t.sourcePageSnapshot.mediaDurationSeconds) && t.sourcePageSnapshot.mediaDurationSeconds >= 0 && (n.duration = String(t.sourcePageSnapshot.mediaDurationSeconds));
	}
	function w(e) {
		if (!e?.ok || !e.data?.request) {
			e?.message && _(e.message, e.helpUrl);
			return;
		}
		let t = e.data, n = u(), r = n.unifiedAnalysis ? {
			ok: !0,
			data: n.unifiedAnalysis
		} : null;
		if (ae(r, e)?.data !== t) return;
		let i = (e) => a.has(e) && a.get(e) === t.request.startedAt, o = t.request.playlistScope ?? n.playlistScope;
		p({
			unifiedAnalysis: t,
			playlistScope: o,
			scopeLabel: F(A(n.sourceUrl, o))
		});
		let s = Be(t, F("nativeAnalysisFailed"));
		for (let e of ["y", "g"]) {
			let n = t[e === "y" ? "yt-dlp" : "gallery-dl"], r = n?.status || "pending", a = n?.info || {}, o = t.request.status === "analyzing" && ["pending", "analyzing"].includes(r);
			ne(e, {
				...a,
				items: n?.items || [],
				backend: e,
				status: r,
				analyzing: o,
				phase: a.phase || (o ? "preparing" : "complete"),
				host: t.request.host,
				schemaVersion: 24,
				startedAt: t.request.startedAt,
				updatedAt: t.request.updatedAt
			}), i(e) && (s[e] = "");
		}
		let c = t.request.status === "analyzing";
		p({
			analysisRunning: c,
			analysisErrors: s
		}), !c && t["yt-dlp"]?.info?.repeatedPage ? g(F("playlistRepeated")) : !c && t["yt-dlp"]?.info?.warning ? g(t["yt-dlp"].info.warning, !0) : !c && t.request.status === "notFound" ? g(F("noDownloadableMedia")) : !c && t.request.status === "unsupported" ? g(F("analysisUnsupported")) : !c && t.request.status === "notMatched" ? (p({
			analysis: null,
			analysisView: "idle"
		}), g(F("noMatchingExtractor"), !0)) : !c && Object.values(s).some(Boolean) && g();
	}
	function ne(e, t) {
		if (!["y", "g"].includes(e)) return;
		let n = u();
		if (!Ue(n, e, t)) return;
		e === "y" && te(t, n);
		let r = {
			...n.analysisByBackend,
			[e]: t
		}, i = new Set(n.selectionsByBackend.g), a = n.knownCountsByBackend.g || 0;
		if (e === "g") {
			for (let e = a; e < t.items.length; e += 1) i.add(e);
			for (let e of i) e >= t.items.length && i.delete(e);
		}
		let o = Object.values(r).some((e) => !!e?.analyzing);
		p({
			analysisByBackend: r,
			analysis: r.y,
			...e === "g" && {
				selectionsByBackend: {
					...n.selectionsByBackend,
					g: i
				},
				knownCountsByBackend: {
					...n.knownCountsByBackend,
					g: t.items.length
				}
			},
			analysisView: Object.values(r).some((e) => e?.items?.length) ? "results" : o ? "loading" : "idle",
			analysisRunning: o
		}), e === "g" && !t.analyzing && !t.stopped && chrome.storage.session.set({ [`${v("selection")}:g`]: [...i].sort((e, t) => e - t) });
	}
	async function re(t = e) {
		let r = ++n, i = u();
		if (!Number.isInteger(i.sourceTabId) || !i.sourceUrl) return;
		let a = v("choices", i), o = v("removedVideoItems", i), s = v("selection", i), l = v("galleryModes", i), [d, f] = await Promise.all([chrome.storage.session.get([
			a,
			o,
			`${s}:g`,
			l,
			v("galleryRanges", i)
		]), chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_ANALYSIS_SNAPSHOT",
			request: {
				sourceTabId: i.sourceTabId,
				playlistScope: i.playlistScope,
				url: i.sourceUrl
			}
		}).catch(() => null)]);
		if (c || t !== e || r !== n) return;
		let m = u();
		if (m.unifiedAnalysis !== i.unifiedAnalysis || m.sourceTabId !== i.sourceTabId || O(m.sourceUrl) !== O(i.sourceUrl)) return;
		let h = {
			y: /* @__PURE__ */ new Set(),
			g: new Set(d[`${s}:g`] || [])
		};
		p({
			choices: d[a] || {},
			removedQueueItems: d[o] || null,
			galleryModes: d[l] || {},
			galleryRanges: d[v("galleryRanges", i)] || {},
			selectionsByBackend: h,
			knownCountsByBackend: {
				y: 0,
				g: Array.isArray(d[`${s}:g`]) && f?.data?.data?.["gallery-dl"]?.items?.length || 0
			},
			analysisByBackend: {
				y: null,
				g: null
			},
			unifiedAnalysis: null,
			analysisErrors: {
				y: "",
				g: ""
			}
		}), f?.ok && f.data && w(f.data);
	}
	function D(e = { state: "idle" }) {
		if (!M(e)) return;
		let t = u().currentTask;
		if (t.id && (!e.id || e.id !== t.id && (e.startedAt || 0) < (t.startedAt || 0)) || e.id && e.id === t.id && (e.revision || 0) <= (t.revision || 0)) return;
		let n = ["running", "stopping"].includes(e.state) || ["running", "stopping"].includes(u().browserDownloadTask.state);
		p({
			currentTask: e,
			downloadRunning: n
		});
		let r = (e) => g(e, !1, "", !0);
		if (e.state === "running") {
			let t = Math.max(0, Math.min(100, Number(e.percent) || 0)), n = [
				e.itemCount > 1 ? `${Math.min(e.itemCount, e.itemIndex || e.completedItems + 1)} / ${e.itemCount}` : "",
				e.downloaded && e.total ? `${e.downloaded} / ${e.total}` : e.downloaded,
				e.speed,
				e.eta ? F("remaining", { eta: e.eta }) : ""
			].filter(Boolean).join(" · ");
			r(`${e.title || F("downloading")} · ${t.toFixed(0)}%${n ? ` · ${n}` : ""}`);
		} else e.state === "stopping" ? r(F("downloadStopping")) : e.state === "stopped" ? r(e.dialogDismissed ? "" : F("downloadStopped")) : e.state === "completed" ? r(e.itemCount > 1 ? F("completedItems", { count: e.itemCount }) : F("completedValue", { value: e.outputPath || e.title || F("downloadComplete") })) : e.state === "failed" && g(e.message || F("downloadFailed"), !0, e.helpUrl);
	}
	function A(e, t) {
		if (t === "playlist") return "fullPlaylist";
		try {
			let t = new URL(e).hostname.toLowerCase().replace(/^www\./, "");
			if (t === "youtube.com" || t.endsWith(".youtube.com") || t === "youtu.be") return "currentVideo";
		} catch {}
		return "currentPage";
	}
	async function j(t) {
		let n = ++e, r = t.trim();
		p({
			recognized: null,
			recognitionPending: !0,
			pendingPlaylistIndex: null,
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
			sourceUrl: r,
			sourceSiteName: F("recognizing"),
			recognitionText: F("recognizing"),
			recognitionVisible: !0,
			analysisView: "idle"
		});
		try {
			_e(r);
			let e = x(r), t = new URL(r).hostname.toLowerCase(), n = t.startsWith("www.") ? t.slice(4) : t, i = String(u().sourcePageSnapshot?.siteName || "").trim();
			p({
				sourceSiteName: i || n || F("genericDownload"),
				playlistScope: e.value,
				scopeLabel: F(A(r, e.value))
			});
		} catch (e) {
			p({
				recognized: null,
				recognitionPending: !1,
				sourceSiteName: F("unavailable"),
				recognitionText: e.message,
				recognitionVisible: !0
			});
			return;
		}
		oe(r).then((e) => se({ data: {
			id: n,
			...e
		} })).catch((e) => se({ data: {
			id: n,
			error: e.message || F("matcherIndexLoadFailed")
		} })), await re(n);
	}
	let se = ({ data: t }) => {
		if (c || t.id !== e) return;
		if (t.error) {
			p({
				recognized: null,
				recognitionPending: !1,
				recognitionText: t.error,
				recognitionVisible: !0
			});
			return;
		}
		let n = ze(t.result, u().sourceUrl), r = String(n.name || "").trim(), i = u(), a = String(i.sourcePageSnapshot?.siteName || "").trim(), o = i.analysisRunning || i.unifiedAnalysis ? i.playlistScope : x(i.sourceUrl, n.y?.sourceScope).value, s = "";
		try {
			s = new URL(i.sourceUrl).hostname.toLowerCase().replace(/^www\./, "");
		} catch {}
		let l = n.kind === "known" ? {
			youtube: "YouTube",
			reddit: "Reddit",
			twitter: "X / Twitter"
		}[r.toLowerCase()] || r || F("supportedSite") : a || s || F("genericDownload");
		p({
			recognized: n,
			playlistScope: o,
			scopeLabel: F(A(i.sourceUrl, o)),
			recognitionPending: !1,
			sourceSiteName: l,
			recognitionText: n.kind === "known" ? "" : F("generic"),
			recognitionVisible: n.kind !== "known"
		});
	};
	function M(e) {
		let t = r(e?.sourcePageUrl);
		return !c && !!t && t === r(u().sourceUrl);
	}
	function N(e = { state: "idle" }) {
		if (!M(e)) return;
		let t = u();
		t.browserDownloadTask.traceId && (e.revision || 0) <= (t.browserDownloadTask.revision || 0) || (p({
			browserDownloadTask: e,
			downloadRunning: ["running", "stopping"].includes(e.state) || ["running", "stopping"].includes(t.currentTask.state)
		}), e.state === "failed" && g(e.message || F("downloadFailed"), !0));
	}
	let ue = (e) => {
		e?.type === "YT_DLP_GUI_TASK_EVENT" ? Te(e.task) : e?.type === "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT" ? N(e.task) : e?.type === mt && e.key === v("analysis") && w(e.response);
	}, fe = (e, t) => {
		t === "session" && e.nativeDownloadTasks?.newValue && Te(e.nativeDownloadTasks.newValue.find(M)), t === "session" && e.browserDownloadTasks?.newValue && N(e.browserDownloadTasks.newValue.find(M)), t === "local" && (e.playlistSize || e.v2DownloadDirectory || e.galleryDownloadMode || e.analysisToolDetection || e.albumWheelMode) && pe();
	};
	async function pe() {
		let e = await chrome.storage.local.get([
			"v2DownloadDirectory",
			Me,
			ce,
			Se,
			ge
		]);
		p({
			outputDirectory: e.v2DownloadDirectory || "",
			playlistSize: ye(e[ge]),
			galleryDownloadMode: Pe(e[Me]),
			albumWheelMode: xe(e[Se]),
			toolDetection: e.analysisToolDetection || null,
			preferencesLoaded: !0
		});
	}
	async function he(e) {
		let t = u();
		if (!t.preferencesLoaded || t.albumPreferenceSaving) return;
		let n = xe(e);
		p({
			albumWheelMode: n,
			albumPreferenceSaving: !0,
			albumSettingsMessage: ""
		});
		try {
			await chrome.storage.local.set({ [Se]: n });
		} catch (e) {
			p({
				albumWheelMode: t.albumWheelMode,
				albumSettingsMessage: F("albumSettingsFailed", { message: e.message })
			});
		} finally {
			p({ albumPreferenceSaving: !1 });
		}
	}
	function P(e, t = u()) {
		return Pe(t.galleryModes[e.key] ?? t.galleryDownloadMode);
	}
	async function be(e, t) {
		let n = u(), r = V(n).find((t) => t.key === `g:${e}`);
		if (pt(n, r) || r.item.sourceScope !== "timeline") return;
		let i = {
			...n.galleryRanges,
			[e]: T(t)
		};
		p({ galleryRanges: i });
		try {
			await chrome.storage.session.set({ [v("galleryRanges", n)]: i });
		} catch (e) {
			p({ galleryRanges: n.galleryRanges }), g(e.message, !0);
		}
	}
	function we(e, t) {
		let n = de([e], t.sourceSiteName, t.sourceUrl);
		return n.timeline &&= {
			...n.timeline,
			range: E(e, t),
			sourceTabId: t.sourceTabId
		}, n;
	}
	async function L(e, t) {
		let n = u();
		if (pt(n, V(n).find((e) => e.key === `g:${t}`))) return;
		let r = Pe(e), i = { ...n.galleryModes };
		for (let e of k(n.analysisByBackend.g?.items, n.sourceUrl)) i[e.key] = P(e, n);
		i[t] = r, p({
			galleryDownloadMode: r,
			galleryModes: i
		});
		try {
			await Promise.all([chrome.storage.local.set({ [Me]: r }), chrome.storage.session.set({ [v("galleryModes", n)]: i })]);
		} catch (e) {
			g(F("galleryDownloadChoiceSaveFailed", { message: e.message }), !0);
		}
	}
	function R() {
		!c && document.visibilityState === "visible" && Ee().catch((e) => console.warn("[download-status]", e?.name || "Error"));
	}
	function Te(e) {
		if (!M(e)) return;
		let t = u().currentTask;
		D(e), e.id !== t.id && u().currentTask.id === e.id && e.state === "running" && R();
	}
	async function Ee() {
		let { sourceUrl: e } = u();
		e && await Promise.all([chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_TASK_STATUS",
			sourceUrl: e
		}).then((e) => {
			if (!e?.ok) return;
			let { task: t, downloadView: r } = e.data;
			D(t);
			let i = u();
			M(t) && t.id === i.currentTask.id && r?.unifiedAnalysis && ["running", "stopping"].includes(i.currentTask.state) && i.unifiedAnalysis?.request?.startedAt !== t.sourceAnalysisStartedAt && (++n, p({
				unifiedAnalysis: null,
				analysisByBackend: {
					y: null,
					g: null
				},
				choices: r.choices,
				removedQueueItems: r.removedQueueItems,
				galleryModes: r.galleryModes,
				galleryRanges: r.galleryRanges,
				selectionsByBackend: {
					y: /* @__PURE__ */ new Set(),
					g: new Set(r.selectedGallery)
				},
				knownCountsByBackend: {
					y: 0,
					g: r.unifiedAnalysis["gallery-dl"]?.items?.length || 0
				}
			}), w({
				ok: !0,
				data: r.unifiedAnalysis
			}));
		}), chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS",
			sourceUrl: e
		}).then((e) => {
			e?.ok && N(e.task);
		})]);
	}
	function z(e) {
		return e.pendingPlaylistIndex != null || !!e.analysis?.items?.some((e) => e.resolution === "resolving");
	}
	let De;
	function Oe(e, t) {
		let n = {
			action: "analyzeIndexedSources",
			standardAdd: !0,
			scopeChoice: "playlist",
			playlistScope: "playlist",
			analysisTools: ["y"],
			toolsChosen: !0,
			url: e.sourceUrl,
			sourceTabId: e.sourceTabId,
			previousStartedAt: e.unifiedAnalysis.request.startedAt,
			...t
		};
		return ["batch", "all"].includes(n.playlistMode) ? new Promise((e, t) => {
			De?.disconnect();
			let r = chrome.runtime.connect({ name: "playlist.bulk" });
			De = r, r.onMessage.addListener((n) => {
				n?.ok ? e(n) : t(Error(n?.message || F("analysisStartFailed")));
			}), r.onDisconnect.addListener(() => {
				r === De && (De = null), t(Error(chrome.runtime.lastError?.message || F("analysisStoppedStatus")));
			}), r.postMessage(n);
		}) : U(n);
	}
	function B(t, n) {
		let r = u();
		return !c && n === e && r.sourceTabId === t.sourceTabId && r.sourceUrl === t.sourceUrl && r.unifiedAnalysis?.request?.startedAt === t.unifiedAnalysis.request.startedAt;
	}
	async function ke(t) {
		let n = u(), r = n.analysis?.items?.[t];
		if (!Number.isInteger(t) || !r || !n.unifiedAnalysis?.request || ft(n, t) || !["basic", "failed"].includes(r.resolution)) return !1;
		if (z(n)) throw Error(F("analysisAlreadyRunning"));
		let i = e;
		p({ pendingPlaylistIndex: t });
		try {
			_e(r.url);
			let e = await I([new URL(r.url).origin + "/*"]);
			if (!B(n, i)) return !1;
			if (!e) return g(F("permissionRequired"), !0), !1;
			let a = u(), o = a.analysis?.items?.[t];
			if (ft(a, t) || o?.url !== r.url || !["basic", "failed"].includes(o.resolution)) return !1;
			let s = await Oe(n, { resolveIndex: t });
			if (!B(n, i)) return !1;
			if (!s.data?.ok || !s.data.data?.request) throw Error(s.data?.message || F("playlistResolveFailed"));
			return w(s.data), u().analysis?.items?.[t]?.resolution === "resolved";
		} catch (e) {
			return B(n, i) && g(e.message || F("playlistResolveFailed"), !0, e.helpUrl), !1;
		} finally {
			!c && i === e && p({ pendingPlaylistIndex: null });
		}
	}
	async function Ae(t = "page", n, r = !1) {
		let i = u(), a = i.analysis?.nextPlaylistStart;
		if (!i.unifiedAnalysis?.request || i.busy || i.analysisRunning || i.downloadRunning || z(i) || !Number.isSafeInteger(a) || a <= 1) return;
		let s = e;
		o = !0, p({ busy: !0 }), g();
		try {
			let e = await I([new URL(i.sourceUrl).origin + "/*"]);
			if (!B(i, s)) return;
			if (!e) {
				g(F("permissionRequired"), !0);
				return;
			}
			let o = u();
			if (o.analysisRunning || o.downloadRunning || z(o) || o.analysis?.nextPlaylistStart !== a) return;
			let c = await Oe(i, {
				playlistStart: a,
				playlistMode: t,
				...t === "all" ? {
					playlistTotal: i.analysis.playlistCount,
					playlistConfirmed: r
				} : { playlistSize: t === "batch" ? n : o.playlistSize }
			});
			if (!B(i, s)) return;
			if (!c.data?.ok || !c.data.data?.request) throw Error(c.data?.message || F("analysisStartFailed"));
			w(c.data);
		} catch (e) {
			B(i, s) && _(e.message, e.helpUrl);
		} finally {
			!c && s === e && (o = !1, p({ busy: !1 }));
		}
	}
	async function Ne(t = null, r = null, a = "auto") {
		let s = u(), l = e;
		if (!s.preferencesLoaded || s.busy || z(s) || s.analysisRunning || s.downloadRunning || !s.sourceUrl || (_e(s.sourceUrl), t != null && (!["y", "g"].includes(t) || !Ve(s, t, V(s))))) return;
		let d = t ? [t] : r ?? ["y", "g"];
		if (!await I([new URL(s.sourceUrl).origin + "/*"])) {
			g(F("permissionRequired"), !0);
			return;
		}
		if (c || l !== e) return;
		let f = u();
		if (f.busy || f.analysisRunning || f.downloadRunning || z(f) || t && f.unifiedAnalysis !== s.unifiedAnalysis) return;
		let m = t ? s.playlistScope : a === "auto" ? x(f.sourceUrl, f.recognized?.y?.sourceScope).value : a;
		if (n += 1, d.includes("y")) {
			p({ removedQueueItems: null }), chrome.storage.session.remove(v("removedVideoItems", s)).catch(console.warn);
			let e = { ...f.choices };
			for (let [t, n] of Object.entries(e)) {
				if (n.sourceItemIdentity) continue;
				let r = f.analysis?.items?.[t];
				r ? e[t] = {
					...n,
					sourceItemIdentity: i(r)
				} : delete e[t];
			}
			y(e);
		}
		let h = He(d, null), b = t ? {
			...s.analysisByBackend,
			[t]: h[t]
		} : h;
		o = !0, p({
			busy: !0,
			playlistScope: m,
			unifiedAnalysis: t ? s.unifiedAnalysis : null,
			analysis: b.y,
			analysisByBackend: b,
			analysisRunning: !0,
			analysisErrors: t ? {
				...s.analysisErrors,
				[t]: ""
			} : {
				y: "",
				g: ""
			},
			selectionsByBackend: t ? {
				...s.selectionsByBackend,
				[t]: /* @__PURE__ */ new Set()
			} : {
				y: /* @__PURE__ */ new Set(),
				g: /* @__PURE__ */ new Set()
			},
			knownCountsByBackend: t ? {
				...s.knownCountsByBackend,
				[t]: 0
			} : {
				y: 0,
				g: 0
			},
			analysisView: "loading"
		}), g();
		try {
			let n = await U({
				action: "analyzeIndexedSources",
				standardAdd: !0,
				scopeChoice: t ? s.unifiedAnalysis?.request?.scopeChoice ?? a : a,
				toolsChosen: !!r,
				analysisTools: d,
				...t ? {
					retryBackend: t,
					retryStartedAt: s.unifiedAnalysis?.request?.startedAt
				} : {},
				url: s.sourceUrl,
				playlistScope: m,
				...a === "playlist" || t && m === "playlist" ? {
					playlistMode: "page",
					playlistSize: f.playlistSize
				} : {},
				sourceTabId: s.sourceTabId
			});
			if (!c && l === e && s.sourceUrl === u().sourceUrl) {
				if (!n.data?.ok || !n.data.data?.request) throw Error(n.data?.message || F("analysisStartFailed"));
				w(n.data);
			}
		} catch (n) {
			if (!c && l === e && s.sourceUrl === u().sourceUrl) {
				if (!u().analysisRunning) return;
				if (t) {
					let { switchTo: e, ...r } = We(u(), t, n.message);
					p({
						...r,
						analysis: r.analysisByBackend.y,
						analysisView: Object.values(r.analysisByBackend).some((e) => e?.items?.length) ? "results" : "idle"
					});
				} else {
					if (!u().unifiedAnalysis) p({
						analysisRunning: !1,
						analysisView: "idle",
						analysis: null,
						analysisByBackend: {
							y: null,
							g: null
						}
					});
					else {
						let e = u().analysisByBackend, t = (e) => e?.analyzing ? {
							...e,
							analyzing: !1
						} : e, n = {
							y: t(e.y),
							g: t(e.g)
						};
						p({
							analysisRunning: !1,
							analysisByBackend: n,
							analysis: n.y,
							analysisView: n.y?.items?.length || n.g?.items?.length ? "results" : "idle"
						});
					}
					_(n.message, n.helpUrl);
				}
			}
		} finally {
			!c && l === e && s.sourceUrl === u().sourceUrl && (o = !1, p({ busy: !1 }));
		}
	}
	function Fe(e) {
		let t = u();
		!["y", "g"].includes(e) || !t.analysisErrors[e] || t.busy || t.analysisRunning || t.downloadRunning || (a.set(e, t.unifiedAnalysis?.request?.startedAt), p({ analysisErrors: {
			...t.analysisErrors,
			[e]: ""
		} }));
	}
	async function Ge() {
		let t = u();
		if (t.busy || !t.analysisRunning) return;
		let n = e;
		o = !0, p({
			busy: !0,
			analysisStopping: !0
		});
		try {
			try {
				let r = await U({
					action: "cancelAnalysis",
					url: t.sourceUrl,
					playlistScope: t.playlistScope,
					sourceTabId: t.sourceTabId
				});
				!c && n === e && w(r.data);
			} catch (t) {
				!c && n === e && u().analysisRunning && _(t.message, t.helpUrl);
			}
		} finally {
			!c && n === e && (o = !1, p({
				busy: !1,
				analysisStopping: !1
			}));
		}
	}
	async function Ke(t) {
		let n = u(), r = V(n), a = r.find((e) => e.key === t);
		if (!a || n.busy || n.analysisRunning || a.backend === "y" && (a.item.resolution === "resolving" || n.pendingPlaylistIndex === a.index)) return;
		let o = H(n, a.index, t), s = o?.state === "running", l = o?.state === "queued", d = o?.transport === "browser", f = d ? n.browserDownloadTask : n.currentTask;
		if (o?.state === "stopping" || l && f.state !== "running" || l && r.length <= 1) return;
		let m = n.unifiedAnalysis?.request?.startedAt;
		if (m == null) return;
		let h = e, _ = v("removedVideoItems", n);
		p({ busy: !0 });
		try {
			let r = {
				sourceItemKey: t,
				operation: s ? "stop" : "remove"
			};
			if ((s || l) && d) {
				let e = await chrome.runtime.sendMessage({
					type: "YT_DLP_GUI_BROWSER_DOWNLOAD_ITEM",
					sourceUrl: n.sourceUrl,
					traceId: f.traceId,
					...r
				});
				if (!e?.ok) throw Error(e?.message || F("downloadItemChanged"));
				N(e.task);
			} else (s || l) && D((await U({
				action: "changeDownloadItem",
				taskId: f.id,
				...r
			})).data.task);
			if (!s) {
				let n = u();
				if (c || h !== e || m !== n.unifiedAnalysis?.request?.startedAt) return;
				let r = n.removedQueueItems?.startedAt === m ? n.removedQueueItems.items : {}, o = a.backend === "y" ? { [a.index]: i(a.item) } : { [t]: !0 }, s = {
					startedAt: m,
					items: {
						...r,
						...o
					}
				};
				p({ removedQueueItems: s }), await chrome.storage.session.set({ [_]: s });
			}
		} catch (e) {
			g(e.message, !0, e.helpUrl);
		} finally {
			p({ busy: !1 });
		}
	}
	async function qe(e, t) {
		let n = u(), r = V(n).find((t) => t.backend === "g" && t.index === e);
		if (pt(n, r)) return;
		let i = ot(n, r.key, P(r.item, n));
		if (i && i.taskId === t?.taskId && i.sourceItemKey === t?.sourceItemKey) try {
			if (Number.isInteger(i.lastId)) {
				let e = await chrome.downloads.search({ id: i.lastId });
				if (e[0]?.state !== "complete" || e[0]?.exists === !1) throw Error(F("downloadItemChanged"));
				await chrome.downloads.show(i.lastId);
			} else if (i.folder) await U({
				action: "itemOutputAction",
				operation: "folder",
				taskId: i.taskId,
				sourceItemKey: r.key
			});
			else return;
			g(F("outputFolderOpened"));
		} catch (e) {
			g(e.message, !0, e.helpUrl);
		}
	}
	async function Je(e, t, n) {
		let r = u(), i = ct(r, e);
		if (!i || i.taskId !== n?.taskId || i.path !== n?.path || ft(r, e)) return null;
		try {
			if (t === "copy") return await navigator.clipboard.writeText(i.path), g(F("outputPathCopied")), null;
			let n = await U({
				action: "itemOutputAction",
				taskId: i.taskId,
				sourceItemKey: `y:${e}`,
				operation: t
			});
			return n.data?.menu || g(n.data?.openedFolder ? F("outputFolderOpened") : F("outputFileOpened")), n.data;
		} catch (e) {
			return g(e.message, !0, e.helpUrl), null;
		}
	}
	async function Qe(t, n) {
		let r = e, i = u();
		if (i.busy || i.analysisRunning || i.downloadRunning) return;
		let a = i.analysis?.items?.[t];
		if (!a || Ze(i, t) || i.pendingPlaylistIndex === t) return;
		let o = Ye(a, ie(a, i.choices[t], i.analysis), n);
		if (o) {
			p({ busy: !0 });
			try {
				let n = await I([`${new URL(a.url).origin}/*`]);
				if (c || r !== e) return;
				if (!n) {
					g(F("permissionRequired"), !0);
					return;
				}
				let s = await U({ action: "status" });
				if (c || r !== e) return;
				if (!s.data?.protocol?.capabilities?.includes("download.track-export.v1")) {
					g(F("nativeTrackExportUpgradeRequired"), !0);
					return;
				}
				D((await U({
					...o,
					sourcePageUrl: i.sourceUrl,
					sourceTabId: i.sourceTabId,
					sourceItemIndex: t,
					sourceItemKey: `y:${t}`,
					sourceAnalysisStartedAt: i.unifiedAnalysis?.request?.startedAt
				}, _t(i))).data.task);
			} catch (t) {
				!c && r === e && g(t.message || F("downloadFailed"), !0, t.helpUrl);
			} finally {
				p({ busy: !1 });
			}
		}
	}
	async function et(t = null) {
		let n = u();
		if (n.busy || n.downloadRunning || n.analysisRunning) return;
		let r = e, i = t === null ? $e(n) : V(n).filter((e) => e.backend === "g" && e.index === t);
		if (i.length && !i.some((e) => e.backend === "y" && (e.item.resolution === "resolving" || n.pendingPlaylistIndex === e.index))) try {
			let t = i.filter((e) => e.backend === "g").map((e) => ({
				group: e.item,
				mode: P(e.item, n),
				key: e.key,
				index: e.index
			})), a = t.filter(({ mode: e }) => !Ie(e)), o = t.filter(({ mode: e }) => Ie(e)), s = n.analysisByBackend.g?.host?.capabilities || [];
			if (t.some(({ group: e }) => e.sourceScope === "timeline") && !s.includes("gallery.timeline.v1")) {
				g(F("galleryTimelineUpgradeRequired"), !0);
				return;
			}
			if (a.length && !s.includes("download.gallery-post.v1")) {
				g(F("nativeGalleryDownloadUpgradeRequired"), !0);
				return;
			}
			let l = a.flatMap(({ group: e, key: t, index: r }) => Re([{
				...e,
				index: r
			}], n).map((e) => ({
				...e,
				sourceItemKey: t,
				sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
			})));
			if (l.length !== a.length) {
				g(F("galleryDownloadUrlUnavailable"), !0);
				return;
			}
			let d = i.filter((e) => e.backend === "y").map((e) => {
				let t = ie(e.item, n.choices[e.index], n.analysis);
				return {
					...ee(e.item, t),
					...n.unifiedAnalysis?.request?.pageAccelerated && { pageSelection: gt(e.item, t, n.choices[e.index]) },
					sourceSelectionKey: h(e.item, t),
					sourcePageUrl: n.sourceUrl,
					sourceTabId: n.sourceTabId,
					sourceItemIndex: e.index,
					sourceItemKey: e.key,
					sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
				};
			}), f = [...d, ...l], m = o.map(({ group: e }) => e), _ = [.../* @__PURE__ */ new Set([...Le(m), ...d.map((e) => `${new URL(e.url).origin}/*`)])], v = await I(_);
			if (c || r !== e || u().downloadRunning || u().busy) return;
			if (!v) {
				g(F("permissionRequired"), !0);
				return;
			}
			let y = (e) => we(e, n);
			p({ busy: !0 });
			try {
				if (o.length) {
					let e = await chrome.runtime.sendMessage({
						type: "YT_DLP_GUI_BROWSER_DOWNLOAD_START",
						jobs: o.map(({ group: e, mode: t, key: n }) => ({
							gallery: y(e),
							mode: t,
							key: n
						})),
						sourceTabId: n.sourceTabId,
						sourcePageUrl: n.sourceUrl,
						sourceAnalysisStartedAt: n.unifiedAnalysis?.request?.startedAt
					});
					if (!e?.ok) throw Error(e?.message || F("browserDownloadUnavailable"));
					N(e.task);
				}
				f.length && D((await U({
					action: "downloadBatch",
					requests: f
				}, _t(n))).data.task);
			} catch (t) {
				!c && r === e && g(t.message || F("browserDownloadUnavailable"), !0, t.helpUrl);
			} finally {
				p({ busy: !1 });
			}
		} catch (t) {
			!c && r === e && g(t.message, !0, t.helpUrl);
		}
	}
	async function tt(e) {
		let t = u(), n = k(t.analysisByBackend.g?.items, t.sourceUrl)[e];
		if (n) try {
			if (n.sourceScope === "timeline" && !t.analysisByBackend.g?.host?.capabilities?.includes("gallery.timeline.v1")) throw Error(F("galleryTimelineUpgradeRequired"));
			if (!await I(Le([n]))) {
				g(F("permissionRequired"), !0);
				return;
			}
			let e = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: we(n, t)
			});
			if (!e?.ok) throw Error(e?.message || F("galleryAlbumOpenFailed"));
		} catch (e) {
			g(e.message || F("galleryAlbumOpenFailed"), !0);
		}
	}
	async function nt() {
		let e = u(), t = k(e.analysisByBackend.g?.items, e.sourceUrl);
		if (!(t.length < 2 || e.busy || e.analysisRunning)) try {
			if (!await I(Le(t))) {
				g(F("permissionRequired"), !0);
				return;
			}
			let n = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_OPEN_GALLERY",
				gallery: de(t, e.sourceSiteName, e.sourceUrl)
			});
			if (!n?.ok) throw Error(n?.message || F("galleryAlbumOpenFailed"));
		} catch (e) {
			g(e.message || F("galleryAlbumOpenFailed"), !0);
		}
	}
	async function rt() {
		let t = e, n = u();
		if (!n.busy && n.downloadRunning) {
			p({ busy: !0 });
			try {
				let r = [];
				n.browserDownloadTask.state === "running" && r.push(chrome.runtime.sendMessage({
					type: "YT_DLP_GUI_BROWSER_DOWNLOAD_STOP",
					sourceUrl: n.sourceUrl,
					traceId: n.browserDownloadTask.traceId
				}).then((e) => {
					if (!e?.ok) throw Error(e?.message || F("downloadStopFailed"));
					N(e.task);
				})), n.currentTask.state === "running" && r.push(U({
					action: "cancelDownload",
					taskId: n.currentTask.id
				}).then((e) => D(e.data.task)));
				let i = (await Promise.allSettled(r)).filter((e) => e.status === "rejected").map((e) => String(e.reason?.message || e.reason));
				!c && t === e && i.length && g(F("downloadStopFailed", { message: i.join(" / ") }), !0);
			} finally {
				p({ busy: !1 });
			}
		}
	}
	async function it(t, n = null) {
		let r = u(), i = r.unifiedAnalysis?.request;
		if (!i?.prompt || r.busy || r.analysisRunning || r.downloadRunning) return;
		let a = e;
		o = !0, p({ busy: !0 });
		try {
			let n = await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_RESOLVE_ANALYSIS_PROMPT",
				request: {
					sourceTabId: r.sourceTabId,
					url: r.sourceUrl,
					playlistScope: r.playlistScope,
					startedAt: i.startedAt,
					discard: t === "cancel" && i.prompt.kind === "videoOrPlaylist"
				}
			});
			if (c || a !== e) return;
			if (!n?.ok) throw Error(n?.message || F("analysisNotRunning"));
			w(n.data);
		} finally {
			!c && a === e && (o = !1, p({ busy: !1 }));
		}
		if (t !== "cancel") {
			if (t === "current" || t === "playlist") return Ne(null, i.toolsChosen ? i.analysisTools : null, t);
			if (t === "tools") return Ne(null, n, i.scopeChoice ?? "auto");
		}
	}
	async function at(e) {
		let t = u();
		if (!(t.busy || t.analysisRunning || t.downloadRunning || t.cookieSaveRunning)) {
			p({
				cookieSaveRunning: !0,
				cookieSaveMessage: "",
				cookieSaveError: !1
			});
			try {
				let t = await Ce(e);
				if (!t) {
					p({
						cookieSaveMessage: F("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let n = await ve(t);
				if (!await I(n)) {
					p({
						cookieSaveMessage: F("permissionRequired"),
						cookieSaveError: !0
					});
					return;
				}
				let r = await Ce(e);
				if (!r) {
					p({
						cookieSaveMessage: F("cookieSaveNoPage"),
						cookieSaveError: !0
					});
					return;
				}
				let i = await U({
					action: "saveBrowserCookies",
					url: r,
					sourceTabId: e.tabId
				});
				p({
					cookieSaveMessage: F(i.data?.autoUpdateEnabled === !0 ? "cookieSaveSuccess" : "cookieSaveAutoUpdateUnavailable"),
					cookieSaveError: i.data?.autoUpdateEnabled !== !0
				});
			} catch (e) {
				p({
					cookieSaveMessage: e.message || F("cookieSaveFailed"),
					cookieSaveError: !0
				});
			} finally {
				p({ cookieSaveRunning: !1 });
			}
		}
	}
	async function st() {
		let e = u();
		if (!(e.busy || e.analysisRunning || e.downloadRunning)) {
			p({ busy: !0 });
			try {
				await U({ action: "chooseDirectory" }), await pe();
			} catch (e) {
				g(e.message, !0);
			} finally {
				p({ busy: !1 });
			}
		}
	}
	async function lt() {
		let e = u();
		if (!(e.busy || e.analysisRunning || e.downloadRunning || !e.outputDirectory)) {
			p({ busy: !0 });
			try {
				await U({ action: "openDirectory" });
			} catch (e) {
				g(F("openFolderFailed", { message: e.message }), !0);
			} finally {
				p({ busy: !1 });
			}
		}
	}
	function ut() {
		c = !0, De?.disconnect(), e += 1, m.destroy(), chrome.runtime.onMessage.removeListener(ue), chrome.storage.onChanged.removeListener(fe), window.removeEventListener("focus", R), document.removeEventListener("visibilitychange", R);
	}
	async function dt() {
		chrome.storage.onChanged.addListener(fe), await pe().catch((e) => g(F("toolSettingsFailed", { message: e.message }), !0)), chrome.runtime.sendMessage({ type: "YT_DLP_GUI_ENSURE_TOOL_STATUS" }).catch(() => {});
	}
	async function vt() {
		chrome.runtime.onMessage.addListener(ue), window.addEventListener("focus", R), document.addEventListener("visibilitychange", R), await Promise.all([dt(), m.start()]);
	}
	return {
		subscribe: f,
		init: vt,
		initOptions: dt,
		destroy: ut,
		analyze: Ne,
		answerStandardPrompt: it,
		retryAnalysis: (e) => Ne(e),
		dismissAnalysisError: Fe,
		stopAnalysis: Ge,
		setGalleryDownloadMode: L,
		setGalleryRange: be,
		galleryModeForGroup: P,
		toggleGalleryGroup: C,
		downloadSelected: et,
		downloadGalleryItem: (e) => et(e),
		exportTrack: Qe,
		queueItemAction: Ke,
		outputItemAction: Je,
		galleryOutputAction: qe,
		openGalleryAlbum: tt,
		openGalleryAlbumAll: nt,
		stopDownload: rt,
		resolvePlaylistItem: ke,
		loadMorePlaylist: Ae,
		playlistResolving: z,
		musicNotice: g,
		setChoice: S,
		setSubtitle: b,
		chooseDirectory: st,
		openDirectory: lt,
		saveSiteCookies: at,
		setAlbumWheelMode: he
	};
}
// src/popup/elements.ts
var W = vt();
function G(e, t = "", n = "") {
	let r = document.createElement(e);
	return r.className = t, r.textContent = n, r;
}
function K(e, t, n = !1, r = !1) {
	let i = document.createElement("vi-button");
	return i.textContent = e, i.toggleAttribute("disabled", n), i.toggleAttribute("primary", r), i.onclick = () => {
		n || Promise.resolve().then(t).catch(bt);
	}, i;
}
var yt = {
	download: "download",
	stop: "square",
	close: "x",
	output: "arrow-right"
};
function q(e, t, n, r = !1) {
	let i = K("", n, r);
	return i.className = "icon-action", i.ariaLabel = i.title = t, L(i, yt[e]);
}
function bt(e) {
	let t = document.getElementById("notice");
	t && (t.textContent = e instanceof Error ? e.message : String(e));
}
function xt(e, t, n, r) {
	let i = G("select");
	i.setAttribute("aria-label", e);
	for (let [e, n] of t) i.add(new Option(n, e));
	return i.value = n, i.title = i.selectedOptions[0]?.text || "", i.onchange = () => r(i.value), i;
}
function J(...e) {
	let t = G("div", "row");
	return t.append(...e), t;
}
function Y(e, ...t) {
	let n = J(G("span", "field-label", e), ...t);
	return n.classList.add("field-row"), n;
}
// src/popup/playlist-toolbar.ts
function St(e, t) {
	let n = G("dialog", "playlist-batch"), r = t == null ? F("playlistBatchSize") : F("playlistConfirmAll", { total: t });
	n.ariaLabel = r;
	let i = J();
	if (t != null) i.append(K(F("playlistReadAll"), () => (n.close(), W.loadMorePlaylist("all", void 0, !0))));
	else for (let t of e) i.append(K(String(t), () => (n.close(), W.loadMorePlaylist("batch", t))));
	i.append(K(F("standardCancel"), () => n.close())), n.append(G("strong", "", r), i), n.onclose = () => n.remove(), document.querySelector("vi-theme").append(n), R(n);
}
function Ct(e) {
	let t = e.analysisByBackend.y, n = t?.items?.length ?? 0, r = Number.isSafeInteger(t?.playlistCount) && t.playlistCount > 0 ? t.playlistCount : void 0, i = t?.playlistKind === "dynamic", a = G("div", "playlist-toolbar"), o = J(G("span", "", i ? F("playlistDynamic") : F("playlistTotal", { total: r ?? "—" })), G("span", "", F("playlistLoadedCount", { count: n })));
	if (o.classList.add("grow"), a.append(o), e.analysisRunning) {
		let t = e.analysisStopping, n = K(F(t ? "stopping" : "stop"), () => W.stopAnalysis(), t || e.busy);
		a.append(G("span", "spinner"), G("span", "", F("albumReading")), n);
	} else if (t?.nextPlaylistStart) {
		let n = e.busy || e.downloadRunning || W.playlistResolving(e), i = ye(e.playlistSize), o = K(F("playlistContinue", { count: i }), () => W.loadMorePlaylist("page", i), n);
		if (r && he(t)) a.append(K(F("playlistReadAll"), () => r > t.playlistConfirmAbove ? St([], r) : W.loadMorePlaylist("all"), n));
		else {
			let e = P(t);
			e.length && a.append(K(F("playlistBatch"), () => St(e), n));
		}
		a.append(o);
	} else t?.truncated && t.items.at(-1)?.playlistIndex >= t.playlistMaxPosition ? a.append(G("span", "playlist-done", F("playlistSafetyLimit"))) : t?.status !== "found" || i || t.warning || t.repeatedPage || t.truncated || a.append(G("span", "playlist-done", F("playlistFinished")));
	return a;
}
// src/shared/format-display.js
function wt(e) {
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
function Tt(e, t) {
	if (!e) return F("noFormats");
	if (typeof e.label == "string" && e.label.trim()) return e.label;
	let n = t ? [String(e.language || "").trim(), j(e)] : [
		e.resolution,
		e.dynamicRange,
		D(e)
	];
	return n.push(e.ext, A(e, t), N(e)), n.filter((e) => e && e !== "none").join("  ") || e.id;
}
// src/popup/field-progress.ts
function Et(e, t, n) {
	let r = document.createElement("div");
	r.className = "progress-field";
	let i = document.createElement("span");
	return i.dataset.track = t, i.hidden = !0, i.setAttribute("role", "progressbar"), i.setAttribute("aria-label", n), r.append(i, e), r;
}
function Dt(e, t) {
	for (let n of e.querySelectorAll(".progress-field > [data-track]")) {
		let { visible: e, percent: r } = t[n.dataset.track], i = e && Number.isFinite(r) ? Math.min(100, Math.max(0, r)) : 0;
		(n.hidden !== !i || i && n.style.width !== i + "%") && (n.hidden = !i, n.style.width = i + "%", n.toggleAttribute("data-full", i === 100), n.setAttribute("aria-valuenow", String(i)));
	}
}
// src/popup/range-dialog.ts
function Ot(e, t, n, r) {
	let i = K(n.rangeSummary, () => kt(e, t, n), r);
	return i.className = "path", i.title = n.rangeSummary, Y(F("sectionLabel"), i);
}
function kt(e, t, n) {
	let r = G("dialog", "format-dialog range-dialog");
	r.ariaLabel = F("downloadRange");
	let i = e.chapters || [], a = new Set(n.chapterIndices), o = [...n.customTimeRanges], s = M(e) || 0, c = o[0]?.startMillis ?? 0, l, d, f = () => ({
		chapterIndices: [...a].sort((e, t) => e - t),
		customTimeRanges: o,
		rangeStartSeconds: null,
		rangeEndSeconds: null
	}), p = G("small", "grow picker-size"), m = G("small", "error"), h = G("section", "formats range-chapters"), g = G("section", "range-timeline"), v = K(F("chapters"), () => x(!0)), y = K(F("timeRange"), () => x(!1)), b = K(F("clearSelection"), () => {
		a.clear(), o.length = 0, l = d = void 0, j();
	}), ee = K(F("confirm"), () => {
		!r.open || S(e, f()).length > 300 || (W.setChoice(t, f()), r.close());
	});
	function x(e) {
		v.ariaPressed = String(e), y.ariaPressed = String(!e), h.hidden = !e, g.hidden = e;
	}
	let w = i.map((e, t) => {
		let n = G("input");
		n.type = "checkbox", n.onchange = () => {
			n.checked ? a.add(t) : a.delete(t), j();
		};
		let r = G("label", "row");
		return r.append(n, G("span", "grow", e.title), G("small", "", u(e.startMillis))), h.append(r), n;
	});
	i.length || h.append(G("small", "", F("rangeNoChapters")));
	let ne = G("div", "range-track"), re = G("div", "range-bands"), T = G("input");
	T.type = "range", T.max = String(s), T.ariaLabel = F("rangePlayhead");
	let E = G("input");
	E.ariaLabel = F("rangePlayhead"), E.title = F("rangePlayhead");
	let D = (e) => Math.max(0, Math.min(100, e / s * 100)) + "%", O = G("div", "range-saved"), ie = K(F("rangeSetStart"), () => {
		l = c, d != null && d <= l && (d = void 0), j();
	}), ae = K(F("rangeSetEnd"), () => {
		l != null && c > l && (d = c), j();
	}), oe = K(F("rangeAdd"), () => {
		l == null || d == null || d <= l || (o.some((e) => e.startMillis === l && e.endMillis === d) || (o.push({
			startMillis: l,
			endMillis: d
		}), o.sort((e, t) => e.startMillis - t.startMillis)), c = d, l = d = void 0, j());
	});
	function k(e) {
		c = e, T.value = String(e), E.value = u(e), ae.toggleAttribute("disabled", l == null || c <= l);
	}
	if (T.oninput = () => k(te(T.valueAsNumber, s, T.clientWidth, i)), E.onchange = () => {
		let e = E.value.trim().match(/^([\d:]+)(?:\.(\d{1,3}))?$/), t = e && _(e[1]), n = t == null ? -1 : t * 1e3 + Number((e?.[2] || "").padEnd(3, "0"));
		k(n >= 0 && n <= s ? n : c);
	}, E.onkeydown = (e) => {
		e.key === "Enter" && E.blur();
	}, s) {
		ne.append(re, T), i.forEach((e, t) => {
			let n = G("button", "chapter-point", i.length <= 24 ? String(t + 1) : "");
			n.style.left = D(e.startMillis), n.title = e.title, n.ariaLabel = e.title, n.onclick = () => k(e.startMillis), ne.append(n);
		});
		let e = J(G("small", "", u(0)), E, G("small", "", u(s)));
		e.classList.add("range-stamps"), g.append(ne, e, J(ie, ae, oe), O);
	} else g.append(G("small", "", F("rangeDurationUnavailable")));
	function A(e, t, n) {
		let r = G("span", n);
		r.style.left = D(e), r.style.right = D(s - t), re.append(r);
	}
	function j() {
		let t = f(), n = S(e, t).length > 300;
		if (m.textContent = n ? F("rangeLimit") : "", ee.toggleAttribute("disabled", n), b.toggleAttribute("disabled", !a.size && !o.length && l == null), p.textContent = C(e, t), p.title = p.textContent, w.forEach((e, t) => {
			e.checked = a.has(t), e.parentElement.classList.toggle("active", e.checked);
		}), s) {
			k(c), oe.toggleAttribute("disabled", l == null || d == null), O.replaceChildren(), re.replaceChildren();
			for (let e of a) A(i[e].startMillis, i[e].endMillis ?? s, "chapter");
			o.forEach((e, t) => {
				A(e.startMillis, e.endMillis, "saved"), O.append(J(q("close", F("removeQueueItem"), () => {
					o.splice(t, 1), j();
				}), G("span", "", u(e.startMillis) + " – " + u(e.endMillis))));
			}), l != null && A(l, d ?? l, "markers");
		}
	}
	r.append(J(K(F("back"), () => r.close()), v, y, b, p, ee), m, h, g), x(i.length > 0), j(), r.onclose = () => r.remove(), document.querySelector("vi-theme").append(r), R(r);
}
// src/popup/format-picker-filters.js
function At(e, t, n) {
	let r = e.right - n.left, i = t.left - n.left, a = e.top + e.height / 2 - n.top, o = t.top + t.height / 2 - n.top, s = o - a;
	if (i <= r) return "";
	if (Math.abs(s) < 1) return `M${r} ${a} H${i}`;
	let c = (r + i) / 2, l = Math.min(14, Math.max(8, Math.abs(s) / 4), Math.abs(s) / 2, (i - r) / 2), u = Math.sign(s) * l;
	return `M${r} ${a} H${c - l} Q${c} ${a} ${c} ${a + u}
    V${o - u} Q${c} ${o} ${c + l} ${o} H${i}`;
}
function jt(e) {
	let t = G("section", "picker-filters"), n = G("div", "picker-chain"), r = document.createElementNS("http://www.w3.org/2000/svg", "svg"), i = document.createElementNS(r.namespaceURI, "path");
	r.classList.add("picker-links"), r.setAttribute("aria-hidden", "true"), r.append(i), n.append(r), t.append(n);
	let a = /* @__PURE__ */ new Map(), o = 0;
	function s() {
		if (o = 0, t.hidden || !t.isConnected) return;
		let e = r.getBoundingClientRect(), a, s = "";
		for (let t of n.querySelectorAll(".picker-column")) {
			let n = t.querySelector("vi-button[aria-pressed=true]")?.getBoundingClientRect();
			a && n && (s += At(a, n, e)), a = n;
		}
		i.setAttribute("d", s);
	}
	function c() {
		o ||= requestAnimationFrame(s);
	}
	let l = new ResizeObserver(c);
	l.observe(n);
	function u(t) {
		for (let r of t) {
			if (!r.values.length) continue;
			let t = a.get(r.field);
			if (!t) {
				let i = G("div", "picker-column"), o = F(r.field === "dynamicRange" ? "formatDynamicRange" : r.field);
				i.setAttribute("role", "group"), i.ariaLabel = o, i.append(G("strong", "", o));
				let s = G("div", "picker-values");
				i.append(s), l.observe(s), t = /* @__PURE__ */ new Map(), a.set(r.field, t);
				for (let n of r.values) {
					let i = K(n, () => e(r.field, n));
					i.replaceChildren(G("span", "", n)), i.title = n, t.set(n, i), s.append(i);
				}
				n.append(i);
			}
			let i = new Set(r.compatible);
			for (let [e, n] of t) n.ariaPressed = String(e === r.selected), n.classList.toggle("conflict", !i.has(e));
		}
		c();
	}
	function d() {
		l.disconnect(), cancelAnimationFrame(o);
	}
	return {
		view: t,
		update: u,
		destroy: d
	};
}
// src/popup/format-dialog.ts
var X = !1;
function Mt({ formats: e, audio: t }, n) {
	let r = G("section", "picker-table"), i = t ? [
		"language",
		"sampleRate",
		"codec",
		"size"
	] : [
		"resolution",
		"formatDynamicRange",
		"fps",
		"codec",
		"size"
	];
	r.classList.toggle("audio", t);
	let a = G("div");
	a.append(G("span"), ...i.map((e) => G("strong", "", F(e)))), r.append(a);
	let o = /* @__PURE__ */ new Map();
	for (let i of e) {
		let e = G("button");
		e.title = i.label || i.id;
		let a = G("span");
		i.kind === "muxed" && L(a, "link"), e.append(a);
		for (let n of ue(i, t)) e.append(G("span", "", n));
		e.onclick = (e) => n(i.id, e.detail === 2), o.set(i.id, e), r.append(e);
	}
	let s;
	function c(e, t) {
		s?.setAttribute("aria-pressed", "false"), s = o.get(e), s?.setAttribute("aria-pressed", "true"), t && s?.scrollIntoView({ block: "nearest" });
	}
	return {
		view: r,
		update: c
	};
}
function Nt(e, t) {
	let n = fe(e), r = G("dialog", "format-dialog");
	r.ariaLabel = F(e.audio ? "summaryAudio" : "summaryVideo");
	let i = G("span", "grow picker-size"), a = G("div", "error");
	a.setAttribute("role", "alert");
	let o = K(F("confirm"), m), s = K(F("formatPickerFilter"), () => h(!1)), c = K(F("formatPickerTable"), () => h(!0)), l = jt((e, t) => _({
		action: "filter",
		field: e,
		value: t
	})), u, d, f = 0, p = Promise.resolve();
	function m() {
		r.open && !f && d?.selected && (r.close(), t(d));
	}
	function h(e) {
		X !== e && !f && d && (X = e, !e && d.selected ? _({
			action: "row",
			id: d.selected
		}) : g(!0));
	}
	function g(t) {
		if (s.ariaPressed = String(!X), c.ariaPressed = String(X), l.view.hidden = X, X && !u && (u = Mt(e, (e, t) => _({
			action: "row",
			id: e
		}, t)), l.view.after(u.view)), u && (u.view.hidden = !X), !d) return;
		X ? u?.update(d.selected, t) : l.update(d.stages);
		let n = e.formats.find((e) => e.id === d?.selected);
		i.textContent = F("size") + " " + (N(n) || "—");
	}
	function _(e, t = !1) {
		f++, e.action === "init" && o.setAttribute("state", "loading"), o.setAttribute("disabled", ""), r.ariaBusy = "true", p = p.then(async () => {
			if (r.open) try {
				if (d = await n.solve(e), !r.open) return;
				a.textContent = "", f === 1 && g(e.action === "init");
			} catch (e) {
				if (!r.open) return;
				d = void 0, a.textContent = e instanceof Error ? e.message : String(e);
			} finally {
				f--, !f && r.open && (r.ariaBusy = "false", o.setAttribute("state", "ready"), o.toggleAttribute("disabled", !d?.selected), t && m());
			}
		});
	}
	r.append(J(K(F("back"), () => r.close()), s, c, i, o), a, l.view), r.onclose = () => {
		l.destroy(), n.close(), r.remove();
	}, document.querySelector("vi-theme").append(r), R(r), g(!1), _({ action: "init" });
}
// src/popup/video.ts
function Pt(e, t, n) {
	let r = G("dialog"), i = G("section"), a = G("div", "formats"), s = o(e, "automatic");
	function c(o, l) {
		if (i.replaceChildren(), o && s.length) {
			let e = F("subtitleSourceLanguage");
			i.append(Y(e, xt(e, s.map((e) => [m(e), g(e)]), l, (e) => c(!0, e))), G("small", "", F("subtitleTranslationTip")));
		}
		let u = o ? v(e, l) : e.filter((e) => !e.automatic);
		a.replaceChildren(), u.length || a.append(G("small", "", F("subtitleEmptyTab")));
		for (let e of u) {
			let i = o ? f(e) : g(e), s = G("button", e === t ? "active" : "", [i, e.ext].filter(Boolean).join("  "));
			s.style.whiteSpace = "pre-wrap", s.onclick = () => {
				W.setSubtitle(n, me(e)), r.close();
			}, a.append(s);
		}
	}
	let l = m(t?.automatic ? t : s[0] || {});
	r.append(J(G("strong", "grow", F("subtitles")), K(F("back"), () => r.close())), J(K(F("noSubtitles"), () => {
		W.setSubtitle(n, ""), r.close();
	}), K(F("subtitleOriginalTab"), () => c(!1, "")), K(F("subtitleAutomaticTab"), () => c(!0, l))), i, a), r.onclose = () => r.remove(), document.querySelector("vi-theme").append(r), c(t?.automatic ?? e.every((e) => e.automatic), l), R(r), a.querySelector(".active")?.scrollIntoView({ block: "nearest" });
}
function Ft(e, t) {
	let n = rt(t, e.hasAttribute("data-muxed"));
	Dt(e, {
		video: {
			visible: n.visible,
			percent: n.video
		},
		audio: {
			visible: n.visible,
			percent: n.audio
		},
		subtitle: ut(t),
		file: dt(t)
	});
}
function It(e, t, n, r) {
	let { item: i, choice: a, selectedVideo: o } = n, s = r ? n.audioFormats : n.videoFormats;
	if (r && o?.kind === "muxed") throw Error(F("audioFromVideo"));
	if (!s.length) throw Error(F("noFormats"));
	let c = r ? a.audioFormatId : a.videoFormatId, l = s.find((e) => e.id === c), u = ne(i, s, r, e.analysis.unknownFilesizeFormatPolicy);
	l && !u.includes(l) && u.unshift(l);
	let d = n.audioFormats.filter((e) => e.kind === "audio");
	Nt({
		formats: u,
		active: c,
		audio: r,
		currentVideoExt: o?.ext ?? "",
		currentAudio: o?.kind === "muxed" ? o.id : a.audioFormatId,
		audioOptions: d.map((e) => e.id),
		audioExts: Object.fromEntries(d.map((e) => [e.id, e.ext ?? ""]))
	}, (e) => {
		let n = r ? a.videoFormatId : e.selected, i = r ? e.selected : e.audio ?? a.audioFormatId;
		W.setChoice(t, {
			videoFormat: n,
			audioFormat: i,
			solverOutput: e.defaultOutput
		});
	});
}
function Lt(e, t) {
	let n = G("div", "playlist-preview"), r = G("div", "preview-fields");
	r.setAttribute("aria-hidden", "true");
	for (let e of ["summaryVideo", "summaryAudio"]) r.append(Y(F(e), G("span", "path", F("playlistAutomatic")), G("span", "icon-action", "⌄")));
	let i = K(F(t ? "playlistAnalyzing" : "playlistCustomize"), () => !t && W.resolvePlaylistItem(e));
	return i.className = "customize-format", t && (i.setAttribute("state", "loading"), i.setAttribute("aria-busy", "true")), n.append(r, i), n;
}
function Rt(e, t) {
	let n = G("fieldset"), r = e.analysis.items[t], i = r.resolution === "resolving" || e.pendingPlaylistIndex === t;
	if (n.disabled = i || ft(e, t), i || r.resolution === "basic") (i || !n.disabled) && n.append(Lt(t, i));
	else if (r.resolution === "failed") {
		let e = J(G("small", "error grow", r.resolutionError || F("playlistResolveFailed")), K(F("retryAnalysis"), () => W.resolvePlaylistItem(t), n.disabled));
		e.classList.add("item-resolution"), e.setAttribute("role", "alert"), n.append(e);
	} else zt(n, e, t);
	return Bt(n, e, t), n.hidden = !n.hasChildNodes(), n;
}
function zt(e, t, n) {
	let r = nt(t, n);
	if (!r?.choice.contentKind) {
		e.append(F("noFormats"));
		return;
	}
	let { item: i, choice: a, outputs: o, selectedVideo: s, subtitles: c } = r, u = H(t, n);
	e.toggleAttribute("data-muxed", s?.kind === "muxed");
	let d = u?.state === "running" || u?.state === "stopping", f = d ? Et : (e) => e, m = (r) => q("download", F("download") + " · " + F(r === "video" ? "summaryVideo" : r === "audio" ? "summaryAudio" : "subtitles"), () => W.exportTrack(n, r), e.disabled || t.analysisRunning || t.downloadRunning || !Je(i, a, r));
	for (let i of [!1, !0]) {
		let o = i ? r.audioFormats : r.videoFormats, c = i && s?.kind === "muxed";
		if (!o.length && !c) continue;
		let l = F(i ? "summaryAudio" : "summaryVideo"), u = i ? a.audioFormatId : a.videoFormatId, p = o.find((e) => e.id === u), h = c ? G("span", "grow", F("audioFromVideo")) : K(p ? p.label || Tt(p, i) : F("noFormats"), () => It(t, n, r, i), e.disabled);
		c || (h.className = "path", h.title = h.textContent || ""), c && d && (h.className = "path");
		let g = Y(l, f(h, i ? "audio" : "video", l));
		g.append(m(i ? "audio" : "video")), e.append(g);
	}
	if (c.length && a.contentKind === "video") {
		let t = p(c, a), r = l(t), i = K(r, () => Pt(c, t, n), e.disabled);
		i.className = "path", i.title = r, e.append(Y(F("subtitles"), f(i, "subtitle", F("subtitles")), m("subtitle")));
	}
	r.showRange && e.append(Ot(i, n, r, e.disabled));
	let h = G("input");
	h.value = a.fileName, h.setAttribute("aria-label", F("fileName")), h.oninput = () => W.setChoice(n, { fileName: h.value }), h.onchange = () => h.blur();
	let g = xt(F("output"), o.map((e) => [e, "." + e]), a.outputFormat, (e) => W.setChoice(n, { outputFormat: e }));
	g.className = "extension", g.setAttribute("aria-label", F("output")), e.append(Y(F("fileName"), f(h, "file", F("fileName")), g)), Ft(e, u);
}
function Bt(e, t, n) {
	let r = ct(t, n), i = e.querySelector(".extension")?.parentElement;
	if (!r) {
		i?.append(G("span", "output-slot"));
		return;
	}
	let a = !1, o = q("output", F("outputActions"), async () => {
		if (!a) {
			a = !0;
			try {
				let e = await W.outputItemAction(n, "prepare", r);
				if (!e?.menu || !o.isConnected) return;
				let t = G("dialog", "output-menu");
				t.ariaLabel = F("outputActions");
				let i = (e) => (t.close(), W.outputItemAction(n, e, r));
				t.append(K(F("outputOpenFile"), () => i("file"), !e.fileExists), K(F("outputOpenFolder"), () => i("folder"), !e.folderExists), K(F("outputCopyPath"), () => i("copy")), K(F("back"), () => t.close())), t.onclose = () => t.remove(), document.querySelector("vi-theme").append(t), R(t);
			} finally {
				a = !1;
			}
		}
	}, e.disabled);
	i ? i.append(o) : e.append(o);
}
// src/popup/analysis-card.ts
function Vt(e, t, n, r) {
	let i = G("div", "cover"), a = G("img", "thumbnail");
	a.loading = "lazy", a.decoding = "async", a.alt = "", a.referrerPolicy = "no-referrer";
	let o = [.../* @__PURE__ */ new Set([e, ...r?.fallbacks || []])].filter((e) => !!e && /^https?:\/\//i.test(e));
	function s() {
		let e = o.shift();
		e ? a.src = e : r ? a.hidden = !0 : i.hidden = !0;
	}
	if (a.onerror = s, s(), i.append(a), n) {
		let e = G("img", "site-badge");
		e.alt = "", e.onerror = () => e.remove(), e.src = n, i.append(e);
	}
	let c = wt(t).replace(/^0(?=\d:)/, "");
	return c && i.append(G("span", "duration", c)), i;
}
function Ht(e, t) {
	let n = e.sourcePageSnapshot || {}, r = !!y(e.sourceUrl);
	return {
		title: t?.playlistTitle || n.title || e.sourcePageTitle || (r ? "YouTube" : e.sourceUrl),
		thumbnail: Vt(t?.playlistThumbnail || n.thumbnailUrl || n.thumbnailCandidates?.[0], t ? void 0 : n.mediaDurationSeconds, e.sourceSiteIconUrl, r || t ? { fallbacks: [n.thumbnailUrl, ...n.thumbnailCandidates || []] } : void 0)
	};
}
function Ut() {
	let e = G("fieldset");
	for (let t of [!1, !0]) {
		let n = F(t ? "summaryAudio" : "summaryVideo"), r = K(F(t ? "selectAudioFormat" : "selectVideoFormat"), () => {}, !0);
		r.className = "path", e.append(Y(n, r, q("download", F("download") + " · " + n, () => {}, !0)));
	}
	return e;
}
function Wt(e, t, n, r, i, a) {
	let o = e === "y" ? "yt-dlp" : "gallery-dl", s = J();
	if (s.classList.add("analysis-issue"), s.dataset.backend = e, s.setAttribute("role", "alert"), a) s.append(G("span", "grow", F("analysisToolMissing", { tool: o })), K(F("settings"), a, n));
	else if (i) {
		let r = G("details", "grow");
		r.dataset.row = "issue-" + e, r.append(G("summary", "", F("analysisToolFailed", { tool: o }) + " · " + F("sharedToolError")), G("div", "error", t)), s.append(r, K(F("retryAnalysis"), i, n));
	} else {
		let e = G("div", "grow");
		e.append(G("strong", "", o), G("div", "error", t)), s.append(e);
	}
	return s.append(q("close", F("removeQueueItem"), r, n)), s;
}
function Gt(e, t, n) {
	let r = Ht(e), i = G("article", "analysis-card");
	i.dataset.backend = t, i.setAttribute("data-aura-clip", ""), i.setAttribute("data-aura", "lip");
	let a = e.unifiedAnalysis?.request?.routed, o = a && t === "g" ? "gallery-dl" : "", s = G("span", "title-text grow", r.title || o || F("analyzingPage"));
	s.title = s.textContent || "";
	let c = J();
	c.classList.add("analysis-heading");
	let l = G("span", "spinner");
	l.setAttribute("role", "status"), l.ariaLabel = [F("analyzingPage"), o].filter(Boolean).join(" · "), c.append(l, s), n && c.append(q("stop", F("stop"), n, e.busy || !e.analysisRunning)), i.append(r.thumbnail, c);
	let u = a && t === "y" ? Ut() : G("fieldset");
	return o && u.append(G("small", "analysis-tool", o)), i.append(u), i;
}
// src/popup/standard-prompt.ts
function Kt(e, t) {
	let n = e.unifiedAnalysis?.request, r = n?.prompt;
	if (!r || e.analysisRunning) return null;
	let i = JSON.stringify([
		e.sourceTabId,
		e.sourceUrl,
		n.startedAt,
		r.kind
	]), a = document.querySelector("dialog.standard-prompt"), o = !!(e.busy || e.downloadRunning);
	if (a?.dataset.request === i && a.ariaBusy === String(o)) return a;
	let s = G("dialog", "standard-prompt");
	s.dataset.request = i, s.ariaBusy = String(o), s.setAttribute("aria-labelledby", "prompt-title"), s.setAttribute("aria-describedby", "prompt-description");
	let c = G("span");
	c.id = "prompt-title";
	let l = G("span");
	l.id = "prompt-description";
	let u = G("span", "error");
	u.setAttribute("role", "alert");
	let d = !1;
	async function f(e, n) {
		if (!(o || d || !s.open)) {
			d = !0;
			try {
				await t.answerStandardPrompt(e, n);
			} catch (e) {
				let t = document.querySelector("dialog.standard-prompt"), n = t?.querySelector("[role=alert]");
				t?.dataset.request === i && n ? n.textContent = e instanceof Error ? e.message : String(e) : bt(e);
			} finally {
				d = !1;
			}
		}
	}
	s.oncancel = (e) => {
		e.preventDefault(), f("cancel");
	};
	let p = K(F("standardCancel"), () => f("cancel"), o);
	if (r.kind === "tools") {
		l.textContent = F("standardDualHint"), c.textContent = F("standardTools");
		let e = J(), t = /* @__PURE__ */ new Set(), n = K(F("standardAdd"), () => t.size ? f("tools", [...t]) : void 0, o);
		for (let [i, a, s] of [[
			"y",
			"yt-dlp",
			r.yt
		], [
			"g",
			"gallery-dl",
			r.gallery
		]]) {
			let r = G("label"), c = G("input");
			c.type = "checkbox", c.disabled = o, c.checked = !!s;
			let l = () => {
				c.checked ? t.add(i) : t.delete(i), n.toggleAttribute("disabled", o || !t.size);
			};
			c.onchange = l, l(), r.append(c, a), e.append(r);
		}
		s.append(l, c, e, J(p, n));
	} else {
		let e = r.kind === "videoOrPlaylist";
		c.textContent = F("standardPlaylistPrompt"), l.textContent = F(e ? "standardMixedDescription" : "standardPlaylistDescription"), s.append(c, G("strong", "", F(e ? "standardMixed" : "standardPlaylist"))), r.kind === "risk" ? l.textContent = F("standardRisk") : r.risk && (l.textContent += " " + F("standardRisk"));
		let t = J();
		e && t.append(K(F("standardVideo"), () => f("current"), o)), t.append(K(F(e ? "standardPlaylist" : "standardLoad"), () => f("playlist"), o), p), s.append(l, t);
	}
	return s.append(u), s;
}
// src/popup/source-url.ts
function qt(e, t) {
	let n = /^(https?:\/\/)([^/?#]+)(.*)$/i.exec(t);
	if (!n) {
		e.textContent = t;
		return;
	}
	let [, r, i, a] = n;
	e.replaceChildren(G("span", "url-mark", r), G("span", "url-domain", i));
	for (let t of a.split(/([/?=&])/)) t.length === 1 && "/?=&".includes(t) ? e.append(G("span", "url-mark", t)) : t && e.append(t);
}
function Jt(e, t) {
	let n = L(G("span", "source-" + e), e);
	return n.setAttribute("role", "img"), n.ariaLabel = n.title = t, n;
}
function Yt() {
	let e = G("div", "source-url"), t = G("img");
	t.hidden = !0, t.alt = "", t.onerror = () => {
		t.hidden = !0;
	};
	let n = G("div", "url-text"), r = G("span", "url-display");
	r.setAttribute("aria-hidden", "true");
	let i = G("input");
	i.readOnly = !0, i.ariaLabel = i.placeholder = "URL", i.dir = "ltr", n.append(r, i);
	let a = G("div", "url-badges");
	e.append(t, n, a);
	let o = "";
	function s(e) {
		i.value !== e.sourceUrl && (i.value = i.title = e.sourceUrl, qt(r, e.sourceUrl)), e.sourceSiteIconUrl && t.getAttribute("src") !== e.sourceSiteIconUrl ? (t.hidden = !1, t.src = e.sourceSiteIconUrl) : e.sourceSiteIconUrl || (t.hidden = !0, t.removeAttribute("src"));
		let n = e.recognized?.y, s = n?.working === !1 ? void 0 : n?.sourceScope, c = !!e.recognized?.g && e.toolDetection?.g === !0, l = s + "/" + c;
		o !== l && (o = l, a.replaceChildren(), s === "single" && a.append(Jt("square-play", F("summaryVideo"))), s === "playlist" && a.append(Jt("list-video", F("standardPlaylist"))), s === "any" && a.append(Jt("file-video-camera", F("summaryVideo") + " / " + F("standardPlaylist"))), c && a.append(Jt("images", F("album"))));
	}
	return {
		view: e,
		update: s
	};
}
// src/popup/music-add.ts
function Xt(e) {
	return {
		url: e.url,
		title: e.title,
		artist: e.creator || e.artist,
		thumbnail: e.thumbnail,
		duration: Number.isFinite(e.durationMillis) ? e.durationMillis / 1e3 : e.duration == null || e.duration === "" ? void 0 : Number(e.duration)
	};
}
var Zt = !1;
async function Qt(e) {
	if (!Zt) {
		Zt = !0;
		try {
			let { added: t, duplicates: n, invalid: r } = await B("append", {
				tracks: e,
				report: !0
			});
			W.musicNotice(F("musicAppendResult", {
				added: t,
				duplicates: n,
				invalid: r
			}));
		} catch {
			W.musicNotice(F("musicOperationFailed"), !0);
		} finally {
			Zt = !1;
		}
	}
}
function $t(e) {
	return e?.request?.playlistScope === "playlist" && e["yt-dlp"]?.items || [];
}
function en(e, t, n, r) {
	let { sourceTabId: i, sourceUrl: a, playlistSize: o } = e, s = G("dialog", "music-prompt"), c = G("strong", "", F("musicAddToPlaylist")), l = J(), u = G("div", "error"), d = K(F("standardCancel"), () => s.close());
	s.append(c, u, l), document.querySelector("vi-theme").append(s), R(s);
	let f;
	s.onclose = () => {
		f?.disconnect(), s.remove();
	};
	let p = () => s.open && r().sourceUrl === a && r().sourceTabId === i, m = e.unifiedAnalysis, h = $t(m), g = h.length ? m : null;
	function _(e) {
		if (p()) return s.close(), Qt(e);
	}
	function v(e = "page", t = o, n = !1) {
		let r = g?.["yt-dlp"].info;
		if (e === "all" && !n && r.playlistCount > r.playlistConfirmAbove) {
			c.textContent = F("playlistConfirmAll", { total: r.playlistCount }), l.replaceChildren(K(F("playlistReadAll"), () => v("all", t, !0)), d);
			return;
		}
		let s = (e) => {
			c.textContent = F("playlistReading", { count: e });
		};
		s($t(g).length), u.textContent = "", l.replaceChildren(G("span", "spinner"), d), I([new URL(a).origin + "/*"]).then((o) => {
			if (!p()) return;
			if (!o) return b(F("permissionRequired"));
			let c = chrome.runtime.connect({ name: "playlist.music" });
			f = c, c.onDisconnect.addListener(() => {
				p() && f === c && b(F("nativeAnalysisFailed"));
			}), c.onMessage.addListener((t) => {
				if (!p() || f !== c) return;
				if (typeof t.progress == "number") return s(t.progress);
				if (f = void 0, c.disconnect(), !t.ok) return b(t.message || F("nativeAnalysisFailed"));
				let n = t.data["yt-dlp"];
				if (!$t(t.data).length) return b(n.info.message || F("nativeAnalysisFailed"));
				if (g = t.data, y() && (e === "all" || !r)) return _($t(g).map(Xt));
				b();
			}), c.postMessage({
				url: a,
				sourceTabId: i,
				playlistMode: e,
				playlistSize: t,
				...g && {
					playlistStart: r.nextPlaylistStart,
					previousStartedAt: g.request.startedAt,
					fromDownload: g === m
				},
				...e === "all" && {
					playlistTotal: r.playlistCount,
					playlistConfirmed: n
				}
			});
		}).catch(() => b(F("nativeAnalysisFailed")));
	}
	function y() {
		let e = g["yt-dlp"].info;
		return g.request.status === "completed" && !e.nextPlaylistStart && !e.truncated && !e.warning && !e.repeatedPage && e.playlistKind !== "dynamic";
	}
	function b(r = "") {
		if (p()) {
			if (c.textContent = F("musicAddToPlaylist"), u.textContent = r, l.replaceChildren(), t && l.append(K(F("musicCurrentSong"), () => _([t]), n)), !g) l.append(K(F("standardPlaylist"), () => v()));
			else {
				let t = $t(g), n = g["yt-dlp"].info, i = t.filter((t, n) => n >= h.length || !Ze(e, n)), a = i.length !== t.length, s = y();
				r || (u.textContent = n.warning || g.request.message || (n.repeatedPage ? F("playlistRepeated") : !s && n.truncated && !n.nextPlaylistStart ? F("playlistSafetyLimit") : "")), i.length && (!s || a) && l.append(K(F(a ? "musicRetained" : "musicLoaded", { count: i.length }), () => _(i.map(Xt)))), (s || he(n)) && l.append(K(F("musicFull", { count: s ? t.length : n.playlistCount }), () => s ? _(t.map(Xt)) : v("all"))), !s && n.nextPlaylistStart ? (!he(n) && P(n).length && l.append(K(F("playlistBatch"), () => {
					c.textContent = F("playlistBatchSize"), l.replaceChildren(...P(n).map((e) => K(String(e), () => v("batch", e))), d);
				})), l.append(K(F("playlistContinue", { count: o }), () => v()))) : !s && a && l.append(K(F("musicLoaded", { count: t.length }), () => _(t.map(Xt))));
			}
			l.append(d);
		}
	}
	async function ee() {
		if (l.replaceChildren(G("span", "spinner"), d), !g || !y()) {
			let e = (await chrome.runtime.sendMessage({
				type: "YT_DLP_GUI_ANALYSIS_SNAPSHOT",
				request: {
					musicOnly: !0,
					sourceTabId: i,
					url: a
				}
			}))?.data?.data, t = $t(e);
			t.length > h.length && e.request.status !== "analyzing" && h.every((e, n) => e.playlistIndex === t[n].playlistIndex && e.url === t[n].url) && (g = e);
		}
		p() && (!t && !g ? v() : b());
	}
	ee().catch(() => b(F("musicOperationFailed")));
}
function tn(e, t, n, r) {
	let i = e.sourceUrl, a = x(i, e.recognized.y.sourceScope), o = a.selectable || a.value === "playlist" || $t(e.unifiedAnalysis).length > 0 || /^https?:\/\/(?:[\w-]+\.)*youtube\.com\/playlist\?.*\blist=/.test(i), s = Oe(i), c = t.some((e) => Oe(e.url) === s), l = !o && c, u = K(F("musicTitle"), () => {
		if (Zt || r().sourceUrl !== i) return;
		let t = e.analysisByBackend.y?.items?.find((e) => Oe(e.url) === s), n = e.sourcePageSnapshot || {}, l = t ? Xt(t) : {
			url: i,
			title: n.title || e.sourcePageTitle,
			artist: n.creator,
			thumbnail: n.thumbnailUrl,
			duration: n.mediaDurationSeconds
		};
		if (o) en(e, a.selectable ? l : null, c, r);
		else return Qt([l]);
	}, n || l);
	return u.className = "add-music", u.title = F(l ? "musicAdded" : "musicAddToPlaylist"), L(u, l ? "check" : "plus");
}
// src/popup/gallery-item-view-model.js
function nn(e, t, n, r, i) {
	let a = e.sourceScope === "timeline", o = Ie(r), s = n?.state === "running" ? F("downloading") : n?.state === "stopping" ? F("stopping") : n?.state === "queued" ? F("galleryQueueWaiting") : n?.state === "completed" ? F("completed") : n?.state === "failed" ? F("downloadFailed") : n?.state === "stopped" ? F("downloadStopped") : F("galleryQueueReady"), c = n?.galleryFeedback, l = Number.isInteger(c?.mediaCount) && c.mediaCount >= 0 ? c.mediaCount : null, u = Number.isInteger(c?.total) && c.total >= 0 ? c.total : !a && e.media?.length && l !== null && l <= e.media.length ? e.media.length : null, d = a ? E(e, t) : null, f = c?.postCount, p = l === null ? "" : a || u === null ? F("galleryMediaCount", { count: l }) : `${l}/${u}`;
	return a && Number.isInteger(f) && f >= 0 && (p = d.kind === "posts" && n?.state !== "completed" ? `${f}/${d.count}` : F("galleryPostCount", { count: f })), {
		timeline: a,
		status: c?.date ? `${s} · ${c.date}` : s,
		range: d ? w(d) : "",
		counter: p,
		modeLabel: F(Fe(r)),
		folder: c?.folder || i?.folder || F(o ? "browserDownloadDestination" : "galleryFolderPending"),
		canDownload: !t.busy && !t.analysisRunning && !t.downloadRunning && (o || !!e.downloadUrl)
	};
}
// src/popup/main.ts
be();
var rn = document.getElementById("app"), an = G("header"), Z = G("main"), on = G("footer"), sn = G("div", "notice");
sn.id = "notice", sn.setAttribute("role", "status"), Z.setAttribute("data-aura-clip", ""), rn.replaceChildren(z(Te(an, 0), sn, Z, Te(on, 0)));
var cn = [], Q, ln = !1, un, dn, fn = 0, pn = new IntersectionObserver((e) => {
	for (let t of e) {
		let e = t.target;
		if (!t.isIntersecting || !e.isConnected || e.dataset.lazyIndex == null) continue;
		let n = Number(e.dataset.lazyIndex), r = Q.analysis?.items?.[n];
		if (!r) continue;
		pn.unobserve(e);
		let i = "y:" + n, a = hn({
			backend: "y",
			index: n,
			key: i,
			item: r
		}, Q.analysis.items.length, H(Q, n, i));
		a.dataset.slot = i, e.replaceWith(a);
	}
}, {
	root: Z,
	rootMargin: "480px 0px"
});
function mn(e) {
	let { item: t, index: n, key: r } = e, i = W.galleryModeForGroup(t, Q), a = pt(Q, e), o = ot(Q, r, i), s = nn(t, Q, st(Q, e, o), i, o), c = G("fieldset");
	c.disabled = a;
	let l = xt(F("galleryDownloadMode"), Ne.map((e) => [e, F(Fe(e))]), i, (e) => W.setGalleryDownloadMode(e, t.key));
	if (c.append(J(K(F("album"), () => W.openGalleryAlbum(n)), l, q("download", F("download"), () => W.downloadGalleryItem(n), a || !s.canDownload))), c.append(G("small", "", [
		s.status,
		s.counter,
		s.range,
		s.folder
	].filter(Boolean).join(" · "))), t.sourceScope === "timeline") {
		let e = E(t, Q), n = G("input"), r = xt(F("timelineRangeMethod"), [
			["posts", F("rangePosts")],
			["recent", F("rangeDays")],
			["since", F("rangeSinceChoice")],
			["all", F("rangeAll")]
		], e.kind, i);
		function i(t) {
			n.hidden = t === "all", n.type = t === "since" ? "date" : "number", n.min = t === "since" ? "" : "1", n.value = t === "since" ? e.date || "" : String(e.count || e.days || 10);
		}
		i(r.value), c.append(J(r, n, K(F("confirm"), () => {
			let e = {
				kind: r.value,
				count: Number(n.value),
				days: Number(n.value),
				date: n.value
			};
			return W.setGalleryRange(t.key, T(e));
		}, a)));
	}
	return o && !o.superseded && c.append(K(F("outputOpenFolder"), () => W.galleryOutputAction(n, o))), c;
}
function hn(e, t, n) {
	let { item: r, index: i, key: a, backend: o } = e, s = G("article");
	s.dataset.key = a;
	let c = o === "y" && (r.resolution === "resolving" || Q.pendingPlaylistIndex === i);
	r.resolution && (s.dataset.resolution = c ? "resolving" : r.resolution), s.setAttribute("data-aura-clip", ""), s.setAttribute("data-aura", "lip");
	let l = J();
	if (o === "g" && t > 1) {
		let n = G("input");
		n.type = "checkbox", n.checked = Qe(Q, e, t), n.disabled = Q.downloadRunning || Q.analysisRunning || c, n.setAttribute("aria-label", r.title || a), n.onchange = () => W.toggleGalleryGroup(i, n.checked), l.append(n);
	}
	let u = G("div", "grow title " + lt(n)), d = G("span", "title-text", r.canonicalTitle || r.title || r.creator || r.url || Q.sourceSiteName);
	d.title = [d.textContent, r.creator].filter(Boolean).join("\n"), u.append(d);
	let f = [
		o === "g" && r.creator,
		!r.thumbnail && r.playlistIndex == null && wt(r.duration),
		r.media?.length && F("galleryMediaCount", { count: r.media.length })
	].filter(Boolean).join(" · "), p = G("small", "", [f, o === "y" && n?.state === "completed" ? "" : n?.label].filter(Boolean).join(" · "));
	p.dataset.metadata = f, u.append(p);
	let m = n?.state === "running" || n?.state === "stopping", h = q(m ? "stop" : "close", F(m ? "stop" : "removeQueueItem"), () => W.queueItemAction(a), Q.analysisRunning || Q.busy || c || n?.state === "stopping");
	l.append(u, h);
	let g = Vt(r.thumbnail, r.duration, Q.sourceSiteIconUrl, r.playlistIndex == null ? void 0 : {});
	return s.append(g, l, o === "g" ? mn(e) : Rt(Q, i)), o === "g" && n?.percent != null && Number.isFinite(n.percent) && s.append(gn(n.percent)), s;
}
function gn(e) {
	let t = G("progress");
	return t.max = 100, t.value = e, t;
}
function _n() {
	let e = Q.currentTask, t = un?.currentTask;
	if (!t || e.state !== "running" || t.state !== "running" || cn !== dn || Q.helpUrl || !/^y:\d+$/.test(e.currentSourceItemKey)) return !1;
	for (let e of Object.keys(Q)) if (e !== "currentTask" && e !== "messageText" && un[e] !== Q[e]) return !1;
	for (let n of [
		"id",
		"startedAt",
		"sourceTabId",
		"sourcePageUrl",
		"sourceAnalysisStartedAt",
		"currentSourceItemKey",
		"itemStoppingKey",
		"exportKind",
		"completedItems"
	]) if (e[n] !== t[n]) return !1;
	for (let n of [
		"queuedSourceItemKeys",
		"completedSourceItemKeys",
		"stoppedSourceItemKeys"
	]) {
		let r = t[n] ?? [], i = e[n] ?? [];
		if (r.length !== i.length || i.some((e, t) => r[t] !== e)) return !1;
	}
	let n = e.currentSourceItemKey, r = Z.querySelector(`article[data-key="${n}"]`), i = r?.querySelector("fieldset"), a = r?.querySelector("[data-metadata]");
	if (!i || !a || !Number.isFinite(e.percent) || e.itemCount !== t.itemCount) return !1;
	let o = H(Q, Number(n.slice(2)), n);
	if (!o || o.state !== "running" || o.percent == null) return !1;
	Ft(i, o), Ee(a, [a.dataset.metadata, o.label].filter(Boolean).join(" · "));
	let s = Q.taskNotice ? "" : Q.messageText;
	return sn.textContent !== s && Ee(sn, s), !0;
}
function vn(e, t) {
	let n = rn.querySelector("dialog.standard-prompt");
	if (n && n !== e && (n.close(), n.remove()), t || e) for (let t of document.querySelectorAll("dialog[open]")) t !== e && t.close();
	e && !e.isConnected && (rn.append(e), R(e));
}
var yn = ["y", "g"];
function bn(e) {
	let t = yn.filter((t) => e.analysisRunning && e.analysisByBackend[t]?.analyzing && !e.analysisByBackend[t].items.length);
	return e.unifiedAnalysis?.request?.routed || t.splice(1), yn.filter((n) => t.includes(n) || e.analysisErrors[n]);
}
var $ = G("vi-button"), xn = Yt(), Sn = J(xn.view, $);
Sn.classList.add("source-actions"), an.append(Sn), $.addEventListener("click", () => {
	$.getAttribute("state") === "ready" && W.analyze().catch(bt);
}), $.addEventListener("cancel", () => {
	$.getAttribute("state") === "cancel" && W.stopAnalysis().catch(bt);
});
function Cn(e, t) {
	let n = e.analysisByBackend.y, r = e.analysisRunning && !e.analysisStopping && !e.busy && n?.analyzing && n.phase === "readingPlaylist", i = e.analysisStopping ? "loading" : r ? "cancel" : e.analysisRunning ? "loading" : t || !e.preferencesLoaded || !e.sourceUrl ? "disabled" : "ready", a = F(e.analysisStopping ? "stopping" : r ? "stop" : "analyze"), o = i === "ready" && e.unifiedAnalysis?.request?.pageAccelerated ? F("pageDataAccelerationHint") : "";
	return $.title !== o && ($.title = o), ($.getAttribute("state") !== i || $.textContent !== a) && ($.setAttribute("state", i), $.toggleAttribute("primary", i === "ready"), $.textContent = a, (i === "ready" || i === "disabled") && L($, "search")), r;
}
function wn() {
	ln = !1;
	let e = Q;
	if (!e) return;
	if (_n()) {
		un = e;
		return;
	}
	un = void 0;
	let t = Kt(e, W), n = e.busy || e.analysisRunning || e.downloadRunning || !!t;
	vn(t, Z.dataset.url !== e.sourceUrl || e.analysisRunning);
	let r = K(F("musicTitle") + " · " + cn.length, () => B("open")), i = K(F("settings"), () => we(e.sourceTabId, e.sourceUrl, void 0), n);
	L(r, "music"), L(i, "settings");
	let a = J(G("strong", "grow", e.sourceSiteName || "yt-dlp-gui"), r, i);
	if (e.sourceSiteIconUrl) {
		let t = G("img");
		t.alt = "", t.width = t.height = 20, t.onerror = () => t.remove(), t.src = e.sourceSiteIconUrl, a.prepend(t);
	}
	for (let e of [...an.children]) e !== Sn && e.remove();
	an.prepend(a), xn.update(e), Sn.querySelector(".add-music")?.remove(), e.recognized?.y && !e.recognized.y.approximate && e.recognized.y.working !== !1 && $.before(tn(e, cn, n || W.playlistResolving(e), () => Q));
	let o = W.playlistResolving(e), s = Cn(e, n || o), c = e.analysisByBackend.y, l = e.analysisRunning && (e.playlistScope === "playlist" || c?.phase === "readingPlaylist" || e.unifiedAnalysis?.request?.playlistStart > 1), u = !t && (l || e.playlistScope === "playlist" && (c?.playlistKind || c?.items?.some((e) => e.playlistIndex != null))), d = V(e), f = e.currentTask.currentSourceItemKey || e.currentTask.completedSourceItemKeys?.[0], p = d.some((t) => t.backend === "y" && t.key === f && H(e, t.index, t.key)?.state === e.currentTask.state), m = t ? [] : bn(e), h = tt(e, d);
	Z.setAttribute("aria-busy", String(e.analysisRunning && !t));
	let g = /^[a-z]:[\\/]Users[\\/][^\\/]+[\\/]Desktop[\\/]?$/i.test(e.outputDirectory), _ = K(g ? F("desktopFolder") : e.outputDirectory || F("downloadLocation"), () => W.openDirectory(), n || !e.outputDirectory);
	_.className = "path", _.classList.toggle("known-folder", g), _.title = e.outputDirectory;
	let v = e.downloadRunning ? K(F("stop"), () => W.stopDownload()) : K(F("download") + (d.length > 1 ? " · " + h.selected.length : ""), () => W.downloadSelected(), n || h.disabled || h.selected.some((t) => t.backend === "y" && e.pendingPlaylistIndex === t.index), !0);
	if (L(v, e.downloadRunning ? "square" : "download"), on.replaceChildren(h.browserOnly ? J(G("span", "grow", F("browserDownloadDestination")), v) : J(L(K(F("sharedDownloadDirectory"), () => W.chooseDirectory(), n), "folder-open"), _, v)), sn.textContent = p && e.taskNotice && (!e.currentTask.exportKind || e.currentTask.state === "running") ? "" : e.messageText || (e.recognitionVisible && !e.unifiedAnalysis && !e.analysisRunning ? e.recognitionText : "") || "", e.helpUrl && sn.append(K(F("nativeHostGitHub"), () => chrome.tabs.create({ url: e.helpUrl }))), Z.contains(document.activeElement) && document.activeElement instanceof HTMLInputElement && document.activeElement.type !== "checkbox" && !n && Z.dataset.url === e.sourceUrl) {
		for (let t of Z.querySelectorAll("article[data-resolution]")) {
			let n = Number(t.dataset.key?.slice(2)), r = c?.items?.[n], i = e.pendingPlaylistIndex === n ? "resolving" : r?.resolution;
			if (!r || t.dataset.resolution === i || t.contains(document.activeElement)) continue;
			let a = d.find((e) => e.backend === "y" && e.index === n);
			if (!a) continue;
			let o = hn(a, d.length, H(e, n, a.key));
			o.dataset.slot = t.dataset.slot, t.replaceWith(o);
		}
		return;
	}
	let y = new Set([...Z.querySelectorAll("details[open]")].map((e) => e.dataset.row)), b = Z.dataset.url === e.sourceUrl, ee = b ? Z.scrollTop : 0;
	Z.dataset.url = e.sourceUrl;
	let x = document.createDocumentFragment(), S = e.analysisRunning && !t && !m.length && d.length > 1 && d.every((e) => e.backend === "y") ? e.unifiedAnalysis?.request?.startedAt : null, C = b && S != null && Z.dataset.stream === String(S) && fn <= d.length && !!Z.querySelector(":scope > .playlist-toolbar") == !!u;
	if (C || pn.disconnect(), u) {
		let t = Ct(e);
		C ? Z.firstElementChild.replaceWith(t) : x.append(t);
	}
	Z.dataset.stream = S == null ? "" : String(S);
	let te = /* @__PURE__ */ new Map();
	if (!C && b) for (let e of Z.querySelectorAll("article[data-slot]")) te.set(e.dataset.slot, e);
	function w(e, t) {
		t.dataset.slot = e;
		let n = te.get(e);
		if (!n) {
			x.append(t);
			return;
		}
		let r = n.querySelector(".thumbnail"), i = t.querySelector(".thumbnail");
		r && i && r.parentElement?.hidden === i.parentElement?.hidden && n.querySelector(".site-badge")?.getAttribute("src") === t.querySelector(".site-badge")?.getAttribute("src") && r.getAttribute("src") === i.getAttribute("src") && n.querySelector(".duration")?.textContent === t.querySelector(".duration")?.textContent && i.parentElement.replaceWith(r.parentElement), n.className = t.className, delete n.dataset.key, delete n.dataset.backend, delete n.dataset.resolution, Object.assign(n.dataset, t.dataset), n.replaceChildren(...t.childNodes), x.append(n);
	}
	for (let t of m) !e.analysisErrors[t] && !(l && t === "y") && w(t + ":0", Gt(e, t, t === "y" && s ? () => W.stopAnalysis() : void 0));
	if (l && !d.length && !t) {
		let t = G("article", "source-preview playlist-loading"), n = Ht(e, c || {}), r = G("span", "grow title-text", n.title);
		t.append(n.thumbnail, J(G("span", "spinner"), r)), w("y:0", t);
	}
	if (!d.length && !m.length && !l) {
		let t = G("article", "source-preview"), n = Ht(e), r = G("span", "grow title-text", n.title);
		r.title = r.textContent || "", t.append(n.thumbnail, J(r)), x.append(t);
	}
	d.filter((e) => e.backend === "g").length > 1 && x.append(K(F("openAllPostsInNewTab"), () => W.openGalleryAlbumAll()));
	let ne = C ? fn : 0;
	fn = d.length;
	for (let t = ne; t < d.length; t++) {
		let n = d[t];
		if (t >= 40 && n.backend === "y" && n.item.resolution === "basic" && e.pendingPlaylistIndex !== n.index && e.currentTask.currentSourceItemKey !== n.key) {
			let e = G("article", "playlist-placeholder");
			e.dataset.key = n.key, e.dataset.lazyIndex = String(n.index), e.ariaLabel = n.item.title, x.append(e), pn.observe(e);
			continue;
		}
		let r = H(e, n.index, n.key);
		w(n.backend + ":" + n.index, hn(n, d.length, r));
	}
	for (let t of m) {
		let r = e.analysisErrors[t];
		r && x.append(Wt(t, r, n, () => W.dismissAnalysisError(t), Ve(e, t, d) ? () => W.retryAnalysis(t) : void 0, e.analysisByBackend[t]?.status === "unavailable" ? () => we(e.sourceTabId, e.sourceUrl, "about") : void 0));
	}
	C ? Z.append(x) : Z.replaceChildren(x), Z.querySelectorAll("details").forEach((e) => {
		e.open = y.has(e.dataset.row);
	}), Z.scrollTop = ee, un = e, dn = cn;
}
var Tn, En;
function Dn() {
	let e = performance.now();
	if (wn(), Tn === void 0 || En === void 0 || Q.analysisRunning) return;
	let t = Q.unifiedAnalysis?.request;
	if (t?.pageAccelerated && t.traceId) {
		let n = performance.now();
		chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_PAGE_RENDER",
			traceId: t.traceId,
			elapsedMs: n - Tn,
			frameWaitMs: e - En,
			renderMs: n - e
		}).catch(() => {});
	}
	Tn = En = void 0;
}
function On() {
	ln || (ln = !0, requestAnimationFrame(Dn));
}
var kn = W.subscribe((e) => {
	e.analysisRunning && !Q?.analysisRunning ? (Tn = performance.now(), En = void 0) : !e.analysisRunning && Q?.analysisRunning && (En = performance.now()), Q = e, On();
}), An = !1;
function jn(e) {
	e && typeof e == "object" && "tracks" in e && Array.isArray(e.tracks) && (cn = e.tracks, On());
}
var Mn = De((e) => {
	An = !0, jn(e);
});
ke().then((e) => {
	An || jn(e);
}).catch(bt), W.init().catch(bt), window.addEventListener("pagehide", () => {
	kn(), Mn(), W.destroy();
}, { once: !0 });
