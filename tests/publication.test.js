import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));
const pages = ['index.html', 'assets/styles.css', 'src/app.js', 'src/rules.js', 'src/state.js', 'src/views.js'];
const privateContextPattern = /\/home\/[a-z][a-z0-9_-]+|[a-z][a-z0-9_-]*:\d{5}|tail[0-9a-f]{8}|matr[ií]cula|entrevistad[oa]\s+[A-ZÁÉÍÓÚÑ]/i;

function listFiles(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path, base) : [path.slice(base.length + 1)];
  }).sort();
}

test('Pages contiene solo los seis archivos estáticos y coincide con la fuente', () => {
  assert.deepEqual(listFiles(join(root, 'docs')), pages.toSorted());
  for (const name of pages) {
    assert.deepEqual(readFileSync(join(root, 'docs', name)), readFileSync(join(root, name)), name);
  }
});

test('el propio test no contiene rutas, puertos o tailnet de esta máquina', () => {
  const source = readFileSync(fileURLToPath(import.meta.url), 'utf8');
  assert.doesNotMatch(source, privateContextPattern);
});

test('documentos académicos y datos de origen no entran al repositorio público', () => {
  for (const path of ['AGENTS.md', 'entregables', 'entrega-tecnica', '06_REGISTROS_EQUIPO.md']) {
    assert.equal(existsSync(join(root, path)), false, path);
  }
  const text = ['README.md', 'documentacion/PLAN_IMPLEMENTACION.md', 'documentacion/PR_CASOS.md']
    .map((path) => readFileSync(join(root, path), 'utf8')).join('\n');
  assert.doesNotMatch(text, privateContextPattern);
});
