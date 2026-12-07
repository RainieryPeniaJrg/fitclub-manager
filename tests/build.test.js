import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = ['index.html', 'assets/styles.css', 'src/app.js', 'src/rules.js', 'src/state.js', 'src/views.js'];

test('build funciona en ruta con espacios y acentos y entrega solo archivos públicos', () => {
  const directory = mkdtempSync(join(tmpdir(), 'fit club ñ-'));
  try {
    for (const file of ['scripts/build.js', ...files]) {
      mkdirSync(dirname(join(directory, file)), { recursive: true });
      cpSync(join(root, file), join(directory, file));
    }
    const result = spawnSync(process.execPath, [join(directory, 'scripts/build.js')], { cwd: directory, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    for (const file of files) {
      assert.equal(existsSync(join(directory, 'dist', file)), true, `falta ${file}`);
      assert.deepEqual(readFileSync(join(directory, 'dist', file)), readFileSync(join(directory, file)));
    }
    assert.equal(existsSync(join(directory, 'README.md')), false);
    assert.equal(existsSync(join(tmpdir(), encodeURIComponent(basename(directory)))), false, 'no crear ruta codificada junto al proyecto');
  } finally {
    rmSync(directory, { recursive: true, force: true });
    rmSync(join(tmpdir(), encodeURIComponent(basename(directory))), { recursive: true, force: true });
  }
});
