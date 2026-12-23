try{var m=localStorage.getItem("keifu-mode");if(m!=="light"&&m!=="dark")m="system";document.documentElement.setAttribute("data-mode",m);}catch(e){document.documentElement.setAttribute("data-mode","system");}
;

var DATA = {
  nodes: [
    {id:"cherry", label:"コーヒーチェリー", kind:"root", group:"畑", meta:{amount:"実 約90g", cost:"—", time:"育つまで約9ヶ月", note:"木に成る赤い実。1杯分は、両手に山盛りくらい。"}},
    {id:"green", label:"生豆 15g", group:"豆", meta:{amount:"15g", cost:"36円", time:"乾かす 約3週間", note:"実をむいて乾かすと生豆が残る。重さは実の6分の1ほど。"}},
    {id:"roast", label:"焙煎豆 13g", group:"豆", meta:{amount:"13g（2gは水分）", cost:"36円", time:"焙煎 12分", note:"熱で水分が抜けて軽くなる。香りはここで生まれる。"}},
    {id:"ground", label:"粉 13g", group:"豆", meta:{amount:"13g", cost:"36円", time:"挽く 30秒", note:"挽いた瞬間から香りが逃げ始める。だから淹れる直前に挽く。"}},
    {id:"water", label:"湯 240g", group:"水", meta:{amount:"240g", cost:"水と光熱 6円", time:"沸かす 4分", note:"1杯の重さのほとんどは、実は水。"}},
    {id:"brew", label:"抽出", group:"一杯", meta:{amount:"粉13g ＋ 湯240g", cost:"紙フィルター 3円", time:"蒸らし30秒 ＋ 落とす2分30秒", note:"粉にお湯を注いで、落ちるのを待つ。"}},
    {id:"cup", label:"一杯 220ml", group:"一杯", meta:{amount:"220ml", cost:"合計 およそ45円", time:"摘んでから約半年", note:"カフェで頼むと約450円。差は、場所と手間と時間の値段。"}}
  ],
  edges: [
    {from:"cherry", to:"green", qty:15, label:"むいて乾かす"},
    {from:"green", to:"roast", qty:15, label:"焙煎 12分"},
    {from:"roast", to:"ground", qty:13, label:"挽く"},
    {from:"ground", to:"brew", qty:13},
    {from:"water", to:"brew", qty:240},
    {from:"brew", to:"cup", qty:220, label:"3分"}
  ]
};
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\"/g,"&quot;");}
var handle = keifu.mount(document.getElementById("app"), DATA, {
  layout: "hierarchy",
  renderDetail: function(n, d){
    var m = n.meta || {};
    return "<div class='kf-detail'><h4>" + esc(n.label) + "</h4>" +
      "<div>量：" + esc(m.amount||"") + " / " + esc(m.cost||"") + " / " + esc(m.time||"") + "</div>" +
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

