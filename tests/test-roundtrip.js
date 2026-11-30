/* Tests for keifu URL carriage (every importer) and the text round-trip
   exports (toMermaid / toTimeline, plus the DOT URL attribute).
   Run: node tests/test-roundtrip.js */
"use strict";
var keifu = require(require("path").join(__dirname, "..", "keifu.js")).keifu;
var pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log("FAIL: " + name); } }
function byId(d, id) { return d.nodes.filter(function (n) { return n.id === id; })[0]; }
function url(d, id) { var n = byId(d, id); return n && n.meta && n.meta.url; }

/* 1. Mermaid click statements (quoted, href-less, unquoted) */
var m = keifu.fromMermaid("flowchart TD\n  A[Alpha] --> B[Beta]\n  click A href \"https://example.com/a\"\n  click B \"https://example.com/b\"\n  click C href https://example.com/c\n");
ok("mermaid parses", !!m);
ok("click href quoted", url(m, "A") === "https://example.com/a");
ok("click quoted, no href word", url(m, "B") === "https://example.com/b");
ok("click unquoted registers the node", url(m, "C") === "https://example.com/c");
var m2 = keifu.fromMermaid("flowchart TD\n  A --> B\n  style A fill:#fff\n");
ok("style still skipped, no meta invented", !!m2 && !byId(m2, "A").meta);
var m3 = keifu.fromMermaid("flowchart TD\n  A --> B\n  click A call onClicked()\n");
ok("click callback form skipped, no bogus node", !!m3 && m3.nodes.length === 2 && !byId(m3, "A").meta);
var m4 = keifu.fromMermaid("flowchart TD\n  A --> B\n  click A href page.html\n");
ok("relative link carried", url(m4, "A") === "page.html");

/* 2. DOT URL / href attributes */
var d = keifu.fromDOT("digraph { A [label=\"Alpha\", URL=\"https://example.com/a\"]; B [href=\"https://example.com/b\"]; A -> B }");
ok("dot parses", !!d);
ok("URL attribute", url(d, "A") === "https://example.com/a");
ok("href attribute", url(d, "B") === "https://example.com/b");

/* 3. Timeline URL (0.12.0) still intact alongside the new importers */
var t = keifu.fromTimeline("2026-01-01 Start @a https://example.com/a\n");
ok("timeline url", url(t, "a") === "https://example.com/a");

/* 4. toMermaid: shape, groups, qty, derive, click; then re-import */
var nodes = [
  { id: "A", label: "Alpha part", meta: { url: "https://example.com/a" } },
  { id: "B", label: "Beta", group: "G1" },
  { id: "weird id", label: "Weird" }
];
var edges = [
  { from: "A", to: "B", qty: 3 },
  { from: "B", to: "weird id", type: "derive", label: "old" }
];
var mm = keifu.toMermaid(nodes, edges);
ok("mermaid header", mm.indexOf("flowchart TD") === 0);
ok("mermaid subgraph", mm.indexOf('subgraph g0["G1"]') >= 0);
ok("mermaid unsafe id renamed", mm.indexOf('m1["Weird"]') >= 0);
ok("mermaid qty edge form", mm.indexOf("A -->|×3| B") >= 0);
ok("mermaid derive form", mm.indexOf("B -. old .-> m1") >= 0);
ok("mermaid click line", mm.indexOf('click A href "https://example.com/a"') >= 0);
var back = keifu.fromMermaid(mm);
ok("round-trip node count", back.nodes.length === 3);
ok("round-trip edge count", back.edges.length === 2);
ok("round-trip url", url(back, "A") === "https://example.com/a");
ok("round-trip group", byId(back, "B").group === "G1");
ok("round-trip qty restored", back.edges[0].qty === 3);
ok("round-trip derive kept", back.edges[1].type === "derive" && back.edges[1].label === "old");

/* 5. toTimeline: shape and re-import; strict null cases */
var tn = [
  { id: "a", label: "Start", day: 0, meta: { url: "https://example.com" } },
  { id: "b", label: "Next", day: 1, group: "Phase" }
];
var tt = keifu.toTimeline(tn, ["2026-01-01", "2026-02-01"]);
ok("timeline text", tt === "2026-01-01 Start @a https://example.com\n# Phase\n2026-02-01 Next @b\n");
var tb = keifu.fromTimeline(tt);
ok("timeline round-trip nodes", tb.nodes.length === 2);
ok("timeline round-trip url", url(tb, "a") === "https://example.com");
ok("timeline round-trip group", byId(tb, "b").group === "Phase");
ok("timeline round-trip dates", JSON.stringify(tb.dates) === '["2026-01-01","2026-02-01"]');
ok("null: no dates", keifu.toTimeline(tn, null) === null);
ok("null: non-ISO dates", keifu.toTimeline(tn, ["Jan", "Feb"]) === null);
ok("null: node without day", keifu.toTimeline([{ id: "a", label: "x" }], ["2026-01-01"]) === null);
ok("null: inexpressible id", keifu.toTimeline([{ id: "a b", label: "x", day: 0 }], ["2026-01-01"]) === null);

console.log(pass + " passed, " + fail + " failed");
process.exitCode = fail ? 1 : 0;
