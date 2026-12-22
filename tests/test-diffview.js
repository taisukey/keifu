"use strict";
/* keifu-diff.js: merge() tagging and the registered view. */
var fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");

var registered = null;
var sandbox = { window: { keifu: { registerView: function (def) { registered = def; } } }, console: console };
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "keifu-diff.js"), "utf8"), sandbox);

assert.ok(registered && registered.id === "diff", "diff view registered");
var merge = sandbox.window.keifuDiff.merge;
assert.equal(typeof merge, "function", "merge exported");

var before = { nodes: [{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "c", label: "C" }],
               edges: [{ from: "a", to: "b", qty: 2 }, { from: "a", to: "c" }] };
var after = { nodes: [{ id: "a", label: "A" }, { id: "b", label: "B2" }, { id: "d", label: "D" }],
              edges: [{ from: "a", to: "b", qty: 3 }, { from: "a", to: "d" }] };
var m = merge(before, after);
var byId = {};
m.nodes.forEach(function (n) { byId[n.id] = n; });
assert.equal(byId.b.meta.diff, "changed");
assert.equal(byId.b.meta.diffFields, "label");
assert.equal(byId.c.meta.diff, "removed");
assert.equal(byId.d.meta.diff, "added");
assert.equal(byId.a.meta.diff, undefined);
var ab = m.edges.filter(function (e) { return e.from === "a" && e.to === "b"; })[0];
assert.equal(ab.meta.diff, "changed");
assert.equal(ab.meta.diffFields, "qty");
assert.equal(registered.when(m), true);
assert.equal(typeof registered.when(before), "string");
/* the disabled reason follows the page lang / host setting, like the
   other add-ons (Japanese by default; it used to stay Japanese on
   English pages) */
assert.equal(registered.when(before),
  "keifuDiff.merge(before, after) のデータで使えます (needs merged diff data)");
sandbox.document = { documentElement: { lang: "en" } };
assert.equal(registered.when(before),
  "For data merged with keifuDiff.merge(before, after) (needs merged diff data)");
sandbox.window.keifuDiff.lang = "ja";
assert.equal(registered.when(before),
  "keifuDiff.merge(before, after) のデータで使えます (needs merged diff data)");
sandbox.window.keifuDiff.lang = "";
delete sandbox.document;

var el = { innerHTML: "" };
registered.render(el, m);
assert.ok(el.innerHTML.indexOf("B2") >= 0, "changed label drawn");
assert.ok(el.innerHTML.indexOf("nodes +1") >= 0, "counts note drawn");
console.log("test-diffview: ok");
