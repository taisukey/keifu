;
// sample-coffee-touch: 触れる絵 → 元データ → 持ち帰り、の3段を1つのデータで回す見本。
// データは見本集の正本 samples-data/coffee.json をそのまま使う（複製を作らない）。

function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
function fmtNum(n) { return Number(n).toLocaleString("ja-JP"); }
function fmtQty(unitId, qty) {
  if (unitId === "yen") return "¥" + fmtNum(qty);
  if (unitId === "gram") return fmtNum(qty) + "g";
  return "×" + fmtNum(qty) + "個";
}

var EDITOR_URL = "https://taisukey.github.io/keifu/edit.ja.html";
var KEIFU_JS_URL = "https://taisukey.github.io/keifu/keifu.js";

// edit.ja.html の hashEncode と同じ算法（TextEncoder → base64url）。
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
  .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
  .then(function (raw) {
    var data = JSON.parse(raw);

    // --- 段2: 元データ（パースしたデータを2スペース字下げで整形して出す。キー・値・順序は一切変えない） ---
    var rawEl = document.getElementById("raw-touch");
    if (rawEl) rawEl.textContent = JSON.stringify(data, null, 2);

    // --- 合計と内訳表（見本集と同じ読み方） ---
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
    if (tot) tot.textContent = "¥" + fmtNum(sum) + (miss > 0 ? " ＋ ？" : "");

    var tbl = document.getElementById("tbl-touch");
    if (tbl) {
      var rows = parts.map(function (p) {
        var cells = unitEdgesFrom(data, p.id).map(function (e) {
          var u = byId[e.to];
          if (!u || u.kind !== "unit") return "";
          if (typeof e.qty === "number") return esc(fmtQty(u.id, e.qty));
          if (e.missing) return "<span class=\"miss\">×? " + esc(e.missing) + "</span>";
          return "";
        }).filter(Boolean).join(" ・ ");
        return "<tr><td>" + esc(p.label) + "</td><td>" + cells + "</td></tr>";
      }).join("");
      tbl.innerHTML = "<tr><th>品目</th><th>量</th></tr>" + rows;
    }
    var nn = document.getElementById("nn-touch");
    if (nn) nn.textContent = data.nodes.length;
    var ne = document.getElementById("ne-touch");
    if (ne) ne.textContent = data.edges.length;

    // --- 段1: 触れる絵 ---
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
            (lines.length ? "<div>" + lines.join(" ・ ") + "</div>" : "<div>内訳は下の表にあります。</div>") + "</div>";
        }
      });
    }

    // --- 段3a: エディタで開く（#d= に同じデータを持たせる） ---
    var btnEd = document.getElementById("btn-editor");
    if (btnEd) btnEd.href = EDITOR_URL + hashEncode(data);

    // --- 段3b: 埋め込みをコピー ---
    var snippet = embedSnippet(data);
    var codeEl = document.getElementById("embed-code");
    if (codeEl) codeEl.textContent = snippet;
    var btnEm = document.getElementById("btn-embed");
    var msg = document.getElementById("embed-msg");
    if (btnEm) btnEm.onclick = function () {
      function done(ok) {
        if (msg) msg.textContent = ok
          ? "コピーしました。ブログやアプリの HTML に貼ると、この図が出ます。"
          : "コピーに失敗しました — 下の枠のテキストを選択して手動でコピーしてください。";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(snippet).then(function () { done(true); }, function () { done(false); });
      } else { done(false); }
    };
  })
  .catch(function () {
    var tot = document.getElementById("tot-touch");
    if (tot) tot.textContent = "データを読み込めませんでした";
  });
