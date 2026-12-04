<script>
  import SourcePreview from './SourcePreview.svelte';
  import ActionIcon from './ActionIcon.svelte';
  import VideoQueueFields from './VideoQueueFields.svelte';
  import GalleryQueueFields from './GalleryQueueFields.svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { galleryItemLocked, galleryItemTaskState, galleryOutputRecord, itemOutputRecord, itemTaskState, itemTitleState, videoItemViewModel, videoItemLocked } from '../popup-view-model.js';
  import { popupResultSelected } from '../popup-result-list.js';
  import { durationLabel } from '../../shared/format-display.js';
  import { t } from '../../shared/i18n.js';
  export let result;
  export let state;
  export let count;
  $: item = result.item;
  $: gallery = result.backend === 'g';
  $: locked = gallery ? galleryItemLocked(state, result) : videoItemLocked(state, result.index);
  $: galleryOutput = gallery ? galleryOutputRecord(state, result.key, mode) : null;
  $: task = gallery ? galleryItemTaskState(state, result, galleryOutput) : itemTaskState(state, result.index, result.key);
  $: video = gallery ? null : videoItemViewModel(state, result.index);
  $: titleState = itemTitleState(task);
  $: outputRecord = gallery ? null : itemOutputRecord(state, result.index);
  $: stopping = task?.state === 'stopping';
  $: canStop = task?.state === 'running' || stopping;
  $: showItemAction = canStop || count > 1;
  $: actionLabel = stopping ? t('stopping') : canStop ? t('stop') : t('removeQueueItem');
  $: actionTask = task?.transport === 'browser' ? state.browserDownloadTask : state.currentTask;
  $: actionDisabled = state.busy || state.analysisRunning || stopping
    || (task?.state === 'queued' && actionTask.state !== 'running');
  $: selected = popupResultSelected(state, result, count);
  $: mode = gallery ? controller.galleryModeForGroup(item, state) : '';
  $: title = gallery ? item.canonicalTitle || [state.sourceSiteName, item.creator && `@${item.creator.replace(/^@/, '')}`].filter(Boolean).join(' · ') || item.title : item.title || item.url;
  $: date = String(item.date || '').replace('T', ' ').replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, '');
  function select(event) {
    if (gallery) controller.toggleGalleryGroup(result.index, event.currentTarget.checked);
    else controller.toggleSelection(result.index, event.currentTarget.checked);
  }
</script>

{#snippet titleText(withSiteIcon)}
  <span class="result-title" class:has-site-icon={withSiteIcon && Boolean(state.sourceSiteIconUrl)} class:queue-title-pending={titleState === 'pending'} class:queue-title-completed={titleState === 'completed'} class:queue-title-failed={titleState === 'failed'} class:queue-title-ready={titleState === 'ready'}>
    {#if withSiteIcon && state.sourceSiteIconUrl}
      <span class="result-title-icon"><img class="site-icon" src={state.sourceSiteIconUrl} alt="" /></span>
    {/if}
    <span class="result-title-text" title={task?.label ? `${title} · ${task.label}` : title}>{title}</span>
  </span>
{/snippet}

<article class="result-card" class:video-queue-item={!gallery} aria-label={`${gallery ? 'gallery-dl' : 'yt-dlp'} · ${title}`}>
  <div class="result-cover">
    <div class="result-preview">
    <SourcePreview sources={[item.thumbnail].filter(Boolean)} siteIcon={state.sourceSiteIconUrl} />
    {#if count > 1}
      <label class="result-select-toggle">
        <input type="checkbox" aria-label={title} checked={selected} disabled={locked} onchange={select} />
        {#if selected}<ActionIcon name="check" />{/if}
      </label>
    {/if}
    {#if gallery || item.duration}<span class="cover-count">{gallery ? t('galleryMediaCount', { count: item.media.length }) : durationLabel(item.duration)}</span>{/if}
    </div>
    {#if gallery}<span class="backend-label backend-gallery">gallery-dl</span>{/if}
  </div>
  <div class="result-content">
    <div class="queue-title-row" class:with-action={showItemAction}>
      {@render titleText(gallery)}
      {#if showItemAction}
        <button type="button" class="queue-item-action" class:remove={!canStop}
          title={actionLabel} aria-label={actionLabel} disabled={actionDisabled}
          onclick={() => controller.queueItemAction(result.key)}><ActionIcon name={canStop ? 'stop' : 'window-close'} /></button>
      {/if}
    </div>
    {#if gallery}
      {#if date && !task}<span class="result-date">{date}</span>{/if}
      <GalleryQueueFields {item} index={result.index} {state} {task} {mode} {locked} output={galleryOutput} />
      <div class="result-album-actions">
        <button class="result-album-button" disabled={locked} onclick={() => controller.openGalleryAlbum(result.index)}><span>{t('album')}</span><ActionIcon name="external" /></button>
      </div>
    {:else if video}
      {#if task?.state === 'failed'}<div class="result-task queue-error" role="status">{task.label}</div>{/if}
      <VideoQueueFields model={video} index={result.index} {locked} {task} {outputRecord} exportLocked={state.downloadRunning} />
    {/if}
    {#if gallery && task?.state === 'failed'}
      <div class="result-task queue-error" role="status">{task.label}</div>
    {/if}
  </div>
</article>

<style>
  .queue-title-row { display: grid; grid-template-columns: minmax(0, 1fr); gap: 4px; align-items: start; }
  .queue-title-row.with-action { grid-template-columns: minmax(0, 1fr) var(--egui-control-height); }
  .queue-item-action { display: grid; place-items: center; width: var(--egui-control-height); height: var(--egui-control-height); padding: 0; border: 0; border-radius: var(--ui-radius); background: transparent; color: var(--egui-text); --action-icon-size: var(--ui-icon-size); cursor: pointer; }
  .queue-item-action.remove { color: var(--queue-accent-red); }
  .queue-item-action:disabled { opacity: .45; cursor: default; }
  .queue-item-action:hover:not(:disabled) { background: var(--egui-widget-hover); }
  .video-queue-item { container-type: inline-size; }
  .result-content .queue-title-ready { color: var(--queue-accent-blue); }
  .result-content .queue-title-pending { color: var(--egui-text-muted); }
  .result-content .queue-title-completed { color: var(--queue-accent-green); }
  .result-content .queue-title-failed, .queue-error { color: var(--queue-accent-red); }
  @container (max-width: 385px) {
    .video-queue-item .result-cover { --ui-cover-width: 96px; --ui-cover-height: 54px; }
  }
</style>
