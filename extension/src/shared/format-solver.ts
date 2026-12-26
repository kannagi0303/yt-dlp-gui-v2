import { pickerCodec, pickerFps, pickerSampleRate } from '../popup/format-picker-display.js'

export const SOLVER_PORT = 'format-solver'

interface Format {
  id: string
  ext?: string
  kind?: string
  label?: string
  resolution?: string
  dynamicRange?: string
  language?: string
}
interface Input {
  audio: boolean
  formats: Format[]
  active: string
  currentAudio: string
  currentVideoExt: string
  audioExts: Record<string, string>
  audioOptions: string[]
}
type Change = {action:'init'} | {action:'row'; id:string} | {action:'filter'; field:string; value:string}
export interface Draft {
  filters: Record<string, string | null>
  selected: string
  defaultOutput: string | null
  audio: string | null
  matches: string[]
  stages: {field:string; values:string[]; compatible:string[]; selected:string}[]
}

// One dialog per port. Keep only the draft in the page and resend the
// candidates on reconnect if the MV3 worker was suspended between clicks.
export function openFormatSolver(input: Input) {
  const formats = input.formats.map(f => ({
    id: f.id, kind: f.kind, ext: f.ext ?? '', resolution: f.resolution ?? '', dynamicRange: f.dynamicRange ?? '',
    language: f.language?.trim() ?? '', codec: pickerCodec(f, input.audio),
    fps: pickerFps(f), sampleRate: pickerSampleRate(f),
  }))
  let port: chrome.runtime.Port | undefined
  let filters: Draft['filters'] | undefined
  let closed = false
  let pending: {resolve: (value: Draft) => void; reject: (error: Error) => void} | undefined

  function release() {
    port?.disconnect()
    port = undefined
    pending?.reject(new Error('Format solver disconnected'))
    pending = undefined
  }

  function connect() {
    const channel = chrome.runtime.connect({name: SOLVER_PORT})
    channel.onDisconnect.addListener(() => {
      void chrome.runtime.lastError
      if (port === channel) release()
    })
    channel.onMessage.addListener((reply: {value: Draft; error?: string}) => {
      if (port !== channel || !pending) return
      const operation = pending
      pending = undefined
      if (reply.error) operation.reject(new Error(reply.error))
      else {
        filters = reply.value.filters
        operation.resolve(reply.value)
      }
    })
    return channel
  }

  function solve(change: Change): Promise<Draft> {
    return new Promise((resolve, reject) => {
      if (closed || pending) throw new Error('Format solver unavailable')
      const candidates = port ? undefined : {...input, formats}
      port ??= connect()
      pending = {resolve, reject}
      try { port.postMessage({candidates, change, filters}) }
      catch { release() }
    })
  }
  return {solve, close() { closed = true; release() }}
}
