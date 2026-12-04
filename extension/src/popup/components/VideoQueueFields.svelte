<script>
  import QueueOutputAction from './QueueOutputAction.svelte';
  import ActionIcon from './ActionIcon.svelte';
  import { trackExportSelection } from '../popup-track-export.js';
  import { Link } from 'framework7-svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { itemAvProgress, itemSubtitleProgress, itemFileNameProgress } from '../popup-view-model.js';
  import { selectedSubtitleTrack, subtitleSummary as summaryForSubtitle } from '../subtitle-picker-model.js';
  import { formatSummary } from '../../shared/format-display.js';
  import { t } from '../../shared/i18n.js';

  export let model;
  export let index;
  export let locked;
  export let task;
  export let outputRecord = null;
  export let exportLocked = false;

  $: ({ item, choice, selectedVideo, selectedAudio, audioFormats, subtitles, outputs } = model);
  $: muxed = choice.contentKind === 'video' && selectedVideo?.kind === 'muxed';
  $: showAudio = choice.contentKind === 'audio' || audioFormats.length > 0;
  $: progress = itemAvProgress(task, muxed);
  $: subtitleProgress = itemSubtitleProgress(task);
  $: fileNameProgress = itemFileNameProgress(task);
  $: fileNameSummary = choice.fileName || item.title || '';
  $: selectedSubtitle = selectedSubtitleTrack(subtitles, choice);
  $: subtitleSummary = summaryForSubtitle(selectedSubtitle);
  $: formatRows = [
    ...(choice.contentKind === 'video' ? [{ kind: 'video', label: t('summaryVideo'), format: selectedVideo }] : []),
    ...(showAudio ? [{ kind: 'audio', label: t('summaryAudio'), format: muxed ? selectedVideo : selectedAudio }] : []),
  ];
</script>

{#if !choice.contentKind}
  <div class="result-task">{t('noFormats')}</div>
{:else}
<div class="result-fields">
  {#each formatRows as row (row.kind)}
    {@const summary = row.kind === 'audio' && muxed ? t('audioFromVideo') : formatSummary(row.format, row.kind === 'audio')}
    {@const percent = progress[row.kind]}
    <span class="queue-label">{row.label}</span>
    {#if progress.visible}
      <div class="result-field queue-progress"
        style:--queue-progress={`${percent}%`}
        role="progressbar" aria-label={`${row.label} · ${summary}`}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} title={summary}>
        <span class="field-value">{summary}</span>
        <span class="queue-progress-inverted" aria-hidden="true"><span class="field-value">{summary}</span></span>
      </div>
    {:else if row.kind === 'audio' && muxed}
      <span class="result-field muxed-audio" aria-disabled="true" title={summary}>{summary}</span>
    {:else}
      <Link href={`/item/${index}/format/${row.kind}/`} class="result-field queue-format"
        disabled={locked ? true : undefined} tabindex={locked ? -1 : undefined} title={summary}
        aria-label={`${row.label} · ${summary}`}>
        <span class="field-value">{summary}</span>
      </Link>
    {/if}
    <button type="button" class="queue-export" title={`${t('download')} · ${row.label}`} aria-label={`${t('download')} · ${row.label}`}
      disabled={locked || exportLocked || !trackExportSelection(item, choice, row.kind)} onclick={() => controller.exportTrack(index, row.kind)}><ActionIcon name="download" /></button>
  {/each}

  {#if choice.contentKind === 'video' && subtitles.length}
    <span class="queue-label">{t('subtitles')}</span>
    {#if subtitleProgress.visible}
      <div id={`queue-subtitle-${index}`} class="result-field queue-progress"
        style:--queue-progress={`${subtitleProgress.percent}%`}
        role="progressbar" aria-label={`${t('subtitles')} · ${subtitleSummary}`}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={subtitleProgress.percent} title={subtitleSummary}>
        <span class="field-value">{subtitleSummary}</span>
        <span class="queue-progress-inverted" aria-hidden="true"><span class="field-value">{subtitleSummary}</span></span>
      </div>
    {:else}
    <Link href={`/item/${index}/subtitle/`} class="result-field queue-format"
      disabled={locked ? true : undefined} tabindex={locked ? -1 : undefined} title={subtitleSummary}
      aria-label={`${t('subtitles')} · ${subtitleSummary}`}>
      <span class="field-value">{subtitleSummary}</span>
    </Link>
    {/if}
    <button type="button" class="queue-export" title={`${t('download')} · ${t('subtitles')}`} aria-label={`${t('download')} · ${t('subtitles')}`}
      disabled={locked || exportLocked || !selectedSubtitle} onclick={() => controller.exportTrack(index, 'subtitle')}><ActionIcon name="download" /></button>
  {/if}

  {#if model.showRange}
    <span class="queue-label">{t('downloadRange')}</span>
    <Link href={`/item/${index}/range/`} class="result-field queue-format queue-range"
      disabled={locked ? true : undefined} tabindex={locked ? -1 : undefined} title={model.rangeSummary}
      aria-label={`${t('downloadRange')} · ${model.rangeSummary}`}>
      <span class="field-value">{model.rangeSummary}</span>
    </Link>
  {/if}

  <label class="queue-label" for={`queue-file-${index}`}>{t('fileName')}</label>
  <div class="queue-file">
    {#if locked && fileNameProgress.visible}
    <div id={`queue-file-${index}`} class="result-field queue-progress queue-file-display"
      style:--queue-progress={`${fileNameProgress.percent}%`}
      role="progressbar" aria-label={`${t('fileName')} · ${fileNameSummary}`}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={fileNameProgress.percent} title={fileNameSummary}>
      <span class="field-value">{fileNameSummary}</span>
      <span class="queue-progress-inverted" aria-hidden="true"><span class="field-value">{fileNameSummary}</span></span>
    </div>
    {:else if locked}
    <span id={`queue-file-${index}`} class="result-field queue-file-display" title={fileNameSummary}><span class="field-value">{fileNameSummary}</span></span>
    {:else}
    <input id={`queue-file-${index}`} type="text" class="shared-text-field" maxlength="200" spellcheck="false"
      value={choice.fileName} placeholder={item.title || ''} disabled={locked}
      oninput={event => controller.setChoice(index, { fileName: event.currentTarget.value })} />
    {/if}
    <select class="shared-select-field" aria-label={t('output')} value={choice.outputFormat} disabled={locked}
      onchange={event => controller.setChoice(index, { outputFormat: event.currentTarget.value })}>
      {#each outputs as output (output)}<option value={output}>.{output}</option>{/each}
    </select>
  </div>
  <QueueOutputAction {index} record={outputRecord} {locked} />
</div>
{/if}

<style>
  .result-fields { grid-template-columns: auto minmax(0, 1fr) var(--egui-control-height); }
  .queue-file { grid-column: 2; }
  .result-fields :global(.queue-range) { grid-column: 2 / -1; }
  .queue-file-display { height: var(--egui-control-height); display: flex; align-items: center; padding: var(--egui-control-padding); min-width: 0; }
  .queue-export { display: grid; place-items: center; width: var(--egui-control-height); height: var(--egui-control-height); padding: 0; border: 0; border-radius: var(--ui-radius); background: transparent; color: var(--egui-text); --action-icon-size: var(--ui-icon-size); cursor: pointer; }
  .queue-export:disabled { opacity: .45; cursor: default; }
  .queue-export:hover:not(:disabled) { background: var(--egui-widget-hover); }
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
  .muxed-audio { height: var(--egui-control-height); line-height: 1; opacity: .5; }
  .queue-progress {
    display: flex;
    align-items: center;
    height: var(--egui-control-height);
    padding: var(--egui-control-padding);
    line-height: 1;
    background: linear-gradient(to right, rgb(90 168 108) var(--queue-progress), var(--egui-window) var(--queue-progress));
  }
  /* Match egui: paint the same text twice, clip the inverted layer at the fill edge. */
  .queue-progress { position: relative; }
  .queue-progress-inverted {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    padding: var(--egui-control-padding);
    color: rgb(15 28 18);
    clip-path: inset(0 calc(100% - var(--queue-progress)) 0 0);
    pointer-events: none;
  }
  .queue-file { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px; min-width: 0; }
  .queue-file input, select { min-width: 0; width: 100%; }
</style>
