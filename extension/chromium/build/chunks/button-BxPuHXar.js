import { a as e, n as t, o as n, r, t as i } from "./define-BqP0n86U-B8L_hLdz.js";
import { i as a } from "./controller-0p5v5-km-p2gUWQyo.js";
// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/if-defined-BeQmpq0m.js
var o = (e) => e ?? r, s = class extends i {
	static formAssociated = !0;
	static shadowRootOptions = {
		...i.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		disabled: {
			type: Boolean,
			reflect: !0
		},
		required: {
			type: Boolean,
			reflect: !0
		},
		name: { reflect: !0 },
		value: {},
		label: {},
		ariaName: { attribute: "aria-label" },
		formDisabled: { state: !0 }
	};
	internals = this.attachInternals?.();
	initialState = null;
	error = "";
	constructor() {
		super(), this.disabled = !1, this.required = !1, this.formDisabled = !1, this.label = "", new a(this), this.addEventListener("click", (e) => {
			e.composedPath()[0] === this && (e.stopImmediatePropagation(), !this.unavailable && !e.defaultPrevented && this.field?.click());
		});
	}
	get field() {
		return this.renderRoot?.querySelector("input:checked:enabled") ?? this.renderRoot?.querySelector("button, input:enabled, select, textarea");
	}
	get accessibleLabel() {
		return this.label || this.ariaName || this.labels?.[0]?.textContent?.trim() || void 0;
	}
	get unavailable() {
		return this.disabled || this.formDisabled;
	}
	get form() {
		return this.internals?.form ?? null;
	}
	get labels() {
		return this.internals?.labels;
	}
	get validity() {
		return this.internals?.validity;
	}
	get validationMessage() {
		return this.internals?.validationMessage ?? "";
	}
	get willValidate() {
		return this.internals?.willValidate ?? !1;
	}
	checkValidity() {
		return this.internals?.checkValidity?.() ?? !0;
	}
	reportValidity() {
		return this.internals?.reportValidity?.() ?? !0;
	}
	setCustomValidity(e) {
		this.error = e, this.syncForm();
	}
	focus(e) {
		this.field?.focus(e);
	}
	get formValue() {
		return String(this.value ?? "");
	}
	get stateValue() {
		return this.formValue;
	}
	get missing() {
		return this.required && !this.formValue;
	}
	restoreValue(e) {
		this.value = e ?? "";
	}
	formDisabledCallback(e) {
		this.formDisabled = e;
	}
	formResetCallback() {
		this.restoreValue(this.initialState), this.syncForm();
	}
	formStateRestoreCallback(e) {
		typeof e == "string" && this.restoreValue(e);
	}
	firstUpdated(e) {
		this.initialState = this.stateValue;
	}
	updated(e) {
		this.syncForm();
	}
	syncForm() {
		let e = this.internals;
		if (!e?.setFormValue) return;
		e.setFormValue(this.unavailable ? null : this.formValue, this.stateValue);
		let t = this.field;
		!this.unavailable && this.error ? e.setValidity({ customError: !0 }, this.error, t ?? void 0) : !this.unavailable && t?.willValidate && !t.validity.valid ? e.setValidity(t.validity, t.validationMessage, t) : !this.unavailable && this.missing ? e.setValidity({ valueMissing: !0 }, "Please select an option.", t ?? void 0) : e.setValidity({});
	}
	emit(e) {
		this.dispatchEvent(new Event(e, {
			bubbles: !0,
			composed: !0
		}));
	}
	forward(e) {
		this.syncForm(), e.composed || this.emit(e.type);
	}
}, c = class extends s {
	static properties = {
		...s.properties,
		checked: {
			type: Boolean,
			reflect: !0
		}
	};
	constructor() {
		super(), this.checked = !1, this.value = "on";
	}
	get formValue() {
		return this.checked ? this.value : null;
	}
	get stateValue() {
		return this.checked ? "1" : "0";
	}
	get missing() {
		return this.required && !this.checked;
	}
	restoreValue(e) {
		this.checked = e === "1";
	}
}, l = e`
  :host {
    display: inline-flex;
    vertical-align: middle;
    min-width: 0;
    max-width: 100%;
    border-radius: var(--vi-control-r, calc(6px * var(--vi-scale, 1)));
    color: var(--vi-ink, inherit);
    font: 400 var(--vi-ui-text, calc(13px * var(--vi-scale, 1))) var(--vi-font, 'Segoe UI', sans-serif);
    accent-color: var(--vi-accent, #3477eb);
  }
  :host([hidden]) {
    display: none;
  }
  :is(input,textarea,select,button) {
    margin: 0;
    box-sizing: border-box;
    min-width: 0;
    color: inherit;
    font: inherit;
    transition-property: color, background-color, border-color, box-shadow;
    transition-duration: var(--vi-duration, 360ms);
    transition-timing-function: var(--vi-easing, ease);
  }
  :is(input,textarea,select,button):disabled {
    opacity: 0.45;
    cursor: default;
  }
  :focus-visible {
    outline: 2px solid var(--vi-accent, #50baff);
    outline-offset: 2px;
  }
  :host(:user-invalid) :is(input,textarea,select) {
    border-color: #e54b68;
  }
  @media (prefers-reduced-motion: reduce) {
    :is(input,textarea,select,button) { transition: none; }
  }
`, u = e`
  ${l}
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--vi-gap, calc(5px * var(--vi-scale, 1)));
    width: 100%;
    min-width: calc(64px * var(--vi-scale, 1));
    height: var(--vi-action-h, calc(25px * var(--vi-scale, 1)));
    cursor: pointer;
    border-radius: inherit;
    padding: 0 var(--vi-action-pad, calc(8px * var(--vi-scale, 1)));
    border: var(--vi-hair, 0.85px) solid var(--vi-line, color-mix(in srgb, currentColor 16%, transparent));
    background-color: var(--vi-button-bg, var(--vi-tile, color-mix(in srgb, currentColor 7%, transparent)));
    background-image: var(
      --vi-button-sheen,
      linear-gradient(180deg, #ffffff12, transparent 26%, transparent 79%, #0000000d)
    );
    box-shadow: var(--vi-button-shadow, inset 0 1px var(--vi-edge, #ffffff45), inset 0 -1px #0002);
  }
  button:hover:enabled {
    filter: brightness(1.12);
  }
  button:active:enabled {
    filter: brightness(0.89);
  }
  :host([primary]) button,
  :host([variant='solid']) button,
  :host([checked]) button {
    background-color: color-mix(in srgb, var(--vi-accent, #3477eb) 84%, #081830);
    color: white;
    text-shadow: none;
  }
`;
e`
  ${l}
  input, select, textarea {
    width: 100%;
    padding: 0 var(--vi-action-pad, calc(8px * var(--vi-scale, 1)));
    height: var(--vi-action-h, calc(25px * var(--vi-scale, 1)));
    border: var(--vi-hair, .85px) solid var(--vi-line, #7d92ac55);
    border-radius: inherit;
    background-color: var(--vi-button-bg, var(--vi-tile, #8090a519));
    box-shadow: var(--vi-button-shadow, inset 0 1px var(--vi-edge, #ffffff45));
  }
  :is(input, select, textarea):enabled:hover {
    border-color: color-mix(in srgb, var(--vi-accent, #3477eb) 55%, transparent);
  }
`;
// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/busy-CeKx44TK.js
var d = e`
  [part='spinner'] {
    display: inline-block;
    flex: none;
    width: var(--vi-spinner-size, 1em);
    height: var(--vi-spinner-size, 1em);
    border-radius: 50%;
    background: repeating-conic-gradient(currentColor 0 13deg, transparent 13deg 30deg);
    mask-image: radial-gradient(circle, transparent 34%, black 39%),
      conic-gradient(transparent 0%, black 88%);
    mask-composite: intersect;
    animation: spin 900ms steps(12) infinite;
    animation-duration: var(--_vi-reduced-duration, 900ms);
  }
  @keyframes spin { to { transform:rotate(1turn); } }
  @media (prefers-reduced-motion: reduce) {
    [part='spinner'] { animation: none; }
  }
`, f = {
	search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
	check: "m4 12 5 5L20 6",
	"chevron-down": "m5 9 7 7 7-7",
	plus: "M4 12h16M12 4v16",
	minus: "M4 12h16",
	close: "M5 5l14 14M19 5 5 19",
	settings: "M3 6h7m5 0h6M3 18h3m5 0h10M15 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM11 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
	menu: "M4 6h16M4 12h16M4 18h16",
	"arrow-right": "M4 12h16m-7-7 7 7-7 7",
	star: "m12 2 3.1 6.5L22 9.6l-5 5 1.2 7L12 18.2l-6.2 3.4 1.2-7-5-5 6.9-1.1Z",
	play: "m6 3 14 9-14 9Z",
	pause: "M8 4v16M16 4v16",
	heart: "M12 21C7 17 2 13 2 8a5.4 5.4 0 0 1 10-2 5.4 5.4 0 0 1 10 2c0 5-5 9-10 13Z",
	sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
	moon: "M20.5 14A9 9 0 1 1 10 3.5 8.2 8.2 0 0 0 20.5 14Z"
};
function p(e) {
	return Object.hasOwn(f, e) ? t`<svg part="icon" viewBox="0 0 24 24" width="1.12em" height="1.12em" fill="none"
    stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d=${f[e]}></path>
  </svg>` : null;
}
// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/button.js
var m = class extends s {
	static properties = {
		...s.properties,
		primary: {
			type: Boolean,
			reflect: !0
		},
		variant: { reflect: !0 },
		icon: {},
		type: {},
		loading: {
			type: Boolean,
			reflect: !0
		},
		state: { reflect: !0 }
	};
	static styles = [
		u,
		d,
		e`
      :host([variant='compact']) button {
        min-width: 0;
        padding-inline: calc(5px * var(--vi-scale, 1));
        height: calc(21px * var(--vi-scale, 1));
      }
      :host([variant='surface']) button {
        background: var(--vi-panel, #8090a520);
        box-shadow: none;
      }
      button[aria-busy='true'] { opacity: .85; }
      svg { flex: none; }
    `
	];
	submitting = !1;
	constructor() {
		super(), this.primary = !1, this.loading = !1, this.type = "button", this.value = "", this.state = "ready", this.variant = "default";
	}
	get busy() {
		return this.loading || this.state === "loading" || this.state === "cancel";
	}
	get unavailable() {
		return super.unavailable || this.state === "disabled" || this.busy && this.state !== "cancel";
	}
	get missing() {
		return !1;
	}
	get formValue() {
		return this.submitting ? this.value : null;
	}
	formResetCallback() {}
	activate(e) {
		if (this.unavailable) return;
		if (this.state === "cancel") {
			this.dispatchEvent(new Event("cancel", {
				bubbles: !0,
				composed: !0
			}));
			return;
		}
		let t = this.form;
		t && this.type !== "button" && queueMicrotask(() => {
			if (!(e.defaultPrevented || t !== this.form || this.unavailable)) {
				if (this.type === "reset") return t.reset();
				if (this.type === "submit") {
					this.submitting = !0, this.syncForm();
					try {
						t.requestSubmit();
					} finally {
						this.submitting = !1, this.syncForm();
					}
				}
			}
		});
	}
	render() {
		return t`<button type="button" part="button" ?disabled=${this.unavailable}
      aria-label=${o(this.accessibleLabel)} aria-busy=${String(this.busy)} @click=${this.activate}>
      ${this.busy ? t`<span aria-hidden="true" part="spinner"></span>` : this.icon ? p(this.icon) : null}
      <slot></slot>
    </button>`;
	}
};
n("vi-button", m);
export { c as n, u as r, d as t };
