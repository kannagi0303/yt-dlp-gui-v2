import { n as e } from "./i18n-DqsKgUCh.js";
import { t } from "./site-permission-request-Bs_ZK7_e.js";
// src/shared/xmp-client.ts
var n = "gallery.xmp.write";
async function r(e, t) {
	let r = (await navigator.serviceWorker.getRegistration())?.active;
	if (!r) throw Error("XMP service unavailable");
	let { port1: i, port2: a } = new MessageChannel(), o = Date.now() + 3e4, s;
	try {
		return await new Promise((c, l) => {
			s = window.setTimeout(() => l(/* @__PURE__ */ Error("XMP request timed out")), 3e4), i.onmessageerror = () => l(/* @__PURE__ */ Error("Invalid XMP response")), i.onmessage = ({ data: e }) => {
				e?.bytes instanceof Uint8Array ? c(e.bytes) : l(Error(e?.error || "Could not write XMP"));
			};
			let u = new Uint8Array(e);
			r.postMessage({
				type: n,
				bytes: u,
				metadata: t,
				expires: o
			}, [a, u.buffer]);
		});
	} finally {
		window.clearTimeout(s), i.close(), a.close();
	}
}
// src/shared/operation-diagnostics.js
var i = "operationDiagnostics", a = Promise.resolve();
function o() {
	return crypto.randomUUID();
}
function s(e, t = {}) {
	if (typeof e != "string" || !/^[a-z.-]{1,80}$/.test(e)) return a;
	let n = {};
	for (let e of [
		"traceId",
		"parentTraceId",
		"backend",
		"phase",
		"status"
	]) {
		let r = t[e];
		typeof r == "string" && /^[A-Za-z0-9_-]{1,80}$/.test(r) && (n[e] = r);
	}
	for (let e of [
		"elapsedMs",
		"cookieCount",
		"itemCount",
		"postCount",
		"nextStart",
		"completedItems",
		"preferenceMs",
		"pageWaitMs",
		"solverMs",
		"hostSettingsMs",
		"frameWaitMs",
		"renderMs"
	]) Number.isFinite(t[e]) && t[e] >= 0 && (n[e] = t[e]);
	let r = {
		timestampMs: Date.now(),
		event: e,
		...n
	};
	return a = a.catch(() => {}).then(async () => {
		let e = await chrome.storage.local.get(i), t = Array.isArray(e[i]) ? e[i] : [];
		await chrome.storage.local.set({ [i]: [...t.slice(-999), r] });
	}).catch(() => console.warn("[operation-diagnostics] journal write unavailable")), a;
}
async function c() {
	return await a, (await chrome.storage.local.get(i))[i] || [];
}
// src/album/album-data.js
function l(e) {
	try {
		let t = new URL(e);
		return ["https:", "http:"].includes(t.protocol) && !!t.hostname && !t.username && !t.password;
	} catch {
		return !1;
	}
}
function u(e) {
	return Array.isArray(e) && e.length > 0 && e.every((e) => l(e?.url));
}
function d(e) {
	return [
		"mp4",
		"webm",
		"mov",
		"m3u8"
	].includes(String(e?.extension || "").toLowerCase());
}
function f(e, t) {
	let n = e?.relativePath?.replaceAll("\\", "/").split("/").at(-1);
	if (n) return n;
	let r = String(e?.extension || "").replace(/[^a-z0-9]/gi, "").slice(0, 10).toLowerCase(), i = String(e?.filename || `media-${t + 1}`).replace(/[\\/:*?"<>|\x00-\x1f]/g, "_").replace(/^\.+/, "").slice(0, 100) || `media-${t + 1}`;
	return r && !i.toLowerCase().endsWith(`.${r}`) ? `${i}.${r}` : i;
}
function p(e) {
	return String(e?.title || "gallery").replace(/[\\/:*?"<>|\x00-\x1f]/g, "_").slice(0, 64).trim() || "gallery";
}
function m(e) {
	return Array.isArray(e?.posts) && e.posts.length ? e.posts.flatMap((e) => Array.isArray(e?.media) ? e.media : []) : e?.media;
}
async function h(t, n) {
	let r = new URL(n).searchParams.get("id");
	if (!r || !/^[0-9a-f-]{36}$/i.test(r)) throw Error(e("albumNotFound"));
	let i = `galleryAlbum:${r}`, a = (await t.get(i))[i], o = m(a);
	if ((!Array.isArray(o) || !o.length) && !a?.timeline) throw Error(e("albumExpired"));
	let s = (o || []).filter((e) => l(e?.url));
	if (!s.length && !a?.timeline) throw Error(e("albumEmpty"));
	return {
		gallery: a,
		media: s,
		key: i
	};
}
// src/album/album-download-path.js
function g(t) {
	let n = t?.relativePath;
	if (typeof n != "string" || !n) throw Error(e("galleryPathMissing"));
	let r = n.replaceAll("\\", "/");
	if (r.split("/").some((e) => !e || e === "." || e === ".." || /[<>:"|?*\x00-\x1f\x7f]/.test(e) || /[. ]$/.test(e) || /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(e))) throw Error(e("galleryPathInvalid"));
	return r;
}
function _(e) {
	let t = /* @__PURE__ */ new Set();
	return e.map((e) => {
		let n = e.lastIndexOf("/"), r = e.slice(0, n + 1), i = e.slice(n + 1), a = i.lastIndexOf("."), o = a > 0 ? i.slice(0, a) : i, s = a > 0 ? i.slice(a) : "", c = e, l = 2;
		for (; t.has(c.normalize("NFC").toLowerCase());) c = `${r}${o} (${l++})${s}`;
		return t.add(c.normalize("NFC").toLowerCase()), c;
	});
}
// src/album/zip-store.js
var v = new TextEncoder(), y = /* @__PURE__ */ new Uint32Array(256);
for (let e = 0; e < 256; e += 1) {
	let t = e;
	for (let e = 0; e < 8; e += 1) t = t & 1 ? t >>> 1 ^ 0xedb88320 : t >>> 1;
	y[e] = t >>> 0;
}
function b(e) {
	let t = -1;
	for (let n of e) t = y[(t ^ n) & 255] ^ t >>> 8;
	return (t ^ -1) >>> 0;
}
function x(e) {
	return new Uint8Array(e);
}
function S(e, t, n) {
	e.setUint16(t, n, !0);
}
function C(e, t, n) {
	e.setUint32(t, n, !0);
}
function w(e) {
	let t = Math.max(1980, e.getFullYear());
	return {
		time: e.getHours() << 11 | e.getMinutes() << 5 | e.getSeconds() >> 1,
		date: t - 1980 << 9 | e.getMonth() + 1 << 5 | e.getDate()
	};
}
function T(e) {
	return E(e);
}
function E(t, n) {
	if (!t.length || t.length > 65535) throw Error(e("zipItemsLimit"));
	let r = [], i = [], a = 0, o = w(/* @__PURE__ */ new Date());
	for (let e of t) {
		let t = v.encode(e.name), s = e.bytes instanceof Uint8Array ? e.bytes : new Uint8Array(e.bytes);
		if (!t.length || t.length > 65535 || s.length > 0xffffffff) throw Error("Invalid ZIP item.");
		let c = n?.(s), l = c && c.length < s.length, u = l ? c : s, d = l ? 8 : 0, f = b(s), p = x(30 + t.length), m = new DataView(p.buffer);
		C(m, 0, 67324752), S(m, 4, 20), S(m, 6, 2048), S(m, 8, d), S(m, 10, o.time), S(m, 12, o.date), C(m, 14, f), C(m, 18, u.length), C(m, 22, s.length), S(m, 26, t.length), p.set(t, 30), r.push(p, u);
		let h = x(46 + t.length), g = new DataView(h.buffer);
		C(g, 0, 33639248), S(g, 4, 20), S(g, 6, 20), S(g, 8, 2048), S(g, 10, d), S(g, 12, o.time), S(g, 14, o.date), C(g, 16, f), C(g, 20, u.length), C(g, 24, s.length), S(g, 28, t.length), C(g, 42, a), h.set(t, 46), i.push(h), a += p.length + u.length;
	}
	let s = i.reduce((e, t) => e + t.length, 0);
	if (a + s + 22 > 0xffffffff) throw Error(e("zipSizeLimit"));
	let c = x(22), l = new DataView(c.buffer);
	return C(l, 0, 0x6054b50), S(l, 8, t.length), S(l, 10, t.length), C(l, 12, s), C(l, 16, a), new Blob([
		...r,
		...i,
		c
	], { type: "application/zip" });
}
// src/album/album-download.js
async function D(n, r) {
	let i = [...new Set(n.map((e) => new URL(e.url).origin + "/*"))];
	if (!await chrome.permissions.contains({ origins: i }) && (r || !await t(i))) throw Error(e("mediaPermissionRequired"));
}
function O(t, n, r) {
	r?.throwIfAborted();
	let i = URL.createObjectURL(t);
	return new Promise((t, a) => {
		let o, s = !1, c = () => {
			s || (s = !0, chrome.downloads.onChanged.removeListener(u), r?.removeEventListener("abort", d), URL.revokeObjectURL(i));
		}, l = (n) => {
			n === "complete" ? (c(), t()) : n === "interrupted" && (c(), a(Error(e("browserDownloadInterrupted"))));
		}, u = (e) => {
			e.id === o && l(e.state?.current);
		}, d = () => {
			o != null && chrome.downloads.cancel(o).catch(() => {}), c(), a(r.reason);
		};
		chrome.downloads.onChanged.addListener(u), r?.addEventListener("abort", d, { once: !0 }), chrome.downloads.download({
			url: i,
			filename: n,
			conflictAction: "uniquify",
			saveAs: !1
		}).then(async (e) => {
			if (o = e, !Number.isInteger(o)) throw Error("Browser returned no download ID.");
			if (r?.aborted) {
				await chrome.downloads.cancel(o);
				return;
			}
			let [t] = await chrome.downloads.search({ id: o });
			l(t?.state);
		}).catch((e) => {
			c(), a(e);
		});
	});
}
async function k({ gallery: t, media: n, selected: r, asZip: i, progress: a, session: o, signal: s, permissionsAlreadyGranted: c = !1, save: l = O }) {
	let u = [...r].sort((e, t) => e - t);
	if (!u.length) return;
	let d = u.map((e) => g(n[e])), m = i ? _(d) : d;
	await D(u.map((e) => n[e]), c);
	let h = [], v = 0;
	for (let [t, r] of u.entries()) {
		s?.throwIfAborted(), await a(e("processingMedia", {
			current: t + 1,
			total: u.length,
			name: f(n[r], r)
		}));
		let c = await o.prepare(n[r], { signal: s });
		s?.throwIfAborted(), c.xmp || (v += 1);
		let d = m[t];
		i ? h.push({
			name: d,
			bytes: new Uint8Array(await c.blob.arrayBuffer())
		}) : (await a(e("savingMedia", {
			current: t + 1,
			total: u.length,
			name: d
		})), await l(c.blob, d, s));
	}
	i && (s?.throwIfAborted(), await a(e("creatingZip")), await l(T(h), `${p(t)}.zip`, s)), await a(v ? e("downloadCompletedOriginal", {
		count: u.length,
		unsupported: v
	}) : e("downloadCompletedXmp", { count: u.length }));
}
// src/image/gallery-image-processor.js
function A(e) {
	return e[0] === 255 && e[1] === 216 ? ["image/jpeg", !0] : e.length >= 8 && [
		137,
		80,
		78,
		71,
		13,
		10,
		26,
		10
	].every((t, n) => e[n] === t) ? ["image/png", !0] : e.length >= 6 && new TextDecoder().decode(e.subarray(0, 6)).match(/^GIF8[79]a$/) ? ["image/gif", !0] : ["", !1];
}
async function j(t, { signal: n, writeXmp: i = r } = {}) {
	let a = await fetch(t.url, {
		credentials: "include",
		signal: n
	});
	if (!a.ok) throw Error(`HTTP ${a.status}`);
	let o = new Uint8Array(await a.arrayBuffer());
	n?.throwIfAborted();
	let [s, c] = A(o);
	if (!c) return {
		bytes: o,
		mime: a.headers.get("content-type") || "application/octet-stream",
		xmp: !1
	};
	if (!t.archiveKey || !t.canonicalMetadata) throw Error(e("missingXmpMetadata"));
	let l = await i(o, {
		archive_key: t.archiveKey,
		fields: t.canonicalMetadata
	});
	return n?.throwIfAborted(), {
		bytes: l,
		mime: s,
		xmp: !0
	};
}
// src/shared/gallery-timeline-session.js
function M(e) {
	return e.postId || e.media?.map((e) => e.archiveKey || e.relativePath).join("\n") || e.sourcePageUrl;
}
function N(e, t, { allowSameCursor: n = !1 } = {}) {
	if (!Array.isArray(t?.posts) || typeof t.hasMore != "boolean" || !t.timelineRange) throw Error("Incomplete timeline page response.");
	let r = e.timeline?.postStart > 1 && e.posts || [], i = new Set(r.map(M)), a = t.posts.filter((e) => {
		let t = M(e);
		return !t || i.has(t) ? !1 : (i.add(t), !0);
	}), o = e.timeline?.postStart || 1;
	if (!Number.isInteger(t.nextStart) || t.nextStart < o || t.hasMore && t.nextStart === o && !n) throw Error("Invalid timeline continuation cursor.");
	return {
		...e,
		media: void 0,
		posts: [...r, ...a],
		timeline: {
			...e.timeline,
			range: t.timelineRange,
			postStart: t.nextStart,
			hasMore: !!t.hasMore
		}
	};
}
function P(e) {
	let t = e.timeline;
	return {
		url: t.url,
		sourceTabId: t.sourceTabId,
		siteName: e.siteName,
		timelineRange: t.range,
		postStart: t.postStart || 1,
		...t.pageSize == null ? {} : { postCount: t.pageSize }
	};
}
export { g as a, u as c, f as d, c as f, n as h, k as i, d as l, s as m, P as n, m as o, o as p, j as r, l as s, N as t, h as u };
