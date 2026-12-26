// src/shared/native-protocol.js
var e = Object.freeze({
	wireVersion: 1,
	capabilities: Object.freeze(["fields.ignore-unknown.v1", "events.ignore-unknown.v1"])
});
function t(t) {
	return {
		...t,
		client: {
			wireVersion: e.wireVersion,
			capabilities: [...e.capabilities]
		}
	};
}
function n(t) {
	return {
		type: "request",
		version: e.wireVersion,
		requestId: crypto.randomUUID(),
		method: t
	};
}
function r(e) {
	let t = e?.protocol;
	return !t || typeof t != "object" ? {
		advertised: !1,
		wireVersion: null,
		capabilities: [],
		limits: {}
	} : {
		advertised: !0,
		wireVersion: Number.isInteger(t.wireVersion) ? t.wireVersion : null,
		capabilities: Array.isArray(t.capabilities) ? t.capabilities.filter((e) => typeof e == "string") : [],
		limits: t.limits && typeof t.limits == "object" ? { ...t.limits } : {}
	};
}
function i(e, t) {
	return a(r(e), t);
}
function a(e, t) {
	return Array.isArray(e?.capabilities) && e.capabilities.includes(t);
}
// src/shared/page-data-settings.js
var o = "usePageDataAcceleration";
function s(e) {
	return e === void 0 || e === !0;
}
async function c() {
	return s((await chrome.storage.local.get(o))[o]);
}
// src/shared/settings-protocol.js
var l = "shared-settings-v1", u = "settings.duplex.v1", d = e.wireVersion;
function f(e, t = {}) {
	return {
		...n(e),
		params: t
	};
}
function p(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function m(e) {
	return e?.type !== "request" || e.version !== d || typeof e.requestId != "string" || !e.requestId || e.requestId.length > 128 || !p(e.params) ? !1 : e.method === "settings.get" || e.method === "settings.update" && p(e.params.settings);
}
function h(e, t, n) {
	return {
		type: "response",
		version: d,
		requestId: e,
		error: {
			code: t,
			message: n
		}
	};
}
export { f as a, c, a as d, n as f, h as i, r as l, l as n, o, t as p, m as r, s, u as t, i as u };
