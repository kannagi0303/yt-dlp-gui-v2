import { defineConfig } from 'vite';
import { pcre2Asset } from './scripts/pcre2-asset.mjs';

export default defineConfig({
  plugins: [pcre2Asset()],
  publicDir: false,
  // Drop the Emscripten Node loader. MV3 workers require static imports.
  define: { 'globalThis.process': 'undefined' },
  build: {
    target: 'es2022',
    outDir: 'chromium/build',
    // The Node-only branch is unreachable above. Do not emit a browser shim for it.
    cssCodeSplit: true,
    rolldownOptions: {
      external: ['node:module'],
      output: { chunkFileNames: 'chunks/[name]-[hash].js', assetFileNames: '[name][extname]' },
    },
    lib: {
      entry: {
        background: 'src/background/main.ts',
        ui: 'src/shared/ui.ts',
        popup: 'src/popup/main.ts',
        options: 'src/options/main.ts',
        album: 'src/album/album.ts',
        music: 'src/music/main.ts',
      },
      formats: ['es'],
      fileName: (_, name) => name + '.js',
    },
  },
});
