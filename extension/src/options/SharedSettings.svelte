<script>
  import { onMount } from 'svelte';
  import { Block, Button } from 'framework7-svelte';
  import { t } from '../shared/i18n.js';
  import { NATIVE_HOST } from '../shared/native-host.js';
  import AboutSettings from './AboutSettings.svelte';
  import AppUpdateSettings from './AppUpdateSettings.svelte';
  import AdvancedSettings from './AdvancedSettings.svelte';
  import DependencyTools from './DependencyTools.svelte';
  import NumberControl from '../popup/components/NumberControl.svelte';

  export let section;

  let settings;
  let baseline = {};
  let draft = {};
  let busy = false;
  let notice = '';
  let failed = false;
  let subscription;
  let reconnect;
  let watchUnavailable = false;
  let received = 0;
  let closed = false;
  let queuedSave = Promise.resolve();
  let conversionSaving = false;

  const advancedFields = [
    'ytDlpConfigPath', 'forceAnalysis', 'proxyEnabled', 'proxyUrl', 'noCheckCertificates',
    'impersonate', 'concurrentFragments', 'liveFromStart', 'limitRate', 'chapterCompatibilityMode',
    'fileTimeMode', 'useAria2', 'thumbnailMode', 'subtitleMode', 'chapterMode', 'alwaysShowDownloadRange',
  ];
  const optionFields = ['cacheMode', 'cacheDirectory', 'autoUpdateDependencies', 'batchLimitEnabled', 'batchLimitCount', 'unknownFilesizeFormatPolicy'];
  const editableFields = [...advancedFields, ...optionFields];

  const cacheModes = [
    ['yt_dlp_default', 'sharedCacheDefault'],
    ['windows_temp', 'sharedCacheWindows'],
    ['v2_cache', 'sharedCacheCustom'],
  ];

  $: visibleChanges = (section === 'advanced' ? advancedFields : optionFields)
    .filter(key => key in draft && draft[key] !== baseline[key]);

  onMount(() => {
    loadSettings();
    return () => {
      closed = true;
      clearTimeout(reconnect);
      subscription?.disconnect();
    };
  });

  function acceptSettings(value, submitted = {}) {
    if (value.downloadDirectory && value.downloadDirectory !== settings?.downloadDirectory) {
      chrome.storage.local.set({ v2DownloadDirectory: value.downloadDirectory }).catch(console.warn);
    }
    settings = value;
    void chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_TOOL_STATUS', data: {
      dependencies: value.dependencies,
    } }).catch(console.warn);
    const next = Object.fromEntries(editableFields.filter(key => key in value).map(key => [key, value[key]]));
    draft = Object.fromEntries(Object.entries(next).map(([key, incoming]) => [
      key, !(key in draft) || incoming === null || draft[key] === baseline[key] || draft[key] === submitted[key]
        ? incoming : draft[key],
    ]));
    baseline = next;
  }

  async function request(action, fields = {}) {
    const response = await chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_NATIVE_REQUEST', request: { action, ...fields } });
    if (!response?.ok) throw new Error(response?.message || t('hostRejected'));
    return response.data;
  }

  function showError(error) {
    notice = t('sharedSettingsFailed', { message: error.message });
    failed = true;
  }

  function subscribe() {
    if (closed || subscription) return;
    const port = chrome.runtime.connectNative(NATIVE_HOST);
    subscription = port;
    port.onMessage.addListener(response => {
      if (closed) return;
      if (!response.ok) {
        subscription = undefined;
        port.disconnect();
        if (!received && /action is not supported/i.test(response.message || '')) {
          watchUnavailable = true;
          return;
        }
        showError(new Error(response.message || t('hostRejected')));
        if (received) reconnect = setTimeout(subscribe, 1500);
        return;
      }
      received += 1;
      watchUnavailable = false;
      acceptSettings(response.data);
    });
    port.onDisconnect.addListener(() => {
      const error = chrome.runtime.lastError;
      if (closed || subscription !== port) return;
      subscription = undefined;
      if (received) reconnect = setTimeout(subscribe, 1500);
      else if (error) showError(error);
    });
    port.postMessage({ action: 'watchSharedSettings' });
  }

  function pauseWatch() {
    clearTimeout(reconnect);
    const connection = subscription;
    subscription = undefined;
    connection?.disconnect();
  }

  async function run(action, fields, apply) {
    if (busy) return;
    busy = true;
    notice = '';
    failed = false;
    try {
      apply(await request(action, fields));
    } catch (error) {
      showError(error);
    } finally {
      busy = false;
    }
  }

  function loadSettings() {
    return run('getSharedSettings', {}, value => {
      acceptSettings(value);
      subscribe();
    });
  }

  function edit(key, value, commit = true) {
    if (!Object.hasOwn(baseline, key)) return;
    draft = { ...draft, [key]: value };
    if (commit) saveSettings([key]);
  }

  function clearCache() {
    if (!window.confirm(t('sharedClearCacheConfirm'))) return;
    return run('clearSharedCache', {}, ({ entries }) => {
      notice = t('sharedCacheCleared', { count: entries });
    });
  }

  function chooseCacheDirectory() {
    return run('chooseSharedCacheDirectory', {}, ({ cacheDirectory }) => {
      if (!cacheDirectory) return;
      draft = { ...draft, cacheMode: 'v2_cache', cacheDirectory };
      saveSettings(['cacheMode', 'cacheDirectory']);
    });
  }

  // Conversion choices are dependent: only a single Host-validated edit may
  // be pending. Render the authoritative complete snapshot, not optimistic
  // individual fields that could overwrite automatic compatibility changes.
  function saveConversion(changes) {
    if (closed || busy || conversionSaving || !settings?.downloadConversion) return;
    conversionSaving = true;
    notice = '';
    failed = false;
    queuedSave = queuedSave.then(async () => {
      try {
        if (closed) return;
        const observed = received;
        const value = await request('updateSharedSettings', { settings: changes });
        if (closed) return;
        if (observed === received) acceptSettings({
          ...value,
          protocol: value.protocol ?? settings.protocol,
          applicationVersion: value.applicationVersion ?? settings.applicationVersion,
        });
        // If a watch snapshot arrived meanwhile, the watch remains authoritative.
        notice = t('sharedSettingsSaved');
        failed = false;
      } catch (error) {
        if (!closed) showError(error);
      } finally {
        conversionSaving = false;
      }
    });
  }

  function saveSettings(keys) {
    const fields = Object.fromEntries(keys.map(key => [key, draft[key]]));
    queuedSave = queuedSave.then(async () => {
      if (closed) return;
      const changes = Object.fromEntries(Object.entries(fields).filter(([key, value]) => value !== baseline[key]));
      if (!Object.keys(changes).length) return;
      const observed = received;
      try {
        const value = await request('updateSharedSettings', { settings: changes });
        acceptSettings(observed === received ? {
          ...value,
          protocol: value.protocol ?? settings.protocol,
          applicationVersion: value.applicationVersion ?? settings.applicationVersion,
        } : settings, changes);
        notice = t('sharedSettingsSaved');
        failed = false;
      } catch (error) {
        showError(error);
      }
    });
  }
</script>

{#if section === 'about'}
  <AboutSettings />
  {#if settings?.protocol?.capabilities?.includes('application.update.v1')}
    <AppUpdateSettings version={settings.applicationVersion} {pauseWatch} resumeWatch={subscribe} />
  {:else if settings}
    <Block inset class="tool-settings-hint">{t('applicationUpdateUnavailable')}</Block>
  {/if}
{/if}

{#if settings}
  {#if section === 'advanced'}
    <AdvancedSettings {settings} {draft} {busy} {conversionSaving} onEdit={edit}
      onCommit={key => saveSettings([key])} onConversionEdit={saveConversion} />
  {/if}
  <div hidden={section !== 'options'}>
    <Block inset class="tool-settings">
      <div class="tool-settings-heading">{t('sharedDownloadDirectory')}</div>
      <div class="shared-setting-path">{settings.downloadDirectory}</div>
      <Button small outline disabled={busy} onClick={() => {
        const observed = received;
        return run('chooseDirectory', {}, ({ directory }) => {
          if (directory && observed === received) settings = { ...settings, downloadDirectory: directory };
        });
      }}>{t('sharedChooseFolder')}</Button>
    </Block>

    <Block inset class="tool-settings">
      <div class="tool-settings-heading">{t('sharedCache')}</div>
      {#each cacheModes as [mode, label]}
        <label class="tool-settings-row">
          <input type="radio" name="cache-mode" value={mode} checked={draft.cacheMode === mode}
            disabled={busy} onclick={event => {
              if (mode !== 'v2_cache' || draft.cacheDirectory !== settings.cacheDefaultDirectory) return;
              event.preventDefault();
              chooseCacheDirectory();
            }} onchange={() => edit('cacheMode', mode)} />
          <span>{t(label)}</span>
        </label>
      {/each}
      {#if draft.cacheMode === 'v2_cache'}
        <div class="shared-setting-path">{draft.cacheDirectory}</div>
        <Button small outline disabled={busy} onClick={chooseCacheDirectory}>{t('sharedChooseFolder')}</Button>
      {:else if draft.cacheMode === 'yt_dlp_default' && settings.cacheDefaultDirectory}
        <div class="shared-setting-path">{settings.cacheDefaultDirectory}</div>
      {:else if draft.cacheMode === 'windows_temp' && settings.cacheWindowsDirectory}
        <div class="shared-setting-path">{settings.cacheWindowsDirectory}</div>
      {/if}
      <p class="tool-settings-hint">{t('sharedCacheRestartHint')}</p>
      {#if settings.canClearCache}<Button small outline disabled={busy} onClick={clearCache}>{t('sharedClearCache')}</Button>{/if}
    </Block>

    <Block inset class="tool-settings">
      <div class="tool-settings-heading">{t('sharedBehavior')}</div>
      <label class="tool-settings-row">
        <input type="checkbox" checked={draft.autoUpdateDependencies} disabled={busy}
          onchange={event => edit('autoUpdateDependencies', event.currentTarget.checked)} />
        <span>{t('sharedAutoUpdateDownloadTools')}</span>
      </label>
    </Block>
    {#if 'batchLimitEnabled' in draft}
      <Block inset class="tool-settings">
        <div class="tool-settings-heading">{t('sharedPlaylist')}</div>
        <div class="shared-option-row">
          <label for="shared-playlist-count">{t('sharedPlaylistCount')}</label>
          <div class="playlist-limit-controls">
            <label class="tool-settings-row">
              <input type="checkbox" checked={draft.batchLimitEnabled} disabled={busy}
                onchange={event => edit('batchLimitEnabled', event.currentTarget.checked)} />
              <span>{t('sharedPlaylistLimit')}</span>
            </label>
            <NumberControl id="shared-playlist-count" label={t('sharedPlaylistCount')} min={1} max={Number.MAX_SAFE_INTEGER}
              disabled={busy || !draft.batchLimitEnabled} value={draft.batchLimitCount} onCommit={value => edit('batchLimitCount', value)} />
          </div>
        </div>
      </Block>
    {/if}
    {#if 'unknownFilesizeFormatPolicy' in draft}
      <Block inset class="tool-settings">
        <div class="tool-settings-heading">{t('sharedFormatList')}</div>
        <div class="shared-option-row">
          <label for="shared-unknown-size-formats">{t('sharedUnknownSizeFormats')}</label>
          <select id="shared-unknown-size-formats" class="shared-select-field" disabled={busy} value={draft.unknownFilesizeFormatPolicy}
            onchange={event => edit('unknownFilesizeFormatPolicy', event.currentTarget.value)}>
            <option value="off">{t('sharedUnknownSizeShow')}</option>
            <option value="filter">{t('sharedUnknownSizeFilter')}</option>
          </select>
        </div>
      </Block>
    {/if}
  </div>

  <div hidden={section !== 'about'}>
    <Block inset class="tool-settings">
      <div class="tool-settings-heading">{t('sharedDependencyTools')}</div>
      <DependencyTools tools={settings.dependencies} disabled={busy}
        onRows={dependencies => settings = { ...settings, dependencies }} />
    </Block>
  </div>

  {#if failed && visibleChanges.length && (section === 'advanced' || section === 'options')}
    <Block inset class="tool-settings">
      <Button small fill disabled={busy} onClick={() => saveSettings(visibleChanges)}>{t('save')}</Button>
    </Block>
  {/if}
{:else if !busy}
  <Block inset><Button small outline onClick={loadSettings}>{t('sharedReloadSettings')}</Button></Block>
{/if}

{#if busy || conversionSaving}<Block inset role="status">{t('sharedSettingsWorking')}</Block>{/if}
{#if watchUnavailable}<Block inset class="tool-settings-hint">{t('sharedSettingsWatchUnavailable')}</Block>{/if}
{#if notice}<Block inset role="status" class={failed ? 'error-message' : ''}>{notice}</Block>{/if}
