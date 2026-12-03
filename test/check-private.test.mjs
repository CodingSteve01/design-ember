// The guard keeps private words out of this public repository. The tests use invented
// words in a temporary list; the owner's real list is never read here.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { findIn, loadTerms } from '../scripts/check-private.mjs';

const script = new URL('../scripts/check-private.mjs', import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), 'ember-private-'));
const run = (list, message) => {
  const msg = join(dir, 'msg.txt');
  writeFileSync(msg, message);
  return spawnSync('node', [script, '--message', msg], {
    encoding: 'utf8',
    env: { ...process.env, EMBER_PRIVATE_TERMS: list },
  });
};

test('a listed word in a commit message fails with exit 1 and is never printed in full', () => {
  const list = join(dir, 'terms.txt');
  writeFileSync(list, '# comment\nExample Corp\nre:CODE-\\d+\n');
  const r = run(list, 'fix: thing\n\nasked by example corp\n');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /commit message:3 {2}e\*+p/);
  assert.ok(!/example corp/i.test(r.stderr));
});

test('a clean message passes, and a missing list means nothing to check', () => {
  const list = join(dir, 'terms2.txt');
  writeFileSync(list, 'Example Corp\n');
  assert.equal(run(list, 'fix: thing\n').status, 0);
  const none = run(join(dir, 'does-not-exist.txt'), 'asked by example corp\n');
  assert.equal(none.status, 0);
  assert.match(none.stdout, /nothing checked/);
});

test('words match whole and without regard to case', () => {
  const list = join(dir, 'terms3.txt');
  writeFileSync(list, 'Example Corp\n');
  const terms = loadTerms(list);
  assert.deepEqual(findIn('fine\nat EXAMPLE CORP today\nexamplecorporation', terms, 'x'), ['x:2  E**********P']);
});
