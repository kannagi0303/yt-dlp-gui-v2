import { a as e, i as t, n, r, t as i } from "./controller-0p5v5-km-p2gUWQyo.js";
import { a, n as o, o as s, t as c } from "./define-BqP0n86U-B8L_hLdz.js";
// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/aura-C26X4Xxn.js
function l(t, r, i, a, o, s, c) {
	let { body: l } = document, { x: u, y: d, side: f, dpr: p } = a, m = l.classList.contains("day"), h = l.classList.contains("flat"), g = c && matchMedia("(prefers-color-scheme: light)").matches, _ = r.power / 100 * i.opacity;
	function v(e, n) {
		let a = t.createRadialGradient(i.x, i.y, 0, i.x, i.y, e);
		for (let e = 0; e <= 20; e++) {
			let t = e / 20, i = n ? 1 - t * t * (3 - 2 * t) : 1 - t, o = Math.round(255 * i ** (r.falloff / 50));
			a.addColorStop(t, r.hue + o.toString(16).padStart(2, "0"));
		}
		return a;
	}
	let y = v(r.reach, !1), b = v(r.reach * 96 / 110, !0);
	function x(e) {
		return e.width > 0 && e.height > 0 && e.right >= u && e.left <= u + f && e.bottom >= d && e.top <= d + f;
	}
	function S(e, n = !1, a = !1) {
		let o = e.getBoundingClientRect();
		if (!x(o)) return;
		let s = getComputedStyle(e), l = s.borderTopLeftRadius, u = Math.min((parseFloat(l) || 0) * (l.endsWith("%") ? Math.min(o.width, o.height) / 100 : 1), o.width / 2, o.height / 2);
		if (n && (t.beginPath(), t.roundRect(o.x, o.y, o.width, o.height, u), t.globalCompositeOperation = "destination-out", t.globalAlpha = 1, t.fillStyle = "#000", t.fill(), t.globalCompositeOperation = "source-over"), (c ? s.getPropertyValue("--vi-window-filter").trim() === "none" : h) && !e.matches(".optic,vi-lens")) return;
		let d = c ? r.reach : 32;
		if (i.x <= o.left - d || i.x >= o.right + d || i.y <= o.top - d || i.y >= o.bottom + d || e.matches(".picker")) return;
		let f = a || e.matches(".bar,.handle,header,input,select,progress,.toggle,[data-aura=\"lip\"]"), v = e.matches("nav b,.appicon") ? 1.14 : 1, S = c ? s.colorScheme === "light" || s.colorScheme !== "dark" && g : m, C = f ? .08 : S ? .6 : 60 * v / 255;
		t.strokeStyle = f ? b : y;
		let w = f ? 1.6 : 3 * v, T = Math.ceil(w * p), E = w / T;
		for (let e = 0; e < T; e++) {
			let n = (e + .5) * E, r = n / v;
			if (o.width <= 2 * n || o.height <= 2 * n) break;
			let i = f ? 1 - n / 1.6 : r < .8 ? .2 + r : r < 1.7 ? 1 - .78 * (r - .8) / .9 : .22 * (3 - r) / 1.3;
			t.globalAlpha = Math.min(1, Math.max(0, i * C * _)), t.lineWidth = E, t.beginPath(), t.roundRect(o.x + n, o.y + n, o.width - 2 * n, o.height - 2 * n, Math.max(0, u - n)), t.stroke();
		}
	}
	if (c) {
		t.save(), c.paint(t, x, S), t.restore();
		return;
	}
	let C = [
		...s,
		l.querySelector(".lab"),
		l.querySelector("header"),
		l.querySelector("#status"),
		...l.querySelectorAll(":scope > .optic"),
		l.querySelector("#lensDock"),
		l.querySelector("#inspector"),
		...l.querySelectorAll(":scope > .picker")
	].filter((e) => e !== null), w = n(new Set(o ? [...C, o] : C));
	function T(e, n, r = !1) {
		if (!n) return S(e, !1, r);
		let i = n.getBoundingClientRect();
		x(i) && (t.save(), t.beginPath(), t.rect(i.left, i.top, i.width, i.height), t.clip(), S(e, !1, r), t.restore());
	}
	function E(e) {
		for (let { el: t, clip: n, toggle: r } of w.get(e) ?? []) T(t, n, r);
	}
	if (t.save(), E(l), o) {
		t.save();
		let e = o.getBoundingClientRect();
		t.beginPath(), t.rect(e.left, e.top, e.width, e.height), t.clip();
		for (let e of o.querySelectorAll("button b")) S(e);
		E(o), t.restore();
	}
	for (let n of C) {
		let r = n.getBoundingClientRect();
		if (n.hasAttribute("hidden") || !x(r) || (S(n, !0), n.matches(".optic"))) continue;
		let i = parseFloat(getComputedStyle(n).borderTopLeftRadius) || 0;
		t.save(), t.beginPath(), t.roundRect(r.x, r.y, r.width, r.height, i), t.clip();
		for (let t of n.querySelectorAll(e)) T(t, t.closest("main,.scrollArea,[data-aura-clip]"));
		E(n), t.restore();
	}
	t.restore();
}
var u = "[data-aura-layer],dialog,vi-window,vi-lens,vi-glass,vi-card,vi-panel,vi-toolbar,vi-sidebar,vi-dialog,vi-popover,vi-menu,vi-toast";
function d(e) {
	return Number.parseInt(getComputedStyle(e).zIndex) || 0;
}
var f = class {
	branches;
	host;
	request;
	mutations;
	resize;
	roots = new AbortController();
	constructor(e, t) {
		this.host = e, this.request = t, this.resize = new ResizeObserver(t), this.mutations = new MutationObserver((e) => {
			let n = !1;
			for (let t of e) if (!(t.target instanceof Element && t.target.closest("[data-vi-aura], [data-vi-defs]")) && (n = !0, t.type === "childList" || t.attributeName?.startsWith("data-aura"))) {
				this.branches = void 0;
				break;
			}
			n && t();
		});
	}
	destroy() {
		this.roots.abort(), this.mutations.disconnect(), this.resize.disconnect(), this.branches = void 0;
	}
	invalidate = () => {
		this.branches = void 0, this.request();
	};
	observe(e) {
		this.mutations.observe(e, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"style",
				"class",
				"hidden",
				"open",
				"mode",
				"surface",
				"data-aura",
				"data-aura-layer",
				"data-aura-clip"
			]
		});
		let t = this.roots.signal;
		e.addEventListener("slotchange", this.invalidate, { signal: t }), e.addEventListener("scroll", this.request, {
			capture: !0,
			passive: !0,
			signal: t
		});
	}
	index() {
		this.destroy(), this.roots = new AbortController(), this.observe(this.host), this.resize.observe(this.host);
		let e = (t, n) => {
			let r = i(t);
			r && this.observe(r);
			let a = t instanceof HTMLSlotElement ? t.assignedElements({ flatten: !0 }) : (r ?? t).children, o = [];
			for (let t of a) {
				if (t.matches("vi-aura,svg,style,script,template,[data-vi-aura],[data-vi-defs]")) continue;
				let r = t.matches(u), i = r || t.matches("button,select,input,textarea,progress,summary,[data-aura]"), a = e(t, n || t.localName === "vi-toggle");
				(i || a.length) && (i && this.resize.observe(t), o.push({
					el: t,
					solid: r,
					target: i,
					toggle: n,
					children: a
				}));
			}
			return o;
		};
		return this.branches = e(this.host, !1), this.branches;
	}
	paint(e, t, n) {
		let r = (i) => {
			let a = i.length > 1 && i.some((e) => e.solid) ? i.map((e) => ({
				b: e,
				z: d(e.el)
			})).sort((e, t) => e.z - t.z).map(({ b: e }) => e) : i;
			for (let { el: i, solid: o, target: s, toggle: c, children: l } of a) {
				if (i.hasAttribute("hidden")) continue;
				let a = getComputedStyle(i);
				if (a.display === "none" || a.visibility === "hidden" || a.opacity === "0" || (s && n(i, o, c), !l.length)) continue;
				if (!(o || i.hasAttribute("data-aura-clip") || a.display !== "contents" && (a.overflowX !== "visible" || a.overflowY !== "visible"))) {
					r(l);
					continue;
				}
				let u = i.getBoundingClientRect();
				t(u) && (e.save(), e.beginPath(), e.roundRect(u.x, u.y, u.width, u.height, parseFloat(a.borderTopLeftRadius) || 0), e.clip(), r(l), e.restore());
			}
		};
		r(this.branches ?? this.index());
	}
}, p = [
	[
		"reach",
		"Radius",
		28,
		245,
		110,
		"px"
	],
	[
		"power",
		"Intensity",
		0,
		180,
		100,
		"%"
	],
	[
		"falloff",
		"Falloff",
		10,
		100,
		50,
		"%"
	],
	[
		"smoothing",
		"Smoothing",
		0,
		100,
		0,
		"%"
	],
	[
		"response",
		"Response",
		0,
		450,
		0,
		"ms"
	]
], m = class {
	lamp = {
		enabled: !0,
		hue: "#ffffff",
		reach: 110,
		power: 100,
		falloff: 50,
		smoothing: 0,
		response: 0
	};
	options;
	canvas;
	ownsCanvas;
	ctx;
	region;
	viewport;
	events = new AbortController();
	reduce = matchMedia("(prefers-reduced-motion: reduce)");
	unsubscribe;
	pointer = {
		x: 0,
		y: 0,
		tx: 0,
		ty: 0,
		inside: !1,
		opacity: 0
	};
	last = 0;
	frame = 0;
	constructor(e) {
		this.options = e;
		let { root: t } = e, n = e.canvas ?? (t ? null : document.body.querySelector("canvas#rimLight"));
		this.ownsCanvas = !n, this.canvas = n ?? document.createElement("canvas");
		let i = this.canvas.getContext("2d");
		if (!i) throw Error("Vitra Aura requires a 2D canvas");
		if (this.ctx = i, this.ownsCanvas && (t || (this.canvas.id = "rimLight"), this.canvas.setAttribute("data-vi-aura", ""), this.canvas.setAttribute("aria-hidden", "true"), this.canvas.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:45;transition:none", document.body.append(this.canvas)), t) {
			this.region = new f(t, this.request);
			let e = this.canvas.parentElement;
			e?.hasAttribute("data-vi-aura") && (this.viewport = e);
		} else this.unsubscribe = r(this.request);
		let { signal: a } = this.events, o = () => {
			this.pointer.inside = !1, this.request();
		}, s = t ?? document.documentElement, c = (e) => {
			let t = e.composedPath().find((e) => e instanceof Element && e.localName === "vi-aura");
			if (t && t !== s) return o();
			let n = this.pointer;
			n.inside || (n.x = e.clientX, n.y = e.clientY), n.inside = !0, n.tx = e.clientX, n.ty = e.clientY, this.request();
		};
		s.addEventListener("pointermove", c, {
			passive: !0,
			capture: !0,
			signal: a
		}), s.addEventListener("pointerdown", c, {
			passive: !0,
			capture: !0,
			signal: a
		}), s.addEventListener("pointerleave", o, { signal: a }), window.addEventListener("blur", o, { signal: a }), window.visualViewport?.addEventListener("resize", this.request, { signal: a }), window.visualViewport?.addEventListener("scroll", this.request, { signal: a }), window.addEventListener("pointercancel", o, { signal: a }), window.addEventListener("pointerup", (e) => e.pointerType === "touch" ? o() : this.request(), { signal: a });
		for (let e of [
			"scroll",
			"resize",
			"click",
			"keydown",
			"transitionend",
			"animationend",
			"input",
			"pointerdown"
		]) window.addEventListener(e, this.request, {
			capture: !0,
			signal: a
		});
	}
	reset() {
		for (let [e, , , , t] of p) this.lamp[e] = t;
		this.lamp.enabled = !0, this.lamp.hue = "#ffffff", this.request();
	}
	request = () => {
		(this.pointer.opacity || this.pointer.inside && this.lamp.enabled) && !this.frame && !this.events.signal.aborted && (this.frame = requestAnimationFrame(this.paint));
	};
	destroy() {
		this.events.abort(), this.unsubscribe?.(), this.region?.destroy(), cancelAnimationFrame(this.frame), this.ctx.resetTransform(), this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height), this.ownsCanvas && this.canvas.remove();
	}
	paint = (e) => {
		let { pointer: t, lamp: n, ctx: r, canvas: i } = this;
		this.frame = 0;
		let a = Math.min(48, e - this.last || 16);
		this.last = e;
		let o = n.enabled && t.inside ? 1 : 0, s = this.reduce.matches || this.options.root && getComputedStyle(this.options.root).getPropertyValue("--vi-duration").trim() === "0ms", c = s || !n.smoothing ? 1 : 1 - Math.exp(-a / n.smoothing);
		t.x += (t.tx - t.x) * c, t.y += (t.ty - t.y) * c, t.opacity += (o - t.opacity) * (s || !n.response ? 1 : 1 - Math.exp(-a * 3 / n.response));
		let u = 2 * n.reach + 6, d = Math.min(2, devicePixelRatio), f = Math.ceil(u * d);
		if ((i.width !== f || i.height !== f) && (i.width = i.height = f, i.style.width = i.style.height = u + "px"), r.resetTransform(), r.clearRect(0, 0, i.width, i.height), !o && t.opacity < .004) {
			t.opacity = 0;
			return;
		}
		let p = Math.round(t.x - u / 2), m = Math.round(t.y - u / 2);
		if (this.viewport) {
			let e = this.viewport.getBoundingClientRect();
			if (!e.width || !e.height) return;
			let t = this.viewport.offsetWidth / e.width, n = this.viewport.offsetHeight / e.height;
			i.style.transform = `translate(${(p - e.x) * t}px,${(m - e.y) * n}px) scale(${t},${n})`;
		} else i.style.transform = "translate(" + p + "px," + m + "px)";
		r.setTransform(d, 0, 0, d, -p * d, -m * d);
		let h = this.region ? null : document.body.querySelector("nav");
		l(r, n, t, {
			x: p,
			y: m,
			side: u,
			dpr: d
		}, h, this.options.windows?.() ?? [], this.region), (Math.abs(t.opacity - o) > .004 || Math.hypot(t.x - t.tx, t.y - t.ty) > .15 || this.options.animating?.() || h?.getAnimations({ subtree: !0 }).length) && this.request();
	};
};
function h(e, t, n, r) {
	return Number.isFinite(e) ? Math.max(t, Math.min(n, e)) : r;
}
var g = class extends c {
	static properties = {
		disabled: {
			type: Boolean,
			reflect: !0
		},
		color: {
			reflect: !0,
			useDefault: !0
		},
		intensity: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		reach: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		falloff: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		smoothing: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		response: {
			type: Number,
			reflect: !0,
			useDefault: !0
		}
	};
	static styles = a`
    :host { display: block; position: relative }
    :host([hidden]) { display: none }
    [data-vi-aura] {
      position: absolute;
      inset: 0;
      overflow: hidden;
      overflow: clip;
      border-radius: inherit;
      pointer-events: none;
      z-index: 2147483646;
    }
    canvas { position: absolute; top: 0; left: 0; transform-origin: 0 0 }
  `;
	engine;
	constructor() {
		super(), this.disabled = !1, this.color = "#ffffff", this.intensity = 1, this.reach = 110, this.falloff = .5, this.smoothing = 0, this.response = 0;
	}
	connectedCallback() {
		super.connectedCallback(), this.requestUpdate();
	}
	disconnectedCallback() {
		this.engine?.destroy(), this.engine = void 0, super.disconnectedCallback();
	}
	updated() {
		if (!this.isConnected) return;
		let e = this.renderRoot.querySelector("canvas");
		this.engine ??= new m({
			root: this,
			canvas: e
		});
		let t = this.engine.lamp, n = this.color?.trim() ?? "";
		t.hue = /^#[\da-f]{6}$/i.test(n) ? n : /^#[\da-f]{3}$/i.test(n) ? n.replace(/[\da-f]/gi, "$&$&") : "#ffffff", t.enabled = !this.disabled, t.power = h(this.intensity, 0, 1.8, 1) * 100, t.reach = h(this.reach, 1, 300, 110), t.falloff = h(this.falloff, .1, 1, .5) * 100, t.smoothing = h(this.smoothing, 0, 100, 0), t.response = h(this.response, 0, 450, 0), this.engine.request();
	}
	render() {
		return o`<slot></slot><div data-vi-aura aria-hidden="true"><canvas></canvas></div>`;
	}
};
s("vi-aura", g);
export { m as Aura, t as AuraController, g as VitraAura, p as lightSpecs };
