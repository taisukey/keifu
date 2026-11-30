/* Tests for keifu.fromTimeline — run: node tests/test-fromtimeline.js [path-to-keifu.js] */
"use strict";
var path = process.argv[2] || require("path").join(__dirname, "..", "keifu.js");
var keifu = require(path).keifu;
var pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; } else { fail++; console.log("FAIL: " + name); } }
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
var ft = keifu.fromTimeline;

/* 1. basic: sections, chaining, days, dates, events */
var d = ft("# keifu releases\n2026-11-26 v0.5.0 published @v050\n2026-11-27 moved to its own repo @repo\n2026-11-27 v0.7.0 Mermaid import @v070\n2026-11-28 v0.9.0 DOT import @v090\n");
ok("basic parses", !!d);
ok("basic nodes", d && d.nodes.length === 4);
ok("basic ids", d && eq(d.nodes.map(function (n) { return n.id; }), ["v050", "repo", "v070", "v090"]));
ok("basic days", d && eq(d.nodes.map(function (n) { return n.day; }), [0, 1, 1, 2]));
ok("basic dates", d && eq(d.dates, ["2026-11-26", "2026-11-27", "2026-11-28"]));
ok("basic group", d && d.nodes.every(function (n) { return n.group === "keifu releases"; }));
ok("basic chain", d && d.edges.length === 3 && d.edges.every(function (e) { return e.type === "derive"; }) && d.edges[0].from === "v050" && d.edges[0].to === "repo");
ok("basic events", d && d.events.length === 4 && d.events[2].day === 1 && d.events[2].text === "v0.7.0 Mermaid import");

/* 2. no section: no group, still chained */
var d2 = ft("2026-01-01 start\n2026-01-03 end\n");
ok("no-section group absent", d2 && !("group" in d2.nodes[0]));
ok("no-section chain", d2 && d2.edges.length === 1);

/* 3. section change breaks the chain */
var d3 = ft("# a\n2026-01-01 one\n# b\n2026-01-02 two\n2026-01-03 three\n");
ok("section groups", d3 && d3.nodes[0].group === "a" && d3.nodes[1].group === "b");
ok("section chain break", d3 && d3.edges.length === 1 && d3.edges[0].from === d3.nodes[1].id);

/* 4. auto ids n1, n2 and explicit-id collision skip */
var d4 = ft("2026-01-01 first @n1\n2026-01-02 second\n");
ok("auto id skips taken", d4 && d4.nodes[1].id === "n2");
var d5 = ft("2026-01-01 a\n2026-01-02 b\n");
ok("auto ids", d5 && d5.nodes[0].id === "n1" && d5.nodes[1].id === "n2");

/* 5. colon form and comments and blank lines */
var d6 = ft("// a comment\n\n2026-11-26: colon form\n");
ok("colon form", d6 && d6.nodes[0].label === "colon form");

/* 6. out-of-order dates: day index follows the calendar, chain follows the file */
var d7 = ft("2026-03-01 later first\n2026-01-15 earlier second\n");
ok("day index sorted", d7 && d7.nodes[0].day === 1 && d7.nodes[1].day === 0 && eq(d7.dates, ["2026-01-15", "2026-03-01"]));
ok("chain file order", d7 && d7.edges[0].from === d7.nodes[0].id && d7.edges[0].to === d7.nodes[1].id);

/* 7. refusals */
ok("empty -> null", ft("") === null);
ok("no entries -> null", ft("# only a heading\n// and a comment\n") === null);
ok("garbage line -> null", ft("2026-01-01 ok\nhello world\n") === null);
ok("invalid date Feb 30 -> null", ft("2026-02-30 nope\n") === null);
ok("invalid month -> null", ft("2026-13-01 nope\n") === null);
ok("bare date, no label -> null", ft("2026-01-01\n") === null);
ok("duplicate id -> null", ft("2026-01-01 a @x\n2026-01-02 b @x\n") === null);
ok("non-string -> null", ft(null) === null && ft(42) === null);
ok("empty heading -> null", ft("#\n2026-01-01 a\n") === null);
ok("label-only @id -> null", ft("2026-01-01 @x\n") === null);

/* 8. label containing @ inside is kept; only a trailing @id is stripped */
var d8 = ft("2026-01-01 mail me @ home please\n");
ok("inner @ kept", d8 && d8.nodes[0].label === "mail me @ home please");
var d9 = ft("2026-01-01 ping @team at noon @ops-1\n");
ok("trailing @id stripped", d9 && d9.nodes[0].id === "ops-1" && d9.nodes[0].label === "ping @team at noon");

/* 9. Japanese labels */
var d10 = ft("# 系譜\n2026-11-26 初版を公開 @shohan\n2026-11-28 第2版 @daini\n");
ok("japanese", d10 && d10.nodes[0].label === "初版を公開" && d10.nodes[0].group === "系譜" && d10.edges.length === 1);

/* 10. Copilot regressions: section identity is the instance, not the name */
var d11 = ft("# A\n2026-01-01 first\n# B\n# A\n2026-01-02 second\n");
ok("reopened section does not chain", d11 && d11.edges.length === 0 && d11.nodes[1].group === "A");
var d12 = ft("# A\n2026-01-01 first\n# A\n2026-01-02 second\n2026-01-03 third\n");
ok("reopened section chains within itself only", d12 && d12.edges.length === 1 && d12.edges[0].from === d12.nodes[1].id);

/* 11. Copilot regressions: calendar validation without Date quirks */
ok("year 0099 accepted", !!ft("0099-01-01 ancient\n"));
ok("leap day 2024 accepted", !!ft("2024-02-29 leap\n"));
ok("leap day 2026 refused", ft("2026-02-29 nope\n") === null);
ok("1900 not leap (century rule)", ft("1900-02-29 nope\n") === null);
ok("2000 leap (400 rule)", !!ft("2000-02-29 leap\n"));
ok("April 31 refused", ft("2026-04-31 nope\n") === null);

/* 12. URLs ride along as meta.url */
var d13 = ft("2026-01-01 plain entry\n2026-01-02 with link https://example.com/a\n2026-01-03 both @bx https://example.com/b\n");
ok("url parses", !!d13);
ok("url absent stays absent", d13 && !("meta" in d13.nodes[0]));
ok("url without id", d13 && d13.nodes[1].meta && d13.nodes[1].meta.url === "https://example.com/a" && d13.nodes[1].label === "with link");
ok("url with id", d13 && d13.nodes[2].id === "bx" && d13.nodes[2].meta.url === "https://example.com/b" && d13.nodes[2].label === "both");
ok("url is not an event", d13 && d13.events[1].text === "with link");

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
