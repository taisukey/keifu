try{var m=localStorage.getItem("keifu-mode");if(m!=="light"&&m!=="dark")m="system";document.documentElement.setAttribute("data-mode",m);}catch(e){document.documentElement.setAttribute("data-mode","system");}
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


;

keifu.mount(document.getElementById("topfig"), { nodes: [
  { id: "eng", label: "Engine ASSY", kind: "assembly", day: 0 },
  { id: "cyl", label: "Cylinder", kind: "part", day: 0 },
  { id: "head", label: "Head", kind: "part", day: 0 },
  { id: "pst", label: "Piston \u03c652", kind: "part", day: 0, superseded: true },
  { id: "pst2", label: "Piston \u03c652.5", kind: "part", day: 1 },
  { id: "rng", label: "Ring set", kind: "part", day: 0 },
  { id: "pin", label: "Lightweight pin", kind: "part", day: 1 },
  { id: "crk", label: "Crankshaft", kind: "part", day: 2 }
], edges: [
  { from: "eng", to: "cyl", qty: 1, day: 0 },
  { from: "eng", to: "head", qty: 1, day: 0 },
  { from: "eng", to: "pst", qty: 1, day: 0 },
  { from: "eng", to: "pst2", qty: 1, day: 1 },
  { from: "eng", to: "crk", qty: 1, day: 2 },
  { from: "pst", to: "rng", qty: 1, day: 0 },
  { from: "pst2", to: "rng", qty: 1, day: 1 },
  { from: "pst2", to: "pin", qty: 2, day: 1 },
  { from: "pst", to: "pst2", type: "derive", day: 1 }
], dates: ["2026-01-01", "2026-02-01", "2026-03-01"],
  events: [{ day: 1, text: "Piston revised to \u03c652.5" }] }, { layout: "hierarchy" });

