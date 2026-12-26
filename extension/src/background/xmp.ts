import { instantiateXmp } from '../image/xmp-wasm-runtime.js';
import { XMP_WRITE, type XmpMetadata } from '../shared/xmp-client';
import { onDemand, wasmBytes } from './wasm';

const loadXmp = onDemand(async () => instantiateXmp(await wasmBytes('resources/gallery-xmp.wasm')));

export async function writeXmp(bytes: Uint8Array, metadata: XmpMetadata, expires = Infinity): Promise<Uint8Array<ArrayBuffer>> {
  const write = await loadXmp();
  // Each synchronous WASM call runs in a separate task, even if many images
  // were waiting for the same module. Allow other extension events between them.
  await new Promise<void>(resolve => setTimeout(resolve, 0));
  if (Date.now() >= expires) throw new Error('XMP request expired');
  return write(bytes, metadata);
}

// Only the extension service worker receives ExtendableMessageEvent.
interface WorkerMessage extends Event {
  data: { type: string; bytes: Uint8Array; metadata: XmpMetadata; expires: number };
  source: { url?: string } | null;
  ports: readonly MessagePort[];
  waitUntil(work: Promise<void>): void;
}

export function registerXmpMessages() {
  globalThis.addEventListener('message', (event: Event) => {
    const message = event as WorkerMessage;
    const { data, source, ports } = message;
    if (data?.type !== XMP_WRITE || !source?.url?.startsWith(chrome.runtime.getURL('/')) || !ports.length) return;
    const port = ports[0];
    message.waitUntil((async () => {
      try {
        if (!(data.bytes instanceof Uint8Array) || !Number.isFinite(data.expires)
            || !data.metadata?.archive_key || !data.metadata.fields) throw new Error('Invalid XMP request');
        const bytes = await writeXmp(data.bytes, data.metadata, data.expires);
        port.postMessage({ bytes }, [bytes.buffer]);
      } catch (error) {
        port.postMessage({ error: error instanceof Error ? error.message : 'Could not write XMP' });
      } finally {
        port.close();
      }
    })());
  });
}
