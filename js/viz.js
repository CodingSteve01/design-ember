// Small figures next to a number: a sparkline for its course, a split bar for its parts, a stat tile that carries
// a value, its usual level and its course. Plain SVG/HTML strings without the DOM, so they render anywhere and test
// in node. Styles: css/components.css (.sparkline, .split, .stat).

export const esc = s =>
  String(s ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

/** The data palette (--d1 … --d6): categories, never meaning. Red stays reserved for action. */
export const dataTone = i => `var(--d${(((i % 6) + 6) % 6) + 1})`;

const round = n => Math.round(n * 10) / 10;

/** The points of a line through `values`, scaled into w×h; a null keeps its place on the axis without a point. */
export function sparkPoints(values, w, h, pad = 2) {
  const v = (values || []).map(x => (x == null || !Number.isFinite(Number(x)) ? null : Number(x)));
  const known = v.filter(x => x != null);
  if (!known.length) return [];
  const max = Math.max(...known);
  const min = Math.min(...known, 0);
  const span = max - min || 1;
  const step = v.length > 1 ? (w - 2 * pad) / (v.length - 1) : 0;
  return v
    .map((x, i) => (x == null ? null : [round(pad + i * step), round(h - pad - ((x - min) / span) * (h - 2 * pad))]))
    .filter(Boolean);
}

/** A sparkline: the course as a line over a faint area, the last value marked. Fewer than two points draw nothing. */
export function sparkline(values, { w = 96, h = 28, tone = 'var(--d1)', label = '', fluid = false } = {}) {
  const pts = sparkPoints(values, w, h);
  if (pts.length < 2) return '';
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const [lx, ly] = pts[pts.length - 1];
  const area = `M${pts[0][0]},${h} L${line.replace(/ /g, ' L')} L${lx},${h} Z`;
  const size = fluid ? `width="100%" height="${h}" preserveAspectRatio="none"` : `width="${w}" height="${h}"`;
  const dot = fluid ? '' : `<circle class="sparkline-dot" cx="${lx}" cy="${ly}" r="2.2"/>`;
  return `<svg class="sparkline" viewBox="0 0 ${w} ${h}" ${size} role="img" aria-label="${esc(label)}" style="--spark:${tone}"><path class="sparkline-area" d="${area}"/><polyline class="sparkline-line" points="${line}"/>${dot}</svg>`;
}

/** The parts of a whole as shares in percent; parts without a value are left out. */
export function splitShares(parts) {
  const list = (parts || []).filter(p => p.value > 0);
  const total = list.reduce((n, p) => n + p.value, 0);
  return list.map(p => ({ ...p, share: total ? (p.value / total) * 100 : 0 }));
}

/** A split bar with its legend; a part with `href` links to its detail. */
export function splitBar(parts, { legend = true } = {}) {
  const shares = splitShares(parts);
  if (!shares.length) return '';
  const seg = p =>
    `<span class="split-seg" style="width:${round(p.share)}%;background:${p.tone}" title="${esc(p.label)}: ${p.value}"></span>`;
  const key = p => {
    const inner = `<i style="background:${p.tone}"></i>${esc(p.label)} <b>${p.value}</b>`;
    return p.href
      ? `<a class="split-key" href="${esc(p.href)}">${inner}</a>`
      : `<span class="split-key">${inner}</span>`;
  };
  const keys = legend ? `<div class="split-legend">${shares.map(key).join('')}</div>` : '';
  return `<div class="split"><div class="split-bar">${shares.map(seg).join('')}</div>${keys}</div>`;
}

/** The median of all values but the last: the usual level the latest one is read against. */
export function usual(values) {
  const prior = (values || [])
    .slice(0, -1)
    .filter(x => Number.isFinite(x))
    .sort((a, b) => a - b);
  if (!prior.length) return null;
  const mid = Math.floor(prior.length / 2);
  return prior.length % 2 ? prior[mid] : (prior[mid - 1] + prior[mid]) / 2;
}

/** A stat tile: label, the latest value, "sonst …" and the course. With `href` the whole tile is a link. */
export function statTile({ label, values, format = String, href = '', tone = 'var(--d1)', alert = false }) {
  const last = values?.length ? values[values.length - 1] : null;
  const base = usual(values);
  const tag = href ? 'a' : 'div';
  const link = href ? ` href="${esc(href)}"` : '';
  const usualLine = base == null ? '' : `<span class="stat-usual">sonst ${esc(format(base))}</span>`;
  return `<${tag} class="stat${alert ? ' is-alert' : ''}"${link}><span class="stat-label">${esc(label)}</span><span class="stat-value">${last == null ? '–' : esc(format(last))}</span>${usualLine}${sparkline(values, { tone, label, fluid: true })}</${tag}>`;
}
