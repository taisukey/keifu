"use strict";
/* The shipped keifu-sankey.js, loaded on its own after keifu.js:
   it must register the sankey view, disable itself with a reason on
   qty-less data, draw real flows on qty data (ground truth from the
   story dataset: circlip flow 4, light pin flow 2), and refuse
   cyclic data by name. Needs jsdom (test-only). */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-sankey: SKIP (jsdom not installed)");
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
dom.window.eval(fs.readFileSync(path.join(__dirname, "..", "keifu-sankey.js"), "utf8"));
var keifu = dom.window.keifu;

var STORY = { dates: ["初版", "改訂1", "改訂2"], nodes: [
  {id:"eng", label:"エンジンASSY", day:0}, {id:"cyl", label:"シリンダー", day:0},
  {id:"head", label:"ヘッド", day:0}, {id:"crk", label:"クランク", day:0},
  {id:"pst", label:"ピストン φ52", day:0, superseded:true, meta:{out:1}},
  {id:"pst2", label:"ピストン φ52.5", day:1}, {id:"rng", label:"リングセット", day:0},
  {id:"pin", label:"ピストンピン", day:0, superseded:true, meta:{out:2}},
  {id:"pin2", label:"軽量ピン", day:2}, {id:"cir", label:"サークリップ", day:0},
  {id:"rod", label:"コンロッド", day:1},
  {id:"gsk", label:"ガスケット", day:0, superseded:true, meta:{out:1}},
  {id:"osl", label:"オイルシール", day:0, superseded:true}
], edges: [
  {from:"eng", to:"cyl", qty:1, day:0}, {from:"eng", to:"head", qty:1, day:0},
  {from:"eng", to:"crk", qty:1, day:0}, {from:"eng", to:"gsk", qty:1, day:0},
  {from:"eng", to:"osl", qty:2, day:0},
  {from:"cyl", to:"pst", qty:1, day:0}, {from:"cyl", to:"pst2", qty:1, day:1},
  {from:"pst", to:"pst2", type:"derive", day:1},
  {from:"pst", to:"rng", qty:1, day:0}, {from:"pst2", to:"rng", qty:1, day:1},
  {from:"pst", to:"pin", qty:1, day:0}, {from:"pst2", to:"pin", qty:1, day:1},
  {from:"pst2", to:"pin2", qty:1, day:2},
  {from:"pin", to:"pin2", type:"derive", day:2},
  {from:"pin", to:"cir", qty:2, day:0}, {from:"pin2", to:"cir", qty:2, day:2},
  {from:"crk", to:"rod", qty:1, day:1}, {from:"rod", to:"pin", qty:1, day:1}
]};

/* qty data: the sankey button exists and is enabled */
var h1 = keifu.mount(document.getElementById("a"), STORY, {});
var rootA = document.querySelector("#a .kf");
var btns = rootA.querySelectorAll(".kf-bar button");
var sankeyBtn = null;
btns.forEach(function (b) { if (b.textContent === "Sankey") sankeyBtn = b; });
check("sankey button registered", !!sankeyBtn);
check("sankey enabled on qty data", sankeyBtn && !sankeyBtn.disabled);
sankeyBtn.click();
function waitFrames(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
waitFrames(250).then(function () {
var stageA = rootA.querySelector(".kf-addon-stage");
check("sankey stage drawn with an svg", !!stageA && stageA.innerHTML.indexOf("<svg") >= 0);
var svgText = stageA ? stageA.textContent : "";
check("circlip flow x4 in the drawing", svgText.indexOf("サークリップ ×4") >= 0);
check("light pin flow x2 in the drawing", svgText.indexOf("軽量ピン ×2") >= 0);
var noteA = rootA.querySelector(".kf-addon-note");
check("folded revisions reported on the note line",
  !!noteA && noteA.textContent.indexOf("旧版") >= 0);
h1.destroy();

/* qty-less data: button stays, disabled, reason on it */
var FAMILY = { nodes: [
  {id:"y1", label:"山田源一郎"}, {id:"y2", label:"山田フミ"}, {id:"y3", label:"山田一郎"}
], edges: [ {from:"y1", to:"y3"}, {from:"y2", to:"y3"} ] };
var h2 = keifu.mount(document.getElementById("b"), FAMILY, {});
var rootB = document.querySelector("#b .kf");
var btnB = null;
rootB.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnB = b; });
check("sankey button present on qty-less data", !!btnB);
check("sankey disabled on qty-less data", !!btnB && btnB.disabled);
check("disable reason is on the button",
  !!btnB && (btnB.title || "").indexOf("数量のあるデータで使えます") >= 0);
h2.destroy();

/* cyclic data: refused, and the involved parts are named */
var CYC = { nodes: [ {id:"a", label:"部品A"}, {id:"b", label:"部品B"} ],
  edges: [ {from:"a", to:"b", qty:1}, {from:"b", to:"a", qty:1} ] };
var h3 = keifu.mount(document.getElementById("c"), CYC, {});
var rootC = document.querySelector("#c .kf");
var btnC = null;
rootC.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnC = b; });
btnC.click();
var noteC = rootC.querySelector(".kf-addon-note");
check("cycle refused with the parts named",
  !!noteC && noteC.textContent.indexOf("循環があるので描けません") >= 0 &&
  noteC.textContent.indexOf("部品A") >= 0);
h3.destroy();

/* derive cycle: a revision chain cannot loop — refused by name */
var DCYC = { nodes: [
  {id:"r", label:"ルート", day:0},
  {id:"a", label:"部品A", day:0, superseded:true},
  {id:"b", label:"部品B", day:0, superseded:true}
], edges: [
  {from:"r", to:"a", qty:1, day:0},
  {from:"a", to:"b", type:"derive", day:1},
  {from:"b", to:"a", type:"derive", day:1}
]};
var h4 = keifu.mount(document.getElementById("c"), DCYC, {});
var rootD = document.querySelector("#c .kf");
var btnD = null;
rootD.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnD = b; });
btnD.click();
var noteD = rootD.querySelector(".kf-addon-note");
check("derive cycle refused with the parts named",
  !!noteD && noteD.textContent.indexOf("循環があるので描けません") >= 0 &&
  noteD.textContent.indexOf("部品A") >= 0 && noteD.textContent.indexOf("部品B") >= 0);
h4.destroy();

/* negative qty: drawn as 0, never as NaN or a negative flow */
var NEG = { nodes: [ {id:"r", label:"ルート"}, {id:"x", label:"部品X"} ],
  edges: [ {from:"r", to:"x", qty:-2} ] };
var h5 = keifu.mount(document.getElementById("c"), NEG, {});
var rootE = document.querySelector("#c .kf");
var btnE = null;
rootE.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnE = b; });
btnE.click();
function waitFrames2(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
waitFrames2(250).then(function () {
  var stageE = rootE.querySelector(".kf-addon-stage");
  var noteE = rootE.querySelector(".kf-addon-note");
  check("negative qty draws without NaN and is reported as drawn-as-0",
    !!stageE && stageE.innerHTML.indexOf("NaN") < 0 &&
    !!noteE && noteE.textContent.indexOf("0 以下の数量の辺 1 件を 0 として描きました") >= 0);
  h5.destroy();

  /* a node whose id is "__proto__" survives the flow computation */
  var PROTO = { nodes: [ {id:"r", label:"ルート"}, {id:"__proto__", label:"原型部品"} ],
    edges: [ {from:"r", to:"__proto__", qty:3} ] };
  var h6 = keifu.mount(document.getElementById("c"), PROTO, {});
  var rootF = document.querySelector("#c .kf");
  var btnF = null;
  rootF.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnF = b; });
  btnF.click();
  return waitFrames2(250).then(function () {
    var stageF = rootF.querySelector(".kf-addon-stage");
    check("__proto__ node is drawn with its flow",
      !!stageF && stageF.textContent.indexOf("原型部品 ×3") >= 0);
    h6.destroy();

    /* English pages: the add-on's own strings follow the page lang —
       the note line, the shared suffix and the disabled reason used
       to stay Japanese on English pages (the defect class fixed in
       keifu-flow on 2026-12-23). Data labels are never translated. */
    document.documentElement.lang = "en";
    var h7 = keifu.mount(document.getElementById("c"), CYC, {});
    var rootG = document.querySelector("#c .kf");
    var btnG = null;
    rootG.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnG = b; });
    btnG.click();
    var noteG = rootG.querySelector(".kf-addon-note");
    check("en: cycle refused in English, parts named",
      !!noteG && noteG.textContent === "Cannot be drawn: the data contains a cycle. Parts involved: 部品A, 部品B");
    h7.destroy();

    var MIX = { nodes: [ {id:"r", label:"Root"}, {id:"x", label:"Part X"}, {id:"y", label:"Part Y"} ],
      edges: [ {from:"r", to:"x"}, {from:"r", to:"y", qty:0} ] };
    var h8 = keifu.mount(document.getElementById("c"), MIX, {});
    var rootH = document.querySelector("#c .kf");
    var btnH = null;
    rootH.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnH = b; });
    btnH.click();
    var noteH = rootH.querySelector(".kf-addon-note");
    check("en: assumed and non-positive notes in English",
      !!noteH && noteH.textContent === "1 edge without a quantity counted as 1. 1 edge with a quantity of 0 or less drawn as 0.");
    h8.destroy();

    var h9 = keifu.mount(document.getElementById("c"), FAMILY, {});
    var rootI = document.querySelector("#c .kf");
    var btnI = null;
    rootI.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnI = b; });
    check("en: disabled reason in English",
      !!btnI && btnI.disabled && btnI.title === "For data with quantities (needs edges with qty)");
    h9.destroy();

    /* the host setting wins over the page lang */
    dom.window.keifuSankey.lang = "ja";
    var h10 = keifu.mount(document.getElementById("c"), FAMILY, {});
    var rootJ = document.querySelector("#c .kf");
    var btnJ = null;
    rootJ.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnJ = b; });
    check("host keifuSankey.lang=ja wins on an en page",
      !!btnJ && (btnJ.title || "").indexOf("数量のあるデータで使えます") >= 0);
    h10.destroy();
    dom.window.keifuSankey.lang = "";

    var DIA = { nodes: [ {id:"r", label:"R"}, {id:"x", label:"X"}, {id:"y", label:"Y"}, {id:"s", label:"S"} ],
      edges: [ {from:"r", to:"x", qty:2}, {from:"r", to:"y", qty:3},
               {from:"x", to:"s", qty:1}, {from:"y", to:"s", qty:1} ] };
    var h11 = keifu.mount(document.getElementById("c"), DIA, {});
    var rootK = document.querySelector("#c .kf");
    var btnK = null;
    rootK.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Sankey") btnK = b; });
    btnK.click();
    return waitFrames2(250).then(function () {
      var stageK = rootK.querySelector(".kf-addon-stage");
      check("en: shared suffix in English, flows still right",
        !!stageK && stageK.textContent.indexOf("S ×5 (shared)") >= 0 &&
        stageK.textContent.indexOf("（共有）") < 0);
      h11.destroy();
      document.documentElement.lang = "";
    });
  });
}).then(function () {
  console.log(failed ? ("test-sankey: " + failed + " FAILURES") : "test-sankey: all ok");
  process.exit(failed ? 1 : 0);
});
});
