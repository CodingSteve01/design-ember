export function stickyOffsets(layout?: { above?: number; topbar?: number }): {
  '--topbar-top': string;
  '--sticky-top': string;
};
export function initStickyOffsets(options?: {
  topbar?: HTMLElement | null;
  above?: HTMLElement | null;
  aboveWhen?: string;
  win?: Window;
}): () => void;
