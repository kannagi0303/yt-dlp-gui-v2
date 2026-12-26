import './range-dialog.css'
import { button, controller, el, field, iconButton, row } from './elements'
import { showDialog } from '../shared/glass'
import { t } from '../shared/i18n.js'
import { durationMillis, formatMillis, rangeSummary, resolvedDownloadSections, snapPlayhead } from '../shared/download-sections.js'
import { parseTimecode } from '../shared/download-time-range.js'
import type { videoItemViewModel } from './popup-view-model.js'

type Model = NonNullable<ReturnType<typeof videoItemViewModel>>
type Span = { startMillis: number; endMillis: number }
type Chapter = { startMillis: number; endMillis?: number; title: string }

export function rangeField(item: any, index: number, model: Model, locked: boolean) {
  const picker = button(model.rangeSummary, () => openRanges(item, index, model), locked)
  picker.className = 'path'
  picker.title = model.rangeSummary
  return field(t('sectionLabel'), picker)
}

function openRanges(item: any, index: number, model: Model) {
  const dialog = el('dialog', 'format-dialog range-dialog')
  dialog.ariaLabel = t('downloadRange')
  const chapters: Chapter[] = item.chapters || []
  const selected = new Set<number>(model.chapterIndices)
  const custom: Span[] = [...model.customTimeRanges]
  const duration = durationMillis(item) || 0
  let playhead = custom[0]?.startMillis ?? 0
  let start: number | undefined, end: number | undefined
  const choice = () => ({ chapterIndices: [...selected].sort((a,b) => a-b), customTimeRanges: custom,
    rangeStartSeconds: null, rangeEndSeconds: null })
  const summary = el('small', 'grow picker-size')
  const error = el('small', 'error')
  const list = el('section', 'formats range-chapters')
  const timeline = el('section', 'range-timeline')
  const chapterTab = button(t('chapters'), () => switchView(true))
  const timeTab = button(t('timeRange'), () => switchView(false))
  const clear = button(t('clearSelection'), () => {
    selected.clear()
    custom.length = 0
    start = end = undefined
    paint()
  })
  const confirm = button(t('confirm'), () => {
    if (!dialog.open || resolvedDownloadSections(item, choice()).length > 300) return
    controller.setChoice(index, choice())
    dialog.close()
  })
  function switchView(byChapter: boolean) {
    chapterTab.ariaPressed = String(byChapter)
    timeTab.ariaPressed = String(!byChapter)
    list.hidden = !byChapter
    timeline.hidden = byChapter
  }
  const checks = chapters.map((chapter, i) => {
    const check = el('input')
    check.type = 'checkbox'
    check.onchange = () => {
      if (check.checked) selected.add(i)
      else selected.delete(i)
      paint()
    }
    const label = el('label', 'row')
    label.append(check, el('span', 'grow', chapter.title), el('small', '', formatMillis(chapter.startMillis)))
    list.append(label)
    return check
  })
  if (!chapters.length) list.append(el('small', '', t('rangeNoChapters')))

  const track = el('div', 'range-track')
  const bands = el('div', 'range-bands')
  const slider = el('input')
  slider.type = 'range'
  slider.max = String(duration)
  slider.ariaLabel = t('rangePlayhead')
  const position = el('input')
  position.ariaLabel = t('rangePlayhead')
  position.title = t('rangePlayhead')
  const percent = (ms: number) => Math.max(0, Math.min(100, ms / duration * 100)) + '%'
  const saved = el('div', 'range-saved')
  const setStart = button(t('rangeSetStart'), () => {
    start = playhead
    if (end != null && end <= start) end = undefined
    paint()
  })
  const setEnd = button(t('rangeSetEnd'), () => {
    if (start != null && playhead > start) end = playhead
    paint()
  })
  const add = button(t('rangeAdd'), () => {
    if (start == null || end == null || end <= start) return
    if (!custom.some(r => r.startMillis === start && r.endMillis === end)) {
      custom.push({ startMillis: start, endMillis: end })
      custom.sort((a,b) => a.startMillis - b.startMillis)
    }
    playhead = end
    start = end = undefined
    paint()
  })
  function seek(ms: number) {
    playhead = ms
    slider.value = String(ms)
    position.value = formatMillis(ms)
    setEnd.toggleAttribute('disabled', start == null || playhead <= start)
  }
  slider.oninput = () => seek(snapPlayhead(slider.valueAsNumber, duration, slider.clientWidth, chapters))
  position.onchange = () => {
    const parts = position.value.trim().match(/^([\d:]+)(?:\.(\d{1,3}))?$/)
    const seconds = parts && parseTimecode(parts[1])
    const ms = seconds == null ? -1 : seconds * 1000 + Number((parts?.[2] || '').padEnd(3, '0'))
    seek(ms >= 0 && ms <= duration ? ms : playhead)
  }
  position.onkeydown = event => { if (event.key === 'Enter') position.blur() }
  if (duration) {
    track.append(bands, slider)
    chapters.forEach((chapter, i) => {
      const mark = el('button', 'chapter-point', chapters.length <= 24 ? String(i + 1) : '')
      mark.style.left = percent(chapter.startMillis)
      mark.title = chapter.title
      mark.ariaLabel = chapter.title
      mark.onclick = () => seek(chapter.startMillis)
      track.append(mark)
    })
    const stamps = row(el('small','',formatMillis(0)), position, el('small','',formatMillis(duration)))
    stamps.classList.add('range-stamps')
    timeline.append(track, stamps, row(setStart, setEnd, add), saved)
  } else timeline.append(el('small', '', t('rangeDurationUnavailable')))

  function band(from: number, to: number, kind: string) {
    const node = el('span', kind)
    node.style.left = percent(from)
    node.style.right = percent(duration - to)
    bands.append(node)
  }
  function paint() {
    const draft = choice()
    const over = resolvedDownloadSections(item, draft).length > 300
    error.textContent = over ? t('rangeLimit') : ''
    confirm.toggleAttribute('disabled', over)
    clear.toggleAttribute('disabled', !selected.size && !custom.length && start == null)
    summary.textContent = rangeSummary(item, draft)
    summary.title = summary.textContent
    checks.forEach((check, i) => {
      check.checked = selected.has(i)
      check.parentElement!.classList.toggle('active', check.checked)
    })
    if (!duration) return
    seek(playhead)
    add.toggleAttribute('disabled', start == null || end == null)
    saved.replaceChildren()
    bands.replaceChildren()
    for (const i of selected) band(chapters[i].startMillis, chapters[i].endMillis ?? duration, 'chapter')
    custom.forEach((r, i) => {
      band(r.startMillis, r.endMillis, 'saved')
      saved.append(row(iconButton('close', t('removeQueueItem'), () => { custom.splice(i, 1); paint() }),
        el('span', '', formatMillis(r.startMillis) + ' – ' + formatMillis(r.endMillis))))
    })
    if (start != null) band(start, end ?? start, 'markers')
  }
  dialog.append(row(button(t('back'), () => dialog.close()), chapterTab, timeTab, clear, summary, confirm),
    error, list, timeline)
  switchView(chapters.length > 0)
  paint()
  dialog.onclose = () => dialog.remove()
  document.querySelector('vi-theme')!.append(dialog)
  showDialog(dialog)
}
