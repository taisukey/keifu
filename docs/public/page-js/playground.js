(function () {
  var KEY = "keifu-mode", ORDER = ["system", "light", "dark"];
  var btn = document.getElementById("modeBtn");
  if (!btn) return;
  function apply(m) {
    document.documentElement.setAttribute("data-mode", m);
    btn.textContent = "mode: " + m;
  }
  var cur = "system";
  try { cur = localStorage.getItem(KEY) || "system"; } catch (e) {}
  if (ORDER.indexOf(cur) < 0) cur = "system";
  apply(cur);
  btn.addEventListener("click", function () {
    cur = ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length];
    try { localStorage.setItem(KEY, cur); } catch (e) {}
    apply(cur);
  });
})();
;
var PRESETS = {
  parts: JSON.stringify({
    dates: ["Design", "Prototype", "Verify"],
    nodes: [
      { id: "lamp", label: "Desk lamp", kind: "root", group: "product", day: 0 },
      { id: "arm", label: "ARM-100 arm", group: "frame", day: 0 },
      { id: "base", label: "BAS-200 base", group: "frame", day: 0 },
      { id: "led", label: "LED-310 module", group: "electric", day: 1 },
      { id: "sw", label: "SW-050 switch", group: "electric", day: 1 },
      { id: "scr", label: "SCR-M3 screw", group: "fastener", day: 2 }
    ],
    edges: [
      { from: "lamp", to: "arm" }, { from: "lamp", to: "base" },
      { from: "arm", to: "led" }, { from: "base", to: "sw" },
      { from: "arm", to: "scr", qty: 4 }, { from: "base", to: "scr", qty: 2 }
    ]
  }, null, 2),
  family: "flowchart TD\n  subgraph hoshino\n    GEN[Genichiro Hoshino] -.-> KEN[Kenta Hoshino]\n    GEN -.-> MIS[Misaki Hoshino]\n    KEN -.-> AOI[Aoi Hoshino]\n    KEN -.-> RIK[Riku Hoshino]\n    MIS -.-> SOR[Sora Hoshino]\n  end",
  versions: "# keifu releases\n2026-11-26 v0.5.0 first npm release @v050\n2026-11-27 v0.7.0 Mermaid import @v070\n2026-11-28 v0.9.0 DOT import @v090\n2026-11-28 v0.10.0 timeline import @v0100\n2026-12-01 v0.12.0 search and setDay @v0120\n2026-12-01 v0.14.0 depth selector @v0140",
  story: JSON.stringify({
    dates: ["Initial", "Revision 1", "Revision 2"],
    nodes: [
      { id: "eng", label: "Engine assembly", group: "assembly", day: 0, kind: "root" },
      { id: "cyl", label: "Cylinder", group: "top end", day: 0 },
      { id: "head", label: "Head", group: "top end", day: 0 },
      { id: "crk", label: "Crankshaft", group: "rotating", day: 0 },
      { id: "pst", label: "Piston φ52", group: "rotating", day: 0, superseded: true, meta: { out: 1 } },
      { id: "pst2", label: "Piston φ52.5", group: "rotating", day: 1 },
      { id: "rng", label: "Ring set", group: "rotating", day: 0 },
      { id: "pin", label: "Piston pin", group: "rotating", day: 0, superseded: true, meta: { out: 2 } },
      { id: "pin2", label: "Lightweight pin", group: "rotating", day: 2 },
      { id: "cir", label: "Circlip", group: "rotating", day: 0 },
      { id: "rod", label: "Connecting rod", group: "rotating", day: 1 },
      { id: "gsk", label: "Gasket", group: "sealing", day: 0, superseded: true, meta: { out: 1 } },
      { id: "osl", label: "Oil seal", group: "sealing", day: 0, superseded: true }
    ],
    edges: [
      { from: "eng", to: "cyl", qty: 1, day: 0 },
      { from: "eng", to: "head", qty: 1, day: 0 },
      { from: "eng", to: "crk", qty: 1, day: 0 },
      { from: "eng", to: "gsk", qty: 1, day: 0 },
      { from: "eng", to: "osl", qty: 2, day: 0 },
      { from: "cyl", to: "pst", qty: 1, day: 0 },
      { from: "cyl", to: "pst2", qty: 1, day: 1 },
      { from: "pst", to: "pst2", type: "derive", day: 1 },
      { from: "pst", to: "rng", qty: 1, day: 0 },
      { from: "pst2", to: "rng", qty: 1, day: 1 },
      { from: "pst", to: "pin", qty: 1, day: 0 },
      { from: "pst2", to: "pin", qty: 1, day: 1 },
      { from: "pst2", to: "pin2", qty: 1, day: 2 },
      { from: "pin", to: "pin2", type: "derive", day: 2 },
      { from: "pin", to: "cir", qty: 2, day: 0 },
      { from: "pin2", to: "cir", qty: 2, day: 2 },
      { from: "crk", to: "rod", qty: 1, day: 1 },
      { from: "rod", to: "pin", qty: 1, day: 1 }
    ]
  }, null, 2),
  engbom: JSON.stringify({
    nodes: [
      { id: "proj", label: "Project", kind: "root", group: "bom", day: 0, meta: { role: "Project root" } },
      { id: "eng", label: "ENG-000", kind: "assembly", group: "bom", day: 0, meta: { role: "Engine assembly" } },
      { id: "pst", label: "PST-201", kind: "part", group: "bom", day: 1, meta: { role: "Piston" } },
      { id: "crank", label: "CRK-100", kind: "assembly", group: "bom", day: 1, meta: { role: "Crankshaft assembly" } },
      { id: "clip", label: "Circlip", kind: "part", group: "bom", day: 2, meta: { role: "Shared fastener" } }
    ],
    edges: [
      { from: "proj", to: "eng", qty: 1, day: 0 },
      { from: "eng", to: "pst", qty: 1, day: 1 },
      { from: "eng", to: "crank", qty: 1, day: 1 },
      { from: "pst", to: "clip", qty: 2, day: 2 },
      { from: "crank", to: "clip", qty: 2, day: 2 }
    ],
    dates: ["2026-01-01", "2026-01-02", "2026-01-03"],
    events: [
      { day: 0, text: "Design \u2014 the overall structure is defined" },
      { day: 1, text: "Prototype \u2014 components are added and revised" },
      { day: 2, text: "Verification \u2014 quantities are checked and adopted" }
    ]
  }, null, 2),
  lineage: JSON.stringify({
    nodes: [
      { id: "v1", label: "Draft A", kind: "design", group: "design", day: 0 },
      { id: "v2", label: "Draft B", kind: "design", group: "design", day: 1 },
      { id: "old", label: "Draft A'", kind: "design", group: "design", day: 1, superseded: true },
      { id: "fin", label: "Final", kind: "design", group: "design", day: 2 }
    ],
    edges: [
      { from: "v1", to: "v2", type: "derive", day: 1 },
      { from: "v1", to: "old", type: "derive", day: 1 },
      { from: "v2", to: "fin", type: "derive", day: 2 }
    ],
    dates: ["2026-02-01", "2026-02-02", "2026-02-03"],
    events: [
      { day: 0, text: "First draft" },
      { day: 1, text: "Diverged into two drafts" },
      { day: 2, text: "Converged on the final" }
    ]
  }, null, 2),
  blank: "# my lineage\n2026-01-01 first step @a\n2026-02-01 second step @b"
};
var NAMES = { json: "JSON", mermaid: "Mermaid", dot: "DOT", timeline: "timeline text", csv: "CSV" };
var handle = null, current = null, timer = null;
var srcEl = document.getElementById("src"), msgEl = document.getElementById("msg"),
    outEl = document.getElementById("out"), outMsg = document.getElementById("outMsg");

function detect(text) {
  var t = text.replace(/^\s+/, "");
  var firstLine = t.split("\n")[0].toLowerCase();
  if (firstLine.indexOf(",") >= 0 && /(^|,\s*)from\s*,\s*to\s*(,|$)/.test(firstLine)) return "csv";
  if (t.charAt(0) === "{") return "json";
  if (/^(strict\s+)?(di)?graph\b/.test(t) && t.indexOf("->") >= 0) return "dot";
  if (/^(flowchart|graph)\b/.test(t) || t.indexOf("-->") >= 0) return "mermaid";
  return "timeline";
}
function parseCSV(text) {
  var lines = text.replace(/\r\n?/g, "\n").split("\n").filter(function (l) { return l.replace(/\s/g, "") !== ""; });
  if (lines.length < 2) return null;
  function splitLine(l) {
    var out = [], cur = "", q = false;
    for (var i = 0; i < l.length; i++) {
      var c = l.charAt(i);
      if (q) {
        if (c === '"') { if (l.charAt(i + 1) === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ",") { out.push(cur.replace(/^\s+|\s+$/g, "")); cur = ""; }
      else cur += c;
    }
    out.push(cur.replace(/^\s+|\s+$/g, ""));
    return out;
  }
  var head = splitLine(lines[0]).map(function (h) { return h.toLowerCase(); });
  var fi = head.indexOf("from"), ti = head.indexOf("to");
  if (fi < 0 || ti < 0) return null;
  var li = head.indexOf("label"), qi = head.indexOf("qty"), yi = head.indexOf("type");
  var nodes = {}, list = [], edges = [];
  function node(id) {
    if (!nodes[id]) { nodes[id] = { id: id, label: id }; list.push(nodes[id]); }
    return nodes[id];
  }
  for (var r = 1; r < lines.length; r++) {
    var cols = splitLine(lines[r]);
    var a = cols[fi], b = cols[ti];
    if (!a || !b) continue;
    node(a); node(b);
    var e = { from: a, to: b };
    if (li >= 0 && cols[li]) e.label = cols[li];
    if (qi >= 0 && cols[qi] && !isNaN(Number(cols[qi]))) e.qty = Number(cols[qi]);
    if (yi >= 0 && cols[yi]) e.type = cols[yi];
    edges.push(e);
  }
  return list.length ? { nodes: list, edges: edges } : null;
}
function parseAs(kind, text) {
  if (kind === "json") {
    try {
      var d = JSON.parse(text);
      return (d && Array.isArray(d.nodes) && Array.isArray(d.edges)) ? d : null;
    } catch (e) { return null; }
  }
  if (kind === "csv") return parseCSV(text);
  if (kind === "mermaid") return keifu.fromMermaid(text);
  if (kind === "dot") return keifu.fromDOT(text);
  return keifu.fromTimeline(text);
}
var kindHint = null;
function render() {
  var kind = kindHint || detect(srcEl.value);
  kindHint = null;
  var data = parseAs(kind, srcEl.value);
  if (!data) {
    msgEl.textContent = "could not read that as " + NAMES[kind] + " \u2014 the last good picture stays. Notation rules: the guide.";
    updateTake(true);
    return;
  }
  current = data;
  document.getElementById("dataOut").textContent = JSON.stringify(data, null, 2);
  if (handle) handle.destroy();
  handle = keifu.mount(document.getElementById("view"), data, {});
  setupDiff(data);
  msgEl.textContent = "read as " + NAMES[kind] + ": " + data.nodes.length + " nodes, " + data.edges.length + " edges. The graph below is live \u2014 drag, zoom, switch views.";
  updateTake(false);
}
srcEl.addEventListener("input", function () {
  presetName = null;
  if (timer) clearTimeout(timer);
  timer = setTimeout(render, 250);
});
var presetName = null;
var PRESET_NAMES = { parts: "Parts list (JSON)", family: "Family tree (Mermaid)", versions: "Version lineage (timeline)", story: "Revision story (JSON)", engbom: "Engine BOM (JSON)", lineage: "Draft lineage (JSON)", blank: "Blank start" };
function dayLabel(d) { return (current && current.dates && current.dates[d]) ? current.dates[d] : String(d); }
function updateTake(failed) {
  var nameEl = document.getElementById("takeName"), restEl = document.getElementById("takeRest");
  if (!current) { nameEl.textContent = ""; restEl.textContent = ""; return; }
  nameEl.textContent = "Current data: " + (presetName || "Custom text");
  var rest = " — " + current.nodes.length + " nodes · " + current.edges.length + " edges";
  if (failed) rest += " (the text could not be read, so exports still use this data)";
  else if (diffWin && handle) {
    var s = handle.diffSummary();
    rest += " · compare window: " + dayLabel(diffWin[0]) + " → " + dayLabel(diffWin[1]) + " (" + "new " + s["new"] + " · " + "replaced " + s.rep + " · " + "gone " + s.gone + " · " + "unknown " + s.unknown + " · " + "unchanged " + s.same + ")";
  }
  restEl.textContent = rest;
}
function loadPreset(name) {
  presetName = PRESET_NAMES[name] || null;
  if (name === "story") pendingDiff = true;
  srcEl.value = PRESETS[name];
  outEl.textContent = ""; outMsg.textContent = "";
  render();
}
document.getElementById("presetParts").onclick = function () { loadPreset("parts"); };
document.getElementById("presetFamily").onclick = function () { loadPreset("family"); };
document.getElementById("presetVersions").onclick = function () { loadPreset("versions"); };
document.getElementById("presetStory").onclick = function () { loadPreset("story"); };
document.getElementById("presetEngBom").onclick = function () { loadPreset("engbom"); };
document.getElementById("presetLineage").onclick = function () { loadPreset("lineage"); };
document.getElementById("presetBlank").onclick = function () { loadPreset("blank"); };

var diffWin = null, pendingDiff = false;
var diffRow = document.getElementById("diffRow"), diffFromEl = document.getElementById("diffFrom"),
    diffToEl = document.getElementById("diffTo"), diffBtn = document.getElementById("diffBtn"),
    diffMsg = document.getElementById("diffMsg");
function dayList(data) {
  var seen = {}, out = [];
  data.nodes.forEach(function (n) { if (typeof n.day === "number" && !seen[n.day]) { seen[n.day] = 1; out.push(n.day); } });
  return out.sort(function (a, b) { return a - b; });
}
function fillDays(sel, data, days, val) {
  sel.innerHTML = "";
  days.forEach(function (d) {
    var o = document.createElement("option");
    o.value = String(d);
    o.textContent = (data.dates && data.dates[d]) ? d + " (" + data.dates[d] + ")" : String(d);
    sel.appendChild(o);
  });
  sel.value = String(val);
}
function applyDiff() {
  if (!handle) return;
  var from = Number(diffFromEl.value), to = Number(diffToEl.value);
  diffWin = [from, to];
  handle.setDay(to);
  handle.setDiff(from, to);
  diffBtn.setAttribute("aria-pressed", "true");
  var s = handle.diffSummary();
  diffMsg.textContent = "new " + s["new"] + " \u00b7 replaced " + s.rep + " \u00b7 gone " + s.gone + " \u00b7 unknown " + s.unknown + " \u00b7 unchanged " + s.same;
  updateTake(false);
}
function clearDiff() {
  diffWin = null;
  if (handle) { handle.setDiff(null); handle.setDay(null); }
  diffBtn.setAttribute("aria-pressed", "false");
  diffMsg.textContent = "";
  updateTake(false);
}
function setupDiff(data) {
  var days = dayList(data);
  if (days.length < 2) { diffRow.hidden = true; diffWin = null; diffMsg.textContent = ""; return; }
  diffRow.hidden = false;
  var keep = (diffWin && days.indexOf(diffWin[0]) >= 0 && days.indexOf(diffWin[1]) >= 0) ? diffWin : null;
  fillDays(diffFromEl, data, days, keep ? keep[0] : days[0]);
  fillDays(diffToEl, data, days, keep ? keep[1] : days[days.length - 1]);
  if (pendingDiff) {
    pendingDiff = false;
    diffFromEl.value = String(days[0]);
    diffToEl.value = String(days[days.length - 1]);
    applyDiff();
  } else if (keep) applyDiff();
  else { diffWin = null; diffBtn.setAttribute("aria-pressed", "false"); diffMsg.textContent = ""; }
}
diffBtn.onclick = function () { if (diffWin) clearDiff(); else applyDiff(); };
diffFromEl.onchange = function () { if (diffWin) applyDiff(); };
diffToEl.onchange = function () { if (diffWin) applyDiff(); };

function b64urlEncode(text) {
  var bytes = new TextEncoder().encode(text);
  var bin = ""; bytes.forEach(function (b) { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(s) {
  var bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function loadFile(file) {
  var ext = (file.name.split(".").pop() || "").toLowerCase();
  var hint = { json: "json", csv: "csv", dot: "dot", gv: "dot", mmd: "mermaid" }[ext] || null;
  file.text().then(function (text) {
    srcEl.value = text;
    kindHint = hint;
    presetName = null;
    render();
    outMsg.textContent = "loaded " + file.name + " — read locally, nothing uploaded.";
  }, function () { outMsg.textContent = "that file could not be read."; });
}
document.getElementById("fileBtn").onclick = function () { document.getElementById("fileIn").click(); };
document.getElementById("fileIn").addEventListener("change", function (ev) {
  if (ev.target.files && ev.target.files[0]) loadFile(ev.target.files[0]);
  ev.target.value = "";
});
window.addEventListener("dragover", function (ev) { ev.preventDefault(); document.body.classList.add("dragover"); });
window.addEventListener("dragleave", function (ev) { if (!ev.relatedTarget) document.body.classList.remove("dragover"); });
window.addEventListener("drop", function (ev) {
  ev.preventDefault();
  document.body.classList.remove("dragover");
  if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]) loadFile(ev.dataTransfer.files[0]);
});

document.getElementById("shareBtn").onclick = function () {
  var frag = "#t=" + b64urlEncode(srcEl.value);
  history.replaceState(null, "", frag);
  var url = location.origin + location.pathname + frag;
  if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { outMsg.textContent = "share link copied \u2014 it carries your text in its #t= part, ready for the next person to edit."; }, function () { outMsg.textContent = "share link is in the address bar."; });
  else outMsg.textContent = "share link is in the address bar.";
};
document.getElementById("embedBtn").onclick = function () {
  if (!current) { outMsg.textContent = "nothing to embed yet \u2014 the text does not parse."; return; }
  outEl.hidden = false;
  outEl.textContent = '<script src="https://cdn.jsdelivr.net/npm/@taisukey/keifu@0.20/keifu.js"><\/script>\n'
    + '<div id="keifu-app"></div>\n'
    + '<script>\n  keifu.mount(document.getElementById("keifu-app"), '
    + JSON.stringify(current) + (diffWin ? ", " + JSON.stringify({ diff: diffWin }) : "") + ');\n<\/script>';
  outMsg.textContent = "a complete embed: one script tag, one mount call, your data inlined. Paste it into any page.";
};
document.getElementById("copyOut").onclick = function () {
  var t = outEl.textContent;
  if (!t) { outMsg.textContent = "nothing to copy yet \u2014 press embed code first."; return; }
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { outMsg.textContent = "copied."; }, function () { outMsg.textContent = "copy failed \u2014 select the text above and copy it by hand."; });
};

document.getElementById("codepenBtn").onclick = function () {
  if (!current) { outMsg.textContent = "nothing to open yet — the text did not parse."; return; }
  var pen = {
    title: "keifu — lineage graph",
    html: '<div id="app"></div>',
    js: 'keifu.mount(document.getElementById("app"), ' + JSON.stringify(current, null, 2) + (diffWin ? ", " + JSON.stringify({ diff: diffWin }) : "") + ');',
    js_external: "https://cdn.jsdelivr.net/npm/@taisukey/keifu@0.20/keifu.js",
    editors: "001",
    layout: "left"
  };
  var form = document.createElement("form");
  form.method = "POST";
  form.action = "https://codepen.io/pen/define";
  form.target = "_blank";
  var input = document.createElement("input");
  input.type = "hidden";
  input.name = "data";
  input.value = JSON.stringify(pen);
  form.appendChild(input);
  document.body.appendChild(form);
  form.submit();
  form.remove();
  outMsg.textContent = "opening CodePen with the current graph — no account needed; the pen is created in your own session.";
};

var startText = null;
var mt = location.hash.match(/#t=([A-Za-z0-9\-_]+)/);
if (mt) { try { startText = b64urlDecode(mt[1]); } catch (e) { startText = null; } }
if (startText === null) {
  var md = location.hash.match(/#d=([A-Za-z0-9\-_]+)/);
  if (md) {
    try {
      var d = JSON.parse(b64urlDecode(md[1]));
      if (d && Array.isArray(d.nodes)) startText = JSON.stringify(d, null, 2);
    } catch (e) { startText = null; }
  }
}
srcEl.value = startText !== null ? startText : PRESETS.parts;
presetName = startText !== null ? null : PRESET_NAMES.parts;
render();
