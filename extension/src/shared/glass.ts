const reduced = matchMedia('(prefers-reduced-transparency: reduce)')
const effectsOff = () => reduced.matches || document.querySelector('vi-theme')?.getAttribute('surface') === 'flat'
const loadGlass = () => import('web-vitra/glass')

// Unregistered elements retain their light DOM and CSS fallback on first paint.
export function enableEffects() {
  const load = () => {
    if (effectsOff()) return
    void loadGlass().catch(() => {})
    void import('web-vitra/aura').catch(() => {})
  }
  requestAnimationFrame(() => setTimeout(load, 0))
  function refresh() {
    document.querySelectorAll('vi-aura').forEach(region => region.toggleAttribute('disabled', effectsOff()))
    document.querySelectorAll<HTMLElement>('dialog[open], :popover-open').forEach(layer => overlayRim(layer, true))
    load()
  }
  reduced.addEventListener('change', refresh)
  new MutationObserver(refresh).observe(document.querySelector('vi-theme')!, { attributes:true, attributeFilter:['surface'] })
}

export function aura(...content: Node[]) {
  const region = document.createElement('vi-aura')
  region.setAttribute('reach', '96')
  region.toggleAttribute('disabled', effectsOff())
  region.append(...content)
  return region
}

// Keep Aura's element index intact on frequent player and download ticks.
// Replacing textContent would emit a childList mutation on every tick.
export function updateReadout(node: HTMLElement, value: string) {
  const text = node.firstChild
  if (text instanceof Text && text === node.lastChild) {
    if (text.data !== value) text.data = value
  } else node.replaceChildren(document.createTextNode(value))
}

// Only persistent panels own a displacement map. Never attach one per list item.
export function panel(content: HTMLElement, radius = 8) {
  const surface = document.createElement('vi-glass')
  surface.className = 'glass-panel'
  surface.setAttribute('radius', String(radius))
  surface.setAttribute('blur', '3')
  surface.setAttribute('density', '52')
  surface.setAttribute('saturation', '105')
  surface.setAttribute('bezel', '5')
  surface.setAttribute('thickness', '5')
  surface.setAttribute('shine', '.38')
  surface.setAttribute('ambient', '.28')
  surface.append(content)
  return surface
}

// Top-layer elements sample their own backdrop. Dispose observers and SVG
// definitions when the surface closes, even when it closes during import.
const sessions = new WeakMap<HTMLElement, () => void>()
export function overlayRim(layer: HTMLElement, open: boolean) {
  sessions.get(layer)?.()
  if (!open || effectsOff()) return
  let release: (() => void) | undefined
  const close = () => {
    sessions.delete(layer)
    release?.()
  }
  sessions.set(layer, close)
  requestAnimationFrame(() => {
    void loadGlass().then(({ attachRim }) => {
      if (layer.isConnected && sessions.get(layer) === close && !effectsOff()) release = attachRim(layer)
    }).catch(() => {})
  })
}

export function showDialog(dialog: HTMLDialogElement) {
  dialog.replaceChildren(aura(...dialog.childNodes))
  dialog.showModal()
  overlayRim(dialog, true)
  dialog.addEventListener('close', () => overlayRim(dialog, false), { once: true })
}
