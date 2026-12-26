import { t as e } from "./chunks/button-BxPuHXar.js";
import { a as t, n, o as r, t as i } from "./chunks/define-BqP0n86U-B8L_hLdz.js";
import { a, i as o, t as s } from "./chunks/glass-CMvoJg33.js";
import { t as c } from "./chunks/icons-Dd5POZh2.js";
import { n as l, t as u } from "./chunks/i18n-DqsKgUCh.js";
import { r as d } from "./chunks/album-preferences-B1HVBD53.js";
import { d as f, i as p, l as m, m as h, n as g, r as ee, s as _, t as te, u as ne } from "./chunks/gallery-timeline-session-Bhomje9v.js";
// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/spinner.js
var re = class extends i {
	static properties = {
		label: {},
		ariaName: { attribute: "aria-label" }
	};
	static styles = [e, t`
      :host { display:inline-flex; vertical-align:middle; color:var(--vi-accent, currentColor); }
      :host([hidden]) { display:none; }
    `];
	render() {
		return n`<span part="spinner" role="status" aria-label=${this.label || this.ariaName || "Loading"}></span>`;
	}
};
r("vi-spinner", re);
// src/image/gallery-image-session.js
function ie() {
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
			t.signal?.addEventListener("abort", l, { once: !0 }), i.add(n), ee(t.item, { signal: n.signal }).then((n) => {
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
// src/album/album-video-sources.js
function ae(e) {
	let t = Array.isArray(e?.fallbackUrls) ? e.fallbackUrls.slice(0, 16) : [];
	return [...new Set([e?.url, ...t].filter(_))];
}
function oe(e, t, { resumePlayback: n = !0, onSourceChange: r = () => {} } = {}) {
	let i = ae(t), a = "";
	function o(e, t, n) {
		h("album-video.source", {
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
// src/album/album-video-preview.js
function se(e) {
	return _(e?.thumbnail) && e.thumbnail !== e.url ? e.thumbnail : "";
}
function ce(e, t, n, r = () => {}) {
	let i = !1, a = !1, o = !1, s = !1, c = "", l = 0, u = !1, d = !1, f = [
		"mp4",
		"webm",
		"mov"
	].includes(String(n.extension).toLowerCase()), p = !!se(n);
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
	}, ee = () => {
		!c || s || t.seeking || t.readyState < 2 || (d = !0, i || a || r("ready"));
	}, _ = () => {
		i = !0, h();
	}, te = () => {
		i = !1, h();
	}, ne = () => {
		a = !0, h();
	}, re = () => {
		a = !1, h();
	}, ie = () => {
		c && !s && r("error");
	}, ae = oe(t, n, {
		resumePlayback: !1,
		onSourceChange: (e) => {
			l++, c = e, d = !1, u = !1, r("loading"), h();
		}
	});
	e.addEventListener("pointerenter", _), e.addEventListener("pointerleave", te), e.addEventListener("focusin", ne), e.addEventListener("focusout", re), t.addEventListener("error", ie), t.addEventListener("loadedmetadata", g), t.addEventListener("loadeddata", ee), t.addEventListener("seeked", ee), document.addEventListener("visibilitychange", h);
	let ce = new IntersectionObserver((e) => {
		o = e[0].isIntersecting, h();
	});
	return ce.observe(e), () => {
		s = !0, ae(), ce.disconnect(), e.removeEventListener("pointerenter", _), e.removeEventListener("pointerleave", te), e.removeEventListener("focusin", ne), e.removeEventListener("focusout", re), t.removeEventListener("error", ie), t.removeEventListener("loadedmetadata", g), t.removeEventListener("loadeddata", ee), t.removeEventListener("seeked", ee), document.removeEventListener("visibilitychange", h), m();
	};
}
// src/album/album-cards.ts
function v(e, t = "", n = "") {
	let r = document.createElement(e);
	return t && (r.className = t), n && (r.textContent = n), r;
}
function le(e, t) {
	let n = v("article", "album-post-card"), r = v("button", "album-post-card-open"), i = v("span", "album-post-card-date-line");
	e.dateOnly && i.append(v("time", "album-post-card-date", e.dateOnly)), e.timeOnly && i.append(v("span", "album-post-card-time", e.timeOnly));
	let o = l("galleryMediaCount", { count: e.count });
	return r.append(i, v("span", "album-post-card-heading", e.creator || e.title || e.siteName || l("post")), v("span", "album-post-card-content", e.description || e.title || l("postViewInfo")), v("span", "album-post-card-meta", o)), r.onclick = () => {
		let n = v("header", "album-post-dialog-header"), r = v("button");
		if (c(r, "x"), r.setAttribute("aria-label", l("postCloseInfo")), r.onclick = () => t.close(), n.append(v("strong", "", e.creator || e.siteName || l("postInfo")), r), t.replaceChildren(n, v("p", "album-post-dialog-meta", [e.date, o].filter(Boolean).join(" · ")), v("p", "album-post-dialog-text", e.description || e.title || l("postEmpty"))), _(e.sourcePageUrl)) {
			let n = v("a", "", l("postOpenOriginal") + " ↗");
			n.href = e.sourcePageUrl, n.target = "_blank", n.rel = "noopener noreferrer", t.append(n);
		}
		a(t);
	}, n.append(r), n;
}
function ue(e, t, n, r, i) {
	let a = v("div", "album-image"), o = v("span", "album-image-pending", l("albumWaiting"));
	a.append(o), e.append(a);
	let s = !1, c = !1, u = "";
	function d() {
		s = !1, u && URL.revokeObjectURL(u), u = "", a.replaceChildren(o);
	}
	async function f() {
		if (!(c || u)) {
			c = !0, o.textContent = l("albumProcessingImage");
			try {
				let { blob: e } = await r.prepare(t);
				if (!s) return;
				let o = v("img", r.hasDisplayed(t) ? "" : "album-image-first-reveal");
				o.alt = l("albumImage", { number: n + 1 }), o.onload = () => {
					o.parentNode === a && (r.markDisplayed(t), i(o.naturalWidth / o.naturalHeight));
				}, u = URL.createObjectURL(e), o.src = u, a.replaceChildren(o);
			} catch (e) {
				o.textContent = e instanceof Error ? e.message : String(e);
			} finally {
				c = !1;
			}
		}
	}
	let p = new IntersectionObserver((e) => {
		s = e[e.length - 1].isIntersecting, s ? f() : d();
	}, { rootMargin: "120px" });
	return p.observe(a), () => {
		p.disconnect(), d();
	};
}
function de(e, t, n, r, i, a) {
	let o = v("article", "album-tile"), s = v("div", "album-image-frame"), c = v("button", "album-preview");
	c.setAttribute("aria-label", l("albumViewItem", { number: t + 1 })), c.onclick = i;
	let u = v("label", "album-select-toggle"), d = v("input");
	d.type = "checkbox", d.setAttribute("aria-label", l("albumSelectItem", { number: t + 1 })), d.onchange = () => a(d.checked), u.append(d);
	let p = v("div", "album-tile-footer"), h = v("span", "", f(e, t));
	h.title = h.textContent || "", p.append(h), s.append(c, u), o.append(s, p);
	let g;
	if (m(e)) {
		let t = v("video", "album-video-preview");
		t.muted = t.loop = t.playsInline = !0, t.preload = "none", t.poster = se(e), t.setAttribute("aria-label", l("albumMutedVideoPreview")), t.onloadedmetadata = () => r(t.videoWidth / t.videoHeight);
		let n = v("span", "album-video", "▶ " + String(e.extension).toUpperCase());
		c.append(t, n), g = ce(c, t, e, (e = "") => {
			n.hidden = e === "playing";
		});
	} else g = ue(c, e, t, n, r);
	return {
		card: o,
		check: d,
		dispose: g
	};
}
// src/album/album-post-stream.js
function fe(e = {}) {
	let t = Array.isArray(e.posts) && e.posts.length ? e.posts : [e], n = [], r = [], i = [], a = [];
	for (let o of t) {
		let t = (Array.isArray(o?.media) ? o.media : []).filter((e) => _(e?.url));
		if (!t.length) continue;
		let s = n.length, c = {
			title: o.title || "",
			creator: o.creator || "",
			description: o.description || "",
			date: o.date || "",
			...pe(o.date),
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
function pe(e = "") {
	let t = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2})?))?/.exec(String(e));
	return {
		dateOnly: t?.[1] || "",
		timeOnly: t?.[2] || ""
	};
}
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/helper.js
function y(e, t) {
	me(e, t, !0);
}
function b(e, t) {
	me(e, t);
}
function me(e, t, n) {
	e.classList[n ? "add" : "remove"](t);
}
function x(e, t, n) {
	n = "" + n, e["_s_" + t] !== n && (e.style.setProperty(t, n), e["_s_" + t] = n);
}
var he = 0;
function ge(e, t) {
	t && (x(e, "transition", "none"), t()), he ||= e.clientTop && 0, t && x(e, "transition", "");
}
function _e(e, t) {
	e.firstChild.nodeValue = t;
}
function ve(e, t) {
	return (t || document).getElementsByClassName(e);
}
function S(e, t, n, r) {
	ye(!0, e, t, n, r);
}
function ye(e, t, n, r, i) {
	t[(e ? "add" : "remove") + "EventListener"](n, r, i || i === !1 ? i : !0);
}
function be(e, t) {
	e.stopPropagation(), t && e.preventDefault();
}
function xe(e, t) {
	let n = C("a"), r = t.src;
	n.href = r, n.download = r.substring(r.lastIndexOf("/") + 1), e.appendChild(n), n.click(), e.removeChild(n);
}
function C(e) {
	return document.createElement(e);
}
function Se(e, t) {
	x(e, "display", t ? "" : "none");
}
function Ce(e, t) {
	x(e, "visibility", t ? "" : "hidden");
}
function w(e, t) {
	x(e, "transition", t ? "" : "none");
}
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/config.js
var we = [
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
], Te = {
	page: 1,
	close: 1,
	autofit: 1,
	"zoom-in": 1,
	"zoom-out": 1,
	prev: 1,
	next: 1,
	fullscreen: 1
}, T = {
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
}, E = C("div");
E.id = "spotlight", E.innerHTML = "<div class=spl-spinner></div><div class=spl-track><div class=spl-scene><div class=spl-pane></div></div></div><div class=spl-header><div class=spl-page> </div></div><div class=spl-progress></div><div class=spl-footer><div class=spl-title> </div><div class=spl-description> </div><div class=spl-button> </div></div><div class=spl-prev></div><div class=spl-next></div>";
// node_modules/.pnpm/spotlight.js@0.7.8/node_modules/spotlight.js/src/js/parser.js
var Ee = {}, De = C("video");
function Oe(e, t, n, r) {
	let i, a;
	if (r !== "node") {
		let e = Object.keys(n);
		for (let o = 0, s; o < e.length; o++) if (s = e[o], s.length > 3 && s.indexOf("src") === 0) {
			if (r === "video") {
				let e = Ee[s];
				if (e) {
					if (e > 0) {
						i = n[s];
						break;
					}
				} else if (De.canPlayType("video/" + s.substring(3).replace("-", "").toLowerCase())) {
					Ee[s] = 1, i = n[s];
					break;
				} else Ee[s] = -1;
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
var ke = {}, Ae = navigator.connection, je = window.devicePixelRatio || 1, D, O, Me, Ne, k, Pe, Fe, Ie, A, Le, Re, ze, Be, Ve, j, M, N, P, He, Ue, F, We, Ge, Ke, qe, Je, Ye, Xe, Ze, Qe, $e, et, tt, nt, rt, it, at, ot, I, L, st, R, ct = C("img"), lt, ut, dt, ft, pt, mt, ht, gt, _t, vt, yt, bt, xt, z, St, B, V, Ct, H, wt;
S(document, "click", Dt);
function Tt() {
	if (I) return;
	I = document.body, lt = t("scene"), ut = t("header"), dt = t("footer"), ft = t("title"), pt = t("description"), mt = t("button"), ht = t("prev"), gt = t("next"), vt = t("page"), bt = t("progress"), xt = t("spinner"), st = [t("pane")], U("close", ln), I[H = "requestFullscreen"] || I[H = "msRequestFullscreen"] || I[H = "webkitRequestFullscreen"] || I[H = "mozRequestFullscreen"] || (H = ""), H ? (wt = H.replace("request", "exit").replace("mozRequest", "mozCancel").replace("Request", "Exit"), _t = U("fullscreen", $t)) : we.pop(), U("autofit", tn), U("zoom-in", nn), U("zoom-out", rn), U("theme", en), yt = U("play", Gt), U("download", cn), S(ht, "click", dn), S(gt, "click", fn);
	let e = t("track");
	S(e, "mousedown", Xt), S(e, "mousemove", Qt), S(e, "mouseleave", Zt), S(e, "mouseup", Zt), S(e, "touchstart", Xt, { passive: !1 }), S(e, "touchmove", Qt, { passive: !0 }), S(e, "touchend", Zt), S(mt, "click", function() {
		et ? et(j, P) : $e && (location.href = $e);
	});
	function t(e) {
		return ke[e] = ve("spl-" + e, E)[0];
	}
}
function U(e, t) {
	let n = C("div");
	return n.className = "spl-" + e, S(n, "click", t), ut.appendChild(n), ke[e] = n;
}
function Et(e) {
	let t = ke[e];
	t && (ut.removeChild(t), ke[e] = null);
}
function Dt(e) {
	let t = e.target.closest(".spotlight");
	if (t) {
		be(e, !0);
		let n = t.closest(".spotlight-group");
		N = ve("spotlight", n);
		for (let e = 0; e < N.length; e++) if (N[e] === t) {
			Ue = n && n.dataset, kt(e + 1);
			break;
		}
	}
}
function Ot(e, t, n) {
	N = e, t && (Ue = t, Ge = t.onshow, Ke = t.onchange, qe = t.onclose, n ||= t.index), kt(n);
}
function kt(e) {
	if (M = N.length, M) {
		I || Tt(), Ge && Ge(e);
		let t = st[0], n = t.parentNode;
		for (let e = st.length; e < M; e++) {
			let r = t.cloneNode(!1);
			x(r, "left", e * 100 + "%"), n.appendChild(r), st[e] = r;
		}
		L || (I.appendChild(E), Lt()), j = e || 1, w(lt), hn(!0), H && It(), sn();
	}
}
function W(e, t) {
	let n = P[e];
	return n === void 0 ? t : (n = "" + n, n !== "false" && (n || t));
}
function At(e) {
	P = {}, Ue && Object.assign(P, Ue), Object.assign(P, e.dataset || e), He = P.media, et = P.onclick, Ze = P.theme, tt = P.class, Ye = W("autohide", !0), F = W("infinite"), We = W("progress", !0), Xe = W("autoslide"), Qe = W("preload", !0), $e = P.buttonHref, nt = Xe && parseFloat(Xe) || 7, Ve || Ze && en(Ze), tt && y(E, tt), tt && ge(E);
	let t = P.control;
	if (t) {
		let e = typeof t == "string" ? t.split(",") : t;
		for (let e = 0; e < we.length; e++) P[we[e]] = !1;
		for (let t = 0; t < e.length; t++) {
			let n = e[t].trim();
			n === "zoom" ? P["zoom-in"] = P["zoom-out"] = !0 : P[n] = !0;
		}
	}
	let n = P.animation;
	if (rt = it = at = !n, ot = !1, n) {
		let e = typeof n == "string" ? n.split(",") : n;
		for (let t = 0; t < e.length; t++) {
			let n = e[t].trim();
			n === "scale" ? rt = !0 : n === "fade" ? it = !0 : n === "slide" ? at = !0 : n && (ot = n);
		}
	}
	Je = P.fit;
}
function jt(e) {
	e ? ge(R, jt) : (w(lt, at), x(R, "opacity", +!it), zt(rt && .8), ot && y(R, ot));
}
function Mt(e) {
	if (L = st[e - 1], R = L.firstChild, j = e, R) on(), Je && y(R, Je), jt(!0), ot && b(R, ot), it && x(R, "opacity", 1), rt && x(R, "transform", ""), x(R, "visibility", "visible"), St && (ct.src = St), Xe && Kt(B);
	else {
		let t = z.media, n = W("spinner", !0);
		if (t === "video") Nt(n, !0), R = C("video"), R.onloadedmetadata = function() {
			R === this && (R.onerror = null, R.width = R.videoWidth, R.height = R.videoHeight, Rt(), Nt(n), Mt(e));
		}, R.poster = P.poster, R.preload = Qe ? "auto" : "metadata", R.controls = W("controls", !0), R.autoplay = P.autoplay, R.playsinline = W("inline"), R.muted = W("muted"), R.src = z.src, L.appendChild(R);
		else if (t === "node") {
			R = z.src, typeof R == "string" && (R = document.querySelector(R)), R && (R._root || (R._root = R.parentNode), Rt(), L.appendChild(R), Mt(e));
			return;
		} else Nt(n, !0), R = C("img"), R.onload = function() {
			R === this && (R.onerror = null, Nt(n), Mt(e), Rt());
		}, R.src = z.src, L.appendChild(R);
		R && (n || x(R, "visibility", "visible"), R.onerror = function() {
			R === this && (un(R), y(xt, "error"), Nt(n));
		});
	}
}
function Nt(e, t) {
	e && me(xt, "spin", t);
}
function Pt() {
	return document.fullscreen || document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement;
}
function Ft() {
	if (Lt(), R && Rt(), H) {
		let e = Pt();
		me(_t, "on", e), e || It();
	}
}
function It() {
	Se(_t, screen.availHeight - window.innerHeight > 0);
}
function Lt() {
	k = E.clientWidth, Pe = E.clientHeight;
}
function Rt() {
	Fe = R.clientWidth, Ie = R.clientHeight;
}
function zt(e) {
	x(R, "transform", "translate(-50%, -50%) scale(" + (e || A) + ")");
}
function G(e, t) {
	x(L, "transform", e || t ? "translate(" + e + "px, " + t + "px)" : "");
}
function Bt(e, t, n) {
	t ? ge(lt, function() {
		Bt(e, !1, n);
	}) : x(lt, "transform", "translateX(" + (-e * 100 + (n || 0)) + "%)");
}
function Vt(e) {
	ye(e, window, "keydown", Ut), ye(e, window, "wheel", Wt), ye(e, window, "resize", Ft), ye(e, window, "popstate", Ht);
}
function Ht(e) {
	L && e.state.spl && ln(!0);
}
function Ut(e) {
	if (L) {
		let t = P["zoom-in"] !== !1;
		switch (e.keyCode) {
			case T.BACKSPACE:
				t && tn();
				break;
			case T.ESCAPE:
				ln();
				break;
			case T.SPACEBAR:
				Xe && Gt();
				break;
			case T.LEFT:
				dn();
				break;
			case T.RIGHT:
				fn();
				break;
			case T.UP:
			case T.NUMBLOCK_PLUS:
			case T.PLUS:
				t && nn();
				break;
			case T.DOWN:
			case T.NUMBLOCK_MINUS:
			case T.MINUS: t && rn();
		}
	}
}
function Wt(e) {
	if (L && P["zoom-in"] !== !1) {
		let t = e.deltaY;
		t = (t < 0 ? 1 : t ? -1 : 0) * .5, t < 0 ? rn() : nn();
	}
}
function Gt(e, t) {
	(typeof e == "boolean" ? e : !B) === !B && (B = B ? clearTimeout(B) : 1, me(yt, "on", B), t || Kt(B));
}
function Kt(e) {
	We && (ge(bt, function() {
		x(bt, "transition-duration", ""), x(bt, "transform", "");
	}), e && (x(bt, "transition-duration", nt + "s"), x(bt, "transform", "translateX(0)"))), e && (B = setTimeout(fn, nt * 1e3));
}
function qt() {
	Ye && (Ct = Date.now() + 2950, V || (y(E, "menu"), Jt(3e3)));
}
function Jt(e) {
	V = setTimeout(function() {
		let e = Date.now();
		e >= Ct ? (b(E, "menu"), V = 0) : Jt(Ct - e);
	}, e);
}
function Yt(e) {
	typeof e == "boolean" && (V = e ? V : 0), V ? (V = clearTimeout(V), b(E, "menu")) : qt();
}
function Xt(e) {
	be(e, !0), Le = !0, Re = !1;
	let t = e.touches;
	(t &&= t[0]) && (e = t), ze = Fe * A <= k, Me = e.pageX, Ne = e.pageY, w(L);
}
function Zt(e) {
	if (be(e), Le) {
		if (!Re) Yt();
		else {
			if (ze && Re) {
				let e = D < -(k / 7) && (j < M || F), t = e || D > k / 7 && (j > 1 || F);
				(e || t) && (Bt(j - 1, !0, D / k * 100), e && fn() || t && dn()), D = 0, G();
			}
			w(L, !0);
		}
		Le = !1;
	}
}
function Qt(e) {
	if (be(e), Le) {
		let t = e.touches;
		(t &&= t[0]) && (e = t);
		let n = (Fe * A - k) / 2;
		D -= Me - (Me = e.pageX), ze || (D > n ? D = n : D < -n && (D = -n), Ie * A > Pe && (n = (Ie * A - Pe) / 2, O -= Ne - (Ne = e.pageY), O > n ? O = n : O < -n && (O = -n))), Re = !0, G(D, O);
	} else qt();
}
function $t(e) {
	let t = Pt();
	(typeof e != "boolean" || e !== !!t) && (t ? document[wt]() : E[H]());
}
function en(e) {
	typeof e != "string" && (e = Ve ? "" : Ze || "white"), Ve !== e && (Ve && b(E, Ve), e && y(E, e), Ve = e);
}
function tn(e) {
	typeof e == "boolean" && (Be = !e), Be = A === 1 && !Be, me(R, "autofit", Be), x(R, "transform", ""), A = 1, D = 0, O = 0, Rt(), w(L), G();
}
function nn(e) {
	let t = A / .65;
	t <= 50 && (on(), D /= .65, O /= .65, G(D, O), an(t));
}
function rn(e) {
	let t = A * .65;
	on(), t >= 1 && (t === 1 ? D = O = 0 : (D *= .65, O *= .65), G(D, O), an(t));
}
function an(e) {
	A = e || 1, zt();
}
function on() {
	Be && tn();
}
function sn() {
	history.pushState({ spl: 1 }, ""), history.pushState({ spl: 2 }, ""), w(E, !0), y(I, "hide-scrollbars"), y(E, "show"), Vt(!0), Lt(), qt(), Xe && Gt(!0, !0);
}
function cn() {
	xe(I, R);
}
function ln(e) {
	setTimeout(function() {
		I.removeChild(E), L = R = z = P = Ue = N = Ge = Ke = qe = et = null;
	}, 200), b(I, "hide-scrollbars"), b(E, "show"), $t(!1), Vt(), history.go(e === !0 ? -1 : -2), St && (ct.src = ""), B && Gt(), R && un(R), V &&= clearTimeout(V), Ve && en(), tt && b(E, tt), qe && qe();
}
function un(e) {
	if (e._root) e._root.appendChild(e), e._root = null;
	else {
		let t = e.parentNode;
		t && t.removeChild(e), e = e.src = e.onerror = "";
	}
}
function dn(e) {
	if (e && qt(), M > 1) {
		if (j > 1) return pn(j - 1);
		if (F) return Bt(M, !0), pn(M);
	}
}
function fn(e) {
	if (e && qt(), M > 1) {
		if (j < M) return pn(j + 1);
		if (F) return Bt(-1, !0), pn(1);
		B && Gt();
	}
}
function pn(e) {
	if (e !== j) {
		B ? (clearTimeout(B), Kt()) : qt();
		let t = e > j;
		return j = e, hn(t), !0;
	}
}
function mn(e) {
	let t = N[j - 1];
	At(t);
	let n = Ae && Ae.downlink, r = Math.max(Pe, k) * je;
	n && n * 1200 < r && (r = n * 1200);
	let i;
	if (z = {
		media: He,
		src: Oe(t, r, P, He),
		title: W("title", t.alt || t.title || (i = t.firstElementChild) && (i.alt || i.title))
	}, St && (ct.src = St = ""), Qe && e && (t = N[j])) {
		let e = t.dataset || t, n = e.media;
		n && n !== "image" || (St = Oe(t, r, e, n));
	}
	for (let e = 0; e < we.length; e++) {
		let t = we[e];
		Se(ke[t], W(t, Te[t]));
	}
}
function hn(e) {
	if (D = 0, O = 0, A = 1, R) {
		if (R.onerror) un(R);
		else {
			let e = R;
			setTimeout(function() {
				e && R !== e && (un(e), e = null);
			}, 650), jt(), G();
		}
	}
	mn(e), Bt(j - 1), b(xt, "error"), Mt(j), w(L), G();
	let t = z.title, n = W("description"), r = W("button"), i = t || n || r;
	i && (t && _e(ft, t), n && _e(pt, n), r && _e(mt, r), Se(ft, t), Se(pt, n), Se(mt, r), x(dt, "transform", Ye === "all" ? "" : "none")), Ye || y(E, "menu"), Ce(dt, i), Ce(ht, F || j > 1), Ce(gt, F || j < M), _e(vt, M > 1 ? j + " / " + M : ""), Ke && Ke(j, P);
}
var gn = {
	init: Tt,
	theme: en,
	fullscreen: $t,
	download: cn,
	autofit: tn,
	next: fn,
	prev: dn,
	goto: pn,
	close: ln,
	zoom: an,
	menu: Yt,
	show: Ot,
	play: Gt,
	addControl: U,
	removeControl: Et
};
// src/album/album-post-info.js
function _n(e = {}) {
	let t = (e) => typeof e == "string" ? e.trim() : "", n = [t(e.creator), t(e.date)].filter(Boolean).join(" · ") || t(e.siteName), r = t(e.description) || t(e.title);
	return {
		title: n === r ? "" : n,
		description: r
	};
}
// src/album/album-spotlight-slides.js
function vn(e, t = {}, n = []) {
	return e.map((e, r) => {
		let i = _n(n[r] || t);
		return {
			src: e.url,
			title: i.title,
			description: i.description,
			...m(e) ? {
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
function yn(e, t, n = window) {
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
function bn(e, t) {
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
// src/album/album-viewer.js
function xn(e) {
	return e.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function Sn(e, t, n = {}, r = [], i = {}) {
	let { session: a, report: o = () => {}, wheelMode: s = () => "zoom" } = i;
	if (m(e[t]) && String(e[t].extension).toLowerCase() === "m3u8") {
		chrome.tabs.create({ url: e[t].url });
		return;
	}
	let c = vn(e, n, r);
	c.map((t, n) => {
		if (m(e[n])) return "";
		let r = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><text x="20" y="40" fill="#8c8c8c">${xn(l("albumProcessingNumber", { number: n + 1 }))}</text></svg>`)}`;
		return a && (t.src = r), r;
	});
	let u = !1, d = -1, f = 0, p = "", h = () => {}, g = () => {};
	async function ee(t) {
		let n = t - 1, r = ++f;
		if (d = n, h(), h = () => {}, m(e[n])) {
			document.getElementById("spotlight")?.removeAttribute("data-album-overlays-hidden");
			let t = document.querySelectorAll("#spotlight .spl-pane")[n]?.querySelector("video");
			t && (h = oe(t, e[n]));
		} else if (a) try {
			let t = await a.prepare(e[n]);
			if (u || d !== n || f !== r) return;
			let i = document.querySelectorAll("#spotlight .spl-pane")[n]?.querySelector("img");
			if (!i) throw Error("Viewer provided no replaceable image element.");
			p && URL.revokeObjectURL(p), p = URL.createObjectURL(t.blob), i.src = p, o(t.xmp ? "" : l("albumOriginalNoXmp"));
		} catch (e) {
			!u && d === n && o(String(e?.message || e));
		}
	}
	let _ = yn(gn, s);
	try {
		gn.show(c, {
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
			onchange: ee,
			onclose: () => {
				u = !0, h(), _(), g(), p && URL.revokeObjectURL(p);
			}
		}), g = bn(document.getElementById("spotlight"), () => d >= 0 && !m(e[d]));
	} catch (e) {
		throw h(), _(), g(), e;
	}
}
function Cn() {
	gn.close();
}
// src/album/album-justified-layout.js
function wn(e, t) {
	let n = Number(e?.width), r = Number(e?.height), i = Number.isFinite(t) && t > 0 ? t : n > 0 && r > 0 ? n / r : 1;
	return Math.max(.2, Math.min(8, i));
}
function Tn(e, t, n = /* @__PURE__ */ new Map(), r = 6) {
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
		let r = wn(e, n.get(t));
		c.push({
			index: t,
			ratio: r
		}), l += r, l * o + a * (c.length - 1) >= i && u(!0);
	}), u(!1), s;
}
// src/album/album-page-forecast.js
var En = 1.5;
function Dn(e, t, n = /* @__PURE__ */ new Map()) {
	e = e.filter((e) => e.kind !== "continue");
	let r = Tn(e, t, n);
	return r.reduce((e, t) => e + t.height, 0) + Math.max(0, r.length - 1) * 6;
}
function On({ tiles: e = [], width: t, targetHeight: n, measuredRatios: r = /* @__PURE__ */ new Map(), limit: i = 10 }) {
	let a = Math.max(1, Math.min(10, Math.floor(i) || 1));
	if (!(t > 0) || !(n > 0)) return 1;
	let o = [], s = /* @__PURE__ */ new Map();
	e.forEach((e, t) => {
		if (e.kind === "continue") return;
		o.push({ ...e });
		let n = s.get(e.postIndex) || [];
		n.push({
			...e,
			width: wn(e, r.get(t)),
			height: 1
		}), s.set(e.postIndex, n);
	});
	let c = [...s.values()].slice(-6).sort((e, n) => Dn(e, t) - Dn(n, t)), l = c.slice(0, Math.max(1, Math.ceil(c.length / 2)));
	if (!c.length) return 1;
	for (let e = 1; e <= a; e++) if (o.push(...l[(e - 1) % l.length]), Dn(o, t, r) >= n) return e;
	return a;
}
function kn(e, t = 0) {
	let n = e?.closest(".page-content");
	if (!n) return 0;
	let r = e.getBoundingClientRect().top - n.getBoundingClientRect().top + n.scrollTop, i = n.scrollTop + n.clientHeight * En - r;
	return Math.max(i, (Number.isFinite(t) ? Math.max(0, t) : 0) + n.clientHeight);
}
// src/album/album-timeline-browse.js
function An(e) {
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
function jn(e, t) {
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
// src/album/album-timeline-client.js
function Mn(e, t, n) {
	return t?.throwIfAborted(), new Promise((r, i) => {
		let a = chrome.runtime.connect({ name: "yt-dlp-gui-timeline-browse" }), o = !1, s = !1, c = Promise.resolve(), u = (e, n) => {
			o || (o = !0, s = !0, t?.removeEventListener("abort", f), a.disconnect(), e ? i(e) : r(n));
		}, d = (e, t) => {
			s || (s = !0, c.then(() => u(e, t), (e) => u(e)));
		}, f = () => u(t.reason);
		t?.addEventListener("abort", f, { once: !0 }), a.onMessage.addListener((e) => {
			s || (e?.event === "post" ? (c = c.then(() => {
				if (!o) return n(e.page);
			}), c.catch((e) => u(e))) : e?.event === "complete" ? d(null, e.page) : e?.event === "error" && d(Error(e.message || l("timelineReadFailed"))));
		}), a.onDisconnect.addListener(() => {
			s || d(Error(chrome.runtime.lastError?.message || l("nativeDisconnected")));
		}), a.postMessage({ request: e }), t?.aborted && f();
	});
}
// src/album/album-auto-download.js
function Nn(e) {
	let t = new URL(e).searchParams.get("download");
	return t === "files" || t === "zip" ? t : null;
}
async function Pn(e, t) {
	let n = new URL(t), r = Nn(t), i = n.searchParams.get("id");
	if (!r || !i || !/^[0-9a-f-]{36}$/i.test(i)) return null;
	let a = `galleryAutoDownload:${i}`;
	return (await e.get(a))[a] === r ? (await e.remove(a), r) : null;
}
// src/album/album.ts
u();
var Fn = document.getElementById("app");
Fn.classList.add("album-page");
var In = v("header", "album-toolbar"), Ln = v("h1", "album-navbar-title"), Rn = v("span", "", l("album"));
c(Ln, "images"), Ln.append(Rn);
var zn = v("div", "album-navbar-actions");
zn.setAttribute("aria-label", l("albumActions"));
var Bn = v("span", "album-selected-count");
Bn.setAttribute("aria-live", "polite"), zn.append(Bn), In.append(Ln, zn);
var Vn = v("main", "page-content");
Vn.setAttribute("aria-label", l("albumMedia"));
var Hn = v("section", "album-content"), Un = v("div", "album-status");
Un.setAttribute("role", "status");
var K = v("div", "album-grid");
K.setAttribute("aria-label", l("albumGrid")), Hn.append(Un, K), Vn.append(Hn);
var Wn = v("dialog", "album-post-dialog");
Fn.replaceChildren(s(o(In, 0)), Vn, Wn);
var Gn = v("article", "album-post-card"), Kn = v("button", "album-post-card-open album-continuation"), qn = v("span", "album-post-card-heading"), Jn = v("span", "album-post-card-content");
Jn.setAttribute("role", "status");
var Yn = document.createElement("vi-spinner");
Kn.append(Yn, qn, Jn), Kn.onclick = br, Gn.append(Kn);
var q = {}, Xn = "", J = {
	posts: [],
	tiles: [],
	media: [],
	postByMediaIndex: []
}, Zn = "zoom", Qn = "", Y = !1, X, $n = new AbortController(), er = ie(), Z = /* @__PURE__ */ new Set(), tr = /* @__PURE__ */ new Map(), nr = /* @__PURE__ */ new Map(), rr = /* @__PURE__ */ new Map(), ir = jn(Gn, {
	enabled: !1,
	load: br
});
function ar(e, t, n) {
	let r = document.createElement("vi-button");
	return r.textContent = t, c(r, e), r.onclick = n, zn.append(r), r;
}
function or() {
	J.media.forEach((e, t) => Z.add(t)), $();
}
var sr = ar("check", l("selectAll"), or), cr = ar("eraser", l("clearSelection"), () => {
	Z.clear(), $();
}), lr = ar("download", l("download"), () => xr(!1)), ur = ar("archive", "ZIP", () => xr(!0)), dr = ar("square", l("stop"), () => X?.abort());
function Q(e = "") {
	Un.textContent = e, Un.hidden = !e;
}
function $() {
	let e = !!X, t = e || Y;
	Bn.textContent = l("albumSelected", {
		count: Z.size,
		total: J.media.length
	}), sr.toggleAttribute("disabled", t || Z.size === J.media.length);
	for (let e of [
		cr,
		lr,
		ur
	]) e.toggleAttribute("disabled", t || !Z.size);
	dr.hidden = !e;
	let n = q.timeline?.hasMore === !0;
	Yn.hidden = !Y, Kn.disabled = t || !n, qn.textContent = l(Y ? "albumReading" : n ? Qn ? "albumReadRetry" : "albumReadMore" : "albumReadDone"), Jn.textContent = Qn || l(n ? "albumReadHint" : "albumNoMore"), ir.update({
		enabled: n && !t && !Qn,
		load: br
	});
	for (let [t, { card: n, check: r }] of nr) r.checked = Z.has(t), r.disabled = e || Y && q.timeline?.postStart === 1, n.classList.toggle("selected", r.checked);
}
function fr(e) {
	Q();
	try {
		let t = {
			session: er,
			wheelMode: () => Zn,
			report: Q
		};
		Sn(J.media, e, q, J.postByMediaIndex, t);
	} catch (e) {
		Q(l("albumViewerFailed", { message: pr(e) }));
	}
}
function pr(e) {
	return e instanceof Error ? e.message : String(e);
}
var mr = 0;
function hr() {
	mr ||= requestAnimationFrame(() => {
		mr = 0, _r();
	});
}
function gr(e) {
	let t = J.tiles[e];
	if (t.kind === "continue") return Gn;
	if (t.kind === "post") {
		let e = t.postIndex;
		return rr.has(e) || rr.set(e, le(J.posts[e], Wn)), rr.get(e);
	}
	let n = t.mediaIndex;
	if (!nr.has(n)) {
		let t = J.media[n];
		nr.set(n, de(t, n, er, (n) => {
			if (t.width && t.height || !Number.isFinite(n) || n <= 0) return;
			let r = wn(null, n);
			Math.abs((tr.get(e) || 0) - r) < .01 || (tr.set(e, r), hr());
		}, () => fr(n), (e) => {
			e ? Z.add(n) : Z.delete(n), $();
		}));
	}
	return nr.get(n).card;
}
function _r() {
	if (!K.clientWidth) return;
	let e = Tn(J.tiles, K.clientWidth, tr);
	for (e.forEach((e, t) => {
		let n = K.children.item(t);
		for (n || (n = v("div", "album-row"), K.append(n)), n.style.height = e.height + "px", e.items.forEach((t, r) => {
			let i = gr(t.index);
			i.style.flex = e.justified ? t.ratio + " 1 0%" : "0 0 " + t.width + "px";
			let a = n.children.item(r);
			a !== i && n.insertBefore(i, a);
		}); n.children.length > e.items.length;) n.lastElementChild.remove();
	}); K.children.length > e.length;) K.lastElementChild.remove();
	$();
}
function vr() {
	nr.forEach(({ dispose: e }) => e()), nr.clear(), rr.clear(), tr.clear();
}
function yr(e) {
	q.timeline?.postStart === 1 && (vr(), Z.clear()), q = e, Rn.textContent = (q.siteName || "Gallery") + " · " + l("album"), document.title = Rn.textContent, J = fe(e), _r();
}
async function br() {
	let { signal: e } = $n;
	if (e.aborted || Y || X || !q.timeline?.hasMore) return;
	Y = !0, Qn = "", $();
	let t = () => Dn(J.tiles, K.clientWidth, tr), n = kn(K, t()), r = async (t, n = !1) => {
		e.throwIfAborted(), yr(te(q, t, { allowSameCursor: n })), await chrome.storage.session.set({ [Xn]: q });
	};
	try {
		do {
			let t = On({
				tiles: J.tiles,
				width: K.clientWidth,
				targetHeight: n,
				measuredRatios: tr
			});
			await r(await Mn({
				...g(q),
				postCount: t
			}, e, r), !0);
		} while (!e.aborted && !document.hidden && q.timeline?.hasMore && t() < n);
	} catch (e) {
		Qn = pr(e);
	} finally {
		Y = !1, e.aborted || $();
	}
}
async function xr(e, t = !1) {
	if (!(Y || X || !Z.size)) {
		X = new AbortController(), Q(l(t ? "albumDownloadAuthorized" : "downloadPreparing")), $();
		try {
			await p({
				gallery: q,
				media: J.media,
				selected: new Set(Z),
				asZip: e,
				permissionsAlreadyGranted: t,
				session: er,
				signal: X.signal,
				progress: Q
			});
		} catch (e) {
			Q(X.signal.aborted ? l("downloadStopped") : l("browserDownloadFailed", { message: pr(e) }));
		} finally {
			X = void 0, $n.signal.aborted || $();
		}
	}
}
var Sr = d(chrome.storage, (e) => {
	Zn = e;
}, (e) => Q(l("albumPreferencesFailed", { message: pr(e) }))), Cr = new ResizeObserver(hr);
Cr.observe(K), window.addEventListener("pagehide", (e) => {
	e.persisted || ($n.abort(), X?.abort(), Cr.disconnect(), ir.destroy(), Sr(), cancelAnimationFrame(mr), Cn(), vr(), er.dispose());
});
async function wr() {
	Q(), $();
	let e = await ne(chrome.storage.session, location.href);
	if ($n.signal.aborted) return;
	let t = await Pn(chrome.storage.session, location.href);
	$n.signal.aborted || (Xn = e.key, yr(An(e.gallery)), t && (or(), await xr(t === "zip", !0)));
}
wr().catch((e) => Q(pr(e)));
