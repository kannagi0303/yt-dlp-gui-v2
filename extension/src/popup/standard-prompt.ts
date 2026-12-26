import './prompt.css'
import { t } from '../shared/i18n.js'
import { button, el, row, showError } from './elements'
import type { createPopupController } from './popup-controller.js'

type Prompt = {
  kind: 'tools' | 'videoOrPlaylist' | 'risk' | 'playlist'
  yt?: boolean
  gallery?: boolean
  risk?: boolean
}

export function renderStandardPrompt(state: any, controller: ReturnType<typeof createPopupController>) {
  const request = state.unifiedAnalysis?.request
  const prompt: Prompt | undefined = request?.prompt
  if (!prompt || state.analysisRunning) return null

  // Keep focus and unsent checkbox changes across unrelated popup refreshes.
  const key = JSON.stringify([state.sourceTabId, state.sourceUrl, request.startedAt, prompt.kind])
  const active = document.querySelector<HTMLDialogElement>('dialog.standard-prompt')
  const locked = !!(state.busy || state.downloadRunning)
  if (active?.dataset.request === key && active.ariaBusy === String(locked)) return active

  const dialog = el('dialog', 'standard-prompt')
  dialog.dataset.request = key
  dialog.ariaBusy = String(locked)
  dialog.setAttribute('aria-labelledby', 'prompt-title')
  dialog.setAttribute('aria-describedby', 'prompt-description')
  const title = el('span')
  title.id = 'prompt-title'
  const description = el('span')
  description.id = 'prompt-description'
  const error = el('span', 'error')
  error.setAttribute('role', 'alert')

  let submitting = false
  async function answer(choice: string, tools?: string[]) {
    if (locked || submitting || !dialog.open) return
    submitting = true
    try {
      await controller.answerStandardPrompt(choice, tools)
    } catch (reason) {
      const current = document.querySelector<HTMLDialogElement>('dialog.standard-prompt')
      const alert = current?.querySelector<HTMLElement>('[role=alert]')
      if (current?.dataset.request === key && alert) {
        alert.textContent = reason instanceof Error ? reason.message : String(reason)
      } else showError(reason)
    } finally {
      submitting = false
    }
  }
  dialog.oncancel = event => {
    event.preventDefault()
    void answer('cancel')
  }
  const cancel = button(t('standardCancel'), () => answer('cancel'), locked)
  if (prompt.kind === 'tools') {
    description.textContent = t('standardDualHint')
    title.textContent = t('standardTools')
    const checks = row()
    const selected = new Set<string>()
    const submit = button(t('standardAdd'), () => selected.size ? answer('tools', [...selected]) : undefined, locked)
    for (const [id, name, checked] of [['y', 'yt-dlp', prompt.yt], ['g', 'gallery-dl', prompt.gallery]] as const) {
      const label = el('label')
      const input = el('input')
      input.type = 'checkbox'
      input.disabled = locked
      input.checked = !!checked
      const sync = () => {
        if (input.checked) selected.add(id)
        else selected.delete(id)
        submit.toggleAttribute('disabled', locked || !selected.size)
      }
      input.onchange = sync
      sync()
      label.append(input, name)
      checks.append(label)
    }
    dialog.append(description, title, checks, row(cancel, submit))
  } else {
    const mixed = prompt.kind === 'videoOrPlaylist'
    title.textContent = t('standardPlaylistPrompt')
    description.textContent = t(mixed ? 'standardMixedDescription' : 'standardPlaylistDescription')
    dialog.append(title, el('strong', '', t(mixed ? 'standardMixed' : 'standardPlaylist')))
    if (prompt.kind === 'risk') description.textContent = t('standardRisk')
    else if (prompt.risk) description.textContent += ' ' + t('standardRisk')
    const actions = row()
    if (mixed) actions.append(button(t('standardVideo'), () => answer('current'), locked))
    actions.append(button(t(mixed ? 'standardPlaylist' : 'standardLoad'), () => answer('playlist'), locked), cancel)
    dialog.append(description, actions)
  }
  dialog.append(error)
  return dialog
}
