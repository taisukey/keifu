"use strict";
/* Render smoke test for keifu.js — mounts the library in jsdom and
   drives the handle and the toolbar the way a host page would.
   Needs the `jsdom` package (test-only; CI installs it with
   `npm install --no-save`). Without it this suite skips. */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-smoke: SKIP (jsdom not installed)");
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
check("keifu global exists with a version", !!keifu && typeof keifu.version === "string");

var handle = null;
try {
  handle = keifu.mount(document.getElementById("m"), {
    nodes: [
      { id: "a", label: "Alpha part", day: 0, group: "Design" },
      { id: "b", label: "Beta part", day: 1, group: "Design" },
      { id: "c", label: "Circlip", day: 1, group: "Hardware" }
    ],
    edges: [{ from: "a", to: "b" }, { from: "a", to: "c" }],
    dates: ["2026-01-05", "2026-02-10"]
  });
  check("mount returns a handle", !!handle);
} catch (e) {
  check("mount returns a handle (" + e.message + ")", false);
}

if (handle) {
  var nodes = document.querySelectorAll(".kf-node");
  check("graph renders 3 nodes", nodes.length === 3);
  var counts = document.querySelector(".kf-counts");
  check("counts signboard reads 3/2/2",
    !!counts && counts.textContent === "3 nodes · 2 edges · 2 days");

  /* counts plurals: the default is a function so 1 comes out
     singular; a host template string still fills in as before
     (2026-12-23 — the line used to read "1 edges · 1 days") */
  var divC = document.createElement("div");
  document.body.appendChild(divC);
  var hC = keifu.mount(divC, { nodes: [{ id: "one", label: "One" }], edges: [] }, {});
  var countsC = divC.querySelector(".kf-counts");
  check("counts reads 1 node · 0 edges · 1 day",
    !!countsC && countsC.textContent === "1 node · 0 edges · 1 day");
  hC.destroy();
  var divD = document.createElement("div");
  document.body.appendChild(divD);
  var hD = keifu.mount(divD, { nodes: [{ id: "one", label: "One" }], edges: [] },
    { strings: { counts: "{n}/{e}/{d}" } });
  var countsD = divD.querySelector(".kf-counts");
  check("host counts template still fills in",
    !!countsD && countsD.textContent === "1/0/1");
  hD.destroy();

  handle.select("c");
  var detail = document.querySelector(".kf-detail");
  check("select shows the node in the detail panel",
    !!detail && detail.textContent.indexOf("Circlip") >= 0);

  handle.setDay(0);
  check("setDay(0) hides later nodes",
    document.querySelectorAll(".kf-node").length === 1);
  handle.setDay(null);
  check("setDay(null) restores all nodes",
    document.querySelectorAll(".kf-node").length === 3);

  var search = document.querySelector(".kf-search");
  var searchN = document.querySelector(".kf-search-n");
  var type = function (v) {
    search.value = v;
    search.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  };
  type("part");
  check("search counts label matches", !!searchN && searchN.textContent === "2");
  type("circlip");
  check("search matches by id as well as label", searchN.textContent === "1");
  type("hardware");
  check("search matches by group", searchN.textContent === "1");
  type("");

  var depthSel = document.querySelector(".kf-depth");
  check("depth select exists with All default",
    !!depthSel && depthSel.value === "0");

  var cardsBtn = null;
  document.querySelectorAll(".kf-bar button").forEach(function (b) {
    if (b.textContent === "Cards") cardsBtn = b;
  });
  cardsBtn.click();
  check("cards view renders a card per node",
    document.querySelectorAll(".kf-card").length === 3);
  check("selection marker survives into cards view",
    document.querySelectorAll(".kf-card.sel").length === 1);

  check("exportMermaid starts a flowchart",
    handle.exportMermaid().indexOf("flowchart") === 0);
  check("exportTimeline carries the dates",
    handle.exportTimeline().indexOf("2026-01-05") >= 0);

  try { handle.destroy(); check("destroy runs clean", true); }
  catch (e) { check("destroy runs clean (" + e.message + ")", false); }
}

/* Depth cap on a 4-generation chain (P4). */
var div2 = document.createElement("div");
document.body.appendChild(div2);
var h2 = keifu.mount(div2, {
  nodes: [
    { id: "w", label: "Gen 0" }, { id: "x", label: "Gen 1" },
    { id: "y", label: "Gen 2" }, { id: "z", label: "Gen 3" }
  ],
  edges: [{ from: "w", to: "x" }, { from: "x", to: "y" }, { from: "y", to: "z" }]
});
var sel2 = div2.querySelector(".kf-depth");
sel2.value = "2";
sel2.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
check("depth cap 2 shows generations 0-2",
  div2.querySelectorAll(".kf-node").length === 3);
sel2.value = "0";
sel2.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
check("depth All restores the whole chain",
  div2.querySelectorAll(".kf-node").length === 4);
h2.destroy();

/* Placed layout: meta.pos coordinates land on the stage (y up). */
var div3 = document.createElement("div");
document.body.appendChild(div3);
var h3 = keifu.mount(div3, {
  nodes: [
    { id: "pa", label: "Origin", meta: { pos: [0, 0] } },
    { id: "pb", label: "East", meta: { pos: [10, 0] } },
    { id: "pc", label: "North", meta: { pos: [0, 10] } },
    { id: "pd", label: "NoPos" }
  ],
  edges: [{ from: "pa", to: "pb" }, { from: "pa", to: "pc" }]
}, { layout: "placed" });
var layBtns = div3.querySelectorAll(".kf-laygrp button");
check("layout group has 5 buttons", layBtns.length === 5);
var placedBtn = null;
layBtns.forEach(function (b) { if (b.textContent === "Placed") placedBtn = b; });
check("Placed button is present and pressed",
  !!placedBtn && placedBtn.getAttribute("aria-pressed") === "true");

setTimeout(function () {
  var posOf = function (label) {
    var found = null;
    div3.querySelectorAll(".kf-node").forEach(function (g) {
      if (g.textContent.indexOf(label) >= 0) {
        var m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(g.getAttribute("transform") || "");
        if (m) found = { x: parseFloat(m[1]), y: parseFloat(m[2]) };
      }
    });
    return found;
  };
  var pa = posOf("Origin"), pb = posOf("East"), pc = posOf("North"), pd = posOf("NoPos");
  check("placed renders all 4 nodes", div3.querySelectorAll(".kf-node").length === 4);
  check("placed x follows pos x", !!pa && !!pb && pb.x > pa.x);
  check("placed y is flipped (pos y up)", !!pa && !!pc && pc.y < pa.y);
  check("placed min corner sits at the stage margin",
    !!pa && Math.abs(pa.x - 60) < 0.01 && Math.abs(pc.y - 46) < 0.01);
  check("node without pos still gets a position", !!pd);
  h3.destroy();

  console.log(failed ? "test-smoke: " + failed + " FAILED" : "test-smoke: all passed");
  process.exit(failed ? 1 : 0);
}, 700);
