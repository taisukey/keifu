<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# Converters: the promises for data in and out

One grammar. Many small tools. The data passes between them unchanged.

Converters are how data enters and leaves the grammar: CSV in,
Mermaid out, a session log turned into a lineage. The family has
more than a dozen of them, in three styles — a function in the
core, a stand-alone script, a set of adapters. The style is free.
What every converter keeps is the same set of promises, and each
one is checked the same way: with input / output pairs.

## The two yardsticks

- [Conformance](https://taisukey.github.io/keifu/conformance.html)
  measures the grammar itself: this data is accepted, that data
  is refused by name.
- Converter pairs measure a converter: this input produces this
  grammar, this grammar produces this output. A converter's
  output must also pass the grammar's own conformance.

The pair fixture lives with the CSV converter, in keifu-tui:
[examples/converter-pairs.json](https://github.com/taisukey/keifu-tui/blob/main/examples/converter-pairs.json).
It runs as part of keifu-tui's test suite.

## The promises

1. **Measured in pairs.** Every converter carries an input /
   output pair fixture: the input, the expected output, and the
   expected error name when it refuses. A converter without
   pairs is unfinished.
2. **What cannot be carried is named.** A conversion that cannot
   carry something says so by name — which field, on which node
   or edge — and never silently drops, repairs, or completes
   the data.
3. **Round trips are judged as grammar.** A converter that can
   be reversed is pinned by a pair: going there and back keeps
   the grammar unchanged, compared in normalized form. A
   converter that cannot be reversed says "one way" where it
   lives.
4. **Refusals are named.** What was refused, where, and why —
   never a bare "conversion failed".
5. **Limits and broken input are written down.** Each converter
   states its size and count limits, and whether broken input
   stops the whole conversion or is skipped by name.
6. **No real data.** Fixtures and samples are fictional only.
7. **Missing stays missing.** The three states of a quantity
   (blank = 1, 0 = known to be none, missing = not known yet)
   survive every conversion. Where a format cannot carry them,
   the converter names it before flattening anything.
8. **The grammar version is not raised in passing.** Output
   carries grammar 1. An unknown version number is refused by
   name, never guessed at. (See
   [versioning](https://taisukey.github.io/keifu/grammar.html).)

## CSV: the round trip that is closed

keifu-tui's core has both directions:

- `parseCsv` — CSV to grammar.
- `toCsv` — grammar back to the same CSV columns. The result is
  `{ csv, dropped }`: the CSV text, and the names of everything
  the columns could not carry (events, dates, edge `label` and
  `type`, meta keys other than `code` / `note`, `superseded`).
  CSV → grammar → CSV → grammar keeps the grammar unchanged;
  the pair fixture pins it.

One shape to know: a CSV row carries one `day`, which lands on
both the node and the edge the row describes. `toCsv` orders a
node's rows so the node's own day survives, and adds a
parentless row when no edge carries it.

## Still one way, said plainly

- Mermaid and DOT (keifu-mcp's `to_mermaid` / `to_dot`) are
  export only. Nothing reads them back.
- Excel (ohgi's `fromXLSX`) is read only. There is no Excel
  export.
- The quantity CSV (`--query qty --format csv` in keifu-tui) is
  a report of roll-ups, not the grammar itself.

## Adding a converter

1. Write the pair fixture first (at least: a normal case, a
   missing-quantity case, a broken-input case).
2. List what cannot be carried, and decide how it is named.
3. Decide one way or round trip; for a round trip, put the
   equality check in the pairs.
4. Decide the limits, and what broken input does (stop, or skip
   by name).
5. Implement, run the pairs, and check the output against the
   grammar conformance too.

## See also

- [keifu grammar 1](https://taisukey.github.io/keifu/grammar.html) — the spec in words
- [Conformance guide](https://taisukey.github.io/keifu/conformance.html) — the grammar's own yardstick
- [Converter pair fixture](https://github.com/taisukey/keifu-tui/blob/main/examples/converter-pairs.json) — the pairs, in keifu-tui
- [変換器の型（日本語）](https://taisukey.github.io/keifu/converters.ja.html)
