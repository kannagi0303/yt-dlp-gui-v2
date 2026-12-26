import { i as e, t } from "./chunks/glass-CMvoJg33.js";
import { n } from "./chunks/i18n-DqsKgUCh.js";
import { a as r, c as i, n as a, o, s } from "./chunks/settings-protocol-COM0g0BL.js";
import { t as c } from "./chunks/icons-Dd5POZh2.js";
import { r as l, t as u } from "./chunks/album-preferences-B1HVBD53.js";
import { c as d, i as f, n as p, o as m, r as h } from "./chunks/site-domain-R_r3XLCB.js";
import { t as g } from "./chunks/site-permission-request-Bs_ZK7_e.js";
import { n as _, r as v } from "./chunks/options-source-h_pqqeOQ.js";
// src/options/settings-connection.ts
function y(e, t) {
	let i, o = !1, s, c;
	function l(e = n("nativeDisconnected")) {
		window.clearTimeout(s);
		let t = i;
		i = void 0, o = !1, c?.reject(Error(e)), c = void 0, t?.disconnect();
	}
	function u() {
		if (!i) {
			window.clearTimeout(s);
			try {
				let r = chrome.runtime.connect({ name: a });
				i = r;
				let d = "";
				r.onMessage.addListener((t) => {
					if (r === i) {
						if (t.type === "snapshot") o = !0, e(t.data, !!t.watchUnavailable);
						else if (t.type === "error") d = t.message, t.retry === !1 && (o = !1);
						else if (t.type === "response" && c && c.id === t.requestId) {
							let e = c;
							c = void 0, t.error ? e.reject(Error(t.error.message || n("hostRejected"))) : e.resolve(t.result);
						}
					}
				}), r.onDisconnect.addListener(() => {
					let e = chrome.runtime.lastError?.message;
					if (r !== i) return;
					let a = o, c = d || e || n("nativeDisconnected");
					l(c), t(c), a && (s = window.setTimeout(u, 1500));
				});
			} catch (e) {
				l(), t(e instanceof Error ? e.message : String(e));
			}
		}
	}
	function d(e) {
		return new Promise((t, a) => {
			if (!i || !o || c) throw Error(n("nativeDisconnected"));
			let s = r("settings.update", { settings: e });
			c = {
				id: s.requestId,
				resolve: t,
				reject: a
			};
			try {
				i.postMessage(s);
			} catch (e) {
				c = void 0, a(e);
			}
		});
	}
	return {
		subscribe: u,
		pause: () => l(),
		update: d
	};
}
// src/options/controls.ts
async function b(e, t = {}) {
	let r = await chrome.runtime.sendMessage({
		type: "YT_DLP_GUI_NATIVE_REQUEST",
		request: {
			action: e,
			...t
		}
	});
	if (!r?.ok) throw Error(r?.message || n("hostRejected"));
	return r.data;
}
function x(e) {
	return e instanceof Error ? e.message : String(e);
}
function S(e, t = "") {
	e.textContent !== t && (e.textContent = t);
}
function C(e, t = "", n = "") {
	let r = document.createElement(e);
	return t && (r.textContent = t), n && (r.className = n), r;
}
function w(e, t, n = !1, r = !1) {
	let i = C("vi-button", e);
	return i.toggleAttribute("primary", r), i.toggleAttribute("disabled", n), i.onclick = () => {
		i.hasAttribute("disabled") || t();
	}, i;
}
function T(e, ...t) {
	let n = w(...t);
	return c(n, e), n;
}
function E(e, t, n) {
	let r = C("vi-toggle", e);
	return r.checked = t, r.addEventListener("change", () => n(r.checked)), r;
}
function D(e, t) {
	let n = C("section");
	return n.setAttribute("data-aura", "lip"), n.setAttribute("data-aura-clip", ""), n.append(C("h2", t)), e.append(n), n;
}
function O(e, t, ...n) {
	let r = C("div", "", "setting-row"), i = C("div", "", "setting-controls");
	return i.append(...n), r.append(C("span", t), i), e.append(r), i;
}
function k(e, t, n, r) {
	let i = document.createElement("select");
	i.setAttribute("aria-label", e);
	for (let [e, t] of n) i.add(new Option(t, e));
	return i.value = t, i.onchange = () => r(i.value), i;
}
// src/options/export-operation-diagnostics.js
async function ee() {
	let e = await chrome.runtime.sendMessage({ type: "GET_OPERATION_DIAGNOSTICS" });
	if (!e?.ok || !Array.isArray(e.data)) throw Error("Diagnostic journal unavailable.");
	let t = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(e.data, null, 2));
	await chrome.downloads.download({
		url: t,
		filename: "yt-dlp-gui-extension-diagnostics.json",
		saveAs: !0
	});
}
// src/options/about.ts
function A(e, t, r) {
	D(e, "yt-dlp-gui · " + chrome.runtime.getManifest().version);
	let i = D(e, n("optionsDiagnostics")), a = C("p");
	i.append(T("download", n("optionsExportDiagnostics"), async () => {
		try {
			await ee(), a.textContent = n("optionsDiagnosticsRequested");
		} catch {
			a.textContent = n("optionsDiagnosticsFailed");
		}
	}), a);
	let o = C("div"), s = C("div");
	e.append(o, s);
	let c, l, u, d = "", f = !1, p = !1, m = "", h = [], g, _ = {}, v = {}, y = /* @__PURE__ */ new Set();
	function w(e) {
		let t = chrome.runtime.connect({ name: e ? "yt-dlp-gui-app-update" : "yt-dlp-gui-dependency-tools" });
		return t.onDisconnect.addListener(() => {
			let t = chrome.runtime.lastError?.message || n("hostRejected");
			e ? (c = void 0, p && (p = !1, m = t, G())) : (l = void 0, g && E(t));
		}), t.onMessage.addListener((t) => {
			if (!t.ok) {
				e ? (m = t.message || n("hostRejected"), p = !1, G()) : E(t.message || n("hostRejected"));
				return;
			}
			let r = t.data;
			switch (r.event) {
				case "dependencyActive":
					g = r.request, v = r.steps ?? {};
					break;
				case "dependencyProgress":
					v[r.progress.tool] = r.progress;
					break;
				case "dependencyComplete":
					h = r.dependencies, _ = {
						..._,
						...r.errors
					}, g?.tool && _[g.tool] && g.action === "updateDependencyTool" && y.add(g.tool), g = void 0, v = {};
					break;
				case "appUpdateActive":
				case "appUpdateProgress":
					p = !0, u = r.progress ?? u, G();
					return;
				case "appUpdateComplete":
					p = !1, u = r.status, G();
					return;
			}
			N();
		}), t;
	}
	function E(e) {
		_[g?.tool ?? "check"] = e, g?.tool && g.action === "updateDependencyTool" && y.add(g.tool), g = void 0, v = {}, N();
	}
	async function k(e, t) {
		if (!g) {
			g = {
				action: e,
				tool: t
			}, t ? (delete _[t], y.delete(t)) : (_ = {}, y.clear()), N();
			try {
				e === "selectDependencyToolPath" ? (h = (await b(e, { tool: t })).dependencies, g = void 0, N()) : (l ??= w(!1), l.postMessage(g));
			} catch (e) {
				E(x(e));
			}
		}
	}
	let A = D(s, n("sharedDependencyTools"));
	A.classList.add("tool-list");
	let te = T("refresh-cw", n("sharedCheckDependencyTools"), () => k("checkDependencyTools")), j = C("p"), ne = C("p", "", "warning");
	A.append(te, j, ne);
	let re = {
		failed: "sharedDependencyCheckFailed",
		upToDate: "sharedDependencyUpToDate",
		updateAvailable: "sharedUpdateDependencyTool",
		installed: "sharedDependencyCheckedInstalled"
	};
	function ie(e) {
		let t = O(A, ""), r = t.parentElement, i = r.firstElementChild, a = C("span"), o = C("span"), s = T("folder-open", n("sharedChooseDependencyPath"), () => k("selectDependencyToolPath", e)), c = T("download", n("sharedInstallDependencyTool"), () => k("installDependencyTool", e), !1, !0), l = T("download", n("sharedUpdateDependencyTool"), () => k("updateDependencyTool", e), !1, !0), u = C("div", "", "tool-details"), d = C("small"), f = C("small"), p = C("p", "", "warning");
		return u.append(d, f, p), t.append(a, s, c, l, o, u), {
			root: r,
			sync(t) {
				let r = g?.tool === e, u = v[e];
				S(i, t.name), S(a, t.available ? n("sharedDependencyReady") : t.required ? n("sharedDependencyMissing") : ""), S(o, r ? u?.phase === "Downloading" ? n("sharedToolDownloading") + " " + (u.percent ?? 0) + "%" : n(u?.phase === "Applying" ? "sharedToolApplying" : "sharedSettingsWorking") : ""), s.hidden = c.hidden = !!t.available, l.hidden = !t.available || !(t.updateAvailable || y.has(e)), S(d, t.path || "—"), f.hidden = !(t.available && t.managed), f.hidden || S(f, [
					n("sharedDependencyLocalVersion") + " " + (t.localVersion || "—"),
					n("sharedDependencyRemoteVersion") + " " + (t.latestVersion || "—"),
					n(re[t.checkStatus] || "sharedDependencyNotChecked")
				].join(" · ")), S(p, _[e]);
			}
		};
	}
	let M = /* @__PURE__ */ new Map();
	function N() {
		A.ariaBusy = String(!!g), S(j, g && !g.tool ? n("sharedSettingsWorking") : ""), S(ne, _.check);
		let e = new Set(h.map((e) => e.id));
		for (let [t, n] of M) e.has(t) || (n.root.remove(), M.delete(t));
		for (let e of h) {
			let t = M.get(e.id);
			t || (t = ie(e.id), M.set(e.id, t)), t.sync(e);
		}
	}
	async function P(e) {
		if (!p) {
			p = !0, m = "", G();
			try {
				if (e === "applyAppUpdate") t(), await b(e), f = !0, u = void 0;
				else if (e === "getAppUpdateStatus") u = await b(e), f = !1, u.status !== "Applying" && r();
				else {
					c ??= w(!0), c.postMessage({ action: e });
					return;
				}
			} catch (t) {
				m = x(t), e === "applyAppUpdate" && r();
			}
			p = !1, G();
		}
	}
	let F = D(o, n("applicationUpdate")), I = C("strong"), L = C("p"), R = C("p"), z = C("p", "", "warning"), B = T("refresh-cw", n("applicationRefreshUpdateStatus"), () => P("getAppUpdateStatus")), V = T("refresh-cw", n("applicationApplyUpdate"), () => P("applyAppUpdate"), !1, !0), H = T("download", "", () => P("stageAppUpdate"), !1, !0), U = C("span");
	H.append(U);
	let W = T("refresh-cw", n("sharedCheckDependencyTools"), () => P("checkAppUpdate"));
	F.append(I, L, B, V, H, W, R, z), F.hidden = !0;
	function G() {
		F.hidden = !1, F.ariaBusy = String(p), S(I, d);
		let e = f || u?.status === "Applying", t = !e && u?.enabled;
		S(L, e ? n(f ? "applicationUpdateScheduled" : "applicationUpdateInProgress") : ""), B.hidden = !e && (u?.enabled || !m), V.hidden = !t || u.status !== "PendingRestart", H.hidden = !t || u.status !== "UpdateAvailable", H.hidden || S(U, n("sharedUpdateDependencyTool") + " " + u.latestVersion), W.hidden = !t || !V.hidden || !H.hidden, S(R, p ? u?.status === "Downloading" && u.progress != null ? n("sharedToolDownloading") + " " + u.progress + "%" : n("sharedSettingsWorking") : u?.status === "UpToDate" ? n("applicationUpToDate") : ""), S(z, m || u?.message);
	}
	let K = !1;
	return (e) => {
		h = e.dependencies ?? [], d = e.applicationVersion ?? "", S(I, d), N(), K || (K = !0, l = w(!1), e.protocol?.capabilities?.includes("application.update.v1") ? (c = w(!0), b("getAppUpdateStatus").then((e) => {
			!p && !u && (u = e), G();
		}).catch((e) => {
			m = x(e), G();
		})) : o.append(C("p", n("applicationUpdateUnavailable"))));
	};
}
// src/options/extension-settings.ts
function te(e) {
	if (!e || typeof e != "object" || !("tabId" in e) || !("origin" in e) || typeof e.tabId != "number" || !Number.isInteger(e.tabId) || e.tabId < 0 || typeof e.origin != "string") return null;
	try {
		let t = new URL(e.origin);
		return t.origin !== e.origin || !["http:", "https:"].includes(t.protocol) ? null : {
			tabId: e.tabId,
			origin: t.origin
		};
	} catch {
		return null;
	}
}
function j(e) {
	let t = D(e, n("analyze")), r = C("p", "", "warning");
	r.setAttribute("role", "alert");
	let a = s(void 0), c, l = 0, u = E(n(o), a, async (e) => {
		if (c !== void 0) {
			u.checked = c;
			return;
		}
		c = e, u.ariaBusy = "true", r.textContent = "";
		let t = ++l;
		try {
			await chrome.storage.local.set({ [o]: e }), l === t && (a = e);
		} catch (e) {
			r.textContent = x(e);
		} finally {
			u.checked = a, c = void 0, u.ariaBusy = "false";
		}
	});
	t.append(u, C("p", n("pageDataAccelerationHint")), r), chrome.storage.onChanged.addListener((e, t) => {
		let n = e[o];
		t === "local" && n && (l++, a = s(n.newValue), c === void 0 && (u.checked = a));
	}), i().then((e) => {
		l || (u.checked = a = e);
	}).catch((e) => {
		l || (r.textContent = x(e));
	});
}
function ne(e) {
	let t = D(e, n("sharedPlaylist")), r = n("playlistPageSize"), i = C("p", "", "warning");
	i.setAttribute("role", "alert");
	let a = 10, o, s = 0, c = k(r, String(a), h.map((e) => [String(e), String(e)]), async (e) => {
		if (o != null) {
			c.value = String(o);
			return;
		}
		let t = m(Number(e));
		o = t, c.ariaBusy = "true", i.textContent = "";
		let n = ++s;
		try {
			await chrome.storage.local.set({ [f]: t }), s === n && (a = t);
		} catch (e) {
			i.textContent = x(e);
		} finally {
			c.value = String(a), o = void 0, c.ariaBusy = "false";
		}
	});
	O(t, r, c), t.append(C("p", n("playlistPageHint")), i), chrome.storage.onChanged.addListener((e, t) => {
		t === "local" && e.playlistSize && (s++, a = m(e[f].newValue), o ?? (c.value = String(a)));
	}), d().then((e) => {
		s || (a = e, c.value = String(e));
	}).catch((e) => {
		s || (i.textContent = x(e));
	});
}
function re(e) {
	let t = D(e, n("extensionAppearance")), r = document.querySelector("vi-theme"), i = C("p", "", "warning");
	i.setAttribute("role", "alert");
	function a(e, a, o) {
		let s = () => r.getAttribute(a) || o[0][0], c = k(n(e), s(), o, async (t) => {
			if (c.ariaBusy === "true") c.value = s();
			else {
				c.ariaBusy = "true", i.textContent = "";
				try {
					await chrome.storage.local.set({ [e]: t });
				} catch (e) {
					c.value = s(), i.textContent = x(e);
				} finally {
					c.ariaBusy = "false";
				}
			}
		});
		new MutationObserver(() => {
			c.value = s();
		}).observe(r, {
			attributes: !0,
			attributeFilter: [a]
		}), O(t, n(e), c);
	}
	a("extensionSurface", "surface", [["glass", "Glass"], ["flat", "Flat"]]), a("extensionMode", "mode", [["light", n("extensionLight")], ["dark", n("extensionDark")]]), t.append(i);
}
function ie(e) {
	re(e), j(e), ne(e);
	let t = D(e, n("albumSettings")), r = C("p", "", "warning"), i = n("albumWheelOperation"), a = "zoom", o, s = k(i, a, [["zoom", n("albumWheelZoom")], ["navigate", n("albumWheelNavigate")]], async (e) => {
		if (o) s.value = o;
		else {
			o = e, s.ariaBusy = "true", r.textContent = "";
			try {
				await chrome.storage.local.set({ [u]: e });
			} catch (e) {
				s.value = a, r.textContent = n("albumSettingsFailed", { message: x(e) });
			} finally {
				o = void 0, s.ariaBusy = "false";
			}
		}
	});
	s.disabled = !0, O(t, i, s), t.append(C("p", n("albumWheelHint")), r), l(chrome.storage, (e) => {
		s.value = a = e, s.disabled = !1;
	}, (e) => {
		r.textContent = x(e);
	});
	let c = D(e, n("saveSiteCookies")), d = C("p");
	d.setAttribute("role", "status");
	let f = null, m = !1, h = C("strong", n("cookieSaveNoPage")), y = T("save", n("save"), async () => {
		if (m || !f) return;
		let e = f;
		m = !0, y.ariaBusy = "true", d.textContent = n("sharedSettingsWorking");
		try {
			let t = await _(e);
			if (!t) throw Error(n("cookieSaveNoPage"));
			if (!await g(await p(t))) throw Error(n("permissionRequired"));
			let r = await _(e);
			if (!r) throw Error(n("cookieSaveNoPage"));
			let i = await b("saveBrowserCookies", {
				url: r,
				sourceTabId: e.tabId
			});
			d.textContent = n(i.autoUpdateEnabled ? "cookieSaveSuccess" : "cookieSaveAutoUpdateUnavailable");
		} catch (e) {
			d.textContent = x(e);
		} finally {
			m = !1, y.ariaBusy = "false";
		}
	}, !0, !0);
	c.append(h, C("p", n("saveSiteCookiesHint")), y, d);
	async function S() {
		try {
			let e = await v();
			e !== void 0 && (f = te(e), h.textContent = f ? new URL(f.origin).hostname : n("cookieSaveNoPage"), y.toggleAttribute("disabled", !f), d.textContent = "");
		} catch (e) {
			d.textContent = x(e);
		}
	}
	S(), window.addEventListener("focus", S);
}
// src/options/shared-settings.ts
function M(e, t, r, i) {
	let a = [], o = {}, s;
	function c(t) {
		s = D(e, n(t));
	}
	function l(e, t) {
		let i = E(n(t), !1, (t) => r(e, t));
		s.append(i), a.push(() => {
			i.hidden = !(e in o), i.checked !== !!o[e] && (i.checked = !!o[e]);
		});
	}
	function u(e, t, i) {
		let c = n(t), l = k(c, "", i, (t) => r(e, typeof o[e] == "number" ? Number(t) : t)), u = O(s, c, l).parentElement;
		return a.push(() => {
			u.hidden = !(e in o);
			let t = String(o[e] ?? "");
			l.value !== t && (l.value = t);
		}), l;
	}
	function d(e, t, n = "") {
		let i = document.createElement("input");
		i.type = "text", i.dataset.setting = e, i.spellcheck = !1, i.autocomplete = "off", i.placeholder = n, i.setAttribute("aria-label", t), i.oninput = () => r(e, i.value, !1), i.onchange = () => r(e, i.value), i.onkeydown = (e) => {
			e.key === "Enter" && !e.isComposing && i.blur();
		};
		let c = O(s, t, i).parentElement;
		function l() {
			c.hidden = !(e in o) || o[e] === null;
			let t = o[e] ?? "";
			(c.hidden || document.activeElement !== i) && i.value !== t && (i.value = t);
		}
		i.onblur = l, a.push(l);
	}
	function f(e) {
		o = e;
		for (let e of a) e();
	}
	if (!t) {
		let t = D(e, n("sharedDownloadDirectory")), d = C("p", "", "setting-path");
		t.append(d, T("folder-open", n("sharedChooseFolder"), () => i("chooseDirectory")));
		let p = D(e, n("sharedCache")), m = k(n("sharedCache"), "", [
			["yt_dlp_default", "sharedCacheDefault"],
			["windows_temp", "sharedCacheWindows"],
			["v2_cache", "sharedCacheCustom"]
		].map(([e, t]) => [e, n(t)]), (e) => {
			e === "v2_cache" && (!o.cacheDirectory || o.cacheDirectory === o.cacheDefaultDirectory) ? (m.value = o.cacheMode, i("chooseSharedCacheDirectory")) : r("cacheMode", e);
		}), h = C("p", "", "setting-path"), g = T("folder-open", n("sharedChooseFolder"), () => i("chooseSharedCacheDirectory")), _ = T("eraser", n("sharedClearCache"), () => {
			confirm(n("sharedClearCacheConfirm")) && i("clearSharedCache");
		});
		p.append(m, h, g, C("p", n("sharedCacheRestartHint")), _), c("sharedBehavior"), l("autoUpdateDependencies", "sharedAutoUpdateDownloadTools"), c("desktopPlaylist");
		let v = s;
		l("batchLimitEnabled", "sharedPlaylistLimit");
		let y = document.createElement("input");
		y.type = "number", y.min = "1", y.max = String(2 ** 53 - 1), y.required = !0, y.setAttribute("aria-label", n("sharedPlaylistCount")), y.onchange = () => {
			y.reportValidity() ? r("batchLimitCount", y.valueAsNumber) : y.value = String(o.batchLimitCount);
		};
		function b() {
			let e = String(o.batchLimitCount ?? "");
			y.value !== e && (y.value = e);
		}
		y.onblur = b, O(v, n("sharedPlaylistCount"), y), c("sharedFormatList");
		let x = s;
		return u("unknownFilesizeFormatPolicy", "sharedUnknownSizeFormats", [["off", n("sharedUnknownSizeShow")], ["filter", n("sharedUnknownSizeFilter")]]), a.push(() => {
			S(d, o.downloadDirectory), m.value !== o.cacheMode && (m.value = o.cacheMode);
			let e = o.cacheMode === "v2_cache";
			S(h, e ? o.cacheDirectory : o.cacheMode === "windows_temp" ? o.cacheWindowsDirectory : o.cacheDefaultDirectory), g.hidden = !e, _.hidden = !o.canClearCache, v.hidden = !("batchLimitEnabled" in o), y.disabled = !o.batchLimitEnabled, document.activeElement !== y && b(), x.hidden = !("unknownFilesizeFormatPolicy" in o);
		}), f;
	}
	c("advancedSource");
	let p = u("ytDlpConfigPath", "advancedConfig", [["", n("advancedNone")]]);
	a.push(() => {
		let e = (o.configFiles ?? []).map((e) => [e.path, e.name]), t = o.ytDlpConfigPath || "";
		if (t && !e.some(([e]) => e === t) && e.unshift([t, t.split(/[\\/]/).at(-1)]), p.length !== e.length + 1 || e.some(([e, t], n) => p.options[n + 1].value !== e || p.options[n + 1].text !== t)) {
			p.length = 1;
			for (let [t, n] of e) p.add(new Option(n, t));
		}
		p.value !== t && (p.value = t);
	}), l("forceAnalysis", "advancedForceAnalysis"), c("advancedNetwork"), l("proxyEnabled", "advancedEnableProxy");
	let m = C("p", n("sharedProxyDesktopOnly"));
	s.append(m), a.push(() => {
		m.hidden = o.proxyUrl !== null;
	}), d("proxyUrl", n("sharedProxyUrl"), "protocol://ip:port"), l("noCheckCertificates", "advancedSkipCertificate"), d("impersonate", "--impersonate", "chrome"), c("advancedPostProcessing");
	for (let [e, t] of [
		["thumbnailMode", "advancedThumbnail"],
		["subtitleMode", "advancedSubtitles"],
		["chapterMode", "advancedChapters"]
	]) u(e, t, [
		["off", n("advancedNone")],
		["download", n("advancedDownload")],
		["embed", n("advancedEmbed")]
	]);
	let h = C("p", n("advancedPostProcessingHostUpdate"));
	s.append(h);
	let g = D(e, n("advancedDownloadConversion"));
	g.addEventListener("click", (e) => {
		g.ariaBusy === "true" && (e.preventDefault(), e.stopPropagation());
	}, !0);
	let _ = E(n("conversionEnable"), !1, (e) => r("conversionEnabled", e));
	g.append(_);
	let v = {
		auto: n("conversionOriginal"),
		preserve: n("conversionOriginal"),
		burn: n("conversionBurn"),
		embed: n("conversionEmbed"),
		h264: "H.264"
	}, y = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map();
	return a.push(() => {
		let e = o.downloadConversion;
		if (h.hidden = !!e, g.hidden = !e, !e) return;
		g.ariaBusy = String(o.conversionEnabled !== void 0 || !!o.conversionChoice);
		let t = o.conversionEnabled ?? e.enabled;
		_.checked !== t && (_.checked = t);
		let i = o.conversionChoice;
		for (let { field: t, choices: a } of e.rows) {
			let e = y.get(t);
			e || (e = O(g, n("conversion" + t.charAt(0).toUpperCase() + t.slice(1))), y.set(t, e));
			for (let n of a) {
				let a = n.choice.value, s = t + ":" + a, c = b.get(s);
				c || (c = w(v[a] ?? a.toUpperCase(), () => {
					let e = o.downloadConversion?.rows.find((e) => e.field === t)?.choices.find((e) => e.choice.value === a);
					e && r("conversionChoice", e.request);
				}), b.set(s, c), e.append(c));
				let l = i?.field === t ? i.value === a : n.selected;
				c.toggleAttribute("primary", l), c.getAttribute("aria-pressed") !== String(l) && c.setAttribute("aria-pressed", String(l)), c.classList.toggle("incompatible", !n.compatible && !l);
			}
		}
	}), c("advancedDownloadControl"), u("concurrentFragments", "advancedConcurrentFragments", [
		"1",
		"2",
		"4",
		"8"
	].map((e) => [e, e])), l("liveFromStart", "advancedLiveFromStart"), d("limitRate", n("advancedRateLimit"), n("advancedRateLimitHint")), l("chapterCompatibilityMode", "advancedChapterCompatibility"), l("alwaysShowDownloadRange", "alwaysShowDownloadRange"), u("fileTimeMode", "advancedFileTime", [
		["none", n("advancedFileTimeNone")],
		["use_upload_date", n("advancedFileTimeUpload")],
		["use_download_time", n("advancedFileTimeDownload")]
	]), l("useAria2", "advancedUseAria2"), f;
}
// src/options/main.ts
var N = document.getElementById("app");
N.classList.add("options-view"), document.title = n("settings") + " · yt-dlp-gui";
var P = {
	extension: "extensionOptionsTab",
	advanced: "advancedOptionsTab",
	options: "generalOptionsTab",
	about: "aboutOptionsTab"
}, F = C("nav"), I = C("div"), L = C("div"), R = C("div"), z = C("div"), B = C("div", "", "notice"), V = C("p"), H = C("h1", document.title), U = C("small");
U.setAttribute("role", "status"), H.append(U), B.setAttribute("role", "status"), N.append(t(H, e(F), B, V, I, L, R, z)), ie(I);
var W = "extension", G, K = 0, q, ae = {
	advanced: M(L, !0, fe, me),
	options: M(R, !1, fe, me)
}, oe = Promise.resolve(), J = /* @__PURE__ */ new Map(), Y = /* @__PURE__ */ new Map();
function X(e, t = !1) {
	B.classList.toggle("warning", t), S(U, !t && e === n("sharedSettingsSaved") ? e : ""), B.textContent = U.textContent ? "" : e, t && J.size && B.append(T("save", n("save"), () => Q(Object.fromEntries(J))));
}
function se(e) {
	X(n("sharedSettingsFailed", { message: x(e) }), !0);
}
function ce(e) {
	for (let t of J.keys()) e[t] !== null && t in e || J.delete(t);
	G = {
		...e,
		protocol: e.protocol ?? G?.protocol,
		applicationVersion: e.applicationVersion ?? G?.applicationVersion
	}, $();
}
var { subscribe: Z, pause: le, update: ue } = y((e, t) => {
	K++, V.textContent = t ? n("sharedSettingsWatchUnavailable") : "", ce(e);
}, (e) => {
	V.textContent = n("sharedSettingsFailed", { message: e }), V.append(T("refresh-cw", n("sharedReloadSettings"), Z));
}), de = A(z, le, Z);
window.addEventListener("pagehide", le), window.addEventListener("pageshow", (e) => {
	e.persisted && Z();
});
function Q(e, t = !1) {
	let r = Object.keys(e).map((e) => [e, Y.get(e)]);
	function i(e) {
		t && (q = void 0);
		for (let [t, n] of r) n === Y.get(t) && (e && [
			"proxyUrl",
			"impersonate",
			"limitRate"
		].includes(t) || J.delete(t));
	}
	oe = oe.then(async () => {
		try {
			let t = await ue(e);
			i(!1), ce(t), X(n("sharedSettingsSaved"));
		} catch (e) {
			i(!0), $(), se(e);
		}
	});
}
function fe(e, t, n = !0) {
	e === "conversionChoice" || e === "conversionEnabled" ? (q || (q = { [e]: t }, Q(q, !0)), $()) : G && Object.hasOwn(G, e) && (Y.set(e, (Y.get(e) ?? 0) + 1), J.set(e, t), n && ($(), Q({ [e]: t })));
}
var pe = !1;
async function me(e) {
	if (!pe && G) {
		pe = !0, X(n("sharedSettingsWorking"));
		try {
			let t = K, r = await b(e);
			X(""), e === "clearSharedCache" ? X(n("sharedCacheCleared", { count: r.entries })) : e === "chooseDirectory" && r.directory && K === t ? ce({
				...G,
				downloadDirectory: r.directory
			}) : e === "chooseSharedCacheDirectory" && r.cacheDirectory && Q({
				cacheMode: "v2_cache",
				cacheDirectory: r.cacheDirectory
			});
		} catch (e) {
			se(e);
		} finally {
			pe = !1;
		}
	}
}
function $() {
	L.hidden = !G || W !== "advanced", R.hidden = !G || W !== "options", G && W !== "extension" && (W === "about" ? de(G) : ae[W]({
		...G,
		...Object.fromEntries(J),
		...q
	}));
}
function he(e) {
	W = e;
	for (let t of F.children) t.toggleAttribute("primary", t.id === e), t.setAttribute("aria-pressed", String(t.id === e));
	I.hidden = e !== "extension", U.hidden = e === "extension", z.hidden = e !== "about", B.hidden = V.hidden = e === "extension", $();
}
for (let e of Object.keys(P)) {
	let t = w(n(P[e]), () => he(e));
	t.id = e, F.append(t);
}
he(location.hash === "#about" ? "about" : "extension"), V.textContent = n("sharedSettingsWorking"), Z();
