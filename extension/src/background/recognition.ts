import { createMatcher, validateUrl } from '../matcher/url-matcher.js'
import { t } from '../shared/i18n.js'
import { onDemand } from './wasm'

type Matcher = Awaited<ReturnType<typeof createMatcher>>
export type RecognitionResult = ReturnType<Matcher['classify']>
export type Recognition = { result: RecognitionResult; skipped: number }

// This module belongs to the background service worker. Never persist tab URLs.
const recent = new Map<string, Recognition>()
const maxRecent = 16

async function loadMatcher(): Promise<Matcher> {
  const response = await fetch(chrome.runtime.getURL('resources/extractor-index.json'))
  if (!response.ok) throw new Error(t('matcherIndexLoadFailed'))
  return createMatcher(await response.json())
}

const sharedMatcher = onDemand(loadMatcher)

export async function recognizeUrl(input: string): Promise<Recognition> {
  const url = validateUrl(input)
  const matcher = await sharedMatcher()
  // Look up after awaiting initialization so simultaneous requests also share
  // the first classification. Keep query strings and fragments intact.
  const cached = recent.get(url)
  const value = cached ?? { result: matcher.classify(url), skipped: matcher.failures.length }
  recent.delete(url)
  recent.set(url, value)
  if (recent.size > maxRecent) {
    const oldest = recent.keys().next()
    if (!oldest.done) recent.delete(oldest.value)
  }
  return structuredClone(value)
}

// Native Host validates the original request URL and rejects unknown hint fields.
export async function extractorRecognition(input: string) {
  const { result: { url, y, g } } = await recognizeUrl(input)
  return {
    url,
    yt: y ? {
      sourceScope: y.sourceScope,
      working: y.working ?? null,
      approximate: y.approximate,
    } : null,
    gallery: g ? {
      name: g.name,
      key: g.extractorKey ?? null,
      approximate: g.approximate,
      delegated: g.metadata?.basis === 'upstream-dispatch' && g.metadata?.postRange === 'delegated',
    } : null,
  }
}
