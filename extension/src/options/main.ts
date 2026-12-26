import './options.css'
import { aura, panel } from '../shared/glass'
import { t } from '../shared/i18n.js'
import { settingsConnection } from './settings-connection'
import { mountAbout } from './about'
import { actionButton, button, el, request, setText, text } from './controls'
import { mountExtension } from './extension-settings'
import { mountSettings, type Settings } from './shared-settings'

const root = document.getElementById('app')!
root.classList.add('options-view')
document.title = t('settings') + ' · yt-dlp-gui'
const tabs = {extension:'extensionOptionsTab', advanced:'advancedOptionsTab', options:'generalOptionsTab', about:'aboutOptionsTab'}
type Tab = keyof typeof tabs
const nav = el('nav'), local = el('div'), advanced = el('div'), options = el('div'), about = el('div')
const notice = el('div', '', 'notice'), watchNote = el('p')
const heading = el('h1', document.title), saved = el('small')
saved.setAttribute('role', 'status')
heading.append(saved)
notice.setAttribute('role', 'status')
root.append(aura(heading, panel(nav), notice, watchNote, local, advanced, options, about))
mountExtension(local)
let section: Tab = 'extension'
let settings: Settings | undefined
let received = 0
let conversion: Settings | undefined
const forms = {
  advanced: mountSettings(advanced, true, edit, command),
  options: mountSettings(options, false, edit, command),
}
let queue = Promise.resolve()
const drafts = new Map<string, unknown>()
const revisions = new Map<string, number>()

function message(value: string, failed = false) {
  notice.classList.toggle('warning', failed)
  setText(saved, !failed && value === t('sharedSettingsSaved') ? value : '')
  notice.textContent = saved.textContent ? '' : value
  if (failed && drafts.size) notice.append(actionButton('save', t('save'), () => save(Object.fromEntries(drafts))))
}
function failure(error: unknown) { message(t('sharedSettingsFailed', {message: text(error)}), true) }
function accept(value: Settings) {
  for (const key of drafts.keys()) {
    if (value[key] === null || !(key in value)) drafts.delete(key)
  }
  settings = {...value, protocol: value.protocol ?? settings?.protocol,
    applicationVersion: value.applicationVersion ?? settings?.applicationVersion}
  render()
}
const {subscribe, pause, update} = settingsConnection((value, watchUnavailable) => {
  received++
  watchNote.textContent = watchUnavailable ? t('sharedSettingsWatchUnavailable') : ''
  accept(value)
}, reason => {
  watchNote.textContent = t('sharedSettingsFailed', {message: reason})
  watchNote.append(actionButton('refresh-cw', t('sharedReloadSettings'), subscribe))
})
const showAbout = mountAbout(about, pause, subscribe)
window.addEventListener('pagehide', pause)
window.addEventListener('pageshow', event => { if (event.persisted) subscribe() })

function save(fields: Settings, isConversion = false) {
  // An older reply must not clear a more recent draft, even after A → B → A.
  const sent = Object.keys(fields).map(key => [key, revisions.get(key)] as const)
  function settle(failed: boolean) {
    if (isConversion) conversion = undefined
    for (const [key, revision] of sent) {
      if (revision !== revisions.get(key)) continue
      // Keep unsaved text available for correction and the existing Save action.
      if (failed && ['proxyUrl', 'impersonate', 'limitRate'].includes(key)) continue
      drafts.delete(key)
    }
  }
  queue = queue.then(async () => {
    try {
      const value = await update(fields)
      settle(false)
      accept(value)
      message(t('sharedSettingsSaved'))
    } catch (error) {
      settle(true)
      render()
      failure(error)
    }
  })
}
function edit(key: string, value: unknown, commit = true) {
  if (key === 'conversionChoice' || key === 'conversionEnabled') {
    if (!conversion) {
      conversion = {[key]:value}
      save(conversion, true)
    }
    render()
  } else if (settings && Object.hasOwn(settings, key)) {
    revisions.set(key, (revisions.get(key) ?? 0) + 1)
    drafts.set(key, value)
    if (commit) {
      render()
      save({[key]:value})
    }
  }
}
let pending = false
async function command(action: string) {
  if (pending || !settings) return
  pending = true
  message(t('sharedSettingsWorking'))
  try {
    const observed = received
    const result = await request(action)
    message('')
    if (action === 'clearSharedCache') message(t('sharedCacheCleared', {count: result.entries}))
    else if (action === 'chooseDirectory' && result.directory && received === observed)
      accept({...settings, downloadDirectory: result.directory})
    else if (action === 'chooseSharedCacheDirectory' && result.cacheDirectory)
      save({cacheMode:'v2_cache', cacheDirectory:result.cacheDirectory})
  } catch (error) { failure(error) }
  finally { pending = false }
}

function render() {
  advanced.hidden = !settings || section !== 'advanced'
  options.hidden = !settings || section !== 'options'
  if (!settings || section === 'extension') return
  if (section === 'about') { showAbout(settings); return }
  forms[section]({...settings, ...Object.fromEntries(drafts), ...conversion})
}
function open(tab: Tab) {
  section = tab
  for (const node of nav.children) {
    node.toggleAttribute('primary', node.id === tab)
    node.setAttribute('aria-pressed', String(node.id === tab))
  }
  local.hidden = tab !== 'extension'
  saved.hidden = tab === 'extension'
  about.hidden = tab !== 'about'
  notice.hidden = watchNote.hidden = tab === 'extension'
  render()
}
for (const tab of Object.keys(tabs) as Tab[]) {
  const b = button(t(tabs[tab]), () => open(tab))
  b.id = tab
  nav.append(b)
}
open(location.hash === '#about' ? 'about' : 'extension')
watchNote.textContent = t('sharedSettingsWorking')
subscribe()
