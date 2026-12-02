<script>
  import { onMount } from 'svelte';
  import { Block, Button, List, ListInput, ListItem } from 'framework7-svelte';
  import { t } from '../shared/i18n.js';

  let settings;
  let baseline = {};
  let draft = {};
  let busy = false;
  let notice = '';
  let failed = false;

  const cacheModes = [
    ['v2_cache', 'sharedCacheCustom'],
    ['yt_dlp_default', 'sharedCacheDefault'],
    ['windows_temp', 'sharedCacheWindows'],
  ];

  $: changes = Object.fromEntries(Object.entries(draft).filter(([key, value]) => baseline[key] !== value));

  onMount(() => { loadSettings(); });

  function acceptSettings(value) {
    settings = value;
    const { cacheMode, cacheDirectory, proxyEnabled, proxyUrl, autoUpdateDependencies } = value;
    baseline = { cacheMode, cacheDirectory, proxyEnabled, proxyUrl, autoUpdateDependencies };
    draft = { ...baseline };
  }

  async function run(action, fields, apply) {
    if (busy) return;
    busy = true;
    notice = '';
    failed = false;
    try {
      const response = await chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_NATIVE_REQUEST', request: { action, ...fields } });
      if (!response?.ok) throw new Error(response?.message || t('hostRejected'));
      apply(response.data);
    } catch (error) {
      notice = t('sharedSettingsFailed', { message: error.message });
      failed = true;
    } finally {
      busy = false;
    }
  }

  function loadSettings() {
    return run('getSharedSettings', {}, acceptSettings);
  }

  function saveSettings() {
    return run('updateSharedSettings', { settings: changes }, value => {
      acceptSettings(value);
      notice = t('sharedSettingsSaved');
    });
  }
</script>

{#if settings}
  <Block inset class="tool-settings">
    <div class="tool-settings-heading">{t('sharedDownloadDirectory')}</div>
    <div class="shared-setting-path">{settings.downloadDirectory}</div>
    <Button small outline disabled={busy} onClick={() => run('chooseDirectory', {}, ({ directory }) => {
      if (directory) settings = { ...settings, downloadDirectory: directory };
    })}>{t('sharedChooseFolder')}</Button>
  </Block>

  <Block inset class="tool-settings">
    <div class="tool-settings-heading">{t('sharedCache')}</div>
    {#each cacheModes as [mode, label]}
      <label class="tool-settings-row">
        <input type="radio" name="cache-mode" value={mode} bind:group={draft.cacheMode} disabled={busy} />
        <span>{t(label)}</span>
      </label>
    {/each}
    {#if draft.cacheMode === 'v2_cache'}
      <div class="shared-setting-path">{draft.cacheDirectory}</div>
      <Button small outline disabled={busy} onClick={() => run('chooseSharedCacheDirectory', {}, ({ cacheDirectory }) => {
        if (cacheDirectory) draft.cacheDirectory = cacheDirectory;
      })}>{t('sharedChooseFolder')}</Button>
    {/if}
    <p class="tool-settings-hint">{t('sharedCacheRestartHint')}</p>
  </Block>

  <Block inset class="tool-settings">
    <label class="tool-settings-row">
      <input type="checkbox" bind:checked={draft.proxyEnabled} disabled={busy} />
      <span>{t('sharedProxyEnabled')}</span>
    </label>
    {#if draft.proxyUrl !== null}
      <List strong dividers outline class="option-list">
        <ListInput label={t('sharedProxyUrl')} type="text" disabled={busy} value={draft.proxyUrl}
          onInput={event => draft.proxyUrl = event.currentTarget.value} />
      </List>
    {:else}
      <p class="tool-settings-hint">{t('sharedProxyDesktopOnly')}</p>
    {/if}
  </Block>

  <Block inset class="tool-settings">
    <div class="tool-settings-heading">{t('sharedDependencyTools')}</div>
    <label class="tool-settings-row">
      <input type="checkbox" bind:checked={draft.autoUpdateDependencies} disabled={busy} />
      <span>{t('sharedAutoUpdateDependencies')}</span>
    </label>
    <List strong dividers outline>
      {#each settings.dependencies as tool (tool.name)}
        <ListItem title={tool.name} after={t(tool.available ? 'toolAvailable' : 'toolUnavailable')} />
      {/each}
    </List>
  </Block>

  <Block inset class="tool-settings">
    <Button small fill disabled={busy || !Object.keys(changes).length} onClick={saveSettings}>{t('save')}</Button>
  </Block>
{:else if !busy}
  <Block inset><Button small outline onClick={loadSettings}>{t('sharedReloadSettings')}</Button></Block>
{/if}

{#if busy}<Block inset role="status">{t('sharedSettingsWorking')}</Block>{/if}
{#if notice}<Block inset role="status" class={failed ? 'error-message' : ''}>{notice}</Block>{/if}
