// src/shared/album-preferences.js
var e = "albumWheelMode";
function t(e) {
	return e === "navigate" ? "navigate" : "zoom";
}
function n(n, r, i = () => {}) {
	let a = !1, o = 0, s = (n, i) => {
		i === "local" && n.albumWheelMode && (o++, r(t(n[e].newValue)));
	};
	n.onChanged.addListener(s);
	let c = o;
	return n.local.get(e).then((n) => {
		!a && o === c && r(t(n[e]));
	}).catch((e) => {
		a || i(e);
	}), () => {
		a = !0, n.onChanged.removeListener(s);
	};
}
export { t as n, n as r, e as t };
