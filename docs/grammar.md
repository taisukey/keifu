<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# keifu grammar 1

One grammar. Many small tools. The data passes between them unchanged.

This page is the family's one home for what the data means. The
machine-readable structure is the
[JSON Schema for grammar 1](https://taisukey.github.io/keifu/schema/keifu-grammar-1.schema.json);
this page is the same grammar in words.

## The shape

```json
{
  "grammar": 1,
  "nodes": [ { "id": "eng", "label": "Engine" },
             { "id": "carb", "label": "Carburetor" } ],
  "edges": [ { "from": "eng", "to": "carb", "qty": 1 } ],
  "events": [ { "day": 0, "text": "Design starts" } ],
  "dates": [ "2026-01-01" ]
}
```

- `grammar` — the version. Absent means 1 (every file written
  before versioning). Any other value is refused.
- `nodes` and `edges` are required. `events` and `dates` are
  optional.
- Fields a tool does not use are carried, not dropped: the data
  passes between tools unchanged.

## Nodes

- `id` — a non-empty string, unique in the file.
- `label` — a string. Always write one: an unnamed node can be
  drawn but not read.
- Optional: `kind`, `group` (strings), `day` (a number),
  `superseded` (a boolean; drawn as a ghost), `meta` (an object;
  `code`, `role` and `note` are strings when present, and other
  keys pass through).

## Edges

- `from` is the parent, `to` is the child. Both must name a node
  in the same file.
- A node may have several parents: the shape is a DAG, not only a
  tree. A shared part is written once and reached from each parent.
- The same edge may appear twice. Both copies are kept, and both
  are counted.
- Optional: `qty`, `missing`, `label`, `type` (strings for the
  last two; `"derive"` is drawn dashed in keifu), `day`.

## Quantities: three different statements

- No `qty` and no `missing` — the quantity is **1**.
- `qty: 0` — **known to be none**.
- `missing` — **not known yet**, with a reason. One of three words:

  | Word | Meaning |
  |---|---|
  | `unweighed` | not weighed yet |
  | `unpriced` | not estimated yet |
  | `unknown` | not known, reason included |

- `qty` and `missing` together are refused by name. When the qty
  becomes known, delete `missing`; when it becomes unknown,
  delete the qty.
- A word outside the three is refused by name. A new reason is
  parked as `unknown` first; widening the vocabulary is a family
  decision.
- `missing` lives on the edge, not the node. A node carrying
  `missing` is refused by name, with a pointer to the edge.
- `qty` is a finite number, never negative.
- Totals are never silently completed. A roll-up counts the known
  part only, and the answer says so next to the number: keifu-tui
  marks a row reached through a missing edge, and counts the
  missing edges below the root.

Where the missing thing is a leaf's *value* rather than a
quantity, the same three words carry it — that is ohgi's seat,
and its guide is linked below. The vocabulary is one; which slot
holds the gap depends on what the tool composes.

## Days, dates, events

- `day` is a number: a position on the data's own timeline, not a
  calendar date by itself.
- `dates` names the calendar days: `dates[day]` is the label for
  that day.
- `events` — `{ day, text, node? }`: what happened on a day,
  optionally tied to a node.

## What validation refuses

The JSON Schema states the structural rules. The semantic checks
below are each tool's validator's work; they are not in the
schema:

- duplicate node ids
- an edge whose `from` or `to` names no node (a dangling edge)
- a cycle

How a problem is reported is each tool's seat:

- keifu-tui and keifu-mcp refuse by name at load. Nothing is
  repaired silently.
- keifu (the viewer) records the problem in `issues()` — the
  grammar value, duplicate ids, dangling edges, cycles, bad
  quantities, missing-quantity edges — and keeps drawing what
  it can.
- ohgi refuses `missing` in `fromEdges` / `fromKeifu` by name:
  its missing lives on leaf values. holon refuses a
  missing-quantity edge in `fromKeifu` by name; it is not
  composed there yet.

## Versioning

- The grammar number rises only when existing data would be
  read differently (a breaking change). An addition that keeps
  old data reading the same does not raise it.
- An addition is a new optional field. Readers ignore fields
  they do not use and keep reading. This is measured across
  the family: keifu, keifu-tui, ohgi and holon all accept
  unknown fields at the top level, on nodes, on edges, in
  `meta` and on events, and the JSON Schema leaves additional
  properties open.
- A reader that meets a grammar number it does not know
  refuses it by name. It never guesses.
- Grammar 1 data stays readable by later tools. If a
  grammar 2 ever appears, a converter ships with it.

## The promise

- The same `{ nodes, edges }` data passes between the family
  unchanged: keifu draws it, ohgi weighs it, holon drills into
  it, keifu-tui checks it in a terminal, keifu-mcp answers
  questions about it.
- A tool that cannot carry something says so by name — it
  refuses, or it records the problem. It never silently drops,
  repairs, or completes the data.

## See also

- [JSON Schema for grammar 1](https://taisukey.github.io/keifu/schema/keifu-grammar-1.schema.json) — the structure, machine-readable
- [Conformance fixture](https://github.com/taisukey/keifu-tui/blob/main/examples/conformance.json) — the accept / refuse cases every tool is checked against
- [Conformance guide](https://taisukey.github.io/keifu/conformance.html) — running the fixture against your own implementation
- [Missing quantities (keifu-tui)](https://github.com/taisukey/keifu-tui/blob/main/docs/missing.md) — how the terminal answers with missing edges
- [The missing-value grammar (ohgi)](https://github.com/taisukey/ohgi/blob/main/docs/missing.en.md) — the same words on leaf values
- [文法1の仕様（日本語）](https://taisukey.github.io/keifu/grammar.ja.html)
