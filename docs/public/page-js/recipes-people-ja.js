
var PEOPLE = {"dates": ["第1世代", "第2世代", "第3世代"], "nodes": [{"id": "osamu", "label": "高橋修（師匠）", "group": "takahashi", "day": 0}, {"id": "genichiro", "label": "星野源一郎", "group": "hoshino", "day": 0}, {"id": "fumi", "label": "星野フミ", "group": "hoshino", "day": 0}, {"id": "kenta", "label": "星野健太", "group": "hoshino", "day": 1}, {"id": "misaki", "label": "星野美咲", "group": "hoshino", "day": 1}, {"id": "yuka", "label": "星野由香", "group": "hoshino", "day": 1}, {"id": "daisuke", "label": "佐藤大輔", "group": "sato", "day": 1}, {"id": "aoi", "label": "星野葵", "group": "hoshino", "day": 2}, {"id": "riku", "label": "星野陸", "group": "hoshino", "day": 2}, {"id": "sora", "label": "星野空", "group": "hoshino", "day": 2}, {"id": "rin", "label": "佐藤凛", "group": "sato", "day": 2}], "edges": [{"from": "osamu", "to": "genichiro", "type": "derive"}, {"from": "genichiro", "to": "kenta", "type": "derive"}, {"from": "fumi", "to": "kenta", "type": "derive"}, {"from": "genichiro", "to": "misaki", "type": "derive"}, {"from": "fumi", "to": "misaki", "type": "derive"}, {"from": "kenta", "to": "aoi", "type": "derive"}, {"from": "yuka", "to": "aoi", "type": "derive"}, {"from": "kenta", "to": "riku", "type": "derive"}, {"from": "yuka", "to": "riku", "type": "derive"}, {"from": "misaki", "to": "sora", "type": "derive"}, {"from": "daisuke", "to": "rin", "type": "derive"}, {"from": "genichiro", "to": "fumi"}, {"from": "kenta", "to": "yuka"}, {"from": "kenta", "to": "daisuke"}, {"from": "aoi", "to": "rin"}]};
var LABELS = {}; PEOPLE.nodes.forEach(function(n){ LABELS[n.id] = n.label; });
var app = document.getElementById("kf-app");
var selId = null;
var h = keifu.mount(app, PEOPLE, { onSelect: function(id){ selId = id; showSel(); } });
try { h.setTone("dark"); } catch (e) {}
function showSel(){ document.getElementById("selName").textContent = selId ? LABELS[selId] : "なし"; }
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

