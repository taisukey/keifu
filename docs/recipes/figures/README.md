# Recipe figures — static renderer

The still figures in the recipes were originally baked into the pages as
hand-placed SVG: the drawing was the only record of its own data. This
folder turns them back into data + a renderer.

- `pedigree-data.json` — the ancestor chart's 15 people (Ahnentafel
  numbers, names and sub-lines in English and Japanese).
- `render-figures.py` — generates the pedigree figure from that data and
  rewrites the `<svg>` inside `../pedigree.html` and
  `../pedigree.ja.html`. An Ahnentafel layout is a pure function of the
  ancestor numbers, so this figure never needs hand editing again.
  Run: `python3 render-figures.py`
- `keizu-data.json` — the keizu figure's people and relations, extracted
  from the published drawing into semantic form (couples, births with
  birth/adopted kinds, side relations). The keizu layout itself is
  hand-composed — couples, sibling bars and side relations placed by
  eye — so generating it is the next step; this file is its input.

All people in these files are fictional.
