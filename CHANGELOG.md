# Changelog

Notable changes to keifu, newest first. Version numbers follow the package
version; the library is a single file, so each entry names what changed in
`keifu.js` unless noted.

## 0.21.0 — 2026-12-16

- Conformance fixture synced with keifu-tui (missing-qty cases).
  An edge carrying `missing` is now named in `issues()` as
  `missing-qty` instead of passing silently; rendering
  continues, as with every ingest issue.
- Core semantics named in `issues()`: grammar, duplicate,
  dangling, qty and cycle problems are reported by name, with a
  conformance test shared across the family.
- `keifu-diff.js`: the Diff view as an optional add-on file.
- Toolbar buttons unified to the family rounded shape.
- Agent skill bundled at `skills/keifu/SKILL.md`.

## 0.20.0 — 2026-12-09

- A fourth built-in view, Matrix: the same data as an adjacency
  table — rows are parents, columns are children, a filled dot is a
  composition edge (its radius grows with qty), a ring is a derive
  edge. Nothing is dropped: superseded nodes stay, marked and
  dimmed, and edges past the current day dim instead of vanishing.
  The grid is drawn as a single path, so the figure stays light at
  50+ nodes. New test suite: test-matrix.
- Extra views can be registered from outside the core with
  `keifu.registerView({id, label, when, render})`. A view whose
  `when(data)` returns a string instead of true keeps its button
  visible but disabled, with that string as the reason.
- First add-on file, `keifu-sankey.js` (shipped in the package,
  loaded after `keifu.js`): a Sankey view for quantity-bearing
  data, following the published recipe — root flow is the root's
  own qty or 1, a child's flow is the sum over its parents of
  parent flow x edge qty. Edges without a usable qty count as 1
  and are reported on a note line under the figure; revision-mixed
  data is folded to the latest chain and the folded parts are
  reported too; cyclic data is refused and the involved parts are
  named. The figure animates between days; under
  prefers-reduced-motion it is drawn in its final state. New test
  suite: test-sankey.
- New mount option `transport: "below"`: the transport controls
  (fit / play / slider / date) move out of the top bar into their
  own strip under the stage, and the bar groups into fixed
  one-line strips (views / layouts / search / counts + depth)
  whose heights never change, so nothing below them ever moves.
  The default `"bar"` keeps the exact previous layout.
- Hardening from the pre-release second-eye review: an extra view
  that is on stage when its data stops qualifying falls back to the
  graph view instead of staying up behind its disabled button;
  registering a built-in view's id is refused; id-keyed maps
  (including node ids such as "__proto__") use null-prototype
  objects; the matrix dims derive rings for future edges like the
  composition dots and clamps negative quantities out of its radius
  maths; the Sankey add-on refuses derive-edge cycles as well as
  composition cycles, keys its edge maps collision-proof, and draws
  non-positive quantities as 0 (reported on the note line). New
  test suite: test-extra.
- New mount option `tools: false`: hides the bar's search box,
  hit count, counts line and depth selector — for hosts that
  provide their own search, or need the bar minimal. New test
  suite: test-transport.

## 0.19.3 — 2026-12-07

- Ingest reporting: a qty that does not coerce to a finite number is
  still dropped from the edge (0.19.2), but no longer silently — the
  drop is recorded with its original value, and the host can read the
  record back with the new `issues()` handle method (entries of the
  form `{kind: "qty", from, to, value}`). `setData` starts a fresh
  record. New test suite: test-ingest.

## 0.19.2 — 2026-12-07

- Security fix (CodeQL js/html-constructed-from-input): edge qty is
  coerced to a finite number at ingest and escaped again at the
  detail-panel sink, so a crafted dataset can no longer smuggle
  markup into the rendered views through a string qty. Numeric
  strings ("3") still show as ×3. New test suite: test-security.

## 0.19.1 — 2026-12-05

- Label collision pass: in the layouts whose labels sit centred under
  their dots (Spread, Hierarchy, Time, Placed), two neighbouring labels
  at the same height could print over each other. Labels are now
  stepped down one line at a time (up to three) until they clear the
  labels already placed, once the picture comes to rest. Nothing moves
  while an animation is running, and the offset is recomputed from the
  base position on every pass, so re-renders never accumulate it.

## 0.19.0 — 2026-12-05

- Diff mode: `setDiff(from, to)` highlights what changed in the window
  (from, to] — new nodes, replaced nodes (a successor arriving via a
  derive edge) and gone nodes light up while the rest sink back.
  `diffSummary()` returns the counts and `diffDetail()` the per-node
  classes, and the mount option `diff: [from, to]` applies a diff from
  the first paint, for hosts that render statically and never call
  `setDiff`.
- A node that left without a successor can carry the day it left in
  `meta.out`. A superseded node with neither a successor nor `meta.out`
  left on an unknown day: it counts as gone only when the window
  covers every day it could have left on, and as a fourth class,
  "unknown", otherwise. When a node is both born and replaced inside
  one window, "new" wins.
- Types: the diff methods, the `diff` mount option and the
  `KeifuDiffClass` type are in `keifu.d.ts`.

## 0.18.5 — 2026-12-05

- The hierarchy layout's display name is now "Hierarchy" (was "Tree").
  The toolbar showed "Tree" twice — once for the Tree view and once for
  the layout — and the two meanings collided on one bar. Only the
  display string changed: the API name `hierarchy` and the
  `layoutHierarchy` string key are unchanged, and hosts that override
  the string are unaffected.

## 0.18.4 — 2026-12-03

- Hardening, no behaviour change: the internal HTML escaper now also
  escapes double and single quotes, so values stay safe if a future
  call site ever places them inside an attribute.
- Tests: two new suites — one byte-compares `docs/keifu.js` against
  `keifu.js` so the Pages copy cannot drift, and one type-checks the
  hand-written `keifu.d.ts` against a sample consumer (runs where a
  TypeScript compiler is available, SKIPs otherwise; CI installs it).
- Docs: the README now states the `renderDetail` contract plainly —
  returning an Element is recommended; a returned string is inserted
  as HTML, so the host escapes untrusted values.

## 0.18.3 — 2026-12-03

- On narrow screens the layout button group may now wrap within
  itself: below 560 px the group breaks between buttons, so the last
  button (Placed) no longer runs off the right edge of the stage on
  phones. Wider screens are unchanged — the group stays on one line,
  and the iPad face verified for 0.18.2 is untouched. Found by a
  real-device check on iPhone.

## 0.18.2 — 2026-12-03

- The day slider no longer pushes the date out of the stage: the
  slider is a fixed-width, non-shrinking bar item (170 px) instead of
  a flexible one. Legacy flex engines (iPad 3) treated the growing
  slider as always fitting, so the row never wrapped and the date
  spilled past the stage edge; with an honest width the bar wraps
  between whole items. No other change.

## 0.18.1 — 2026-12-03

- Toolbar buttons and the depth select no longer shrink: on legacy
  flex engines (iPad 3) the labels of the view buttons and the Fit
  button were clipped ("Gr", "Ca", "Fi") once the layout group stopped
  giving way. Bar items now keep their size and the bar wraps between
  whole items instead.

## 0.18.0 — 2026-12-03

- New graph layout, Placed: nodes that carry coordinates in
  `meta.pos` (`[x, y]`, y pointing up) are drawn at those coordinates,
  normalised into the stage; nodes without coordinates are arranged on
  a circle. The toolbar's layout buttons are now Spread / Tree / Time /
  Layers / Placed.
- Toolbar polish: the layout button group no longer splits across
  lines (it moves to the next line as one piece), and the date beside
  the day slider no longer breaks in the middle.

## 0.17.1 — 2026-12-03

- Layers layout internals: two helper functions declared inside a block
  were rewritten as variable-assigned function expressions, so the file
  keeps passing the project's ES5-grammar guard (older parsers reject
  block-level function declarations). No behaviour change.

## 0.17.0 — 2026-12-03

- New graph layout, Layers: nodes are arranged in columns by group
  (first-appearance order), and each column's order is relaxed toward
  its neighbours so edges cross less. In this layout, labels sit beside
  the dot; labels longer than 18 characters are shortened with an
  ellipsis (the full text stays in the detail panel and search), and
  the last column's labels sit to the left of their dots so nothing
  leaves the stage.
- The toolbar now has layout buttons (Spread / Tree / Time / Layers),
  shown in the graph view, so hosts no longer build their own. The
  demo page's own layout buttons were removed.

## 0.16.0 — 2026-12-01

- View switches slide: when the view changes (Graph / Cards / Tree), the
  incoming view glides in from the right when moving forward and from the
  left when moving back (240 ms). The animation is disabled under
  `prefers-reduced-motion`.

## 0.15.0 — 2026-12-01

- The built-in chrome wears ink now: the default `--kf-accent` is `#151516`
  (was `#2563eb`) and `--kf-on-accent` is `#f7f7f8`, so pressed toolbar
  buttons, selection rings and card highlights are ink-on-paper unless the
  host page sets its own accent. Node colours (the data palette) are
  unchanged.
- The day slider now takes `accent-color` from `--kf-accent` instead of the
  browser's default blue.
- Dark tone: the accent is paper `#e8e8ea` with ink text (was light blue).
- Mono tone: pressed buttons now pair the yellow accent with ink text
  (`--kf-on-accent:#151516`) for legible contrast.

## 0.14.0 — 2026-12-01

- Search widens: the toolbar search now matches node labels, ids and
  group names (still a case-insensitive substring test), so part
  numbers and family names find their nodes.
- A Depth selector in the toolbar caps how many generations are shown
  (All, or 1–5 down from the roots; nodes in cycles count as roots).
  New strings `depth` / `depthAll`.
- Guards move into the repo: `tests/` gains an ES5 grammar suite
  (keifu.js must parse under an ES5 grammar, with no function
  declarations inside bare blocks — the construct that once killed it
  on old Safari) and a jsdom render smoke suite (mount, counts,
  select, setDay, search, depth, view switching, exports, destroy).
  CI installs the two test-only tools (acorn, jsdom) with --no-save;
  the library itself stays zero-dependency.
- `build-esm.mjs` also stamps the version line in ACCESSIBILITY.md,
  closing the last hand-synced version string.
- Documented honestly: a round-trip through the timeline notation
  regenerates events from node labels (the notation has no place for
  free-standing event text); README (EN/JA) says so now.

## 0.13.0 — 2026-12-01

- Links ride every entrance now: Mermaid `click` statements and DOT
  `URL=` / `href=` node attributes land on the node as `meta.url`, like
  timeline entries already did. (A Mermaid click whose target is not
  URL-shaped — the callback form — stays a skipped statement.)
  exportDOT emits the `URL` attribute, so the DOT round-trip keeps
  links too.
- Text round-trips: `handle.exportMermaid()` / `exportTimeline()`,
  with pure twins `keifu.toMermaid(nodes, edges)` and
  `keifu.toTimeline(nodes, dates)`. The timeline export is strict —
  `null` when the dataset cannot be expressed (no ISO date labels, a
  node without a day, an inexpressible id) — and re-importing chains
  sections and regenerates events, as documented on the builder.
- Playback belongs to the host too: `handle.play()` / `pause()`.
- The selection survives switching: it stays marked in Cards and Tree
  (and is scrolled into view), and after a layout switch the graph
  centres on it once the glide lands.
- A counts signboard in the toolbar (`{n} nodes · {e} edges · {d}
  days`, one `counts` string) — the numbers do not change across
  views, so a view switch never looks like a data change.
- Layout display names lean to purpose: new strings `layoutForce` /
  `layoutHierarchy` / `layoutTimeline` (Spread / Tree / Time); the
  API names are unchanged, and the demo's buttons use the new words.
- The test suites moved into the repository (`tests/`, run with
  `node tests/run.js`) with a CI workflow beside the publish one.
- The version has one source — keifu.js. `node build-esm.mjs` now
  propagates it to keifu.mjs, package.json and docs/keifu.js.

## 0.12.0 — 2026-12-01

- Search: the toolbar gains a search field. Typing dims non-matching
  nodes in the graph (and outlines matching cards); the count of
  visible matches is announced politely; Enter focuses the first
  match, Escape clears. New string: `search`.
- `handle.setDay(day)`: hosts can drive the timeline now — the day
  snaps to the latest day not after the value, null means the latest
  day, and onDayChange fires as with the slider.
- Layout switches morph: moving between force / hierarchy / timeline
  glides nodes from their current positions to the new layout over
  ~550 ms instead of jump-cutting. Day scrubbing stays instant, and
  prefers-reduced-motion keeps every switch instant.
- Cards honour renderNode: the hook's drawing becomes the card's
  thumbnail (radius 24 in a 60x60 frame), so photo/diagram nodes look
  the same in Cards as in the graph.
- fromTimeline entries may end with a URL (after the optional @id),
  carried on the node as meta.url.

## 0.11.2 — 2026-11-30

- Publishing only — no library changes. From this release, npm
  publishes run through Trusted Publishing (OIDC) from the GitHub
  Actions workflow in this repository: no stored token, no local
  login step. This release is the first one through that route and
  validates the connection.

## 0.11.1 — 2026-11-30

- Packaging only — no library changes. The 0.11.0 npm tarball
  accidentally included two stray files (`LICENSE.b64` and
  `README.md.b64`): base64 sidecars from the file-transfer step were
  left in the publish staging folder, and npm's always-include rule
  for README/LICENSE files picked them up. The staging folder has
  been cleaned and the transfer step now removes its sidecars, so it
  cannot recur; this release exists so the current tarball is clean
  (exactly the six intended files).

## 0.11.0 — 2026-11-30

- Zoom buttons in the graph view: a + / − pair at the lower-right corner
  of the graph, styled by the theme variables like the rest of the
  chrome. Each press zooms around the centre of the current view in a
  ×0.8 / ×1.25 step, clamped to the same limits as the wheel and pinch
  (1/8 to 2.5 times the full width), and a button disables itself at
  its limit. The buttons are plain HTML buttons with "Zoom in" /
  "Zoom out" labels, so zooming no longer requires a wheel, a pinch,
  or any other pointer gesture.

## 0.10.2 — 2026-11-30

- Legacy touch scroll yield (found on the same iPad 3): with the 0.10.1
  input bridge, a touch starting on the graph's background was claimed
  by the graph, so the host page could no longer be scrolled from the
  graph area. A background touch is now a pan *candidate* until its
  direction is clear: a vertical-dominant move yields the gesture to
  the page (the page scrolls), a horizontal-dominant move claims it as
  a pan, and a touch on a node claims its gesture from the start so
  dragging still wins over scrolling. No change where Pointer Events
  exist.

## 0.10.1 — 2026-11-30

- Bug fix (found on an iPad 3, iOS 9 Safari): the whole file failed to
  parse, so `keifu` never loaded. One helper (`depth`, used by the
  hierarchy layout) was declared inside an `if` block, which strict-mode
  parsers of that generation reject; it is now declared at function
  scope. No behaviour change on modern browsers.
- Older-browser input bridge: where Pointer Events are unavailable
  (Safari before iOS 13), touch and mouse events are translated into
  the pointer handlers, so nodes can be dragged, the background pans,
  taps select, and two-finger pinch zooms. An `Object.values` fallback
  is included for the pinch path. Where Pointer Events exist, nothing
  changes.

## 0.10.0 — 2026-11-28

- New entry point `keifu.fromTimeline(text)`: imports a plain-text
  timeline notation (in the spirit of Markwhen) — one `YYYY-MM-DD label`
  entry per line becomes a node plus a timeline event, `#` headings open
  sections that become groups, consecutive entries in a section are
  chained as derive edges, and the sorted distinct dates are returned
  as the `dates` labels. An entry may end with `@id` to fix its node
  id. Invalid calendar dates, unrecognised lines and duplicate ids are
  outside the subset and return `null`.
- The demo gains a "From timeline text" editor with live re-rendering.
- Accessibility: tree rows are now keyboard-operable (focusable,
  Enter/Space activation, `aria-expanded`, focus kept across the
  re-render), and `prefers-reduced-motion` is honoured — the force
  layout settles instantly and timeline playback jumps to the last day
  instead of auto-advancing. ACCESSIBILITY.md updated accordingly.
- Bug fix (found by the tree keyboard work): a collapsed tree node
  could never be expanded again — the row's toggle was keyed off the
  visible children, and a collapsed node's children are hidden by
  definition. The toggle now follows the structural children, for
  mouse and keyboard alike.

## 0.9.0 — 2026-11-28

- New entry point `keifu.fromDOT(text)`: imports the DOT subset that
  `exportDOT()` emits — clusters become groups, `×N` edge labels become
  quantities, dashed edges become derive edges, bold nodes become roots —
  so DOT output round-trips, and outside Graphviz assets in the same
  subset can be displayed. Undirected graphs, HTML-like labels and port
  specifications are outside the subset and return `null`.
- The demo gains a "From DOT" editor with live re-rendering.

## 0.8.0 — 2026-11-27

- Theming contract: the `--kf-*` CSS variables are now a documented,
  stable surface (table in the README), with two new variables (`--kf-bg`,
  `--kf-font`).
- New `setTheme({vars, colors})` handle method and `opts.theme`; theme
  variables are applied inline and outrank the tone presets. Precedence
  for node colours: nodeStyle → theme colors → opts.colors → palette.
- Example themes (blueprint, paper) wired into the demo and documented as
  copy-paste recipes in the README.

## 0.7.0 — 2026-11-27

- New entry point `keifu.fromMermaid(text)`: imports the common subset of
  Mermaid flowchart syntax — node shapes, chains, `&` fan-out, edge labels
  in both forms, dotted links as derive edges, subgraphs as groups.
  Returns keifu data, or `null` when no flowchart/graph header is found.
- The demo gains a "From Mermaid" editor with live re-rendering.

## 0.6.0 — 2026-11-27

- New handle method `exportDOT()`: the full current dataset as a Graphviz
  DOT digraph (groups as clusters, derive edges dashed, quantities as ×N).
- The demo gains share links: the dataset encoded in the URL fragment
  (`#d=…`), so a view can be linked without a server.
- First release published from this standalone repository
  (previously developed inside the chat-map repository).

## 0.5.0 — 2026-11-26

- `exportSVG()` on the handle; keyboard navigation (arrow keys move the
  selection, Enter focuses).
- TypeScript definitions (`keifu.d.ts`) and an ES module build
  (`keifu.mjs`, generated from `keifu.js`).
- First npm publication, as `@taisukey/keifu`.

## 0.4.0 — 2026-11-26

- Render hooks `renderNode` / `renderDetail`, per-property `nodeStyle`
  dictionary, and tone presets (`std` / `dark` / `mono`) via `setTone`.

## 0.3.0 — 2026-11-26

- Three layouts — force, hierarchy, timeline — via `setLayout`.
- Barnes–Hut approximation above 50 nodes; measured settle of a
  200-node / 360-edge graph in about 8 seconds.

## 0.2.0 — 2026-11-26

- Handle extended: `focus`, `highlight`, `filter`, `expand`, `collapse`,
  `fit`; events `onSelect`, `onHover`, `onDragEnd`, `onViewChange`,
  `onDayChange`; viewBox zoom / pan / pinch.

## 0.1.0 — 2026-11-26

- First extraction from chat-map: `keifu.mount(el, data, opts)` rendering
  graph / cards / tree from one nodes-and-edges JSON, with the lineage
  layer (day slider, playback, derivation edges, superseded ghosts).
