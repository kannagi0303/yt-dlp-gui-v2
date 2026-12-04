<script>
  import { Link } from 'framework7-svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { audioFormatSelectorVisible, outputFormatsForChoice, subtitleChoices } from '../../shared/media-download-options.js';
  import { audioFormatsForChoice, resolvePopupDownloadChoice } from '../popup-download-choice.js';
  import { formatSummary } from '../../shared/format-display.js';
  import { t } from '../../shared/i18n.js';

  export let item;
  export let index;
  export let saved;
  export let analysis;
  export let locked;

  $: choice = resolvePopupDownloadChoice(item, saved, analysis);
  $: video = item.formats?.find(format => format.id === choice.videoFormatId);
  $: audio = item.formats?.find(format => format.id === choice.audioFormatId);
  $: audioFormats = audioFormatsForChoice(item, choice.contentKind);
  $: showAudio = choice.contentKind === 'audio' || audioFormatSelectorVisible(choice.contentKind, audioFormats, video);
  $: subtitles = subtitleChoices(item);
  $: outputs = outputFormatsForChoice(item, choice);
  $: formatRows = [
    ...(choice.contentKind === 'video' ? [{ kind: 'video', label: t('summaryVideo'), format: video }] : []),
    ...(showAudio ? [{ kind: 'audio', label: t('summaryAudio'), format: audio }] : []),
  ];
</script>

{#if !choice.contentKind}
  <div class="result-task">{t('noFormats')}</div>
{:else}
<div class="result-fields">
  {#each formatRows as row (row.kind)}
    {@const summary = formatSummary(row.format, row.kind === 'audio')}
    <span class="queue-label">{row.label}</span>
    <Link href={`/item/${index}/format/${row.kind}/`} class="result-field queue-format"
      disabled={locked ? true : undefined} tabindex={locked ? -1 : undefined} title={summary}
      aria-label={`${row.label} · ${summary}`}>
      <span class="field-value">{summary}</span>
    </Link>
  {/each}

  {#if choice.contentKind === 'video' && subtitles.length}
    <label class="queue-label" for={`queue-subtitle-${index}`}>{t('subtitles')}</label>
    <select id={`queue-subtitle-${index}`} class="shared-select-field" value={choice.subtitleLanguage} disabled={locked}
      onchange={event => controller.setSubtitle(index, event.currentTarget.value)}>
      <option value="">{t('noSubtitles')}</option>
      {#each subtitles as subtitle}
        <option value={subtitle.language}>{subtitle.label || subtitle.language}{subtitle.automatic ? ` · ${t('automatic')}` : ''}</option>
      {/each}
    </select>
  {/if}

  <label class="queue-label" for={`queue-file-${index}`}>{t('fileName')}</label>
  <div class="queue-file">
    <input id={`queue-file-${index}`} type="text" class="shared-text-field" maxlength="200" spellcheck="false"
      value={choice.fileName} placeholder={item.title || ''} disabled={locked}
      oninput={event => controller.setChoice(index, { fileName: event.currentTarget.value })} />
    <select class="shared-select-field" aria-label={t('output')} value={choice.outputFormat} disabled={locked}
      onchange={event => controller.setChoice(index, { outputFormat: event.currentTarget.value })}>
      {#each outputs as output (output)}<option value={output}>.{output}</option>{/each}
    </select>
  </div>
</div>
{/if}

<style>
  .result-fields { grid-template-columns: auto minmax(0, 1fr); }
  .queue-label { color: var(--egui-text-muted); font-size: var(--ui-font-size); }
  .result-fields :global(.queue-format) {
    display: flex;
    align-items: center;
    gap: var(--egui-control-inset);
    height: var(--egui-control-height);
    padding: var(--egui-control-padding);
    color: var(--egui-text);
    line-height: 1;
  }
  .result-fields :global(.queue-format)::after {
    content: '';
    flex: none;
    inline-size: var(--egui-combo-arrow-width);
    block-size: var(--egui-combo-arrow-height);
    background: currentColor;
    clip-path: polygon(0 0, 100% 0, 50% 100%);
  }
  .result-fields :global(.queue-format.disabled) { opacity: .5; }
  .queue-file { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px; min-width: 0; }
  .queue-file input, select { min-width: 0; width: 100%; }
</style>
