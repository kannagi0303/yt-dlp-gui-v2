import { addIcon, type IconName } from '../shared/icons'
import { t } from '../shared/i18n.js'
import { el } from './elements'

// Keep the exact tab URL for copying. Only the unfocused display is decorated.
function decorate(display: HTMLElement, url: string) {
  const match = /^(https?:\/\/)([^/?#]+)(.*)$/i.exec(url)
  if (!match) { display.textContent = url; return }
  const [, scheme, authority, rest] = match
  display.replaceChildren(el('span', 'url-mark', scheme), el('span', 'url-domain', authority))
  for (const piece of rest.split(/([/?=&])/)) {
    if (piece.length === 1 && '/?=&'.includes(piece)) display.append(el('span', 'url-mark', piece))
    else if (piece) display.append(piece)
  }
}

function badge(icon: IconName, label: string) {
  const mark = addIcon(el('span', 'source-' + icon), icon)
  mark.setAttribute('role', 'img')
  mark.ariaLabel = mark.title = label
  return mark
}

export function sourceUrlField() {
  const view = el('div', 'source-url')
  const site = el('img')
  site.hidden = true
  site.alt = ''
  site.onerror = () => { site.hidden = true }
  const text = el('div', 'url-text')
  const display = el('span', 'url-display')
  display.setAttribute('aria-hidden', 'true')
  const input = el('input')
  input.readOnly = true
  input.ariaLabel = input.placeholder = 'URL'
  input.dir = 'ltr'
  text.append(display, input)
  const badges = el('div', 'url-badges')
  view.append(site, text, badges)
  let last = ''
  function update(s: {
    sourceUrl: string; sourceSiteIconUrl: string
    recognized?: { y?: {sourceScope?: string; working?: boolean}; g?: unknown }
    toolDetection?: {g?: boolean}
  }) {
    if (input.value !== s.sourceUrl) {
      input.value = input.title = s.sourceUrl
      decorate(display, s.sourceUrl)
    }
    if (s.sourceSiteIconUrl && site.getAttribute('src') !== s.sourceSiteIconUrl) {
      site.hidden = false
      site.src = s.sourceSiteIconUrl
    } else if (!s.sourceSiteIconUrl) {
      site.hidden = true
      site.removeAttribute('src')
    }
    const y = s.recognized?.y
    const scope = y?.working === false ? undefined : y?.sourceScope
    const gallery = !!s.recognized?.g && s.toolDetection?.g === true
    const key = scope + '/' + gallery
    if (last === key) return
    last = key
    badges.replaceChildren()
    if (scope === 'single') badges.append(badge('square-play', t('summaryVideo')))
    if (scope === 'playlist') badges.append(badge('list-video', t('standardPlaylist')))
    if (scope === 'any') badges.append(badge('file-video-camera', t('summaryVideo') + ' / ' + t('standardPlaylist')))
    if (gallery) badges.append(badge('images', t('album')))
  }
  return { view, update }
}
