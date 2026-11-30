/* fromDOT tests — run: node tests/test-fromdot.js (from this folder's parent repo copy) */
const keifu = require(process.argv[2] || require("path").join(__dirname, "..", "keifu.js")).keifu;
let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) { pass++; }
  else { fail++; console.log("FAIL", name, "\n  got :", g, "\n  want:", w); }
}
function ok(name, cond) { if (cond) pass++; else { fail++; console.log("FAIL", name); } }

/* 1. exportDOT-shaped fixture (demo BOM data) round trip */
const fixture = [
  'digraph keifu {',
  '  rankdir=TB;',
  '  subgraph cluster_bom {',
  '    label="bom";',
  '    "proj" [label="Project", style="bold"];',
  '    "eng" [label="ENG-000"];',
  '    "pst" [label="PST-201"];',
  '    "crank" [label="CRK-100"];',
  '    "clip" [label="Circlip"];',
  '  }',
  '  "proj" -> "eng";',
  '  "eng" -> "pst";',
  '  "eng" -> "crank";',
  '  "pst" -> "clip" [label="×2"];',
  '  "crank" -> "clip" [label="×2"];',
  '}'
].join("\n");
const d1 = keifu.fromDOT(fixture);
ok("fixture parses", !!d1);
eq("fixture nodes", d1.nodes.map(n => [n.id, n.label, n.kind || null, n.group || null]), [
  ["proj", "Project", "root", "bom"],
  ["eng", "ENG-000", null, "bom"],
  ["pst", "PST-201", null, "bom"],
  ["crank", "CRK-100", null, "bom"],
  ["clip", "Circlip", null, "bom"]
]);
eq("fixture edges", d1.edges.map(e => [e.from, e.to, e.qty || null, e.label || null, e.type || null]), [
  ["proj", "eng", null, null, null],
  ["eng", "pst", null, null, null],
  ["eng", "crank", null, null, null],
  ["pst", "clip", 2, null, null],
  ["crank", "clip", 2, null, null]
]);

/* 2. adversarial quoted labels: ; } -> inside quotes are not syntax */
const adv = 'digraph x {\n "a" [label="semi; brace} arrow-> inside"];\n "b" [label="x"];\n "a" -> "b" [label="not;qty", style="dashed"];\n}';
const d2 = keifu.fromDOT(adv);
ok("adversarial parses", !!d2);
eq("adversarial label kept whole", d2.nodes[0].label, "semi; brace} arrow-> inside");
eq("adversarial edge", d2.edges.map(e => [e.from, e.to, e.label || null, e.type || null]),
  [["a", "b", "not;qty", "derive"]]);

/* 3. escapes + Japanese round trip */
const esc = 'digraph x {\n "n1" [label="日本語 \\"引用\\" と\\n改行"];\n "n1" -> "n2";\n}';
const d3 = keifu.fromDOT(esc);
eq("escape label", d3.nodes[0].label, '日本語 "引用" と\n改行');
eq("edge-only node label is id", d3.nodes[1].label, "n2");

/* 4. rejects */
eq("garbage -> null", keifu.fromDOT("hello world, no graph here"), null);
eq("no header -> null", keifu.fromDOT('"a" -> "b";'), null);
eq("undirected -> null", keifu.fromDOT('graph x { "a" -- "b" }'), null);
eq("port -> null", keifu.fromDOT('digraph x { a:p -> b }'), null);
eq("html label -> null", keifu.fromDOT('digraph x { a [label=<b>hi</b>] }'), null);
eq("non-string -> null", keifu.fromDOT(42), null);
eq("undirected op inside digraph -> null", keifu.fromDOT('digraph x { a -- b }'), null);

/* 5. hand-written shapes: bare ids, chains, comments, defaults, strict */
const hw = [
  'strict digraph {',
  '  // a comment',
  '  node [shape=box];',
  '  /* block ; comment */',
  '  a -> b -> c [label="flow"];',
  '  # hash comment',
  '  b [label="Bee"];',
  '}'
].join("\n");
const d5 = keifu.fromDOT(hw);
ok("handwritten parses", !!d5);
eq("chain edges", d5.edges.map(e => [e.from, e.to, e.label || null]),
  [["a", "b", "flow"], ["b", "c", "flow"]]);
eq("late label applied", d5.nodes[1].label, "Bee");

/* 6. cluster label wins over sanitised name; unlabelled cluster uses name */
const cl = 'digraph x { subgraph cluster_my_group { label="My Group"; a; } subgraph cluster_other { b; } a -> b; }';
const d6 = keifu.fromDOT(cl);
eq("cluster label wins", d6.nodes[0].group, "My Group");
eq("cluster name fallback", d6.nodes[1].group, "other");

console.log(pass + " passed, " + fail + " failed");

/* --- Copilot review regressions (REVIEW-dot.md) --- */
const extra = (() => {
  let p = 0, f = 0;
  const ok2 = (name, cond) => { if (cond) p++; else { f++; console.log("FAIL", name); } };
  ok2("unbalanced EOF -> null", keifu.fromDOT('digraph { a -> b') === null);
  ok2("unbalanced subgraph -> null", keifu.fromDOT('digraph { subgraph cluster_c { a; }') === null);
  let deep = 'digraph {'; for (let i = 0; i < 12000; i++) deep += ' subgraph s' + i + ' {';
  deep += ' a;'; for (let i = 0; i < 12000; i++) deep += ' }'; deep += ' }';
  let threw = false, deepRes = "unset";
  try { deepRes = keifu.fromDOT(deep); } catch (e) { threw = true; }
  ok2("deep nesting -> null, no throw", !threw && deepRes === null);
  const nc = keifu.fromDOT('digraph { subgraph named { a; } }');
  ok2("non-cluster subgraph is not a group", !!nc && !("group" in nc.nodes[0]));
  const nest = keifu.fromDOT('digraph { subgraph cluster_outer { label="Outer"; subgraph inner { a; } } }');
  ok2("inner non-cluster does not override cluster", !!nest && nest.nodes[0].group === "Outer");
  ok2("quoted digraph is not a header", keifu.fromDOT('"digraph" { a; }') === null);
  const escN = keifu.fromDOT('digraph { a [label="x\\\\Ny"]; }');
  ok2("unknown escape kept verbatim", !!escN && escN.nodes[0].label === "x\\Ny");
  console.log("regressions: " + p + " passed, " + f + " failed");
  return f;
})();
process.exit((fail || extra) ? 1 : 0);
