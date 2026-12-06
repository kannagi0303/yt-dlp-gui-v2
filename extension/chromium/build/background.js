import { n as e } from "./chunks/i18n-CED-VmuF.js";
import { a as t, c as n, d as r, i, l as a, n as o, o as s, r as c, s as l, t as u } from "./chunks/gallery-timeline-session-CFr6mqoG.js";
import { _ as d, a as f, b as p, c as m, d as h, f as g, h as _, n as v, o as y, s as ee, t as te, u as b, x as ne, y as re } from "./chunks/gallery-item-completion-C-LJoB8l.js";
import { t as ie } from "./chunks/url-matcher-MkA1zmsH.js";
import { t as ae } from "./chunks/xmp-wasm-runtime-Cu3Bde6S.js";
import { a as oe, n as se, o as ce, s as le, t as x } from "./chunks/native-host-Dq6s0qJ0.js";
// src/shared/native-host-errors.js
var ue = "https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest";
function de(e) {
	let t = String(e || "").toLowerCase();
	return t.includes("native messaging host not found") || t.includes("specified native messaging host not found") || t.includes("failed to start native messaging host");
}
// src/background/gallery-timeline-port.js
function fe(e) {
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
var pe = /* @__PURE__ */ new Set([
	"analyze",
	"analyzeSelected",
	"analyzeSources",
	"analyzeIndexedSources",
	"galleryRead"
]);
async function me(e, t) {
	if (!pe.has(e.action) && (e.action !== "download" || e.backend !== "g")) return e;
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
function he(e, t) {
	ge(e, "yt-dlp-gui-dependency-tools", "dependency", [
		"checkDependencyTools",
		"installDependencyTool",
		"updateDependencyTool"
	], t), ge(e, "yt-dlp-gui-app-update", "appUpdate", ["checkAppUpdate", "stageAppUpdate"]);
}
function ge(e, t, n, r, i) {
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
var _e = Promise.resolve();
function S(e, t = !1) {
	let n = h(e);
	return !t && n.y == null && n.g == null ? Promise.resolve() : (_e = _e.catch(() => {}).then(async () => {
		let e = (await chrome.storage.local.get(b))[b];
		(t || e?.y !== n.y || e?.g !== n.g) && await chrome.storage.local.set({ [b]: n });
	}), _e);
}
// src/shared/native-protocol.js
var ve = Object.freeze({
	wireVersion: 1,
	capabilities: Object.freeze(["fields.ignore-unknown.v1", "events.ignore-unknown.v1"])
});
function ye(e) {
	return {
		...e,
		client: {
			wireVersion: ve.wireVersion,
			capabilities: [...ve.capabilities]
		}
	};
}
function be(e) {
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
function xe(e, t) {
	return Array.isArray(e?.capabilities) && e.capabilities.includes(t);
}
// src/background/browser-download-save.js
async function Se(e, t) {
	let n = new Uint8Array(await e.arrayBuffer()), r = [];
	for (let e = 0; e < n.length; e += 24576) t?.throwIfAborted(), r.push(btoa(String.fromCharCode(...n.subarray(e, e + 24576))));
	return `data:${/^[\w.+-]+\/[\w.+-]+$/.test(e.type) ? e.type : "application/octet-stream"};base64,${r.join("")}`;
}
async function Ce(t, n, r, i) {
	r?.throwIfAborted();
	let a = await Se(t, r);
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
var we = "browserDownloadTask", Te = "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT", Ee = (e) => ["running", "stopping"].includes(e?.state);
function De({ readTimeline: s } = {}) {
	let d = { state: "idle" }, p, m, h = !1, g, _ = !1, v, y = chrome.storage.session.get(we).then((t) => {
		d = t[we] || d, Ee(d) && b({
			state: "failed",
			message: e("browserJobInterrupted")
		});
	});
	async function ee() {
		for (_ = !0; v;) {
			let { snapshot: e, resolve: t, reject: r } = v;
			v = null;
			try {
				await chrome.storage.session.set({ [we]: e }), t?.();
			} catch (t) {
				n("browser-download.snapshot", {
					traceId: e.traceId,
					status: "write-failed"
				}), r?.(t);
			}
		}
		_ = !1;
	}
	function b(e, t = !1) {
		e.state && e.state !== d.state && n("browser-download.state", {
			traceId: d.traceId,
			status: e.state,
			completedItems: d.completedItems || 0
		}), d = {
			...d,
			...e,
			revision: (d.revision || 0) + 1
		};
		let r = d;
		t || chrome.runtime.sendMessage({
			type: Te,
			task: r
		}).catch(() => {});
		let i = {
			...v,
			snapshot: r
		}, a = t ? new Promise((e, t) => Object.assign(i, {
			resolve: e,
			reject: t
		})) : void 0;
		return v = i, _ || ee(), a;
	}
	async function ne() {
		return g ||= fetch(chrome.runtime.getURL("resources/gallery-xmp.wasm")).then((e) => {
			if (!e.ok) throw Error("XMP WASM unavailable");
			return e.arrayBuffer();
		}).then(ae).catch((e) => {
			throw g = null, e;
		}), g;
	}
	async function re(t, n) {
		n.throwIfAborted();
		let r = t.gallery;
		if (r.timeline) {
			if (!s) throw Error("Timeline reader unavailable.");
			for (; r.timeline.hasMore;) n.throwIfAborted(), b({ message: e("timelineReadProgress", { number: r.timeline.postStart }) }), r = u(r, await s(o(r), n));
		}
		let l = a(r);
		if (!l?.length) throw Error(e("browserDownloadNoMedia"));
		let f = 0, p = 0, m = "", h = 0, g = /* @__PURE__ */ new Map();
		if (r.timeline) for (let e of r.posts || []) e.media?.length && (h += e.media.length, g.set(h, /^\d{4}-\d{2}-\d{2}/.test(e.date) ? e.date.slice(0, 10) : ""));
		let _ = null, v = () => ({
			mediaCount: f,
			total: l.length,
			...r.timeline ? {
				postCount: p,
				date: m
			} : {}
		});
		return b({ galleryFeedback: v() }), await i({
			gallery: r,
			media: l,
			selected: new Set(l.map((e, t) => t)),
			asZip: t.mode === "browser-zip",
			permissionsAlreadyGranted: !0,
			signal: n,
			session: { prepare: async (e, t) => {
				let n = await c(e, {
					...t,
					writeXmp: async (e, t) => (await ne())(e, t)
				});
				return {
					blob: new Blob([n.bytes], { type: n.mime }),
					xmp: n.xmp
				};
			} },
			save: async (e, n, r) => {
				await Ce(e, n, r, (e) => {
					_ = e, b({ downloadIds: [...d.downloadIds, e] });
				}), t.mode === "browser-zip" ? (f = l.length, p = g.size, m = [...g.values()].findLast(Boolean) || "") : (f += 1, g.has(f) && (p += 1, m = g.get(f) || m)), b({ galleryFeedback: v() });
			},
			progress: (e) => b({ message: e })
		}), {
			...v(),
			lastId: _,
			archive: t.mode === "browser-zip"
		};
	}
	async function ie(t, n) {
		let r = setInterval(() => chrome.runtime.getPlatformInfo().catch(() => {}), 25e3);
		try {
			for (let r of t) {
				if (n.throwIfAborted(), !d.queuedSourceItemKeys.includes(r.key)) continue;
				let t = new AbortController();
				m = t, b({
					currentSourceItemKey: r.key,
					title: r.gallery.title || "gallery-dl",
					galleryFeedback: { mediaCount: 0 },
					message: e("downloadPreparing")
				});
				let i;
				try {
					i = await re(r, AbortSignal.any([n, t.signal]));
				} catch (e) {
					if (n.aborted || !t.signal.aborted) throw e;
				}
				m = null, b({
					...i ? {
						completedItems: d.completedItems + 1,
						completedSourceItemKeys: [...d.completedSourceItemKeys, r.key],
						galleryItemCompletions: te(d, d, r.key, r.gallery.timeline?.range, i)
					} : { stoppedSourceItemKeys: [...d.stoppedSourceItemKeys, r.key] },
					queuedSourceItemKeys: d.queuedSourceItemKeys.filter((e) => e !== r.key),
					currentSourceItemKey: null,
					itemStoppingKey: null,
					galleryFeedback: null
				});
			}
			n.throwIfAborted(), b({ state: d.stoppedSourceItemKeys.length ? "stopped" : "completed" });
		} catch (t) {
			b({
				state: n.aborted ? "stopped" : "failed",
				itemStoppingKey: null,
				message: n.aborted ? e("downloadStopped") : String(t?.message || t)
			});
		} finally {
			clearInterval(r), m = null, p = null;
		}
	}
	async function oe(i) {
		if (await y, h || p || Ee(d)) throw Error(e("downloadAlreadyRunning"));
		h = !0;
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
			p = new AbortController();
			let s = d;
			d = {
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
				galleryItemCompletions: o.reduce((e, t) => f(e, i, t.key, t.mode === "browser-zip"), d.galleryItemCompletions || {}),
				galleryFeedback: null,
				downloadIds: [],
				message: e("downloadPreparing")
			}, n("browser-download.start", {
				traceId: d.traceId,
				itemCount: o.length
			});
			try {
				await b({}, !0);
			} catch (t) {
				throw p = null, d = {
					...s,
					revision: d.revision
				}, b({}), Error(e("browserJobStateFailed"), { cause: t });
			}
			let c = { ...d };
			return ie(o, p.signal).catch((e) => console.error("Browser download job failed:", e.name)), {
				ok: !0,
				task: c
			};
		} finally {
			h = !1;
		}
	}
	async function se() {
		return await y, p && d.state === "running" && (b({ state: "stopping" }), p.abort(new DOMException("Download stopped", "AbortError"))), {
			ok: !0,
			task: { ...d }
		};
	}
	async function ce({ traceId: t, sourceItemKey: n, operation: r }) {
		if (await y, d.traceId !== t || d.state !== "running" || !d.queuedSourceItemKeys.includes(n)) throw Error(e("downloadItemChanged"));
		if (r === "stop" && n === d.currentSourceItemKey && m) {
			if (d.itemStoppingKey === n) return {
				ok: !0,
				task: { ...d }
			};
			b({ itemStoppingKey: n }), m.abort(new DOMException("Download stopped", "AbortError"));
		} else if (r === "remove" && n !== d.currentSourceItemKey) b({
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
		start: oe,
		stop: se,
		changeItem: ce,
		status: async () => (await y, {
			ok: !0,
			task: { ...d }
		})
	};
}
// src/background/native-download-progress.js
function Oe(e, t, n = {}, r = 0) {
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
function ke(e, t) {
	let n = p(e, t.url);
	if (!n.length) return [];
	let r = re(n, t.siteName, t.url);
	return r.posts || [r];
}
function Ae(t) {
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
							posts: ke(i.items, r),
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
							posts: ke(u, r),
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
function C(e) {
	return e.request.retryBackend === "y" ? ["yt-dlp"] : e.request.retryBackend === "g" ? ["gallery-dl"] : ["yt-dlp", "gallery-dl"];
}
function je(e, t, n) {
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
function w(e, t) {
	if (!e.request.retryBackend || t === "stopped") return t;
	let n = [e["yt-dlp"]?.status, e["gallery-dl"]?.status], r = n.some((e) => ["failed", "interrupted"].includes(e));
	return n.some((e) => ["found", "collection"].includes(e)) ? r ? "partial" : "completed" : r ? "failed" : n.every((e) => ["disabled", "notMatched"].includes(e)) ? "notMatched" : n.includes("notFound") ? "notFound" : n.includes("unavailable") ? "unavailable" : "notFound";
}
// src/background/tab-document-reset.js
function Me() {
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
// src/background/music-commands.js
var Ne = Promise.resolve();
function Pe(e) {
	let t = Ne.then(() => Ie(e));
	return Ne = t.catch(() => {}), t;
}
async function Fe() {
	let e = chrome.runtime.getURL("music.html"), t = (await chrome.windows.getAll({
		populate: !0,
		windowTypes: ["popup"]
	})).find((t) => t.tabs?.some((t) => t.url === e || t.pendingUrl === e));
	t ? await chrome.windows.update(t.id, t.state === "minimized" ? {
		state: "normal",
		focused: !0
	} : { focused: !0 }) : await chrome.windows.create({
		url: e,
		type: "popup",
		width: 520,
		height: 760
	});
}
async function Ie({ operation: e, tracks: t, id: n, targetId: r, after: i, settings: a, metadata: o }) {
	if (e === "open") return Fe();
	let { tracks: s, settings: c } = await le(), l = {
		tracks: s,
		settings: c
	};
	switch (e) {
		case "append":
		case "replace": {
			let n = (Array.isArray(t) ? t : []).map(oe).filter(Boolean);
			if (!n.length) throw Error("Empty music list");
			let r = e === "append" ? s : [], i = new Set(r.map((e) => ce(e.url))), a = [];
			for (let e of n) {
				let t = ce(e.url);
				i.has(t) || (i.add(t), a.push({
					...e,
					id: crypto.randomUUID()
				}));
			}
			if (!a.length) return l;
			l.tracks = [...r, ...a];
			break;
		}
		case "remove":
			l.tracks = s.filter((e) => e.id !== n);
			break;
		case "move": {
			let e = s.find((e) => e.id === n);
			if (!e || n === r) return l;
			let t = s.filter((e) => e.id !== n), a = t.findIndex((e) => e.id === r);
			if (a < 0) return l;
			t.splice(a + +(i === !0), 0, e), l.tracks = t;
			break;
		}
		case "metadata":
			l.tracks = s.map((e) => e.id === n ? {
				...e,
				...oe({
					...e,
					...o,
					url: e.url
				})
			} : e);
			break;
		case "settings":
			l.settings = {
				volume: Number.isFinite(a?.volume) ? Math.min(1, Math.max(0, a.volume)) : c.volume,
				shuffle: typeof a?.shuffle == "boolean" ? a.shuffle : c.shuffle,
				repeat: [
					"off",
					"all",
					"one"
				].includes(a?.repeat) ? a.repeat : c.repeat
			};
			break;
		default: throw Error("Unknown music operation");
	}
	return await chrome.storage.local.set({ [se]: l }), l;
}
// src/background/background.js
var T = Ae(z);
fe(T);
var E = De({ readTimeline: T });
he(x, S);
var Le = "YT_DLP_GUI_TASK_EVENT", Re = "YT_DLP_GUI_ANALYSIS_EVENT", ze = {
	16: "/icons/app-enabled-16.png",
	32: "/icons/app-enabled-32.png"
}, Be = {
	16: "/icons/app-disabled-16.png",
	32: "/icons/app-disabled-32.png"
}, D = /* @__PURE__ */ new Map(), Ve = {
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
function He(e) {
	let t = Math.max(0, Math.floor(Number(e) || 0));
	return t > 99 ? "99+" : t ? String(t) : "";
}
var O = fetch(chrome.runtime.getURL("resources/extractor-index.json")).then((t) => {
	if (!t.ok) throw Error(e("matcherIndexLoadFailed"));
	return t.json();
}).then(ie);
O.catch(() => {});
function k(t, n) {
	let r = String(t || "");
	return de(r) ? {
		code: "nativeHostUnavailable",
		message: e("nativeHostUnavailable"),
		helpUrl: ue
	} : { message: r || e(n) };
}
function A(e) {
	String(e?.message || e).includes("No tab with id") || console.error("[toolbar-state]", e);
}
function j(e, t) {
	let n = (D.get(e) || Promise.resolve()).catch(() => {}).then(t);
	D.set(e, n);
	let r = () => {
		D.get(e) === n && D.delete(e);
	};
	return n.then(r, r), n;
}
async function Ue(t) {
	let { url: n } = await chrome.tabs.get(t), r = !1, i = !1;
	try {
		let e = new URL(n);
		["http:", "https:"].includes(e.protocol) && e.hostname && (r = !0, i = (await O).classify(n).kind === "known");
	} catch {}
	let a = `actionState:tab:${t}`, o = (r ? await chrome.storage.session.get(a) : {})[a], s = typeof o == "string" ? o : o?.operation, c = Ve[s], l = s === "analyzed" || s === "completed" ? He(o?.count) : c?.badge || "";
	await chrome.action.setIcon({
		tabId: t,
		path: i ? ze : Be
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
function M(e) {
	return j(e, () => Ue(e));
}
function We(e) {
	return j(e, () => chrome.storage.session.remove(`actionState:tab:${e}`));
}
async function N(e, t, n = 0) {
	if (!Number.isInteger(e)) return;
	let r = `actionState:tab:${e}`;
	await j(e, async () => {
		await chrome.storage.session.set({ [r]: {
			operation: t,
			count: n
		} }), await Ue(e);
	});
}
function Ge(e) {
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
async function Ke() {
	let e = (e) => e === "analysisCacheIndex" || e.startsWith("analysisResult:v1:") || /^(analysis|choices|selection|galleryModes):(current|playlist):/.test(e);
	for (let t of [chrome.storage.session, chrome.storage.local]) {
		let n = await t.get(null), r = Object.keys(n).filter(e);
		r.length && await t.remove(r);
	}
}
function P(e, t) {
	return e.startsWith(`analysis:tab:${t}:`);
}
function F(e, t) {
	return e.endsWith(`:${t}`) || e.endsWith(`:${t}:y`) || e.endsWith(`:${t}:g`);
}
function I(e, t = null) {
	let n = /* @__PURE__ */ new Set();
	for (let n of /* @__PURE__ */ new Set([
		...G.keys(),
		...q.keys(),
		...J.keys()
	])) !P(n, e) || t !== null && F(n, t) || (Y.add(n), G.delete(n), J.delete(n));
	for (let [r, i] of K) !P(r, e) || t !== null && F(r, t) || (Y.add(r), G.delete(r), K.delete(r), n.add(i));
	for (let e of n) {
		try {
			e.postMessage({ action: "cancelAnalysis" });
		} catch {}
		try {
			e.disconnect();
		} catch {}
	}
}
async function qe(e, t = null) {
	await Promise.all([...q].filter(([n]) => P(n, e) && (t === null || !F(n, t))).map(([, e]) => e.catch(() => {})));
}
async function Je(e) {
	I(e), await qe(e);
	let t = Ge(e), n = await chrome.storage.session.get(null), r = Object.keys(n).filter((e) => t.some((t) => e.startsWith(t)));
	r.length && await chrome.storage.session.remove(r), await We(e);
}
async function Ye(e, t) {
	I(e, t), await qe(e, t);
	let n = Ge(e), r = await chrome.storage.session.get(null), i = Object.keys(r).filter((e) => n.some((t) => e.startsWith(t)) && !F(e, t));
	i.length && (await chrome.storage.session.remove(i), await We(e));
}
async function L() {
	let [e] = await chrome.tabs.query({
		active: !0,
		currentWindow: !0
	});
	e?.id != null && await M(e.id);
}
var R = Me();
chrome.tabs.onUpdated.addListener((e, t) => {
	let r = !!t.url, i = t.status === "loading", a = null;
	if (i || r) {
		let r = i ? null : ne(t.url);
		I(e, r), a = R.reset(e, () => i ? Je(e) : Ye(e, r)), i && n("analysis.page-reset", { phase: "reload" });
	}
	(async () => {
		a && await a, (i || t.url || t.status === "complete") && await M(e);
	})().catch(A);
}), chrome.tabs.onRemoved.addListener((e) => {
	I(e), R.reset(e, () => Je(e)).catch(A);
}), chrome.tabs.onActivated.addListener(({ tabId: e }) => {
	M(e).catch(A);
}), chrome.windows?.onFocusChanged?.addListener(() => L().catch(A)), chrome.runtime.onInstalled.addListener(() => {
	Ke().catch(A), L().catch(A);
}), chrome.runtime.onStartup.addListener(() => L().catch(A)), L().catch(A);
async function z(e) {
	let t = e.traceId || l();
	n("cookies.start", { traceId: t });
	try {
		let r = await Xe(await me({
			...e,
			traceId: t
		}, O));
		return n("cookies.resolved", {
			traceId: t,
			cookieCount: r.browserCookies?.length || 0
		}), r;
	} catch (e) {
		throw n("cookies.failed", { traceId: t }), e;
	}
}
async function Xe(t) {
	if (t = ye(t), ![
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
var B = null, V = { state: "idle" }, Ze = null, H = null, U = [], W = [], G = /* @__PURE__ */ new Map(), K = /* @__PURE__ */ new Map();
function Qe(t) {
	let n = d(t);
	if (!n) throw Error(e("sourceTabMissing"));
	return n.unified;
}
var q = /* @__PURE__ */ new Map(), J = /* @__PURE__ */ new Map(), Y = /* @__PURE__ */ new Set();
function X(e, t) {
	if (Y.has(e)) return;
	let r = structuredClone(t);
	if (J.set(e, r), chrome.runtime.sendMessage({
		type: Re,
		key: e,
		response: r
	}).catch(() => {}), q.has(e)) return;
	let i = Promise.resolve().then(async () => {
		let t;
		for (; !Y.has(e);) {
			let r = J.get(e);
			if (!r || r === t) break;
			t = r;
			try {
				await chrome.storage.session.set({ [e]: r }), J.get(e) === r && J.delete(e);
			} catch (e) {
				n("analysis.snapshot", {
					traceId: r.data?.request?.traceId,
					status: "write-failed"
				}), A(e);
			}
		}
		q.delete(e);
	});
	q.set(e, i);
}
function $e(e = "pending") {
	return {
		status: e,
		info: {},
		items: []
	};
}
function et(e, t) {
	return {
		request: {
			url: e.url,
			status: "analyzing",
			startedAt: t,
			updatedAt: t,
			playlistScope: e.playlistScope === "playlist" ? "playlist" : "current",
			itemLimit: e.itemLimit,
			analysisTools: [
				"analyzeSelected",
				"analyzeSources",
				"analyzeIndexedSources"
			].includes(e.action) ? e.analysisTools : ["y", "g"],
			schemaVersion: 22
		},
		"yt-dlp": $e([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("y") ? "disabled" : "pending"),
		"gallery-dl": $e([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("g") ? "disabled" : "pending")
	};
}
function tt(e) {
	return e === "y" ? "yt-dlp" : e === "g" ? "gallery-dl" : null;
}
function Z(e) {
	return (e["yt-dlp"]?.items?.length || 0) + p(e["gallery-dl"]?.items, e.request.url).length;
}
function nt(e) {
	return e.request.status === "analyzing" ? "analyzing" : Z(e) ? "analyzed" : ["failed", "partial"].includes(e.request.status) ? "failed" : null;
}
async function rt(e) {
	await R.wait(e.sourceTabId);
	let t = R.revision(e.sourceTabId), r = Qe(e), i = G.get(r) || J.get(r) || (await chrome.storage.session.get(r))[r];
	if (!R.isCurrent(e.sourceTabId, t)) return {
		ok: !0,
		data: null
	};
	let a = G.get(r), o = a || J.get(r) || i || null;
	if (n("analysis.cache", {
		traceId: o?.data?.request?.traceId,
		status: a ? "running" : i ? "hit" : "miss",
		phase: o ? xe(o.data?.request?.host, "analysis.no-media.v1") ? "classified" : "legacy" : void 0
	}), !a && o?.data?.request?.schemaVersion !== 22) return {
		ok: !0,
		data: null
	};
	if (!a && o?.ok && o.data?.request?.status === "analyzing") {
		let n = structuredClone(o);
		n.data.request.status = "interrupted", n.data.request.updatedAt = Math.max(Date.now(), Number(n.data.request.updatedAt || 0) + 1);
		for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(n.data[e]?.status) && (n.data[e].status = "interrupted");
		return X(r, n), R.isCurrent(e.sourceTabId, t) ? {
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
function it(e) {
	if (["found", "notFound"].includes(e.status)) for (let t of e.items) t?.analysisProbeComplete === !1 && (t.analysisProbeComplete = !0);
}
function at(t, r) {
	let i = r?.data || {};
	if (r?.ok && !t.request.routed && i.event !== "plan") {
		t.request.status = "failed", t.request.message = e("nativeAnalysisUpgradeRequired");
		for (let e of C(t)) t[e].status !== "disabled" && (t[e].status = "failed", t[e].info.message = t.request.message);
		return t.request.status = w(t, t.request.status), !0;
	}
	if (!r?.ok) {
		t.request.status = "failed", t.request.message = !t.request.routed && /action is not supported/i.test(r?.message || "") ? e("nativeAnalysisUpgradeRequired") : r?.message || e("nativeAnalysisFailed");
		for (let e of C(t)) ["pending", "analyzing"].includes(t[e].status) && (t[e].status = "failed", t[e].info.message = t.request.message);
		return t.request.status = w(t, t.request.status), !0;
	}
	if (i.event === "plan" && i.result) {
		S(i.result.request?.toolAvailability).catch(A), t.request = {
			...t.request,
			...i.result.request,
			routed: !0
		};
		for (let e of C(t)) t[e].status = i.result[e]?.status || "notMatched", t[e].info = { ...i.result[e]?.info || {} };
		return i.protocol && (t.request.host = be({ protocol: i.protocol })), n("analysis.host", {
			traceId: t.request.traceId,
			status: xe(t.request.host, "analysis.no-media.v1") ? "classified" : "legacy"
		}), !1;
	}
	let a = tt(i.backend);
	if (a && t[a] && C(t).includes(a)) {
		let e = t[a];
		i.event === "item" && i.item ? (e.items[i.index ?? e.items.length] = i.item, e.status = "analyzing") : i.event === "backendResult" && i.result ? (e.status = i.result.status || "failed", n("analysis.backend-outcome", {
			traceId: t.request.traceId,
			backend: i.backend,
			status: e.status,
			phase: i.result.info?.reason
		}), e.info = {
			...e.info,
			...i.result.info || {}
		}, a === "gallery-dl" && it(e)) : (i.event === "phase" || i.event === "started") && (e.status = "analyzing", e.info = {
			...e.info,
			...i
		}, i.protocol && (t.request.host = be(i))), i.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: i.outputDirectory }).catch(A);
	}
	if (i.event === "result" && i.result) {
		t.request = {
			...t.request,
			...i.result.request
		};
		for (let e of C(t)) {
			let n = i.result[e] || {};
			t[e] = {
				...t[e],
				status: n.status || "failed",
				info: {
					...t[e].info,
					...n.info || {}
				},
				items: t[e].items
			}, e === "gallery-dl" && it(t[e]), t[e].info.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: t[e].info.outputDirectory }).catch(A);
		}
		return t.request.status = w(t, t.request.status), !0;
	}
	return !1;
}
async function ot(t) {
	await R.wait(t.sourceTabId);
	let r = R.revision(t.sourceTabId), i = () => {
		if (!R.isCurrent(t.sourceTabId, r)) throw Error(e("analysisStoppedStatus"));
	}, a = Qe(t), o = G.get(a);
	if (o) return {
		ok: !0,
		message: e("analysisAlreadyRunning"),
		data: structuredClone(o)
	};
	let s = J.get(a) || (await chrome.storage.session.get(a))[a];
	if (i(), t.retryBackend && s?.ok && s.data?.request?.schemaVersion === 22) {
		let e = tt(t.retryBackend);
		if (e && (!["failed", "interrupted"].includes(s.data[e]?.status) || t.retryStartedAt != null && t.retryStartedAt !== s.data.request.startedAt)) return {
			ok: !0,
			data: structuredClone(s)
		};
	}
	let c = Math.max(Date.now(), Number(s?.data?.request?.startedAt || 0) + 1), l = {
		ok: !0,
		message: e("analysisStarted"),
		data: je(t, s, c) || et(t, c)
	}, { backend: u, backends: d, retryBackend: f, retryStartedAt: p, ...m } = t, h = await z(m);
	i();
	let g = G.get(a);
	if (g) return {
		ok: !0,
		message: e("analysisAlreadyRunning"),
		data: structuredClone(g)
	};
	n("analysis.start", {
		traceId: h.traceId,
		backend: t.retryBackend
	}), l.data.request.traceId = h.traceId, Y.delete(a), G.set(a, l);
	let _ = () => {
		if (i(), G.get(a) !== l) throw Error(e("analysisStoppedStatus"));
	}, v, y = async (e) => {
		if (G.get(a) === l) {
			l.data.request.status = "interrupted", l.data.request.updatedAt = Math.max(Date.now(), l.data.request.updatedAt + 1), l.data.request.message = e.message, l.helpUrl = e.helpUrl;
			for (let t of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(l.data[t].status) && (l.data[t].status = "interrupted", l.data[t].info.message = e.message);
			if (G.delete(a), K.delete(a), v) try {
				v.disconnect();
			} catch {}
			X(a, l), !G.has(a) && R.isCurrent(t.sourceTabId, r) && N(t.sourceTabId, nt(l.data), Z(l.data)).catch(A);
		}
	};
	try {
		X(a, l), N(t.sourceTabId, "analyzing").catch(A), _(), v = chrome.runtime.connectNative(x), K.set(a, v);
		let i = Promise.resolve();
		return v.onMessage.addListener((e) => (i = i.then(async () => {
			if (G.get(a) !== l) return;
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
			let o = at(l.data, e);
			l.data.request.updatedAt = Math.max(Date.now(), l.data.request.updatedAt + 1), o && (n("analysis.finish", {
				traceId: h.traceId,
				elapsedMs: Date.now() - c,
				status: l.data.request.status,
				itemCount: Z(l.data)
			}), l.data.request.cachedAt = Date.now(), G.delete(a), K.delete(a)), X(a, l), R.isCurrent(t.sourceTabId, r) && (G.get(a) === l || o && !G.has(a)) && N(t.sourceTabId, nt(l.data), Z(l.data)).catch(A), o && !e?.ok && v.disconnect();
		}).catch(async (e) => {
			console.error("[analysis-frame]", e), await y(k(e.message, "analysisDisconnected")).catch(A);
		}), i)), v.onDisconnect.addListener(async () => {
			let e = chrome.runtime.lastError?.message;
			if (await i, G.get(a) !== l) return;
			let t = k(e, "analysisDisconnected");
			n("analysis.disconnect", {
				traceId: h.traceId,
				elapsedMs: Math.max(0, Date.now() - c)
			}), await y(t).catch(A);
		}), v.postMessage(h), {
			ok: !0,
			message: e("analysisStarted"),
			data: structuredClone(l)
		};
	} catch (e) {
		throw await y(k(e.message, "analysisStartFailed")).catch(A), e;
	}
}
async function st(t) {
	let n = Qe(t), r = K.get(n), i = G.get(n);
	if (!i) return {
		ok: !1,
		message: e("analysisNotRunning")
	};
	i.data.request.status = "stopped", i.data.request.updatedAt = Math.max(Date.now(), i.data.request.updatedAt + 1);
	for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(i.data[e].status) && (i.data[e].status = "stopped");
	if (G.delete(n), K.delete(n), r) try {
		r.postMessage({ action: "cancelAnalysis" });
	} catch {
		try {
			r.disconnect();
		} catch {}
	}
	return X(n, i), G.has(n) || N(t.sourceTabId, nt(i.data), Z(i.data)).catch(A), {
		ok: !0,
		message: e("analysisStoppedStatus"),
		data: structuredClone(i)
	};
}
function ct(e) {
	return H = e, Ze ||= Promise.resolve().then(async () => {
		for (; H;) {
			let e = H;
			H = null;
			try {
				await chrome.storage.session.set({ activeTask: e });
			} catch (t) {
				n("download.snapshot", {
					traceId: e.traceId,
					status: "write-failed"
				}), A(t);
			}
		}
		Ze = null;
	}), Ze;
}
function Q(e) {
	e.state && e.state !== V.state && n("download.state", {
		traceId: V.traceId,
		status: e.state
	});
	let t = V = {
		...V,
		...e,
		revision: (V.revision || 0) + 1
	};
	return chrome.runtime.sendMessage({
		type: Le,
		task: t
	}).catch(() => {}), ct(t);
}
async function $(e) {
	let t = typeof e == "string" ? { message: e } : e, { id: n, sourceTabId: r } = V, i = B, a = [...W];
	if (B = null, U = [], W = [], i) try {
		i.disconnect();
	} catch {}
	Q({
		state: "failed",
		...t,
		...a.length ? {
			outputPaths: a,
			outputPath: a.at(-1)
		} : {},
		finishedAt: Date.now()
	}), V.id === n && N(r, "failed").catch(A);
}
async function lt(t, n = !1) {
	if (V.id !== t || !["running", "stopping"].includes(V.state)) return;
	B = null, U = [];
	let r = [...W];
	W = [], Q({
		state: "stopped",
		dialogDismissed: n,
		outputPath: r.at(-1) || "",
		outputPaths: r,
		message: e("downloadStopped"),
		finishedAt: Date.now()
	}), V.id === t && N(V.sourceTabId, "analyzed", V.itemCount).catch(A);
}
async function ut() {
	if (!["running", "stopping"].includes(V.state)) return {
		ok: !1,
		message: e("downloadNotRunning")
	};
	if (V.state === "running") {
		let t = V.id;
		U = [];
		let n = !!V.itemStoppingKey;
		if (Q({
			state: "stopping",
			message: e("downloadStopping")
		}), B) {
			let t = B;
			try {
				n || t.postMessage({ action: "cancelDownload" });
			} catch {
				await $(e("nativeDownloadFailed"));
			}
		} else await lt(t);
	}
	return {
		ok: !0,
		message: e("downloadStopping"),
		data: { task: V }
	};
}
async function dt(t) {
	let n = t.sourceItemKey;
	if (V.id !== t.taskId || V.state !== "running" || typeof n != "string" || !V.queuedSourceItemKeys?.includes(n)) return {
		ok: !1,
		message: e("downloadItemChanged")
	};
	if (t.operation === "stop" && n === V.currentSourceItemKey) {
		if (V.itemStoppingKey === n) return {
			ok: !0,
			data: { task: V }
		};
		if (Q({ itemStoppingKey: n }), B) try {
			B.postMessage({ action: "cancelDownload" });
		} catch {
			await $(e("nativeDownloadFailed"));
		}
	} else if (t.operation === "remove" && n !== V.currentSourceItemKey) {
		let t = U.findIndex((e) => e.sourceItemKey === n);
		if (t < 0) return {
			ok: !1,
			message: e("downloadItemChanged")
		};
		U.splice(t, 1);
		let r = V.itemCount - 1;
		Q({
			itemCount: r,
			queuedSourceItemKeys: V.queuedSourceItemKeys.filter((e) => e !== n),
			percent: ft(V.completedItems, V.stoppedItems, V.itemPercent, r)
		});
	} else return {
		ok: !1,
		message: e("downloadItemChanged")
	};
	return {
		ok: !0,
		data: { task: V }
	};
}
function ft(e, t, n, r) {
	return Math.min(100, (e + (t || 0) + (n || 0) / 100) / Math.max(1, r) * 100);
}
async function pt(t, n = {}) {
	if (V.id !== t || !["running", "stopping"].includes(V.state)) return;
	B = null;
	let r = [...W];
	W = [];
	let i = !!(n.stoppedItems ?? V.stoppedItems);
	Q({
		...n,
		state: i ? "stopped" : "completed",
		percent: i ? n.percent ?? V.percent : 100,
		outputPath: r.at(-1) || "",
		outputPaths: r,
		itemPercent: i ? 0 : 100,
		currentSourceItemKey: null,
		currentSourceItemIndex: null,
		itemStoppingKey: null,
		queuedSourceItemKeys: [],
		message: e(i ? "downloadStopped" : "downloadCompleted"),
		finishedAt: Date.now()
	}), V.id === t && N(V.sourceTabId, i ? "analyzed" : "completed", i ? V.itemCount : V.completedItems).catch(A);
}
function mt(e, t) {
	let r = ee(V, e, t);
	return e.action === "download" && e.backend !== "g" && !e.exportKind && n("download.item-commit", {
		traceId: e.traceId,
		status: r === V.normalItemCompletions ? "missing-record" : "recorded"
	}), r;
}
function ht(e, t) {
	return e.backend !== "g" || t.event !== "complete" || typeof t.galleryFolder != "string" ? V.galleryItemCompletions : te(V, e, e.sourceItemKey, e.timelineRange, {
		archive: e.archiveMode === "zip",
		...e.archiveMode === "zip" ? { archivePath: t.outputPath } : {},
		mediaCount: Number.isInteger(t.galleryMediaCount) ? t.galleryMediaCount : null,
		postCount: Number.isInteger(t.galleryPostCount) ? t.galleryPostCount : null,
		folder: t.galleryFolder,
		date: V.galleryFeedback?.date || ""
	});
}
async function gt(e, t, n, r = !1) {
	if (V.id !== e || V.state !== "running") return;
	B = null;
	let i = t.sourceItemKey;
	!r && n.outputPath && W.push(n.outputPath);
	let a = V.completedItems + +!r, o = (V.stoppedItems || 0) + +!!r, s = {
		completedItems: a,
		stoppedItems: o,
		normalItemCompletions: r ? V.normalItemCompletions : mt(t, n),
		galleryItemCompletions: r ? V.galleryItemCompletions : ht(t, n),
		completedSourceItemKeys: !r && i && !t.exportKind ? [...V.completedSourceItemKeys, i] : V.completedSourceItemKeys,
		stoppedSourceItemKeys: r && i && !n.dialogDismissed ? [...V.stoppedSourceItemKeys || [], i] : V.stoppedSourceItemKeys || [],
		queuedSourceItemKeys: V.queuedSourceItemKeys.filter((e) => e !== i),
		percent: ft(a, o, 0, V.itemCount),
		outputPaths: [...W],
		itemStoppingKey: null,
		itemPercent: 0,
		streamProgress: {},
		currentSourceItemKey: null,
		currentSourceItemIndex: null,
		dialogDismissed: !!n.dialogDismissed
	};
	if (!U.length) await pt(e, s);
	else if (Q(s), V.id === e && V.state === "running") try {
		await _t(e);
	} catch (t) {
		V.id === e && ["running", "stopping"].includes(V.state) && await $(k(t.message, "nativeConnectFailed"));
	}
}
async function _t(t) {
	if (V.id !== t || V.state !== "running") return;
	let r = U.shift();
	if (!r) {
		await pt(t);
		return;
	}
	let i = V.itemCount - U.length;
	if (Q({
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
	}), V.id !== t || V.state !== "running") return;
	if (r.sourceItemKey && V.itemStoppingKey === r.sourceItemKey) {
		await gt(t, r, {}, !0);
		return;
	}
	let a = chrome.runtime.connectNative(x);
	B = a;
	let o = Promise.resolve(), s = (i) => {
		o = o.then(i).catch(async (i) => {
			n("download.frame-handler", {
				traceId: r.traceId,
				status: "failed"
			}), V.id === t && (B === a || B === null) && ["running", "stopping"].includes(V.state) && await $(String(i?.message || i || e("nativeDownloadFailed"))).catch(A);
		});
	}, c = !1;
	a.onMessage.addListener((i) => {
		if (V.id !== t || B !== a) return;
		let o = i?.data?.event;
		(!i?.ok || o === "started" || o === "complete" || o === "stopped" || o === "progress" && !c) && n("download.frame", {
			traceId: r.traceId,
			status: i?.ok ? o : "failed"
		}), o === "progress" && (c = !0), s(async () => {
			if (V.id !== t || B !== a) return;
			if (!i?.ok) {
				await $(i?.message || e("nativeDownloadFailed"));
				return;
			}
			let n = i.data || {}, o = be(n);
			if (o.advertised && Q({ host: o }), V.id === t && B === a) {
				if (n.event === "stopped") V.state === "running" && V.itemStoppingKey === r.sourceItemKey ? await gt(t, r, n, !0) : await lt(t, !!n.dialogDismissed);
				else if (V.state === "stopping") {
					if (n.event !== "complete") return;
					B = null, n.outputPath && W.push(n.outputPath);
					let e = V.completedItems + 1, i = {
						completedItems: e,
						normalItemCompletions: mt(r, n),
						galleryItemCompletions: ht(r, n),
						completedSourceItemKeys: r.sourceItemKey && !r.exportKind ? [...V.completedSourceItemKeys, r.sourceItemKey] : V.completedSourceItemKeys
					};
					e === V.itemCount ? await pt(t, i) : (Q(i), await lt(t));
				} else if (n.event === "progress") {
					if (V.itemStoppingKey) return;
					if (r.backend === "g" && Number.isInteger(n.galleryMediaCount) && n.galleryMediaCount >= 0) {
						Q({ galleryFeedback: {
							mediaCount: n.galleryMediaCount,
							postCount: Number.isInteger(n.galleryPostCount) ? n.galleryPostCount : null,
							date: n.galleryDate || ""
						} });
						return;
					}
					let { itemPercent: t, streamProgress: i } = Oe(n, r, V.streamProgress, V.itemPercent);
					Q({
						state: "running",
						percent: ft(V.completedItems, V.stoppedItems, t, V.itemCount),
						itemPercent: t,
						streamProgress: i,
						downloaded: n.downloaded || "",
						total: n.total || "",
						speed: n.speed || "",
						eta: n.eta || "",
						message: e("downloading")
					});
				} else n.event === "complete" && await gt(t, r, n);
			}
		});
	}), a.onDisconnect.addListener(() => {
		let e = chrome.runtime.lastError?.message;
		n("download.disconnect", {
			traceId: r.traceId,
			status: e ? "error" : "closed"
		}), s(async () => {
			V.id === t && B === a && ["running", "stopping"].includes(V.state) && await $(k(e, "nativeDisconnected"));
		});
	}), a.postMessage(r);
}
async function vt() {
	if (V.id != null) return;
	let t = (await chrome.storage.session.get("activeTask")).activeTask;
	V.id == null && t?.id && (V = t, ["running", "stopping"].includes(t.state) && Q({
		state: "failed",
		message: e("nativeDisconnected"),
		finishedAt: Date.now()
	}));
}
async function yt(t) {
	if (await vt(), ["running", "stopping"].includes(V.state)) return {
		ok: !1,
		message: e("downloadAlreadyRunning")
	};
	if (!Array.isArray(t) || !t.length || t.some((e) => !["download", "exportTrack"].includes(e?.action) || !e.url) || t.some((e) => e.action === "exportTrack") && (t.length !== 1 || ![
		"video",
		"audio",
		"subtitle"
	].includes(t[0].exportKind))) return {
		ok: !1,
		message: e("downloadListInvalid")
	};
	let n = [];
	for (let e of t) n.push(await z(e));
	if (["running", "stopping"].includes(V.state)) return {
		ok: !1,
		message: e("downloadAlreadyRunning")
	};
	let r = crypto.randomUUID(), i = n[0], a = y(V, n), o = n.reduce((e, t) => t.backend === "g" ? f(e, t, t.sourceItemKey, t.archiveMode === "zip") : e, V.galleryItemCompletions || {});
	V = {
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
		galleryItemCompletions: o,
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
	}, U = n, W = [];
	try {
		return await Q(V), V.id === r && V.state === "running" && (N(V.sourceTabId, "downloading").catch(A), await _t(r)), {
			ok: !0,
			message: e("downloadStarted"),
			data: { task: V }
		};
	} catch (e) {
		let t = k(e.message, "nativeConnectFailed");
		return V.id === r && ["running", "stopping"].includes(V.state) && await $(t), {
			ok: !1,
			...t
		};
	}
}
async function bt(e) {
	return yt([e]);
}
async function xt(t, n, r) {
	if (n.id !== chrome.runtime.id || n.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL("popup.html") || ![
		"prepare",
		"file",
		"folder"
	].includes(t.operation)) return r({
		ok: !1,
		message: e("downloadItemChanged")
	});
	await vt();
	let i = typeof t.sourceItemKey == "string" && t.sourceItemKey.startsWith("g:") ? t.operation === "folder" ? v(V, t.taskId, t.sourceItemKey, t.archive === !0) : null : m(V, t.taskId, t.sourceItemKey);
	if (!i) return r({
		ok: !1,
		message: e("downloadItemChanged")
	});
	St(ye({
		action: "outputFileAction",
		operation: t.operation,
		outputPath: i
	}), r);
}
function St(t, n) {
	chrome.runtime.sendNativeMessage(x, t, async (r) => {
		if (chrome.runtime.lastError) t.action === "status" && S(null, !0).catch(A), n({
			ok: !1,
			message: chrome.runtime.lastError.message
		});
		else try {
			r?.ok && [
				"status",
				"getSharedSettings",
				"updateSharedSettings",
				"selectDependencyToolPath"
			].includes(t.action) ? await S(r.data, t.action === "status").catch(A) : t.action === "status" && S(null, !0).catch(A);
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
async function Ct(e, t = null) {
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
	if (t?.type === "EXTENSION_MUSIC") return Pe(t).then((e) => r({
		ok: !0,
		data: e
	}), () => r({ ok: !1 })), !0;
	if (t?.type === "YT_DLP_GUI_TOOL_STATUS" && n?.url?.split(/[?#]/, 1)[0] === chrome.runtime.getURL("options.html")) return S(t.data).then(() => r({ ok: !0 })).catch((e) => r({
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
	if (t?.type === "YT_DLP_GUI_TIMELINE_READ") return T(t.request).then((e) => r({
		ok: !0,
		data: e
	})).catch((e) => r({
		ok: !1,
		message: e.message
	})), !0;
	let i = {
		YT_DLP_GUI_BROWSER_DOWNLOAD_START: () => E.start(t),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS: () => E.status(),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STOP: () => E.stop(),
		YT_DLP_GUI_BROWSER_DOWNLOAD_ITEM: () => E.changeItem(t)
	}[t?.type];
	return i ? (i().then(r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_OPEN_GALLERY" ? (Ct(t.gallery, t.autoDownload).then(r).catch((e) => r({
		ok: !1,
		message: e.message
	})), !0) : t?.type === "YT_DLP_GUI_ANALYSIS_SNAPSHOT" ? (rt(t.request).then(r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_TASK_STATUS" ? (vt().then(() => {
		r({
			ok: !0,
			data: { task: V }
		});
	}).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t?.type === "YT_DLP_GUI_NATIVE_REQUEST" ? t.request?.action === "itemOutputAction" ? (xt(t.request, n, r).catch((e) => r({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : t.request?.action === "outputFileAction" ? (r({
		ok: !1,
		message: e("downloadItemChanged")
	}), !1) : t.request?.action === "changeDownloadItem" ? (dt(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("downloadStopFailed")
	})), !0) : t.request?.action === "cancelDownload" ? (ut().then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("downloadStopFailed")
	})), !0) : t.request?.action === "cancelAnalysis" ? (st(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("analysisStopFailed")
	})), !0) : [
		"analyze",
		"analyzeSelected",
		"analyzeSources",
		"analyzeIndexedSources"
	].includes(t.request?.action) ? (ot(t.request).then(r).catch((t) => r({
		ok: !1,
		message: t.message || e("analysisStartFailed")
	})), !0) : ["download", "exportTrack"].includes(t.request?.action) ? (bt(t.request).then(r).catch((e) => {
		r({
			ok: !1,
			...k(e.message, "nativeConnectFailed")
		});
	}), !0) : t.request?.action === "downloadBatch" ? (yt(t.request.requests).then(r).catch((e) => {
		r({
			ok: !1,
			...k(e.message, "nativeConnectFailed")
		});
	}), !0) : (z(t.request).then((e) => St(e, r)).catch(() => r({
		ok: !1,
		message: e("cookieReadFailed")
	})), !0) : !1;
});
