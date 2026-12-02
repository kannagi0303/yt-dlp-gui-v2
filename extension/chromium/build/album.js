import { $ as e, C as t, Ct as n, Dt as r, E as i, Et as a, H as o, I as s, J as c, K as l, L as u, M as d, N as f, Q as p, R as m, St as h, T as g, Tt as _, U as ee, W as te, X as ne, Y as v, Z as y, _ as b, _t as x, a as re, at as ie, b as ae, c as oe, ct as S, d as se, et as C, ft as ce, gt as le, ht as w, i as ue, it as de, l as fe, lt as pe, mt as T, nt as me, ot as he, pt as E, rt as D, st as ge, t as _e, u as ve, ut as ye, v as be, vt as O, w as xe, wt as Se, x as Ce, xt as k, yt as A } from "./chunks/framework7-interaction-policy-DZ008jdW.js";
import { t as j } from "./chunks/i18n-DLGEYIfr.js";
import { c as M, f as we, i as Te, m as Ee, n as De, p as Oe, r as ke, t as Ae, u as je } from "./chunks/gallery-timeline-session-B34jMBHJ.js";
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
var nr = C("<img/>"), rr = C("<span class=\"album-image-error\" role=\"status\"> </span>"), ir = C("<span class=\"album-image-pending\"> </span>"), ar = C("<div class=\"album-image\"><!></div>");
function or(e, t) {
	_(t, !1);
	let n = i(t, "item", 8), a = i(t, "session", 8), o = i(t, "index", 8), s = xe(), c = A(), l = A(""), m = A(""), h = A(!1), te = A(!1);
	function ne(e) {
		a().markDisplayed(n()), s("load", e);
	}
	g(() => {
		let e = !0, t = !1;
		function r() {
			S(l) && URL.revokeObjectURL(S(l)), k(l, "");
		}
		async function i() {
			if (!(S(h) || S(l))) {
				k(h, !0), k(m, "");
				try {
					let r = await a().prepare(n());
					e && t && (k(te, !a().hasDisplayed(n())), k(l, URL.createObjectURL(r.blob)));
				} catch (t) {
					e && k(m, String(t?.message || t));
				} finally {
					k(h, !1);
				}
			}
		}
		let o = new IntersectionObserver((e) => {
			t = e[0].isIntersecting, t ? i() : r();
		}, { rootMargin: "120px" });
		return o.observe(S(c)), () => {
			e = !1, o.disconnect(), r();
		};
	}), d();
	var b = ar(), re = w(b), ae = (e) => {
		var t = nr();
		let n;
		T((e) => {
			u(t, "src", S(l)), u(t, "alt", e), n = ee(t, 1, "", null, n, { "album-image-first-reveal": S(te) });
		}, [() => (ge(j), ge(o()), ye(() => j("albumImage", { number: o() + 1 })))]), ie("load", t, ne), he(t), p(e, t);
	}, oe = (e) => {
		var t = rr(), n = x(t, !0);
		T(() => y(n, S(m))), p(e, t);
	}, se = (e) => {
		var t = ir(), n = x(t, !0);
		T((e) => y(n, e), [() => (S(h), ge(j), ye(() => S(h) ? j("albumProcessingImage") : j("albumWaiting")))]), p(e, t);
	};
	v(re, (e) => {
		S(l) ? e(ae) : S(m) ? e(oe, 1) : e(se, -1);
	}), r(b), f(b, (e) => k(c, e), () => S(c)), p(e, b), Se();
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
	let g = () => {
		!c || s || p || i || a || (t.currentTime = 0);
	}, _ = () => {
		!c || s || t.seeking || t.readyState < 2 || (d = !0, i || a || r("ready"));
	}, ee = () => {
		i = !0, h();
	}, te = () => {
		i = !1, h();
	}, ne = () => {
		a = !0, h();
	}, v = () => {
		a = !1, h();
	}, y = () => {
		c && !s && r("error");
	}, b = Gn(t, n, {
		resumePlayback: !1,
		onSourceChange: (e) => {
			l++, c = e, d = !1, u = !1, r("loading"), h();
		}
	});
	e.addEventListener("pointerenter", ee), e.addEventListener("pointerleave", te), e.addEventListener("focusin", ne), e.addEventListener("focusout", v), t.addEventListener("error", y), t.addEventListener("loadedmetadata", g), t.addEventListener("loadeddata", _), t.addEventListener("seeked", _), document.addEventListener("visibilitychange", h);
	let x = new IntersectionObserver((e) => {
		o = e[0].isIntersecting, h();
	});
	return x.observe(e), () => {
		s = !0, b(), x.disconnect(), e.removeEventListener("pointerenter", ee), e.removeEventListener("pointerleave", te), e.removeEventListener("focusin", ne), e.removeEventListener("focusout", v), t.removeEventListener("error", y), t.removeEventListener("loadedmetadata", g), t.removeEventListener("loadeddata", _), t.removeEventListener("seeked", _), document.removeEventListener("visibilitychange", h), m();
	};
}
// src/album/AlbumVideo.svelte
var lr = C("<span class=\"album-video\"> </span>"), ur = C("<video class=\"album-video-preview\" loop=\"\" playsinline=\"\" preload=\"none\"></video> <!>", 3);
function dr(e, t) {
	_(t, !1);
	let n = A(), r = i(t, "item", 8), a = A(), o = A("idle"), s = xe();
	g(() => cr(S(a).parentElement, S(a), r(), (e) => {
		k(o, e);
	})), ce(() => ge(r()), () => {
		k(n, sr(r()));
	}), E(), d();
	var c = ur(), l = le(c);
	l.muted = !0, f(l, (e) => k(a, e), () => S(a));
	var m = O(l, 2), h = (e) => {
		var t = lr(), n = x(t);
		T((e) => y(n, `▶ ${e ?? ""}`), [() => (ge(r()), ye(() => String(r().extension).toUpperCase()))]), p(e, t);
	};
	v(m, (e) => {
		S(o) !== "playing" && e(h);
	}), T((e) => {
		u(l, "poster", S(n)), u(l, "aria-label", e);
	}, [() => (ge(j), ye(() => j("albumMutedVideoPreview")))]), ie("loadedmetadata", l, (e) => s("load", e)), p(e, c), Se();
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
var yr = C("<span class=\"album-navbar-title\"> </span>"), br = C("<div class=\"album-navbar-actions\"><span class=\"album-selected-count\" aria-live=\"polite\"> </span> <!> <!> <!> <!> <!></div>"), xr = C("<!> <!>", 1), Sr = C("<div class=\"album-status\" role=\"status\" aria-live=\"polite\"> </div>"), Cr = C("<time class=\"album-post-card-date\"> </time>"), wr = C("<span class=\"album-post-card-time\"> </span>"), Tr = C("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open\"><span class=\"album-post-card-date-line\"><!> <!></span> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\"> </span> <span class=\"album-post-card-meta\"> </span></button></article>"), Er = C("<article class=\"album-post-card\"><button type=\"button\" class=\"album-post-card-open album-continuation\"><!> <span class=\"album-post-card-heading\"> </span> <span class=\"album-post-card-content\" role=\"status\"> </span></button></article>"), Dr = C("<article><div class=\"album-image-frame\"><button type=\"button\" class=\"album-preview\"><!></button> <label class=\"album-select-toggle\"><input type=\"checkbox\"/></label></div> <div class=\"album-tile-footer\"><span> </span></div></article>"), Or = C("<div></div>"), kr = C("<a target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), Ar = C("<header class=\"album-post-dialog-header\"><strong> </strong> <button type=\"button\">✕</button></header> <p class=\"album-post-dialog-meta\"> </p> <p class=\"album-post-dialog-text\"> </p> <!>", 1), jr = C("<!> <section class=\"album-content\"><!> <div class=\"album-grid\"></div></section> <dialog class=\"album-post-dialog\"><!></dialog>", 1);
function Mr(t, i) {
	_(i, !1);
	let ne = tr(), re = matchMedia("(prefers-color-scheme: dark)"), C = A(re.matches), ce = "zoom", he = A(), E = A(null), D = A([]), ge = A([]), ye = A([]), xe = [], M = A(null), ke = A(), N = A(/* @__PURE__ */ new Set()), P = A(""), F = A(!1), I = A(), Me = A([]), L = /* @__PURE__ */ new Map(), Ne, R = A(!1), z = A(""), Pe, B = A(!0);
	function Fe(e) {
		k(E, e);
		let t = Zn(e);
		k(D, t.media), k(ge, t.posts), k(ye, t.tiles), xe = t.postByMediaIndex, Le();
	}
	async function Ie() {
		if (!S(B) || S(R) || S(F) || !S(E)?.timeline?.hasMore) return;
		k(R, !0), k(z, ""), Pe = new AbortController();
		let e = hr(S(ye), S(I)?.clientWidth, L), t = _r(S(I), e);
		async function n(e, t = !1) {
			if (!S(B) || Pe.signal.aborted) return;
			let n = Ae(S(E), e, { allowSameCursor: t });
			Fe(n), await pe(), S(B) && !Pe.signal.aborted && await chrome.storage.session.set({ [Ne]: n });
		}
		try {
			do
				await n(await vr({
					...De(S(E)),
					postCount: gr({
						tiles: S(ye),
						width: S(I)?.clientWidth,
						targetHeight: t,
						measuredRatios: L
					})
				}, Pe.signal, (e) => n(e)), !0);
			while (S(B) && !document.hidden && S(E).timeline.hasMore && hr(S(ye), S(I)?.clientWidth, L) < t);
		} catch (e) {
			S(B) && k(z, String(e?.message || e));
		} finally {
			S(B) && k(R, !1);
		}
	}
	function Le() {
		S(I) && k(Me, Xn(S(ye), S(I).clientWidth, L));
	}
	function Re(e, t) {
		let n = t.currentTarget, r = n.naturalWidth || n.videoWidth, i = n.naturalHeight || n.videoHeight;
		if (!r || !i) return;
		let a = Yn(null, r / i), o = L.get(e);
		if (o != null && Math.abs(o - a) < .01) return;
		let s = S(ye)[e];
		if (s?.kind !== "media") return;
		let c = S(D)[s.mediaIndex];
		c?.width > 0 && c?.height > 0 || (L = new Map(L).set(e, a), Le());
	}
	g(() => {
		let e = ue(chrome.storage, (e) => {
			ce = e;
		}, (e) => {
			k(P, j("albumPreferencesFailed", { message: String(e?.message || e) }));
		}), t = (e) => {
			k(C, e.matches);
		};
		re.addEventListener("change", t);
		let n = new ResizeObserver(Le);
		S(I) && n.observe(S(I));
		let r = !0;
		return Oe(chrome.storage.session, location.href).then(async (e) => {
			if (!r) return;
			Ne = e.key, Fe(fr(e.gallery));
			let t = await er(chrome.storage.session, location.href);
			if (r && t) {
				k(N, new Set(S(D).map((e, t) => t))), k(F, !0), k(he, new AbortController()), k(P, j("albumDownloadAuthorized"));
				try {
					await Te({
						gallery: e.gallery,
						media: S(D),
						selected: S(N),
						asZip: t === "zip",
						permissionsAlreadyGranted: !0,
						session: ne,
						signal: S(he).signal,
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
			r = !1, k(B, !1), e(), n.disconnect(), re.removeEventListener("change", t), S(he)?.abort(), Pe?.abort(new DOMException("Album closed", "AbortError")), Jn(), ne.dispose();
		};
	});
	function ze(e) {
		let t = new Set(S(N));
		t.has(e) ? t.delete(e) : t.add(e), k(N, t);
	}
	function Be() {
		k(N, new Set(S(D).map((e, t) => t)));
	}
	function Ve() {
		k(N, /* @__PURE__ */ new Set());
	}
	async function V(e) {
		try {
			qn(S(D), e, S(E), xe, {
				session: ne,
				wheelMode: () => ce,
				report: (e) => {
					k(P, e);
				}
			}), k(P, "");
		} catch (e) {
			k(P, j("albumViewerFailed", { message: String(e?.message || e) }));
		}
	}
	function H(e) {
		k(M, e), S(ke)?.showModal();
	}
	async function He(e) {
		if (!(S(F) || S(R) || !S(N).size)) {
			k(F, !0), k(he, new AbortController()), k(P, j("downloadPreparing"));
			try {
				await Te({
					gallery: S(E),
					media: S(D),
					selected: S(N),
					asZip: e,
					session: ne,
					signal: S(he).signal,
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
	d(), ae(t, {
		name: "yt-dlp-gui Album",
		id: "me.kannagi.ytdlpgui.album",
		theme: "md",
		get touch() {
			return _e;
		},
		get dark() {
			return S(C);
		},
		children: (t, i) => {
			Ce(t, {
				main: !0,
				children: (t, i) => {
					oe(t, {
						name: "gallery-album",
						class: "album-page",
						children: (t, i) => {
							var d = jr(), g = le(d);
							fe(g, {
								children: (e, t) => {
									var n = xr(), i = le(n);
									ve(i, {
										children: (e, t) => {
											var n = yr(), r = x(n);
											T((e) => y(r, `${(S(E)?.siteName || "Gallery") ?? ""} · ${e ?? ""}`), [() => j("album")]), p(e, n);
										},
										$$slots: { default: !0 }
									});
									var o = O(i, 2);
									se(o, {
										children: (e, t) => {
											var n = br(), i = w(n), o = x(i, !0), s = O(i, 2);
											{
												let e = h(() => S(F) || S(R) || !S(D).length || S(N).size === S(D).length);
												b(s, {
													small: !0,
													outline: !0,
													get disabled() {
														return S(e);
													},
													onClick: Be,
													children: (e, t) => {
														a();
														var n = me();
														T((e) => y(n, e), [() => j("selectAll")]), p(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var c = O(s, 2);
											{
												let e = h(() => S(F) || S(R) || S(N).size === 0);
												b(c, {
													small: !0,
													outline: !0,
													get disabled() {
														return S(e);
													},
													onClick: Ve,
													children: (e, t) => {
														a();
														var n = me();
														T((e) => y(n, e), [() => j("clearSelection")]), p(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var l = O(c, 2);
											{
												let e = h(() => S(F) || S(R) || S(N).size === 0);
												b(l, {
													small: !0,
													fill: !0,
													class: "primary-action",
													get disabled() {
														return S(e);
													},
													onClick: () => He(!1),
													children: (e, t) => {
														a();
														var n = me();
														T((e) => y(n, e), [() => j("download")]), p(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var d = O(l, 2);
											{
												let e = h(() => S(F) || S(R) || S(N).size === 0);
												b(d, {
													small: !0,
													outline: !0,
													get disabled() {
														return S(e);
													},
													onClick: () => He(!0),
													children: (e, t) => {
														a();
														var n = me("ZIP");
														p(e, n);
													},
													$$slots: { default: !0 }
												});
											}
											var f = O(d, 2), m = (e) => {
												b(e, {
													small: !0,
													fill: !0,
													onClick: () => S(he)?.abort(),
													children: (e, t) => {
														a();
														var n = me();
														T((e) => y(n, e), [() => j("stop")]), p(e, n);
													},
													$$slots: { default: !0 }
												});
											};
											v(f, (e) => {
												S(F) && e(m);
											}), r(n), T((e, t) => {
												u(n, "aria-label", e), y(o, t);
											}, [() => j("albumActions"), () => j("albumSelected", {
												count: S(N).size,
												total: S(D).length
											})]), p(e, n);
										},
										$$slots: { default: !0 }
									}), p(e, n);
								},
								$$slots: { default: !0 }
							});
							var _ = O(g, 2), re = w(_), ae = (e) => {
								var t = Sr(), n = x(t, !0);
								T(() => y(n, S(P))), p(e, t);
							};
							v(re, (e) => {
								S(P) && e(ae);
							});
							var oe = O(re, 2);
							l(oe, 5, () => S(Me), (e) => e.id, (t, i) => {
								var a = Or();
								l(a, 5, () => S(i).items, (e) => e.index, (t, a) => {
									let l = h(() => S(ye)[S(a).index]);
									var d = e(), f = le(d), g = (e) => {
										let t = h(() => S(ge)[S(l).postIndex]);
										var n = Tr(), s = w(n), c = w(s), d = w(c), f = (e) => {
											var n = Cr(), r = x(n, !0);
											T(() => {
												u(n, "datetime", S(t).dateOnly), y(r, S(t).dateOnly);
											}), p(e, n);
										};
										v(d, (e) => {
											S(t).dateOnly && e(f);
										});
										var m = O(d, 2), g = (e) => {
											var n = wr(), r = x(n, !0);
											T(() => y(r, S(t).timeOnly)), p(e, n);
										};
										v(m, (e) => {
											S(t).timeOnly && e(g);
										}), r(c);
										var _ = O(c, 2), ee = x(_, !0), te = O(_, 2), ne = x(te, !0), b = O(te, 2), re = x(b, !0);
										r(s), r(n), T((e, t, r) => {
											o(n, S(i).justified ? `flex: ${S(a).ratio} 1 0%;` : `flex: 0 0 ${S(a).width}px;`), y(ee, e), y(ne, t), y(re, r);
										}, [
											() => S(t).creator || S(t).title || S(t).siteName || j("post"),
											() => S(t).description || S(t).title || j("postViewInfo"),
											() => j("galleryMediaCount", { count: S(t).count })
										]), de("click", s, () => H(S(t))), p(e, n);
									}, _ = (e) => {
										var t = Er(), n = w(t), s = w(n), c = (e) => {
											be(e, { size: 32 });
										};
										v(s, (e) => {
											S(R) && e(c);
										});
										var l = O(s, 2), u = x(l, !0), d = O(l, 2), f = x(d, !0);
										r(n), r(t), te(t, (e, t) => pr?.(e, t), () => ({
											load: Ie,
											enabled: S(B) && S(E).timeline.hasMore && !S(R) && !S(F) && !S(z)
										})), T((e, r) => {
											o(t, S(i).justified ? `flex: ${S(a).ratio} 1 0%;` : `flex: 0 0 ${S(a).width}px;`), n.disabled = S(R) || S(F) || !S(E).timeline.hasMore, y(u, e), y(f, r);
										}, [() => S(R) ? j("albumReading") : S(E).timeline.hasMore ? S(z) ? j("albumReadRetry") : j("albumReadMore") : j("albumReadDone"), () => S(z) || (S(E).timeline.hasMore ? j("albumReadHint") : j("albumNoMore"))]), de("click", n, Ie), p(e, t);
									}, b = (e) => {
										let t = h(() => S(l).mediaIndex), d = h(() => S(D)[S(t)]);
										var f = Dr(), g = w(f), _ = w(g), te = w(_), b = (e) => {
											dr(e, {
												get item() {
													return S(d);
												},
												$$events: { load: (e) => Re(S(a).index, e.detail) }
											});
										}, re = n(() => we(S(d))), ie = (e) => {
											or(e, {
												get item() {
													return S(d);
												},
												get session() {
													return ne;
												},
												get index() {
													return S(t);
												},
												$$events: { load: (e) => Re(S(a).index, e.detail) }
											});
										};
										v(te, (e) => {
											S(re) ? e(b) : e(ie, -1);
										}), r(_);
										var ae = O(_, 2), oe = w(ae);
										s(oe), r(ae), r(g);
										var se = O(g, 2), C = w(se), ce = x(C, !0);
										r(se), r(f), T((e, t, n, r, s, c) => {
											ee(f, 1, e), o(f, S(i).justified ? `flex: ${S(a).ratio} 1 0%;` : `flex: 0 0 ${S(a).width}px;`), u(_, "aria-label", t), m(oe, n), oe.disabled = S(F) || S(R) && S(E).timeline?.postStart === 1, u(oe, "aria-label", r), u(C, "title", s), y(ce, c);
										}, [
											() => c(S(N).has(S(t)) ? "album-tile selected" : "album-tile"),
											() => j("albumViewItem", { number: S(t) + 1 }),
											() => S(N).has(S(t)),
											() => j("albumSelectItem", { number: S(t) + 1 }),
											() => Ee(S(d), S(t)),
											() => Ee(S(d), S(t))
										]), de("click", _, () => V(S(t))), de("change", oe, () => ze(S(t))), p(e, f);
									};
									v(f, (e) => {
										S(l).kind === "post" ? e(g) : S(l).kind === "continue" ? e(_, 1) : e(b, -1);
									}), p(t, d);
								}), r(a), T(() => {
									ee(a, 1, c(S(i).justified ? "album-row justified" : "album-row")), o(a, `height: ${S(i).height}px`);
								}), p(t, a);
							}), r(oe), f(oe, (e) => k(I, e), () => S(I)), r(_);
							var C = O(_, 2), ce = w(C), ue = (e) => {
								var t = Ar(), i = le(t), a = w(i), o = x(a, !0), s = O(a, 2);
								r(i);
								var c = O(i, 2), l = x(c, !0), d = O(c, 2), f = x(d, !0), m = O(d, 2), h = (e) => {
									var t = kr(), n = x(t);
									T((e) => {
										u(t, "href", S(M).sourcePageUrl), y(n, `${e ?? ""} ↗`);
									}, [() => j("postOpenOriginal")]), p(e, t);
								}, g = n(() => je(S(M).sourcePageUrl));
								v(m, (e) => {
									S(g) && e(h);
								}), T((e, t, n, r) => {
									y(o, e), u(s, "aria-label", t), y(l, n), y(f, r);
								}, [
									() => S(M).creator || S(M).siteName || j("postInfo"),
									() => j("postCloseInfo"),
									() => [S(M).date, j("galleryMediaCount", { count: S(M).count })].filter(Boolean).join(" · "),
									() => S(M).description || S(M).title || j("postEmpty")
								]), de("click", s, () => S(ke)?.close()), p(e, t);
							};
							v(ce, (e) => {
								S(M) && e(ue);
							}), r(C), f(C, (e) => k(ke, e), () => S(ke)), T((e, t) => {
								u(_, "aria-label", e), u(oe, "aria-label", t);
							}, [() => j("albumMedia"), () => j("albumGrid")]), ie("close", C, () => k(M, null)), p(t, d);
						},
						$$slots: { default: !0 }
					});
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), Se();
}
D(["click", "change"]), t.use(re), ne(Mr, { target: document.getElementById("app") });
