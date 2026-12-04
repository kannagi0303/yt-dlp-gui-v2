<script>
  import { t } from '../../shared/i18n.js';
  import { changeFormatFilter, filtersFromFormat, formatFilterFields, formatFilterStages } from '../format-picker-filters.js';

  export let formats;
  export let audio;
  export let selectedId;
  export let candidate;
  let draft;

  $: keys = formatFilterFields[audio ? 'audio' : 'video'];
  $: current = formats.find(format => String(format.id) === selectedId) || formats[0];
  $: candidate = draft && formats.includes(draft.format) ? draft.format : current;
  $: filters = draft && formats.includes(draft.format) ? draft.filters : filtersFromFormat(current, keys);
  $: stages = formatFilterStages(formats, keys, filters);
  $: connections = stages.slice(0, -1).flatMap((stage, index) => {
    const next = stages[index + 1];
    const from = stage.values.findIndex(option => option.value === stage.selected);
    const to = next.values.findIndex(option => option.value === next.selected);
    return from < 0 || to < 0 ? [] : [{ from: stage.key, to: next.key, rises: from > to }];
  });

  function pick(key, value) {
    draft = changeFormatFilter(formats, keys, filters, key, value);
  }
</script>

<div class="filter-columns">
  {#each stages as stage (stage.key)}
    <section aria-labelledby={`format-stage-${stage.key}`}>
      <div class="filter-label" id={`format-stage-${stage.key}`}>{t(stage.label)}</div>
      {#each stage.values as option (option.value)}
        {@const active = stage.selected === option.value}
        <button type="button" class="button" class:button-active={active}
          class:incompatible={!option.compatible} aria-pressed={active}
          style:anchor-name={active ? `--format-${stage.key}` : 'none'}
          onclick={() => pick(stage.key, option.value)}>{option.text}</button>
      {:else}
        <span class="unavailable" title={t('formatMetadataUnavailable')}>—</span>
      {/each}
    </section>
  {/each}
  {#each connections as { from, to, rises } (from)}
    <span class="connector" class:rises aria-hidden="true" style:--from={`--format-${from}`} style:--to={`--format-${to}`}></span>
  {/each}
</div>

<style>
  .filter-columns {
    position: relative;
    isolation: isolate;
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(min-content, 1fr);
    align-items: start;
    gap: var(--ui-space);
    overflow-x: auto;
    padding: var(--ui-space);
  }
  section { display: grid; justify-items: center; gap: 6px; }
  .filter-label { color: var(--egui-text); text-align: center; margin-bottom: 2px; }
  section > .button { inline-size: max-content; min-inline-size: 4.6em; max-inline-size: 100%; }
  .filter-columns .incompatible:not(.button-active) { --control-bg: var(--egui-extreme); }
  .unavailable { color: var(--egui-text-muted); line-height: var(--egui-control-height); }
  .connector { display: none; }
  @supports (anchor-scope: all) and (left: anchor(--start right)) {
    .filter-columns { anchor-scope: all; }
    .connector {
      display: flex;
      position: absolute;
      z-index: -1;
      pointer-events: none;
      left: anchor(var(--from) right);
      right: anchor(var(--to) left);
      top: min(anchor(var(--from) center), anchor(var(--to) center));
      bottom: min(anchor(var(--from) center), anchor(var(--to) center));
      min-height: 1px;
      color: var(--egui-border);
    }
    .connector::before, .connector::after { content: ''; flex: 1; border: 0 solid currentColor; }
    .connector::before { border-top-width: 1px; border-right-width: 1px; border-top-right-radius: 4px; }
    .connector::after { border-bottom-width: 1px; border-bottom-left-radius: 4px; }
    .connector.rises::before {
      border-top-width: 0;
      border-bottom-width: 1px;
      border-radius: 0 0 4px 0;
    }
    .connector.rises::after {
      border-bottom-width: 0;
      border-top-width: 1px;
      border-radius: 4px 0 0 0;
    }
  }
</style>
