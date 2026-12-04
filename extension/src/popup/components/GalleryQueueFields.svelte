<script>
  import { Link } from 'framework7-svelte';
  import ActionIcon from './ActionIcon.svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { galleryItemViewModel } from '../gallery-item-view-model.js';
  import { t } from '../../shared/i18n.js';
  export let item;
  export let index;
  export let state;
  export let task;
  export let mode;
  export let locked;
  export let output;
  $: model = galleryItemViewModel(item, state, task, mode, output);
  $: running = task?.state === 'running' || task?.state === 'stopping';
</script>
<div class="result-fields gallery-fields">
  <span class="gallery-label">{t(model.timeline ? 'downloadRange' : 'galleryQueueStatus')}</span>
  {#if model.timeline && !locked}
    <Link class="result-field gallery-summary" href={`/gallery/${index}/range/`} title={task ? `${model.status} · ${model.range}` : model.range}>
      <span class="field-value">{task ? `${model.status} · ${model.range}` : model.range}</span><span class="gallery-counter">{model.counter}</span>
    </Link>
  {:else}
    <div class="result-field gallery-summary" title={task ? model.status : model.range || model.status}>
      <span class="field-value">{task ? model.status : model.range || model.status}</span><span class="gallery-counter">{model.counter}</span>
    </div>
  {/if}
  {#if running}<span aria-hidden="true"></span>
  {:else}<button type="button" class="gallery-action" disabled={!model.canDownload} title={t('download')} aria-label={t('download')} onclick={() => controller.downloadGalleryItem(index)}><ActionIcon name="download" /></button>{/if}
  <span class="gallery-label">{t('galleryQueueFolder')}</span>
  <div class="result-field gallery-summary" title={model.folder}><span class="field-value">{model.folder}</span></div>
  <button type="button" class="gallery-action" disabled={!output || locked} title={t('outputOpenFolder')} aria-label={t('outputOpenFolder')} onclick={() => controller.galleryOutputAction(index, output)}><ActionIcon name="arrow-right" /></button>
  <span class="gallery-label">{t('galleryDownloadMode')}</span>
  <Link class="result-field gallery-summary gallery-mode" href={`/gallery/${index}/format/`} disabled={locked ? true : undefined} tabindex={locked ? -1 : undefined} title={model.modeLabel}><span class="field-value">{model.modeLabel}</span></Link>
</div>
<style>
  .gallery-fields { grid-template-columns: auto minmax(0,1fr) var(--egui-control-height); }
  .gallery-label { color: var(--egui-text-muted); font-size: var(--ui-font-size); }
  .gallery-fields :global(.gallery-summary) { display: flex; align-items: center; gap: 4px; min-width: 0; padding: var(--egui-control-padding); }
  .gallery-counter { flex: none; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .gallery-fields :global(.gallery-mode) { grid-column: 2 / -1; }
  .gallery-action { display: grid; place-items: center; width: var(--egui-control-height); height: var(--egui-control-height); padding: 0; border: 0; border-radius: var(--ui-radius); background: transparent; color: var(--egui-text); --action-icon-size: var(--ui-icon-size); cursor: pointer; }
  .gallery-action:disabled { opacity: .45; cursor: default; }
  .gallery-action:hover:not(:disabled) { background: var(--egui-widget-hover); }
</style>
