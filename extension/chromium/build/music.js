import { B as e, C as t, Dt as n, Et as r, F as i, J as a, L as o, N as s, Ot as c, P as l, Q as u, S as ee, St as d, Tt as te, U as f, V as ne, W as re, X as p, Y as m, Z as ie, _ as ae, _t as h, b as g, dt as _, et as v, ft as oe, gt as y, ht as se, j as b, m as x, mt as S, n as C, nt as ce, o as le, ot as w, pt as T, q as E, rt as D, t as ue, tt as de, v as fe, vt as pe, w as O, wt as k, xt as A } from "./chunks/framework7-interaction-policy-BochnyzF.js";
import { t as j } from "./chunks/PlaylistPlay-DX_DG3Dk.js";
import { n as M, t as N } from "./chunks/i18n-CED-VmuF.js";
import { a as me, c as he, i as ge, r as _e, s as ve, t as P } from "./chunks/native-host-Dq6s0qJ0.js";
// src/music/music-resolution.js
var F = {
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
function ye(e, t) {
	return t.find(({ ext: t, codec: n, videoCodec: r }) => {
		if (r && r !== "none") return e.canPlayType(`video/${t}; codecs="${r}, ${n}"`);
		let i = F[t];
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
async function be(e) {
	let t = await chrome.runtime.sendNativeMessage(P, { action: e });
	if (!t?.ok) throw Error("Native music request failed");
	return t.data;
}
function xe(e, t) {
	let n = chrome.runtime.connectNative(P), r = !1;
	function i(e, i) {
		r || (r = !0, n.disconnect(), t(e, i));
	}
	n.onDisconnect.addListener(() => {
		let e = chrome.runtime.lastError;
		r || i(e ? "musicHostFailed" : "musicAnalyzeFailed");
	}), n.onMessage.addListener(({ ok: e, data: t }) => {
		!e || t?.event === "musicFailed" ? i("musicAnalyzeFailed") : t?.event === "musicResolved" ? i("", t) : t?.event === "complete" && i("musicNoAudio");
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
// src/music/music-m3u.js
function Se(e) {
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
			let t = me({
				...r,
				url: e
			});
			t && n.push(t), r = {};
		}
	}
	return n;
}
function Ce(e) {
	let t = ["#EXTM3U"];
	for (let n of e) {
		let e = me(n);
		if (!e) continue;
		let [r, i] = [e.artist, e.title].map((e) => e.replace(/[\r\n]/g, " "));
		t.push(`#EXTINF:${e.duration ?? -1},${[r, i].filter(Boolean).join(" - ")}`), (r || i.includes(" - ")) && t.push(`#EXTART:${r}`, `#EXTTITLE:${i}`), t.push(e.url);
	}
	return t.join("\n") + "\n";
}
// src/music/music-stream-session.js
var I = "extensionMusicStreamSession", L = 32, R = 6e5, z = Promise.resolve();
function we(e) {
	let t = z.then(async () => {
		let t = (await chrome.storage.session.get(I))[I] ?? [];
		await chrome.storage.session.set({ [I]: e(t.filter((e) => e.until > Date.now())) });
	});
	return z = t.catch(() => {}), t;
}
async function Te(e) {
	return ((await chrome.storage.session.get(I))[I] ?? []).find((t) => t.id === e.id && t.source === e.url && t.until > Date.now())?.stream;
}
async function Ee(e, t) {
	let n = Date.now(), r = Number(new URL(t.url).searchParams.get("expire")), i = r > 0 ? Math.min(n + R, r * 1e3 - 3e4) : n + R;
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
	return we((e) => [l, ...e.filter((e) => e.id !== l.id)].slice(0, L));
}
async function B(e) {
	return we((t) => t.filter((t) => t.id !== e));
}
// ../assets/icons/Shuffle.svg?raw
var De = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M10.6 7.4 8.5 5.3 7.1 6.7l2.1 2.1L3 15v3h3l5.6-5.6-1.4-1.4L5.2 16H5v-.2l5.6-5.6zm6.4-2.4v3h-2.2l-2.3 2.3 1.4 1.4L15.6 10H17v3l4-4-4-4zm-3.1 7.3-1.4 1.4 2.3 2.3H17v3l4-4-4-4v3h-1.4l-1.7-1.7z\"/></svg>", Oe = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M6 6h2v12H6V6zm3.5 6 8.5 6V6l-8.5 6z\"/></svg>", ke = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Play\">\n  <path d=\"M8,5.14V19.14L19,12.14L8,5.14Z\" fill=\"currentColor\"/>\n</svg>\n", Ae = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\">\n  <path fill=\"currentColor\" d=\"M6 19h4V5H6v14Zm8-14v14h4V5h-4Z\"/>\n</svg>\n", V = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M16 6h2v12h-2V6zM6 18l8.5-6L6 6v12z\"/></svg>", H = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z\"/></svg>", U = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zM12 9h1.5v6H12v-4.2l-1 .7-.7-1.1L12 9z\"/></svg>", W = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"VolumeHigh\">\n  <path d=\"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z\" fill=\"currentColor\"/>\n</svg>\n", je = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Monitor\">\n  <path d=\"M21,16H3V4H21M21,2H3C1.89,2 1,2.89 1,4V16A2,2 0 0,0 3,18H10V20H8V22H16V20H14V18H21A2,2 0 0,0 23,16V4C23,2.89 22.1,2 21,2Z\" fill=\"currentColor\"/>\n</svg>\n", G = u("<span aria-hidden=\"true\">⋯</span>"), Me = u("<span class=\"glyph svelte-a1wuj5\" aria-hidden=\"true\"></span>");
function K(e, t) {
	let n = {
		shuffle: De,
		previous: Oe,
		play: ke,
		pause: Ae,
		next: V,
		repeat: H,
		one: U,
		volume: W,
		remote: je,
		artwork: j
	}, r = O(t, "pressed", 3, void 0), i = O(t, "disabled", 3, !1), a = O(t, "onwheel", 3, void 0);
	x(e, {
		type: "button",
		class: "music-icon-button",
		get "aria-label"() {
			return t.label;
		},
		get title() {
			return t.label;
		},
		get "aria-pressed"() {
			return r();
		},
		get disabled() {
			return i();
		},
		get onClick() {
			return t.onClick;
		},
		get onwheel() {
			return a();
		},
		children: (e, r) => {
			var i = ie(), a = se(i), o = (e) => {
				var t = G();
				p(e, t);
			}, s = (e) => {
				var r = Me();
				f(r, () => n[t.icon].replace(/<\?xml[^?]*\?>\s*/, ""), !0), c(r), p(e, r);
			};
			E(a, (e) => {
				t.icon === "menu" ? e(o) : n[t.icon] && e(s, 1);
			}), p(e, i);
		},
		$$slots: { default: !0 }
	});
}
// src/music/MusicApp.svelte
var Ne = u("<span class=\"drag-handle svelte-1u8lpbl\" role=\"img\" draggable=\"true\">⠿</span>"), Pe = u("<img alt=\"\" referrerpolicy=\"no-referrer\" class=\"svelte-1u8lpbl\"/>"), Fe = u("<li><!> <button type=\"button\" class=\"track svelte-1u8lpbl\"><span class=\"art svelte-1u8lpbl\"><!></span> <span class=\"info svelte-1u8lpbl\"><strong class=\"svelte-1u8lpbl\"> </strong> <span class=\"svelte-1u8lpbl\"> </span></span> <span class=\"time svelte-1u8lpbl\"> </span></button> <div class=\"track-actions svelte-1u8lpbl\"><!> <!></div></li>"), Ie = u("<div class=\"notice\" role=\"status\"> </div>"), Le = u("<div class=\"flyout volume svelte-1u8lpbl\"><input type=\"range\" min=\"0\" max=\"1\" step=\"0.01\" class=\"svelte-1u8lpbl\"/></div>"), Re = u("<hr class=\"svelte-1u8lpbl\"/><!>", 1), ze = u("<div class=\"flyout menu svelte-1u8lpbl\"><!> <hr class=\"svelte-1u8lpbl\"/> <!> <!> <!></div>"), Be = u("<main class=\"svelte-1u8lpbl\"><ul class=\"tracks svelte-1u8lpbl\"></ul> <footer class=\"svelte-1u8lpbl\"><!> <div class=\"player-info svelte-1u8lpbl\"><span class=\"art svelte-1u8lpbl\"><!></span> <div class=\"info svelte-1u8lpbl\"><strong class=\"svelte-1u8lpbl\"> </strong> <span class=\"svelte-1u8lpbl\"> </span></div> <div class=\"flyout-anchor svelte-1u8lpbl\"><!> <!></div> <!> <div class=\"flyout-anchor svelte-1u8lpbl\"><!> <!></div></div> <div class=\"progress svelte-1u8lpbl\"><span class=\"svelte-1u8lpbl\"> </span> <input type=\"range\" min=\"0\" step=\"any\" class=\"svelte-1u8lpbl\"/> <span class=\"svelte-1u8lpbl\"> </span></div> <div class=\"transport svelte-1u8lpbl\"><!> <!> <!> <!> <!></div></footer> <audio preload=\"none\"></audio> <input type=\"file\" hidden=\"\" accept=\".m3u,.m3u8\"/></main>"), Ve = u("<div role=\"alert\"> </div>"), He = u("<!> <dialog class=\"svelte-1u8lpbl\"><form class=\"svelte-1u8lpbl\"><label class=\"svelte-1u8lpbl\"> <input type=\"url\" required=\"\" placeholder=\"https://\" class=\"svelte-1u8lpbl\"/></label> <!> <div class=\"dialog-actions svelte-1u8lpbl\"><!> <!></div></form></dialog> <dialog class=\"svelte-1u8lpbl\"><div> </div> <!> <div class=\"dialog-actions svelte-1u8lpbl\"><!> <!> <!></div></dialog>", 1);
function Ue(a, u) {
	r(u, !0);
	let f = matchMedia("(prefers-color-scheme: dark)"), ie = d(_e), g = k(() => w(ie).tracks), C = k(() => w(ie).settings), de = d(pe(f.matches)), O = d(null), j = k(() => w(g).find((e) => e.id === w(O))), N = pe({}), P = d(!0), F = d(0), I = d(0), L = d(""), R = d(""), z = d(1), we = d(!1), De = d(!1), Oe = d(!1), ke = d(""), Ae = d([]), V = d(!1), H = d(null), U = d(null), W, je, G, Me, Ue, q = d(void 0), J, Y = 0, X, We, Ge, Ke = () => {};
	function qe(e) {
		let t = w(g), n = w(C).volume !== e.settings.volume;
		if (A(ie, e), w(q) && n && (A(z, w(C).volume, !0), w(q).volume = w(z)), w(O) && !w(g).some((e) => e.id === w(O))) {
			let e = t.some((e) => w(g).some((t) => t.id === e.id)), n = t.findIndex((e) => e.id === w(O));
			Ze(), A(O, e ? w(g)[Math.min(Math.max(0, n), w(g).length - 1)]?.id ?? null : null, !0);
		}
		let r = new Set(w(g).map((e) => e.id));
		for (let e of Object.keys(N)) r.has(e) || delete N[e];
	}
	t(() => {
		let e = !1, t = !0;
		Ke = he((t) => {
			e = !0, qe(t);
		}), ve().then((n) => {
			t && !e && qe(n);
		}).catch(Je);
		let n = (e) => {
			A(de, e.matches, !0);
		};
		f.addEventListener("change", n);
		let r = (e) => {
			(w(L) === "volume" || e.deltaY !== 0) && (e.preventDefault(), st(w(z) - Math.sign(e.deltaY) * .05), ct());
		};
		Ue.addEventListener("wheel", r, { passive: !1 });
		let i = {
			play: () => w(j) && void $(w(j)),
			pause: () => w(q).pause(),
			previoustrack: () => ot(-1, !1),
			nexttrack: () => ot(1, !1),
			seekto: ({ seekTime: e }) => Ye(e),
			seekbackward: ({ seekOffset: e }) => Ye(w(q).currentTime - (e ?? 10)),
			seekforward: ({ seekOffset: e }) => Ye(w(q).currentTime + (e ?? 10))
		};
		if (navigator.mediaSession) for (let [e, t] of Object.entries(i)) try {
			navigator.mediaSession.setActionHandler(e, t);
		} catch {}
		return () => {
			if (t = !1, f.removeEventListener("change", n), Ue?.removeEventListener("wheel", r), navigator.mediaSession) for (let e of Object.keys(i)) try {
				navigator.mediaSession.setActionHandler(e, null);
			} catch {}
		};
	}), oe(() => {
		navigator.mediaSession && (navigator.mediaSession.metadata = w(j) ? new MediaMetadata({
			title: w(j).title || w(j).url,
			artist: w(j).artist,
			artwork: w(j).thumbnail ? [{ src: w(j).thumbnail }] : []
		}) : null, navigator.mediaSession.playbackState = !w(j) || !w(De) ? "none" : w(P) ? "paused" : "playing");
	});
	function Je() {
		A(R, "musicOperationFailed");
	}
	async function Z(e, t) {
		A(R, "");
		try {
			return await ge(e, t), !0;
		} catch {
			return Je(), !1;
		}
	}
	function Q() {
		w(q) && (A(P, w(q).paused, !0), A(F, w(q).currentTime, !0), A(I, Number.isFinite(w(q).duration) ? w(q).duration : 0, !0), navigator.mediaSession?.setPositionState?.(w(I) > 0 && w(F) <= w(I) ? {
			duration: w(I),
			position: w(F),
			playbackRate: w(q).playbackRate
		} : {}));
	}
	function Ye(e) {
		w(I) && Number.isFinite(e) && (w(q).currentTime = Math.max(0, Math.min(w(I), e)), Q());
	}
	function Xe(e) {
		if (!Number.isFinite(e)) return "–:––";
		let t = Math.floor(e);
		return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
	}
	function Ze() {
		Y++, clearTimeout(We), X = null, J?.(), J = null, w(O) && ["musicAnalyzing", "musicReconnecting"].includes(N[w(O)]) && delete N[w(O)], A(we, !1), A(De, !1), w(q) && (w(q).remote?.cancelWatchAvailability().catch(() => {}), w(q).pause(), w(q).removeAttribute("src"), w(q).load(), Q());
	}
	async function $(e, t = !1) {
		if (!e) return;
		if (w(O) === e.id && w(q).hasAttribute("src") && !t) {
			let e = Y;
			w(q).play().catch((t) => $e(t, e));
			return;
		}
		Ze(), A(O, e.id, !0);
		let n = Y;
		N[e.id] = "musicAnalyzing", t && B(e.id).catch(() => {});
		let r = t ? null : await Te(e).catch(() => null);
		if (Y === n) {
			if (r) Qe(e.id, r, n, { cached: !0 });
			else try {
				J = xe(e.url, (t, r) => {
					if (Y !== n) return;
					J = null;
					let i = r && ye(w(q), r.streams);
					if (!i) {
						N[e.id] = t || "musicNoAudio";
						return;
					}
					let a = Object.fromEntries(Object.entries({
						title: r.title,
						artist: r.artist,
						thumbnail: r.thumbnail,
						duration: r.duration
					}).filter(([, e]) => e != null && e !== ""));
					ge("metadata", {
						id: e.id,
						metadata: a
					}).catch(Je), Qe(e.id, i, n);
				});
			} catch {
				N[e.id] = "musicHostFailed";
			}
		}
	}
	function Qe(e, t, n, { retried: r = !1, cached: i = !1 } = {}) {
		X = {
			id: e,
			stream: t,
			retried: r,
			cached: i,
			startedAt: performance.now()
		}, N[e] = "musicReady", w(q).src = t.url, A(De, !0), w(q).play().catch((e) => $e(e, n)), w(q).remote?.watchAvailability((e) => {
			Y === n && A(we, e, !0);
		}).then((e) => {
			Y !== n && w(q).remote.cancelWatchAvailability(e).catch(() => {});
		}).catch(() => {});
	}
	function $e(e, t) {
		Y !== t || ["AbortError", "NotAllowedError"].includes(e.name) || et();
	}
	function et() {
		let e = X;
		if (Ze(), e && !e.retried) {
			let t = Y;
			N[e.id] = "musicReconnecting";
			let n = Math.max(500, 5500 - (performance.now() - e.startedAt));
			We = setTimeout(() => {
				Y === t && Qe(e.id, e.stream, t, {
					retried: !0,
					cached: e.cached
				});
			}, n);
		} else e?.cached && w(j) ? $(w(j), !0) : w(O) && (N[w(O)] = "musicPlaybackFailed");
	}
	function tt() {
		X && w(j)?.id === X.id && !X.cached && Ee(w(j), X.stream).catch(() => {}), X = null, Q();
	}
	function nt(e, t) {
		A(H, t, !0), e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", t);
	}
	function rt(e, t) {
		if (!w(H) || w(H) === t) return;
		e.preventDefault(), e.dataTransfer.dropEffect = "move";
		let n = e.currentTarget.getBoundingClientRect();
		A(U, {
			id: t,
			after: e.clientY >= n.top + n.height / 2
		}, !0);
	}
	function it() {
		A(H, null), A(U, null);
	}
	function at(e, t) {
		w(H) && w(U)?.id === t && (e.preventDefault(), Z("move", {
			id: w(H),
			targetId: t,
			after: w(U).after
		}), it());
	}
	function ot(e, t) {
		if (!w(g).length) return;
		if (t && w(C).repeat === "one" && w(j)) {
			Ye(0), $(w(j));
			return;
		}
		let n = w(g).findIndex((e) => e.id === w(O)), r = w(C).shuffle ? w(g).filter((e) => e.id !== w(O)) : [];
		if (r.length) {
			$(r[Math.floor(Math.random() * r.length)]);
			return;
		}
		let i = n < 0 ? 0 : n + e;
		i >= 0 && i < w(g).length ? $(w(g)[i]) : w(C).repeat === "all" && (w(g).length === 1 && Ye(0), $(w(g)[(i + w(g).length) % w(g).length]));
	}
	function st(e) {
		A(z, Math.min(1, Math.max(0, e)), !0), w(q).volume = w(z);
	}
	function ct() {
		Z("settings", { settings: { volume: w(z) } });
	}
	function lt(e) {
		let t = N[e?.id];
		return t && t !== "musicReady" ? M(t) : e?.artist || "";
	}
	function ut() {
		A(L, w(L) === "menu" ? "" : "menu", !0), w(L) === "menu" && !Ge && (Ge = be("musicImportCapability").then((e) => {
			A(Oe, e.available === !0);
		}).catch(() => {
			A(Oe, !1);
		}).finally(() => {
			Ge = null;
		}));
	}
	function dt() {
		A(L, ""), A(ke, ""), A(R, ""), W.showModal(), je.focus();
	}
	async function ft(e) {
		e.preventDefault();
		let t = me({ url: w(ke) });
		if (!t) A(R, "musicInvalidUrl");
		else {
			A(V, !0);
			try {
				await Z("append", { tracks: [t] }) && W.close();
			} finally {
				A(V, !1);
			}
		}
	}
	async function pt(e) {
		let t = e.map(me).filter(Boolean);
		t.length ? w(g).length ? (A(Ae, t), G.showModal()) : await Z("append", { tracks: t }) : A(R, "musicInvalidPlaylist");
	}
	async function mt(e) {
		A(V, !0);
		try {
			await Z(e, { tracks: w(Ae) }) && G.close();
		} finally {
			A(V, !1);
		}
	}
	async function ht(e) {
		let t = e.currentTarget.files[0];
		if (e.currentTarget.value = "", t) try {
			await pt(Se(await t.text()));
		} catch {
			Je();
		}
	}
	async function gt() {
		A(L, "");
		try {
			await pt((await be("readGuiMusic")).tracks);
		} catch {
			Je();
		}
	}
	function _t() {
		A(L, "");
		let e = URL.createObjectURL(new Blob([Ce(w(g))], { type: "audio/x-mpegurl;charset=utf-8" })), t = document.createElement("a");
		t.href = e, t.download = "music.m3u8", t.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
	}
	function vt() {
		Ke(), Ze();
	}
	ee(vt);
	var yt = He();
	D("pagehide", T, (e) => {
		e.persisted || vt();
	}), D("keydown", T, (e) => {
		e.key === "Escape" && A(L, "");
	});
	var bt = se(yt);
	ae(bt, {
		name: "yt-dlp-gui Music",
		id: "me.kannagi.ytdlpgui.music",
		theme: "md",
		get touch() {
			return ue;
		},
		get dark() {
			return w(de);
		},
		children: (t, r) => {
			fe(t, {
				main: !0,
				children: (t, r) => {
					le(t, {
						name: "music",
						noSwipeback: !0,
						children: (t, r) => {
							var a = Be(), s = S(a);
							re(s, 21, () => w(g), (e) => e.id, (e, t) => {
								var r = Fe();
								let a;
								var o = S(r), s = (e) => {
									var n = Ne();
									_((e, t) => {
										i(n, "aria-label", e), i(n, "title", t);
									}, [() => M("musicDrag"), () => M("musicDrag")]), D("dragstart", n, (e) => nt(e, w(t).id)), D("dragend", n, it), p(e, n);
								};
								E(o, (e) => {
									w(g).length > 1 && e(s);
								});
								var l = h(o, 2), u = S(l), ee = S(u), d = (e) => {
									var n = Pe();
									_(() => i(n, "src", w(t).thumbnail)), p(e, n);
								}, te = (e) => {
									var t = v("♫");
									p(e, t);
								};
								E(ee, (e) => {
									w(t).thumbnail ? e(d) : e(te, -1);
								}), c(u);
								var f = h(u, 2), re = S(f), ie = y(re, !0), ae = h(re, 2), oe = y(ae, !0);
								c(f);
								var se = h(f, 2), b = y(se, !0);
								c(l);
								var C = h(l, 2), le = S(C), T = (e) => {
									x(e, {
										type: "button",
										small: !0,
										outline: !0,
										onClick: () => $(w(t), !0),
										children: (e, t) => {
											n();
											var r = v();
											_((e) => m(r, e), [() => M("musicRetry")]), p(e, r);
										},
										$$slots: { default: !0 }
									});
								}, ue = k(() => N[w(t).id] && ![
									"musicAnalyzing",
									"musicReconnecting",
									"musicReady"
								].includes(N[w(t).id]));
								E(le, (e) => {
									w(ue) && e(T);
								});
								var de = h(le, 2);
								{
									let e = k(() => M("musicRemove"));
									x(de, {
										type: "button",
										small: !0,
										outline: !0,
										get "aria-label"() {
											return w(e);
										},
										onClick: () => Z("remove", { id: w(t).id }),
										children: (e, t) => {
											n();
											var r = v("×");
											p(e, r);
										},
										$$slots: { default: !0 }
									});
								}
								c(C), c(r), _((e, n) => {
									a = ne(r, 1, "svelte-1u8lpbl", null, a, {
										current: w(O) === w(t).id,
										"drop-before": w(U)?.id === w(t).id && !w(U).after,
										"drop-after": w(U)?.id === w(t).id && w(U).after
									}), i(l, "title", w(t).title || w(t).url), i(l, "aria-current", w(O) === w(t).id ? "true" : void 0), m(ie, w(t).title || w(t).url), m(oe, e), m(b, n);
								}, [() => lt(w(t)), () => Xe(w(t).duration)]), D("dragover", r, (e) => rt(e, w(t).id)), D("drop", r, (e) => at(e, w(t).id)), ce("click", l, () => $(w(t))), p(e, r);
							}), c(s);
							var u = h(s, 2), ee = S(u), d = (e) => {
								var t = Ie(), n = y(t, !0);
								_((e) => m(n, e), [() => M(w(R))]), p(e, t);
							};
							E(ee, (e) => {
								w(R) && !w(V) && e(d);
							});
							var te = h(ee, 2), f = S(te), ie = S(f), ae = (e) => {
								var t = Pe();
								_(() => i(t, "src", w(j).thumbnail)), p(e, t);
							}, oe = (e) => {
								var t = v("♫");
								p(e, t);
							};
							E(ie, (e) => {
								w(j)?.thumbnail ? e(ae) : e(oe, -1);
							}), c(f);
							var le = h(f, 2), T = S(le), ue = y(T, !0), de = h(T, 2), fe = y(de, !0);
							c(le);
							var pe = h(le, 2), me = S(pe);
							{
								let e = k(() => M("musicVolume")), t = k(() => w(L) === "volume");
								K(me, {
									icon: "volume",
									get label() {
										return w(e);
									},
									get pressed() {
										return w(t);
									},
									onClick: () => {
										A(L, w(L) === "volume" ? "" : "volume", !0);
									}
								});
							}
							var he = h(me, 2), ge = (t) => {
								var n = Le(), r = S(n);
								l(r);
								let a;
								c(n), _((t) => {
									o(r, w(z)), i(r, "aria-label", t), a = e(r, "", a, { "--filled": `${w(z) * 100}%` });
								}, [() => M("musicVolume")]), ce("input", r, (e) => st(e.currentTarget.valueAsNumber)), ce("change", r, ct), p(t, n);
							};
							E(he, (e) => {
								w(L) === "volume" && e(ge);
							}), c(pe), b(pe, (e) => Ue = e, () => Ue);
							var _e = h(pe, 2), ve = (e) => {
								{
									let t = k(() => M("musicRemote")), n = k(() => !w(we));
									K(e, {
										icon: "remote",
										get label() {
											return w(t);
										},
										get disabled() {
											return w(n);
										},
										onClick: () => w(q).remote.prompt().catch(() => {})
									});
								}
							};
							E(_e, (e) => {
								w(q)?.remote && e(ve);
							});
							var ye = h(_e, 2), be = S(ye);
							{
								let e = k(() => M("musicMore")), t = k(() => w(L) === "menu");
								K(be, {
									icon: "menu",
									get label() {
										return w(e);
									},
									get pressed() {
										return w(t);
									},
									onClick: ut
								});
							}
							var xe = h(be, 2), Se = (e) => {
								var t = ze(), r = S(t);
								x(r, {
									type: "button",
									onClick: dt,
									children: (e, t) => {
										n();
										var r = v();
										_((e) => m(r, e), [() => M("musicAdd")]), p(e, r);
									},
									$$slots: { default: !0 }
								});
								var i = h(r, 4);
								x(i, {
									type: "button",
									onClick: () => {
										A(L, ""), Me.click();
									},
									children: (e, t) => {
										n();
										var r = v();
										_((e) => m(r, e), [() => M("musicOpenPlaylist")]), p(e, r);
									},
									$$slots: { default: !0 }
								});
								var a = h(i, 2);
								{
									let e = k(() => !w(g).length);
									x(a, {
										type: "button",
										onClick: _t,
										get disabled() {
											return w(e);
										},
										children: (e, t) => {
											n();
											var r = v();
											_((e) => m(r, e), [() => M("musicSavePlaylist")]), p(e, r);
										},
										$$slots: { default: !0 }
									});
								}
								var o = h(a, 2), s = (e) => {
									var t = Re(), r = h(se(t));
									x(r, {
										type: "button",
										onClick: gt,
										children: (e, t) => {
											n();
											var r = v();
											_((e) => m(r, e), [() => M("musicImportGui")]), p(e, r);
										},
										$$slots: { default: !0 }
									}), p(e, t);
								};
								E(o, (e) => {
									w(Oe) && e(s);
								}), c(t), p(e, t);
							};
							E(xe, (e) => {
								w(L) === "menu" && e(Se);
							}), c(ye), c(te);
							var Ce = h(te, 2), Te = S(Ce), Ee = y(Te, !0), B = h(Te, 2);
							l(B);
							let De;
							var ke = h(B, 2), Ae = y(ke, !0);
							c(Ce);
							var H = h(Ce, 2), W = S(H);
							{
								let e = k(() => M("musicShuffle"));
								K(W, {
									icon: "shuffle",
									get label() {
										return w(e);
									},
									get pressed() {
										return w(C).shuffle;
									},
									onClick: () => Z("settings", { settings: { shuffle: !w(C).shuffle } })
								});
							}
							var je = h(W, 2);
							{
								let e = k(() => M("musicPrevious")), t = k(() => !w(g).length);
								K(je, {
									icon: "previous",
									get label() {
										return w(e);
									},
									get disabled() {
										return w(t);
									},
									onClick: () => ot(-1, !1)
								});
							}
							var G = h(je, 2);
							{
								let e = k(() => w(P) ? "play" : "pause"), t = k(() => M(w(P) ? "musicPlay" : "musicPause")), n = k(() => !w(g).length);
								K(G, {
									get icon() {
										return w(e);
									},
									get label() {
										return w(t);
									},
									get disabled() {
										return w(n);
									},
									onClick: () => w(P) ? $(w(j) || w(g)[0]) : w(q).pause()
								});
							}
							var Ve = h(G, 2);
							{
								let e = k(() => M("musicNext")), t = k(() => !w(g).length);
								K(Ve, {
									icon: "next",
									get label() {
										return w(e);
									},
									get disabled() {
										return w(t);
									},
									onClick: () => ot(1, !1)
								});
							}
							var He = h(Ve, 2);
							{
								let e = k(() => w(C).repeat === "one" ? "one" : "repeat"), t = k(() => M({
									off: "musicRepeatOff",
									all: "musicRepeatAll",
									one: "musicRepeatOne"
								}[w(C).repeat])), n = k(() => w(C).repeat !== "off");
								K(He, {
									get icon() {
										return w(e);
									},
									get label() {
										return w(t);
									},
									get pressed() {
										return w(n);
									},
									onClick: () => Z("settings", { settings: { repeat: {
										off: "all",
										all: "one",
										one: "off"
									}[w(C).repeat] } })
								});
							}
							c(H), c(u);
							var J = h(u, 2);
							b(J, (e) => A(q, e), () => w(q));
							var Y = h(J, 2);
							b(Y, (e) => Me = e, () => Me), c(a), _((t, n, r, a, s, c, l, ee) => {
								i(u, "aria-label", t), i(T, "title", w(j)?.title || w(j)?.url), m(ue, n), m(fe, r), m(Ee, a), i(B, "max", w(I) || 1), o(B, w(F)), B.disabled = !w(I), i(B, "aria-label", s), i(B, "aria-valuetext", c), De = e(B, "", De, { "--filled": l }), m(Ae, ee);
							}, [
								() => M("musicPlayer"),
								() => w(j)?.title || w(j)?.url || M("musicTitle"),
								() => lt(w(j)),
								() => Xe(w(F)),
								() => M("rangePlayhead"),
								() => Xe(w(F)),
								() => `${w(I) ? Math.min(100, 100 * w(F) / w(I)) : 0}%`,
								() => Xe(w(I) || w(j)?.duration)
							]), ce("input", B, (e) => Ye(e.currentTarget.valueAsNumber)), D("play", J, Q), D("pause", J, Q), D("playing", J, tt), D("ended", J, () => {
								Q(), ot(1, !0);
							}), D("timeupdate", J, Q), D("durationchange", J, Q), D("error", J, () => {
								w(q).error && w(q).hasAttribute("src") && et();
							}), ce("change", Y, ht), p(t, a);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	});
	var xt = h(bt, 2), St = S(xt), Ct = S(St), wt = S(Ct, !0), Tt = h(wt);
	l(Tt), b(Tt, (e) => je = e, () => je), c(Ct);
	var Et = h(Ct, 2), Dt = (e) => {
		var t = Ve(), n = y(t, !0);
		_((e) => m(n, e), [() => M(w(R))]), p(e, t);
	};
	E(Et, (e) => {
		w(R) && e(Dt);
	});
	var Ot = h(Et, 2), kt = S(Ot);
	x(kt, {
		type: "button",
		get disabled() {
			return w(V);
		},
		onClick: () => W.close(),
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => M("cancel")]), p(e, r);
		},
		$$slots: { default: !0 }
	});
	var At = h(kt, 2);
	x(At, {
		type: "submit",
		fill: !0,
		get disabled() {
			return w(V);
		},
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => M("musicAdd")]), p(e, r);
		},
		$$slots: { default: !0 }
	}), c(Ot), c(St), c(xt), b(xt, (e) => W = e, () => W);
	var jt = h(xt, 2), Mt = S(jt), Nt = y(Mt, !0), Pt = h(Mt, 2), Ft = (e) => {
		var t = Ve(), n = y(t, !0);
		_((e) => m(n, e), [() => M(w(R))]), p(e, t);
	};
	E(Pt, (e) => {
		w(R) && e(Ft);
	});
	var It = h(Pt, 2), Lt = S(It);
	x(Lt, {
		type: "button",
		get disabled() {
			return w(V);
		},
		onClick: () => G.close(),
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => M("cancel")]), p(e, r);
		},
		$$slots: { default: !0 }
	});
	var Rt = h(Lt, 2);
	x(Rt, {
		type: "button",
		outline: !0,
		get disabled() {
			return w(V);
		},
		onClick: () => mt("replace"),
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => M("musicReplace")]), p(e, r);
		},
		$$slots: { default: !0 }
	});
	var zt = h(Rt, 2);
	x(zt, {
		type: "button",
		fill: !0,
		get disabled() {
			return w(V);
		},
		onClick: () => mt("append"),
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => M("musicAdd")]), p(e, r);
		},
		$$slots: { default: !0 }
	}), c(It), c(jt), b(jt, (e) => G = e, () => G), _((e, t, n, r) => {
		i(xt, "aria-label", e), m(wt, t), i(jt, "aria-label", n), m(Nt, r);
	}, [
		() => M("musicAdd"),
		() => M("musicUrl"),
		() => M("musicImportTitle"),
		() => M("musicImportCounts", {
			current: w(g).length,
			incoming: w(Ae).length
		})
	]), D("cancel", xt, (e) => {
		w(V) && e.preventDefault();
	}), D("submit", St, ft), s(Tt, () => w(ke), (e) => A(ke, e)), D("close", jt, () => {
		A(Ae, []);
	}), D("cancel", jt, (e) => {
		w(V) && e.preventDefault();
	}), p(a, yt), te();
}
de([
	"click",
	"input",
	"change"
]), g.use(C), N(), a(Ue, { target: document.getElementById("app") });
