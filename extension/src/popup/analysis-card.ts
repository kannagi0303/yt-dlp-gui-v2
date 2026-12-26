import './analysis-card.css'
import { durationLabel } from '../shared/format-display.js'
import { t } from '../shared/i18n.js'
import { youtubePageVideoId } from '../shared/youtube-page-thumbnail.js'
import { button, el, field, iconButton, row } from './elements'

export function cover(url?: string, duration?: string | number, siteIconUrl?: string,
    placeholder?: { fallbacks?: string[] }) {
  const frame = el('div', 'cover')
  const image = el('img', 'thumbnail')
  image.loading = 'lazy'
  image.decoding = 'async'
  image.alt = ''
  image.referrerPolicy = 'no-referrer'
  const candidates = [...new Set([url, ...(placeholder?.fallbacks || [])])]
    .filter((src): src is string => !!src && /^https?:\/\//i.test(src))
  function loadNext() {
    const src = candidates.shift()
    if (src) image.src = src
    else if (placeholder) image.hidden = true
    else frame.hidden = true
  }
  image.onerror = loadNext
  loadNext()
  frame.append(image)
  if (siteIconUrl) {
    const site = el('img', 'site-badge')
    site.alt = ''
    site.onerror = () => site.remove()
    site.src = siteIconUrl
    frame.append(site)
  }
  const clock = durationLabel(duration).replace(/^0(?=\d:)/, '')
  if (clock) frame.append(el('span', 'duration', clock))
  return frame
}

export function sourcePreview(s: any, playlist?: { playlistTitle?: string; playlistThumbnail?: string }) {
  const snapshot = s.sourcePageSnapshot || {}
  const youtube = !!youtubePageVideoId(s.sourceUrl)
  return {
    title: playlist?.playlistTitle || snapshot.title || s.sourcePageTitle || (youtube ? 'YouTube' : s.sourceUrl),
    thumbnail: cover(playlist?.playlistThumbnail || snapshot.thumbnailUrl || snapshot.thumbnailCandidates?.[0],
      playlist ? undefined : snapshot.mediaDurationSeconds, s.sourceSiteIconUrl,
      youtube || playlist ? { fallbacks: [snapshot.thumbnailUrl, ...(snapshot.thumbnailCandidates || [])] } : undefined),
  }
}

function pendingFormats() {
  const fields = el('fieldset')
  for (const audio of [false, true]) {
    const label = t(audio ? 'summaryAudio' : 'summaryVideo')
    const picker = button(t(audio ? 'selectAudioFormat' : 'selectVideoFormat'), () => {}, true)
    picker.className = 'path'
    fields.append(field(label, picker, iconButton('download', t('download') + ' · ' + label, () => {}, true)))
  }
  return fields
}

export function renderAnalysisIssue(backend: 'y' | 'g', error: string, locked: boolean,
    dismiss: () => void, retry?: () => void, settings?: () => void) {
  const tool = backend === 'y' ? 'yt-dlp' : 'gallery-dl'
  const issue = row()
  issue.classList.add('analysis-issue')
  issue.dataset.backend = backend
  issue.setAttribute('role', 'alert')
  if (settings) {
    issue.append(el('span', 'grow', t('analysisToolMissing', { tool })), button(t('settings'), settings, locked))
  } else if (retry) {
    const detail = el('details', 'grow')
    detail.dataset.row = 'issue-' + backend
    detail.append(el('summary', '', t('analysisToolFailed', { tool }) + ' · ' + t('sharedToolError')),
      el('div', 'error', error))
    issue.append(detail, button(t('retryAnalysis'), retry, locked))
  } else {
    const message = el('div', 'grow')
    message.append(el('strong', '', tool), el('div', 'error', error))
    issue.append(message)
  }
  issue.append(iconButton('close', t('removeQueueItem'), dismiss, locked))
  return issue
}

export function renderAnalysisCard(s: any, backend: 'y' | 'g', stop?: () => void): HTMLElement {
  const preview = sourcePreview(s)
  const card = el('article', 'analysis-card')
  card.dataset.backend = backend
  card.setAttribute('data-aura-clip', '')
  card.setAttribute('data-aura', 'lip')
  const routed = s.unifiedAnalysis?.request?.routed
  const tool = routed && backend === 'g' ? 'gallery-dl' : ''
  const title = el('span', 'title-text grow', preview.title || tool || t('analyzingPage'))
  title.title = title.textContent || ''
  const heading = row()
  heading.classList.add('analysis-heading')
  const spinner = el('span', 'spinner')
  spinner.setAttribute('role', 'status')
  spinner.ariaLabel = [t('analyzingPage'), tool].filter(Boolean).join(' · ')
  heading.append(spinner, title)
  if (stop) heading.append(iconButton('stop', t('stop'), stop, s.busy || !s.analysisRunning))
  card.append(preview.thumbnail, heading)
  const fields = routed && backend === 'y' ? pendingFormats() : el('fieldset')
  if (tool) fields.append(el('small', 'analysis-tool', tool))
  card.append(fields)
  return card
}
