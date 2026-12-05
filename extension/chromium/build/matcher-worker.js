import { t as e } from "./chunks/url-matcher-C93YvmFT.js";
import { n as t } from "./chunks/i18n-BntAeK70.js";
// src/matcher/matcher-worker.js
var n;
self.onmessage = async ({ data: r }) => {
	try {
		n ??= fetch(r.indexUrl).then((e) => {
			if (!e.ok) throw Error(t("matcherIndexLoadFailed"));
			return e.json();
		}).then(e);
		let i = await n;
		self.postMessage({
			id: r.id,
			result: i.classify(r.url),
			skipped: i.failures.length
		});
	} catch (e) {
		self.postMessage({
			id: r.id,
			error: e.message
		});
	}
};
