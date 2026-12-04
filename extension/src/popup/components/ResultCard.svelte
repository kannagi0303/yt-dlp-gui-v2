<script>
  import { Link } from 'framework7-svelte';
  import SourcePreview from './SourcePreview.svelte';
  import ActionIcon from './ActionIcon.svelte';
  import VideoQueueFields from './VideoQueueFields.svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { itemTaskState, itemSettingsSummary } from '../popup-view-model.js';
  import { popupResultSelected } from '../popup-result-list.js';
  import { durationLabel } from '../../shared/format-display.js';
  import { t } from '../../shared/i18n.js';
  import { galleryDownloadModeLabelKey } from '../../shared/gallery-download-mode.js';
  import { rangeForTimeline, timelineRangeSummary } from '../../shared/gallery-timeline-range.js';
  export let result;
  export let state;
  export let count;
  $: item = result.item;
  $: gallery = result.backend === 'g';
  $: locked = state.busy || state.analysisRunning || state.downloadRunning;
  $: task = itemTaskState(state, result.index, result.key);
  $: settings = gallery ? [] : itemSettingsSummary(state, result.index, controller.storedDownloadChoice);
  $: selected = popupResultSelected(state, result, count);
  $: route = gallery ? `/gallery/${result.index}/` : `/item/${result.index}/`;
  $: mode = gallery ? controller.galleryModeForGroup(item, state) : '';
  $: modeLabel = gallery ? t(galleryDownloadModeLabelKey(mode)) : '';
  $: title = gallery ? item.canonicalTitle || [state.sourceSiteName, item.creator && `@${item.creator.replace(/^@/, '')}`].filter(Boolean).join(' · ') || item.title : item.title || item.url;
  $: date = String(item.date || '').replace('T', ' ').replace(/:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)?$/, '');
  function select(event) {
    if (gallery) controller.toggleGalleryGroup(result.index, event.currentTarget.checked);
    else controller.toggleSelection(result.index, event.currentTarget.checked);
  }
  function prepare() { if (!gallery) controller.prepareDetail(result.index); }
</script>

{#snippet titleText(withSiteIcon)}
  <span class="result-title" class:has-site-icon={withSiteIcon && Boolean(state.sourceSiteIconUrl)}>
    {#if withSiteIcon && state.sourceSiteIconUrl}
      <span class="result-title-icon"><img class="site-icon" src={state.sourceSiteIconUrl} alt="" /></span>
    {/if}
    <span class="result-title-text">{title}</span>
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
    {#if task?.state === 'completed'}<span class="cover-status" aria-label={t('completed')}>✓</span>{/if}
    {#if gallery || item.duration}<span class="cover-count">{gallery ? t('galleryMediaCount', { count: item.media.length }) : durationLabel(item.duration)}</span>{/if}
    </div>
    {#if gallery}<span class="backend-label backend-gallery">gallery-dl</span>{/if}
  </div>
  <div class="result-content">
    {#if gallery}
      <Link href={route} class="result-summary" disabled={locked ? true : undefined} tabindex={locked ? -1 : undefined} aria-label={`${t('downloadContent')} · ${title}`}>
        {@render titleText(true)}
        <div class="result-summary-details">
        <span class="result-date">{date}</span><span class="result-format-summary">{modeLabel}</span>
        {#if item.sourceScope === 'timeline'}<span class="result-format-summary">{timelineRangeSummary(rangeForTimeline(item, state))}</span>{/if}
        </div>
      </Link>
      <div class="result-album-actions">
        <button class="result-album-button" disabled={locked} onclick={() => controller.openGalleryAlbum(result.index)}><span>{t('album')}</span><ActionIcon name="external" /></button>
      </div>
    {:else}
      <Link href={route} class="queue-title-link" disabled={locked ? true : undefined} tabindex={locked ? -1 : undefined}
        onClick={prepare} aria-label={`${t('downloadContent')} · ${title}`}>{@render titleText(false)}</Link>
      <VideoQueueFields {item} index={result.index} saved={state.choices[result.index] || {}} {locked} />
    {/if}
    {#if settings.length}
      <dl class="result-options">
        {#each settings as setting}<div><dt>{setting.label}</dt><dd>{setting.value}</dd></div>{/each}
      </dl>
    {/if}
    {#if task && task.state !== 'completed'}
      <div class="result-task" role="status">{gallery && task.state === 'running' ? t('downloading') : task.label}</div>
      {#if !gallery}<progress max="100" value={task.percent} aria-label={task.label}></progress>{/if}
    {/if}
  </div>
</article>

<style>
  .video-queue-item { container-type: inline-size; }
  .video-queue-item :global(.queue-title-link) { align-self: flex-start; min-width: 0; max-width: 100%; }
  @container (max-width: 385px) {
    .video-queue-item .result-cover { --ui-cover-width: 96px; --ui-cover-height: 54px; }
  }
</style>
