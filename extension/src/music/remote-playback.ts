import { t } from '../shared/i18n.js';

const errors: Record<string, string> = {
  NotFoundError: 'musicRemoteMissing',
  NotSupportedError: 'musicRemoteUnsupported',
  InvalidStateError: 'musicRemoteDisabled',
  InvalidAccessError: 'musicRemoteGesture',
  OperationError: 'musicRemoteBusy',
  SecurityError: 'musicRemoteDenied',
  NetworkError: 'musicRemoteNetwork',
};

export function mountRemotePlayback(audio: HTMLAudioElement, button: HTMLElement, notice: HTMLElement) {
  const remote = audio.remote;
  if (!remote || typeof remote.prompt !== 'function') {
    button.hidden = true;
    return () => {};
  }
  let source = false, available = false, prompting = false;
  let revision = 0;
  let previous = remote.state;

  function sync() {
    const connected = remote.state === 'connected';
    const connecting = remote.state === 'connecting';
    const busy = prompting || connecting;
    button.toggleAttribute('disabled', !source || busy);
    button.toggleAttribute('primary', connected);
    button.ariaBusy = String(busy);
    button.ariaPressed = String(connected);
    button.title = button.ariaLabel = t(connected ? 'musicRemoteConnected'
      : connecting ? 'musicRemoteConnecting' : available ? 'musicRemoteAvailable' : 'musicRemote');
    if (!source || (remote.state !== previous && (connected || connecting))) notice.textContent = '';
    else if (previous === 'connecting' && remote.state === 'disconnected' && !notice.textContent) {
      notice.textContent = t('musicRemoteFailed');
    }
    previous = remote.state;
  }
  for (const event of ['connecting', 'connect', 'disconnect']) remote.addEventListener(event, sync);
  button.onclick = async () => {
    if (!source || prompting || remote.state === 'connecting') return;
    const attempt = revision;
    notice.textContent = '';
    prompting = true;
    try {
      // Keep the browser's user activation. Discovery is advisory and can be unavailable.
      const selection = remote.prompt();
      sync();
      await selection;
    } catch (error) {
      const name = error instanceof Error ? error.name : '';
      // The browser reports dismissal of the picker as NotAllowedError.
      if (attempt === revision && name !== 'NotAllowedError') {
        notice.textContent = t(errors[name] ?? 'musicRemoteFailed');
      }
    } finally {
      prompting = false;
      sync();
    }
  };
  sync();
  return (hasSource: boolean, detected: boolean) => {
    if (source === hasSource && available === detected) return;
    if (source !== hasSource) revision++;
    source = hasSource;
    available = detected;
    sync();
  };
}
