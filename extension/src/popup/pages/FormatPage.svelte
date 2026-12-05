<script>
  import { onMount } from 'svelte';
  import { Block, Link, Navbar, Page, f7ready } from 'framework7-svelte';
  import FormatFilters from '../components/FormatFilters.svelte';
  import ActionIcon from '../components/ActionIcon.svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { videoItemViewModel, videoItemLocked } from '../popup-view-model.js';
  import { popupChoiceItemIdentity } from '../popup-download-choice.js';
  import { pickerOrderedFormats, pickerFilesize, pickerTableCells } from '../format-picker-display.js';
  import { changeFormatFilter, formatFilterFields, pendingPickerFormat, pickerDraftFromFormat } from '../format-picker-filters.js';
  import { t } from '../../shared/i18n.js';

  export let itemIndex;
  export let formatKind;
  const viewModeKey = 'formatPickerViewMode';
  let viewMode = 'filter';
  let viewModeChanged = false;
  let draftIdentity = null;
  let draft = null;

  onMount(() => {
    chrome.storage.local.get(viewModeKey).then(saved => {
      if (!viewModeChanged && saved[viewModeKey] === 'table') viewMode = 'table';
    }).catch(console.warn);
  });

  $: index = Number(itemIndex);
  $: audio = formatKind === 'audio';
  $: keys = formatFilterFields[audio ? 'audio' : 'video'];
  $: state = $controller;
  $: vm = videoItemViewModel(state, index);
  $: locked = videoItemLocked(state, index);
  $: formats = vm ? pickerOrderedFormats(vm.item, audio ? vm.audioFormats : vm.videoFormats, audio,
    state.analysis?.unknownFilesizeFormatPolicy) : [];
  $: selectedId = vm ? String(audio ? vm.choice.audioFormatId : vm.choice.videoFormatId) : '';
  $: identity = vm ? JSON.stringify([state.sourceTabId, state.sourceUrl,
    state.unifiedAnalysis?.request?.startedAt, index, formatKind, popupChoiceItemIdentity(vm.item)]) : null;
  // New analysis/target resets the draft. Ordinary task/settings snapshots can
  // replace all format objects; the selected ID and filters remain local.
  $: if (identity !== draftIdentity || (!draft && formats.length)) {
    draftIdentity = identity;
    draft = identity && formats.length
      ? pickerDraftFromFormat(formats.find(format => String(format.id) === selectedId), keys) : null;
  }
  $: candidate = pendingPickerFormat(formats, draft, viewMode);
  $: candidateSize = pickerFilesize(candidate);
  $: pageTitle = t(audio ? 'audioFormat' : 'videoFormat');
  $: canEdit = Boolean(vm && draft && identity === draftIdentity && !locked);
  $: canConfirm = canEdit && Boolean(candidate);

  function selectView(mode) {
    if (mode === viewMode || !canEdit) return;
    // Table uses the pending row; returning to Filter rehydrates its full chain.
    if (candidate) draft = pickerDraftFromFormat(candidate, keys);
    viewModeChanged = true;
    viewMode = mode;
    chrome.storage.local.set({ [viewModeKey]: mode }).catch(console.warn);
  }

  function selectFilter(key, value) {
    if (canEdit) draft = changeFormatFilter(formats, keys, draft.filters, key, value);
  }

  function selectRow(format) {
    if (canEdit) draft = pickerDraftFromFormat(format, keys);
  }

  function confirmFormat(format) {
    if (!canEdit || !format || !formats.some(option => String(option.id) === String(format.id))) return;
    controller.setChoice(index, { [audio ? 'audioFormat' : 'videoFormat']: String(format.id) });
    f7ready(app => app.views.main?.router.back());
  }
</script>

<Page name="format-grid">
  <Navbar>
    <div class="format-picker-actions" role="group" aria-label={pageTitle}>
      <Link href="#" back noLinkClass class="button format-dialog-action">{t('back')}</Link>
      {#if formats.length}
        <div class="format-view-modes">
          <button type="button" class="button" class:button-active={viewMode === 'filter'} aria-pressed={viewMode === 'filter'}
            disabled={!canEdit} onclick={() => selectView('filter')}>{t('formatPickerFilter')}</button>
          <button type="button" class="button" class:button-active={viewMode === 'table'} aria-pressed={viewMode === 'table'}
            disabled={!canEdit} onclick={() => selectView('table')}>{t('formatPickerTable')}</button>
        </div>
        <span class="format-candidate-size" role="status">{t('size')} {candidateSize || '—'}</span>
        <button type="button" class="button format-dialog-action" disabled={!canConfirm}
          onclick={() => confirmFormat(candidate)}>{t('confirm')}</button>
      {:else}
        <span>{pageTitle}</span>
      {/if}
    </div>
  </Navbar>
  {#if formats.length && draft && viewMode === 'filter'}
    <FormatFilters {formats} {keys} filters={draft.filters} locked={!canEdit} onPick={selectFilter} />
  {:else if formats.length && draft}
    <div class="format-table-scroll">
      <div class="format-grid" class:audio-grid={audio} class:video-grid={!audio} role="group" aria-label={pageTitle}>
        <div class="format-header">
          <span aria-hidden="true"></span>
          {#if audio}
            <span>{t('language')}</span>
            <span>{t('sampleRate')}</span>
            <span>{t('codec')}</span>
            <span>{t('size')}</span>
          {:else}
            <span>{t('resolution')}</span>
            <span>{t('formatDynamicRange')}</span>
            <span>{t('fps')}</span>
            <span>{t('codec')}</span>
            <span>{t('size')}</span>
          {/if}
        </div>
        {#each formats as format}
          {@const selected = String(format.id) === String(candidate?.id)}
          <button type="button" class="format-row" class:selected aria-pressed={selected} disabled={!canEdit}
            onclick={() => selectRow(format)} ondblclick={() => confirmFormat(format)}>
            <span class="muxed-marker">
              {#if format.kind === 'muxed'}<ActionIcon name="link-variant" />{/if}
            </span>
            {#each pickerTableCells(format, audio) as value}
              <span class="format-cell" title={value}>{value}</span>
            {/each}
          </button>
        {/each}
      </div>
    </div>
  {:else}
    <Block strong inset>{t('noFormats')}</Block>
  {/if}
</Page>

<style>
  .format-picker-actions {
    display: grid;
    grid-template-columns: auto auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--ui-space);
    box-sizing: border-box;
    width: 100%;
    padding-inline: var(--ui-space);
  }
  .format-view-modes { display: flex; gap: 4px; }
  .format-view-modes .button:not(.button-active) { --control-bg: transparent; }
  .format-view-modes .button:hover:not(.button-active) { --control-bg: var(--egui-button-hover-bg); }
  .format-picker-actions :global(.format-dialog-action) { height: var(--egui-control-height); }
  .format-candidate-size {
    color: var(--egui-text-muted);
    text-align: end;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .format-table-scroll { overflow-x: auto; }
  .format-grid { min-width: max-content; }
  .video-grid { --format-columns: 24px minmax(84px, 1fr) minmax(56px, .65fr) minmax(48px, .6fr) minmax(64px, 1.2fr) minmax(75px, 1fr); }
  .audio-grid { --format-columns: 24px minmax(60px, 1fr) minmax(80px, 1fr) minmax(84px, 1fr) minmax(75px, 1fr); }
  .format-grid .format-row {
    width: 100%; border: 0; border-bottom: 1px solid var(--egui-border); border-radius: 0;
    background: transparent; padding: 0; min-height: var(--ui-control-height);
    text-align: center; font: inherit;
  }
  .format-grid .format-row:nth-child(odd):not(.selected) { background: color-mix(in srgb, var(--egui-widget) 25%, transparent); }
  .format-grid .format-row:hover:not(:disabled):not(.selected) { background: var(--egui-widget-hover); }
  .format-grid .format-row.selected { background: var(--egui-selection); color: var(--egui-selection-text); }
  .format-grid .format-row:disabled { cursor: default; opacity: .5; }
  .format-header { min-height: var(--ui-control-height); text-align: center; }
  .format-row .format-cell:last-child { text-align: end; }
  .audio-grid .format-row .format-cell { text-align: start; }
  .muxed-marker { display: grid; place-items: center; --action-icon-size: var(--ui-icon-size); opacity: .72; }
</style>
