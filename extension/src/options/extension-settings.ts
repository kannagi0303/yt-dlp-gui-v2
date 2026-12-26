import { t } from '../shared/i18n.js'
import { ALBUM_WHEEL_KEY, observeAlbumWheelMode } from '../shared/album-preferences.js'
import { PAGE_DATA_ACCELERATION_KEY, pageDataAccelerationEnabled, readPageDataAcceleration } from '../shared/page-data-settings.js'
import { DEFAULT_PLAYLIST_SIZE, PLAYLIST_SIZE_KEY, PLAYLIST_SIZES, normalizePlaylistSize, readPlaylistSize } from '../shared/playlist-settings.js'
import { sitePermissionOrigins } from '../shared/site-domain.js'
import { ensureSitePermissions } from '../shared/site-permission-request.js'
import { takeOptionsSource, optionsSourceUrl } from './options-source.js'
import { el, group, select, row, actionButton, text, request, toggle } from './controls'

function readSource(value: unknown) {
  if (!value || typeof value !== 'object' || !('tabId' in value) || !('origin' in value)
      || typeof value.tabId !== 'number' || !Number.isInteger(value.tabId) || value.tabId < 0
      || typeof value.origin !== 'string') return null
  try {
    const url = new URL(value.origin)
    if (url.origin !== value.origin || !['http:', 'https:'].includes(url.protocol)) return null
    return { tabId: value.tabId, origin: url.origin }
  } catch { return null }
}

function mountAnalysisSettings(parent: HTMLElement) {
  const card = group(parent, t('analyze'))
  const warning = el('p', '', 'warning')
  warning.setAttribute('role', 'alert')
  let current = pageDataAccelerationEnabled(undefined)
  let pending: boolean | undefined
  let revision = 0
  const control = toggle(t(PAGE_DATA_ACCELERATION_KEY), current, async enabled => {
    if (pending !== undefined) { control.checked = pending; return }
    pending = enabled
    control.ariaBusy = 'true'
    warning.textContent = ''
    const before = ++revision
    try {
      await chrome.storage.local.set({ [PAGE_DATA_ACCELERATION_KEY]: enabled })
      if (revision === before) current = enabled
    } catch (error) { warning.textContent = text(error) }
    finally {
      control.checked = current
      pending = undefined
      control.ariaBusy = 'false'
    }
  })
  card.append(control, el('p', t('pageDataAccelerationHint')), warning)
  chrome.storage.onChanged.addListener((changes, area) => {
    const change = changes[PAGE_DATA_ACCELERATION_KEY]
    if (area !== 'local' || !change) return
    revision++
    current = pageDataAccelerationEnabled(change.newValue)
    if (pending === undefined) control.checked = current
  })
  void readPageDataAcceleration().then(enabled => {
    if (!revision) control.checked = current = enabled
  }).catch(error => { if (!revision) warning.textContent = text(error) })
}

function mountPlaylistSettings(parent: HTMLElement) {
  const card = group(parent, t('sharedPlaylist'))
  const label = t('playlistPageSize')
  const warning = el('p', '', 'warning')
  warning.setAttribute('role', 'alert')
  let current = DEFAULT_PLAYLIST_SIZE
  let pending: number | undefined
  let revision = 0
  const menu = select(label, String(current), PLAYLIST_SIZES.map(size => [String(size), String(size)]), async value => {
    if (pending != null) { menu.value = String(pending); return }
    const chosen = normalizePlaylistSize(Number(value))
    pending = chosen
    menu.ariaBusy = 'true'
    warning.textContent = ''
    const before = ++revision
    try {
      await chrome.storage.local.set({ [PLAYLIST_SIZE_KEY]: chosen })
      if (revision === before) current = chosen
    } catch (error) { warning.textContent = text(error) }
    finally {
      menu.value = String(current)
      pending = undefined
      menu.ariaBusy = 'false'
    }
  })
  row(card, label, menu)
  card.append(el('p', t('playlistPageHint')), warning)
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes[PLAYLIST_SIZE_KEY]) return
    revision++
    current = normalizePlaylistSize(changes[PLAYLIST_SIZE_KEY].newValue)
    if (pending == null) menu.value = String(current)
  })
  void readPlaylistSize().then(size => {
    if (revision) return
    current = size
    menu.value = String(size)
  }).catch(error => { if (!revision) warning.textContent = text(error) })
}

function mountAppearance(parent: HTMLElement) {
  const card = group(parent, t('extensionAppearance'))
  const theme = document.querySelector('vi-theme')!
  const problem = el('p', '', 'warning')
  problem.setAttribute('role', 'alert')
  function preference(key:string, attribute:string, choices:string[][]) {
    const value = () => theme.getAttribute(attribute) || choices[0][0]
    const menu = select(t(key), value(), choices, async chosen => {
      if (menu.ariaBusy === 'true') { menu.value = value(); return }
      menu.ariaBusy = 'true'
      problem.textContent = ''
      try { await chrome.storage.local.set({ [key]: chosen }) }
      catch (error) { menu.value = value(); problem.textContent = text(error) }
      finally { menu.ariaBusy = 'false' }
    })
    new MutationObserver(() => { menu.value = value() }).observe(theme, { attributes:true, attributeFilter:[attribute] })
    row(card, t(key), menu)
  }
  preference('extensionSurface', 'surface', [['glass', 'Glass'], ['flat', 'Flat']])
  preference('extensionMode', 'mode', [['light', t('extensionLight')], ['dark', t('extensionDark')]])
  card.append(problem)
}

export function mountExtension(parent: HTMLElement) {
  mountAppearance(parent)
  mountAnalysisSettings(parent)
  mountPlaylistSettings(parent)
  const album = group(parent, t('albumSettings'))
  const problem = el('p', '', 'warning')
  const label = t('albumWheelOperation')
  let current = 'zoom'
  let wheelPending: string | undefined
  const wheel = select(label, current, [['zoom', t('albumWheelZoom')], ['navigate', t('albumWheelNavigate')]], async value => {
    if (wheelPending) { wheel.value = wheelPending; return }
    wheelPending = value
    wheel.ariaBusy = 'true'
    problem.textContent = ''
    try {
      await chrome.storage.local.set({ [ALBUM_WHEEL_KEY]: value })
    } catch (error) {
      wheel.value = current
      problem.textContent = t('albumSettingsFailed', { message: text(error) })
    } finally {
      wheelPending = undefined
      wheel.ariaBusy = 'false'
    }
  })
  wheel.disabled = true
  row(album, label, wheel)
  album.append(el('p', t('albumWheelHint')), problem)
  observeAlbumWheelMode(chrome.storage, (mode: string) => {
    wheel.value = current = mode
    wheel.disabled = false
  }, (error?: unknown) => { problem.textContent = text(error) })

  const card = group(parent, t('saveSiteCookies'))
  const notice = el('p')
  notice.setAttribute('role', 'status')
  let source: {tabId: number, origin: string} | null = null
  let saving = false
  const host = el('strong', t('cookieSaveNoPage'))
  const save = actionButton('save', t('save'), async () => {
    if (saving || !source) return
    const origin = source
    saving = true
    save.ariaBusy = 'true'
    notice.textContent = t('sharedSettingsWorking')
    try {
      const url = await optionsSourceUrl(origin)
      if (!url) throw Error(t('cookieSaveNoPage'))
      if (!await ensureSitePermissions(await sitePermissionOrigins(url))) throw Error(t('permissionRequired'))
      const live = await optionsSourceUrl(origin)
      if (!live) throw Error(t('cookieSaveNoPage'))
      const result = await request('saveBrowserCookies', { url: live, sourceTabId: origin.tabId })
      notice.textContent = t(result.autoUpdateEnabled ? 'cookieSaveSuccess' : 'cookieSaveAutoUpdateUnavailable')
    } catch (error) { notice.textContent = text(error) }
    finally { saving = false; save.ariaBusy = 'false' }
  }, true, true)
  card.append(host, el('p', t('saveSiteCookiesHint')), save, notice)
  async function refresh() {
    try {
      const result = await takeOptionsSource()
      if (result !== undefined) {
        source = readSource(result)
        host.textContent = source ? new URL(source.origin).hostname : t('cookieSaveNoPage')
        save.toggleAttribute('disabled', !source)
        notice.textContent = ''
      }
    } catch (error) { notice.textContent = text(error) }
  }
  void refresh()
  window.addEventListener('focus', refresh)
}
