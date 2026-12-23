try{var m=localStorage.getItem("keifu-mode");if(m!=="light"&&m!=="dark")m="system";document.documentElement.setAttribute("data-mode",m);}catch(e){document.documentElement.setAttribute("data-mode","system");}
;
try{var m=localStorage.getItem("keifu-mode");if(m!=="light"&&m!=="dark")m="system";document.documentElement.setAttribute("data-mode",m);}catch(e){document.documentElement.setAttribute("data-mode","system");}
;

var handle = null;
function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}
fetch("sample-parts.json")
  .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(function (data) {
    document.getElementById("msg").textContent =
      data.nodes.length + " parts, " + data.edges.length + " edges — served from sample-parts.json";
    handle = keifu.mount(document.getElementById("app"), data, {
      renderDetail: function (n, d) {
        var m = n.meta || {};
        return "<div class='kf-detail'><h4>" + esc(m.code || n.id) + " — " + esc(n.label) + "</h4>" +
          "<div>" + esc(m.role || "") + " · phase: " + esc(m.phase || n.group || "") + "</div>" +
          "<div>" + d.children.length + " children / " + d.parents.length + " parents</div>" +
          "<div>source: <a href=\"sample-parts.db\">sample-parts.db</a> (SQLite)</div></div>";
      }
    });
    var cards = document.getElementById("cards");
    data.nodes.forEach(function (n) {
      var b = document.createElement("button");
      b.className = "card";
      b.innerHTML = "<b>" + esc((n.meta || {}).code || n.id) + "</b><span>" +
        esc(n.label) + " · " + esc(n.group) + "</span>";
      b.addEventListener("click", function () { handle.focus(n.id); handle.select(n.id); });
      cards.appendChild(b);
    });
    var chips = document.querySelectorAll(".chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
        chip.setAttribute("aria-pressed", "true");
        var ph = chip.getAttribute("data-phase");
        if (!ph) handle.filter(null);
        else handle.filter(function (n) { return n.group === ph || n.kind === "root"; });
      });
    });
  })
  .catch(function (e) {
    document.getElementById("msg").textContent =
      "could not load sample-parts.json (" + e.message + ") — serve this folder over http; file:// blocks fetch.";
  });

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

