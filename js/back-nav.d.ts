export function step(
  trail: string[],
  change: { from?: string; to: string; navigation?: boolean },
  max?: number,
): string[];
export function target(trail: string[], here: string): { rest: string[]; to: string | null };
export function initBackNav(options?: { button?: HTMLElement | null; navigation?: HTMLElement | null; win?: Window }): {
  trail: () => string[];
};
