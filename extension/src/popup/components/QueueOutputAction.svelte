<script>
  import ActionIcon from './ActionIcon.svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { t } from '../../shared/i18n.js';
  export let index;
  export let record = null;
  export let locked = false;
  let menu = null;
  let busy = false;
  let menuRecord = null;
  let root;
  $: if (locked || record?.taskId !== menuRecord?.taskId || record?.path !== menuRecord?.path) menu = null;
  async function open() {
    if (busy || locked || !record) return;
    if (menu) { menu = null; return; }
    const expected = record;
    busy = true;
    try {
      const result = await controller.outputItemAction(index, 'prepare', expected);
      if (result?.menu && !locked && record?.taskId === expected.taskId && record?.path === expected.path) {
        menuRecord = expected;
        menu = result;
      }
    } finally { busy = false; }
  }
  async function choose(operation) {
    const expected = menuRecord;
    menu = null;
    await controller.outputItemAction(index, operation, expected);
  }
</script>
<svelte:window onpointerdown={event => { if (menu && !root?.contains(event.target)) menu = null; }} onkeydown={event => { if (event.key === 'Escape') menu = null; }} />
<div bind:this={root} class="output-action" onfocusout={event => { if (!event.currentTarget.contains(event.relatedTarget)) menu = null; }}>
  {#if locked || record}
  <button type="button" class="output-arrow" title={t('outputActions')} aria-label={t('outputActions')}
    aria-expanded={Boolean(menu)} aria-busy={busy} disabled={locked || !record} onclick={open}><ActionIcon name="arrow-right" /></button>
  {/if}
  {#if menu}
    <div class="output-menu">
      <button type="button" disabled={!menu.fileExists} onclick={() => choose('file')}>{t('outputOpenFile')}</button>
      <button type="button" disabled={!menu.folderExists} onclick={() => choose('folder')}>{t('outputOpenFolder')}</button>
      <button type="button" onclick={() => choose('copy')}>{t('outputCopyPath')}</button>
    </div>
  {/if}
</div>
<style>
  .output-action { position: relative; min-width: 0; }
  .output-arrow { display: grid; place-items: center; width: var(--egui-control-height); height: var(--egui-control-height); padding: 0; border: 0; border-radius: var(--ui-radius); background: transparent; color: var(--egui-text); --action-icon-size: var(--ui-icon-size); cursor: pointer; }
  .output-arrow:disabled { opacity: .45; cursor: default; }
  .output-arrow:hover:not(:disabled) { background: var(--egui-widget-hover); }
  .output-menu { position: absolute; right: 0; bottom: 100%; z-index: 4; display: grid; min-width: max-content; padding: 4px; border: 1px solid var(--egui-widget-hover); border-radius: var(--ui-radius); background: var(--egui-window); }
  .output-menu button { text-align: start; padding: var(--egui-control-padding); border: 0; background: transparent; color: var(--egui-text); cursor: pointer; }
  .output-menu button:disabled { opacity: .45; cursor: default; }
  .output-menu button:hover:not(:disabled) { background: var(--egui-widget-hover); }
</style>
