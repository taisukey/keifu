---
name: keifu
description: Draw lineage and composition data (parts/BOM, revisions, family or school lineages, version history) as an interactive graph, cards, tree, or matrix view with a day-by-day timeline and diff mode, using the zero-dependency single-file keifu library. Use when the user wants to visualise nodes/edges JSON, a bill of materials, what changed between two dates or revisions, or where a part is used — in a web page, with no build step and no framework.
---

# keifu

keifu （系譜， "lineage") is one JavaScript file (28.6 KiB gzipped, zero
dependencies, runs on old browsers). You pass nodes and edges as JSON; it
draws four views of the same data — graph, cards, tree, matrix. When the
data carries days, it adds a lineage timeline with playback and a diff
mode that lights up only what changed between two days.

Current version: 0.21.1. MIT licensed.

## When to use / when not to

keifu-family: foundation layer, stable. This is the grammar the
other tools read.

Use keifu when:

- The data is nodes and edges: parts and revisions, a BOM's
  where-used, a family or school lineage, a version history.
- The question is who came from whom, or what changed between two
  days or revisions (timeline playback, diff mode).
- One page needs graph, cards, tree, and matrix views of the same
  data, with no build step.

Do not use keifu when:

- The whole composition of one tree should read in a single static
  picture — that is ohgi's seat.
- One part should become the whole and shares be re-measured
  against it while drilling in — that is holon's seat.
- The subject is a landscape of conversation threads — that is
  chatmap's seat.
- The reader is a terminal or an agent rather than a web page —
  that is keifu-tui / keifu-mcp.

## Install

```sh
npm install @taisukey/keifu
```

Or one script tag, no build step:

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/keifu@0.20/keifu.js"></script>
<div id="app"></div>
<script>
  keifu.mount(document.getElementById("app"), {
    nodes: [{ id: "a", label: "Parent" }, { id: "b", label: "Child" }],
    edges: [{ from: "a", to: "b", type: "derive" }]
  });
</script>
```

ESM: `import { mount } from "@taisukey/keifu";`

## The grammar (minimum shape)

```js
keifu.mount(el, {
  nodes: [
    { id: "asm", label: "Assembly", kind: "assembly", day: 0 },
    { id: "prt", label: "Part",     kind: "part",     day: 1 }
  ],
  edges: [ { from: "asm", to: "prt", qty: 2, day: 1 } ],
  dates: ["2026-01-01", "2026-01-02"],
  events: [ { day: 1, text: "Part added", node: "prt" } ]
}, {});
```

- Node: `{ id, label, kind?, group?, day?, meta?, superseded? }`.
  `day` is a 0-based index into `dates`. `superseded: true` renders a
  ghost — kept in the lineage, not deleted. `meta.url` makes the node a
  link; `meta.out` can carry the day a node left without a successor.
- Edge: `{ from, to, qty?, label?, type?, day? }`. `qty` is the count
  used (BOM quantities). `type: "derive"` renders dashed, for lineage
  derivation; other types are free-form — the grammar carries no
  relation vocabulary.
- Event: `{ day, text, node? }` for the timeline feed.

The mount returns a handle: `setData`, `setDay(day)` (`null` = latest),
`play()` / `pause()`, `setDiff(from, to)` with `diffSummary()` /
`diffDetail()`, `select`, `focus`, `highlight`, `filter`, `expand`,
`collapse`, `fit`, `setLayout("force" | "hierarchy" | "timeline")`,
`setTone("std" | "dark" | "mono")`, `setTheme`, and exports
`exportSVG()`, `exportDOT()`, `exportMermaid()`, `exportTimeline()`.

Text in: `keifu.fromMermaid(text)`, `keifu.fromDOT(text)`,
`keifu.fromTimeline(text)` parse the common subsets and return `null`
outside them. `keifu.registerView({id, label, when, render})` adds a
view from outside the core.

Useful options: `transport: "below"` moves the timeline controls under
the picture; `tools: false` hides the toolbar search/counts when the
host page provides its own; callbacks `onSelect`, `onHover`,
`onDragEnd`, `onViewChange`, `onDayChange`.

## What it does not do

- No finished deliverables: no reports or order documents. It ends at
  views, diffs and exports your own tools continue from.
- No framework wrappers in the core, no data fetching, no server, no
  tracking. You pass data in; nothing is sent anywhere.
- No editing in the core. Authoring lives in text (the Playground edits
  text, not the graph).
- No subject-specific charts and no relation vocabulary: genealogies,
  part revisions and the like are data recipes, not library features.
- Views are capped at 4 and layouts at 6; a new one replaces an old one.
- No 3D in keifu.js (that is keifu-3d's seat).

## Common mistakes

- **Expecting silent cleanup.** Input the library cannot use is
  reported via `issues()`, never quietly dropped or rewritten. Check
  `issues()` after mounting data you did not author.
- **Dates as strings on nodes.** `day` is a numeric index into the
  `dates` array, not a date string.
- **Deleting replaced nodes.** Mark them `superseded: true` instead;
  the ghost is what makes the lineage and the diff readable.
- **Unescaped HTML in `renderDetail`.** It may return an Element
  (recommended) or a string; a string is inserted as HTML, so escape
  untrusted values first.
- **Round-tripping through timeline text.** The notation has no place
  for free-standing event text; events regenerate from node labels.
  Mermaid and DOT keep their shapes exactly.

## Try it

- Playground (edit data, see the picture, export embed code):
  https://taisukey.github.io/keifu/playground.html
- Live demo: https://taisukey.github.io/keifu/
- npm: https://www.npmjs.com/package/@taisukey/keifu
- Source: https://github.com/taisukey/keifu

One grammar. Many small tools. The data passes between them unchanged —
the same `{ nodes, edges }` feeds ohgi (whole at a glance) and holon
(drill in).
