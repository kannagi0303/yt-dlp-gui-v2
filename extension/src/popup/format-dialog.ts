import { button, el, row } from './elements'
import { showDialog } from '../shared/glass'
import { addIcon } from '../shared/icons'
import { t } from '../shared/i18n.js'
import { openFormatSolver } from '../shared/format-solver'
import { pickerFilesize, pickerTableCells } from './format-picker-display.js'
import { filterColumns } from './format-picker-filters.js'
import './format-dialog.css'

type Input = Parameters<typeof openFormatSolver>[0]
type Solve = ReturnType<typeof openFormatSolver>['solve']
type Draft = Awaited<ReturnType<Solve>>
let tableMode = false

function formatTable({ formats, audio }: Input, pick: (id: string, commit: boolean) => void) {
  const view = el('section', 'picker-table')
  const columns = audio ? ['language', 'sampleRate', 'codec', 'size']
    : ['resolution', 'formatDynamicRange', 'fps', 'codec', 'size']
  view.classList.toggle('audio', audio)
  const header = el('div')
  header.append(el('span'), ...columns.map(key => el('strong', '', t(key))))
  view.append(header)
  const entries = new Map<string, HTMLButtonElement>()
  for (const format of formats) {
    const entry = el('button')
    entry.title = format.label || format.id
    const marker = el('span')
    if (format.kind === 'muxed') addIcon(marker, 'link')
    entry.append(marker)
    for (const value of pickerTableCells(format, audio)) entry.append(el('span', '', value))
    entry.onclick = event => pick(format.id, event.detail === 2)
    entries.set(format.id, entry)
    view.append(entry)
  }
  let previous: HTMLButtonElement | undefined
  function update(selected: string, reveal: boolean) {
    previous?.setAttribute('aria-pressed', 'false')
    previous = entries.get(selected)
    previous?.setAttribute('aria-pressed', 'true')
    if (reveal) previous?.scrollIntoView({ block: 'nearest' })
  }
  return { view, update }
}

export function formatDialog(input: Input, apply: (draft: Draft) => void) {
  const solver = openFormatSolver(input)
  const dialog = el('dialog', 'format-dialog')
  dialog.ariaLabel = t(input.audio ? 'summaryAudio' : 'summaryVideo')
  const size = el('span', 'grow picker-size')
  const error = el('div', 'error')
  error.setAttribute('role', 'alert')
  const confirm = button(t('confirm'), commit)
  const filterTab = button(t('formatPickerFilter'), () => switchView(false))
  const tableTab = button(t('formatPickerTable'), () => switchView(true))
  const filters = filterColumns((field: string, value: string) => request({ action: 'filter', field, value }))
  let table: ReturnType<typeof formatTable> | undefined
  let draft: Draft | undefined
  let pending = 0
  let queue = Promise.resolve()

  function commit() {
    if (!dialog.open || pending || !draft?.selected) return
    dialog.close()
    apply(draft)
  }

  function switchView(next: boolean) {
    if (tableMode === next || pending || !draft) return
    tableMode = next
    if (!next && draft.selected) request({ action: 'row', id: draft.selected })
    else paint(true)
  }

  function paint(reveal: boolean) {
    filterTab.ariaPressed = String(!tableMode)
    tableTab.ariaPressed = String(tableMode)
    filters.view.hidden = tableMode
    if (tableMode && !table) {
      table = formatTable(input, (id, commit) => request({ action: 'row', id }, commit))
      filters.view.after(table.view)
    }
    if (table) table.view.hidden = !tableMode
    if (!draft) return
    if (tableMode) table?.update(draft.selected, reveal)
    else filters.update(draft.stages)
    const selected = input.formats.find(format => format.id === draft?.selected)
    size.textContent = t('size') + ' ' + (pickerFilesize(selected) || '—')
  }

  // Each change acts on the preceding draft, even when a second click lands
  // before the worker has replied. Never apply an answer to a closed dialog.
  function request(action: Parameters<Solve>[0], accept = false) {
    pending++
    if (action.action === 'init') confirm.setAttribute('state', 'loading')
    confirm.setAttribute('disabled', '')
    dialog.ariaBusy = 'true'
    queue = queue.then(async () => {
      if (!dialog.open) return
      try {
        draft = await solver.solve(action)
        if (!dialog.open) return
        error.textContent = ''
        if (pending === 1) paint(action.action === 'init')
      } catch (reason) {
        if (!dialog.open) return
        draft = undefined
        error.textContent = reason instanceof Error ? reason.message : String(reason)
      } finally {
        pending--
        if (!pending && dialog.open) {
          dialog.ariaBusy = 'false'
          confirm.setAttribute('state', 'ready')
          confirm.toggleAttribute('disabled', !draft?.selected)
          if (accept) commit()
        }
      }
    })
  }

  dialog.append(row(button(t('back'), () => dialog.close()), filterTab, tableTab, size, confirm),
    error, filters.view)
  dialog.onclose = () => { filters.destroy(); solver.close(); dialog.remove() }
  document.querySelector('vi-theme')!.append(dialog)
  showDialog(dialog)
  paint(false)
  request({ action: 'init' })
}
