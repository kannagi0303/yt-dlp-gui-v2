<script>
  import {
    Block,
    Button,
    List,
    ListItem,
    Preloader,
  } from 'framework7-svelte';
  import { onMount } from 'svelte';
  import { popupController as controller } from '../popup/popup-runtime.js';
  import { t } from '../shared/i18n.js';
  import { takeOptionsSource } from './options-source.js';
  import NumberControl from './NumberControl.svelte';

  let source = null;
  onMount(() => {
    const loadSource = async () => {
      const next = await takeOptionsSource().catch(() => undefined);
      if (next !== undefined) source = next;
    };
    loadSource();
    window.addEventListener('focus', loadSource);
    return () => window.removeEventListener('focus', loadSource);
  });
  $: state = $controller;
  $: toolsLocked = !state.preferencesLoaded || state.busy || state.analysisRunning || state.downloadRunning || state.toolDetectionRunning || state.toolPreferenceSaving;
</script>

<Block inset class="tool-settings">
  <div class="tool-settings-heading">{t('analysisTools')}</div>
  {#each ['y', 'g'] as tool}
    <label class="tool-settings-row">
      <input type="checkbox" checked={state.analysisTools[tool]} disabled={toolsLocked}
        onchange={event => controller.setAnalysisTool(tool, event.currentTarget.checked)} />
      <span>{tool === 'y' ? 'yt-dlp' : 'gallery-dl'}</span>
      <span class="tool-availability">{t(state.toolDetection?.[tool] === true ? 'toolAvailable' : state.toolDetection?.[tool] === false ? 'toolUnavailable' : 'toolNotDetected')}</span>
    </label>
  {/each}
  <p class="tool-settings-hint">{t('analysisToolsHint')}</p>
  <Button small fill disabled={toolsLocked} onClick={() => controller.detectAnalysisTools()}>
    {#if state.toolDetectionRunning}<Preloader />{/if}{t('detectTools')}
  </Button>
  {#if state.toolDetection?.checkedAt}<p class="tool-settings-hint">{t('lastToolDetection', { date: new Date(state.toolDetection.checkedAt).toLocaleString() })}</p>{/if}
  {#if state.toolSettingsMessage}<p role="status" class:error-message={state.toolSettingsError}>{state.toolSettingsMessage}</p>{/if}
</Block>

<Block inset class="tool-settings">
  <div class="tool-settings-heading">yt-dlp</div>
  <div class="tool-number-setting">
    <label for="yt-dlp-fetch-limit">{t('ytDlpFetchLimit')}</label>
    <NumberControl id="yt-dlp-fetch-limit" descriptionId="yt-dlp-fetch-limit-hint" min={1} max={100}
      disabled={toolsLocked} value={state.playlistItemLimit} onCommit={controller.setPlaylistItemLimit} />
  </div>
  <p id="yt-dlp-fetch-limit-hint" class="tool-settings-hint">{t('ytDlpFetchLimitHint')}</p>
</Block>

<Block inset class="tool-settings">
  <div class="tool-settings-heading">{t('albumSettings')}</div>
  <div>{t('albumWheelOperation')}</div>
  {#each ['zoom', 'navigate'] as mode}
    <label class="tool-settings-row">
      <input type="radio" name="album-wheel" value={mode} checked={state.albumWheelMode === mode}
        disabled={!state.preferencesLoaded || state.albumPreferenceSaving}
        onchange={() => controller.setAlbumWheelMode(mode)} />
      <span>{t(mode === 'zoom' ? 'albumWheelZoom' : 'albumWheelNavigate')}</span>
    </label>
  {/each}
  <p class="tool-settings-hint">{t('albumWheelHint')}</p>
  {#if state.albumSettingsMessage}<p role="status" class="error-message">{state.albumSettingsMessage}</p>{/if}
</Block>

<List strong dividers outline inset>
  <ListItem
    title={t('saveSiteCookies')}
    footer={t('saveSiteCookiesHint')}
  >
    {#snippet after()}
      {#if state.cookieSaveRunning}
        <Preloader />
      {:else}
        <Button
          small
          fill
          disabled={!source}
          onClick={() => controller.saveSiteCookies(source)}
        >{t('save')}</Button>
      {/if}
    {/snippet}
  </ListItem>
  <ListItem title={source ? new URL(source.origin).hostname : t('cookieSaveNoPage')} />
</List>

{#if state.cookieSaveMessage}
  <Block strong inset>
    <span class:error-message={state.cookieSaveError}>{state.cookieSaveMessage}</span>
  </Block>
{/if}
