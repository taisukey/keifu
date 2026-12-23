try{var m=localStorage.getItem("keifu-mode");if(m!=="light"&&m!=="dark")m="system";document.documentElement.setAttribute("data-mode",m);}catch(e){document.documentElement.setAttribute("data-mode","system");}
;

var logEl = document.getElementById("log");
function log(m) { logEl.textContent = "events: " + m; }
var BOM_DATA = {
  nodes: [
    {id:"proj", label:"Project", kind:"root", group:"bom", day:0, meta:{role:"Project root"}},
    {id:"eng", label:"ENG-000", kind:"assembly", group:"bom", day:0, meta:{role:"Engine assembly"}},
    {id:"pst", label:"PST-201", kind:"part", group:"bom", day:1, meta:{role:"Piston"}},
    {id:"crank", label:"CRK-100", kind:"assembly", group:"bom", day:1, meta:{role:"Crankshaft assembly"}},
    {id:"clip", label:"Circlip", kind:"part", group:"bom", day:2, meta:{role:"Shared fastener"}}
  ],
  edges: [
    {from:"proj", to:"eng", qty:1, day:0},
    {from:"eng", to:"pst", qty:1, day:1},
    {from:"eng", to:"crank", qty:1, day:1},
    {from:"pst", to:"clip", qty:2, day:2},
    {from:"crank", to:"clip", qty:2, day:2}
  ],
  dates: ["2026-01-01","2026-01-02","2026-01-03"],
  events: [
    {day:0, text:"Design — the overall structure is defined"},
    {day:1, text:"Prototype — components are added and revised"},
    {day:2, text:"Verification — quantities are checked and adopted"}
  ]
};
/* Share-by-link: the viewer data can travel in the URL fragment (#d=...,
   base64url-encoded UTF-8 JSON). The fragment is never sent to a server,
   so a link reproduces the view with no backend. Decode failures and
   malformed payloads fall back to the built-in sample. */
function keifuHashEncode(obj) {
  var bytes = new TextEncoder().encode(JSON.stringify(obj));
  var bin = "";
  bytes.forEach(function (b) { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function keifuHashDecode() {
  var m = /#d=([A-Za-z0-9\-_]+)/.exec(location.hash || "");
  if (!m) return null;
  try {
    var bin = atob(m[1].replace(/-/g, "+").replace(/_/g, "/"));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || !Array.isArray(obj.nodes) || !Array.isArray(obj.edges)) return null;
    return obj;
  } catch (e) { return null; }
}
var ACTIVE_DATA = keifuHashDecode() || BOM_DATA;
var bom = keifu.mount(document.getElementById("bom"), ACTIVE_DATA, {
  onSelect: function (id) { log("onSelect " + id); },
  onHover: function (id) { if (id) log("onHover " + id); },
  onDragEnd: function (id) { log("onDragEnd " + id); },
  onViewChange: function (v) { log("onViewChange " + v); },
  onDayChange: function (d) { log("onDayChange day=" + d); }
});
document.getElementById("bFocus").onclick = function () { bom.focus("clip"); };
document.getElementById("bFit").onclick = function () { bom.fit(); };
document.getElementById("bFilter").onclick = function () { bom.filter(function (n) { return n.kind === "part" || n.kind === "root"; }); };
document.getElementById("bUnfilter").onclick = function () { bom.filter(null); };
document.getElementById("bCollapse").onclick = function () { bom.collapse("eng"); };
document.getElementById("bExpand").onclick = function () { bom.expand("eng"); };
document.getElementById("bSvg").onclick = function () {
  var s = bom.exportSVG();
  if (!s) return;
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([s], { type: "image/svg+xml" }));
  a.download = "keifu-bom.svg";
  a.click();
  URL.revokeObjectURL(a.href);
};
document.getElementById("bDot").onclick = function () {
  var pre = document.getElementById("dotOut");
  pre.textContent = bom.exportDOT();
  pre.style.display = "block";
};
document.getElementById("bShare").onclick = function () {
  var url = location.origin + location.pathname + "#d=" + keifuHashEncode(ACTIVE_DATA);
  history.replaceState(null, "", url);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(
      function () { log("share link copied to clipboard"); },
      function () { log("share link is in the address bar"); });
  } else {
    log("share link is in the address bar");
  }
};
if (location.hash.indexOf("#d=") === 0) log("showing data from the share link");
keifu.mount(document.getElementById("lin"), {
  nodes: [
    {id:"v1", label:"Draft A", kind:"design", group:"design", day:0},
    {id:"v2", label:"Draft B", kind:"design", group:"design", day:1},
    {id:"old", label:"Draft A'", kind:"design", group:"design", day:1, superseded:true},
    {id:"fin", label:"Final", kind:"design", group:"design", day:2}
  ],
  edges: [
    {from:"v1", to:"v2", type:"derive", day:1},
    {from:"v1", to:"old", type:"derive", day:1},
    {from:"v2", to:"fin", type:"derive", day:2}
  ],
  dates: ["2026-02-01","2026-02-02","2026-02-03"],
  events: [
    {day:0, text:"First draft"},
    {day:1, text:"Diverged into two drafts"},
    {day:2, text:"Converged on the final"}
  ]
}, {});

;

var custom = keifu.mount(document.getElementById("custom"), {
  nodes: [
    {id:"proj", label:"Project", kind:"root", group:"bom", day:0, meta:{role:"Project root", url:"https://github.com/taisukey/keifu"}},
    {id:"eng", label:"ENG-000", kind:"assembly", group:"bom", day:0, meta:{role:"Engine assembly"}},
    {id:"pst", label:"PST-201", kind:"part", group:"bom", day:1, meta:{role:"Piston"}},
    {id:"clip", label:"Circlip", kind:"part", group:"bom", day:2, meta:{role:"Shared fastener", url:"https://www.npmjs.com/package/@taisukey/keifu"}}
  ],
  edges: [
    {from:"proj", to:"eng", qty:1, day:0},
    {from:"eng", to:"pst", qty:1, day:1},
    {from:"pst", to:"clip", qty:2, day:2}
  ]
}, {
  renderNode: function (n, h) {
    var g = document.createElementNS(h.svgNS, "g");
    var img = document.createElementNS(h.svgNS, "image");
    var uri = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10" fill="' + h.color + '"/><text x="12" y="16" font-size="11" text-anchor="middle" fill="#fff" font-family="monospace">' + n.label.charAt(0) + "</text></svg>");
    img.setAttribute("href", uri);
    img.setAttribute("x", -12); img.setAttribute("y", -12);
    img.setAttribute("width", 24); img.setAttribute("height", 24);
    g.appendChild(img);
    var t = document.createElementNS(h.svgNS, "text");
    t.textContent = n.label;
    t.setAttribute("y", 26); t.setAttribute("text-anchor", "middle"); t.setAttribute("font-size", "11");
    g.appendChild(t);
    return g;
  },
  renderDetail: function (n, d) {
    var html = "<div class='kf-detail'><h4>" + n.label + " (custom detail)</h4><div>" +
      d.children.length + " children / " + d.parents.length + " parents — rendered by renderDetail</div>";
    if (n.meta && n.meta.url) {
      var u = String(n.meta.url).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
      html += "<div><a href=\"" + u + "\" target=\"_blank\" rel=\"noopener\">open link ↗</a></div>";
    }
    return html + "</div>";
  }
});
document.getElementById("bToneStd").onclick = function () { custom.setTone("std"); };
document.getElementById("bToneDark").onclick = function () { custom.setTone("dark"); };
document.getElementById("bToneMono").onclick = function () { custom.setTone("mono"); };
document.getElementById("bThemeBlueprint").onclick = function () {
  custom.setTheme({
    vars: {"--kf-bg":"#16324f","--kf-fg":"#e8f1f8","--kf-muted":"#9db8cc","--kf-border":"#7fb2d955","--kf-edge":"#7fb2d9","--kf-accent":"#ffd23f","--kf-on-accent":"#16324f"},
    colors: {bom:"#ffd23f"}
  });
};
document.getElementById("bThemePaper").onclick = function () {
  custom.setTheme({
    vars: {"--kf-bg":"#f6f1e7","--kf-fg":"#2b2620","--kf-muted":"#8a7f6d","--kf-border":"#8a7f6d66","--kf-edge":"#8a7f6d","--kf-accent":"#c73e1d","--kf-on-accent":"#fff8ec"},
    colors: {bom:"#c73e1d"}
  });
};
document.getElementById("bThemeOff").onclick = function () { custom.setTheme(null); };

;

var mmHandle = null;
function renderMm() {
  var data = keifu.fromMermaid(document.getElementById("mmText").value);
  var msg = document.getElementById("mmMsg");
  if (!data) { msg.textContent = "no flowchart header found"; return; }
  if (mmHandle) mmHandle.destroy();
  mmHandle = keifu.mount(document.getElementById("mm"), data, {});
  msg.textContent = data.nodes.length + " nodes, " + data.edges.length + " edges";
}
document.getElementById("bMm").onclick = renderMm;
renderMm();

;

var dotHandle = null;
function renderDot() {
  var data = keifu.fromDOT(document.getElementById("dotText").value);
  var msg = document.getElementById("dotMsg");
  if (!data) { msg.textContent = "no digraph header found (or outside the supported subset)"; return; }
  if (dotHandle) dotHandle.destroy();
  dotHandle = keifu.mount(document.getElementById("dot"), data, {});
  msg.textContent = data.nodes.length + " nodes, " + data.edges.length + " edges";
}
document.getElementById("bDotIn").onclick = renderDot;
renderDot();

;

var tlHandle = null;
function renderTl() {
  var data = keifu.fromTimeline(document.getElementById("tlText").value);
  var msg = document.getElementById("tlMsg");
  if (!data) { msg.textContent = "no dated entries found (or outside the supported subset)"; return; }
  if (tlHandle) tlHandle.destroy();
  tlHandle = keifu.mount(document.getElementById("tl"), data, {});
  msg.textContent = data.nodes.length + " nodes, " + data.edges.length + " edges, " + data.dates.length + " days";
}
document.getElementById("bTl").onclick = renderTl;
renderTl();

;

var driveHandle = keifu.mount(document.getElementById("drive"), {
  dates: ["2026-01-05", "2026-02-10", "2026-03-20"],
  nodes: [
    { id: "k", label: "Kickoff", day: 0 },
    { id: "d1", label: "Design draft", day: 0 },
    { id: "p", label: "Prototype", day: 1 },
    { id: "t", label: "Track test", day: 2 },
    { id: "r", label: "Release", day: 2 }
  ],
  edges: [ { from: "k", to: "d1" }, { from: "d1", to: "p" }, { from: "p", to: "t" }, { from: "t", to: "r" } ],
  events: [ { day: 0, text: "Kickoff" }, { day: 1, text: "Prototype" }, { day: 2, text: "Release" } ]
}, { onDayChange: function (d) { document.getElementById("dayMsg").textContent = "onDayChange: day " + d; } });
document.getElementById("bDay0").onclick = function () { driveHandle.setDay(0); };
document.getElementById("bDay1").onclick = function () { driveHandle.setDay(1); };
document.getElementById("bDay2").onclick = function () { driveHandle.setDay(2); };
document.getElementById("bDayL").onclick = function () { driveHandle.setDay(null); };
document.getElementById("bPlay").onclick = function () { driveHandle.play(); };
document.getElementById("bPause").onclick = function () { driveHandle.pause(); };

;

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

(function () {
  var lock = document.querySelector(".lockup");
  if (!lock) return;
  var t = lock.querySelector(".typed");
  if (!t) return;
  var MSG = " makes small things better.", timer = null;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function type() {
    var i = 0; clearInterval(timer);
    if (reduced) { t.textContent = MSG; return; }
    timer = setInterval(function () { i++; t.textContent = MSG.slice(0, i); if (i >= MSG.length) clearInterval(timer); }, 55);
  }
  function erase() {
    var i = t.textContent.length; clearInterval(timer);
    if (reduced) { t.textContent = ""; return; }
    timer = setInterval(function () { i--; t.textContent = MSG.slice(0, Math.max(i, 0)); if (i <= 0) { clearInterval(timer); t.textContent = ""; } }, 14);
  }
  lock.addEventListener("mouseenter", type);
  lock.addEventListener("mouseleave", erase);
})();

