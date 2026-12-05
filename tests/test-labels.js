"use strict";
/* Label collision test (0.19.1) — in the Placed layout two nodes are
   put close together on the same row with wide CJK labels whose boxes
   overlap; the label pass must step the second label down exactly one
   line (13px) while far-apart labels keep their base offset, and a
   re-render must not accumulate the shift. Needs the `jsdom` package
   (test-only; CI installs it). Without it this suite skips. */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-labels: SKIP (jsdom not installed)");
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

var DATA = {
  nodes: [
    { id: "a", label: "ピストンピン", day: 0, meta: { pos: [0, 5] } },
    { id: "b", label: "軽量ピン", day: 0, meta: { pos: [1, 5] } },
    { id: "c", label: "遠くの部品", day: 0, meta: { pos: [40, 5] } },
    { id: "d", label: "別の段の部品", day: 0, meta: { pos: [40, 20] } }
  ],
  edges: []
};

function labelY(root, text) {
  var texts = root.querySelectorAll(".kf-node text");
  for (var i = 0; i < texts.length; i++) {
    if (texts[i].textContent === text) return parseFloat(texts[i].getAttribute("y"));
  }
  return null;
}

var root = document.getElementById("m");
var h = keifu.mount(root, DATA, { layout: "placed" });

/* The first mount may arrive through the layout morph (~550ms); the
   label pass runs when the picture comes to rest, so poll for it. */
function poll(tries) {
  var ya = labelY(root, "ピストンピン");
  var yb = labelY(root, "軽量ピン");
  if ((yb - ya === 13) || tries <= 0) {
    var yc = labelY(root, "遠くの部品");
    var yd = labelY(root, "別の段の部品");
    check("all four labels found", ya !== null && yb !== null && yc !== null && yd !== null);
    check("unshifted labels share the base offset", ya === yc && yc === yd);
    check("overlapping second label steps down one line", yb - ya === 13);
    /* Idempotence: feeding the same data again must not stack the shift. */
    h.setData(DATA);
    var yb2 = labelY(root, "軽量ピン");
    check("re-render keeps the shift at one line", yb2 - ya === 13);
    h.destroy();
    console.log(failed ? ("test-labels: " + failed + " FAILED") : "test-labels: all ok");
    process.exit(failed ? 1 : 0);
  }
  setTimeout(function () { poll(tries - 1); }, 120);
}
poll(20);
