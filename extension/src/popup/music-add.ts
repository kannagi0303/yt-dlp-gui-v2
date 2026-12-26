import { button, controller, el, row } from './elements'
import { addIcon } from '../shared/icons'
import { showDialog } from '../shared/glass'
import { t } from '../shared/i18n.js'
import { pageDownloadScope } from '../shared/media-download-options.js'
import { canReadAll, playlistBatchSizes } from '../shared/playlist-settings.js'
import { ensureSitePermissions } from '../shared/site-permission-request.js'
import { musicCommand, musicUrlKey } from '../music/music-library.js'
import { videoItemRemoved } from './popup-result-list.js'

type Track = { url:string, title?:string, artist?:string, thumbnail?:string, duration?:number }
function track(item:any): Track {
  return { url:item.url, title:item.title, artist:item.creator || item.artist, thumbnail:item.thumbnail,
    duration:Number.isFinite(item.durationMillis) ? item.durationMillis / 1000 :
      item.duration == null || item.duration === '' ? undefined : Number(item.duration) }
}

let saving = false
async function append(tracks:Track[]) {
  if (saving) return
  saving = true
  try {
    const { added, duplicates, invalid } = await musicCommand('append', { tracks, report:true })
    controller.musicNotice(t('musicAppendResult', { added, duplicates, invalid }))
  } catch {
    controller.musicNotice(t('musicOperationFailed'), true)
  } finally { saving = false }
}

function songs(doc:any):any[] {
  return doc?.request?.playlistScope === 'playlist' ? doc['yt-dlp']?.items || [] : []
}

function chooseMusic(state:any, current:Track | null, exists:boolean, latest:()=>any) {
  const { sourceTabId, sourceUrl:url, playlistSize } = state
  const dialog = el('dialog', 'music-prompt')
  const title = el('strong', '', t('musicAddToPlaylist'))
  const controls = row()
  const error = el('div', 'error')
  const cancel = button(t('standardCancel'), () => dialog.close())
  dialog.append(title, error, controls)
  document.querySelector('vi-theme')!.append(dialog)
  showDialog(dialog)
  let port:chrome.runtime.Port | undefined
  dialog.onclose = () => { port?.disconnect(); dialog.remove() }
  const active = () => dialog.open && latest().sourceUrl === url && latest().sourceTabId === sourceTabId
  const download = state.unifiedAnalysis
  const original = songs(download)
  let doc = original.length ? download : null
  function add(rows:Track[]) {
    if (!active()) return
    dialog.close()
    return append(rows)
  }
  function read(mode:'page'|'all'|'batch' = 'page', size = playlistSize, confirmed = false) {
    const info = doc?.['yt-dlp'].info
    if (mode === 'all' && !confirmed && info.playlistCount > info.playlistConfirmAbove) {
      title.textContent = t('playlistConfirmAll', { total:info.playlistCount })
      controls.replaceChildren(button(t('playlistReadAll'), () => read('all', size, true)), cancel)
      return
    }
    const count = (n:number) => { title.textContent = t('playlistReading', { count:n }) }
    count(songs(doc).length)
    error.textContent = ''
    controls.replaceChildren(el('span','spinner'), cancel)
    void ensureSitePermissions([new URL(url).origin + '/*']).then(granted => {
      if (!active()) return
      if (!granted) return menu(t('permissionRequired'))
      const connection = chrome.runtime.connect({ name:'playlist.music' })
      port = connection
      connection.onDisconnect.addListener(() => {
        if (active() && port === connection) menu(t('nativeAnalysisFailed'))
      })
      connection.onMessage.addListener(reply => {
        if (!active() || port !== connection) return
        if (typeof reply.progress === 'number') return count(reply.progress)
        port = undefined
        connection.disconnect()
        if (!reply.ok) return menu(reply.message || t('nativeAnalysisFailed'))
        const group = reply.data['yt-dlp']
        if (!songs(reply.data).length) return menu(group.info.message || t('nativeAnalysisFailed'))
        doc = reply.data
        // A continuation only extends the preview. Never silently add removed tracks.
        if (complete() && (mode === 'all' || !info)) return add(songs(doc).map(track))
        menu()
      })
      connection.postMessage({ url, sourceTabId, playlistMode:mode, playlistSize:size,
        ...(doc && { playlistStart:info.nextPlaylistStart, previousStartedAt:doc.request.startedAt, fromDownload:doc === download }),
        ...(mode === 'all' && { playlistTotal:info.playlistCount, playlistConfirmed:confirmed }) })
    }).catch(() => menu(t('nativeAnalysisFailed')))
  }
  function complete() {
    const info = doc['yt-dlp'].info
    return doc.request.status === 'completed' && !info.nextPlaylistStart && !info.truncated &&
      !info.warning && !info.repeatedPage && info.playlistKind !== 'dynamic'
  }
  function menu(problem = '') {
    if (!active()) return
    title.textContent = t('musicAddToPlaylist')
    error.textContent = problem
    controls.replaceChildren()
    if (current) controls.append(button(t('musicCurrentSong'), () => add([current]), exists))
    if (!doc) controls.append(button(t('standardPlaylist'), () => read()))
    else {
      const items = songs(doc)
      const info = doc['yt-dlp'].info
      const kept = items.filter((_, i) => i >= original.length || !videoItemRemoved(state, i))
      const removed = kept.length !== items.length
      const full = complete()
      if (!problem) error.textContent = info.warning || doc.request.message || (info.repeatedPage ? t('playlistRepeated')
        : !full && info.truncated && !info.nextPlaylistStart ? t('playlistSafetyLimit') : '')
      if (kept.length && (!full || removed)) controls.append(button(
        t(removed ? 'musicRetained' : 'musicLoaded', { count:kept.length }), () => add(kept.map(track))))
      if (full || canReadAll(info)) controls.append(button(
        t('musicFull', { count:full ? items.length : info.playlistCount }),
        () => full ? add(items.map(track)) : read('all')))
      if (!full && info.nextPlaylistStart) {
        if (!canReadAll(info) && playlistBatchSizes(info).length) controls.append(button(t('playlistBatch'), () => {
          title.textContent = t('playlistBatchSize')
          controls.replaceChildren(...playlistBatchSizes(info).map(n => button(String(n), () => read('batch', n))), cancel)
        }))
        controls.append(button(t('playlistContinue', { count:playlistSize }), () => read()))
      } else if (!full && removed) controls.append(button(t('musicLoaded',{ count:items.length }), () => add(items.map(track))))
    }
    controls.append(cancel)
  }
  // Only reuse a longer music snapshot if it describes the same playlist prefix.
  async function start() {
    controls.replaceChildren(el('span','spinner'), cancel)
    if (!doc || !complete()) {
      const reply = await chrome.runtime.sendMessage({ type:'YT_DLP_GUI_ANALYSIS_SNAPSHOT',
        request:{ musicOnly:true, sourceTabId, url } })
      const cached = reply?.data?.data
      const rows = songs(cached)
      if (rows.length > original.length && cached.request.status !== 'analyzing' &&
          original.every((item,i) => item.playlistIndex === rows[i].playlistIndex && item.url === rows[i].url)) doc = cached
    }
    if (!active()) return
    if (!current && !doc) read()
    else menu()
  }
  void start().catch(() => menu(t('musicOperationFailed')))
}

export function musicAddButton(state:any, tracks:Track[], busy:boolean, latest:()=>any) {
  const url = state.sourceUrl
  const scope = pageDownloadScope(url, state.recognized.y.sourceScope)
  const playlist = scope.selectable || scope.value === 'playlist' || songs(state.unifiedAnalysis).length > 0 ||
    /^https?:\/\/(?:[\w-]+\.)*youtube\.com\/playlist\?.*\blist=/.test(url)
  const key = musicUrlKey(url)
  const exists = tracks.some(song => musicUrlKey(song.url) === key)
  const selected = !playlist && exists
  const node = button(t('musicTitle'), () => {
    if (saving || latest().sourceUrl !== url) return
    const item = state.analysisByBackend.y?.items?.find((entry:any) => musicUrlKey(entry.url) === key)
    const page = state.sourcePageSnapshot || {}
    const current = item ? track(item) : { url, title:page.title || state.sourcePageTitle, artist:page.creator,
      thumbnail:page.thumbnailUrl, duration:page.mediaDurationSeconds }
    if (playlist) chooseMusic(state, scope.selectable ? current : null, exists, latest)
    else return append([current])
  }, busy || selected)
  node.className = 'add-music'
  node.title = t(selected ? 'musicAdded' : 'musicAddToPlaylist')
  return addIcon(node, selected ? 'check' : 'plus')
}
