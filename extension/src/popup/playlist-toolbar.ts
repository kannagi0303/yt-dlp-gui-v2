import './playlist-toolbar.css'
import { button, controller, el, row } from './elements'
import { showDialog } from '../shared/glass'
import { t } from '../shared/i18n.js'
import { canReadAll, normalizePlaylistSize, playlistBatchSizes } from '../shared/playlist-settings.js'

function chooseBatch(sizes: number[], total?: number) {
  const dialog = el('dialog', 'playlist-batch')
  const label = total == null ? t('playlistBatchSize') : t('playlistConfirmAll', { total })
  dialog.ariaLabel = label
  const controls = row()
  if (total != null) {
    controls.append(button(t('playlistReadAll'), () => {
      dialog.close()
      return controller.loadMorePlaylist('all', undefined, true)
    }))
  } else {
    for (const size of sizes) {
      controls.append(button(String(size), () => {
        dialog.close()
        return controller.loadMorePlaylist('batch', size)
      }))
    }
  }
  controls.append(button(t('standardCancel'), () => dialog.close()))
  dialog.append(el('strong', '', label), controls)
  dialog.onclose = () => dialog.remove()
  document.querySelector('vi-theme')!.append(dialog)
  showDialog(dialog)
}

export function playlistToolbar(state: any): HTMLElement {
  const playlist = state.analysisByBackend.y
  const loaded = playlist?.items?.length ?? 0
  const total = Number.isSafeInteger(playlist?.playlistCount) && playlist.playlistCount > 0
    ? playlist.playlistCount : undefined
  const dynamic = playlist?.playlistKind === 'dynamic'
  const bar = el('div', 'playlist-toolbar')
  const stats = row(
    el('span', '', dynamic ? t('playlistDynamic') : t('playlistTotal', { total: total ?? '—' })),
    el('span', '', t('playlistLoadedCount', { count: loaded })),
  )
  stats.classList.add('grow')
  bar.append(stats)
  if (state.analysisRunning) {
    const stopping = state.analysisStopping
    const stop = button(t(stopping ? 'stopping' : 'stop'), () => controller.stopAnalysis(), stopping || state.busy)
    bar.append(el('span', 'spinner'), el('span', '', t('albumReading')), stop)
  } else if (playlist?.nextPlaylistStart) {
    const locked = state.busy || state.downloadRunning || controller.playlistResolving(state)
    const pageSize = normalizePlaylistSize(state.playlistSize)
    const more = button(t('playlistContinue', { count: pageSize }), () => controller.loadMorePlaylist('page', pageSize), locked)
    if (total && canReadAll(playlist)) {
      bar.append(button(t('playlistReadAll'), () => total > playlist.playlistConfirmAbove
        ? chooseBatch([], total) : controller.loadMorePlaylist('all'), locked))
    } else {
      const sizes = playlistBatchSizes(playlist)
      if (sizes.length) bar.append(button(t('playlistBatch'), () => chooseBatch(sizes), locked))
    }
    bar.append(more)
  } else if (playlist?.truncated && playlist.items.at(-1)?.playlistIndex >= playlist.playlistMaxPosition) {
    bar.append(el('span', 'playlist-done', t('playlistSafetyLimit')))
  } else if (playlist?.status === 'found' && !dynamic && !playlist.warning && !playlist.repeatedPage && !playlist.truncated) {
    bar.append(el('span', 'playlist-done', t('playlistFinished')))
  }
  return bar
}
