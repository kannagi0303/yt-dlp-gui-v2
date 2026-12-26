import { createPopupController } from './popup-controller.js'
import { addIcon } from '../shared/icons'

export const controller = createPopupController()
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}
export function button(label: string, action: () => unknown, disabled = false, primary = false) {
  const node = document.createElement('vi-button')
  node.textContent = label
  node.toggleAttribute('disabled', disabled)
  node.toggleAttribute('primary', primary)
  node.onclick = () => {
    if (!disabled) Promise.resolve().then(action).catch(showError)
  }
  return node
}
const glyphs = {download:'download', stop:'square', close:'x', output:'arrow-right'} as const
export function iconButton(name: keyof typeof glyphs, label: string, action: () => unknown, disabled = false) {
  const node = button('', action, disabled)
  node.className = 'icon-action'
  node.ariaLabel = node.title = label
  return addIcon(node, glyphs[name])
}
export function showError(error: unknown) {
  const notice = document.getElementById('notice')
  if (notice) notice.textContent = error instanceof Error ? error.message : String(error)
}
export function select(label: string, options: [string, string][], value: string, change: (v: string) => void) {
  const input = el('select')
  input.setAttribute('aria-label', label)
  for (const [id, title] of options) input.add(new Option(title, id))
  input.value = value
  input.title = input.selectedOptions[0]?.text || ''
  input.onchange = () => change(input.value)
  return input
}
export function row(...children: HTMLElement[]) {
  const group = el('div', 'row')
  group.append(...children)
  return group
}
export function field(label: string, ...children: HTMLElement[]) {
  const line = row(el('span', 'field-label', label), ...children)
  line.classList.add('field-row')
  return line
}
