const actions = new Set(['checkDependencyTools', 'installDependencyTool', 'updateDependencyTool']);

export function installDependencyToolPort(host) {
  chrome.runtime.onConnect.addListener(port => {
    if (port.name !== 'yt-dlp-gui-dependency-tools' || port.sender?.url !== chrome.runtime.getURL('options.html')) return;
    let started = false;
    let connected = true;
    const post = response => {
      if (connected) {
        try { port.postMessage(response); } catch { connected = false; }
      }
    };
    port.onDisconnect.addListener(() => { connected = false; });
    port.onMessage.addListener(request => {
      if (started || !actions.has(request?.action)) return;
      started = true;
      const native = chrome.runtime.connectNative(host);
      let complete = false;
      native.onMessage.addListener(response => {
        post(response);
        if (!response.ok || response.data?.event === 'dependencyComplete') {
          complete = true;
          native.disconnect();
        }
      });
      native.onDisconnect.addListener(() => {
        const message = chrome.runtime.lastError?.message;
        if (!complete) post({ ok: false, message });
      });
      // Keep listening until the updater finishes even if the options tab closes.
      native.postMessage(request);
    });
  });
}
