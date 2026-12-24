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

function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
function fmtNum(n) { return Number(n).toLocaleString("en-US"); }
function fmtQty(unitId, qty) {
  if (unitId === "yen") return "¥" + fmtNum(qty);
  if (unitId === "gram") return fmtNum(qty) + "g";
  return "×" + fmtNum(qty);
}
function fmtTotalPart(unitId, sum) {
  if (unitId === "yen") return "¥" + fmtNum(sum);
  if (unitId === "gram") return fmtNum(sum) + "g";
  return fmtNum(sum) + " pieces";
}

// Display labels for the English page. The numbers, edges and gaps all
// come from the same canonical JSON files the Japanese page reads;
// only the words are translated, keyed by node id.
var LABELS = {
  camera: { kit: "Camera kit", body: "Camera body", lens1: "Standard zoom lens", lens2: "35mm prime lens", lens3: "Telephoto lens (used)", strap: "Strap", bag: "Camera bag", card: "Memory card", batt: "Spare battery", yen: "yen" },
  coffee: { cup: "One cup of coffee", beans: "Coffee beans 15g", water: "Water", milk: "Milk", sugar: "Sugar", elec: "Electricity", yen: "yen" },
  curry: { curry: "Tonight's curry", onion: "Onion", carrot: "Carrot", potato: "Potato", pork: "Pork", roux: "Curry roux", rice: "Rice", salt: "Salt", gram: "grams", piece: "pieces" },
  pump: { pump: "Small pump", case: "Case", cover: "Cover", shaft: "Shaft", seal: "Sealant", motor: "Motor", screw: "Set screw", piece: "pieces" }
};

var SAMPLES = [
  { key: "camera", file: "samples-data/camera.json" },
  { key: "coffee", file: "samples-data/coffee.json" },
  { key: "curry", file: "samples-data/recipe.json" },
  { key: "pump", file: "samples-data/keifu.json" }
];

function unitEdgesFrom(data, fromId) {
  return data.edges.filter(function (e) { return e.from === fromId; });
}

function renderSample(cfg, data) {
  var labels = LABELS[cfg.key] || {};
  var disp = JSON.parse(JSON.stringify(data));
  disp.nodes.forEach(function (n) { if (labels[n.id]) n.label = labels[n.id]; });
  data = disp;
  var byId = {};
  data.nodes.forEach(function (n) { byId[n.id] = n; });
  var root = data.nodes.filter(function (n) { return n.kind === "set"; })[0];
  var partEdges = data.edges.filter(function (e) { return root && e.from === root.id; });
  var parts = partEdges.map(function (e) { return byId[e.to]; }).filter(Boolean);

  var unitOrder = [], sums = {}, miss = {};
  parts.forEach(function (p) {
    unitEdgesFrom(data, p.id).forEach(function (e) {
      var u = byId[e.to];
      if (!u || u.kind !== "unit") return;
      if (unitOrder.indexOf(u.id) < 0) { unitOrder.push(u.id); sums[u.id] = 0; miss[u.id] = 0; }
      if (typeof e.qty === "number") sums[u.id] += e.qty;
      else if (e.missing) miss[u.id] += 1;
    });
  });
  var RANK = { yen: 0, gram: 1, piece: 2 };
  unitOrder.sort(function (a, b) { return (RANK[a] || 9) - (RANK[b] || 9); });
  var totalText = unitOrder.map(function (uid) {
    return fmtTotalPart(uid, sums[uid]) + (miss[uid] > 0 ? " + ?" : "");
  }).join(" · ");
  var tot = document.getElementById("tot-" + cfg.key);
  if (tot) tot.textContent = totalText;
  var ctot = document.getElementById("ctot-" + cfg.key);
  if (ctot) ctot.textContent = totalText;

  var nn = document.getElementById("nn-" + cfg.key);
  if (nn) nn.textContent = data.nodes.length;
  var ne = document.getElementById("ne-" + cfg.key);
  if (ne) ne.textContent = data.edges.length;

  var tbl = document.getElementById("tbl-" + cfg.key);
  if (tbl) {
    var rows = parts.map(function (p) {
      var cells = unitEdgesFrom(data, p.id).map(function (e) {
        var u = byId[e.to];
        if (!u || u.kind !== "unit") return "";
        if (typeof e.qty === "number") return esc(fmtQty(u.id, e.qty)) + (u.id === "piece" ? " pieces" : "");
        if (e.missing) return "<span class=\"miss\">×? " + esc(e.missing) + "</span>";
        return "";
      }).filter(Boolean).join(" · ");
      return "<tr><td>" + esc(p.label) + "</td><td>" + cells + "</td></tr>";
    }).join("");
    tbl.innerHTML = "<tr><th>Part</th><th>Amount</th></tr>" + rows;
  }

  var app = document.getElementById("app-" + cfg.key);
  if (app && window.keifu) {
    keifu.mount(app, data, {
      layout: "hierarchy",
      renderDetail: function (n, d) {
        var lines = unitEdgesFrom(data, n.id).map(function (e) {
          var u = byId[e.to];
          if (!u || u.kind !== "unit") return "";
          if (typeof e.qty === "number") return esc(u.label) + " " + esc(fmtQty(u.id, e.qty));
          if (e.missing) return esc(u.label) + " ×? " + esc(e.missing);
          return "";
        }).filter(Boolean);
        return "<div class='kf-detail'><h4>" + esc(n.label) + "</h4>" +
          (lines.length ? "<div>" + lines.join(" · ") + "</div>" : "<div>The breakdown is in the table below.</div>") + "</div>";
      }
    });
  }
}

SAMPLES.forEach(function (cfg) {
  fetch(cfg.file)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) { renderSample(cfg, data); })
    .catch(function () {
      var tot = document.getElementById("tot-" + cfg.key);
      if (tot) tot.textContent = "The data could not be loaded";
    });
});
