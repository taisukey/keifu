try{var m=localStorage.getItem("keifu-mode");if(m!=="light"&&m!=="dark")m="system";document.documentElement.setAttribute("data-mode",m);}catch(e){document.documentElement.setAttribute("data-mode","system");}
;

keifuFlow.unit = "req/s";
var DATA = { nodes: [
  {id:"support", label:"Support desk",    kind:"source"},
  {id:"portal",  label:"Internal portal", kind:"source"},
  {id:"api",     label:"Public API",      kind:"source"},
  {id:"cache",   label:"Cache",           kind:"split", meta:{color:"#2e7d6b"}},
  {id:"model",   label:"Model",           kind:"split", meta:{color:"#e8a100"}},
  {id:"ok",      label:"Answered",        kind:"sink",  meta:{color:"#2e7d6b"}},
  {id:"err",     label:"Errors",          kind:"sink",  meta:{color:"#c0392b"}}
], edges: [
  {from:"support", to:"cache", qty:30, day:0, meta:{dayLabel:"Today"}},
  {from:"support", to:"model", qty:12, day:0, meta:{dayLabel:"Today"}},
  {from:"portal", to:"cache", qty:20, day:0, meta:{dayLabel:"Today"}},
  {from:"portal", to:"model", qty:8, day:0, meta:{dayLabel:"Today"}},
  {from:"api", to:"cache", qty:10, day:0, meta:{dayLabel:"Today"}},
  {from:"api", to:"model", qty:20, day:0, meta:{dayLabel:"Today"}},
  {from:"cache", to:"ok", qty:58, day:0, meta:{dayLabel:"Today"}},
  {from:"cache", to:"err", qty:2, day:0, meta:{dayLabel:"Today"}},
  {from:"model", to:"ok", qty:34, day:0, meta:{dayLabel:"Today"}},
  {from:"model", to:"err", missing:"unknown", day:0, meta:{dayLabel:"Today"}},
  {from:"support", to:"cache", qty:18, day:1, meta:{dayLabel:"This week (average)"}},
  {from:"support", to:"model", qty:17, day:1, meta:{dayLabel:"This week (average)"}},
  {from:"portal", to:"cache", qty:33, day:1, meta:{dayLabel:"This week (average)"}},
  {from:"portal", to:"model", qty:7, day:1, meta:{dayLabel:"This week (average)"}},
  {from:"api", to:"cache", qty:15, day:1, meta:{dayLabel:"This week (average)"}},
  {from:"api", to:"model", qty:10, day:1, meta:{dayLabel:"This week (average)"}},
  {from:"cache", to:"ok", qty:63, day:1, meta:{dayLabel:"This week (average)"}},
  {from:"cache", to:"err", qty:3, day:1, meta:{dayLabel:"This week (average)"}},
  {from:"model", to:"ok", qty:28, day:1, meta:{dayLabel:"This week (average)"}},
  {from:"model", to:"err", missing:"unknown", day:1, meta:{dayLabel:"This week (average)"}}
] };
keifu.mount(document.getElementById("app"), DATA, { view: "flow" });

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

