"use strict";
/* registerView contract, hardened after the 0.20.0 second-eye review:
   - an extra view that is on stage when its data stops qualifying
     falls back to the graph view (it must not stay up behind a
     disabled button);
   - registering a built-in view's id is refused;
   - an extra view id of "__proto__" still tracks its button state.
   Needs jsdom (test-only). */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-extra: SKIP (jsdom not installed)");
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

var QTY = { nodes: [ {id:"a", label:"A"}, {id:"b", label:"B"} ],
  edges: [ {from:"a", to:"b", qty:2} ] };
var PLAIN = { nodes: [ {id:"a", label:"A"}, {id:"b", label:"B"} ],
  edges: [ {from:"a", to:"b"} ] };
function btn(root, label) {
  var found = null;
  root.querySelectorAll(".kf-bar button").forEach(function (b) { if (b.textContent === label) found = b; });
  return found;
}

/* F1a: mount straight into an unavailable extra view -> graph instead */
var h1 = keifu.mount(document.getElementById("a"), PLAIN, { view: "sankey" });
var rootA = document.querySelector("#a .kf");
check("unavailable extra view at mount falls back to graph",
  btn(rootA, "Graph").getAttribute("aria-pressed") === "true" &&
  btn(rootA, "Sankey").getAttribute("aria-pressed") === "false" &&
  !rootA.querySelector(".kf-addon-stage"));
h1.destroy();

/* F1b: setData removes the quantities while sankey is on stage */
var h2 = keifu.mount(document.getElementById("b"), QTY, {});
var rootB = document.querySelector("#b .kf");
btn(rootB, "Sankey").click();
check("sankey on stage with qty data", !!rootB.querySelector(".kf-addon-stage"));
h2.setData(PLAIN);
check("after setData to qty-less data the view falls back to graph",
  btn(rootB, "Graph").getAttribute("aria-pressed") === "true" &&
  !rootB.querySelector(".kf-addon-stage") &&
  btn(rootB, "Sankey").disabled);
h2.destroy();

/* F2: a built-in id cannot be registered over */
keifu.registerView({ id: "matrix", label: "FakeMatrix", when: function () { return true; },
  render: function (el) { el.textContent = "fake"; } });
var h3 = keifu.mount(document.getElementById("c"), QTY, {});
var rootC = document.querySelector("#c .kf");
check("no FakeMatrix button was added", !btn(rootC, "FakeMatrix"));
btn(rootC, "Matrix").click();
check("the built-in matrix still renders (not the fake)",
  rootC.textContent.indexOf("fake") < 0 && !!rootC.querySelector("svg"));
h3.destroy();

/* F3: "__proto__" as an extra view id keeps its button state */
var rendered = 0;
keifu.registerView({ id: "__proto__", label: "ProtoView", when: function () { return true; },
  render: function () { rendered++; } });
var h4 = keifu.mount(document.getElementById("c"), QTY, {});
var rootC2 = document.querySelector("#c .kf");
var pb = btn(rootC2, "ProtoView");
check("__proto__ view button exists", !!pb);
pb.click();
check("__proto__ view renders and its button shows pressed",
  rendered > 0 && pb.getAttribute("aria-pressed") === "true");
h4.destroy();

console.log(failed ? ("test-extra: " + failed + " FAILURES") : "test-extra: all ok");
process.exit(failed ? 1 : 0);
