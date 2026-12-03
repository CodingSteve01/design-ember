// The Ember look for every Chart.js chart: quiet chrome, thin straight lines, square legend keys, no animation.
// Charts paint resolved colours, so call this at load and again on every theme switch, then redraw.
import { themeColor } from './theme-color.js';

/** Palette for series: the data tones d1 … d6, resolved. Categories, never meaning. */
export const seriesColors = (resolve = themeColor) => [1, 2, 3, 4, 5, 6].map(i => resolve(`--d${i}`));

export function applyChartTheme(Chart = globalThis.Chart, resolve = themeColor) {
  if (!Chart) return;
  const d = Chart.defaults;
  const muted = resolve('--text-muted');
  const grid = resolve('--border');

  d.animation = false;
  if (d.transitions?.active?.animation) d.transitions.active.animation.duration = 0; // no fade on hover either
  d.responsive = true;
  d.maintainAspectRatio = false;
  d.font.family = resolve('--font-sans');
  d.font.size = 12;
  d.color = muted;
  d.borderColor = grid;

  d.elements.line.borderWidth = 1.5;
  d.elements.line.tension = 0;
  d.elements.point.radius = 0;
  d.elements.point.hoverRadius = 4;
  d.elements.point.hitRadius = 8;
  d.elements.bar.borderWidth = 0;
  d.elements.bar.borderRadius = 2;
  d.elements.arc.borderWidth = 0;

  // Horizontal guide lines only, no axis rule, no tick marks.
  d.scale.grid.color = grid;
  d.scale.grid.drawTicks = false;
  d.scale.border.display = false;
  d.scale.ticks.color = muted;
  d.scale.ticks.padding = 8;
  d.scale.ticks.maxRotation = 0;
  d.scale.ticks.autoSkipPadding = 24;
  d.set?.('scales.category', { grid: { display: false } });
  d.set?.('scales.time', { grid: { display: false } });

  // Legend under the chart, left-aligned, small rounded squares.
  Object.assign(d.plugins.legend, { position: 'bottom', align: 'start' });
  Object.assign(d.plugins.legend.labels, {
    usePointStyle: true,
    pointStyle: 'rectRounded',
    boxWidth: 10,
    boxHeight: 10,
    padding: 18,
    color: resolve('--text'),
  });
  Object.assign(d.plugins.tooltip, {
    backgroundColor: resolve('--bg-elev'),
    borderColor: resolve('--border-strong'),
    borderWidth: 1,
    titleColor: resolve('--text'),
    bodyColor: muted,
    padding: 10,
    cornerRadius: 8,
    boxPadding: 4,
    usePointStyle: true,
  });
}
