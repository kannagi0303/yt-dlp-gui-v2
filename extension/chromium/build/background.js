import { C as e, O as t, S as n, T as r, W as i, a, b as o, c as s, d as c, g as l, i as u, j as d, k as f, m as p, n as m, o as h, r as g, s as _, t as v, u as y, v as b, w as x, y as S } from "./chunks/gallery-post-groups-CQI-jOMc.js";
import { n as C } from "./chunks/i18n-DqsKgUCh.js";
import { a as w, l as T, o as E, s as D, t as O } from "./chunks/site-domain-R_r3XLCB.js";
import { a as ee, c as te, f as ne, i as re, m as k, n as ie, o as ae, p as oe, r as se, t as ce } from "./chunks/gallery-timeline-session-Bhomje9v.js";
import { c as le, d as ue, f as de, i as fe, l as A, p as j, r as pe, u as me } from "./chunks/settings-protocol-COM0g0BL.js";
import { t as M } from "./chunks/native-host-DFv8mD2i.js";
import { a as he, i as ge, o as _e, s as ve, t as N } from "./chunks/music-library-CGtTmmIr.js";
// node_modules/.pnpm/pcre2-wasm@10.49.3/node_modules/pcre2-wasm/dist/pcre2.js
async function ye(e = {}) {
	var t = e, n = !!globalThis.window, r = !!globalThis.WorkerGlobalScope, i = import.meta.url;
	if (n || r) try {
		new URL(".", i).href;
	} catch {}
	console.log.bind(console);
	var a = console.error.bind(console), o, s = !1;
	function c() {
		return P.buffer;
	}
	function l() {
		if (!S?.buffer?.resizable) {
			var e = c();
			S = new Int8Array(e), me = new Int16Array(e), t.HEAPU8 = ne = new Uint8Array(e), M = new Int32Array(e), he = new Uint32Array(e), ge = new Float32Array(e), _e = new Float64Array(e), ve = new BigInt64Array(e);
		}
	}
	function u() {
		var e = t.preRun;
		e && (typeof e == "function" && (e = [e]), T.push(...e)), C(T);
	}
	function d() {
		I.__wasm_call_ctors();
	}
	function f() {
		var e = t.postRun;
		e && (typeof e == "function" && (e = [e]), w.push(...e)), C(w);
	}
	function p(e) {
		throw t.onAbort?.(e), e = `Aborted(${e})`, a(e), s = !0, e += ". Build with -sASSERTIONS for more info.", new WebAssembly.RuntimeError(e);
	}
	var m;
	async function h() {
		let e = await fetch(chrome.runtime.getURL("build/pcre2.wasm"));
		if (!e.ok) throw Error("Cannot load PCRE2");
		return new Uint8Array(await e.arrayBuffer());
	}
	function g(e) {
		return e;
	}
	async function _(e) {
		return g(e);
	}
	async function v(e, t) {
		try {
			var n = await _(e);
			return await WebAssembly.instantiate(n, t);
		} catch (e) {
			a(`failed to asynchronously prepare wasm: ${e}`), p(e);
		}
	}
	async function y(e, t, n) {
		return v(t, n);
	}
	function b() {
		return {
			env: F,
			wasi_snapshot_preview1: F
		};
	}
	async function x() {
		function e(e) {
			return I = e.exports, Se(I), l(), I;
		}
		function n(t) {
			return e(t.instance);
		}
		var r = b(), i = t.instantiateWasm;
		return i ? new Promise((t) => {
			i(r, (n) => t(e(n)));
		}) : (m ??= await h(), n(await y(o, m, r)));
	}
	var S, C = (e) => {
		for (; e.length > 0;) e.shift()(t);
	}, w = [], T = [], E = (e) => ye(e), D = () => xe(), O = () => 0x80000000, ee = (e, t) => Math.ceil(e / t) * t, te = (e) => {
		var t = (e - P.buffer.byteLength + 65535) / 65536 | 0;
		try {
			return P.grow(t), l(), 1;
		} catch {}
	}, ne, re = (e) => {
		var t = ne.length;
		e >>>= 0;
		var n = O();
		if (e > n) return !1;
		for (var r = 1; r <= 4; r *= 2) {
			var i = t * (1 + .2 / r);
			if (i = Math.min(i, e + 0x6000000), te(Math.min(n, ee(Math.max(e, i), 65536)))) return !0;
		}
		return !1;
	}, k = (e) => t["_" + e], ie = (e, t) => {
		S.set(e, t);
	}, ae = (e) => {
		for (var t = 0, n = 0; n < e.length; ++n) {
			var r = e.charCodeAt(n);
			r <= 127 ? t++ : r <= 2047 ? t += 2 : r >= 55296 && r <= 57343 ? (t += 4, ++n) : t += 3;
		}
		return t;
	}, oe = (e, t, n, r) => {
		if (!(r > 0)) return 0;
		for (var i = n, a = n + r - 1, o = 0; o < e.length; ++o) {
			var s = e.codePointAt(o);
			if (s <= 127) {
				if (n >= a) break;
				t[n++] = s;
			} else if (s <= 2047) {
				if (n + 1 >= a) break;
				t[n++] = 192 | s >> 6, t[n++] = 128 | s & 63;
			} else if (s <= 65535) {
				if (n + 2 >= a) break;
				t[n++] = 224 | s >> 12, t[n++] = 128 | s >> 6 & 63, t[n++] = 128 | s & 63;
			} else {
				if (n + 3 >= a) break;
				t[n++] = 240 | s >> 18, t[n++] = 128 | s >> 12 & 63, t[n++] = 128 | s >> 6 & 63, t[n++] = 128 | s & 63, o++;
			}
		}
		return t[n] = 0, n - i;
	}, se = (e, t, n) => oe(e, ne, t, n), ce = (e) => be(e), le = (e) => {
		var t = ae(e) + 1, n = ce(t);
		return se(e, n, t), n;
	}, ue = globalThis.TextDecoder && new TextDecoder(), de = (e, t, n, r) => {
		var i = t + n;
		if (r) return i;
		for (; e[t] && !(t >= i);) ++t;
		return t;
	}, fe = (e, t = 0, n, r) => {
		var i = de(e, t, n, r);
		if (i - t > 16 && e.buffer && ue) return ue.decode(e.subarray(t, i));
		for (var a = ""; t < i;) {
			var o = e[t++];
			if (!(o & 128)) a += String.fromCharCode(o);
			else {
				var s = e[t++] & 63;
				if ((o & 224) == 192) a += String.fromCharCode((o & 31) << 6 | s);
				else {
					var c = e[t++] & 63;
					if (o = (o & 240) == 224 ? (o & 15) << 12 | s << 6 | c : (o & 7) << 18 | s << 12 | c << 6 | e[t++] & 63, o < 65536) a += String.fromCharCode(o);
					else {
						var l = o - 65536;
						a += String.fromCharCode(55296 | l >> 10, 56320 | l & 1023);
					}
				}
			}
		}
		return a;
	}, A = (e, t, n) => e ? fe(ne, e, t, n) : "", j = (e, t, n, r, i) => {
		var a = {
			string: (e) => {
				var t = 0;
				return e != null && e !== 0 && (t = le(e)), t;
			},
			array: (e) => {
				var t = ce(e.length);
				return ie(e, t), t;
			}
		};
		function o(e) {
			return t === "string" ? A(e) : t === "boolean" ? !!e : e;
		}
		var s = k(e), c = [], l = 0;
		if (r) for (var u = 0; u < r.length; u++) {
			var d = a[n[u]];
			d ? (l ||= D(), c[u] = d(r[u])) : c[u] = r[u];
		}
		var f = s(...c);
		function p(e) {
			return l && E(l), o(e);
		}
		return f = p(f), f;
	}, pe = (e, t, n, r) => {
		var i = !n || n.every((e) => e === "number" || e === "boolean");
		return t !== "string" && i && !r ? k(e) : (...i) => j(e, t, n, i, r);
	}, me, M, he, ge, _e, ve;
	t.noExitRuntime && t.noExitRuntime, t.print && t.print, t.printErr && (a = t.printErr), t.arguments && t.arguments, t.thisProgram && t.thisProgram;
	var N = t.preInit;
	if (N) for (typeof N == "function" && (t.preInit = N = [N]); N.length > 0;) N.shift()();
	t.ccall = j, t.cwrap = pe, t.getValue = function(e, t = "i8") {
		switch (t.endsWith("*") && (t = "*"), t) {
			case "i1":
			case "i8": return S[e];
			case "i16": return me[e >> 1];
			case "i32": return M[e >> 2];
			case "i64": return ve[e >> 3];
			case "float": return ge[e >> 2];
			case "double": return _e[e >> 3];
			case "*": return he[e >> 2];
			default: p(`invalid type for getValue: ${t}`);
		}
	}, t.UTF8ToString = A, t.lengthBytesUTF8 = ae;
	var ye, be, xe, P;
	function Se(e) {
		t._pcre2_wasm_compile = e.pcre2_wasm_compile, t._pcre2_wasm_error_message = e.pcre2_wasm_error_message, t._pcre2_wasm_match = e.pcre2_wasm_match, t._pcre2_wasm_match_all = e.pcre2_wasm_match_all, t._pcre2_wasm_replace = e.pcre2_wasm_replace, t._pcre2_wasm_free = e.pcre2_wasm_free, t._pcre2_wasm_pattern_info = e.pcre2_wasm_pattern_info, t._malloc = e.malloc, t._free = e.free, e.setThrew, ye = e._emscripten_stack_restore, be = e._emscripten_stack_alloc, xe = e.emscripten_stack_get_current, P = e.memory, e.__indirect_function_table;
	}
	var F = { emscripten_resize_heap: re };
	async function Ce() {
		u();
		var e = t.setStatus;
		e && (e("Running..."), await new Promise((e) => setTimeout(e, 1)), setTimeout(e, 1, "")), s || (d(), t.onRuntimeInitialized?.(), f());
	}
	var I = await x();
	return await Ce(), t;
}
// node_modules/.pnpm/pcre2-wasm@10.49.3/node_modules/pcre2-wasm/js/errors.js
var be = class extends Error {
	constructor(e, t) {
		super(e), this.name = "PCRE2CompileError", this.offset = t;
	}
}, xe = class extends Error {
	constructor(e, t) {
		super(e), this.name = "PCRE2MatchError", this.code = t;
	}
}, P = new TextEncoder(), Se = new TextDecoder();
function F(e, t) {
	let n = e.lengthBytesUTF8(t), r = e._malloc(n + 1);
	return P.encodeInto(t, e.HEAPU8.subarray(r, r + n)), e.HEAPU8[r + n] = 0, {
		ptr: r,
		len: n
	};
}
function Ce(e, t, n) {
	return Se.decode(e.HEAPU8.subarray(t, t + n));
}
function I(e, t) {
	if (t <= 0) return 0;
	let n = P.encode(e);
	return Se.decode(n.subarray(0, t)).length;
}
function we(e) {
	let t = P.encode(e), n = 0, r = 0;
	return (e) => {
		for (e < n && (n = r = 0); n < e; n++) {
			let e = t[n];
			(e & 192) != 128 && (r += e >= 240 ? 2 : 1);
		}
		return r;
	};
}
function L(e, t) {
	if (t <= 0) return 0;
	let n = e.charCodeAt(t - 1), r = e.charCodeAt(t);
	return n >= 55296 && n <= 56319 && r >= 56320 && r <= 57343 && t++, P.encode(e.slice(0, t)).length;
}
var Te = 0xffffffff;
function R(e, t) {
	return t === void 0 ? Te : L(e, t);
}
function Ee(e, t) {
	if (t < -2 && t !== -999) {
		let n = e._malloc(256);
		e.ccall("pcre2_wasm_error_message", "number", [
			"number",
			"number",
			"number"
		], [
			t,
			n,
			256
		]);
		let r = e.UTF8ToString(n);
		throw e._free(n), new xe(`PCRE2 match error: ${r}`, t);
	}
}
function De(e, t, n, r = (t) => e.UTF8ToString(t), i = (e) => e * 4) {
	let a = t;
	for (let t = 0; t < 8; t++) {
		let t = e._malloc(a), o = n(t, a);
		if (o === -999) {
			e._free(t), a = i(a);
			continue;
		}
		let s = r(t, o);
		return e._free(t), {
			rc: o,
			text: s
		};
	}
	throw Error("PCRE2: result too large");
}
// node_modules/.pnpm/pcre2-wasm@10.49.3/node_modules/pcre2-wasm/js/constants.js
var z = {
	CASELESS: 8,
	MULTILINE: 1024,
	DOTALL: 32,
	EXTENDED: 128,
	EXTENDED_MORE: 16777216,
	UTF: 524288,
	UCP: 131072,
	ANCHORED: 0x80000000,
	ENDANCHORED: 536870912,
	UNGREEDY: 262144,
	NO_AUTO_CAPTURE: 8192,
	DUPNAMES: 64,
	DOLLAR_ENDONLY: 16,
	ALLOW_EMPTY_CLASS: 1,
	ALT_BSUX: 2,
	LITERAL: 33554432,
	ALT_EXTENDED_CLASS: 0x8000000,
	FIRSTLINE: 256,
	MATCH_UNSET_BACKREF: 512,
	NEVER_UCP: 2048,
	NEVER_UTF: 4096,
	NEVER_BACKSLASH_C: 1048576,
	MATCH_INVALID_UTF: 67108864,
	USE_OFFSET_LIMIT: 8388608
}, Oe = {
	UNSET_EMPTY: 1024,
	UNKNOWN_UNSET: 2048,
	LITERAL: 32768,
	REPLACEMENT_ONLY: 131072
};
z.CASELESS, z.MULTILINE, z.DOTALL, z.EXTENDED, z.UTF, z.UNGREEDY, z.ANCHORED, z.DOLLAR_ENDONLY;
// node_modules/.pnpm/pcre2-wasm@10.49.3/node_modules/pcre2-wasm/js/regex.js
var ke = new FinalizationRegistry(({ mod: e, ptr: t }) => {
	t && e.ccall("pcre2_wasm_free", null, ["number"], [t]);
}), Ae = new FinalizationRegistry(({ mod: e, ptrs: t }) => {
	for (let n of t) e._free(n);
}), je = class {
	#e;
	#t;
	#n;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n, ke.register(this, {
			mod: e,
			ptr: t
		}, this);
	}
	#r() {
		if (!this.#t) throw Error("PCRE2Regex has been destroyed");
	}
	get pattern() {
		return this.#n;
	}
	test(e, { matchLimit: t = 0, depthLimit: n = 0, offsetLimit: r, startPos: i = 0, matchFlags: a = 0 } = {}) {
		this.#r();
		let o = this.#e, { ptr: s, len: c } = F(o, e), l = L(e, i), u = o.ccall("pcre2_wasm_match", "number", [
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number"
		], [
			this.#t,
			s,
			c,
			0,
			0,
			t,
			n,
			R(e, r),
			l,
			a,
			0,
			0
		]);
		return o._free(s), Ee(o, u), u > 0 || u === -2;
	}
	match(e, t = {}) {
		this.#r();
		let n = this.#e, { ptr: r, len: i } = F(n, e);
		try {
			let n = L(e, t.startPos ?? 0), a = R(e, t.offsetLimit), o = this.#i(r, i, n, a, t, 0, 0);
			return o && (o.index = I(e, o.index)), o;
		} finally {
			n._free(r);
		}
	}
	#i(e, t, n, r, { matchLimit: i = 0, depthLimit: a = 0, matchFlags: o = 0 }, s, c) {
		this.#r();
		let l = this.#e, { rc: u, text: d } = De(l, 16384, (u, d) => l.ccall("pcre2_wasm_match", "number", [
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number"
		], [
			this.#t,
			e,
			t,
			u,
			d,
			i,
			a,
			r,
			n,
			o,
			s,
			c
		]));
		return Ee(l, u), u > 0 || u === -2 ? JSON.parse(d) : null;
	}
	matchAllIterator(e, t = {}) {
		this.#r();
		let n = {
			mod: this.#e,
			ptrs: []
		}, r = this.#a(e, t, n);
		return Ae.register(r, n), r;
	}
	*#a(e, t, n) {
		let r = this.#e, { ptr: i, len: a } = F(r, e), o = r._malloc(12);
		n.ptrs = [i, o];
		try {
			let n = we(e), s = L(e, t.startPos ?? 0), c = R(e, t.offsetLimit), l = 0;
			for (;;) {
				let e = this.#i(i, a, s, c, t, l, o);
				if (!e) break;
				let u = r.getValue(o, "i32") !== 0;
				if (s = r.getValue(o + 4, "i32") >>> 0, l = r.getValue(o + 8, "i32") >>> 0, e.index = n(e.index), yield e, !u) break;
			}
		} finally {
			r._free(i), r._free(o), n.ptrs = [];
		}
	}
	matchAll(e, { matchLimit: t = 0, depthLimit: n = 0, offsetLimit: r, startPos: i = 0, matchFlags: a = 0 } = {}) {
		this.#r();
		let o = this.#e, { ptr: s, len: c } = F(o, e), l = L(e, i);
		try {
			let { rc: i, text: u } = De(o, 65536, (i, u) => o.ccall("pcre2_wasm_match_all", "number", [
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number"
			], [
				this.#t,
				s,
				c,
				i,
				u,
				t,
				n,
				R(e, r),
				l,
				a
			]));
			Ee(o, i);
			let d = i > 0 ? JSON.parse(u) : [], f = we(e);
			for (let e of d) e.index = f(e.index);
			return d;
		} finally {
			o._free(s);
		}
	}
	count(e, { matchLimit: t = 0, depthLimit: n = 0, offsetLimit: r, startPos: i = 0, matchFlags: a = 0 } = {}) {
		this.#r();
		let o = this.#e, { ptr: s, len: c } = F(o, e), l = L(e, i), u = o.ccall("pcre2_wasm_match_all", "number", [
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number",
			"number"
		], [
			this.#t,
			s,
			c,
			0,
			0,
			t,
			n,
			R(e, r),
			l,
			a
		]);
		return o._free(s), Ee(o, u), u;
	}
	search(e, t = {}) {
		let n = this.match(e, t);
		return n === null ? -1 : n.index;
	}
	split(e, t, n = {}) {
		if (t === 0) return [];
		let r = this.matchAll(e, n), i = [], a = 0, o = 0;
		for (let n of r) {
			if (t !== void 0 && o >= t) break;
			let r = n.index + n.match.length;
			if (r !== a && n.index !== e.length) {
				i.push(e.slice(a, n.index));
				for (let e of n.groups) i.push(e ?? void 0);
				a = r, o++;
			}
		}
		return i.push(e.slice(a)), i;
	}
	replace(e, t, n = {}) {
		return this.#o(e, t, !1, n);
	}
	replaceAll(e, t, n = {}) {
		return this.#o(e, t, !0, n);
	}
	#o(e, t, n, { matchLimit: r = 0, depthLimit: i = 0, offsetLimit: a, startPos: o = 0, matchFlags: s = 0, replaceFlags: c = 0 } = {}) {
		this.#r();
		let l = this.#e, u = c & Oe.LITERAL ? t : t.replace(/\$[$&]/g, (e) => e === "$&" ? "$0" : e), { ptr: d, len: f } = F(l, e), { ptr: p, len: m } = F(l, u), h = l._malloc(4), g = L(e, o), _ = Math.max(f * 2 + 1024, 16384);
		try {
			let { rc: t, text: o } = De(l, _, (t, o) => l.ccall("pcre2_wasm_replace", "number", [
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number",
				"number"
			], [
				this.#t,
				d,
				f,
				p,
				m,
				+!!n,
				t,
				o,
				h,
				r,
				i,
				R(e, a),
				g,
				s,
				c
			]), (e, t) => t >= 0 ? Ce(l, e, l.getValue(h, "i32") >>> 0) : "", () => l.getValue(h, "i32") >>> 0);
			return Ee(l, t), o;
		} finally {
			l._free(d), l._free(p), l._free(h);
		}
	}
	patternInfo() {
		this.#r();
		let e = this.#e, t = e._malloc(256);
		if (e.ccall("pcre2_wasm_pattern_info", "number", [
			"number",
			"number",
			"number"
		], [
			this.#t,
			t,
			256
		]) < 0) throw e._free(t), Error("PCRE2 patternInfo failed");
		let n = JSON.parse(e.UTF8ToString(t));
		return e._free(t), n;
	}
	destroy() {
		this.#t && (this.#e.ccall("pcre2_wasm_free", null, ["number"], [this.#t]), this.#t = 0, ke.unregister(this));
	}
}, Me = class {
	#e;
	constructor(e) {
		this.#e = e;
	}
	compile(e, t = 0, n = 0) {
		t & z.UCP && (t |= z.UTF);
		let r = this.#e, { ptr: i, len: a } = F(r, e), o = r._malloc(256), s = r._malloc(4), c = r.ccall("pcre2_wasm_compile", "number", [
			"number",
			"number",
			"number",
			"number",
			"number",
			"number"
		], [
			i,
			a,
			t,
			o,
			s,
			n
		]);
		if (r._free(i), c === 0) {
			let t = r.UTF8ToString(o), n = r.getValue(s, "i32");
			r._free(o), r._free(s);
			let i = I(e, n);
			throw new be(`PCRE2 compile error at offset ${i}: ${t}`, i);
		}
		return r._free(o), r._free(s), new je(r, c, e);
	}
	#t(e, t, n, r) {
		let i = this.compile(e, t, n);
		try {
			return r(i);
		} finally {
			i.destroy();
		}
	}
	test(e, t, n = 0, r = {}, i = 0) {
		return this.#t(e, n, i, (e) => e.test(t, r));
	}
	match(e, t, n = 0, r = {}, i = 0) {
		return this.#t(e, n, i, (e) => e.match(t, r));
	}
	matchAll(e, t, n = 0, r = {}, i = 0) {
		return this.#t(e, n, i, (e) => e.matchAll(t, r));
	}
	*matchAllIterator(e, t, n = 0, r = {}, i = 0) {
		let a = this.compile(e, n, i);
		try {
			yield* a.matchAllIterator(t, r);
		} finally {
			a.destroy();
		}
	}
	count(e, t, n = 0, r = {}, i = 0) {
		return this.#t(e, n, i, (e) => e.count(t, r));
	}
	search(e, t, n = 0, r = {}, i = 0) {
		return this.#t(e, n, i, (e) => e.search(t, r));
	}
	replace(e, t, n, r = 0, i = {}, a = 0) {
		return this.#t(e, r, a, (e) => e.replace(t, n, i));
	}
	replaceAll(e, t, n, r = 0, i = {}, a = 0) {
		return this.#t(e, r, a, (e) => e.replaceAll(t, n, i));
	}
	split(e, t, n, r = 0, i = {}, a = 0) {
		return this.#t(e, r, a, (e) => e.split(t, n, i));
	}
	patternInfo(e, t = 0, n = 0) {
		return this.#t(e, t, n, (e) => e.patternInfo());
	}
};
async function Ne() {
	return new Me(await ye());
}
// src/shared/extractor-source-scope.js
function Pe(e, t = "y") {
	let n = [
		"unknown",
		"single",
		"playlist",
		"any"
	], r = (e) => Number.isInteger(e) && e >= 0 && e < n.length, i = e[`${t}d`] ?? 0, a = e[`${t}s`];
	if (!r(i) || a != null && !Array.isArray(a)) throw Error("Invalid source scope index");
	let o = Array(e[t].length).fill(n[i]), s = /* @__PURE__ */ new Set();
	for (let e of a || []) {
		if (!Array.isArray(e) || e.length !== 2 || !Number.isInteger(e[0]) || e[0] < 0 || e[0] >= o.length || s.has(e[0]) || !r(e[1])) throw Error("Invalid source scope index");
		s.add(e[0]), o[e[0]] = n[e[1]];
	}
	return o;
}
// src/shared/extractor-suitability.js
function Fe(e) {
	let t = /* @__PURE__ */ new Map();
	function n(t, r = 0) {
		if (!Array.isArray(t) || r > 64) throw Error("Invalid suitability predicate");
		let i = t[0];
		if ((i !== 0 || t.length !== 1) && !(i === 1 && t.length === 2 && Number.isInteger(t[1]) && t[1] >= 0 && t[1] < e.y.length) && (i !== 5 || t.length !== 2 || typeof t[1] != "string") && (i !== 6 || t.length !== 2 || typeof t[1] != "boolean")) {
			if (i === 4 && t.length === 2 || [2, 3].includes(i) && t.length >= 3) t.slice(1).forEach((e) => n(e, r + 1));
			else throw Error("Invalid suitability predicate");
		}
	}
	for (let r of e.yp || []) {
		if (!Array.isArray(r) || r.length !== 2 || !Number.isInteger(r[0]) || r[0] < 0 || r[0] >= e.y.length || t.has(r[0])) throw Error("Invalid suitability rule");
		n(r[1]), t.set(r[0], r[1]);
	}
	return t;
}
function Ie(e, t, n) {
	switch (e[0]) {
		case 0: return null;
		case 1: return t(e[1]);
		case 5: return new URL(n).searchParams.getAll(e[1]).some((e) => e !== "");
		case 6: return e[1];
		case 4: {
			let r = Ie(e[1], t, n);
			return r == null ? null : !r;
		}
		case 2: {
			let r = e.slice(1).map((e) => Ie(e, t, n));
			return r.includes(!1) ? !1 : !r.includes(null) || null;
		}
		case 3: {
			let r = e.slice(1).map((e) => Ie(e, t, n));
			return r.includes(!0) ? !0 : r.includes(null) ? null : !1;
		}
		default: return null;
	}
}
function Le(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set();
	for (let r of e.yu || []) {
		if (!Array.isArray(r) || r.length !== 3 || !Number.isInteger(r[0]) || r[0] < 0 || r[0] >= e.y.length || typeof r[1] != "string" || r[2] !== 2 || n.has(JSON.stringify(r.slice(0, 2)))) throw Error("Invalid conditional scope");
		n.add(JSON.stringify(r.slice(0, 2))), t.set(r[0], [...t.get(r[0]) || [], r[1]]);
	}
	return t;
}
// src/shared/extractor-source-branches.js
function Re(e, t) {
	let n = /* @__PURE__ */ new Map(), r = [];
	function i(e) {
		if (typeof e != "string") throw Error("Invalid source guard regex");
		let n = t(e.replaceAll("\\ufeff", "\\x{FEFF}"));
		return r.push(n), n;
	}
	function a(e) {
		if (typeof e == "string") return { regex: i(e) };
		if (!Array.isArray(e) || !["q", "g"].includes(e[0])) throw Error("Invalid source value guard");
		let t = e[0] === "q" ? 2 : 3, n = t === 3 ? Array.isArray(e[1]) ? e[1] : [e[1]] : [];
		if (![t, t + 1].includes(e.length) || (t === 2 ? typeof e[1] != "string" : !n.length || n.some((e) => typeof e != "string")) || t === 3 && typeof e[2] != "string" || e.length > t && e[t] !== null && typeof e[t] != "string") throw Error("Invalid source value guard");
		return {
			query: t === 2 ? e[1] : void 0,
			captures: n.map(i),
			group: t === 3 ? e[2] : void 0,
			equality: e.length > t,
			expected: e[t]
		};
	}
	function o(e, t = 0) {
		if (t > 32) throw Error("Source branch depth exceeded");
		if (Number.isInteger(e) && e >= 0 && e <= 2) return e;
		if (!Array.isArray(e) || e.length !== 4 || e[0] !== 3) throw Error("Invalid source branch");
		return [
			a(e[1]),
			o(e[2], t + 1),
			o(e[3], t + 1)
		];
	}
	try {
		for (let t of e.yc || []) {
			if (!Array.isArray(t) || t.length !== 2 || !Number.isInteger(t[0]) || t[0] < 0 || t[0] >= e.y.length || n.has(t[0])) throw Error("Invalid source branch index");
			n.set(t[0], o(t[1]));
		}
	} catch (e) {
		throw r.forEach((e) => e.destroy()), e;
	}
	return {
		rules: n,
		destroy() {
			r.forEach((e) => e.destroy());
		}
	};
}
function ze(e, t) {
	if (Number.isInteger(e)) return [
		"unknown",
		"single",
		"playlist"
	][e];
	let n = e[0], r;
	if (n.query !== void 0 || n.group !== void 0) {
		let e;
		if (n.query !== void 0) e = new URL(t).searchParams.getAll(n.query).find((e) => e !== "") ?? null;
		else {
			let r = null;
			for (let e of n.captures) if (r = e.match(t, {
				matchLimit: 1e4,
				depthLimit: 500
			}), r) break;
			if (r && !Object.hasOwn(r.namedGroups || {}, n.group)) throw Error("Missing source capture name");
			e = r?.namedGroups?.[n.group] ?? null;
		}
		r = n.equality ? e === n.expected : !!e;
	} else r = n.regex.test(t, {
		matchLimit: 1e4,
		depthLimit: 500
	});
	return ze(r ? e[1] : e[2], t);
}
// src/shared/extractor-registry-metadata.js
function Be(e, t) {
	let n = e.meta?.[t] || [];
	if (!Array.isArray(n)) throw Error("Invalid extractor registry metadata");
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
	for (let a of n) {
		if (!a || typeof a.key != "string" || !a.key || i.has(a.key) || typeof a.class != "string" || typeof a.module != "string" || !Number.isInteger(a.order) || a.order < 0 || !Array.isArray(a.rules) || !Number.isInteger(a.scope) || a.scope < 0 || a.scope > 3 || !Number.isInteger(a.declaredScope) || a.declaredScope < 0 || a.declaredScope > 3) throw Error("Invalid extractor registry metadata");
		if (i.add(a.key), a.working != null && typeof a.working != "boolean") throw Error("Invalid extractor working declaration");
		for (let n of a.rules) {
			if (!Number.isInteger(n) || n < 0 || n >= e[t].length || r.has(n)) throw Error("Invalid extractor metadata rule");
			r.set(n, a);
		}
	}
	if (n.length && r.size !== e[t].length) throw Error("Incomplete extractor registry metadata");
	return r;
}
// src/matcher/url-matcher.js
function Ve(e) {
	if (!e || !Array.isArray(e.y) || !Array.isArray(e.g) || !e.y.length || !e.g.length || [...e.y, ...e.g].some((e) => !Array.isArray(e) || e.length !== 2 || typeof e[0] != "string" || !e[0].trim() || typeof e[1] != "string" || !e[1])) throw Error(C("invalidUrlIndex"));
}
function He(e, t, n, r, i = [], a = /* @__PURE__ */ new Map()) {
	return t.flatMap(([t, o], s) => {
		try {
			return [{
				tool: n,
				name: t,
				index: s,
				metadata: a.get(s),
				sourceScope: i[s] || "unknown",
				regex: e.compile(o.replaceAll("\\ufeff", "\\x{FEFF}"), z.ANCHORED | z.UCP)
			}];
		} catch (e) {
			return r.push({
				tool: n,
				name: t,
				message: e.message
			}), [];
		}
	});
}
function Ue(e, t, n, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map()) {
	let o = new Map(e.map((e) => [e.index, e])), s = /* @__PURE__ */ new Map(), c = (e) => {
		if (!s.has(e)) {
			let r = o.get(e);
			try {
				s.set(e, r ? r.regex.test(t, {
					matchLimit: 1e4,
					depthLimit: 500
				}) : null);
			} catch {
				s.set(e, null), n.push({
					tool: r?.tool,
					name: r?.name
				});
			}
		}
		return s.get(e);
	};
	for (let { tool: o, name: s, index: l, sourceScope: u, metadata: d } of e) try {
		let e = c(l);
		if (e === !1) continue;
		if (e == null) return {
			tool: o,
			name: s,
			sourceScope: "unknown",
			approximate: !0
		};
		let f = Ie(r.get(l) || [1, l], c, t);
		if (f === !1) continue;
		let p = (i.get(l) || []).some((e) => new URL(t).searchParams.getAll(e).some((e) => e !== "")), m = u;
		if (a.has(l)) try {
			m = ze(a.get(l), t), m === "unknown" && u === "any" && (m = "any");
		} catch {
			return n.push({
				tool: o,
				name: s
			}), {
				tool: o,
				name: s,
				sourceScope: "unknown",
				approximate: !0
			};
		}
		return {
			tool: o,
			name: s,
			sourceScope: f == null ? "unknown" : p ? "playlist" : m,
			extractorKey: d?.key,
			working: d?.working ?? null,
			metadata: d,
			ruleIndex: l,
			approximate: f == null
		};
	} catch {
		n.push({
			tool: o,
			name: s
		});
	}
	return null;
}
async function We(e) {
	Ve(e);
	let t = Pe(e), n = Pe(e, "g"), r = Be(e, "y"), i = Be(e, "g"), a = Fe(e), o = Le(e), s = await Ne(), c = Re(e, (e) => s.compile(e, z.ANCHORED | z.UCP)), l = [], u = He(s, e.y, "y", l, t, r), d = He(s, e.g, "g", l, n, i), f = [...u, ...d];
	return {
		compiled: f,
		failures: l,
		classify(e) {
			let t = T(e), n = [], r = Ue(u, t, n, a, o, c.rules);
			r && l.some((e) => e.tool === "y") && (r.sourceScope = "unknown", r.approximate = !0);
			let i = Ue(d, t, n), s = !!(r || i), f = r || i;
			return {
				url: t,
				kind: s ? "known" : "unknown",
				key: f?.name || "Generic",
				name: f?.name || C("genericDownload"),
				y: r,
				g: i,
				tools: {
					y: !!r,
					g: !!i
				},
				approximate: !!(r?.approximate || l.length > 0 || n.length > 0),
				operation: "generic"
			};
		},
		destroy() {
			for (let { regex: e } of f) e.destroy();
			c.destroy();
		}
	};
}
// src/background/wasm.ts
function Ge(e) {
	let t;
	return () => t ??= e().catch((e) => {
		throw t = void 0, e;
	});
}
async function Ke(e) {
	let t = await fetch(chrome.runtime.getURL(e));
	if (!t.ok) throw Error("Cannot load " + e);
	return t.arrayBuffer();
}
// src/background/recognition.ts
var B = /* @__PURE__ */ new Map(), qe = 16;
async function Je() {
	let e = await fetch(chrome.runtime.getURL("resources/extractor-index.json"));
	if (!e.ok) throw Error(C("matcherIndexLoadFailed"));
	return We(await e.json());
}
var Ye = Ge(Je);
async function Xe(e) {
	let t = T(e), n = await Ye(), r = B.get(t) ?? {
		result: n.classify(t),
		skipped: n.failures.length
	};
	if (B.delete(t), B.set(t, r), B.size > qe) {
		let e = B.keys().next();
		e.done || B.delete(e.value);
	}
	return structuredClone(r);
}
async function Ze(e) {
	let { result: { url: t, y: n, g: r } } = await Xe(e);
	return {
		url: t,
		yt: n ? {
			sourceScope: n.sourceScope,
			working: n.working ?? null,
			approximate: n.approximate
		} : null,
		gallery: r ? {
			name: r.name,
			key: r.extractorKey ?? null,
			approximate: r.approximate,
			delegated: r.metadata?.basis === "upstream-dispatch" && r.metadata?.postRange === "delegated"
		} : null
	};
}
// src/image/xmp-wasm-runtime.js
async function Qe(e) {
	let { instance: t } = await WebAssembly.instantiate(e, {}), n = t.exports, r = new TextEncoder(), i = new TextDecoder();
	return (e, t) => {
		let a = r.encode(JSON.stringify(t)), o = 0, s = 0, c = 0, l = 0;
		try {
			o = n.xmp_alloc(e.byteLength), s = n.xmp_alloc(a.byteLength), new Uint8Array(n.memory.buffer, o, e.byteLength).set(e), new Uint8Array(n.memory.buffer, s, a.byteLength).set(a), c = n.xmp_write(o, e.byteLength, s, a.byteLength);
			let t = new DataView(n.memory.buffer).getUint32(c, !0);
			l = t + 5;
			let r = new Uint8Array(n.memory.buffer, c + 4, 1)[0], u = new Uint8Array(n.memory.buffer, c + 5, t).slice();
			if (r) throw Error(i.decode(u));
			return u;
		} finally {
			c && n.xmp_free(c, l), s && n.xmp_free(s, a.byteLength), o && n.xmp_free(o, e.byteLength);
		}
	};
}
// src/background/xmp.ts
var $e = Ge(async () => Qe(await Ke("resources/gallery-xmp.wasm")));
async function et(e, t, n = 1e400) {
	let r = await $e();
	if (await new Promise((e) => setTimeout(e, 0)), Date.now() >= n) throw Error("XMP request expired");
	return r(e, t);
}
function tt() {
	globalThis.addEventListener("message", (e) => {
		let t = e, { data: n, source: r, ports: i } = t;
		if (n?.type !== "gallery.xmp.write" || !r?.url?.startsWith(chrome.runtime.getURL("/")) || !i.length) return;
		let a = i[0];
		t.waitUntil((async () => {
			try {
				if (!(n.bytes instanceof Uint8Array) || !Number.isFinite(n.expires) || !n.metadata?.archive_key || !n.metadata.fields) throw Error("Invalid XMP request");
				let e = await et(n.bytes, n.metadata, n.expires);
				a.postMessage({ bytes: e }, [e.buffer]);
			} catch (e) {
				a.postMessage({ error: e instanceof Error ? e.message : "Could not write XMP" });
			} finally {
				a.close();
			}
		})());
	});
}
// src/background/format-solver.ts
var nt = Ge(async () => {
	let { instance: e } = await WebAssembly.instantiate(await Ke("resources/format-solver.wasm"), {}), t = e.exports, n = new TextEncoder(), r = new TextDecoder();
	return (e) => {
		let i = n.encode(JSON.stringify(e)), a = t.solver_alloc(i.length);
		try {
			new Uint8Array(t.memory.buffer, a, i.length).set(i);
			let e = t.solver_solve(a, i.length), n = new DataView(t.memory.buffer, e, 5), o = n.getUint32(0, !0);
			try {
				let i = r.decode(new Uint8Array(t.memory.buffer, e + 5, o));
				if (n.getUint8(4)) throw Error(i);
				return JSON.parse(i);
			} finally {
				t.solver_free(e, o + 5);
			}
		} finally {
			t.solver_free(a, i.length);
		}
	};
});
async function rt(e) {
	let t = await nt(), n = e.map(({ ranking: e, ...t }) => t), { orderedIds: r, ...i } = t({
		action: "defaults",
		formats: n.map((t, n) => ({
			...e[n].ranking,
			...t
		}))
	}), a = new Map(n.map((e) => [e.id, e])), o = a.get(i.defaultVideo), s = a.get(i.defaultAudio);
	if (!o || !["video", "muxed"].includes(o.kind) || !i.defaultOutput || (i.videoIsMuxed ? o !== s : s?.kind !== "audio") || r.length !== e.length) return null;
	let c = [];
	for (let e of r) {
		let t = a.get(e);
		if (!t) return null;
		c.push(t), a.delete(e);
	}
	return {
		...i,
		formats: c,
		formatsSorted: !0
	};
}
function it() {
	chrome.runtime.onConnect.addListener((e) => {
		if (e.name !== "format-solver" || e.sender?.id !== chrome.runtime.id || e.sender.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL("popup.html")) return;
		let t, n = !1;
		e.onDisconnect.addListener(() => {
			n = !0, t = void 0;
		}), e.onMessage.addListener(async (r) => {
			let i;
			try {
				if (t ??= r.candidates, !t) throw Error("Missing format candidates");
				let e = await nt();
				if (n) return;
				i = { value: e({
					...t,
					...r.change,
					filters: r.filters
				}) };
			} catch (e) {
				i = { error: e instanceof Error ? e.message : "Format selection failed" };
			}
			n || e.postMessage(i);
		});
	});
}
// src/background/native-download-progress.js
function at(e, t, n = {}, r = 0) {
	let i = { ...n }, a = e.stream;
	if (a === "postprocess" && Number.isFinite(e.streamPercent)) return i.video = 100, i.audio = 100, i.postprocess = Math.max(0, Math.min(99, e.streamPercent)), {
		streamProgress: i,
		itemPercent: Math.max(r, 99)
	};
	if (Number.isFinite(i.postprocess)) return {
		streamProgress: i,
		itemPercent: r
	};
	if ([
		"video",
		"audio",
		"both",
		"subtitle"
	].includes(a) && Number.isFinite(e.streamPercent)) {
		let t = Math.max(0, Math.min(100, e.streamPercent)), n = a === "both" ? ["video", "audio"] : [a];
		for (let e of n) i[e] = Math.max(i[e] ?? 0, t);
	}
	let o = t.contentKind !== "audio" && !t.videoIsMuxed && t.videoFormatId && t.audioFormatId, s = Number.isFinite(i.video) || Number.isFinite(i.audio), c = t.exportKind ? i[t.exportKind] ?? r : s ? t.contentKind === "audio" ? i.audio ?? 0 : o ? ((i.video ?? 0) + (i.audio ?? 0)) / 2 : Math.max(i.video ?? 0, i.audio ?? 0) : a === "subtitle" ? r : e.percent;
	return {
		streamProgress: i,
		itemPercent: Math.max(r, Number.isFinite(c) ? Math.max(0, Math.min(99, c)) : 0)
	};
}
// src/background/task-stream.js
var ot = /* @__PURE__ */ new Map([
	["analyze", "analysis.create"],
	["analyzeSelected", "analysis.create"],
	["analyzeSources", "analysis.create"],
	["analyzeIndexedSources", "analysis.create"],
	["download", "download.create"],
	["exportTrack", "download.exportTrack"]
]);
function st(e) {
	let t = ot.get(e.action);
	if (!t) throw Error(C("hostRejected"));
	let n = de(t), r = t === "analysis.create", i, a = !1;
	function o(t) {
		if (!e) throw Error(C("hostRejected"));
		let r = e;
		e = void 0, t.postMessage({
			...r,
			...n
		});
	}
	function s(e) {
		a || e.postMessage({
			...de(r ? "analysis.cancel" : "download.cancel"),
			action: r ? "cancelAnalysis" : "cancelDownload",
			targetRequestId: n.requestId
		});
	}
	function c(e) {
		let t = e?.data;
		if (a || typeof e?.ok != "boolean") throw Error(C("hostRejected"));
		let o = t?.requestId !== void 0 || t?.type === "event" || t?.type === "response";
		if (i ??= o, o !== i) throw Error(C("hostRejected"));
		if (!i) {
			if (me(t, "tasks.stream.v1")) throw Error(C("hostRejected"));
			return e;
		}
		if (t.version !== n.version || t.requestId !== n.requestId || t.type !== "event" && t.type !== "response") throw Error(C("hostRejected"));
		if (e.ok) {
			let e = t.result?.event;
			if (typeof e != "string" || !e) throw Error(C("nativeNoData"));
			if (t.type === "event" && t.event !== e || (r ? e === "result" : e === "complete" || e === "stopped") != (t.type === "response")) throw Error(C("hostRejected"));
		} else if (t.type !== "response" || !t.error?.code) throw Error(C("hostRejected"));
		return a = t.type === "response", {
			...e,
			code: t.error?.code,
			message: t.error?.message || e.message,
			data: t.result
		};
	}
	return {
		requestId: n.requestId,
		send: o,
		cancel: s,
		receive: c
	};
}
// src/background/native-download-batch.js
function ct(e, { publish: t, refreshFormats: n, releaseItem: r, setActionState: i, reportActionStateError: a, nativeConnectionFailure: o }) {
	let s = e, c = null, l = [], u = [];
	function d(e) {
		return e.state && e.state !== s.state && k("download.state", {
			traceId: s.traceId,
			status: e.state
		}), t(s = {
			...s,
			...e,
			revision: (s.revision || 0) + 1
		});
	}
	async function f(e) {
		let t = typeof e == "string" ? { message: e } : e, { id: n, sourceTabId: r } = s, o = c?.port, f = [...u];
		if (c = null, l = [], u = [], o) try {
			o.disconnect();
		} catch {}
		d({
			state: "failed",
			...t,
			...f.length ? {
				outputPaths: f,
				outputPath: f.at(-1)
			} : {},
			finishedAt: Date.now()
		}), s.id === n && i(r, "failed").catch(a);
	}
	async function m(e, t = !1) {
		if (s.id !== e || !["running", "stopping"].includes(s.state)) return;
		c = null, l = [];
		let n = [...u];
		u = [], d({
			state: "stopped",
			dialogDismissed: t,
			outputPath: n.at(-1) || "",
			outputPaths: n,
			message: C("downloadStopped"),
			finishedAt: Date.now()
		}), s.id === e && i(s.sourceTabId, "analyzed", s.itemCount).catch(a);
	}
	async function h() {
		if (!["running", "stopping"].includes(s.state)) return {
			ok: !1,
			message: C("downloadNotRunning")
		};
		if (s.state === "running") {
			let e = s.id;
			l = [];
			let t = !!s.itemStoppingKey;
			if (d({
				state: "stopping",
				message: C("downloadStopping")
			}), c) {
				let { stream: e, port: n } = c;
				try {
					t || e.cancel(n);
				} catch {
					await f(C("nativeDownloadFailed"));
				}
			} else await m(e);
		}
		return {
			ok: !0,
			message: C("downloadStopping"),
			data: { task: s }
		};
	}
	async function g(e) {
		let t = e.sourceItemKey;
		if (s.id !== e.taskId || s.state !== "running" || typeof t != "string" || !s.queuedSourceItemKeys?.includes(t)) return {
			ok: !1,
			message: C("downloadItemChanged")
		};
		if (e.operation === "stop" && t === s.currentSourceItemKey) {
			if (s.itemStoppingKey === t) return {
				ok: !0,
				data: { task: s }
			};
			if (d({ itemStoppingKey: t }), c) {
				let { stream: e, port: t } = c;
				try {
					e.cancel(t);
				} catch {
					await f(C("nativeDownloadFailed"));
				}
			}
		} else if (e.operation === "remove" && t !== s.currentSourceItemKey) {
			let e = l.findIndex((e) => e.sourceItemKey === t);
			if (e < 0) return {
				ok: !1,
				message: C("downloadItemChanged")
			};
			r(l.splice(e, 1)[0]);
			let n = s.itemCount - 1;
			d({
				itemCount: n,
				queuedSourceItemKeys: s.queuedSourceItemKeys.filter((e) => e !== t),
				percent: _(s.completedItems, s.stoppedItems, s.itemPercent, n)
			});
		} else return {
			ok: !1,
			message: C("downloadItemChanged")
		};
		return {
			ok: !0,
			data: { task: s }
		};
	}
	function _(e, t, n, r) {
		return Math.min(100, (e + (t || 0) + (n || 0) / 100) / Math.max(1, r) * 100);
	}
	async function v(e, t = {}) {
		if (s.id !== e || !["running", "stopping"].includes(s.state)) return;
		c = null;
		let n = [...u];
		u = [];
		let r = !!(t.stoppedItems ?? s.stoppedItems);
		d({
			...t,
			state: r ? "stopped" : "completed",
			percent: r ? t.percent ?? s.percent : 100,
			outputPath: n.at(-1) || "",
			outputPaths: n,
			itemPercent: r ? 0 : 100,
			currentSourceItemKey: null,
			currentSourceItemIndex: null,
			itemStoppingKey: null,
			queuedSourceItemKeys: [],
			message: C(r ? "downloadStopped" : "downloadCompleted"),
			finishedAt: Date.now()
		}), s.id === e && i(s.sourceTabId, r ? "analyzed" : "completed", r ? s.itemCount : s.completedItems).catch(a);
	}
	function x(e, t) {
		let n = S(s, e, t);
		return e.action === "download" && e.backend !== "g" && !e.exportKind && k("download.item-commit", {
			traceId: e.traceId,
			status: n === s.normalItemCompletions ? "missing-record" : "recorded"
		}), n;
	}
	function w(e, t) {
		return e.backend !== "g" || t.event !== "complete" || typeof t.galleryFolder != "string" ? s.galleryItemCompletions : y(s, e, e.sourceItemKey, e.timelineRange, {
			archive: e.archiveMode === "zip",
			...e.archiveMode === "zip" ? { archivePath: t.outputPath } : {},
			mediaCount: Number.isInteger(t.galleryMediaCount) ? t.galleryMediaCount : null,
			postCount: Number.isInteger(t.galleryPostCount) ? t.galleryPostCount : null,
			folder: t.galleryFolder,
			date: s.galleryFeedback?.date || ""
		});
	}
	async function T(e, t, n, i = !1) {
		if (s.id !== e || s.state !== "running") return;
		c = null;
		let a = t.sourceItemKey;
		r(t), !i && n.outputPath && u.push(n.outputPath);
		let p = s.completedItems + +!i, m = (s.stoppedItems || 0) + +!!i, h = {
			completedItems: p,
			stoppedItems: m,
			normalItemCompletions: i ? s.normalItemCompletions : x(t, n),
			galleryItemCompletions: i ? s.galleryItemCompletions : w(t, n),
			completedSourceItemKeys: !i && a && !t.exportKind ? [...s.completedSourceItemKeys, a] : s.completedSourceItemKeys,
			stoppedSourceItemKeys: i && a && !n.dialogDismissed ? [...s.stoppedSourceItemKeys || [], a] : s.stoppedSourceItemKeys || [],
			queuedSourceItemKeys: s.queuedSourceItemKeys.filter((e) => e !== a),
			percent: _(p, m, 0, s.itemCount),
			outputPaths: [...u],
			itemStoppingKey: null,
			itemPercent: 0,
			streamProgress: {},
			currentSourceItemKey: null,
			currentSourceItemIndex: null,
			dialogDismissed: !!n.dialogDismissed
		};
		if (!l.length) await v(e, h);
		else if (d(h), s.id === e && s.state === "running") try {
			await E(e);
		} catch (t) {
			s.id === e && ["running", "stopping"].includes(s.state) && await f(o(t.message, "nativeConnectFailed"));
		}
	}
	async function E(e) {
		if (s.id !== e || s.state !== "running") return;
		let t = l.shift();
		if (!t) {
			await v(e);
			return;
		}
		let r = s.itemCount - l.length;
		if (d({
			title: t.title || t.url,
			traceId: t.traceId,
			url: t.url,
			itemIndex: r,
			currentSourceItemIndex: t.sourceItemIndex,
			currentSourceItemKey: t.sourceItemKey,
			exportKind: t.exportKind || "",
			downloaded: "",
			total: "",
			speed: "",
			eta: "",
			itemPercent: 0,
			streamProgress: {},
			galleryFeedback: null,
			message: C("downloadPreparing")
		}), s.id !== e || s.state !== "running") return;
		if (t.sourceItemKey && s.itemStoppingKey === t.sourceItemKey) {
			await T(e, t, {}, !0);
			return;
		}
		let i = st(t), p = chrome.runtime.connectNative(M), h = {
			stream: i,
			port: p
		};
		c = h;
		let g = Promise.resolve(), y = (n) => {
			g = g.then(n).catch(async (n) => {
				k("download.frame-handler", {
					traceId: t.traceId,
					status: "failed"
				}), s.id === e && (c === h || c === null) && ["running", "stopping"].includes(s.state) && await f(String(n?.message || n || C("nativeDownloadFailed"))).catch(a);
			});
		}, b = !1;
		p.onMessage.addListener((r) => {
			s.id === e && c === h && y(async () => {
				if (s.id !== e || c !== h) return;
				let o = i.receive(r), l = o?.data?.event;
				if ((!o?.ok || l === "started" || l === "complete" || l === "stopped" || l === "progress" && !b) && k("download.frame", {
					traceId: t.traceId,
					status: o?.ok ? l : "failed"
				}), l === "progress" && (b = !0), !o?.ok) {
					await f(o?.message || C("nativeDownloadFailed"));
					return;
				}
				let p = o.data || {}, g = A(p);
				if (g.advertised && d({ host: g }), s.id === e && c === h) {
					if (p.event === "formatsRefreshed" && t.pageSelection) k("download.formats", {
						traceId: t.traceId,
						status: p.selection ? "retry" : "reselect"
					}), await n(t, p).catch(a), p.selection && (t.videoFormatId = p.selection.videoFormat, t.audioFormatId = p.selection.audioFormat, t.videoIsMuxed = p.selection.videoIsMuxed);
					else if (p.event === "stopped") s.state === "running" && s.itemStoppingKey === t.sourceItemKey ? await T(e, t, p, !0) : await m(e, !!p.dialogDismissed);
					else if (s.state === "stopping") {
						if (p.event !== "complete") return;
						c = null, p.outputPath && u.push(p.outputPath);
						let n = s.completedItems + 1, r = {
							completedItems: n,
							normalItemCompletions: x(t, p),
							galleryItemCompletions: w(t, p),
							completedSourceItemKeys: t.sourceItemKey && !t.exportKind ? [...s.completedSourceItemKeys, t.sourceItemKey] : s.completedSourceItemKeys
						};
						n === s.itemCount ? await v(e, r) : (d(r), await m(e));
					} else if (p.event === "progress") {
						if (s.itemStoppingKey) return;
						if (t.backend === "g" && Number.isInteger(p.galleryMediaCount) && p.galleryMediaCount >= 0) {
							d({ galleryFeedback: {
								mediaCount: p.galleryMediaCount,
								postCount: Number.isInteger(p.galleryPostCount) ? p.galleryPostCount : null,
								date: p.galleryDate || ""
							} });
							return;
						}
						let { itemPercent: e, streamProgress: n } = at(p, t, s.streamProgress, s.itemPercent);
						d({
							state: "running",
							percent: _(s.completedItems, s.stoppedItems, e, s.itemCount),
							itemPercent: e,
							streamProgress: n,
							downloaded: p.downloaded || "",
							total: p.total || "",
							speed: p.speed || "",
							eta: p.eta || "",
							message: C("downloading")
						});
					} else p.event === "complete" && await T(e, t, p);
				}
			});
		}), p.onDisconnect.addListener(() => {
			let n = chrome.runtime.lastError?.message;
			k("download.disconnect", {
				traceId: t.traceId,
				status: n ? "error" : "closed"
			}), y(async () => {
				s.id === e && c === h && ["running", "stopping"].includes(s.state) && await f(o(n, "nativeDisconnected"));
			});
		}), i.send(p);
	}
	async function D(e) {
		let t = crypto.randomUUID(), n = e[0], r = b(s, e), c = e.reduce((e, t) => t.backend === "g" ? p(e, t, t.sourceItemKey, t.archiveMode === "zip") : e, s.galleryItemCompletions || {});
		s = {
			id: t,
			state: "running",
			exportKind: n.exportKind || "",
			normalItemCompletions: r,
			title: n.title || n.url,
			url: n.url,
			sourcePageUrl: n.sourcePageUrl || n.url,
			sourceTabId: n.sourceTabId,
			sourceAnalysisStartedAt: n.sourceAnalysisStartedAt,
			itemCount: e.length,
			itemIndex: 1,
			completedItems: 0,
			stoppedItems: 0,
			stoppedSourceItemKeys: [],
			itemStoppingKey: null,
			completedSourceItemKeys: [],
			galleryItemCompletions: c,
			queuedSourceItemKeys: e.map((e) => e.sourceItemKey).filter(Boolean),
			currentSourceItemIndex: n.sourceItemIndex,
			currentSourceItemKey: n.sourceItemKey,
			itemPercent: 0,
			streamProgress: {},
			galleryFeedback: null,
			percent: 0,
			downloaded: "",
			total: "",
			speed: "",
			eta: "",
			message: C("downloadPreparing"),
			startedAt: Date.now()
		}, l = e, u = [];
		try {
			return await d(s), s.id === t && s.state === "running" && (i(s.sourceTabId, "downloading").catch(a), await E(t)), {
				ok: !0,
				message: C("downloadStarted"),
				data: { task: s }
			};
		} catch (e) {
			let n = o(e.message, "nativeConnectFailed");
			return s.id === t && ["running", "stopping"].includes(s.state) && await f(n), {
				ok: !1,
				...n
			};
		}
	}
	return {
		start: D,
		cancelDownload: h,
		changeDownloadItem: g
	};
}
// src/background/native-downloads.js
var lt = (e) => e.state === "running" || e.state === "stopping", ut = (t) => e(t.sourcePageUrl || t.url), dt = 16;
function ft({ refreshDownloadFormats: t, withBrowserCookies: r, setActionState: i, reportActionStateError: a, nativeConnectionFailure: s }) {
	let l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d, f, p;
	function m() {
		return p = !0, f ??= Promise.resolve().then(async () => {
			for (; p;) {
				p = !1;
				try {
					await chrome.storage.session.set({ nativeDownloadTasks: [...l.values()] });
				} catch (e) {
					k("download.snapshot", { status: "write-failed" }), a(e);
				}
			}
			f = null;
		});
	}
	function h() {
		return d ??= chrome.storage.session.get("nativeDownloadTasks").then((e) => {
			let t = !1;
			for (let n of e.nativeDownloadTasks || []) lt(n) && (t = !0, n = {
				...n,
				state: "failed",
				message: C("nativeDisconnected"),
				finishedAt: Date.now(),
				revision: n.revision + 1
			}), l.set(ut(n), n);
			if (t) return m();
		}).catch((e) => {
			throw d = null, e;
		});
	}
	function g(e, t, n) {
		if (t.id = n.id, l.set(e, n), lt(n)) u.set(n.id, t);
		else {
			u.delete(n.id), l.delete(e), l.set(e, n);
			let t = l.size - u.size - dt;
			for (let [e, n] of l) {
				if (t <= 0) break;
				lt(n) || (l.delete(e), t--);
			}
		}
		return chrome.runtime.sendMessage({
			type: "YT_DLP_GUI_TASK_EVENT",
			task: n
		}).catch(() => {}), m();
	}
	async function _(o, c) {
		if (!Array.isArray(o) || !o.length || o.some((e) => !["download", "exportTrack"].includes(e?.action) || !e.url) || o.some((e) => e.action === "exportTrack" && (o.length !== 1 || ![
			"video",
			"audio",
			"subtitle"
		].includes(e.exportKind)))) return {
			ok: !1,
			message: C("downloadListInvalid")
		};
		let d = ut(o[0]);
		if (!d) return {
			ok: !1,
			message: C("downloadListInvalid")
		};
		let f = /* @__PURE__ */ new Map();
		for (let e of o) {
			let t = n(e);
			t && f.set(t, (f.get(t) || 0) + 1);
		}
		let p = () => {
			if (lt(l.get(d) || {})) return !0;
			for (let e of u.values()) for (let t of f.keys()) if (e.items.has(t)) return !0;
			return !1;
		};
		if (await h(), p()) return {
			ok: !1,
			message: C("downloadAlreadyRunning")
		};
		let m = [];
		for (let e of o) m.push(await r(e));
		if (p()) return {
			ok: !1,
			message: C("downloadAlreadyRunning")
		};
		let _ = {
			items: f,
			downloadView: c
		};
		return _.batch = ct(l.get(d) || {}, {
			publish: (e) => g(d, _, e),
			refreshFormats: (e, n) => t(_.downloadView, e, n),
			releaseItem(e) {
				let t = n(e), r = f.get(t);
				r > 1 ? f.set(t, r - 1) : f.delete(t);
			},
			nativeConnectionFailure: s,
			reportActionStateError: a,
			async setActionState(t, n, r) {
				if (!Number.isInteger(t)) return;
				let a = await chrome.tabs.get(t);
				e(a.url) === d && l.get(d)?.id === _.id && await i(t, n, r);
			}
		}), _.batch.start(m);
	}
	async function v(t) {
		await h();
		let n = l.get(e(t)) || { state: "idle" };
		return {
			task: n,
			downloadView: u.get(n.id)?.downloadView
		};
	}
	async function y(e) {
		await h();
		for (let t of l.values()) {
			let n = e.sourceItemKey?.startsWith("g:") ? e.operation === "folder" && c(t, e.taskId, e.sourceItemKey, e.archive === !0) : o(t, e.taskId, e.sourceItemKey);
			if (n) return n;
		}
		return null;
	}
	async function b(e) {
		return u.get(e)?.batch.cancelDownload() ?? {
			ok: !1,
			message: C("downloadNotRunning")
		};
	}
	async function x(e) {
		return u.get(e.taskId)?.batch.changeDownloadItem(e) ?? {
			ok: !1,
			message: C("downloadItemChanged")
		};
	}
	return {
		start: _,
		status: v,
		cancel: b,
		changeItem: x,
		outputPath: y
	};
}
// src/background/playlist-operation.js
function pt(e, t) {
	let { playlistMode: n = "page", playlistSize: r, playlistTotal: i, playlistConfirmed: a } = e;
	if (n === "page") return {
		playlistMode: n,
		playlistSize: E(r)
	};
	if (n === "batch" && D(t).includes(r)) return {
		playlistMode: n,
		playlistSize: r
	};
	if (n === "all" && w(t) && i === t.playlistCount && (i <= t.playlistConfirmAbove || a === !0)) return {
		playlistMode: n,
		playlistTotal: i,
		playlistConfirmed: a === !0
	};
	throw Error(C("analysisNotRunning"));
}
function mt(e) {
	let t = e["yt-dlp"], n = t?.items?.at(-1)?.playlistIndex;
	if (e.request.playlistScope === "playlist" && Number.isSafeInteger(n)) {
		let e = n >= t.info.playlistMaxPosition;
		t.info.nextPlaylistStart = e ? null : n + 1, e && (t.info.truncated = !0), t.info.phase = "complete";
	}
}
function ht(e, t) {
	let { resolveIndex: n, previousStartedAt: r, playlistStart: i } = e, a = n !== void 0;
	if (!a && i == null) return null;
	let o = t?.data, s = o?.["yt-dlp"], c = s?.items?.[n];
	if (o?.request?.schemaVersion !== 24 || o.request.startedAt !== r || o.request.playlistScope !== "playlist" || o.request.status === "analyzing" || e.retryBackend || (a ? !Number.isSafeInteger(n) || !c?.url || !["basic", "failed"].includes(c.resolution) || i != null : !Number.isSafeInteger(i) || i <= 1 || i !== s?.info?.nextPlaylistStart)) throw Error(C("analysisNotRunning"));
	let l = structuredClone(o), u = l["yt-dlp"], d = a ? "current" : "playlist", f = {
		action: "analyzeIndexedSources",
		standardAdd: !0,
		toolsChosen: !0,
		analysisTools: ["y"],
		sourceTabId: e.sourceTabId,
		scopeChoice: d,
		playlistScope: d,
		url: a ? c.url : o.request.url,
		...a ? { resolvePlaylistItem: !0 } : {
			playlistStart: i,
			...pt(e, s.info)
		}
	};
	if (l.request.updatedAt = Math.max(Date.now(), l.request.updatedAt + 1), a) {
		u.items[n].resolution = "resolving";
		let e, t = new Promise((t) => {
			e = t;
		});
		function r(t) {
			u.items[n] = {
				...c,
				resolution: "failed",
				resolutionError: t || C("playlistResolveFailed")
			}, e();
		}
		return {
			data: l,
			native: f,
			done: t,
			fail: r,
			merge(t, i) {
				if (!i) return;
				let a = t["yt-dlp"], o = a.items[0];
				if (a.status !== "found" || a.items.length !== 1 || !o?.formats?.length) return r(a.info.message || t.request.message);
				u.items[n] = {
					...c,
					...o,
					id: c.id || o.id,
					url: c.url,
					playlistIndex: c.playlistIndex,
					playlistCount: c.playlistCount,
					resolution: "resolved",
					resolutionError: ""
				}, e();
			}
		};
	}
	let p = new Set(s.items.map((e) => e.url));
	l.request.status = u.status = "analyzing", l.request.playlistStart = i, l.request.playlistMode = f.playlistMode, u.info.phase = "readingPlaylist", delete u.info.message, delete u.info.warning, delete u.info.repeatedPage;
	let m = s.items.at(-1)?.playlistIndex || 0, h = 0, g = [], _ = !1;
	return {
		data: l,
		native: f,
		merge(e, t) {
			let n = e["yt-dlp"];
			for (; h < n.items.length;) {
				let e = n.items[h++];
				!e || e.playlistIndex <= m || (!_ && p.has(e.url) ? g.push(e) : (_ ||= (u.items.push(...g), g.length = 0, !0), u.items.push(e), u.info.nextPlaylistStart = e.playlistIndex + 1));
			}
			if (n.info.playlistCount != null && f.playlistMode !== "all" && (u.info.playlistCount = n.info.playlistCount), !t) return;
			let r = g.length > 0, a = [
				"failed",
				"unavailable",
				"unsupported",
				"interrupted"
			].includes(n.status);
			l.request.status = a ? "partial" : "completed", u.status = "found";
			let o = n.info.nextPlaylistStart;
			u.info = {
				...u.info,
				...n.info,
				repeatedPage: r,
				phase: "complete",
				itemCount: u.items.length,
				warning: a ? n.info.message || e.request.message || C("nativeAnalysisFailed") : n.info.warning,
				playlistCount: a ? s.info.playlistCount : n.info.playlistCount,
				nextPlaylistStart: r ? null : o > i ? o : a ? u.info.nextPlaylistStart : null
			};
		}
	};
}
// src/shared/youtube-fast-result.js
var gt = /^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/i;
function V(e, t = 2 ** 53 - 1) {
	let n = Number(e);
	return Number.isSafeInteger(n) && n > 0 && n <= t ? n : null;
}
function _t(e) {
	let t = e.colorInfo?.transferCharacteristics || "";
	return /HLG|B67/.test(t) ? "HLG" : /2084|PQ/.test(t) ? "HDR10" : /HDR/i.test(e.qualityLabel) ? "HDR" : "SDR";
}
function vt(e, t) {
	let n = /^(audio|video)\/(webm|mp4);\s*codecs="([\w.-]+)(?:,\s*([\w.-]+))?"$/.exec(e.mimeType);
	if (!n || !V(e.itag, 99999)) return null;
	let [, r, i, a, o] = n, s = r === "video", c = s ? o || "" : a;
	if (c && !/^(?:mp4a\.|opus$|vorbis$)/i.test(c) || s && (!/^(?:avc1|av01|vp9|vp09|hvc1|hev1)(?:\.|$)/i.test(a) || !V(e.width, 32768) || !V(e.height, 32768) || !V(e.fps, 1e3))) return null;
	let l = V(e.audioSampleRate, 768e3);
	if (!s && (o || !l)) return null;
	let u = e.audioTrack?.id?.split(".")[0] || "", d = c ? i === "mp4" ? "m4a" : i : "", f = V(e.averageBitrate) || V(e.bitrate);
	return {
		id: String(Number(e.itag)),
		kind: o ? "muxed" : r,
		codec: a,
		audioCodec: c,
		audioExt: d,
		ext: s ? i : d,
		audioPresence: c ? "present" : "absent",
		resolution: s ? e.width + "x" + e.height : "",
		dynamicRange: s ? _t(e) : "",
		fps: s ? e.fps : null,
		language: gt.test(u) ? u : "",
		sampleRate: l,
		bitrate: f ? f / 1e3 : null,
		filesize: V(e.contentLength),
		filesizeApproximate: !1,
		ranking: {
			quality: e.quality ?? "",
			qualityLabel: e.qualityLabel ?? "",
			audioQuality: e.audioQuality ?? "",
			trackName: e.audioTrack?.displayName ?? "",
			audioDefault: e.audioTrack?.audioIsDefault === !0,
			audioChannels: V(e.audioChannels, 256),
			approxDurationMs: V(e.approxDurationMs, 2147483647e3),
			durationMs: t
		}
	};
}
function yt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n?.languageCode;
		if (typeof e != "string" || !gt.test(e)) continue;
		let r = n.kind === "asr";
		if (n.kind && !r) continue;
		let i = r + ":" + e.toLowerCase();
		if (t.has(i)) {
			t.set(i, null);
			continue;
		}
		let a = n.name?.simpleText || e;
		t.set(i, {
			language: e,
			label: a,
			automatic: r,
			autoTranslated: !1,
			sourceLanguage: e,
			sourceLabel: a,
			targetLanguage: null,
			targetLabel: null
		});
	}
	return [...t.values()].filter(Boolean);
}
function H(e, t = !1) {
	return {
		item: null,
		reason: e,
		retryable: t
	};
}
function bt(e, t) {
	let n = e?.videoDetails, i = r(t), a = typeof n?.title == "string" ? n.title.trim() : "", o = V(n?.lengthSeconds, 0x7fffffff), s = e?.streamingData;
	if (!i || n?.videoId !== i) return H("id-mismatch", !0);
	if (!a || !o) return H("missing-metadata", !0);
	if (!Array.isArray(s?.adaptiveFormats) || !s.adaptiveFormats.length || s.formats != null && !Array.isArray(s.formats)) return H("missing-streams", !0);
	let c = [], l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set();
	for (let e of [...s.adaptiveFormats, ...s.formats || []]) {
		if (!e) return H("invalid-itag");
		if (e.isDubbed || e.isDescriptive) return H("multi-audio");
		if (e.audioTrack) {
			if (typeof e.audioTrack.id != "string" || !e.audioTrack.id.trim()) return H("ambiguous-audio");
			if (u.add(e.audioTrack.id), u.size > 1) return H("multi-audio");
		}
		if (e.isDrc || e.isVb) continue;
		let t = V(e.itag, 99999);
		if (!t) return H("invalid-itag");
		if (l.has(t)) return H("duplicate-itag");
		l.add(t);
		let n = vt(e, o * 1e3);
		n && (n.resolution && d.add(e.quality), c.push(n));
	}
	if (!c.some((e) => e.kind === "video")) return H("missing-video", !0);
	if (!c.some((e) => e.kind === "audio")) return H("missing-audio", !0);
	let f = e.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [], p = Array.isArray(f) ? yt(f) : [], m = "ready";
	Array.isArray(e.qualityLevels) && e.qualityLevels.some((e) => e && e !== "auto" && !d.has(e)) ? m = "partial-quality" : !Array.isArray(f) || p.length !== f.length ? m = "partial-captions" : c.length === l.size ? c.some((e) => !e.filesize) && (m = "partial-size") : m = "partial-formats";
	let h = n.thumbnail?.thumbnails?.reduce((e, t) => !e || t.width > e.width ? t : e, null)?.url || "";
	return {
		item: {
			id: i,
			url: "https://www.youtube.com/watch?v=" + i,
			title: a,
			creator: n.author || "",
			thumbnail: h,
			defaultFileName: a.replace(/^[. ]+/, "").replace(/[<>:"/\\|?*\p{Cc}]/gu, "_") || i,
			duration: String(o),
			durationMillis: o * 1e3,
			uploadDate: "",
			resolution: "resolved",
			formats: c,
			subtitles: p,
			chapters: [],
			chapterCount: 0
		},
		reason: m,
		retryable: !1
	};
}
// src/shared/youtube-player-data.js
function xt(e) {
	let t = new URL(location.href), n = t.pathname.startsWith("/shorts/"), r = t.pathname === "/watch" ? t.searchParams.get("v") : t.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)?.[1];
	if (t.protocol !== "https:" || !/(^|\.)youtube\.com$/i.test(t.hostname) || r !== e || !/^[\w-]{11}$/.test(e)) return "id-mismatch";
	let i = n ? document.querySelector("[is-active] .html5-video-player") || document.querySelector(`[video-id="${e}"] .html5-video-player`) : document.getElementById("movie_player");
	if (i?.matches(".ad-showing, .ad-interrupting")) return "ad";
	let a = (e) => {
		try {
			return e();
		} catch {
			return;
		}
	}, o = a(() => i?.getVideoData?.()?.video_id);
	if (o && o !== e) return "id-mismatch";
	let s = a(() => i?.getPlayerResponse?.()), c = (t) => {
		let n = t?.videoDetails, r = t?.streamingData, i = t?.playabilityStatus?.status;
		return n?.videoId && n.videoId !== e ? "id-mismatch" : n?.isLiveContent || n?.isLive || n?.isUpcoming || n?.isPostLiveDvr ? "live" : r?.licenseInfos?.length ? "protected" : i && i !== "OK" ? "unavailable" : Number(r?.expiresInSeconds) <= 0 ? "expired" : i !== "OK" || !n?.videoId || !n.title || !Number(n.lengthSeconds) || !r?.adaptiveFormats?.length ? "not-ready" : "";
	}, l = c(s);
	if (l && l !== "not-ready") return l;
	let u = s, d = !1;
	if (l) {
		let t = a(() => window.ytInitialPlayerResponse), n = c(t);
		if (!n) u = t;
		else {
			if (!["not-ready", "id-mismatch"].includes(n) || (s?.videoDetails?.videoId === e && s.videoDetails.title || (u = t), u?.videoDetails?.videoId !== e || !u.videoDetails.title)) return n;
			d = !0;
		}
	}
	let f = u.videoDetails, p = d ? {} : u.streamingData, m = (e, t = 128) => typeof e == "string" && e.length <= t ? e : "", h = (e) => Number.isFinite(e) ? e : void 0, g = (e) => /^\d{1,16}$/.test(m(e, 16)) ? e : h(e), _ = (e, t) => {
		if (e == null) return [];
		if (!Array.isArray(e) || e.length > t) throw Error("Unexpected player list");
		return e;
	}, v = _(p.formats, 64), y = _(p.adaptiveFormats, 384);
	for (let e of [...v, ...y]) {
		if (e?.drmFamilies?.length || e?.drmTrackType) return "protected";
		if (!e) return "invalid";
		let t = typeof e.url == "string" && e.url.length < 16384 ? e.url.match(/[?&]expire=(\d+)(?:&|$)/)?.[1] : null;
		if (t && Number(t) * 1e3 <= Date.now()) return "expired";
	}
	let b = (e) => {
		let t = e.audioTrack;
		return {
			itag: g(e.itag),
			mimeType: m(e.mimeType, 256),
			width: h(e.width),
			height: h(e.height),
			fps: h(e.fps),
			quality: m(e.quality),
			qualityLabel: m(e.qualityLabel),
			approxDurationMs: g(e.approxDurationMs),
			bitrate: h(e.bitrate),
			averageBitrate: h(e.averageBitrate),
			contentLength: g(e.contentLength),
			audioChannels: h(e.audioChannels),
			audioSampleRate: g(e.audioSampleRate),
			audioQuality: m(e.audioQuality),
			audioTrack: t ? {
				id: m(t.id),
				displayName: m(t.displayName),
				audioIsDefault: t.audioIsDefault === !0
			} : void 0,
			isDrc: e.isDrc === !0,
			isVb: e.isVb === !0,
			isDefault: e.isDefault === !0,
			isDubbed: e.isDubbed === !0,
			isDescriptive: e.isDescriptive === !0,
			colorInfo: {
				transferCharacteristics: m(e.colorInfo?.transferCharacteristics),
				primaries: m(e.colorInfo?.primaries)
			}
		};
	}, x = [], S = (e, t) => Array.isArray(e) ? e.slice(0, t) : [];
	for (let t of S(f.thumbnail?.thumbnails, 24)) {
		let n = m(t?.url, 4096);
		if (!n.startsWith("https://")) continue;
		let r = a(() => new URL(n));
		r && (!/(^|\.)ytimg\.com$/i.test(r.hostname) || r.username || r.password || r.port || r.pathname.match(/^\/(?:vi|vi_webp)\/([^/]+)\/[\w.-]+$/)?.[1] !== e || x.push({
			url: r.origin + r.pathname,
			width: h(t.width),
			height: h(t.height)
		}));
	}
	let C = S(u.captions?.playerCaptionsTracklistRenderer?.captionTracks, 256).map((e) => ({
		languageCode: m(e?.languageCode, 32),
		kind: m(e?.kind),
		vssId: m(e?.vssId),
		name: { simpleText: m(e?.name?.simpleText ?? e?.name?.runs?.[0]?.text) }
	}));
	return {
		videoDetails: {
			videoId: e,
			title: m(f.title, 512),
			author: m(f.author, 256),
			channelId: m(f.channelId),
			lengthSeconds: g(f.lengthSeconds),
			thumbnail: { thumbnails: x }
		},
		streamingData: {
			formats: v.map(b),
			adaptiveFormats: y.map(b)
		},
		captions: { playerCaptionsTracklistRenderer: { captionTracks: C } },
		qualityLevels: S(a(() => i?.getAvailableQualityLevels?.()), 32).map((e) => m(e, 32)),
		source: u === s ? "player" : "initial"
	};
}
function St(e) {
	return {
		data: null,
		reason: e,
		retryable: [
			"not-ready",
			"ad",
			"id-mismatch",
			"expired",
			"injection"
		].includes(e)
	};
}
async function Ct(e, t) {
	let n = r(t);
	if (!n || !Number.isInteger(e) || e < 0 || !chrome.scripting?.executeScript) return St("unsupported");
	try {
		let [t] = await chrome.scripting.executeScript({
			target: { tabId: e },
			world: "MAIN",
			injectImmediately: !0,
			func: xt,
			args: [n]
		}), r = t?.result;
		if ([
			"not-ready",
			"ad",
			"id-mismatch",
			"live",
			"protected",
			"expired",
			"unavailable",
			"invalid"
		].includes(r)) return St(r);
		if (!r) return St("not-ready");
		if (r.videoDetails?.videoId !== n) return St("id-mismatch");
		let { source: i, ...a } = r;
		return {
			data: a,
			reason: i === "initial" ? "initial" : "player",
			retryable: !1
		};
	} catch {
		return St("injection");
	}
}
function wt(e, t) {
	let n = e?.videoDetails, i = r(t);
	if (!i || n?.videoId !== i) return null;
	let a = n.thumbnail?.thumbnails || [], o = [...new Set([...a].sort((e, t) => (t.width || 0) - (e.width || 0)).map((e) => e.url))].slice(0, 12), s = Number(n.lengthSeconds);
	return x({
		schemaVersion: 3,
		url: t,
		siteName: "YouTube",
		mediaKind: "video",
		title: n.title,
		creator: n.author,
		canonicalUrl: "https://www.youtube.com/watch?v=" + i,
		thumbnailCandidates: o,
		thumbnailUrl: o[0] || "",
		mediaDurationSeconds: Number.isFinite(s) && s > 0 ? s : null
	});
}
// src/background/youtube-page-cache.js
var U = /* @__PURE__ */ new Map(), Tt = 3e4, Et = 12, Dt = [
	0,
	120,
	300,
	600,
	1e3
];
function W(e) {
	let t = U.get(e);
	t && (U.delete(e), clearTimeout(t.expiry), t.abort.abort(), t.show(null));
}
function Ot() {
	for (let e of U.keys()) W(e);
}
async function kt(e, t, n) {
	let r;
	try {
		return await Promise.race([e, new Promise((e) => {
			r = setTimeout(() => e(n), t);
		})]);
	} finally {
		clearTimeout(r);
	}
}
function At(e, t) {
	return new Promise((n) => {
		let r = () => {
			clearTimeout(i), t.removeEventListener("abort", r), n();
		}, i = setTimeout(r, e);
		t.addEventListener("abort", r, { once: !0 });
	});
}
async function jt(e, t, n) {
	let { signal: r } = e.abort, i = performance.now(), a = null, o = "not-ready";
	for (let s of Dt) {
		if (s && !r.aborted && await At(s, r), r.aborted) return { reason: "superseded" };
		let c = 2600 - (performance.now() - i);
		if (c <= 0) break;
		let l = await kt(Ct(t, n), c, { reason: "capture-timeout" });
		if (r.aborted) return { reason: "superseded" };
		if (l.data) {
			let t = wt(l.data, n);
			t && (a?.thumbnailUrl && !t.thumbnailUrl && (t.thumbnailUrl = a.thumbnailUrl, t.thumbnailCandidates = a.thumbnailCandidates), a = t), a?.title && a.thumbnailUrl && e.show(a);
		}
		let u = l.data ? bt(l.data, n) : l;
		if (o = u.reason, !u.retryable || s === Dt.at(-1)) return u.item && !u.item.thumbnail && a?.thumbnailUrl && (u.item.thumbnail = a.thumbnailUrl), {
			item: u.item,
			preview: a,
			reason: o,
			source: l.data ? l.reason : void 0
		};
		k("page.retry", {
			traceId: e.traceId,
			phase: o,
			elapsedMs: performance.now() - i
		});
	}
	return {
		preview: a,
		reason: o
	};
}
function Mt(e, t, n) {
	W(e), U.size >= Et && W(U.keys().next().value);
	let r = {
		key: d(t),
		traceId: n,
		abort: new AbortController()
	};
	U.set(e, r), r.preview = new Promise((e) => {
		r.show = e;
	});
	let i = performance.now();
	return r.result = jt(r, e, t).catch(() => ({ reason: "invalid-player-data" })).then((t) => r.abort.signal.aborted ? (r.show(null), { reason: "superseded" }) : (r.show(t.preview), r.preview = Promise.resolve(t.preview), r.ready = !0, t.item ? (r.expiresAt = performance.now() + Tt, r.expiry = setTimeout(() => W(e), Tt)) : U.delete(e), k("page.capture", {
		traceId: n,
		phase: t.reason,
		status: t.item ? t.source : "unavailable",
		itemCount: t.item?.formats.length,
		elapsedMs: performance.now() - i
	}), t)), r;
}
function Nt(e, t, n, r) {
	let i = U.get(e), a = i?.key === d(t) && (!i.ready || i.expiresAt > performance.now());
	return k("page.cache", {
		traceId: n,
		phase: r,
		parentTraceId: a ? i.traceId : void 0,
		status: a ? i.ready ? "hit" : "joined" : "miss"
	}), a ? i : Mt(e, t, n);
}
function Pt(e, t, n) {
	return Nt(e, t, n, "analysis").result;
}
async function Ft({ sourceTabId: e, url: t }) {
	if (!Number.isInteger(e) || !r(t)) return null;
	let n = oe(), i = await le().catch(() => !1), a = await chrome.tabs.get(e);
	if (d(a.url) !== d(t)) return null;
	let o = i ? Nt(e, t, n, "preview") : null, s = await o?.preview;
	if (o?.abort.signal.aborted) return null;
	if (s?.title && s.thumbnailUrl) return s;
	let c = await kt(_(e), 900, null).catch(() => null);
	return !c || d(c.url) !== d(t) ? s : s ? {
		...c,
		...s,
		title: s.title || c.title,
		thumbnailUrl: s.thumbnailUrl || c.thumbnailUrl,
		creator: s.creator || c.creator
	} : c;
}
// src/background/analysis-tool-status.js
var It = "pageAnalysisPolicy", Lt, Rt = 0;
function zt(e, t) {
	if (!a(t)) return null;
	let { youtubeVideoPlaylistMode: n, youtubeHighRiskPlaylistPrompt: r, forceAnalysis: i, thumbnailMode: o, subtitleMode: s, chapterMode: c, alwaysShowDownloadRange: l, unknownFilesizeFormatPolicy: u, useAria2: d } = e, f = e.downloadDirectory ?? e.outputDirectory, p = e.aria2Available ?? e.dependencies?.find((e) => e.id === "aria2c")?.available;
	return ![
		"ask",
		"video",
		"ignore"
	].includes(n) || ![
		r,
		i,
		l,
		d,
		p
	].every((e) => typeof e == "boolean") || ![
		o,
		s,
		c,
		u,
		f
	].every((e) => typeof e == "string") ? null : {
		...t,
		youtubeVideoPlaylistMode: n,
		youtubeHighRiskPlaylistPrompt: r,
		forceAnalysis: i,
		host: A(e),
		info: {
			thumbnailMode: o,
			subtitleMode: s,
			chapterMode: c,
			alwaysShowDownloadRange: l,
			unknownFilesizeFormatPolicy: u,
			useAria2: d,
			outputDirectory: f,
			aria2Available: p
		}
	};
}
async function Bt() {
	let e = (await chrome.storage.session.get(It))[It];
	return h(e) ? e : null;
}
function Vt() {
	return Lt ??= Ht().catch(() => null).finally(() => {
		Lt = void 0;
	}), Lt;
}
async function Ht() {
	await Ut;
	let e = Rt, t = await Bt();
	if (t) return t;
	let n = await chrome.runtime.sendNativeMessage(M, j({ action: "status" }));
	if (!n?.ok) return null;
	let r = u(n.data);
	return a(r) && await Wt(r, {
		data: n.data,
		generation: e
	}), Bt();
}
var Ut = Promise.resolve();
function G(e, t = !1) {
	return Wt(u(e), {
		explicit: t,
		data: e
	});
}
function Wt(e, { explicit: t = !1, data: n, generation: r }) {
	return !t && e.y == null && e.g == null ? Promise.resolve() : (Ut = Ut.catch(() => {}).then(async () => {
		if (r !== void 0 && r !== Rt) return;
		let i = zt(n, e);
		if (i) Rt++, await chrome.storage.session.set({ [It]: i });
		else {
			let r = await Bt();
			(t || n?.dependencies || r && (r.y !== e.y || r.g !== e.g)) && (Rt++, await chrome.storage.session.remove(It));
		}
		await chrome.storage.local.set({ [g]: e });
	}), Ut);
}
// src/background/youtube-page-analysis.js
function Gt(e) {
	if (!r(e.url)) return null;
	if (e.action !== "analyzeIndexedSources" || !e.standardAdd || !e.analysisTools?.includes("y")) return "other-action";
	if (e.retryBackend) return "backend-retry";
	if (e.musicOnly) return "music";
	if (e.resolveIndex != null) return "playlist-item";
	if (e.playlistMode || e.playlistScope !== "current") return "playlist";
	let t = new URL(e.url);
	return t.protocol === "https:" ? e.scopeChoice === "current" ? "page" : e.scopeChoice === "auto" ? t.searchParams.has("list") ? t.pathname !== "/watch" || ![
		"youtube.com",
		"www.youtube.com",
		"m.youtube.com",
		"music.youtube.com"
	].includes(t.hostname) || t.port || t.username || t.password || !i(e.url).selectable || t.searchParams.getAll("v").length !== 1 || t.searchParams.getAll("list").length !== 1 || !/^[\w-]+$/.test(t.searchParams.get("list")) || !/[?&]list=[\w-]+(?:&|$)/.test(t.search) || !/[?&]v=[\w-]{11}(?:&|$)/.test(t.search) ? "scope-prompt" : "mixed" : "page" : "scope-prompt" : "unsupported-scheme";
}
async function Kt({ sourceTabId: e, url: t }, n, r, i, a) {
	async function o(e, t) {
		let n = performance.now();
		try {
			return await t();
		} finally {
			a[e] = performance.now() - n;
		}
	}
	let s = await o("hostSettingsMs", () => kt(Vt(), 3e3, "timeout"));
	if (s === "timeout") return i("host-timeout");
	if (!s) return i("settings-error");
	if (!s.y) return i("tool-unavailable");
	if (n === "mixed") {
		if (s.youtubeVideoPlaylistMode === "ignore") return i("native-scope");
		if (s.youtubeVideoPlaylistMode === "ask") {
			let e = new URL(t).searchParams.get("list"), n = s.youtubeHighRiskPlaylistPrompt && /^(?:RD|UULP|UUSH|LL$|FL|OLAK5UY)/i.test(e);
			return i("scope-prompt", {
				host: s.host,
				prompt: {
					kind: "videoOrPlaylist",
					risk: n
				}
			});
		}
	}
	if (s.forceAnalysis) return i("force-analysis");
	if (s.info.chapterMode !== "off") return i("chapter-mode");
	let c = await o("preferenceMs", () => le().catch(() => null));
	if (!c) return i(c === !1 ? "disabled" : "preference-error");
	let { item: l, reason: u } = await o("pageWaitMs", () => Pt(e, t, r));
	if (!l) return i(u);
	let d = await o("solverMs", () => kt(rt(l.formats).catch(() => null), 3e3, "timeout"));
	return d === "timeout" ? i("solver-timeout") : d ? i(u, {
		host: s.host,
		info: {
			itemCount: 1,
			phase: "complete",
			...s.info
		},
		item: {
			...l,
			...d
		}
	}) : i("solver-error");
}
async function qt(e, t, n) {
	let r = performance.now(), i = {}, a = (e, t = null) => (k("page.analysis", {
		traceId: n,
		phase: e,
		status: t?.prompt ? "prompt" : t ? "success" : "fallback",
		elapsedMs: performance.now() - r,
		itemCount: t?.item?.formats.length,
		...i
	}), t);
	try {
		return await Kt(e, t, n, a, i);
	} catch {
		return a("unexpected-error");
	}
}
// src/background/gallery-timeline-port.js
function Jt(e) {
	chrome.runtime.onConnect.addListener((t) => {
		if (t.name !== "yt-dlp-gui-timeline-browse") return;
		let n = new AbortController(), r = !1, i = (e) => {
			if (!n.signal.aborted) try {
				t.postMessage(e);
			} catch {
				n.abort(new DOMException("Album disconnected", "AbortError"));
			}
		};
		t.onDisconnect.addListener(() => n.abort(new DOMException("Album disconnected", "AbortError"))), t.onMessage.addListener((t) => {
			r || (r = !0, e(t.request, n.signal, (e) => i({
				event: "post",
				page: e
			})).then((e) => i({
				event: "complete",
				page: e
			})).catch((e) => {
				n.signal.aborted || i({
					event: "error",
					message: String(e.message || e)
				});
			}));
		});
	});
}
// src/background/native-extractor-recognition.js
var Yt = /* @__PURE__ */ new Set([
	"analyze",
	"analyzeSelected",
	"analyzeSources",
	"analyzeIndexedSources",
	"galleryRead"
]);
async function Xt(e) {
	if (!Yt.has(e.action) && (e.action !== "download" || e.backend !== "g")) return e;
	if (e.standardAdd) {
		let t = await Ze(e.url).catch(() => void 0);
		return t ? {
			...e,
			extractorRecognition: t
		} : e;
	}
	return {
		...e,
		extractorRecognition: await Ze(e.url)
	};
}
// src/background/dependency-tool-port.js
function Zt(e, t) {
	Qt(e, "yt-dlp-gui-dependency-tools", "dependency", [
		"checkDependencyTools",
		"installDependencyTool",
		"updateDependencyTool"
	], t), Qt(e, "yt-dlp-gui-app-update", "appUpdate", ["checkAppUpdate", "stageAppUpdate"]);
}
function Qt(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Set(), o, s = (e, t) => {
		try {
			e.postMessage(t);
		} catch {
			a.delete(e);
		}
	}, c = (e) => {
		for (let t of a) s(t, e);
	}, l = (e) => ({
		ok: !0,
		data: {
			event: n + "Active",
			request: e.request,
			steps: e.steps,
			progress: e.progress
		}
	});
	chrome.runtime.onConnect.addListener((u) => {
		let d = u.sender?.url?.split(/[?#]/, 1)[0];
		u.name === t && d === chrome.runtime.getURL("options.html") && (a.add(u), o && s(u, l(o)), u.onDisconnect.addListener(() => a.delete(u)), u.onMessage.addListener((t) => {
			if (!r.includes(t?.action)) return;
			if (o) {
				s(u, l(o));
				return;
			}
			let a = {
				request: {
					action: t.action,
					tool: t.tool
				},
				steps: {}
			};
			o = a, c(l(a));
			let d;
			try {
				d = chrome.runtime.connectNative(e);
				let t = (e) => {
					o === a && (o = void 0, c(e));
				};
				d.onMessage.addListener((e) => {
					if (!e.ok || e.data?.event === n + "Complete") e.ok && e.data?.event === "dependencyComplete" && i?.(e.data).catch(console.warn), t(e), d.disconnect();
					else if (e.data?.event === n + "Progress") {
						let t = e.data.progress;
						t.tool ? a.steps[t.tool] = t : a.progress = t, c(e);
					}
				}), d.onDisconnect.addListener(() => {
					t({
						ok: !1,
						message: chrome.runtime.lastError?.message
					});
				}), d.postMessage(a.request);
			} catch (e) {
				o = void 0, d?.disconnect(), c({
					ok: !1,
					message: e.message
				});
			}
		}));
	});
}
// src/background/shared-settings-port.js
var $t = 3e4;
function en(e, t) {
	let n;
	return chrome.runtime.onConnect.addListener((r) => {
		r.name === "shared-settings-v1" && r.sender?.id === chrome.runtime.id && r.sender.url?.split(/[?#]/, 1)[0] === chrome.runtime.getURL("options.html") && (n ??= tn(e, t, () => {
			n = void 0;
		}), n.attach(r));
	}), () => n?.releaseForUpdate() ?? !0;
}
function tn(e, t, n) {
	let r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), a, o, s;
	function c(e) {
		if (r.delete(e)) {
			for (let [t, n] of i) n.page === e && (clearTimeout(n.timer), i.delete(t));
			r.size || (clearTimeout(s), a?.disconnect(), n());
		}
	}
	function l(e, t) {
		try {
			e.postMessage(t);
		} catch {
			c(e);
		}
	}
	function u(e, t = !0) {
		for (let n of r) l(n, {
			type: "error",
			message: e || C("nativeDisconnected"),
			retry: t
		}), c(n), n.disconnect();
	}
	function d(e, t) {
		clearTimeout(s), e.downloadDirectory && e.downloadDirectory !== o?.data.downloadDirectory && chrome.storage.local.set({ v2DownloadDirectory: e.downloadDirectory }).catch(console.warn), G(e).catch(console.warn), o = {
			type: "snapshot",
			data: e,
			watchUnavailable: !a
		};
		for (let e of r) e !== t && l(e, o);
	}
	function f(e) {
		let t = i.get(e.requestId);
		if (!t) return;
		clearTimeout(t.timer), i.delete(e.requestId);
		let { page: n, requestId: r } = t;
		l(n, {
			...e,
			requestId: r
		});
	}
	function p(e, n) {
		if (!r.has(e)) return;
		if (!o || !pe(n)) {
			l(e, fe(n?.requestId, "invalid_request", C("hostRejected")));
			return;
		}
		let s = crypto.randomUUID(), c = setTimeout(() => f(fe(s, "timeout", C("nativeNoData"))), $t);
		i.set(s, {
			page: e,
			requestId: n.requestId,
			timer: c
		});
		try {
			if (a && me(o.data, "settings.duplex.v1")) {
				a.postMessage({
					...n,
					requestId: s
				});
				return;
			}
			let e = n.method === "settings.get" ? { action: "getSharedSettings" } : {
				action: "updateSharedSettings",
				settings: n.params.settings
			};
			t(j(e), (e) => {
				e?.ok ? (!a && r.size && d(e.data, i.get(s)?.page), f({
					type: "response",
					version: 1,
					requestId: s,
					result: e.data
				})) : f(fe(s, "host_rejected", e?.message || C("hostRejected")));
			});
		} catch (e) {
			f(fe(s, "send_failed", e.message));
		}
	}
	function m(e) {
		r.size && (e?.data?.type === "response" ? (e.ok && e.data.result && d(e.data.result, i.get(e.data.requestId)?.page), f(e.data)) : e?.ok && e.data ? d(e.data) : !o && /action is not supported/i.test(e?.message) ? (a.disconnect(), a = void 0, t(j({ action: "getSharedSettings" }), (e) => {
			e?.ok ? d(e.data) : u(e?.message);
		})) : u(e?.message));
	}
	function h(t) {
		if (r.add(t), t.onDisconnect.addListener(() => c(t)), t.onMessage.addListener((e) => p(t, e)), o) return l(t, o);
		if (!(r.size > 1)) {
			s = setTimeout(() => u(C("nativeNoData")), $t);
			try {
				a = chrome.runtime.connectNative(e), a.onMessage.addListener(m), a.onDisconnect.addListener(() => {
					let e = chrome.runtime.lastError?.message;
					a && u(e);
				}), a.postMessage(j({ action: "watchSharedSettings" }));
			} catch (e) {
				u(e.message);
			}
		}
	}
	function g() {
		return !i.size && (u(C("applicationUpdateInProgress"), !1), !0);
	}
	return {
		attach: h,
		releaseForUpdate: g
	};
}
// src/shared/native-host-errors.js
var nn = "https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest";
function rn(e) {
	let t = String(e || "").toLowerCase();
	return t.includes("native messaging host not found") || t.includes("specified native messaging host not found") || t.includes("failed to start native messaging host");
}
// src/background/browser-download-save.js
async function an(e, t) {
	let n = new Uint8Array(await e.arrayBuffer()), r = [];
	for (let e = 0; e < n.length; e += 24576) t?.throwIfAborted(), r.push(btoa(String.fromCharCode(...n.subarray(e, e + 24576))));
	return `data:${/^[\w.+-]+\/[\w.+-]+$/.test(e.type) ? e.type : "application/octet-stream"};base64,${r.join("")}`;
}
async function on(e, t, n, r) {
	n?.throwIfAborted();
	let i = await an(e, n);
	n?.throwIfAborted();
	let a = await chrome.downloads.download({
		url: i,
		filename: t,
		conflictAction: "uniquify",
		saveAs: !1
	});
	if (!Number.isInteger(a)) throw Error("Browser returned no download ID.");
	try {
		await r(a), n?.throwIfAborted(), await new Promise((e, t) => {
			let r = () => {
				chrome.downloads.onChanged.removeListener(o), n?.removeEventListener("abort", s);
			}, i = (n) => {
				n === "complete" ? (r(), e()) : n === "interrupted" && (r(), t(Error(C("browserDownloadInterrupted"))));
			}, o = (e) => {
				e.id === a && i(e.state?.current);
			}, s = () => {
				r(), t(n.reason);
			};
			chrome.downloads.onChanged.addListener(o), n?.addEventListener("abort", s, { once: !0 }), chrome.downloads.search({ id: a }).then((e) => i(e[0]?.state)).catch((e) => {
				r(), t(e);
			}), n?.aborted && s();
		});
	} catch (e) {
		throw n?.aborted && await chrome.downloads.cancel(a).catch(() => {}), e;
	}
}
// src/background/browser-download-jobs.js
var sn = "browserDownloadTasks", cn = "YT_DLP_GUI_BROWSER_DOWNLOAD_EVENT", ln = (e) => ["running", "stopping"].includes(e?.state);
function un({ readTimeline: t } = {}) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	function i(e, t) {
		r.delete(e), t.state !== "idle" && r.set(e, t);
		let i = [...r].filter(([e, t]) => !ln(t));
		for (let [e] of i.slice(0, -16)) r.delete(e), n.get(e)?.busy() || n.delete(e);
		return chrome.storage.session.set({ [sn]: [...r.values()] });
	}
	let a = chrome.storage.session.get(sn).then((t) => {
		for (let n of t[sn] || []) {
			let t = e(n.sourcePageUrl);
			t && r.set(t, ln(n) ? {
				...n,
				state: "failed",
				revision: n.revision + 1,
				message: C("browserJobInterrupted")
			} : n);
		}
	});
	async function o(o, s) {
		await a;
		let c = e(s.sourcePageUrl || s.sourceUrl);
		if (o === "status") return {
			ok: !0,
			task: r.get(c) || { state: "idle" }
		};
		if (!c) throw Error(C("downloadListInvalid"));
		o === "start" && !n.has(c) && n.set(c, dn(t, r.get(c), (e) => i(c, e)));
		let l = n.get(c);
		if (!l) throw Error(C("downloadItemChanged"));
		try {
			return await l[o](s);
		} finally {
			!l.busy() && n.get(c) === l && n.delete(c);
		}
	}
	return {
		start: (e) => o("start", e),
		status: (e) => o("status", e),
		stop: (e) => o("stop", e),
		changeItem: (e) => o("changeItem", e)
	};
}
function dn(e, t, n) {
	let r = t || { state: "idle" }, i, a, o = !1, s = !1, c;
	async function l() {
		for (s = !0; c;) {
			let { snapshot: e, resolve: t, reject: r } = c;
			c = null;
			try {
				await n(e), t?.();
			} catch (t) {
				k("browser-download.snapshot", {
					traceId: e.traceId,
					status: "write-failed"
				}), r?.(t);
			}
		}
		s = !1;
	}
	function u(e, t = !1) {
		e.state && e.state !== r.state && k("browser-download.state", {
			traceId: r.traceId,
			status: e.state,
			completedItems: r.completedItems || 0
		}), r = {
			...r,
			...e,
			revision: (r.revision || 0) + 1
		};
		let n = r;
		t || chrome.runtime.sendMessage({
			type: cn,
			task: n
		}).catch(() => {});
		let i = {
			...c,
			snapshot: n
		}, a = t ? new Promise((e, t) => Object.assign(i, {
			resolve: e,
			reject: t
		})) : void 0;
		return c = i, s || l(), a;
	}
	async function d(t, n) {
		n.throwIfAborted();
		let i = t.gallery;
		if (i.timeline) {
			if (!e) throw Error("Timeline reader unavailable.");
			for (; i.timeline.hasMore;) n.throwIfAborted(), u({ message: C("timelineReadProgress", { number: i.timeline.postStart }) }), i = ce(i, await e(ie(i), n));
		}
		let a = ae(i);
		if (!a?.length) throw Error(C("browserDownloadNoMedia"));
		let o = 0, s = 0, c = "", l = 0, d = /* @__PURE__ */ new Map();
		if (i.timeline) for (let e of i.posts || []) e.media?.length && (l += e.media.length, d.set(l, /^\d{4}-\d{2}-\d{2}/.test(e.date) ? e.date.slice(0, 10) : ""));
		let f = null, p = () => ({
			mediaCount: o,
			total: a.length,
			...i.timeline ? {
				postCount: s,
				date: c
			} : {}
		});
		return u({ galleryFeedback: p() }), await re({
			gallery: i,
			media: a,
			selected: new Set(a.map((e, t) => t)),
			asZip: t.mode === "browser-zip",
			permissionsAlreadyGranted: !0,
			signal: n,
			session: { prepare: async (e, t) => {
				let n = await se(e, {
					...t,
					writeXmp: et
				});
				return {
					blob: new Blob([n.bytes], { type: n.mime }),
					xmp: n.xmp
				};
			} },
			save: async (e, n, i) => {
				await on(e, n, i, (e) => {
					f = e, u({ downloadIds: [...r.downloadIds, e] });
				}), t.mode === "browser-zip" ? (o = a.length, s = d.size, c = [...d.values()].findLast(Boolean) || "") : (o += 1, d.has(o) && (s += 1, c = d.get(o) || c)), u({ galleryFeedback: p() });
			},
			progress: (e) => u({ message: e })
		}), {
			...p(),
			lastId: f,
			archive: t.mode === "browser-zip"
		};
	}
	async function f(e, t) {
		let n = setInterval(() => chrome.runtime.getPlatformInfo().catch(() => {}), 25e3);
		try {
			for (let n of e) {
				if (t.throwIfAborted(), !r.queuedSourceItemKeys.includes(n.key)) continue;
				let e = new AbortController();
				a = e, u({
					currentSourceItemKey: n.key,
					title: n.gallery.title || "gallery-dl",
					galleryFeedback: { mediaCount: 0 },
					message: C("downloadPreparing")
				});
				let i;
				try {
					i = await d(n, AbortSignal.any([t, e.signal]));
				} catch (n) {
					if (t.aborted || !e.signal.aborted) throw n;
				}
				a = null, u({
					...i ? {
						completedItems: r.completedItems + 1,
						completedSourceItemKeys: [...r.completedSourceItemKeys, n.key],
						galleryItemCompletions: y(r, r, n.key, n.gallery.timeline?.range, i)
					} : { stoppedSourceItemKeys: [...r.stoppedSourceItemKeys, n.key] },
					queuedSourceItemKeys: r.queuedSourceItemKeys.filter((e) => e !== n.key),
					currentSourceItemKey: null,
					itemStoppingKey: null,
					galleryFeedback: null
				});
			}
			t.throwIfAborted(), u({ state: r.stoppedSourceItemKeys.length ? "stopped" : "completed" });
		} catch (e) {
			u({
				state: t.aborted ? "stopped" : "failed",
				itemStoppingKey: null,
				message: t.aborted ? C("downloadStopped") : String(e?.message || e)
			});
		} finally {
			clearInterval(n), a = null, i = null;
		}
	}
	async function m(e) {
		if (o || i || ln(r)) throw Error(C("downloadAlreadyRunning"));
		o = !0;
		try {
			let t = e.jobs;
			if (!Array.isArray(t) || !t.length || t.length > 100) throw Error(C("downloadListInvalid"));
			for (let e of t) {
				let t = ae(e.gallery);
				if (!["browser-files", "browser-zip"].includes(e.mode) || !te(t)) throw Error("Invalid browser download item.");
				t.forEach(ee);
				let n = [...new Set(t.map((e) => new URL(e.url).origin + "/*"))];
				if (!await chrome.permissions.contains({ origins: n })) throw Error(C("mediaPermissionRequired"));
			}
			i = new AbortController();
			let n = r;
			r = {
				state: "running",
				revision: r.revision || 0,
				sourceTabId: e.sourceTabId,
				sourcePageUrl: e.sourcePageUrl,
				traceId: oe(),
				sourceAnalysisStartedAt: e.sourceAnalysisStartedAt,
				itemCount: t.length,
				startedAt: Date.now(),
				completedItems: 0,
				completedSourceItemKeys: [],
				stoppedSourceItemKeys: [],
				queuedSourceItemKeys: t.map((e) => e.key),
				galleryItemCompletions: t.reduce((t, n) => p(t, e, n.key, n.mode === "browser-zip"), r.galleryItemCompletions || {}),
				galleryFeedback: null,
				downloadIds: [],
				message: C("downloadPreparing")
			}, k("browser-download.start", {
				traceId: r.traceId,
				itemCount: t.length
			});
			try {
				await u({}, !0);
			} catch (e) {
				throw i = null, r = {
					...n,
					revision: r.revision
				}, u({}), Error(C("browserJobStateFailed"), { cause: e });
			}
			let a = { ...r };
			return f(t, i.signal).catch((e) => console.error("Browser download job failed:", e.name)), {
				ok: !0,
				task: a
			};
		} finally {
			o = !1;
		}
	}
	async function h({ traceId: e }) {
		if (!e || e !== r.traceId) throw Error(C("downloadItemChanged"));
		return i && r.state === "running" && (u({ state: "stopping" }), i.abort(new DOMException("Download stopped", "AbortError"))), {
			ok: !0,
			task: { ...r }
		};
	}
	async function g({ traceId: e, sourceItemKey: t, operation: n }) {
		if (r.traceId !== e || r.state !== "running" || !r.queuedSourceItemKeys.includes(t)) throw Error(C("downloadItemChanged"));
		if (n === "stop" && t === r.currentSourceItemKey && a) {
			if (r.itemStoppingKey === t) return {
				ok: !0,
				task: { ...r }
			};
			u({ itemStoppingKey: t }), a.abort(new DOMException("Download stopped", "AbortError"));
		} else if (n === "remove" && t !== r.currentSourceItemKey) u({
			itemCount: r.itemCount - 1,
			queuedSourceItemKeys: r.queuedSourceItemKeys.filter((e) => e !== t)
		});
		else throw Error(C("downloadItemChanged"));
		return {
			ok: !0,
			task: { ...r }
		};
	}
	return {
		start: m,
		stop: h,
		changeItem: g,
		busy: () => o || !!i || ln(r)
	};
}
// src/background/gallery-timeline-reader.js
function fn(e, t) {
	let n = m(e, t.url);
	if (!n.length) return [];
	let r = v(n, t.siteName, t.url);
	return r.posts || [r];
}
function pn(e) {
	return async function(t, n, r = () => {}) {
		n?.throwIfAborted();
		let i = await e({
			action: "galleryRead",
			backend: "g",
			url: t.url,
			sourceTabId: t.sourceTabId,
			timelineRange: l(t.timelineRange),
			postStart: t.postStart || 1,
			...t.postCount == null ? {} : { postCount: t.postCount }
		});
		return n?.throwIfAborted(), new Promise((e, a) => {
			let o = Date.now();
			k("timeline.start", {
				traceId: i.traceId,
				nextStart: t.postStart || 1,
				postCount: t.postCount
			});
			let s = chrome.runtime.connectNative("kannagi0303.yt_dlp_gui"), c = [], u = !1, d = !1, f = Promise.resolve(), p = t.postStart || 1, m = (t, r) => {
				u || (u = !0, d = !0, k("timeline.finish", {
					traceId: i.traceId,
					elapsedMs: Date.now() - o,
					status: n?.aborted ? "cancelled" : t ? "failed" : "completed",
					nextStart: p,
					itemCount: c.length
				}), n?.removeEventListener("abort", g), s.disconnect(), t ? a(t) : e(r));
			}, h = (e, t) => {
				d || (d = !0, f.then(() => m(e, t), (e) => m(e)));
			}, g = () => m(n.reason);
			n?.addEventListener("abort", g, { once: !0 }), s.onMessage.addListener((e) => {
				if (d) return;
				if (!e?.ok) {
					h(Error(e?.message || C("timelineReadFailed")));
					return;
				}
				let n = e.data;
				try {
					if (n?.event === "item" && c.push(n.item), n?.event === "post") {
						if (!Array.isArray(n.items) || n.nextStart !== p + 1) throw Error("Non-contiguous timeline cursor.");
						p = n.nextStart, c.push(...n.items), k("timeline.post", {
							traceId: i.traceId,
							nextStart: p,
							itemCount: n.items.length
						});
						let e = {
							posts: fn(n.items, t),
							timelineRange: l(n.timelineRange),
							nextStart: p,
							hasMore: !0
						};
						f = f.then(() => {
							if (!u) return r(e);
						}), f.catch((e) => m(e));
					}
					if (n?.event === "complete") {
						if (!Number.isInteger(n.nextStart) || n.nextStart < p || typeof n.hasMore != "boolean") throw Error("Incomplete timeline completion response.");
						h(null, {
							posts: fn(c, t),
							timelineRange: l(n.timelineRange),
							nextStart: n.nextStart,
							hasMore: n.hasMore
						});
					}
					n?.event === "stopped" && h(Error(C("analysisStoppedStatus")));
				} catch (e) {
					h(e);
				}
			}), s.onDisconnect.addListener(() => {
				d || h(Error(chrome.runtime.lastError?.message || C("nativeDisconnected")));
			}), s.postMessage(i), n?.aborted && g();
		});
	};
}
// src/background/analysis-retry.js
function mn(e) {
	return e.request.retryBackend === "y" ? ["yt-dlp"] : e.request.retryBackend === "g" ? ["gallery-dl"] : ["yt-dlp", "gallery-dl"];
}
function hn(e, t, n) {
	if (e.retryBackend == null) return null;
	let r = e.retryBackend, i = r === "y" ? "yt-dlp" : r === "g" ? "gallery-dl" : null;
	if (!i || e.analysisTools?.length !== 1 || e.analysisTools[0] !== r || t?.data?.request?.schemaVersion !== 24 || !["failed", "interrupted"].includes(t.data[i]?.status)) throw Error("Only a failed analyzer in the current source document can be retried.");
	let a = structuredClone(t.data);
	return a.request = {
		...a.request,
		status: "analyzing",
		startedAt: n,
		updatedAt: n,
		retryBackend: r,
		analysisTools: e.analysisTools,
		routed: !1
	}, delete a.request.message, delete a.request.prompt, delete a.request.cachedAt, a[i] = {
		status: "pending",
		info: {},
		items: []
	}, a;
}
function gn(e, t) {
	if (!e.request.retryBackend || t === "stopped") return t;
	let n = [e["yt-dlp"]?.status, e["gallery-dl"]?.status], r = n.some((e) => ["failed", "interrupted"].includes(e));
	return n.some((e) => ["found", "collection"].includes(e)) ? r ? "partial" : "completed" : r ? "failed" : n.every((e) => ["disabled", "notMatched"].includes(e)) ? "notMatched" : n.includes("notFound") ? "notFound" : n.includes("unavailable") ? "unavailable" : n.includes("unsupported") ? "unsupported" : "notFound";
}
// src/background/tab-document-reset.js
function _n() {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map(), n = (t) => e.get(t) || 0;
	return {
		revision: n,
		isCurrent: (e, t) => n(e) === t,
		reset(r, i) {
			e.set(r, n(r) + 1);
			let a = (t.get(r) || Promise.resolve()).catch(() => {}).then(i);
			t.set(r, a);
			let o = () => {
				t.get(r) === a && t.delete(r);
			};
			return a.then(o, o), a;
		},
		async wait(e) {
			for (; t.has(e);) await t.get(e);
		}
	};
}
// src/background/music-commands.js
var vn = Promise.resolve(), yn = "extensionMusicWindowBounds";
function bn(e) {
	let t = chrome.runtime.getURL("music.html");
	return e.tabs?.some((e) => e.url === t || e.pendingUrl === t);
}
chrome.windows.onBoundsChanged.addListener((e) => {
	if (e.type !== "popup" || e.state !== "normal") return;
	let { left: t, top: n, width: r, height: i } = e;
	[
		t,
		n,
		r,
		i
	].every(Number.isInteger) && chrome.windows.get(e.id, { populate: !0 }).then((e) => {
		if (bn(e)) return chrome.storage.local.set({ [yn]: {
			left: t,
			top: n,
			width: r,
			height: i
		} });
	}).catch(() => {});
});
function xn(e) {
	let t = vn.then(() => Cn(e));
	return vn = t.catch(() => {}), t;
}
async function Sn() {
	let e = chrome.runtime.getURL("music.html"), t = await chrome.windows.getAll({
		populate: !0,
		windowTypes: ["normal", "popup"]
	}), n = t.find((e) => e.type === "popup" && bn(e));
	if (n) await chrome.windows.update(n.id, n.state === "minimized" ? {
		state: "normal",
		focused: !0
	} : { focused: !0 });
	else {
		let n = (await chrome.storage.local.get(yn))[yn], r = t.filter((e) => e.type === "normal" && e.state !== "minimized"), i = n && r.some((e) => n.left + 80 < e.left + e.width && n.left + n.width > e.left + 80 && n.top + 40 < e.top + e.height && n.top + 40 > e.top);
		await chrome.windows.create({
			url: e,
			type: "popup",
			width: n?.width ?? 520,
			height: n?.height ?? 760,
			...i ? {
				left: n.left,
				top: n.top
			} : {}
		});
	}
}
async function Cn({ operation: e, tracks: t, id: n, targetId: r, after: i, settings: a, metadata: o, report: s }) {
	if (e === "open") return Sn();
	let { tracks: c, settings: l } = await ve(), u = {
		tracks: c,
		settings: l
	}, d;
	switch (e) {
		case "append":
		case "replace": {
			let n = (Array.isArray(t) ? t : []).map(he).filter(Boolean);
			if (!n.length) throw Error("Empty music list");
			let r = e === "append" ? c : [], i = new Set(r.map((e) => _e(e.url))), a = [];
			for (let e of n) {
				let t = _e(e.url);
				i.has(t) || (i.add(t), a.push({
					...e,
					url: ge(e.url),
					id: crypto.randomUUID()
				}));
			}
			if (s && e === "append" && (d = {
				added: a.length,
				duplicates: n.length - a.length,
				invalid: t.length - n.length
			}), !a.length) return d ?? u;
			u.tracks = [...r, ...a];
			break;
		}
		case "remove":
			u.tracks = c.filter((e) => e.id !== n);
			break;
		case "move": {
			let e = c.find((e) => e.id === n);
			if (!e || n === r) return u;
			let t = c.filter((e) => e.id !== n), a = t.findIndex((e) => e.id === r);
			if (a < 0) return u;
			t.splice(a + +(i === !0), 0, e), u.tracks = t;
			break;
		}
		case "metadata":
			u.tracks = c.map((e) => e.id === n ? {
				...e,
				...he({
					...e,
					...o,
					url: e.url
				})
			} : e);
			break;
		case "settings":
			u.settings = {
				volume: Number.isFinite(a?.volume) ? Math.min(1, Math.max(0, a.volume)) : l.volume,
				shuffle: typeof a?.shuffle == "boolean" ? a.shuffle : l.shuffle,
				repeat: [
					"off",
					"all",
					"one"
				].includes(a?.repeat) ? a.repeat : l.repeat
			};
			break;
		default: throw Error("Unknown music operation");
	}
	return await chrome.storage.local.set({ [N]: u }), d ?? u;
}
// src/background/background.js
var wn = pn(Kn);
Jt(wn);
var Tn = un({ readTimeline: wn });
Zt(M, G);
var En = en(M, dr), Dn = "YT_DLP_GUI_ANALYSIS_EVENT", On = {
	16: "/icons/app-enabled-16.png",
	32: "/icons/app-enabled-32.png"
}, kn = {
	16: "/icons/app-disabled-16.png",
	32: "/icons/app-disabled-32.png"
}, An = /* @__PURE__ */ new Map(), jn = {
	analyzing: {
		badge: "",
		color: "#1f5fbf",
		label: C("analyzingFormats")
	},
	analyzed: {
		badge: "",
		color: "#1f5fbf",
		label: C("formatsAnalyzed")
	},
	downloading: {
		badge: "",
		color: "#287a47",
		label: C("downloading")
	},
	completed: {
		badge: "",
		color: "#287a47",
		label: C("downloadCompleted")
	},
	failed: {
		badge: "!",
		color: "#a83a3a",
		label: C("operationFailed")
	}
};
function Mn(e) {
	let t = Math.max(0, Math.floor(Number(e) || 0));
	return t > 99 ? "99+" : t ? String(t) : "";
}
function K(e, t) {
	let n = String(e || "");
	return rn(n) ? {
		code: "nativeHostUnavailable",
		message: C("nativeHostUnavailable"),
		helpUrl: nn
	} : { message: n || C(t) };
}
function q(e) {
	String(e?.message || e).includes("No tab with id") || console.error("[toolbar-state]", e);
}
function Nn(e, t) {
	let n = (An.get(e) || Promise.resolve()).catch(() => {}).then(t);
	An.set(e, n);
	let r = () => {
		An.get(e) === n && An.delete(e);
	};
	return n.then(r, r), n;
}
async function Pn(e) {
	let { url: t } = await chrome.tabs.get(e), n = !1, r = !1;
	try {
		let e = new URL(t);
		if (["http:", "https:"].includes(e.protocol) && e.hostname) {
			n = !0;
			let { result: e } = await Xe(t);
			r = e.kind === "known";
		}
	} catch {}
	let i = `actionState:tab:${e}`, a = (n ? await chrome.storage.session.get(i) : {})[i], o = typeof a == "string" ? a : a?.operation, s = jn[o], c = o === "analyzed" || o === "completed" ? Mn(a?.count) : s?.badge || "";
	await chrome.action.setIcon({
		tabId: e,
		path: r ? On : kn
	}), await chrome.action.setBadgeText({
		tabId: e,
		text: n ? c : ""
	}), s && await chrome.action.setBadgeBackgroundColor({
		tabId: e,
		color: s.color
	}), await chrome.action.setTitle({
		tabId: e,
		title: n ? s?.label || C(r ? "supportedTitle" : "genericTitle") : C("unsupportedTitle")
	}), await (n ? chrome.action.enable(e) : chrome.action.disable(e));
}
function Fn(e) {
	return Nn(e, () => Pn(e));
}
function In(e) {
	return Nn(e, () => chrome.storage.session.remove(`actionState:tab:${e}`));
}
async function J(e, t, n = 0) {
	if (!Number.isInteger(e)) return;
	let r = `actionState:tab:${e}`;
	await Nn(e, async () => {
		await chrome.storage.session.set({ [r]: {
			operation: t,
			count: n
		} }), await Pn(e);
	});
}
function Ln(e) {
	return [
		"analysis",
		"choices",
		"selection",
		"galleryModes",
		"galleryRanges",
		"removedVideoItems",
		"popupRoute"
	].map((t) => `${t}:tab:${e}:`);
}
async function Rn() {
	let e = (e) => e === "analysisCacheIndex" || e.startsWith("analysisResult:v1:") || /^(analysis|choices|selection|galleryModes):(current|playlist):/.test(e);
	for (let t of [chrome.storage.session, chrome.storage.local]) {
		let n = await t.get(null), r = Object.keys(n).filter(e);
		r.length && await t.remove(r);
	}
}
function zn(e, t) {
	return e.startsWith(`analysis:tab:${t}:`);
}
function Bn(e, t) {
	return e.endsWith(`:${t}`) || e.endsWith(`:${t}:y`) || e.endsWith(`:${t}:g`);
}
function Vn(e, t = null) {
	let n = /* @__PURE__ */ new Map();
	for (let n of /* @__PURE__ */ new Set([
		...X.keys(),
		...Zn.keys(),
		...Q.keys()
	])) !zn(n, e) || t !== null && Bn(n, t) || (Qn.add(n), X.delete(n), Q.delete(n));
	for (let [r, { port: i, stream: a, fail: o }] of Z) !zn(r, e) || t !== null && Bn(r, t) || (Qn.add(r), X.delete(r), Z.delete(r), o?.(C("analysisStoppedStatus")), n.set(i, a));
	for (let [e, t] of n) {
		try {
			t.cancel(e);
		} catch {}
		try {
			e.disconnect();
		} catch {}
	}
}
async function Hn(e, t = null) {
	await Promise.all([...Zn].filter(([n]) => zn(n, e) && (t === null || !Bn(n, t))).map(([, e]) => e.catch(() => {})));
}
async function Un(e) {
	Vn(e), await Hn(e);
	let t = Ln(e), n = await chrome.storage.session.get(null), r = Object.keys(n).filter((e) => t.some((t) => e.startsWith(t)));
	r.length && await chrome.storage.session.remove(r), await In(e);
}
async function Wn(e, t) {
	Vn(e, t), await Hn(e, t);
	let n = Ln(e), r = await chrome.storage.session.get(null), i = Object.keys(r).filter((e) => n.some((t) => e.startsWith(t)) && !Bn(e, t));
	i.length && (await chrome.storage.session.remove(i), await In(e));
}
async function Gn() {
	let [e] = await chrome.tabs.query({
		active: !0,
		currentWindow: !0
	});
	e?.id != null && await Fn(e.id);
}
var Y = _n();
chrome.storage.onChanged.addListener((e, t) => {
	t === "local" && e.usePageDataAcceleration && Ot();
}), chrome.tabs.onUpdated.addListener((e, t) => {
	let n = !!t.url, r = t.status === "loading", i = null;
	if (r || n) {
		W(e);
		let n = r ? null : d(t.url);
		Vn(e, n), i = Y.reset(e, () => r ? Un(e) : Wn(e, n)), r && k("analysis.page-reset", { phase: "reload" });
	}
	(async () => {
		i && await i, (r || t.url || t.status === "complete") && await Fn(e);
	})().catch(q);
}), chrome.tabs.onRemoved.addListener((e) => {
	W(e), Vn(e), Y.reset(e, () => Un(e)).catch(q);
}), chrome.tabs.onActivated.addListener(({ tabId: e }) => {
	Fn(e).catch(q);
}), chrome.windows?.onFocusChanged?.addListener(() => Gn().catch(q)), chrome.runtime.onInstalled.addListener(() => {
	Rn().catch(q), Gn().catch(q);
}), chrome.runtime.onStartup.addListener(() => Gn().catch(q)), Gn().catch(q);
async function Kn(e) {
	let t = e.traceId || oe();
	k("cookies.start", { traceId: t });
	try {
		let n = await qn(await Xt({
			...e,
			traceId: t
		}));
		return k("cookies.resolved", {
			traceId: t,
			cookieCount: n.browserCookies?.length || 0
		}), n;
	} catch (e) {
		throw k("cookies.failed", { traceId: t }), e;
	}
}
async function qn(e) {
	if (e = j(e), ![
		"analyze",
		"analyzeSelected",
		"analyzeSources",
		"analyzeIndexedSources",
		"galleryRead",
		"download",
		"exportTrack",
		"saveBrowserCookies"
	].includes(e?.action)) return e;
	let t = Number.isInteger(e.sourceTabId) ? e.sourceTabId : null, [n] = t == null ? await chrome.tabs.query({
		active: !0,
		currentWindow: !0
	}) : [null], r = t ?? n?.id;
	if (!Number.isInteger(r)) throw Error(C("sourceTabMissing"));
	let i = n || await chrome.tabs.get(r), a = Date.now(), o = (await chrome.cookies.getAllCookieStores()).find((e) => e.tabIds.includes(r));
	if (!o) throw Error(C("cookieReadFailed"));
	let s = await O(e.url), c = [await chrome.cookies.getAll({
		domain: s,
		storeId: o.id
	})], l = [...new Map(c.flat().map((e) => [`${e.domain}\n${e.path}\n${e.name}`, e])).values()];
	return {
		...e,
		browserCookieContext: {
			incognito: typeof i.incognito == "boolean" ? i.incognito : null,
			snapshotUnixMs: a
		},
		browserCookies: l.map(({ domain: e, hostOnly: t, path: n, secure: r, expirationDate: i, name: a, value: o }) => ({
			domain: e,
			hostOnly: t,
			path: n,
			secure: r,
			expirationDate: i,
			name: a,
			value: o
		}))
	};
}
async function Jn(e, n, { item: r, selection: i }) {
	let a = e?.unifiedAnalysis, o = a?.["yt-dlp"], s = n.sourceItemIndex, c = o?.items?.[s];
	if (!c || !a.request.pageAccelerated || a.request.startedAt !== n.sourceAnalysisStartedAt || c.id !== r?.id || c.url !== r.url || !r.formats?.length) return;
	let l = {
		...r,
		defaultFileName: c.defaultFileName || c.title,
		formatRefresh: {
			id: a.request.startedAt,
			...i
		}
	};
	o.items[s] = l, a.request.pageAccelerated = !1, a.request.updatedAt = Math.max(Date.now(), a.request.updatedAt + 1);
	let u = f(l, e.choices?.[s], o.info);
	n.sourceSelectionKey = t(l, u);
	let d = Xn({
		sourceTabId: n.sourceTabId,
		url: n.sourcePageUrl
	}), p = Y.revision(n.sourceTabId), m = (await chrome.storage.session.get(d))[d], h = (Q.get(d) || m)?.data?.request;
	Y.isCurrent(n.sourceTabId, p) && !X.has(d) && h?.pageAccelerated && h.startedAt === a.request.startedAt && $n(d, {
		ok: !0,
		data: a
	});
}
var Yn = ft({
	refreshDownloadFormats: Jn,
	withBrowserCookies: Kn,
	setActionState: J,
	nativeConnectionFailure: K,
	reportActionStateError: q
}), X = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map();
function Xn(e) {
	let t = s(e);
	if (!t) throw Error(C("sourceTabMissing"));
	return e.musicOnly ? t.music : t.unified;
}
var Zn = /* @__PURE__ */ new Map(), Q = /* @__PURE__ */ new Map(), Qn = /* @__PURE__ */ new Set();
function $n(e, t) {
	if (Qn.has(e)) return;
	let n = structuredClone(t);
	if (Q.set(e, n), /^analysis:tab:\d+:music:/.test(e) || chrome.runtime.sendMessage({
		type: Dn,
		key: e,
		response: n
	}).catch(() => {}), Zn.has(e)) return;
	let r = Promise.resolve().then(async () => {
		let t;
		for (; !Qn.has(e);) {
			let n = Q.get(e);
			if (!n || n === t) break;
			t = n;
			try {
				await chrome.storage.session.set({ [e]: n }), Q.get(e) === n && Q.delete(e);
			} catch (e) {
				k("analysis.snapshot", {
					traceId: n.data?.request?.traceId,
					status: "write-failed"
				}), q(e);
			}
		}
		Zn.delete(e);
	});
	Zn.set(e, r);
}
function $(e = "pending") {
	return {
		status: e,
		info: {},
		items: []
	};
}
function er(e, t) {
	return {
		request: {
			url: e.url,
			status: "analyzing",
			startedAt: t,
			updatedAt: t,
			playlistScope: e.playlistScope === "playlist" ? "playlist" : "current",
			itemLimit: e.itemLimit,
			analysisTools: [
				"analyzeSelected",
				"analyzeSources",
				"analyzeIndexedSources"
			].includes(e.action) ? e.analysisTools : ["y", "g"],
			schemaVersion: 24
		},
		"yt-dlp": $([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("y") ? "disabled" : "pending"),
		"gallery-dl": $([
			"analyzeSelected",
			"analyzeSources",
			"analyzeIndexedSources"
		].includes(e.action) && !e.analysisTools?.includes("g") ? "disabled" : "pending")
	};
}
function tr(e) {
	return e === "y" ? "yt-dlp" : e === "g" ? "gallery-dl" : null;
}
function nr(e) {
	return (e["yt-dlp"]?.items?.length || 0) + m(e["gallery-dl"]?.items, e.request.url).length;
}
function rr(e) {
	return e.request.status === "analyzing" ? "analyzing" : nr(e) ? "analyzed" : ["failed", "partial"].includes(e.request.status) ? "failed" : null;
}
async function ir(e) {
	let t = Xn(e), { data: n } = await ar(e), r = n?.data?.request;
	if (!r?.prompt || r.startedAt !== e.startedAt || X.has(t) || Qn.has(t)) return {
		ok: !1,
		message: C("analysisNotRunning")
	};
	let i = structuredClone(n), a = i.data.request;
	if (delete a.prompt, a.status === "awaitingChoice" && (a.status = "stopped"), e.discard) {
		a.status = "stopped";
		for (let e of ["yt-dlp", "gallery-dl"]) i.data[e] = $("stopped");
	}
	return a.updatedAt = Math.max(Date.now(), a.updatedAt + 1), $n(t, i), {
		ok: !0,
		data: i
	};
}
async function ar(e) {
	await Y.wait(e.sourceTabId);
	let t = Y.revision(e.sourceTabId), n = Xn(e), r = X.get(n) || Q.get(n) || (await chrome.storage.session.get(n))[n];
	if (!Y.isCurrent(e.sourceTabId, t)) return {
		ok: !0,
		data: null
	};
	let i = X.get(n), a = i || Q.get(n) || r || null;
	if (k("analysis.cache", {
		traceId: a?.data?.request?.traceId,
		status: i ? "running" : r ? "hit" : "miss",
		phase: a ? ue(a.data?.request?.host, "analysis.no-media.v1") ? "classified" : "legacy" : void 0
	}), !i && a?.data?.request?.schemaVersion !== 24) return {
		ok: !0,
		data: null
	};
	if (!i && a?.ok && a.data["yt-dlp"]?.items.some((e) => e?.resolution === "resolving")) {
		let e = structuredClone(a);
		for (let t of e.data["yt-dlp"].items) t?.resolution === "resolving" && (t.resolution = "basic");
		return e.data.request.updatedAt++, $n(n, e), {
			ok: !0,
			data: e
		};
	}
	if (!i && a?.ok && a.data?.request?.status === "analyzing") {
		let r = structuredClone(a);
		r.data.request.status = "interrupted", mt(r.data), r.data.request.updatedAt = Math.max(Date.now(), Number(r.data.request.updatedAt || 0) + 1);
		for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(r.data[e]?.status) && (r.data[e].status = "interrupted");
		return $n(n, r), Y.isCurrent(e.sourceTabId, t) ? {
			ok: !0,
			data: r
		} : {
			ok: !0,
			data: null
		};
	}
	return {
		ok: !0,
		data: a
	};
}
function or(e) {
	if (["found", "notFound"].includes(e.status)) for (let t of e.items) t?.analysisProbeComplete === !1 && (t.analysisProbeComplete = !0);
}
function sr(e, t) {
	let n = t?.data || {};
	if (t?.ok && !e.request.routed && n.event !== "plan") {
		e.request.status = "failed", e.request.message = C("nativeAnalysisUpgradeRequired");
		for (let t of mn(e)) e[t].status !== "disabled" && (e[t].status = "failed", e[t].info.message = e.request.message);
		return e.request.status = gn(e, e.request.status), !0;
	}
	if (!t?.ok) {
		e.request.status = "failed", e.request.message = !e.request.routed && /action is not supported/i.test(t?.message || "") ? C("nativeAnalysisUpgradeRequired") : t?.message || C("nativeAnalysisFailed");
		for (let t of mn(e)) ["pending", "analyzing"].includes(e[t].status) && (e[t].status = "failed", e[t].info.message = e.request.message);
		return e.request.status = gn(e, e.request.status), !0;
	}
	if (n.event === "plan" && n.result) {
		G(n.result.request?.toolAvailability).catch(q), e.request = {
			...e.request,
			...n.result.request,
			routed: !0
		};
		for (let t of mn(e)) e[t].status = n.result[t]?.status || "notMatched", e[t].info = { ...n.result[t]?.info || {} };
		return n.protocol && (e.request.host = A({ protocol: n.protocol })), k("analysis.host", {
			traceId: e.request.traceId,
			status: ue(e.request.host, "analysis.no-media.v1") ? "classified" : "legacy"
		}), !1;
	}
	let r = tr(n.backend);
	if (r && e[r] && mn(e).includes(r)) {
		let t = e[r];
		n.event === "item" && n.item ? (t.items[n.index ?? t.items.length] = n.item, t.status = "analyzing") : n.event === "backendResult" && n.result ? (t.status = n.result.status || "failed", k("analysis.backend-outcome", {
			traceId: e.request.traceId,
			backend: n.backend,
			status: t.status,
			phase: n.result.info?.reason
		}), t.info = {
			...t.info,
			...n.result.info || {}
		}, r === "gallery-dl" && or(t)) : (n.event === "phase" || n.event === "started") && (t.status = "analyzing", t.info = {
			...t.info,
			...n
		}, n.protocol && (e.request.host = A(n))), n.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: n.outputDirectory }).catch(q);
	}
	if (n.event === "result" && n.result) {
		e.request = {
			...e.request,
			...n.result.request
		};
		for (let t of mn(e)) {
			let r = n.result[t] || {};
			e[t] = {
				...e[t],
				status: r.status || "failed",
				info: {
					...e[t].info,
					...r.info || {}
				},
				items: e[t].items
			}, t === "gallery-dl" && or(e[t]), e[t].info.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: e[t].info.outputDirectory }).catch(q);
		}
		return e.request.status = gn(e, e.request.status), !0;
	}
	return !1;
}
chrome.runtime.onConnect.addListener((e) => {
	let t = e.name === "playlist.music";
	if (!t && e.name !== "playlist.bulk") return;
	let n = { closed: !1 }, r = !1;
	e.onMessage.addListener((i) => {
		if (!(r || n.closed)) {
			if (r = !0, t) {
				let { url: t, sourceTabId: r, playlistStart: a, playlistMode: o, playlistSize: s, playlistTotal: c, playlistConfirmed: l, previousStartedAt: u, fromDownload: d } = i;
				if (!a && o !== "page") return e.disconnect();
				i = {
					url: t,
					sourceTabId: r,
					playlistStart: a,
					playlistMode: o,
					playlistSize: s,
					playlistTotal: c,
					playlistConfirmed: l,
					previousStartedAt: u,
					fromDownload: d,
					musicOnly: !0,
					action: "analyzeIndexedSources",
					standardAdd: !0,
					toolsChosen: !0,
					analysisTools: ["y"],
					scopeChoice: "playlist",
					playlistScope: "playlist"
				}, n.notify = (t) => {
					if (n.closed) return;
					let r = t.data;
					try {
						e.postMessage(r.request.status === "analyzing" ? { progress: r["yt-dlp"].items.length } : {
							ok: !0,
							data: r
						});
					} catch {
						n.closed = !0;
					}
				};
			}
			!t && (!["batch", "all"].includes(i?.playlistMode) || !i.playlistStart) || i.resolveIndex != null || i.action !== "analyzeIndexedSources" ? e.disconnect() : (e.onDisconnect.addListener(() => {
				n.closed = !0, s(i) && Z.get(Xn(i))?.owner === n && lr(i).catch(q);
			}), cr(i, n).catch((e) => ({
				ok: !1,
				message: e.message || C("analysisStartFailed")
			})).then((r) => {
				n.closed || t && r.ok || e.postMessage(r);
			}).catch(q));
		}
	});
});
async function cr(e, t = null) {
	if (e.musicOnly && !t?.notify || !t && ["batch", "all"].includes(e.playlistMode)) throw Error(C("analysisNotRunning"));
	await Y.wait(e.sourceTabId);
	let n = Y.revision(e.sourceTabId), r = () => {
		if (t?.closed || !Y.isCurrent(e.sourceTabId, n)) throw Error(C("analysisStoppedStatus"));
	}, i = Xn(e), a = X.get(i);
	if (a && e.musicOnly) throw Error(C("analysisAlreadyRunning"));
	if (a) return {
		ok: !0,
		message: C("analysisAlreadyRunning"),
		data: structuredClone(a)
	};
	let o = e.musicOnly && e.fromDownload ? s(e).unified : i, c = Q.get(o) || (await chrome.storage.session.get(o))[o];
	if (r(), e.retryBackend && c?.ok && c.data?.request?.schemaVersion === 24) {
		let t = tr(e.retryBackend);
		if (t && (!["failed", "interrupted"].includes(c.data[t]?.status) || e.retryStartedAt != null && e.retryStartedAt !== c.data.request.startedAt)) return {
			ok: !0,
			data: structuredClone(c)
		};
	}
	let l = Math.max(Date.now(), Number(c?.data?.request?.startedAt || 0) + 1), u = ht(e, c);
	if (e.musicOnly && u && e.fromDownload) {
		let e = u.data["yt-dlp"];
		e.items = e.items.map(({ id: e, url: t, title: n, creator: r, thumbnail: i, duration: a, durationMillis: o, playlistIndex: s }) => ({
			id: e,
			url: t,
			title: n,
			creator: r,
			thumbnail: i,
			duration: a,
			durationMillis: o,
			playlistIndex: s,
			resolution: "basic"
		})), u.data["gallery-dl"] = $("disabled");
	}
	let d = u ? er(u.native, l) : hn(e, c, l) || er(e, l), f = {
		ok: !0,
		message: C("analysisStarted"),
		data: u?.data ?? d
	}, { backend: p, backends: m, retryBackend: h, retryStartedAt: g, musicOnly: _, fromDownload: v, ...y } = e, b = Gt(e), x = !u && (b === "page" || b === "mixed"), S = x ? null : await Kn(u?.native ?? y);
	r();
	let w = X.get(i);
	if (w && e.musicOnly) throw Error(C("analysisAlreadyRunning"));
	if (w) return {
		ok: !0,
		message: C("analysisAlreadyRunning"),
		data: structuredClone(w)
	};
	if (u) {
		let e = Q.get(o) || (await chrome.storage.session.get(o))[o];
		if (r(), X.has(i) || e?.data?.request?.updatedAt !== c.data.request.updatedAt) throw Error(C("analysisAlreadyRunning"));
	}
	let T = S?.traceId || e.traceId || oe(), E = () => {
		$n(i, f), t?.notify?.(f);
	};
	k("analysis.start", {
		traceId: T,
		backend: e.retryBackend
	}), b && !x && k("page.analysis", {
		traceId: T,
		status: "skipped",
		phase: u ? "playlist-operation" : b
	}), f.data.request.traceId = T, Qn.delete(i), X.set(i, f);
	let D = () => {
		if (r(), X.get(i) !== f) throw Error(C("analysisStoppedStatus"));
	}, O, ee = async (t) => {
		if (X.get(i) === f) {
			u?.fail ? u.fail(t.message) : (f.data.request.status = "interrupted", mt(f.data)), f.data.request.updatedAt = Math.max(Date.now(), f.data.request.updatedAt + 1), f.data.request.message = t.message, f.helpUrl = t.helpUrl;
			for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(f.data[e].status) && (f.data[e].status = "interrupted", f.data[e].info.message = t.message);
			if (X.delete(i), Z.delete(i), O) try {
				O.disconnect();
			} catch {}
			E(), !e.musicOnly && !X.has(i) && Y.isCurrent(e.sourceTabId, n) && J(e.sourceTabId, rr(f.data), nr(f.data)).catch(q);
		}
	};
	try {
		if (E(), e.musicOnly || J(e.sourceTabId, "analyzing").catch(q), D(), x) {
			let t = await qt(e, b, T);
			if (D(), t?.prompt) {
				let n = Date.now();
				return Object.assign(d.request, {
					status: "awaitingChoice",
					prompt: t.prompt,
					host: t.host,
					standardAdd: !0,
					scopeChoice: "auto",
					toolsChosen: !!e.toolsChosen,
					cachedAt: n,
					updatedAt: Math.max(n, l + 1)
				}), d["yt-dlp"] = $("disabled"), d["gallery-dl"] = $("disabled"), X.delete(i), E(), J(e.sourceTabId, null).catch(q), k("analysis.finish", {
					traceId: T,
					elapsedMs: n - l,
					status: "awaitingChoice",
					phase: "scope-prompt",
					itemCount: 0
				}), {
					ok: !0,
					data: structuredClone(f)
				};
			}
			if (t) {
				let n = Date.now();
				return Object.assign(d.request, {
					status: "completed",
					pageAccelerated: !0,
					host: t.host,
					cachedAt: n,
					updatedAt: Math.max(n, l + 1)
				}), d["yt-dlp"] = {
					status: "found",
					info: t.info,
					items: [t.item]
				}, d["gallery-dl"] = $("notMatched"), X.delete(i), E(), t.info.outputDirectory && chrome.storage.local.set({ v2DownloadDirectory: t.info.outputDirectory }).catch(q), J(e.sourceTabId, "analyzed", 1).catch(q), k("analysis.finish", {
					traceId: T,
					elapsedMs: n - l,
					status: "completed",
					phase: "page",
					itemCount: 1
				}), {
					ok: !0,
					data: structuredClone(f)
				};
			}
			S = await Kn({
				...y,
				traceId: T
			}), D();
		}
		let a = st(S);
		O = chrome.runtime.connectNative(M), Z.set(i, {
			port: O,
			stream: a,
			fail: u?.fail,
			owner: t
		});
		let o = 0, s = Promise.resolve();
		return O.onMessage.addListener((t) => (s = s.then(async () => {
			if (X.get(i) !== f) return;
			let r = a.receive(t), s = r?.data;
			([
				"phase",
				"started",
				"backendResult",
				"result",
				"complete",
				"error"
			].includes(s?.event) || !r?.ok) && k("analysis.frame", {
				traceId: T,
				backend: s?.backend,
				phase: s?.phase,
				status: r?.ok ? s?.event : "failed",
				itemCount: s?.itemCount
			});
			let c = sr(d, r);
			if (u?.merge(d, c), !u?.done || c) {
				if (f.data.request.updatedAt = Math.max(Date.now(), f.data.request.updatedAt + 1), s?.event === "item" && f.data.request.playlistScope === "playlist") {
					if (Date.now() - o < 80) return;
					o = Date.now();
				}
				c && (k("analysis.finish", {
					traceId: T,
					elapsedMs: Date.now() - l,
					status: f.data.request.status,
					itemCount: nr(f.data)
				}), f.data.request.cachedAt = Date.now(), X.delete(i), Z.delete(i)), E(), !e.musicOnly && Y.isCurrent(e.sourceTabId, n) && (X.get(i) === f || c && !X.has(i)) && J(e.sourceTabId, rr(f.data), nr(f.data)).catch(q), c && !r?.ok && O.disconnect();
			}
		}).catch(async (e) => {
			console.error("[analysis-frame]", e), await ee(K(e.message, "analysisDisconnected")).catch(q);
		}), s)), O.onDisconnect.addListener(async () => {
			let e = chrome.runtime.lastError?.message;
			if (await s, X.get(i) !== f) return;
			let t = K(e, "analysisDisconnected");
			k("analysis.disconnect", {
				traceId: T,
				elapsedMs: Math.max(0, Date.now() - l)
			}), await ee(t).catch(q);
		}), a.send(O), u?.done && (await u.done, r()), {
			ok: !0,
			message: C("analysisStarted"),
			data: structuredClone(f)
		};
	} catch (e) {
		throw await ee(K(e.message, "analysisStartFailed")).catch(q), e;
	}
}
async function lr(e) {
	let t = Xn(e), n = Z.get(t), r = X.get(t);
	if (!r) return {
		ok: !1,
		message: C("analysisNotRunning")
	};
	n?.fail ? n.fail(C("analysisStoppedStatus")) : (r.data.request.status = "stopped", mt(r.data)), r.data.request.updatedAt = Math.max(Date.now(), r.data.request.updatedAt + 1);
	for (let e of ["yt-dlp", "gallery-dl"]) ["pending", "analyzing"].includes(r.data[e].status) && (r.data[e].status = "stopped");
	if (X.delete(t), Z.delete(t), n) {
		let { port: e, stream: t } = n;
		try {
			t.cancel(e);
		} catch {
			try {
				e.disconnect();
			} catch {}
		}
	}
	return $n(t, r), !e.musicOnly && !X.has(t) && J(e.sourceTabId, rr(r.data), nr(r.data)).catch(q), {
		ok: !0,
		message: C("analysisStoppedStatus"),
		data: structuredClone(r)
	};
}
async function ur(e, t, n) {
	if (t.id !== chrome.runtime.id || t.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL("popup.html") || ![
		"prepare",
		"file",
		"folder"
	].includes(e.operation)) return n({
		ok: !1,
		message: C("downloadItemChanged")
	});
	let r = await Yn.outputPath(e);
	if (!r) return n({
		ok: !1,
		message: C("downloadItemChanged")
	});
	dr(j({
		action: "outputFileAction",
		operation: e.operation,
		outputPath: r
	}), n);
}
function dr(e, t) {
	chrome.runtime.sendNativeMessage(M, e, async (n) => {
		if (chrome.runtime.lastError) e.action === "status" && G(null, !0).catch(q), t({
			ok: !1,
			message: chrome.runtime.lastError.message
		});
		else try {
			n?.ok && [
				"status",
				"getSharedSettings",
				"updateSharedSettings",
				"selectDependencyToolPath"
			].includes(e.action) ? await G(n.data, e.action === "status").catch(q) : e.action === "status" && G(null, !0).catch(q);
			let r = n?.data?.outputDirectory || n?.data?.directory;
			r && await chrome.storage.local.set({ v2DownloadDirectory: r }), t(n || {
				ok: !1,
				message: C("nativeNoData")
			});
		} catch (e) {
			t({
				ok: !1,
				message: e.message
			});
		}
	});
}
async function fr(e, t = null) {
	let n = ae(e);
	if (!te(n)) return {
		ok: !1,
		message: "Invalid gallery media."
	};
	if (t != null && !["files", "zip"].includes(t)) return {
		ok: !1,
		message: "Invalid gallery download mode."
	};
	let r = crypto.randomUUID();
	return await chrome.storage.session.set({
		[`galleryAlbum:${r}`]: e,
		...t ? { [`galleryAutoDownload:${r}`]: t } : {}
	}), await chrome.tabs.create({ url: chrome.runtime.getURL(`album.html?id=${r}${t ? `&download=${t}` : ""}`) }), { ok: !0 };
}
chrome.runtime.onMessage.addListener((e, t, n) => {
	if (e?.type === "YT_DLP_GUI_PAGE_RENDER") {
		if (t?.id !== chrome.runtime.id || t.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL("popup.html")) return !1;
		let { traceId: r, elapsedMs: i, frameWaitMs: a, renderMs: o } = e;
		return k("page.render", {
			traceId: r,
			elapsedMs: i,
			frameWaitMs: a,
			renderMs: o
		}), n({ ok: !0 }), !1;
	}
	if (e?.type === "YT_DLP_GUI_PAGE_PREVIEW") {
		if (t?.id !== chrome.runtime.id || t.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL("popup.html")) return !1;
		let r = e.request?.sourceTabId, i = Y.revision(r);
		return Ft(e.request).then((e) => n({
			ok: !0,
			data: Y.isCurrent(r, i) ? e : null
		})).catch(() => n({ ok: !1 })), !0;
	}
	if (e?.type === "YT_DLP_GUI_ENSURE_TOOL_STATUS") return Vt().then(() => n({ ok: !0 }), () => n({ ok: !1 })), !0;
	if (e?.type === "EXTENSION_MUSIC") return xn(e).then((e) => n({
		ok: !0,
		data: e
	}), () => n({ ok: !1 })), !0;
	if (e?.type === "GET_OPERATION_DIAGNOSTICS") return ne().then((e) => n({
		ok: !0,
		data: e
	})).catch(() => n({
		ok: !1,
		message: "Diagnostic journal unavailable."
	})), !0;
	if (e?.type === "YT_DLP_GUI_TIMELINE_READ") return wn(e.request).then((e) => n({
		ok: !0,
		data: e
	})).catch((e) => n({
		ok: !1,
		message: e.message
	})), !0;
	let r = {
		YT_DLP_GUI_BROWSER_DOWNLOAD_START: () => Tn.start(e),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STATUS: () => Tn.status(e),
		YT_DLP_GUI_BROWSER_DOWNLOAD_STOP: () => Tn.stop(e),
		YT_DLP_GUI_BROWSER_DOWNLOAD_ITEM: () => Tn.changeItem(e)
	}[e?.type];
	return r ? (r().then(n).catch((e) => n({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : e?.type === "YT_DLP_GUI_OPEN_GALLERY" ? (fr(e.gallery, e.autoDownload).then(n).catch((e) => n({
		ok: !1,
		message: e.message
	})), !0) : e?.type === "YT_DLP_GUI_RESOLVE_ANALYSIS_PROMPT" ? (ir(e.request).then(n).catch((e) => n({
		ok: !1,
		message: e.message
	})), !0) : e?.type === "YT_DLP_GUI_ANALYSIS_SNAPSHOT" ? (ar(e.request).then(n).catch((e) => n({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : e?.type === "YT_DLP_GUI_TASK_STATUS" ? (Yn.status(e.sourceUrl).then((e) => {
		n({
			ok: !0,
			data: e
		});
	}).catch((e) => n({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : e?.type === "YT_DLP_GUI_NATIVE_REQUEST" ? e.request?.action === "applyAppUpdate" && t?.url?.split(/[?#]/, 1)[0] === chrome.runtime.getURL("options.html") && !En() ? (n({
		ok: !1,
		message: C("sharedSettingsWorking")
	}), !1) : e.request?.action === "itemOutputAction" ? (ur(e.request, t, n).catch((e) => n({
		ok: !1,
		message: String(e?.message || e)
	})), !0) : e.request?.action === "outputFileAction" ? (n({
		ok: !1,
		message: C("downloadItemChanged")
	}), !1) : e.request?.action === "changeDownloadItem" ? (Yn.changeItem(e.request).then(n).catch((e) => n({
		ok: !1,
		message: e.message || C("downloadStopFailed")
	})), !0) : e.request?.action === "cancelDownload" ? (Yn.cancel(e.request.taskId).then(n).catch((e) => n({
		ok: !1,
		message: e.message || C("downloadStopFailed")
	})), !0) : e.request?.action === "cancelAnalysis" ? (lr(e.request).then(n).catch((e) => n({
		ok: !1,
		message: e.message || C("analysisStopFailed")
	})), !0) : [
		"analyze",
		"analyzeSelected",
		"analyzeSources",
		"analyzeIndexedSources"
	].includes(e.request?.action) ? (cr(e.request).then(n).catch((e) => n({
		ok: !1,
		message: e.message || C("analysisStartFailed")
	})), !0) : ["download", "exportTrack"].includes(e.request?.action) ? (Yn.start([e.request], e.downloadView).then(n).catch((e) => {
		n({
			ok: !1,
			...K(e.message, "nativeConnectFailed")
		});
	}), !0) : e.request?.action === "downloadBatch" ? (Yn.start(e.request.requests, e.downloadView).then(n).catch((e) => {
		n({
			ok: !1,
			...K(e.message, "nativeConnectFailed")
		});
	}), !0) : (Kn(e.request).then((e) => dr(e, n)).catch(() => n({
		ok: !1,
		message: C("cookieReadFailed")
	})), !0) : !1;
}), chrome.runtime.onMessage.addListener((e, t, n) => {
	if (e?.type === "url.recognize" && t.id === chrome.runtime.id && t.url?.startsWith(chrome.runtime.getURL("/"))) return Xe(e.url).then((e) => n({
		ok: !0,
		value: e
	}), (e) => n({
		ok: !1,
		error: e instanceof Error ? e.message : "Recognition failed"
	})), !0;
}), tt(), it();
