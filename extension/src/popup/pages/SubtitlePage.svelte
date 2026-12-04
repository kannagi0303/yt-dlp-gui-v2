<script>
  import { Link, Navbar, Page, f7ready } from 'framework7-svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { videoItemViewModel, videoItemLocked } from '../popup-view-model.js';
  import { popupChoiceItemIdentity } from '../popup-download-choice.js';
  import { selectedSubtitleTrack, subtitleTab, subtitleTrackKey, subtitleSourceKey,
    subtitleSourceLabel, subtitleTargetLabel, subtitleSources, subtitleTargets } from '../subtitle-picker-model.js';
  import { t } from '../../shared/i18n.js';

  export let itemIndex;
  const tabs = [ ['none', 'noSubtitles'], ['original', 'subtitleOriginalTab'], ['automatic', 'subtitleAutomaticTab'] ];
  let draftIdentity = null;
  let draft = null;

  $: index = Number(itemIndex);
  $: state = $controller;
  $: vm = videoItemViewModel(state, index);
  $: tracks = vm?.subtitles || [];
  $: identity = vm ? JSON.stringify([state.sourceTabId, state.sourceUrl,
    state.unifiedAnalysis?.request?.startedAt, index, popupChoiceItemIdentity(vm.item)]) : null;
  $: if (identity !== draftIdentity) {
    draftIdentity = identity;
    const selected = vm && selectedSubtitleTrack(tracks, vm.choice);
    draft = identity ? { tab: subtitleTab(selected), source: selected ? subtitleSourceKey(selected) : '',
      key: subtitleTrackKey(selected) } : null;
  }
  $: sources = draft ? subtitleSources(tracks, draft.tab) : [];
  $: activeSource = sources.some(track => subtitleSourceKey(track) === draft?.source)
    ? draft.source : sources.length ? subtitleSourceKey(sources[0]) : '';
  $: rows = draft?.tab === 'original' ? sources : draft?.tab === 'automatic' ? subtitleTargets(tracks, activeSource) : [];
  $: candidate = rows.find(track => subtitleTrackKey(track) === draft?.key);
  $: canEdit = Boolean(vm && draft && identity === draftIdentity && !videoItemLocked(state, index));
  $: canConfirm = canEdit && (draft?.tab === 'none' || Boolean(candidate));

  function selectTab(tab) {
    if (!canEdit || tab === draft.tab) return;
    draft = { tab, source: '', key: '' };
  }
  function selectSource(track) {
    if (!canEdit || subtitleSourceKey(track) === activeSource) return;
    draft = { ...draft, source: subtitleSourceKey(track), key: '' };
  }
  function selectRow(track) {
    if (!canEdit) return;
    draft = { ...draft, source: subtitleSourceKey(track), key: subtitleTrackKey(track) };
  }
  function confirm(track = candidate) {
    if (!canEdit) return;
    if (draft.tab !== 'none' && (!track || !rows.some(row => subtitleTrackKey(row) === subtitleTrackKey(track)))) return;
    controller.setSubtitle(index, draft.tab === 'none' ? '' : subtitleTrackKey(track));
    f7ready(app => app.views.main?.router.back());
  }
</script>

<Page name="subtitle-picker">
  <Navbar>
    <div class="subtitle-picker-actions" role="group" aria-label={t('subtitles')}>
      <Link href="#" back noLinkClass class="button subtitle-dialog-action">{t('back')}</Link>
      <span class="subtitle-page-title">{t('subtitles')}</span>
      <button type="button" class="button subtitle-dialog-action" disabled={!canConfirm} onclick={() => confirm()}>{t('confirm')}</button>
    </div>
  </Navbar>
  <div class="subtitle-tabs" role="group" aria-label={t('subtitles')}>
    {#each tabs as [tab, label]}
      <button type="button" class="button" class:button-active={draft?.tab === tab}
        aria-pressed={draft?.tab === tab} disabled={!canEdit} onclick={() => selectTab(tab)}>{t(label)}</button>
    {/each}
  </div>
  {#if draft?.tab === 'none'}
    <div class="subtitle-section">{t('subtitleNoneHint')}</div>
  {:else if draft}
    {#if !sources.length}
      <div class="subtitle-section">{t('subtitleEmptyTab')}</div>
    {:else}
      {#if draft.tab === 'automatic'}
        <div class="subtitle-section">
          <div>{t('subtitleSourceLanguage')}</div>
          <div class="subtitle-sources" role="group" aria-label={t('subtitleSourceLanguage')}>
            {#each sources as source}
              <button type="button" class="button" class:button-active={subtitleSourceKey(source) === activeSource}
                aria-pressed={subtitleSourceKey(source) === activeSource} disabled={!canEdit}
                onclick={() => selectSource(source)}>{subtitleSourceLabel(source)}</button>
            {/each}
          </div>
        </div>
        <div class="subtitle-section subtitle-target-section">
          <div>{t('subtitleTranslationTarget')}</div>
          <div class="subtitle-tip">{t('subtitleTranslationTip')}</div>
        </div>
      {:else}
        <div class="subtitle-section">{t('subtitleAvailable')}</div>
      {/if}
      {#if rows.length}
        <div class="subtitle-table" role="group" aria-label={t('subtitles')}>
          <div class="subtitle-table-header">
            <span>{t(draft.tab === 'automatic' ? 'subtitleTarget' : 'language')}</span>
            <span>{t('subtitleFormat')}</span>
          </div>
          {#each rows as track (subtitleTrackKey(track))}
            {@const selected = subtitleTrackKey(track) === draft.key}
            <button type="button" class="subtitle-table-row" class:selected aria-pressed={selected} disabled={!canEdit}
              onclick={() => selectRow(track)} ondblclick={() => confirm(track)}>
              <span>{draft.tab === 'automatic' ? subtitleTargetLabel(track) : subtitleSourceLabel(track)}</span>
              <span>{track.ext || '—'}</span>
            </button>
          {/each}
        </div>
      {:else}
        <div class="subtitle-section">{t('subtitleEmptySource')}</div>
      {/if}
    {/if}
  {/if}
</Page>

<style>
  .subtitle-picker-actions {
    display: flex; align-items: center; justify-content: space-between; flex-wrap: nowrap;
    gap: var(--ui-space); box-sizing: border-box; width: 100%; padding-inline: var(--ui-space);
  }
  .subtitle-page-title { flex: 1; text-align: center; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .subtitle-tabs { display: flex; justify-content: center; flex-wrap: wrap; gap: 4px; min-width: 0; padding: var(--ui-space); }
  .subtitle-picker-actions :global(.button), .subtitle-tabs .button, .subtitle-sources .button { width: auto; flex: 0 0 auto; height: var(--egui-control-height); }
  .subtitle-tabs .button:not(.button-active), .subtitle-sources .button:not(.button-active) { --control-bg: transparent; }
  .subtitle-tabs .button:hover:not(.button-active), .subtitle-sources .button:hover:not(.button-active) { --control-bg: var(--egui-button-hover-bg); }
  .subtitle-section { display: grid; gap: var(--ui-space); padding: var(--ui-space); overflow-wrap: anywhere; }
  .subtitle-target-section { border-top: 1px solid var(--egui-border); }
  .subtitle-tip { color: var(--egui-text-muted); }
  .subtitle-sources { display: flex; flex-wrap: wrap; gap: 4px; }
  .subtitle-sources .button { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  .subtitle-table-header, .subtitle-table-row {
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(64px, auto); align-items: center;
    gap: var(--ui-space); min-height: var(--ui-control-height); box-sizing: border-box;
    width: 100%; padding: 2px var(--ui-space); border: 0; border-bottom: 1px solid var(--egui-border);
  }
  .subtitle-table-header { text-align: center; color: var(--egui-text-muted); }
  .subtitle-table-row { background: transparent; border-radius: 0; font: inherit; color: inherit; text-align: start; }
  .subtitle-table-row > span { min-width: 0; overflow-wrap: anywhere; }
  .subtitle-table-row > span:last-child { text-align: center; }
  .subtitle-table-row:nth-child(odd):not(.selected) { background: color-mix(in srgb, var(--egui-widget) 25%, transparent); }
  .subtitle-table-row:hover:not(:disabled):not(.selected) { background: var(--egui-widget-hover); }
  .subtitle-table-row.selected { background: var(--egui-selection); color: var(--egui-selection-text); }
  .subtitle-table-row:disabled { opacity: .5; cursor: default; }
</style>
