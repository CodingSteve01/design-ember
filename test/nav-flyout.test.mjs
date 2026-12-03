import assert from 'node:assert/strict';
import test from 'node:test';
import { flyoutHtml, flyoutPlacement, initNavFlyout, nextIndex } from '../js/nav-flyout.js';

test('the flyout sits right of the rail, level with its main item', () => {
  assert.deepEqual(flyoutPlacement({ anchor: { top: 120 }, edge: 64, height: 150, viewport: 800 }), {
    top: 120,
    left: 70,
  });
});

test('near the bottom the flyout moves up into the viewport, never above its top margin', () => {
  assert.equal(flyoutPlacement({ anchor: { top: 700 }, edge: 64, height: 150, viewport: 800 }).top, 642);
  assert.equal(flyoutPlacement({ anchor: { top: 700 }, edge: 64, height: 900, viewport: 800 }).top, 8);
});

test('the flyout names its main item and marks the sub view shown now', () => {
  const html = flyoutHtml({
    title: 'Items',
    items: [
      { label: 'Items', href: '#/items', current: true },
      { label: 'Archive', href: '#/archive' },
    ],
  });
  assert.match(html, /<div class="nav-flyout-title">Items<\/div>/);
  assert.match(
    html,
    /<a class="nav-flyout-item" href="#\/items" tabindex="-1" title="Items" aria-current="page"><span class="nav-flyout-label">Items<\/span><\/a>/,
  );
  assert.match(
    html,
    /href="#\/archive" tabindex="-1" title="Archive"><span class="nav-flyout-label">Archive<\/span><\/a>/,
  );
  assert.ok(flyoutHtml({ title: '<b>', items: [{ label: 'a&b', href: '#/"x' }] }).includes('&lt;b&gt;'));
  assert.ok(
    flyoutHtml({ title: 't', items: [{ label: 'a&b', href: '#/"x' }] }).includes(
      'href="#/&quot;x" tabindex="-1" title="a&amp;b"><span class="nav-flyout-label">a&amp;b</span>',
    ),
  );
});

test('arrow keys walk the sub views and wrap, Home and End jump, other keys do not move', () => {
  assert.equal(nextIndex('ArrowDown', -1, 3), 0);
  assert.equal(nextIndex('ArrowDown', 2, 3), 0);
  assert.equal(nextIndex('ArrowUp', 0, 3), 2);
  assert.equal(nextIndex('ArrowUp', -1, 3), 2);
  assert.equal(nextIndex('Home', 2, 3), 0);
  assert.equal(nextIndex('End', 0, 3), 2);
  assert.equal(nextIndex('Enter', 0, 3), null);
  assert.equal(nextIndex('ArrowDown', 0, 0), null);
});

// A minimal DOM: enough elements, events and focus for the controller.
class El {
  constructor(doc, cls = '') {
    Object.assign(this, { doc, className: cls, id: '', hidden: false, style: {}, children: [], parent: null });
    this.attrs = {};
    this.on = {};
    this.offsetHeight = 100;
  }
  addEventListener(type, f) {
    (this.on[type] ??= []).push(f);
  }
  removeEventListener(type, f) {
    this.on[type] = (this.on[type] ?? []).filter(g => g !== f);
  }
  dispatch(type, init = {}) {
    const e = {
      type,
      target: this,
      defaultPrevented: false,
      preventDefault: () => (e.defaultPrevented = true),
      ...init,
    };
    for (let n = this; n; n = n.parent ?? (n === this.doc.body ? this.doc : null))
      (n.on[type] ?? []).forEach(f => f(e));
    return e;
  }
  append(...kids) {
    for (const k of kids) {
      k.parent = this;
      this.children.push(k);
    }
    return this;
  }
  setAttribute(k, v) {
    this.attrs[k] = String(v);
  }
  getAttribute(k) {
    return this.attrs[k] ?? null;
  }
  removeAttribute(k) {
    delete this.attrs[k];
  }
  contains(n) {
    for (; n; n = n.parent) if (n === this) return true;
    return false;
  }
  closest(sel) {
    for (let n = this; n; n = n.parent) if (n.className?.split(' ').includes(sel.slice(1))) return n;
    return null;
  }
  matches(sel) {
    return sel === ':popover-open' ? !!this.open : true;
  }
  after(n) {
    n.remove();
    const sib = this.parent.children;
    sib.splice(sib.indexOf(this) + 1, 0, n);
    n.parent = this.parent;
  }
  remove() {
    if (this.parent) this.parent.children.splice(this.parent.children.indexOf(this), 1);
    this.parent = null;
  }
  get previousElementSibling() {
    const sib = this.parent?.children ?? [];
    return sib[sib.indexOf(this) - 1] ?? null;
  }
  set innerHTML(html) {
    this.children = [];
    this.html = html;
    for (const m of html.matchAll(
      /<a class="nav-flyout-item[^"]*" href="([^"]*)"[^>]*><span class="nav-flyout-label">([^<]*)<\/span>/g,
    )) {
      const a = new El(this.doc, 'nav-flyout-item');
      a.setAttribute('href', m[1]);
      a.href = m[1];
      a.text = m[2];
      this.append(a);
    }
  }
  get innerHTML() {
    return this.html;
  }
  querySelectorAll(sel) {
    return this.children.filter(c => c.className === sel.slice(1));
  }
  focus() {
    const from = this.doc.activeElement;
    this.doc.activeElement = this;
    if (from !== this) this.dispatch('focusin', { relatedTarget: from });
  }
  getBoundingClientRect() {
    return { top: 100, right: 64, bottom: 140 };
  }
}

function setup({ rail = true, popover = false, menu: custom = null } = {}) {
  const doc = { on: {}, activeElement: null };
  doc.addEventListener = El.prototype.addEventListener;
  doc.removeEventListener = El.prototype.removeEventListener;
  doc.createElement = () => {
    const el = new El(doc);
    if (popover) {
      el.open = false;
      el.showPopover = () => (el.open = true);
      el.hidePopover = () => (el.open = false);
    }
    return el;
  };
  doc.body = new El(doc);
  const nav = new El(doc, 'nav');
  const first = new El(doc, 'nav-item');
  first.label = 'Items';
  const plain = new El(doc, 'nav-item');
  plain.label = 'Start';
  doc.body.append(nav.append(first, plain));
  const timers = [];
  const win = {
    on: {},
    innerHeight: 800,
    location: { hash: '#/items' },
    addEventListener: El.prototype.addEventListener,
    removeEventListener: El.prototype.removeEventListener,
    setTimeout: f => timers.push(f),
    clearTimeout: () => (timers.length = 0),
  };
  const state = { rail };
  const flyout = initNavFlyout({
    nav,
    doc,
    win,
    active: () => state.rail,
    menu: item =>
      custom
        ? custom(item)
        : item === first
          ? {
              title: 'Items',
              items: [
                { label: 'Items', href: '#/items', current: win.location.hash === '#/items' },
                { label: 'Archive', href: '#/archive', current: win.location.hash === '#/archive' },
              ],
            }
          : null,
  });
  const runTimers = () => timers.splice(0).forEach(f => f());
  return { doc, win, nav, first, plain, flyout, state, runTimers, fly: flyout.element };
}

test('a click on a main item in the rail opens its sub views beside it, after it in tab order', () => {
  const { first, nav, fly, flyout } = setup();
  const click = first.dispatch('click');
  assert.equal(click.defaultPrevented, false, 'the main item still navigates');
  assert.equal(flyout.anchor, first);
  assert.equal(fly.hidden, false);
  assert.equal(nav.children[1], fly);
  assert.equal(first.getAttribute('aria-expanded'), 'true');
  assert.deepEqual(
    fly.children.map(a => a.text),
    ['Items', 'Archive'],
  );
  assert.deepEqual(fly.style, { top: '100px', left: '70px' });
});

test('nothing opens without the rail or for a main item without sub views', () => {
  const off = setup({ rail: false });
  off.first.dispatch('click');
  assert.equal(off.flyout.anchor, null);
  const on = setup();
  on.plain.dispatch('click');
  assert.equal(on.flyout.anchor, null);
});

test('hover opens after a short wait and leaving both closes after a grace period; touch never closes on leave', () => {
  const { first, fly, flyout, runTimers } = setup();
  first.dispatch('pointerover', { pointerType: 'mouse' });
  assert.equal(flyout.anchor, null);
  runTimers();
  assert.equal(flyout.anchor, first);

  first.dispatch('pointerout', { pointerType: 'mouse', relatedTarget: fly });
  runTimers();
  assert.equal(flyout.anchor, first, 'moving into the flyout keeps it open');

  fly.children[0].dispatch('pointerout', { pointerType: 'mouse', relatedTarget: null });
  fly.dispatch('pointerover', { pointerType: 'mouse' });
  runTimers();
  assert.equal(flyout.anchor, first, 'coming back within the grace period keeps it open');

  first.dispatch('pointerout', { pointerType: 'touch', relatedTarget: null });
  runTimers();
  assert.equal(flyout.anchor, first);
  first.dispatch('pointerout', { pointerType: 'mouse', relatedTarget: null });
  runTimers();
  assert.equal(flyout.anchor, null);
  assert.equal(fly.parent, null);
});

test('keyboard: focus opens, ArrowDown enters and walks, Escape returns to the main item', () => {
  const { doc, first, fly, flyout } = setup();
  first.dispatch('focusin');
  assert.equal(flyout.anchor, first);
  const down = first.dispatch('keydown', { key: 'ArrowDown' });
  assert.equal(down.defaultPrevented, true);
  assert.equal(doc.activeElement, fly.children[0]);
  fly.children[0].dispatch('keydown', { key: 'ArrowDown' });
  assert.equal(doc.activeElement, fly.children[1]);
  fly.children[1].dispatch('keydown', { key: 'Escape' });
  assert.equal(flyout.anchor, null);
  assert.equal(doc.activeElement, first);
  assert.equal(first.getAttribute('aria-expanded'), null);
});

test('choosing a sub view, a click elsewhere or tabbing away closes; switching off the rail too', () => {
  const s = setup();
  s.first.dispatch('click');
  s.fly.children[1].dispatch('click');
  assert.equal(s.flyout.anchor, null);

  s.first.dispatch('click');
  s.doc.body.dispatch('pointerdown');
  assert.equal(s.flyout.anchor, null);

  s.first.dispatch('click');
  s.fly.children[1].dispatch('focusout', { relatedTarget: s.plain });
  assert.equal(s.flyout.anchor, null);

  s.first.dispatch('click');
  s.fly.children[0].dispatch('focusout', { relatedTarget: null });
  assert.equal(s.flyout.anchor, s.first, 'a blur without a new focus (Safari click) keeps it open');
  s.state.rail = false;
  s.flyout.refresh();
  assert.equal(s.flyout.anchor, null);
});

test('after navigating, the open flyout marks the new current sub view', () => {
  const { win, first, fly } = setup();
  first.dispatch('click');
  win.location.hash = '#/archive';
  win.on.hashchange.forEach(f => f());
  assert.match(fly.innerHTML, /href="#\/archive" tabindex="-1" title="Archive" aria-current="page"/);
});

test('where the Popover API exists the flyout opens in the top layer, above a sticky navigation', () => {
  const s = setup({ popover: true });
  assert.equal(s.fly.getAttribute('popover'), 'manual');
  s.first.dispatch('click');
  assert.equal(s.fly.open, true);
  s.flyout.close();
  assert.equal(s.fly.open, false);
});

test('a sub view can carry its count, red only where it waits for action, capped at 99+', () => {
  const html = flyoutHtml({
    title: 'Overview',
    items: [
      { label: 'Inbox', href: '#/inbox', count: 3, alert: true },
      { label: 'Requests', href: '#/requests', count: 120 },
      { label: 'Overview', href: '#/dashboard', count: 0 },
    ],
  });
  assert.match(
    html,
    /aria-label="Inbox: 3, needs action"><span class="nav-flyout-label">Inbox<\/span><span class="nav-flyout-count is-alert" aria-hidden="true">3<\/span><\/a>/,
  );
  assert.match(
    html,
    /aria-label="Requests: 120"><span class="nav-flyout-label">Requests<\/span><span class="nav-flyout-count" aria-hidden="true">99\+<\/span><\/a>/,
  );
  assert.match(html, /Overview<\/span><\/a>/);
});

test('Escape gives the focus back to the main item and the flyout stays closed', () => {
  const { doc, first, fly, flyout } = setup();
  first.focus();
  first.dispatch('keydown', { key: 'ArrowDown' });
  fly.children[1].dispatch('keydown', { key: 'Escape' });
  assert.equal(doc.activeElement, first);
  assert.equal(flyout.anchor, null);
});

test('a change of address while a sub view has the focus keeps the focus on that sub view', () => {
  const { doc, win, first, fly } = setup();
  first.focus();
  first.dispatch('keydown', { key: 'ArrowDown' });
  fly.children[0].dispatch('keydown', { key: 'ArrowDown' });
  win.location.hash = '#/archive';
  win.on.hashchange.forEach(f => f());
  assert.equal(doc.activeElement, fly.children[1]);
  assert.equal(doc.activeElement.text, 'Archive');
});

test('destroy closes the flyout and lets go of the page', () => {
  const { doc, win, nav, first, flyout } = setup();
  first.dispatch('click');
  flyout.destroy();
  first.dispatch('click');
  assert.equal(flyout.anchor, null, 'the navigation no longer opens it');
  assert.deepEqual(Object.values(nav.on).flat(), []);
  assert.equal(flyout.anchor, null);
  assert.deepEqual([...Object.values(doc.on), ...Object.values(win.on)].flat(), []);
});

test('a sub view can list its own parts beneath it, in groups whose names are no stops', () => {
  const html = flyoutHtml({
    title: 'Section B',
    items: [
      { label: 'Summary', href: '#/summary' },
      {
        label: 'Folders & Files',
        href: '#/folders',
        current: true,
        children: [
          { label: 'Shared', items: [{ label: 'Folder 1', href: '#/folder?id=1', current: true }] },
          { label: 'Private', items: [{ label: 'Folder 2', href: '#/folder?id=2', count: 6 }] },
        ],
      },
    ],
  });
  assert.match(html, /Folders &amp; Files<\/span><\/a><div class="nav-flyout-sub">/);
  assert.match(
    html,
    /<div class="nav-flyout-group">Shared<\/div><a class="nav-flyout-item is-sub" href="#\/folder\?id=1" tabindex="-1" title="Folder 1" aria-current="page">/,
  );
  assert.match(
    html,
    /<div class="nav-flyout-group">Private<\/div><a class="nav-flyout-item is-sub"[^>]*aria-label="Folder 2: 6">/,
  );
  assert.doesNotMatch(html, /nav-flyout-group"[^>]*tabindex/);
});

test('every sub view is out of the tab order: Tab walks the main items, the arrow keys the sub views', () => {
  const html = flyoutHtml({
    title: 'K',
    items: [
      { label: 'a', href: '#/a' },
      { label: 'b', href: '#/b' },
    ],
  });
  assert.equal(html.match(/tabindex="-1"/g).length, 2);
});

test('with nothing to list yet the flyout still opens and says so', () => {
  assert.match(
    flyoutHtml({ title: 'Section C', items: [], empty: 'Loading …' }),
    /<p class="nav-flyout-empty">Loading …<\/p>/,
  );
  const { first, flyout, fly } = setup({
    menu: () => ({ title: 'Section C', items: [], empty: 'Nothing here yet' }),
  });
  first.dispatch('click');
  assert.equal(flyout.anchor, first);
  assert.match(fly.innerHTML, /Nothing here yet/);
});

test('a refresh while a sub view has the focus keeps the focus there', () => {
  const { doc, first, fly, flyout } = setup();
  first.focus();
  first.dispatch('keydown', { key: 'ArrowDown' });
  fly.children[0].dispatch('keydown', { key: 'ArrowDown' });
  flyout.refresh();
  assert.equal(doc.activeElement, fly.children[1]);
});

test('the arrow keys walk into the parts of a sub view and skip the group names', () => {
  const { doc, first, fly } = setup({
    menu: () => ({
      title: 'Section B',
      items: [
        { label: 'Summary', href: '#/summary' },
        {
          label: 'Files',
          href: '#/folders',
          children: [
            { label: 'Shared', items: [{ label: 'Folder 1', href: '#/folder?id=1' }] },
            { label: 'Private', items: [{ label: 'Folder 2', href: '#/folder?id=2' }] },
          ],
        },
      ],
    }),
  });
  first.focus();
  first.dispatch('keydown', { key: 'ArrowDown' });
  for (let i = 0; i < 3; i++) doc.activeElement.dispatch('keydown', { key: 'ArrowDown' });
  assert.equal(doc.activeElement.text, 'Folder 2');
  assert.deepEqual(
    fly.children.map(a => a.text),
    ['Summary', 'Files', 'Folder 1', 'Folder 2'],
  );
});

test('after a redraw that changes the list the focus stays on the same target', () => {
  let items = [
    { label: 'A', href: '#/a' },
    { label: 'B', href: '#/b' },
  ];
  const { doc, first, flyout } = setup({ menu: () => ({ title: 'T', items }) });
  first.focus();
  first.dispatch('keydown', { key: 'ArrowDown' });
  doc.activeElement.dispatch('keydown', { key: 'ArrowDown' });
  assert.equal(doc.activeElement.text, 'B');
  items = [{ label: 'New', href: '#/new' }, ...items];
  flyout.refresh();
  assert.equal(doc.activeElement.text, 'B');
});

test('a redraw without the focused target moves the focus to the first sub view, without any to the main item', () => {
  let items = [
    { label: 'A', href: '#/a' },
    { label: 'B', href: '#/b' },
  ];
  let empty;
  const { doc, first, flyout } = setup({ menu: () => ({ title: 'T', items, empty }) });
  first.focus();
  first.dispatch('keydown', { key: 'ArrowDown' });
  doc.activeElement.dispatch('keydown', { key: 'ArrowDown' });
  items = [{ label: 'C', href: '#/c' }];
  flyout.refresh();
  assert.equal(doc.activeElement.text, 'C');
  items = [];
  empty = 'Loading …';
  flyout.refresh();
  assert.equal(doc.activeElement, first);
  assert.equal(flyout.anchor, first, 'the flyout stays open with its note');
});

test('a menu in another language names the alert in its own words', () => {
  const html = flyoutHtml({
    title: 'Section A',
    alertText: 'needs a hand',
    items: [
      {
        label: 'Inbox',
        href: '#/inbox',
        count: 3,
        alert: true,
        children: [{ items: [{ label: 'Folder 1', href: '#/f1', count: 2, alert: true }] }],
      },
    ],
  });
  assert.match(html, /aria-label="Inbox: 3, needs a hand"/);
  assert.match(html, /aria-label="Folder 1: 2, needs a hand"/);
  assert.doesNotMatch(html, /needs action/);
});
