# Ember: design principles

Ember is a calm, editorial look for tools that stay open all day: warm graphite in dark mode, parchment in
light mode, a single terracotta accent. The values live in `css/tokens.css`, the rules here.

## Rules

1. **Tokens, not values.** Colours, font sizes, spacing and radii only as `var(--…)`. If a value is missing,
   a token is added to Ember, not to the product. `ember-check-tokens` enforces this.
2. **Red means act.** Only what needs attention is red (`--error`). Good and neutral figures use the text
   colour, hints are grey. Green only for a change of state that has to be reported.
3. **One accent.** `--accent` marks the primary action, focus and the brand. No second brand colour, no
   category colours for navigation.
4. **The data palette is for categories, never for meaning.** `--d1` … `--d6` colour series and figures. A
   figure has the same colour everywhere, catch-all buckets are grey (`--d6`).
5. **Sentence case** for headings, column headers and labels. Capitals only in badges.
6. **One serif heading per page** (`h1`, `--font-serif`), then the filter row, then the content.
7. **The topbar is at the top and fixed**: the back button at the far left, then the brand, filters in the
   middle, and on the right sync, status and light/dark. None of these belong in the sidebar or at the foot
   of the page. The topbar stays put while scrolling (`position: sticky`, no scroll container of its own);
   whatever else sticks (table headers, day headings, side columns) stops beneath it:
   `top: var(--sticky-top, 0px)`, set by `js/sticky-offsets.js`.
8. **Back to the calling page.** Whoever drills down returns with the back button at the top left (not the
   browser's), level by level, to exactly where they came from, with filters and scroll target. A click in
   the navigation starts a new trail. That is why filters live in the address (`js/back-nav.js`).
9. **Breadcrumbs on every detail page**: above the title the path to the lists above it, the current level
   bold and without a link; below it the object itself as the `h1` (`js/crumbs.js`).
10. **Cards**: hairline border, 12 px radius, no shadow. Shadows only for overlays (menu, dialog).
11. **Figures with a trend**: a figure that changes is shown as a tile with a sparkline and its usual value
    ("usually …"), not as a bare number. Every tile and every row leads to its detail.
12. **Charts**: one height (`--chart-h`), thin straight lines, horizontal grid lines only, legend at the
    bottom left, no entry animation (`js/chart-theme.js`).
13. **Light and dark**: the operating system decides, the toggle overrides until the next system change or
    reload (`js/theme.js`). Both modes are designed as equals.
14. **System fonts only.** Nothing is fetched from third parties on load.
15. **Loading placeholders** have a tone of their own (`--sk-base`, `--sk-sheen`), empty states say in one
    sentence what is missing.
16. **No accordions, no emojis**, no animation as decoration.
17. **A collapsed navigation does not lose its sub views.** When the sidebar is folded to a rail of icons,
    a main item (hover, click, tap, keyboard) opens its sub views in a flyout beside it, above the content,
    without shifting the layout (`js/nav-flyout.js`). Esc, a click elsewhere or a selection closes it. The
    parts of a sub view (third level) are indented beneath it in groups; Tab moves from main item to main
    item, the arrow keys through the sub views. Without entries the flyout says why ("Loading …",
    "No …").

## Tokens

| Token | Dark | Light | Purpose |
|---|---|---|---|
| `--bg` | `#1a1918` | `#faf9f5` | page, topbar |
| `--bg-card` / `--bg-elev` | `#252422` / `#2a2927` | `#ffffff` | cards / overlays |
| `--bg-hover` / `--bg-active` | `#2e2d2a` / `#383632` | `#f2f0e9` / `#e9e6dc` | hover, active, fields |
| `--border` / `--border-strong` | `#33312d` / `#423f3a` | `#e7e4da` / `#d7d3c6` | hairlines |
| `--text` / `--text-muted` / `--text-light` | `#ece9e2` / `#a29e94` / `#76726a` | `#1f1e1b` / `#6b675e` / `#9a968b` | text |
| `--accent` (+ `-hover`, `-dim`) | `#d97757` | `#c6613f` | the only accent |
| `--error` / `--warning` / `--success` / `--info` (+ `-dim`) | | | semantics, used sparingly |
| `--d1` … `--d6` | terracotta, blue, ochre, teal, violet, grey | | data palette |
| `--fs-2xs` … `--fs-3xl` | 11 … 28 px | | font sizes |
| `--gap-xs` … `--gap-xl` | 4 … 32 px | | spacing |
| `--r-sm` / `--r` / `--r-card` / `--r-pill` | 6 / 8 / 12 / 999 px | | radii |
| `--chart-h` / `--chart-h-sm` | 260 / 180 px | | chart heights |
| `--z-sticky` / `--z-topbar` / `--z-overlay` | 2 / 30 / 40 | | layers: table header, topbar, overlays |

## Components (`css/components.css`)

`.nav-flyout` (`-sub`, `-group`, `-empty`; `js/nav-flyout.js`), `.topbar` (`.topbar-back`, `.topbar-brand`, `.topbar-spacer`, `.topbar-actions`, `.topbar-status`, `.status-dot`),
`.breadcrumbs` (`js/crumbs.js`), `.page`, `.page-head`, `.btn` (`-primary`, `-icon`), `.input`, `.select`, `.field`, `.card`, `.grid`,
`.stat` (`js/viz.js` → `statTile()`), `.sparkline`, `.split`, `.table`, `.badge`, `.chip`, `.empty`,
`.skeleton`, `.chart-box`. The example page `example/index.html` shows all of them.
