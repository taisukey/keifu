"use strict";
/* The built-in Matrix view: rows are parents, columns are children.
   Filled dots are composition edges (16 in the story data), rings are
   derive edges (2). Superseded nodes stay, marked. Edges past the
   current day dim instead of vanishing (7 at day 0). Needs jsdom. */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-matrix: SKIP (jsdom not installed)");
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

var STORY = { dates: ["d0", "d1", "d2"], nodes: [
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

var h = keifu.mount(document.getElementById("m"), STORY, {});
var root = document.querySelector("#m .kf");
var mxBtn = null;
root.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Matrix") mxBtn = b; });
check("matrix button exists", !!mxBtn);
mxBtn.click();
var svg = root.querySelector(".kf-stage svg") || root.querySelectorAll("svg")[0];
check("matrix draws an svg", !!svg);
var circles = svg.querySelectorAll("circle");
var filled = 0, rings = 0;
circles.forEach(function (c) {
  if (c.getAttribute("fill") === "none") rings++; else filled++;
});
check("16 composition dots", filled === 16);
check("2 derive rings", rings === 2);
check("grid is a single path", svg.querySelectorAll("path").length === 1);
var texts = svg.textContent;
check("superseded nodes stay and are marked", texts.indexOf("ピストン φ52") >= 0 && texts.indexOf("(superseded)") >= 0);
h.setDay(0);
svg = root.querySelectorAll("svg")[0];
var dimmed = 0;
svg.querySelectorAll("circle").forEach(function (c) {
  if (c.getAttribute("fill") !== "none" && c.getAttribute("opacity") === "0.1") dimmed++;
});
check("7 edges past day 0 are dimmed, not removed", dimmed === 7);
check("dots are still all there after setDay", svg.querySelectorAll("circle").length === 18);
var dimRings = 0;
svg.querySelectorAll("circle").forEach(function (c) {
  if (c.getAttribute("fill") === "none" && c.getAttribute("opacity") === "0.15") dimRings++;
});
check("both derive rings are dimmed at day 0", dimRings === 2);
h.destroy();

console.log(failed ? ("test-matrix: " + failed + " FAILURES") : "test-matrix: all ok");
process.exit(failed ? 1 : 0);
