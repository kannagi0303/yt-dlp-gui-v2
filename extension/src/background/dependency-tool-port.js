export function installDependencyToolPort(host, publishToolStatus) {
  installUpdatePort(host, 'yt-dlp-gui-dependency-tools', 'dependency',
    ['checkDependencyTools', 'installDependencyTool', 'updateDependencyTool'], publishToolStatus);
  installUpdatePort(host, 'yt-dlp-gui-app-update', 'appUpdate', ['checkAppUpdate', 'stageAppUpdate']);
}

function installUpdatePort(host, name, event, actions, publishToolStatus) {
  const observers = new Set();
  let active;
  const send = (port, response) => {
    try { port.postMessage(response); } catch { observers.delete(port); }
  };
  const publish = response => {
    for (const port of observers) send(port, response);
  };
  const snapshot = job => ({ ok: true, data: {
    event: event + 'Active', request: job.request, steps: job.steps, progress: job.progress,
  } });
  chrome.runtime.onConnect.addListener(port => {
    const page = port.sender?.url?.split(/[?#]/, 1)[0];
    if (port.name !== name || page !== chrome.runtime.getURL('options.html')) return;
    observers.add(port);
    if (active) send(port, snapshot(active));
    port.onDisconnect.addListener(() => observers.delete(port));
    port.onMessage.addListener(request => {
      if (!actions.includes(request?.action)) return;
      if (active) {
        send(port, snapshot(active));
        return;
      }
      const job = { request: { action: request.action, tool: request.tool }, steps: {} };
      active = job;
      publish(snapshot(job));
      let native;
      try {
        native = chrome.runtime.connectNative(host);
        const finish = response => {
          if (active !== job) return;
          active = undefined;
          publish(response);
        };
        native.onMessage.addListener(response => {
          if (!response.ok || response.data?.event === event + 'Complete') {
            if (response.ok && response.data?.event === 'dependencyComplete') {
              void publishToolStatus?.(response.data).catch(console.warn);
            }
            finish(response);
            native.disconnect();
          } else if (response.data?.event === event + 'Progress') {
            const step = response.data.progress;
            if (step.tool) job.steps[step.tool] = step;
            else job.progress = step;
            publish(response);
          }
        });
        native.onDisconnect.addListener(() => {
          finish({ ok: false, message: chrome.runtime.lastError?.message });
        });
        // The background owns the native port until the operation ends.
        native.postMessage(job.request);
      } catch (error) {
        active = undefined;
        native?.disconnect();
        publish({ ok: false, message: error.message });
      }
    });
  });
}
