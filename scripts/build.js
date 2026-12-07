import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const files = [
  'index.html',
  'assets/styles.css',
  'src/app.js',
  'src/rules.js',
  'src/state.js',
  'src/views.js',
];

rmSync(output, { recursive: true, force: true });
for (const file of files) {
  const destination = join(output, file);
  mkdirSync(dirname(destination), { recursive: true });
  cpSync(join(root, file), destination);
}
console.log(`Maqueta estática: ${files.length} archivos en ${output}`);
