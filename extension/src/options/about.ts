import { t } from '../shared/i18n.js'
import { actionButton, el, group, row, request, text, setText } from './controls'
import { exportOperationDiagnostics } from './export-operation-diagnostics.js'
import type { Settings } from './shared-settings'

export function mountAbout(parent: HTMLElement, pause: () => void, resume: () => void) {
  group(parent, 'yt-dlp-gui · ' + chrome.runtime.getManifest().version)
  const diag = group(parent, t('optionsDiagnostics'))
  const note = el('p')
  diag.append(actionButton('download', t('optionsExportDiagnostics'), async () => {
    try { await exportOperationDiagnostics(); note.textContent = t('optionsDiagnosticsRequested') }
    catch { note.textContent = t('optionsDiagnosticsFailed') }
  }), note)
  const app = el('div'), tools = el('div')
  parent.append(app, tools)
  let appPort: chrome.runtime.Port | undefined, toolPort: chrome.runtime.Port | undefined
  let update: any, version = '', scheduled = false, updating = false, appError = ''
  let dependencies: any[] = [], active: {action: string, tool?: string} | undefined
  let errors: Record<string,string> = {}, steps: Record<string,any> = {}
  const retry = new Set<string>()
  function connect(appChannel: boolean) {
    const port = chrome.runtime.connect({name: appChannel ? 'yt-dlp-gui-app-update' : 'yt-dlp-gui-dependency-tools'})
    port.onDisconnect.addListener(() => {
      const reason = chrome.runtime.lastError?.message || t('hostRejected')
      if (appChannel) {
        appPort = undefined
        if (updating) { updating = false; appError = reason; renderUpdate() }
      } else {
        toolPort = undefined
        if (active) fail(reason)
      }
    })
    port.onMessage.addListener(reply => {
      if (!reply.ok) {
        if (appChannel) { appError = reply.message || t('hostRejected'); updating = false; renderUpdate() }
        else fail(reply.message || t('hostRejected'))
        return
      }
      const msg = reply.data
      switch (msg.event) {
        case 'dependencyActive': active = msg.request; steps = msg.steps ?? {}; break
        case 'dependencyProgress': steps[msg.progress.tool] = msg.progress; break
        case 'dependencyComplete':
          dependencies = msg.dependencies
          errors = {...errors, ...msg.errors}
          if (active?.tool && errors[active.tool] && active.action === 'updateDependencyTool') retry.add(active.tool)
          active = undefined; steps = {}
          break
        case 'appUpdateActive':
        case 'appUpdateProgress':
          updating = true; update = msg.progress ?? update; renderUpdate(); return
        case 'appUpdateComplete':
          updating = false; update = msg.status; renderUpdate(); return
      }
      renderTools()
    })
    return port
  }
  function fail(message: string) {
    errors[active?.tool ?? 'check'] = message
    if (active?.tool && active.action === 'updateDependencyTool') retry.add(active.tool)
    active = undefined
    steps = {}
    renderTools()
  }
  async function run(action: string, tool?: string) {
    if (active) return
    active = {action, tool}
    if (tool) { delete errors[tool]; retry.delete(tool) } else { errors = {}; retry.clear() }
    renderTools()
    try {
      if (action === 'selectDependencyToolPath') {
        dependencies = (await request(action, {tool})).dependencies
        active = undefined
        renderTools()
      } else {
        toolPort ??= connect(false)
        toolPort.postMessage(active)
      }
    } catch (error) { fail(text(error)) }
  }
  const card = group(tools, t('sharedDependencyTools'))
  card.classList.add('tool-list')
  const check = actionButton('refresh-cw', t('sharedCheckDependencyTools'), () => run('checkDependencyTools'))
  const progress = el('p'), problem = el('p', '', 'warning')
  card.append(check, progress, problem)
  const labels: Record<string,string> = {failed:'sharedDependencyCheckFailed', upToDate:'sharedDependencyUpToDate',
    updateAvailable:'sharedUpdateDependencyTool', installed:'sharedDependencyCheckedInstalled'}
  function mountTool(id: string) {
    const line = row(card, '')
    const root = line.parentElement!
    const name = root.firstElementChild as HTMLElement
    const status = el('span'), activity = el('span')
    const choose = actionButton('folder-open', t('sharedChooseDependencyPath'), () => run('selectDependencyToolPath', id))
    const install = actionButton('download', t('sharedInstallDependencyTool'), () => run('installDependencyTool', id), false, true)
    const upgrade = actionButton('download', t('sharedUpdateDependencyTool'), () => run('updateDependencyTool', id), false, true)
    const details = el('div', '', 'tool-details')
    const path = el('small'), versions = el('small'), warning = el('p', '', 'warning')
    details.append(path, versions, warning)
    line.append(status, choose, install, upgrade, activity, details)
    return { root, sync(tool: any) {
      const running = active?.tool === id
      const step = steps[id]
      setText(name, tool.name)
      setText(status, tool.available ? t('sharedDependencyReady') : tool.required ? t('sharedDependencyMissing') : '')
      setText(activity, !running ? '' : step?.phase === 'Downloading'
        ? t('sharedToolDownloading') + ' ' + (step.percent ?? 0) + '%'
        : t(step?.phase === 'Applying' ? 'sharedToolApplying' : 'sharedSettingsWorking'))
      choose.hidden = install.hidden = !!tool.available
      upgrade.hidden = !tool.available || !(tool.updateAvailable || retry.has(id))
      setText(path, tool.path || '—')
      versions.hidden = !(tool.available && tool.managed)
      if (!versions.hidden) setText(versions, [
        t('sharedDependencyLocalVersion') + ' ' + (tool.localVersion || '—'),
        t('sharedDependencyRemoteVersion') + ' ' + (tool.latestVersion || '—'),
        t(labels[tool.checkStatus] || 'sharedDependencyNotChecked')].join(' · '))
      setText(warning, errors[id])
    }}
  }
  const toolRows = new Map<string, ReturnType<typeof mountTool>>()
  function renderTools() {
    card.ariaBusy = String(!!active)
    setText(progress, active && !active.tool ? t('sharedSettingsWorking') : '')
    setText(problem, errors.check)
    const ids = new Set(dependencies.map(tool => tool.id))
    for (const [id, view] of toolRows) {
      if (!ids.has(id)) { view.root.remove(); toolRows.delete(id) }
    }
    for (const tool of dependencies) {
      let view = toolRows.get(tool.id)
      if (!view) {
        view = mountTool(tool.id)
        toolRows.set(tool.id, view)
      }
      view.sync(tool)
    }
  }
  async function runUpdate(action: string) {
    if (updating) return
    updating = true
    appError = ''
    renderUpdate()
    try {
      if (action === 'applyAppUpdate') {
        pause()
        await request(action)
        scheduled = true
        update = undefined
      } else if (action === 'getAppUpdateStatus') {
        update = await request(action)
        scheduled = false
        if (update.status !== 'Applying') resume()
      } else {
        appPort ??= connect(true)
        appPort.postMessage({action})
        return
      }
    } catch (error) {
      appError = text(error)
      if (action === 'applyAppUpdate') resume()
    }
    updating = false
    renderUpdate()
  }
  const updates = group(app, t('applicationUpdate'))
  const current = el('strong'), state = el('p'), activity = el('p'), warning = el('p', '', 'warning')
  const refresh = actionButton('refresh-cw', t('applicationRefreshUpdateStatus'), () => runUpdate('getAppUpdateStatus'))
  const apply = actionButton('refresh-cw', t('applicationApplyUpdate'), () => runUpdate('applyAppUpdate'), false, true)
  const stage = actionButton('download', '', () => runUpdate('stageAppUpdate'), false, true)
  const stageLabel = el('span')
  stage.append(stageLabel)
  const checkApp = actionButton('refresh-cw', t('sharedCheckDependencyTools'), () => runUpdate('checkAppUpdate'))
  updates.append(current, state, refresh, apply, stage, checkApp, activity, warning)
  updates.hidden = true
  function renderUpdate() {
    updates.hidden = false
    updates.ariaBusy = String(updating)
    setText(current, version)
    const applying = scheduled || update?.status === 'Applying'
    const enabled = !applying && update?.enabled
    setText(state, applying ? t(scheduled ? 'applicationUpdateScheduled' : 'applicationUpdateInProgress') : '')
    refresh.hidden = !applying && (update?.enabled || !appError)
    apply.hidden = !enabled || update.status !== 'PendingRestart'
    stage.hidden = !enabled || update.status !== 'UpdateAvailable'
    if (!stage.hidden) setText(stageLabel, t('sharedUpdateDependencyTool') + ' ' + update.latestVersion)
    checkApp.hidden = !enabled || !apply.hidden || !stage.hidden
    setText(activity, updating ? (update?.status === 'Downloading' && update.progress != null
      ? t('sharedToolDownloading') + ' ' + update.progress + '%' : t('sharedSettingsWorking'))
      : update?.status === 'UpToDate' ? t('applicationUpToDate') : '')
    setText(warning, appError || update?.message)
  }
  let opened = false
  return (settings: Settings) => {
    dependencies = settings.dependencies ?? []
    version = settings.applicationVersion ?? ''
    setText(current, version)
    renderTools()
    if (opened) return
    opened = true
    toolPort = connect(false)
    if (settings.protocol?.capabilities?.includes('application.update.v1')) {
      appPort = connect(true)
      request('getAppUpdateStatus').then(value => {
        if (!updating && !update) update = value
        renderUpdate()
      }).catch(error => { appError = text(error); renderUpdate() })
    } else app.append(el('p', t('applicationUpdateUnavailable')))
  }
}
