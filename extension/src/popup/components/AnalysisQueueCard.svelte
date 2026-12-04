<script>
  import { Preloader } from 'framework7-svelte';
  import SourcePreview from './SourcePreview.svelte';
  import { t } from '../../shared/i18n.js';

  export let state;

  $: snapshot = state.sourcePageSnapshot;
  $: title = snapshot?.title || state.sourcePageTitle || state.sourceSiteName;
</script>

<article class="result-card analysis-queue-item">
  <SourcePreview sources={snapshot?.thumbnailCandidates?.length ? snapshot.thumbnailCandidates : [snapshot?.thumbnailUrl]}
    siteIcon={state.sourceSiteIconUrl} />
  <div class="result-content">
    <div class="pending-title" role="status" aria-label={t('analyzingPage')}>
      <Preloader />
      <span>{title}</span>
    </div>
  </div>
</article>

<style>
  .pending-title {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 4px;
    overflow-wrap: anywhere;
    font-size: 14px;
    line-height: 1.4;
  }
  .pending-title :global(.preloader) { width: var(--ui-icon-size); height: var(--ui-icon-size); }
  @media (max-width: 420px) {
    .analysis-queue-item { --ui-cover-width: 96px; --ui-cover-height: 54px; }
  }
</style>
