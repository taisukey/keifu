# Accessibility

What keifu does — and does not — do about accessibility, stated plainly so
nobody has to guess. This document describes keifu 0.8.0. If you find a gap
that is not listed here, please open an issue.

## What works

- **Everything is real DOM.** The graph is inline SVG and the labels are
  actual `<text>` elements, not pixels on a canvas. Find-in-page works, and
  the content is present in the document for assistive technology to reach.
- **The same data has non-graph views.** Cards and tree show the identical
  nodes and relationships as ordinary HTML. Cards are real `<button>`
  elements with the node name, kind and role as their text, so they can be
  tabbed to and activated with a keyboard.
- **Keyboard operation in the graph.** The viewer itself is focusable and
  announces itself ("keifu viewer — arrow keys move the selection, Enter
  focuses"). Arrow keys move the selection to the nearest node in that
  direction; Enter centres it. The selected node's details appear as HTML
  text below the graph, so selection is never conveyed by colour alone.
- **Controls are native elements.** View switching, fit, play/pause and the
  timeline slider are real buttons and a real range input. The view buttons
  expose their state with `aria-pressed`.
- **Colour is not the only channel, and can be replaced.** Node colours come
  from a palette but every node also carries a text label. The built-in
  `mono` tone and the theming contract (see the README's Theming section)
  let a host restyle the viewer, including high-contrast combinations.

## Known gaps

- **Tree rows are clickable `<div>`s**, not buttons: they cannot be reached
  or activated by keyboard alone. Use the cards view as the keyboard
  alternative for the same structure.
- **No reduced-motion support yet.** The force layout animates while it
  settles and the timeline can play back automatically;
  `prefers-reduced-motion` is not currently honoured.
- **Screen-reader support is best-effort.** Labels and controls are exposed
  as text, but the graph's spatial relationships are not described in words.
  The cards and tree views carry the same information in linear form and
  are the recommended reading path.
- **Zoom and pan are pointer-first.** Keyboard users can move the selection
  and focus a node, but there is no keyboard zoom control.

## The demo site

The pages under `docs/` follow the same approach: native buttons and links,
a visible focus outline, and a Dark / Light / System mode toggle whose
choice is stored locally (localStorage; no cookies, no tracking).
