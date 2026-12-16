"use strict";
/* Conformance: shared grammar fixture, core semantics.
   Canonical fixture: keifu-tui examples/conformance.json.
   keifu is a viewer: it keeps rendering, so "reject" here means
   the problem is named in handle.issues() — never silently
   dropped. Accept means issues() is empty.
   Needs jsdom (test-only); without it this suite skips. */
var fs = require("fs");
var path = require("path");
var crypto = require("crypto");

var raw = fs.readFileSync(path.join(__dirname, "conformance.json"), "utf8");
var hash = crypto.createHash("sha256").update(raw).digest("hex");
var failed = 0;
function check(name, ok) {
  console.log((ok ? "ok" : "FAIL") + " - " + name);
  if (!ok) failed++;
}
check("fixture copy matches canonical sha256",
  hash === "57c357eaadb59882c3a63bc3924f5ce1d2896ba6f9e0d37707a07e71df512d89");
var doc = JSON.parse(raw);

var JSDOM;
try { JSDOM = require("jsdom").JSDOM; } catch (e) {
  console.log("test-conformance: SKIP (jsdom not installed)");
  process.exit(failed ? 1 : 0);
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
function mount(data) {
  box.innerHTML = "";
  var el = document.createElement("div");
  box.appendChild(el);
  return keifu.mount(el, JSON.parse(JSON.stringify(data)), {});
}
doc.cases.forEach(function (c) {
  if (c.appliesTo && c.appliesTo.indexOf("keifu") < 0) return;
  var h = mount(c.data);
  var iss = h.issues();
  if (c.expect === "accept") check("keifu accepts " + c.name, iss.length === 0);
  else check("keifu names " + c.name + " in issues()", iss.length > 0);
});
/* data unchanged: sample mounts with no issues, edges intact */
var sample = doc.cases.filter(function (c) { return c.name === doc.unchanged.case; })[0].data;
check("unchanged edge count", sample.edges.length === doc.unchanged.edgeCount);
check("unchanged sample issues empty", mount(sample).issues().length === 0);
console.log(failed ? failed + " FAILED" : "test-conformance: ok");
process.exitCode = failed ? 1 : 0;
