export type Theme = 'light' | 'dark';
export function systemTheme(win?: Window): Theme;
export function effectiveTheme(doc?: Document, win?: Window): Theme;
export function applyTheme(theme: Theme | null, doc?: Document): void;
export function initThemeToggle(
  button: HTMLElement | null | undefined,
  onChange?: (theme: Theme) => void,
  doc?: Document,
  win?: Window,
): void;
