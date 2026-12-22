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

/* Fit + header clipping + zoom (the 2026-12-23 report: a small matrix
   rendered far larger than the other views and the last column header
   was cut off). jsdom has no layout, so the fit is checked as geometry:
   the viewBox width must reach the graph baseline (640), and every
   rotated header's reach — anchor + estimated label width projected at
   -58 degrees, the same estimate the renderer uses — must land inside
   the viewBox. Row labels are end-anchored: their left edge must too. */
function estW(text, font) {
  var w = 0;
  for (var i = 0; i < text.length; i++) w += (text.charCodeAt(i) > 0xff ? 1 : 0.62) * font;
  return w;
}
function checkFit(svgEl, name) {
  var vb = (svgEl.getAttribute("viewBox") || "0 0 0 0").split(/\s+/).map(Number);
  check(name + ": viewBox width reaches the 640 fit baseline", vb[2] >= 640);
  var cos = 0.53, sin = 0.848, okR = true, okT = true, okL = true;
  svgEl.querySelectorAll("g").forEach(function (g) {
    var t = g.querySelector("text"); if (!t) return;
    var m = /translate\(([-.\d]+)[ ,]+([-.\d]+)\) rotate\(-58\)/.exec(g.getAttribute("transform") || "");
    if (!m) return;
    var L = estW(t.textContent, parseFloat(t.getAttribute("font-size")));
    if (parseFloat(m[1]) + L * cos > vb[0] + vb[2] + 0.5) okR = false;
    if (parseFloat(m[2]) - L * sin < vb[1] - 0.5) okT = false;
  });
  svgEl.querySelectorAll("text").forEach(function (t) {
    if (t.getAttribute("text-anchor") !== "end") return;
    var left = parseFloat(t.getAttribute("x")) - estW(t.textContent, parseFloat(t.getAttribute("font-size")));
    if (left < vb[0] - 0.5) okL = false;
  });
  check(name + ": no column header clipped on the right", okR);
  check(name + ": no column header clipped at the top", okT);
  check(name + ": no row label clipped on the left", okL);
}
svg = root.querySelectorAll("svg")[0];
checkFit(svg, "story matrix");

function mxSvg() { return root.querySelector(".kf-mx-scroll svg"); }
function mxZoomBtn(label) {
  var found = null;
  root.querySelectorAll(".kf-zoom button").forEach(function (b) {
    if (b.getAttribute("aria-label") === label) found = b;
  });
  return found;
}
check("matrix svg sits in the scroll box", !!mxSvg());
check("matrix has the shared zoom box", !!mxZoomBtn("Zoom in") && !!mxZoomBtn("Zoom out"));
check("matrix starts at the fit width", mxSvg().style.width === "100%");
check("zoom out is disabled at the fit", mxZoomBtn("Zoom out").disabled === true);
mxZoomBtn("Zoom in").click();
check("one zoom-in step is 125%", mxSvg().style.width === "125%");
mxZoomBtn("Zoom in").click();
check("two zoom-in steps are 156.25%", mxSvg().style.width === "156.25%");
h.setDay(1);
check("zoom survives a day change", mxSvg().style.width === "156.25%");
var fitBtn = null;
root.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Fit") fitBtn = b; });
fitBtn.click();
check("Fit returns the matrix to 100%", mxSvg().style.width === "100%");
for (var zi = 0; zi < 10; zi++) mxZoomBtn("Zoom in").click();
check("zoom caps at 400%", mxSvg().style.width === "400%");
check("zoom in is disabled at the cap", mxZoomBtn("Zoom in").disabled === true);
for (var zo = 0; zo < 10; zo++) mxZoomBtn("Zoom out").click();
check("zoom floors at the fit width", mxSvg().style.width === "100%");
h.destroy();

/* The reported case was a small matrix (7 nodes): even fewer nodes
   must still fit the baseline and keep every header. */
var dom2 = document.createElement("div"); dom2.id = "m2"; document.body.appendChild(dom2);
var h2 = keifu.mount(dom2, { nodes: [
  { id: "a", label: "Support desk", day: 0 }, { id: "b", label: "Internal portal", day: 0 },
  { id: "c", label: "Cache", day: 0 }
], edges: [ { from: "a", to: "c", qty: 2, day: 0 }, { from: "b", to: "c", qty: 1, day: 0 } ] }, {});
var root2 = dom2.querySelector(".kf");
root2.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === "Matrix") b.click(); });
checkFit(root2.querySelector("svg"), "small matrix");
h2.destroy();

console.log(failed ? ("test-matrix: " + failed + " FAILURES") : "test-matrix: all ok");
process.exit(failed ? 1 : 0);
