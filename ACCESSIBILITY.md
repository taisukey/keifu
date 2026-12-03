# Accessibility

What keifu does — and does not — do about accessibility, stated plainly so
nobody has to guess. This document describes keifu 0.18.0 If you find a gap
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
- **Tree rows are keyboard-operable.** Each row is focusable and activates
  with Enter or Space — expanding/collapsing a parent (its state is
  exposed with `aria-expanded`) or selecting a leaf. Focus is kept on the
  row across the re-render that expanding causes.
- **Reduced motion is honoured.** With `prefers-reduced-motion: reduce`,
  the force layout settles instantly instead of animating, layout
  switches apply instantly instead of morphing, view switches appear
  instantly instead of sliding, and the
  timeline's play button jumps straight to the last day instead of
  auto-advancing.
- **The selection survives switching.** It stays marked in Cards and Tree (and centred in the graph after a layout switch), so changing views never silently loses your place.
- **Search is a plain text field.** The toolbar's search field dims
  non-matching nodes (and outlines matching cards; it matches labels,
  ids and group names), announces the
  visible match count through a polite live region, focuses the first
  match on Enter and clears on Escape.

## Known gaps

- **The Depth selector is a native select.** Capping the generations
  shown (All, or 1–5 from the roots) is a plain `<select>` in the
  toolbar, operable by keyboard and announced like any form control.
- **Screen-reader support is best-effort.** Labels and controls are exposed
  as text, but the graph's spatial relationships are not described in words.
  The cards and tree views carry the same information in linear form and
  are the recommended reading path.
- **Zoom has buttons; pan is pointer-first.** The graph view carries +
  and − buttons (labelled "Zoom in" / "Zoom out") at its lower-right
  corner; they are ordinary buttons, so keyboard and switch users can
  zoom without a wheel or a pinch, and a button greys out at its limit.
  Panning still needs a pointer. Keyboard users can move the selection
  and focus a node. Where Pointer
  Events are unavailable (Safari before iOS 13, for example), touch and
  mouse input are bridged automatically, so dragging, tapping and pinching
  keep working there. On those touch devices a vertical swipe starting on
  the graph's background still scrolls the host page; only a horizontal
  swipe pans the graph, and a touch on a node drags the node.

## The demo site

The pages under `docs/` follow the same approach: native buttons and links,
a visible focus outline, and a Dark / Light / System mode toggle whose
choice is stored locally (localStorage; no cookies, no tracking).
