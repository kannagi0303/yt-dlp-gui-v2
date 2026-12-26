export const XMP_WRITE = 'gallery.xmp.write';
export interface XmpMetadata {
  archive_key: string;
  fields: object;
}

// Transfer a copy of the selected view. The caller can still use the original
// if the background stops or the image cannot be tagged.
export async function writeXmp(bytes: Uint8Array, metadata: XmpMetadata): Promise<Uint8Array> {
  const registration = await navigator.serviceWorker.getRegistration();
  const worker = registration?.active;
  if (!worker) throw new Error('XMP service unavailable');

  const { port1, port2 } = new MessageChannel();
  const expires = Date.now() + 30_000;
  let timer: number | undefined;
  try {
    return await new Promise<Uint8Array>((resolve, reject) => {
      timer = window.setTimeout(() => reject(new Error('XMP request timed out')), 30_000);
      port1.onmessageerror = () => reject(new Error('Invalid XMP response'));
      port1.onmessage = ({ data }) => {
        if (data?.bytes instanceof Uint8Array) resolve(data.bytes);
        else reject(new Error(data?.error || 'Could not write XMP'));
      };
      const copy = new Uint8Array(bytes);
      worker.postMessage({ type: XMP_WRITE, bytes: copy, metadata, expires }, [port2, copy.buffer]);
    });
  } finally {
    window.clearTimeout(timer);
    port1.close();
    port2.close();
  }
}
