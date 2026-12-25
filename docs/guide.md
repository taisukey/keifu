---
title: "keifu — editing by text"
---

<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# Editing keifu by text

Three notations in, one JSON out. You write text, keifu draws — and refuses text it cannot read instead of guessing.


## Workflow

- Write in the [editor](https://taisukey.github.io/keifu/edit.html) — start from a sample, change one line at a time.

- The graph re-renders as you type. On a refusal, the last good picture stays.

- Export: JSON for your page, DOT for Graphviz, or a share link (the data rides in the #d= fragment).

## Mermaid — structure

```text
flowchart TD
  A[Start] --> B[Middle]
  B --> C[End]
  B -.-> D[A note]
```

- Header must be flowchart or graph. [label] is the node text; -.-> is a derive edge.

- The [label] is optional — a bare id (just `A`) shows the id itself as the text.

- subgraph groups its members.

- A click statement with a link — `click A href "https://…"` — becomes the node's meta.url. Other styling statements (classDef, linkStyle) are skipped, not errors.

## DOT — Graphviz files

```text
digraph keifu {
  "a" [label="Start"];
  "b" [label="End"];
  "a" -> "b";
}
```

- digraph only. Clusters become groups; style="bold" marks the root; a ×N edge label becomes qty.

- A node's URL="…" (or href="…") attribute becomes its meta.url.

- Refused: undirected graphs, HTML-like labels, ports (a:b).

- Round-trips: keifu's own exportDOT() output parses back.

## Timeline text — history

```text
# my project
2026-01-05 first prototype @proto
2026-02-14 first test run
2026-03-30 shipped @v1
```

- One line per entry: YYYY-MM-DD, a space, a label. Real calendar dates only.

- A # heading opens a section; entries in a section chain as derive edges.

- A trailing @id fixes the node id. Without it, ids are assigned.

- An entry may end with a link — `2026-03-30 shipped @v1 https://example.com` — carried on the node as meta.url.

## Which one

History → timeline text. Structure → Mermaid. Existing .dot files → DOT. All three produce the same data.

## Mount it

```text
<div id="here"></div>
<script src="keifu.js"></script>
<script>keifu.mount(document.getElementById("here"), DATA, {});</script>
```

One file, no build step. The [component recipe](./recipes/component.html) drives every handle method from buttons.

## When it refuses

- Mermaid — no flowchart header; an unclosed [ bracket.

- DOT — not a digraph; an HTML-like label; a port; a missing }.

- Timeline — a bad date; a line with no date; the same @id twice.
