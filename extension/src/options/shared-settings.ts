import { t } from '../shared/i18n.js'
import { actionButton, button, el, group, row, select, toggle, setText } from './controls'

type Selection = {field: string, value: string}
type Choice = {choice: Selection, compatible: boolean, selected: boolean, request: Selection}
type Conversion = {enabled: boolean, rows: {field: string, choices: Choice[]}[]}
export type Settings = Record<string, any> & {
  downloadConversion?: Conversion
  configFiles?: {name: string, path: string}[]
  conversionChoice?: Selection
  conversionEnabled?: boolean
}

type Edit = (key: string, value: unknown, commit?: boolean) => void

// Keep each control mounted. Bind event handlers to the latest snapshot, including local edits.
export function mountSettings(parent: HTMLElement, advanced: boolean, edit: Edit, command: (action: string) => void) {
  const bindings: (() => void)[] = []
  let data: Settings = {}
  let panel: HTMLElement
  function title(key: string) { panel = group(parent, t(key)) }
  function check(key: string, label: string) {
    const control = toggle(t(label), false, value => edit(key, value))
    panel.append(control)
    bindings.push(() => {
      control.hidden = !(key in data)
      if (control.checked !== !!data[key]) control.checked = !!data[key]
    })
  }
  function menu(key: string, name: string, values: string[][]) {
    const label = t(name)
    const picker = select(label, '', values, value => edit(key, typeof data[key] === 'number' ? Number(value) : value))
    const line = row(panel, label, picker).parentElement!
    bindings.push(() => {
      line.hidden = !(key in data)
      const value = String(data[key] ?? '')
      if (picker.value !== value) picker.value = value
    })
    return picker
  }
  function field(key: string, label: string, hint = '') {
    const input = document.createElement('input')
    input.type = 'text'
    input.dataset.setting = key
    input.spellcheck = false
    input.autocomplete = 'off'
    input.placeholder = hint
    input.setAttribute('aria-label', label)
    input.oninput = () => edit(key, input.value, false)
    input.onchange = () => edit(key, input.value)
    input.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) input.blur() }
    const line = row(panel, label, input).parentElement!
    function sync() {
      line.hidden = !(key in data) || data[key] === null
      const next = data[key] ?? ''
      if ((line.hidden || document.activeElement !== input) && input.value !== next) input.value = next
    }
    input.onblur = sync
    bindings.push(sync)
  }
  function sync(next: Settings) {
    data = next
    for (const update of bindings) update()
  }

  if (!advanced) {
    const folder = group(parent, t('sharedDownloadDirectory'))
    const directory = el('p', '', 'setting-path')
    folder.append(directory, actionButton('folder-open', t('sharedChooseFolder'), () => command('chooseDirectory')))
    const cache = group(parent, t('sharedCache'))
    const modes = [['yt_dlp_default', 'sharedCacheDefault'], ['windows_temp', 'sharedCacheWindows'], ['v2_cache', 'sharedCacheCustom']]
    const picker = select(t('sharedCache'), '', modes.map(([id, name]) => [id, t(name)]), mode => {
      if (mode === 'v2_cache' && (!data.cacheDirectory || data.cacheDirectory === data.cacheDefaultDirectory)) {
        picker.value = data.cacheMode
        command('chooseSharedCacheDirectory')
      } else edit('cacheMode', mode)
    })
    const path = el('p', '', 'setting-path')
    const choose = actionButton('folder-open', t('sharedChooseFolder'), () => command('chooseSharedCacheDirectory'))
    const clear = actionButton('eraser', t('sharedClearCache'), () => {
      if (confirm(t('sharedClearCacheConfirm'))) command('clearSharedCache')
    })
    cache.append(picker, path, choose, el('p', t('sharedCacheRestartHint')), clear)
    title('sharedBehavior')
    check('autoUpdateDependencies', 'sharedAutoUpdateDownloadTools')
    title('desktopPlaylist')
    const playlist = panel!
    check('batchLimitEnabled', 'sharedPlaylistLimit')
    const count = document.createElement('input')
    count.type = 'number'
    count.min = '1'
    count.max = String(Number.MAX_SAFE_INTEGER)
    count.required = true
    count.setAttribute('aria-label', t('sharedPlaylistCount'))
    count.onchange = () => {
      if (count.reportValidity()) edit('batchLimitCount', count.valueAsNumber)
      else count.value = String(data.batchLimitCount)
    }
    function syncCount() {
      const value = String(data.batchLimitCount ?? '')
      if (count.value !== value) count.value = value
    }
    count.onblur = syncCount
    row(playlist, t('sharedPlaylistCount'), count)
    title('sharedFormatList')
    const formats = panel!
    menu('unknownFilesizeFormatPolicy', 'sharedUnknownSizeFormats', [['off', t('sharedUnknownSizeShow')], ['filter', t('sharedUnknownSizeFilter')]])
    bindings.push(() => {
      setText(directory, data.downloadDirectory)
      if (picker.value !== data.cacheMode) picker.value = data.cacheMode
      const custom = data.cacheMode === 'v2_cache'
      setText(path, custom ? data.cacheDirectory : data.cacheMode === 'windows_temp' ? data.cacheWindowsDirectory : data.cacheDefaultDirectory)
      choose.hidden = !custom
      clear.hidden = !data.canClearCache
      playlist.hidden = !('batchLimitEnabled' in data)
      count.disabled = !data.batchLimitEnabled
      if (document.activeElement !== count) syncCount()
      formats.hidden = !('unknownFilesizeFormatPolicy' in data)
    })
    return sync
  }

  title('advancedSource')
  const config = menu('ytDlpConfigPath', 'advancedConfig', [['', t('advancedNone')]])
  bindings.push(() => {
    const choices = (data.configFiles ?? []).map(item => [item.path, item.name])
    const path = data.ytDlpConfigPath || ''
    if (path && !choices.some(([id]) => id === path)) choices.unshift([path, path.split(/[\\/]/).at(-1)])
    if (config.length !== choices.length + 1 || choices.some(([id, label], i) =>
      config.options[i + 1].value !== id || config.options[i + 1].text !== label)) {
      config.length = 1
      for (const [id, label] of choices) config.add(new Option(label, id))
    }
    if (config.value !== path) config.value = path
  })
  check('forceAnalysis', 'advancedForceAnalysis')
  title('advancedNetwork')
  check('proxyEnabled', 'advancedEnableProxy')
  const proxyNotice = el('p', t('sharedProxyDesktopOnly'))
  panel!.append(proxyNotice)
  bindings.push(() => { proxyNotice.hidden = data.proxyUrl !== null })
  field('proxyUrl', t('sharedProxyUrl'), 'protocol://ip:port')
  check('noCheckCertificates', 'advancedSkipCertificate')
  field('impersonate', '--impersonate', 'chrome')
  title('advancedPostProcessing')
  for (const [key, label] of [['thumbnailMode','advancedThumbnail'], ['subtitleMode','advancedSubtitles'], ['chapterMode','advancedChapters']]) {
    menu(key, label, [['off', t('advancedNone')], ['download', t('advancedDownload')], ['embed', t('advancedEmbed')]])
  }
  const unavailable = el('p', t('advancedPostProcessingHostUpdate'))
  panel!.append(unavailable)
  const box = group(parent, t('advancedDownloadConversion'))
  box.addEventListener('click', event => {
    if (box.ariaBusy === 'true') {
      event.preventDefault()
      event.stopPropagation()
    }
  }, true)
  const enable = toggle(t('conversionEnable'), false, value => edit('conversionEnabled', value))
  box.append(enable)
  const labels: Record<string,string> = { auto:t('conversionOriginal'), preserve:t('conversionOriginal'),
    burn:t('conversionBurn'), embed:t('conversionEmbed'), h264:'H.264' }
  const rows = new Map<string, HTMLElement>()
  const buttons = new Map<string, HTMLElement>()
  bindings.push(() => {
    const conversion = data.downloadConversion
    unavailable.hidden = !!conversion
    box.hidden = !conversion
    if (!conversion) return
    box.ariaBusy = String(data.conversionEnabled !== undefined || !!data.conversionChoice)
    const enabled = data.conversionEnabled ?? conversion.enabled
    if (enable.checked !== enabled) enable.checked = enabled
    const pending = data.conversionChoice
    for (const {field, choices} of conversion.rows) {
      let line = rows.get(field)
      if (!line) {
        line = row(box, t('conversion' + field.charAt(0).toUpperCase() + field.slice(1)))
        rows.set(field, line)
      }
      for (const option of choices) {
        const value = option.choice.value
        const id = field + ':' + value
        let b = buttons.get(id)
        if (!b) {
          b = button(labels[value] ?? value.toUpperCase(), () => {
            const current = data.downloadConversion?.rows.find(r => r.field === field)
              ?.choices.find(c => c.choice.value === value)
            if (current) edit('conversionChoice', current.request)
          })
          buttons.set(id, b)
          line.append(b)
        }
        const selected = pending?.field === field ? pending.value === value : option.selected
        b.toggleAttribute('primary', selected)
        if (b.getAttribute('aria-pressed') !== String(selected)) b.setAttribute('aria-pressed', String(selected))
        b.classList.toggle('incompatible', !option.compatible && !selected)
      }
    }
  })
  title('advancedDownloadControl')
  menu('concurrentFragments', 'advancedConcurrentFragments', ['1','2','4','8'].map(n => [n,n]))
  check('liveFromStart', 'advancedLiveFromStart')
  field('limitRate', t('advancedRateLimit'), t('advancedRateLimitHint'))
  check('chapterCompatibilityMode', 'advancedChapterCompatibility')
  check('alwaysShowDownloadRange', 'alwaysShowDownloadRange')
  menu('fileTimeMode', 'advancedFileTime', [['none', t('advancedFileTimeNone')], ['use_upload_date', t('advancedFileTimeUpload')], ['use_download_time', t('advancedFileTimeDownload')]])
  check('useAria2', 'advancedUseAria2')
  return sync
}
