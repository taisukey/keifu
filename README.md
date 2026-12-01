<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img src="docs/logo-light.svg" alt="keifu logo" width="88">
  </picture>
</p>

# keifu

<p align="center">
  <a href="https://www.npmjs.com/package/@taisukey/keifu"><img src="https://img.shields.io/npm/v/@taisukey/keifu" alt="npm version"></a>
  <a href="https://github.com/taisukey/keifu/blob/main/LICENSE"><img src="https://img.shields.io/github/license/taisukey/keifu" alt="License: MIT"></a>
</p>
<p align="center">
  <a href="https://taisukey.github.io/keifu/"><img src="docs/demo-button.svg" alt="Try the keifu demo in your browser"></a>
</p>

<p align="center">
  <b>English</b> · <a href="README.ja.md">日本語</a>
</p>

keifu （系譜, "lineage") is a small viewer for network data. Give it nodes and edges as JSON and it draws them three ways — graph, cards and tree — in a single zero-dependency JavaScript file. When the data carries days, it also draws the lineage: a timeline with playback, derivation edges, and ghost display for the nodes that were superseded along the way. The graph zooms by wheel, pinch or the + / − buttons in its corner, and pans by dragging the background. A search field in the toolbar dims everything that does not match (a case-insensitive substring test on node labels, ids and group names); a Depth selector next to it caps how many generations are shown (All, or 1–5 down from the roots); switching layouts glides the nodes into place instead of jump-cutting. A counts line in the toolbar — nodes · edges · days — stays the same in every view, and the current selection stays marked (and centred, in the graph) across view and layout switches.

**Live demo: [taisukey.github.io/keifu](https://taisukey.github.io/keifu/)** — the demo page drives the whole API from buttons, so you can try everything without writing code.

## Install

```sh
npm install @taisukey/keifu
```

Or copy `keifu.js` into your project and load it with a script tag — there is nothing else to install, and no build step.

Or skip the download entirely and load it from a CDN:

```html
<script src="https://cdn.jsdelivr.net/npm/@taisukey/keifu@0.14/keifu.js"></script>
<div id="app"></div>
<script>
  keifu.mount(document.getElementById("app"), {
    nodes: [{ id: "a", label: "Parent" }, { id: "b", label: "Child" }],
    edges: [{ from: "a", to: "b", type: "derive" }]
  });
</script>
```

That is a complete page: one script tag, one mount call.

No download at all: open the [Playground](https://taisukey.github.io/keifu/playground.html), shape your data, and press **open in CodePen** — the pen is created in your own session with the CDN build loaded, no account needed.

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

The mount returns a handle: `setData` (positions of surviving nodes are kept), `setDay` (drive the timeline from the host; the value snaps to the latest day not after it, `null` means the latest day), `play` / `pause` (the same playback as the toolbar button), `select`, `focus`, `highlight`, `filter`, `expand`, `collapse`, `fit`, `setLayout`, `setTone` (`std` / `dark` / `mono`), `setTheme`, and the data-level exports `exportSVG()` / `exportDOT()` / `exportMermaid()` / `exportTimeline()` (the full dataset as DOT, Mermaid or timeline text; the timeline export returns `null` when the dataset cannot be expressed in the notation). A second entry point, `keifu.fromMermaid(text)`, imports the common subset of Mermaid flowchart syntax (shapes, chains, `&` fan-out, edge labels, dotted links as derive edges, subgraphs as groups, `click` statements as node links in `meta.url`) as keifu data. A third, `keifu.fromDOT(text)`, imports the DOT subset that `exportDOT()` emits (clusters as groups, `×N` labels as quantities, dashed edges as derive edges, bold nodes as roots, `URL` attributes as node links), so DOT output round-trips; undirected graphs, HTML-like labels and port specifications are outside the subset and return `null`. A fourth, `keifu.fromTimeline(text)`, imports a plain-text timeline notation — one `YYYY-MM-DD label` entry per line, `#` headings as section groups, consecutive entries in a section chained as derive edges — and returns nodes, timeline events and the `dates` labels; an entry may end with `@id` to fix its node id and with a URL (after the `@id` when both are present), carried on the node as `meta.url`; invalid calendar dates, unrecognised lines and duplicate ids return `null`. The exports answer in kind: `keifu.toMermaid(nodes, edges)` and `keifu.toTimeline(nodes, dates)` are the pure twins of the handle's `exportMermaid()` / `exportTimeline()`, so text round-trips in all three formats. One honest limit: the timeline notation has no place for free-standing event text, so a round-trip through it regenerates events from the node labels — arbitrary edge sets and original event wording are not preserved (Mermaid and DOT keep their shapes exactly). Options include callbacks (`onSelect`, `onHover`, `onDragEnd`, `onViewChange`, `onDayChange`), render hooks (`renderNode` — used by the graph and, as a thumbnail, by the cards view — and `renderDetail`), a per-property `nodeStyle` dictionary, and host-supplied strings and colours. Layout display names lean to purpose (the `layoutForce` / `layoutHierarchy` / `layoutTimeline` strings, Spread / Tree / Time by default) while the API keeps the names `force` / `hierarchy` / `timeline`. TypeScript definitions are included (`keifu.d.ts`).

## Theming

The viewer's colours and font are a small, stable contract. A **theme** is an object `{vars, colors}` passed as `opts.theme` at mount time or applied later with `handle.setTheme(theme)` (`null` clears it):

- `vars` — CSS custom properties from the table below. They are applied inline on the viewer root, so they outrank the tone presets. Keys may be written with or without the leading `--`.
- `colors` — node colours by group/kind key (the same keys as `opts.colors`).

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

Precedence, strongest first: theme vars → tone preset (`std` / `dark` / `mono`) → CSS variables set by the host page on the mount element or an ancestor → built-in defaults. For node colours: `nodeStyle` → theme `colors` → `opts.colors` → the built-in palette.

Two ready-made recipes (also wired to buttons in the [live demo](https://taisukey.github.io/keifu/demo.html)):

```js
// Blueprint — navy board, pale lines, signal yellow
viewer.setTheme({
  vars: {"--kf-bg":"#16324f","--kf-fg":"#e8f1f8","--kf-muted":"#9db8cc",
         "--kf-border":"#7fb2d955","--kf-edge":"#7fb2d9",
         "--kf-accent":"#ffd23f","--kf-on-accent":"#16324f"},
  colors: {bom:"#ffd23f"}
});

// Paper — warm stock, ink text, vermilion accent
viewer.setTheme({
  vars: {"--kf-bg":"#f6f1e7","--kf-fg":"#2b2620","--kf-muted":"#8a7f6d",
         "--kf-border":"#8a7f6d66","--kf-edge":"#8a7f6d",
         "--kf-accent":"#c73e1d","--kf-on-accent":"#fff8ec"},
  colors: {bom:"#c73e1d"}
});
```

## Files

- `keifu.js` — the component (UMD, works with a plain script tag)
- `keifu.mjs` — the ES module build (generated by `build-esm.mjs` from `keifu.js`)
- `keifu.d.ts` — TypeScript definitions
- `ACCESSIBILITY.md` — what the component does and does not do about accessibility
- `CHANGELOG.md` — what changed in each version
- `RELEASE-CHECKLIST.md` — the release pattern distilled from this project's own first release cycle (in Japanese)
- `docs/` — the demo site served at taisukey.github.io/keifu

## Where it comes from

keifu began as the viewer underneath [chat-map](https://github.com/taisukey/chat-map), a Muse skill that maps chat threads. It was extracted as a standalone component on 2026-11-26 so it can draw anything with nodes and edges — a bill of materials, a site tree, a family tree — and later moved into this repository of its own. chat-map keeps using it from here.

## License

MIT
