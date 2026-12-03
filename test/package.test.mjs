import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const targets = Object.values(pkg.exports)
  .flatMap(t => (typeof t === 'string' ? [t] : Object.values(t)))
  .filter(t => !t.includes('*') && t !== './package.json');

test('every export points to a file that exists and ships in the package', () => {
  assert.ok(targets.length >= 10);
  const missing = targets.filter(t => !existsSync(new URL(`.${t.slice(1)}`, new URL('../', import.meta.url))));
  const unshipped = targets.filter(t => !pkg.files.some(f => t.slice(2).startsWith(f)));
  assert.deepEqual({ missing, unshipped }, { missing: [], unshipped: [] });
});

test('every JS module has its type declaration', () => {
  for (const [name, t] of Object.entries(pkg.exports)) {
    if (typeof t === 'object') assert.ok(t.types && t.default, `${name} needs types and default`);
  }
});

test('the package is MIT licensed and ships its licence text', () => {
  assert.equal(pkg.license, 'MIT');
  assert.ok(pkg.files.includes('LICENSE'));
  assert.match(readFileSync(new URL('../LICENSE', import.meta.url), 'utf8'), /^MIT License\n\nCopyright \(c\) 2026 \S/);
});

test('the package publishes publicly to the default registry, which trusted publishing requires', () => {
  // semantic-release's npm plugin tries OIDC only when the registry equals its own default exactly
  // (https://registry.npmjs.org/ with the slash), so publishConfig names no registry at all.
  assert.deepEqual(pkg.publishConfig, { access: 'public' });
});

test('releases are cut by semantic-release from main, with the four plugins, and publish publicly', async () => {
  assert.equal(pkg.publishConfig.access, 'public');
  const { default: config } = await import('../release.config.js');
  assert.deepEqual(config.branches, ['main']);
  const names = config.plugins.map(p => (Array.isArray(p) ? p[0] : p));
  assert.deepEqual(names, [
    '@semantic-release/commit-analyzer',
    '@semantic-release/release-notes-generator',
    '@semantic-release/npm',
    '@semantic-release/github',
  ]);
  for (const name of names) assert.ok(pkg.devDependencies[name], `${name} is a devDependency`);
});
