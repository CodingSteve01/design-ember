// The side navigation folded to a rail of icons hides the sub views. Opening a main item there (pointer, tap or
// keyboard) floats its sub views out beside the rail, over the content: nothing in the layout moves. The product says
// when the rail is on and which sub views a main item has; this module places, opens and closes the flyout.

const esc = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Where the flyout sits: just right of the rail (`edge`), its top level with the main item, moved up as far as needed
 * to stay inside the viewport, never above its top margin.
 */
export function flyoutPlacement({ anchor, edge, height, viewport, gap = 6, margin = 8 }) {
  const lowest = viewport - margin - height;
  return { top: Math.max(margin, Math.min(anchor.top, lowest)), left: edge + gap };
}

const countHtml = (n, alert) =>
  n > 0
    ? `<span class="nav-flyout-count${alert ? ' is-alert' : ''}" aria-hidden="true">${n > 99 ? '99+' : n}</span>`
    : '';
// With a count, the link names it in words: the colour alone does not reach a screen reader.
const countLabel = (label, n, alert, alertText) =>
  n > 0 ? ` aria-label="${esc(`${label}: ${n}${alert ? `, ${alertText}` : ''}`)}"` : '';

// Every link is out of the tab order: Tab walks the main items, the arrow keys walk the sub views. The full label is
// the tooltip, since a long one ends in an ellipsis.
const linkHtml = (i, alertText, sub = false) => {
  const n = Number(i.count) || 0;
  const current = i.current ? ' aria-current="page"' : '';
  return (
    `<a class="nav-flyout-item${sub ? ' is-sub' : ''}" href="${esc(i.href)}" tabindex="-1" title="${esc(i.label)}"` +
    `${current}${countLabel(i.label, n, i.alert, alertText)}><span class="nav-flyout-label">${esc(i.label)}</span>` +
    `${countHtml(n, i.alert)}</a>`
  );
};

// The parts of a sub view (third level), indented beneath it in named groups; a group name is no stop.
const partsHtml = (groups, alertText) =>
  groups?.length
    ? `<div class="nav-flyout-sub">${groups
        .map(
          g =>
            (g.label ? `<div class="nav-flyout-group">${esc(g.label)}</div>` : '') +
            g.items.map(i => linkHtml(i, alertText, true)).join(''),
        )
        .join('')}</div>`
    : '';

/**
 * Inner HTML of the flyout: the main item's name, then one link per sub view, the shown one marked as current. A sub
 * view may carry a count (grey, red with `alert` where it waits for action), as it does in the unfolded navigation,
 * and its own parts (`children: [{ label, items }]`). With nothing to list, `empty` says why (loading, none yet).
 * `alertText` is what a screen reader hears after an alert count, in the product's language.
 */
export function flyoutHtml({ title, items, empty, alertText = 'needs action' }) {
  const body = items.length
    ? items.map(i => linkHtml(i, alertText) + partsHtml(i.children, alertText)).join('')
    : empty
      ? `<p class="nav-flyout-empty">${esc(empty)}</p>`
      : '';
  return `<div class="nav-flyout-title">${esc(title)}</div>${body}`;
}

/** Which flyout link a key moves to from `index` (-1: none yet), or null when the key does not move. Wraps around. */
export function nextIndex(key, index, count) {
  if (!count) return null;
  if (key === 'ArrowDown') return (index + 1) % count;
  if (key === 'ArrowUp') return index <= 0 ? count - 1 : index - 1;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

/**
 * Wires the flyout to a navigation element. `menu(item)` returns `{ title, items: [{ label, href, current }] }` for a
 * main item (the element matching `itemSelector`) or null when it has no sub views; `active()` says whether the rail
 * is shown (otherwise everything stays closed). The flyout is placed right after its main item, so Tab walks from
 * the main item through the sub views to the next main item.
 *
 * Opens on hover (mouse), on click or tap (the link still navigates) and on keyboard focus; ArrowRight or ArrowDown
 * moves into it, Escape or ArrowLeft returns to the main item. Closes when the pointer or focus leaves both, on a
 * click elsewhere, after choosing a sub view and when the rail is switched off.
 */
export function initNavFlyout({
  nav,
  menu,
  active,
  itemSelector = '.nav-item',
  edge = () => nav.getBoundingClientRect().right,
  doc = document,
  win = window,
  openDelay = 120,
  closeDelay = 300,
} = {}) {
  const fly = doc.createElement('div');
  fly.className = 'nav-flyout';
  fly.id = 'nav-flyout';
  fly.setAttribute('role', 'group');
  fly.hidden = true;
  // A sticky or fixed navigation is a stacking context of its own; as a popover the flyout paints in the top layer
  // above all content and still follows its main item in tab order. Without the Popover API, z-index has to do.
  const popover = typeof fly.showPopover === 'function';
  if (popover) fly.setAttribute('popover', 'manual');
  let anchor = null;
  let timer = null;
  let returning = false; // focus handed back to the main item must not reopen the flyout
  const bound = [];
  const listen = (target, type, f, capture = false) => {
    target.addEventListener(type, f, capture);
    bound.push([target, type, f, capture]);
  };

  const wait = (f, ms) => {
    win.clearTimeout(timer);
    timer = ms > 0 ? win.setTimeout(f, ms) : (f(), null);
  };
  const links = () => [...fly.querySelectorAll('.nav-flyout-item')];
  const itemOf = target => target?.closest?.(itemSelector) ?? null;
  const inside = node => !!node && (fly.contains(node) || (anchor?.contains(node) ?? false));

  function place() {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    const { top, left } = flyoutPlacement({
      anchor: r,
      edge: edge(),
      height: fly.offsetHeight,
      viewport: win.innerHeight,
    });
    fly.style.top = `${top}px`;
    fly.style.left = `${left}px`;
  }

  function close({ focus = false } = {}) {
    win.clearTimeout(timer);
    if (!anchor) return;
    const was = anchor;
    was.removeAttribute('aria-expanded');
    was.removeAttribute('aria-controls');
    anchor = null;
    if (popover && fly.matches(':popover-open')) fly.hidePopover();
    fly.hidden = true;
    fly.remove();
    if (focus) handBack(was);
  }

  function open(item) {
    win.clearTimeout(timer);
    const m = active() ? menu(item) : null;
    if (!m || (!m.items?.length && !m.empty)) return close();
    if (anchor && anchor !== item) close();
    anchor = item;
    fly.innerHTML = flyoutHtml(m);
    fly.setAttribute('aria-label', m.title);
    if (fly.previousElementSibling !== item) item.after(fly);
    item.setAttribute('aria-expanded', 'true');
    item.setAttribute('aria-controls', fly.id);
    fly.hidden = false;
    if (popover && !fly.matches(':popover-open')) fly.showPopover();
    place();
  }

  // Draws the open flyout again (new current sub view, counts, parts). The focus stays on the sub view it was on,
  // found by its target, since the list may have grown or shrunk; is that one gone, the first sub view takes it.
  function redraw() {
    const item = anchor;
    const had = links().includes(doc.activeElement) ? doc.activeElement.getAttribute('href') : null;
    open(item);
    if (had == null) return;
    const all = links();
    if (!all.length) return handBack(item); // nothing left to stand on ("Loading …", or closed)
    const i = all.findIndex(a => a.getAttribute('href') === had);
    focusLink(i >= 0 ? i : 0);
  }

  // Gives the focus back to a main item without that focus opening the flyout again.
  function handBack(item) {
    returning = true;
    try {
      item.focus();
    } finally {
      returning = false;
    }
  }

  function focusLink(i) {
    const all = links();
    if (i != null && all[i]) all[i].focus();
  }

  const mouse = e => e.pointerType === 'mouse';
  listen(nav, 'pointerover', e => {
    const item = itemOf(e.target);
    if (!mouse(e) || !item || !active()) return;
    if (item === anchor) return win.clearTimeout(timer);
    wait(() => open(item), anchor ? 0 : openDelay);
  });
  const leave = e => {
    if (mouse(e) && anchor && !inside(e.relatedTarget)) wait(() => close(), closeDelay);
  };
  listen(nav, 'pointerout', leave);
  listen(fly, 'pointerover', e => mouse(e) && win.clearTimeout(timer));

  listen(nav, 'click', e => {
    if (fly.contains(e.target)) return e.target.closest?.('.nav-flyout-item') && close();
    const item = itemOf(e.target);
    if (item && active()) open(item);
  });

  listen(nav, 'focusin', e => {
    const item = itemOf(e.target);
    if (!item || item === anchor || returning || !active()) return;
    let keyboard = true;
    try {
      keyboard = item.matches(':focus-visible');
    } catch {
      /* older engines: treat focus as keyboard focus */
    }
    if (keyboard) open(item);
  });
  // Only a move of focus to a known element elsewhere closes: a click on a sub view in Safari blurs without a
  // relatedTarget, and closing then would drop the click. A click elsewhere closes through pointerdown.
  listen(nav, 'focusout', e => {
    if (anchor && e.relatedTarget && !inside(e.relatedTarget)) close();
  });

  listen(nav, 'keydown', e => {
    if (fly.contains(e.target)) {
      const i = links().indexOf(e.target);
      if (e.key === 'Escape' || e.key === 'ArrowLeft') {
        e.preventDefault();
        return close({ focus: true });
      }
      const next = nextIndex(e.key, i, links().length);
      if (next != null) {
        e.preventDefault();
        focusLink(next);
      }
      return;
    }
    const item = itemOf(e.target);
    if (!item || !active()) return;
    if (e.key === 'Escape' && anchor) {
      e.preventDefault();
      return close({ focus: true });
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      if (item !== anchor) open(item);
      if (anchor !== item) return;
      e.preventDefault();
      focusLink(0);
    }
  });

  listen(doc, 'pointerdown', e => {
    if (anchor && !inside(e.target) && !itemOf(e.target)) close();
  });
  listen(doc, 'keydown', e => {
    if (e.key === 'Escape' && anchor && !nav.contains(e.target)) close();
  });
  listen(win, 'resize', () => (active() ? place() : close()));
  // Scrolling the page or the navigation moves the main item; scrolling inside the flyout does not.
  listen(win, 'scroll', e => fly.contains(e.target) || place(), true);
  // A new address marks another sub view as current; a sub view with the focus keeps it.
  listen(win, 'hashchange', () => anchor && redraw());

  return {
    open,
    close,
    /** Call after the rail was switched on or off. */
    refresh: () => (anchor && active() ? redraw() : close()),
    /** Closes and removes every listener it added: on the navigation, the flyout, document and window. */
    destroy() {
      close();
      for (const [target, type, f, capture] of bound.splice(0)) target.removeEventListener(type, f, capture);
    },
    get anchor() {
      return anchor;
    },
    element: fly,
  };
}
