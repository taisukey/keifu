"use strict";
/* Ingest reporting — values dropped at the door must not vanish
   silently. Since 0.19.3, a qty that does not coerce to a finite
   number is dropped from the edge (0.19.2 behaviour, kept) AND
   recorded; the host reads the record back with handle.issues().
   Needs the `jsdom` package (test-only; CI installs it). Without it
   this suite skips. */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-ingest: SKIP (jsdom not installed)");
  process.exit(0);
}

var failed = 0;
function check(name, ok) {
  console.log((ok ? "ok" : "FAIL") + " - " + name);
  if (!ok) failed++;
}

var dom = new JSDOM("<!DOCTYPE html><body><div id=\"m\"></div></body>",
  { pretendToBeVisual: true, url: "https://localhost/" });
global.window = dom.window;
global.document = dom.window.document;
global.requestAnimationFrame = dom.window.requestAnimationFrame;
global.cancelAnimationFrame = dom.window.cancelAnimationFrame;

dom.window.eval(fs.readFileSync(path.join(__dirname, "..", "keifu.js"), "utf8"));
var keifu = dom.window.keifu;
var box = document.getElementById("m");

function mount(data) {
  box.innerHTML = "";
  var el = document.createElement("div");
  box.appendChild(el);
  return keifu.mount(el, data, {});
}

var NODES = [
  { id: "a", label: "Parent" },
  { id: "b", label: "Child" },
  { id: "c", label: "Third" }
];

/* 1. A non-numeric qty is dropped from the edge but recorded,
      with the original value preserved. */
var h = mount({ nodes: NODES, edges: [{ from: "a", to: "b", qty: "abc" }] });
var iss = h.issues();
check("non-numeric qty records one issue", iss.length === 1);
check("issue kind is qty", iss.length === 1 && iss[0].kind === "qty");
check("issue names the edge", iss.length === 1 && iss[0].from === "a" && iss[0].to === "b");
check("issue keeps the original value", iss.length === 1 && iss[0].value === "abc");

/* 2. A markup-carrying qty is recorded too (and still creates no
      element — that half is test-security's job). */
h = mount({ nodes: NODES, edges: [{ from: "a", to: "b", qty: "<img src=x onerror=alert(1)>" }] });
iss = h.issues();
check("markup qty records one issue", iss.length === 1 && iss[0].value.indexOf("<img") === 0);

/* 3. Coercible values record nothing: numeric string, float, int. */
h = mount({ nodes: NODES, edges: [
  { from: "a", to: "b", qty: "3" },
  { from: "a", to: "c", qty: 2.5 },
  { from: "b", to: "c", qty: 4 }
] });
check("coercible qty values record no issues", h.issues().length === 0);

/* 4. No qty at all records nothing. */
h = mount({ nodes: NODES, edges: [{ from: "a", to: "b" }] });
check("missing qty records no issue", h.issues().length === 0);

/* 5. Several bad values each get their own record. */
h = mount({ nodes: NODES, edges: [
  { from: "a", to: "b", qty: "x" },
  { from: "a", to: "c", qty: "y" }
] });
check("each dropped qty is recorded", h.issues().length === 2);

/* 6. setData replaces the record: a clean dataset clears it. */
h.setData({ nodes: NODES, edges: [{ from: "a", to: "b", qty: 2 }] });
check("setData with clean data clears issues", h.issues().length === 0);
h.setData({ nodes: NODES, edges: [{ from: "a", to: "b", qty: "zz" }] });
check("setData with bad data records afresh", h.issues().length === 1);

/* 7. issues() hands out copies: mutating the result does not
      reach the library's own record. */
var got = h.issues();
got.push({ kind: "qty", from: "x", to: "y", value: "fake" });
got[0].value = "tampered";
var again = h.issues();
check("issues() returns copies", again.length === 1 && again[0].value === "zz");

/* 8. An edge naming a missing node is dropped but recorded,
      value naming the missing endpoint. */
h = mount({ nodes: NODES, edges: [
  { from: "a", to: "b" },
  { from: "a", to: "ghost" },
  { from: "phantom", to: "b", qty: "x" }
] });
iss = h.issues();
check("dangling edges record issues", iss.length === 2);
check("dangling-edge kind and missing endpoint (to)", iss.length === 2 && iss[0].kind === "dangling-edge" && iss[0].from === "a" && iss[0].to === "ghost" && iss[0].value === "ghost");
check("dangling-edge missing endpoint (from)", iss.length === 2 && iss[1].kind === "dangling-edge" && iss[1].value === "phantom");
check("kept edge still counts once", box.querySelector(".kf-counts").textContent.indexOf("1 edge") >= 0);

/* 9. A repeated node id: first wins, the duplicate is recorded. */
h = mount({ nodes: [
  { id: "a", label: "First" }, { id: "a", label: "Second" }, { id: "b", label: "B" }
], edges: [{ from: "a", to: "b" }] });
iss = h.issues();
check("duplicate id records one issue", iss.length === 1 && iss[0].kind === "duplicate-id" && iss[0].id === "a" && iss[0].value === "Second");
check("duplicate id keeps two nodes", box.querySelector(".kf-counts").textContent.indexOf("2 nodes") >= 0);

/* 10. A non-numeric day is recorded and read as day 0 (no NaN bucket). */
h = mount({ nodes: [
  { id: "a", label: "A", day: "soon" }, { id: "b", label: "B", day: 1 }
], edges: [{ from: "a", to: "b" }] });
iss = h.issues();
check("non-numeric day records one issue", iss.length === 1 && iss[0].kind === "day" && iss[0].id === "a" && iss[0].value === "soon");
check("day list has no NaN bucket", box.querySelector(".kf-counts").textContent.indexOf("2 days") >= 0);

/* 11. Repeated edges are clean data and record nothing. A
      self-loop is a different matter: it leaves its node
      unreachable from any root, which the cycle kind names
      (shipped behaviour, kept). */
h = mount({ nodes: NODES, edges: [
  { from: "a", to: "b" }, { from: "a", to: "b" }
] });
check("repeated edges record no issues", h.issues().length === 0);
h = mount({ nodes: NODES, edges: [
  { from: "a", to: "a" }, { from: "a", to: "b" }, { from: "a", to: "b" }
] });
iss = h.issues();
check("self-loop names cycle issues", iss.length === 2 && iss[0].kind === "cycle" && iss[1].kind === "cycle");

/* 12. A node with no usable id cannot be addressed: dropped and
      recorded (its label is the value), counts follow. */
h = mount({ nodes: [{ label: "NoId" }, { id: "", label: "EmptyId" }, { id: "b", label: "B" }], edges: [] });
iss = h.issues();
check("id-less nodes record node issues", iss.length === 2 && iss[0].kind === "node" && iss[0].value === "NoId" && iss[1].value === "EmptyId");
check("id-less nodes are dropped from counts", box.querySelector(".kf-counts").textContent.indexOf("1 node") >= 0);

/* 13. Non-object entries are recorded, and one bad entry does not
      kill the mount. */
h = mount({ nodes: [{ id: "a", label: "A" }, null], edges: [null], events: [null] });
iss = h.issues();
check("null entries record node/edge/event issues",
  iss.length === 3 && iss[0].kind === "node" && iss[1].kind === "edge" && iss[2].kind === "event");
check("mount survives null entries", box.querySelector(".kf-counts").textContent.indexOf("1 node") >= 0);

/* 14. Ids are read as strings: a numeric endpoint names the same
      node as its string id, in the tree and under collapse too. */
h = mount({ nodes: [{ id: "1", label: "One" }, { id: "2", label: "Two" }],
            edges: [{ from: 1, to: 2 }] });
check("numeric endpoints record no issues", h.issues().length === 0);
check("numeric endpoints keep the edge", box.querySelector(".kf-counts").textContent.indexOf("1 edge") >= 0);
h.collapse("1");
check("collapse by string id hides the numeric-endpoint child",
  box.querySelectorAll(".kf-node").length === 1);
h.expand(1);
check("expand by numeric id restores the child",
  box.querySelectorAll(".kf-node").length === 2);

/* 15. The numeric door rejects JS accidents: "" (Number 0), true
      (Number 1) and [] (Number 0) are recorded, for qty and day. */
h = mount({ nodes: NODES, edges: [
  { from: "a", to: "b", qty: "" },
  { from: "a", to: "c", qty: true },
  { from: "b", to: "c", qty: [] }
] });
check("accidental qty values record issues", h.issues().length === 3);
h = mount({ nodes: [{ id: "a", label: "A", day: "" }, { id: "b", label: "B", day: true }], edges: [] });
check("accidental day values record issues", h.issues().length === 2);

/* 16. Events: a bad day is recorded and the event still shows at
      day 0; an event with no text is recorded and not shown. */
h = mount({ nodes: NODES, edges: [], events: [
  { day: "soon", text: "BadDayEvent" },
  { day: 1 },
  { day: 0, text: "GoodEvent" }
] });
iss = h.issues();
check("bad event day and textless event record issues",
  iss.length === 2 && iss[0].kind === "day" && iss[1].kind === "event");
var evText = box.querySelector(".kf-events").textContent;
check("bad-day event still shows", evText.indexOf("BadDayEvent") >= 0 && evText.indexOf("GoodEvent") >= 0);

/* 17. A nodes/edges/events field that is not an array is recorded
      once and read as empty. */
h = mount({ nodes: { id: "a" }, edges: "nope", events: 42 });
iss = h.issues();
check("non-array fields record issues",
  iss.length === 3 && iss[0].kind === "node" && iss[1].kind === "edge" && iss[2].kind === "event");
check("non-array fields read as empty", box.querySelector(".kf-counts").textContent.indexOf("0 nodes") >= 0);

/* 18. A numeric id and its string form are one id: the second is
      the duplicate. */
h = mount({ nodes: [{ id: 1, label: "Numeric" }, { id: "1", label: "String" }], edges: [] });
iss = h.issues();
check("numeric/string id collision records one issue",
  iss.length === 1 && iss[0].kind === "duplicate-id" && iss[0].id === "1" && iss[0].value === "String");

/* 19. DOT export carries every qty the door accepts, so the text
      round-trip is exact: 0, negative, fractional, label + qty. */
h = mount({ nodes: NODES, edges: [
  { from: "a", to: "b", qty: 0 },
  { from: "a", to: "c", qty: -2 },
  { from: "b", to: "c", qty: 2.5, label: "old" }
] });
var dot = h.exportDOT();
check("DOT export keeps qty 0", dot.indexOf('label="×0"') >= 0);
check("DOT export keeps negative qty", dot.indexOf('label="×-2"') >= 0);
check("DOT export keeps label + fractional qty", dot.indexOf('label="old ×2.5"') >= 0);

console.log(failed ? ("test-ingest: " + failed + " FAILURES") : "test-ingest: PASS");
process.exit(failed ? 1 : 0);
