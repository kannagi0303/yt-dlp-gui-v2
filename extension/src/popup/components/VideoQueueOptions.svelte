<script>
  import { popupController as controller } from '../popup-runtime.js';
  import { t } from '../../shared/i18n.js';
  import { protocolSupports } from '../../shared/native-protocol.js';

  export let model;
  export let index;

  $: thumbnail = protocolSupports(model.host, 'postprocess.thumbnail-mode.v1');
  $: subtitles = Boolean(model.choice.subtitleLanguage)
    && protocolSupports(model.host, 'postprocess.subtitle-mode.v1');
  $: chapters = model.item.chapterCount > 0 || model.hasChapters;
  $: embedChapters = protocolSupports(model.host, 'postprocess.chapter-mode.v1');

  function setOption(key, value) {
    if (key === 'subtitleMode' && value === 'off') controller.setSubtitle(index, '');
    else controller.setChoice(index, { [key]: value });
  }
</script>

{#snippet postProcess(key, label, prefix, allowEmbed)}
  <label class="option">
    <span>{t(label)}</span>
    <select class="shared-select-field" value={model.choice[key]}
      onchange={event => setOption(key, event.currentTarget.value)}>
      <option value="off">{t(`${prefix}Off`)}</option>
      <option value="download">{t(`${prefix}Download`)}</option>
      {#if allowEmbed}<option value="embed">{t(`${prefix}Embed`)}</option>{/if}
    </select>
  </label>
{/snippet}

{#if model.contentKinds.length > 1 || thumbnail || subtitles || chapters}
  <details class="queue-options">
    <summary>{t('settings')}</summary>
    <div class="options">
      {#if model.contentKinds.length > 1}
        <div class="content-mode">
          <button type="button" class="button" class:button-active={model.choice.contentKind === 'video'}
            aria-pressed={model.choice.contentKind === 'video'}
            onclick={() => setOption('contentKind', 'video')}>{t('video')}</button>
          <button type="button" class="button" class:button-active={model.choice.contentKind === 'audio'}
            aria-pressed={model.choice.contentKind === 'audio'}
            onclick={() => setOption('contentKind', 'audio')}>{t('audioOnly')}</button>
        </div>
      {/if}
      {#if thumbnail}{@render postProcess('thumbnailMode', 'thumbnailMode', 'thumbnail', true)}{/if}
      {#if subtitles}{@render postProcess('subtitleMode', 'subtitleMode', 'subtitle', true)}{/if}
      {#if chapters}{@render postProcess('chapterMode', 'chapterMode', 'chapter', embedChapters)}{/if}
    </div>
  </details>
{/if}

<style>
  .queue-options { margin-block-start: 4px; }
  summary { width: fit-content; color: var(--egui-text-muted); cursor: pointer; }
  summary:focus-visible { outline: 1px solid var(--egui-link); }
  .options {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 4px;
    margin-block-start: 4px;
  }
  .content-mode { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 4px; }
  .content-mode .button { inline-size: auto; }
  .option { display: contents; }
  .option > span { color: var(--egui-text-muted); }
  .option select { min-inline-size: 0; }
</style>
