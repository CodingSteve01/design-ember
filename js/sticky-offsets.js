// The top bar stays in view; everything else that sticks (table heads, day headings, side columns) stops just below
// it. Two custom properties carry the offsets: --topbar-top (where the bar sticks: 0, or below a navigation strip
// that sits above it on narrow screens) and --sticky-top (that plus the bar's own height). CSS uses them with a
// fallback of 0px, so a page without this script still works, only without the offsets.

/** The offsets for a given layout: `above` is the height of whatever sticks above the bar (0 when nothing does). */
export function stickyOffsets({ above = 0, topbar = 0 } = {}) {
  return { '--topbar-top': `${above}px`, '--sticky-top': `${above + topbar}px` };
}

/**
 * Keeps both properties current with a ResizeObserver on the bar and on the element above it. `aboveWhen` is a media
 * query under which `above` sits above the bar (e.g. a side navigation that becomes a top strip below 900 px).
 */
export function initStickyOffsets({ topbar, above = null, aboveWhen = '(max-width: 900px)', win = window } = {}) {
  const root = win.document.documentElement;
  const narrow = win.matchMedia ? win.matchMedia(aboveWhen) : { matches: false };
  const sync = () => {
    const values = stickyOffsets({
      above: narrow.matches && above ? above.offsetHeight : 0,
      topbar: topbar ? topbar.offsetHeight : 0,
    });
    for (const [name, value] of Object.entries(values)) root.style.setProperty(name, value);
  };
  if (win.ResizeObserver) for (const el of [topbar, above]) if (el) new win.ResizeObserver(sync).observe(el);
  narrow.addEventListener?.('change', sync);
  sync();
  return sync;
}
