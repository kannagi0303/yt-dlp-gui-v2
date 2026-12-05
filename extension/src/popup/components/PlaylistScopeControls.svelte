<script>
  import { Button, Segmented } from 'framework7-svelte';
  import { popupController as controller } from '../popup-runtime.js';
  import { t } from '../../shared/i18n.js';

  $: state = $controller;
  $: disabled = state.busy || state.analysisRunning || state.downloadRunning;
</script>

{#if state.playlistSelectable}
  <Segmented strong class="playlist-scope-controls">
    <Button type="button" href={false} {disabled} active={state.playlistScope === 'current'} aria-pressed={state.playlistScope === 'current'} onClick={() => controller.setPlaylistScope('current')}>{t('currentVideo')}</Button>
    <Button type="button" href={false} {disabled} active={state.playlistScope === 'playlist'} aria-pressed={state.playlistScope === 'playlist'} onClick={() => controller.setPlaylistScope('playlist')}>{t('fullPlaylist')}</Button>
  </Segmented>
{/if}
