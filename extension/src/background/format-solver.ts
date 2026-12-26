import { SOLVER_PORT, type Draft } from '../shared/format-solver'
import { onDemand, wasmBytes } from './wasm'

interface SolverExports extends WebAssembly.Exports {
  memory: WebAssembly.Memory
  solver_alloc(length: number): number
  solver_solve(address: number, length: number): number
  solver_free(address: number, length: number): void
}

const loadSolver = onDemand(async () => {
  const {instance} = await WebAssembly.instantiate(await wasmBytes('resources/format-solver.wasm'), {})
  const api = instance.exports as SolverExports
  const encoder = new TextEncoder()
  const decoder = new TextDecoder()
  return <Result = Draft>(request: object): Result => {
    const bytes = encoder.encode(JSON.stringify(request))
    const input = api.solver_alloc(bytes.length)
    try {
      new Uint8Array(api.memory.buffer, input, bytes.length).set(bytes)
      const result = api.solver_solve(input, bytes.length)
      // The solve call may grow memory. Only obtain output views after it returns.
      const header = new DataView(api.memory.buffer, result, 5)
      const length = header.getUint32(0, true)
      try {
        const payload = decoder.decode(new Uint8Array(api.memory.buffer, result + 5, length))
        if (header.getUint8(4)) throw new Error(payload)
        return JSON.parse(payload)
      } finally { api.solver_free(result, length + 5) }
    } finally { api.solver_free(input, bytes.length) }
  }
})

interface Defaults {
  defaultVideo: string
  defaultAudio: string
  defaultOutput: string
  videoIsMuxed: boolean
  orderedIds: string[]
}

// Use the same worker instance as the picker, before any display sorting.
export async function solvePageFormats<T extends {id: string; kind: string; ranking: object}>(formats: T[]) {
  const solve = await loadSolver()
  // Keep ranking metadata in the page cache and out of Popup/download payloads.
  const items = formats.map(({ranking, ...format}) => format)
  const {orderedIds, ...defaults} = solve<Defaults>({
    action: 'defaults', formats: items.map((format, i) => ({...formats[i].ranking, ...format})),
  })
  const byId = new Map(items.map(format => [format.id, format]))
  const video = byId.get(defaults.defaultVideo)
  const audio = byId.get(defaults.defaultAudio)
  if (!video || !['video', 'muxed'].includes(video.kind) || !defaults.defaultOutput
      || (defaults.videoIsMuxed ? video !== audio : audio?.kind !== 'audio')
      || orderedIds.length !== formats.length) return null
  const ordered: typeof items = []
  for (const id of orderedIds) {
    const format = byId.get(id)
    if (!format) return null
    ordered.push(format)
    byId.delete(id)
  }
  return {...defaults, formats: ordered, formatsSorted: true}
}

export function registerFormatSolver() {
  chrome.runtime.onConnect.addListener(port => {
    if (port.name !== SOLVER_PORT || port.sender?.id !== chrome.runtime.id
        || port.sender.url?.split(/[?#]/, 1)[0] !== chrome.runtime.getURL('popup.html')) return
    let candidates: object | undefined
    let closed = false
    port.onDisconnect.addListener(() => { closed = true; candidates = undefined })
    port.onMessage.addListener(async message => {
      let reply
      try {
        candidates ??= message.candidates
        if (!candidates) throw new Error('Missing format candidates')
        const solve = await loadSolver()
        if (closed) return
        reply = {value: solve({...candidates, ...message.change, filters: message.filters})}
      } catch (error) {
        reply = {error: error instanceof Error ? error.message : 'Format selection failed'}
      }
      if (!closed) port.postMessage(reply)
    })
  })
}
