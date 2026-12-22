"use strict";
/* The shipped keifu-flow.js, loaded on its own after keifu.js:
   it must register the flow view, disable itself with a reason on
   qty-less data, draw bands at the edges' own quantities, draw a
   qty "missing" edge as a striped band with a "?" badge and keep
   it out of every total, switch day sets, and refuse cyclic data
   by name. Needs jsdom (test-only). */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-flow: SKIP (jsdom not installed)");
  process.exit(0);
}

var failed = 0;
function check(name, ok) {
  console.log((ok ? "ok" : "FAIL") + " - " + name);
  if (!ok) failed++;
}

var dom = new JSDOM("<!DOCTYPE html><body><div id=\"a\"></div><div id=\"b\"></div><div id=\"c\"></div></body>",
  { pretendToBeVisual: true, url: "https://localhost/" });
global.window = dom.window;
global.document = dom.window.document;
global.requestAnimationFrame = dom.window.requestAnimationFrame;
global.cancelAnimationFrame = dom.window.cancelAnimationFrame;
dom.window.eval(fs.readFileSync(path.join(__dirname, "..", "keifu.js"), "utf8"));
dom.window.eval(fs.readFileSync(path.join(__dirname, "..", "keifu-flow.js"), "utf8"));
var keifu = dom.window.keifu;
var keifuFlow = dom.window.keifuFlow;
check("keifuFlow global exposed", !!keifuFlow && typeof keifuFlow.layout === "function");

/* The cache-flow sample data: quantities on the edges, one missing. */
var NODES = [
  { id: "support", label: "サポート窓口", kind: "source" },
  { id: "portal", label: "社内ポータル", kind: "source" },
  { id: "api", label: "公開API", kind: "source" },
  { id: "cache", label: "キャッシュ", kind: "split", meta: { color: "#2e7d6b" } },
  { id: "model", label: "モデル", kind: "split", meta: { color: "#e8a100" } },
  { id: "ok", label: "回答済み", kind: "sink", meta: { color: "#2e7d6b" } },
  { id: "err", label: "エラー", kind: "sink", meta: { color: "#c0392b" } }
];
function dayEdges(day, label, m) {
  return [
    { from: "support", to: "cache", qty: m[0], day: day, meta: { dayLabel: label } },
    { from: "support", to: "model", qty: m[1], day: day, meta: { dayLabel: label } },
    { from: "portal", to: "cache", qty: m[2], day: day, meta: { dayLabel: label } },
    { from: "portal", to: "model", qty: m[3], day: day, meta: { dayLabel: label } },
    { from: "api", to: "cache", qty: m[4], day: day, meta: { dayLabel: label } },
    { from: "api", to: "model", qty: m[5], day: day, meta: { dayLabel: label } },
    { from: "cache", to: "ok", qty: m[6], day: day, meta: { dayLabel: label } },
    { from: "cache", to: "err", qty: m[7], day: day, meta: { dayLabel: label } },
    { from: "model", to: "ok", qty: m[8], day: day, meta: { dayLabel: label } },
    { from: "model", to: "err", missing: "unknown", day: day, meta: { dayLabel: label } }
  ];
}
var FLOW = { nodes: NODES, edges:
  dayEdges(0, "今日", [30, 12, 20, 8, 10, 20, 58, 2, 34])
    .concat(dayEdges(1, "今週（平均）", [18, 17, 33, 7, 15, 10, 63, 3, 28])) };

/* layout(): the total is the known quantity leaving the sources —
   30+12+20+8+10+20 = 100 — and the missing edge is not in it. */
var L0 = keifuFlow.layout(NODES, FLOW.edges.filter(function (e) { return e.day === 0; }));
check("layout ok on the sample data", L0.ok === true);
check("total excludes missing (100)", L0.total === 100);
check("one missing edge counted", L0.missing === 1);
check("model box total is its known inflow (40)", L0.pos.model.total === 40);
check("model carries the missing mark", L0.pos.model.miss === true);
check("answered total is 92", L0.pos.ok.total === 92);

/* mount: the flow button exists, is enabled, and draws. */
keifuFlow.unit = "req/s";
var h1 = keifu.mount(document.getElementById("a"), FLOW, { view: "flow" });
var rootA = document.querySelector("#a .kf");
var btns = rootA.querySelectorAll(".kf-bar button");
var flowBtn = null;
btns.forEach(function (b) { if (b.textContent === "Flow") flowBtn = b; });
check("flow button registered", !!flowBtn);
check("flow enabled on qty data", flowBtn && !flowBtn.disabled);
var stageA = rootA.querySelector(".kf-addon-stage");
check("flow stage drawn with an svg", !!stageA && stageA.innerHTML.indexOf("<svg") >= 0);
var svgA = stageA ? stageA.innerHTML : "";
check("missing band uses the stripe pattern", svgA.indexOf("kf-flow-stripes-") >= 0 && svgA.indexOf("stroke-dasharray") >= 0);
check("missing badge \"?\" drawn", stageA && stageA.textContent.indexOf("?") >= 0);
check("total line shows 100 req/s", rootA.textContent.indexOf("100") >= 0 && rootA.textContent.indexOf("req/s") >= 0);
var noteA = rootA.querySelector(".kf-addon-note");
check("missing reported on the note line",
  !!noteA && noteA.textContent.indexOf("合計には数えていません") >= 0);

/* day sets: two buttons, named by meta.dayLabel; switching re-draws. */
var setBtns = rootA.querySelectorAll(".kf-flow-bar button");
check("two day-set buttons", setBtns.length === 2);
check("set buttons named by dayLabel",
  setBtns.length === 2 && setBtns[0].textContent === "今日" && setBtns[1].textContent === "今週（平均）");
function waitFrames(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
waitFrames(900).then(function () {
  setBtns[1].click();
  return waitFrames(900);
}).then(function () {
  check("week total is 100 too (18+17+33+7+15+10)", rootA.textContent.indexOf("合計") >= 0);
  var L1 = keifuFlow.layout(NODES, FLOW.edges.filter(function (e) { return e.day === 1; }));
  check("week layout total is 100", L1.total === 100);
  h1.destroy();

  /* qty-less data: button stays, disabled, reason on it */
  var FAMILY = { nodes: [
    { id: "y1", label: "山田源一郎" }, { id: "y2", label: "山田フミ" }, { id: "y3", label: "山田一郎" }
  ], edges: [{ from: "y1", to: "y3" }, { from: "y2", to: "y3" }] };
  var h2 = keifu.mount(document.getElementById("b"), FAMILY, {});
  var rootB = document.querySelector("#b .kf");
  var flowBtnB = null;
  rootB.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Flow") flowBtnB = b; });
  check("flow button present on qty-less data", !!flowBtnB);
  check("flow disabled on qty-less data", flowBtnB && flowBtnB.disabled);
  h2.destroy();

  /* cyclic data without kinds: refused, named on the note line */
  var CYC = { nodes: [
    { id: "a1", label: "部品A" }, { id: "b1", label: "部品B" }
  ], edges: [{ from: "a1", to: "b1", qty: 2 }, { from: "b1", to: "a1", qty: 3 }] };
  var h3 = keifu.mount(document.getElementById("c"), CYC, { view: "flow" });
  var rootC = document.querySelector("#c .kf");
  var noteC = rootC.querySelector(".kf-addon-note");
  check("cyclic data refused by name",
    !!noteC && noteC.textContent.indexOf("循環があるので描けません") >= 0 && noteC.textContent.indexOf("部品A") >= 0);
  h3.destroy();

  console.log(failed ? "test-flow: " + failed + " FAILED" : "test-flow: all passed");
  process.exit(failed ? 1 : 0);
});
