import { $ as e, C as t, Ct as n, D as r, Dt as i, E as a, Et as o, G as s, L as c, N as l, Ot as u, P as d, Q as f, R as p, St as m, Tt as h, U as ee, W as te, X as g, Y as _, Z as v, _ as y, _t as b, a as ne, at as re, b as x, bt as S, c as ie, ct as ae, d as oe, dt as se, et as ce, gt as C, ht as w, i as le, it as ue, l as de, lt as T, mt as E, ot as fe, pt as D, q as pe, rt as me, st as he, t as ge, tt as O, u as _e, ut as ve, v as ye, vt as k, w as be, wt as xe, x as Se, yt as A, z as Ce } from "./chunks/framework7-interaction-policy-D03aOWRd.js";
import { t as j } from "./chunks/i18n-l988ANnP.js";
import { c as M, f as we, i as Te, m as Ee, n as De, p as Oe, r as ke, t as Ae, u as je } from "./chunks/gallery-timeline-session-Bnk6laf5.js";
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/helper.js
function N(e, t) {
	F(e, t, !0);
}
function P(e, t) {
	F(e, t);
}
function F(e, t, n) {
	e.classList[n ? "add" : "remove"](t);
}
function I(e, t, n) {
	n = "" + n, e["_s_" + t] !== n && (e.style.setProperty(t, n), e["_s_" + t] = n);
}
var Me = 0;
function L(e, t) {
	t && (I(e, "transition", "none"), t()), Me ||= e.clientTop && 0, t && I(e, "transition", "");
}
function Ne(e, t) {
	e.firstChild.nodeValue = t;
}
function R(e, t) {
	return (t || document).getElementsByClassName(e);
}
function z(e, t, n, r) {
	Pe(!0, e, t, n, r);
}
function Pe(e, t, n, r, i) {
	t[(e ? "add" : "remove") + "EventListener"](n, r, i || i === !1 ? i : !0);
}
function B(e, t) {
	e.stopPropagation(), t && e.preventDefault();
}
function Fe(e, t) {
	let n = Ie("a"), r = t.src;
	n.href = r, n.download = r.substring(r.lastIndexOf("/") + 1), e.appendChild(n), n.click(), e.removeChild(n);
}
function Ie(e) {
	return document.createElement(e);
}
function Le(e, t) {
	I(e, "display", t ? "" : "none");
}
function Re(e, t) {
	I(e, "visibility", t ? "" : "hidden");
}
function ze(e, t) {
	I(e, "transition", t ? "" : "none");
}
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/config.js
var Be = [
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
], Ve = {
	page: 1,
	close: 1,
	autofit: 1,
	"zoom-in": 1,
	"zoom-out": 1,
	prev: 1,
	next: 1,
	fullscreen: 1
}, V = {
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
}, H = Ie("div");
H.id = "spotlight", H.innerHTML = "<div class=spl-spinner></div><div class=spl-track><div class=spl-scene><div class=spl-pane></div></div></div><div class=spl-header><div class=spl-page> </div></div><div class=spl-progress></div><div class=spl-footer><div class=spl-title> </div><div class=spl-description> </div><div class=spl-button> </div></div><div class=spl-prev></div><div class=spl-next></div>";
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/parser.js
var He = {}, Ue = Ie("video");
function We(e, t, n, r) {
	let i, a;
	if (r !== "node") {
		let e = Object.keys(n);
		for (let o = 0, s; o < e.length; o++) if (s = e[o], s.length > 3 && s.indexOf("src") === 0) {
			if (r === "video") {
				let e = He[s];
				if (e) {
					if (e > 0) {
						i = n[s];
						break;
					}
				} else if (Ue.canPlayType("video/" + s.substring(3).replace("-", "").toLowerCase())) {
					He[s] = 1, i = n[s];
					break;
				} else He[s] = -1;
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
var Ge = {}, Ke = navigator.connection, qe = window.devicePixelRatio || 1, U, W, Je, Ye, Xe, Ze, Qe, $e, G, et, tt, nt, rt, it, K, q, at, J, ot, st, ct, lt, ut, dt, ft, pt, mt, ht, gt, _t, vt, yt, bt, xt, St, Ct, wt, Tt, Y, X, Et, Z, Dt = Ie("img"), Ot, kt, At, jt, Mt, Nt, Pt, Ft, It, Lt, Rt, zt, Bt, Vt, Ht, Q, Ut, Wt, Gt, Kt;
z(document, "click", Xt);
function qt() {
	if (Y) return;
	Y = document.body, Ot = t("scene"), kt = t("header"), At = t("footer"), jt = t("title"), Mt = t("description"), Nt = t("button"), Pt = t("prev"), Ft = t("next"), Lt = t("page"), zt = t("progress"), Bt = t("spinner"), Et = [t("pane")], Jt("close", Nn), Y[Gt = "requestFullscreen"] || Y[Gt = "msRequestFullscreen"] || Y[Gt = "webkitRequestFullscreen"] || Y[Gt = "mozRequestFullscreen"] || (Gt = ""), Gt ? (Kt = Gt.replace("request", "exit").replace("mozRequest", "mozCancel").replace("Request", "Exit"), It = Jt("fullscreen", wn)) : Be.pop(), Jt("autofit", En), Jt("zoom-in", Dn), Jt("zoom-out", On), Jt("theme", Tn), Rt = Jt("play", gn), Jt("download", Mn), z(Pt, "click", Fn), z(Ft, "click", In);
	let e = t("track");
	z(e, "mousedown", xn), z(e, "mousemove", Cn), z(e, "mouseleave", Sn), z(e, "mouseup", Sn), z(e, "touchstart", xn, { passive: !1 }), z(e, "touchmove", Cn, { passive: !0 }), z(e, "touchend", Sn), z(Nt, "click", function() {
		yt ? yt(K, J) : vt && (location.href = vt);
	});
	function t(e) {
		return Ge[e] = R("spl-" + e, H)[0];
	}
}
function Jt(e, t) {
	let n = Ie("div");
	return n.className = "spl-" + e, z(n, "click", t), kt.appendChild(n), Ge[e] = n;
}
function Yt(e) {
	let t = Ge[e];
	t && (kt.removeChild(t), Ge[e] = null);
}
function Xt(e) {
	let t = e.target.closest(".spotlight");
	if (t) {
		B(e, !0);
		let n = t.closest(".spotlight-group");
		at = R("spotlight", n);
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
			I(r, "left", e * 100 + "%"), n.appendChild(r), Et[e] = r;
		}
		X || (Y.appendChild(H), sn()), K = e || 1, ze(Ot), zn(!0), Gt && on(), jn();
	}
}
function $(e, t) {
	let n = J[e];
	return n === void 0 ? t : (n = "" + n, n !== "false" && (n || t));
}
function $t(e) {
	J = {}, st && Object.assign(J, st), Object.assign(J, e.dataset || e), ot = J.media, yt = J.onclick, gt = J.theme, bt = J.class, mt = $("autohide", !0), ct = $("infinite"), lt = $("progress", !0), ht = $("autoslide"), _t = $("preload", !0), vt = J.buttonHref, xt = ht && parseFloat(ht) || 7, it || gt && Tn(gt), bt && N(H, bt), bt && L(H);
	let t = J.control;
	if (t) {
		let e = typeof t == "string" ? t.split(",") : t;
		for (let e = 0; e < Be.length; e++) J[Be[e]] = !1;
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
	e ? L(Z, en) : (ze(Ot, wt), I(Z, "opacity", +!Ct), ln(St && .8), Tt && N(Z, Tt));
}
function tn(e) {
	if (X = Et[e - 1], Z = X.firstChild, K = e, Z) An(), pt && N(Z, pt), en(!0), Tt && P(Z, Tt), Ct && I(Z, "opacity", 1), St && I(Z, "transform", ""), I(Z, "visibility", "visible"), Ht && (Dt.src = Ht), ht && _n(Q);
	else {
		let t = Vt.media, n = $("spinner", !0);
		if (t === "video") nn(n, !0), Z = Ie("video"), Z.onloadedmetadata = function() {
			Z === this && (Z.onerror = null, Z.width = Z.videoWidth, Z.height = Z.videoHeight, cn(), nn(n), tn(e));
		}, Z.poster = J.poster, Z.preload = _t ? "auto" : "metadata", Z.controls = $("controls", !0), Z.autoplay = J.autoplay, Z.playsinline = $("inline"), Z.muted = $("muted"), Z.src = Vt.src, X.appendChild(Z);
		else if (t === "node") {
			Z = Vt.src, typeof Z == "string" && (Z = document.querySelector(Z)), Z && (Z._root || (Z._root = Z.parentNode), cn(), X.appendChild(Z), tn(e));
			return;
		} else nn(n, !0), Z = Ie("img"), Z.onload = function() {
			Z === this && (Z.onerror = null, nn(n), tn(e), cn());
		}, Z.src = Vt.src, X.appendChild(Z);
		Z && (n || I(Z, "visibility", "visible"), Z.onerror = function() {
			Z === this && (Pn(Z), N(Bt, "error"), nn(n));
		});
	}
}
function nn(e, t) {
	e && F(Bt, "spin", t);
}
function rn() {
	return document.fullscreen || document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement;
}
function an() {
	if (sn(), Z && cn(), Gt) {
		let e = rn();
		F(It, "on", e), e || on();
	}
}
function on() {
	Le(It, screen.availHeight - window.innerHeight > 0);
}
function sn() {
	Xe = H.clientWidth, Ze = H.clientHeight;
}
function cn() {
	Qe = Z.clientWidth, $e = Z.clientHeight;
}
function ln(e) {
	I(Z, "transform", "translate(-50%, -50%) scale(" + (e || G) + ")");
}
function un(e, t) {
	I(X, "transform", e || t ? "translate(" + e + "px, " + t + "px)" : "");
}
function dn(e, t, n) {
	t ? L(Ot, function() {
		dn(e, !1, n);
	}) : I(Ot, "transform", "translateX(" + (-e * 100 + (n || 0)) + "%)");
}
function fn(e) {
	Pe(e, window, "keydown", mn), Pe(e, window, "wheel", hn), Pe(e, window, "resize", an), Pe(e, window, "popstate", pn);
}
function pn(e) {
	X && e.state.spl && Nn(!0);
}
function mn(e) {
	if (X) {
		let t = J["zoom-in"] !== !1;
		switch (e.keyCode) {
			case V.BACKSPACE:
				t && En();
				break;
			case V.ESCAPE:
				Nn();
				break;
			case V.SPACEBAR:
				ht && gn();
				break;
			case V.LEFT:
				Fn();
				break;
			case V.RIGHT:
				In();
				break;
			case V.UP:
			case V.NUMBLOCK_PLUS:
			case V.PLUS:
				t && Dn();
				break;
			case V.DOWN:
			case V.NUMBLOCK_MINUS:
			case V.MINUS: t && On();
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
	(typeof e == "boolean" ? e : !Q) === !Q && (Q = Q ? clearTimeout(Q) : 1, F(Rt, "on", Q), t || _n(Q));
}
function _n(e) {
	lt && (L(zt, function() {
		I(zt, "transition-duration", ""), I(zt, "transform", "");
	}), e && (I(zt, "transition-duration", xt + "s"), I(zt, "transform", "translateX(0)"))), e && (Q = setTimeout(In, xt * 1e3));
}
function vn() {
	mt && (Wt = Date.now() + 2950, Ut || (N(H, "menu"), yn(3e3)));
}
function yn(e) {
	Ut = setTimeout(function() {
		let e = Date.now();
		e >= Wt ? (P(H, "menu"), Ut = 0) : yn(Wt - e);
	}, e);
}
function bn(e) {
	typeof e == "boolean" && (Ut = e ? Ut : 0), Ut ? (Ut = clearTimeout(Ut), P(H, "menu")) : vn();
}
function xn(e) {
	B(e, !0), et = !0, tt = !1;
	let t = e.touches;
	(t &&= t[0]) && (e = t), nt = Qe * G <= Xe, Je = e.pageX, Ye = e.pageY, ze(X);
}
function Sn(e) {
	if (B(e), et) {
		if (!tt) bn();
		else {
			if (nt && tt) {
				let e = U < -(Xe / 7) && (K < q || ct), t = e || U > Xe / 7 && (K > 1 || ct);
				(e || t) && (dn(K - 1, !0, U / Xe * 100), e && In() || t && Fn()), U = 0, un();
			}
			ze(X, !0);
		}
		et = !1;
	}
}
function Cn(e) {
	if (B(e), et) {
		let t = e.touches;
		(t &&= t[0]) && (e = t);
		let n = (Qe * G - Xe) / 2;
		U -= Je - (Je = e.pageX), nt || (U > n ? U = n : U < -n && (U = -n), $e * G > Ze && (n = ($e * G - Ze) / 2, W -= Ye - (Ye = e.pageY), W > n ? W = n : W < -n && (W = -n))), tt = !0, un(U, W);
	} else vn();
}
function wn(e) {
	let t = rn();
	(typeof e != "boolean" || e !== !!t) && (t ? document[Kt]() : H[Gt]());
}
function Tn(e) {
	typeof e != "string" && (e = it ? "" : gt || "white"), it !== e && (it && P(H, it), e && N(H, e), it = e);
}
function En(e) {
	typeof e == "boolean" && (rt = !e), rt = G === 1 && !rt, F(Z, "autofit", rt), I(Z, "transform", ""), G = 1, U = 0, W = 0, cn(), ze(X), un();
}
function Dn(e) {
	let t = G / .65;
	t <= 50 && (An(), U /= .65, W /= .65, un(U, W), kn(t));
}
function On(e) {
	let t = G * .65;
	An(), t >= 1 && (t === 1 ? U = W = 0 : (U *= .65, W *= .65), un(U, W), kn(t));
}
function kn(e) {
	G = e || 1, ln();
}
function An() {
	rt && En();
}
function jn() {
	history.pushState({ spl: 1 }, ""), history.pushState({ spl: 2 }, ""), ze(H, !0), N(Y, "hide-scrollbars"), N(H, "show"), fn(!0), sn(), vn(), ht && gn(!0, !0);
}
function Mn() {
	Fe(Y, Z);
}
function Nn(e) {
	setTimeout(function() {
		Y.removeChild(H), X = Z = Vt = J = st = at = ut = dt = ft = yt = null;
	}, 200), P(Y, "hide-scrollbars"), P(H, "show"), wn(!1), fn(), history.go(e === !0 ? -1 : -2), Ht && (Dt.src = ""), Q && gn(), Z && Pn(Z), Ut &&= clearTimeout(Ut), it && Tn(), bt && P(H, bt), ft && ft();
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
	let n = Ke && Ke.downlink, r = Math.max(Ze, Xe) * qe;
	n && n * 1200 < r && (r = n * 1200);
	let i;
	if (Vt = {
		media: ot,
		src: We(t, r, J, ot),
		title: $("title", t.alt || t.title || (i = t.firstElementChild) && (i.alt || i.title))
	}, Ht && (Dt.src = Ht = ""), _t && e && (t = at[K])) {
		let e = t.dataset || t, n = e.media;
		n && n !== "image" || (Ht = We(t, r, e, n));
	}
	for (let e = 0; e < Be.length; e++) {
		let t = Be[e];
		Le(Ge[t], $(t, Ve[t]));
	}
}
function zn(e) {
	if (U = 0, W = 0, G = 1, Z) {
		if (Z.onerror) Pn(Z);
		else {
			let e = Z;
			setTimeout(function() {
				e && Z !== e && (Pn(e), e = null);
			}, 650), en(), un();
		}
	}
	Rn(e), dn(K - 1), P(Bt, "error"), tn(K), ze(X), un();
	let t = Vt.title, n = $("description"), r = $("button"), i = t || n || r;
	i && (t && Ne(jt, t), n && Ne(Mt, n), r && Ne(Nt, r), Le(jt, t), Le(Mt, n), Le(Nt, r), I(At, "transform", mt === "all" ? "" : "none")), mt || N(H, "menu"), Re(At, i), Re(Pt, ct || K > 1), Re(Ft, ct || K < q), Ne(Lt, q > 1 ? K + " / " + q : ""), dt && dt(K, J);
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
			...we(e) ? {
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
	return [...new Set([e?.url, ...t].filter(je))];
}
function Gn(e, t, { resumePlayback: n = !0, onSourceChange: r = () => {} } = {}) {
	let i = Wn(t), a = "";
	function o(e, t, n) {
		M("album-video.source", {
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
	if (we(e[t]) && String(e[t].extension).toLowerCase() === "m3u8") {
		chrome.tabs.create({ url: e[t].url });
		return;
	}
	let s = Hn(e, n, r);
	s.map((t, n) => {
		if (we(e[n])) return "";
		let r = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><text x="20" y="40" fill="#8c8c8c">${Kn(j("albumProcessingNumber", { number: n + 1 }))}</text></svg>`)}`;
		return i && (t.src = r), r;
	});
	let c = !1, l = -1, u = 0, d = "", f = () => {};
	async function p(t) {
		let n = t - 1, r = ++u;
		if (l = n, f(), f = () => {}, we(e[n])) {
			let t = document.querySelectorAll("#spotlight .spl-pane")[n]?.querySelector("video");
			t && (f = Gn(t, e[n]));
		} else if (i) try {
			let t = await i.prepare(e[n]);
			if (c || l !== n || u !== r) return;
			let o = document.querySelectorAll("#spotlight .spl-pane")[n]?.querySelector("img");
			if (!o) throw Error("Viewer provided no replaceable image element.");
			d && URL.revokeObjectURL(d), d = URL.createObjectURL(t.blob), o.src = d, a(t.xmp ? "" : j("albumOriginalNoXmp"));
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
		let t = (Array.isArray(o?.media) ? o.media : []).filter((e) => je(e?.url));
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
			t.signal?.addEventListener("abort", l, { once: !0 }), i.add(n), ke(t.item, { signal: n.signal }).then((n) => {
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
var nr = O("<img/>"), rr = O("<span class=\"album-image-error\" role=\"status\"> </span>"), ir = O("<span class=\"album-image-pending\"> </span>"), ar = O("<div class=\"album-image\"><!></div>");
function or(t, n) {
	o(n, !1);
	let i = r(n, "item", 8), s = r(n, "session", 8), c = r(n, "index", 8), ee = be(), _ = S(), v = S(""), y = S(""), b = S(!1), ne = S(!1);
	function re(e) {
		s().markDisplayed(i()), ee("load", e);
	}
	a(() => {
		let e = !0, t = !1;
		function n() {
			T(v) && URL.revokeObjectURL(T(v)), m(v, "");
		}
		async function r() {
			if (!(T(b) || T(v))) {
				m(b, !0), m(y, "");
				try {
					let n = await s().prepare(i());
					e && t && (m(ne, !s().hasDisplayed(i())), m(v, URL.createObjectURL(n.blob)));
				} catch (t) {
					e && m(y, String(t?.message || t));
				} finally {
					m(b, !1);
				}
			}
		}
		let a = new IntersectionObserver((e) => {
			t = e[0].isIntersecting, t ? r() : n();
		}, { rootMargin: "120px" });
		return a.observe(T(_)), () => {
			e = !1, a.disconnect(), n();
		};
	}), l();
	var x = ar(), ie = C(x), oe = (t) => {
		var n = nr();
		let r;
		w((e) => {
			p(n, "src", T(v)), p(n, "alt", e), r = te(n, 1, "", null, r, { "album-image-first-reveal": T(ne) });
		}, [() => (ae(j), ae(c()), se(() => j("albumImage", { number: c() + 1 })))]), fe("load", n, re), he(n), e(t, n);
	}, ce = (t) => {
		var n = rr(), r = k(n, !0);
		w(() => f(r, T(y))), e(t, n);
	}, le = (t) => {
		var n = ir(), r = k(n, !0);
		w((e) => f(r, e), [() => (T(b), ae(j), se(() => T(b) ? j("albumProcessingImage") : j("albumWaiting")))]), e(t, n);
	};
	g(ie, (e) => {
		T(v) ? e(oe) : T(y) ? e(ce, 1) : e(le, -1);
	}), u(x), d(x, (e) => m(_, e), () => T(_)), e(t, x), h();
}
// src/album/album-video-preview.js
function sr(e) {
	return je(e?.thumbnail) && e.thumbnail !== e.url ? e.thumbnail : "";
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
	let ee = () => {
		!c || s || p || i || a || (t.currentTime = 0);
	}, te = () => {
		!c || s || t.seeking || t.readyState < 2 || (d = !0, i || a || r("ready"));
	}, g = () => {
		i = !0, h();
	}, _ = () => {
		i = !1, h();
	}, v = () => {
		a = !0, h();
	}, y = () => {
		a = !1, h();
	}, b = () => {
		c && !s && r("error");
	}, ne = Gn(t, n, {
		resumePlayback: !1,
		onSourceChange: (e) => {
			l++, c = e, d = !1, u = !1, r("loading"), h();
		}
	});
	e.addEventListener("pointerenter", g), e.addEventListener("pointerleave", _), e.addEventListener("focusin", v), e.addEventListener("focusout", y), t.addEventListener("error", b), t.addEventListener("loadedmetadata", ee), t.addEventListener("loadeddata", te), t.addEventListener("seeked", te), document.addEventListener("visibilitychange", h);
	let re = new IntersectionObserver((e) => {
		o = e[0].isIntersecting, h();
	});
	return re.observe(e), () => {
		s = !0, ne(), re.disconnect(), e.removeEventListener("pointerenter", g), e.removeEventListener("pointerleave", _), e.removeEventListener("focusin", v), e.removeEventListener("focusout", y), t.removeEventListener("error", b), t.removeEventListener("loadedmetadata", ee), t.removeEventListener("loadeddata", te), t.removeEventListener("seeked", te), document.removeEventListener("visibilitychange", h), m();
	};
}
// src/album/AlbumVideo.svelte
var lr = O("<span class=\"album-video\"> </span>"), ur = O("<video class=\"album-video-preview\" loop=\"\" playsinline=\"\" preload=\"none\"></video> <!>", 3);
function dr(t, n) {
	o(n, !1);
	let i = S(), s = r(n, "item", 8), c = S(), u = S("idle"), ee = be();
	a(() => cr(T(c).parentElement, T(c), s(), (e) => {
		m(u, e);
	})), D(() => ae(s()), () => {
		m(i, sr(s()));
	}), E(), l();
	var te = ur(), _ = b(te);
	_.muted = !0, d(_, (e) => m(c, e), () => T(c));
	var v = A(_, 2), y = (t) => {
		var n = lr(), r = k(n);
		w((e) => f(r, `▶ ${e ?? ""}`), [() => (ae(s()), se(() => String(s().extension).toUpperCase()))]), e(t, n);
	};
	g(v, (e) => {
		T(u) !== "playing" && e(y);
	}), w((e) => {
		p(_, "poster", T(i)), p(_, "aria-label", e);
	}, [() => (ae(j), se(() => j("albumMutedVideoPreview")))]), fe("loadedmetadata", _, (e) => ee("load", e)), e(t, te), h();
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
			}), c.catch((e) => l(e))) : e?.event === "complete" ? u(null, e.page) : e?.event === "error" && u(Error(e.message || j("timelineReadFailed"))));
		}), a.onDisconnect.addListener(() => {
			s || u(Error(chrome.runtime.lastError?.message || j("nativeDisconnected")));
		}), a.postMessage({ request: e }), t?.aborted && d();
	});
}
// src/album/AlbumApp.svelte
var yr = O("<span class=\"album-navbar-title\"> </span>"), br = O("<div class=\"album-navbar-actions\"><span class=\"album-selected-count\" aria-live=\"polite\"> </span> <!> <!> <!> <!> <!></div>"), xr = O("<!> <!>", 1), Sr = O("<div class=\"album-status\" role=\"status\" aria-live=\"polite\"> </div>"), Cr = O("<time class=\"album-post-card-date\"> </time>"), wr = O("<span class=\"album-post-card-time\"> </span>"), Tr = O("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open\"><span class=\"album-post-card-date-line\"><!> <!></span> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\"> </span> <span class=\"album-post-card-meta\"> </span></button></article>"), Er = O("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open album-continuation\"><!> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\" role=\"status\"> </span></button></article>"), Dr = O("<article><div class=\"album-image-frame\"><button type=\"button\" class=\"album-preview\"><!></button> <label class=\"album-select-toggle\"><input type=\"checkbox\"/></label></div> <div class=\"album-tile-footer\"><span> </span></div></article>"), Or = O("<div></div>"), kr = O("<a target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), Ar = O("<header class=\"album-post-dialog-header\"><strong> </strong> <button type=\"button\">✕</button></header> <p class=\"album-post-dialog-meta\"> </p> <p class=\"album-post-dialog-text\"> </p> <!>", 1), jr = O("<!> <section class=\"album-content\"><!> <div class=\"album-grid\"></div></section> <dialog class=\"album-post-dialog\"><!></dialog>", 1);
function Mr(t, r) {
	o(r, !1);
	let v = tr(), ne = matchMedia("(prefers-color-scheme: dark)"), ae = S(ne.matches), se = "zoom", ue = S(), E = S(null), D = S([]), he = S([]), O = S([]), be = [], M = S(null), ke = S(), N = S(/* @__PURE__ */ new Set()), P = S(""), F = S(!1), I = S(), Me = S([]), L = /* @__PURE__ */ new Map(), Ne, R = S(!1), z = S(""), Pe, B = S(!0);
	function Fe(e) {
		m(E, e);
		let t = Zn(e);
		m(D, t.media), m(he, t.posts), m(O, t.tiles), be = t.postByMediaIndex, Le();
	}
	async function Ie() {
		if (!T(B) || T(R) || T(F) || !T(E)?.timeline?.hasMore) return;
		m(R, !0), m(z, ""), Pe = new AbortController();
		let e = hr(T(O), T(I)?.clientWidth, L), t = _r(T(I), e);
		async function n(e, t = !1) {
			if (!T(B) || Pe.signal.aborted) return;
			let n = Ae(T(E), e, { allowSameCursor: t });
			Fe(n), await ve(), T(B) && !Pe.signal.aborted && await chrome.storage.session.set({ [Ne]: n });
		}
		try {
			do
				await n(await vr({
					...De(T(E)),
					postCount: gr({
						tiles: T(O),
						width: T(I)?.clientWidth,
						targetHeight: t,
						measuredRatios: L
					})
				}, Pe.signal, (e) => n(e)), !0);
			while (T(B) && !document.hidden && T(E).timeline.hasMore && hr(T(O), T(I)?.clientWidth, L) < t);
		} catch (e) {
			T(B) && m(z, String(e?.message || e));
		} finally {
			T(B) && m(R, !1);
		}
	}
	function Le() {
		T(I) && m(Me, Xn(T(O), T(I).clientWidth, L));
	}
	function Re(e, t) {
		let n = t.currentTarget, r = n.naturalWidth || n.videoWidth, i = n.naturalHeight || n.videoHeight;
		if (!r || !i) return;
		let a = Yn(null, r / i), o = L.get(e);
		if (o != null && Math.abs(o - a) < .01) return;
		let s = T(O)[e];
		if (s?.kind !== "media") return;
		let c = T(D)[s.mediaIndex];
		c?.width > 0 && c?.height > 0 || (L = new Map(L).set(e, a), Le());
	}
	a(() => {
		let e = le(chrome.storage, (e) => {
			se = e;
		}, (e) => {
			m(P, j("albumPreferencesFailed", { message: String(e?.message || e) }));
		}), t = (e) => {
			m(ae, e.matches);
		};
		ne.addEventListener("change", t);
		let n = new ResizeObserver(Le);
		T(I) && n.observe(T(I));
		let r = !0;
		return Oe(chrome.storage.session, location.href).then(async (e) => {
			if (!r) return;
			Ne = e.key, Fe(fr(e.gallery));
			let t = await er(chrome.storage.session, location.href);
			if (r && t) {
				m(N, new Set(T(D).map((e, t) => t))), m(F, !0), m(ue, new AbortController()), m(P, j("albumDownloadAuthorized"));
				try {
					await Te({
						gallery: e.gallery,
						media: T(D),
						selected: T(N),
						asZip: t === "zip",
						permissionsAlreadyGranted: !0,
						session: v,
						signal: T(ue).signal,
						progress: (e) => {
							r && m(P, e);
						}
					});
				} catch (e) {
					r && m(P, e?.name === "AbortError" ? j("downloadStopped") : j("browserDownloadFailed", { message: String(e?.message || e) }));
				} finally {
					r && m(F, !1);
				}
			}
		}).catch((e) => {
			r && m(P, String(e?.message || e));
		}), () => {
			r = !1, m(B, !1), e(), n.disconnect(), ne.removeEventListener("change", t), T(ue)?.abort(), Pe?.abort(new DOMException("Album closed", "AbortError")), Jn(), v.dispose();
		};
	});
	function ze(e) {
		let t = new Set(T(N));
		t.has(e) ? t.delete(e) : t.add(e), m(N, t);
	}
	function Be() {
		m(N, new Set(T(D).map((e, t) => t)));
	}
	function Ve() {
		m(N, /* @__PURE__ */ new Set());
	}
	async function V(e) {
		try {
			qn(T(D), e, T(E), be, {
				session: v,
				wheelMode: () => se,
				report: (e) => {
					m(P, e);
				}
			}), m(P, "");
		} catch (e) {
			m(P, j("albumViewerFailed", { message: String(e?.message || e) }));
		}
	}
	function H(e) {
		m(M, e), T(ke)?.showModal();
	}
	async function He(e) {
		if (!(T(F) || T(R) || !T(N).size)) {
			m(F, !0), m(ue, new AbortController()), m(P, j("downloadPreparing"));
			try {
				await Te({
					gallery: T(E),
					media: T(D),
					selected: T(N),
					asZip: e,
					session: v,
					signal: T(ue).signal,
					progress: (e) => {
						m(P, e);
					}
				});
			} catch (e) {
				m(P, e?.name === "AbortError" ? j("downloadStopped") : String(e?.message || e || j("downloadFailed")));
			} finally {
				m(F, !1);
			}
		}
	}
	l(), x(t, {
		name: "yt-dlp-gui Album",
		id: "me.kannagi.ytdlpgui.album",
		theme: "md",
		get touch() {
			return ge;
		},
		get dark() {
			return T(ae);
		},
		children: (t, r) => {
			Se(t, {
				main: !0,
				children: (t, r) => {
					ie(t, {
						name: "gallery-album",
						class: "album-page",
						children: (t, r) => {
							var a = jr(), o = b(a);
							de(o, {
								children: (t, r) => {
									var a = xr(), o = b(a);
									_e(o, {
										children: (t, n) => {
											var r = yr(), i = k(r);
											w((e) => f(i, `${(T(E)?.siteName || "Gallery") ?? ""} · ${e ?? ""}`), [() => j("album")]), e(t, r);
										},
										$$slots: { default: !0 }
									});
									var s = A(o, 2);
									oe(s, {
										children: (t, r) => {
											var a = br(), o = C(a), s = k(o, !0), c = A(o, 2);
											{
												let t = n(() => T(F) || T(R) || !T(D).length || T(N).size === T(D).length);
												y(c, {
													small: !0,
													outline: !0,
													get disabled() {
														return T(t);
													},
													onClick: Be,
													children: (t, n) => {
														i();
														var r = me();
														w((e) => f(r, e), [() => j("selectAll")]), e(t, r);
													},
													$$slots: { default: !0 }
												});
											}
											var l = A(c, 2);
											{
												let t = n(() => T(F) || T(R) || T(N).size === 0);
												y(l, {
													small: !0,
													outline: !0,
													get disabled() {
														return T(t);
													},
													onClick: Ve,
													children: (t, n) => {
														i();
														var r = me();
														w((e) => f(r, e), [() => j("clearSelection")]), e(t, r);
													},
													$$slots: { default: !0 }
												});
											}
											var d = A(l, 2);
											{
												let t = n(() => T(F) || T(R) || T(N).size === 0);
												y(d, {
													small: !0,
													fill: !0,
													class: "primary-action",
													get disabled() {
														return T(t);
													},
													onClick: () => He(!1),
													children: (t, n) => {
														i();
														var r = me();
														w((e) => f(r, e), [() => j("download")]), e(t, r);
													},
													$$slots: { default: !0 }
												});
											}
											var m = A(d, 2);
											{
												let t = n(() => T(F) || T(R) || T(N).size === 0);
												y(m, {
													small: !0,
													outline: !0,
													get disabled() {
														return T(t);
													},
													onClick: () => He(!0),
													children: (t, n) => {
														i();
														var r = me("ZIP");
														e(t, r);
													},
													$$slots: { default: !0 }
												});
											}
											var h = A(m, 2), ee = (t) => {
												y(t, {
													small: !0,
													fill: !0,
													onClick: () => T(ue)?.abort(),
													children: (t, n) => {
														i();
														var r = me();
														w((e) => f(r, e), [() => j("stop")]), e(t, r);
													},
													$$slots: { default: !0 }
												});
											};
											g(h, (e) => {
												T(F) && e(ee);
											}), u(a), w((e, t) => {
												p(a, "aria-label", e), f(s, t);
											}, [() => j("albumActions"), () => j("albumSelected", {
												count: T(N).size,
												total: T(D).length
											})]), e(t, a);
										},
										$$slots: { default: !0 }
									}), e(t, a);
								},
								$$slots: { default: !0 }
							});
							var l = A(o, 2), h = C(l), ne = (t) => {
								var n = Sr(), r = k(n, !0);
								w(() => f(r, T(P))), e(t, n);
							};
							g(h, (e) => {
								T(P) && e(ne);
							});
							var x = A(h, 2);
							pe(x, 5, () => T(Me), (e) => e.id, (t, r) => {
								var i = Or();
								pe(i, 5, () => T(r).items, (e) => e.index, (t, i) => {
									let a = n(() => T(O)[T(i).index]);
									var o = ce(), l = b(o), d = (t) => {
										let o = n(() => T(he)[T(a).postIndex]);
										var s = Tr(), c = C(s), l = C(c), d = C(l), m = (t) => {
											var n = Cr(), r = k(n, !0);
											w(() => {
												p(n, "datetime", T(o).dateOnly), f(r, T(o).dateOnly);
											}), e(t, n);
										};
										g(d, (e) => {
											T(o).dateOnly && e(m);
										});
										var h = A(d, 2), te = (t) => {
											var n = wr(), r = k(n, !0);
											w(() => f(r, T(o).timeOnly)), e(t, n);
										};
										g(h, (e) => {
											T(o).timeOnly && e(te);
										}), u(l);
										var _ = A(l, 2), v = k(_, !0), y = A(_, 2), b = k(y, !0), ne = A(y, 2), x = k(ne, !0);
										u(c), u(s), w((e, t, n) => {
											ee(s, T(r).justified ? `flex: ${T(i).ratio} 1 0%;` : `flex: 0 0 ${T(i).width}px;`), f(v, e), f(b, t), f(x, n);
										}, [
											() => T(o).creator || T(o).title || T(o).siteName || j("post"),
											() => T(o).description || T(o).title || j("postViewInfo"),
											() => j("galleryMediaCount", { count: T(o).count })
										]), re("click", c, () => H(T(o))), e(t, s);
									}, m = (t) => {
										var n = Er(), a = C(n), o = C(a), c = (e) => {
											ye(e, { size: 32 });
										};
										g(o, (e) => {
											T(R) && e(c);
										});
										var l = A(o, 2), d = k(l, !0), p = A(l, 2), m = k(p, !0);
										u(a), u(n), s(n, (e, t) => pr?.(e, t), () => ({
											load: Ie,
											enabled: T(B) && T(E).timeline.hasMore && !T(R) && !T(F) && !T(z)
										})), w((e, t) => {
											ee(n, T(r).justified ? `flex: ${T(i).ratio} 1 0%;` : `flex: 0 0 ${T(i).width}px;`), a.disabled = T(R) || T(F) || !T(E).timeline.hasMore, f(d, e), f(m, t);
										}, [() => T(R) ? j("albumReading") : T(E).timeline.hasMore ? T(z) ? j("albumReadRetry") : j("albumReadMore") : j("albumReadDone"), () => T(z) || (T(E).timeline.hasMore ? j("albumReadHint") : j("albumNoMore"))]), re("click", a, Ie), e(t, n);
									}, h = (t) => {
										let o = n(() => T(a).mediaIndex), s = n(() => T(D)[T(o)]);
										var l = Dr(), d = C(l), m = C(d), h = C(m), y = (e) => {
											dr(e, {
												get item() {
													return T(s);
												},
												$$events: { load: (e) => Re(T(i).index, e.detail) }
											});
										}, b = xe(() => we(T(s))), ne = (e) => {
											or(e, {
												get item() {
													return T(s);
												},
												get session() {
													return v;
												},
												get index() {
													return T(o);
												},
												$$events: { load: (e) => Re(T(i).index, e.detail) }
											});
										};
										g(h, (e) => {
											T(b) ? e(y) : e(ne, -1);
										}), u(m);
										var x = A(m, 2), S = C(x);
										c(S), u(x), u(d);
										var ie = A(d, 2), ae = C(ie), oe = k(ae, !0);
										u(ie), u(l), w((e, t, n, a, o, s) => {
											te(l, 1, e), ee(l, T(r).justified ? `flex: ${T(i).ratio} 1 0%;` : `flex: 0 0 ${T(i).width}px;`), p(m, "aria-label", t), Ce(S, n), S.disabled = T(F) || T(R) && T(E).timeline?.postStart === 1, p(S, "aria-label", a), p(ae, "title", o), f(oe, s);
										}, [
											() => _(T(N).has(T(o)) ? "album-tile selected" : "album-tile"),
											() => j("albumViewItem", { number: T(o) + 1 }),
											() => T(N).has(T(o)),
											() => j("albumSelectItem", { number: T(o) + 1 }),
											() => Ee(T(s), T(o)),
											() => Ee(T(s), T(o))
										]), re("click", m, () => V(T(o))), re("change", S, () => ze(T(o))), e(t, l);
									};
									g(l, (e) => {
										T(a).kind === "post" ? e(d) : T(a).kind === "continue" ? e(m, 1) : e(h, -1);
									}), e(t, o);
								}), u(i), w(() => {
									te(i, 1, _(T(r).justified ? "album-row justified" : "album-row")), ee(i, `height: ${T(r).height}px`);
								}), e(t, i);
							}), u(x), d(x, (e) => m(I, e), () => T(I)), u(l);
							var S = A(l, 2), ie = C(S), ae = (t) => {
								var n = Ar(), r = b(n), i = C(r), a = k(i, !0), o = A(i, 2);
								u(r);
								var s = A(r, 2), c = k(s, !0), l = A(s, 2), d = k(l, !0), m = A(l, 2), h = (t) => {
									var n = kr(), r = k(n);
									w((e) => {
										p(n, "href", T(M).sourcePageUrl), f(r, `${e ?? ""} ↗`);
									}, [() => j("postOpenOriginal")]), e(t, n);
								}, ee = xe(() => je(T(M).sourcePageUrl));
								g(m, (e) => {
									T(ee) && e(h);
								}), w((e, t, n, r) => {
									f(a, e), p(o, "aria-label", t), f(c, n), f(d, r);
								}, [
									() => T(M).creator || T(M).siteName || j("postInfo"),
									() => j("postCloseInfo"),
									() => [T(M).date, j("galleryMediaCount", { count: T(M).count })].filter(Boolean).join(" · "),
									() => T(M).description || T(M).title || j("postEmpty")
								]), re("click", o, () => T(ke)?.close()), e(t, n);
							};
							g(ie, (e) => {
								T(M) && e(ae);
							}), u(S), d(S, (e) => m(ke, e), () => T(ke)), w((e, t) => {
								p(l, "aria-label", e), p(x, "aria-label", t);
							}, [() => j("albumMedia"), () => j("albumGrid")]), fe("close", S, () => m(M, null)), e(t, a);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), h();
}
ue(["click", "change"]), t.use(ne), v(Mr, { target: document.getElementById("app") });
