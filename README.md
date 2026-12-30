<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img src="docs/logo-light.svg" alt="keifu logo" width="88">
  </picture>
</p>

# keifu

<p align="center">
  <a href="https://www.npmjs.com/package/@taisukey/keifu"><img src="https://img.shields.io/npm/v/@taisukey/keifu" alt="npm version"></a>
  <a href="https://github.com/taisukey/keifu/blob/main/LICENSE"><img src="https://img.shields.io/github/license/taisukey/keifu" alt="License: MIT"></a> <a href="https://deepwiki.com/taisukey/keifu"><img src="https://devin.ai/assets/askdeepwiki.png" alt="Ask DeepWiki" height="20"></a>
</p>
<p align="center">
  <a href="https://taisukey.github.io/keifu/playground.html"><img src="docs/demo-button.svg" alt="Try keifu in your browser"></a>
</p>

<p align="center">
  <b>English</b> · <a href="README.ja.md">日本語</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a>
</p>

> keifu-family: foundation layer · stable

keifu （系譜, "lineage"):

**Lineage visualization, dependency-free and in a single file** — keifu draws the family tree of parts and revisions: who came from whom, and what changed between two days.

- A small viewer for network data — pass nodes and edges as JSON, get four views: graph, cards, tree, matrix
- One JavaScript file, 32.3 KiB gzipped, no build step — runs in old browsers too (verified on an iPad 3, iOS 9)
- Data with days draws the lineage: timeline playback, derivation edges, ghost display for superseded nodes
- Diff mode compares two days: only what changed in between lights up — new, replaced, gone, and left-on-an-unknown-day — while the rest sinks back
- Graph navigation: wheel, pinch or the + / − buttons to zoom; drag the background to pan
- Toolbar search dims non-matches — substring match on labels, ids and group names, case-insensitive
- Depth selector caps the generations shown: All, or 1–5 down from the roots
- Layout switches glide into place instead of jump-cutting; the selection stays marked (and centred, in the graph) across view and layout switches
- The counts line in the toolbar — nodes · edges · days — stays the same in every view
- Matrix view prints the same data as an adjacency table — filled dots for composition edges, rings for derivation — for exact reading; superseded nodes stay, marked and dimmed. Matrix is a core view, one of the four: when the picture must be checked cell by cell, this is the seat
- The toolbar's transport row (fit / play / slider / date) can move under the picture with `transport: "below"`, and its search and counts tools can be hidden with `tools: false` when the host page provides its own

**Playground: [taisukey.github.io/keifu/playground.html](https://taisukey.github.io/keifu/playground.html)** — paste data and see the lineage. The whole API is driven from buttons on the [component recipe](https://taisukey.github.io/keifu/recipes/component.html).

- **Sample — genryū （源流）: [taisukey.github.io/keifu/sample-genryu.en.html](https://taisukey.github.io/keifu/sample-genryu.en.html)** — a prototype view that traces how far an influence spreads, and where it stops. Fictional data only.

## Performance

Measured, not promised — keifu.js v0.21.1 on an M1 Mac Mini (Apple M1, 8 GB), Brave 1.101.67 (headless), 2026-12-26. Synthetic lineage data (branching tree plus cross edges, edges/nodes ≈ 1.3), force layout, medians of 3 runs:

| Nodes | Mount | Settle | Frame |
| ---: | ---: | ---: | ---: |
| 100 | 8 ms | 4.7 s | 16.6 ms |
| 1,000 | 81 ms | 5.2 s | 18.1 ms |
| 2,500 | 466 ms | 14.7 s | 51.9 ms |
| 5,000 | 1.8 s | 35.3 s | 124.3 ms |

- Smooth up to about 1,000 nodes. As a yardstick, the force graph view serves up to roughly 2,500 nodes; beyond that scale is the trigger for considering a Canvas renderer
- The full record — method, the second environment's table, every shape and layout, and the raw run data: [Performance](https://taisukey.github.io/keifu/performance.en.html)

## Install

Three ways in, no build step in any of them:

- npm:

  ```sh
  npm install @taisukey/keifu
  ```

- Copy `keifu.js` into your project and load it with a script tag — there is nothing else to install
- Load it from a CDN:

  ```html
  <script src="https://cdn.jsdelivr.net/npm/@taisukey/keifu@0.21/keifu.js"></script>
  <div id="app"></div>
  <script>
    keifu.mount(document.getElementById("app"), {
      nodes: [{ id: "a", label: "Parent" }, { id: "b", label: "Child" }],
      edges: [{ from: "a", to: "b", type: "derive" }]
    });
  </script>
  ```

That is a complete page: one script tag, one mount call.

- No download at all: open the [Playground](https://taisukey.github.io/keifu/playground.html), shape your data, and press **open in CodePen** — the pen is created in your own session with the CDN build loaded, no account needed

**For coding agents:** a skill is included — `npx skills add taisukey/keifu`
teaches your agent the nodes/edges grammar, the non-features, and the common
mistakes, so it writes keifu data without guessing.
Agent-readable summary: [llms.txt](https://taisukey.github.io/keifu/llms.txt) · [llms-full.txt](https://taisukey.github.io/keifu/llms-full.txt)

## Use

```js
import { mount } from "@taisukey/keifu";        // or: const h = keifu.mount(...) with the UMD file

const h = mount(document.getElementById("app"), {
  nodes: [
    { id: "asm", label: "Assembly", kind: "assembly", day: 0 },
    { id: "prt", label: "Part",     kind: "part",     day: 1 }
  ],
  edges: [ { from: "asm", to: "prt", qty: 2, day: 1 } ],
  dates: ["2026-01-01", "2026-01-02"]
}, {});

h.setLayout("hierarchy");   // "force" | "hierarchy" | "timeline"
h.focus("prt");
```

The mount returns a handle:

- `setData` — positions of surviving nodes are kept
- `issues()` — input dropped at ingest, reported instead of silently lost: qty and day values that do not read as numbers, edges naming missing nodes, nodes with no usable or a repeated id, events with no text, non-object entries. Ids are read as strings, so a numeric id names the same node as its string form. Empty when the data was clean
- `setDay(day)` — drive the timeline from the host; the value snaps to the latest day not after it, and `null` means the latest day
- `play()` / `pause()` — the same playback as the toolbar button, driven from the host
- `setDiff(from, to)` / `diffSummary()` / `diffDetail()` — highlight what changed in the window (from, to]; a node that left without a successor can carry the day in `meta.out`, and the mount option `diff: [from, to]` applies a diff from the first paint
- `select`, `focus`, `highlight`, `filter`, `expand`, `collapse`, `fit`
- `keifu.registerView({id, label, when, render})` — register an extra view from outside the core; a view whose `when(data)` returns a string instead of `true` keeps its button visible but disabled, with that string as the reason
- `setLayout`, `setTone` (`std` / `dark` / `mono`), `setTheme`
- Exports: `exportSVG()`, `exportDOT()`, `exportMermaid()`, `exportTimeline()` — the full dataset as DOT, Mermaid or timeline text; the Mermaid and timeline exports return `null` when the dataset cannot be expressed in the notation

Text comes in as well:

- `keifu.fromMermaid(text)` — the common subset of Mermaid flowchart syntax: shapes, chains, `&` fan-out, edge labels, dotted links as derive edges, subgraphs as groups, `click` statements as node links in `meta.url`. A statement outside the subset, or one id carrying two different labels, returns `null` — never a partial read. Presentation statements (`classDef`, `style`, …) are skipped: keifu data has no place for them, and styling lives in the mount options
- `keifu.fromDOT(text)` — the DOT subset that `exportDOT()` emits, so DOT round-trips: clusters as groups, `×N` labels as quantities, dashed edges as derive edges, bold nodes as roots, `URL` attributes as node links. Undirected graphs, HTML-like labels and port specifications are outside the subset and return `null`. Attributes outside the subset (`color`, `shape`, …) are not carried, for the same reason as Mermaid's presentation statements
- `keifu.fromTimeline(text)` — a plain-text timeline notation, one `YYYY-MM-DD label` entry per line: `#` headings as section groups, consecutive entries in a section chained as derive edges. An entry may end with `@id` to fix its node id, and with a URL (after the `@id` when both are present) carried as `meta.url`. Invalid calendar dates, unrecognised lines and duplicate ids return `null`
- `keifu.toMermaid(nodes, edges)` and `keifu.toTimeline(nodes, dates)` — the pure twins of the handle's `exportMermaid()` / `exportTimeline()`, so text round-trips in all three formats. Both return `null` when the dataset cannot be expressed whole (a node with no usable or a repeated id, an edge naming a missing node, an inexpressible label or id). In the DOT and Mermaid forms, qty rides in the edge label as `×N` — after any label text, signed and fractional included — so every quantity round-trips exactly
- One honest limit: the timeline notation has no place for free-standing event text, so a round-trip through it regenerates events from the node labels — arbitrary edge sets and original event wording are not preserved (Mermaid and DOT keep their shapes exactly)

Options:

- `transport` — `"bar"` (default) keeps every control in the top bar; `"below"` moves the transport controls under the stage and groups the bar into fixed one-line strips whose heights never change
- `tools` — `false` hides the toolbar's search box, hit count, counts line and depth selector
- Callbacks: `onSelect`, `onHover`, `onDragEnd`, `onViewChange`, `onDayChange`
- Render hooks: `renderNode` (used by the graph and, as a thumbnail, by the cards view) and `renderDetail`. If `renderNode` throws, keifu falls back to the default drawing for that node rather than failing the render
- `renderDetail` may return an Element (recommended) or a string; a string is inserted as HTML, so escape any untrusted values before including them
- `nodeStyle` — a per-property dictionary; host-supplied strings and colours
- Layout display names lean to purpose — the `layoutForce` / `layoutHierarchy` / `layoutTimeline` strings, Spread / Hierarchy / Time by default — while the API keeps the names `force` / `hierarchy` / `timeline`
- TypeScript definitions are included (`keifu.d.ts`)

## Theming

The viewer's colours and font are a small, stable contract:

- A **theme** is an object `{vars, colors}`, passed as `opts.theme` at mount time or applied later with `handle.setTheme(theme)`; `null` clears it
- `vars` — CSS custom properties from the table below, applied inline on the viewer root, so they outrank the tone presets; keys may be written with or without the leading `--`
- `colors` — node colours by group/kind key (the same keys as `opts.colors`)

| Variable | Role | Default |
|---|---|---|
| `--kf-bg` | viewer background | transparent |
| `--kf-fg` | text colour | inherited |
| `--kf-muted` | secondary text | `#777` |
| `--kf-border` | borders and dividers | `#8886` |
| `--kf-edge` | edge lines | `#999` |
| `--kf-accent` | active buttons and highlights | `#151516` |
| `--kf-on-accent` | text on the accent colour | `#f7f7f8` |
| `--kf-font` | font family | `ui-monospace, SFMono-Regular, Menlo, monospace` |

- Precedence for vars, strongest first: theme vars → tone preset (`std` / `dark` / `mono`) → CSS variables set by the host page on the mount element or an ancestor → built-in defaults
- Precedence for node colours: `nodeStyle` → theme `colors` → `opts.colors` → the built-in palette

Two ready-made recipes (Blueprint, Paper) are in [docs/theming-recipes.md](docs/theming-recipes.md), wired to buttons on the [component recipe](https://taisukey.github.io/keifu/recipes/component.html).

## Files

- `keifu.js` — the component (UMD, works with a plain script tag; 32.3 KiB gzipped, zero dependencies)
- `keifu.mjs` — the ES module build (generated by `build-esm.mjs` from `keifu.js`)
- `keifu-diff.js` — an optional add-on file, deliberately not a core view: load it after `keifu.js`, merge two datasets with `keifuDiff.merge(before, after)`, and it registers a Diff view — added, removed and changed nodes and edges in one tree, colour as sign only, counts on a note line. The same judgement rules as keifu-tui's `--diff` and keifu-mcp's `diff` tool
- `keifu-sankey.js` — an optional add-on file, deliberately not a core view: load it after `keifu.js` and it registers a Sankey view for quantity-bearing data (flows follow the recipe in `docs/recipes/sankey.html`; what it assumes or folds is reported on a note line under the figure). Sankey answers only "how much flows where" — data without quantities does not need it, so it stays out of the core file
- `keifu-flow.js` — an optional add-on file, deliberately not a core view: load it after `keifu.js` and it registers a Flow view for quantity-bearing data — each edge's own qty as the thickness of a band between columns of nodes, for quantities that already sit on the edges, where Sankey's propagation rule does not apply. An edge carried as `missing` is drawn as a red-striped band with a "?" badge and is never counted into totals; what was left out is reported on a note line under the figure
- `keifu.d.ts` — TypeScript definitions
- `ACCESSIBILITY.md` — what the component does and does not do about accessibility
- `CHANGELOG.md` — what changed in each version
- `RELEASE-CHECKLIST.md` — the release pattern distilled from this project's own first release cycle (in Japanese)
- `docs/` — the demo site served at taisukey.github.io/keifu

## Non-Features

In order to stay small and focused, the following will not be added:

- **No finished deliverables.** No reports, orders or documents are generated. The library ends at handing over: views, diffs and exports that your own tools continue from.
- **No framework wrappers in the core.** keifu is one plain JavaScript file. React/Vue/etc. skins, if any, live outside the core.
- **No data fetching, no server, no tracking.** You pass data in; nothing is sent anywhere.
- **No silent data loss.** Input the library cannot use is reported via `issues()`, never quietly dropped or rewritten.
- **No new data option without removing an existing one.** The option count is part of the signboard. Options that only place the viewer on the host page (`transport`, `tools`) are not data options and stay outside the count.
- **No editing in the core.** keifu is for reading and deciding; authoring lives in text (the Playground edits text, not the graph). A separate editor was considered and deliberately shelved.
- **No subject-specific charts.** Genealogies, school lineages and part revisions are recipes — documents of data, legend and notes — not library features. The core grows only through a gate: useful for every subject, small, zero-dependency.
- **No new views or layouts beyond the caps** (4 views, 6 layouts) unless one is removed in exchange.
- **No relation vocabulary in the grammar.** Edge types stay free-form; conventions such as marriage, adoption or teacher–student live in recipes.
- **No 3D in keifu.js.** Spatial viewing is keifu-3d's role.

## Where it comes from

- Began as the viewer underneath [chatmap](https://github.com/taisukey/chatmap), a Muse skill that maps chat threads
- Extracted as a standalone component on 2026-11-26, and later moved into this repository of its own
- Draws anything with nodes and edges — a bill of materials, a site tree, a family tree — and chatmap keeps using it from here

## The family

One grammar, a renderer for each role:

- keifu — 2D in the browser, to read (this repo)
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D, to look at
- [keifu-tui](https://github.com/taisukey/keifu-tui) — the terminal, to check from a shell
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — MCP, for agents to ask the lineage
- [keifu-quicklook](https://github.com/taisukey/keifu-quicklook) — Quick Look in Finder, to glance
- [ohgi](https://github.com/taisukey/ohgi) — sunburst / icicle views of the same trees
- [holon](https://github.com/taisukey/holon) — tree exploration where every part can become the whole
- [chatmap](https://github.com/taisukey/chatmap) — a skill that maps chat threads
- The grammar itself: [keifu grammar 1](https://taisukey.github.io/keifu/grammar.html) — the spec in words, with the JSON Schema and the conformance guide.
- Converters: [the converter contract](https://taisukey.github.io/keifu/converters.html) — how data enters and leaves the grammar, and the promises converters keep.


## Development

The demo page has an end-to-end regression gate built on
[e2e](https://github.com/e2e-inc/e2e) (dev-only; the library itself stays
zero-dependency). Deterministic tests live in `tests/e2e/demo.e2e.ts`, and
one natural-language step in `tests/e2e/agent.e2e.ts` is recorded in
`.e2e/cache/`, so CI replays it with no model key:

```sh
npm ci
npx e2e-web install chromium   # first time only
npm run test:e2e               # e2e run --strict-cache
```

To re-record the agent step after the demo page changes, run it once with a
model key in the environment and commit the updated `.e2e/cache/`:

```sh
DEEPSEEK_API_KEY=... npx e2e run tests/e2e/agent.e2e.ts
```

## License

MIT

Maintained by [Studio Tico](https://studiotico.com/).
