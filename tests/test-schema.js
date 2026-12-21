"use strict";
/* Schema: docs/schema/keifu-grammar-1.schema.json against the shared
   conformance fixture. The schema states the STRUCTURAL rules of
   grammar 1; semantic rejects (duplicate ids, dangling endpoints,
   cycles) are out of its scope by design and stay with each tool's
   validate() — for those cases the schema must ACCEPT, and this
   suite says so instead of expecting a rejection.
   Zero-dependency: a small validator for the JSON Schema subset the
   schema itself uses ($ref into $defs, type, properties, required,
   items, const, enum, minimum, minLength, not). */
var fs = require("fs");
var path = require("path");

var root = path.join(__dirname, "..");
var schema = JSON.parse(fs.readFileSync(
  path.join(root, "docs", "schema", "keifu-grammar-1.schema.json"), "utf8"));
var doc = JSON.parse(fs.readFileSync(
  path.join(__dirname, "conformance.json"), "utf8"));

var failed = 0;
function check(name, ok) {
  console.log((ok ? "ok" : "FAIL") + " - " + name);
  if (!ok) failed++;
}

check("schema declares draft 2020-12",
  schema.$schema === "https://json-schema.org/draft/2020-12/schema");
check("schema $id is its published Pages URL",
  schema.$id === "https://taisukey.github.io/keifu/schema/keifu-grammar-1.schema.json");

function resolveRef(ref) {
  /* Only local refs of the form #/$defs/<name> are used. */
  var parts = ref.replace(/^#\//, "").split("/");
  var cur = schema;
  for (var i = 0; i < parts.length; i++) cur = cur[parts[i]];
  return cur;
}
function typeOf(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  return typeof v;
}
function validate(value, sch, where, errors) {
  if (sch.$ref) sch = resolveRef(sch.$ref);
  if (sch.type) {
    var t = typeOf(value);
    if (t !== sch.type && !(sch.type === "number" && t === "number")) {
      errors.push(where + ": expected " + sch.type + ", got " + t);
      return;
    }
  }
  if (sch.const !== undefined && value !== sch.const) {
    errors.push(where + ": expected const " + JSON.stringify(sch.const));
  }
  if (sch.enum && sch.enum.indexOf(value) < 0) {
    errors.push(where + ": " + JSON.stringify(value) + " not in enum");
  }
  if (typeof value === "number" && sch.minimum !== undefined && value < sch.minimum) {
    errors.push(where + ": " + value + " < minimum " + sch.minimum);
  }
  if (typeof value === "string" && sch.minLength !== undefined &&
      value.length < sch.minLength) {
    errors.push(where + ": shorter than minLength " + sch.minLength);
  }
  if (sch.not) {
    var inner = [];
    validate(value, sch.not, where, inner);
    if (inner.length === 0) errors.push(where + ": matches the 'not' schema");
  }
  if (typeOf(value) === "object") {
    if (sch.required) {
      sch.required.forEach(function (k) {
        if (!(k in value)) errors.push(where + ": missing required " + k);
      });
    }
    if (sch.properties) {
      Object.keys(sch.properties).forEach(function (k) {
        if (k in value) validate(value[k], sch.properties[k], where + "." + k, errors);
      });
    }
  }
  if (Array.isArray(value) && sch.items) {
    value.forEach(function (v, i) {
      validate(v, sch.items, where + "[" + i + "]", errors);
    });
  }
}

/* Semantic rejects: the schema accepts by design; validate() refuses. */
var SEMANTIC = { "reject-duplicate-id": 1, "reject-dangling": 1, "reject-cycle": 1 };

doc.cases.forEach(function (c) {
  var errors = [];
  validate(c.data, schema, "$", errors);
  if (c.expect === "accept") {
    check("schema accepts " + c.name, errors.length === 0);
  } else if (SEMANTIC[c.name]) {
    check("schema accepts " + c.name + " (semantic reject, out of scope)",
      errors.length === 0);
  } else {
    check("schema rejects " + c.name, errors.length > 0);
  }
});
console.log(failed ? failed + " FAILED" : "test-schema: ok");
process.exitCode = failed ? 1 : 0;
