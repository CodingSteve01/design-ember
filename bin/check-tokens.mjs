#!/usr/bin/env node
// check-tokens.mjs <dir|file>... - Ember's token rule for a product: no literal colour or font size outside
// tokens.css, and balanced braces in every stylesheet (an unbalanced brace silently drops the next rule).
// Reads *.css (except tokens.css) and the <style> blocks of *.vue; with --js also colour literals in *.js/*.ts.
// Output `BLOCK|file: message`, exit 1 on any. Usable from node --test via `findTokenViolations`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const COLOUR = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;
const FONT_SIZE = /font-size:\s*[0-9.]+(px|rem|em|pt)\b/;
const SKIP = new Set(['node_modules', '.nuxt', '.output', 'dist', 'coverage', '.git', 'bin', 'obj']);

const withoutComments = css => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '""');

function* files(path) {
  if (statSync(path).isFile()) return yield path;
  for (const entry of readdirSync(path)) if (!SKIP.has(entry)) yield* files(join(path, entry));
}

function styleOf(path) {
  if (path.endsWith('tokens.css')) return null;
  if (path.endsWith('.css')) return readFileSync(path, 'utf8');
  if (path.endsWith('.vue'))
    return [...readFileSync(path, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  return null;
}

function braceProblem(css) {
  let depth = 0;
  for (const ch of css) {
    depth += ch === '{' ? 1 : ch === '}' ? -1 : 0;
    if (depth < 0) return 'closing brace without opening';
  }
  return depth ? 'unclosed brace' : null;
}

/** Every violation under `paths` as `file: message`. */
export function findTokenViolations(paths, { js = false } = {}) {
  const found = [];
  for (const root of paths) {
    for (const path of files(root)) {
      const style = styleOf(path);
      if (style) {
        const css = withoutComments(style);
        if (COLOUR.test(css)) found.push(`${path}: literal colour, use a token from tokens.css`);
        if (FONT_SIZE.test(css)) found.push(`${path}: literal font size, use var(--fs-…)`);
        const brace = braceProblem(css);
        if (brace) found.push(`${path}: ${brace}`);
      } else if (js && /\.(js|mjs|ts)$/.test(path) && !/\.(test|spec)\./.test(path)) {
        const code = readFileSync(path, 'utf8').replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, '');
        if (COLOUR.test(code)) found.push(`${path}: literal colour in code, resolve a token (themeColor)`);
      }
    }
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const paths = args.filter(a => !a.startsWith('--'));
  if (!paths.length) {
    console.error('usage: check-tokens.mjs [--js] <dir|file>...');
    process.exit(2);
  }
  const found = findTokenViolations(paths, { js: args.includes('--js') });
  console.log(found.length ? found.map(f => `BLOCK|${f}`).join('\n') : 'tokens: ok');
  process.exit(found.length ? 1 : 0);
}
