import assert from 'node:assert/strict';
import test from 'node:test';
import { dataTone, esc, sparkline, sparkPoints, splitBar, splitShares, statTile, usual } from '../js/viz.js';

test('dataTone cycles through the six tones, negative indexes too', () => {
  assert.deepEqual([0, 5, 6, -1].map(dataTone), ['var(--d1)', 'var(--d6)', 'var(--d1)', 'var(--d6)']);
});

test('sparkPoints scales into the box and skips missing values', () => {
  assert.deepEqual(sparkPoints([0, null, 10], 100, 20), [
    [2, 18],
    [98, 2],
  ]);
  assert.deepEqual(sparkPoints([], 10, 10), []);
});

test('sparkline draws nothing for fewer than two points', () => {
  assert.equal(sparkline([5]), '');
  assert.match(sparkline([1, 2, 3], { label: 'a<b' }), /aria-label="a&lt;b"/);
});

test('splitShares drops empty parts and adds up to 100', () => {
  const shares = splitShares([
    { label: 'a', value: 1 },
    { label: 'b', value: 0 },
    { label: 'c', value: 3 },
  ]);
  assert.deepEqual(
    shares.map(s => [s.label, s.share]),
    [
      ['a', 25],
      ['c', 75],
    ],
  );
  assert.equal(splitBar([]), '');
});

test('usual is the median of all but the last value', () => {
  assert.equal(usual([1, 3, 2, 100]), 2);
  assert.equal(usual([4, 6, 0]), 5);
  assert.equal(usual([7]), null);
});

test('statTile links when it has an href and turns red only on alert', () => {
  const tile = statTile({ label: 'Open', values: [2, 4, 3], href: '#/open' });
  assert.match(tile, /^<a class="stat" href="#\/open">/);
  assert.match(tile, /sonst 3/);
  assert.match(statTile({ label: 'x', values: [1], alert: true }), /class="stat is-alert"/);
  assert.equal(esc('<"&>'), '&lt;&quot;&amp;&gt;');
});
