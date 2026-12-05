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
</script>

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
