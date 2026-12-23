try{var m=localStorage.getItem("keifu-mode");if(m!=="light"&&m!=="dark")m="system";document.documentElement.setAttribute("data-mode",m);}catch(e){document.documentElement.setAttribute("data-mode","system");}
;

var DATA = {
  nodes: [
    {id:"cherry", label:"Coffee cherries", kind:"root", group:"Farm", meta:{amount:"Cherries, about 90g", cost:"-", time:"About 9 months to grow", note:"The red fruit of the coffee tree. One cup's worth is two handfuls."}},
    {id:"green", label:"Green beans 15g", group:"Beans", meta:{amount:"15g", cost:"36 yen", time:"Drying, about 3 weeks", note:"Hull and dry the fruit, and the green beans remain - about a sixth of the weight."}},
    {id:"roast", label:"Roasted beans 13g", group:"Beans", meta:{amount:"13g (2g was water)", cost:"36 yen", time:"Roasting, 12 min", note:"Heat drives off water and the beans get lighter. The aroma is born here."}},
    {id:"ground", label:"Ground coffee 13g", group:"Beans", meta:{amount:"13g", cost:"36 yen", time:"Grinding, 30 sec", note:"The aroma starts escaping the moment you grind. So grind just before brewing."}},
    {id:"water", label:"Hot water 240g", group:"Water", meta:{amount:"240g", cost:"Water and heat, 6 yen", time:"Boiling, 4 min", note:"Most of a cup's weight is, in fact, water."}},
    {id:"brew", label:"Brewing", group:"Cup", meta:{amount:"Grounds 13g + water 240g", cost:"Paper filter, 3 yen", time:"Bloom 30 sec + pour 2 min 30 sec", note:"Pour the water over the grounds, and wait for it to fall."}},
    {id:"cup", label:"One cup 220ml", group:"Cup", meta:{amount:"220ml", cost:"Total, about 45 yen", time:"About 6 months from picking", note:"At a cafe the same cup is about 450 yen. The difference is the place, the work, and the time."}}
  ],
  edges: [
    {from:"cherry", to:"green", qty:15, label:"Hulled and dried"},
    {from:"green", to:"roast", qty:15, label:"Roasting, 12 min"},
    {from:"roast", to:"ground", qty:13, label:"Grinding"},
    {from:"ground", to:"brew", qty:13},
    {from:"water", to:"brew", qty:240},
    {from:"brew", to:"cup", qty:220, label:"3 min"}
  ]
};
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\"/g,"&quot;");}
var handle = keifu.mount(document.getElementById("app"), DATA, {
  layout: "hierarchy",
  renderDetail: function(n, d){
    var m = n.meta || {};
    return "<div class='kf-detail'><h4>" + esc(n.label) + "</h4>" +
      "<div>Amount: " + esc(m.amount||"") + " / " + esc(m.cost||"") + " / " + esc(m.time||"") + "</div>" +
      "<div>" + esc(m.note||"") + "</div></div>";
  }
});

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

