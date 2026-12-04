<script>
  import { Block } from 'framework7-svelte';
  import { t } from '../shared/i18n.js';

  export let conversion;
  export let disabled;
  export let onEdit;
  export let onBack;

  const labels = {
    video: 'conversionVideo', audio: 'conversionAudio',
    container: 'conversionContainer', subtitle: 'conversionSubtitle',
  };
  const formatLabels = {
    h264: 'H.264', hevc: 'HEVC', av1: 'AV1', aac: 'AAC', opus: 'Opus', flac: 'FLAC',
    mp4: 'MP4', mkv: 'MKV', mov: 'MOV',
  };
  function choiceLabel(value) {
    if (value === 'auto' || value === 'preserve') return t('conversionOriginal');
    if (value === 'embed') return t('conversionEmbed');
    if (value === 'burn') return t('conversionBurn');
    return formatLabels[value] ?? value;
  }
</script>

<Block inset class="tool-settings shared-settings-group">
  <div class="conversion-header">
    <button type="button" class="button" onclick={onBack}>{t('back')}</button>
    <h2>{t('advancedDownloadConversion')}</h2>
  </div>
  <div class="conversion-form">
    {#each conversion.rows as row (row.field)}
      <span id={'conversion-' + row.field}>{t(labels[row.field])}</span>
      <div class="conversion-choices" role="group" aria-labelledby={'conversion-' + row.field}>
        {#each row.choices as option (option.choice.value)}
          <button type="button" class="button" class:button-active={option.selected}
            class:incompatible={!option.compatible && !option.selected}
            aria-pressed={option.selected} {disabled}
            onclick={() => onEdit({ conversionChoice: option.request })}>
            {choiceLabel(option.choice.value)}
          </button>
        {/each}
      </div>
    {/each}
  </div>
</Block>

<style>
  .conversion-header { display: flex; align-items: center; gap: var(--ui-space); border-block-end: 1px solid var(--egui-border); padding-block-end: var(--ui-space); }
  h2 { margin: 0; font: inherit; }
  .conversion-header .button, .conversion-choices .button { inline-size: auto; }
  .conversion-form { display: grid; grid-template-columns: minmax(0, auto) minmax(0, 1fr); align-items: start; gap: var(--ui-space); }
  .conversion-form > span { min-block-size: var(--egui-control-height); align-content: center; justify-self: end; text-align: end; color: var(--egui-text-muted); }
  .conversion-choices { display: flex; flex-wrap: wrap; gap: var(--ui-space); }
  .conversion-choices .incompatible:not(.button-active) { --control-bg: var(--egui-extreme); }
</style>
