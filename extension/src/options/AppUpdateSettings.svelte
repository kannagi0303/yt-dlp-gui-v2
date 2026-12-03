<script>
  import { onMount } from 'svelte';
  import { Block, Button } from 'framework7-svelte';
  import { t } from '../shared/i18n.js';

  export let version;
  export let pauseWatch;
  export let resumeWatch;

  let status;
  let active;
  let port;
  let error = '';
  let scheduled = false;

  async function request(action) {
    const response = await chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_NATIVE_REQUEST', request: { action } });
    if (!response?.ok) throw new Error(response?.message || t('hostRejected'));
    return response.data;
  }

  function connect() {
    if (port) return port;
    const connection = chrome.runtime.connect({ name: 'yt-dlp-gui-app-update' });
    port = connection;
    connection.onMessage.addListener(response => {
      if (connection !== port) return;
      if (!response?.ok) {
        error = response?.message || t('hostRejected');
        active = undefined;
        return;
      }
      const data = response.data;
      if (data?.event === 'appUpdateActive') {
        active = data.request.action;
        if (data.progress) status = data.progress;
      } else if (data?.event === 'appUpdateProgress') {
        status = data.progress;
      } else if (data?.event === 'appUpdateComplete') {
        status = data.status;
        active = undefined;
      }
    });
    connection.onDisconnect.addListener(() => {
      const message = chrome.runtime.lastError?.message;
      if (connection !== port) return;
      port = undefined;
      if (active) error = message || t('hostRejected');
      active = undefined;
    });
    return connection;
  }

  onMount(() => {
    connect();
    request('getAppUpdateStatus').then(value => {
      if (!active && !status) status = value;
    }).catch(cause => { error = cause.message; });
    return () => {
      const connection = port;
      port = undefined;
      connection?.disconnect();
    };
  });

  function run(action) {
    active = action;
    error = '';
    try {
      connect().postMessage({ action });
    } catch (cause) {
      error = cause.message;
      active = undefined;
    }
  }

  async function apply() {
    active = 'applyAppUpdate';
    error = '';
    pauseWatch();
    try {
      await request('applyAppUpdate');
      scheduled = true;
      status = undefined;
    } catch (cause) {
      error = cause.message;
      resumeWatch();
    } finally {
      active = undefined;
    }
  }

  async function refreshApplyStatus() {
    active = 'getAppUpdateStatus';
    error = '';
    try {
      status = await request('getAppUpdateStatus');
      scheduled = false;
      if (status.status !== 'Applying') resumeWatch();
    } catch (cause) {
      error = cause.message;
    } finally {
      active = undefined;
    }
  }
</script>

<Block inset class="tool-settings">
  <div class="tool-settings-heading">{t('applicationUpdate')}</div>
  <div>{version}</div>
  {#if scheduled || status?.status === 'Applying'}
    <p role="status">{t(scheduled ? 'applicationUpdateScheduled' : 'applicationUpdateInProgress')}</p>
    {#if scheduled || !active}
      <Button small outline disabled={!!active} onClick={refreshApplyStatus}>{t('applicationRefreshUpdateStatus')}</Button>
    {/if}
  {:else if status?.enabled}
    {#if status.status === 'PendingRestart'}
      <Button small fill disabled={!!active} onClick={apply}>{t('applicationApplyUpdate')}</Button>
    {:else if status.status === 'UpdateAvailable'}
      <Button small fill disabled={!!active} onClick={() => run('stageAppUpdate')}>
        {t('sharedUpdateDependencyTool')} {status.latestVersion}
      </Button>
    {:else}
      <Button small outline disabled={!!active} onClick={() => run('checkAppUpdate')}>{t('sharedCheckDependencyTools')}</Button>
    {/if}
  {/if}
  {#if active}
    <p role="status">{status?.status === 'Downloading' && status.progress != null
      ? `${t('sharedToolDownloading')} ${status.progress}%` : t('sharedSettingsWorking')}</p>
  {:else if !scheduled && status?.status === 'UpToDate'}
    <p role="status">{t('applicationUpToDate')}</p>
  {/if}
  {#if error || status?.message}<p role="status" class:error-message={!!error || ['Failed', 'PendingRestart'].includes(status?.status)}>{error || status.message}</p>{/if}
</Block>
