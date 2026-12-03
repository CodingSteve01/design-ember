export interface FlyoutItem {
  label: string;
  href: string;
  current?: boolean;
  /** Shown beside the label when above 0; red with `alert`. */
  count?: number;
  alert?: boolean;
  /** Parts of this sub view (third level), in named groups beneath it. */
  children?: { label?: string; items: FlyoutItem[] }[];
}
export interface FlyoutMenu {
  title: string;
  items: FlyoutItem[];
  /** Shown when `items` is empty (loading, none yet); without it an empty menu does not open. */
  empty?: string;
  /** What a screen reader hears after an alert count; default 'needs action'. */
  alertText?: string;
}
export function flyoutPlacement(options: {
  anchor: { top: number };
  edge: number;
  height: number;
  viewport: number;
  gap?: number;
  margin?: number;
}): { top: number; left: number };
export function flyoutHtml(menu: FlyoutMenu): string;
export function nextIndex(key: string, index: number, count: number): number | null;
export function initNavFlyout(options: {
  nav: HTMLElement;
  menu: (item: HTMLElement) => FlyoutMenu | null;
  active: () => boolean;
  itemSelector?: string;
  edge?: () => number;
  doc?: Document;
  win?: Window;
  openDelay?: number;
  closeDelay?: number;
}): {
  open: (item: HTMLElement) => void;
  close: (options?: { focus?: boolean }) => void;
  refresh: () => void;
  destroy: () => void;
  readonly anchor: HTMLElement | null;
  element: HTMLElement;
};
