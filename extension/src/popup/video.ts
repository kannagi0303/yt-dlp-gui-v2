import { progressField, updateFields } from './field-progress'
import { button, controller, el, field, iconButton, row, select } from './elements'
import { t } from '../shared/i18n.js'
import { formatSummary } from '../shared/format-display.js'
import { rangeField } from './range-dialog'
import { videoItemViewModel, videoItemLocked, itemOutputRecord, itemTaskState,
  itemAvProgress, itemSubtitleProgress, itemFileNameProgress } from './popup-view-model.js'
import { formatDialog } from './format-dialog'
import { showDialog } from '../shared/glass'
import { subtitleTrackKey, subtitleSummary, subtitleSourceLabel, subtitleSourceKey, subtitleSources,
  subtitleTargets, subtitleTargetLabel, selectedSubtitleTrack } from './subtitle-picker-model.js'
import { pickerOrderedFormats } from './format-picker-display.js'
import { trackExportSelection } from './popup-track-export.js'

function subtitleDialog(tracks: any[], current: any, index: number) {
  const dialog = el('dialog')
  const filters = el('section'), choices = el('div', 'formats')
  const sources = subtitleSources(tracks, 'automatic')
  function show(automatic: boolean, source: string) {
    filters.replaceChildren()
    if (automatic && sources.length) {
      const label = t('subtitleSourceLanguage')
      filters.append(field(label, select(label, sources.map(track => [subtitleSourceKey(track), subtitleSourceLabel(track)]),
        source, value => show(true, value))), el('small', '', t('subtitleTranslationTip')))
    }
    const list = automatic ? subtitleTargets(tracks, source) : tracks.filter(track => !track.automatic)
    choices.replaceChildren()
    if (!list.length) choices.append(el('small', '', t('subtitleEmptyTab')))
    for (const track of list) {
      const label = automatic ? subtitleTargetLabel(track) : subtitleSourceLabel(track)
      const entry = el('button', track === current ? 'active' : '', [label, track.ext].filter(Boolean).join('  '))
      entry.style.whiteSpace = 'pre-wrap'
      entry.onclick = () => { controller.setSubtitle(index, subtitleTrackKey(track)); dialog.close() }
      choices.append(entry)
    }
  }
  const source = subtitleSourceKey(current?.automatic ? current : sources[0] || {})
  dialog.append(row(el('strong','grow',t('subtitles')), button(t('back'), () => dialog.close())),
    row(button(t('noSubtitles'), () => { controller.setSubtitle(index, ''); dialog.close() }),
      button(t('subtitleOriginalTab'), () => show(false, '')),
      button(t('subtitleAutomaticTab'), () => show(true, source))), filters, choices)
  dialog.onclose = () => dialog.remove()
  document.querySelector('vi-theme')!.append(dialog)
  show(current?.automatic ?? tracks.every(track => track.automatic), source)
  showDialog(dialog)
  choices.querySelector('.active')?.scrollIntoView({block:'nearest'})
}

export function updateTrackProgress(panel: HTMLFieldSetElement, task: ReturnType<typeof itemTaskState>) {
  const av = itemAvProgress(task, panel.hasAttribute('data-muxed'))
  const values = {
    video: {visible: av.visible, percent: av.video},
    audio: {visible: av.visible, percent: av.audio},
    subtitle: itemSubtitleProgress(task),
    file: itemFileNameProgress(task),
  }
  updateFields(panel, values)
}

function openFormats(state: any, index: number, model: NonNullable<ReturnType<typeof videoItemViewModel>>, audio: boolean) {
  const { item, choice, selectedVideo } = model
  const allowed = audio ? model.audioFormats : model.videoFormats
  if (audio && selectedVideo?.kind === 'muxed') throw Error(t('audioFromVideo'))
  if (!allowed.length) throw Error(t('noFormats'))
  const id = audio ? choice.audioFormatId : choice.videoFormatId
  const active = allowed.find((x: any) => x.id === id)
  const formats = pickerOrderedFormats(item, allowed, audio, state.analysis.unknownFilesizeFormatPolicy)
  if (active && !formats.includes(active)) formats.unshift(active)
  const tracks = model.audioFormats.filter((track: any) => track.kind === 'audio')
  formatDialog({
    formats, active: id, audio,
    currentVideoExt: selectedVideo?.ext ?? '',
    currentAudio: selectedVideo?.kind === 'muxed' ? selectedVideo.id : choice.audioFormatId,
    audioOptions: tracks.map((track: any) => track.id),
    audioExts: Object.fromEntries(tracks.map((track: any) => [track.id, track.ext ?? ''])),
  }, draft => {
    const videoFormat = audio ? choice.videoFormatId : draft.selected
    const audioFormat = audio ? draft.selected : draft.audio ?? choice.audioFormatId
    controller.setChoice(index, {
      videoFormat, audioFormat,
      // Keep the solver recommendation separate from an explicit container override.
      solverOutput: draft.defaultOutput,
    })
  })
}

// Reuse the final field geometry, but leave format data and pickers uninitialized.
function playlistPreview(index: number, resolving: boolean) {
  const preview = el('div', 'playlist-preview')
  const fields = el('div', 'preview-fields')
  fields.setAttribute('aria-hidden', 'true')
  for (const key of ['summaryVideo', 'summaryAudio']) {
    fields.append(field(t(key), el('span', 'path', t('playlistAutomatic')), el('span', 'icon-action', '⌄')))
  }
  const action = button(t(resolving ? 'playlistAnalyzing' : 'playlistCustomize'),
    () => !resolving && controller.resolvePlaylistItem(index))
  action.className = 'customize-format'
  if (resolving) {
    action.setAttribute('state', 'loading')
    action.setAttribute('aria-busy', 'true')
  }
  preview.append(fields, action)
  return preview
}

export function videoFields(state: any, index: number) {
  const panel = el('fieldset')
  const item = state.analysis.items[index]
  const resolving = item.resolution === 'resolving' || state.pendingPlaylistIndex === index
  panel.disabled = resolving || videoItemLocked(state, index)
  if (resolving || item.resolution === 'basic') {
    if (resolving || !panel.disabled) panel.append(playlistPreview(index, resolving))
  } else if (item.resolution === 'failed') {
    const problem = row(el('small', 'error grow', item.resolutionError || t('playlistResolveFailed')),
      button(t('retryAnalysis'), () => controller.resolvePlaylistItem(index), panel.disabled))
    problem.classList.add('item-resolution')
    problem.setAttribute('role', 'alert')
    panel.append(problem)
  } else {
    appendFormatFields(panel, state, index)
  }
  appendOutputActions(panel, state, index)
  panel.hidden = !panel.hasChildNodes()
  return panel
}

function appendFormatFields(panel: HTMLFieldSetElement, state: any, index: number) {
  const model = videoItemViewModel(state, index)
  if (!model?.choice.contentKind) {
    panel.append(t('noFormats'))
    return
  }
  const { item, choice, outputs, selectedVideo, subtitles } = model
  const task = itemTaskState(state, index)
  panel.toggleAttribute('data-muxed', selectedVideo?.kind === 'muxed')
  const activeTransfer = task?.state === 'running' || task?.state === 'stopping'
  const wrap = activeTransfer ? progressField : (control: HTMLElement) => control
  const exportButton = (kind: string) => {
    const label = t('download') + ' · ' + t(kind === 'video' ? 'summaryVideo' : kind === 'audio' ? 'summaryAudio' : 'subtitles')
    return iconButton('download', label, () => controller.exportTrack(index, kind), panel.disabled ||
      state.analysisRunning || state.downloadRunning || !trackExportSelection(item, choice, kind))
  }
  for (const audio of [false, true]) {
    const allowed = audio ? model.audioFormats : model.videoFormats
    const muxed = audio && selectedVideo?.kind === 'muxed'
    if (!allowed.length && !muxed) continue
    const label = t(audio ? 'summaryAudio' : 'summaryVideo')
    const id = audio ? choice.audioFormatId : choice.videoFormatId
    const active = allowed.find((x: any) => x.id === id)

    const control = muxed ? el('span', 'grow', t('audioFromVideo'))
      : button(active ? active.label || formatSummary(active, audio) : t('noFormats'),
        () => openFormats(state, index, model, audio), panel.disabled)
    if (!muxed) {
      control.className = 'path'
      control.title = control.textContent || ''
    }
    if (muxed && activeTransfer) control.className = 'path'
    const line = field(label, wrap(control, audio ? 'audio' : 'video', label))
    line.append(exportButton(audio ? 'audio' : 'video'))
    panel.append(line)
  }
  if (subtitles.length && choice.contentKind === 'video') {
    const current = selectedSubtitleTrack(subtitles, choice)
    const text = subtitleSummary(current)
    const picker = button(text, () => subtitleDialog(subtitles, current, index), panel.disabled)
    picker.className = 'path'
    picker.title = text
    panel.append(field(t('subtitles'), wrap(picker, 'subtitle', t('subtitles')), exportButton('subtitle')))
  }
  if (model.showRange) panel.append(rangeField(item, index, model, panel.disabled))
  const file = el('input')
  file.value = choice.fileName
  file.setAttribute('aria-label', t('fileName'))
  file.oninput = () => controller.setChoice(index, {fileName: file.value})
  file.onchange = () => file.blur()
  const output = select(t('output'), outputs.map((x: string) => [x, '.' + x]), choice.outputFormat,
    value => controller.setChoice(index, {outputFormat: value}))
  output.className = 'extension'
  output.setAttribute('aria-label', t('output'))
  panel.append(field(t('fileName'), wrap(file, 'file', t('fileName')), output))
  updateTrackProgress(panel, task)
}

function appendOutputActions(panel: HTMLFieldSetElement, state: any, index: number) {
  const record = itemOutputRecord(state, index)
  const line = panel.querySelector('.extension')?.parentElement
  if (!record) {
    // Reserve the same action slot as the track export buttons.
    line?.append(el('span', 'output-slot'))
    return
  }
  let preparing = false
  const toggle = iconButton('output', t('outputActions'), async () => {
    if (preparing) return
    preparing = true
    try {
      const menu = await controller.outputItemAction(index, 'prepare', record)
      if (!menu?.menu || !toggle.isConnected) return
      const dialog = el('dialog', 'output-menu')
      dialog.ariaLabel = t('outputActions')
      const choose = (id: string) => {
        dialog.close()
        return controller.outputItemAction(index, id, record)
      }
      dialog.append(button(t('outputOpenFile'), () => choose('file'), !menu.fileExists),
        button(t('outputOpenFolder'), () => choose('folder'), !menu.folderExists),
        button(t('outputCopyPath'), () => choose('copy')),
        button(t('back'), () => dialog.close()))
      dialog.onclose = () => dialog.remove()
      document.querySelector('vi-theme')!.append(dialog)
      showDialog(dialog)
    } finally { preparing = false }
  }, panel.disabled)
  if (line) line.append(toggle)
  else panel.append(toggle)
}
