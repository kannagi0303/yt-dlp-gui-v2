import { t as e } from "./chunks/i18n-AbxOa6Bv.js";
import { a as t, c as n, d as r, i, l as a, n as o, o as s, r as c, s as l, t as u } from "./chunks/gallery-timeline-session-C5uCZ-HK.js";
import { d, f, i as p, l as m, p as h, r as g, s as _, t as v } from "./chunks/native-protocol-CfwP0oyB.js";
import { t as ee } from "./chunks/url-matcher-Dhjm-XP6.js";
import { t as te } from "./chunks/xmp-wasm-runtime-Cu3Bde6S.js";
// src/shared/native-host-errors.js
var ne = "https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest";
function re(e) {
	let t = String(e || "").toLowerCase();
	return t.includes("native messaging host not found") || t.includes("specified native messaging host not found") || t.includes("failed to start native messaging host");
}
// src/background/gallery-timeline-port.js
function ie(e) {
	chrome.runtime.onConnect.addListener((t) => {
		if (t.name !== "yt-dlp-gui-timeline-browse") return;
		let n = new AbortController(), r = !1, i = (e) => {
			if (!n.signal.aborted) try {
				t.postMessage(e);
			} catch {
				n.abort(new DOMException("Album disconnected", "AbortError"));
			}
		};
		t.onDisconnect.addListener(() => n.abort(new DOMException("Album disconnected", "AbortError"))), t.onMessage.addListener((t) => {
			r || (r = !0, e(t.request, n.signal, (e) => i({
				event: "post",
				page: e
			})).then((e) => i({
				event: "complete",
				page: e
			})).catch((e) => {
				n.signal.aborted || i({
					event: "error",
					message: String(e.message || e)
				});
			}));
		});
	});
}
// src/background/browser-download-save.js
async function ae(e, t) {
	let n = new Uint8Array(await e.arrayBuffer()), r = [];
	for (let e = 0; e < n.length; e += 24576) t?.throwIfAborted(), r.push(btoa(String.fromCharCode(...n.subarray(e, e + 24576))));
	return `data:${/^[\w.+-]+\/[\w.+-]+$/.test(e.type) ? e.type : "application/octet-stream"};base64,${r.join("")}`;
}
async function oe(t, n, r, i) {
	r?.throwIfAborted();
	let a = await ae(t, r);
	r?.throwIfAborted();
	let o = await chrome.downloads.download({
		url: a,
		filename: n,
		conflictAction: "uniquify",
		saveAs: !1
	});
	if (!Number.isInteger(o)) throw Error("Browser returned no download ID.");
	try {
		await i(o), r?.throwIfAborted(), await new Promise((t, n) => {
			let i = () => {
				chrome.downloads.onChanged.removeListener(s), r?.removeEventListener("abort", c);
			}, a = (r) => {
				r === "complete" ? (i(), t()) : r === "interrupted" && (i(), n(Error(e("browserDownloadInterrupted"))));
			}, s = (e) => {
				e.id === o && a(e.state?.current);
			}, c = () => {
				i(), n(r.reason);
			};
			chrome.downloads.onChanged.addListener(s), r?.addEventListener("abort", c, { once: !0 }), chrome.downloads.search({ id: o }).then((e) => a(e[0]?.state)).catch((e) => {
				i(), n(e);
			}), r?.aborted && c();
		});
	} catch (e) {
		throw r?.aborted && await chrome.downloads.cancel(o).catch(() => {}), e;
	}
}
// src/background/browser-download-jobs.js
var y = "browserDownloadTask", se = "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT", b = (e) => ["running", "stopping"].includes(e?.state);
function ce({ readTimeline: s } = {}) {
	let d = { state: "idle" }, f, p = !1, m, h = Promise.resolve(), g = chrome.storage.session.get(y).then(async (t) => {
		d = t[y] || d, b(d) && await _({
			state: "failed",
			message: e("browserJobInterrupted")
		});
	});
	async function _(e) {
		e.state && e.state !== d.state && n("browser-download.state", {
			traceId: d.traceId,
			status: e.state,
			completedItems: d.completedItems || 0
		}), d = {
			...d,
			...e,
			revision: (d.revision || 0) + 1
		};
		let t = { ...d }, r = h.catch(() => {}).then(async () => {
			await chrome.storage.session.set({ [y]: t }), await chrome.runtime.sendMessage({
				type: se,
				task: t
			}).catch(() => {});
		});
		h = r, await r;
	}
	async function v() {
		return m ||= fetch(chrome.runtime.getURL("resources/gallery-xmp.wasm")).then((e) => {
			if (!e.ok) throw Error("XMP WASM unavailable");
			return e.arrayBuffer();
		}).then(te).catch((e) => {
			throw m = null, e;
		}), m;
	}
	async function ee(t, n) {
		let r = setInterval(() => chrome.runtime.getPlatformInfo().catch(() => {}), 25e3), l = 0;
		try {
			for (let r of t) {
				n.throwIfAborted(), await _({
					currentSourceItemKey: r.key,
					title: r.gallery.title || "gallery-dl"
				});
				let t = r.gallery;
				if (t.timeline) {
					if (!s) throw Error("Timeline reader unavailable.");
					for (; t.timeline.hasMore;) n.throwIfAborted(), await _({ message: e("timelineReadProgress", { number: t.timeline.postStart }) }), t = u(t, await s(o(t), n));
				}
				let f = a(t);
				if (!f?.length) throw Error(e("browserDownloadNoMedia"));
				await i({
					gallery: t,
					media: f,
					selected: new Set(f.map((e, t) => t)),
					asZip: r.mode === "browser-zip",
					permissionsAlreadyGranted: !0,
					signal: n,
					session: { prepare: async (e, t) => {
						let n = await c(e, {
							...t,
							writeXmp: async (e, t) => (await v())(e, t)
						});
						return {
							blob: new Blob([n.bytes], { type: n.mime }),
							xmp: n.xmp
						};
					} },
					save: (e, t, n) => oe(e, t, n, (e) => _({ downloadIds: [...d.downloadIds, e] })),
					progress: (e) => _({ message: e })
				}), l++, await _({
					completedItems: l,
					completedSourceItemKeys: [...d.completedSourceItemKeys, r.key]
				});
			}
			await _({ state: "completed" });
		} catch (t) {
			await _({
				state: n.aborted ? "stopped" : "failed",
				message: n.aborted ? e("downloadStopped") : String(t?.message || t)
			});
		} finally {
			clearInterval(r), f = null;
		}
	}
	async function ne(i) {
		if (await g, p || f || b(d)) throw Error(e("downloadAlreadyRunning"));
		p = !0;
		try {
			let o = i.jobs;
			if (!Array.isArray(o) || !o.length || o.length > 100) throw Error(e("downloadListInvalid"));
			for (let n of o) {
				let i = a(n.gallery);
				if (!["browser-files", "browser-zip"].includes(n.mode) || !r(i)) throw Error("Invalid browser download item.");
				i.forEach(t);
				let o = [...new Set(i.map((e) => new URL(e.url).origin + "/*"))];
				if (!await chrome.permissions.contains({ origins: o })) throw Error(e("mediaPermissionRequired"));
			}
			f = new AbortController(), d = {
				state: "running",
				revision: d.revision || 0,
				sourceTabId: i.sourceTabId,
				sourcePageUrl: i.sourcePageUrl,
				traceId: l(),
				sourceAnalysisStartedAt: i.sourceAnalysisStartedAt,
				itemCount: o.length,
				completedItems: 0,
				completedSourceItemKeys: [],
				downloadIds: [],
				message: e("downloadPreparing")
			}, n("browser-download.start", {
				traceId: d.traceId,
				itemCount: o.length
			});
			try {
				await _({});
			} catch (t) {
				throw f = null, d = {
					...d,
					state: "failed",
					message: e("browserJobStateFailed")
				}, t;
			}
			let s = { ...d };
			return ee(o, f.signal).catch((e) => console.error("Browser download state persistence failed:", e.name)), {
				ok: !0,
				task: s
			};
		} finally {
			p = !1;
		}
	}
	async function re() {
		return await g, f && (await _({ state: "stopping" }), f.abort(new DOMException("Download stopped", "AbortError"))), {
			ok: !0,
			task: { ...d }
		};
	}
	return {
		start: ne,
		stop: re,
		status: async () => (await g, {
			ok: !0,
			task: { ...d }
		})
	};
}
// src/background/gallery-timeline-reader.js
function x(e, t) {
	let n = f(e, t.url);
	if (!n.length) return [];
	let r = d(n, t.siteName, t.url);
	return r.posts || [r];
}
function le(t) {
	return async function(r, i, a = () => {}) {
		i?.throwIfAborted();
		let o = await t({
			action: "galleryRead",
			backend: "g",
			url: r.url,
			sourceTabId: r.sourceTabId,
			timelineRange: _(r.timelineRange),
			postStart: r.postStart || 1,
			...r.postCount == null ? {} : { postCount: r.postCount }
		});
		return i?.throwIfAborted(), new Promise((t, s) => {
			let c = Date.now();
			n("timeline.start", {
				traceId: o.traceId,
				nextStart: r.postStart || 1,
				postCount: r.postCount
			});
			let l = chrome.runtime.connectNative("kannagi0303.yt_dlp_gui"), u = [], d = !1, f = !1, p = Promise.resolve(), m = r.postStart || 1, h = (e, r) => {
				d || (d = !0, f = !0, n("timeline.finish", {
					traceId: o.traceId,
					elapsedMs: Date.now() - c,
					status: i?.aborted ? "cancelled" : e ? "failed" : "completed",
					nextStart: m,
					itemCount: u.length
				}), i?.removeEventListener("abort", v), l.disconnect(), e ? s(e) : t(r));
			}, g = (e, t) => {
				f || (f = !0, p.then(() => h(e, t), (e) => h(e)));
			}, v = () => h(i.reason);
			i?.addEventListener("abort", v, { once: !0 }), l.onMessage.addListener((t) => {
				if (f) return;
				if (!t?.ok) {
					g(Error(t?.message || e("timelineReadFailed")));
					return;
				}
				let i = t.data;
				try {
					if (i?.event === "item" && u.push(i.item), i?.event === "post") {
						if (!Array.isArray(i.items) || i.nextStart !== m + 1) throw Error("Non-contiguous timeline cursor.");
						m = i.nextStart, u.push(...i.items), n("timeline.post", {
							traceId: o.traceId,
							nextStart: m,
							itemCount: i.items.length
						});
						let e = {
							posts: x(i.items, r),
							timelineRange: _(i.timelineRange),
							nextStart: m,
							hasMore: !0
						};
						p = p.then(() => {
							if (!d) return a(e);
						}), p.catch((e) => h(e));
					}
					if (i?.event === "complete") {
						if (!Number.isInteger(i.nextStart) || i.nextStart < m || typeof i.hasMore != "boolean") throw Error("Incomplete timeline completion response.");
						g(null, {
							posts: x(u, r),
							timelineRange: _(i.timelineRange),
							nextStart: i.nextStart,
							hasMore: i.hasMore
						});
					}
					i?.event === "stopped" && g(Error(e("analysisStoppedStatus")));
				} catch (e) {
					g(e);
				}
			}), l.onDisconnect.addListener(() => {
				f || g(Error(chrome.runtime.lastError?.message || e("nativeDisconnected")));
			}), l.postMessage(o), i?.aborted && v();
		});
	};
}
// src/background/analysis-retry.js
function S(e) {
	return e.request.retryBackend === "y" ? ["yt-dlp"] : e.request.retryBackend === "g" ? ["gallery-dl"] : ["yt-dlp", "gallery-dl"];
}
function ue(e, t, n) {
	if (e.retryBackend == null) return null;
	let r = e.retryBackend, i = r === "y" ? "yt-dlp" : r === "g" ? "gallery-dl" : null;
	if (!i || e.analysisTools?.length !== 1 || e.analysisTools[0] !== r || t?.data?.request?.schemaVersion !== 22 || !["failed", "interrupted"].includes(t.data[i]?.status)) throw Error("Only a failed analyzer in the current source document can be retried.");
	let a = structuredClone(t.data);
	return a.request = {
		...a.request,
		status: "analyzing",
		startedAt: n,
		updatedAt: n,
		retryBackend: r,
		analysisTools: e.analysisTools,
		routed: !1
	}, delete a.request.message, delete a.request.cachedAt, a[i] = {
		status: "pending",
		info: {},
		items: []
	}, a;
}
function C(e, t) {
	if (!e.request.retryBackend || t === "stopped") return t;
	let n = [e["yt-dlp"]?.status, e["gallery-dl"]?.status], r = n.some((e) => ["failed", "interrupted"].includes(e));
	return n.some((e) => ["found", "collection"].includes(e)) ? r ? "partial" : "completed" : r ? "failed" : n.every((e) => ["disabled", "notMatched"].includes(e)) ? "notMatched" : "notFound";
}
// src/background/tab-document-reset.js
function de() {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map(), n = (t) => e.get(t) || 0;
	return {
		revision: n,
		isCurrent: (e, t) => n(e) === t,
		reset(r, i) {
			e.set(r, n(r) + 1);
			let a = (t.get(r) || Promise.resolve()).catch(() => {}).then(i);
			t.set(r, a);
			let o = () => {
				t.get(r) === a && t.delete(r);
			};
			return a.then(o, o), a;
		},
		async wait(e) {
			for (; t.has(e);) await t.get(e);
		}
	};
}
// src/background/background.js
var w = le(R);
ie(w);
var T = ce({ readTimeline: w }), E = "kannagi0303.yt_dlp_gui", fe = "YT_DLP_GUI_TASK_EVENT", pe = "YT_DLP_GUI_ANALYSIS_EVENT", me = {
	16: "/icons/app-enabled-16.png",
	32: "/icons/app-enabled-32.png"
}, he = {
	16: "/icons/app-disabled-16.png",
	32: "/icons/app-disabled-32.png"
}, ge = {
	analyzing: {
		badge: "",
		color: "#1f5fbf",
		label: e("analyzingFormats")
	},
	analyzed: {
		badge: "",
		color: "#1f5fbf",
		label: e("formatsAnalyzed")
	},
	downloading: {
		badge: "",
		color: "#287a47",
		label: e("downloading")
	},
	completed: {
		badge: "",
		color: "#287a47",
		label: e("downloadCompleted")
	},
	failed: {
		badge: "!",
		color: "#a83a3a",
		label: e("operationFailed")
	}
};
function _e(e) {
	let t = Math.max(0, Math.floor(Number(e) || 0));
	return t > 99 ? "99+" : t ? String(t) : "";
}
var ve = fetch(chrome.runtime.getURL("resources/extractor-index.json")).then((t) => {
	if (!t.ok) throw Error(e("matcherIndexLoadFailed"));
	return t.json();
}).then(ee);
ve.catch(() => {});
function D(t, n) {
	let r = String(t || "");
	return re(r) ? {
		code: "nativeHostUnavailable",
		message: e("nativeHostUnavailable"),
		helpUrl: ne
	} : { message: r || e(n) };
}
function O(e) {
	String(e?.message || e).includes("No tab with id") || console.error("[toolbar-state]", e);
}
async function k(t, n) {
	let r = !1, i = !1;
	try {
		let e = new URL(n);
		["http:", "https:"].includes(e.protocol) && e.hostname && (r = !0, i = (await ve).classify(n).kind === "known");
	} catch {}
	let a = `actionState:tab:${t}`, o = (r ? await chrome.storage.session.get(a) : {})[a], s = typeof o == "string" ? o : o?.operation, c = ge[s], l = s === "analyzed" || s === "completed" ? _e(o?.count) : c?.badge || "";
	await chrome.action.setIcon({
		tabId: t,
		path: i ? me : he
	}), await chrome.action.setBadgeText({
		tabId: t,
		text: r ? l : ""
	}), c && await chrome.action.setBadgeBackgroundColor({
		tabId: t,
		color: c.color
	}), await chrome.action.setTitle({
		tabId: t,
		title: r ? c?.label || e(i ? "supportedTitle" : "genericTitle") : e("unsupportedTitle")
	}), await (r ? chrome.action.enable(t) : chrome.action.disable(t));
}
async function A(e, t, n = 0) {
	if (!Number.isInteger(e)) return;
	let r = `actionState:tab:${e}`;
	t ? await chrome.storage.session.set({ [r]: {
		operation: t,
		count: n
	} }) : await chrome.storage.session.remove(r);
	try {
		await k(e, (await chrome.tabs.get(e)).url);
	} catch (e) {
		O(e);
	}
}
function ye(e) {
	return [
		"analysis",
		"choices",
		"selection",
		"galleryModes",
		"galleryRanges",
		"popupRoute"
	].map((t) => `${t}:tab:${e}:`);
}
async function be() {
	let e = (e) => e === "analysisCacheIndex" || e.startsWith("analysisResult:v1:") || /^(analysis|choices|selection|galleryModes):(current|playlist):/.test(e);
	for (let t of [chrome.storage.session, chrome.storage.local]) {
		let n = await t.get(null), r = Object.keys(n).filter(e);
		r.length && await t.remove(r);
	}
}
function j(e, t) {
	return e.startsWith(`analysis:tab:${t}:`);
}
function M(e, t) {
	return e.endsWith(`:${t}`) || e.endsWith(`:${t}:y`) || e.endsWith(`:${t}:g`);
}
function N(e, t = null) {
	let n = /* @__PURE__ */ new Set();
	for (let n of /* @__PURE__ */ new Set([...U.keys(), ...K.keys()])) !j(n, e) || t !== null && M(n, t) || (q.add(n), U.delete(n));
	for (let [r, i] of W) !j(r, e) || t !== null && M(r, t) || (q.add(r), U.delete(r), W.delete(r), n.add(i));
	for (let e of n) try {
		e.postMessage({ action: "cancelAnalysis" }), e.disconnect();
	} catch {}
}
async function P(e, t = null) {
	await Promise.all([...K].filter(([n]) => j(n, e) && (t === null || !M(n, t))).map(([, e]) => e.catch(() => {})));
}
async function F(e) {
	N(e), await P(e);
	let t = ye(e), n = await chrome.storage.session.get(null), r = Object.keys(n).filter((n) => n === `actionState:tab:${e}` || t.some((e) => n.startsWith(e)));
	r.length && await chrome.storage.session.remove(r);
}
async function xe(e, t) {
	N(e, t), await P(e, t);
	let n = ye(e), r = await chrome.storage.session.get(null), i = Object.keys(r).filter((e) => n.some((t) => e.startsWith(t)) && !M(e, t));
	i.length && await chrome.storage.session.remove([...i, `actionState:tab:${e}`]);
}
async function I() {
	let [e] = await chrome.tabs.query({
		active: !0,
		currentWindow: !0
	});
	e?.id != null && await k(e.id, e.url);
}
var L = de();
chrome.tabs.onUpdated.addListener((e, t, r) => {
	let i = !!t.url, a = t.status === "loading", o = null;
	if (a || i) {
		let r = a ? null : h(t.url);
		N(e, r), o = L.reset(e, () => a ? F(e) : xe(e, r)), a && n("analysis.page-reset", { phase: "reload" });
	}
	(async () => {
		o && await o, (a || t.url || t.status === "complete") && await k(e, t.url || r.url);
	})().catch(O);
}), chrome.tabs.onRemoved.addListener((e) => {
	N(e), L.reset(e, () => F(e)).catch(O);
}), chrome.tabs.onActivated.addListener(({ tabId: e }) => {
	chrome.tabs.get(e).then((t) => k(e, t.url)).catch(O);
}), chrome.windows?.onFocusChanged?.addListener(() => I().catch(O)), chrome.runtime.onInstalled.addListener(() => {
	be().catch(O), I().catch(O);
}), chrome.runtime.onStartup.addListener(() => I().catch(O)), I().catch(O);
async function R(e) {
	let t = e.traceId || l();
	n("cookies.start", { traceId: t });
	try {
		let r = await Se({
			...e,
			traceId: t
		});
		return n("cookies.resolved", {
			traceId: t,
			cookieCount: r.browserCookies?.length || 0
		}), r;
	} catch (e) {
		throw n("cookies.failed", { traceId: t }), e;
	}
}
async function Se(t) {
	if (t = g(t), ![
		"analyze",
		"analyzeSelected",
		"analyzeSources",
		"analyzeIndexedSources",
		"galleryRead",
		"download",
		"saveBrowserCookies"
	].includes(t?.action)) return t;
	let n = Number.isInteger(t.sourceTabId) ? t.sourceTabId : null, [r] = n == null ? await chrome.tabs.query({
		active: !0,
		currentWindow: !0
	}) : [null], i = n ?? r?.id;
	if (!Number.isInteger(i)) throw Error(e("sourceTabMissing"));
	let a = r || await chrome.tabs.get(i), o = Date.now(), s = (await chrome.cookies.getAllCookieStores()).find((e) => e.tabIds.includes(i));
	if (!s) throw Error(e("cookieReadFailed"));
	let c = await p(t.url), l = [await chrome.cookies.getAll({
		domain: c,
		storeId: s.id
	})], u = [...new Map(l.flat().map((e) => [`${e.domain}\n${e.path}\n${e.name}`, e])).values()];
	return {
		...t,
		browserCookieContext: {
			incognito: typeof a.incognito == "boolean" ? a.incognito : null,
			snapshotUnixMs: o
		},
		browserCookies: u.map(({ domain: e, hostOnly: t, path: n, secure: r, expirationDate: i, name: a, value: o }) => ({
			domain: e,
			hostOnly: t,
			path: n,
			secure: r,
			expirationDate: i,
			name: a,
			value: o
		}))
	};
}
var z = null, B = { state: "idle" }, V = [], H = [], U = /* @__PURE__ */ new Map(), W = /* @__PURE__ */ new Map();
function G(t) {
	let n = m(t);
	if (!n) throw Error(e("sourceTabMissing"));
	return n.unified;
}
var K = /* @__PURE__ */ new Map(), q = /* @__PURE__ */ new Set();
async function J(e, t) {
	let n = structuredClone(t), r = (K.get(e) || Promise.resolve()).catch(() => {}).then(async () => {
		q.has(e) || (await chrome.storage.session.set({ [e]: n }), q.has(e) || chrome.runtime.sendMessage({
			type: pe,
			key: e,
			response: n
		}).catch(() => {}));
	});
	K.set(e, r);
	try {
		await r;
	} finally {
		K.get(e) === r && K.delete(e);
	}
}
function Ce(e = "pending") {
	return {
		status: e,
		info: {},
		items: []
	};
}
function we(e, t) {
	return {
		request: {
			url: e.url,
			status: "analyzing",
			startedAt: t,
			updatedAt: t,
			playlistScope: e.playlistScope === "playlist" ? "playlist" : "current",
			analysisTools: [
				"analyzeSelected",
				"analyzeSources",
				"analyzeIndexedSources"
			].includes(e.action) ? e.analysisTools : ["y", "g"],
			schemaVersion: 22
		},
		"yt-dlp": Ce([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("y") ? "disabled" : "pending"),
		"gallery-dl": Ce([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("g") ? "disabled" : "pending")
	};
}
function Te(e) {
	return e === "y" ? "yt-dlp" : e === "g" ? "gallery-dl" : null;
}
function Y(e) {
	return (e["yt-dlp"]?.items?.length || 0) + f(e["gallery-dl"]?.items, e.request.url).length;
}
function X(e) {
	return e.request.status === "analyzing" ? "analyzing" : Y(e) ? "analyzed" : ["failed", "partial"].includes(e.request.status) ? "failed" : null;
}
async function Ee(e) {
	await L.wait(e.sourceTabId);
	let t = L.revision(e.sourceTabId), r = G(e), i = (await chrome.storage.session.get(r))[r];
	if (!L.isCurrent(e.sourceTabId, t)) return {
		ok: !0,
		data: null
	};
	let a = U.get(r), o = a || i || null;
	if (n("analysis.cache", {
		traceId: o?.data?.request?.traceId,
		status: a ? "running" : i ? "hit" : "miss"
	}), !a && o?.data?.request?.schemaVersion !== 22) return {
		ok: !0,
		data: null
	};
	if (!a && o?.ok && o.data?.request?.status === "analyzing") {
		let n = structuredClone(o);
		n.data.request.status = "interrupted", n.data.request.updatedAt = Math.max(Date.now(), Number(n.data.request.updatedAt || 0) + 1);
		for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(n.data[e]?.status) && (n.data[e].status = "interrupted");
		return await J(r, n), L.isCurrent(e.sourceTabId, t) ? {
			ok: !0,
			data: n
		} : {
			ok: !0,
			data: null
		};
	}
	return {
		ok: !0,
		data: o
	};
}
function De(e) {
	if (["found", "notFound"].includes(e.status)) for (let t of e.items) t?.analysisProbeComplete === !1 && (t.analysisProbeComplete = !0);
}
function Oe(t, n) {
	let r = n?.data || {};
	if (n?.ok && !t.request.routed && r.event !== "plan") {
		t.request.status = "failed", t.request.message = e("nativeAnalysisUpgradeRequired");
		for (let e of S(t)) t[e].status !== "disabled" && (t[e].status = "failed", t[e].info.message = t.request.message);
		return t.request.status = C(t, t.request.status), !0;
	}
	if (!n?.ok) {
		t.request.status = "failed", t.request.message = !t.request.routed && /action is not supported/i.test(n?.message || "") ? e("nativeAnalysisUpgradeRequired") : n?.message || e("nativeAnalysisFailed");
		for (let e of S(t)) ["pending", "analyzing"].includes(t[e].status) && (t[e].status = "failed", t[e].info.message = t.request.message);
		return t.request.status = C(t, t.request.status), !0;
	}
	if (r.event === "plan" && r.result) {
		t.request = {
			...t.request,
			...r.result.request,
			routed: !0
		};
		for (let e of S(t)) t[e].status = r.result[e]?.status || "notMatched", t[e].info = { ...r.result[e]?.info || {} };
		return r.protocol && (t.request.host = v({ protocol: r.protocol })), !1;
	}
	let i = Te(r.backend);
	if (i && t[i] && S(t).includes(i)) {
		let e = t[i];
		r.event === "item" && r.item ? (e.items[r.index ?? e.items.length] = r.item, e.status = "analyzing") : r.event === "backendResult" && r.result ? (e.status = r.result.status || "failed", e.info = {
			...e.info,
			...r.result.info || {}
		}, i === "gallery-dl" && De(e)) : (r.event === "phase" || r.event === "started") && (e.status = "analyzing", e.info = {
			...e.info,
			...r
		}, r.protocol && (t.request.host = v(r))), r.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: r.outputDirectory }).catch(O);
	}
	if (r.event === "result" && r.result) {
		t.request = {
			...t.request,
			...r.result.request
		};
		for (let e of S(t)) {
			let n = r.result[e] || {};
			t[e] = {
				...t[e],
				status: n.status || "failed",
				info: {
					...t[e].info,
					...n.info || {}
				},
				items: t[e].items
			}, e === "gallery-dl" && De(t[e]), t[e].info.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: t[e].info.outputDirectory }).catch(O);
		}
		return t.request.status = C(t, t.request.status), !0;
	}
	return !1;
}
async function ke(t) {
	await L.wait(t.sourceTabId);
	let r = L.revision(t.sourceTabId), i = () => {
		if (!L.isCurrent(t.sourceTabId, r)) throw Error(e("analysisStoppedStatus"));
	}, a = G(t), o = U.get(a);
	if (o) return {
		ok: !0,
		message: e("analysisAlreadyRunning"),
		data: structuredClone(o)
	};
	let s = (await chrome.storage.session.get(a))[a];
	if (i(), t.retryBackend && s?.ok && s.data?.request?.schemaVersion === 22) {
		let e = Te(t.retryBackend);
		if (e && (!["failed", "interrupted"].includes(s.data[e]?.status) || t.retryStartedAt != null && t.retryStartedAt !== s.data.request.startedAt)) return {
			ok: !0,
			data: structuredClone(s)
		};
	}
	let c = Math.max(Date.now(), Number(s?.data?.request?.startedAt || 0) + 1), l = {
		ok: !0,
		message: e("analysisStarted"),
		data: ue(t, s, c) || we(t, c)
	}, { backend: u, backends: d, retryBackend: f, retryStartedAt: p, ...m } = t, h = await R(m);
	i();
	let g = U.get(a);
	if (g) return {
		ok: !0,
		message: e("analysisAlreadyRunning"),
		data: structuredClone(g)
	};
	n("analysis.start", {
		traceId: h.traceId,
		backend: t.retryBackend
	}), l.data.request.traceId = h.traceId, q.delete(a), U.set(a, l), await J(a, l), i(), await A(t.sourceTabId, "analyzing"), i();
	let _ = chrome.runtime.connectNative(E);
	W.set(a, _);
	let v = Promise.resolve();
	return _.onMessage.addListener((e) => (v = v.then(async () => {
		if (U.get(a) !== l) return;
		let r = e?.data;
		([
			"phase",
			"started",
			"backendResult",
			"result",
			"complete",
			"error"
		].includes(r?.event) || !e?.ok) && n("analysis.frame", {
			traceId: h.traceId,
			backend: r?.backend,
			phase: r?.phase,
			status: e?.ok ? r?.event : "failed",
			itemCount: r?.itemCount
		});
		let i = Oe(l.data, e);
		l.data.request.updatedAt = Math.max(Date.now(), l.data.request.updatedAt + 1), i && (n("analysis.finish", {
			traceId: h.traceId,
			elapsedMs: Date.now() - c,
			status: X(l.data),
			itemCount: Y(l.data)
		}), l.data.request.cachedAt = Date.now(), U.delete(a), W.delete(a)), await J(a, l), await A(t.sourceTabId, X(l.data), Y(l.data)), i && !e?.ok && _.disconnect();
	}).catch((e) => console.error("[analysis-frame]", e)), v)), _.onDisconnect.addListener(async () => {
		if (await v, U.get(a) !== l) return;
		let e = D(chrome.runtime.lastError?.message, "analysisDisconnected");
		n("analysis.disconnect", {
			traceId: h.traceId,
			elapsedMs: Math.max(0, Date.now() - c)
		}), l.data.request.status = "interrupted", l.data.request.updatedAt = Math.max(Date.now(), l.data.request.updatedAt + 1), l.data.request.message = e.message, l.helpUrl = e.helpUrl;
		for (let t of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(l.data[t].status) && (l.data[t].status = "interrupted", l.data[t].info.message = e.message);
		U.delete(a), W.delete(a), await J(a, l), await A(t.sourceTabId, X(l.data), Y(l.data));
	}), _.postMessage(h), {
		ok: !0,
		message: e("analysisStarted"),
		data: structuredClone(l)
	};
}
async function Ae(t) {
	let n = G(t), r = W.get(n), i = U.get(n);
	if (!r || !i) return {
		ok: !1,
		message: e("analysisNotRunning")
	};
	i.data.request.status = "stopped", i.data.request.updatedAt = Math.max(Date.now(), i.data.request.updatedAt + 1);
	for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(i.data[e].status) && (i.data[e].status = "stopped");
	return U.delete(n), W.delete(n), await J(n, i), await A(t.sourceTabId, X(i.data), Y(i.data)), r.postMessage({ action: "cancelAnalysis" }), {
		ok: !0,
		message: e("analysisStoppedStatus"),
		data: structuredClone(i)
	};
}
async function Z(e) {
	e.state && e.state !== B.state && n("download.state", {
		traceId: B.traceId,
		status: e.state
	}), B = {
		...B,
		...e
	}, await chrome.storage.session.set({ activeTask: B }), chrome.runtime.sendMessage({
		type: fe,
		task: B
	}).catch(() => {});
}
async function Q(e) {
	await Z({
		state: "failed",
		...typeof e == "string" ? { message: e } : e,
		finishedAt: Date.now()
	}), await A(B.sourceTabId, "failed"), z = null, V = [], H = [];
}
async function $(t) {
	if (B.id !== t || !["running", "stopping"].includes(B.state)) return;
	z = null, V = [];
	let n = [...H];
	H = [], await Z({
		state: "stopped",
		outputPath: n.at(-1) || "",
		outputPaths: n,
		message: e("downloadStopped"),
		finishedAt: Date.now()
	}), await A(B.sourceTabId, "analyzed", B.itemCount);
}
async function je() {
	if (!["running", "stopping"].includes(B.state)) return {
		ok: !1,
		message: e("downloadNotRunning")
	};
	if (B.state === "running") {
		let t = B.id;
		if (V = [], await Z({
			state: "stopping",
			message: e("downloadStopping")
		}), B.id !== t || B.state !== "stopping") return {
			ok: !0,
			message: B.message,
			data: { task: B }
		};
		if (z) {
			let t = z;
			try {
				t.postMessage({ action: "cancelDownload" });
			} catch {
				try {
					t.disconnect();
				} catch {}
				await Q(e("nativeDownloadFailed"));
			}
		} else await $(B.id);
	}
	return {
		ok: !0,
		message: e("downloadStopping"),
		data: { task: B }
	};
}
async function Me(t) {
	if (B.id !== t || B.state !== "running") return;
	let n = V.shift();
	if (!n) return;
	let r = B.itemCount - V.length;
	if (await Z({
		title: n.title || n.url,
		traceId: n.traceId,
		url: n.url,
		itemIndex: r,
		currentSourceItemIndex: n.sourceItemIndex,
		currentSourceItemKey: n.sourceItemKey,
		downloaded: "",
		total: "",
		speed: "",
		eta: "",
		itemPercent: 0,
		message: e("downloadPreparing")
	}), B.id !== t || B.state !== "running") return;
	let i = chrome.runtime.connectNative(E);
	z = i;
	let a = Promise.resolve(), o = (n) => {
		a = a.then(n).catch(async (n) => {
			if (B.id === t && z === i) {
				await Q(String(n?.message || n || e("nativeDownloadFailed")));
				try {
					i.disconnect();
				} catch {}
			}
		});
	};
	i.onMessage.addListener((r) => o(async () => {
		if (B.id !== t || z !== i) return;
		if (!r?.ok) {
			await Q(r?.message || e("nativeDownloadFailed")), i.disconnect();
			return;
		}
		let a = r.data || {}, o = v(a);
		if (o.advertised && await Z({ host: o }), a.event === "stopped") await $(t);
		else {
			if (B.state === "stopping") {
				if (a.event !== "complete") return;
				if (B.completedItems + 1 < B.itemCount) {
					a.outputPath && H.push(a.outputPath), await Z({
						completedItems: B.completedItems + 1,
						completedSourceItemKeys: n.sourceItemKey ? [...B.completedSourceItemKeys, n.sourceItemKey] : B.completedSourceItemKeys
					}), await $(t);
					return;
				}
			}
			if (a.event === "progress") {
				let t = Number.isFinite(a.percent) ? Math.max(0, Math.min(99, a.percent)) : 0;
				await Z({
					state: "running",
					percent: (B.completedItems + t / 100) / B.itemCount * 100,
					itemPercent: t,
					downloaded: a.downloaded || "",
					total: a.total || "",
					speed: a.speed || "",
					eta: a.eta || "",
					message: e("downloading")
				});
			} else if (a.event === "complete") {
				a.outputPath && H.push(a.outputPath), z = null;
				let r = B.completedItems + 1, i = n.sourceItemKey ? [...B.completedSourceItemKeys, n.sourceItemKey] : B.completedSourceItemKeys;
				V.length ? (await Z({
					completedItems: r,
					percent: r / B.itemCount * 100,
					outputPaths: [...H],
					completedSourceItemKeys: i
				}), await Me(t)) : (await Z({
					state: "completed",
					completedItems: r,
					percent: 100,
					outputPath: H.at(-1) || "",
					outputPaths: [...H],
					completedSourceItemKeys: i,
					itemPercent: 100,
					message: e("downloadCompleted"),
					finishedAt: Date.now()
				}), await A(B.sourceTabId, "completed", r), H = []);
			}
		}
	})), i.onDisconnect.addListener(() => {
		let e = chrome.runtime.lastError?.message;
		o(async () => {
			B.id === t && z === i && ["running", "stopping"].includes(B.state) && await Q(D(e, "nativeDisconnected"));
		});
	}), i.postMessage(n);
}
async function Ne(t) {
	if (["running", "stopping"].includes(B.state)) return {
		ok: !1,
		message: e("downloadAlreadyRunning")
	};
	if (!Array.isArray(t) || !t.length || t.length > 100 || t.some((e) => e?.action !== "download" || !e.url)) return {
		ok: !1,
		message: e("downloadListInvalid")
	};
	let n = [];
	for (let e of t) n.push(await R(e));
	let r = crypto.randomUUID(), i = n[0];
	return B = {
		id: r,
		state: "running",
		title: i.title || i.url,
		url: i.url,
		sourcePageUrl: i.sourcePageUrl || i.url,
		sourceTabId: i.sourceTabId,
		sourceAnalysisStartedAt: i.sourceAnalysisStartedAt,
		itemCount: n.length,
		itemIndex: 1,
		completedItems: 0,
		completedSourceItemKeys: [],
		currentSourceItemIndex: i.sourceItemIndex,
		currentSourceItemKey: i.sourceItemKey,
		itemPercent: 0,
		percent: 0,
		downloaded: "",
		total: "",
		speed: "",
		eta: "",
		message: e("downloadPreparing"),
		startedAt: Date.now()
	}, V = n, H = [], await Z(B), await A(B.sourceTabId, "downloading"), await Me(r), {
		ok: !0,
		message: e("downloadStarted"),
		data: { task: B }
	};
}
async function Pe(e) {
	return Ne([e]);
}
function Fe(t, n) {
	chrome.runtime.sendNativeMessage(E, t, async (t) => {
		if (chrome.runtime.lastError) n({
			ok: !1,
			message: chrome.runtime.lastError.message
		});
		else try {
			let r = t?.data?.outputDirectory || t?.data?.directory;
			r && await chrome.storage.local.set({ v2DownloadDirectory: r }), n(t || {
				ok: !1,
				message: e("nativeNoData")
			});
		} catch (e) {
			n({
				ok: !1,
				message: e.message
			});
		}
	});
}
async function Ie(e, t = null) {
	let n = a(e);
	if (!r(n)) return {
		ok: !1,
		message: "Invalid gallery media."
	};
	if (t != null && !["files", "zip"].includes(t)) return {
		ok: !1,
		message: "Invalid gallery download mode."
	};
	let i = crypto.randomUUID();
	return await chrome.storage.session.set({
		[`galleryAlbum:${i}`]: e,
		...t ? { [`galleryAutoDownload:${i}`]: t } : {}
	}), await chrome.tabs.create({ url: chrome.runtime.getURL(`album.html?id=${i}${t ? `&download=${t}` : ""}`) }), { ok: !0 };
}
chrome.runtime.onMessage.addListener((t, n, r) => {
	if (t?.type === "GET_OPERATION_DIAGNOSTICS") return s().then((e) => r({
		ok: !0,
		data: e
	})).catch(() => r({
		ok: !1,
		message: "Diagnostic journal unavailable."
	})), !0;
	if (t?.type === "YT_DLP_GUI_TIMELINE_READ") return w(t.request).then((e) => r({
		ok: !0,
		data: e
	})).catch((e) => r({
		ok: !1,
		message: e.message
	})), !0;
	let i = {
		YT_DLP_GUI_BROWSER_DOWNLOAD_START: () => T.start(t),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS: () => T.status(),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STOP: () => T.stop()
	}[t?.type];
	return i ? (i().then(r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_OPEN_GALLERY" ? (Ie(t.gallery, t.autoDownload).then(r).catch((e) => r({
		ok: !1,
		message: e.message
	})), !0) : t?.type === "YT_DLP_GUI_ANALYSIS_SNAPSHOT" ? (Ee(t.request).then(r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_TASK_STATUS" ? (chrome.storage.session.get("activeTask").then((e) => {
		r({
			ok: !0,
			data: { task: e.activeTask || B }
		});
	}), !0) : t?.type === "YT_DLP_GUI_NATIVE_REQUEST" ? t.request?.action === "cancelDownload" ? (je().then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("downloadStopFailed")
	})), !0) : t.request?.action === "cancelAnalysis" ? (Ae(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("analysisStopFailed")
	})), !0) : [
		"analyze",
		"analyzeSelected",
		"analyzeSources",
		"analyzeIndexedSources"
	].includes(t.request?.action) ? (ke(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("analysisStartFailed")
	})), !0) : t.request?.action === "download" ? (Pe(t.request).then(r).catch(async (e) => {
		let t = z, n = D(e.message, "nativeConnectFailed");
		await Q(n), t && t.disconnect(), r({
			ok: !1,
			...n
		});
	}), !0) : t.request?.action === "downloadBatch" ? (Ne(t.request.requests).then(r).catch(async (e) => {
		let t = z, n = D(e.message, "nativeConnectFailed");
		await Q(n), t && t.disconnect(), r({
			ok: !1,
			...n
		});
	}), !0) : (R(t.request).then((e) => Fe(e, r)).catch(() => r({
		ok: !1,
		message: e("cookieReadFailed")
	})), !0) : !1;
});
