// src/shared/glass.ts
var e = matchMedia("(prefers-reduced-transparency: reduce)"), t = () => e.matches || document.querySelector("vi-theme")?.getAttribute("surface") === "flat", n = () => import("./glass-IyrA1rII.js");
function r() {
	let r = () => {
		t() || (n().catch(() => {}), import("./aura-tFHJ7b6j.js").catch(() => {}));
	};
	requestAnimationFrame(() => setTimeout(r, 0));
	function i() {
		document.querySelectorAll("vi-aura").forEach((e) => e.toggleAttribute("disabled", t())), document.querySelectorAll("dialog[open], :popover-open").forEach((e) => c(e, !0)), r();
	}
	e.addEventListener("change", i), new MutationObserver(i).observe(document.querySelector("vi-theme"), {
		attributes: !0,
		attributeFilter: ["surface"]
	});
}
function i(...e) {
	let n = document.createElement("vi-aura");
	return n.setAttribute("reach", "96"), n.toggleAttribute("disabled", t()), n.append(...e), n;
}
function a(e, t) {
	let n = e.firstChild;
	n instanceof Text && n === e.lastChild ? n.data !== t && (n.data = t) : e.replaceChildren(document.createTextNode(t));
}
function o(e, t = 8) {
	let n = document.createElement("vi-glass");
	return n.className = "glass-panel", n.setAttribute("radius", String(t)), n.setAttribute("blur", "3"), n.setAttribute("density", "52"), n.setAttribute("saturation", "105"), n.setAttribute("bezel", "5"), n.setAttribute("thickness", "5"), n.setAttribute("shine", ".38"), n.setAttribute("ambient", ".28"), n.append(e), n;
}
var s = /* @__PURE__ */ new WeakMap();
function c(e, r) {
	if (s.get(e)?.(), !r || t()) return;
	let i, a = () => {
		s.delete(e), i?.();
	};
	s.set(e, a), requestAnimationFrame(() => {
		n().then(({ attachRim: n }) => {
			e.isConnected && s.get(e) === a && !t() && (i = n(e));
		}).catch(() => {});
	});
}
function l(e) {
	e.replaceChildren(i(...e.childNodes)), e.showModal(), c(e, !0), e.addEventListener("close", () => c(e, !1), { once: !0 });
}
export { l as a, o as i, r as n, a as o, c as r, i as t };
