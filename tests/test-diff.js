"use strict";
/* Diff mode test — mounts the library in jsdom and drives
   setDiff / diffSummary / diffDetail over a fictional engine BOM with
   three revisions. Expected counts are hand-computed from the rules:
   new = day in window (and wins over rep when a node is born and
   replaced inside one window); rep = derive edge in window (the
   edge's day governs when a successor exists); gone = meta.out in
   window with no successor, or an undated disappearance
   (superseded, no successor, no meta.out) when the window covers
   every day the node could have left on — otherwise the undated
   disappearance is "unknown".
   Needs the `jsdom` package (test-only; CI installs it). Without it
   this suite skips. */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-diff: SKIP (jsdom not installed)");
  process.exit(0);
}

var failed = 0;
function check(name, ok) {
  console.log((ok ? "ok" : "FAIL") + " - " + name);
  if (!ok) failed++;
}
function sameSummary(a, b) {
  return a["new"] === b["new"] && a.rep === b.rep && a.gone === b.gone &&
    a.same === b.same && a.unknown === b.unknown;
}
var ZERO = { "new": 0, rep: 0, gone: 0, same: 0, unknown: 0 };

var dom = new JSDOM("<!DOCTYPE html><body><div id=\"m\"></div></body>",
  { pretendToBeVisual: true, url: "https://localhost/" });
global.window = dom.window;
global.document = dom.window.document;
global.requestAnimationFrame = dom.window.requestAnimationFrame;
global.cancelAnimationFrame = dom.window.cancelAnimationFrame;

dom.window.eval(fs.readFileSync(path.join(__dirname, "..", "keifu.js"), "utf8"));
var keifu = dom.window.keifu;

var DATA = {
  dates: ["初版", "改訂1", "改訂2"],
  nodes: [
    { id: "eng", label: "エンジンASSY", kind: "root", group: "組立", day: 0 },
    { id: "cyl", label: "シリンダー", group: "吸排気", day: 0 },
    { id: "head", label: "ヘッド", group: "吸排気", day: 0 },
    { id: "crk", label: "クランク", group: "回転系", day: 0 },
    { id: "pst", label: "ピストン φ52", group: "回転系", day: 0, superseded: true, meta: { out: 1 } },
    { id: "pst2", label: "ピストン φ52.5", group: "回転系", day: 1 },
    { id: "rng", label: "リングセット", group: "回転系", day: 0 },
    { id: "pin", label: "ピストンピン", group: "回転系", day: 0, superseded: true, meta: { out: 2 } },
    { id: "pin2", label: "軽量ピン", group: "回転系", day: 2 },
    { id: "cir", label: "サークリップ", group: "回転系", day: 0 },
    { id: "rod", label: "コンロッド", group: "回転系", day: 1 },
    { id: "gsk", label: "ガスケット", group: "補器", day: 0, superseded: true, meta: { out: 1 } },
    { id: "osl", label: "オイルシール", group: "補器", day: 0, superseded: true }
  ],
  edges: [
    { from: "eng", to: "cyl", qty: 1, day: 0 },
    { from: "eng", to: "head", qty: 1, day: 0 },
    { from: "eng", to: "crk", qty: 1, day: 0 },
    { from: "eng", to: "gsk", qty: 1, day: 0 },
    { from: "eng", to: "osl", qty: 2, day: 0 },
    { from: "cyl", to: "pst", qty: 1, day: 0 },
    { from: "cyl", to: "pst2", qty: 1, day: 1 },
    { from: "pst", to: "pst2", type: "derive", day: 1 },
    { from: "pst", to: "rng", qty: 1, day: 0 },
    { from: "pst2", to: "rng", qty: 1, day: 1 },
    { from: "pst", to: "pin", qty: 1, day: 0 },
    { from: "pst2", to: "pin", qty: 1, day: 1 },
    { from: "pst2", to: "pin2", qty: 1, day: 2 },
    { from: "pin", to: "pin2", type: "derive", day: 2 },
    { from: "pin", to: "cir", qty: 2, day: 0 },
    { from: "pin2", to: "cir", qty: 2, day: 2 },
    { from: "crk", to: "rod", qty: 1, day: 1 },
    { from: "rod", to: "pin", qty: 1, day: 1 }
  ]
};

var root = document.getElementById("m");
var h = keifu.mount(root, DATA, { layout: "force" });
check("no diff yet: summary is all zero", sameSummary(h.diffSummary(), ZERO));
check("no diff yet: detail is empty", Object.keys(h.diffDetail()).length === 0);

h.setDay(1);
h.setDiff(0, 1);
check("window 0->1 summary",
  sameSummary(h.diffSummary(), { "new": 2, rep: 1, gone: 1, same: 7, unknown: 1 }));
var d1 = h.diffDetail();
check("window 0->1: pst is rep (derive edge in window, meta.out agrees)", d1.pst === "rep");
check("window 0->1: gsk is gone (meta.out in window, no successor)", d1.gsk === "gone");
check("window 0->1: osl is unknown (undated, window does not cover its span)", d1.osl === "unknown");
check("window 0->1: pin2 is future", d1.pin2 === "future");
check("window 0->1: DOM carries one df-gone node",
  root.querySelectorAll(".kf-node.df-gone").length === 1);
check("window 0->1: DOM carries one df-unknown node",
  root.querySelectorAll(".kf-node.df-unknown").length === 1);
check("window 0->1: DOM carries two df-new nodes",
  root.querySelectorAll(".kf-node.df-new").length === 2);

h.setDay(2);
h.setDiff(1, 2);
check("window 1->2 summary",
  sameSummary(h.diffSummary(), { "new": 1, rep: 1, gone: 0, same: 10, unknown: 1 }));
var d2 = h.diffDetail();
check("window 1->2: pin is rep", d2.pin === "rep");
check("window 1->2: pst is same (its replacement is older)", d2.pst === "same");
check("window 1->2: osl is still unknown (day 1 is outside the window)", d2.osl === "unknown");

h.setDiff(0, 2);
check("window 0->2 summary",
  sameSummary(h.diffSummary(), { "new": 3, rep: 2, gone: 2, same: 6, unknown: 0 }));
var d3 = h.diffDetail();
check("window 0->2: osl is gone (window covers its whole possible span)", d3.osl === "gone");
check("window 0->2: DOM carries two df-gone nodes",
  root.querySelectorAll(".kf-node.df-gone").length === 2);

h.setDiff(null);
check("cleared: summary is all zero", sameSummary(h.diffSummary(), ZERO));
check("cleared: no df- classes left in the DOM",
  root.querySelectorAll("[class*='df-']").length === 0);

h.setDiff(0, 1);
h.setDiff(NaN, 1);
check("NaN bound clears the diff", sameSummary(h.diffSummary(), ZERO));
h.destroy();

/* Priority: born and replaced inside one window -> new wins. */
var divP = document.createElement("div");
document.body.appendChild(divP);
var hP = keifu.mount(divP, {
  nodes: [
    { id: "a", label: "A", day: 0 },
    { id: "x", label: "X", day: 1, superseded: true, meta: { out: 2 } },
    { id: "y", label: "Y", day: 2 }
  ],
  edges: [
    { from: "a", to: "x", day: 1 },
    { from: "x", to: "y", type: "derive", day: 2 }
  ]
});
hP.setDay(2);
hP.setDiff(0, 2);
check("priority: born+replaced in one window is new", hP.diffDetail().x === "new");
hP.setDiff(1, 2);
check("priority: replacement alone in window is rep", hP.diffDetail().x === "rep");
hP.destroy();

/* Per-node span: a node born on day 1, undated disappearance.
   Window (1,2) covers every day it could have left on -> gone. */
var divR = document.createElement("div");
document.body.appendChild(divR);
var hR = keifu.mount(divR, {
  nodes: [
    { id: "a", label: "A", day: 0 },
    { id: "u", label: "U", day: 1, superseded: true },
    { id: "z", label: "Z", day: 2 }
  ],
  edges: [
    { from: "a", to: "u", day: 1 },
    { from: "a", to: "z", day: 2 }
  ]
});
hR.setDay(2);
hR.setDiff(1, 2);
check("per-node span: undated node born day 1 is gone in window 1->2",
  hR.diffDetail().u === "gone");
hR.setDiff(0, 1);
check("per-node span: in window 0->1 the node is new (born there)",
  hR.diffDetail().u === "new");
hR.destroy();

/* Initial diff from mount opts (static hosts). */
var divS = document.createElement("div");
document.body.appendChild(divS);
var hS = keifu.mount(divS, DATA, { diff: [0, 1] });
check("opts.diff applies from the first paint",
  sameSummary(hS.diffSummary(), { "new": 2, rep: 1, gone: 1, same: 7, unknown: 1 }));
hS.destroy();

console.log(failed ? "test-diff: " + failed + " FAILED" : "test-diff: all passed");
process.exit(failed ? 1 : 0);
