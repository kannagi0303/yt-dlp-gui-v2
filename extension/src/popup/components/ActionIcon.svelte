<script>
  import download from '../../../../assets/icons/Download.svg?raw';
  import check from '../../../../assets/icons/Check.svg?raw';
  import close from '../../../../assets/icons/Close.svg?raw';
  import stop from '../../../../assets/icons/Stop.svg?raw';
  import arrowRight from '../../../../assets/icons/ArrowRight.svg?raw';
  import windowClose from '../../../../assets/icons/WindowClose.svg?raw';
  import linkVariant from '../../../../assets/icons/LinkVariant.svg?raw';
  export let name = 'next';
</script>

<span class="action-icon" aria-hidden="true">
  {#if name === 'external'}
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M14 3h7v7M21 3L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5" /></svg>
  {:else if name === 'link-variant'}
    {@html linkVariant.replace(/<\?xml[^?]*\?>\s*/, '')}
  {:else if name === 'download' || name === 'check' || name === 'close' || name === 'stop' || name === 'window-close' || name === 'arrow-right'}
    {@html (name === 'download' ? download : name === 'check' ? check : name === 'stop' ? stop : name === 'window-close' ? windowClose : name === 'arrow-right' ? arrowRight : close).replace(/<\?xml[^?]*\?>\s*/, '')}
  {:else}
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4z" /></svg>
  {/if}
</span>

<style>
  .action-icon { display: grid; place-items: center; width: var(--action-icon-size, 20px); height: var(--action-icon-size, 20px); flex: none; pointer-events: none; }
  .action-icon :global(svg) { display: block; width: 100%; height: 100%; }
</style>
