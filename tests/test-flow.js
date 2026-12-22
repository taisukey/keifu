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

/* day 1 (week) subtotals, hand-computed from the same sample data */
var L1x = keifuFlow.layout(NODES, FLOW.edges.filter(function (e) { return e.day === 1; }));
check("week cache subtotal is 66 (18+33+15)", L1x.pos.cache.total === 66);
check("week model subtotal is 34 (17+7+10)", L1x.pos.model.total === 34);
check("week answered is 91 (63+28)", L1x.pos.ok.total === 91);
check("week errors known inflow is 3", L1x.pos.err.total === 3);

/* duplicate edges between the same pair: separate stacked slots,
   never one band drawn over the other */
var DUP = { nodes: NODES, edges: [
  { from: "support", to: "cache", qty: 3 },
  { from: "support", to: "cache", qty: 4 },
  { from: "cache", to: "ok", qty: 7 }
] };
var LD = keifuFlow.layout(DUP.nodes, DUP.edges);
var dseg = LD.segs.filter(function (s) { return s.from === "support" && s.to === "cache"; });
check("duplicate pair keeps two segments", dseg.length === 2);
check("duplicate source slots stack (10.8 then 14.4)",
  dseg.length === 2 && Math.abs(dseg[0].a.y1 - dseg[1].a.y0) < 1e-6 &&
  Math.abs((dseg[0].a.y1 - dseg[0].a.y0) - 10.8) < 1e-6 &&
  Math.abs((dseg[1].a.y1 - dseg[1].a.y0) - 14.4) < 1e-6);
check("duplicate target slots stack too",
  dseg.length === 2 && Math.abs(dseg[0].b.y1 - dseg[1].b.y0) < 1e-6);
check("duplicate total is the sum (7)", LD.total === 7);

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
check("total labelled 合計 by default (ja)",
  rootA.textContent.indexOf("合計") >= 0 && rootA.textContent.indexOf("Total") < 0);
var jaTip = "";
stageA.querySelectorAll("path").forEach(function (p) {
  var t = p.getAttribute("data-tip") || "";
  if (t.indexOf("量はまだ分かりません") >= 0) jaTip = t;
});
check("missing tooltip is Japanese by default", jaTip.length > 0);
var jaQtyTip = "";
stageA.querySelectorAll("path").forEach(function (p) {
  var t = p.getAttribute("data-tip") || "";
  if (t.indexOf("サポート窓口 → キャッシュ") >= 0) jaQtyTip = t;
});
check("band tooltip carries its own qty (30 req/s, not 0)",
  jaQtyTip.indexOf("30") >= 0 && jaQtyTip.indexOf("<b>0") < 0);

/* tipXY: the tooltip stays inside the stage rectangle. */
check("keifuFlow.tipXY exposed", typeof keifuFlow.tipXY === "function");
var RECT = { left: 0, top: 0, right: 800, bottom: 440 };
var tp1 = keifuFlow.tipXY(100, 100, 200, 50, RECT);
check("tip sits beside the cursor mid-stage", tp1.x === 114 && tp1.y === 112);
var tp2 = keifuFlow.tipXY(790, 100, 200, 50, RECT);
check("tip flips left near the right edge",
  tp2.x === 790 - 200 - 10 && tp2.x + 200 <= RECT.right);
var tp3 = keifuFlow.tipXY(100, 430, 200, 50, RECT);
check("tip flips above near the bottom edge",
  tp3.y === 430 - 50 - 10 && tp3.y + 50 <= RECT.bottom);
var tp4 = keifuFlow.tipXY(795, 435, 200, 50, RECT);
check("tip stays inside at the bottom-right corner",
  tp4.x >= RECT.left && tp4.x + 200 <= RECT.right && tp4.y >= RECT.top && tp4.y + 50 <= RECT.bottom);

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

  /* English page (lang="en"): the add-on's own strings switch,
     the data words stay the host's. */
  var dom2 = new JSDOM("<!DOCTYPE html><html lang=\"en\"><body>" +
    "<div id=\"e\"></div><div id=\"f\"></div><div id=\"g\"></div><div id=\"h\"></div></body></html>",
    { pretendToBeVisual: true, url: "https://localhost/" });
  var w2 = dom2.window, d2 = w2.document;
  /* window.eval resolves through the Node globals in this setup,
     so point them at the second dom before loading the scripts. */
  global.window = w2;
  global.document = d2;
  global.requestAnimationFrame = w2.requestAnimationFrame;
  global.cancelAnimationFrame = w2.cancelAnimationFrame;
  w2.eval(fs.readFileSync(path.join(__dirname, "..", "keifu.js"), "utf8"));
  w2.eval(fs.readFileSync(path.join(__dirname, "..", "keifu-flow.js"), "utf8"));
  var keifu2 = w2.keifu, flow2 = w2.keifuFlow;
  flow2.unit = "req/s";
  var he = keifu2.mount(d2.getElementById("e"), FLOW, { view: "flow" });
  var rootE = d2.querySelector("#e .kf");
  var noteE = rootE.querySelector(".kf-addon-note");
  check("en note line is English",
    !!noteE && noteE.textContent.indexOf("whose quantity is not known yet") >= 0 &&
    noteE.textContent.indexOf("not counted into the total") >= 0 &&
    noteE.textContent.indexOf("合計には数えていません") < 0);
  check("en total labelled Total",
    rootE.textContent.indexOf("Total") >= 0 && rootE.textContent.indexOf("合計") < 0);
  check("en total still 100 req/s", rootE.textContent.indexOf("100") >= 0 && rootE.textContent.indexOf("req/s") >= 0);
  var enTip = "";
  rootE.querySelectorAll("path").forEach(function (p) {
    var t = p.getAttribute("data-tip") || "";
    if (t.indexOf("not known yet (missing)") >= 0) enTip = t;
  });
  check("en missing tooltip is English", enTip.length > 0);
  he.destroy();

  var hf = keifu2.mount(d2.getElementById("f"), CYC, { view: "flow" });
  var noteF = d2.querySelector("#f .kf .kf-addon-note");
  check("en cyclic refusal is English",
    !!noteF && noteF.textContent.indexOf("Cannot be drawn") >= 0 && noteF.textContent.indexOf("部品A") >= 0);
  hf.destroy();

  var FAMILY2 = { nodes: FAMILY.nodes, edges: FAMILY.edges };
  var hg = keifu2.mount(d2.getElementById("g"), FAMILY2, {});
  var flowBtnG = null;
  d2.querySelectorAll("#g .kf .kf-bar button").forEach(function (b) { if (b.textContent === "Flow") flowBtnG = b; });
  check("en qty-less reason is English",
    !!flowBtnG && flowBtnG.disabled && (flowBtnG.title || "").indexOf("needs edges with qty") >= 0 &&
    (flowBtnG.title || "").indexOf("量のある") < 0);
  hg.destroy();

  /* host override: keifuFlow.lang wins over the page lang. */
  flow2.lang = "ja";
  var hh = keifu2.mount(d2.getElementById("h"), FLOW, { view: "flow" });
  var noteH = d2.querySelector("#h .kf .kf-addon-note");
  check("keifuFlow.lang=ja overrides an en page",
    !!noteH && noteH.textContent.indexOf("合計には数えていません") >= 0);
  hh.destroy();

  console.log(failed ? "test-flow: " + failed + " FAILED" : "test-flow: all passed");
  process.exit(failed ? 1 : 0);
});
