import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
for (const name of ['xmp', 'solver']) {
  const wasm = spawnSync(process.execPath, [`scripts/build-${name}-wasm.mjs`], { cwd: root, stdio: 'inherit' });
  if (wasm.error) throw wasm.error;
  if (wasm.status !== 0) process.exit(wasm.status ?? 1);
}

process.chdir(root);
await build();
