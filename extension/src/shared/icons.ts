import { paths } from './lucide'

export type IconName = keyof typeof paths

/** Only the bundled Lucide paths are markup. Labels remain ordinary DOM text. */
export function addIcon<T extends HTMLElement>(node: T, name: IconName): T {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('class', 'app-icon')
  svg.innerHTML = paths[name]
  node.prepend(svg)
  return node
}
