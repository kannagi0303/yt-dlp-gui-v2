import { t as e } from "./chunks/i18n-l988ANnP.js";
import { a as t, c as n, d as r, i, l as a, n as o, o as s, r as c, s as l, t as u } from "./chunks/gallery-timeline-session-Bnk6laf5.js";
import { d, f, i as p, l as m, p as h, r as g, s as _, t as v } from "./chunks/native-protocol-D6BjS4u6.js";
import { t as y } from "./chunks/url-matcher-nckrrPNY.js";
import { t as ee } from "./chunks/xmp-wasm-runtime-Cu3Bde6S.js";
// src/shared/native-host-errors.js
var te = "https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest";
function ne(e) {
	let t = String(e || "").toLowerCase();
	return t.includes("native messaging host not found") || t.includes("specified native messaging host not found") || t.includes("failed to start native messaging host");
}
// src/background/gallery-timeline-port.js
function re(e) {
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
// src/background/native-extractor-recognition.js
var ie = /* @__PURE__ */ new Set([
	"analyze",
	"analyzeSelected",
	"analyzeSources",
	"analyzeIndexedSources",
	"galleryRead"
]);
async function ae(e, t) {
	if (!ie.has(e.action) && (e.action !== "download" || e.backend !== "g")) return e;
	let { url: n, y: r, g: i } = (await t).classify(e.url);
	return {
		...e,
		extractorRecognition: {
			url: n,
			yt: r ? {
				sourceScope: r.sourceScope,
				working: r.working ?? null,
				approximate: r.approximate
			} : null,
			gallery: i ? {
				name: i.name,
				key: i.extractorKey ?? null,
				approximate: i.approximate,
				delegated: i.metadata?.basis === "upstream-dispatch" && i.metadata?.postRange === "delegated"
			} : null
		}
	};
}
// src/background/dependency-tool-port.js
var oe = /* @__PURE__ */ new Set([
	"checkDependencyTools",
	"installDependencyTool",
	"updateDependencyTool"
]);
function se(e) {
	chrome.runtime.onConnect.addListener((t) => {
		if (t.name !== "yt-dlp-gui-dependency-tools" || t.sender?.url !== chrome.runtime.getURL("options.html")) return;
		let n = !1, r = !0, i = (e) => {
			if (r) try {
				t.postMessage(e);
			} catch {
				r = !1;
			}
		};
		t.onDisconnect.addListener(() => {
			r = !1;
		}), t.onMessage.addListener((t) => {
			if (n || !oe.has(t?.action)) return;
			n = !0;
			let r = chrome.runtime.connectNative(e), a = !1;
			r.onMessage.addListener((e) => {
				i(e), e.ok && e.data?.event !== "dependencyComplete" || (a = !0, r.disconnect());
			}), r.onDisconnect.addListener(() => {
				let e = chrome.runtime.lastError?.message;
				a || i({
					ok: !1,
					message: e
				});
			}), r.postMessage(t);
		});
	});
}
// src/background/browser-download-save.js
async function ce(e, t) {
	let n = new Uint8Array(await e.arrayBuffer()), r = [];
	for (let e = 0; e < n.length; e += 24576) t?.throwIfAborted(), r.push(btoa(String.fromCharCode(...n.subarray(e, e + 24576))));
	return `data:${/^[\w.+-]+\/[\w.+-]+$/.test(e.type) ? e.type : "application/octet-stream"};base64,${r.join("")}`;
}
async function le(t, n, r, i) {
	r?.throwIfAborted();
	let a = await ce(t, r);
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
var b = "browserDownloadTask", ue = "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT", de = (e) => ["running", "stopping"].includes(e?.state);
function fe({ readTimeline: s } = {}) {
	let d = { state: "idle" }, f, p = !1, m, h = Promise.resolve(), g = chrome.storage.session.get(b).then(async (t) => {
		d = t[b] || d, de(d) && await _({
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
			await chrome.storage.session.set({ [b]: t }), await chrome.runtime.sendMessage({
				type: ue,
				task: t
			}).catch(() => {});
		});
		h = r, await r;
	}
	async function v() {
		return m ||= fetch(chrome.runtime.getURL("resources/gallery-xmp.wasm")).then((e) => {
			if (!e.ok) throw Error("XMP WASM unavailable");
			return e.arrayBuffer();
		}).then(ee).catch((e) => {
			throw m = null, e;
		}), m;
	}
	async function y(t, n) {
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
					save: (e, t, n) => le(e, t, n, (e) => _({ downloadIds: [...d.downloadIds, e] })),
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
	async function te(i) {
		if (await g, p || f || de(d)) throw Error(e("downloadAlreadyRunning"));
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
			return y(o, f.signal).catch((e) => console.error("Browser download state persistence failed:", e.name)), {
				ok: !0,
				task: s
			};
		} finally {
			p = !1;
		}
	}
	async function ne() {
		return await g, f && (await _({ state: "stopping" }), f.abort(new DOMException("Download stopped", "AbortError"))), {
			ok: !0,
			task: { ...d }
		};
	}
	return {
		start: te,
		stop: ne,
		status: async () => (await g, {
			ok: !0,
			task: { ...d }
		})
	};
}
// src/background/gallery-timeline-reader.js
function pe(e, t) {
	let n = f(e, t.url);
	if (!n.length) return [];
	let r = d(n, t.siteName, t.url);
	return r.posts || [r];
}
function me(t) {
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
							posts: pe(i.items, r),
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
							posts: pe(u, r),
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
function x(e) {
	return e.request.retryBackend === "y" ? ["yt-dlp"] : e.request.retryBackend === "g" ? ["gallery-dl"] : ["yt-dlp", "gallery-dl"];
}
function he(e, t, n) {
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
function S(e, t) {
	if (!e.request.retryBackend || t === "stopped") return t;
	let n = [e["yt-dlp"]?.status, e["gallery-dl"]?.status], r = n.some((e) => ["failed", "interrupted"].includes(e));
	return n.some((e) => ["found", "collection"].includes(e)) ? r ? "partial" : "completed" : r ? "failed" : n.every((e) => ["disabled", "notMatched"].includes(e)) ? "notMatched" : "notFound";
}
// src/background/tab-document-reset.js
function ge() {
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
var C = me(L);
re(C);
var w = fe({ readTimeline: C }), T = "kannagi0303.yt_dlp_gui";
se(T);
var _e = "YT_DLP_GUI_TASK_EVENT", ve = "YT_DLP_GUI_ANALYSIS_EVENT", ye = {
	16: "/icons/app-enabled-16.png",
	32: "/icons/app-enabled-32.png"
}, be = {
	16: "/icons/app-disabled-16.png",
	32: "/icons/app-disabled-32.png"
}, xe = {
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
function Se(e) {
	let t = Math.max(0, Math.floor(Number(e) || 0));
	return t > 99 ? "99+" : t ? String(t) : "";
}
var E = fetch(chrome.runtime.getURL("resources/extractor-index.json")).then((t) => {
	if (!t.ok) throw Error(e("matcherIndexLoadFailed"));
	return t.json();
}).then(y);
E.catch(() => {});
function D(t, n) {
	let r = String(t || "");
	return ne(r) ? {
		code: "nativeHostUnavailable",
		message: e("nativeHostUnavailable"),
		helpUrl: te
	} : { message: r || e(n) };
}
function O(e) {
	String(e?.message || e).includes("No tab with id") || console.error("[toolbar-state]", e);
}
async function k(t, n) {
	let r = !1, i = !1;
	try {
		let e = new URL(n);
		["http:", "https:"].includes(e.protocol) && e.hostname && (r = !0, i = (await E).classify(n).kind === "known");
	} catch {}
	let a = `actionState:tab:${t}`, o = (r ? await chrome.storage.session.get(a) : {})[a], s = typeof o == "string" ? o : o?.operation, c = xe[s], l = s === "analyzed" || s === "completed" ? Se(o?.count) : c?.badge || "";
	await chrome.action.setIcon({
		tabId: t,
		path: i ? ye : be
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
function j(e) {
	return [
		"analysis",
		"choices",
		"selection",
		"galleryModes",
		"galleryRanges",
		"popupRoute"
	].map((t) => `${t}:tab:${e}:`);
}
async function Ce() {
	let e = (e) => e === "analysisCacheIndex" || e.startsWith("analysisResult:v1:") || /^(analysis|choices|selection|galleryModes):(current|playlist):/.test(e);
	for (let t of [chrome.storage.session, chrome.storage.local]) {
		let n = await t.get(null), r = Object.keys(n).filter(e);
		r.length && await t.remove(r);
	}
}
function M(e, t) {
	return e.startsWith(`analysis:tab:${t}:`);
}
function N(e, t) {
	return e.endsWith(`:${t}`) || e.endsWith(`:${t}:y`) || e.endsWith(`:${t}:g`);
}
function P(e, t = null) {
	let n = /* @__PURE__ */ new Set();
	for (let n of /* @__PURE__ */ new Set([...H.keys(), ...G.keys()])) !M(n, e) || t !== null && N(n, t) || (K.add(n), H.delete(n));
	for (let [r, i] of U) !M(r, e) || t !== null && N(r, t) || (K.add(r), H.delete(r), U.delete(r), n.add(i));
	for (let e of n) {
		try {
			e.postMessage({ action: "cancelAnalysis" });
		} catch {}
		try {
			e.disconnect();
		} catch {}
	}
}
async function we(e, t = null) {
	await Promise.all([...G].filter(([n]) => M(n, e) && (t === null || !N(n, t))).map(([, e]) => e.catch(() => {})));
}
async function Te(e) {
	P(e), await we(e);
	let t = j(e), n = await chrome.storage.session.get(null), r = Object.keys(n).filter((n) => n === `actionState:tab:${e}` || t.some((e) => n.startsWith(e)));
	r.length && await chrome.storage.session.remove(r);
}
async function Ee(e, t) {
	P(e, t), await we(e, t);
	let n = j(e), r = await chrome.storage.session.get(null), i = Object.keys(r).filter((e) => n.some((t) => e.startsWith(t)) && !N(e, t));
	i.length && await chrome.storage.session.remove([...i, `actionState:tab:${e}`]);
}
async function F() {
	let [e] = await chrome.tabs.query({
		active: !0,
		currentWindow: !0
	});
	e?.id != null && await k(e.id, e.url);
}
var I = ge();
chrome.tabs.onUpdated.addListener((e, t, r) => {
	let i = !!t.url, a = t.status === "loading", o = null;
	if (a || i) {
		let r = a ? null : h(t.url);
		P(e, r), o = I.reset(e, () => a ? Te(e) : Ee(e, r)), a && n("analysis.page-reset", { phase: "reload" });
	}
	(async () => {
		o && await o, (a || t.url || t.status === "complete") && await k(e, t.url || r.url);
	})().catch(O);
}), chrome.tabs.onRemoved.addListener((e) => {
	P(e), I.reset(e, () => Te(e)).catch(O);
}), chrome.tabs.onActivated.addListener(({ tabId: e }) => {
	chrome.tabs.get(e).then((t) => k(e, t.url)).catch(O);
}), chrome.windows?.onFocusChanged?.addListener(() => F().catch(O)), chrome.runtime.onInstalled.addListener(() => {
	Ce().catch(O), F().catch(O);
}), chrome.runtime.onStartup.addListener(() => F().catch(O)), F().catch(O);
async function L(e) {
	let t = e.traceId || l();
	n("cookies.start", { traceId: t });
	try {
		let r = await De(await ae({
			...e,
			traceId: t
		}, E));
		return n("cookies.resolved", {
			traceId: t,
			cookieCount: r.browserCookies?.length || 0
		}), r;
	} catch (e) {
		throw n("cookies.failed", { traceId: t }), e;
	}
}
async function De(t) {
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
var R = null, z = { state: "idle" }, Oe = Promise.resolve(), B = [], V = [], H = /* @__PURE__ */ new Map(), U = /* @__PURE__ */ new Map();
function W(t) {
	let n = m(t);
	if (!n) throw Error(e("sourceTabMissing"));
	return n.unified;
}
var G = /* @__PURE__ */ new Map(), K = /* @__PURE__ */ new Set();
async function q(e, t) {
	let n = structuredClone(t), r = (G.get(e) || Promise.resolve()).catch(() => {}).then(async () => {
		K.has(e) || (await chrome.storage.session.set({ [e]: n }), K.has(e) || chrome.runtime.sendMessage({
			type: ve,
			key: e,
			response: n
		}).catch(() => {}));
	});
	G.set(e, r);
	try {
		await r;
	} finally {
		G.get(e) === r && G.delete(e);
	}
}
function ke(e = "pending") {
	return {
		status: e,
		info: {},
		items: []
	};
}
function Ae(e, t) {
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
		"yt-dlp": ke([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("y") ? "disabled" : "pending"),
		"gallery-dl": ke([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("g") ? "disabled" : "pending")
	};
}
function je(e) {
	return e === "y" ? "yt-dlp" : e === "g" ? "gallery-dl" : null;
}
function J(e) {
	return (e["yt-dlp"]?.items?.length || 0) + f(e["gallery-dl"]?.items, e.request.url).length;
}
function Y(e) {
	return e.request.status === "analyzing" ? "analyzing" : J(e) ? "analyzed" : ["failed", "partial"].includes(e.request.status) ? "failed" : null;
}
async function Me(e) {
	await I.wait(e.sourceTabId);
	let t = I.revision(e.sourceTabId), r = W(e), i = (await chrome.storage.session.get(r))[r];
	if (!I.isCurrent(e.sourceTabId, t)) return {
		ok: !0,
		data: null
	};
	let a = H.get(r), o = a || i || null;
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
		return await q(r, n), I.isCurrent(e.sourceTabId, t) ? {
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
function Ne(e) {
	if (["found", "notFound"].includes(e.status)) for (let t of e.items) t?.analysisProbeComplete === !1 && (t.analysisProbeComplete = !0);
}
function Pe(t, n) {
	let r = n?.data || {};
	if (n?.ok && !t.request.routed && r.event !== "plan") {
		t.request.status = "failed", t.request.message = e("nativeAnalysisUpgradeRequired");
		for (let e of x(t)) t[e].status !== "disabled" && (t[e].status = "failed", t[e].info.message = t.request.message);
		return t.request.status = S(t, t.request.status), !0;
	}
	if (!n?.ok) {
		t.request.status = "failed", t.request.message = !t.request.routed && /action is not supported/i.test(n?.message || "") ? e("nativeAnalysisUpgradeRequired") : n?.message || e("nativeAnalysisFailed");
		for (let e of x(t)) ["pending", "analyzing"].includes(t[e].status) && (t[e].status = "failed", t[e].info.message = t.request.message);
		return t.request.status = S(t, t.request.status), !0;
	}
	if (r.event === "plan" && r.result) {
		t.request = {
			...t.request,
			...r.result.request,
			routed: !0
		};
		for (let e of x(t)) t[e].status = r.result[e]?.status || "notMatched", t[e].info = { ...r.result[e]?.info || {} };
		return r.protocol && (t.request.host = v({ protocol: r.protocol })), !1;
	}
	let i = je(r.backend);
	if (i && t[i] && x(t).includes(i)) {
		let e = t[i];
		r.event === "item" && r.item ? (e.items[r.index ?? e.items.length] = r.item, e.status = "analyzing") : r.event === "backendResult" && r.result ? (e.status = r.result.status || "failed", e.info = {
			...e.info,
			...r.result.info || {}
		}, i === "gallery-dl" && Ne(e)) : (r.event === "phase" || r.event === "started") && (e.status = "analyzing", e.info = {
			...e.info,
			...r
		}, r.protocol && (t.request.host = v(r))), r.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: r.outputDirectory }).catch(O);
	}
	if (r.event === "result" && r.result) {
		t.request = {
			...t.request,
			...r.result.request
		};
		for (let e of x(t)) {
			let n = r.result[e] || {};
			t[e] = {
				...t[e],
				status: n.status || "failed",
				info: {
					...t[e].info,
					...n.info || {}
				},
				items: t[e].items
			}, e === "gallery-dl" && Ne(t[e]), t[e].info.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: t[e].info.outputDirectory }).catch(O);
		}
		return t.request.status = S(t, t.request.status), !0;
	}
	return !1;
}
async function Fe(t) {
	await I.wait(t.sourceTabId);
	let r = I.revision(t.sourceTabId), i = () => {
		if (!I.isCurrent(t.sourceTabId, r)) throw Error(e("analysisStoppedStatus"));
	}, a = W(t), o = H.get(a);
	if (o) return {
		ok: !0,
		message: e("analysisAlreadyRunning"),
		data: structuredClone(o)
	};
	let s = (await chrome.storage.session.get(a))[a];
	if (i(), t.retryBackend && s?.ok && s.data?.request?.schemaVersion === 22) {
		let e = je(t.retryBackend);
		if (e && (!["failed", "interrupted"].includes(s.data[e]?.status) || t.retryStartedAt != null && t.retryStartedAt !== s.data.request.startedAt)) return {
			ok: !0,
			data: structuredClone(s)
		};
	}
	let c = Math.max(Date.now(), Number(s?.data?.request?.startedAt || 0) + 1), l = {
		ok: !0,
		message: e("analysisStarted"),
		data: he(t, s, c) || Ae(t, c)
	}, { backend: u, backends: d, retryBackend: f, retryStartedAt: p, ...m } = t, h = await L(m);
	i();
	let g = H.get(a);
	if (g) return {
		ok: !0,
		message: e("analysisAlreadyRunning"),
		data: structuredClone(g)
	};
	n("analysis.start", {
		traceId: h.traceId,
		backend: t.retryBackend
	}), l.data.request.traceId = h.traceId, K.delete(a), H.set(a, l);
	let _ = () => {
		if (i(), H.get(a) !== l) throw Error(e("analysisStoppedStatus"));
	}, v, y = async (e) => {
		if (H.get(a) === l) {
			l.data.request.status = "interrupted", l.data.request.updatedAt = Math.max(Date.now(), l.data.request.updatedAt + 1), l.data.request.message = e.message, l.helpUrl = e.helpUrl;
			for (let t of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(l.data[t].status) && (l.data[t].status = "interrupted", l.data[t].info.message = e.message);
			if (H.delete(a), U.delete(a), v) try {
				v.disconnect();
			} catch {}
			await q(a, l), !H.has(a) && I.isCurrent(t.sourceTabId, r) && await A(t.sourceTabId, Y(l.data), J(l.data));
		}
	};
	try {
		await q(a, l), _(), await A(t.sourceTabId, "analyzing"), _(), v = chrome.runtime.connectNative(T), U.set(a, v);
		let i = Promise.resolve();
		return v.onMessage.addListener((e) => (i = i.then(async () => {
			if (H.get(a) !== l) return;
			let i = e?.data;
			([
				"phase",
				"started",
				"backendResult",
				"result",
				"complete",
				"error"
			].includes(i?.event) || !e?.ok) && n("analysis.frame", {
				traceId: h.traceId,
				backend: i?.backend,
				phase: i?.phase,
				status: e?.ok ? i?.event : "failed",
				itemCount: i?.itemCount
			});
			let o = Pe(l.data, e);
			l.data.request.updatedAt = Math.max(Date.now(), l.data.request.updatedAt + 1), o && (n("analysis.finish", {
				traceId: h.traceId,
				elapsedMs: Date.now() - c,
				status: Y(l.data),
				itemCount: J(l.data)
			}), l.data.request.cachedAt = Date.now(), H.delete(a), U.delete(a)), await q(a, l), I.isCurrent(t.sourceTabId, r) && (H.get(a) === l || o && !H.has(a)) && await A(t.sourceTabId, Y(l.data), J(l.data)), o && !e?.ok && v.disconnect();
		}).catch(async (e) => {
			console.error("[analysis-frame]", e), await y(D(e.message, "analysisDisconnected")).catch(O);
		}), i)), v.onDisconnect.addListener(async () => {
			let e = chrome.runtime.lastError?.message;
			if (await i, H.get(a) !== l) return;
			let t = D(e, "analysisDisconnected");
			n("analysis.disconnect", {
				traceId: h.traceId,
				elapsedMs: Math.max(0, Date.now() - c)
			}), await y(t).catch(O);
		}), v.postMessage(h), {
			ok: !0,
			message: e("analysisStarted"),
			data: structuredClone(l)
		};
	} catch (e) {
		throw await y(D(e.message, "analysisStartFailed")).catch(O), e;
	}
}
async function Ie(t) {
	let n = W(t), r = U.get(n), i = H.get(n);
	if (!i) return {
		ok: !1,
		message: e("analysisNotRunning")
	};
	i.data.request.status = "stopped", i.data.request.updatedAt = Math.max(Date.now(), i.data.request.updatedAt + 1);
	for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(i.data[e].status) && (i.data[e].status = "stopped");
	if (H.delete(n), U.delete(n), r) try {
		r.postMessage({ action: "cancelAnalysis" });
	} catch {
		try {
			r.disconnect();
		} catch {}
	}
	return await q(n, i), H.has(n) || await A(t.sourceTabId, Y(i.data), J(i.data)), {
		ok: !0,
		message: e("analysisStoppedStatus"),
		data: structuredClone(i)
	};
}
async function X(e) {
	e.state && e.state !== z.state && n("download.state", {
		traceId: z.traceId,
		status: e.state
	});
	let t = z = {
		...z,
		...e
	}, r = Oe.catch(() => {}).then(() => chrome.storage.session.set({ activeTask: t }));
	Oe = r, await r, z === t && chrome.runtime.sendMessage({
		type: _e,
		task: t
	}).catch(() => {});
}
async function Z(e) {
	let t = typeof e == "string" ? { message: e } : e, { id: n, sourceTabId: r } = z, i = R, a = [...V];
	if (R = null, B = [], V = [], i) try {
		i.disconnect();
	} catch {}
	await X({
		state: "failed",
		...t,
		...a.length ? {
			outputPaths: a,
			outputPath: a.at(-1)
		} : {},
		finishedAt: Date.now()
	}), z.id === n && await A(r, "failed");
}
async function Q(t) {
	if (z.id !== t || !["running", "stopping"].includes(z.state)) return;
	R = null, B = [];
	let n = [...V];
	V = [], await X({
		state: "stopped",
		outputPath: n.at(-1) || "",
		outputPaths: n,
		message: e("downloadStopped"),
		finishedAt: Date.now()
	}), z.id === t && await A(z.sourceTabId, "analyzed", z.itemCount);
}
async function Le() {
	if (!["running", "stopping"].includes(z.state)) return {
		ok: !1,
		message: e("downloadNotRunning")
	};
	if (z.state === "running") {
		let t = z.id;
		B = [];
		let n = X({
			state: "stopping",
			message: e("downloadStopping")
		}).catch(O);
		if (R) {
			let t = R;
			try {
				t.postMessage({ action: "cancelDownload" });
			} catch {
				await Z(e("nativeDownloadFailed"));
			}
		} else await Q(t);
		await n;
	}
	return {
		ok: !0,
		message: e("downloadStopping"),
		data: { task: z }
	};
}
async function $(t) {
	if (z.id !== t || z.state !== "running") return;
	let n = B.shift();
	if (!n) return;
	let r = z.itemCount - B.length;
	if (await X({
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
	}), z.id !== t || z.state !== "running") return;
	let i = chrome.runtime.connectNative(T);
	R = i;
	let a = Promise.resolve(), o = (n) => {
		a = a.then(n).catch(async (n) => {
			z.id === t && (R === i || R === null) && ["running", "stopping"].includes(z.state) && await Z(String(n?.message || n || e("nativeDownloadFailed"))).catch(O);
		});
	};
	i.onMessage.addListener((r) => o(async () => {
		if (z.id !== t || R !== i) return;
		if (!r?.ok) {
			await Z(r?.message || e("nativeDownloadFailed"));
			return;
		}
		let a = r.data || {}, o = v(a);
		if (o.advertised && await X({ host: o }), z.id === t && R === i) {
			if (a.event === "stopped") await Q(t);
			else {
				if (z.state === "stopping") {
					if (a.event !== "complete") return;
					if (z.completedItems + 1 < z.itemCount) {
						a.outputPath && V.push(a.outputPath), await X({
							completedItems: z.completedItems + 1,
							completedSourceItemKeys: n.sourceItemKey ? [...z.completedSourceItemKeys, n.sourceItemKey] : z.completedSourceItemKeys
						}), await Q(t);
						return;
					}
				}
				if (a.event === "progress") {
					let t = Number.isFinite(a.percent) ? Math.max(0, Math.min(99, a.percent)) : 0;
					await X({
						state: "running",
						percent: (z.completedItems + t / 100) / z.itemCount * 100,
						itemPercent: t,
						downloaded: a.downloaded || "",
						total: a.total || "",
						speed: a.speed || "",
						eta: a.eta || "",
						message: e("downloading")
					});
				} else if (a.event === "complete") {
					a.outputPath && V.push(a.outputPath), R = null;
					let r = z.completedItems + 1, i = n.sourceItemKey ? [...z.completedSourceItemKeys, n.sourceItemKey] : z.completedSourceItemKeys;
					if (B.length) {
						await X({
							completedItems: r,
							percent: r / z.itemCount * 100,
							outputPaths: [...V],
							completedSourceItemKeys: i
						});
						try {
							await $(t);
						} catch (e) {
							z.id === t && ["running", "stopping"].includes(z.state) && await Z(D(e.message, "nativeConnectFailed"));
						}
					} else {
						let n = [...V];
						V = [], await X({
							state: "completed",
							completedItems: r,
							percent: 100,
							outputPath: n.at(-1) || "",
							outputPaths: n,
							completedSourceItemKeys: i,
							itemPercent: 100,
							message: e("downloadCompleted"),
							finishedAt: Date.now()
						}), z.id === t && await A(z.sourceTabId, "completed", r);
					}
				}
			}
		}
	})), i.onDisconnect.addListener(() => {
		let e = chrome.runtime.lastError?.message;
		o(async () => {
			z.id === t && R === i && ["running", "stopping"].includes(z.state) && await Z(D(e, "nativeDisconnected"));
		});
	}), i.postMessage(n);
}
async function Re(t) {
	if (["running", "stopping"].includes(z.state)) return {
		ok: !1,
		message: e("downloadAlreadyRunning")
	};
	if (!Array.isArray(t) || !t.length || t.length > 100 || t.some((e) => e?.action !== "download" || !e.url)) return {
		ok: !1,
		message: e("downloadListInvalid")
	};
	let n = [];
	for (let e of t) n.push(await L(e));
	if (["running", "stopping"].includes(z.state)) return {
		ok: !1,
		message: e("downloadAlreadyRunning")
	};
	let r = crypto.randomUUID(), i = n[0];
	z = {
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
	}, B = n, V = [];
	try {
		return await X(z), z.id === r && z.state === "running" && (await A(z.sourceTabId, "downloading"), await $(r)), {
			ok: !0,
			message: e("downloadStarted"),
			data: { task: z }
		};
	} catch (e) {
		let t = D(e.message, "nativeConnectFailed");
		return z.id === r && ["running", "stopping"].includes(z.state) && await Z(t), {
			ok: !1,
			...t
		};
	}
}
async function ze(e) {
	return Re([e]);
}
function Be(t, n) {
	chrome.runtime.sendNativeMessage(T, t, async (t) => {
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
async function Ve(e, t = null) {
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
	if (t?.type === "YT_DLP_GUI_TIMELINE_READ") return C(t.request).then((e) => r({
		ok: !0,
		data: e
	})).catch((e) => r({
		ok: !1,
		message: e.message
	})), !0;
	let i = {
		YT_DLP_GUI_BROWSER_DOWNLOAD_START: () => w.start(t),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS: () => w.status(),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STOP: () => w.stop()
	}[t?.type];
	return i ? (i().then(r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_OPEN_GALLERY" ? (Ve(t.gallery, t.autoDownload).then(r).catch((e) => r({
		ok: !1,
		message: e.message
	})), !0) : t?.type === "YT_DLP_GUI_ANALYSIS_SNAPSHOT" ? (Me(t.request).then(r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_TASK_STATUS" ? (chrome.storage.session.get("activeTask").then(async (t) => {
		z.id == null && t.activeTask?.id != null && (["running", "stopping"].includes(t.activeTask.state) ? (z = t.activeTask, await X({
			state: "failed",
			message: e("nativeDisconnected"),
			finishedAt: Date.now()
		})) : z = t.activeTask), r({
			ok: !0,
			data: { task: z }
		});
	}).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_NATIVE_REQUEST" ? t.request?.action === "cancelDownload" ? (Le().then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("downloadStopFailed")
	})), !0) : t.request?.action === "cancelAnalysis" ? (Ie(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("analysisStopFailed")
	})), !0) : [
		"analyze",
		"analyzeSelected",
		"analyzeSources",
		"analyzeIndexedSources"
	].includes(t.request?.action) ? (Fe(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("analysisStartFailed")
	})), !0) : t.request?.action === "download" ? (ze(t.request).then(r).catch((e) => {
		r({
			ok: !1,
			...D(e.message, "nativeConnectFailed")
		});
	}), !0) : t.request?.action === "downloadBatch" ? (Re(t.request.requests).then(r).catch((e) => {
		r({
			ok: !1,
			...D(e.message, "nativeConnectFailed")
		});
	}), !0) : (L(t.request).then((e) => Be(e, r)).catch(() => r({
		ok: !1,
		message: e("cookieReadFailed")
	})), !0) : !1;
});
