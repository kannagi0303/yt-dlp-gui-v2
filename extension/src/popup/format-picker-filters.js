import { button, el } from './elements'
import { t } from '../shared/i18n.js'

// Match desktop/format_filters.rs. Only the decorative path uses measured
// coordinates. The buttons and their column widths are laid out by CSS.
function link(left, right, origin) {
  const x = left.right - origin.left, end = right.left - origin.left
  const y = left.top + left.height / 2 - origin.top
  const target = right.top + right.height / 2 - origin.top
  const dy = target - y
  if (end <= x) return ''
  if (Math.abs(dy) < 1) return `M${x} ${y} H${end}`
  const mid = (x + end) / 2
  const radius = Math.min(14, Math.max(8, Math.abs(dy) / 4), Math.abs(dy) / 2, (end - x) / 2)
  const turn = Math.sign(dy) * radius
  return `M${x} ${y} H${mid - radius} Q${mid} ${y} ${mid} ${y + turn}
    V${target - turn} Q${mid} ${target} ${mid + radius} ${target} H${end}`
}

// Values, compatibility and selection all come from the Rust solver. Keep
// the buttons mounted while the active path changes to preserve keyboard focus.
export function filterColumns(onPick) {
  const view = el('section', 'picker-filters')
  const chain = el('div', 'picker-chain')
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const path = document.createElementNS(svg.namespaceURI, 'path')
  svg.classList.add('picker-links')
  svg.setAttribute('aria-hidden', 'true')
  svg.append(path)
  chain.append(svg)
  view.append(chain)
  const fields = new Map()
  let frame = 0
  function draw() {
    frame = 0
    if (view.hidden || !view.isConnected) return
    const origin = svg.getBoundingClientRect()
    let previous, segments = ''
    for (const column of chain.querySelectorAll('.picker-column')) {
      const current = column.querySelector('vi-button[aria-pressed=true]')?.getBoundingClientRect()
      if (previous && current) segments += link(previous, current, origin)
      previous = current
    }
    path.setAttribute('d', segments)
  }
  // The SVG scrolls with the columns, so scrolling needs no JS work.
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const observer = new ResizeObserver(schedule)
  observer.observe(chain)
  function update(stages) {
    for (const stage of stages) {
      if (!stage.values.length) continue
      let controls = fields.get(stage.field)
      if (!controls) {
        const column = el('div', 'picker-column')
        const label = t(stage.field === 'dynamicRange' ? 'formatDynamicRange' : stage.field)
        column.setAttribute('role', 'group')
        column.ariaLabel = label
        column.append(el('strong', '', label))
        const values = el('div', 'picker-values')
        column.append(values)
        observer.observe(values)
        controls = new Map()
        fields.set(stage.field, controls)
        for (const value of stage.values) {
          const option = button(value, () => onPick(stage.field, value))
          option.replaceChildren(el('span', '', value))
          option.title = value
          controls.set(value, option)
          values.append(option)
        }
        chain.append(column)
      }
      const compatible = new Set(stage.compatible)
      for (const [value, option] of controls) {
        option.ariaPressed = String(value === stage.selected)
        // Conflicts are dimmed but stay selectable for a forced change.
        option.classList.toggle('conflict', !compatible.has(value))
      }
    }
    schedule()
  }
  function destroy() {
    observer.disconnect()
    cancelAnimationFrame(frame)
  }
  return { view, update, destroy }
}
