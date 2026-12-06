<script>
  import { Block, Button, Navbar, NavRight, NavTitle, Page, Subnavbar, Toolbar } from 'framework7-svelte';
  import { onMount } from 'svelte';
  import { musicCommand, musicUrlKey, readLibrary, watchLibrary } from '../../music/music-library.js';
  import { popupController as controller } from '../popup-runtime.js';
  import { pageSnapshotSummary } from '../popup-view-model.js';
  import { popupResultItems, popupDownloadPresentation } from '../popup-result-list.js';
  import { galleryPostGroups } from '../../shared/gallery-post-groups.js';
  import { t } from '../../shared/i18n.js';
  import { openExtensionOptions } from '../../options/options-source.js';
  import SourcePreview from '../components/SourcePreview.svelte';
  import ResultCard from '../components/ResultCard.svelte';
  import AnalysisQueueCard from '../components/AnalysisQueueCard.svelte';
  import SourceCapabilities from '../components/SourceCapabilities.svelte';
  import PlaylistScopeControls from '../components/PlaylistScopeControls.svelte';
  let optionsError = '';
  let musicTracks = [];
  let musicReady = false;
  let addingMusic = false;
  onMount(() => {
    let active = true;
    let observed = false;
    const update = library => { musicTracks = library.tracks; musicReady = true; };
    const stop = watchLibrary(library => { observed = true; update(library); });
    readLibrary().then(library => { if (active && !observed) update(library); }).catch(() => {});
    return () => { active = false; stop(); };
  });
  async function openMusic() {
    optionsError = '';
    try { await musicCommand('open'); }
    catch { optionsError = t('musicOpenFailed'); }
  }
  async function addMusic() {
    if (musicAddDisabled) return;
    addingMusic = true;
    optionsError = '';
    try {
      await musicCommand('append', { tracks: [{ url: state.sourceUrl, title: snapshot?.title,
        artist: snapshot?.creator, thumbnail: snapshot?.thumbnailUrl, duration: snapshot?.mediaDurationSeconds }] });
    } catch { optionsError = t('musicOperationFailed'); }
    finally { addingMusic = false; }
  }
  async function openOptions(section) {
    optionsError = '';
    try { await openExtensionOptions(state.sourceTabId, state.sourceUrl, section); }
    catch { optionsError = t('optionsOpenFailed'); }
  }
  $: state = $controller;
  $: sourceMusicKey = musicUrlKey(state.sourceUrl);
  $: inMusic = Boolean(sourceMusicKey && musicTracks.some(track => musicUrlKey(track.url) === sourceMusicKey));
  $: musicAddDisabled = !musicReady || !sourceMusicKey || addingMusic || inMusic;
  $: items = popupResultItems(state);
  $: download = popupDownloadPresentation(state);
  $: snapshot = state.sourcePageSnapshot;
  $: groups = galleryPostGroups(state.analysisByBackend.g?.items || [], state.sourceUrl);
</script>

<Page name="home" class="home-page">
  <Navbar class="home-navbar" outline={false}>
    <NavTitle><span class="site-identity">
      {#if state.sourceSiteIconUrl}<img class="site-icon" src={state.sourceSiteIconUrl} alt="" />{/if}
      <span class="site-name">{state.sourceSiteName || 'yt-dlp-gui'}</span>
    </span></NavTitle>
    <NavRight class="home-navbar-actions">
      <Button small onClick={openMusic}>{t('musicTitle')} <span class="music-count">{musicTracks.length}</span></Button>
      <Button small onClick={openOptions} disabled={state.busy || state.analysisRunning || state.downloadRunning}>{t('settings')}</Button>
    </NavRight>
    <Subnavbar class="home-source-actions" inner={false}>
      <div class="home-action-grid home-source-action-grid">
      {#if !state.recognitionPending && state.recognized?.y && !state.recognized.y.approximate && state.recognized.y.working !== false}
        <Button type="button" small outline disabled={musicAddDisabled} aria-disabled={musicAddDisabled}
          tabindex={musicAddDisabled ? -1 : 0}
          onClick={addMusic}>{t(inMusic ? 'musicAdded' : 'musicAddToPlaylist')}</Button>
      {/if}
      {#if state.analysisRunning}
        <Button small fill disabled={state.busy} onClick={() => controller.stopAnalysis()}>{t('stop')}</Button>
      {:else}
        <Button small fill disabled={!state.preferencesLoaded || !state.recognized || state.recognitionPending || state.busy || state.downloadRunning} onClick={() => controller.analyze()}>{t('analyze')}</Button>
      {/if}
      </div>
    </Subnavbar>
  </Navbar>
  {#if optionsError}<Block inset role="alert">{optionsError}</Block>{/if}
  {#each ['y', 'g'] as backend}
    {@const tool = backend === 'y' ? 'yt-dlp' : 'gallery-dl'}
    {@const missing = state.unifiedAnalysis?.[tool]?.info?.reason === 'dependencyMissing'}
    {#if state.analysisErrors[backend]}
      <Block strong inset>
        <div class="analysis-error-actions">
          <span>{tool}</span>
          {#if missing}
            <Button small outline onClick={() => openOptions('about')}>{t('sharedDependencyTools')}</Button>
          {:else}
            <Button small outline disabled={state.busy || state.analysisRunning || state.downloadRunning || state.recognitionPending}
              onClick={() => controller.retryAnalysis(backend)}>{t('retryAnalysis')}</Button>
          {/if}
        </div>
        <div>{missing ? t('applicationDependencyMissing', { tool }) : backend === 'g' && state.analysisByBackend.g?.items?.length
          ? t('galleryAnalysisWarning', { message: state.analysisErrors[backend] })
          : state.analysisErrors[backend]}</div>
      </Block>
    {/if}
  {/each}
  {#if !state.recognitionPending && !state.recognized}
    <Block inset role="alert">{state.recognitionText}</Block>
  {/if}
  {#if !items.length && !state.analysisRunning && (state.recognized || snapshot?.title || snapshot?.thumbnailUrl || snapshot?.thumbnailCandidates?.length)}
    <article class="source-card">
      <SourcePreview sources={snapshot?.thumbnailCandidates?.length ? snapshot.thumbnailCandidates : [snapshot?.thumbnailUrl]} siteIcon={state.sourceSiteIconUrl} />
      <div class="source-card-content">
        <div class="source-card-heading">
          <div class="source-card-title">{snapshot?.title || state.sourceSiteName}</div>
          <SourceCapabilities recognized={state.recognized} detection={state.toolDetection} />
        </div>
        {#if pageSnapshotSummary(state)}<span class="result-date">{pageSnapshotSummary(state)}</span>{/if}
      </div>
    </article>
  {/if}
  {#if state.recognized}<PlaylistScopeControls />{/if}
  {#if groups.length > 1}<Block inset><Button outline disabled={state.busy || state.analysisRunning} onClick={() => controller.openGalleryAlbumAll()}>{t('openAllPostsInNewTab')}</Button></Block>{/if}
  {#if items.length || state.analysisRunning}
  <div class="result-card-stack" aria-busy={state.analysisRunning}>
    {#each items as result (result.key)}<ResultCard {result} {state} count={items.length} />{/each}
    {#if state.analysisRunning}
      <AnalysisQueueCard {state} />
    {/if}
  </div>
  {/if}
  {#if state.messageText && (state.messageError || !['running', 'stopping', 'completed'].includes(state.currentTask?.state))}
    <Block strong inset role="status">{state.messageText}
      {#if state.helpUrl}<Button href={state.helpUrl} target="_blank" external>{t('nativeHostGitHub')}</Button>{/if}
    </Block>
  {/if}
  <Toolbar bottom class="download-toolbar-shell">
    <div class="download-toolbar">
      <Button small fill disabled={state.busy || state.analysisRunning || state.downloadRunning || download.browserOnly} onClick={() => controller.chooseDirectory()}>{t('chooseFolder')}</Button>
      <button class="download-location result-field" disabled={state.busy || state.analysisRunning || state.downloadRunning || download.browserOnly || !state.outputDirectory} aria-label={t('openDownloadFolder')} onclick={() => controller.openDirectory()}>{download.browserOnly ? t('browserDownloadDestination') : state.outputDirectory || t('downloadLocation')}</button>
      {#if state.downloadRunning}
        <Button small fill disabled={state.busy || state.currentTask?.state === 'stopping'} onClick={() => controller.stopDownload()}>{state.currentTask?.state === 'stopping' ? t('stopping') : t('stop')}</Button>
      {:else}<button type="button" class="button button-small button-fill primary-action" disabled={download.disabled}
        onclick={() => controller.downloadSelected()}>{t('download')}</button>{/if}
    </div>
  </Toolbar>
</Page>
