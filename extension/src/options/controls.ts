import { t } from '../shared/i18n.js'
import { addIcon } from '../shared/icons'

export async function request(action: string, fields: object = {}) {
  const reply = await chrome.runtime.sendMessage({ type: 'YT_DLP_GUI_NATIVE_REQUEST', request: { action, ...fields } })
  if (!reply?.ok) throw Error(reply?.message || t('hostRejected'))
  return reply.data
}
export function text(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

export function setText(node: HTMLElement, value = '') {
  if (node.textContent !== value) node.textContent = value
}

export function el(tag: string, label = '', cls = '') {
  const node = document.createElement(tag)
  if (label) node.textContent = label
  if (cls) node.className = cls
  return node
}

export function button(label: string, action: () => void, disabled = false, primary = false) {
  const b = el('vi-button', label)
  b.toggleAttribute('primary', primary)
  b.toggleAttribute('disabled', disabled)
  b.onclick = () => { if (!b.hasAttribute('disabled')) action() }
  return b
}

export function actionButton(icon: Parameters<typeof addIcon>[1], ...args: Parameters<typeof button>) {
  const node = button(...args)
  addIcon(node, icon)
  return node
}

export function toggle(label: string, checked: boolean, change: (on: boolean) => void) {
  const control = el('vi-toggle', label) as HTMLElement & {checked: boolean}
  control.checked = checked
  control.addEventListener('change', () => change(control.checked))
  return control
}

export function group(parent: HTMLElement, heading: string) {
  const node = el('section')
  node.setAttribute('data-aura', 'lip')
  node.setAttribute('data-aura-clip', '')
  node.append(el('h2', heading))
  parent.append(node)
  return node
}

export function row(parent: HTMLElement, label: string, ...controls: HTMLElement[]) {
  const line = el('div', '', 'setting-row')
  const actions = el('div', '', 'setting-controls')
  actions.append(...controls)
  line.append(el('span', label), actions)
  parent.append(line)
  return actions
}

export function select(label: string, value: string, choices: string[][], change: (value: string) => void) {
  const field = document.createElement('select')
  field.setAttribute('aria-label', label)
  for (const [id, name] of choices) field.add(new Option(name, id))
  field.value = value
  field.onchange = () => change(field.value)
  return field
}
