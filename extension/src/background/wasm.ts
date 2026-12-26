// Shared only for this service worker lifetime. Concurrent first callers
// await the same instance, and a failed load can be retried independently.
export function onDemand<T>(load: () => Promise<T>) {
  let current: Promise<T> | undefined
  return () => current ??= load().catch(error => {
    current = undefined
    throw error
  })
}

export async function wasmBytes(path: string): Promise<ArrayBuffer> {
  const response = await fetch(chrome.runtime.getURL(path))
  if (!response.ok) throw new Error('Cannot load ' + path)
  return response.arrayBuffer()
}
