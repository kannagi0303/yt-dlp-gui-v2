// node_modules/.pnpm/web-vitra@file+vendor+web-vitra-c26da1a.tgz/node_modules/web-vitra/dist/lib/controller-0p5v5-km.js
var e = ".bar,.handle,.appicon,#lens,button,select,input,textarea,progress,summary,[data-aura]", t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
function r(e) {
	let n = e;
	return t.has(n) && n.renderRoot !== e ? n.renderRoot : e.shadowRoot;
}
function i() {
	for (let e of n) e();
}
function a(e) {
	return n.add(e), () => n.delete(e);
}
var o = class {
	host;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostConnected() {
		t.add(this.host), this.host.renderRoot.addEventListener("scroll", i, !0), i();
	}
	hostUpdated() {
		i();
	}
	hostDisconnected() {
		this.host.renderRoot.removeEventListener("scroll", i, !0), t.delete(this.host), i();
	}
};
function s(e) {
	if (e.assignedSlot) return e.assignedSlot;
	if (e.parentElement) return e.parentElement;
	let t = e.getRootNode();
	return t instanceof ShadowRoot ? t.host : null;
}
function c(n) {
	let r = /* @__PURE__ */ new Map();
	for (let i of t) if (i.ownerDocument === document && i.renderRoot !== i) for (let t of i.renderRoot.querySelectorAll(e)) {
		let e = null, a = null;
		for (let r = s(t); r; r = s(r)) if (r.matches("main,.scrollArea,[data-aura-clip]") && (e ??= r), r === document.body || n.has(r)) {
			a = r;
			break;
		}
		if (!a) continue;
		let o = r.get(a) ?? [];
		o.push({
			el: t,
			clip: e,
			toggle: i.localName === "vi-toggle"
		}), r.set(a, o);
	}
	return r;
}
export { e as a, o as i, c as n, a as r, r as t };
