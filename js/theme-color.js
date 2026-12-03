// Canvas and SVG attributes need resolved colours, not var() expressions.
export function themeColor(token, root = document.documentElement) {
  return getComputedStyle(root).getPropertyValue(token).trim();
}
