// Light and dark: the OS preference decides (CSS alone does that, see tokens.css). The toggle sets a temporary
// override as [data-theme] on <html>; the next OS change or reload follows the system again.

export const systemTheme = (win = window) =>
  win.matchMedia && win.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';

/** The theme actually showing: an override wins, else the OS preference. */
export const effectiveTheme = (doc = document, win = window) => doc.documentElement.dataset.theme || systemTheme(win);

/** Sets the override, or clears it with null so the OS preference applies again. */
export function applyTheme(theme, doc = document) {
  if (theme === null) delete doc.documentElement.dataset.theme;
  else doc.documentElement.dataset.theme = theme;
}

/**
 * Wires a toggle button. `onChange(theme)` runs after every switch, for whatever paints resolved colours
 * (charts: call applyChartTheme and redraw). The button gets aria-pressed and a label for the next state, in English
 * unless it carries its own words as data-label-dark and data-label-light.
 */
export function initThemeToggle(button, onChange = () => {}, doc = document, win = window) {
  const sync = () => {
    const theme = effectiveTheme(doc, win);
    if (button) {
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      const { labelDark = 'Show dark', labelLight = 'Show light' } = button.dataset;
      button.title = theme === 'light' ? labelDark : labelLight;
      button.dataset.theme = theme;
    }
    onChange(theme);
  };
  applyTheme(null, doc);
  win.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    applyTheme(null, doc);
    sync();
  });
  button?.addEventListener('click', () => {
    applyTheme(effectiveTheme(doc, win) === 'light' ? 'dark' : 'light', doc);
    sync();
  });
  sync();
}
