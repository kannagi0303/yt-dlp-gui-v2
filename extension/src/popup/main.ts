import './popup.css'
import { playlistToolbar } from './playlist-toolbar'
import { addIcon } from '../shared/icons'
import { durationLabel } from '../shared/format-display.js'
import { aura, panel, showDialog, updateReadout } from '../shared/glass'
import { button, controller, el, iconButton, row, select, showError } from './elements'
import { updateTrackProgress, videoFields } from './video'
import { cover, renderAnalysisCard, renderAnalysisIssue, sourcePreview } from './analysis-card'
import { canRetryAnalysis } from '../shared/analysis-state.js'
import { renderStandardPrompt } from './standard-prompt'
import { sourceUrlField } from './source-url'
import { t, localizeDocument } from '../shared/i18n.js'
import { openExtensionOptions } from '../options/options-source.js'
import { musicCommand, readLibrary, watchLibrary } from '../music/music-library.js'
import { musicAddButton } from './music-add'
import { popupDownloadPresentation, popupResultItems, popupResultSelected } from './popup-result-list.js'
import { galleryItemLocked, galleryOutputRecord, galleryItemTaskState, itemTaskState, itemTitleState } from './popup-view-model.js'
import { galleryItemViewModel } from './gallery-item-view-model.js'
import { GALLERY_DOWNLOAD_MODES, galleryDownloadModeLabelKey } from '../shared/gallery-download-mode.js'
import { rangeForTimeline, timelineRange } from '../shared/gallery-timeline-range.js'

localizeDocument()
const app = document.getElementById('app')!
const header = el('header'), list = el('main'), footer = el('footer')
const notice = el('div', 'notice')
notice.id = 'notice'
notice.setAttribute('role', 'status')
list.setAttribute('data-aura-clip', '')
app.replaceChildren(aura(panel(header, 0), notice, list, panel(footer, 0)))
let tracks: {url: string}[] = []
let state: any
let pending = false
let rendered: typeof state
let renderedTracks: typeof tracks | undefined
let streamedCards = 0

// Large flat playlists only need Vitra controls and thumbnails near the viewport.
// Keep backend indices stable even when the user has removed earlier rows.
const lazyCards = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const shell = entry.target as HTMLElement
    if (!entry.isIntersecting || !shell.isConnected || shell.dataset.lazyIndex == null) continue
    const index = Number(shell.dataset.lazyIndex)
    const item = state.analysis?.items?.[index]
    if (!item) continue
    lazyCards.unobserve(shell)
    const key = 'y:' + index
    const next = card({backend: 'y', index, key, item}, state.analysis.items.length,
      itemTaskState(state, index, key))
    next.dataset.slot = key
    shell.replaceWith(next)
  }
}, { root: list, rootMargin: '480px 0px' })

function gallery(result: any) {
  const {item, index, key} = result
  const mode = controller.galleryModeForGroup(item, state)
  const locked = galleryItemLocked(state, result)
  const output = galleryOutputRecord(state, key, mode)
  const model = galleryItemViewModel(item, state, galleryItemTaskState(state, result, output), mode, output)
  const group = el('fieldset')
  group.disabled = locked
  const destination = select(t('galleryDownloadMode'), GALLERY_DOWNLOAD_MODES.map(
    value => [value, t(galleryDownloadModeLabelKey(value))]), mode, value => controller.setGalleryDownloadMode(value, item.key))
  group.append(row(button(t('album'), () => controller.openGalleryAlbum(index)), destination,
    iconButton('download', t('download'), () => controller.downloadGalleryItem(index), locked || !model.canDownload)))
  group.append(el('small', '', [model.status, model.counter, model.range, model.folder].filter(Boolean).join(' · ')))
  if (item.sourceScope === 'timeline') {
    const value: any = rangeForTimeline(item, state)
    const input = el('input')
    const type = select(t('timelineRangeMethod'), [['posts', t('rangePosts')], ['recent', t('rangeDays')],
      ['since', t('rangeSinceChoice')], ['all', t('rangeAll')]], value.kind, configure)
    function configure(kind: string) {
      input.hidden = kind === 'all'
      input.type = kind === 'since' ? 'date' : 'number'
      input.min = kind === 'since' ? '' : '1'
      input.value = kind === 'since' ? value.date || '' : String(value.count || value.days || 10)
    }
    configure(type.value)
    group.append(row(type, input, button(t('confirm'), () => {
      const draft = {kind: type.value, count: Number(input.value), days: Number(input.value), date: input.value}
      return controller.setGalleryRange(item.key, timelineRange(draft))
    }, locked)))
  }
  if (output && !output.superseded) group.append(button(t('outputOpenFolder'), () => controller.galleryOutputAction(index, output)))
  return group
}

function card(result: any, total: number, task: ReturnType<typeof itemTaskState>) {
  const {item, index, key, backend} = result
  const article = el('article')
  article.dataset.key = key
  const resolving = backend === 'y' && (item.resolution === 'resolving' || state.pendingPlaylistIndex === index)
  if (item.resolution) article.dataset.resolution = resolving ? 'resolving' : item.resolution
  article.setAttribute('data-aura-clip', '')
  article.setAttribute('data-aura', 'lip')
  const heading = row()
  if (backend === 'g' && total > 1) {
    const check = el('input')
    check.type = 'checkbox'
    check.checked = popupResultSelected(state, result, total)
    check.disabled = state.downloadRunning || state.analysisRunning || resolving
    check.setAttribute('aria-label', item.title || key)
    check.onchange = () => controller.toggleGalleryGroup(index, check.checked)
    heading.append(check)
  }
  const title = el('div', 'grow title ' + itemTitleState(task))
  const text = el('span', 'title-text', item.canonicalTitle || item.title || item.creator || item.url || state.sourceSiteName)
  text.title = [text.textContent, item.creator].filter(Boolean).join('\n')
  title.append(text)
  const metadata = [backend === 'g' && item.creator, !item.thumbnail && item.playlistIndex == null && durationLabel(item.duration),
    item.media?.length && t('galleryMediaCount', {count:item.media.length})].filter(Boolean).join(' · ')
  const label = backend === 'y' && task?.state === 'completed' ? '' : task?.label
  const detail = el('small', '', [metadata, label].filter(Boolean).join(' · '))
  detail.dataset.metadata = metadata
  title.append(detail)
  const running = task?.state === 'running' || task?.state === 'stopping'
  const remove = iconButton(running ? 'stop' : 'close', t(running ? 'stop' : 'removeQueueItem'),
    () => controller.queueItemAction(key), state.analysisRunning || state.busy || resolving || task?.state === 'stopping')
  heading.append(title, remove)
  const thumbnail = cover(item.thumbnail, item.duration, state.sourceSiteIconUrl,
    item.playlistIndex != null ? {} : undefined)
  article.append(thumbnail, heading, backend === 'g' ? gallery(result) : videoFields(state, index))
  if (backend === 'g' && task?.percent != null && Number.isFinite(task.percent)) article.append(meter(task.percent))
  return article
}

function meter(value: number) {
  const progress = el('progress')
  progress.max = 100
  progress.value = value
  return progress
}

// Keep the controls and Aura target index alive between progress notifications.
// Admission, queue changes, scope changes and terminal events still render normally.
function updateRunningVideo() {
  const task = state.currentTask
  const before = rendered?.currentTask
  if (!before || task.state !== 'running' || before.state !== 'running'
      || tracks !== renderedTracks || state.helpUrl
      || !/^y:\d+$/.test(task.currentSourceItemKey)) return false
  for (const key of Object.keys(state)) {
    if (key !== 'currentTask' && key !== 'messageText' && rendered[key] !== state[key]) return false
  }
  for (const key of ['id', 'startedAt', 'sourceTabId', 'sourcePageUrl', 'sourceAnalysisStartedAt',
    'currentSourceItemKey', 'itemStoppingKey', 'exportKind', 'completedItems']) {
    if (task[key] !== before[key]) return false
  }
  for (const key of ['queuedSourceItemKeys', 'completedSourceItemKeys', 'stoppedSourceItemKeys']) {
    const oldKeys = before[key] ?? [], keys = task[key] ?? []
    if (oldKeys.length !== keys.length || keys.some((value: string, i: number) => oldKeys[i] !== value)) return false
  }
  const key = task.currentSourceItemKey
  const row = list.querySelector<HTMLElement>(`article[data-key="${key}"]`)
  const panel = row?.querySelector('fieldset')
  const detail = row?.querySelector<HTMLElement>('[data-metadata]')
  if (!panel || !detail || !Number.isFinite(task.percent) || task.itemCount !== before.itemCount) return false
  const active = itemTaskState(state, Number(key.slice(2)), key)
  if (!active || active.state !== 'running' || active.percent == null) return false
  updateTrackProgress(panel, active)
  updateReadout(detail, [detail.dataset.metadata, active.label].filter(Boolean).join(' · '))
  const message = state.taskNotice ? '' : state.messageText
  if (notice.textContent !== message) updateReadout(notice, message)
  return true
}

function syncPrompt(prompt: HTMLDialogElement | null, reset: boolean) {
  const previous = app.querySelector<HTMLDialogElement>('dialog.standard-prompt')
  if (previous && previous !== prompt) {
    previous.close()
    previous.remove()
  }
  if (reset || prompt) {
    for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) {
      if (dialog !== prompt) dialog.close()
    }
  }
  if (prompt && !prompt.isConnected) {
    app.append(prompt)
    showDialog(prompt)
  }
}

const backends = ['y', 'g'] as const
function analysisRows(s: any) {
  const waiting = backends.filter(key => s.analysisRunning && s.analysisByBackend[key]?.analyzing
    && !s.analysisByBackend[key].items.length)
  // A single source is pending until the Host has selected its tools.
  if (!s.unifiedAnalysis?.request?.routed) waiting.splice(1)
  return backends.filter(key => waiting.includes(key) || s.analysisErrors[key])
}

// Keep the Vitra control mounted across stream frames so its native spinner
// and keyboard focus survive incremental updates. Cancel also bubbles a click.
const analyze = el('vi-button')
const source = sourceUrlField()
const actions = row(source.view, analyze)
actions.classList.add('source-actions')
header.append(actions)
analyze.addEventListener('click', () => {
  if (analyze.getAttribute('state') === 'ready') void controller.analyze().catch(showError)
})
analyze.addEventListener('cancel', () => {
  if (analyze.getAttribute('state') === 'cancel') void controller.stopAnalysis().catch(showError)
})

function syncAnalysisButton(s: any, busy: boolean) {
  const video = s.analysisByBackend.y
  // GUI source probes are locked. Only the Host's playlist reader corresponds
  // to an interruptible batch add, regardless of the URL or number of items.
  const cancellable = s.analysisRunning && !s.analysisStopping && !s.busy
    && video?.analyzing && video.phase === 'readingPlaylist'
  const mode = s.analysisStopping ? 'loading' : cancellable ? 'cancel' : s.analysisRunning ? 'loading'
    : busy || !s.preferencesLoaded || !s.sourceUrl ? 'disabled' : 'ready'
  const label = t(s.analysisStopping ? 'stopping' : cancellable ? 'stop' : 'analyze')
  const hint = mode === 'ready' && s.unifiedAnalysis?.request?.pageAccelerated ? t('pageDataAccelerationHint') : ''
  if (analyze.title !== hint) analyze.title = hint
  if (analyze.getAttribute('state') !== mode || analyze.textContent !== label) {
    analyze.setAttribute('state', mode)
    analyze.toggleAttribute('primary', mode === 'ready')
    analyze.textContent = label
    if (mode === 'ready' || mode === 'disabled') addIcon(analyze, 'search')
  }
  return cancellable
}

function render() {
  pending = false
  const s = state
  if (!s) return
  if (updateRunningVideo()) { rendered = s; return }
  rendered = undefined
  const prompt = renderStandardPrompt(s, controller)
  const busy = s.busy || s.analysisRunning || s.downloadRunning || !!prompt
  syncPrompt(prompt, list.dataset.url !== s.sourceUrl || s.analysisRunning)
  const music = button(t('musicTitle') + ' · ' + tracks.length, () => musicCommand('open'))
  const settings = button(t('settings'), () => openExtensionOptions(s.sourceTabId, s.sourceUrl, undefined), busy)
  addIcon(music, 'music')
  addIcon(settings, 'settings')
  const identity = row(el('strong', 'grow', s.sourceSiteName || 'yt-dlp-gui'), music, settings)
  if (s.sourceSiteIconUrl) {
    const icon = el('img')
    icon.alt = ''
    icon.width = icon.height = 20
    icon.onerror = () => icon.remove()
    icon.src = s.sourceSiteIconUrl
    identity.prepend(icon)
  }
  for (const child of [...header.children]) if (child !== actions) child.remove()
  header.prepend(identity)
  source.update(s)
  actions.querySelector('.add-music')?.remove()
  if (s.recognized?.y && !s.recognized.y.approximate && s.recognized.y.working !== false) {
    analyze.before(musicAddButton(s, tracks, busy || controller.playlistResolving(s), () => state))
  }
  const resolving = controller.playlistResolving(s)
  const cancellable = syncAnalysisButton(s, busy || resolving)
  const playlist = s.analysisByBackend.y
  const reading = s.analysisRunning && (s.playlistScope === 'playlist' || playlist?.phase === 'readingPlaylist'
    || s.unifiedAnalysis?.request?.playlistStart > 1)
  const showToolbar = !prompt && (reading || (s.playlistScope === 'playlist'
    && (playlist?.playlistKind || playlist?.items?.some((item: any) => item.playlistIndex != null))))
  const items = popupResultItems(s)
  // The task can arrive before its analysis snapshot when reopening the popup.
  const taskKey = s.currentTask.currentSourceItemKey || s.currentTask.completedSourceItemKeys?.[0]
  const inlineVideo = items.some(item =>
    item.backend === 'y' && item.key === taskKey && itemTaskState(s, item.index, item.key)?.state === s.currentTask.state)
  const rows = prompt ? [] : analysisRows(s)
  const download = popupDownloadPresentation(s, items)
  list.setAttribute('aria-busy', String(s.analysisRunning && !prompt))
  // The host sends a resolved path. Only abbreviate the conventional desktop location.
  const desktop = /^[a-z]:[\\/]Users[\\/][^\\/]+[\\/]Desktop[\\/]?$/i.test(s.outputDirectory)
  const destination = button(desktop ? t('desktopFolder') : s.outputDirectory || t('downloadLocation'), () => controller.openDirectory(), busy || !s.outputDirectory)
  destination.className = 'path'
  destination.classList.toggle('known-folder', desktop)
  destination.title = s.outputDirectory
  const submit = s.downloadRunning ? button(t('stop'), () => controller.stopDownload()) :
    button(t('download') + (items.length > 1 ? ' · ' + download.selected.length : ''), () => controller.downloadSelected(),
      busy || download.disabled || download.selected.some(row => row.backend === 'y' && s.pendingPlaylistIndex === row.index), true)
  addIcon(submit, s.downloadRunning ? 'square' : 'download')
  footer.replaceChildren(download.browserOnly ? row(el('span','grow', t('browserDownloadDestination')), submit) :
    row(addIcon(button(t('sharedDownloadDirectory'), () => controller.chooseDirectory(), busy), 'folder-open'), destination, submit))
  notice.textContent = inlineVideo && s.taskNotice && (!s.currentTask.exportKind || s.currentTask.state === 'running')
    ? '' : s.messageText || (s.recognitionVisible && !s.unifiedAnalysis && !s.analysisRunning ? s.recognitionText : '') || ''
  if (s.helpUrl) notice.append(button(t('nativeHostGitHub'), () => chrome.tabs.create({url:s.helpUrl})))
  if (list.contains(document.activeElement) && document.activeElement instanceof HTMLInputElement && document.activeElement.type !== 'checkbox'
      && !busy && list.dataset.url === s.sourceUrl) {
    // A different row can finish resolving while this filename is being edited.
    for (const node of list.querySelectorAll<HTMLElement>('article[data-resolution]')) {
      const index = Number(node.dataset.key?.slice(2))
      const item = playlist?.items?.[index]
      const phase = s.pendingPlaylistIndex === index ? 'resolving' : item?.resolution
      if (!item || node.dataset.resolution === phase || node.contains(document.activeElement)) continue
      const result = items.find(row => row.backend === 'y' && row.index === index)
      if (!result) continue
      const next = card(result, items.length, itemTaskState(s, index, result.key))
      next.dataset.slot = node.dataset.slot
      node.replaceWith(next)
    }
    return
  }
  const expanded = new Set([...list.querySelectorAll<HTMLDetailsElement>('details[open]')].map(node => node.dataset.row))
  const sameSource = list.dataset.url === s.sourceUrl
  const position = sameSource ? list.scrollTop : 0
  list.dataset.url = s.sourceUrl
  const body = document.createDocumentFragment()
  // The host only appends complete video items during an analysis. Reuse
  // disabled cards until the final snapshot enables their controls.
  const stream = s.analysisRunning && !prompt && !rows.length
    && items.length > 1 && items.every(result => result.backend === 'y')
    ? s.unifiedAnalysis?.request?.startedAt : null
  const append = sameSource && stream != null && list.dataset.stream === String(stream)
    && streamedCards <= items.length
    && !!list.querySelector(':scope > .playlist-toolbar') === !!showToolbar
  if (!append) lazyCards.disconnect()
  if (showToolbar) {
    const bar = playlistToolbar(s)
    if (append) list.firstElementChild!.replaceWith(bar)
    else body.append(bar)
  }
  list.dataset.stream = stream == null ? '' : String(stream)
  // Keep the same article and thumbnail while its title and fields become ready.
  const shells = new Map<string, HTMLElement>()
  if (!append && sameSource) {
    for (const node of list.querySelectorAll<HTMLElement>('article[data-slot]')) {
      shells.set(node.dataset.slot!, node)
    }
  }
  function addRow(slot: string, next: HTMLElement) {
    next.dataset.slot = slot
    const old = shells.get(slot)
    if (!old) { body.append(next); return }
    const thumbnail = old.querySelector('.thumbnail')
    const incoming = next.querySelector('.thumbnail')
    if (thumbnail && incoming && thumbnail.parentElement?.hidden === incoming.parentElement?.hidden
        && old.querySelector('.site-badge')?.getAttribute('src') === next.querySelector('.site-badge')?.getAttribute('src')
        && thumbnail.getAttribute('src') === incoming.getAttribute('src')
        && old.querySelector('.duration')?.textContent === next.querySelector('.duration')?.textContent) {
      incoming.parentElement!.replaceWith(thumbnail.parentElement!)
    }
    old.className = next.className
    delete old.dataset.key
    delete old.dataset.backend
    delete old.dataset.resolution
    Object.assign(old.dataset, next.dataset)
    old.replaceChildren(...next.childNodes)
    body.append(old)
  }
  for (const backend of rows) {
    if (!s.analysisErrors[backend] && !(reading && backend === 'y')) addRow(backend + ':0', renderAnalysisCard(s, backend,
      backend === 'y' && cancellable ? () => controller.stopAnalysis() : undefined))
  }
  if (reading && !items.length && !prompt) {
    const loading = el('article', 'source-preview playlist-loading')
    const source = sourcePreview(s, playlist || {})
    const title = el('span', 'grow title-text', source.title)
    loading.append(source.thumbnail, row(el('span', 'spinner'), title))
    addRow('y:0', loading)
  }
  if (!items.length && !rows.length && !reading) {
    const preview = el('article', 'source-preview')
    const source = sourcePreview(s)
    const title = el('span','grow title-text',source.title)
    title.title = title.textContent || ''
    preview.append(source.thumbnail, row(title))
    body.append(preview)
  }
  if (items.filter(result => result.backend === 'g').length > 1)
    body.append(button(t('openAllPostsInNewTab'), () => controller.openGalleryAlbumAll()))
  const existing = append ? streamedCards : 0
  streamedCards = items.length
  for (let i = existing; i < items.length; i++) {
    const result = items[i]
    if (i >= 40 && result.backend === 'y' && result.item.resolution === 'basic'
        && s.pendingPlaylistIndex !== result.index && s.currentTask.currentSourceItemKey !== result.key) {
      const shell = el('article', 'playlist-placeholder')
      shell.dataset.key = result.key
      shell.dataset.lazyIndex = String(result.index)
      shell.ariaLabel = result.item.title
      body.append(shell)
      lazyCards.observe(shell)
      continue
    }
    const task = itemTaskState(s, result.index, result.key)
    addRow(result.backend + ':' + result.index, card(result, items.length, task))
  }
  for (const backend of rows) {
    const error = s.analysisErrors[backend]
    if (!error) continue
    body.append(renderAnalysisIssue(backend, error, busy, () => controller.dismissAnalysisError(backend),
      canRetryAnalysis(s, backend, items) ? () => controller.retryAnalysis(backend) : undefined,
      s.analysisByBackend[backend]?.status === 'unavailable'
        ? () => openExtensionOptions(s.sourceTabId, s.sourceUrl, 'about') : undefined))
  }
  if (append) list.append(body)
  else list.replaceChildren(body)
  list.querySelectorAll<HTMLDetailsElement>('details').forEach(node => { node.open = expanded.has(node.dataset.row) })
  list.scrollTop = position
  rendered = s
  renderedTracks = tracks
}
let busySince: number | undefined
let resultAt: number | undefined
function renderFrame() {
  const start = performance.now()
  render()
  if (busySince === undefined || resultAt === undefined || state.analysisRunning) return
  const request = state.unifiedAnalysis?.request
  if (request?.pageAccelerated && request.traceId) {
    const end = performance.now()
    void chrome.runtime.sendMessage({
      type: 'YT_DLP_GUI_PAGE_RENDER', traceId: request.traceId,
      elapsedMs: end - busySince, frameWaitMs: start - resultAt, renderMs: end - start,
    }).catch(() => {})
  }
  busySince = resultAt = undefined
}
function schedule() {
  if (!pending) { pending = true; requestAnimationFrame(renderFrame) }
}
const unsubscribe = controller.subscribe((next: any) => {
  if (next.analysisRunning && !state?.analysisRunning) {
    busySince = performance.now()
    resultAt = undefined
  } else if (!next.analysisRunning && state?.analysisRunning) resultAt = performance.now()
  state = next
  schedule()
})
let libraryChanged = false
function refreshLibrary(library: unknown) {
  if (library && typeof library === 'object' && 'tracks' in library && Array.isArray(library.tracks)) {
    tracks = library.tracks
    schedule()
  }
}
const unwatch = watchLibrary((library: unknown) => { libraryChanged = true; refreshLibrary(library) })
void readLibrary().then(value => { if (!libraryChanged) refreshLibrary(value) }).catch(showError)
void controller.init().catch(showError)
window.addEventListener('pagehide', () => { unsubscribe(); unwatch(); controller.destroy() }, { once: true })
