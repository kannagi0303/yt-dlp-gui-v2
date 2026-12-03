<script>
  import { onMount } from 'svelte';
  import { Block, Navbar, Page, Segmented } from 'framework7-svelte';
  import { t } from '../shared/i18n.js';
  import ExtensionSettings from './ExtensionSettings.svelte';
  import SharedSettings from './SharedSettings.svelte';

  let section = location.hash === '#about' ? 'about' : 'extension';
  let sharedOpened = section !== 'extension';
  const tabs = [
    ['extension', 'extensionOptionsTab'],
    ['advanced', 'advancedOptionsTab'],
    ['options', 'generalOptionsTab'],
    ['about', 'aboutOptionsTab'],
  ];

  onMount(() => {
    document.title = `${t('settings')} · yt-dlp-gui`;
  });

  function openSection(next) {
    section = next;
    if (next !== 'extension') sharedOpened = true;
  }
</script>

<Page name="settings" class="options-page">
  <Navbar title={t('settings')} />

  <div class="options-content">
    <Block inset>
      <Segmented strong>
        {#each tabs as [id, label]}
          <button type="button" class="button" class:button-active={section === id} aria-pressed={section === id}
            onclick={() => openSection(id)}>{t(label)}</button>
        {/each}
      </Segmented>
    </Block>
    {#if sharedOpened}
      <div hidden={section === 'extension'}><SharedSettings {section} /></div>
    {/if}
    <div hidden={section !== 'extension'}><ExtensionSettings /></div>
  </div>
</Page>
