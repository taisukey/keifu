"use strict";
/* Security regression test — a crafted dataset must not be able to
   inject markup into the rendered views. Labels and other text are
   esc()'d; the one raw path found by CodeQL (2026-12-07) was a string
   qty flowing into the detail panel's innerHTML. qty is now coerced
   to a finite number at ingest, and esc()'d again at the sink.
   Needs the `jsdom` package (test-only; CI installs it). Without it
   this suite skips. */
var fs = require("fs");
var path = require("path");

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-security: SKIP (jsdom not installed)");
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
var box = document.getElementById("m");
var PAYLOAD = "<img src=x onerror=alert(1)>";

function mount(data) {
  box.innerHTML = "";
  var el = document.createElement("div");
  box.appendChild(el);
  return keifu.mount(el, data, {});
}

/* 1. A string qty carrying markup must not become an element, and
      must not be shown at all (non-numeric qty is dropped). */
var h = mount({
  nodes: [{ id: "A", label: "Parent" }, { id: "B", label: "Child" }],
  edges: [{ from: "A", to: "B", qty: PAYLOAD }]
});
h.select("A");
check("string qty payload creates no element", !box.querySelector("img"));
check("string qty payload is not rendered", box.textContent.indexOf("onerror") < 0);
check("dropped qty shows no count marker", box.textContent.indexOf("×") < 0);

/* 2. A numeric string qty is coerced and shown as a plain count. */
h = mount({
  nodes: [{ id: "A", label: "Parent" }, { id: "B", label: "Child" }],
  edges: [{ from: "A", to: "B", qty: "3" }]
});
h.select("A");
check("numeric string qty renders as ×3", box.textContent.indexOf("×3") >= 0);

/* 3. Ordinary numeric qty is untouched. */
h = mount({
  nodes: [{ id: "A", label: "Parent" }, { id: "B", label: "Child" }],
  edges: [{ from: "A", to: "B", qty: 2.5 }]
});
h.select("A");
check("numeric qty renders as ×2.5", box.textContent.indexOf("×2.5") >= 0);

/* 4. Label payloads stay inert text (esc regression guard). */
h = mount({
  nodes: [{ id: "A", label: PAYLOAD }, { id: "B", label: "Child" }],
  edges: [{ from: "A", to: "B", qty: 2 }]
});
h.select("A");
check("label payload creates no element", !box.querySelector("img"));
check("label payload shows as text", box.textContent.indexOf(PAYLOAD) >= 0);

console.log(failed ? ("test-security: " + failed + " FAILURES") : "test-security: PASS");
process.exit(failed ? 1 : 0);
