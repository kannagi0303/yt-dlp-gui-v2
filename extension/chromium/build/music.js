import { a as e, i as t, o as n, r, t as i } from "./chunks/glass-CMvoJg33.js";
import { n as a } from "./chunks/i18n-DqsKgUCh.js";
import { t as o } from "./chunks/native-host-DFv8mD2i.js";
import { a as s, c, n as l, r as u, s as d } from "./chunks/music-library-CGtTmmIr.js";
import { t as f } from "./chunks/icons-Dd5POZh2.js";
// src/music/music-resolution.js
var p = {
	webm: "audio/webm",
	m4a: "audio/mp4",
	mp4: "audio/mp4",
	ogg: "audio/ogg",
	opus: "audio/ogg",
	mp3: "audio/mpeg",
	aac: "audio/aac",
	wav: "audio/wav",
	flac: "audio/flac"
};
function m(e, t) {
	return t.filter(({ ext: t, codec: n, videoCodec: r }) => {
		if (r && r !== "none") return e.canPlayType(`video/${t}; codecs="${r}, ${n}"`);
		let i = p[t];
		if (!i) return !1;
		let a = [
			"webm",
			"m4a",
			"mp4",
			"ogg",
			"opus"
		].includes(t);
		return e.canPlayType(a ? `${i}; codecs="${n}"` : i);
	});
}
async function h(e) {
	let t = await chrome.runtime.sendNativeMessage(o, { action: e });
	if (!t?.ok) throw Error("Native music request failed");
	return t.data;
}
function g(e, t) {
	let n = chrome.runtime.connectNative(o), r = !1;
	function i(e, i) {
		r || (r = !0, n.disconnect(), t(e, i));
	}
	n.onDisconnect.addListener(() => {
		let e = chrome.runtime.lastError;
		r || i(e ? "musicHostFailed" : "musicAnalyzeFailed");
	}), n.onMessage.addListener(({ ok: e, data: t }) => {
		!e || t?.event === "musicFailed" ? i("musicAnalyzeFailed") : t?.event === "musicResolved" ? i("", t) : t?.event === "complete" && i(t.playlistRequired ? "musicPlaylistUnsupported" : "musicNoAudio");
	});
	try {
		n.postMessage({
			action: "resolveMusic",
			url: e
		});
	} catch {
		i("musicHostFailed");
	}
	return () => {
		if (!r) {
			r = !0;
			try {
				n.postMessage({ action: "cancelAnalysis" });
			} catch {}
			n.disconnect();
		}
	};
}
// src/music/music-stream-session.js
var _ = "extensionMusicStreamSession", v = 32, y = 6e5, b = Promise.resolve();
function x(e) {
	let t = b.then(async () => {
		let t = (await chrome.storage.session.get(_))[_] ?? [];
		await chrome.storage.session.set({ [_]: e(t.filter((e) => e.until > Date.now())) });
	});
	return b = t.catch(() => {}), t;
}
async function S(e) {
	return await b, ((await chrome.storage.session.get(_))[_] ?? []).find((t) => t.id === e.id && t.source === e.url && t.until > Date.now())?.stream;
}
async function C(e, t) {
	let n = Date.now(), r = Number(new URL(t.url).searchParams.get("expire")), i = r > 0 ? Math.min(n + y, r * 1e3 - 3e4) : n + y;
	if (i <= n) return;
	let { url: a, codec: o, ext: s, videoCodec: c } = t, l = {
		id: e.id,
		source: e.url,
		until: i,
		stream: {
			url: a,
			codec: o,
			ext: s,
			videoCodec: c
		}
	};
	return x((e) => [l, ...e.filter((e) => e.id !== l.id)].slice(0, v));
}
async function w(e) {
	return x((t) => t.filter((t) => t.id !== e));
}
// src/music/player.js
function T(e, t, n) {
	let { tracks: r, settings: i } = l, a = null, o = Object.create(null), s = !0, f = 0, p = 0, h = 1, _ = !1, v = !1, y, b = () => r.find((e) => e.id === a);
	function x() {
		let e = b();
		navigator.mediaSession && (e !== y && (y = e, navigator.mediaSession.metadata = e ? new MediaMetadata({
			title: e.title || e.url,
			artist: e.artist,
			artwork: e.thumbnail ? [{ src: e.thumbnail }] : []
		}) : null), navigator.mediaSession.playbackState = !e || !v ? "none" : s ? "paused" : "playing"), t({
			tracks: r,
			settings: i,
			current: e,
			statuses: o,
			paused: s,
			elapsed: f,
			duration: p,
			volume: h,
			hasSource: v,
			remoteAvailable: _
		});
	}
	let T, E = 0, D, O, k = [], A = [], j;
	function M(t) {
		let n = r, s = i.volume !== t.settings.volume;
		if ({tracks: r, settings: i} = t, e && s && (h = i.volume, e.volume = h), a && !r.some((e) => e.id === a)) {
			let e = n.some((e) => r.some((t) => t.id === e.id)), t = n.findIndex((e) => e.id === a);
			F(), a = e ? r[Math.min(Math.max(0, t), r.length - 1)]?.id ?? null : null;
		}
		let c = new Set(r.map((e) => e.id));
		k = k.filter((e) => c.has(e)), A = A.filter((e) => c.has(e)), O && !c.has(O.id) && (O = null);
		for (let e of Object.keys(o)) c.has(e) || delete o[e];
		x();
	}
	function N() {
		e && (s = e.paused, f = e.currentTime, p = Number.isFinite(e.duration) ? e.duration : 0, x(), navigator.mediaSession?.setPositionState?.(p > 0 && f <= p ? {
			duration: p,
			position: f,
			playbackRate: e.playbackRate
		} : {}));
	}
	function P(t) {
		p && Number.isFinite(t) && (e.currentTime = Math.max(0, Math.min(p, t)), N());
	}
	function F() {
		E++, clearTimeout(j), D = null, T?.(), T = null, a && ["musicAnalyzing", "musicReconnecting"].includes(o[a]) && delete o[a], _ = !1, v = !1, e && (e.remote?.cancelWatchAvailability().catch(() => {}), e.pause(), e.removeAttribute("src"), e.load(), N());
	}
	async function I(t, r = !1, i = !1) {
		if (!t) return;
		if (a === t.id && e.hasAttribute("src") && !r) {
			let t = E;
			e.play().catch((e) => R(e, t));
			return;
		}
		a && a !== t.id && !i && (k = [...k.slice(-99), a], A = []), O?.id !== t.id && (O = null), F(), a = t.id;
		let s = E;
		o[t.id] = "musicAnalyzing", r && w(t.id).catch(() => {}), x();
		let c = r ? null : await S(t).catch(() => null);
		if (E === s) {
			if (c) L(t.id, c, s, { cached: !0 });
			else try {
				T = g(t.url, (r, i) => {
					if (E !== s) return;
					T = null;
					let [a, ...c] = i ? m(e, i.streams).slice(0, 3) : [];
					if (!a) {
						o[t.id] = r || "musicNoAudio", x();
						return;
					}
					let l = Object.fromEntries(Object.entries({
						title: i.title,
						artist: i.artist,
						thumbnail: i.thumbnail,
						duration: i.duration
					}).filter(([, e]) => e != null && e !== ""));
					u("metadata", {
						id: t.id,
						metadata: l
					}).catch(n), L(t.id, a, s, { alternatives: c });
				});
			} catch {
				o[t.id] = "musicHostFailed", x();
			}
		}
	}
	function L(t, n, r, { retried: i = !1, cached: a = !1, alternatives: s = [] } = {}) {
		D = {
			id: t,
			stream: n,
			retried: i,
			cached: a,
			alternatives: s,
			startedAt: performance.now()
		}, o[t] = "musicReady", e.src = n.url, v = !0, x(), e.play().catch((e) => R(e, r)), e.remote?.watchAvailability((e) => {
			E === r && (_ = e, x());
		}).then((t) => {
			E !== r && e.remote.cancelWatchAvailability(t).catch(() => {});
		}).catch(() => {});
	}
	function R(e, t) {
		E === t && e.name !== "AbortError" && (e.name === "NotAllowedError" ? (a && (o[a] = "musicPressPlay"), x()) : z());
	}
	function z() {
		let t = b(), n = D;
		if (!n && a && e.currentTime > 0 && (O = {
			id: a,
			seconds: e.currentTime
		}), !n && a && w(a).catch(() => {}), F(), n && !n.retried) {
			let e = E;
			o[n.id] = "musicReconnecting";
			let t = Math.max(500, 5500 - (performance.now() - n.startedAt));
			j = setTimeout(() => {
				E === e && L(n.id, n.stream, e, {
					...n,
					retried: !0
				});
			}, t);
		} else if (n?.alternatives.length) {
			let [e, ...t] = n.alternatives;
			L(n.id, e, E, {
				alternatives: t,
				retried: !0
			});
		} else n?.cached && t ? I(t, !0) : a && (o[a] = "musicPlaybackFailed");
		x();
	}
	function B(e, t) {
		let n = b();
		if (!r.length) return;
		if (t && i.repeat === "one" && n) {
			P(0), I(n);
			return;
		}
		let o = r.findIndex((e) => e.id === a);
		if (i.shuffle) {
			let t = (e < 0 ? k : A).pop(), i = r.find((e) => e.id === t);
			if (i) {
				a && (e < 0 ? A : k).push(a), I(i, !1, !0);
				return;
			}
			if (e < 0 && n) return;
		}
		let s = i.shuffle ? r.filter((e) => e.id !== a) : [];
		if (s.length) {
			I(s[Math.floor(Math.random() * s.length)]);
			return;
		}
		let c = o < 0 ? 0 : o + e;
		c >= 0 && c < r.length ? I(r[c]) : i.repeat === "all" && (r.length === 1 && P(0), I(r[(c + r.length) % r.length]));
	}
	function V(t) {
		h = Math.min(1, Math.max(0, t)), e.volume = h;
	}
	let H = !1, U = c((e) => {
		H = !0, M(e);
	});
	d().then((e) => {
		H || M(e);
	}).catch(n), e.onplay = e.onpause = e.ontimeupdate = e.ondurationchange = N, e.onplaying = function() {
		let e = b();
		D && e?.id === D.id && !D.cached && C(e, D.stream).catch(() => {}), D = null, a && (o[a] = "musicReady"), N(), O && O.id === a && (P(O.seconds), O = null);
	}, e.onended = () => {
		N(), B(1, !0);
	}, e.onerror = () => {
		e.error && e.hasAttribute("src") && z();
	}, window.addEventListener("pagehide", (e) => {
		e.persisted || (H = !0, U(), F());
	});
	let W = () => e.paused ? I(b() || r[0]) : e.pause(), G = {
		play: () => I(b() || r[0]),
		pause: () => e.pause(),
		previoustrack: () => B(-1, !1),
		nexttrack: () => B(1, !1),
		seekto: ({ seekTime: e }) => P(e),
		seekbackward: ({ seekOffset: t }) => P(e.currentTime - (t ?? 10)),
		seekforward: ({ seekOffset: t }) => P(e.currentTime + (t ?? 10))
	};
	if (navigator.mediaSession) for (let [e, t] of Object.entries(G)) try {
		navigator.mediaSession.setActionHandler(e, t);
	} catch {}
	return {
		play: I,
		advance: B,
		seek: P,
		setVolume: V,
		toggle: W
	};
}
// src/music/remote-playback.ts
var E = {
	NotFoundError: "musicRemoteMissing",
	NotSupportedError: "musicRemoteUnsupported",
	InvalidStateError: "musicRemoteDisabled",
	InvalidAccessError: "musicRemoteGesture",
	OperationError: "musicRemoteBusy",
	SecurityError: "musicRemoteDenied",
	NetworkError: "musicRemoteNetwork"
};
function D(e, t, n) {
	let r = e.remote;
	if (!r || typeof r.prompt != "function") return t.hidden = !0, () => {};
	let i = !1, o = !1, s = !1, c = 0, l = r.state;
	function u() {
		let e = r.state === "connected", c = r.state === "connecting", u = s || c;
		t.toggleAttribute("disabled", !i || u), t.toggleAttribute("primary", e), t.ariaBusy = String(u), t.ariaPressed = String(e), t.title = t.ariaLabel = a(e ? "musicRemoteConnected" : c ? "musicRemoteConnecting" : o ? "musicRemoteAvailable" : "musicRemote"), !i || r.state !== l && (e || c) ? n.textContent = "" : l === "connecting" && r.state === "disconnected" && !n.textContent && (n.textContent = a("musicRemoteFailed")), l = r.state;
	}
	for (let e of [
		"connecting",
		"connect",
		"disconnect"
	]) r.addEventListener(e, u);
	return t.onclick = async () => {
		if (!i || s || r.state === "connecting") return;
		let e = c;
		n.textContent = "", s = !0;
		try {
			let e = r.prompt();
			u(), await e;
		} catch (t) {
			let r = t instanceof Error ? t.name : "";
			e === c && r !== "NotAllowedError" && (n.textContent = a(E[r] ?? "musicRemoteFailed"));
		} finally {
			s = !1, u();
		}
	}, u(), (e, t) => {
		(i !== e || o !== t) && (i !== e && c++, i = e, o = t, u());
	};
}
// src/music/icons.ts
var O = {
	shuffle: "shuffle",
	previous: "skip-back",
	play: "play",
	pause: "pause",
	next: "skip-forward",
	repeat: "repeat",
	one: "repeat-1",
	volume: "volume-2",
	remote: "monitor",
	artwork: "list-video"
};
// src/music/music-m3u.js
function k(e) {
	let t = e.replace(/^\uFEFF/, "").split(/\r?\n/).map((e) => e.trim());
	if (t.some((e) => /^#EXT-X-/i.test(e))) return [];
	let n = [], r = {};
	for (let e of t) {
		if (!e) continue;
		let t = /^#EXTINF:([^,]*),(.*)$/i.exec(e);
		if (t) {
			let [e, n] = t[2].includes(" - ") ? t[2].split(/ - (.*)/s) : ["", t[2]];
			r = {
				title: n,
				artist: e,
				duration: Number.parseFloat(t[1])
			};
		} else if (e.startsWith("#EXTART:")) r.artist = e.slice(8);
		else if (e.startsWith("#EXTTITLE:")) r.title = e.slice(10);
		else if (!e.startsWith("#")) {
			let t = s({
				...r,
				url: e
			});
			t && n.push(t), r = {};
		}
	}
	return n;
}
function A(e) {
	let t = ["#EXTM3U"];
	for (let n of e) {
		let e = s(n);
		if (!e) continue;
		let [r, i] = [e.artist, e.title].map((e) => e.replace(/[\r\n]/g, " "));
		t.push(`#EXTINF:${e.duration ?? -1},${[r, i].filter(Boolean).join(" - ")}`), (r || i.includes(" - ")) && t.push(`#EXTART:${r}`, `#EXTTITLE:${i}`), t.push(e.url);
	}
	return t.join("\n") + "\n";
}
// src/music/playlist-menu.ts
function j(t, n) {
	let o = document.createElement("div"), c = document.createElement("div");
	c.className = "playlist-menu", c.popover = "auto";
	let l = document.createElement("dialog");
	l.className = "playlist-dialog";
	let d = document.createElement("div");
	d.setAttribute("role", "alert");
	let p = document.createElement("input");
	p.type = "url", p.placeholder = "https://", p.required = !0;
	let m = document.createElement("input");
	m.type = "file", m.accept = ".m3u,.m3u8", m.hidden = !0;
	let g = !1;
	function _(e, t, n = !1) {
		let r = document.createElement("vi-button");
		return r.textContent = e, r.toggleAttribute("primary", n), r.onclick = () => {
			g || r.hasAttribute("disabled") || (c.contains(r) && c.hidePopover(), t());
		}, r;
	}
	function v(t, n, ...r) {
		let i = document.createElement("div");
		i.className = "playlist-actions", i.append(_(a("cancel"), () => l.close()), ...r), d.textContent = "", l.setAttribute("aria-label", t), l.replaceChildren(n, d, i), e(l);
	}
	l.oncancel = (e) => {
		g && e.preventDefault();
	}, l.onclose = () => l.replaceChildren();
	async function y(e, t) {
		if (g) return;
		g = !0;
		let r = l.querySelectorAll("vi-button");
		r.forEach((e) => e.toggleAttribute("disabled", !0));
		try {
			await u(e, { tracks: t }), l.open && l.close();
		} catch {
			l.open ? d.textContent = a("musicOperationFailed") : n();
		} finally {
			g = !1, r.forEach((e) => e.toggleAttribute("disabled", !1));
		}
	}
	function b() {
		let e = s({ url: p.value });
		e ? y("append", [e]) : d.textContent = a("musicInvalidUrl");
	}
	p.onkeydown = (e) => {
		e.key === "Enter" && !e.isComposing && b();
	};
	async function x(e) {
		g = !0;
		let r;
		try {
			r = (await e()).map(s).filter(Boolean);
		} catch {
			n();
			return;
		} finally {
			g = !1;
		}
		let i = t().length;
		if (r.length && !i) return y("append", r);
		let o = document.createElement("div");
		r.length ? (o.textContent = a("musicImportCounts", {
			current: i,
			incoming: r.length
		}), v(a("musicImportTitle"), o, _(a("musicReplace"), () => y("replace", r)), _(a("musicAdd"), () => y("append", r), !0))) : (o.textContent = a("musicInvalidPlaylist"), v(a("musicImportTitle"), o));
	}
	m.onchange = () => {
		let e = m.files?.[0];
		m.value = "", e && x(async () => k(await e.text()));
	};
	let S = _(a("musicSavePlaylist"), () => {
		let e = new Blob([A(t())], { type: "audio/x-mpegurl;charset=utf-8" }), n = document.createElement("a"), r = URL.createObjectURL(e);
		n.href = r, n.download = "music.m3u8", n.click(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
	}), C = _(a("musicImportGui"), () => x(async () => (await h("readGuiMusic")).tracks));
	C.hidden = !0;
	function w() {
		if (g || l.open) return;
		let e = document.createElement("label");
		p.value = "", e.append(a("musicUrl"), p), v(a("musicAdd"), e, _(a("musicAdd"), b, !0)), p.focus();
	}
	c.append(i(f(_(a("musicAdd"), w), "list-plus"), f(_(a("musicOpenPlaylist"), () => m.click()), "folder-open"), f(S, "save"), f(C, "list-video")));
	let T = !1, E = _("", () => {
		if (T) {
			T = !1, c.hidePopover();
			return;
		}
		if (c.matches(":popover-open")) {
			c.hidePopover();
			return;
		}
		let e = E.getBoundingClientRect();
		c.style.right = Math.max(8, innerWidth - e.right) + "px", c.style.bottom = innerHeight - e.top + 6 + "px", S.toggleAttribute("disabled", !t().length), c.showPopover(), h("musicImportCapability").then((e) => {
			C.hidden = e.available !== !0;
		}).catch(() => {
			C.hidden = !0;
		});
	});
	return E.onpointerdown = () => {
		T = c.matches(":popover-open");
	}, E.onkeydown = () => {
		T = !1;
	}, f(E, "ellipsis"), E.title = a("musicMore"), E.setAttribute("aria-label", E.title), E.setAttribute("aria-expanded", "false"), c.ontoggle = () => {
		let e = c.matches(":popover-open");
		E.setAttribute("aria-expanded", String(e)), r(c, e);
	}, o.append(E, m, c), document.getElementById("app").append(l), {
		anchor: o,
		openAdd: w
	};
}
// src/music/main.ts
var M = document.getElementById("app");
M.innerHTML = "\n  <ol id=\"tracks\"></ol>\n  <div id=\"empty\" hidden><vi-button id=\"add\" primary></vi-button></div>\n  <footer>\n    <div role=\"status\" id=\"notice\"></div>\n    <div role=\"status\" id=\"remote-notice\"></div>\n    <div class=\"player-info\"><div id=\"now\"></div>\n      <div id=\"volume\"><vi-button id=\"sound\"></vi-button>\n        <input hidden id=\"level\" type=\"range\" min=\"0\" max=\"1\" step=\".01\"></div>\n      <vi-button id=\"remote\"></vi-button>\n    </div>\n    <div class=\"progress\"><span id=\"elapsed\"></span>\n      <input id=\"seek\" type=\"range\" min=\"0\" step=\"any\"><span id=\"duration\"></span></div>\n    <div class=\"transport\">\n      <vi-button id=\"shuffle\"></vi-button><vi-button id=\"previous\"></vi-button>\n      <vi-button primary id=\"toggle\"></vi-button><vi-button id=\"next\"></vi-button>\n      <vi-button id=\"repeat\"></vi-button>\n    </div>\n  </footer>\n  <audio preload=\"none\"></audio>";
var N = M.querySelector("footer");
M.insertBefore(i(t(N)), M.querySelector("audio"));
var P = (e) => document.getElementById(e), F = P("seek"), I = P("level"), L = M.querySelector("audio"), R = P("tracks"), z = [], B = "", V, H, U;
function W() {
	P("notice").textContent = a("musicOperationFailed");
}
function G(e, t) {
	P("notice").textContent = "", u(e, t).catch(W);
}
function K(e) {
	G("settings", { settings: e });
}
function q(e) {
	return e == null || !Number.isFinite(e) ? "–:––" : Math.floor(e / 60) + ":" + String(Math.floor(e % 60)).padStart(2, "0");
}
function J(e, t, n, r) {
	let i = P(e);
	i.dataset.icon !== t && (i.dataset.icon = t, i.replaceChildren(), f(i, O[t])), i.dataset.label !== n && (i.dataset.label = n, i.ariaLabel = i.title = a(n)), r !== void 0 && (i.ariaPressed = String(r), i.toggleAttribute("primary", r));
}
function Y(e, t) {
	let n = document.createElement("span");
	if (n.className = "art", f(n, "music"), e?.thumbnail) {
		let t = new Image();
		t.referrerPolicy = "no-referrer", t.loading = "lazy", t.alt = "", t.src = e.thumbnail, t.onerror = () => t.remove(), n.append(t);
	}
	let r = document.createElement("span");
	r.className = "info";
	let i = document.createElement("strong");
	i.textContent = i.title = e?.title || e?.url || a("musicTitle");
	let o = document.createElement("small");
	return o.textContent = t && t !== "musicReady" ? a(t) : e?.artist || "", r.append(i, o), [n, r];
}
function X() {
	B = "", R.querySelectorAll("[data-drop]").forEach((e) => e.removeAttribute("data-drop"));
}
function Z(e, t, n) {
	let { id: r } = e, i = document.createElement("li"), o = document.createElement("span");
	f(o, "grip-vertical"), o.title = a("musicDrag"), o.draggable = !0, o.hidden = z.length < 2, o.ondragstart = (e) => {
		B = r, e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", r);
	}, o.ondragend = X, i.ondragover = (e) => {
		if (!B || B === r) return;
		e.preventDefault();
		let t = i.getBoundingClientRect();
		i.dataset.drop = e.clientY >= t.top + t.height / 2 ? "after" : "before";
	}, i.ondragleave = (e) => {
		i.contains(e.relatedTarget) || delete i.dataset.drop;
	}, i.ondrop = (e) => {
		e.preventDefault(), B && B !== r && G("move", {
			id: B,
			targetId: r,
			after: i.dataset.drop === "after"
		}), X();
	};
	let s = document.createElement("button");
	s.ariaCurrent = String(r === n.current?.id), s.onclick = () => void Q.play(e), s.onkeydown = (e) => {
		if (!e.altKey || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
		e.preventDefault();
		let n = e.key === "ArrowDown", i = z[t + (n ? 1 : -1)];
		i && G("move", {
			id: r,
			targetId: i.id,
			after: n
		});
	}, s.dataset.track = r;
	let c = n.statuses[r];
	if (s.append(...Y(e, c), q(e.duration)), i.append(o, s), c && ![
		"musicAnalyzing",
		"musicReconnecting",
		"musicReady",
		"musicPressPlay",
		"musicPlaylistUnsupported"
	].includes(c)) {
		let t = document.createElement("vi-button");
		t.textContent = a("musicRetry"), t.onclick = () => void Q.play(e, !0), i.append(t);
	}
	let l = document.createElement("vi-button");
	return f(l, "x"), l.ariaLabel = l.title = a("musicRemove"), l.onclick = () => G("remove", { id: r }), i.append(l), i;
}
function ee(e) {
	let { current: t, settings: r, elapsed: i, duration: a, paused: o } = e, s = t && e.statuses[t.id];
	if (z !== e.tracks || t !== V || H !== s) {
		let n = document.activeElement?.dataset.track;
		z = e.tracks, R.hidden = !z.length, P("empty").hidden = !!z.length, R.replaceChildren(...z.map((t, n) => Z(t, n, e))), n && Array.from(R.querySelectorAll("button")).find((e) => e.dataset.track === n)?.focus(), P("now").replaceChildren(...Y(t, s)), V = t, H = s;
		for (let e of [
			"previous",
			"toggle",
			"next"
		]) P(e).toggleAttribute("disabled", !z.length);
	}
	if (r !== U) {
		U = r, J("shuffle", "shuffle", "musicShuffle", r.shuffle);
		let t = r.repeat;
		J("repeat", t === "one" ? "one" : "repeat", {
			off: "musicRepeatOff",
			one: "musicRepeatOne",
			all: "musicRepeatAll"
		}[t], t !== "off"), P("shuffle").onclick = () => K({ shuffle: !r.shuffle }), P("repeat").onclick = () => K({ repeat: {
			off: "all",
			all: "one",
			one: "off"
		}[t] }), I.valueAsNumber = e.volume;
	}
	J("toggle", o ? "play" : "pause", o ? "musicPlay" : "musicPause"), te(e.hasSource, e.remoteAvailable), n(P("elapsed"), q(i)), n(P("duration"), q(a || t?.duration)), F.disabled = !a, F.max = String(a || 1), F.valueAsNumber = i, F.ariaValueText = q(i);
}
J("remote", "remote", "musicRemote");
var te = D(L, P("remote"), P("remote-notice")), Q = T(L, ee, W), $ = j(() => z, W);
M.querySelector(".player-info").append($.anchor), J("add", "artwork", "musicAdd"), P("add").append(a("musicAdd")), P("add").onclick = $.openAdd, M.querySelector("footer").ariaLabel = a("musicPlayer"), J("previous", "previous", "musicPrevious"), J("next", "next", "musicNext"), J("sound", "volume", "musicVolume"), P("toggle").onclick = Q.toggle, P("previous").onclick = () => Q.advance(-1, !1), P("next").onclick = () => Q.advance(1, !1), F.ariaLabel = a("rangePlayhead"), F.oninput = () => Q.seek(F.valueAsNumber), I.ariaLabel = a("musicVolume"), I.oninput = () => Q.setVolume(I.valueAsNumber), I.onchange = () => K({ volume: I.valueAsNumber }), P("sound").onclick = () => {
	I.hidden = !I.hidden;
}, P("volume").onwheel = (e) => {
	e.preventDefault(), I.valueAsNumber -= Math.sign(e.deltaY) * .05, Q.setVolume(I.valueAsNumber), K({ volume: I.valueAsNumber });
}, document.addEventListener("keydown", (e) => {
	e.key === "Escape" && (I.hidden = !0);
}), document.addEventListener("pointerdown", (e) => {
	P("volume").contains(e.target) || (I.hidden = !0);
});
