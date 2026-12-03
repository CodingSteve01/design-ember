# Changelog

From 1.7 on, release notes are published as GitHub Releases, generated from the commit messages. The entries
below cover earlier versions.

## 1.6.0

Flyout: a sub view can carry its own parts (`children`, third level), indented in named groups. Without entries
it opens with a note (`empty`, e.g. "Loading …") instead of staying silent. Long names end with an ellipsis, the
full name is in the tooltip. The links sit outside the tab order: Tab moves from main item to main item, the
arrow keys through the sub views. `refresh()` keeps the focus.

## 1.5.2

`destroy()` also removes the listeners on the navigation and on the flyout.

## 1.5.1

Flyout: Esc returns the focus to the main item without reopening the flyout. A change of address keeps the focus
on the sub view. Counts are part of the link name for screen readers (`Inbox: 3, needs action`). `destroy()`
removes all listeners. Layers as tokens: `--z-sticky`, `--z-topbar`, `--z-overlay` (the topbar and the table
header use them, values unchanged).

## 1.5.0

A sub view in the flyout can carry its count (`count`, red with `alert`), as in the expanded navigation: when
collapsed, the icon shows a total and the flyout says where it comes from.

## 1.4.1

The flyout opens as a popover in the top layer, even when the navigation is sticky (`position: sticky` creates
a stacking context of its own, so content beside it used to paint above it); without the Popover API it stays
with `z-index`. Many sub views scroll inside the flyout, the name of the main item stays at the top.

## 1.4.0

Collapsed side navigation: a main item in the icon rail opens its sub views in a flyout beside it, above the
content (`.nav-flyout`, `css/components/nav-flyout.css`, `js/nav-flyout.js`). Opens on hover, click or tap and
keyboard focus; the arrow keys move through the sub views, Esc returns to the main item. The product only says
when the rail is collapsed and which sub views a main item has.

## 1.3.1

The back button fades on hover (`--t`), like the buttons and like the original dashboards.

## 1.3.0

The topbar stays fixed at the top (`top: var(--topbar-top, 0px)`, above everything else that sticks). The new
module `js/sticky-offsets.js` sets `--topbar-top` and `--sticky-top`, also when a navigation strip sticks above
the topbar on narrow screens. Table headers stop beneath the topbar.

## 1.2.0

Components can be included one by one (`css/components/<name>.css`, `components.css` imports all of them), so an
existing product can switch step by step. The chart theme also turns off hover transitions. `--font-mono` names
"SF Mono".

## 1.1.0

Back button at the top left (`.topbar-back`, `js/back-nav.js`): returns level by level to exactly the calling
page, a click in the navigation starts a new trail. Breadcrumbs (`.breadcrumbs`, `js/crumbs.js`) above the page
title of every detail page. Both follow the pattern of the original dashboards.

## 1.0.0

First version, merged from the original dashboards: tokens (Ember dark, parchment light, data palette `--d1` …
`--d6`), base CSS, components with topbar, theme toggle, Chart.js theme, sparkline, split bar, stat tile, token
check.
