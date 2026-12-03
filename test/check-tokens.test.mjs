import assert from 'node:assert/strict';
import test from 'node:test';
import { findTokenViolations } from '../bin/check-tokens.mjs';

const fixture = name => new URL(`./fixtures/${name}`, import.meta.url).pathname;
const names = found => found.map(f => f.slice(f.lastIndexOf('/') + 1)).sort();

test('finds literal colours, font sizes and broken braces in css and vue', () => {
  assert.deepEqual(names(findTokenViolations([fixture('bad')])), [
    'Comp.vue: literal colour, use a token from tokens.css',
    'brace.css: unclosed brace',
    'colours.css: literal colour, use a token from tokens.css',
    'colours.css: literal font size, use var(--fs-…)',
  ]);
});

test('reads colour literals in code only with --js', () => {
  assert.ok(
    names(findTokenViolations([fixture('bad')], { js: true })).includes(
      'code.js: literal colour in code, resolve a token (themeColor)',
    ),
  );
});

test('lets tokens and comments through', () => {
  assert.deepEqual(findTokenViolations([fixture('good')]), []);
});
