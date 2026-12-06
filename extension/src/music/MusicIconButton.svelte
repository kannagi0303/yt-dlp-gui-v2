<script>
  import { Button } from 'framework7-svelte';
  import shuffle from '../../../assets/icons/Shuffle.svg?raw';
  import previous from '../../../assets/icons/SkipPrevious.svg?raw';
  import play from '../../../assets/icons/Play.svg?raw';
  import pause from '../../../assets/icons/Pause.svg?raw';
  import next from '../../../assets/icons/SkipNext.svg?raw';
  import repeat from '../../../assets/icons/Repeat.svg?raw';
  import one from '../../../assets/icons/RepeatOnce.svg?raw';
  import volume from '../../../assets/icons/VolumeHigh.svg?raw';
  import remote from '../../../assets/icons/Monitor.svg?raw';
  import artwork from '../../../assets/icons/PlaylistPlay.svg?raw';
  const icons = { shuffle, previous, play, pause, next, repeat, one, volume, remote, artwork };
  let { icon, label, pressed = undefined, disabled = false, onClick, onwheel = undefined } = $props();
</script>

<Button type="button" class="music-icon-button" aria-label={label} title={label}
  aria-pressed={pressed} {disabled} {onClick} {onwheel}>
  {#if icon === 'menu'}<span aria-hidden="true">⋯</span>
  {:else if icons[icon]}<span class="glyph" aria-hidden="true">{@html icons[icon].replace(/<\?xml[^?]*\?>\s*/, '')}</span>{/if}
</Button>

<style>
  /* Same circular, translucent control states as main_music_button_* in the GUI. */
  :global(.button.music-icon-button) {
    --music-ink: var(--egui-button-text);
    --music-fill: 16.47%;
    --music-stroke: 21.18%;
    --music-icon-opacity: 84.71%;
    inline-size: 2rem;
    block-size: 2rem;
    padding: 0;
    flex: none;
    border-radius: 50%;
    color: color-mix(in srgb, var(--music-ink) var(--music-icon-opacity), transparent);
    background: color-mix(in srgb, var(--music-ink) var(--music-fill), transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--music-ink) var(--music-stroke), transparent);
  }
  :global(.button.music-icon-button[aria-pressed='true']) {
    --music-ink: var(--queue-accent-blue);
    --music-fill: 26.67%;
    --music-stroke: 60.39%;
  }
  :global(.button.music-icon-button:not(.disabled):hover) { --music-fill: 29.8%; --music-icon-opacity: 95.69%; }
  :global(.button.music-icon-button:not(.disabled):active) { --music-fill: 40.78%; }
  :global(.button.music-icon-button[aria-pressed='true']:hover) { --music-fill: 37.65%; }
  :global(.button.music-icon-button[aria-pressed='true']:active) { --music-fill: 48.63%; }
  .glyph { display: grid; inline-size: 64%; aspect-ratio: 1; }
  .glyph :global(svg) { inline-size: 100%; block-size: 100%; fill: currentColor; }
</style>
