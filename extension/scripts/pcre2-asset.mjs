import ts from 'typescript'

// pcre2-wasm 10.49.3 ships Emscripten SINGLE_FILE. Keep its JS bindings
// static for MV3 but fetch the binary only when createPCRE2() runs.
export function pcre2Asset() {
  return {
    name: 'extension-pcre2-asset',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replaceAll('\\', '/').endsWith('/pcre2-wasm/dist/pcre2.js')) return
      const start = code.indexOf('function findWasmBinary(){return binaryDecode(')
      const end = code.indexOf('function getBinarySync(', start)
      const call = 'wasmBinaryFile??=findWasmBinary()'
      if (start < 0 || end < 0 || !code.includes(call)) this.error('Unknown PCRE2 loader layout')
      const source = ts.createSourceFile(id, code.slice(start, end), ts.ScriptTarget.Latest)
      const literal = source.statements[0]?.body?.statements[0]?.expression?.arguments?.[0]
      if (!literal || !ts.isStringLiteral(literal)) this.error('Missing PCRE2 binary literal')
      // Same byte decoding as Emscripten binaryDecode. Never evaluate package code.
      const bytes = new Uint8Array(literal.text.length)
      for (let i = 0; i < bytes.length; ++i) {
        const c = literal.text.charCodeAt(i)
        bytes[i] = (~c >> 8) & c
      }
      if (!WebAssembly.validate(bytes)) this.error('Invalid PCRE2 asset')
      this.emitFile({type: 'asset', fileName: 'pcre2.wasm', source: bytes})
      const loader = `async function findWasmBinary() {
        const response = await fetch(chrome.runtime.getURL('build/pcre2.wasm'))
        if (!response.ok) throw Error('Cannot load PCRE2')
        return new Uint8Array(await response.arrayBuffer())
      }`
      return code.slice(0, start) + loader + code.slice(end).replace(call, 'wasmBinaryFile??=await findWasmBinary()')
    },
  }
}
