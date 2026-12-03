import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../css/tokens.css', import.meta.url), 'utf8');
const decls = block => Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const between = (start, end) => css.slice(css.indexOf(start), end ? css.indexOf(end, css.indexOf(start)) : undefined);

const dark = decls(between(':root {', '@media'));
const lightMedia = decls(between(":root:not([data-theme='dark'])", ":root[data-theme='light']"));
const lightAttr = decls(between(":root[data-theme='light']"));

test('the two light blocks are identical', () => {
  assert.ok(Object.keys(lightMedia).length > 20);
  assert.deepEqual(lightMedia, lightAttr);
});

test('every colour of the dark theme has a light counterpart', () => {
  const colours = Object.entries(dark)
    .filter(([, v]) => /^#|^rgba?\(/.test(v))
    .map(([k]) => k);
  assert.ok(colours.length > 20);
  assert.deepEqual(
    colours.filter(k => !(k in lightAttr)),
    [],
  );
});

test('the data palette has six tones in both themes', () => {
  for (const theme of [dark, lightAttr])
    assert.deepEqual(
      [1, 2, 3, 4, 5, 6].filter(i => !theme[`--d${i}`]),
      [],
    );
});

test('the other stylesheets use tokens only', async () => {
  const { findTokenViolations } = await import('../bin/check-tokens.mjs');
  assert.deepEqual(findTokenViolations([new URL('../css', import.meta.url).pathname]), []);
});

test('components.css imports every component file, and each exists', async () => {
  const { readdirSync } = await import('node:fs');
  const dir = new URL('../css/components/', import.meta.url);
  const files = readdirSync(dir)
    .filter(f => f.endsWith('.css'))
    .sort();
  const imported = [
    ...readFileSync(new URL('../css/components.css', import.meta.url), 'utf8').matchAll(/components\/([\w-]+\.css)/g),
  ]
    .map(m => m[1])
    .sort();
  assert.ok(files.length >= 10);
  assert.deepEqual(imported, files);
});

test('layers stack by token: sticky table heads, the top bar, overlays', async () => {
  for (const k of ['--z-sticky', '--z-topbar', '--z-overlay']) assert.ok(dark[k], k);
  assert.ok(+dark['--z-sticky'] < +dark['--z-topbar'] && +dark['--z-topbar'] < +dark['--z-overlay']);
  const { readdirSync } = await import('node:fs');
  const dir = new URL('../css/components/', import.meta.url);
  for (const f of readdirSync(dir))
    assert.doesNotMatch(readFileSync(new URL(f, dir), 'utf8'), /z-index:\s*\d/, `${f} uses a fixed z-index`);
});
