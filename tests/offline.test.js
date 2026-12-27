import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const list = (dir) =>
  readdirSync(new URL(dir + '/', root), { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => (f.parentPath + '/' + f.name).replaceAll('\\', '/').replace(/\/+/g, '/'))
    .map((p) => p.slice(p.lastIndexOf('/' + dir + '/') + 1));
const cached = [
  ...read('sw.js')
    .match(/const FILES = \[([^\]]*)\]/)[1]
    .matchAll(/'([^']+)'/g),
].map((m) => m[1]);

test('the service worker saves every file the app needs', () => {
  const needed = ['index.html', 'manifest.webmanifest', ...['src', 'samples', 'icons'].flatMap(list)];
  assert.deepEqual([...cached].sort(), needed.sort());
});

test('manifest icons exist', () => {
  for (const icon of JSON.parse(read('manifest.webmanifest')).icons) assert.ok(existsSync(new URL(icon.src, root)), icon.src);
});

test('the Pages workflow publishes every cached file', () => {
  const copied = read('.github/workflows/pages.yml')
    .match(/cp -r (.+) _site\//)[1]
    .split(' ');
  for (const f of [...cached, 'sw.js']) assert.ok(copied.includes(f.split('/')[0]), `${f} is not deployed`);
});
