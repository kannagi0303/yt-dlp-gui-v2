import { B as e, C as t, Ct as n, E as r, F as i, H as a, I as o, J as s, K as c, M as l, N as u, P as d, Q as f, St as p, T as m, V as h, W as g, X as _, Y as v, Z as ee, _ as te, _t as y, a as b, at as x, b as ne, bt as re, c as ie, ct as S, d as ae, dt as C, et as oe, ft as w, gt as T, ht as E, i as se, it as D, l as ce, mt as le, nt as ue, ot as O, pt as k, q as de, rt as fe, st as pe, t as me, tt as he, u as ge, ut as _e, v as ve, vt as A, w as ye, wt as j, x as be, xt as xe, yt as Se } from "./chunks/framework7-interaction-policy--tETpBNO.js";
import { t as M } from "./chunks/i18n-AbxOa6Bv.js";
import { c as N, f as Ce, i as we, m as Te, n as Ee, p as De, r as Oe, t as ke, u as Ae } from "./chunks/gallery-timeline-session-C5uCZ-HK.js";
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/helper.js
function P(e, t) {
	I(e, t, !0);
}
function F(e, t) {
	I(e, t);
}
function I(e, t, n) {
	e.classList[n ? "add" : "remove"](t);
}
function L(e, t, n) {
	n = "" + n, e["_s_" + t] !== n && (e.style.setProperty(t, n), e["_s_" + t] = n);
}
var je = 0;
function R(e, t) {
	t && (L(e, "transition", "none"), t()), je ||= e.clientTop && 0, t && L(e, "transition", "");
}
function Me(e, t) {
	e.firstChild.nodeValue = t;
}
function z(e, t) {
	return (t || document).getElementsByClassName(e);
}
function B(e, t, n, r) {
	Ne(!0, e, t, n, r);
}
function Ne(e, t, n, r, i) {
	t[(e ? "add" : "remove") + "EventListener"](n, r, i || i === !1 ? i : !0);
}
function V(e, t) {
	e.stopPropagation(), t && e.preventDefault();
}
function Pe(e, t) {
	let n = Fe("a"), r = t.src;
	n.href = r, n.download = r.substring(r.lastIndexOf("/") + 1), e.appendChild(n), n.click(), e.removeChild(n);
}
function Fe(e) {
	return document.createElement(e);
}
function Ie(e, t) {
	L(e, "display", t ? "" : "none");
}
function Le(e, t) {
	L(e, "visibility", t ? "" : "hidden");
}
function Re(e, t) {
	L(e, "transition", t ? "" : "none");
}
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/config.js
var ze = [
	"theme",
	"download",
	"play",
	"page",
	"close",
	"autofit",
	"zoom-in",
	"zoom-out",
	"prev",
	"next",
	"fullscreen"
], Be = {
	page: 1,
	close: 1,
	autofit: 1,
	"zoom-in": 1,
	"zoom-out": 1,
	prev: 1,
	next: 1,
	fullscreen: 1
}, H = {
	BACKSPACE: 8,
	ESCAPE: 27,
	SPACEBAR: 32,
	LEFT: 37,
	RIGHT: 39,
	UP: 38,
	NUMBLOCK_PLUS: 107,
	PLUS: 187,
	DOWN: 40,
	NUMBLOCK_MINUS: 109,
	MINUS: 189
}, U = Fe("div");
U.id = "spotlight", U.innerHTML = "<div class=spl-spinner></div><div class=spl-track><div class=spl-scene><div class=spl-pane></div></div></div><div class=spl-header><div class=spl-page> </div></div><div class=spl-progress></div><div class=spl-footer><div class=spl-title> </div><div class=spl-description> </div><div class=spl-button> </div></div><div class=spl-prev></div><div class=spl-next></div>";
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/parser.js
var Ve = {}, He = Fe("video");
function Ue(e, t, n, r) {
	let i, a;
	if (r !== "node") {
		let e = Object.keys(n);
		for (let o = 0, s; o < e.length; o++) if (s = e[o], s.length > 3 && s.indexOf("src") === 0) {
			if (r === "video") {
				let e = Ve[s];
				if (e) {
					if (e > 0) {
						i = n[s];
						break;
					}
				} else if (He.canPlayType("video/" + s.substring(3).replace("-", "").toLowerCase())) {
					Ve[s] = 1, i = n[s];
					break;
				} else Ve[s] = -1;
			} else {
				let e = parseInt(s.substring(4), 10);
				if (e) {
					let r = Math.abs(t - e);
					(!a || r < a) && (a = r, i = n[s]);
				}
			}
		}
	}
	return i || n.src || n.href || e.src || e.href;
}
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/spotlight.js
var We = {}, Ge = navigator.connection, Ke = window.devicePixelRatio || 1, W, G, qe, Je, Ye, Xe, Ze, Qe, $e, et, tt, nt, rt, it, K, q, at, J, ot, st, ct, lt, ut, dt, ft, pt, mt, ht, gt, _t, vt, yt, bt, xt, St, Ct, wt, Tt, Y, X, Et, Z, Dt = Fe("img"), Ot, kt, At, jt, Mt, Nt, Pt, Ft, It, Lt, Rt, zt, Bt, Vt, Ht, Q, Ut, Wt, Gt, Kt;
B(document, "click", Xt);
function qt() {
	if (Y) return;
	Y = document.body, Ot = t("scene"), kt = t("header"), At = t("footer"), jt = t("title"), Mt = t("description"), Nt = t("button"), Pt = t("prev"), Ft = t("next"), Lt = t("page"), zt = t("progress"), Bt = t("spinner"), Et = [t("pane")], Jt("close", Nn), Y[Gt = "requestFullscreen"] || Y[Gt = "msRequestFullscreen"] || Y[Gt = "webkitRequestFullscreen"] || Y[Gt = "mozRequestFullscreen"] || (Gt = ""), Gt ? (Kt = Gt.replace("request", "exit").replace("mozRequest", "mozCancel").replace("Request", "Exit"), It = Jt("fullscreen", wn)) : ze.pop(), Jt("autofit", En), Jt("zoom-in", Dn), Jt("zoom-out", On), Jt("theme", Tn), Rt = Jt("play", gn), Jt("download", Mn), B(Pt, "click", Fn), B(Ft, "click", In);
	let e = t("track");
	B(e, "mousedown", xn), B(e, "mousemove", Cn), B(e, "mouseleave", Sn), B(e, "mouseup", Sn), B(e, "touchstart", xn, { passive: !1 }), B(e, "touchmove", Cn, { passive: !0 }), B(e, "touchend", Sn), B(Nt, "click", function() {
		yt ? yt(K, J) : vt && (location.href = vt);
	});
	function t(e) {
		return We[e] = z("spl-" + e, U)[0];
	}
}
function Jt(e, t) {
	let n = Fe("div");
	return n.className = "spl-" + e, B(n, "click", t), kt.appendChild(n), We[e] = n;
}
function Yt(e) {
	let t = We[e];
	t && (kt.removeChild(t), We[e] = null);
}
function Xt(e) {
	let t = e.target.closest(".spotlight");
	if (t) {
		V(e, !0);
		let n = t.closest(".spotlight-group");
		at = z("spotlight", n);
		for (let e = 0; e < at.length; e++) if (at[e] === t) {
			st = n && n.dataset, Qt(e + 1);
			break;
		}
	}
}
function Zt(e, t, n) {
	at = e, t && (st = t, ut = t.onshow, dt = t.onchange, ft = t.onclose, n ||= t.index), Qt(n);
}
function Qt(e) {
	if (q = at.length, q) {
		Y || qt(), ut && ut(e);
		let t = Et[0], n = t.parentNode;
		for (let e = Et.length; e < q; e++) {
			let r = t.cloneNode(!1);
			L(r, "left", e * 100 + "%"), n.appendChild(r), Et[e] = r;
		}
		X || (Y.appendChild(U), sn()), K = e || 1, Re(Ot), zn(!0), Gt && on(), jn();
	}
}
function $(e, t) {
	let n = J[e];
	return n === void 0 ? t : (n = "" + n, n !== "false" && (n || t));
}
function $t(e) {
	J = {}, st && Object.assign(J, st), Object.assign(J, e.dataset || e), ot = J.media, yt = J.onclick, gt = J.theme, bt = J.class, mt = $("autohide", !0), ct = $("infinite"), lt = $("progress", !0), ht = $("autoslide"), _t = $("preload", !0), vt = J.buttonHref, xt = ht && parseFloat(ht) || 7, it || gt && Tn(gt), bt && P(U, bt), bt && R(U);
	let t = J.control;
	if (t) {
		let e = typeof t == "string" ? t.split(",") : t;
		for (let e = 0; e < ze.length; e++) J[ze[e]] = !1;
		for (let t = 0; t < e.length; t++) {
			let n = e[t].trim();
			n === "zoom" ? J["zoom-in"] = J["zoom-out"] = !0 : J[n] = !0;
		}
	}
	let n = J.animation;
	if (St = Ct = wt = !n, Tt = !1, n) {
		let e = typeof n == "string" ? n.split(",") : n;
		for (let t = 0; t < e.length; t++) {
			let n = e[t].trim();
			n === "scale" ? St = !0 : n === "fade" ? Ct = !0 : n === "slide" ? wt = !0 : n && (Tt = n);
		}
	}
	pt = J.fit;
}
function en(e) {
	e ? R(Z, en) : (Re(Ot, wt), L(Z, "opacity", +!Ct), ln(St && .8), Tt && P(Z, Tt));
}
function tn(e) {
	if (X = Et[e - 1], Z = X.firstChild, K = e, Z) An(), pt && P(Z, pt), en(!0), Tt && F(Z, Tt), Ct && L(Z, "opacity", 1), St && L(Z, "transform", ""), L(Z, "visibility", "visible"), Ht && (Dt.src = Ht), ht && _n(Q);
	else {
		let t = Vt.media, n = $("spinner", !0);
		if (t === "video") nn(n, !0), Z = Fe("video"), Z.onloadedmetadata = function() {
			Z === this && (Z.onerror = null, Z.width = Z.videoWidth, Z.height = Z.videoHeight, cn(), nn(n), tn(e));
		}, Z.poster = J.poster, Z.preload = _t ? "auto" : "metadata", Z.controls = $("controls", !0), Z.autoplay = J.autoplay, Z.playsinline = $("inline"), Z.muted = $("muted"), Z.src = Vt.src, X.appendChild(Z);
		else if (t === "node") {
			Z = Vt.src, typeof Z == "string" && (Z = document.querySelector(Z)), Z && (Z._root || (Z._root = Z.parentNode), cn(), X.appendChild(Z), tn(e));
			return;
		} else nn(n, !0), Z = Fe("img"), Z.onload = function() {
			Z === this && (Z.onerror = null, nn(n), tn(e), cn());
		}, Z.src = Vt.src, X.appendChild(Z);
		Z && (n || L(Z, "visibility", "visible"), Z.onerror = function() {
			Z === this && (Pn(Z), P(Bt, "error"), nn(n));
		});
	}
}
function nn(e, t) {
	e && I(Bt, "spin", t);
}
function rn() {
	return document.fullscreen || document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement;
}
function an() {
	if (sn(), Z && cn(), Gt) {
		let e = rn();
		I(It, "on", e), e || on();
	}
}
function on() {
	Ie(It, screen.availHeight - window.innerHeight > 0);
}
function sn() {
	Ye = U.clientWidth, Xe = U.clientHeight;
}
function cn() {
	Ze = Z.clientWidth, Qe = Z.clientHeight;
}
function ln(e) {
	L(Z, "transform", "translate(-50%, -50%) scale(" + (e || $e) + ")");
}
function un(e, t) {
	L(X, "transform", e || t ? "translate(" + e + "px, " + t + "px)" : "");
}
function dn(e, t, n) {
	t ? R(Ot, function() {
		dn(e, !1, n);
	}) : L(Ot, "transform", "translateX(" + (-e * 100 + (n || 0)) + "%)");
}
function fn(e) {
	Ne(e, window, "keydown", mn), Ne(e, window, "wheel", hn), Ne(e, window, "resize", an), Ne(e, window, "popstate", pn);
}
function pn(e) {
	X && e.state.spl && Nn(!0);
}
function mn(e) {
	if (X) {
		let t = J["zoom-in"] !== !1;
		switch (e.keyCode) {
			case H.BACKSPACE:
				t && En();
				break;
			case H.ESCAPE:
				Nn();
				break;
			case H.SPACEBAR:
				ht && gn();
				break;
			case H.LEFT:
				Fn();
				break;
			case H.RIGHT:
				In();
				break;
			case H.UP:
			case H.NUMBLOCK_PLUS:
			case H.PLUS:
				t && Dn();
				break;
			case H.DOWN:
			case H.NUMBLOCK_MINUS:
			case H.MINUS: t && On();
		}
	}
}
function hn(e) {
	if (X && J["zoom-in"] !== !1) {
		let t = e.deltaY;
		t = (t < 0 ? 1 : t ? -1 : 0) * .5, t < 0 ? On() : Dn();
	}
}
function gn(e, t) {
	(typeof e == "boolean" ? e : !Q) === !Q && (Q = Q ? clearTimeout(Q) : 1, I(Rt, "on", Q), t || _n(Q));
}
function _n(e) {
	lt && (R(zt, function() {
		L(zt, "transition-duration", ""), L(zt, "transform", "");
	}), e && (L(zt, "transition-duration", xt + "s"), L(zt, "transform", "translateX(0)"))), e && (Q = setTimeout(In, xt * 1e3));
}
function vn() {
	mt && (Wt = Date.now() + 2950, Ut || (P(U, "menu"), yn(3e3)));
}
function yn(e) {
	Ut = setTimeout(function() {
		let e = Date.now();
		e >= Wt ? (F(U, "menu"), Ut = 0) : yn(Wt - e);
	}, e);
}
function bn(e) {
	typeof e == "boolean" && (Ut = e ? Ut : 0), Ut ? (Ut = clearTimeout(Ut), F(U, "menu")) : vn();
}
function xn(e) {
	V(e, !0), et = !0, tt = !1;
	let t = e.touches;
	(t &&= t[0]) && (e = t), nt = Ze * $e <= Ye, qe = e.pageX, Je = e.pageY, Re(X);
}
function Sn(e) {
	if (V(e), et) {
		if (!tt) bn();
		else {
			if (nt && tt) {
				let e = W < -(Ye / 7) && (K < q || ct), t = e || W > Ye / 7 && (K > 1 || ct);
				(e || t) && (dn(K - 1, !0, W / Ye * 100), e && In() || t && Fn()), W = 0, un();
			}
			Re(X, !0);
		}
		et = !1;
	}
}
function Cn(e) {
	if (V(e), et) {
		let t = e.touches;
		(t &&= t[0]) && (e = t);
		let n = (Ze * $e - Ye) / 2;
		W -= qe - (qe = e.pageX), nt || (W > n ? W = n : W < -n && (W = -n), Qe * $e > Xe && (n = (Qe * $e - Xe) / 2, G -= Je - (Je = e.pageY), G > n ? G = n : G < -n && (G = -n))), tt = !0, un(W, G);
	} else vn();
}
function wn(e) {
	let t = rn();
	(typeof e != "boolean" || e !== !!t) && (t ? document[Kt]() : U[Gt]());
}
function Tn(e) {
	typeof e != "string" && (e = it ? "" : gt || "white"), it !== e && (it && F(U, it), e && P(U, e), it = e);
}
function En(e) {
	typeof e == "boolean" && (rt = !e), rt = $e === 1 && !rt, I(Z, "autofit", rt), L(Z, "transform", ""), $e = 1, W = 0, G = 0, cn(), Re(X), un();
}
function Dn(e) {
	let t = $e / .65;
	t <= 50 && (An(), W /= .65, G /= .65, un(W, G), kn(t));
}
function On(e) {
	let t = $e * .65;
	An(), t >= 1 && (t === 1 ? W = G = 0 : (W *= .65, G *= .65), un(W, G), kn(t));
}
function kn(e) {
	$e = e || 1, ln();
}
function An() {
	rt && En();
}
function jn() {
	history.pushState({ spl: 1 }, ""), history.pushState({ spl: 2 }, ""), Re(U, !0), P(Y, "hide-scrollbars"), P(U, "show"), fn(!0), sn(), vn(), ht && gn(!0, !0);
}
function Mn() {
	Pe(Y, Z);
}
function Nn(e) {
	setTimeout(function() {
		Y.removeChild(U), X = Z = Vt = J = st = at = ut = dt = ft = yt = null;
	}, 200), F(Y, "hide-scrollbars"), F(U, "show"), wn(!1), fn(), history.go(e === !0 ? -1 : -2), Ht && (Dt.src = ""), Q && gn(), Z && Pn(Z), Ut &&= clearTimeout(Ut), it && Tn(), bt && F(U, bt), ft && ft();
}
function Pn(e) {
	if (e._root) e._root.appendChild(e), e._root = null;
	else {
		let t = e.parentNode;
		t && t.removeChild(e), e = e.src = e.onerror = "";
	}
}
function Fn(e) {
	if (e && vn(), q > 1) {
		if (K > 1) return Ln(K - 1);
		if (ct) return dn(q, !0), Ln(q);
	}
}
function In(e) {
	if (e && vn(), q > 1) {
		if (K < q) return Ln(K + 1);
		if (ct) return dn(-1, !0), Ln(1);
		Q && gn();
	}
}
function Ln(e) {
	if (e !== K) {
		Q ? (clearTimeout(Q), _n()) : vn();
		let t = e > K;
		return K = e, zn(t), !0;
	}
}
function Rn(e) {
	let t = at[K - 1];
	$t(t);
	let n = Ge && Ge.downlink, r = Math.max(Xe, Ye) * Ke;
	n && n * 1200 < r && (r = n * 1200);
	let i;
	if (Vt = {
		media: ot,
		src: Ue(t, r, J, ot),
		title: $("title", t.alt || t.title || (i = t.firstElementChild) && (i.alt || i.title))
	}, Ht && (Dt.src = Ht = ""), _t && e && (t = at[K])) {
		let e = t.dataset || t, n = e.media;
		n && n !== "image" || (Ht = Ue(t, r, e, n));
	}
	for (let e = 0; e < ze.length; e++) {
		let t = ze[e];
		Ie(We[t], $(t, Be[t]));
	}
}
function zn(e) {
	if (W = 0, G = 0, $e = 1, Z) {
		if (Z.onerror) Pn(Z);
		else {
			let e = Z;
			setTimeout(function() {
				e && Z !== e && (Pn(e), e = null);
			}, 650), en(), un();
		}
	}
	Rn(e), dn(K - 1), F(Bt, "error"), tn(K), Re(X), un();
	let t = Vt.title, n = $("description"), r = $("button"), i = t || n || r;
	i && (t && Me(jt, t), n && Me(Mt, n), r && Me(Nt, r), Ie(jt, t), Ie(Mt, n), Ie(Nt, r), L(At, "transform", mt === "all" ? "" : "none")), mt || P(U, "menu"), Le(At, i), Le(Pt, ct || K > 1), Le(Ft, ct || K < q), Me(Lt, q > 1 ? K + " / " + q : ""), dt && dt(K, J);
}
var Bn = {
	init: qt,
	theme: Tn,
	fullscreen: wn,
	download: Mn,
	autofit: En,
	next: In,
	prev: Fn,
	goto: Ln,
	close: Nn,
	zoom: kn,
	menu: bn,
	show: Zt,
	play: gn,
	addControl: Jt,
	removeControl: Yt
};
// src/album/album-post-info.js
function Vn(e = {}) {
	let t = (e) => typeof e == "string" ? e.trim() : "", n = [t(e.creator), t(e.date)].filter(Boolean).join(" · ") || t(e.siteName), r = t(e.description) || t(e.title);
	return {
		title: n === r ? "" : n,
		description: r
	};
}
// src/album/album-spotlight-slides.js
function Hn(e, t = {}, n = []) {
	return e.map((e, r) => {
		let i = Vn(n[r] || t);
		return {
			src: e.url,
			title: i.title,
			description: i.description,
			...Ce(e) ? {
				media: "video",
				fit: "contain",
				controls: !0,
				autoplay: !1,
				poster: e.thumbnail || "",
				title: !1,
				description: !1,
				button: !1,
				control: [
					"page",
					"prev",
					"next",
					"close"
				]
			} : {}
		};
	});
}
// src/album/album-viewer-wheel.js
function Un(e, t, n = window) {
	let r = -1e400, i = -1e400, a = 0, o = (n) => {
		if (t() !== "navigate" || !n.target?.closest?.("#spotlight")) return;
		if (n.target.closest(".spl-footer, .spl-header") || document.fullscreenElement?.tagName === "VIDEO" || n.ctrlKey || n.metaKey || !n.deltaY || Math.abs(n.deltaX) > Math.abs(n.deltaY)) {
			n.stopImmediatePropagation();
			return;
		}
		n.preventDefault(), n.stopImmediatePropagation();
		let o = n.timeStamp;
		if ((o - r > 180 || Math.sign(a) !== Math.sign(n.deltaY)) && (a = 0), r = o, a += n.deltaY * (n.deltaMode === 1 ? 16 : n.deltaMode === 2 ? 800 : 1), Math.abs(a) < 40 || o - i < 500) return;
		i = o;
		let s = Math.sign(a);
		a = 0, s > 0 ? e.next() : e.prev();
	};
	return n.addEventListener("wheel", o, {
		capture: !0,
		passive: !1
	}), () => n.removeEventListener("wheel", o, { capture: !0 });
}
// src/album/album-video-sources.js
function Wn(e) {
	let t = Array.isArray(e?.fallbackUrls) ? e.fallbackUrls.slice(0, 16) : [];
	return [...new Set([e?.url, ...t].filter(Ae))];
}
function Gn(e, t, { resumePlayback: n = !0, onSourceChange: r = () => {} } = {}) {
	let i = Wn(t), a = "";
	function o(e, t, n) {
		N("album-video.source", {
			status: e,
			phase: `${t}_${n + 1}`,
			itemCount: i.length
		});
	}
	function s(t) {
		let a = e.getAttribute("src");
		if (!a) return;
		let s = i.indexOf(a);
		if (s < 0) return;
		if (s + 1 >= i.length) {
			o("failed", "exhausted", s);
			return;
		}
		t.stopImmediatePropagation(), o("loading", "fallback", s + 1);
		let c = n && !e.paused;
		e.src = i[s + 1], e.load(), r(i[s + 1]), c && e.play().catch(() => {});
	}
	function c() {
		let t = e.getAttribute("src"), n = i.indexOf(t);
		n < 0 || t === a || (a = t, o("completed", n ? "fallback" : "primary", n));
	}
	return e.addEventListener("error", s, !0), e.addEventListener("loadeddata", c), () => {
		e.removeEventListener("error", s, !0), e.removeEventListener("loadeddata", c);
	};
}
// src/album/album-viewer.js
function Kn(e) {
	return e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function qn(e, t, n = {}, r = [], { session: i, report: a = () => {}, wheelMode: o = () => "zoom" } = {}) {
	if (Ce(e[t]) && String(e[t].extension).toLowerCase() === "m3u8") {
		chrome.tabs.create({ url: e[t].url });
		return;
	}
	let s = Hn(e, n, r);
	s.map((t, n) => {
		if (Ce(e[n])) return "";
		let r = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><text x="20" y="40" fill="#8c8c8c">${Kn(M("albumProcessingNumber", { number: n + 1 }))}</text></svg>`)}`;
		return i && (t.src = r), r;
	});
	let c = !1, l = -1, u = 0, d = "", f = () => {};
	async function p(t) {
		let n = t - 1, r = ++u;
		if (l = n, f(), f = () => {}, Ce(e[n])) {
			let t = document.querySelectorAll("#spotlight .spl-pane")[n]?.querySelector("video");
			t && (f = Gn(t, e[n]));
		} else if (i) try {
			let t = await i.prepare(e[n]);
			if (c || l !== n || u !== r) return;
			let o = document.querySelectorAll("#spotlight .spl-pane")[n]?.querySelector("img");
			if (!o) throw Error("Viewer provided no replaceable image element.");
			d && URL.revokeObjectURL(d), d = URL.createObjectURL(t.blob), o.src = d, a(t.xmp ? "" : M("albumOriginalNoXmp"));
		} catch (e) {
			!c && l === n && a(String(e?.message || e));
		}
	}
	let m = Un(Bn, o);
	try {
		Bn.show(s, {
			index: t + 1,
			preload: !1,
			autohide: !1,
			control: [
				"page",
				"prev",
				"next",
				"autofit",
				"zoom",
				"fullscreen",
				"close"
			],
			theme: "dark",
			onchange: p,
			onclose: () => {
				c = !0, f(), m(), d && URL.revokeObjectURL(d);
			}
		});
	} catch (e) {
		throw f(), m(), e;
	}
}
function Jn() {
	Bn.close();
}
// src/album/album-justified-layout.js
function Yn(e, t) {
	let n = Number(e?.width), r = Number(e?.height), i = Number.isFinite(t) && t > 0 ? t : n > 0 && r > 0 ? n / r : 1;
	return Math.max(.2, Math.min(8, i));
}
function Xn(e, t, n = /* @__PURE__ */ new Map(), r = 6) {
	if (!Number.isFinite(t) || t <= 0 || !e.length) return [];
	let i = Math.max(1, t), a = Math.max(0, r), o = Math.max(135, Math.min(235, i * .22)), s = [], c = [], l = 0;
	function u(e) {
		if (!c.length) return;
		let t = Math.max(1, i - a * (c.length - 1)) / l, n = e || t <= o * 1.15, r = n ? t : Math.min(o, t);
		s.push({
			id: c[0].index,
			height: r,
			justified: n,
			items: c.map(({ index: e, ratio: t }) => ({
				index: e,
				ratio: t,
				width: t * r
			}))
		}), c = [], l = 0;
	}
	return e.forEach((e, t) => {
		let r = Yn(e, n.get(t));
		c.push({
			index: t,
			ratio: r
		}), l += r, l * o + a * (c.length - 1) >= i && u(!0);
	}), u(!1), s;
}
// src/album/album-post-stream.js
function Zn(e = {}) {
	let t = Array.isArray(e.posts) && e.posts.length ? e.posts : [e], n = [], r = [], i = [], a = [];
	for (let o of t) {
		let t = (Array.isArray(o?.media) ? o.media : []).filter((e) => Ae(e?.url));
		if (!t.length) continue;
		let s = n.length, c = {
			title: o.title || "",
			creator: o.creator || "",
			description: o.description || "",
			date: o.date || "",
			...Qn(o.date),
			siteName: o.siteName || e.siteName || "",
			sourcePageUrl: o.sourcePageUrl || e.sourcePageUrl || "",
			postId: o.postId || "",
			count: t.length
		};
		n.push(c), a.push({
			kind: "post",
			postIndex: s,
			width: .9,
			height: 1
		});
		for (let e of t) {
			let t = r.length;
			r.push(e), i.push(c), a.push({
				kind: "media",
				postIndex: s,
				mediaIndex: t,
				width: e.width,
				height: e.height
			});
		}
	}
	return e.timeline && a.push({
		kind: "continue",
		width: .9,
		height: 1
	}), {
		posts: n,
		media: r,
		tiles: a,
		postByMediaIndex: i
	};
}
function Qn(e = "") {
	let t = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2})?))?/.exec(String(e));
	return {
		dateOnly: t?.[1] || "",
		timeOnly: t?.[2] || ""
	};
}
// src/album/album-auto-download.js
function $n(e) {
	let t = new URL(e).searchParams.get("download");
	return t === "files" || t === "zip" ? t : null;
}
async function er(e, t) {
	let n = new URL(t), r = $n(t), i = n.searchParams.get("id");
	if (!r || !i || !/^[0-9a-f-]{36}$/i.test(i)) return null;
	let a = `galleryAutoDownload:${i}`;
	return (await e.get(a))[a] === r ? (await e.remove(a), r) : null;
}
// src/image/gallery-image-session.js
function tr() {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set(), n = (e) => JSON.stringify([
		e.url,
		e.archiveKey,
		e.canonicalMetadata
	]), r = [], i = /* @__PURE__ */ new Set(), a = !1, o = 0;
	function s() {
		for (let [t, n] of e) {
			if (o <= 67108864) break;
			n.value && (o -= n.value.blob.size, e.delete(t));
		}
	}
	function c() {
		for (; !a && i.size < 2 && r.length;) {
			let t = r.shift();
			if (t.signal?.aborted) {
				e.delete(t.key), t.reject(t.signal.reason);
				continue;
			}
			let n = new AbortController(), l = () => n.abort(t.signal.reason);
			t.signal?.addEventListener("abort", l, { once: !0 }), i.add(n), Oe(t.item, { signal: n.signal }).then((n) => {
				if (a) throw new DOMException("Album closed", "AbortError");
				let r = {
					blob: new Blob([n.bytes], { type: n.mime }),
					xmp: n.xmp
				}, i = e.get(t.key);
				i && (i.value = r, o += r.blob.size, s()), t.resolve(r);
			}).catch((n) => {
				e.delete(t.key), t.reject(n);
			}).finally(() => {
				t.signal?.removeEventListener("abort", l), i.delete(n), c();
			});
		}
	}
	function l(t, { signal: i } = {}) {
		if (a) return Promise.reject(new DOMException("Album closed", "AbortError"));
		if (i?.aborted) return Promise.reject(i.reason);
		let o = n(t), s = e.get(o);
		return s ? (e.delete(o), e.set(o, s), u(s.promise, i)) : (s = {}, s.promise = new Promise((e, n) => r.push({
			item: t,
			key: o,
			signal: i,
			resolve: e,
			reject: n
		})), e.set(o, s), c(), u(s.promise, i));
	}
	function u(e, t) {
		return t ? new Promise((n, r) => {
			let i = () => r(t.reason);
			t.addEventListener("abort", i, { once: !0 }), e.then((e) => {
				t.removeEventListener("abort", i), n(e);
			}, (e) => {
				t.removeEventListener("abort", i), r(e);
			}), t.aborted && i();
		}) : e;
	}
	function d() {
		a = !0;
		for (let e of i) e.abort();
		for (let e of r.splice(0)) e.reject(new DOMException("Album closed", "AbortError"));
		e.clear(), t.clear(), o = 0;
	}
	return {
		prepare: l,
		dispose: d,
		hasDisplayed: (e) => t.has(n(e)),
		markDisplayed: (e) => {
			a || t.add(n(e));
		}
	};
}
// src/album/AlbumImage.svelte
var nr = f("<img/>"), rr = f("<span class=\"album-image-error\" role=\"status\"> </span>"), ir = f("<span class=\"album-image-pending\"> </span>"), ar = f("<div class=\"album-image\"><!></div>");
function or(e, t) {
	p(t, !1);
	let n = r(t, "item", 8), a = r(t, "session", 8), o = r(t, "index", 8), s = ye(), c = y(), d = y(""), f = y(""), g = y(!1), ee = y(!1);
	function te(e) {
		a().markDisplayed(n()), s("load", e);
	}
	m(() => {
		let e = !0, t = !1;
		function r() {
			O(d) && URL.revokeObjectURL(O(d)), A(d, "");
		}
		async function i() {
			if (!(O(g) || O(d))) {
				A(g, !0), A(f, "");
				try {
					let r = await a().prepare(n());
					e && t && (A(ee, !a().hasDisplayed(n())), A(d, URL.createObjectURL(r.blob)));
				} catch (t) {
					e && A(f, String(t?.message || t));
				} finally {
					A(g, !1);
				}
			}
		}
		let o = new IntersectionObserver((e) => {
			t = e[0].isIntersecting, t ? i() : r();
		}, { rootMargin: "120px" });
		return o.observe(O(c)), () => {
			e = !1, o.disconnect(), r();
		};
	}), l();
	var b = ar(), ne = k(b), re = (e) => {
		var t = nr();
		let n;
		w((e) => {
			i(t, "src", O(d)), i(t, "alt", e), n = h(t, 1, "", null, n, { "album-image-first-reveal": O(ee) });
		}, [() => (x(M), x(o()), S(() => M("albumImage", { number: o() + 1 })))]), fe("load", t, te), D(t), _(e, t);
	}, ie = (e) => {
		var t = rr(), n = E(t, !0);
		w(() => v(n, O(f))), _(e, t);
	}, ae = (e) => {
		var t = ir(), n = E(t, !0);
		w((e) => v(n, e), [() => (O(g), x(M), S(() => O(g) ? M("albumProcessingImage") : M("albumWaiting")))]), _(e, t);
	};
	de(ne, (e) => {
		O(d) ? e(re) : O(f) ? e(ie, 1) : e(ae, -1);
	}), j(b), u(b, (e) => A(c, e), () => O(c)), _(e, b), xe();
}
// src/album/album-video-preview.js
function sr(e) {
	return Ae(e?.thumbnail) && e.thumbnail !== e.url ? e.thumbnail : "";
}
function cr(e, t, n, r = () => {}) {
	let i = !1, a = !1, o = !1, s = !1, c = "", l = 0, u = !1, d = !1, f = [
		"mp4",
		"webm",
		"mov"
	].includes(String(n.extension).toLowerCase()), p = !!sr(n);
	t.muted = !0, t.loop = !0, t.playsInline = !0;
	function m() {
		l++, u = !1, d = !1, t.pause(), c &&= (t.removeAttribute("src"), t.load(), ""), r("idle");
	}
	function h() {
		if (s || !f || !o || document.hidden) {
			m();
			return;
		}
		if (!c) {
			if (p && !(i || a)) {
				r("ready");
				return;
			}
			l++, c = n.url, t.preload = "metadata", t.src = c, r("loading"), t.load();
		}
		if (!(i || a)) {
			u = !1, t.pause(), r(d ? "ready" : "loading");
			return;
		}
		if (u || !t.paused) return;
		u = !0, t.preload = "auto";
		let e = l;
		t.play().then(() => {
			!s && l === e && (u = !1, i || a ? r("playing") : (t.pause(), r(d ? "ready" : "loading")));
		}).catch(() => {
			!s && l === e && (u = !1, r(d ? "ready" : "error"));
		});
	}
	let g = () => {
		!c || s || p || i || a || (t.currentTime = 0);
	}, _ = () => {
		!c || s || t.seeking || t.readyState < 2 || (d = !0, i || a || r("ready"));
	}, v = () => {
		i = !0, h();
	}, ee = () => {
		i = !1, h();
	}, te = () => {
		a = !0, h();
	}, y = () => {
		a = !1, h();
	}, b = () => {
		c && !s && r("error");
	}, x = Gn(t, n, {
		resumePlayback: !1,
		onSourceChange: (e) => {
			l++, c = e, d = !1, u = !1, r("loading"), h();
		}
	});
	e.addEventListener("pointerenter", v), e.addEventListener("pointerleave", ee), e.addEventListener("focusin", te), e.addEventListener("focusout", y), t.addEventListener("error", b), t.addEventListener("loadedmetadata", g), t.addEventListener("loadeddata", _), t.addEventListener("seeked", _), document.addEventListener("visibilitychange", h);
	let ne = new IntersectionObserver((e) => {
		o = e[0].isIntersecting, h();
	});
	return ne.observe(e), () => {
		s = !0, x(), ne.disconnect(), e.removeEventListener("pointerenter", v), e.removeEventListener("pointerleave", ee), e.removeEventListener("focusin", te), e.removeEventListener("focusout", y), t.removeEventListener("error", b), t.removeEventListener("loadedmetadata", g), t.removeEventListener("loadeddata", _), t.removeEventListener("seeked", _), document.removeEventListener("visibilitychange", h), m();
	};
}
// src/album/AlbumVideo.svelte
var lr = f("<span class=\"album-video\"> </span>"), ur = f("<video class=\"album-video-preview\" loop=\"\" playsinline=\"\" preload=\"none\"></video> <!>", 3);
function dr(e, t) {
	p(t, !1);
	let n = y(), a = r(t, "item", 8), o = y(), s = y("idle"), c = ye();
	m(() => cr(O(o).parentElement, O(o), a(), (e) => {
		A(s, e);
	})), _e(() => x(a()), () => {
		A(n, sr(a()));
	}), C(), l();
	var d = ur(), f = le(d);
	f.muted = !0, u(f, (e) => A(o, e), () => O(o));
	var h = T(f, 2), g = (e) => {
		var t = lr(), n = E(t);
		w((e) => v(n, `▶ ${e ?? ""}`), [() => (x(a()), S(() => String(a().extension).toUpperCase()))]), _(e, t);
	};
	de(h, (e) => {
		O(s) !== "playing" && e(g);
	}), w((e) => {
		i(f, "poster", O(n)), i(f, "aria-label", e);
	}, [() => (x(M), S(() => M("albumMutedVideoPreview")))]), fe("loadedmetadata", f, (e) => c("load", e)), _(e, d), xe();
}
// src/album/album-timeline-browse.js
function fr(e) {
	if (!e?.timeline) return e;
	if (e.timeline.browsing) return {
		...e,
		timeline: {
			...e.timeline,
			range: { kind: "all" }
		}
	};
	if (Number.isInteger(e.timeline.seedNextStart) && e.timeline.seedNextStart > 1) return {
		...e,
		timeline: {
			...e.timeline,
			browsing: !0,
			range: { kind: "all" },
			postStart: e.timeline.seedNextStart,
			hasMore: e.timeline.seedHasMore !== !1
		}
	};
	let t = e.posts?.[0];
	return {
		...e,
		...t ? {
			posts: [t],
			media: void 0
		} : {},
		timeline: {
			...e.timeline,
			browsing: !0,
			range: { kind: "all" },
			pageSize: 1,
			postStart: 1,
			hasMore: !0
		}
	};
}
function pr(e, t) {
	let n = t, r = !1, i = new IntersectionObserver((e) => {
		!r && n.enabled && !document.hidden && e.some((e) => e.isIntersecting) && n.load();
	}, {
		root: e.closest(".page-content"),
		threshold: 0
	});
	function a() {
		i.disconnect(), !r && n.enabled && !document.hidden && i.observe(e);
	}
	return document.addEventListener("visibilitychange", a), a(), {
		update(e) {
			n = e, a();
		},
		destroy() {
			r = !0, i.disconnect(), document.removeEventListener("visibilitychange", a);
		}
	};
}
// src/album/album-page-forecast.js
var mr = 1.5;
function hr(e, t, n = /* @__PURE__ */ new Map()) {
	e = e.filter((e) => e.kind !== "continue");
	let r = Xn(e, t, n);
	return r.reduce((e, t) => e + t.height, 0) + Math.max(0, r.length - 1) * 6;
}
function gr({ tiles: e = [], width: t, targetHeight: n, measuredRatios: r = /* @__PURE__ */ new Map(), limit: i = 10 }) {
	let a = Math.max(1, Math.min(10, Math.floor(i) || 1));
	if (!(t > 0) || !(n > 0)) return 1;
	let o = [], s = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		if (e.kind === "continue") return;
		o.push({ ...e });
		let n = s.get(e.postIndex) || [];
		n.push({
			...e,
			width: Yn(e, r.get(t)),
			height: 1
		}), s.set(e.postIndex, n);
	});
	let c = [...s.values()].slice(-6).sort((e, n) => hr(e, t) - hr(n, t)), l = c.slice(0, Math.max(1, Math.ceil(c.length / 2)));
	if (!c.length) return 1;
	for (let e = 1; e <= a; e++) if (o.push(...l[(e - 1) % l.length]), hr(o, t, r) >= n) return e;
	return a;
}
function _r(e, t = 0) {
	let n = e?.closest(".page-content");
	if (!n) return 0;
	let r = e.getBoundingClientRect().top - n.getBoundingClientRect().top + n.scrollTop, i = n.scrollTop + n.clientHeight * mr - r;
	return Math.max(i, (Number.isFinite(t) ? Math.max(0, t) : 0) + n.clientHeight);
}
// src/album/album-timeline-client.js
function vr(e, t, n) {
	return t?.throwIfAborted(), new Promise((r, i) => {
		let a = chrome.runtime.connect({ name: "yt-dlp-gui-timeline-browse" }), o = !1, s = !1, c = Promise.resolve(), l = (e, n) => {
			o || (o = !0, s = !0, t?.removeEventListener("abort", d), a.disconnect(), e ? i(e) : r(n));
		}, u = (e, t) => {
			s || (s = !0, c.then(() => l(e, t), (e) => l(e)));
		}, d = () => l(t.reason);
		t?.addEventListener("abort", d, { once: !0 }), a.onMessage.addListener((e) => {
			s || (e?.event === "post" ? (c = c.then(() => {
				if (!o) return n(e.page);
			}), c.catch((e) => l(e))) : e?.event === "complete" ? u(null, e.page) : e?.event === "error" && u(Error(e.message || M("timelineReadFailed"))));
		}), a.onDisconnect.addListener(() => {
			s || u(Error(chrome.runtime.lastError?.message || M("nativeDisconnected")));
		}), a.postMessage({ request: e }), t?.aborted && d();
	});
}
// src/album/AlbumApp.svelte
var yr = f("<span class=\"album-navbar-title\"> </span>"), br = f("<div class=\"album-navbar-actions\"><span class=\"album-selected-count\" aria-live=\"polite\"> </span> <!> <!> <!> <!> <!></div>"), xr = f("<!> <!>", 1), Sr = f("<div class=\"album-status\" role=\"status\" aria-live=\"polite\"> </div>"), Cr = f("<time class=\"album-post-card-date\"> </time>"), wr = f("<span class=\"album-post-card-time\"> </span>"), Tr = f("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open\"><span class=\"album-post-card-date-line\"><!> <!></span> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\"> </span> <span class=\"album-post-card-meta\"> </span></button></article>"), Er = f("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open album-continuation\"><!> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\" role=\"status\"> </span></button></article>"), Dr = f("<article><div class=\"album-image-frame\"><button type=\"button\" class=\"album-preview\"><!></button> <label class=\"album-select-toggle\"><input type=\"checkbox\"/></label></div> <div class=\"album-tile-footer\"><span> </span></div></article>"), Or = f("<div></div>"), kr = f("<a target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), Ar = f("<header class=\"album-post-dialog-header\"><strong> </strong> <button type=\"button\">✕</button></header> <p class=\"album-post-dialog-meta\"> </p> <p class=\"album-post-dialog-text\"> </p> <!>", 1), jr = f("<!> <section class=\"album-content\"><!> <div class=\"album-grid\"></div></section> <dialog class=\"album-post-dialog\"><!></dialog>", 1);
function Mr(t, r) {
	p(r, !1);
	let s = tr(), f = matchMedia("(prefers-color-scheme: dark)"), b = y(f.matches), x = "zoom", S = y(), C = y(null), D = y([]), he = y([]), _e = y([]), ye = [], N = y(null), Oe = y(), P = y(/* @__PURE__ */ new Set()), F = y(""), I = y(!1), L = y(), je = y([]), R = /* @__PURE__ */ new Map(), Me, z = y(!1), B = y(""), Ne, V = y(!0);
	function Pe(e) {
		A(C, e);
		let t = Zn(e);
		A(D, t.media), A(he, t.posts), A(_e, t.tiles), ye = t.postByMediaIndex, Ie();
	}
	async function Fe() {
		if (!O(V) || O(z) || O(I) || !O(C)?.timeline?.hasMore) return;
		A(z, !0), A(B, ""), Ne = new AbortController();
		let e = hr(O(_e), O(L)?.clientWidth, R), t = _r(O(L), e);
		async function n(e, t = !1) {
			if (!O(V) || Ne.signal.aborted) return;
			let n = ke(O(C), e, { allowSameCursor: t });
			Pe(n), await pe(), O(V) && !Ne.signal.aborted && await chrome.storage.session.set({ [Me]: n });
		}
		try {
			do
				await n(await vr({
					...Ee(O(C)),
					postCount: gr({
						tiles: O(_e),
						width: O(L)?.clientWidth,
						targetHeight: t,
						measuredRatios: R
					})
				}, Ne.signal, (e) => n(e)), !0);
			while (O(V) && !document.hidden && O(C).timeline.hasMore && hr(O(_e), O(L)?.clientWidth, R) < t);
		} catch (e) {
			O(V) && A(B, String(e?.message || e));
		} finally {
			O(V) && A(z, !1);
		}
	}
	function Ie() {
		O(L) && A(je, Xn(O(_e), O(L).clientWidth, R));
	}
	function Le(e, t) {
		let n = t.currentTarget, r = n.naturalWidth || n.videoWidth, i = n.naturalHeight || n.videoHeight;
		if (!r || !i) return;
		let a = Yn(null, r / i), o = R.get(e);
		if (o != null && Math.abs(o - a) < .01) return;
		let s = O(_e)[e];
		if (s?.kind !== "media") return;
		let c = O(D)[s.mediaIndex];
		c?.width > 0 && c?.height > 0 || (R = new Map(R).set(e, a), Ie());
	}
	m(() => {
		let e = se(chrome.storage, (e) => {
			x = e;
		}, (e) => {
			A(F, M("albumPreferencesFailed", { message: String(e?.message || e) }));
		}), t = (e) => {
			A(b, e.matches);
		};
		f.addEventListener("change", t);
		let n = new ResizeObserver(Ie);
		O(L) && n.observe(O(L));
		let r = !0;
		return De(chrome.storage.session, location.href).then(async (e) => {
			if (!r) return;
			Me = e.key, Pe(fr(e.gallery));
			let t = await er(chrome.storage.session, location.href);
			if (r && t) {
				A(P, new Set(O(D).map((e, t) => t))), A(I, !0), A(S, new AbortController()), A(F, M("albumDownloadAuthorized"));
				try {
					await we({
						gallery: e.gallery,
						media: O(D),
						selected: O(P),
						asZip: t === "zip",
						permissionsAlreadyGranted: !0,
						session: s,
						signal: O(S).signal,
						progress: (e) => {
							r && A(F, e);
						}
					});
				} catch (e) {
					r && A(F, e?.name === "AbortError" ? M("downloadStopped") : M("browserDownloadFailed", { message: String(e?.message || e) }));
				} finally {
					r && A(I, !1);
				}
			}
		}).catch((e) => {
			r && A(F, String(e?.message || e));
		}), () => {
			r = !1, A(V, !1), e(), n.disconnect(), f.removeEventListener("change", t), O(S)?.abort(), Ne?.abort(new DOMException("Album closed", "AbortError")), Jn(), s.dispose();
		};
	});
	function Re(e) {
		let t = new Set(O(P));
		t.has(e) ? t.delete(e) : t.add(e), A(P, t);
	}
	function ze() {
		A(P, new Set(O(D).map((e, t) => t)));
	}
	function Be() {
		A(P, /* @__PURE__ */ new Set());
	}
	async function H(e) {
		try {
			qn(O(D), e, O(C), ye, {
				session: s,
				wheelMode: () => x,
				report: (e) => {
					A(F, e);
				}
			}), A(F, "");
		} catch (e) {
			A(F, M("albumViewerFailed", { message: String(e?.message || e) }));
		}
	}
	function U(e) {
		A(N, e), O(Oe)?.showModal();
	}
	async function Ve(e) {
		if (!(O(I) || O(z) || !O(P).size)) {
			A(I, !0), A(S, new AbortController()), A(F, M("downloadPreparing"));
			try {
				await we({
					gallery: O(C),
					media: O(D),
					selected: O(P),
					asZip: e,
					session: s,
					signal: O(S).signal,
					progress: (e) => {
						A(F, e);
					}
				});
			} catch (e) {
				A(F, e?.name === "AbortError" ? M("downloadStopped") : String(e?.message || e || M("downloadFailed")));
			} finally {
				A(I, !1);
			}
		}
	}
	l(), ne(t, {
		name: "yt-dlp-gui Album",
		id: "me.kannagi.ytdlpgui.album",
		theme: "md",
		get touch() {
			return me;
		},
		get dark() {
			return O(b);
		},
		children: (t, r) => {
			be(t, {
				main: !0,
				children: (t, r) => {
					ie(t, {
						name: "gallery-album",
						class: "album-page",
						children: (t, r) => {
							var l = jr(), f = le(l);
							ce(f, {
								children: (e, t) => {
									var r = xr(), a = le(r);
									ge(a, {
										children: (e, t) => {
											var n = yr(), r = E(n);
											w((e) => v(r, `${(O(C)?.siteName || "Gallery") ?? ""} · ${e ?? ""}`), [() => M("album")]), _(e, n);
										},
										$$slots: { default: !0 }
									});
									var o = T(a, 2);
									ae(o, {
										children: (e, t) => {
											var r = br(), a = k(r), o = E(a, !0), s = T(a, 2);
											{
												let e = Se(() => O(I) || O(z) || !O(D).length || O(P).size === O(D).length);
												te(s, {
													small: !0,
													outline: !0,
													get disabled() {
														return O(e);
													},
													onClick: ze,
													children: (e, t) => {
														n();
														var r = oe();
														w((e) => v(r, e), [() => M("selectAll")]), _(e, r);
													},
													$$slots: { default: !0 }
												});
											}
											var c = T(s, 2);
											{
												let e = Se(() => O(I) || O(z) || O(P).size === 0);
												te(c, {
													small: !0,
													outline: !0,
													get disabled() {
														return O(e);
													},
													onClick: Be,
													children: (e, t) => {
														n();
														var r = oe();
														w((e) => v(r, e), [() => M("clearSelection")]), _(e, r);
													},
													$$slots: { default: !0 }
												});
											}
											var l = T(c, 2);
											{
												let e = Se(() => O(I) || O(z) || O(P).size === 0);
												te(l, {
													small: !0,
													fill: !0,
													class: "primary-action",
													get disabled() {
														return O(e);
													},
													onClick: () => Ve(!1),
													children: (e, t) => {
														n();
														var r = oe();
														w((e) => v(r, e), [() => M("download")]), _(e, r);
													},
													$$slots: { default: !0 }
												});
											}
											var u = T(l, 2);
											{
												let e = Se(() => O(I) || O(z) || O(P).size === 0);
												te(u, {
													small: !0,
													outline: !0,
													get disabled() {
														return O(e);
													},
													onClick: () => Ve(!0),
													children: (e, t) => {
														n();
														var r = oe("ZIP");
														_(e, r);
													},
													$$slots: { default: !0 }
												});
											}
											var d = T(u, 2), f = (e) => {
												te(e, {
													small: !0,
													fill: !0,
													onClick: () => O(S)?.abort(),
													children: (e, t) => {
														n();
														var r = oe();
														w((e) => v(r, e), [() => M("stop")]), _(e, r);
													},
													$$slots: { default: !0 }
												});
											};
											de(d, (e) => {
												O(I) && e(f);
											}), j(r), w((e, t) => {
												i(r, "aria-label", e), v(o, t);
											}, [() => M("albumActions"), () => M("albumSelected", {
												count: O(P).size,
												total: O(D).length
											})]), _(e, r);
										},
										$$slots: { default: !0 }
									}), _(e, r);
								},
								$$slots: { default: !0 }
							});
							var p = T(f, 2), m = k(p), y = (e) => {
								var t = Sr(), n = E(t, !0);
								w(() => v(n, O(F))), _(e, t);
							};
							de(m, (e) => {
								O(F) && e(y);
							});
							var b = T(m, 2);
							g(b, 5, () => O(je), (e) => e.id, (t, n) => {
								var r = Or();
								g(r, 5, () => O(n).items, (e) => e.index, (t, r) => {
									let l = Se(() => O(_e)[O(r).index]);
									var u = ee(), f = le(u), p = (t) => {
										let a = Se(() => O(he)[O(l).postIndex]);
										var o = Tr(), s = k(o), c = k(s), u = k(c), d = (e) => {
											var t = Cr(), n = E(t, !0);
											w(() => {
												i(t, "datetime", O(a).dateOnly), v(n, O(a).dateOnly);
											}), _(e, t);
										};
										de(u, (e) => {
											O(a).dateOnly && e(d);
										});
										var f = T(u, 2), p = (e) => {
											var t = wr(), n = E(t, !0);
											w(() => v(n, O(a).timeOnly)), _(e, t);
										};
										de(f, (e) => {
											O(a).timeOnly && e(p);
										}), j(c);
										var m = T(c, 2), h = E(m, !0), g = T(m, 2), ee = E(g, !0), te = T(g, 2), y = E(te, !0);
										j(s), j(o), w((t, i, a) => {
											e(o, O(n).justified ? `flex: ${O(r).ratio} 1 0%;` : `flex: 0 0 ${O(r).width}px;`), v(h, t), v(ee, i), v(y, a);
										}, [
											() => O(a).creator || O(a).title || O(a).siteName || M("post"),
											() => O(a).description || O(a).title || M("postViewInfo"),
											() => M("galleryMediaCount", { count: O(a).count })
										]), ue("click", s, () => U(O(a))), _(t, o);
									}, m = (t) => {
										var i = Er(), o = k(i), s = k(o), c = (e) => {
											ve(e, { size: 32 });
										};
										de(s, (e) => {
											O(z) && e(c);
										});
										var l = T(s, 2), u = E(l, !0), d = T(l, 2), f = E(d, !0);
										j(o), j(i), a(i, (e, t) => pr?.(e, t), () => ({
											load: Fe,
											enabled: O(V) && O(C).timeline.hasMore && !O(z) && !O(I) && !O(B)
										})), w((t, a) => {
											e(i, O(n).justified ? `flex: ${O(r).ratio} 1 0%;` : `flex: 0 0 ${O(r).width}px;`), o.disabled = O(z) || O(I) || !O(C).timeline.hasMore, v(u, t), v(f, a);
										}, [() => O(z) ? M("albumReading") : O(C).timeline.hasMore ? O(B) ? M("albumReadRetry") : M("albumReadMore") : M("albumReadDone"), () => O(B) || (O(C).timeline.hasMore ? M("albumReadHint") : M("albumNoMore"))]), ue("click", o, Fe), _(t, i);
									}, g = (t) => {
										let a = Se(() => O(l).mediaIndex), u = Se(() => O(D)[O(a)]);
										var f = Dr(), p = k(f), m = k(p), g = k(m), ee = (e) => {
											dr(e, {
												get item() {
													return O(u);
												},
												$$events: { load: (e) => Le(O(r).index, e.detail) }
											});
										}, te = re(() => Ce(O(u))), y = (e) => {
											or(e, {
												get item() {
													return O(u);
												},
												get session() {
													return s;
												},
												get index() {
													return O(a);
												},
												$$events: { load: (e) => Le(O(r).index, e.detail) }
											});
										};
										de(g, (e) => {
											O(te) ? e(ee) : e(y, -1);
										}), j(m);
										var b = T(m, 2), x = k(b);
										d(x), j(b), j(p);
										var ne = T(p, 2), ie = k(ne), S = E(ie, !0);
										j(ne), j(f), w((t, a, s, c, l, u) => {
											h(f, 1, t), e(f, O(n).justified ? `flex: ${O(r).ratio} 1 0%;` : `flex: 0 0 ${O(r).width}px;`), i(m, "aria-label", a), o(x, s), x.disabled = O(I) || O(z) && O(C).timeline?.postStart === 1, i(x, "aria-label", c), i(ie, "title", l), v(S, u);
										}, [
											() => c(O(P).has(O(a)) ? "album-tile selected" : "album-tile"),
											() => M("albumViewItem", { number: O(a) + 1 }),
											() => O(P).has(O(a)),
											() => M("albumSelectItem", { number: O(a) + 1 }),
											() => Te(O(u), O(a)),
											() => Te(O(u), O(a))
										]), ue("click", m, () => H(O(a))), ue("change", x, () => Re(O(a))), _(t, f);
									};
									de(f, (e) => {
										O(l).kind === "post" ? e(p) : O(l).kind === "continue" ? e(m, 1) : e(g, -1);
									}), _(t, u);
								}), j(r), w(() => {
									h(r, 1, c(O(n).justified ? "album-row justified" : "album-row")), e(r, `height: ${O(n).height}px`);
								}), _(t, r);
							}), j(b), u(b, (e) => A(L, e), () => O(L)), j(p);
							var x = T(p, 2), ne = k(x), ie = (e) => {
								var t = Ar(), n = le(t), r = k(n), a = E(r, !0), o = T(r, 2);
								j(n);
								var s = T(n, 2), c = E(s, !0), l = T(s, 2), u = E(l, !0), d = T(l, 2), f = (e) => {
									var t = kr(), n = E(t);
									w((e) => {
										i(t, "href", O(N).sourcePageUrl), v(n, `${e ?? ""} ↗`);
									}, [() => M("postOpenOriginal")]), _(e, t);
								}, p = re(() => Ae(O(N).sourcePageUrl));
								de(d, (e) => {
									O(p) && e(f);
								}), w((e, t, n, r) => {
									v(a, e), i(o, "aria-label", t), v(c, n), v(u, r);
								}, [
									() => O(N).creator || O(N).siteName || M("postInfo"),
									() => M("postCloseInfo"),
									() => [O(N).date, M("galleryMediaCount", { count: O(N).count })].filter(Boolean).join(" · "),
									() => O(N).description || O(N).title || M("postEmpty")
								]), ue("click", o, () => O(Oe)?.close()), _(e, t);
							};
							de(ne, (e) => {
								O(N) && e(ie);
							}), j(x), u(x, (e) => A(Oe, e), () => O(Oe)), w((e, t) => {
								i(p, "aria-label", e), i(b, "aria-label", t);
							}, [() => M("albumMedia"), () => M("albumGrid")]), fe("close", x, () => A(N, null)), _(t, l);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), xe();
}
he(["click", "change"]), t.use(b), s(Mr, { target: document.getElementById("app") });
