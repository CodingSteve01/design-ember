// The back button at the top left: it returns to exactly the page a drill-down came from (filters and scroll target
// in the address), level by level. A click in the navigation starts a new trail; the browser's own back button is
// neither needed nor touched. Works with hash routes (#/…), the address is the page.

/**
 * The trail after one change of address. `from`/`to` are hashes; `navigation` marks a click in the navigation.
 * Arriving at the trail's last page is a step back (the button, or the browser's own back): that page leaves the
 * trail. Every other change remembers the page it left. The trail keeps at most `max` pages.
 */
export function step(trail, { from, to, navigation = false }, max = 30) {
  if (navigation) return [];
  if (trail.length && trail.at(-1) === to) return trail.slice(0, -1);
  if (!from || from === to) return trail;
  return [...trail, from].slice(-max);
}

/** Where the button leads, skipping entries that are the page shown now (they would change nothing). */
export function target(trail, here) {
  const rest = [...trail];
  while (rest.length && rest.at(-1) === here) rest.pop();
  return { rest, to: rest.at(-1) ?? null };
}

/**
 * Wires the button (`.topbar-back`, hidden while there is no way back) and the navigation element whose links start a
 * new trail. A filter written with history.replaceState changes the address without an event; the next change still
 * reports that address as the one left, so the way back keeps the filter.
 */
export function initBackNav({ button, navigation, win = window } = {}) {
  let trail = [];
  let fromNavigation = false;
  const paint = () => {
    if (button) button.hidden = trail.length === 0;
  };
  navigation?.addEventListener('click', e => {
    const a = e.target.closest?.("a[href^='#/']");
    if (a && a.getAttribute('href') !== win.location.hash) fromNavigation = true;
  });
  button?.addEventListener('click', () => {
    const t = target(trail, win.location.hash);
    trail = t.rest;
    paint();
    if (t.to) win.location.hash = t.to; // its hashchange takes it off the trail
  });
  win.addEventListener('hashchange', e => {
    trail = step(trail, { from: new URL(e.oldURL).hash, to: win.location.hash, navigation: fromNavigation });
    fromNavigation = false;
    paint();
  });
  paint();
  return { trail: () => [...trail] };
}
