import { $ as e, C as t, Ct as n, D as r, E as i, Et as a, F as o, G as s, H as c, I as l, J as u, L as d, N as f, P as p, Q as m, St as h, Tt as g, U as _, V as v, X as y, Y as b, Z as x, _ as ee, _t as S, a as te, at as ne, b as re, bt as C, c as ie, ct as ae, d as oe, dt as se, ft as w, gt as T, ht as ce, i as le, it as ue, l as de, lt as E, mt as D, nt as fe, ot as O, pt as k, q as pe, rt as me, st as A, t as he, tt as ge, u as _e, v as ve, vt as j, w as ye, wt as be, x as xe, xt as Se } from "./chunks/framework7-interaction-policy-DrnCzUEB.js";
import { n as M, t as N } from "./chunks/i18n-CPKiUbhi.js";
import { c as Ce, f as we, i as Te, m as Ee, n as De, p as Oe, r as P, t as ke, u as Ae } from "./chunks/gallery-timeline-session-C_cRJdeP.js";
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/helper.js
function F(e, t) {
	L(e, t, !0);
}
function I(e, t) {
	L(e, t);
}
function L(e, t, n) {
	e.classList[n ? "add" : "remove"](t);
}
function R(e, t, n) {
	n = "" + n, e["_s_" + t] !== n && (e.style.setProperty(t, n), e["_s_" + t] = n);
}
var je = 0;
function Me(e, t) {
	t && (R(e, "transition", "none"), t()), je ||= e.clientTop && 0, t && R(e, "transition", "");
}
function z(e, t) {
	e.firstChild.nodeValue = t;
}
function Ne(e, t) {
	return (t || document).getElementsByClassName(e);
}
function B(e, t, n, r) {
	V(!0, e, t, n, r);
}
function V(e, t, n, r, i) {
	t[(e ? "add" : "remove") + "EventListener"](n, r, i || i === !1 ? i : !0);
}
function Pe(e, t) {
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
	R(e, "display", t ? "" : "none");
}
function Re(e, t) {
	R(e, "visibility", t ? "" : "hidden");
}
function ze(e, t) {
	R(e, "transition", t ? "" : "none");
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
}, U = Ie("div");
U.id = "spotlight", U.innerHTML = "<div class=spl-spinner></div><div class=spl-track><div class=spl-scene><div class=spl-pane></div></div></div><div class=spl-header><div class=spl-page> </div></div><div class=spl-progress></div><div class=spl-footer><div class=spl-title> </div><div class=spl-description> </div><div class=spl-button> </div></div><div class=spl-prev></div><div class=spl-next></div>";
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
var Ge = {}, Ke = navigator.connection, qe = window.devicePixelRatio || 1, W, G, Je, Ye, Xe, Ze, Qe, $e, et, tt, nt, rt, it, at, K, q, ot, J, st, ct, lt, ut, dt, ft, pt, mt, ht, gt, _t, vt, yt, bt, xt, St, Ct, wt, Tt, Et, Y, X, Dt, Z, Ot = Ie("img"), kt, At, jt, Mt, Nt, Pt, Ft, It, Lt, Rt, zt, Bt, Vt, Ht, Ut, Q, Wt, Gt, Kt, qt;
B(document, "click", Zt);
function Jt() {
	if (Y) return;
	Y = document.body, kt = t("scene"), At = t("header"), jt = t("footer"), Mt = t("title"), Nt = t("description"), Pt = t("button"), Ft = t("prev"), It = t("next"), Rt = t("page"), Bt = t("progress"), Vt = t("spinner"), Dt = [t("pane")], Yt("close", Pn), Y[Kt = "requestFullscreen"] || Y[Kt = "msRequestFullscreen"] || Y[Kt = "webkitRequestFullscreen"] || Y[Kt = "mozRequestFullscreen"] || (Kt = ""), Kt ? (qt = Kt.replace("request", "exit").replace("mozRequest", "mozCancel").replace("Request", "Exit"), Lt = Yt("fullscreen", Tn)) : Be.pop(), Yt("autofit", Dn), Yt("zoom-in", On), Yt("zoom-out", kn), Yt("theme", En), zt = Yt("play", _n), Yt("download", Nn), B(Ft, "click", In), B(It, "click", Ln);
	let e = t("track");
	B(e, "mousedown", Sn), B(e, "mousemove", wn), B(e, "mouseleave", Cn), B(e, "mouseup", Cn), B(e, "touchstart", Sn, { passive: !1 }), B(e, "touchmove", wn, { passive: !0 }), B(e, "touchend", Cn), B(Pt, "click", function() {
		bt ? bt(K, J) : yt && (location.href = yt);
	});
	function t(e) {
		return Ge[e] = Ne("spl-" + e, U)[0];
	}
}
function Yt(e, t) {
	let n = Ie("div");
	return n.className = "spl-" + e, B(n, "click", t), At.appendChild(n), Ge[e] = n;
}
function Xt(e) {
	let t = Ge[e];
	t && (At.removeChild(t), Ge[e] = null);
}
function Zt(e) {
	let t = e.target.closest(".spotlight");
	if (t) {
		Pe(e, !0);
		let n = t.closest(".spotlight-group");
		ot = Ne("spotlight", n);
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
			R(r, "left", e * 100 + "%"), n.appendChild(r), Dt[e] = r;
		}
		X || (Y.appendChild(U), cn()), K = e || 1, ze(kt), Bn(!0), Kt && sn(), Mn();
	}
}
function $(e, t) {
	let n = J[e];
	return n === void 0 ? t : (n = "" + n, n !== "false" && (n || t));
}
function en(e) {
	J = {}, ct && Object.assign(J, ct), Object.assign(J, e.dataset || e), st = J.media, bt = J.onclick, _t = J.theme, xt = J.class, ht = $("autohide", !0), lt = $("infinite"), ut = $("progress", !0), gt = $("autoslide"), vt = $("preload", !0), yt = J.buttonHref, St = gt && parseFloat(gt) || 7, at || _t && En(_t), xt && F(U, xt), xt && Me(U);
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
	e ? Me(Z, tn) : (ze(kt, Tt), R(Z, "opacity", +!wt), un(Ct && .8), Et && F(Z, Et));
}
function nn(e) {
	if (X = Dt[e - 1], Z = X.firstChild, K = e, Z) jn(), mt && F(Z, mt), tn(!0), Et && I(Z, Et), wt && R(Z, "opacity", 1), Ct && R(Z, "transform", ""), R(Z, "visibility", "visible"), Ut && (Ot.src = Ut), gt && vn(Q);
	else {
		let t = Ht.media, n = $("spinner", !0);
		if (t === "video") rn(n, !0), Z = Ie("video"), Z.onloadedmetadata = function() {
			Z === this && (Z.onerror = null, Z.width = Z.videoWidth, Z.height = Z.videoHeight, ln(), rn(n), nn(e));
		}, Z.poster = J.poster, Z.preload = vt ? "auto" : "metadata", Z.controls = $("controls", !0), Z.autoplay = J.autoplay, Z.playsinline = $("inline"), Z.muted = $("muted"), Z.src = Ht.src, X.appendChild(Z);
		else if (t === "node") {
			Z = Ht.src, typeof Z == "string" && (Z = document.querySelector(Z)), Z && (Z._root || (Z._root = Z.parentNode), ln(), X.appendChild(Z), nn(e));
			return;
		} else rn(n, !0), Z = Ie("img"), Z.onload = function() {
			Z === this && (Z.onerror = null, rn(n), nn(e), ln());
		}, Z.src = Ht.src, X.appendChild(Z);
		Z && (n || R(Z, "visibility", "visible"), Z.onerror = function() {
			Z === this && (Fn(Z), F(Vt, "error"), rn(n));
		});
	}
}
function rn(e, t) {
	e && L(Vt, "spin", t);
}
function an() {
	return document.fullscreen || document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement;
}
function on() {
	if (cn(), Z && ln(), Kt) {
		let e = an();
		L(Lt, "on", e), e || sn();
	}
}
function sn() {
	Le(Lt, screen.availHeight - window.innerHeight > 0);
}
function cn() {
	Xe = U.clientWidth, Ze = U.clientHeight;
}
function ln() {
	Qe = Z.clientWidth, $e = Z.clientHeight;
}
function un(e) {
	R(Z, "transform", "translate(-50%, -50%) scale(" + (e || et) + ")");
}
function dn(e, t) {
	R(X, "transform", e || t ? "translate(" + e + "px, " + t + "px)" : "");
}
function fn(e, t, n) {
	t ? Me(kt, function() {
		fn(e, !1, n);
	}) : R(kt, "transform", "translateX(" + (-e * 100 + (n || 0)) + "%)");
}
function pn(e) {
	V(e, window, "keydown", hn), V(e, window, "wheel", gn), V(e, window, "resize", on), V(e, window, "popstate", mn);
}
function mn(e) {
	X && e.state.spl && Pn(!0);
}
function hn(e) {
	if (X) {
		let t = J["zoom-in"] !== !1;
		switch (e.keyCode) {
			case H.BACKSPACE:
				t && Dn();
				break;
			case H.ESCAPE:
				Pn();
				break;
			case H.SPACEBAR:
				gt && _n();
				break;
			case H.LEFT:
				In();
				break;
			case H.RIGHT:
				Ln();
				break;
			case H.UP:
			case H.NUMBLOCK_PLUS:
			case H.PLUS:
				t && On();
				break;
			case H.DOWN:
			case H.NUMBLOCK_MINUS:
			case H.MINUS: t && kn();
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
	(typeof e == "boolean" ? e : !Q) === !Q && (Q = Q ? clearTimeout(Q) : 1, L(zt, "on", Q), t || vn(Q));
}
function vn(e) {
	ut && (Me(Bt, function() {
		R(Bt, "transition-duration", ""), R(Bt, "transform", "");
	}), e && (R(Bt, "transition-duration", St + "s"), R(Bt, "transform", "translateX(0)"))), e && (Q = setTimeout(Ln, St * 1e3));
}
function yn() {
	ht && (Gt = Date.now() + 2950, Wt || (F(U, "menu"), bn(3e3)));
}
function bn(e) {
	Wt = setTimeout(function() {
		let e = Date.now();
		e >= Gt ? (I(U, "menu"), Wt = 0) : bn(Gt - e);
	}, e);
}
function xn(e) {
	typeof e == "boolean" && (Wt = e ? Wt : 0), Wt ? (Wt = clearTimeout(Wt), I(U, "menu")) : yn();
}
function Sn(e) {
	Pe(e, !0), tt = !0, nt = !1;
	let t = e.touches;
	(t &&= t[0]) && (e = t), rt = Qe * et <= Xe, Je = e.pageX, Ye = e.pageY, ze(X);
}
function Cn(e) {
	if (Pe(e), tt) {
		if (!nt) xn();
		else {
			if (rt && nt) {
				let e = W < -(Xe / 7) && (K < q || lt), t = e || W > Xe / 7 && (K > 1 || lt);
				(e || t) && (fn(K - 1, !0, W / Xe * 100), e && Ln() || t && In()), W = 0, dn();
			}
			ze(X, !0);
		}
		tt = !1;
	}
}
function wn(e) {
	if (Pe(e), tt) {
		let t = e.touches;
		(t &&= t[0]) && (e = t);
		let n = (Qe * et - Xe) / 2;
		W -= Je - (Je = e.pageX), rt || (W > n ? W = n : W < -n && (W = -n), $e * et > Ze && (n = ($e * et - Ze) / 2, G -= Ye - (Ye = e.pageY), G > n ? G = n : G < -n && (G = -n))), nt = !0, dn(W, G);
	} else yn();
}
function Tn(e) {
	let t = an();
	(typeof e != "boolean" || e !== !!t) && (t ? document[qt]() : U[Kt]());
}
function En(e) {
	typeof e != "string" && (e = at ? "" : _t || "white"), at !== e && (at && I(U, at), e && F(U, e), at = e);
}
function Dn(e) {
	typeof e == "boolean" && (it = !e), it = et === 1 && !it, L(Z, "autofit", it), R(Z, "transform", ""), et = 1, W = 0, G = 0, ln(), ze(X), dn();
}
function On(e) {
	let t = et / .65;
	t <= 50 && (jn(), W /= .65, G /= .65, dn(W, G), An(t));
}
function kn(e) {
	let t = et * .65;
	jn(), t >= 1 && (t === 1 ? W = G = 0 : (W *= .65, G *= .65), dn(W, G), An(t));
}
function An(e) {
	et = e || 1, un();
}
function jn() {
	it && Dn();
}
function Mn() {
	history.pushState({ spl: 1 }, ""), history.pushState({ spl: 2 }, ""), ze(U, !0), F(Y, "hide-scrollbars"), F(U, "show"), pn(!0), cn(), yn(), gt && _n(!0, !0);
}
function Nn() {
	Fe(Y, Z);
}
function Pn(e) {
	setTimeout(function() {
		Y.removeChild(U), X = Z = Ht = J = ct = ot = dt = ft = pt = bt = null;
	}, 200), I(Y, "hide-scrollbars"), I(U, "show"), Tn(!1), pn(), history.go(e === !0 ? -1 : -2), Ut && (Ot.src = ""), Q && _n(), Z && Fn(Z), Wt &&= clearTimeout(Wt), at && En(), xt && I(U, xt), pt && pt();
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
	let n = Ke && Ke.downlink, r = Math.max(Ze, Xe) * qe;
	n && n * 1200 < r && (r = n * 1200);
	let i;
	if (Ht = {
		media: st,
		src: We(t, r, J, st),
		title: $("title", t.alt || t.title || (i = t.firstElementChild) && (i.alt || i.title))
	}, Ut && (Ot.src = Ut = ""), vt && e && (t = ot[K])) {
		let e = t.dataset || t, n = e.media;
		n && n !== "image" || (Ut = We(t, r, e, n));
	}
	for (let e = 0; e < Be.length; e++) {
		let t = Be[e];
		Le(Ge[t], $(t, Ve[t]));
	}
}
function Bn(e) {
	if (W = 0, G = 0, et = 1, Z) {
		if (Z.onerror) Fn(Z);
		else {
			let e = Z;
			setTimeout(function() {
				e && Z !== e && (Fn(e), e = null);
			}, 650), tn(), dn();
		}
	}
	zn(e), fn(K - 1), I(Vt, "error"), nn(K), ze(X), dn();
	let t = Ht.title, n = $("description"), r = $("button"), i = t || n || r;
	i && (t && z(Mt, t), n && z(Nt, n), r && z(Pt, r), Le(Mt, t), Le(Nt, n), Le(Pt, r), R(jt, "transform", ht === "all" ? "" : "none")), ht || F(U, "menu"), Re(jt, i), Re(Ft, lt || K > 1), Re(It, lt || K < q), z(Rt, q > 1 ? K + " / " + q : ""), ft && ft(K, J);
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
	return [...new Set([e?.url, ...t].filter(Ae))];
}
function Kn(e, t, { resumePlayback: n = !0, onSourceChange: r = () => {} } = {}) {
	let i = Gn(t), a = "";
	function o(e, t, n) {
		Ce("album-video.source", {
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
	if (we(e[t]) && String(e[t].extension).toLowerCase() === "m3u8") {
		chrome.tabs.create({ url: e[t].url });
		return;
	}
	let s = Un(e, n, r);
	s.map((t, n) => {
		if (we(e[n])) return "";
		let r = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><text x="20" y="40" fill="#8c8c8c">${qn(M("albumProcessingNumber", { number: n + 1 }))}</text></svg>`)}`;
		return i && (t.src = r), r;
	});
	let c = !1, l = -1, u = 0, d = "", f = () => {};
	async function p(t) {
		let n = t - 1, r = ++u;
		if (l = n, f(), f = () => {}, we(e[n])) {
			let t = document.querySelectorAll("#spotlight .spl-pane")[n]?.querySelector("video");
			t && (f = Kn(t, e[n]));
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
		let t = (Array.isArray(o?.media) ? o.media : []).filter((e) => Ae(e?.url));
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
			t.signal?.addEventListener("abort", l, { once: !0 }), i.add(n), P(t.item, { signal: n.signal }).then((n) => {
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
var rr = e("<img/>"), ir = e("<span class=\"album-image-error\" role=\"status\"> </span>"), ar = e("<span class=\"album-image-pending\"> </span>"), or = e("<div class=\"album-image\"><!></div>");
function sr(e, t) {
	be(t, !1);
	let o = r(t, "item", 8), s = r(t, "session", 8), d = r(t, "index", 8), m = ye(), h = j(), g = j(""), _ = j(""), v = j(!1), b = j(!1);
	function ee(e) {
		s().markDisplayed(o()), m("load", e);
	}
	i(() => {
		let e = !0, t = !1;
		function n() {
			A(g) && URL.revokeObjectURL(A(g)), C(g, "");
		}
		async function r() {
			if (!(A(v) || A(g))) {
				C(v, !0), C(_, "");
				try {
					let n = await s().prepare(o());
					e && t && (C(b, !s().hasDisplayed(o())), C(g, URL.createObjectURL(n.blob)));
				} catch (t) {
					e && C(_, String(t?.message || t));
				} finally {
					C(v, !1);
				}
			}
		}
		let i = new IntersectionObserver((e) => {
			t = e[0].isIntersecting, t ? r() : n();
		}, { rootMargin: "120px" });
		return i.observe(A(h)), () => {
			e = !1, i.disconnect(), n();
		};
	}), f();
	var S = or(), te = D(S), re = (e) => {
		var t = rr();
		let n;
		k((e) => {
			l(t, "src", A(g)), l(t, "alt", e), n = c(t, 1, "", null, n, { "album-image-first-reveal": A(b) });
		}, [() => (O(M), O(d()), E(() => M("albumImage", { number: d() + 1 })))]), ue("load", t, ee), ne(t), x(e, t);
	}, ie = (e) => {
		var t = ir(), n = T(t, !0);
		k(() => y(n, A(_))), x(e, t);
	}, ae = (e) => {
		var t = ar(), n = T(t, !0);
		k((e) => y(n, e), [() => (A(v), O(M), E(() => A(v) ? M("albumProcessingImage") : M("albumWaiting")))]), x(e, t);
	};
	u(te, (e) => {
		A(g) ? e(re) : A(_) ? e(ie, 1) : e(ae, -1);
	}), a(S), p(S, (e) => C(h, e), () => A(h)), x(e, S), n();
}
// src/album/album-video-preview.js
function cr(e) {
	return Ae(e?.thumbnail) && e.thumbnail !== e.url ? e.thumbnail : "";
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
	let g = () => {
		!c || s || p || i || a || (t.currentTime = 0);
	}, _ = () => {
		!c || s || t.seeking || t.readyState < 2 || (d = !0, i || a || r("ready"));
	}, v = () => {
		i = !0, h();
	}, y = () => {
		i = !1, h();
	}, b = () => {
		a = !0, h();
	}, x = () => {
		a = !1, h();
	}, ee = () => {
		c && !s && r("error");
	}, S = Kn(t, n, {
		resumePlayback: !1,
		onSourceChange: (e) => {
			l++, c = e, d = !1, u = !1, r("loading"), h();
		}
	});
	e.addEventListener("pointerenter", v), e.addEventListener("pointerleave", y), e.addEventListener("focusin", b), e.addEventListener("focusout", x), t.addEventListener("error", ee), t.addEventListener("loadedmetadata", g), t.addEventListener("loadeddata", _), t.addEventListener("seeked", _), document.addEventListener("visibilitychange", h);
	let te = new IntersectionObserver((e) => {
		o = e[0].isIntersecting, h();
	});
	return te.observe(e), () => {
		s = !0, S(), te.disconnect(), e.removeEventListener("pointerenter", v), e.removeEventListener("pointerleave", y), e.removeEventListener("focusin", b), e.removeEventListener("focusout", x), t.removeEventListener("error", ee), t.removeEventListener("loadedmetadata", g), t.removeEventListener("loadeddata", _), t.removeEventListener("seeked", _), document.removeEventListener("visibilitychange", h), m();
	};
}
// src/album/AlbumVideo.svelte
var ur = e("<span class=\"album-video\"> </span>"), dr = e("<video class=\"album-video-preview\" loop=\"\" playsinline=\"\" preload=\"none\"></video> <!>", 3);
function fr(e, t) {
	be(t, !1);
	let a = j(), o = r(t, "item", 8), s = j(), c = j("idle"), d = ye();
	i(() => lr(A(s).parentElement, A(s), o(), (e) => {
		C(c, e);
	})), se(() => O(o()), () => {
		C(a, cr(o()));
	}), w(), f();
	var m = dr(), h = ce(m);
	h.muted = !0, p(h, (e) => C(s, e), () => A(s));
	var g = S(h, 2), _ = (e) => {
		var t = ur(), n = T(t);
		k((e) => y(n, `▶ ${e ?? ""}`), [() => (O(o()), E(() => String(o().extension).toUpperCase()))]), x(e, t);
	};
	u(g, (e) => {
		A(c) !== "playing" && e(_);
	}), k((e) => {
		l(h, "poster", A(a)), l(h, "aria-label", e);
	}, [() => (O(M), E(() => M("albumMutedVideoPreview")))]), ue("loadedmetadata", h, (e) => d("load", e)), x(e, m), n();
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
			}), c.catch((e) => l(e))) : e?.event === "complete" ? u(null, e.page) : e?.event === "error" && u(Error(e.message || M("timelineReadFailed"))));
		}), a.onDisconnect.addListener(() => {
			s || u(Error(chrome.runtime.lastError?.message || M("nativeDisconnected")));
		}), a.postMessage({ request: e }), t?.aborted && d();
	});
}
// src/album/AlbumApp.svelte
var br = e("<span class=\"album-navbar-title\"> </span>"), xr = e("<div class=\"album-navbar-actions\"><span class=\"album-selected-count\" aria-live=\"polite\"> </span> <!> <!> <!> <!> <!></div>"), Sr = e("<!> <!>", 1), Cr = e("<div class=\"album-status\" role=\"status\" aria-live=\"polite\"> </div>"), wr = e("<time class=\"album-post-card-date\"> </time>"), Tr = e("<span class=\"album-post-card-time\"> </span>"), Er = e("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open\"><span class=\"album-post-card-date-line\"><!> <!></span> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\"> </span> <span class=\"album-post-card-meta\"> </span></button></article>"), Dr = e("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open album-continuation\"><!> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\" role=\"status\"> </span></button></article>"), Or = e("<article><div class=\"album-image-frame\"><button type=\"button\" class=\"album-preview\"><!></button> <label class=\"album-select-toggle\"><input type=\"checkbox\"/></label></div> <div class=\"album-tile-footer\"><span> </span></div></article>"), kr = e("<div></div>"), Ar = e("<a target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), jr = e("<header class=\"album-post-dialog-header\"><strong> </strong> <button type=\"button\">✕</button></header> <p class=\"album-post-dialog-meta\"> </p> <p class=\"album-post-dialog-text\"> </p> <!>", 1), Mr = e("<!> <section class=\"album-content\"><!> <div class=\"album-grid\"></div></section> <dialog class=\"album-post-dialog\"><!></dialog>", 1);
function Nr(e, t) {
	be(t, !1);
	let r = nr(), b = matchMedia("(prefers-color-scheme: dark)"), te = j(b.matches), ne = "zoom", se = j(), w = j(null), E = j([]), fe = j([]), O = j([]), ye = [], N = j(null), Ce = j(), P = j(/* @__PURE__ */ new Set()), F = j(""), I = j(!1), L = j(), R = j([]), je = /* @__PURE__ */ new Map(), Me, z = j(!1), Ne = j(""), B, V = j(!0);
	function Pe(e) {
		C(w, e);
		let t = Qn(e);
		C(E, t.media), C(fe, t.posts), C(O, t.tiles), ye = t.postByMediaIndex, Ie();
	}
	async function Fe() {
		if (!A(V) || A(z) || A(I) || !A(w)?.timeline?.hasMore) return;
		C(z, !0), C(Ne, ""), B = new AbortController();
		let e = gr(A(O), A(L)?.clientWidth, je), t = vr(A(L), e);
		async function n(e, t = !1) {
			if (!A(V) || B.signal.aborted) return;
			let n = ke(A(w), e, { allowSameCursor: t });
			Pe(n), await ae(), A(V) && !B.signal.aborted && await chrome.storage.session.set({ [Me]: n });
		}
		try {
			do
				await n(await yr({
					...De(A(w)),
					postCount: _r({
						tiles: A(O),
						width: A(L)?.clientWidth,
						targetHeight: t,
						measuredRatios: je
					})
				}, B.signal, (e) => n(e)), !0);
			while (A(V) && !document.hidden && A(w).timeline.hasMore && gr(A(O), A(L)?.clientWidth, je) < t);
		} catch (e) {
			A(V) && C(Ne, String(e?.message || e));
		} finally {
			A(V) && C(z, !1);
		}
	}
	function Ie() {
		A(L) && C(R, Zn(A(O), A(L).clientWidth, je));
	}
	function Le(e, t) {
		let n = t.currentTarget, r = n.naturalWidth || n.videoWidth, i = n.naturalHeight || n.videoHeight;
		if (!r || !i) return;
		let a = Xn(null, r / i), o = je.get(e);
		if (o != null && Math.abs(o - a) < .01) return;
		let s = A(O)[e];
		if (s?.kind !== "media") return;
		let c = A(E)[s.mediaIndex];
		c?.width > 0 && c?.height > 0 || (je = new Map(je).set(e, a), Ie());
	}
	i(() => {
		let e = le(chrome.storage, (e) => {
			ne = e;
		}, (e) => {
			C(F, M("albumPreferencesFailed", { message: String(e?.message || e) }));
		}), t = (e) => {
			C(te, e.matches);
		};
		b.addEventListener("change", t);
		let n = new ResizeObserver(Ie);
		A(L) && n.observe(A(L));
		let i = !0;
		return Oe(chrome.storage.session, location.href).then(async (e) => {
			if (!i) return;
			Me = e.key, Pe(pr(e.gallery));
			let t = await tr(chrome.storage.session, location.href);
			if (i && t) {
				C(P, new Set(A(E).map((e, t) => t))), C(I, !0), C(se, new AbortController()), C(F, M("albumDownloadAuthorized"));
				try {
					await Te({
						gallery: e.gallery,
						media: A(E),
						selected: A(P),
						asZip: t === "zip",
						permissionsAlreadyGranted: !0,
						session: r,
						signal: A(se).signal,
						progress: (e) => {
							i && C(F, e);
						}
					});
				} catch (e) {
					i && C(F, e?.name === "AbortError" ? M("downloadStopped") : M("browserDownloadFailed", { message: String(e?.message || e) }));
				} finally {
					i && C(I, !1);
				}
			}
		}).catch((e) => {
			i && C(F, String(e?.message || e));
		}), () => {
			i = !1, C(V, !1), e(), n.disconnect(), b.removeEventListener("change", t), A(se)?.abort(), B?.abort(new DOMException("Album closed", "AbortError")), Yn(), r.dispose();
		};
	});
	function Re(e) {
		let t = new Set(A(P));
		t.has(e) ? t.delete(e) : t.add(e), C(P, t);
	}
	function ze() {
		C(P, new Set(A(E).map((e, t) => t)));
	}
	function Be() {
		C(P, /* @__PURE__ */ new Set());
	}
	async function Ve(e) {
		try {
			Jn(A(E), e, A(w), ye, {
				session: r,
				wheelMode: () => ne,
				report: (e) => {
					C(F, e);
				}
			}), C(F, "");
		} catch (e) {
			C(F, M("albumViewerFailed", { message: String(e?.message || e) }));
		}
	}
	function H(e) {
		C(N, e), A(Ce)?.showModal();
	}
	async function U(e) {
		if (!(A(I) || A(z) || !A(P).size)) {
			C(I, !0), C(se, new AbortController()), C(F, M("downloadPreparing"));
			try {
				await Te({
					gallery: A(w),
					media: A(E),
					selected: A(P),
					asZip: e,
					session: r,
					signal: A(se).signal,
					progress: (e) => {
						C(F, e);
					}
				});
			} catch (e) {
				C(F, e?.name === "AbortError" ? M("downloadStopped") : String(e?.message || e || M("downloadFailed")));
			} finally {
				C(I, !1);
			}
		}
	}
	f(), re(e, {
		name: "yt-dlp-gui Album",
		id: "me.kannagi.ytdlpgui.album",
		theme: "md",
		get touch() {
			return he;
		},
		get dark() {
			return A(te);
		},
		children: (e, t) => {
			xe(e, {
				main: !0,
				children: (e, t) => {
					ie(e, {
						name: "gallery-album",
						class: "album-page",
						children: (e, t) => {
							var n = Mr(), i = ce(n);
							de(i, {
								children: (e, t) => {
									var n = Sr(), r = ce(n);
									_e(r, {
										children: (e, t) => {
											var n = br(), r = T(n);
											k((e) => y(r, `${(A(w)?.siteName || "Gallery") ?? ""} · ${e ?? ""}`), [() => M("album")]), x(e, n);
										},
										$$slots: { default: !0 }
									});
									var i = S(r, 2);
									oe(i, {
										children: (e, t) => {
											var n = xr(), r = D(n), i = T(r, !0), o = S(r, 2);
											{
												let e = Se(() => A(I) || A(z) || !A(E).length || A(P).size === A(E).length);
												ee(o, {
													small: !0,
													outline: !0,
													get disabled() {
														return A(e);
													},
													onClick: ze,
													children: (e, t) => {
														g();
														var n = ge();
														k((e) => y(n, e), [() => M("selectAll")]), x(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var s = S(o, 2);
											{
												let e = Se(() => A(I) || A(z) || A(P).size === 0);
												ee(s, {
													small: !0,
													outline: !0,
													get disabled() {
														return A(e);
													},
													onClick: Be,
													children: (e, t) => {
														g();
														var n = ge();
														k((e) => y(n, e), [() => M("clearSelection")]), x(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var c = S(s, 2);
											{
												let e = Se(() => A(I) || A(z) || A(P).size === 0);
												ee(c, {
													small: !0,
													fill: !0,
													class: "primary-action",
													get disabled() {
														return A(e);
													},
													onClick: () => U(!1),
													children: (e, t) => {
														g();
														var n = ge();
														k((e) => y(n, e), [() => M("download")]), x(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var d = S(c, 2);
											{
												let e = Se(() => A(I) || A(z) || A(P).size === 0);
												ee(d, {
													small: !0,
													outline: !0,
													get disabled() {
														return A(e);
													},
													onClick: () => U(!0),
													children: (e, t) => {
														g();
														var n = ge("ZIP");
														x(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var f = S(d, 2), p = (e) => {
												ee(e, {
													small: !0,
													fill: !0,
													onClick: () => A(se)?.abort(),
													children: (e, t) => {
														g();
														var n = ge();
														k((e) => y(n, e), [() => M("stop")]), x(e, n);
													},
													$$slots: { default: !0 }
												});
											};
											u(f, (e) => {
												A(I) && e(p);
											}), a(n), k((e, t) => {
												l(n, "aria-label", e), y(i, t);
											}, [() => M("albumActions"), () => M("albumSelected", {
												count: A(P).size,
												total: A(E).length
											})]), x(e, n);
										},
										$$slots: { default: !0 }
									}), x(e, n);
								},
								$$slots: { default: !0 }
							});
							var f = S(i, 2), b = D(f), te = (e) => {
								var t = Cr(), n = T(t, !0);
								k(() => y(n, A(F))), x(e, t);
							};
							u(b, (e) => {
								A(F) && e(te);
							});
							var ne = S(b, 2);
							s(ne, 5, () => A(R), (e) => e.id, (e, t) => {
								var n = kr();
								s(n, 5, () => A(t).items, (e) => e.index, (e, n) => {
									let i = Se(() => A(O)[A(n).index]);
									var s = m(), f = ce(s), p = (e) => {
										let r = Se(() => A(fe)[A(i).postIndex]);
										var o = Er(), s = D(o), c = D(s), d = D(c), f = (e) => {
											var t = wr(), n = T(t, !0);
											k(() => {
												l(t, "datetime", A(r).dateOnly), y(n, A(r).dateOnly);
											}), x(e, t);
										};
										u(d, (e) => {
											A(r).dateOnly && e(f);
										});
										var p = S(d, 2), m = (e) => {
											var t = Tr(), n = T(t, !0);
											k(() => y(n, A(r).timeOnly)), x(e, t);
										};
										u(p, (e) => {
											A(r).timeOnly && e(m);
										}), a(c);
										var h = S(c, 2), g = T(h, !0), _ = S(h, 2), b = T(_, !0), ee = S(_, 2), te = T(ee, !0);
										a(s), a(o), k((e, r, i) => {
											v(o, A(t).justified ? `flex: ${A(n).ratio} 1 0%;` : `flex: 0 0 ${A(n).width}px;`), y(g, e), y(b, r), y(te, i);
										}, [
											() => A(r).creator || A(r).title || A(r).siteName || M("post"),
											() => A(r).description || A(r).title || M("postViewInfo"),
											() => M("galleryMediaCount", { count: A(r).count })
										]), me("click", s, () => H(A(r))), x(e, o);
									}, g = (e) => {
										var r = Dr(), i = D(r), o = D(i), s = (e) => {
											ve(e, { size: 32 });
										};
										u(o, (e) => {
											A(z) && e(s);
										});
										var c = S(o, 2), l = T(c, !0), d = S(c, 2), f = T(d, !0);
										a(i), a(r), _(r, (e, t) => mr?.(e, t), () => ({
											load: Fe,
											enabled: A(V) && A(w).timeline.hasMore && !A(z) && !A(I) && !A(Ne)
										})), k((e, a) => {
											v(r, A(t).justified ? `flex: ${A(n).ratio} 1 0%;` : `flex: 0 0 ${A(n).width}px;`), i.disabled = A(z) || A(I) || !A(w).timeline.hasMore, y(l, e), y(f, a);
										}, [() => A(z) ? M("albumReading") : A(w).timeline.hasMore ? A(Ne) ? M("albumReadRetry") : M("albumReadMore") : M("albumReadDone"), () => A(Ne) || (A(w).timeline.hasMore ? M("albumReadHint") : M("albumNoMore"))]), me("click", i, Fe), x(e, r);
									}, b = (e) => {
										let s = Se(() => A(i).mediaIndex), f = Se(() => A(E)[A(s)]);
										var p = Or(), m = D(p), g = D(m), _ = D(g), b = (e) => {
											fr(e, {
												get item() {
													return A(f);
												},
												$$events: { load: (e) => Le(A(n).index, e.detail) }
											});
										}, ee = h(() => we(A(f))), te = (e) => {
											sr(e, {
												get item() {
													return A(f);
												},
												get session() {
													return r;
												},
												get index() {
													return A(s);
												},
												$$events: { load: (e) => Le(A(n).index, e.detail) }
											});
										};
										u(_, (e) => {
											A(ee) ? e(b) : e(te, -1);
										}), a(g);
										var ne = S(g, 2), re = D(ne);
										o(re), a(ne), a(m);
										var C = S(m, 2), ie = D(C), ae = T(ie, !0);
										a(C), a(p), k((e, r, i, a, o, s) => {
											c(p, 1, e), v(p, A(t).justified ? `flex: ${A(n).ratio} 1 0%;` : `flex: 0 0 ${A(n).width}px;`), l(g, "aria-label", r), d(re, i), re.disabled = A(I) || A(z) && A(w).timeline?.postStart === 1, l(re, "aria-label", a), l(ie, "title", o), y(ae, s);
										}, [
											() => pe(A(P).has(A(s)) ? "album-tile selected" : "album-tile"),
											() => M("albumViewItem", { number: A(s) + 1 }),
											() => A(P).has(A(s)),
											() => M("albumSelectItem", { number: A(s) + 1 }),
											() => Ee(A(f), A(s)),
											() => Ee(A(f), A(s))
										]), me("click", g, () => Ve(A(s))), me("change", re, () => Re(A(s))), x(e, p);
									};
									u(f, (e) => {
										A(i).kind === "post" ? e(p) : A(i).kind === "continue" ? e(g, 1) : e(b, -1);
									}), x(e, s);
								}), a(n), k(() => {
									c(n, 1, pe(A(t).justified ? "album-row justified" : "album-row")), v(n, `height: ${A(t).height}px`);
								}), x(e, n);
							}), a(ne), p(ne, (e) => C(L, e), () => A(L)), a(f);
							var re = S(f, 2), ie = D(re), ae = (e) => {
								var t = jr(), n = ce(t), r = D(n), i = T(r, !0), o = S(r, 2);
								a(n);
								var s = S(n, 2), c = T(s, !0), d = S(s, 2), f = T(d, !0), p = S(d, 2), m = (e) => {
									var t = Ar(), n = T(t);
									k((e) => {
										l(t, "href", A(N).sourcePageUrl), y(n, `${e ?? ""} ↗`);
									}, [() => M("postOpenOriginal")]), x(e, t);
								}, g = h(() => Ae(A(N).sourcePageUrl));
								u(p, (e) => {
									A(g) && e(m);
								}), k((e, t, n, r) => {
									y(i, e), l(o, "aria-label", t), y(c, n), y(f, r);
								}, [
									() => A(N).creator || A(N).siteName || M("postInfo"),
									() => M("postCloseInfo"),
									() => [A(N).date, M("galleryMediaCount", { count: A(N).count })].filter(Boolean).join(" · "),
									() => A(N).description || A(N).title || M("postEmpty")
								]), me("click", o, () => A(Ce)?.close()), x(e, t);
							};
							u(ie, (e) => {
								A(N) && e(ae);
							}), a(re), p(re, (e) => C(Ce, e), () => A(Ce)), k((e, t) => {
								l(f, "aria-label", e), l(ne, "aria-label", t);
							}, [() => M("albumMedia"), () => M("albumGrid")]), ue("close", re, () => C(N, null)), x(e, n);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), n();
}
fe(["click", "change"]), t.use(te), N(), b(Nr, { target: document.getElementById("app") });
