<script>
  import { onMount } from 'svelte';
  import { Block, Navbar, Page, Segmented } from 'framework7-svelte';
  import { t } from '../shared/i18n.js';
  import ExtensionSettings from './ExtensionSettings.svelte';
  import SharedSettings from './SharedSettings.svelte';

  let section = 'extension';
  let sharedOpened = false;

  onMount(() => {
    document.title = `${t('settings')} · yt-dlp-gui`;
  });

  function openSharedSettings() {
    section = 'shared';
    sharedOpened = true;
  }
</script>

<Page name="settings" class="options-page">
  <Navbar title={t('settings')} />

  <div class="options-content">
    <Block inset>
      <Segmented strong>
        <button type="button" class="button" class:button-active={section === 'extension'} aria-pressed={section === 'extension'}
          onclick={() => section = 'extension'}>{t('extensionOptionsTab')}</button>
        <button type="button" class="button" class:button-active={section === 'shared'} aria-pressed={section === 'shared'}
          onclick={openSharedSettings}>{t('sharedOptionsTab')}</button>
      </Segmented>
    </Block>
    {#if sharedOpened}
      <div hidden={section !== 'shared'}><SharedSettings /></div>
    {/if}
    <div hidden={section !== 'extension'}><ExtensionSettings /></div>
  </div>
</Page>
