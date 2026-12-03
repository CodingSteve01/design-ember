export function seriesColors(resolve?: (token: string) => string): string[];
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Chart.js stays an optional peer, typed loosely here
export function applyChartTheme(Chart?: any, resolve?: (token: string) => string): void;
