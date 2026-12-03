// Breadcrumbs: the way back to the lists above, then where one stands. Under them the object itself is the page's h1.
import { esc } from './viz.js';

/** items: [label, href] for each level above; the last item [label] (no href) is the current page. */
export function crumbs(items) {
  const parts = (items || []).map(([label, href]) =>
    href
      ? `<a class="crumb" href="${esc(href)}">${esc(label)}</a>`
      : `<span class="crumb current" aria-current="page">${esc(label)}</span>`,
  );
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${parts.join('<span class="crumb-sep" aria-hidden="true">›</span>')}</nav>`;
}
