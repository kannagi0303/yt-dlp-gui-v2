import { A as e, B as t, C as n, Ct as r, Dt as i, Et as a, F as o, H as s, I as c, J as l, K as u, Ot as d, P as f, Q as p, Tt as m, V as h, W as g, X as _, Y as v, Z as ee, _ as te, _t as y, at as b, b as x, c as ne, ct as S, dt as C, et as re, gt as w, h as ie, ht as ae, it as oe, j as se, l as ce, lt as le, m as ue, mt as T, n as E, nt as de, o as fe, ot as D, q as pe, rt as me, s as he, st as ge, t as _e, tt as O, ut as ve, v as ye, w as be, wt as xe, x as Se, xt as k, yt as A } from "./chunks/framework7-interaction-policy-BochnyzF.js";
import { n as j, t as M } from "./chunks/i18n-CED-VmuF.js";
import { c as Ce, f as we, i as Te, m as Ee, n as De, p as Oe, r as N, t as ke, u as Ae } from "./chunks/gallery-timeline-session-CFr6mqoG.js";
import { r as je } from "./chunks/album-preferences-B1HVBD53.js";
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
// src/album/album-viewer-overlay.js
function Gn(e, t) {
	let n = e.querySelector(".spl-track"), r = new AbortController(), i = { signal: r.signal }, a = null, o = () => {
		a = null;
	}, s = (e) => Math.hypot(e.clientX - a.x, e.clientY - a.y) > 4;
	return n.addEventListener("pointerdown", (e) => {
		a = e.isPrimary && e.button === 0 && t() ? {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY
		} : null;
	}, i), n.addEventListener("pointermove", (e) => {
		a?.id === e.pointerId && s(e) && o();
	}, i), n.addEventListener("pointerup", (n) => {
		a?.id === n.pointerId && n.button === 0 && !s(n) && t() && (e.hasAttribute("data-album-overlays-hidden") ? e.removeAttribute("data-album-overlays-hidden") : e.setAttribute("data-album-overlays-hidden", n.pointerType)), o();
	}, i), n.addEventListener("pointerleave", o, i), n.addEventListener("pointercancel", o, i), () => {
		r.abort(), e.removeAttribute("data-album-overlays-hidden");
	};
}
// src/album/album-video-sources.js
function Kn(e) {
	let t = Array.isArray(e?.fallbackUrls) ? e.fallbackUrls.slice(0, 16) : [];
	return [...new Set([e?.url, ...t].filter(Ae))];
}
function qn(e, t, { resumePlayback: n = !0, onSourceChange: r = () => {} } = {}) {
	let i = Kn(t), a = "";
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
function Jn(e) {
	return e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function Yn(e, t, n = {}, r = [], { session: i, report: a = () => {}, wheelMode: o = () => "zoom" } = {}) {
	if (we(e[t]) && String(e[t].extension).toLowerCase() === "m3u8") {
		chrome.tabs.create({ url: e[t].url });
		return;
	}
	let s = Un(e, n, r);
	s.map((t, n) => {
		if (we(e[n])) return "";
		let r = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><text x="20" y="40" fill="#8c8c8c">${Jn(j("albumProcessingNumber", { number: n + 1 }))}</text></svg>`)}`;
		return i && (t.src = r), r;
	});
	let c = !1, l = -1, u = 0, d = "", f = () => {}, p = () => {};
	async function m(t) {
		let n = t - 1, r = ++u;
		if (l = n, f(), f = () => {}, we(e[n])) {
			document.getElementById("spotlight")?.removeAttribute("data-album-overlays-hidden");
			let t = document.querySelectorAll("#spotlight .spl-pane")[n]?.querySelector("video");
			t && (f = qn(t, e[n]));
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
	let h = Wn(Vn, o);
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
			onchange: m,
			onclose: () => {
				c = !0, f(), h(), p(), d && URL.revokeObjectURL(d);
			}
		}), p = Gn(document.getElementById("spotlight"), () => l >= 0 && !we(e[l]));
	} catch (e) {
		throw f(), h(), p(), e;
	}
}
function Xn() {
	Vn.close();
}
// src/album/album-justified-layout.js
function Zn(e, t) {
	let n = Number(e?.width), r = Number(e?.height), i = Number.isFinite(t) && t > 0 ? t : n > 0 && r > 0 ? n / r : 1;
	return Math.max(.2, Math.min(8, i));
}
function Qn(e, t, n = /* @__PURE__ */ new Map(), r = 6) {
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
		let r = Zn(e, n.get(t));
		c.push({
			index: t,
			ratio: r
		}), l += r, l * o + a * (c.length - 1) >= i && u(!0);
	}), u(!1), s;
}
// src/album/album-post-stream.js
function $n(e = {}) {
	let t = Array.isArray(e.posts) && e.posts.length ? e.posts : [e], n = [], r = [], i = [], a = [];
	for (let o of t) {
		let t = (Array.isArray(o?.media) ? o.media : []).filter((e) => Ae(e?.url));
		if (!t.length) continue;
		let s = n.length, c = {
			title: o.title || "",
			creator: o.creator || "",
			description: o.description || "",
			date: o.date || "",
			...er(o.date),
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
function er(e = "") {
	let t = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2})?))?/.exec(String(e));
	return {
		dateOnly: t?.[1] || "",
		timeOnly: t?.[2] || ""
	};
}
// src/album/album-auto-download.js
function tr(e) {
	let t = new URL(e).searchParams.get("download");
	return t === "files" || t === "zip" ? t : null;
}
async function nr(e, t) {
	let n = new URL(t), r = tr(t), i = n.searchParams.get("id");
	if (!r || !i || !/^[0-9a-f-]{36}$/i.test(i)) return null;
	let a = `galleryAutoDownload:${i}`;
	return (await e.get(a))[a] === r ? (await e.remove(a), r) : null;
}
// src/image/gallery-image-session.js
function rr() {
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
var ir = p("<img/>"), ar = p("<span class=\"album-image-error\" role=\"status\"> </span>"), or = p("<span class=\"album-image-pending\"> </span>"), sr = p("<div class=\"album-image\"><!></div>");
function cr(t, r) {
	a(r, !1);
	let i = be(r, "item", 8), s = be(r, "session", 8), c = be(r, "index", 8), l = Se(), u = A(), f = A(""), p = A(""), g = A(!1), ee = A(!1);
	function te(e) {
		s().markDisplayed(i()), l("load", e);
	}
	n(() => {
		let e = !0, t = !1;
		function n() {
			D(f) && URL.revokeObjectURL(D(f)), k(f, "");
		}
		async function r() {
			if (!(D(g) || D(f))) {
				k(g, !0), k(p, "");
				try {
					let n = await s().prepare(i());
					e && t && (k(ee, !s().hasDisplayed(i())), k(f, URL.createObjectURL(n.blob)));
				} catch (t) {
					e && k(p, String(t?.message || t));
				} finally {
					k(g, !1);
				}
			}
		}
		let a = new IntersectionObserver((e) => {
			t = e[0].isIntersecting, t ? r() : n();
		}, { rootMargin: "120px" });
		return a.observe(D(u)), () => {
			e = !1, a.disconnect(), n();
		};
	}), e();
	var y = sr(), x = T(y), ne = (e) => {
		var t = ir();
		let n;
		C((e) => {
			o(t, "src", D(f)), o(t, "alt", e), n = h(t, 1, "", null, n, { "album-image-first-reveal": D(ee) });
		}, [() => (b(j), b(c()), S(() => j("albumImage", { number: c() + 1 })))]), me("load", t, te), oe(t), _(e, t);
	}, re = (e) => {
		var t = ar(), n = w(t, !0);
		C(() => v(n, D(p))), _(e, t);
	}, ie = (e) => {
		var t = or(), n = w(t, !0);
		C((e) => v(n, e), [() => (D(g), b(j), S(() => D(g) ? j("albumProcessingImage") : j("albumWaiting")))]), _(e, t);
	};
	pe(x, (e) => {
		D(f) ? e(ne) : D(p) ? e(re, 1) : e(ie, -1);
	}), d(y), se(y, (e) => k(u, e), () => D(u)), _(t, y), m();
}
// src/album/album-video-preview.js
function lr(e) {
	return Ae(e?.thumbnail) && e.thumbnail !== e.url ? e.thumbnail : "";
}
function ur(e, t, n, r = () => {}) {
	let i = !1, a = !1, o = !1, s = !1, c = "", l = 0, u = !1, d = !1, f = [
		"mp4",
		"webm",
		"mov"
	].includes(String(n.extension).toLowerCase()), p = !!lr(n);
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
	}, x = qn(t, n, {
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
var dr = p("<span class=\"album-video\"> </span>"), fr = p("<video class=\"album-video-preview\" loop=\"\" playsinline=\"\" preload=\"none\"></video> <!>", 3);
function pr(t, r) {
	a(r, !1);
	let i = A(), s = be(r, "item", 8), c = A(), l = A("idle"), u = Se();
	n(() => ur(D(c).parentElement, D(c), s(), (e) => {
		k(l, e);
	})), le(() => b(s()), () => {
		k(i, lr(s()));
	}), ve(), e();
	var d = fr(), f = ae(d);
	f.muted = !0, se(f, (e) => k(c, e), () => D(c));
	var p = y(f, 2), h = (e) => {
		var t = dr(), n = w(t);
		C((e) => v(n, `▶ ${e ?? ""}`), [() => (b(s()), S(() => String(s().extension).toUpperCase()))]), _(e, t);
	};
	pe(p, (e) => {
		D(l) !== "playing" && e(h);
	}), C((e) => {
		o(f, "poster", D(i)), o(f, "aria-label", e);
	}, [() => (b(j), S(() => j("albumMutedVideoPreview")))]), me("loadedmetadata", f, (e) => u("load", e)), _(t, d), m();
}
// src/album/album-timeline-browse.js
function mr(e) {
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
function hr(e, t) {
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
var gr = 1.5;
function _r(e, t, n = /* @__PURE__ */ new Map()) {
	e = e.filter((e) => e.kind !== "continue");
	let r = Qn(e, t, n);
	return r.reduce((e, t) => e + t.height, 0) + Math.max(0, r.length - 1) * 6;
}
function vr({ tiles: e = [], width: t, targetHeight: n, measuredRatios: r = /* @__PURE__ */ new Map(), limit: i = 10 }) {
	let a = Math.max(1, Math.min(10, Math.floor(i) || 1));
	if (!(t > 0) || !(n > 0)) return 1;
	let o = [], s = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		if (e.kind === "continue") return;
		o.push({ ...e });
		let n = s.get(e.postIndex) || [];
		n.push({
			...e,
			width: Zn(e, r.get(t)),
			height: 1
		}), s.set(e.postIndex, n);
	});
	let c = [...s.values()].slice(-6).sort((e, n) => _r(e, t) - _r(n, t)), l = c.slice(0, Math.max(1, Math.ceil(c.length / 2)));
	if (!c.length) return 1;
	for (let e = 1; e <= a; e++) if (o.push(...l[(e - 1) % l.length]), _r(o, t, r) >= n) return e;
	return a;
}
function yr(e, t = 0) {
	let n = e?.closest(".page-content");
	if (!n) return 0;
	let r = e.getBoundingClientRect().top - n.getBoundingClientRect().top + n.scrollTop, i = n.scrollTop + n.clientHeight * gr - r;
	return Math.max(i, (Number.isFinite(t) ? Math.max(0, t) : 0) + n.clientHeight);
}
// src/album/album-timeline-client.js
function br(e, t, n) {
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
var xr = p("<span class=\"album-navbar-title\"> </span>"), Sr = p("<div class=\"album-navbar-actions\"><span class=\"album-selected-count\" aria-live=\"polite\"> </span> <!> <!> <!> <!> <!></div>"), Cr = p("<!> <!>", 1), wr = p("<div class=\"album-status\" role=\"status\" aria-live=\"polite\"> </div>"), Tr = p("<time class=\"album-post-card-date\"> </time>"), Er = p("<span class=\"album-post-card-time\"> </span>"), Dr = p("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open\"><span class=\"album-post-card-date-line\"><!> <!></span> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\"> </span> <span class=\"album-post-card-meta\"> </span></button></article>"), Or = p("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open album-continuation\"><!> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\" role=\"status\"> </span></button></article>"), kr = p("<article><div class=\"album-image-frame\"><button type=\"button\" class=\"album-preview\"><!></button> <label class=\"album-select-toggle\"><input type=\"checkbox\"/></label></div> <div class=\"album-tile-footer\"><span> </span></div></article>"), Ar = p("<div></div>"), jr = p("<a target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), Mr = p("<header class=\"album-post-dialog-header\"><strong> </strong> <button type=\"button\">✕</button></header> <p class=\"album-post-dialog-meta\"> </p> <p class=\"album-post-dialog-text\"> </p> <!>", 1), Nr = p("<!> <section class=\"album-content\"><!> <div class=\"album-grid\"></div></section> <dialog class=\"album-post-dialog\"><!></dialog>", 1);
function Pr(l, p) {
	a(p, !1);
	let b = rr(), x = matchMedia("(prefers-color-scheme: dark)"), S = A(x.matches), oe = "zoom", le = A(), E = A(null), O = A([]), ve = A([]), be = A([]), Se = [], M = A(null), Ce = A(), N = A(/* @__PURE__ */ new Set()), P = A(""), F = A(!1), I = A(), L = A([]), Me = /* @__PURE__ */ new Map(), Ne, R = A(!1), Pe = A(""), z, B = A(!0);
	function Fe(e) {
		k(E, e);
		let t = $n(e);
		k(O, t.media), k(ve, t.posts), k(be, t.tiles), Se = t.postByMediaIndex, Le();
	}
	async function Ie() {
		if (!D(B) || D(R) || D(F) || !D(E)?.timeline?.hasMore) return;
		k(R, !0), k(Pe, ""), z = new AbortController();
		let e = _r(D(be), D(I)?.clientWidth, Me), t = yr(D(I), e);
		async function n(e, t = !1) {
			if (!D(B) || z.signal.aborted) return;
			let n = ke(D(E), e, { allowSameCursor: t });
			Fe(n), await ge(), D(B) && !z.signal.aborted && await chrome.storage.session.set({ [Ne]: n });
		}
		try {
			do
				await n(await br({
					...De(D(E)),
					postCount: vr({
						tiles: D(be),
						width: D(I)?.clientWidth,
						targetHeight: t,
						measuredRatios: Me
					})
				}, z.signal, (e) => n(e)), !0);
			while (D(B) && !document.hidden && D(E).timeline.hasMore && _r(D(be), D(I)?.clientWidth, Me) < t);
		} catch (e) {
			D(B) && k(Pe, String(e?.message || e));
		} finally {
			D(B) && k(R, !1);
		}
	}
	function Le() {
		D(I) && k(L, Qn(D(be), D(I).clientWidth, Me));
	}
	function Re(e, t) {
		let n = t.currentTarget, r = n.naturalWidth || n.videoWidth, i = n.naturalHeight || n.videoHeight;
		if (!r || !i) return;
		let a = Zn(null, r / i), o = Me.get(e);
		if (o != null && Math.abs(o - a) < .01) return;
		let s = D(be)[e];
		if (s?.kind !== "media") return;
		let c = D(O)[s.mediaIndex];
		c?.width > 0 && c?.height > 0 || (Me = new Map(Me).set(e, a), Le());
	}
	n(() => {
		let e = je(chrome.storage, (e) => {
			oe = e;
		}, (e) => {
			k(P, j("albumPreferencesFailed", { message: String(e?.message || e) }));
		}), t = (e) => {
			k(S, e.matches);
		};
		x.addEventListener("change", t);
		let n = new ResizeObserver(Le);
		D(I) && n.observe(D(I));
		let r = !0;
		return Oe(chrome.storage.session, location.href).then(async (e) => {
			if (!r) return;
			Ne = e.key, Fe(mr(e.gallery));
			let t = await nr(chrome.storage.session, location.href);
			if (r && t) {
				k(N, new Set(D(O).map((e, t) => t))), k(F, !0), k(le, new AbortController()), k(P, j("albumDownloadAuthorized"));
				try {
					await Te({
						gallery: e.gallery,
						media: D(O),
						selected: D(N),
						asZip: t === "zip",
						permissionsAlreadyGranted: !0,
						session: b,
						signal: D(le).signal,
						progress: (e) => {
							r && k(P, e);
						}
					});
				} catch (e) {
					r && k(P, e?.name === "AbortError" ? j("downloadStopped") : j("browserDownloadFailed", { message: String(e?.message || e) }));
				} finally {
					r && k(F, !1);
				}
			}
		}).catch((e) => {
			r && k(P, String(e?.message || e));
		}), () => {
			r = !1, k(B, !1), e(), n.disconnect(), x.removeEventListener("change", t), D(le)?.abort(), z?.abort(new DOMException("Album closed", "AbortError")), Xn(), b.dispose();
		};
	});
	function ze(e) {
		let t = new Set(D(N));
		t.has(e) ? t.delete(e) : t.add(e), k(N, t);
	}
	function Be() {
		k(N, new Set(D(O).map((e, t) => t)));
	}
	function Ve() {
		k(N, /* @__PURE__ */ new Set());
	}
	async function He(e) {
		try {
			Yn(D(O), e, D(E), Se, {
				session: b,
				wheelMode: () => oe,
				report: (e) => {
					k(P, e);
				}
			}), k(P, "");
		} catch (e) {
			k(P, j("albumViewerFailed", { message: String(e?.message || e) }));
		}
	}
	function V(e) {
		k(M, e), D(Ce)?.showModal();
	}
	async function H(e) {
		if (!(D(F) || D(R) || !D(N).size)) {
			k(F, !0), k(le, new AbortController()), k(P, j("downloadPreparing"));
			try {
				await Te({
					gallery: D(E),
					media: D(O),
					selected: D(N),
					asZip: e,
					session: b,
					signal: D(le).signal,
					progress: (e) => {
						k(P, e);
					}
				});
			} catch (e) {
				k(P, e?.name === "AbortError" ? j("downloadStopped") : String(e?.message || e || j("downloadFailed")));
			} finally {
				k(F, !1);
			}
		}
	}
	e(), te(l, {
		name: "yt-dlp-gui Album",
		id: "me.kannagi.ytdlpgui.album",
		theme: "md",
		get touch() {
			return _e;
		},
		get dark() {
			return D(S);
		},
		children: (e, n) => {
			ye(e, {
				main: !0,
				children: (e, n) => {
					fe(e, {
						name: "gallery-album",
						class: "album-page",
						children: (e, n) => {
							var a = Nr(), l = ae(a);
							he(l, {
								children: (e, t) => {
									var n = Cr(), a = ae(n);
									ne(a, {
										children: (e, t) => {
											var n = xr(), r = w(n);
											C((e) => v(r, `${(D(E)?.siteName || "Gallery") ?? ""} · ${e ?? ""}`), [() => j("album")]), _(e, n);
										},
										$$slots: { default: !0 }
									});
									var s = y(a, 2);
									ce(s, {
										children: (e, t) => {
											var n = Sr(), a = T(n), s = w(a, !0), c = y(a, 2);
											{
												let e = r(() => D(F) || D(R) || !D(O).length || D(N).size === D(O).length);
												ue(c, {
													small: !0,
													outline: !0,
													get disabled() {
														return D(e);
													},
													onClick: Be,
													children: (e, t) => {
														i();
														var n = re();
														C((e) => v(n, e), [() => j("selectAll")]), _(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var l = y(c, 2);
											{
												let e = r(() => D(F) || D(R) || D(N).size === 0);
												ue(l, {
													small: !0,
													outline: !0,
													get disabled() {
														return D(e);
													},
													onClick: Ve,
													children: (e, t) => {
														i();
														var n = re();
														C((e) => v(n, e), [() => j("clearSelection")]), _(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var u = y(l, 2);
											{
												let e = r(() => D(F) || D(R) || D(N).size === 0);
												ue(u, {
													small: !0,
													fill: !0,
													class: "primary-action",
													get disabled() {
														return D(e);
													},
													onClick: () => H(!1),
													children: (e, t) => {
														i();
														var n = re();
														C((e) => v(n, e), [() => j("download")]), _(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var f = y(u, 2);
											{
												let e = r(() => D(F) || D(R) || D(N).size === 0);
												ue(f, {
													small: !0,
													outline: !0,
													get disabled() {
														return D(e);
													},
													onClick: () => H(!0),
													children: (e, t) => {
														i();
														var n = re("ZIP");
														_(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var p = y(f, 2), m = (e) => {
												ue(e, {
													small: !0,
													fill: !0,
													onClick: () => D(le)?.abort(),
													children: (e, t) => {
														i();
														var n = re();
														C((e) => v(n, e), [() => j("stop")]), _(e, n);
													},
													$$slots: { default: !0 }
												});
											};
											pe(p, (e) => {
												D(F) && e(m);
											}), d(n), C((e, t) => {
												o(n, "aria-label", e), v(s, t);
											}, [() => j("albumActions"), () => j("albumSelected", {
												count: D(N).size,
												total: D(O).length
											})]), _(e, n);
										},
										$$slots: { default: !0 }
									}), _(e, n);
								},
								$$slots: { default: !0 }
							});
							var p = y(l, 2), m = T(p), te = (e) => {
								var t = wr(), n = w(t, !0);
								C(() => v(n, D(P))), _(e, t);
							};
							pe(m, (e) => {
								D(P) && e(te);
							});
							var x = y(m, 2);
							g(x, 5, () => D(L), (e) => e.id, (e, n) => {
								var i = Ar();
								g(i, 5, () => D(n).items, (e) => e.index, (e, i) => {
									let a = r(() => D(be)[D(i).index]);
									var l = ee(), p = ae(l), m = (e) => {
										let s = r(() => D(ve)[D(a).postIndex]);
										var c = Dr(), l = T(c), u = T(l), f = T(u), p = (e) => {
											var t = Tr(), n = w(t, !0);
											C(() => {
												o(t, "datetime", D(s).dateOnly), v(n, D(s).dateOnly);
											}), _(e, t);
										};
										pe(f, (e) => {
											D(s).dateOnly && e(p);
										});
										var m = y(f, 2), h = (e) => {
											var t = Er(), n = w(t, !0);
											C(() => v(n, D(s).timeOnly)), _(e, t);
										};
										pe(m, (e) => {
											D(s).timeOnly && e(h);
										}), d(u);
										var g = y(u, 2), ee = w(g, !0), te = y(g, 2), b = w(te, !0), x = y(te, 2), ne = w(x, !0);
										d(l), d(c), C((e, r, a) => {
											t(c, D(n).justified ? `flex: ${D(i).ratio} 1 0%;` : `flex: 0 0 ${D(i).width}px;`), v(ee, e), v(b, r), v(ne, a);
										}, [
											() => D(s).creator || D(s).title || D(s).siteName || j("post"),
											() => D(s).description || D(s).title || j("postViewInfo"),
											() => j("galleryMediaCount", { count: D(s).count })
										]), de("click", l, () => V(D(s))), _(e, c);
									}, g = (e) => {
										var r = Or(), a = T(r), o = T(a), c = (e) => {
											ie(e, { size: 32 });
										};
										pe(o, (e) => {
											D(R) && e(c);
										});
										var l = y(o, 2), u = w(l, !0), f = y(l, 2), p = w(f, !0);
										d(a), d(r), s(r, (e, t) => hr?.(e, t), () => ({
											load: Ie,
											enabled: D(B) && D(E).timeline.hasMore && !D(R) && !D(F) && !D(Pe)
										})), C((e, o) => {
											t(r, D(n).justified ? `flex: ${D(i).ratio} 1 0%;` : `flex: 0 0 ${D(i).width}px;`), a.disabled = D(R) || D(F) || !D(E).timeline.hasMore, v(u, e), v(p, o);
										}, [() => D(R) ? j("albumReading") : D(E).timeline.hasMore ? D(Pe) ? j("albumReadRetry") : j("albumReadMore") : j("albumReadDone"), () => D(Pe) || (D(E).timeline.hasMore ? j("albumReadHint") : j("albumNoMore"))]), de("click", a, Ie), _(e, r);
									}, te = (e) => {
										let s = r(() => D(a).mediaIndex), l = r(() => D(O)[D(s)]);
										var p = kr(), m = T(p), g = T(m), ee = T(g), te = (e) => {
											pr(e, {
												get item() {
													return D(l);
												},
												$$events: { load: (e) => Re(D(i).index, e.detail) }
											});
										}, x = xe(() => we(D(l))), ne = (e) => {
											cr(e, {
												get item() {
													return D(l);
												},
												get session() {
													return b;
												},
												get index() {
													return D(s);
												},
												$$events: { load: (e) => Re(D(i).index, e.detail) }
											});
										};
										pe(ee, (e) => {
											D(x) ? e(te) : e(ne, -1);
										}), d(g);
										var S = y(g, 2), re = T(S);
										f(re), d(S), d(m);
										var ie = y(m, 2), ae = T(ie), oe = w(ae, !0);
										d(ie), d(p), C((e, r, a, s, l, u) => {
											h(p, 1, e), t(p, D(n).justified ? `flex: ${D(i).ratio} 1 0%;` : `flex: 0 0 ${D(i).width}px;`), o(g, "aria-label", r), c(re, a), re.disabled = D(F) || D(R) && D(E).timeline?.postStart === 1, o(re, "aria-label", s), o(ae, "title", l), v(oe, u);
										}, [
											() => u(D(N).has(D(s)) ? "album-tile selected" : "album-tile"),
											() => j("albumViewItem", { number: D(s) + 1 }),
											() => D(N).has(D(s)),
											() => j("albumSelectItem", { number: D(s) + 1 }),
											() => Ee(D(l), D(s)),
											() => Ee(D(l), D(s))
										]), de("click", g, () => He(D(s))), de("change", re, () => ze(D(s))), _(e, p);
									};
									pe(p, (e) => {
										D(a).kind === "post" ? e(m) : D(a).kind === "continue" ? e(g, 1) : e(te, -1);
									}), _(e, l);
								}), d(i), C(() => {
									h(i, 1, u(D(n).justified ? "album-row justified" : "album-row")), t(i, `height: ${D(n).height}px`);
								}), _(e, i);
							}), d(x), se(x, (e) => k(I, e), () => D(I)), d(p);
							var S = y(p, 2), oe = T(S), fe = (e) => {
								var t = Mr(), n = ae(t), r = T(n), i = w(r, !0), a = y(r, 2);
								d(n);
								var s = y(n, 2), c = w(s, !0), l = y(s, 2), u = w(l, !0), f = y(l, 2), p = (e) => {
									var t = jr(), n = w(t);
									C((e) => {
										o(t, "href", D(M).sourcePageUrl), v(n, `${e ?? ""} ↗`);
									}, [() => j("postOpenOriginal")]), _(e, t);
								}, m = xe(() => Ae(D(M).sourcePageUrl));
								pe(f, (e) => {
									D(m) && e(p);
								}), C((e, t, n, r) => {
									v(i, e), o(a, "aria-label", t), v(c, n), v(u, r);
								}, [
									() => D(M).creator || D(M).siteName || j("postInfo"),
									() => j("postCloseInfo"),
									() => [D(M).date, j("galleryMediaCount", { count: D(M).count })].filter(Boolean).join(" · "),
									() => D(M).description || D(M).title || j("postEmpty")
								]), de("click", a, () => D(Ce)?.close()), _(e, t);
							};
							pe(oe, (e) => {
								D(M) && e(fe);
							}), d(S), se(S, (e) => k(Ce, e), () => D(Ce)), C((e, t) => {
								o(p, "aria-label", e), o(x, "aria-label", t);
							}, [() => j("albumMedia"), () => j("albumGrid")]), me("close", S, () => k(M, null)), _(e, a);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), m();
}
O(["click", "change"]), x.use(E), M(), l(Pr, { target: document.getElementById("app") });
