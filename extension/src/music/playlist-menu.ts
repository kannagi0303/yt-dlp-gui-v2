import './playlist-menu.css'
import { addIcon } from '../shared/icons'
import { aura, overlayRim, showDialog } from '../shared/glass'
import { t } from '../shared/i18n.js'
import { musicCommand, musicTrack } from './music-library.js'
import { parseMusicPlaylist, serializeMusicPlaylist } from './music-m3u.js'
import { musicNative } from './music-resolution.js'

export function playlistMenu(getTracks: () => any[], failure: () => void) {
  const anchor = document.createElement('div')
  const menu = document.createElement('div')
  menu.className = 'playlist-menu'
  menu.popover = 'auto'
  const dialog = document.createElement('dialog')
  dialog.className = 'playlist-dialog'
  const message = document.createElement('div')
  message.setAttribute('role', 'alert')
  const input = document.createElement('input')
  input.type = 'url'
  input.placeholder = 'https://'
  input.required = true
  const file = document.createElement('input')
  file.type = 'file'
  file.accept = '.m3u,.m3u8'
  file.hidden = true
  let busy = false

  function button(label: string, action: () => void, primary = false) {
    const node = document.createElement('vi-button')
    node.textContent = label
    node.toggleAttribute('primary', primary)
    node.onclick = () => {
      if (busy || node.hasAttribute('disabled')) return
      if (menu.contains(node)) menu.hidePopover()
      action()
    }
    return node
  }

  function show(title: string, body: HTMLElement, ...actions: HTMLElement[]) {
    const footer = document.createElement('div')
    footer.className = 'playlist-actions'
    footer.append(button(t('cancel'), () => dialog.close()), ...actions)
    message.textContent = ''
    dialog.setAttribute('aria-label', title)
    dialog.replaceChildren(body, message, footer)
    showDialog(dialog)
  }

  dialog.oncancel = event => { if (busy) event.preventDefault() }
  dialog.onclose = () => dialog.replaceChildren()

  async function apply(operation: 'append' | 'replace', tracks: any[]) {
    if (busy) return
    busy = true
    const buttons = dialog.querySelectorAll('vi-button')
    buttons.forEach(node => node.toggleAttribute('disabled', true))
    try {
      await musicCommand(operation, { tracks })
      if (dialog.open) dialog.close()
    } catch {
      if (dialog.open) message.textContent = t('musicOperationFailed')
      else failure()
    } finally {
      busy = false
      buttons.forEach(node => node.toggleAttribute('disabled', false))
    }
  }

  function add() {
    const track = musicTrack({ url: input.value })
    if (!track) { message.textContent = t('musicInvalidUrl'); return }
    void apply('append', [track])
  }
  input.onkeydown = event => { if (event.key === 'Enter' && !event.isComposing) add() }

  async function prepare(read: () => Promise<any[]>) {
    busy = true
    let tracks
    try { tracks = (await read()).map(musicTrack).filter(Boolean) }
    catch { failure(); return }
    finally { busy = false }
    const current = getTracks().length
    if (tracks.length && !current) return apply('append', tracks)
    const body = document.createElement('div')
    if (!tracks.length) {
      body.textContent = t('musicInvalidPlaylist')
      show(t('musicImportTitle'), body)
      return
    }
    body.textContent = t('musicImportCounts', { current, incoming: tracks.length })
    show(t('musicImportTitle'), body,
      button(t('musicReplace'), () => apply('replace', tracks)),
      button(t('musicAdd'), () => apply('append', tracks), true))
  }
  file.onchange = () => {
    const selected = file.files?.[0]
    file.value = ''
    if (selected) void prepare(async () => parseMusicPlaylist(await selected.text()))
  }

  const save = button(t('musicSavePlaylist'), () => {
    const blob = new Blob([serializeMusicPlaylist(getTracks())], { type: 'audio/x-mpegurl;charset=utf-8' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.href = url
    link.download = 'music.m3u8'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  })
  const gui = button(t('musicImportGui'), () => prepare(async () => (await musicNative('readGuiMusic')).tracks))
  gui.hidden = true
  function openAdd() {
    if (busy || dialog.open) return
    const label = document.createElement('label')
    input.value = ''
    label.append(t('musicUrl'), input)
    show(t('musicAdd'), label, button(t('musicAdd'), add, true))
    input.focus()
  }
  menu.append(aura(addIcon(button(t('musicAdd'), openAdd), 'list-plus'),
    addIcon(button(t('musicOpenPlaylist'), () => file.click()), 'folder-open'),
    addIcon(save, 'save'), addIcon(gui, 'list-video')))

  let wasOpen = false
  const more = button('', () => {
    // A pointer click outside the native popover dismisses it before click fires.
    if (wasOpen) { wasOpen = false; menu.hidePopover(); return }
    if (menu.matches(':popover-open')) { menu.hidePopover(); return }
    const rect = more.getBoundingClientRect()
    menu.style.right = Math.max(8, innerWidth - rect.right) + 'px'
    menu.style.bottom = innerHeight - rect.top + 6 + 'px'
    save.toggleAttribute('disabled', !getTracks().length)
    menu.showPopover()
    musicNative('musicImportCapability').then(data => { gui.hidden = data.available !== true })
      .catch(() => { gui.hidden = true })
  })
  more.onpointerdown = () => { wasOpen = menu.matches(':popover-open') }
  more.onkeydown = () => { wasOpen = false }
  addIcon(more, 'ellipsis')
  more.title = t('musicMore')
  more.setAttribute('aria-label', more.title)
  more.setAttribute('aria-expanded', 'false')
  menu.ontoggle = () => {
    const open = menu.matches(':popover-open')
    more.setAttribute('aria-expanded', String(open))
    overlayRim(menu, open)
  }
  anchor.append(more, file, menu)
  document.getElementById('app')!.append(dialog)
  return { anchor, openAdd }
}
