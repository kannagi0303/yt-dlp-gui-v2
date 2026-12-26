import { a as e, i as t, n, o as r, t as i } from "./chunks/define-BqP0n86U-B8L_hLdz.js";
import { n as a, r as o } from "./chunks/button-BxPuHXar.js";
import { t as s } from "./chunks/i18n-DqsKgUCh.js";
import { n as c } from "./chunks/glass-CMvoJg33.js";
// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/theme-DgzVGVDO.js
var l = class extends i {
	static properties = {
		mode: {
			reflect: !0,
			useDefault: !0
		},
		surface: {
			reflect: !0,
			useDefault: !0
		},
		motion: {
			reflect: !0,
			useDefault: !0
		},
		accent: {
			reflect: !0,
			useDefault: !0
		},
		scale: {
			type: Number,
			reflect: !0,
			useDefault: !0
		}
	};
	static styles = [t(":host,[data-vi-theme]{--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light dark only;--vi-ink:var(--lightningcss-light,#13263e)var(--lightningcss-dark,#f5f7ff);--vi-soft:var(--lightningcss-light,#485b73)var(--lightningcss-dark,#c1cce0);--vi-panel:var(--lightningcss-light,#f7fbffce)var(--lightningcss-dark,#101929c9);--vi-line:var(--lightningcss-light,#28467829)var(--lightningcss-dark,#ffffff29);--vi-tile:var(--lightningcss-light,#fff8)var(--lightningcss-dark,#ffffff10);--vi-edge:var(--lightningcss-light,#ffffffed)var(--lightningcss-dark,#ffffff45);--vi-base:var(--lightningcss-light,#deebff)var(--lightningcss-dark,#070f20);--_vi-accent:#3477eb;--vi-accent:var(--_vi-accent);--_vi-scale:1;--vi-scale:var(--_vi-scale);--vi-font:\"Segoe UI\", sans-serif;--vi-ui-text:calc(13px * var(--vi-scale));--vi-gap:calc(5px * var(--vi-scale));--vi-action-h:calc(25px * var(--vi-scale));--vi-action-pad:calc(8px * var(--vi-scale));--vi-caption-h:calc(36px * var(--vi-scale));--vi-control-r:calc(6px * var(--vi-scale));--vi-frame-r:calc(13px * var(--vi-scale));--vi-hair:.85px;--vi-pane:var(--vi-base);--vi-density:65%;--vi-frost:3px;--vi-sat:125%;--vi-duration:var(--_vi-reduced-duration,.36s);--vi-easing:ease;--vi-button-bg:initial;--vi-button-shadow:initial;--vi-button-sheen:initial;--vi-window-bg:initial;--vi-window-filter:initial;--vi-window-shadow:initial}@media (prefers-color-scheme:dark){:host,[data-vi-theme]{--lightningcss-light: ;--lightningcss-dark:initial}}:host([mode=dark]),[data-vi-theme=dark]{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark only}:host([mode=light]),[data-vi-theme=light],[data-vi-theme].day{--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light only}:host([surface=flat]),[data-vi-theme].flat{--vi-edge:transparent;--vi-button-bg:color-mix(in srgb, var(--vi-ink) 10%, var(--vi-base));--vi-button-sheen:none;--vi-button-shadow:none;--vi-window-bg:var(--vi-base);--vi-window-filter:none;--vi-window-shadow:none}:host([motion=reduce]){--_vi-reduced-duration:0s}@media (prefers-reduced-motion:reduce){:host,[data-vi-theme]{--_vi-reduced-duration:0s}}"), e`
      :host {
        display: block;
        color: var(--vi-ink);
        accent-color: var(--vi-accent);
        font-family: var(--vi-font);
        font-size: var(--vi-ui-text);
      }
      :host([hidden]) { display: none }
    `];
	constructor() {
		super(), this.mode = "auto", this.surface = "glass", this.motion = "auto", this.accent = "", this.scale = 1;
	}
	willUpdate(e) {
		if (e.has("accent")) {
			let e = this.accent?.trim();
			e && CSS.supports("color", e) ? this.style.setProperty("--_vi-accent", e) : this.style.removeProperty("--_vi-accent");
		}
		e.has("scale") && (Number.isFinite(this.scale) && this.scale > 0 && this.scale !== 1 ? this.style.setProperty("--_vi-scale", String(this.scale)) : this.style.removeProperty("--_vi-scale"));
	}
	render() {
		return n`<slot></slot>`;
	}
};
r("vi-theme", l);
// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/toggle.js
var u = class extends a {
	static styles = [o, e`
      :host {
        flex: none;
        align-items: center;
        gap: var(--vi-gap, 5px);
        border-radius: calc(10px * var(--vi-scale, 1));
      }
      button {
        min-width: 0;
        width: calc(36px * var(--vi-scale, 1));
        height: calc(20px * var(--vi-scale, 1));
        padding: calc(1px * var(--vi-scale, 1));
        justify-content: flex-start;
        background-color: #556276;
      }
      button::before {
        content: '';
        flex: none;
        width: calc(16px * var(--vi-scale, 1));
        height: calc(16px * var(--vi-scale, 1));
        border-radius: 50%;
        background: #fff;
        box-shadow: 0 1px 5px #0005;
        transition: transform calc(var(--vi-duration, 360ms) * 5 / 9) var(--vi-easing, ease);
      }
      :host([checked]) button::before {
        transform: translateX(100%);
      }
      :host([checked]:dir(rtl)) button::before {
        transform: translateX(-100%);
      }
      @media (prefers-reduced-motion: reduce) {
        button::before {
          transition: none;
        }
      }
    `];
	toggle() {
		this.unavailable || (this.checked = !this.checked, this.syncForm(), this.emit("input"), this.emit("change"));
	}
	render() {
		return n`<button
      type="button"
      class="toggle"
      part="button"
      aria-label=${this.accessibleLabel || this.textContent?.trim() || "Toggle"}
      ?disabled=${this.unavailable}
      aria-pressed=${String(this.checked)}
      @click=${this.toggle}
    ></button><slot></slot>`;
	}
};
// src/shared/ui.ts
r("vi-toggle", u), s();
var d = document.querySelector("vi-theme"), f = {
	extensionSurface: [
		"surface",
		"glass",
		"flat"
	],
	extensionMode: [
		"mode",
		"dark",
		"light"
	]
}, p = /* @__PURE__ */ new Set();
function m(e, t) {
	let [n, r, i] = f[e], a = t === i ? i : r;
	d.getAttribute(n) !== a && d.setAttribute(n, a);
}
var h = Object.keys(f);
chrome.storage.onChanged.addListener((e, t) => {
	if (t === "local") for (let t of h) e[t] && (p.add(t), m(t, e[t].newValue));
}), chrome.storage.local.get(h).then((e) => {
	for (let t of h) p.has(t) || m(t, e[t]);
}).catch(() => {}), c();
