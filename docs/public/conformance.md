<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# Conformance: checking your implementation against grammar 1

For implementers outside the keifu family. The fixture is a
fixed set of small inputs with the answer each one should get.
Run your implementation against it and compare.

## Where the fixture lives

- Canonical copy:
  [keifu-tui `examples/conformance.json`](https://github.com/taisukey/keifu-tui/blob/main/examples/conformance.json)
- The same file is copied into the `tests/` folder of the
  keifu, ohgi and holon repositories. The copies must match the
  canonical one byte for byte — each repository's conformance
  test checks the SHA-256 hash.
- The fixture itself states this in its `note` field. If two
  copies differ, the canonical copy wins.

## How to read a case

Each entry in `cases` has:

- `name` — what the case is about, e.g. `ok-qty-zero`,
  `reject-cycle`
- `data` — the input, a grammar document
- `expect` — `accept` or `reject`
- `appliesTo` — optional. When present, the case only applies
  to the tools named. Skip cases whose `appliesTo` does not
  include your kind of tool. Example: `ok-missing-qty` applies
  to `keifu-tui` and `keifu-mcp`, where quantities compose;
  a viewer that does not compose quantities skips it.

There are 12 cases: 5 `accept`, 7 `reject`.

The file also carries an `unchanged` block: for `ok-sample`,
the total quantity of part `clip` under root `proj` is 4, over
8 edges. That is the data-passes-unchanged check — the same
numbers must come out of any implementation that rolls
quantities up.

## What the JSON Schema decides, and what it does not

The [JSON Schema for grammar 1](https://taisukey.github.io/keifu/schema/keifu-grammar-1.schema.json)
checks structure only. Split of the 7 reject cases:

- The schema refuses 4: `reject-grammar-2` (grammar other
  than 1), `reject-qty-negative`, `reject-qty-and-missing`
  (both written on one edge), `reject-missing-spelling`
  (a word outside `unweighed` / `unpriced` / `unknown`).
- Your implementation refuses 3, by meaning:
  `reject-duplicate-id`, `reject-dangling` (an edge pointing
  at a node that is not there), `reject-cycle`.

Quantity answers are also the implementation's side: the
`unchanged` block above, and `missing` edges counted as
not-yet-known rather than as 1 or 0, per the
[grammar spec](https://taisukey.github.io/keifu/grammar.html).

## Running it against your implementation

Language-neutral steps:

1. Fetch the canonical fixture. Check its hash if you keep a
   local copy.
2. For each case: if `appliesTo` is present and does not name
   your kind of tool, skip the case.
3. Feed `data` to your loader / validator.
4. Compare: `accept` means the data loads; `reject` means it
   is refused by name (a named error, never a silent repair).
5. If your tool rolls quantities up, also check the
   `unchanged` numbers.
6. Count passes and failures by case name, so a failure says
   which rule broke.

In short, as pseudocode:

```
for case in fixture.cases:
    if case.appliesTo and myKind not in case.appliesTo: skip
    result = load(case.data)        # ok, or a named refusal
    check (result is ok) == (case.expect == "accept")
```

The family's own runners are small and dependency-free; read
them as worked examples:

- [keifu `tests/test-conformance.js`](https://github.com/taisukey/keifu/blob/main/tests/test-conformance.js) — accept / reject against the viewer
- [keifu `tests/test-schema.js`](https://github.com/taisukey/keifu/blob/main/tests/test-schema.js) — the schema split above
- keifu-tui `tests/keifu-tui.test.mjs` — the same cases
  against the core validator

## Saying you conform

- All applicable cases pass: every `accept` loads, every
  `reject` is refused by name, and the `unchanged` numbers
  match if you compose quantities.
- State which fixture you ran (the canonical copy) and how
  many cases applied to your tool. Cases skipped through
  `appliesTo` are not failures; say they were skipped.

## See also

- [keifu grammar 1](https://taisukey.github.io/keifu/grammar.html) — the spec in words
- [JSON Schema for grammar 1](https://taisukey.github.io/keifu/schema/keifu-grammar-1.schema.json) — the structure, machine-readable
- [適合の案内（日本語）](https://taisukey.github.io/keifu/conformance.ja.html)
- [Converters](https://taisukey.github.io/keifu/converters.html) — the promises for data in and out, and the pair fixture that checks converters
