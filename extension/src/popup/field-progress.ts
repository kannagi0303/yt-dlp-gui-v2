import './field-progress.css'

type Track = 'video' | 'audio' | 'subtitle' | 'file'
type Reading = { visible: boolean; percent: number }

// Adapter for GPUI's field(progress) until Web Vitra supports it directly.
export function progressField(control: HTMLElement, track: Track, label: string) {
  const field = document.createElement('div')
  field.className = 'progress-field'
  const fill = document.createElement('span')
  fill.dataset.track = track
  fill.hidden = true
  fill.setAttribute('role', 'progressbar')
  fill.setAttribute('aria-label', label)
  field.append(fill, control)
  return field
}

export function updateFields(panel: HTMLElement, readings: Record<Track, Reading>) {
  for (const fill of panel.querySelectorAll<HTMLElement>('.progress-field > [data-track]')) {
    const { visible, percent } = readings[fill.dataset.track as Track]
    const value = visible && Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0
    if (fill.hidden === !value && (!value || fill.style.width === value + '%')) continue
    fill.hidden = !value
    fill.style.width = value + '%'
    fill.toggleAttribute('data-full', value === 100)
    fill.setAttribute('aria-valuenow', String(value))
  }
}
