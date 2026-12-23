# Recipe figures — static renderer

The still figures in the recipes were originally baked into the pages as
hand-placed SVG: the drawing was the only record of its own data. This
folder turns them back into data + a renderer.

- `pedigree-data.json` — the ancestor chart's 15 people (Ahnentafel
  numbers, names and sub-lines in English and Japanese).
- `render-figures.py` — generates both figures from their data and
  rewrites the `<svg>` inside the recipe pages. An Ahnentafel layout is
  a pure function of the ancestor numbers, so the pedigree figure never
  needs hand editing again.
  Run: `python3 render-figures.py`
- `keizu-data.json` — the keizu figure's people and relations in
  semantic form (couples, births with birth/adopted kinds, side
  relations). The generator computes all geometry — marriage double
  lines, sibling bars, drops, the double drop of an adopted child,
  dashed side relations; only the box positions are recorded as data
  (`layout.order` / `layout.x`). The generated figure is byte-identical
  to the hand-composed original it replaced (verified 2026-12-01).

All people in these files are fictional.
