import { a as e, i as t, n, o as r, t as i } from "./define-BqP0n86U-B8L_hLdz.js";
// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/displacement-Axzsg7f9.js
var a = {
	panel: {
		frost: 3,
		density: 65,
		sat: 125,
		mix: 0,
		hue: "#739ad0"
	},
	crystal: {
		frost: 0,
		density: 47,
		sat: 115,
		mix: 8,
		hue: "#78dfef"
	},
	frost: {
		frost: 10,
		density: 69,
		sat: 98,
		mix: 12,
		hue: "#bfdbff"
	},
	dusk: {
		frost: 6,
		density: 71,
		sat: 110,
		mix: 30,
		hue: "#79499f"
	}
}, o = Object.entries(a).map(([e, t]) => `
  :host([material="${e}" i]) {
    --vi-frost: ${t.frost}px;
    --vi-density: ${t.density}%;
    --vi-sat: ${t.sat}%;
    --vi-pane: color-mix(in srgb, ${t.hue} ${t.mix}%, var(--vi-base, light-dark(#deebff, #070f20)));
    --vi-soft: light-dark(#344761, #dce5f4);
    --vi-tile: light-dark(#ffffff70, #111c3445);
  }
`).join(""), s = e`
  ${t(o)}
  :host([material="crystal" i]) {
    --vi-soft: light-dark(#172e47, #edf6ff);
    border-color: light-dark(#23385359, #effaff6b);
    box-shadow: var(--vi-window-shadow, 0 8px 24px #05173340, 0 1px 4px #07152938);
    text-shadow: 0 1px 3px light-dark(#fff9, #031026aa);
  }
  :host([material="dusk" i]) {
    --vi-ink: light-dark(#241935, #fffaff);
    --vi-soft: light-dark(#402953, #ebddff);
    --vi-tile: light-dark(#fff9, #21153961);
    --vi-line: light-dark(#3c22503d, #f1ddff47);
  }
`;
function c(e, t, n) {
	return Math.max(t, Math.min(e, n));
}
var l = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1]
}, u = "http://www.w3.org/2000/svg", d = 0;
function f() {
	return typeof CSS < "u" && CSS.supports("backdrop-filter", "blur(1px) url(#vitra-displacement)");
}
function p(e) {
	let t = e.ownerDocument, n = e.getRootNode(), r = n instanceof ShadowRoot ? n : t, i = t.createElementNS(u, "svg"), a = t.createElementNS(u, "filter");
	do
		a.id = "vitra-displacement-" + ++d;
	while (r.getElementById(a.id));
	a.setAttribute("filterUnits", "userSpaceOnUse"), a.setAttribute("primitiveUnits", "userSpaceOnUse"), a.setAttribute("color-interpolation-filters", "sRGB"), a.setAttribute("x", "0"), a.setAttribute("y", "0");
	let o = t.createElementNS(u, "feImage");
	o.setAttribute("x", "0"), o.setAttribute("y", "0"), o.setAttribute("preserveAspectRatio", "none"), o.setAttribute("result", "map");
	let s = t.createElementNS(u, "feDisplacementMap");
	s.setAttribute("in", "SourceGraphic"), s.setAttribute("in2", "map"), s.setAttribute("xChannelSelector", "R"), s.setAttribute("yChannelSelector", "G"), a.append(o, s), i.style.cssText = "position:fixed;width:0;height:0;pointer-events:none;overflow:hidden", i.setAttribute("aria-hidden", "true"), i.setAttribute("data-vi-defs", ""), i.append(a), (r instanceof ShadowRoot ? r : t.body).append(i);
	let c = "url(#" + a.id + ")", l = "", f = !1;
	function p(e, t) {
		for (let n of [a, o]) n.setAttribute("width", String(e)), n.setAttribute("height", String(t));
	}
	return {
		update: function(e, n, r, i, a) {
			if (!n || !r || n * r > 16777216) return "";
			if (e === l) return f ? c : "";
			l = e, f = !1;
			let u = t.createElement("canvas");
			u.width = n, u.height = r;
			let d = u.getContext("2d"), m;
			if (!d) return "";
			try {
				let e = d.createImageData(n, r);
				a(e.data), d.putImageData(e, 0, 0), m = u.toDataURL();
			} catch (e) {
				if (e instanceof DOMException || e instanceof RangeError) return "";
				throw e;
			} finally {
				u.width = u.height = 0;
			}
			return m === "data:," ? "" : (p(n, r), o.setAttribute("href", m), s.setAttribute("scale", String(i)), f = !0, c);
		},
		resize: p,
		destroy: () => i.remove()
	};
}
function m(e) {
	return Math.sqrt(Math.sqrt(Math.max(0, 1 - (1 - e) ** 4)));
}
function h(e) {
	let t = c(e / 5, 0, 1), n = m(t), r = (m(Math.min(1, t + .001)) - n) * 920, i = r / Math.hypot(1, r) / 1.5;
	return 4 * Math.tanh(n * 4.6 * (r - i / Math.sqrt(1 - i * i)) / 4);
}
function g(e) {
	if (!f()) return () => {};
	let t = p(e), n = e.querySelector(":scope > .bar, :scope > [slot=\"titlebar\"]") ?? e.shadowRoot?.querySelector("[part~=\"titlebar\"], .bar"), r = e.style.getPropertyValue("--refraction"), i = "", a = 0;
	function o() {
		let r = e.offsetWidth, a = e.offsetHeight;
		if (!r || !a) return;
		let o = n ? n.offsetHeight + 1 : 0, s = getComputedStyle(e), c = parseFloat(s.getPropertyValue("--vi-frame-r")), l = Math.min(Number.isFinite(c) ? c : parseFloat(s.borderTopLeftRadius) || 0, r / 2, a / 2), u = Math.ceil(Math.max(5, l)), d = [
			r,
			a,
			o,
			l
		].join(":");
		if (i === d) return;
		i = d;
		let f = t.update(d, r, a, 8, (e) => {
			new Uint32Array(e.buffer).fill(0xff008080);
			for (let t = 0; t < a; t++) {
				let n = t + .5 - a / 2, i = o - t - .5;
				for (let s = 0; s < r; s++) {
					s === u && r > 2 * u && t >= u && t < a - u && Math.abs(t - o) > 6 && (s = r - u);
					let c = s + .5 - r / 2, d = Math.abs(c) - r / 2 + l, f = Math.abs(n) - a / 2 + l, p = Math.max(d, 0), m = Math.max(f, 0), g = Math.hypot(p, m), _ = l - g - Math.min(0, Math.max(d, f)), v = i >= 0 && i < 5 && _ > 5;
					if (_ < 0 || !v && _ >= 5) continue;
					let y = v ? 0 : g ? p / g * Math.sign(c) : d > f ? Math.sign(c) : 0, b = v ? 1 : g ? m / g * Math.sign(n) : d > f ? 0 : Math.sign(n), x = h(v ? i : _) * 255 / 8, S = 4 * (t * r + s);
					e[S] = 127.5 - y * x, e[S + 1] = 127.5 - b * x;
				}
			}
		});
		e.style.setProperty("--refraction", f || "blur(0px)");
	}
	let s = new ResizeObserver(() => {
		if (!i) return o();
		t.resize(e.offsetWidth, e.offsetHeight), clearTimeout(a), a = window.setTimeout(o, 48);
	});
	return s.observe(e, { box: "border-box" }), n && s.observe(n, { box: "border-box" }), o(), () => {
		clearTimeout(a), s.disconnect(), t.destroy(), e.style.setProperty("--refraction", r);
	};
}
function _(e, t, n, r, i, a, o) {
	if (i === 1 && !o) return "";
	let s = [
		t,
		n,
		r,
		i,
		a,
		o
	].join(":"), l = Math.max(1, Math.ceil(Math.max(t, n) * (1 - 1 / i) + 2 * o));
	return e.update(s, t, n, l, (e) => {
		let s = Math.ceil(Math.max(a, r));
		i === 1 && new Uint32Array(e.buffer).fill(0xff008080);
		for (let u = 0; u < n; u++) for (let d = 0; d < t; d++) {
			i === 1 && d === s && u >= s && u < n - s && t > 2 * s && (d = t - s);
			let f = d + .5 - t / 2, p = u + .5 - n / 2, m = Math.abs(f) - t / 2 + r, h = Math.abs(p) - n / 2 + r, g = Math.max(m, 0), _ = Math.max(h, 0), v = Math.sqrt(g * g + _ * _), y = r - v - Math.min(Math.max(m, h), 0), b = v ? g / v * Math.sign(f) : m > h ? Math.sign(f) : 0, x = v ? _ / v * Math.sign(p) : m > h ? 0 : Math.sign(p), S = c(1 - y / a, 0, 1), C = o * S * S * (2 - S), w = 4 * (u * t + d);
			e[w] = 255 * (.5 + (f * (1 / i - 1) - b * C) / l), e[w + 1] = 255 * (.5 + (p * (1 / i - 1) - x * C) / l), e[w + 3] = 255;
		}
	});
}
// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/lens-xAg9N3Eu.js
var v = {
	type: Number,
	reflect: !0,
	useDefault: !0
};
function y(e, t, n, r) {
	return Number.isFinite(e) ? c(e, t, n) : r;
}
var b = class extends i {
	static properties = {
		material: { reflect: !0 },
		frost: {
			type: Number,
			reflect: !0,
			attribute: "blur"
		},
		saturation: {
			type: Number,
			reflect: !0
		},
		density: {
			type: Number,
			reflect: !0
		},
		refraction: v,
		thickness: v,
		radius: v,
		zoom: v,
		bezel: v,
		shine: v,
		stroke: v,
		angle: v,
		shadow: v,
		tint: v,
		ambient: v
	};
	static styles = [e`
      :host {
        display: block;
        box-sizing: border-box;
        position: relative;
        border-radius: var(--_vi-radius);
        color: var(--vi-ink, light-dark(#13263e, #f5f7ff));
        border: 1px solid var(--vi-line, light-dark(#28467829, #ffffff29));
        --_vi-tinted: color-mix(in srgb, var(--vi-accent, #3477eb) var(--_vi-tint),
          var(--vi-pane, light-dark(#deebff, #070f20)));
        --_vi-fill: color-mix(in srgb, var(--_vi-tinted)
                       var(--_vi-density), transparent);
        --_vi-paint: linear-gradient(var(--light), rgb(255 255 255 / calc(var(--_vi-ambient) * .15)),
          transparent 38%, rgb(255 255 255 / calc(var(--_vi-ambient) * .04))), var(--_vi-fill);
        background: var(--vi-window-bg, var(--_vi-paint));
        --_vi-filters: blur(var(--_vi-blur)) saturate(var(--_vi-sat));
        -webkit-backdrop-filter: var(--vi-window-filter, var(--_vi-filters));
        backdrop-filter: var(--vi-window-filter, var(--_vi-map, blur(0px)) var(--_vi-filters));
        box-shadow: var(--vi-window-shadow, 0 18px 54px #04112733, 0 3px 10px #04112711);
      }
      :host([hidden]) { display: none }
      :host::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        background: var(--vi-button-sheen, linear-gradient(var(--light), #fff3, transparent 26%, transparent 75%, #c6eaff19));
        box-shadow: var(--vi-window-shadow, inset 0 0 0 var(--stroke) #e2f9ff9c, inset 0 0 var(--shade) #03183166);
        opacity: var(--shine);
      }
      @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
        :host { background-color: var(--vi-panel, light-dark(#f7fbffed, #101929ed)) }
      }
    `, s];
	map;
	observer;
	frame = 0;
	constructor() {
		super(), this.refraction = .65, this.thickness = 6, this.radius = 18, this.zoom = 1, this.bezel = 8, this.shine = .32, this.stroke = 1, this.angle = 225, this.shadow = 5, this.tint = 0, this.ambient = 0;
	}
	connectedCallback() {
		super.connectedCallback(), f() && (this.map = p(this), this.observer = new ResizeObserver(this.refresh), this.observer.observe(this, { box: "border-box" }), this.refresh());
	}
	disconnectedCallback() {
		this.observer?.disconnect(), this.map?.destroy(), this.map = void 0, this.style.removeProperty("--_vi-map"), cancelAnimationFrame(this.frame), this.frame = 0, super.disconnectedCallback();
	}
	willUpdate() {
		let e = this.style;
		e.setProperty("--_vi-radius", y(this.radius, 0, 16384, 18) + "px"), e.setProperty("--_vi-blur", this.frost != null && Number.isFinite(this.frost) ? c(this.frost, 0, 100) + "px" : "var(--vi-frost, 3px)"), e.setProperty("--_vi-sat", this.saturation != null && Number.isFinite(this.saturation) ? c(this.saturation, 0, 300) + "%" : "var(--vi-sat, 125%)"), e.setProperty("--_vi-density", this.density != null && Number.isFinite(this.density) ? c(this.density, 0, 100) + "%" : "var(--vi-density, 65%)"), e.setProperty("--stroke", y(this.stroke, 0, 32, 1) + "px"), e.setProperty("--shade", y(this.shadow, 0, 64, 5) + "px"), e.setProperty("--shine", String(y(this.shine, 0, 1, .32))), e.setProperty("--light", y(this.angle, -360, 360, 225) + "deg"), e.setProperty("--_vi-tint", y(this.tint, 0, 1, 0) * 100 + "%"), e.setProperty("--_vi-ambient", String(y(this.ambient, 0, 2, 0))), this.refresh();
	}
	refresh = () => {
		this.map && !this.frame && (this.frame = requestAnimationFrame(() => {
			this.frame = 0;
			let e = this.offsetWidth, t = this.offsetHeight;
			if (!this.map || !e || !t) return;
			let n = Math.min(e, t) / 2, r = Math.min(n, parseFloat(getComputedStyle(this).borderTopLeftRadius) || 0), i = Math.min(n, y(this.bezel, .5, 1024, 8)), a = y(this.refraction, 0, 1, .65) * y(this.thickness, 0, 120, 6), o = y(this.zoom, 1, 3, 1), s = _(this.map, e, t, r, o, i, a);
			this.style.setProperty("--_vi-map", s || "blur(0px)");
		}));
	};
	render() {
		return n`<slot></slot>`;
	}
};
r("vi-glass", b);
var x = class extends b {
	static properties = { locked: {
		type: Boolean,
		reflect: !0
	} };
	static styles = [b.styles, e`
      :host {
        position: absolute;
        z-index: 1;
        top: 0;
        left: 0;
        width: min(284px, 100%);
        height: min(178px, 100%);
        cursor: grab;
        touch-action: none;
        user-select: none;
        outline-offset: 4px;
        border: none;
        --vi-window-bg: initial;
        --vi-window-filter: initial;
        --vi-window-shadow: initial;
        --vi-button-sheen: initial;
        box-shadow: 0 9px 25px #06132533, inset 0 0 0 var(--stroke) #ffffff55;
      }
      :host(:not([material])) {
        --vi-frost: 0px;
        --vi-sat: 120%;
        --vi-pane: #eef9ff;
        --vi-density: 5%;
        --_vi-fill: color-mix(in srgb, var(--vi-accent, #3477eb) var(--_vi-tint),
          rgb(238 249 255 / var(--_vi-density)));
      }
      :host(:focus) { z-index: 2 }
      :host(:focus-visible) { outline: 2px solid var(--vi-accent, #3477eb) }
      :host(:active) { cursor: grabbing }
      :host([locked]) { pointer-events: none }
    `];
	grab;
	lifetime;
	bounds;
	constructor() {
		super(), this.locked = !1, this.refraction = .72, this.thickness = 13, this.zoom = 1.18, this.radius = 44, this.bezel = 34, this.shine = 100 / 130, this.stroke = 2, this.shadow = 13, this.ambient = .95;
	}
	connectedCallback() {
		super.connectedCallback();
		let { signal: e } = this.lifetime = new AbortController();
		this.hasAttribute("aria-label") || this.setAttribute("aria-label", "Lens"), this.hasAttribute("role") || this.setAttribute("role", "group"), this.addEventListener("pointerdown", this.start, { signal: e }), this.addEventListener("pointermove", this.drag, { signal: e }), this.addEventListener("lostpointercapture", this.stop, { signal: e }), this.addEventListener("keydown", this.keyboard, { signal: e }), this.ownerDocument.defaultView?.addEventListener("resize", this.constrain, { signal: e }), this.bounds = new ResizeObserver(this.constrain), this.bounds.observe(this), this.offsetParent && this.bounds.observe(this.offsetParent);
	}
	disconnectedCallback() {
		this.stop(), this.bounds?.disconnect(), this.lifetime?.abort(), super.disconnectedCallback();
	}
	updated(e) {
		e.has("locked") && (this.locked && this.stop(), this.tabIndex = this.locked ? -1 : 0);
	}
	moveTo(e, t) {
		if (!Number.isFinite(e) || !Number.isFinite(t)) return;
		let n = this.ownerDocument.documentElement, r = this.offsetParent, i = !r || r === this.ownerDocument.body ? n : r, a = c(e, 0, Math.max(0, i.clientWidth - this.offsetWidth)), o = c(t, 0, Math.max(0, i.clientHeight - this.offsetHeight));
		(a !== this.offsetLeft || o !== this.offsetTop) && (Object.assign(this.style, {
			left: a + "px",
			top: o + "px",
			right: "auto",
			bottom: "auto"
		}), this.dispatchEvent(new CustomEvent("vi-move", {
			bubbles: !0,
			composed: !0,
			detail: {
				x: a,
				y: o
			}
		})));
	}
	constrain = () => {
		this.offsetWidth && this.offsetHeight && this.moveTo(this.offsetLeft, this.offsetTop);
	};
	start = (e) => {
		if (this.locked || this.grab || e.button !== 0 || e.defaultPrevented || e.target instanceof Element && e.target.closest("button, input, select, textarea, a")) return;
		let t = this.getBoundingClientRect();
		t.width && t.height && (this.focus({ preventScroll: !0 }), this.grab = {
			pointer: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			left: this.offsetLeft,
			top: this.offsetTop,
			scaleX: this.offsetWidth / t.width,
			scaleY: this.offsetHeight / t.height
		}, this.setPointerCapture(e.pointerId));
	};
	drag = (e) => {
		let t = this.grab;
		t && t.pointer === e.pointerId && !this.locked && this.moveTo(t.left + (e.clientX - t.x) * t.scaleX, t.top + (e.clientY - t.y) * t.scaleY);
	};
	stop = () => {
		this.grab && this.hasPointerCapture(this.grab.pointer) && this.releasePointerCapture(this.grab.pointer), this.grab = void 0;
	};
	keyboard = (e) => {
		let t = Object.hasOwn(l, e.key) && l[e.key];
		if (!t || this.locked || e.target !== this || e.defaultPrevented) return;
		e.preventDefault();
		let n = e.shiftKey ? 20 : 4;
		this.moveTo(this.offsetLeft + t[0] * n, this.offsetTop + t[1] * n);
	};
};
r("vi-lens", x);
export { b as VitraGlass, x as VitraLens, g as attachRim, a as glassMaterials, s as glassStyles };
