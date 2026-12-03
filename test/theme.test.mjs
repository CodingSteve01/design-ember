import assert from 'node:assert/strict';
import test from 'node:test';
import { applyChartTheme, seriesColors } from '../js/chart-theme.js';
import { applyTheme, effectiveTheme, initThemeToggle } from '../js/theme.js';

function fakeWindow(light) {
  const listeners = [];
  return {
    matchMedia: q => ({ matches: q.includes('light') ? light : !light, addEventListener: (_, f) => listeners.push(f) }),
    listeners,
  };
}
const fakeDocument = () => ({ documentElement: { dataset: {} } });
function fakeButton() {
  const attrs = {};
  let click;
  return {
    dataset: {},
    setAttribute: (k, v) => (attrs[k] = v),
    addEventListener: (_, f) => (click = f),
    click: () => click(),
    attrs,
  };
}

test('the OS decides until the toggle overrides it', () => {
  const doc = fakeDocument();
  const win = fakeWindow(true);
  assert.equal(effectiveTheme(doc, win), 'light');
  applyTheme('dark', doc);
  assert.equal(effectiveTheme(doc, win), 'dark');
  applyTheme(null, doc);
  assert.equal(doc.documentElement.dataset.theme, undefined);
});

test('the toggle switches, reports and gives way to an OS change', () => {
  const doc = fakeDocument();
  const win = fakeWindow(false);
  const button = fakeButton();
  const seen = [];
  initThemeToggle(button, t => seen.push(t), doc, win);
  button.click();
  assert.equal(doc.documentElement.dataset.theme, 'light');
  assert.equal(button.attrs['aria-pressed'], 'false');
  win.listeners[0]();
  assert.equal(doc.documentElement.dataset.theme, undefined);
  assert.deepEqual(seen, ['dark', 'light', 'dark']);
});

test('the toggle names the next state in English unless the button brings its own words', () => {
  const plain = fakeButton();
  initThemeToggle(plain, () => {}, fakeDocument(), fakeWindow(false));
  assert.equal(plain.title, 'Show light');
  const own = fakeButton();
  own.dataset.labelLight = 'Hell';
  own.dataset.labelDark = 'Dunkel';
  initThemeToggle(own, () => {}, fakeDocument(), fakeWindow(false));
  assert.equal(own.title, 'Hell');
  own.click();
  assert.equal(own.title, 'Dunkel');
});

test('applyChartTheme sets quiet defaults from the tokens', () => {
  const d = {
    font: {},
    elements: { line: {}, point: {}, bar: {}, arc: {} },
    scale: { grid: {}, border: {}, ticks: {} },
    plugins: { legend: { labels: {} }, tooltip: {} },
  };
  const resolve = token => `<${token}>`;
  applyChartTheme({ defaults: d }, resolve);
  assert.equal(d.animation, false);
  assert.equal(d.scale.ticks.color, '<--text-muted>');
  assert.equal(d.plugins.legend.position, 'bottom');
  assert.deepEqual(seriesColors(resolve), ['<--d1>', '<--d2>', '<--d3>', '<--d4>', '<--d5>', '<--d6>']);
});
