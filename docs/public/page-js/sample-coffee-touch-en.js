;
// sample-coffee-touch (English): one diagram you can touch, its source
// data, and a way to take it home — all from a single dataset.
// The numbers, edges and gaps come from the same canonical JSON the
// Japanese page reads (samples-data/coffee.json); only the words are
// translated, keyed by node id — the same approach as samples-en.js.

function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
function fmtNum(n) { return Number(n).toLocaleString("en-US"); }
function fmtQty(unitId, qty) {
  if (unitId === "yen") return "¥" + fmtNum(qty);
  if (unitId === "gram") return fmtNum(qty) + "g";
  return "×" + fmtNum(qty);
}

var LABELS = { cup: "One cup of coffee", beans: "Coffee beans 15g", water: "Water", milk: "Milk", sugar: "Sugar", elec: "Electricity", yen: "yen" };

var EDITOR_URL = "https://taisukey.github.io/keifu/edit.html";
var KEIFU_JS_URL = "https://taisukey.github.io/keifu/keifu.js";

// The same algorithm as edit.html's hashEncode (TextEncoder → base64url).
function hashEncode(data) {
  var bytes = new TextEncoder().encode(JSON.stringify(data));
  var bin = ""; bytes.forEach(function (b) { bin += String.fromCharCode(b); });
  return "#d=" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function unitEdgesFrom(data, fromId) {
  return data.edges.filter(function (e) { return e.from === fromId; });
}

function embedSnippet(data) {
  return "<div id=\"keifu-coffee\"></div>\n" +
    "<script src=\"" + KEIFU_JS_URL + "\"></script>\n" +
    "<script>keifu.mount(document.getElementById(\"keifu-coffee\"), " +
    JSON.stringify(data, null, 2) + ", {});</script>";
}

fetch("samples-data/coffee.json")
  .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(function (orig) {
    // Display data: the canonical data with its labels in English.
    // Everything on this page — diagram, table, source view, editor
    // hand-off and embed — works from this one copy, so the text shown
    // below is exactly the text the diagram is drawn from.
    var data = JSON.parse(JSON.stringify(orig));
    data.nodes.forEach(function (n) { if (LABELS[n.id]) n.label = LABELS[n.id]; });

    // --- Stage 2: the source data ---
    var rawEl = document.getElementById("raw-touch");
    if (rawEl) rawEl.textContent = JSON.stringify(data, null, 2);

    // --- Total and breakdown table (read the same way as the samples page) ---
    var byId = {};
    data.nodes.forEach(function (n) { byId[n.id] = n; });
    var root = data.nodes.filter(function (n) { return n.kind === "set"; })[0];
    var parts = data.edges.filter(function (e) { return root && e.from === root.id; })
      .map(function (e) { return byId[e.to]; }).filter(Boolean);

    var sum = 0, miss = 0;
    parts.forEach(function (p) {
      unitEdgesFrom(data, p.id).forEach(function (e) {
        var u = byId[e.to];
        if (!u || u.kind !== "unit" || u.id !== "yen") return;
        if (typeof e.qty === "number") sum += e.qty;
        else if (e.missing) miss += 1;
      });
    });
    var tot = document.getElementById("tot-touch");
    if (tot) tot.textContent = "¥" + fmtNum(sum) + (miss > 0 ? " + ?" : "");

    var tbl = document.getElementById("tbl-touch");
    if (tbl) {
      var rows = parts.map(function (p) {
        var cells = unitEdgesFrom(data, p.id).map(function (e) {
          var u = byId[e.to];
          if (!u || u.kind !== "unit") return "";
          if (typeof e.qty === "number") return esc(fmtQty(u.id, e.qty));
          if (e.missing) return "<span class=\"miss\">×? " + esc(e.missing) + "</span>";
          return "";
        }).filter(Boolean).join(" · ");
        return "<tr><td>" + esc(p.label) + "</td><td>" + cells + "</td></tr>";
      }).join("");
      tbl.innerHTML = "<tr><th>Part</th><th>Amount</th></tr>" + rows;
    }
    var nn = document.getElementById("nn-touch");
    if (nn) nn.textContent = data.nodes.length;
    var ne = document.getElementById("ne-touch");
    if (ne) ne.textContent = data.edges.length;

    // --- Stage 1: a diagram you can touch ---
    var app = document.getElementById("app-touch");
    if (app && window.keifu) {
      keifu.mount(app, data, {
        layout: "hierarchy",
        renderDetail: function (n) {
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

    // --- Stage 3a: open in the editor (the same data rides in #d=) ---
    var btnEd = document.getElementById("btn-editor");
    if (btnEd) btnEd.href = EDITOR_URL + hashEncode(data);

    // --- Stage 3b: copy the embed ---
    var snippet = embedSnippet(data);
    var codeEl = document.getElementById("embed-code");
    if (codeEl) codeEl.textContent = snippet;
    var btnEm = document.getElementById("btn-embed");
    var msg = document.getElementById("embed-msg");
    if (btnEm) btnEm.onclick = function () {
      function done(ok) {
        if (msg) msg.textContent = ok
          ? "Copied. Paste it into the HTML of a blog or an app and this diagram appears."
          : "Copy failed — select the text in the box below and copy it by hand.";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(snippet).then(function () { done(true); }, function () { done(false); });
      } else { done(false); }
    };
  })
  .catch(function () {
    var tot = document.getElementById("tot-touch");
    if (tot) tot.textContent = "Could not load the data";
  });
