import { B as e, C as t, Ct as n, E as r, F as i, H as a, I as o, J as s, K as c, M as l, N as u, P as d, Q as f, St as p, T as m, Tt as h, V as ee, W as g, X as _, Y as v, Z as te, _ as y, _t as b, a as x, at as S, b as ne, bt as re, c as ie, ct as ae, d as oe, dt as C, et as se, ft as w, gt as T, ht as E, i as ce, it as D, l as le, mt as ue, nt as de, ot as O, pt as k, q as fe, rt as pe, st as me, t as he, tt as ge, u as _e, ut as ve, v as ye, w as be, wt as xe, x as Se, xt as Ce, yt as A } from "./chunks/framework7-interaction-policy-CT0xx2iE.js";
import { n as j, t as M } from "./chunks/i18n-Ctw1Doew.js";
import { c as we, f as Te, i as Ee, m as De, n as Oe, p as ke, r as N, t as Ae, u as je } from "./chunks/gallery-timeline-session-B5VVIDj3.js";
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
var Me = 0;
function Ne(e, t) {
	t && (L(e, "transition", "none"), t()), Me ||= e.clientTop && 0, t && L(e, "transition", "");
}
function R(e, t) {
	e.firstChild.nodeValue = t;
}
function Pe(e, t) {
	return (t || document).getElementsByClassName(e);
}
function z(e, t, n, r) {
	B(!0, e, t, n, r);
}
function B(e, t, n, r, i) {
	t[(e ? "add" : "remove") + "EventListener"](n, r, i || i === !1 ? i : !0);
}
function Fe(e, t) {
	e.stopPropagation(), t && e.preventDefault();
}
function Ie(e, t) {
	let n = Le("a"), r = t.src;
	n.href = r, n.download = r.substring(r.lastIndexOf("/") + 1), e.appendChild(n), n.click(), e.removeChild(n);
}
function Le(e) {
	return document.createElement(e);
}
function Re(e, t) {
	L(e, "display", t ? "" : "none");
}
function ze(e, t) {
	L(e, "visibility", t ? "" : "hidden");
}
function Be(e, t) {
	L(e, "transition", t ? "" : "none");
}
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/config.js
var Ve = [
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
], He = {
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
}, H = Le("div");
H.id = "spotlight", H.innerHTML = "<div class=spl-spinner></div><div class=spl-track><div class=spl-scene><div class=spl-pane></div></div></div><div class=spl-header><div class=spl-page> </div></div><div class=spl-progress></div><div class=spl-footer><div class=spl-title> </div><div class=spl-description> </div><div class=spl-button> </div></div><div class=spl-prev></div><div class=spl-next></div>";
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/parser.js
var Ue = {}, We = Le("video");
function Ge(e, t, n, r) {
	let i, a;
	if (r !== "node") {
		let e = Object.keys(n);
		for (let o = 0, s; o < e.length; o++) if (s = e[o], s.length > 3 && s.indexOf("src") === 0) {
			if (r === "video") {
				let e = Ue[s];
				if (e) {
					if (e > 0) {
						i = n[s];
						break;
					}
				} else if (We.canPlayType("video/" + s.substring(3).replace("-", "").toLowerCase())) {
					Ue[s] = 1, i = n[s];
					break;
				} else Ue[s] = -1;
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
var Ke = {}, qe = navigator.connection, Je = window.devicePixelRatio || 1, U, W, Ye, Xe, Ze, Qe, $e, et, G, tt, nt, rt, it, at, K, q, ot, J, st, ct, lt, ut, dt, ft, pt, mt, ht, gt, _t, vt, yt, bt, xt, St, Ct, wt, Tt, Et, Y, X, Dt, Z, Ot = Le("img"), kt, At, jt, Mt, Nt, Pt, Ft, It, Lt, Rt, zt, Bt, Vt, Ht, Ut, Q, Wt, Gt, Kt, qt;
z(document, "click", Zt);
function Jt() {
	if (Y) return;
	Y = document.body, kt = t("scene"), At = t("header"), jt = t("footer"), Mt = t("title"), Nt = t("description"), Pt = t("button"), Ft = t("prev"), It = t("next"), Rt = t("page"), Bt = t("progress"), Vt = t("spinner"), Dt = [t("pane")], Yt("close", Pn), Y[Kt = "requestFullscreen"] || Y[Kt = "msRequestFullscreen"] || Y[Kt = "webkitRequestFullscreen"] || Y[Kt = "mozRequestFullscreen"] || (Kt = ""), Kt ? (qt = Kt.replace("request", "exit").replace("mozRequest", "mozCancel").replace("Request", "Exit"), Lt = Yt("fullscreen", Tn)) : Ve.pop(), Yt("autofit", Dn), Yt("zoom-in", On), Yt("zoom-out", kn), Yt("theme", En), zt = Yt("play", _n), Yt("download", Nn), z(Ft, "click", In), z(It, "click", Ln);
	let e = t("track");
	z(e, "mousedown", Sn), z(e, "mousemove", wn), z(e, "mouseleave", Cn), z(e, "mouseup", Cn), z(e, "touchstart", Sn, { passive: !1 }), z(e, "touchmove", wn, { passive: !0 }), z(e, "touchend", Cn), z(Pt, "click", function() {
		bt ? bt(K, J) : yt && (location.href = yt);
	});
	function t(e) {
		return Ke[e] = Pe("spl-" + e, H)[0];
	}
}
function Yt(e, t) {
	let n = Le("div");
	return n.className = "spl-" + e, z(n, "click", t), At.appendChild(n), Ke[e] = n;
}
function Xt(e) {
	let t = Ke[e];
	t && (At.removeChild(t), Ke[e] = null);
}
function Zt(e) {
	let t = e.target.closest(".spotlight");
	if (t) {
		Fe(e, !0);
		let n = t.closest(".spotlight-group");
		ot = Pe("spotlight", n);
		for (let e = 0; e < ot.length; e++) if (ot[e] === t) {
			ct = n && n.dataset, $t(e + 1);
			break;
		}
	}
}
function Qt(e, t, n) {
	ot = e, t && (ct = t, dt = t.onshow, ft = t.onchange, pt = t.onclose, n ||= t.index), $t(n);
}
function $t(e) {
	if (q = ot.length, q) {
		Y || Jt(), dt && dt(e);
		let t = Dt[0], n = t.parentNode;
		for (let e = Dt.length; e < q; e++) {
			let r = t.cloneNode(!1);
			L(r, "left", e * 100 + "%"), n.appendChild(r), Dt[e] = r;
		}
		X || (Y.appendChild(H), cn()), K = e || 1, Be(kt), Bn(!0), Kt && sn(), Mn();
	}
}
function $(e, t) {
	let n = J[e];
	return n === void 0 ? t : (n = "" + n, n !== "false" && (n || t));
}
function en(e) {
	J = {}, ct && Object.assign(J, ct), Object.assign(J, e.dataset || e), st = J.media, bt = J.onclick, _t = J.theme, xt = J.class, ht = $("autohide", !0), lt = $("infinite"), ut = $("progress", !0), gt = $("autoslide"), vt = $("preload", !0), yt = J.buttonHref, St = gt && parseFloat(gt) || 7, at || _t && En(_t), xt && P(H, xt), xt && Ne(H);
	let t = J.control;
	if (t) {
		let e = typeof t == "string" ? t.split(",") : t;
		for (let e = 0; e < Ve.length; e++) J[Ve[e]] = !1;
		for (let t = 0; t < e.length; t++) {
			let n = e[t].trim();
			n === "zoom" ? J["zoom-in"] = J["zoom-out"] = !0 : J[n] = !0;
		}
	}
	let n = J.animation;
	if (Ct = wt = Tt = !n, Et = !1, n) {
		let e = typeof n == "string" ? n.split(",") : n;
		for (let t = 0; t < e.length; t++) {
			let n = e[t].trim();
			n === "scale" ? Ct = !0 : n === "fade" ? wt = !0 : n === "slide" ? Tt = !0 : n && (Et = n);
		}
	}
	mt = J.fit;
}
function tn(e) {
	e ? Ne(Z, tn) : (Be(kt, Tt), L(Z, "opacity", +!wt), un(Ct && .8), Et && P(Z, Et));
}
function nn(e) {
	if (X = Dt[e - 1], Z = X.firstChild, K = e, Z) jn(), mt && P(Z, mt), tn(!0), Et && F(Z, Et), wt && L(Z, "opacity", 1), Ct && L(Z, "transform", ""), L(Z, "visibility", "visible"), Ut && (Ot.src = Ut), gt && vn(Q);
	else {
		let t = Ht.media, n = $("spinner", !0);
		if (t === "video") rn(n, !0), Z = Le("video"), Z.onloadedmetadata = function() {
			Z === this && (Z.onerror = null, Z.width = Z.videoWidth, Z.height = Z.videoHeight, ln(), rn(n), nn(e));
		}, Z.poster = J.poster, Z.preload = vt ? "auto" : "metadata", Z.controls = $("controls", !0), Z.autoplay = J.autoplay, Z.playsinline = $("inline"), Z.muted = $("muted"), Z.src = Ht.src, X.appendChild(Z);
		else if (t === "node") {
			Z = Ht.src, typeof Z == "string" && (Z = document.querySelector(Z)), Z && (Z._root || (Z._root = Z.parentNode), ln(), X.appendChild(Z), nn(e));
			return;
		} else rn(n, !0), Z = Le("img"), Z.onload = function() {
			Z === this && (Z.onerror = null, rn(n), nn(e), ln());
		}, Z.src = Ht.src, X.appendChild(Z);
		Z && (n || L(Z, "visibility", "visible"), Z.onerror = function() {
			Z === this && (Fn(Z), P(Vt, "error"), rn(n));
		});
	}
}
function rn(e, t) {
	e && I(Vt, "spin", t);
}
function an() {
	return document.fullscreen || document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement;
}
function on() {
	if (cn(), Z && ln(), Kt) {
		let e = an();
		I(Lt, "on", e), e || sn();
	}
}
function sn() {
	Re(Lt, screen.availHeight - window.innerHeight > 0);
}
function cn() {
	Ze = H.clientWidth, Qe = H.clientHeight;
}
function ln() {
	$e = Z.clientWidth, et = Z.clientHeight;
}
function un(e) {
	L(Z, "transform", "translate(-50%, -50%) scale(" + (e || G) + ")");
}
function dn(e, t) {
	L(X, "transform", e || t ? "translate(" + e + "px, " + t + "px)" : "");
}
function fn(e, t, n) {
	t ? Ne(kt, function() {
		fn(e, !1, n);
	}) : L(kt, "transform", "translateX(" + (-e * 100 + (n || 0)) + "%)");
}
function pn(e) {
	B(e, window, "keydown", hn), B(e, window, "wheel", gn), B(e, window, "resize", on), B(e, window, "popstate", mn);
}
function mn(e) {
	X && e.state.spl && Pn(!0);
}
function hn(e) {
	if (X) {
		let t = J["zoom-in"] !== !1;
		switch (e.keyCode) {
			case V.BACKSPACE:
				t && Dn();
				break;
			case V.ESCAPE:
				Pn();
				break;
			case V.SPACEBAR:
				gt && _n();
				break;
			case V.LEFT:
				In();
				break;
			case V.RIGHT:
				Ln();
				break;
			case V.UP:
			case V.NUMBLOCK_PLUS:
			case V.PLUS:
				t && On();
				break;
			case V.DOWN:
			case V.NUMBLOCK_MINUS:
			case V.MINUS: t && kn();
		}
	}
}
function gn(e) {
	if (X && J["zoom-in"] !== !1) {
		let t = e.deltaY;
		t = (t < 0 ? 1 : t ? -1 : 0) * .5, t < 0 ? kn() : On();
	}
}
function _n(e, t) {
	(typeof e == "boolean" ? e : !Q) === !Q && (Q = Q ? clearTimeout(Q) : 1, I(zt, "on", Q), t || vn(Q));
}
function vn(e) {
	ut && (Ne(Bt, function() {
		L(Bt, "transition-duration", ""), L(Bt, "transform", "");
	}), e && (L(Bt, "transition-duration", St + "s"), L(Bt, "transform", "translateX(0)"))), e && (Q = setTimeout(Ln, St * 1e3));
}
function yn() {
	ht && (Gt = Date.now() + 2950, Wt || (P(H, "menu"), bn(3e3)));
}
function bn(e) {
	Wt = setTimeout(function() {
		let e = Date.now();
		e >= Gt ? (F(H, "menu"), Wt = 0) : bn(Gt - e);
	}, e);
}
function xn(e) {
	typeof e == "boolean" && (Wt = e ? Wt : 0), Wt ? (Wt = clearTimeout(Wt), F(H, "menu")) : yn();
}
function Sn(e) {
	Fe(e, !0), tt = !0, nt = !1;
	let t = e.touches;
	(t &&= t[0]) && (e = t), rt = $e * G <= Ze, Ye = e.pageX, Xe = e.pageY, Be(X);
}
function Cn(e) {
	if (Fe(e), tt) {
		if (!nt) xn();
		else {
			if (rt && nt) {
				let e = U < -(Ze / 7) && (K < q || lt), t = e || U > Ze / 7 && (K > 1 || lt);
				(e || t) && (fn(K - 1, !0, U / Ze * 100), e && Ln() || t && In()), U = 0, dn();
			}
			Be(X, !0);
		}
		tt = !1;
	}
}
function wn(e) {
	if (Fe(e), tt) {
		let t = e.touches;
		(t &&= t[0]) && (e = t);
		let n = ($e * G - Ze) / 2;
		U -= Ye - (Ye = e.pageX), rt || (U > n ? U = n : U < -n && (U = -n), et * G > Qe && (n = (et * G - Qe) / 2, W -= Xe - (Xe = e.pageY), W > n ? W = n : W < -n && (W = -n))), nt = !0, dn(U, W);
	} else yn();
}
function Tn(e) {
	let t = an();
	(typeof e != "boolean" || e !== !!t) && (t ? document[qt]() : H[Kt]());
}
function En(e) {
	typeof e != "string" && (e = at ? "" : _t || "white"), at !== e && (at && F(H, at), e && P(H, e), at = e);
}
function Dn(e) {
	typeof e == "boolean" && (it = !e), it = G === 1 && !it, I(Z, "autofit", it), L(Z, "transform", ""), G = 1, U = 0, W = 0, ln(), Be(X), dn();
}
function On(e) {
	let t = G / .65;
	t <= 50 && (jn(), U /= .65, W /= .65, dn(U, W), An(t));
}
function kn(e) {
	let t = G * .65;
	jn(), t >= 1 && (t === 1 ? U = W = 0 : (U *= .65, W *= .65), dn(U, W), An(t));
}
function An(e) {
	G = e || 1, un();
}
function jn() {
	it && Dn();
}
function Mn() {
	history.pushState({ spl: 1 }, ""), history.pushState({ spl: 2 }, ""), Be(H, !0), P(Y, "hide-scrollbars"), P(H, "show"), pn(!0), cn(), yn(), gt && _n(!0, !0);
}
function Nn() {
	Ie(Y, Z);
}
function Pn(e) {
	setTimeout(function() {
		Y.removeChild(H), X = Z = Ht = J = ct = ot = dt = ft = pt = bt = null;
	}, 200), F(Y, "hide-scrollbars"), F(H, "show"), Tn(!1), pn(), history.go(e === !0 ? -1 : -2), Ut && (Ot.src = ""), Q && _n(), Z && Fn(Z), Wt &&= clearTimeout(Wt), at && En(), xt && F(H, xt), pt && pt();
}
function Fn(e) {
	if (e._root) e._root.appendChild(e), e._root = null;
	else {
		let t = e.parentNode;
		t && t.removeChild(e), e = e.src = e.onerror = "";
	}
}
function In(e) {
	if (e && yn(), q > 1) {
		if (K > 1) return Rn(K - 1);
		if (lt) return fn(q, !0), Rn(q);
	}
}
function Ln(e) {
	if (e && yn(), q > 1) {
		if (K < q) return Rn(K + 1);
		if (lt) return fn(-1, !0), Rn(1);
		Q && _n();
	}
}
function Rn(e) {
	if (e !== K) {
		Q ? (clearTimeout(Q), vn()) : yn();
		let t = e > K;
		return K = e, Bn(t), !0;
	}
}
function zn(e) {
	let t = ot[K - 1];
	en(t);
	let n = qe && qe.downlink, r = Math.max(Qe, Ze) * Je;
	n && n * 1200 < r && (r = n * 1200);
	let i;
	if (Ht = {
		media: st,
		src: Ge(t, r, J, st),
		title: $("title", t.alt || t.title || (i = t.firstElementChild) && (i.alt || i.title))
	}, Ut && (Ot.src = Ut = ""), vt && e && (t = ot[K])) {
		let e = t.dataset || t, n = e.media;
		n && n !== "image" || (Ut = Ge(t, r, e, n));
	}
	for (let e = 0; e < Ve.length; e++) {
		let t = Ve[e];
		Re(Ke[t], $(t, He[t]));
	}
}
function Bn(e) {
	if (U = 0, W = 0, G = 1, Z) {
		if (Z.onerror) Fn(Z);
		else {
			let e = Z;
			setTimeout(function() {
				e && Z !== e && (Fn(e), e = null);
			}, 650), tn(), dn();
		}
	}
	zn(e), fn(K - 1), F(Vt, "error"), nn(K), Be(X), dn();
	let t = Ht.title, n = $("description"), r = $("button"), i = t || n || r;
	i && (t && R(Mt, t), n && R(Nt, n), r && R(Pt, r), Re(Mt, t), Re(Nt, n), Re(Pt, r), L(jt, "transform", ht === "all" ? "" : "none")), ht || P(H, "menu"), ze(jt, i), ze(Ft, lt || K > 1), ze(It, lt || K < q), R(Rt, q > 1 ? K + " / " + q : ""), ft && ft(K, J);
}
var Vn = {
	init: Jt,
	theme: En,
	fullscreen: Tn,
	download: Nn,
	autofit: Dn,
	next: Ln,
	prev: In,
	goto: Rn,
	close: Pn,
	zoom: An,
	menu: xn,
	show: Qt,
	play: _n,
	addControl: Yt,
	removeControl: Xt
};
// src/album/album-post-info.js
function Hn(e = {}) {
	let t = (e) => typeof e == "string" ? e.trim() : "", n = [t(e.creator), t(e.date)].filter(Boolean).join(" · ") || t(e.siteName), r = t(e.description) || t(e.title);
	return {
		title: n === r ? "" : n,
		description: r
	};
}
// src/album/album-spotlight-slides.js
function Un(e, t = {}, n = []) {
	return e.map((e, r) => {
		let i = Hn(n[r] || t);
		return {
			src: e.url,
			title: i.title,
			description: i.description,
			...Te(e) ? {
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
function Wn(e, t, n = window) {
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
function Gn(e) {
	let t = Array.isArray(e?.fallbackUrls) ? e.fallbackUrls.slice(0, 16) : [];
	return [...new Set([e?.url, ...t].filter(je))];
}
function Kn(e, t, { resumePlayback: n = !0, onSourceChange: r = () => {} } = {}) {
	let i = Gn(t), a = "";
	function o(e, t, n) {
		we("album-video.source", {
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
function qn(e) {
	return e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function Jn(e, t, n = {}, r = [], { session: i, report: a = () => {}, wheelMode: o = () => "zoom" } = {}) {
	if (Te(e[t]) && String(e[t].extension).toLowerCase() === "m3u8") {
		chrome.tabs.create({ url: e[t].url });
		return;
	}
	let s = Un(e, n, r);
	s.map((t, n) => {
		if (Te(e[n])) return "";
		let r = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><text x="20" y="40" fill="#8c8c8c">${qn(j("albumProcessingNumber", { number: n + 1 }))}</text></svg>`)}`;
		return i && (t.src = r), r;
	});
	let c = !1, l = -1, u = 0, d = "", f = () => {};
	async function p(t) {
		let n = t - 1, r = ++u;
		if (l = n, f(), f = () => {}, Te(e[n])) {
			let t = document.querySelectorAll("#spotlight .spl-pane")[n]?.querySelector("video");
			t && (f = Kn(t, e[n]));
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
	let m = Wn(Vn, o);
	try {
		Vn.show(s, {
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
function Yn() {
	Vn.close();
}
// src/album/album-justified-layout.js
function Xn(e, t) {
	let n = Number(e?.width), r = Number(e?.height), i = Number.isFinite(t) && t > 0 ? t : n > 0 && r > 0 ? n / r : 1;
	return Math.max(.2, Math.min(8, i));
}
function Zn(e, t, n = /* @__PURE__ */ new Map(), r = 6) {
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
		let r = Xn(e, n.get(t));
		c.push({
			index: t,
			ratio: r
		}), l += r, l * o + a * (c.length - 1) >= i && u(!0);
	}), u(!1), s;
}
// src/album/album-post-stream.js
function Qn(e = {}) {
	let t = Array.isArray(e.posts) && e.posts.length ? e.posts : [e], n = [], r = [], i = [], a = [];
	for (let o of t) {
		let t = (Array.isArray(o?.media) ? o.media : []).filter((e) => je(e?.url));
		if (!t.length) continue;
		let s = n.length, c = {
			title: o.title || "",
			creator: o.creator || "",
			description: o.description || "",
			date: o.date || "",
			...$n(o.date),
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
function $n(e = "") {
	let t = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2})?))?/.exec(String(e));
	return {
		dateOnly: t?.[1] || "",
		timeOnly: t?.[2] || ""
	};
}
// src/album/album-auto-download.js
function er(e) {
	let t = new URL(e).searchParams.get("download");
	return t === "files" || t === "zip" ? t : null;
}
async function tr(e, t) {
	let n = new URL(t), r = er(t), i = n.searchParams.get("id");
	if (!r || !i || !/^[0-9a-f-]{36}$/i.test(i)) return null;
	let a = `galleryAutoDownload:${i}`;
	return (await e.get(a))[a] === r ? (await e.remove(a), r) : null;
}
// src/image/gallery-image-session.js
function nr() {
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
			t.signal?.addEventListener("abort", l, { once: !0 }), i.add(n), N(t.item, { signal: n.signal }).then((n) => {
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
var rr = f("<img/>"), ir = f("<span class=\"album-image-error\" role=\"status\"> </span>"), ar = f("<span class=\"album-image-pending\"> </span>"), or = f("<div class=\"album-image\"><!></div>");
function sr(e, t) {
	n(t, !1);
	let a = r(t, "item", 8), o = r(t, "session", 8), s = r(t, "index", 8), c = be(), d = b(), f = b(""), g = b(""), te = b(!1), y = b(!1);
	function x(e) {
		o().markDisplayed(a()), c("load", e);
	}
	m(() => {
		let e = !0, t = !1;
		function n() {
			O(f) && URL.revokeObjectURL(O(f)), A(f, "");
		}
		async function r() {
			if (!(O(te) || O(f))) {
				A(te, !0), A(g, "");
				try {
					let n = await o().prepare(a());
					e && t && (A(y, !o().hasDisplayed(a())), A(f, URL.createObjectURL(n.blob)));
				} catch (t) {
					e && A(g, String(t?.message || t));
				} finally {
					A(te, !1);
				}
			}
		}
		let i = new IntersectionObserver((e) => {
			t = e[0].isIntersecting, t ? r() : n();
		}, { rootMargin: "120px" });
		return i.observe(O(d)), () => {
			e = !1, i.disconnect(), n();
		};
	}), l();
	var ne = or(), re = k(ne), ie = (e) => {
		var t = rr();
		let n;
		w((e) => {
			i(t, "src", O(f)), i(t, "alt", e), n = ee(t, 1, "", null, n, { "album-image-first-reveal": O(y) });
		}, [() => (S(j), S(s()), ae(() => j("albumImage", { number: s() + 1 })))]), pe("load", t, x), D(t), _(e, t);
	}, oe = (e) => {
		var t = ir(), n = E(t, !0);
		w(() => v(n, O(g))), _(e, t);
	}, C = (e) => {
		var t = ar(), n = E(t, !0);
		w((e) => v(n, e), [() => (O(te), S(j), ae(() => O(te) ? j("albumProcessingImage") : j("albumWaiting")))]), _(e, t);
	};
	fe(re, (e) => {
		O(f) ? e(ie) : O(g) ? e(oe, 1) : e(C, -1);
	}), h(ne), u(ne, (e) => A(d, e), () => O(d)), _(e, ne), p();
}
// src/album/album-video-preview.js
function cr(e) {
	return je(e?.thumbnail) && e.thumbnail !== e.url ? e.thumbnail : "";
}
function lr(e, t, n, r = () => {}) {
	let i = !1, a = !1, o = !1, s = !1, c = "", l = 0, u = !1, d = !1, f = [
		"mp4",
		"webm",
		"mov"
	].includes(String(n.extension).toLowerCase()), p = !!cr(n);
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
	}, g = () => {
		!c || s || t.seeking || t.readyState < 2 || (d = !0, i || a || r("ready"));
	}, _ = () => {
		i = !0, h();
	}, v = () => {
		i = !1, h();
	}, te = () => {
		a = !0, h();
	}, y = () => {
		a = !1, h();
	}, b = () => {
		c && !s && r("error");
	}, x = Kn(t, n, {
		resumePlayback: !1,
		onSourceChange: (e) => {
			l++, c = e, d = !1, u = !1, r("loading"), h();
		}
	});
	e.addEventListener("pointerenter", _), e.addEventListener("pointerleave", v), e.addEventListener("focusin", te), e.addEventListener("focusout", y), t.addEventListener("error", b), t.addEventListener("loadedmetadata", ee), t.addEventListener("loadeddata", g), t.addEventListener("seeked", g), document.addEventListener("visibilitychange", h);
	let S = new IntersectionObserver((e) => {
		o = e[0].isIntersecting, h();
	});
	return S.observe(e), () => {
		s = !0, x(), S.disconnect(), e.removeEventListener("pointerenter", _), e.removeEventListener("pointerleave", v), e.removeEventListener("focusin", te), e.removeEventListener("focusout", y), t.removeEventListener("error", b), t.removeEventListener("loadedmetadata", ee), t.removeEventListener("loadeddata", g), t.removeEventListener("seeked", g), document.removeEventListener("visibilitychange", h), m();
	};
}
// src/album/AlbumVideo.svelte
var ur = f("<span class=\"album-video\"> </span>"), dr = f("<video class=\"album-video-preview\" loop=\"\" playsinline=\"\" preload=\"none\"></video> <!>", 3);
function fr(e, t) {
	n(t, !1);
	let a = b(), o = r(t, "item", 8), s = b(), c = b("idle"), d = be();
	m(() => lr(O(s).parentElement, O(s), o(), (e) => {
		A(c, e);
	})), ve(() => S(o()), () => {
		A(a, cr(o()));
	}), C(), l();
	var f = dr(), h = ue(f);
	h.muted = !0, u(h, (e) => A(s, e), () => O(s));
	var ee = T(h, 2), g = (e) => {
		var t = ur(), n = E(t);
		w((e) => v(n, `▶ ${e ?? ""}`), [() => (S(o()), ae(() => String(o().extension).toUpperCase()))]), _(e, t);
	};
	fe(ee, (e) => {
		O(c) !== "playing" && e(g);
	}), w((e) => {
		i(h, "poster", O(a)), i(h, "aria-label", e);
	}, [() => (S(j), ae(() => j("albumMutedVideoPreview")))]), pe("loadedmetadata", h, (e) => d("load", e)), _(e, f), p();
}
// src/album/album-timeline-browse.js
function pr(e) {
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
function mr(e, t) {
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
var hr = 1.5;
function gr(e, t, n = /* @__PURE__ */ new Map()) {
	e = e.filter((e) => e.kind !== "continue");
	let r = Zn(e, t, n);
	return r.reduce((e, t) => e + t.height, 0) + Math.max(0, r.length - 1) * 6;
}
function _r({ tiles: e = [], width: t, targetHeight: n, measuredRatios: r = /* @__PURE__ */ new Map(), limit: i = 10 }) {
	let a = Math.max(1, Math.min(10, Math.floor(i) || 1));
	if (!(t > 0) || !(n > 0)) return 1;
	let o = [], s = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		if (e.kind === "continue") return;
		o.push({ ...e });
		let n = s.get(e.postIndex) || [];
		n.push({
			...e,
			width: Xn(e, r.get(t)),
			height: 1
		}), s.set(e.postIndex, n);
	});
	let c = [...s.values()].slice(-6).sort((e, n) => gr(e, t) - gr(n, t)), l = c.slice(0, Math.max(1, Math.ceil(c.length / 2)));
	if (!c.length) return 1;
	for (let e = 1; e <= a; e++) if (o.push(...l[(e - 1) % l.length]), gr(o, t, r) >= n) return e;
	return a;
}
function vr(e, t = 0) {
	let n = e?.closest(".page-content");
	if (!n) return 0;
	let r = e.getBoundingClientRect().top - n.getBoundingClientRect().top + n.scrollTop, i = n.scrollTop + n.clientHeight * hr - r;
	return Math.max(i, (Number.isFinite(t) ? Math.max(0, t) : 0) + n.clientHeight);
}
// src/album/album-timeline-client.js
function yr(e, t, n) {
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
var br = f("<span class=\"album-navbar-title\"> </span>"), xr = f("<div class=\"album-navbar-actions\"><span class=\"album-selected-count\" aria-live=\"polite\"> </span> <!> <!> <!> <!> <!></div>"), Sr = f("<!> <!>", 1), Cr = f("<div class=\"album-status\" role=\"status\" aria-live=\"polite\"> </div>"), wr = f("<time class=\"album-post-card-date\"> </time>"), Tr = f("<span class=\"album-post-card-time\"> </span>"), Er = f("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open\"><span class=\"album-post-card-date-line\"><!> <!></span> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\"> </span> <span class=\"album-post-card-meta\"> </span></button></article>"), Dr = f("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open album-continuation\"><!> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\" role=\"status\"> </span></button></article>"), Or = f("<article><div class=\"album-image-frame\"><button type=\"button\" class=\"album-preview\"><!></button> <label class=\"album-select-toggle\"><input type=\"checkbox\"/></label></div> <div class=\"album-tile-footer\"><span> </span></div></article>"), kr = f("<div></div>"), Ar = f("<a target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), jr = f("<header class=\"album-post-dialog-header\"><strong> </strong> <button type=\"button\">✕</button></header> <p class=\"album-post-dialog-meta\"> </p> <p class=\"album-post-dialog-text\"> </p> <!>", 1), Mr = f("<!> <section class=\"album-content\"><!> <div class=\"album-grid\"></div></section> <dialog class=\"album-post-dialog\"><!></dialog>", 1);
function Nr(t, r) {
	n(r, !1);
	let s = nr(), f = matchMedia("(prefers-color-scheme: dark)"), x = b(f.matches), S = "zoom", ae = b(), C = b(null), D = b([]), ge = b([]), ve = b([]), be = [], M = b(null), we = b(), N = b(/* @__PURE__ */ new Set()), P = b(""), F = b(!1), I = b(), L = b([]), Me = /* @__PURE__ */ new Map(), Ne, R = b(!1), Pe = b(""), z, B = b(!0);
	function Fe(e) {
		A(C, e);
		let t = Qn(e);
		A(D, t.media), A(ge, t.posts), A(ve, t.tiles), be = t.postByMediaIndex, Le();
	}
	async function Ie() {
		if (!O(B) || O(R) || O(F) || !O(C)?.timeline?.hasMore) return;
		A(R, !0), A(Pe, ""), z = new AbortController();
		let e = gr(O(ve), O(I)?.clientWidth, Me), t = vr(O(I), e);
		async function n(e, t = !1) {
			if (!O(B) || z.signal.aborted) return;
			let n = Ae(O(C), e, { allowSameCursor: t });
			Fe(n), await me(), O(B) && !z.signal.aborted && await chrome.storage.session.set({ [Ne]: n });
		}
		try {
			do
				await n(await yr({
					...Oe(O(C)),
					postCount: _r({
						tiles: O(ve),
						width: O(I)?.clientWidth,
						targetHeight: t,
						measuredRatios: Me
					})
				}, z.signal, (e) => n(e)), !0);
			while (O(B) && !document.hidden && O(C).timeline.hasMore && gr(O(ve), O(I)?.clientWidth, Me) < t);
		} catch (e) {
			O(B) && A(Pe, String(e?.message || e));
		} finally {
			O(B) && A(R, !1);
		}
	}
	function Le() {
		O(I) && A(L, Zn(O(ve), O(I).clientWidth, Me));
	}
	function Re(e, t) {
		let n = t.currentTarget, r = n.naturalWidth || n.videoWidth, i = n.naturalHeight || n.videoHeight;
		if (!r || !i) return;
		let a = Xn(null, r / i), o = Me.get(e);
		if (o != null && Math.abs(o - a) < .01) return;
		let s = O(ve)[e];
		if (s?.kind !== "media") return;
		let c = O(D)[s.mediaIndex];
		c?.width > 0 && c?.height > 0 || (Me = new Map(Me).set(e, a), Le());
	}
	m(() => {
		let e = ce(chrome.storage, (e) => {
			S = e;
		}, (e) => {
			A(P, j("albumPreferencesFailed", { message: String(e?.message || e) }));
		}), t = (e) => {
			A(x, e.matches);
		};
		f.addEventListener("change", t);
		let n = new ResizeObserver(Le);
		O(I) && n.observe(O(I));
		let r = !0;
		return ke(chrome.storage.session, location.href).then(async (e) => {
			if (!r) return;
			Ne = e.key, Fe(pr(e.gallery));
			let t = await tr(chrome.storage.session, location.href);
			if (r && t) {
				A(N, new Set(O(D).map((e, t) => t))), A(F, !0), A(ae, new AbortController()), A(P, j("albumDownloadAuthorized"));
				try {
					await Ee({
						gallery: e.gallery,
						media: O(D),
						selected: O(N),
						asZip: t === "zip",
						permissionsAlreadyGranted: !0,
						session: s,
						signal: O(ae).signal,
						progress: (e) => {
							r && A(P, e);
						}
					});
				} catch (e) {
					r && A(P, e?.name === "AbortError" ? j("downloadStopped") : j("browserDownloadFailed", { message: String(e?.message || e) }));
				} finally {
					r && A(F, !1);
				}
			}
		}).catch((e) => {
			r && A(P, String(e?.message || e));
		}), () => {
			r = !1, A(B, !1), e(), n.disconnect(), f.removeEventListener("change", t), O(ae)?.abort(), z?.abort(new DOMException("Album closed", "AbortError")), Yn(), s.dispose();
		};
	});
	function ze(e) {
		let t = new Set(O(N));
		t.has(e) ? t.delete(e) : t.add(e), A(N, t);
	}
	function Be() {
		A(N, new Set(O(D).map((e, t) => t)));
	}
	function Ve() {
		A(N, /* @__PURE__ */ new Set());
	}
	async function He(e) {
		try {
			Jn(O(D), e, O(C), be, {
				session: s,
				wheelMode: () => S,
				report: (e) => {
					A(P, e);
				}
			}), A(P, "");
		} catch (e) {
			A(P, j("albumViewerFailed", { message: String(e?.message || e) }));
		}
	}
	function V(e) {
		A(M, e), O(we)?.showModal();
	}
	async function H(e) {
		if (!(O(F) || O(R) || !O(N).size)) {
			A(F, !0), A(ae, new AbortController()), A(P, j("downloadPreparing"));
			try {
				await Ee({
					gallery: O(C),
					media: O(D),
					selected: O(N),
					asZip: e,
					session: s,
					signal: O(ae).signal,
					progress: (e) => {
						A(P, e);
					}
				});
			} catch (e) {
				A(P, e?.name === "AbortError" ? j("downloadStopped") : String(e?.message || e || j("downloadFailed")));
			} finally {
				A(F, !1);
			}
		}
	}
	l(), ne(t, {
		name: "yt-dlp-gui Album",
		id: "me.kannagi.ytdlpgui.album",
		theme: "md",
		get touch() {
			return he;
		},
		get dark() {
			return O(x);
		},
		children: (t, n) => {
			Se(t, {
				main: !0,
				children: (t, n) => {
					ie(t, {
						name: "gallery-album",
						class: "album-page",
						children: (t, n) => {
							var r = Mr(), l = ue(r);
							le(l, {
								children: (e, t) => {
									var n = Sr(), r = ue(n);
									_e(r, {
										children: (e, t) => {
											var n = br(), r = E(n);
											w((e) => v(r, `${(O(C)?.siteName || "Gallery") ?? ""} · ${e ?? ""}`), [() => j("album")]), _(e, n);
										},
										$$slots: { default: !0 }
									});
									var a = T(r, 2);
									oe(a, {
										children: (e, t) => {
											var n = xr(), r = k(n), a = E(r, !0), o = T(r, 2);
											{
												let e = re(() => O(F) || O(R) || !O(D).length || O(N).size === O(D).length);
												y(o, {
													small: !0,
													outline: !0,
													get disabled() {
														return O(e);
													},
													onClick: Be,
													children: (e, t) => {
														xe();
														var n = se();
														w((e) => v(n, e), [() => j("selectAll")]), _(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var s = T(o, 2);
											{
												let e = re(() => O(F) || O(R) || O(N).size === 0);
												y(s, {
													small: !0,
													outline: !0,
													get disabled() {
														return O(e);
													},
													onClick: Ve,
													children: (e, t) => {
														xe();
														var n = se();
														w((e) => v(n, e), [() => j("clearSelection")]), _(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var c = T(s, 2);
											{
												let e = re(() => O(F) || O(R) || O(N).size === 0);
												y(c, {
													small: !0,
													fill: !0,
													class: "primary-action",
													get disabled() {
														return O(e);
													},
													onClick: () => H(!1),
													children: (e, t) => {
														xe();
														var n = se();
														w((e) => v(n, e), [() => j("download")]), _(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var l = T(c, 2);
											{
												let e = re(() => O(F) || O(R) || O(N).size === 0);
												y(l, {
													small: !0,
													outline: !0,
													get disabled() {
														return O(e);
													},
													onClick: () => H(!0),
													children: (e, t) => {
														xe();
														var n = se("ZIP");
														_(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var u = T(l, 2), d = (e) => {
												y(e, {
													small: !0,
													fill: !0,
													onClick: () => O(ae)?.abort(),
													children: (e, t) => {
														xe();
														var n = se();
														w((e) => v(n, e), [() => j("stop")]), _(e, n);
													},
													$$slots: { default: !0 }
												});
											};
											fe(u, (e) => {
												O(F) && e(d);
											}), h(n), w((e, t) => {
												i(n, "aria-label", e), v(a, t);
											}, [() => j("albumActions"), () => j("albumSelected", {
												count: O(N).size,
												total: O(D).length
											})]), _(e, n);
										},
										$$slots: { default: !0 }
									}), _(e, n);
								},
								$$slots: { default: !0 }
							});
							var f = T(l, 2), p = k(f), m = (e) => {
								var t = Cr(), n = E(t, !0);
								w(() => v(n, O(P))), _(e, t);
							};
							fe(p, (e) => {
								O(P) && e(m);
							});
							var b = T(p, 2);
							g(b, 5, () => O(L), (e) => e.id, (t, n) => {
								var r = kr();
								g(r, 5, () => O(n).items, (e) => e.index, (t, r) => {
									let l = re(() => O(ve)[O(r).index]);
									var u = te(), f = ue(u), p = (t) => {
										let a = re(() => O(ge)[O(l).postIndex]);
										var o = Er(), s = k(o), c = k(s), u = k(c), d = (e) => {
											var t = wr(), n = E(t, !0);
											w(() => {
												i(t, "datetime", O(a).dateOnly), v(n, O(a).dateOnly);
											}), _(e, t);
										};
										fe(u, (e) => {
											O(a).dateOnly && e(d);
										});
										var f = T(u, 2), p = (e) => {
											var t = Tr(), n = E(t, !0);
											w(() => v(n, O(a).timeOnly)), _(e, t);
										};
										fe(f, (e) => {
											O(a).timeOnly && e(p);
										}), h(c);
										var m = T(c, 2), ee = E(m, !0), g = T(m, 2), te = E(g, !0), y = T(g, 2), b = E(y, !0);
										h(s), h(o), w((t, i, a) => {
											e(o, O(n).justified ? `flex: ${O(r).ratio} 1 0%;` : `flex: 0 0 ${O(r).width}px;`), v(ee, t), v(te, i), v(b, a);
										}, [
											() => O(a).creator || O(a).title || O(a).siteName || j("post"),
											() => O(a).description || O(a).title || j("postViewInfo"),
											() => j("galleryMediaCount", { count: O(a).count })
										]), de("click", s, () => V(O(a))), _(t, o);
									}, m = (t) => {
										var i = Dr(), o = k(i), s = k(o), c = (e) => {
											ye(e, { size: 32 });
										};
										fe(s, (e) => {
											O(R) && e(c);
										});
										var l = T(s, 2), u = E(l, !0), d = T(l, 2), f = E(d, !0);
										h(o), h(i), a(i, (e, t) => mr?.(e, t), () => ({
											load: Ie,
											enabled: O(B) && O(C).timeline.hasMore && !O(R) && !O(F) && !O(Pe)
										})), w((t, a) => {
											e(i, O(n).justified ? `flex: ${O(r).ratio} 1 0%;` : `flex: 0 0 ${O(r).width}px;`), o.disabled = O(R) || O(F) || !O(C).timeline.hasMore, v(u, t), v(f, a);
										}, [() => O(R) ? j("albumReading") : O(C).timeline.hasMore ? O(Pe) ? j("albumReadRetry") : j("albumReadMore") : j("albumReadDone"), () => O(Pe) || (O(C).timeline.hasMore ? j("albumReadHint") : j("albumNoMore"))]), de("click", o, Ie), _(t, i);
									}, g = (t) => {
										let a = re(() => O(l).mediaIndex), u = re(() => O(D)[O(a)]);
										var f = Or(), p = k(f), m = k(p), g = k(m), te = (e) => {
											fr(e, {
												get item() {
													return O(u);
												},
												$$events: { load: (e) => Re(O(r).index, e.detail) }
											});
										}, y = Ce(() => Te(O(u))), b = (e) => {
											sr(e, {
												get item() {
													return O(u);
												},
												get session() {
													return s;
												},
												get index() {
													return O(a);
												},
												$$events: { load: (e) => Re(O(r).index, e.detail) }
											});
										};
										fe(g, (e) => {
											O(y) ? e(te) : e(b, -1);
										}), h(m);
										var x = T(m, 2), S = k(x);
										d(S), h(x), h(p);
										var ne = T(p, 2), ie = k(ne), ae = E(ie, !0);
										h(ne), h(f), w((t, a, s, c, l, u) => {
											ee(f, 1, t), e(f, O(n).justified ? `flex: ${O(r).ratio} 1 0%;` : `flex: 0 0 ${O(r).width}px;`), i(m, "aria-label", a), o(S, s), S.disabled = O(F) || O(R) && O(C).timeline?.postStart === 1, i(S, "aria-label", c), i(ie, "title", l), v(ae, u);
										}, [
											() => c(O(N).has(O(a)) ? "album-tile selected" : "album-tile"),
											() => j("albumViewItem", { number: O(a) + 1 }),
											() => O(N).has(O(a)),
											() => j("albumSelectItem", { number: O(a) + 1 }),
											() => De(O(u), O(a)),
											() => De(O(u), O(a))
										]), de("click", m, () => He(O(a))), de("change", S, () => ze(O(a))), _(t, f);
									};
									fe(f, (e) => {
										O(l).kind === "post" ? e(p) : O(l).kind === "continue" ? e(m, 1) : e(g, -1);
									}), _(t, u);
								}), h(r), w(() => {
									ee(r, 1, c(O(n).justified ? "album-row justified" : "album-row")), e(r, `height: ${O(n).height}px`);
								}), _(t, r);
							}), h(b), u(b, (e) => A(I, e), () => O(I)), h(f);
							var x = T(f, 2), S = k(x), ne = (e) => {
								var t = jr(), n = ue(t), r = k(n), a = E(r, !0), o = T(r, 2);
								h(n);
								var s = T(n, 2), c = E(s, !0), l = T(s, 2), u = E(l, !0), d = T(l, 2), f = (e) => {
									var t = Ar(), n = E(t);
									w((e) => {
										i(t, "href", O(M).sourcePageUrl), v(n, `${e ?? ""} ↗`);
									}, [() => j("postOpenOriginal")]), _(e, t);
								}, p = Ce(() => je(O(M).sourcePageUrl));
								fe(d, (e) => {
									O(p) && e(f);
								}), w((e, t, n, r) => {
									v(a, e), i(o, "aria-label", t), v(c, n), v(u, r);
								}, [
									() => O(M).creator || O(M).siteName || j("postInfo"),
									() => j("postCloseInfo"),
									() => [O(M).date, j("galleryMediaCount", { count: O(M).count })].filter(Boolean).join(" · "),
									() => O(M).description || O(M).title || j("postEmpty")
								]), de("click", o, () => O(we)?.close()), _(e, t);
							};
							fe(S, (e) => {
								O(M) && e(ne);
							}), h(x), u(x, (e) => A(we, e), () => O(we)), w((e, t) => {
								i(f, "aria-label", e), i(b, "aria-label", t);
							}, [() => j("albumMedia"), () => j("albumGrid")]), pe("close", x, () => A(M, null)), _(t, r);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), p();
}
ge(["click", "change"]), t.use(x), M(), s(Nr, { target: document.getElementById("app") });
