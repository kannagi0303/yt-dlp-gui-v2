<script>
  import { onMount } from 'svelte';
  import { Block, Link, Navbar, Page } from 'framework7-svelte';
  import FormatFilters from '../components/FormatFilters.svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { detailViewModel } from '../popup-view-model.js';
  import {
    bitrateLabel,
    codecLabel,
    filesizeLabel,
    sampleRateLabel,
  } from '../../shared/format-display.js';
  import { t } from '../../shared/i18n.js';

  export let itemIndex;
  export let formatKind;
  const viewModeKey = 'formatPickerViewMode';
  let viewMode = 'filter';
  let viewModeChanged = false;
  let draftId = '';
  let filterCandidate;

  onMount(() => {
    chrome.storage.local.get(viewModeKey).then(saved => {
      if (!viewModeChanged && saved[viewModeKey] === 'table') viewMode = 'table';
    }).catch(console.warn);
  });

  function selectView(mode) {
    if (mode === viewMode) return;
    if (viewMode === 'filter' && filterCandidate) draftId = String(filterCandidate.id);
    viewModeChanged = true;
    viewMode = mode;
    chrome.storage.local.set({ [viewModeKey]: mode }).catch(console.warn);
  }

  $: index = Number(itemIndex);
  $: audio = formatKind === 'audio';
  $: state = $controller;
  $: vm = detailViewModel(state, index);
  $: formats = vm ? (audio ? vm.audioFormats : vm.videoFormats) : [];
  $: selectedId = vm
    ? String(audio ? vm.choice.audioFormat || '' : vm.choice.videoFormat || '')
    : '';
  $: tableCandidate = formats.find(format => String(format.id) === (draftId || selectedId)) || formats[0];
  $: candidate = viewMode === 'filter' && formats.includes(filterCandidate) ? filterCandidate : tableCandidate;
  $: candidateSize = filesizeLabel(candidate?.filesize, candidate?.filesizeApproximate);
  $: pageTitle = t(audio ? 'audioFormat' : 'videoFormat');

  function cells(format) {
    if (audio) {
      return [
        String(format.language || '').trim() || '—',
        sampleRateLabel(format.sampleRate) || '—',
        codecLabel(format.audioCodec || format.codec) || '—',
        bitrateLabel(format.bitrate) || '—',
        filesizeLabel(format.filesize, format.filesizeApproximate) || '—',
      ];
    }
    const codecs = [
      codecLabel(format.codec),
      format.kind === 'muxed' ? codecLabel(format.audioCodec) : '',
    ].filter(Boolean).join(' + ');
    return [
      format.resolution || '—',
      format.dynamicRange || '—',
      format.fps ? `${format.fps}fps` : '—',
      codecs || '—',
      filesizeLabel(format.filesize, format.filesizeApproximate) || '—',
    ];
  }

  function selectFormat(formatId) {
    controller.setChoice(index, {
      [audio ? 'audioFormat' : 'videoFormat']: String(formatId),
    });
  }
</script>

<Page name="format-grid">
  <Navbar>
    <div class="format-picker-actions" role="group" aria-label={pageTitle}>
      <Link href="#" back noLinkClass class="button format-dialog-action">{t('back')}</Link>
      {#if formats.length}
        <div class="format-view-modes">
          <button type="button" class="button" class:button-active={viewMode === 'filter'} aria-pressed={viewMode === 'filter'}
            onclick={() => selectView('filter')}>{t('formatPickerFilter')}</button>
          <button type="button" class="button" class:button-active={viewMode === 'table'} aria-pressed={viewMode === 'table'}
            onclick={() => selectView('table')}>{t('formatPickerTable')}</button>
        </div>
        <span class="format-candidate-size" role="status">{t('size')} {candidateSize || '—'}</span>
        <Link href="#" back noLinkClass class="button format-dialog-action" onClick={() => selectFormat(candidate.id)}>{t('confirm')}</Link>
      {:else}
        <span>{pageTitle}</span>
      {/if}
    </div>
  </Navbar>
  {#if formats.length && viewMode === 'filter'}
    <FormatFilters {formats} {audio} selectedId={String(tableCandidate.id)} bind:candidate={filterCandidate} />
  {:else if formats.length}
    <div
      class="format-grid"
      class:audio-grid={audio}
      class:video-grid={!audio}
      role="radiogroup"
      aria-label={pageTitle}
    >
      <div class="format-header" role="row">
        <span aria-hidden="true"></span>
        {#if audio}
          <span>{t('language')}</span>
          <span>{t('sampleRate')}</span>
          <span>{t('codec')}</span>
          <span>{t('bitrate')}</span>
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
        {@const formatId = String(format.id)}
        {@const values = cells(format)}
        <label class="format-row" class:selected={format === tableCandidate}>
          <span class="radio-cell">
            <input
              type="radio"
              name={`${formatKind}-format-${index}`}
              value={formatId}
              checked={format === tableCandidate}
              onchange={() => { draftId = formatId; }}
            />
          </span>
          {#each values as value}
            <span class="format-cell">{value}</span>
          {/each}
        </label>
      {/each}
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
  .format-picker-actions :global(.format-dialog-action) { height: 32px; }
  .format-candidate-size {
    color: var(--egui-text-muted);
    text-align: end;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .video-grid {
    --format-columns: 30px minmax(78px, 1fr) minmax(62px, .8fr) 46px minmax(82px, 1.15fr) minmax(54px, .75fr);
  }
  .format-row { cursor: pointer; }
</style>
