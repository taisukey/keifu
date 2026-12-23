try{var m=localStorage.getItem("keifu-mode");if(m!=="light"&&m!=="dark")m="system";document.documentElement.setAttribute("data-mode",m);}catch(e){document.documentElement.setAttribute("data-mode","system");}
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

/* ---------- Tree folding ---------- */
      function refreshCounts() {
        var nodes = document.querySelectorAll("#tree li.tnode");
        for (var i = 0; i < nodes.length; i++) {
          var kids = nodes[i].querySelector(":scope > .kids");
          var badge = nodes[i].querySelector(":scope > .trow .count");
          if (kids && badge) badge.textContent = "+" + kids.children.length;
        }
      }
      function setNode(li, folded) {
        li.classList.toggle("folded", folded);
        li.setAttribute("aria-expanded", folded ? "false" : "true");
        var tw = li.querySelector(":scope > .trow .tw");
        if (tw) tw.textContent = folded ? "▸" : "▾";
      }
      var toggles = document.querySelectorAll("#tree [data-toggle]");
      for (var t = 0; t < toggles.length; t++) {
        toggles[t].addEventListener("click", function () {
          var li = this.parentElement;
          setNode(li, !li.classList.contains("folded"));
        });
      }
      refreshCounts();
document.querySelectorAll("[data-jump]").forEach(function(a){a.addEventListener("click",function(e){var id=this.getAttribute("href");if(id&&id.charAt(0)==="#"){var sec=document.querySelector(id);if(sec){e.preventDefault();sec.scrollIntoView({behavior:"smooth",block:"start"});}}});});

;

/* ===== Site tree: graph / cards views (same data, three views) ===== */
      (function () {
        var NODES = [
          { id: "root", name: "atelier.example/", kind: "dir", parent: null },
          { id: "about", name: "about/", kind: "dir", parent: "root" },
          { id: "works", name: "works/", kind: "dir", parent: "root" },
          { id: "journal", name: "journal/", kind: "dir", parent: "root" },
          { id: "profile", name: "profile.html", kind: "txt", parent: "about", jump: "#about" },
          { id: "access", name: "access.html", kind: "txt", parent: "about", jump: "#about" },
          { id: "lamp", name: "lamp.html", kind: "txt", parent: "works", jump: "#works" },
          { id: "chair", name: "chair.html", kind: "txt", parent: "works", jump: "#works" },
          { id: "shelf", name: "shelf.html", kind: "txt", parent: "works", jump: "#works" },
          { id: "j1", name: "2026-01.html", kind: "txt", parent: "journal", jump: "#journal" },
          { id: "j2", name: "2026-02.html", kind: "txt", parent: "journal", jump: "#journal" },
          { id: "contact", name: "contact.html", kind: "txt", parent: "root", jump: "#contact" }
        ];
        var byId = {};
        NODES.forEach(function (n) { byId[n.id] = n; });

        function jumpTo(node) {
          var links = document.querySelectorAll("#tree a[data-jump]");
          for (var i = 0; i < links.length; i++) {
            if (links[i].textContent === node.name && links[i].getAttribute("href") === node.jump) {
              links[i].click();
              return;
            }
          }
        }

        /* ----- cards view ----- */
        var cardsBuilt = false;
        function buildCards() {
          if (cardsBuilt) return;
          cardsBuilt = true;
          var box = document.getElementById("cardsview");
          NODES.forEach(function (n) {
            var d = document.createElement("div");
            d.className = "gcard" + (n.jump ? " file" : "");
            var k = document.createElement("div"); k.className = "kind"; k.textContent = n.kind;
            var nm = document.createElement("div"); nm.className = "name"; nm.textContent = n.name;
            d.appendChild(k); d.appendChild(nm);
            if (n.jump) {
              var to = document.createElement("div"); to.className = "to"; to.textContent = "→ " + n.jump;
              d.appendChild(to);
              d.addEventListener("click", function () { jumpTo(n); });
            }
            box.appendChild(d);
          });
        }

        /* ----- graph view ----- */
        var W = 640, H = 380, graphBuilt = false, raf = null;
        var START = {
          root: [320, 44], about: [110, 165], works: [320, 165], journal: [520, 165], contact: [605, 105],
          profile: [60, 265], access: [165, 265], lamp: [225, 265], chair: [320, 285], shelf: [415, 265],
          j1: [480, 265], j2: [575, 265]
        };
        NODES.forEach(function (n) {
          var st = START[n.id];
          n.x = st ? st[0] : W / 2; n.y = st ? st[1] : H / 2;
          n.vx = 0; n.vy = 0;
          n.r = n.parent === null ? 8 : (n.kind === "dir" ? 6.5 : 4.5);
        });
        var svgNS = "http://www.w3.org/2000/svg";
        var edgeEls = [], nodeEls = [];
        function buildGraph() {
          if (graphBuilt) return;
          graphBuilt = true;
          var box = document.getElementById("graphview");
          var svg = document.createElementNS(svgNS, "svg");
          svg.setAttribute("viewBox", "0 0 " + W + " " + H);
          svg.setAttribute("role", "img");
          var VB = { x: 0, y: 0, w: W };
          function vbH() { return VB.w * H / W; }
          function applyVB() { svg.setAttribute("viewBox", VB.x + " " + VB.y + " " + VB.w + " " + vbH()); }
          function syncZoomBtns() {
            var zi = document.getElementById("gzIn"), zo = document.getElementById("gzOut");
            if (zi) zi.disabled = VB.w <= W / 6 + 0.01;
            if (zo) zo.disabled = VB.w >= W - 0.01;
          }
          function zoomAt(cx, cy, f) {
            var nw = Math.min(W, Math.max(W / 6, VB.w * f)), sc = nw / VB.w;
            VB.x = cx - (cx - VB.x) * sc; VB.y = cy - (cy - VB.y) * sc; VB.w = nw;
            VB.x = Math.min(Math.max(VB.x, 0), W - VB.w);
            VB.y = Math.min(Math.max(VB.y, 0), H - vbH());
            applyVB(); syncZoomBtns();
          }
          var gzInB = document.getElementById("gzIn"), gzOutB = document.getElementById("gzOut");
          if (gzInB) gzInB.addEventListener("click", function () { zoomAt(VB.x + VB.w / 2, VB.y + vbH() / 2, 0.8); });
          if (gzOutB) gzOutB.addEventListener("click", function () { zoomAt(VB.x + VB.w / 2, VB.y + vbH() / 2, 1.25); });
          syncZoomBtns();
          NODES.forEach(function (n) {
            if (!n.parent) return;
            var ln = document.createElementNS(svgNS, "line");
            ln.setAttribute("class", "gedge");
            svg.appendChild(ln);
            edgeEls.push({ el: ln, a: byId[n.parent], b: n });
          });
          NODES.forEach(function (n) {
            var g = document.createElementNS(svgNS, "g");
            g.setAttribute("class", "gnode" + (n.kind === "dir" ? " dir" : ""));
            var c = document.createElementNS(svgNS, "circle");
            c.setAttribute("r", n.r);
            var t = document.createElementNS(svgNS, "text");
            t.textContent = n.name;
            g.appendChild(c); g.appendChild(t);
            svg.appendChild(g);
            nodeEls.push({ el: g, c: c, t: t, n: n });
            attachDrag(g, n, svg);
          });
          box.appendChild(svg);
          draw();
        }
        function draw() {
          edgeEls.forEach(function (e) {
            e.el.setAttribute("x1", e.a.x); e.el.setAttribute("y1", e.a.y);
            e.el.setAttribute("x2", e.b.x); e.el.setAttribute("y2", e.b.y);
          });
          nodeEls.forEach(function (o) {
            o.c.setAttribute("cx", o.n.x); o.c.setAttribute("cy", o.n.y);
            o.t.setAttribute("x", o.n.x); o.t.setAttribute("y", o.n.y + o.n.r + 13);
          });
        }
        function tick() {
          var i, j, a, b, dx, dy, d2, f;
          for (i = 0; i < NODES.length; i++) {
            a = NODES[i];
            for (j = i + 1; j < NODES.length; j++) {
              b = NODES[j];
              dx = a.x - b.x; dy = a.y - b.y;
              d2 = dx * dx + dy * dy || 1;
              f = 3800 / d2;
              var d = Math.sqrt(d2), ux = dx / d, uy = dy / d;
              a.vx += ux * f; a.vy += uy * f;
              b.vx -= ux * f; b.vy -= uy * f;
            }
          }
          NODES.forEach(function (n) {
            if (n.parent) {
              var p = byId[n.parent];
              dx = p.x - n.x; dy = p.y - n.y;
              var dd = Math.sqrt(dx * dx + dy * dy) || 1;
              var rest = n.kind === "dir" ? 122 : 100;
              var stretch = (dd - rest) / dd;
              n.vx += dx * stretch * 0.03; n.vy += dy * stretch * 0.03;
              p.vx -= dx * stretch * 0.03; p.vy -= dy * stretch * 0.03;
            }
            n.vx += (W / 2 - n.x) * 0.0032;
            n.vy += (H / 2 - n.y) * 0.0032;
            if (n.kind === "txt") n.vy += 0.12;
          });
          var maxv = 0;
          NODES.forEach(function (n) {
            if (n.drag) { n.vx = 0; n.vy = 0; return; }
            if (n.parent === null) { n.vx = 0; n.vy = 0; return; }
            n.vx *= 0.86; n.vy *= 0.86;
            if (Math.abs(n.vx) < 0.02) n.vx = 0;
            if (Math.abs(n.vy) < 0.02) n.vy = 0;
            n.x += n.vx; n.y += n.vy;
            if (n.x < 46) { n.x = 46; n.vx = 0; } else if (n.x > W - 46) { n.x = W - 46; n.vx = 0; }
            if (n.y < 18) { n.y = 18; n.vy = 0; } else if (n.y > H - 26) { n.y = H - 26; n.vy = 0; }
            maxv = Math.max(maxv, Math.abs(n.vx) + Math.abs(n.vy));
          });
          draw();
          if (maxv > 0.03) { raf = requestAnimationFrame(tick); }
          else { raf = null; }
        }
        function kick() { if (!raf) raf = requestAnimationFrame(tick); }
        /* ----- pointer bridge for browsers without Pointer Events (e.g. iOS 9 Safari) -----
           Inactive where Pointer Events exist. Touch/mouse input on a node is
           translated into the pointer events attachDrag() listens for.
           Touches that start on the graph background are left alone, so the
           page still scrolls; touches on a node drag the node. */
        if (!window.PointerEvent) {
          if (!Element.prototype.setPointerCapture) { Element.prototype.setPointerCapture = function () {}; }
          if (!Element.prototype.releasePointerCapture) { Element.prototype.releasePointerCapture = function () {}; }
          (function () {
            var dragG = null, lastTouchEnd = 0;
            function findNode(el) {
              while (el && el !== document) {
                var c = el.getAttribute ? (el.getAttribute("class") || "") : "";
                if ((" " + c + " ").indexOf(" gnode ") >= 0) return el;
                el = el.parentNode;
              }
              return null;
            }
            function fire(g, type, x, y) {
              var ev = document.createEvent("Event");
              ev.initEvent(type, true, true);
              ev.clientX = x; ev.clientY = y; ev.pointerId = 1; ev.pointerType = "touch"; ev.isPrimary = true;
              g.dispatchEvent(ev);
            }
            var view = document.getElementById("graphview");
            view.addEventListener("touchstart", function (e) {
              if (dragG || e.touches.length !== 1) return;
              var g = findNode(e.target);
              if (!g) return;
              dragG = g;
              var t = e.touches[0];
              fire(g, "pointerdown", t.clientX, t.clientY);
              e.preventDefault();
            }, false);
            document.addEventListener("touchmove", function (e) {
              if (!dragG) return;
              var t = e.touches[0];
              fire(dragG, "pointermove", t.clientX, t.clientY);
              e.preventDefault();
            }, false);
            function endTouch(e) {
              if (!dragG) return;
              var t = (e.changedTouches && e.changedTouches[0]) || { clientX: 0, clientY: 0 };
              fire(dragG, "pointerup", t.clientX, t.clientY);
              dragG = null;
              lastTouchEnd = Date.now();
            }
            document.addEventListener("touchend", endTouch, false);
            document.addEventListener("touchcancel", endTouch, false);
            view.addEventListener("mousedown", function (e) {
              if (dragG || Date.now() - lastTouchEnd < 600) return;
              var g = findNode(e.target);
              if (!g) return;
              dragG = g;
              fire(g, "pointerdown", e.clientX, e.clientY);
            }, false);
            document.addEventListener("mousemove", function (e) {
              if (dragG) fire(dragG, "pointermove", e.clientX, e.clientY);
            }, false);
            document.addEventListener("mouseup", function (e) {
              if (!dragG) return;
              fire(dragG, "pointerup", e.clientX, e.clientY);
              dragG = null;
            }, false);
          })();
        }

        function attachDrag(g, n, svg) {
          var moved = 0, sx = 0, sy = 0;
          g.addEventListener("pointerdown", function (e) {
            n.drag = true; moved = 0; sx = e.clientX; sy = e.clientY;
            g.setPointerCapture(e.pointerId);
            kick();
          });
          g.addEventListener("pointermove", function (e) {
            if (!n.drag) return;
            moved = Math.max(moved, Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy));
            var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
            var loc = pt.matrixTransform(svg.getScreenCTM().inverse());
            n.x = loc.x; n.y = loc.y;
            draw(); kick();
          });
          g.addEventListener("pointerup", function () {
            n.drag = false;
            if (moved < 5 && n.jump) jumpTo(n);
            kick();
          });
        }

        /* ----- view switching ----- */
        var hint = document.querySelector(".treehint");
        var views = {
          tree: { el: document.getElementById("tree"), btn: document.getElementById("viewTree"), hint: "In every view, pressing a file jumps to its section." },
          graph: { el: document.getElementById("graphview"), btn: document.getElementById("viewGraph"), hint: "Drag the nodes. Press one to jump to its section." },
          cards: { el: document.getElementById("cardsview"), btn: document.getElementById("viewCards"), hint: "In every view, pressing a file jumps to its section." }
        };
        function setView(mode) {
          Object.keys(views).forEach(function (k) {
            views[k].el.hidden = k !== mode;
            views[k].btn.setAttribute("aria-pressed", k === mode ? "true" : "false");
          });
          hint.textContent = views[mode].hint;
          if (mode === "graph") { buildGraph(); kick(); }
          if (mode === "cards") buildCards();
        }
        views.tree.btn.addEventListener("click", function () { setView("tree"); });
        views.graph.btn.addEventListener("click", function () { setView("graph"); });
        views.cards.btn.addEventListener("click", function () { setView("cards"); });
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

