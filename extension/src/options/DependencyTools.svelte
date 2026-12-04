<script>
  import { onMount } from 'svelte';
  import { t } from '../shared/i18n.js';

  export let tools = [];
  export let disabled = false;
  export let onRows;
  let active = null;
  let steps = {};
  let errors = {};
  let retries = {};
  let port;

  onMount(() => {
    connect();
    return () => port?.disconnect();
  });

  function failure(error) {
    const key = active?.tool || 'check';
    errors = { ...errors, [key]: error || t('hostRejected') };
    if (active?.action === 'updateDependencyTool') retries = { ...retries, [key]: active.action };
  }

  function finish() {
    active = null;
    steps = {};
  }

  async function selectPath(tool) {
    active = { tool, action: 'selectDependencyToolPath' };
    errors = { ...errors, [tool]: '' };
    try {
      const response = await chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_NATIVE_REQUEST', request: { action: active.action, tool } });
      if (!response?.ok) throw new Error(response?.message || t('hostRejected'));
      onRows(response.data.dependencies);
    } catch (error) {
      failure(error.message);
    } finally {
      finish();
    }
  }

  function connect() {
    if (port) return port;
    try {
      const connection = chrome.runtime.connect({ name: 'yt-dlp-gui-dependency-tools' });
      port = connection;
      connection.onDisconnect.addListener(() => {
        const message = chrome.runtime.lastError?.message;
        if (port !== connection) return;
        port = null;
        if (active) failure(message);
        finish();
      });
      connection.onMessage.addListener(response => {
        if (port !== connection) return;
        if (!response?.ok) {
          failure(response?.message);
          finish();
        } else if (response.data?.event === 'dependencyActive') {
          active = response.data.request;
          steps = response.data.steps;
        } else if (response.data?.event === 'dependencyProgress') {
          const progress = response.data.progress;
          steps = { ...steps, [progress.tool]: progress };
        } else if (response.data?.event === 'dependencyComplete') {
          const { tool, action } = active || {};
          onRows(response.data.dependencies);
          errors = { ...errors, ...response.data.errors };
          if (response.data.errors?.[tool] && action === 'updateDependencyTool') {
            retries = { ...retries, [tool]: action };
          }
          finish();
        }
      });
      return connection;
    } catch (error) {
      failure(error.message);
      finish();
    }
  }

  function run(action, tool) {
    active = { action, tool };
    errors = tool ? { ...errors, [tool]: '' } : {};
    retries = tool ? { ...retries, [tool]: '' } : {};
    try {
      connect()?.postMessage({ action, tool });
    } catch (error) {
      failure(error.message);
      finish();
    }
  }

  function checkText(tool) {
    if (tool.checkStatus === 'failed') return t('sharedDependencyCheckFailed');
    if (tool.checkStatus === 'upToDate') return t('sharedDependencyUpToDate');
    if (tool.checkStatus === 'updateAvailable') return t('sharedUpdateDependencyTool');
    if (tool.checkStatus === 'installed') return t('sharedDependencyCheckedInstalled');
    return t('sharedDependencyNotChecked');
  }

  function progressText(step) {
    if (step?.phase === 'Downloading' && step.percent != null) return `${t('sharedToolDownloading')} ${step.percent}%`;
    if (step?.phase === 'Applying') return t('sharedToolApplying');
    return t('sharedSettingsWorking');
  }
</script>

<div class="dependency-toolbar">
  <button type="button" class="button button-small button-outline" disabled={disabled || !!active}
    onclick={() => run('checkDependencyTools')}>{t('sharedCheckDependencyTools')}</button>
  {#if active?.action === 'checkDependencyTools'}<span role="status">{t('sharedSettingsWorking')}</span>{/if}
  {#if errors.check}<span role="status" class="error-message" title={errors.check}>{errors.check}</span>{/if}
</div>

<div class="dependency-table-scroll">
  <table class="dependency-table" aria-label={t('sharedDependencyTools')}>
    <thead><tr>
      <th scope="col">{t('sharedDependencyName')}</th>
      <th scope="col">{t('sharedDependencyPath')}</th>
      <th scope="col">{t('sharedDependencyStatus')}</th>
      <th scope="col">{t('sharedDependencyAction')}</th>
    </tr></thead>
    <tbody>
      {#each tools as tool (tool.id)}
        <tr>
          <th scope="row">{tool.name}</th>
          <td><span class="dependency-path" title={tool.path || ''}>{tool.path || '—'}</span></td>
          <td>
            <div>{tool.available ? t('sharedDependencyReady') : tool.required ? t('sharedDependencyMissing') : ''}</div>
            {#if tool.available && tool.managed}
              <div class="dependency-version" title={tool.localVersion || ''}>{t('sharedDependencyLocalVersion')}: {tool.localVersion || '—'}</div>
              <div class="dependency-version" title={tool.latestVersion || ''}>{t('sharedDependencyRemoteVersion')}: {tool.latestVersion || '—'}</div>
              <div class="dependency-version" class:error-message={tool.checkStatus === 'failed'}>{checkText(tool)}</div>
            {/if}
          </td>
          <td>
            <div class="dependency-actions">
              {#if active?.tool === tool.id}
                <span role="status">{progressText(steps[tool.id])}</span>
              {:else if !tool.available}
                <button type="button" class="button button-small button-outline" disabled={disabled || !!active}
                  onclick={() => selectPath(tool.id)}>{t('sharedChooseDependencyPath')}</button>
                <button type="button" class="button button-small button-fill" disabled={disabled || !!active}
                  onclick={() => run('installDependencyTool', tool.id)}>{t('sharedInstallDependencyTool')}</button>
              {:else if tool.updateAvailable}
                <button type="button" class="button button-small button-fill" disabled={disabled || !!active}
                  onclick={() => run('updateDependencyTool', tool.id)}>{t('sharedUpdateDependencyTool')}</button>
              {:else if retries[tool.id]}
                <button type="button" class="button button-small button-fill" disabled={disabled || !!active}
                  onclick={() => run(retries[tool.id], tool.id)}>{t('sharedReloadSettings')}</button>
              {/if}
              {#if errors[tool.id]}
                <button type="button" class="button button-small error-message" title={errors[tool.id]}
                  onclick={() => window.alert(errors[tool.id])}>{t('sharedToolError')}</button>
              {/if}
            </div>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
