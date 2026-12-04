<script>
  import { Link, Navbar, Page, f7ready } from 'framework7-svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { popupChoiceItemIdentity } from '../popup-download-choice.js';
  import { videoItemViewModel, videoItemLocked } from '../popup-view-model.js';
  import { chapterDownloadRangesFromChoice } from '../../shared/download-chapter-range.js';
  import { customRangesFromChoice, durationMillis, formatMillis, rangeSummary, resolvedDownloadSections, snapPlayhead } from '../../shared/download-sections.js';
  import { t } from '../../shared/i18n.js';

  export let itemIndex;
  let draftIdentity = null;
  let tab = 'time';
  let selected = [];
  let ranges = [];
  let playhead = 0;
  let start = null;
  let end = null;
  let trackWidth = 0;
  $: index = Number(itemIndex);
  $: state = $controller;
  $: model = videoItemViewModel(state, index);
  $: chapters = model?.item.chapters || [];
  $: duration = durationMillis(model?.item);
  $: identity = model ? JSON.stringify([state.sourceTabId, state.sourceUrl, state.unifiedAnalysis?.request?.startedAt, index, popupChoiceItemIdentity(model.item)]) : null;
  $: if (identity !== draftIdentity) {
    draftIdentity = identity;
    tab = chapters.length ? 'chapters' : 'time';
    selected = model?.chapterIndices.slice() || [];
    ranges = model?.customTimeRanges.slice() || [];
    playhead = ranges[0]?.startMillis || 0;
    start = end = null;
  }
  $: locked = videoItemLocked(state, index);
  $: canEdit = Boolean(model?.choice.contentKind && identity === draftIdentity && !locked);
  $: choice = { chapterIndices: selected, customTimeRanges: ranges };
  $: sections = model ? resolvedDownloadSections(model.item, choice) : [];
  $: summary = model ? rangeSummary(model.item, choice) : '';
  $: chapterSpans = model ? chapterDownloadRangesFromChoice(model.item, choice) : [];
  $: canConfirm = canEdit && sections.length <= 300;
  $: canSetEnd = start !== null && playhead > start;
  $: canAdd = start !== null && end !== null && end > start;

  function toggleChapter(chapterIndex) {
    if (!canEdit) return;
    selected = selected.includes(chapterIndex) ? selected.filter(i => i !== chapterIndex) : [...selected, chapterIndex].sort((a,b) => a-b);
  }
  function clearAll() {
    if (!canEdit) return;
    selected = []; ranges = []; start = end = null;
  }
  function setStart() {
    if (!canEdit) return;
    start = playhead;
    if (end !== null && end <= start) end = null;
  }
  function addRange() {
    if (!canEdit || !canAdd) return;
    ranges = customRangesFromChoice(model.item, { customTimeRanges: [...ranges, {startMillis: start, endMillis: end}] });
    playhead = end;
    start = end = null;
  }
  function confirm() {
    if (!canConfirm) return;
    controller.setChoice(index, { chapterIndices: selected, customTimeRanges: ranges, rangeStartSeconds: null, rangeEndSeconds: null });
    f7ready(app => app.views.main?.router.back());
  }
  function percent(millis, total) { return `${100 * Math.min(total, Math.max(0, millis)) / total}%`; }
</script>

<Page name="download-range">
  <Navbar>
    <div class="range-header">
      <Link href="#" back noLinkClass class="button">{t('back')}</Link>
      <div class="range-tabs">
        <button type="button" class="button" class:button-active={tab === 'chapters'} disabled={!canEdit} onclick={() => tab = 'chapters'}>{t('chapters')}</button>
        <button type="button" class="button" class:button-active={tab === 'time'} disabled={!canEdit} onclick={() => tab = 'time'}>{t('timeRange')}</button>
      </div>
      <button type="button" class="button" disabled={!canConfirm} onclick={confirm}>{t('confirm')}</button>
    </div>
  </Navbar>
  {#if model?.choice.contentKind}
    <div class="range-body">
      <div class="range-summary"><span>{summary}</span><button type="button" class="button" disabled={!canEdit || (!selected.length && !ranges.length && start === null)} onclick={clearAll}>{t('clearSelection')}</button></div>
      {#if sections.length > 300}<div class="range-error">{t('rangeLimit')}</div>{/if}
      {#if tab === 'chapters'}
        {#if chapters.length}
          <div class="range-list">
            {#each chapters as chapter, i}
              <label class="chapter-row" class:selected={selected.includes(i)}>
                <input type="checkbox" checked={selected.includes(i)} disabled={!canEdit} onchange={() => toggleChapter(i)} />
                <span title={chapter.title || ''}>{formatMillis(chapter.startMillis)}–{formatMillis(chapter.endMillis)} {chapter.title || ''}</span>
              </label>
            {/each}
          </div>
        {:else}<p>{t('rangeNoChapters')}</p>{/if}
      {:else if duration}
        <div class="timeline">
          <div class="timeline-track" bind:clientWidth={trackWidth}>
            {#each chapterSpans as r}<span class="timeline-span chapter-span" style:left={percent(r.startMillis, duration)} style:width={percent(r.endMillis-r.startMillis, duration)}></span>{/each}
            {#each ranges as r}<span class="timeline-span saved-span" style:left={percent(r.startMillis, duration)} style:width={percent(r.endMillis-r.startMillis, duration)}></span>{/each}
            {#if canAdd}<span class="timeline-span pending-span" style:left={percent(start, duration)} style:width={percent(end-start, duration)}></span>{/if}
            {#if start !== null}<span class="marker" style:left={percent(start, duration)}></span>{/if}
            {#if end !== null}<span class="marker" style:left={percent(end, duration)}></span>{/if}
          </div>
          <input type="range" min="0" max={duration} step="1" value={playhead} disabled={!canEdit} aria-label={t('rangePlayhead')}
            oninput={event => { const input = event.currentTarget; playhead = snapPlayhead(Number(input.value), duration, trackWidth, chapters); input.value = String(playhead); }} />
          <div class="timeline-chapters">
            {#each chapters as chapter, i}
              <button type="button" class="chapter-marker" style:left={percent(chapter.startMillis, duration)} disabled={!canEdit} title={chapter.title || formatMillis(chapter.startMillis)} aria-label={chapter.title || formatMillis(chapter.startMillis)} onclick={() => playhead = Math.max(0, Math.min(duration, chapter.startMillis))}>{chapters.length <= 24 ? i+1 : '·'}</button>
            {/each}
          </div>
        </div>
        <div class="timeline-times"><span>{formatMillis(0)}</span><span>{formatMillis(playhead)}</span><span>{formatMillis(duration)}</span></div>
        <div class="range-buttons">
          <button type="button" class="button" disabled={!canEdit} onclick={setStart}>{t('rangeSetStart')}</button>
          <button type="button" class="button" disabled={!canEdit || !canSetEnd} onclick={() => end = playhead}>{t('rangeSetEnd')}</button>
          <button type="button" class="button" disabled={!canEdit || !canAdd} onclick={addRange}>{t('rangeAdd')}</button>
        </div>
        <div class="range-list">
          {#each ranges as r, i}
            <div class="saved-row"><button type="button" class="button" aria-label={t('removeQueueItem')} disabled={!canEdit} onclick={() => ranges = ranges.filter((_, n) => n !== i)}>×</button><span>{formatMillis(r.startMillis)}–{formatMillis(r.endMillis)}</span></div>
          {/each}
        </div>
      {:else}<p>{t('rangeDurationUnavailable')}</p>{/if}
    </div>
  {/if}
</Page>

<style>
  /* Framework7 buttons default to full width. These are intrinsic-sized actions,
     not full-width form controls. Give the summary the remaining space. */
  .range-header { display:grid; grid-template-columns:max-content minmax(0,1fr) max-content; width:100%; align-items:center; padding-inline:var(--ui-space); gap:var(--ui-space); box-sizing:border-box; }
  .range-tabs,.range-buttons { display:flex; align-items:center; gap:4px; }
  .range-tabs { justify-content:center; }
  .range-buttons { flex-wrap:wrap; }
  .range-header :global(.button),.range-summary .button,.range-buttons .button { width:auto; flex:0 0 auto; white-space:nowrap; }
  .range-body { padding:var(--ui-space); display:grid; grid-template-columns:minmax(0,1fr); align-content:start; gap:var(--ui-space); }
  .range-summary { display:grid; grid-template-columns:minmax(0,1fr) max-content; align-items:center; gap:var(--ui-space); }
  .range-summary span { min-width:0; overflow-wrap:anywhere; }
  .timeline-times { display:flex; justify-content:space-between; align-items:center; gap:var(--ui-space); }
  .range-list { display:grid; }
  .chapter-row,.saved-row { display:grid; grid-template-columns:30px minmax(0,1fr); align-items:center; min-height:var(--ui-control-height); gap:var(--ui-space); }
  .chapter-row:nth-child(odd),.saved-row:nth-child(odd) { background:color-mix(in srgb,var(--egui-widget) 25%,transparent); }
  .chapter-row.selected { background:var(--egui-selection); color:var(--egui-selection-text); }
  .chapter-row span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .chapter-row input { justify-self:center; accent-color:var(--egui-selection); }
  /* The HTML range's thumb center travels from half a thumb width to
     width minus half a thumb width. Share that exact scale with every overlay. */
  .timeline {
    --timeline-thumb-size:12px;
    --timeline-scale-inset:calc(var(--timeline-thumb-size) / 2);
    display:grid; grid-template-columns:minmax(0,1fr); grid-template-rows:18px 24px;
    margin-inline:var(--ui-space);
  }
  .timeline-track,.timeline-chapters { position:relative; margin-inline:var(--timeline-scale-inset); min-width:0; }
  .timeline-track { grid-area:2 / 1; align-self:center; height:6px; background:var(--egui-widget); border-radius:var(--ui-radius); pointer-events:none; }
  .timeline-chapters { grid-area:1 / 1; }
  .timeline-span,.marker { position:absolute; height:100%; background:var(--egui-selection); }
  .chapter-span { opacity:.28; } .saved-span { opacity:.45; }
  .marker { width:2px; height:18px; top:50%; transform:translate(-50%,-50%); }
  .timeline input { grid-area:2 / 1; align-self:center; position:relative; display:block; box-sizing:border-box; width:100%; min-width:0; margin:0; padding:0; border:0; height:24px; appearance:none; background:transparent; cursor:pointer; }
  .timeline input::-webkit-slider-runnable-track { height:var(--timeline-thumb-size); background:transparent; border:0; }
  .timeline input::-webkit-slider-thumb { appearance:none; width:var(--timeline-thumb-size); height:var(--timeline-thumb-size); border:0; border-radius:50%; background:var(--egui-selection); }
  .chapter-marker { position:absolute; top:0; transform:translateX(-50%); border:0; background:transparent; color:var(--egui-text-muted); font:inherit; padding:0 2px; }
  .timeline-times { font-variant-numeric:tabular-nums; color:var(--egui-text-muted); }
</style>
