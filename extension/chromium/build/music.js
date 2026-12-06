import { B as e, C as t, Dt as n, Et as r, F as i, J as a, L as o, N as s, Ot as c, P as l, Q as u, S as ee, St as d, Tt as te, U as f, V as ne, W as re, X as p, Y as m, Z as ie, _ as ae, _t as h, b as g, dt as _, et as v, ft as oe, gt as y, ht as se, j as ce, m as b, mt as x, n as S, nt as le, o as ue, ot as C, pt as de, q as w, rt as T, t as fe, tt as pe, v as me, vt as he, w as E, wt as D, xt as O } from "./chunks/framework7-interaction-policy-BochnyzF.js";
import { t as k } from "./chunks/PlaylistPlay-DX_DG3Dk.js";
import { n as A, t as j } from "./chunks/i18n-Q2BHiOAc.js";
import { a as ge, c as _e, i as ve, r as ye, s as be, t as M } from "./chunks/native-host-Dq6s0qJ0.js";
// src/music/music-resolution.js
var N = {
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
function xe(e, t) {
	return t.filter(({ ext: t, codec: n, videoCodec: r }) => {
		if (r && r !== "none") return e.canPlayType(`video/${t}; codecs="${r}, ${n}"`);
		let i = N[t];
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
async function Se(e) {
	let t = await chrome.runtime.sendNativeMessage(M, { action: e });
	if (!t?.ok) throw Error("Native music request failed");
	return t.data;
}
function Ce(e, t) {
	let n = chrome.runtime.connectNative(M), r = !1;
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
// src/music/music-m3u.js
function we(e) {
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
			let t = ge({
				...r,
				url: e
			});
			t && n.push(t), r = {};
		}
	}
	return n;
}
function Te(e) {
	let t = ["#EXTM3U"];
	for (let n of e) {
		let e = ge(n);
		if (!e) continue;
		let [r, i] = [e.artist, e.title].map((e) => e.replace(/[\r\n]/g, " "));
		t.push(`#EXTINF:${e.duration ?? -1},${[r, i].filter(Boolean).join(" - ")}`), (r || i.includes(" - ")) && t.push(`#EXTART:${r}`, `#EXTTITLE:${i}`), t.push(e.url);
	}
	return t.join("\n") + "\n";
}
// src/music/music-stream-session.js
var P = "extensionMusicStreamSession", F = 32, I = 6e5, L = Promise.resolve();
function Ee(e) {
	let t = L.then(async () => {
		let t = (await chrome.storage.session.get(P))[P] ?? [];
		await chrome.storage.session.set({ [P]: e(t.filter((e) => e.until > Date.now())) });
	});
	return L = t.catch(() => {}), t;
}
async function De(e) {
	return await L, ((await chrome.storage.session.get(P))[P] ?? []).find((t) => t.id === e.id && t.source === e.url && t.until > Date.now())?.stream;
}
async function Oe(e, t) {
	let n = Date.now(), r = Number(new URL(t.url).searchParams.get("expire")), i = r > 0 ? Math.min(n + I, r * 1e3 - 3e4) : n + I;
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
	return Ee((e) => [l, ...e.filter((e) => e.id !== l.id)].slice(0, F));
}
async function R(e) {
	return Ee((t) => t.filter((t) => t.id !== e));
}
// ../assets/icons/Shuffle.svg?raw
var ke = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M10.6 7.4 8.5 5.3 7.1 6.7l2.1 2.1L3 15v3h3l5.6-5.6-1.4-1.4L5.2 16H5v-.2l5.6-5.6zm6.4-2.4v3h-2.2l-2.3 2.3 1.4 1.4L15.6 10H17v3l4-4-4-4zm-3.1 7.3-1.4 1.4 2.3 2.3H17v3l4-4-4-4v3h-1.4l-1.7-1.7z\"/></svg>", Ae = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M6 6h2v12H6V6zm3.5 6 8.5 6V6l-8.5 6z\"/></svg>", je = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Play\">\n  <path d=\"M8,5.14V19.14L19,12.14L8,5.14Z\" fill=\"currentColor\"/>\n</svg>\n", Me = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\">\n  <path fill=\"currentColor\" d=\"M6 19h4V5H6v14Zm8-14v14h4V5h-4Z\"/>\n</svg>\n", z = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M16 6h2v12h-2V6zM6 18l8.5-6L6 6v12z\"/></svg>", B = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z\"/></svg>", V = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zM12 9h1.5v6H12v-4.2l-1 .7-.7-1.1L12 9z\"/></svg>", H = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"VolumeHigh\">\n  <path d=\"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z\" fill=\"currentColor\"/>\n</svg>\n", Ne = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" role=\"img\" aria-label=\"Monitor\">\n  <path d=\"M21,16H3V4H21M21,2H3C1.89,2 1,2.89 1,4V16A2,2 0 0,0 3,18H10V20H8V22H16V20H14V18H21A2,2 0 0,0 23,16V4C23,2.89 22.1,2 21,2Z\" fill=\"currentColor\"/>\n</svg>\n", U = u("<span aria-hidden=\"true\">⋯</span>"), Pe = u("<span class=\"glyph svelte-a1wuj5\" aria-hidden=\"true\"></span>");
function W(e, t) {
	let n = {
		shuffle: ke,
		previous: Ae,
		play: je,
		pause: Me,
		next: z,
		repeat: B,
		one: V,
		volume: H,
		remote: Ne,
		artwork: k
	}, r = E(t, "pressed", 3, void 0), i = E(t, "disabled", 3, !1), a = E(t, "onwheel", 3, void 0);
	b(e, {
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
				var t = U();
				p(e, t);
			}, s = (e) => {
				var r = Pe();
				f(r, () => n[t.icon].replace(/<\?xml[^?]*\?>\s*/, ""), !0), c(r), p(e, r);
			};
			w(a, (e) => {
				t.icon === "menu" ? e(o) : n[t.icon] && e(s, 1);
			}), p(e, i);
		},
		$$slots: { default: !0 }
	});
}
// src/music/MusicApp.svelte
var Fe = u("<span class=\"drag-handle svelte-1u8lpbl\" role=\"img\" draggable=\"true\">⠿</span>"), Ie = u("<img alt=\"\" referrerpolicy=\"no-referrer\" class=\"svelte-1u8lpbl\"/>"), Le = u("<li><!> <button type=\"button\" class=\"track svelte-1u8lpbl\"><span class=\"art svelte-1u8lpbl\"><!></span> <span class=\"info svelte-1u8lpbl\"><strong class=\"svelte-1u8lpbl\"> </strong> <span class=\"svelte-1u8lpbl\"> </span></span> <span class=\"time svelte-1u8lpbl\"> </span></button> <div class=\"track-actions svelte-1u8lpbl\"><!> <!></div></li>"), Re = u("<div class=\"notice\" role=\"status\"> </div>"), ze = u("<div class=\"flyout volume svelte-1u8lpbl\"><input type=\"range\" min=\"0\" max=\"1\" step=\"0.01\" class=\"svelte-1u8lpbl\"/></div>"), Be = u("<hr class=\"svelte-1u8lpbl\"/><!>", 1), Ve = u("<div class=\"flyout menu svelte-1u8lpbl\"><!> <hr class=\"svelte-1u8lpbl\"/> <!> <!> <!></div>"), He = u("<main class=\"svelte-1u8lpbl\"><ul class=\"tracks svelte-1u8lpbl\"></ul> <footer class=\"svelte-1u8lpbl\"><!> <div class=\"player-info svelte-1u8lpbl\"><span class=\"art svelte-1u8lpbl\"><!></span> <div class=\"info svelte-1u8lpbl\"><strong class=\"svelte-1u8lpbl\"> </strong> <span class=\"svelte-1u8lpbl\"> </span></div> <div class=\"flyout-anchor svelte-1u8lpbl\"><!> <!></div> <!> <div class=\"flyout-anchor svelte-1u8lpbl\"><!> <!></div></div> <div class=\"progress svelte-1u8lpbl\"><span class=\"svelte-1u8lpbl\"> </span> <input type=\"range\" min=\"0\" step=\"any\" class=\"svelte-1u8lpbl\"/> <span class=\"svelte-1u8lpbl\"> </span></div> <div class=\"transport svelte-1u8lpbl\"><!> <!> <!> <!> <!></div></footer> <audio preload=\"none\"></audio> <input type=\"file\" hidden=\"\" accept=\".m3u,.m3u8\"/></main>"), Ue = u("<div role=\"alert\"> </div>"), We = u("<!> <dialog class=\"svelte-1u8lpbl\"><form class=\"svelte-1u8lpbl\"><label class=\"svelte-1u8lpbl\"> <input type=\"url\" required=\"\" placeholder=\"https://\" class=\"svelte-1u8lpbl\"/></label> <!> <div class=\"dialog-actions svelte-1u8lpbl\"><!> <!></div></form></dialog> <dialog class=\"svelte-1u8lpbl\"><div> </div> <!> <div class=\"dialog-actions svelte-1u8lpbl\"><!> <!> <!></div></dialog>", 1);
function Ge(a, u) {
	r(u, !0);
	let f = matchMedia("(prefers-color-scheme: dark)"), ie = d(ye), g = D(() => C(ie).tracks), S = D(() => C(ie).settings), pe = d(he(f.matches)), E = d(null), k = D(() => C(g).find((e) => e.id === C(E))), j = he({}), M = d(!0), N = d(0), P = d(0), F = d(""), I = d(""), L = d(1), Ee = d(!1), ke = d(!1), Ae = d(!1), je = d(""), Me = d([]), z = d(!1), B = d(null), V = d(null), H, Ne, U, Pe, Ge, G = d(void 0), K, q = 0, J, Y, Ke = [], qe = [], Je, Ye, Xe = () => {};
	function Ze(e) {
		let t = C(g), n = C(S).volume !== e.settings.volume;
		if (O(ie, e), C(G) && n && (O(L, C(S).volume, !0), C(G).volume = C(L)), C(E) && !C(g).some((e) => e.id === C(E))) {
			let e = t.some((e) => C(g).some((t) => t.id === e.id)), n = t.findIndex((e) => e.id === C(E));
			et(), O(E, e ? C(g)[Math.min(Math.max(0, n), C(g).length - 1)]?.id ?? null : null, !0);
		}
		let r = new Set(C(g).map((e) => e.id));
		Ke = Ke.filter((e) => r.has(e)), qe = qe.filter((e) => r.has(e)), Y && !r.has(Y.id) && (Y = null);
		for (let e of Object.keys(j)) r.has(e) || delete j[e];
	}
	t(() => {
		let e = !1, t = !0;
		Xe = _e((t) => {
			e = !0, Ze(t);
		}), be().then((n) => {
			t && !e && Ze(n);
		}).catch(Qe);
		let n = (e) => {
			O(pe, e.matches, !0);
		};
		f.addEventListener("change", n);
		let r = (e) => {
			(C(F) === "volume" || e.deltaY !== 0) && (e.preventDefault(), ut(C(L) - Math.sign(e.deltaY) * .05), dt());
		};
		Ge.addEventListener("wheel", r, { passive: !1 });
		let i = {
			play: () => C(k) && void $(C(k)),
			pause: () => C(G).pause(),
			previoustrack: () => lt(-1, !1),
			nexttrack: () => lt(1, !1),
			seekto: ({ seekTime: e }) => Q(e),
			seekbackward: ({ seekOffset: e }) => Q(C(G).currentTime - (e ?? 10)),
			seekforward: ({ seekOffset: e }) => Q(C(G).currentTime + (e ?? 10))
		};
		if (navigator.mediaSession) for (let [e, t] of Object.entries(i)) try {
			navigator.mediaSession.setActionHandler(e, t);
		} catch {}
		return () => {
			if (t = !1, f.removeEventListener("change", n), Ge?.removeEventListener("wheel", r), navigator.mediaSession) for (let e of Object.keys(i)) try {
				navigator.mediaSession.setActionHandler(e, null);
			} catch {}
		};
	}), oe(() => {
		navigator.mediaSession && (navigator.mediaSession.metadata = C(k) ? new MediaMetadata({
			title: C(k).title || C(k).url,
			artist: C(k).artist,
			artwork: C(k).thumbnail ? [{ src: C(k).thumbnail }] : []
		}) : null, navigator.mediaSession.playbackState = !C(k) || !C(ke) ? "none" : C(M) ? "paused" : "playing");
	});
	function Qe() {
		O(I, "musicOperationFailed");
	}
	async function X(e, t) {
		O(I, "");
		try {
			return await ve(e, t), !0;
		} catch {
			return Qe(), !1;
		}
	}
	function Z() {
		C(G) && (O(M, C(G).paused, !0), O(N, C(G).currentTime, !0), O(P, Number.isFinite(C(G).duration) ? C(G).duration : 0, !0), navigator.mediaSession?.setPositionState?.(C(P) > 0 && C(N) <= C(P) ? {
			duration: C(P),
			position: C(N),
			playbackRate: C(G).playbackRate
		} : {}));
	}
	function Q(e) {
		C(P) && Number.isFinite(e) && (C(G).currentTime = Math.max(0, Math.min(C(P), e)), Z());
	}
	function $e(e) {
		if (!Number.isFinite(e)) return "–:––";
		let t = Math.floor(e);
		return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
	}
	function et() {
		q++, clearTimeout(Je), J = null, K?.(), K = null, C(E) && ["musicAnalyzing", "musicReconnecting"].includes(j[C(E)]) && delete j[C(E)], O(Ee, !1), O(ke, !1), C(G) && (C(G).remote?.cancelWatchAvailability().catch(() => {}), C(G).pause(), C(G).removeAttribute("src"), C(G).load(), Z());
	}
	async function $(e, t = !1, n = !1) {
		if (!e) return;
		if (C(E) === e.id && C(G).hasAttribute("src") && !t) {
			let e = q;
			C(G).play().catch((t) => nt(t, e));
			return;
		}
		C(E) && C(E) !== e.id && !n && (Ke = [...Ke.slice(-99), C(E)], qe = []), Y?.id !== e.id && (Y = null), et(), O(E, e.id, !0);
		let r = q;
		j[e.id] = "musicAnalyzing", t && R(e.id).catch(() => {});
		let i = t ? null : await De(e).catch(() => null);
		if (q === r) {
			if (i) tt(e.id, i, r, { cached: !0 });
			else try {
				K = Ce(e.url, (t, n) => {
					if (q !== r) return;
					K = null;
					let [i, ...a] = n ? xe(C(G), n.streams).slice(0, 3) : [];
					if (!i) {
						j[e.id] = t || "musicNoAudio";
						return;
					}
					let o = Object.fromEntries(Object.entries({
						title: n.title,
						artist: n.artist,
						thumbnail: n.thumbnail,
						duration: n.duration
					}).filter(([, e]) => e != null && e !== ""));
					ve("metadata", {
						id: e.id,
						metadata: o
					}).catch(Qe), tt(e.id, i, r, { alternatives: a });
				});
			} catch {
				j[e.id] = "musicHostFailed";
			}
		}
	}
	function tt(e, t, n, { retried: r = !1, cached: i = !1, alternatives: a = [] } = {}) {
		J = {
			id: e,
			stream: t,
			retried: r,
			cached: i,
			alternatives: a,
			startedAt: performance.now()
		}, j[e] = "musicReady", C(G).src = t.url, O(ke, !0), C(G).play().catch((e) => nt(e, n)), C(G).remote?.watchAvailability((e) => {
			q === n && O(Ee, e, !0);
		}).then((e) => {
			q !== n && C(G).remote.cancelWatchAvailability(e).catch(() => {});
		}).catch(() => {});
	}
	function nt(e, t) {
		q === t && e.name !== "AbortError" && (e.name === "NotAllowedError" ? C(E) && (j[C(E)] = "musicPressPlay") : rt());
	}
	function rt() {
		let e = J;
		if (!e && C(E) && C(G).currentTime > 0 && (Y = {
			id: C(E),
			seconds: C(G).currentTime
		}), !e && C(E) && R(C(E)).catch(() => {}), et(), e && !e.retried) {
			let t = q;
			j[e.id] = "musicReconnecting";
			let n = Math.max(500, 5500 - (performance.now() - e.startedAt));
			Je = setTimeout(() => {
				q === t && tt(e.id, e.stream, t, {
					...e,
					retried: !0
				});
			}, n);
		} else if (e?.alternatives.length) {
			let [t, ...n] = e.alternatives;
			tt(e.id, t, q, {
				alternatives: n,
				retried: !0
			});
		} else e?.cached && C(k) ? $(C(k), !0) : C(E) && (j[C(E)] = "musicPlaybackFailed");
	}
	function it() {
		J && C(k)?.id === J.id && !J.cached && Oe(C(k), J.stream).catch(() => {}), J = null, C(E) && (j[C(E)] = "musicReady"), Z(), Y && Y.id === C(E) && (Q(Y.seconds), Y = null);
	}
	function at(e, t) {
		O(B, t, !0), e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", t);
	}
	function ot(e, t) {
		if (!C(B) || C(B) === t) return;
		e.preventDefault(), e.dataTransfer.dropEffect = "move";
		let n = e.currentTarget.getBoundingClientRect();
		O(V, {
			id: t,
			after: e.clientY >= n.top + n.height / 2
		}, !0);
	}
	function st() {
		O(B, null), O(V, null);
	}
	function ct(e, t) {
		C(B) && C(V)?.id === t && (e.preventDefault(), X("move", {
			id: C(B),
			targetId: t,
			after: C(V).after
		}), st());
	}
	function lt(e, t) {
		if (!C(g).length) return;
		if (t && C(S).repeat === "one" && C(k)) {
			Q(0), $(C(k));
			return;
		}
		let n = C(g).findIndex((e) => e.id === C(E));
		if (C(S).shuffle) {
			let t = e < 0 ? Ke : qe, n = C(g).find((e) => e.id === t.pop());
			if (n) {
				C(E) && (e < 0 ? qe : Ke).push(C(E)), $(n, !1, !0);
				return;
			}
			if (e < 0 && C(k)) return;
		}
		let r = C(S).shuffle ? C(g).filter((e) => e.id !== C(E)) : [];
		if (r.length) {
			$(r[Math.floor(Math.random() * r.length)]);
			return;
		}
		let i = n < 0 ? 0 : n + e;
		i >= 0 && i < C(g).length ? $(C(g)[i]) : C(S).repeat === "all" && (C(g).length === 1 && Q(0), $(C(g)[(i + C(g).length) % C(g).length]));
	}
	function ut(e) {
		O(L, Math.min(1, Math.max(0, e)), !0), C(G).volume = C(L);
	}
	function dt() {
		X("settings", { settings: { volume: C(L) } });
	}
	function ft(e) {
		let t = j[e?.id];
		return t && t !== "musicReady" ? A(t) : e?.artist || "";
	}
	function pt() {
		O(F, C(F) === "menu" ? "" : "menu", !0), C(F) === "menu" && !Ye && (Ye = Se("musicImportCapability").then((e) => {
			O(Ae, e.available === !0);
		}).catch(() => {
			O(Ae, !1);
		}).finally(() => {
			Ye = null;
		}));
	}
	function mt() {
		O(F, ""), O(je, ""), O(I, ""), H.showModal(), Ne.focus();
	}
	async function ht(e) {
		e.preventDefault();
		let t = ge({ url: C(je) });
		if (!t) O(I, "musicInvalidUrl");
		else {
			O(z, !0);
			try {
				await X("append", { tracks: [t] }) && H.close();
			} finally {
				O(z, !1);
			}
		}
	}
	async function gt(e) {
		let t = e.map(ge).filter(Boolean);
		t.length ? C(g).length ? (O(Me, t), U.showModal()) : await X("append", { tracks: t }) : O(I, "musicInvalidPlaylist");
	}
	async function _t(e) {
		O(z, !0);
		try {
			await X(e, { tracks: C(Me) }) && U.close();
		} finally {
			O(z, !1);
		}
	}
	async function vt(e) {
		let t = e.currentTarget.files[0];
		if (e.currentTarget.value = "", t) try {
			await gt(we(await t.text()));
		} catch {
			Qe();
		}
	}
	async function yt() {
		O(F, "");
		try {
			await gt((await Se("readGuiMusic")).tracks);
		} catch {
			Qe();
		}
	}
	function bt() {
		O(F, "");
		let e = URL.createObjectURL(new Blob([Te(C(g))], { type: "audio/x-mpegurl;charset=utf-8" })), t = document.createElement("a");
		t.href = e, t.download = "music.m3u8", t.click(), setTimeout(() => URL.revokeObjectURL(e), 1e3);
	}
	function xt() {
		Xe(), et();
	}
	ee(xt);
	var St = We();
	T("pagehide", de, (e) => {
		e.persisted || xt();
	}), T("keydown", de, (e) => {
		e.key === "Escape" && O(F, "");
	});
	var Ct = se(St);
	ae(Ct, {
		name: "yt-dlp-gui Music",
		id: "me.kannagi.ytdlpgui.music",
		theme: "md",
		get touch() {
			return fe;
		},
		get dark() {
			return C(pe);
		},
		children: (t, r) => {
			me(t, {
				main: !0,
				children: (t, r) => {
					ue(t, {
						name: "music",
						noSwipeback: !0,
						children: (t, r) => {
							var a = He(), s = x(a);
							re(s, 21, () => C(g), (e) => e.id, (e, t) => {
								var r = Le();
								let a;
								var o = x(r), s = (e) => {
									var n = Fe();
									_((e, t) => {
										i(n, "aria-label", e), i(n, "title", t);
									}, [() => A("musicDrag"), () => A("musicDrag")]), T("dragstart", n, (e) => at(e, C(t).id)), T("dragend", n, st), p(e, n);
								};
								w(o, (e) => {
									C(g).length > 1 && e(s);
								});
								var l = h(o, 2), u = x(l), ee = x(u), d = (e) => {
									var n = Ie();
									_(() => i(n, "src", C(t).thumbnail)), p(e, n);
								}, te = (e) => {
									var t = v("♫");
									p(e, t);
								};
								w(ee, (e) => {
									C(t).thumbnail ? e(d) : e(te, -1);
								}), c(u);
								var f = h(u, 2), re = x(f), ie = y(re, !0), ae = h(re, 2), oe = y(ae, !0);
								c(f);
								var se = h(f, 2), ce = y(se, !0);
								c(l);
								var S = h(l, 2), ue = x(S), de = (e) => {
									b(e, {
										type: "button",
										small: !0,
										outline: !0,
										onClick: () => $(C(t), !0),
										children: (e, t) => {
											n();
											var r = v();
											_((e) => m(r, e), [() => A("musicRetry")]), p(e, r);
										},
										$$slots: { default: !0 }
									});
								}, fe = D(() => j[C(t).id] && ![
									"musicAnalyzing",
									"musicReconnecting",
									"musicReady",
									"musicPressPlay",
									"musicPlaylistUnsupported"
								].includes(j[C(t).id]));
								w(ue, (e) => {
									C(fe) && e(de);
								});
								var pe = h(ue, 2);
								{
									let e = D(() => A("musicRemove"));
									b(pe, {
										type: "button",
										small: !0,
										outline: !0,
										get "aria-label"() {
											return C(e);
										},
										onClick: () => X("remove", { id: C(t).id }),
										children: (e, t) => {
											n();
											var r = v("×");
											p(e, r);
										},
										$$slots: { default: !0 }
									});
								}
								c(S), c(r), _((e, n) => {
									a = ne(r, 1, "svelte-1u8lpbl", null, a, {
										current: C(E) === C(t).id,
										"drop-before": C(V)?.id === C(t).id && !C(V).after,
										"drop-after": C(V)?.id === C(t).id && C(V).after
									}), i(l, "title", C(t).title || C(t).url), i(l, "aria-current", C(E) === C(t).id ? "true" : void 0), m(ie, C(t).title || C(t).url), m(oe, e), m(ce, n);
								}, [() => ft(C(t)), () => $e(C(t).duration)]), T("dragover", r, (e) => ot(e, C(t).id)), T("drop", r, (e) => ct(e, C(t).id)), le("click", l, () => $(C(t))), p(e, r);
							}), c(s);
							var u = h(s, 2), ee = x(u), d = (e) => {
								var t = Re(), n = y(t, !0);
								_((e) => m(n, e), [() => A(C(I))]), p(e, t);
							};
							w(ee, (e) => {
								C(I) && !C(z) && e(d);
							});
							var te = h(ee, 2), f = x(te), ie = x(f), ae = (e) => {
								var t = Ie();
								_(() => i(t, "src", C(k).thumbnail)), p(e, t);
							}, oe = (e) => {
								var t = v("♫");
								p(e, t);
							};
							w(ie, (e) => {
								C(k)?.thumbnail ? e(ae) : e(oe, -1);
							}), c(f);
							var ue = h(f, 2), de = x(ue), fe = y(de, !0), pe = h(de, 2), me = y(pe, !0);
							c(ue);
							var he = h(ue, 2), ge = x(he);
							{
								let e = D(() => A("musicVolume")), t = D(() => C(F) === "volume");
								W(ge, {
									icon: "volume",
									get label() {
										return C(e);
									},
									get pressed() {
										return C(t);
									},
									onClick: () => {
										O(F, C(F) === "volume" ? "" : "volume", !0);
									}
								});
							}
							var _e = h(ge, 2), ve = (t) => {
								var n = ze(), r = x(n);
								l(r);
								let a;
								c(n), _((t) => {
									o(r, C(L)), i(r, "aria-label", t), a = e(r, "", a, { "--filled": `${C(L) * 100}%` });
								}, [() => A("musicVolume")]), le("input", r, (e) => ut(e.currentTarget.valueAsNumber)), le("change", r, dt), p(t, n);
							};
							w(_e, (e) => {
								C(F) === "volume" && e(ve);
							}), c(he), ce(he, (e) => Ge = e, () => Ge);
							var ye = h(he, 2), be = (e) => {
								{
									let t = D(() => A("musicRemote")), n = D(() => !C(Ee));
									W(e, {
										icon: "remote",
										get label() {
											return C(t);
										},
										get disabled() {
											return C(n);
										},
										onClick: () => C(G).remote.prompt().catch(() => {})
									});
								}
							};
							w(ye, (e) => {
								C(G)?.remote && e(be);
							});
							var xe = h(ye, 2), Se = x(xe);
							{
								let e = D(() => A("musicMore")), t = D(() => C(F) === "menu");
								W(Se, {
									icon: "menu",
									get label() {
										return C(e);
									},
									get pressed() {
										return C(t);
									},
									onClick: pt
								});
							}
							var Ce = h(Se, 2), we = (e) => {
								var t = Ve(), r = x(t);
								b(r, {
									type: "button",
									onClick: mt,
									children: (e, t) => {
										n();
										var r = v();
										_((e) => m(r, e), [() => A("musicAdd")]), p(e, r);
									},
									$$slots: { default: !0 }
								});
								var i = h(r, 4);
								b(i, {
									type: "button",
									onClick: () => {
										O(F, ""), Pe.click();
									},
									children: (e, t) => {
										n();
										var r = v();
										_((e) => m(r, e), [() => A("musicOpenPlaylist")]), p(e, r);
									},
									$$slots: { default: !0 }
								});
								var a = h(i, 2);
								{
									let e = D(() => !C(g).length);
									b(a, {
										type: "button",
										onClick: bt,
										get disabled() {
											return C(e);
										},
										children: (e, t) => {
											n();
											var r = v();
											_((e) => m(r, e), [() => A("musicSavePlaylist")]), p(e, r);
										},
										$$slots: { default: !0 }
									});
								}
								var o = h(a, 2), s = (e) => {
									var t = Be(), r = h(se(t));
									b(r, {
										type: "button",
										onClick: yt,
										children: (e, t) => {
											n();
											var r = v();
											_((e) => m(r, e), [() => A("musicImportGui")]), p(e, r);
										},
										$$slots: { default: !0 }
									}), p(e, t);
								};
								w(o, (e) => {
									C(Ae) && e(s);
								}), c(t), p(e, t);
							};
							w(Ce, (e) => {
								C(F) === "menu" && e(we);
							}), c(xe), c(te);
							var Te = h(te, 2), De = x(Te), Oe = y(De, !0), R = h(De, 2);
							l(R);
							let ke;
							var je = h(R, 2), Me = y(je, !0);
							c(Te);
							var B = h(Te, 2), H = x(B);
							{
								let e = D(() => A("musicShuffle"));
								W(H, {
									icon: "shuffle",
									get label() {
										return C(e);
									},
									get pressed() {
										return C(S).shuffle;
									},
									onClick: () => X("settings", { settings: { shuffle: !C(S).shuffle } })
								});
							}
							var Ne = h(H, 2);
							{
								let e = D(() => A("musicPrevious")), t = D(() => !C(g).length);
								W(Ne, {
									icon: "previous",
									get label() {
										return C(e);
									},
									get disabled() {
										return C(t);
									},
									onClick: () => lt(-1, !1)
								});
							}
							var U = h(Ne, 2);
							{
								let e = D(() => C(M) ? "play" : "pause"), t = D(() => A(C(M) ? "musicPlay" : "musicPause")), n = D(() => !C(g).length);
								W(U, {
									get icon() {
										return C(e);
									},
									get label() {
										return C(t);
									},
									get disabled() {
										return C(n);
									},
									onClick: () => C(M) ? $(C(k) || C(g)[0]) : C(G).pause()
								});
							}
							var Ue = h(U, 2);
							{
								let e = D(() => A("musicNext")), t = D(() => !C(g).length);
								W(Ue, {
									icon: "next",
									get label() {
										return C(e);
									},
									get disabled() {
										return C(t);
									},
									onClick: () => lt(1, !1)
								});
							}
							var We = h(Ue, 2);
							{
								let e = D(() => C(S).repeat === "one" ? "one" : "repeat"), t = D(() => A({
									off: "musicRepeatOff",
									all: "musicRepeatAll",
									one: "musicRepeatOne"
								}[C(S).repeat])), n = D(() => C(S).repeat !== "off");
								W(We, {
									get icon() {
										return C(e);
									},
									get label() {
										return C(t);
									},
									get pressed() {
										return C(n);
									},
									onClick: () => X("settings", { settings: { repeat: {
										off: "all",
										all: "one",
										one: "off"
									}[C(S).repeat] } })
								});
							}
							c(B), c(u);
							var K = h(u, 2);
							ce(K, (e) => O(G, e), () => C(G));
							var q = h(K, 2);
							ce(q, (e) => Pe = e, () => Pe), c(a), _((t, n, r, a, s, c, l, ee) => {
								i(u, "aria-label", t), i(de, "title", C(k)?.title || C(k)?.url), m(fe, n), m(me, r), m(Oe, a), i(R, "max", C(P) || 1), o(R, C(N)), R.disabled = !C(P), i(R, "aria-label", s), i(R, "aria-valuetext", c), ke = e(R, "", ke, { "--filled": l }), m(Me, ee);
							}, [
								() => A("musicPlayer"),
								() => C(k)?.title || C(k)?.url || A("musicTitle"),
								() => ft(C(k)),
								() => $e(C(N)),
								() => A("rangePlayhead"),
								() => $e(C(N)),
								() => `${C(P) ? Math.min(100, 100 * C(N) / C(P)) : 0}%`,
								() => $e(C(P) || C(k)?.duration)
							]), le("input", R, (e) => Q(e.currentTarget.valueAsNumber)), T("play", K, Z), T("pause", K, Z), T("playing", K, it), T("ended", K, () => {
								Z(), lt(1, !0);
							}), T("timeupdate", K, Z), T("durationchange", K, Z), T("error", K, () => {
								C(G).error && C(G).hasAttribute("src") && rt();
							}), le("change", q, vt), p(t, a);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	});
	var wt = h(Ct, 2), Tt = x(wt), Et = x(Tt), Dt = x(Et, !0), Ot = h(Dt);
	l(Ot), ce(Ot, (e) => Ne = e, () => Ne), c(Et);
	var kt = h(Et, 2), At = (e) => {
		var t = Ue(), n = y(t, !0);
		_((e) => m(n, e), [() => A(C(I))]), p(e, t);
	};
	w(kt, (e) => {
		C(I) && e(At);
	});
	var jt = h(kt, 2), Mt = x(jt);
	b(Mt, {
		type: "button",
		get disabled() {
			return C(z);
		},
		onClick: () => H.close(),
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => A("cancel")]), p(e, r);
		},
		$$slots: { default: !0 }
	});
	var Nt = h(Mt, 2);
	b(Nt, {
		type: "submit",
		fill: !0,
		get disabled() {
			return C(z);
		},
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => A("musicAdd")]), p(e, r);
		},
		$$slots: { default: !0 }
	}), c(jt), c(Tt), c(wt), ce(wt, (e) => H = e, () => H);
	var Pt = h(wt, 2), Ft = x(Pt), It = y(Ft, !0), Lt = h(Ft, 2), Rt = (e) => {
		var t = Ue(), n = y(t, !0);
		_((e) => m(n, e), [() => A(C(I))]), p(e, t);
	};
	w(Lt, (e) => {
		C(I) && e(Rt);
	});
	var zt = h(Lt, 2), Bt = x(zt);
	b(Bt, {
		type: "button",
		get disabled() {
			return C(z);
		},
		onClick: () => U.close(),
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => A("cancel")]), p(e, r);
		},
		$$slots: { default: !0 }
	});
	var Vt = h(Bt, 2);
	b(Vt, {
		type: "button",
		outline: !0,
		get disabled() {
			return C(z);
		},
		onClick: () => _t("replace"),
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => A("musicReplace")]), p(e, r);
		},
		$$slots: { default: !0 }
	});
	var Ht = h(Vt, 2);
	b(Ht, {
		type: "button",
		fill: !0,
		get disabled() {
			return C(z);
		},
		onClick: () => _t("append"),
		children: (e, t) => {
			n();
			var r = v();
			_((e) => m(r, e), [() => A("musicAdd")]), p(e, r);
		},
		$$slots: { default: !0 }
	}), c(zt), c(Pt), ce(Pt, (e) => U = e, () => U), _((e, t, n, r) => {
		i(wt, "aria-label", e), m(Dt, t), i(Pt, "aria-label", n), m(It, r);
	}, [
		() => A("musicAdd"),
		() => A("musicUrl"),
		() => A("musicImportTitle"),
		() => A("musicImportCounts", {
			current: C(g).length,
			incoming: C(Me).length
		})
	]), T("cancel", wt, (e) => {
		C(z) && e.preventDefault();
	}), T("submit", Tt, ht), s(Ot, () => C(je), (e) => O(je, e)), T("close", Pt, () => {
		O(Me, []);
	}), T("cancel", Pt, (e) => {
		C(z) && e.preventDefault();
	}), p(a, St), te();
}
pe([
	"click",
	"input",
	"change"
]), g.use(S), j(), a(Ge, { target: document.getElementById("app") });
