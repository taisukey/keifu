
var PEOPLE = {"dates": ["Generation 1", "Generation 2", "Generation 3"], "nodes": [{"id": "osamu", "label": "Osamu Takahashi (mentor)", "group": "takahashi", "day": 0}, {"id": "genichiro", "label": "Genichiro Hoshino", "group": "hoshino", "day": 0}, {"id": "fumi", "label": "Fumi Hoshino", "group": "hoshino", "day": 0}, {"id": "kenta", "label": "Kenta Hoshino", "group": "hoshino", "day": 1}, {"id": "misaki", "label": "Misaki Hoshino", "group": "hoshino", "day": 1}, {"id": "yuka", "label": "Yuka Hoshino", "group": "hoshino", "day": 1}, {"id": "daisuke", "label": "Daisuke Sato", "group": "sato", "day": 1}, {"id": "aoi", "label": "Aoi Hoshino", "group": "hoshino", "day": 2}, {"id": "riku", "label": "Riku Hoshino", "group": "hoshino", "day": 2}, {"id": "sora", "label": "Sora Hoshino", "group": "hoshino", "day": 2}, {"id": "rin", "label": "Rin Sato", "group": "sato", "day": 2}], "edges": [{"from": "osamu", "to": "genichiro", "type": "derive"}, {"from": "genichiro", "to": "kenta", "type": "derive"}, {"from": "fumi", "to": "kenta", "type": "derive"}, {"from": "genichiro", "to": "misaki", "type": "derive"}, {"from": "fumi", "to": "misaki", "type": "derive"}, {"from": "kenta", "to": "aoi", "type": "derive"}, {"from": "yuka", "to": "aoi", "type": "derive"}, {"from": "kenta", "to": "riku", "type": "derive"}, {"from": "yuka", "to": "riku", "type": "derive"}, {"from": "misaki", "to": "sora", "type": "derive"}, {"from": "daisuke", "to": "rin", "type": "derive"}, {"from": "genichiro", "to": "fumi"}, {"from": "kenta", "to": "yuka"}, {"from": "kenta", "to": "daisuke"}, {"from": "aoi", "to": "rin"}]};
var LABELS = {}; PEOPLE.nodes.forEach(function(n){ LABELS[n.id] = n.label; });
var app = document.getElementById("kf-app");
var selId = null;
var h = keifu.mount(app, PEOPLE, { onSelect: function(id){ selId = id; showSel(); } });
try { h.setTone("dark"); } catch (e) {}
function showSel(){ document.getElementById("selName").textContent = selId ? LABELS[selId] : "none"; }
function softSwitch(fn){
  var svg = app.querySelector("svg");
  var clone = null;
  if (svg) {
    clone = svg.cloneNode(true);
    clone.classList.add("dissolve");
    app.appendChild(clone);
  }
  fn();
  if (selId) { try { h.select(selId); } catch (e) {} }
  if (clone) {
    requestAnimationFrame(function(){
      clone.style.transition = "opacity 450ms ease, transform 450ms ease";
      clone.style.opacity = "0";
      clone.style.transform = "scale(1.02)";
      setTimeout(function(){ clone.remove(); }, 520);
    });
  }
}
function setPressed(id){
  ["pForce","pHier","pTime"].forEach(function(b){ document.getElementById(b).setAttribute("aria-pressed", b === id ? "true" : "false"); });
}
function goPreset(name){
  if (name === "force") { setPressed("pForce"); softSwitch(function(){ h.setLayout("force"); }); }
  if (name === "hier")  { setPressed("pHier");  softSwitch(function(){ h.setLayout("hierarchy"); }); }
  if (name === "time")  { setPressed("pTime");  softSwitch(function(){ h.setLayout("timeline"); });
    setTimeout(function(){
      var btns = app.querySelectorAll("button");
      for (var i = 0; i < btns.length; i++) { if (btns[i].textContent.indexOf("▶") >= 0) { btns[i].click(); break; } }
    }, 60);
  }
}
document.getElementById("pForce").addEventListener("click", function(){ goPreset("force"); });
document.getElementById("pHier").addEventListener("click", function(){ goPreset("hier"); });
document.getElementById("pTime").addEventListener("click", function(){ goPreset("time"); });
var q = new URLSearchParams(location.search);
var preset = q.get("preset") || "force";
var sel = q.get("sel");
if (sel && LABELS[sel]) { selId = sel; try { h.select(sel); } catch (e) {} showSel(); }
if (preset === "hier") { setPressed("pHier"); h.setLayout("hierarchy"); }
if (preset === "time") { setPressed("pTime"); h.setLayout("timeline"); }

