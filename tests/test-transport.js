"use strict";
/* transport: "below" — the transport controls (fit / play / slider /
   date) move out of the top bar into their own strip under the stage,
   and the bar groups into fixed one-line strips. Default mounts must
   be byte-for-byte the old shape. Needs jsdom (test-only). */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-transport: SKIP (jsdom not installed)");
  process.exit(0);
}

var failed = 0;
function check(name, ok) {
  console.log((ok ? "ok" : "FAIL") + " - " + name);
  if (!ok) failed++;
}

var dom = new JSDOM("<!DOCTYPE html><body><div id=\"a\"></div><div id=\"b\"></div></body>",
  { pretendToBeVisual: true, url: "https://localhost/" });
global.window = dom.window;
global.document = dom.window.document;
global.requestAnimationFrame = dom.window.requestAnimationFrame;
global.cancelAnimationFrame = dom.window.cancelAnimationFrame;
dom.window.eval(fs.readFileSync(path.join(__dirname, "..", "keifu.js"), "utf8"));
var keifu = dom.window.keifu;

var data = { nodes: [
  { id: "a", label: "A", day: 0 }, { id: "b", label: "B", day: 1 }, { id: "c", label: "C", day: 2 }
], edges: [ { from: "a", to: "b" }, { from: "b", to: "c" } ],
  dates: ["d0", "d1", "d2"] };

/* default mount: old shape, no transport element, flat bar */
var h1 = keifu.mount(document.getElementById("a"), data, {});
var root1 = document.querySelector("#a .kf");
check("default: no .kf-transport", !root1.querySelector(".kf-transport"));
check("default: bar has no strips", root1.querySelectorAll(".kf-strip").length === 0);
check("default: bar children flat (13)", root1.querySelector(".kf-bar").children.length === 13);
h1.destroy();

/* below mount */
var h2 = keifu.mount(document.getElementById("b"), data, { transport: "below" });
var root2 = document.querySelector("#b .kf");
var kids = Array.prototype.map.call(root2.children, function (el) { return el.className; });
check("below: root order bar < body < transport < detail < events",
  kids[0].indexOf("kf-bar") === 0 && kids[2] === "kf-transport" && kids[4] === "kf-events");
h2.select("b");
check("below: the slot after transport is the detail panel",
  root2.children[3].textContent.indexOf("B") >= 0);
var tr = root2.querySelector(".kf-transport");
check("below: transport holds fit/play/slider/date (4)",
  tr.children.length === 4 && !!tr.querySelector("input[type=range]") && !!tr.querySelector(".kf-date"));
var strips = root2.querySelectorAll(".kf-strip");
check("below: bar has 4 strips", strips.length === 4);
check("below: strip1 = 4 view buttons", strips[0].querySelectorAll("button").length === 4);
check("below: strip2 holds the layout group", !!strips[1].querySelector(".kf-laygrp"));
check("below: strip3 = search + count", !!strips[2].querySelector(".kf-search") && !!strips[2].querySelector(".kf-search-n"));
check("below: strip4 = counts + depth", !!strips[3].querySelector(".kf-counts") && !!strips[3].querySelector(".kf-depth"));
check("below: bar carries the kf-strips class", root2.querySelector(".kf-bar").className.indexOf("kf-strips") >= 0);
/* the layout strip survives view switches (its row is reserved) */
h2.setView ? null : null;
root2.querySelectorAll(".kf-bar > .kf-strip")[0].querySelectorAll("button")[1].click();
check("below: layout group hides in cards view but its strip stays",
  strips[1].querySelector(".kf-laygrp").style.display === "none" && strips[1].parentNode === root2.querySelector(".kf-bar"));
/* transport still works: stepping the slider changes the day */
var slider = tr.querySelector("input[type=range]");
slider.value = "0";
slider.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
check("below: slider drives the day", root2.querySelector(".kf-date").textContent === "d0");
h2.destroy();

/* tools: false — search and counts leave the bar entirely */
var h3 = keifu.mount(document.getElementById("a"), data, { tools: false });
var root3 = document.querySelector("#a .kf");
check("tools off (bar): no search/counts/depth elements",
  !root3.querySelector(".kf-search") && !root3.querySelector(".kf-counts") && !root3.querySelector(".kf-depth"));
check("tools off (bar): bar children shrink to 9", root3.querySelector(".kf-bar").children.length === 9);
h3.setData(data);
check("tools off (bar): setData still safe", !!root3.querySelector("svg"));
h3.destroy();
var h4 = keifu.mount(document.getElementById("a"), data, { transport: "below", tools: false });
var root4 = document.querySelector("#a .kf");
check("tools off (below): only 2 strips remain", root4.querySelectorAll(".kf-strip").length === 2);
check("tools off (below): transport still present", !!root4.querySelector(".kf-transport"));
h4.destroy();

console.log(failed ? ("test-transport: " + failed + " FAILURES") : "test-transport: all ok");
process.exit(failed ? 1 : 0);
