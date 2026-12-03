export function esc(s: unknown): string;
export function dataTone(i: number): string;
export function sparkPoints(
  values: Array<number | null | undefined>,
  w: number,
  h: number,
  pad?: number,
): Array<[number, number]>;
export function sparkline(
  values: Array<number | null | undefined>,
  options?: { w?: number; h?: number; tone?: string; label?: string; fluid?: boolean },
): string;
export interface SplitPart {
  label: string;
  value: number;
  tone: string;
  href?: string;
}
export function splitShares<T extends { value: number }>(parts: T[]): Array<T & { share: number }>;
export function splitBar(parts: SplitPart[], options?: { legend?: boolean }): string;
export function usual(values: number[]): number | null;
export function statTile(tile: {
  label: string;
  values: number[];
  format?: (n: number) => string;
  href?: string;
  tone?: string;
  alert?: boolean;
}): string;
