import { SETTINGS_PORT, settingsRequest } from '../shared/settings-protocol.js'
import { t } from '../shared/i18n.js'
import type { Settings } from './shared-settings'

// Background owns the native connection. Each options page owns its subscription
// and at most one write in flight (the form serializes edits).
export function settingsConnection(
  snapshot: (settings: Settings, watchUnavailable: boolean) => void,
  disconnected: (reason: string) => void,
) {
  let port: chrome.runtime.Port | undefined
  let ready = false
  let timer: number | undefined
  let write: {
    id: string
    resolve: (value: Settings) => void
    reject: (error: Error) => void
  } | undefined

  function pause(reason = t('nativeDisconnected')) {
    window.clearTimeout(timer)
    const previous = port
    port = undefined
    ready = false
    write?.reject(Error(reason))
    write = undefined
    previous?.disconnect()
  }

  function subscribe() {
    if (port) return
    window.clearTimeout(timer)
    try {
      const current = chrome.runtime.connect({name: SETTINGS_PORT})
      port = current
      let reason = ''
      current.onMessage.addListener(message => {
        if (current !== port) return
        if (message.type === 'snapshot') {
          ready = true
          snapshot(message.data, !!message.watchUnavailable)
        } else if (message.type === 'error') {
          reason = message.message
          if (message.retry === false) ready = false
        } else if (message.type === 'response' && write && write.id === message.requestId) {
          const pending = write
          write = undefined
          if (message.error) pending.reject(Error(message.error.message || t('hostRejected')))
          else pending.resolve(message.result)
        }
      })
      current.onDisconnect.addListener(() => {
        const error = chrome.runtime.lastError?.message
        if (current !== port) return
        const retry = ready
        const detail = reason || error || t('nativeDisconnected')
        pause(detail)
        disconnected(detail)
        // Retry a lost subscription once, never replay a write with uncertain outcome.
        if (retry) timer = window.setTimeout(subscribe, 1500)
      })
    } catch (error) {
      pause()
      disconnected(error instanceof Error ? error.message : String(error))
    }
  }

  function update(settings: Settings) {
    return new Promise<Settings>((resolve, reject) => {
      if (!port || !ready || write) throw Error(t('nativeDisconnected'))
      const message = settingsRequest('settings.update', {settings})
      write = {id: message.requestId, resolve, reject}
      try { port.postMessage(message) }
      catch (error) { write = undefined; reject(error) }
    })
  }

  return {subscribe, pause: () => pause(), update}
}
