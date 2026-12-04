<script>
  import { Block } from 'framework7-svelte';
  import { t } from '../shared/i18n.js';
  import ConversionSettings from './ConversionSettings.svelte';

  export let settings;
  export let draft;
  export let busy;
  export let onEdit;
  export let onCommit;
  export let conversionSaving;
  export let onConversionEdit;

  let conversionDetails = false;

  const fileTimes = [
    ['none', 'advancedFileTimeNone'],
    ['use_upload_date', 'advancedFileTimeUpload'],
    ['use_download_time', 'advancedFileTimeDownload'],
  ];
  const postProcessModes = [
    ['off', 'advancedNone'],
    ['download', 'advancedDownload'],
    ['embed', 'advancedEmbed'],
  ];
  $: postProcessingAvailable = ['thumbnailMode', 'subtitleMode', 'chapterMode']
    .every(key => Object.hasOwn(settings, key));
</script>

{#snippet toggle(key, label)}
  <label class="tool-settings-row">
    <input type="checkbox" checked={draft[key]} disabled={busy}
      onchange={event => onEdit(key, event.currentTarget.checked)} />
    <span>{t(label)}</span>
  </label>
{/snippet}

{#snippet postProcess(key, label)}
  <span id={'shared-' + key}>{t(label)}</span>
  <div class="shared-post-process" role="group" aria-labelledby={'shared-' + key}>
    {#each postProcessModes as [value, mode]}
      <button type="button" class="button" class:button-active={draft[key] === value}
        aria-pressed={draft[key] === value} disabled={busy || !Object.hasOwn(settings, key)}
        onclick={() => onEdit(key, value)}>{t(mode)}</button>
    {/each}
  </div>
{/snippet}

{#snippet textField(id, key, placeholder, label)}
  <input {id} class="shared-text-field" type="text" disabled={busy} value={draft[key]}
    aria-label={label} {placeholder} spellcheck="false"
    oninput={event => onEdit(key, event.currentTarget.value, false)}
    onblur={() => onCommit(key)}
    onkeydown={event => { if (event.key === 'Enter' && !event.isComposing) onCommit(key); }} />
{/snippet}

{#if conversionDetails && settings.downloadConversion}
  <ConversionSettings conversion={settings.downloadConversion} disabled={busy || conversionSaving}
    onEdit={onConversionEdit} onBack={() => conversionDetails = false} />
{:else}
<Block inset class="tool-settings shared-settings-group">
  <h2>{t('advancedSource')}</h2>
  <div class="shared-form">
    <label for="yt-dlp-config">{t('advancedConfig')}</label>
    <select id="yt-dlp-config" class="shared-select-field" disabled={busy} value={draft.ytDlpConfigPath}
      onchange={event => onEdit('ytDlpConfigPath', event.currentTarget.value)}>
      <option value="">{t('advancedNone')}</option>
      {#if draft.ytDlpConfigPath && !settings.configFiles?.some(option => option.path === draft.ytDlpConfigPath)}
        <option value={draft.ytDlpConfigPath}>{draft.ytDlpConfigPath.split(/[\\/]/).at(-1)}</option>
      {/if}
      {#each settings.configFiles ?? [] as option (option.path)}
        <option value={option.path}>{option.name}</option>
      {/each}
    </select>
    <span>{t('advancedAnalysis')}</span>
    {@render toggle('forceAnalysis', 'advancedForceAnalysis')}
  </div>
</Block>

<Block inset class="tool-settings shared-settings-group">
  <h2>{t('advancedNetwork')}</h2>
  <div class="shared-form">
    <span>{t('advancedProxy')}</span>
    <div class="shared-field-stack">
      {@render toggle('proxyEnabled', 'advancedEnableProxy')}
      {#if draft.proxyUrl !== null}
        {@render textField('shared-proxy-url', 'proxyUrl', 'protocol://ip:port', t('sharedProxyUrl'))}
      {:else}
        <p class="tool-settings-hint">{t('sharedProxyDesktopOnly')}</p>
      {/if}
    </div>
    <span>{t('advancedCertificate')}</span>
    {@render toggle('noCheckCertificates', 'advancedSkipCertificate')}
    <label for="shared-impersonate">--impersonate</label>
    {@render textField('shared-impersonate', 'impersonate', 'chrome', '--impersonate')}
  </div>
</Block>

<Block inset class="tool-settings shared-settings-group">
  <h2>{t('advancedPostProcessing')}</h2>
  {#if !postProcessingAvailable}<p class="tool-settings-hint">{t('advancedPostProcessingHostUpdate')}</p>{/if}
  <div class="shared-form">
    {@render postProcess('thumbnailMode', 'advancedThumbnail')}
    {@render postProcess('subtitleMode', 'advancedSubtitles')}
    {@render postProcess('chapterMode', 'advancedChapters')}
    <span>{t('advancedDownloadConversion')}</span>
    {#if settings.downloadConversion}
      <div class="shared-post-process">
        <label class="tool-settings-row">
          <input type="checkbox" checked={settings.downloadConversion.enabled} disabled={busy || conversionSaving}
            onchange={event => {
              const enabled = event.currentTarget.checked;
              event.currentTarget.checked = settings.downloadConversion.enabled;
              onConversionEdit({ conversionEnabled: enabled });
            }} />
          <span>{t('conversionEnable')}</span>
        </label>
        <button type="button" class="button" onclick={() => conversionDetails = true}>{t('settings')} ›</button>
      </div>
    {:else}
      <p class="tool-settings-hint">{t('advancedPostProcessingHostUpdate')}</p>
    {/if}
  </div>
</Block>

<Block inset class="tool-settings shared-settings-group">
  <h2>{t('advancedDownloadControl')}</h2>
  <div class="shared-form">
    <label for="shared-concurrent-fragments">{t('advancedConcurrentFragments')}</label>
    <select id="shared-concurrent-fragments" class="shared-select-field" disabled={busy} value={draft.concurrentFragments}
      onchange={event => onEdit('concurrentFragments', Number(event.currentTarget.value))}>
      {#each [1, 2, 4, 8] as count}
        <option value={count}>{count}</option>
      {/each}
    </select>
    <span>{t('advancedLiveStreams')}</span>
    {@render toggle('liveFromStart', 'advancedLiveFromStart')}
    <label for="shared-limit-rate">{t('advancedRateLimit')}</label>
    {@render textField('shared-limit-rate', 'limitRate', t('advancedRateLimitHint'), t('advancedRateLimit'))}
    <span>{t('advancedChapters')}</span>
    {@render toggle('chapterCompatibilityMode', 'advancedChapterCompatibility')}
    {#if Object.hasOwn(settings, 'alwaysShowDownloadRange')}
      <span>{t('downloadRange')}</span>
      {@render toggle('alwaysShowDownloadRange', 'alwaysShowDownloadRange')}
    {/if}
    <label for="shared-file-time">{t('advancedFileTime')}</label>
    <select id="shared-file-time" class="shared-select-field" disabled={busy} value={draft.fileTimeMode}
      onchange={event => onEdit('fileTimeMode', event.currentTarget.value)}>
      {#each fileTimes as [value, label]}
        <option {value}>{t(label)}</option>
      {/each}
    </select>
  </div>
</Block>

<Block inset class="tool-settings shared-settings-group">
  <h2>Aria2</h2>
  <div class="shared-form">
    <span>{t('advancedExternalDownloader')}</span>
    {@render toggle('useAria2', 'advancedUseAria2')}
  </div>
</Block>

{/if}

<style>
  h2 {
    margin: 0;
    padding-block-end: var(--ui-space);
    border-block-end: 1px solid var(--egui-border);
    font: inherit;
  }
  .shared-form {
    display: grid;
    grid-template-columns: minmax(0, auto) minmax(0, 1fr);
    align-items: start;
    gap: var(--ui-space);
  }
  .shared-form > :is(label:not(.tool-settings-row), span) {
    min-block-size: var(--egui-control-height);
    align-content: center;
    justify-self: end;
    text-align: end;
    color: var(--egui-text-muted);
  }
  .shared-form .tool-settings-row {
    min-block-size: var(--egui-control-height);
    justify-self: start;
  }
  .shared-field-stack { display: grid; gap: var(--ui-space); }
  .shared-post-process { display: flex; flex-wrap: wrap; gap: var(--ui-space); }
  .shared-post-process .button { inline-size: auto; }
  .shared-text-field { inline-size: min(100%, 28rem); }
  .shared-select-field {
    inline-size: max-content;
    min-inline-size: min(6rem, 100%);
    max-inline-size: 100%;
  }
</style>
