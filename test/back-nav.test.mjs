import assert from 'node:assert/strict';
import test from 'node:test';
import { initBackNav, step, target } from '../js/back-nav.js';
import { crumbs } from '../js/crumbs.js';

test('a drill-down remembers the page it left', () => {
  assert.deepEqual(step([], { from: '#/list', to: '#/item/1' }), ['#/list']);
  assert.deepEqual(step(['#/list'], { from: '#/item/1', to: '#/item/1/log' }), ['#/list', '#/item/1']);
});

test('arriving at the last page of the trail is a step back, also by the browser back button', () => {
  assert.deepEqual(step(['#/list', '#/item/1'], { from: '#/item/1/log', to: '#/item/1' }), ['#/list']);
});

test('a navigation click starts a new trail', () => {
  assert.deepEqual(step(['#/a', '#/b'], { from: '#/c', to: '#/d', navigation: true }), []);
});

test('no change of page leaves the trail as it is, and it keeps at most max pages', () => {
  assert.deepEqual(step(['#/a'], { from: '#/b', to: '#/b' }), ['#/a']);
  assert.deepEqual(step(['#/1', '#/2'], { from: '#/3', to: '#/4' }, 2), ['#/2', '#/3']);
});

test('target skips entries equal to the page shown now', () => {
  assert.deepEqual(target(['#/a', '#/b', '#/b'], '#/b'), { rest: ['#/a'], to: '#/a' });
  assert.deepEqual(target([], '#/x'), { rest: [], to: null });
});

test('initBackNav: the button appears after a drill-down and leads back to the caller with its filter', () => {
  const listeners = {};
  const win = {
    location: { hash: '#/list?env=prod' },
    addEventListener: (type, f) => (listeners[type] = f),
  };
  const button = { hidden: false, addEventListener: (_, f) => (button.click = f) };
  initBackNav({ button, win });
  assert.equal(button.hidden, true);

  const go = to => {
    const from = win.location.hash;
    win.location.hash = to;
    listeners.hashchange({ oldURL: `http://x/${from}` });
  };
  go('#/item/7');
  assert.equal(button.hidden, false);

  button.click();
  assert.equal(win.location.hash, '#/list?env=prod');
});

test('crumbs link every level above and mark the current one', () => {
  const html = crumbs([['Items', '#/items'], ['item-1']]);
  assert.match(html, /<a class="crumb" href="#\/items">Items<\/a>/);
  assert.match(html, /<span class="crumb current" aria-current="page">item-1<\/span>/);
  assert.equal(crumbs([['<b>']]).includes('&lt;b&gt;'), true);
});
