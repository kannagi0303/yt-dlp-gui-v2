import { n as e } from "./chunks/i18n-DEvEGLkr.js";
import { a as t, c as n, d as r, i, l as a, n as o, o as s, r as c, s as l, t as u } from "./chunks/gallery-timeline-session-Ci9Yd8-O.js";
import { C as d, S as f, b as p, c as m, f as h, h as g, n as _, o as v, r as y, s as ee, t as b, u as x, v as S, w as te } from "./chunks/native-host-BdCmNBsX.js";
import { t as ne } from "./chunks/url-matcher-Dk-q_BWh.js";
import { t as re } from "./chunks/xmp-wasm-runtime-Cu3Bde6S.js";
// src/shared/native-host-errors.js
var ie = "https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest";
function ae(e) {
	let t = String(e || "").toLowerCase();
	return t.includes("native messaging host not found") || t.includes("specified native messaging host not found") || t.includes("failed to start native messaging host");
}
// src/background/gallery-timeline-port.js
function oe(e) {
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
var se = /* @__PURE__ */ new Set([
	"analyze",
	"analyzeSelected",
	"analyzeSources",
	"analyzeIndexedSources",
	"galleryRead"
]);
async function ce(e, t) {
	if (!se.has(e.action) && (e.action !== "download" || e.backend !== "g")) return e;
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
function le(e, t) {
	ue(e, "yt-dlp-gui-dependency-tools", "dependency", [
		"checkDependencyTools",
		"installDependencyTool",
		"updateDependencyTool"
	], t), ue(e, "yt-dlp-gui-app-update", "appUpdate", ["checkAppUpdate", "stageAppUpdate"]);
}
function ue(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Set(), o, s = (e, t) => {
		try {
			e.postMessage(t);
		} catch {
			a.delete(e);
		}
	}, c = (e) => {
		for (let t of a) s(t, e);
	}, l = (e) => ({
		ok: !0,
		data: {
			event: n + "Active",
			request: e.request,
			steps: e.steps,
			progress: e.progress
		}
	});
	chrome.runtime.onConnect.addListener((u) => {
		let d = u.sender?.url?.split(/[?#]/, 1)[0];
		u.name === t && d === chrome.runtime.getURL("options.html") && (a.add(u), o && s(u, l(o)), u.onDisconnect.addListener(() => a.delete(u)), u.onMessage.addListener((t) => {
			if (!r.includes(t?.action)) return;
			if (o) {
				s(u, l(o));
				return;
			}
			let a = {
				request: {
					action: t.action,
					tool: t.tool
				},
				steps: {}
			};
			o = a, c(l(a));
			let d;
			try {
				d = chrome.runtime.connectNative(e);
				let t = (e) => {
					o === a && (o = void 0, c(e));
				};
				d.onMessage.addListener((e) => {
					if (!e.ok || e.data?.event === n + "Complete") e.ok && e.data?.event === "dependencyComplete" && i?.(e.data).catch(console.warn), t(e), d.disconnect();
					else if (e.data?.event === n + "Progress") {
						let t = e.data.progress;
						t.tool ? a.steps[t.tool] = t : a.progress = t, c(e);
					}
				}), d.onDisconnect.addListener(() => {
					t({
						ok: !1,
						message: chrome.runtime.lastError?.message
					});
				}), d.postMessage(a.request);
			} catch (e) {
				o = void 0, d?.disconnect(), c({
					ok: !1,
					message: e.message
				});
			}
		}));
	});
}
// src/background/analysis-tool-status.js
var C = Promise.resolve();
function w(e, t = !1) {
	let n = h(e);
	return !t && n.y == null && n.g == null ? Promise.resolve() : (C = C.catch(() => {}).then(async () => {
		let e = (await chrome.storage.local.get(x))[x];
		(t || e?.y !== n.y || e?.g !== n.g) && await chrome.storage.local.set({ [x]: n });
	}), C);
}
// src/shared/native-protocol.js
var de = Object.freeze({
	wireVersion: 1,
	capabilities: Object.freeze(["fields.ignore-unknown.v1", "events.ignore-unknown.v1"])
});
function fe(e) {
	return {
		...e,
		client: {
			wireVersion: de.wireVersion,
			capabilities: [...de.capabilities]
		}
	};
}
function T(e) {
	let t = e?.protocol;
	return !t || typeof t != "object" ? {
		advertised: !1,
		wireVersion: null,
		capabilities: [],
		limits: {}
	} : {
		advertised: !0,
		wireVersion: Number.isInteger(t.wireVersion) ? t.wireVersion : null,
		capabilities: Array.isArray(t.capabilities) ? t.capabilities.filter((e) => typeof e == "string") : [],
		limits: t.limits && typeof t.limits == "object" ? { ...t.limits } : {}
	};
}
function pe(e, t) {
	return Array.isArray(e?.capabilities) && e.capabilities.includes(t);
}
// src/background/browser-download-save.js
async function me(e, t) {
	let n = new Uint8Array(await e.arrayBuffer()), r = [];
	for (let e = 0; e < n.length; e += 24576) t?.throwIfAborted(), r.push(btoa(String.fromCharCode(...n.subarray(e, e + 24576))));
	return `data:${/^[\w.+-]+\/[\w.+-]+$/.test(e.type) ? e.type : "application/octet-stream"};base64,${r.join("")}`;
}
async function he(t, n, r, i) {
	r?.throwIfAborted();
	let a = await me(t, r);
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
var ge = "browserDownloadTask", _e = "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT", ve = (e) => ["running", "stopping"].includes(e?.state);
function ye({ readTimeline: s } = {}) {
	let d = { state: "idle" }, f, p, m = !1, h, g = Promise.resolve(), v = chrome.storage.session.get(ge).then(async (t) => {
		d = t[ge] || d, ve(d) && await y({
			state: "failed",
			message: e("browserJobInterrupted")
		});
	});
	async function y(e) {
		e.state && e.state !== d.state && n("browser-download.state", {
			traceId: d.traceId,
			status: e.state,
			completedItems: d.completedItems || 0
		}), d = {
			...d,
			...e,
			revision: (d.revision || 0) + 1
		};
		let t = { ...d }, r = g.catch(() => {}).then(async () => {
			await chrome.storage.session.set({ [ge]: t }), await chrome.runtime.sendMessage({
				type: _e,
				task: t
			}).catch(() => {});
		});
		g = r, await r;
	}
	async function ee() {
		return h ||= fetch(chrome.runtime.getURL("resources/gallery-xmp.wasm")).then((e) => {
			if (!e.ok) throw Error("XMP WASM unavailable");
			return e.arrayBuffer();
		}).then(re).catch((e) => {
			throw h = null, e;
		}), h;
	}
	async function b(t, n) {
		n.throwIfAborted();
		let r = t.gallery;
		if (r.timeline) {
			if (!s) throw Error("Timeline reader unavailable.");
			for (; r.timeline.hasMore;) n.throwIfAborted(), await y({ message: e("timelineReadProgress", { number: r.timeline.postStart }) }), r = u(r, await s(o(r), n));
		}
		let l = a(r);
		if (!l?.length) throw Error(e("browserDownloadNoMedia"));
		let f = 0, p = null;
		return await y({ galleryFeedback: {
			mediaCount: f,
			total: l.length
		} }), await i({
			gallery: r,
			media: l,
			selected: new Set(l.map((e, t) => t)),
			asZip: t.mode === "browser-zip",
			permissionsAlreadyGranted: !0,
			signal: n,
			session: { prepare: async (e, t) => {
				let n = await c(e, {
					...t,
					writeXmp: async (e, t) => (await ee())(e, t)
				});
				return {
					blob: new Blob([n.bytes], { type: n.mime }),
					xmp: n.xmp
				};
			} },
			save: async (e, n, r) => {
				await he(e, n, r, async (e) => {
					p = e, await y({ downloadIds: [...d.downloadIds, e] });
				}), f += t.mode === "browser-zip" ? l.length : 1, await y({ galleryFeedback: {
					mediaCount: f,
					total: l.length
				} });
			},
			progress: (e) => y({ message: e })
		}), {
			mediaCount: f,
			total: l.length,
			lastId: p
		};
	}
	async function x(t, n) {
		let r = setInterval(() => chrome.runtime.getPlatformInfo().catch(() => {}), 25e3);
		try {
			for (let r of t) {
				if (n.throwIfAborted(), !d.queuedSourceItemKeys.includes(r.key)) continue;
				let t = new AbortController();
				p = t, await y({
					currentSourceItemKey: r.key,
					title: r.gallery.title || "gallery-dl",
					galleryFeedback: { mediaCount: 0 },
					message: e("downloadPreparing")
				});
				let i;
				try {
					i = await b(r, AbortSignal.any([n, t.signal]));
				} catch (e) {
					if (n.aborted || !t.signal.aborted) throw e;
				}
				p = null, await y({
					...i ? {
						completedItems: d.completedItems + 1,
						completedSourceItemKeys: [...d.completedSourceItemKeys, r.key],
						galleryItemCompletions: _(d, d, r.key, r.gallery.timeline?.range, i)
					} : { stoppedSourceItemKeys: [...d.stoppedSourceItemKeys, r.key] },
					queuedSourceItemKeys: d.queuedSourceItemKeys.filter((e) => e !== r.key),
					currentSourceItemKey: null,
					itemStoppingKey: null,
					galleryFeedback: null
				});
			}
			n.throwIfAborted(), await y({ state: d.stoppedSourceItemKeys.length ? "stopped" : "completed" });
		} catch (t) {
			await y({
				state: n.aborted ? "stopped" : "failed",
				itemStoppingKey: null,
				message: n.aborted ? e("downloadStopped") : String(t?.message || t)
			});
		} finally {
			clearInterval(r), p = null, f = null;
		}
	}
	async function S(i) {
		if (await v, m || f || ve(d)) throw Error(e("downloadAlreadyRunning"));
		m = !0;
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
				startedAt: Date.now(),
				completedItems: 0,
				completedSourceItemKeys: [],
				stoppedSourceItemKeys: [],
				queuedSourceItemKeys: o.map((e) => e.key),
				galleryItemCompletions: d.galleryItemCompletions || {},
				galleryFeedback: null,
				downloadIds: [],
				message: e("downloadPreparing")
			}, n("browser-download.start", {
				traceId: d.traceId,
				itemCount: o.length
			});
			try {
				await y({});
			} catch (t) {
				throw f = null, d = {
					...d,
					state: "failed",
					message: e("browserJobStateFailed")
				}, t;
			}
			let s = { ...d };
			return x(o, f.signal).catch((e) => console.error("Browser download state persistence failed:", e.name)), {
				ok: !0,
				task: s
			};
		} finally {
			m = !1;
		}
	}
	async function te() {
		if (await v, f && d.state === "running") {
			let e = y({ state: "stopping" });
			f.abort(new DOMException("Download stopped", "AbortError")), await e;
		}
		return {
			ok: !0,
			task: { ...d }
		};
	}
	async function ne({ traceId: t, sourceItemKey: n, operation: r }) {
		if (await v, d.traceId !== t || d.state !== "running" || !d.queuedSourceItemKeys.includes(n)) throw Error(e("downloadItemChanged"));
		if (r === "stop" && n === d.currentSourceItemKey && p) {
			if (d.itemStoppingKey === n) return {
				ok: !0,
				task: { ...d }
			};
			let e = y({ itemStoppingKey: n });
			p.abort(new DOMException("Download stopped", "AbortError")), await e;
		} else if (r === "remove" && n !== d.currentSourceItemKey) await y({
			itemCount: d.itemCount - 1,
			queuedSourceItemKeys: d.queuedSourceItemKeys.filter((e) => e !== n)
		});
		else throw Error(e("downloadItemChanged"));
		return {
			ok: !0,
			task: { ...d }
		};
	}
	return {
		start: S,
		stop: te,
		changeItem: ne,
		status: async () => (await v, {
			ok: !0,
			task: { ...d }
		})
	};
}
// src/background/native-download-progress.js
function be(e, t, n = {}, r = 0) {
	let i = { ...n }, a = e.stream;
	if (a === "postprocess" && Number.isFinite(e.streamPercent)) return i.video = 100, i.audio = 100, i.postprocess = Math.max(0, Math.min(99, e.streamPercent)), {
		streamProgress: i,
		itemPercent: Math.max(r, 99)
	};
	if (Number.isFinite(i.postprocess)) return {
		streamProgress: i,
		itemPercent: r
	};
	if ([
		"video",
		"audio",
		"both",
		"subtitle"
	].includes(a) && Number.isFinite(e.streamPercent)) {
		let t = Math.max(0, Math.min(100, e.streamPercent)), n = a === "both" ? ["video", "audio"] : [a];
		for (let e of n) i[e] = Math.max(i[e] ?? 0, t);
	}
	let o = t.contentKind !== "audio" && !t.videoIsMuxed && t.videoFormatId && t.audioFormatId, s = Number.isFinite(i.video) || Number.isFinite(i.audio), c = t.exportKind ? i[t.exportKind] ?? r : s ? t.contentKind === "audio" ? i.audio ?? 0 : o ? ((i.video ?? 0) + (i.audio ?? 0)) / 2 : Math.max(i.video ?? 0, i.audio ?? 0) : a === "subtitle" ? r : e.percent;
	return {
		streamProgress: i,
		itemPercent: Math.max(r, Number.isFinite(c) ? Math.max(0, Math.min(99, c)) : 0)
	};
}
// src/background/gallery-timeline-reader.js
function xe(e, t) {
	let n = d(e, t.url);
	if (!n.length) return [];
	let r = f(n, t.siteName, t.url);
	return r.posts || [r];
}
function Se(t) {
	return async function(r, i, a = () => {}) {
		i?.throwIfAborted();
		let o = await t({
			action: "galleryRead",
			backend: "g",
			url: r.url,
			sourceTabId: r.sourceTabId,
			timelineRange: S(r.timelineRange),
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
				}), i?.removeEventListener("abort", _), l.disconnect(), e ? s(e) : t(r));
			}, g = (e, t) => {
				f || (f = !0, p.then(() => h(e, t), (e) => h(e)));
			}, _ = () => h(i.reason);
			i?.addEventListener("abort", _, { once: !0 }), l.onMessage.addListener((t) => {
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
							posts: xe(i.items, r),
							timelineRange: S(i.timelineRange),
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
							posts: xe(u, r),
							timelineRange: S(i.timelineRange),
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
			}), l.postMessage(o), i?.aborted && _();
		});
	};
}
// src/background/analysis-retry.js
function E(e) {
	return e.request.retryBackend === "y" ? ["yt-dlp"] : e.request.retryBackend === "g" ? ["gallery-dl"] : ["yt-dlp", "gallery-dl"];
}
function Ce(e, t, n) {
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
function we(e, t) {
	if (!e.request.retryBackend || t === "stopped") return t;
	let n = [e["yt-dlp"]?.status, e["gallery-dl"]?.status], r = n.some((e) => ["failed", "interrupted"].includes(e));
	return n.some((e) => ["found", "collection"].includes(e)) ? r ? "partial" : "completed" : r ? "failed" : n.every((e) => ["disabled", "notMatched"].includes(e)) ? "notMatched" : n.includes("notFound") ? "notFound" : n.includes("unavailable") ? "unavailable" : "notFound";
}
// src/background/tab-document-reset.js
function Te() {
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
var Ee = Se(L);
oe(Ee);
var D = ye({ readTimeline: Ee });
le(b, w);
var De = "YT_DLP_GUI_TASK_EVENT", Oe = "YT_DLP_GUI_ANALYSIS_EVENT", ke = {
	16: "/icons/app-enabled-16.png",
	32: "/icons/app-enabled-32.png"
}, Ae = {
	16: "/icons/app-disabled-16.png",
	32: "/icons/app-disabled-32.png"
}, je = {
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
function Me(e) {
	let t = Math.max(0, Math.floor(Number(e) || 0));
	return t > 99 ? "99+" : t ? String(t) : "";
}
var Ne = fetch(chrome.runtime.getURL("resources/extractor-index.json")).then((t) => {
	if (!t.ok) throw Error(e("matcherIndexLoadFailed"));
	return t.json();
}).then(ne);
Ne.catch(() => {});
function O(t, n) {
	let r = String(t || "");
	return ae(r) ? {
		code: "nativeHostUnavailable",
		message: e("nativeHostUnavailable"),
		helpUrl: ie
	} : { message: r || e(n) };
}
function k(e) {
	String(e?.message || e).includes("No tab with id") || console.error("[toolbar-state]", e);
}
async function A(t, n) {
	let r = !1, i = !1;
	try {
		let e = new URL(n);
		["http:", "https:"].includes(e.protocol) && e.hostname && (r = !0, i = (await Ne).classify(n).kind === "known");
	} catch {}
	let a = `actionState:tab:${t}`, o = (r ? await chrome.storage.session.get(a) : {})[a], s = typeof o == "string" ? o : o?.operation, c = je[s], l = s === "analyzed" || s === "completed" ? Me(o?.count) : c?.badge || "";
	await chrome.action.setIcon({
		tabId: t,
		path: i ? ke : Ae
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
async function j(e, t, n = 0) {
	if (!Number.isInteger(e)) return;
	let r = `actionState:tab:${e}`;
	t ? await chrome.storage.session.set({ [r]: {
		operation: t,
		count: n
	} }) : await chrome.storage.session.remove(r);
	try {
		await A(e, (await chrome.tabs.get(e)).url);
	} catch (e) {
		k(e);
	}
}
function Pe(e) {
	return [
		"analysis",
		"choices",
		"selection",
		"galleryModes",
		"galleryRanges",
		"removedVideoItems",
		"popupRoute"
	].map((t) => `${t}:tab:${e}:`);
}
async function Fe() {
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
	for (let n of /* @__PURE__ */ new Set([...W.keys(), ...K.keys()])) !M(n, e) || t !== null && N(n, t) || (q.add(n), W.delete(n));
	for (let [r, i] of G) !M(r, e) || t !== null && N(r, t) || (q.add(r), W.delete(r), G.delete(r), n.add(i));
	for (let e of n) {
		try {
			e.postMessage({ action: "cancelAnalysis" });
		} catch {}
		try {
			e.disconnect();
		} catch {}
	}
}
async function Ie(e, t = null) {
	await Promise.all([...K].filter(([n]) => M(n, e) && (t === null || !N(n, t))).map(([, e]) => e.catch(() => {})));
}
async function Le(e) {
	P(e), await Ie(e);
	let t = Pe(e), n = await chrome.storage.session.get(null), r = Object.keys(n).filter((n) => n === `actionState:tab:${e}` || t.some((e) => n.startsWith(e)));
	r.length && await chrome.storage.session.remove(r);
}
async function Re(e, t) {
	P(e, t), await Ie(e, t);
	let n = Pe(e), r = await chrome.storage.session.get(null), i = Object.keys(r).filter((e) => n.some((t) => e.startsWith(t)) && !N(e, t));
	i.length && await chrome.storage.session.remove([...i, `actionState:tab:${e}`]);
}
async function F() {
	let [e] = await chrome.tabs.query({
		active: !0,
		currentWindow: !0
	});
	e?.id != null && await A(e.id, e.url);
}
var I = Te();
chrome.tabs.onUpdated.addListener((e, t, r) => {
	let i = !!t.url, a = t.status === "loading", o = null;
	if (a || i) {
		let r = a ? null : te(t.url);
		P(e, r), o = I.reset(e, () => a ? Le(e) : Re(e, r)), a && n("analysis.page-reset", { phase: "reload" });
	}
	(async () => {
		o && await o, (a || t.url || t.status === "complete") && await A(e, t.url || r.url);
	})().catch(k);
}), chrome.tabs.onRemoved.addListener((e) => {
	P(e), I.reset(e, () => Le(e)).catch(k);
}), chrome.tabs.onActivated.addListener(({ tabId: e }) => {
	chrome.tabs.get(e).then((t) => A(e, t.url)).catch(k);
}), chrome.windows?.onFocusChanged?.addListener(() => F().catch(k)), chrome.runtime.onInstalled.addListener(() => {
	Fe().catch(k), F().catch(k);
}), chrome.runtime.onStartup.addListener(() => F().catch(k)), F().catch(k);
async function L(e) {
	let t = e.traceId || l();
	n("cookies.start", { traceId: t });
	try {
		let r = await ze(await ce({
			...e,
			traceId: t
		}, Ne));
		return n("cookies.resolved", {
			traceId: t,
			cookieCount: r.browserCookies?.length || 0
		}), r;
	} catch (e) {
		throw n("cookies.failed", { traceId: t }), e;
	}
}
async function ze(t) {
	if (t = fe(t), ![
		"analyze",
		"analyzeSelected",
		"analyzeSources",
		"analyzeIndexedSources",
		"galleryRead",
		"download",
		"exportTrack",
		"saveBrowserCookies"
	].includes(t?.action)) return t;
	let n = Number.isInteger(t.sourceTabId) ? t.sourceTabId : null, [r] = n == null ? await chrome.tabs.query({
		active: !0,
		currentWindow: !0
	}) : [null], i = n ?? r?.id;
	if (!Number.isInteger(i)) throw Error(e("sourceTabMissing"));
	let a = r || await chrome.tabs.get(i), o = Date.now(), s = (await chrome.cookies.getAllCookieStores()).find((e) => e.tabIds.includes(i));
	if (!s) throw Error(e("cookieReadFailed"));
	let c = await g(t.url), l = [await chrome.cookies.getAll({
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
var R = null, z = { state: "idle" }, B = null, V = null, H = [], U = [], W = /* @__PURE__ */ new Map(), G = /* @__PURE__ */ new Map();
function Be(t) {
	let n = p(t);
	if (!n) throw Error(e("sourceTabMissing"));
	return n.unified;
}
var K = /* @__PURE__ */ new Map(), q = /* @__PURE__ */ new Set();
async function J(e, t) {
	let n = structuredClone(t), r = (K.get(e) || Promise.resolve()).catch(() => {}).then(async () => {
		q.has(e) || (await chrome.storage.session.set({ [e]: n }), q.has(e) || chrome.runtime.sendMessage({
			type: Oe,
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
function Ve(e = "pending") {
	return {
		status: e,
		info: {},
		items: []
	};
}
function He(e, t) {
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
		"yt-dlp": Ve([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("y") ? "disabled" : "pending"),
		"gallery-dl": Ve([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("g") ? "disabled" : "pending")
	};
}
function Ue(e) {
	return e === "y" ? "yt-dlp" : e === "g" ? "gallery-dl" : null;
}
function Y(e) {
	return (e["yt-dlp"]?.items?.length || 0) + d(e["gallery-dl"]?.items, e.request.url).length;
}
function We(e) {
	return e.request.status === "analyzing" ? "analyzing" : Y(e) ? "analyzed" : ["failed", "partial"].includes(e.request.status) ? "failed" : null;
}
async function Ge(e) {
	await I.wait(e.sourceTabId);
	let t = I.revision(e.sourceTabId), r = Be(e), i = (await chrome.storage.session.get(r))[r];
	if (!I.isCurrent(e.sourceTabId, t)) return {
		ok: !0,
		data: null
	};
	let a = W.get(r), o = a || i || null;
	if (n("analysis.cache", {
		traceId: o?.data?.request?.traceId,
		status: a ? "running" : i ? "hit" : "miss",
		phase: o ? pe(o.data?.request?.host, "analysis.no-media.v1") ? "classified" : "legacy" : void 0
	}), !a && o?.data?.request?.schemaVersion !== 22) return {
		ok: !0,
		data: null
	};
	if (!a && o?.ok && o.data?.request?.status === "analyzing") {
		let n = structuredClone(o);
		n.data.request.status = "interrupted", n.data.request.updatedAt = Math.max(Date.now(), Number(n.data.request.updatedAt || 0) + 1);
		for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(n.data[e]?.status) && (n.data[e].status = "interrupted");
		return await J(r, n), I.isCurrent(e.sourceTabId, t) ? {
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
function Ke(e) {
	if (["found", "notFound"].includes(e.status)) for (let t of e.items) t?.analysisProbeComplete === !1 && (t.analysisProbeComplete = !0);
}
function qe(t, r) {
	let i = r?.data || {};
	if (r?.ok && !t.request.routed && i.event !== "plan") {
		t.request.status = "failed", t.request.message = e("nativeAnalysisUpgradeRequired");
		for (let e of E(t)) t[e].status !== "disabled" && (t[e].status = "failed", t[e].info.message = t.request.message);
		return t.request.status = we(t, t.request.status), !0;
	}
	if (!r?.ok) {
		t.request.status = "failed", t.request.message = !t.request.routed && /action is not supported/i.test(r?.message || "") ? e("nativeAnalysisUpgradeRequired") : r?.message || e("nativeAnalysisFailed");
		for (let e of E(t)) ["pending", "analyzing"].includes(t[e].status) && (t[e].status = "failed", t[e].info.message = t.request.message);
		return t.request.status = we(t, t.request.status), !0;
	}
	if (i.event === "plan" && i.result) {
		w(i.result.request?.toolAvailability).catch(k), t.request = {
			...t.request,
			...i.result.request,
			routed: !0
		};
		for (let e of E(t)) t[e].status = i.result[e]?.status || "notMatched", t[e].info = { ...i.result[e]?.info || {} };
		return i.protocol && (t.request.host = T({ protocol: i.protocol })), n("analysis.host", {
			traceId: t.request.traceId,
			status: pe(t.request.host, "analysis.no-media.v1") ? "classified" : "legacy"
		}), !1;
	}
	let a = Ue(i.backend);
	if (a && t[a] && E(t).includes(a)) {
		let e = t[a];
		i.event === "item" && i.item ? (e.items[i.index ?? e.items.length] = i.item, e.status = "analyzing") : i.event === "backendResult" && i.result ? (e.status = i.result.status || "failed", n("analysis.backend-outcome", {
			traceId: t.request.traceId,
			backend: i.backend,
			status: e.status,
			phase: i.result.info?.reason
		}), e.info = {
			...e.info,
			...i.result.info || {}
		}, a === "gallery-dl" && Ke(e)) : (i.event === "phase" || i.event === "started") && (e.status = "analyzing", e.info = {
			...e.info,
			...i
		}, i.protocol && (t.request.host = T(i))), i.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: i.outputDirectory }).catch(k);
	}
	if (i.event === "result" && i.result) {
		t.request = {
			...t.request,
			...i.result.request
		};
		for (let e of E(t)) {
			let n = i.result[e] || {};
			t[e] = {
				...t[e],
				status: n.status || "failed",
				info: {
					...t[e].info,
					...n.info || {}
				},
				items: t[e].items
			}, e === "gallery-dl" && Ke(t[e]), t[e].info.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: t[e].info.outputDirectory }).catch(k);
		}
		return t.request.status = we(t, t.request.status), !0;
	}
	return !1;
}
async function Je(t) {
	await I.wait(t.sourceTabId);
	let r = I.revision(t.sourceTabId), i = () => {
		if (!I.isCurrent(t.sourceTabId, r)) throw Error(e("analysisStoppedStatus"));
	}, a = Be(t), o = W.get(a);
	if (o) return {
		ok: !0,
		message: e("analysisAlreadyRunning"),
		data: structuredClone(o)
	};
	let s = (await chrome.storage.session.get(a))[a];
	if (i(), t.retryBackend && s?.ok && s.data?.request?.schemaVersion === 22) {
		let e = Ue(t.retryBackend);
		if (e && (!["failed", "interrupted"].includes(s.data[e]?.status) || t.retryStartedAt != null && t.retryStartedAt !== s.data.request.startedAt)) return {
			ok: !0,
			data: structuredClone(s)
		};
	}
	let c = Math.max(Date.now(), Number(s?.data?.request?.startedAt || 0) + 1), l = {
		ok: !0,
		message: e("analysisStarted"),
		data: Ce(t, s, c) || He(t, c)
	}, { backend: u, backends: d, retryBackend: f, retryStartedAt: p, ...m } = t, h = await L(m);
	i();
	let g = W.get(a);
	if (g) return {
		ok: !0,
		message: e("analysisAlreadyRunning"),
		data: structuredClone(g)
	};
	n("analysis.start", {
		traceId: h.traceId,
		backend: t.retryBackend
	}), l.data.request.traceId = h.traceId, q.delete(a), W.set(a, l);
	let _ = () => {
		if (i(), W.get(a) !== l) throw Error(e("analysisStoppedStatus"));
	}, v, y = async (e) => {
		if (W.get(a) === l) {
			l.data.request.status = "interrupted", l.data.request.updatedAt = Math.max(Date.now(), l.data.request.updatedAt + 1), l.data.request.message = e.message, l.helpUrl = e.helpUrl;
			for (let t of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(l.data[t].status) && (l.data[t].status = "interrupted", l.data[t].info.message = e.message);
			if (W.delete(a), G.delete(a), v) try {
				v.disconnect();
			} catch {}
			await J(a, l), !W.has(a) && I.isCurrent(t.sourceTabId, r) && await j(t.sourceTabId, We(l.data), Y(l.data));
		}
	};
	try {
		await J(a, l), _(), await j(t.sourceTabId, "analyzing"), _(), v = chrome.runtime.connectNative(b), G.set(a, v);
		let i = Promise.resolve();
		return v.onMessage.addListener((e) => (i = i.then(async () => {
			if (W.get(a) !== l) return;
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
			let o = qe(l.data, e);
			l.data.request.updatedAt = Math.max(Date.now(), l.data.request.updatedAt + 1), o && (n("analysis.finish", {
				traceId: h.traceId,
				elapsedMs: Date.now() - c,
				status: l.data.request.status,
				itemCount: Y(l.data)
			}), l.data.request.cachedAt = Date.now(), W.delete(a), G.delete(a)), await J(a, l), I.isCurrent(t.sourceTabId, r) && (W.get(a) === l || o && !W.has(a)) && await j(t.sourceTabId, We(l.data), Y(l.data)), o && !e?.ok && v.disconnect();
		}).catch(async (e) => {
			console.error("[analysis-frame]", e), await y(O(e.message, "analysisDisconnected")).catch(k);
		}), i)), v.onDisconnect.addListener(async () => {
			let e = chrome.runtime.lastError?.message;
			if (await i, W.get(a) !== l) return;
			let t = O(e, "analysisDisconnected");
			n("analysis.disconnect", {
				traceId: h.traceId,
				elapsedMs: Math.max(0, Date.now() - c)
			}), await y(t).catch(k);
		}), v.postMessage(h), {
			ok: !0,
			message: e("analysisStarted"),
			data: structuredClone(l)
		};
	} catch (e) {
		throw await y(O(e.message, "analysisStartFailed")).catch(k), e;
	}
}
async function Ye(t) {
	let n = Be(t), r = G.get(n), i = W.get(n);
	if (!i) return {
		ok: !1,
		message: e("analysisNotRunning")
	};
	i.data.request.status = "stopped", i.data.request.updatedAt = Math.max(Date.now(), i.data.request.updatedAt + 1);
	for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(i.data[e].status) && (i.data[e].status = "stopped");
	if (W.delete(n), G.delete(n), r) try {
		r.postMessage({ action: "cancelAnalysis" });
	} catch {
		try {
			r.disconnect();
		} catch {}
	}
	return await J(n, i), W.has(n) || await j(t.sourceTabId, We(i.data), Y(i.data)), {
		ok: !0,
		message: e("analysisStoppedStatus"),
		data: structuredClone(i)
	};
}
function Xe(e) {
	return V = e, B ||= Promise.resolve().then(async () => {
		for (; V;) {
			let e = V;
			V = null;
			try {
				await chrome.storage.session.set({ activeTask: e });
			} catch (t) {
				n("download.snapshot", {
					traceId: e.traceId,
					status: "write-failed"
				}), k(t);
			}
		}
		B = null;
	}), B;
}
function X(e) {
	e.state && e.state !== z.state && n("download.state", {
		traceId: z.traceId,
		status: e.state
	});
	let t = z = {
		...z,
		...e,
		revision: (z.revision || 0) + 1
	};
	return chrome.runtime.sendMessage({
		type: De,
		task: t
	}).catch(() => {}), Xe(t);
}
async function Z(e) {
	let t = typeof e == "string" ? { message: e } : e, { id: n, sourceTabId: r } = z, i = R, a = [...U];
	if (R = null, H = [], U = [], i) try {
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
	}), z.id === n && await j(r, "failed");
}
async function Ze(t, n = !1) {
	if (z.id !== t || !["running", "stopping"].includes(z.state)) return;
	R = null, H = [];
	let r = [...U];
	U = [], await X({
		state: "stopped",
		dialogDismissed: n,
		outputPath: r.at(-1) || "",
		outputPaths: r,
		message: e("downloadStopped"),
		finishedAt: Date.now()
	}), z.id === t && await j(z.sourceTabId, "analyzed", z.itemCount);
}
async function Qe() {
	if (!["running", "stopping"].includes(z.state)) return {
		ok: !1,
		message: e("downloadNotRunning")
	};
	if (z.state === "running") {
		let t = z.id;
		H = [];
		let n = !!z.itemStoppingKey, r = X({
			state: "stopping",
			message: e("downloadStopping")
		}).catch(k);
		if (R) {
			let t = R;
			try {
				n || t.postMessage({ action: "cancelDownload" });
			} catch {
				await Z(e("nativeDownloadFailed"));
			}
		} else await Ze(t);
		await r;
	}
	return {
		ok: !0,
		message: e("downloadStopping"),
		data: { task: z }
	};
}
async function $e(t) {
	let n = t.sourceItemKey;
	if (z.id !== t.taskId || z.state !== "running" || typeof n != "string" || !z.queuedSourceItemKeys?.includes(n)) return {
		ok: !1,
		message: e("downloadItemChanged")
	};
	if (t.operation === "stop" && n === z.currentSourceItemKey) {
		if (z.itemStoppingKey === n) return {
			ok: !0,
			data: { task: z }
		};
		let t = X({ itemStoppingKey: n });
		if (R) try {
			R.postMessage({ action: "cancelDownload" });
		} catch {
			await Z(e("nativeDownloadFailed"));
		}
		await t;
	} else if (t.operation === "remove" && n !== z.currentSourceItemKey) {
		let t = H.findIndex((e) => e.sourceItemKey === n);
		if (t < 0) return {
			ok: !1,
			message: e("downloadItemChanged")
		};
		H.splice(t, 1);
		let r = z.itemCount - 1;
		await X({
			itemCount: r,
			queuedSourceItemKeys: z.queuedSourceItemKeys.filter((e) => e !== n),
			percent: et(z.completedItems, z.stoppedItems, z.itemPercent, r)
		});
	} else return {
		ok: !1,
		message: e("downloadItemChanged")
	};
	return {
		ok: !0,
		data: { task: z }
	};
}
function et(e, t, n, r) {
	return Math.min(100, (e + (t || 0) + (n || 0) / 100) / Math.max(1, r) * 100);
}
async function Q(t, n = {}) {
	if (z.id !== t || !["running", "stopping"].includes(z.state)) return;
	R = null;
	let r = [...U];
	U = [];
	let i = !!(n.stoppedItems ?? z.stoppedItems);
	await X({
		...n,
		state: i ? "stopped" : "completed",
		percent: i ? n.percent ?? z.percent : 100,
		outputPath: r.at(-1) || "",
		outputPaths: r,
		itemPercent: i ? 0 : 100,
		currentSourceItemKey: null,
		currentSourceItemIndex: null,
		itemStoppingKey: null,
		queuedSourceItemKeys: [],
		message: e(i ? "downloadStopped" : "downloadCompleted"),
		finishedAt: Date.now()
	}), z.id === t && await j(z.sourceTabId, i ? "analyzed" : "completed", i ? z.itemCount : z.completedItems);
}
function tt(e, t) {
	let r = ee(z, e, t);
	return e.action === "download" && e.backend !== "g" && !e.exportKind && n("download.item-commit", {
		traceId: e.traceId,
		status: r === z.normalItemCompletions ? "missing-record" : "recorded"
	}), r;
}
function nt(e, t) {
	return e.backend !== "g" || t.event !== "complete" || typeof t.galleryFolder != "string" ? z.galleryItemCompletions : _(z, e, e.sourceItemKey, e.timelineRange, {
		mediaCount: Number.isInteger(t.galleryMediaCount) ? t.galleryMediaCount : null,
		folder: t.galleryFolder,
		date: z.galleryFeedback?.date || ""
	});
}
async function rt(e, t, n, r = !1) {
	if (z.id !== e || z.state !== "running") return;
	R = null;
	let i = t.sourceItemKey;
	!r && n.outputPath && U.push(n.outputPath);
	let a = z.completedItems + +!r, o = (z.stoppedItems || 0) + +!!r, s = {
		completedItems: a,
		stoppedItems: o,
		normalItemCompletions: r ? z.normalItemCompletions : tt(t, n),
		galleryItemCompletions: r ? z.galleryItemCompletions : nt(t, n),
		completedSourceItemKeys: !r && i && !t.exportKind ? [...z.completedSourceItemKeys, i] : z.completedSourceItemKeys,
		stoppedSourceItemKeys: r && i && !n.dialogDismissed ? [...z.stoppedSourceItemKeys || [], i] : z.stoppedSourceItemKeys || [],
		queuedSourceItemKeys: z.queuedSourceItemKeys.filter((e) => e !== i),
		percent: et(a, o, 0, z.itemCount),
		outputPaths: [...U],
		itemStoppingKey: null,
		itemPercent: 0,
		streamProgress: {},
		currentSourceItemKey: null,
		currentSourceItemIndex: null,
		dialogDismissed: !!n.dialogDismissed
	};
	if (!H.length) await Q(e, s);
	else if (await X(s), z.id === e && z.state === "running") try {
		await it(e);
	} catch (t) {
		z.id === e && ["running", "stopping"].includes(z.state) && await Z(O(t.message, "nativeConnectFailed"));
	}
}
async function it(t) {
	if (z.id !== t || z.state !== "running") return;
	let r = H.shift();
	if (!r) {
		await Q(t);
		return;
	}
	let i = z.itemCount - H.length;
	if (await X({
		title: r.title || r.url,
		traceId: r.traceId,
		url: r.url,
		itemIndex: i,
		currentSourceItemIndex: r.sourceItemIndex,
		currentSourceItemKey: r.sourceItemKey,
		exportKind: r.exportKind || "",
		downloaded: "",
		total: "",
		speed: "",
		eta: "",
		itemPercent: 0,
		streamProgress: {},
		galleryFeedback: null,
		message: e("downloadPreparing")
	}), z.id !== t || z.state !== "running") return;
	if (r.sourceItemKey && z.itemStoppingKey === r.sourceItemKey) {
		await rt(t, r, {}, !0);
		return;
	}
	let a = chrome.runtime.connectNative(b);
	R = a;
	let o = Promise.resolve(), s = (i) => {
		o = o.then(i).catch(async (i) => {
			n("download.frame-handler", {
				traceId: r.traceId,
				status: "failed"
			}), z.id === t && (R === a || R === null) && ["running", "stopping"].includes(z.state) && await Z(String(i?.message || i || e("nativeDownloadFailed"))).catch(k);
		});
	}, c = !1;
	a.onMessage.addListener((i) => {
		if (z.id !== t || R !== a) return;
		let o = i?.data?.event;
		(!i?.ok || o === "started" || o === "complete" || o === "stopped" || o === "progress" && !c) && n("download.frame", {
			traceId: r.traceId,
			status: i?.ok ? o : "failed"
		}), o === "progress" && (c = !0), s(async () => {
			if (z.id !== t || R !== a) return;
			if (!i?.ok) {
				await Z(i?.message || e("nativeDownloadFailed"));
				return;
			}
			let n = i.data || {}, o = T(n);
			if (o.advertised && X({ host: o }), z.id === t && R === a) {
				if (n.event === "stopped") z.state === "running" && z.itemStoppingKey === r.sourceItemKey ? await rt(t, r, n, !0) : await Ze(t, !!n.dialogDismissed);
				else if (z.state === "stopping") {
					if (n.event !== "complete") return;
					R = null, n.outputPath && U.push(n.outputPath);
					let e = z.completedItems + 1, i = {
						completedItems: e,
						normalItemCompletions: tt(r, n),
						galleryItemCompletions: nt(r, n),
						completedSourceItemKeys: r.sourceItemKey && !r.exportKind ? [...z.completedSourceItemKeys, r.sourceItemKey] : z.completedSourceItemKeys
					};
					e === z.itemCount ? await Q(t, i) : (await X(i), await Ze(t));
				} else if (n.event === "progress") {
					if (z.itemStoppingKey) return;
					if (r.backend === "g" && Number.isInteger(n.galleryMediaCount) && n.galleryMediaCount >= 0) {
						X({ galleryFeedback: {
							mediaCount: n.galleryMediaCount,
							date: n.galleryDate || ""
						} });
						return;
					}
					let { itemPercent: t, streamProgress: i } = be(n, r, z.streamProgress, z.itemPercent);
					X({
						state: "running",
						percent: et(z.completedItems, z.stoppedItems, t, z.itemCount),
						itemPercent: t,
						streamProgress: i,
						downloaded: n.downloaded || "",
						total: n.total || "",
						speed: n.speed || "",
						eta: n.eta || "",
						message: e("downloading")
					});
				} else n.event === "complete" && await rt(t, r, n);
			}
		});
	}), a.onDisconnect.addListener(() => {
		let e = chrome.runtime.lastError?.message;
		n("download.disconnect", {
			traceId: r.traceId,
			status: e ? "error" : "closed"
		}), s(async () => {
			z.id === t && R === a && ["running", "stopping"].includes(z.state) && await Z(O(e, "nativeDisconnected"));
		});
	}), a.postMessage(r);
}
async function $() {
	if (z.id != null) return;
	let t = (await chrome.storage.session.get("activeTask")).activeTask;
	z.id == null && t?.id && (z = t, ["running", "stopping"].includes(t.state) && await X({
		state: "failed",
		message: e("nativeDisconnected"),
		finishedAt: Date.now()
	}));
}
async function at(t) {
	if (await $(), ["running", "stopping"].includes(z.state)) return {
		ok: !1,
		message: e("downloadAlreadyRunning")
	};
	if (!Array.isArray(t) || !t.length || t.length > 100 || t.some((e) => !["download", "exportTrack"].includes(e?.action) || !e.url) || t.some((e) => e.action === "exportTrack") && (t.length !== 1 || ![
		"video",
		"audio",
		"subtitle"
	].includes(t[0].exportKind))) return {
		ok: !1,
		message: e("downloadListInvalid")
	};
	let n = [];
	for (let e of t) n.push(await L(e));
	if (["running", "stopping"].includes(z.state)) return {
		ok: !1,
		message: e("downloadAlreadyRunning")
	};
	let r = crypto.randomUUID(), i = n[0], a = v(z, n);
	z = {
		id: r,
		state: "running",
		exportKind: i.exportKind || "",
		normalItemCompletions: a,
		title: i.title || i.url,
		url: i.url,
		sourcePageUrl: i.sourcePageUrl || i.url,
		sourceTabId: i.sourceTabId,
		sourceAnalysisStartedAt: i.sourceAnalysisStartedAt,
		itemCount: n.length,
		itemIndex: 1,
		completedItems: 0,
		stoppedItems: 0,
		stoppedSourceItemKeys: [],
		itemStoppingKey: null,
		completedSourceItemKeys: [],
		galleryItemCompletions: z.galleryItemCompletions || {},
		queuedSourceItemKeys: n.map((e) => e.sourceItemKey).filter(Boolean),
		currentSourceItemIndex: i.sourceItemIndex,
		currentSourceItemKey: i.sourceItemKey,
		itemPercent: 0,
		streamProgress: {},
		galleryFeedback: null,
		percent: 0,
		downloaded: "",
		total: "",
		speed: "",
		eta: "",
		message: e("downloadPreparing"),
		startedAt: Date.now()
	}, H = n, U = [];
	try {
		return await X(z), z.id === r && z.state === "running" && (await j(z.sourceTabId, "downloading"), await it(r)), {
			ok: !0,
			message: e("downloadStarted"),
			data: { task: z }
		};
	} catch (e) {
		let t = O(e.message, "nativeConnectFailed");
		return z.id === r && ["running", "stopping"].includes(z.state) && await Z(t), {
			ok: !1,
			...t
		};
	}
}
async function ot(e) {
	return at([e]);
}
async function st(t, n, r) {
	if (n.id !== chrome.runtime.id || n.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL("popup.html") || ![
		"prepare",
		"file",
		"folder"
	].includes(t.operation)) return r({
		ok: !1,
		message: e("downloadItemChanged")
	});
	await $();
	let i = typeof t.sourceItemKey == "string" && t.sourceItemKey.startsWith("g:") ? t.operation === "folder" ? y(z, t.taskId, t.sourceItemKey) : null : m(z, t.taskId, t.sourceItemKey);
	if (!i) return r({
		ok: !1,
		message: e("downloadItemChanged")
	});
	ct(fe({
		action: "outputFileAction",
		operation: t.operation,
		outputPath: i
	}), r);
}
function ct(t, n) {
	chrome.runtime.sendNativeMessage(b, t, async (r) => {
		if (chrome.runtime.lastError) t.action === "status" && w(null, !0).catch(k), n({
			ok: !1,
			message: chrome.runtime.lastError.message
		});
		else try {
			r?.ok && [
				"status",
				"getSharedSettings",
				"updateSharedSettings",
				"selectDependencyToolPath"
			].includes(t.action) ? await w(r.data, t.action === "status").catch(k) : t.action === "status" && w(null, !0).catch(k);
			let i = r?.data?.outputDirectory || r?.data?.directory;
			i && await chrome.storage.local.set({ v2DownloadDirectory: i }), n(r || {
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
async function lt(e, t = null) {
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
	if (t?.type === "YT_DLP_GUI_TOOL_STATUS" && n?.url?.split(/[?#]/, 1)[0] === chrome.runtime.getURL("options.html")) return w(t.data).then(() => r({ ok: !0 })).catch((e) => r({
		ok: !1,
		message: e.message
	})), !0;
	if (t?.type === "GET_OPERATION_DIAGNOSTICS") return s().then((e) => r({
		ok: !0,
		data: e
	})).catch(() => r({
		ok: !1,
		message: "Diagnostic journal unavailable."
	})), !0;
	if (t?.type === "YT_DLP_GUI_TIMELINE_READ") return Ee(t.request).then((e) => r({
		ok: !0,
		data: e
	})).catch((e) => r({
		ok: !1,
		message: e.message
	})), !0;
	let i = {
		YT_DLP_GUI_BROWSER_DOWNLOAD_START: () => D.start(t),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS: () => D.status(),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STOP: () => D.stop(),
		YT_DLP_GUI_BROWSER_DOWNLOAD_ITEM: () => D.changeItem(t)
	}[t?.type];
	return i ? (i().then(r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_OPEN_GALLERY" ? (lt(t.gallery, t.autoDownload).then(r).catch((e) => r({
		ok: !1,
		message: e.message
	})), !0) : t?.type === "YT_DLP_GUI_ANALYSIS_SNAPSHOT" ? (Ge(t.request).then(r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_TASK_STATUS" ? ($().then(() => {
		r({
			ok: !0,
			data: { task: z }
		});
	}).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_NATIVE_REQUEST" ? t.request?.action === "itemOutputAction" ? (st(t.request, n, r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t.request?.action === "outputFileAction" ? (r({
		ok: !1,
		message: e("downloadItemChanged")
	}), !1) : t.request?.action === "changeDownloadItem" ? ($e(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("downloadStopFailed")
	})), !0) : t.request?.action === "cancelDownload" ? (Qe().then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("downloadStopFailed")
	})), !0) : t.request?.action === "cancelAnalysis" ? (Ye(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("analysisStopFailed")
	})), !0) : [
		"analyze",
		"analyzeSelected",
		"analyzeSources",
		"analyzeIndexedSources"
	].includes(t.request?.action) ? (Je(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("analysisStartFailed")
	})), !0) : ["download", "exportTrack"].includes(t.request?.action) ? (ot(t.request).then(r).catch((e) => {
		r({
			ok: !1,
			...O(e.message, "nativeConnectFailed")
		});
	}), !0) : t.request?.action === "downloadBatch" ? (at(t.request.requests).then(r).catch((e) => {
		r({
			ok: !1,
			...O(e.message, "nativeConnectFailed")
		});
	}), !0) : (L(t.request).then((e) => ct(e, r)).catch(() => r({
		ok: !1,
		message: e("cookieReadFailed")
	})), !0) : !1;
});
