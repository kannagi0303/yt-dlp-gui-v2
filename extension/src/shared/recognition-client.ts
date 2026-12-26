import type { Recognition } from '../background/recognition';

export const RECOGNIZE_URL = 'url.recognize';
export type RecognitionReply = { ok: true; value: Recognition } | { ok: false; error: string };

// Page-side API. No matcher, WASM or extractor index is imported at runtime.
export async function requestRecognition(url: string): Promise<Recognition> {
  const reply: RecognitionReply = await chrome.runtime.sendMessage({ type: RECOGNIZE_URL, url });
  if (!reply?.ok) throw new Error(reply?.error || 'Background recognition unavailable');
  return reply.value;
}
