import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { initStickyOffsets, stickyOffsets } from '../js/sticky-offsets.js';

const css = f => readFileSync(new URL(`../css/components/${f}`, import.meta.url), 'utf8');

test('the bar sticks at --topbar-top; what else sticks stops below it', () => {
  assert.deepEqual(stickyOffsets({ topbar: 56 }), { '--topbar-top': '0px', '--sticky-top': '56px' });
  assert.deepEqual(stickyOffsets({ above: 48, topbar: 56 }), { '--topbar-top': '48px', '--sticky-top': '104px' });
});

test('the top bar is sticky at --topbar-top above all other sticky things, table heads stop below it', () => {
  assert.match(
    css('topbar.css'),
    /\.topbar \{[^}]*position: sticky;[^}]*top: var\(--topbar-top, 0px\);[^}]*z-index: var\(--z-topbar\);/,
  );
  assert.match(css('table.css'), /\.table th \{[^}]*position: sticky;[^}]*top: var\(--sticky-top, 0px\)/);
  // Inside a sideways-scrolling wrapper the wrapper is the sticky frame, so the offset would push the head into rows.
  assert.match(css('table.css'), /\.table-wrap \.table th \{\s*top: 0;/);
});

test('initStickyOffsets counts the strip above the bar only under its media query, and follows resizes', () => {
  const props = {};
  const observed = [];
  let narrow = true;
  const win = {
    document: { documentElement: { style: { setProperty: (k, v) => (props[k] = v) } } },
    matchMedia: () => ({
      get matches() {
        return narrow;
      },
      addEventListener: () => {},
    }),
    ResizeObserver: class {
      constructor(f) {
        this.f = f;
      }
      observe(el) {
        observed.push([el, this.f]);
      }
    },
  };
  const topbar = { offsetHeight: 56 };
  const above = { offsetHeight: 48 };
  initStickyOffsets({ topbar, above, win });
  assert.deepEqual(props, { '--topbar-top': '48px', '--sticky-top': '104px' });

  narrow = false;
  topbar.offsetHeight = 60;
  observed[0][1]();
  assert.deepEqual(props, { '--topbar-top': '0px', '--sticky-top': '60px' });
  assert.equal(observed.length, 2);
});
