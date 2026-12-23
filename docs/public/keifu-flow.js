"use strict";
/* keifu-flow.js — the Flow view for keifu, as a separate file.
   Load it after keifu.js and it registers a "flow" view through
   keifu.registerView; the core never grows.
   Sankey propagates a root quantity down a lineage (parent flow x
   edge qty). Flow is the other seat: the quantities already sit on
   the edges, and each band's thickness is the edge's own qty,
   drawn between columns of nodes — node kind source / split / sink
   when every node carries one, otherwise graph depth. It is the
   "cache flow" shape: how much arrives, how much is answered
   where, how much is lost on the way.
   The missing grammar is drawn, not hidden. An edge carrying
   `missing` (the family's reason word: unknown / unweighed /
   unpriced) and no qty is a red-striped band with a dashed
   outline and a "?" badge; it is given a nominal thickness (a
   tenth of the largest known qty) only so the band can land on
   its boxes, and it is never counted into any total — the note
   line under the figure says how many such edges there are.
   Edges that carry a day split the figure into sets: a button row
   switches between days (600 ms ease; under prefers-reduced-motion
   the switch is instant), and an edge's meta.dayLabel names its
   day on the button. The total at the right of the row is the
   known quantity leaving the first column.
   A host may set keifuFlow.unit (e.g. "req/s") before mounting;
   the string is printed after quantities. The add-on's own UI
   strings (the note line, the total label, the band tooltips)
   follow keifuFlow.lang when set, else the page's lang attribute,
   defaulting to Japanese; data words (node labels, day labels)
   are the host's and are never translated. The hover tooltip is
   clamped inside the stage, flipping to the other side of the
   cursor near the right and bottom edges. layout() and tipXY()
   are exposed for hosts and tests. ES5, zero dependencies. */
(function () {
  if (typeof window === "undefined" || !window.keifu) return;

  var PALETTE = ["#2e7d6b", "#e8a100", "#5f7d95", "#8a6472", "#6d8155", "#7a6a9c", "#4a7a9c", "#9c6a4a"];
  var INK = "#151516", PAPER = "#f7f7f8", SUB = "#c9c9ce", RED = "#c0392b", STRIPE_BG = "#f3d9d7";
  var NW = 130, COLSTEP = 355, X0 = 60, TOP = 20, SPAN = 400, PADB = 20, MAXSCALE = 3.6;
  var svgNS = "http://www.w3.org/2000/svg";
  var patternSeq = 0;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  /* `missing` on a raw edge is a reason word (or absent). Segments
     carry it as a boolean, where false must NOT read as missing:
     false != null is true, so test for the boolean explicitly —
     otherwise every ordinary band looks missing to knownQty and
     its tooltip quantity collapses to 0. */
  function isMissing(e) { return (e.missing != null && e.missing !== false) || e.qty === "missing"; }
  function knownQty(e) {
    if (isMissing(e)) return 0;
    var q = Number(e.qty);
    return isFinite(q) && q > 0 ? q : 0;
  }
  function labelOf(nodes, id) {
    for (var i = 0; i < nodes.length; i++) if (nodes[i].id === id) return nodes[i].label || id;
    return id;
  }
  function colorOf(nodes, idx) {
    var n = nodes[idx];
    if (n.meta && n.meta.color) return n.meta.color;
    return PALETTE[idx % PALETTE.length];
  }

  /* The add-on's own strings. Japanese is the default; English is
     used when the host sets keifuFlow.lang or the page declares
     lang="en". */
  var STR = {
    ja: {
      tipMissing: "量はまだ分かりません（missing）",
      cycle: function (names) { return "循環があるので描けません。関係する部品：" + names.join("・"); },
      missingNote: function (n) { return "量がまだ分からない辺 " + n + " 件は縞の帯で描き、合計には数えていません"; },
      droppedNote: function (n) { return "相手の無い辺 " + n + " 件は描いていません"; },
      joiner: "　",
      total: "合計",
      needsQty: "量のあるデータで使えます (needs edges with qty)"
    },
    en: {
      tipMissing: "The quantity is not known yet (missing)",
      cycle: function (names) { return "Cannot be drawn: the data contains a cycle. Parts involved: " + names.join(", "); },
      missingNote: function (n) {
        return n === 1
          ? "1 edge whose quantity is not known yet is drawn as a striped band and is not counted into the total."
          : n + " edges whose quantity is not known yet are drawn as striped bands and are not counted into the total.";
      },
      droppedNote: function (n) {
        return n === 1
          ? "1 edge with no matching node is not drawn."
          : n + " edges with no matching node are not drawn.";
      },
      joiner: " ",
      total: "Total",
      needsQty: "For data with quantities (needs edges with qty)"
    }
  };
  function flowLang() {
    var l = (typeof window !== "undefined" && window.keifuFlow && window.keifuFlow.lang) ||
      (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) || "";
    l = String(l).toLowerCase().slice(0, 2);
    return STR[l] ? l : "ja";
  }
  function flowStrings() { return STR[flowLang()]; }

  /* Columns: kind (source/split/sink) when every node carries one,
     else longest-path depth. Returns {cols:{id:col}, ncols} or
     {cycle:[ids]}. */
  function columns(nodes, edges) {
    var kindCol = { source: 0, split: 1, sink: 2 }, i, k;
    var byKind = nodes.length > 0;
    for (i = 0; i < nodes.length; i++) {
      k = nodes[i].kind;
      if (k !== "source" && k !== "split" && k !== "sink") { byKind = false; break; }
    }
    if (byKind) {
      var cols = {};
      for (i = 0; i < nodes.length; i++) cols[nodes[i].id] = kindCol[nodes[i].kind];
      return { cols: cols, ncols: 3 };
    }
    var parents = {}, children = {}, indeg = {}, depth = {}, order = [];
    for (i = 0; i < nodes.length; i++) {
      parents[nodes[i].id] = []; children[nodes[i].id] = []; indeg[nodes[i].id] = 0; depth[nodes[i].id] = 0;
    }
    for (i = 0; i < edges.length; i++) {
      children[edges[i].from].push(edges[i].to);
      parents[edges[i].to].push(edges[i].from);
      indeg[edges[i].to]++;
    }
    var queue = [];
    for (i = 0; i < nodes.length; i++) if (!indeg[nodes[i].id]) queue.push(nodes[i].id);
    while (queue.length) {
      var cur = queue.shift();
      order.push(cur);
      for (i = 0; i < children[cur].length; i++) {
        var to = children[cur][i];
        if (depth[cur] + 1 > depth[to]) depth[to] = depth[cur] + 1;
        if (--indeg[to] === 0) queue.push(to);
      }
    }
    if (order.length !== nodes.length) {
      var involved = [];
      for (i = 0; i < nodes.length; i++) if (order.indexOf(nodes[i].id) < 0) involved.push(nodes[i].id);
      return { cycle: involved };
    }
    var maxd = 0, cols2 = {};
    for (i = 0; i < nodes.length; i++) { cols2[nodes[i].id] = depth[nodes[i].id]; if (depth[nodes[i].id] > maxd) maxd = depth[nodes[i].id]; }
    return { cols: cols2, ncols: maxd + 1 };
  }

  function layout(nodes, edges) {
    nodes = nodes || []; edges = edges || [];
    var byId = {}, i, e;
    for (i = 0; i < nodes.length; i++) byId[nodes[i].id] = nodes[i];
    var valid = [], dropped = 0;
    for (i = 0; i < edges.length; i++) {
      e = edges[i];
      if (byId[e.from] && byId[e.to] && e.from !== e.to) valid.push(e); else dropped++;
    }
    var cm = columns(nodes, valid);
    if (cm.cycle) return { ok: false, cycle: cm.cycle, pos: {}, segs: [], total: 0, missing: 0, dropped: dropped, nominal: 0, W: 0, H: 0 };
    var cols = cm.cols, ncols = cm.ncols;

    var maxKnown = 0;
    for (i = 0; i < valid.length; i++) { var q = knownQty(valid[i]); if (q > maxKnown) maxKnown = q; }
    var nominal = maxKnown > 0 ? Math.max(1, Math.round(maxKnown * 0.1)) : 1;

    var inK = {}, outK = {}, inB = {}, outB = {}, miss = {}, colRank = {}, colCount = {};
    for (i = 0; i < nodes.length; i++) {
      var id0 = nodes[i].id;
      inK[id0] = 0; outK[id0] = 0; inB[id0] = 0; outB[id0] = 0; miss[id0] = false;
      var c0 = cols[id0];
      colRank[id0] = colCount[c0] || 0; colCount[c0] = (colCount[c0] || 0) + 1;
    }
    for (i = 0; i < valid.length; i++) {
      e = valid[i];
      var v = isMissing(e) ? nominal : knownQty(e);
      outB[e.from] += v; inB[e.to] += v;
      if (isMissing(e)) { miss[e.from] = true; miss[e.to] = true; }
      else { outK[e.from] += knownQty(e); inK[e.to] += knownQty(e); }
    }
    var colSum = {}, maxCol = 0;
    for (i = 0; i < nodes.length; i++) {
      var id1 = nodes[i].id, bv = Math.max(inB[id1], outB[id1]);
      colSum[cols[id1]] = (colSum[cols[id1]] || 0) + bv;
      nodes[i]._kfBox = bv;
    }
    for (var ck in colSum) if (colSum[ck] > maxCol) maxCol = colSum[ck];
    var scale = MAXSCALE;
    if (maxCol * scale > SPAN) scale = SPAN / maxCol;

    var pos = {}, colY = {}, colN = {};
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i], c = cols[n.id];
      if (colY[c] === undefined) {
        var sumH = colSum[c] * scale, cnt = colCount[c];
        colY[c] = cnt > 1 ? TOP : TOP + (SPAN - sumH) / 2;
        colN[c] = cnt > 1 ? (SPAN - sumH) / (cnt - 1) : 0;
      }
      pos[n.id] = {
        x: X0 + c * COLSTEP, y: colY[c], h: n._kfBox * scale,
        col: c, label: n.label || n.id, color: colorOf(nodes, i),
        total: c === 0 ? outK[n.id] : (c === ncols - 1 ? inK[n.id] : Math.max(inK[n.id], outK[n.id])),
        miss: miss[n.id]
      };
      colY[c] += n._kfBox * scale + colN[c];
      delete n._kfBox;
    }

    var outCur = {}, inCur = {};
    for (i = 0; i < nodes.length; i++) { outCur[nodes[i].id] = pos[nodes[i].id].y; inCur[nodes[i].id] = pos[nodes[i].id].y; }
    /* Segments are keyed by the edge's own index in `valid`, not by
       the from/to pair: two edges between the same pair must stack
       in separate slots, never overwrite each other's. */
    var byFrom = {}, byTo = {};
    for (i = 0; i < valid.length; i++) {
      e = valid[i];
      (byFrom[e.from] = byFrom[e.from] || []).push(i);
      (byTo[e.to] = byTo[e.to] || []).push(i);
    }
    var outSeg = {}, inSeg = {};
    for (var f in byFrom) {
      var list = byFrom[f].slice(0);
      list.sort(function (x, y) {
        var a = valid[x], b = valid[y];
        return (cols[a.to] - cols[b.to]) || (colRank[a.to] - colRank[b.to]) || (x - y);
      });
      for (i = 0; i < list.length; i++) {
        var h = (isMissing(valid[list[i]]) ? nominal : knownQty(valid[list[i]])) * scale;
        outSeg[list[i]] = { y0: outCur[f], y1: outCur[f] + h };
        outCur[f] += h;
      }
    }
    for (var t in byTo) {
      var l2 = byTo[t].slice(0);
      l2.sort(function (x, y) {
        var a = valid[x], b = valid[y];
        return (cols[a.from] - cols[b.from]) || (colRank[a.from] - colRank[b.from]) || (x - y);
      });
      for (i = 0; i < l2.length; i++) {
        var h2 = (isMissing(valid[l2[i]]) ? nominal : knownQty(valid[l2[i]])) * scale;
        inSeg[l2[i]] = { y0: inCur[t], y1: inCur[t] + h2 };
        inCur[t] += h2;
      }
    }
    var segs = [], nMiss = 0;
    for (i = 0; i < valid.length; i++) {
      e = valid[i];
      if (isMissing(e)) nMiss++;
      segs.push({
        from: e.from, to: e.to, qty: e.qty, missing: isMissing(e),
        x0: pos[e.from].x + NW, x1: pos[e.to].x,
        a: outSeg[i], b: inSeg[i], color: pos[e.to].color
      });
    }
    var total = 0;
    for (i = 0; i < nodes.length; i++) if (cols[nodes[i].id] === 0) total += outK[nodes[i].id];
    return {
      ok: true, cycle: null, pos: pos, segs: segs, total: total,
      missing: nMiss, dropped: dropped, nominal: nominal,
      W: X0 * 2 + (ncols - 1) * COLSTEP + NW, H: TOP + SPAN + PADB
    };
  }

  function L(u, v, t) { return u + (v - u) * t; }
  function lerpLayout(A, B, t) {
    var out = { ok: true, cycle: null, pos: {}, segs: [], total: L(A.total, B.total, t),
                missing: B.missing, dropped: B.dropped, nominal: B.nominal, W: L(A.W, B.W, t), H: L(A.H, B.H, t) };
    var id;
    for (id in B.pos) {
      var bp = B.pos[id], ap = A.pos[id];
      if (ap) out.pos[id] = { x: bp.x, y: L(ap.y, bp.y, t), h: L(ap.h, bp.h, t), col: bp.col,
                              label: bp.label, color: bp.color, total: L(ap.total, bp.total, t), miss: bp.miss };
      else out.pos[id] = { x: bp.x, y: bp.y + bp.h / 2, h: bp.h * t, col: bp.col,
                           label: bp.label, color: bp.color, total: bp.total * t, miss: bp.miss };
    }
    for (id in A.pos) {
      if (B.pos[id]) continue;
      var lp = A.pos[id];
      out.pos[id] = { x: lp.x, y: lp.y + lp.h / 2, h: lp.h * (1 - t), col: lp.col,
                      label: lp.label, color: lp.color, total: lp.total * (1 - t), miss: lp.miss };
    }
    /* Match segments across the two layouts by pair + occurrence,
       so duplicate edges between the same pair pair up in order
       instead of collapsing onto one key. */
    var aS = {}, bS = {}, i, s;
    var keyed = function (segs) {
      var m = {}, cnt = {}, j, k;
      for (j = 0; j < segs.length; j++) {
        k = segs[j].from + "\n" + segs[j].to;
        var n = cnt[k] || 0; cnt[k] = n + 1;
        m[k + "\n" + n] = segs[j];
      }
      return m;
    };
    aS = keyed(A.segs); bS = keyed(B.segs);
    for (var k in bS) {
      s = bS[k]; var sa = aS[k];
      if (sa) out.segs.push({ from: s.from, to: s.to, qty: s.qty, missing: s.missing, x0: s.x0, x1: s.x1,
        a: { y0: L(sa.a.y0, s.a.y0, t), y1: L(sa.a.y1, s.a.y1, t) },
        b: { y0: L(sa.b.y0, s.b.y0, t), y1: L(sa.b.y1, s.b.y1, t) }, color: s.color });
      else out.segs.push({ from: s.from, to: s.to, qty: s.qty, missing: s.missing, x0: s.x0, x1: s.x1,
        a: { y0: (s.a.y0 + s.a.y1) / 2, y1: (s.a.y0 + s.a.y1) / 2 + (s.a.y1 - s.a.y0) * t },
        b: { y0: (s.b.y0 + s.b.y1) / 2, y1: (s.b.y0 + s.b.y1) / 2 + (s.b.y1 - s.b.y0) * t }, color: s.color });
    }
    for (var k2 in aS) {
      if (bS[k2]) continue;
      s = aS[k2];
      out.segs.push({ from: s.from, to: s.to, qty: s.qty, missing: s.missing, x0: s.x0, x1: s.x1,
        a: { y0: (s.a.y0 + s.a.y1) / 2, y1: (s.a.y0 + s.a.y1) / 2 + (s.a.y1 - s.a.y0) * (1 - t) },
        b: { y0: (s.b.y0 + s.b.y1) / 2, y1: (s.b.y0 + s.b.y1) / 2 + (s.b.y1 - s.b.y0) * (1 - t) }, color: s.color });
    }
    return out;
  }

  /* Where the hover tooltip goes: beside the cursor, flipped to
     the other side near the stage's right/bottom edges and then
     clamped inside the stage rectangle, so it never floats
     outside the figure. Pure; exposed for tests. */
  function tipXY(cx, cy, tw, th, r) {
    var x = cx + 14, y = cy + 12;
    if (x + tw > r.right - 4) x = cx - tw - 10;
    if (y + th > r.bottom - 4) y = cy - th - 10;
    if (x < r.left + 4) x = r.left + 4;
    if (y < r.top + 4) y = r.top + 4;
    if (x + tw > r.right - 4) x = Math.max(r.left + 4, r.right - tw - 4);
    if (y + th > r.bottom - 4) y = Math.max(r.top + 4, r.bottom - th - 4);
    return { x: x, y: y };
  }
  function ribbonPath(x0, a, x1, b) {
    var mx = (x0 + x1) / 2;
    return "M" + x0 + "," + a.y0 +
      " C" + mx + "," + a.y0 + " " + mx + "," + b.y0 + " " + x1 + "," + b.y0 +
      " L" + x1 + "," + b.y1 +
      " C" + mx + "," + b.y1 + " " + mx + "," + a.y1 + " " + x0 + "," + a.y1 + " Z";
  }
  function el2(name, attrs) {
    var n = document.createElementNS(svgNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function draw(stage, LAY, nodes, unit, tip, str) {
    /* The paths are rebuilt on every draw; a tooltip raised on a
       replaced path would otherwise linger with stale content. */
    tip.style.display = "none";
    while (stage.firstChild) stage.removeChild(stage.firstChild);
    var pid = "kf-flow-stripes-" + (++patternSeq);
    var svg = el2("svg", { viewBox: "0 0 " + LAY.W + " " + LAY.H, xmlns: svgNS, role: "img" });
    var defs = el2("defs", {});
    var pat = el2("pattern", { id: pid, width: 7, height: 7, patternTransform: "rotate(45)", patternUnits: "userSpaceOnUse" });
    pat.appendChild(el2("rect", { width: 7, height: 7, fill: STRIPE_BG }));
    pat.appendChild(el2("line", { x1: 0, y1: 0, x2: 0, y2: 7, stroke: RED, "stroke-width": 2 }));
    defs.appendChild(pat);
    svg.appendChild(defs);
    var gRib = el2("g", {}), gNode = el2("g", {}), gBadge = el2("g", {});
    var unitS = unit ? " " + unit : "";
    var i, s;
    for (i = 0; i < LAY.segs.length; i++) {
      s = LAY.segs[i];
      var p = el2("path", { d: ribbonPath(s.x0, s.a, s.x1, s.b) });
      if (s.missing) {
        p.setAttribute("fill", "url(#" + pid + ")");
        p.setAttribute("fill-opacity", "0.85");
        p.setAttribute("stroke", RED);
        p.setAttribute("stroke-dasharray", "4 3");
      } else {
        p.setAttribute("fill", s.color);
        p.setAttribute("fill-opacity", "0.55");
        p.setAttribute("stroke", "none");
      }
      var tipHtml = s.missing
        ? esc(labelOf(nodes, s.from)) + " → " + esc(labelOf(nodes, s.to)) + "<br>" + esc(str.tipMissing)
        : esc(labelOf(nodes, s.from)) + " → " + esc(labelOf(nodes, s.to)) + "<br><b>" + Math.round(knownQty(s)) + esc(unitS) + "</b>";
      p.setAttribute("data-tip", tipHtml);
      (function (path) {
        path.addEventListener("mousemove", function (ev) {
          tip.innerHTML = path.getAttribute("data-tip");
          tip.style.display = "block";
          var xy = tipXY(ev.clientX, ev.clientY, tip.offsetWidth, tip.offsetHeight,
            stage.getBoundingClientRect());
          tip.style.left = xy.x + "px";
          tip.style.top = xy.y + "px";
          /* A host page may wrap the viewer in a transformed
             ancestor (an entrance animation, say): that makes the
             ancestor, not the viewport, the containing block for
             position:fixed, and the tip lands shifted by the
             ancestor's offset. Measure where it actually landed
             and correct by the delta, so the clamp holds anyway. */
          var tr = tip.getBoundingClientRect();
          if (tr.left !== xy.x || tr.top !== xy.y) {
            tip.style.left = (xy.x + (xy.x - tr.left)) + "px";
            tip.style.top = (xy.y + (xy.y - tr.top)) + "px";
          }
        });
        path.addEventListener("mouseleave", function () { tip.style.display = "none"; });
      })(p);
      gRib.appendChild(p);
      if (s.missing) {
        var bx = (s.x0 + s.x1) / 2, by = (s.a.y0 + s.a.y1 + s.b.y0 + s.b.y1) / 4;
        gBadge.appendChild(el2("circle", { cx: bx, cy: by, r: 10, fill: "#fff", stroke: RED }));
        var tx = el2("text", { x: bx, y: by + 4, "text-anchor": "middle", "font-size": 12, fill: RED, "font-weight": 700 });
        tx.textContent = "?";
        gBadge.appendChild(tx);
      }
    }
    for (var id in LAY.pos) {
      var pp = LAY.pos[id];
      gNode.appendChild(el2("rect", { x: pp.x, y: pp.y, width: NW, height: Math.max(pp.h, 4), rx: 5, fill: INK }));
      var small = pp.h < 36, suffix = pp.miss ? " + ?" : "";
      var t1 = el2("text", { x: pp.x + NW / 2, y: pp.y + pp.h / 2 + (small ? 4 : -2),
                             "text-anchor": "middle", "font-size": small ? 12 : 13, fill: PAPER });
      /* a one-line label can be wider than a thin box; the ink halo
         keeps it readable where it spills onto a band */
      if (small) { t1.setAttribute("paint-order", "stroke"); t1.setAttribute("stroke", INK); t1.setAttribute("stroke-width", 3); }
      t1.textContent = small ? (pp.label + "  " + Math.round(pp.total) + unitS + suffix) : pp.label;
      gNode.appendChild(t1);
      if (!small) {
        var t2 = el2("text", { x: pp.x + NW / 2, y: pp.y + pp.h / 2 + 14,
                               "text-anchor": "middle", "font-size": 11, fill: SUB });
        t2.textContent = Math.round(pp.total) + unitS + suffix;
        gNode.appendChild(t2);
      }
    }
    svg.appendChild(gRib); svg.appendChild(gNode); svg.appendChild(gBadge);
    stage.appendChild(svg);
  }

  function render(el, data) {
    var nodes = (data && data.nodes) || [], all = (data && data.edges) || [];
    var unit = (window.keifuFlow && window.keifuFlow.unit) || "";
    var i, e, daySeen = {}, dayList = [], allDay = all.length > 0;
    for (i = 0; i < all.length; i++) {
      e = all[i];
      if (e.day == null) allDay = false;
      else if (!daySeen[e.day]) { daySeen[e.day] = 1; dayList.push(e.day); }
    }
    dayList.sort(function (a, b) { return a - b; });
    var sets = null;
    if (allDay && dayList.length > 1) {
      sets = [];
      for (i = 0; i < dayList.length; i++) {
        var d = dayList[i], list = [], label = null;
        for (var j = 0; j < all.length; j++) {
          if (all[j].day === d) {
            list.push(all[j]);
            if (!label && all[j].meta && all[j].meta.dayLabel) label = all[j].meta.dayLabel;
          }
        }
        sets.push({ day: d, label: label || ("day " + d), edges: list });
      }
    }
    el.innerHTML =
      '<div class="kf-flow-bar" style="overflow:hidden;margin:0 0 6px"></div>' +
      '<div class="kf-addon-stage"></div>' +
      '<p class="kf-addon-note" style="margin:6px 2px 0;font-size:12px;opacity:.75"></p>' +
      '<div class="kf-flow-tip" style="position:fixed;display:none;background:' + INK + ';color:' + PAPER +
      ';font-size:12px;line-height:1.6;padding:7px 10px;border-radius:6px;pointer-events:none;z-index:9;max-width:260px"></div>';
    var bar = el.querySelector(".kf-flow-bar"), stage = el.querySelector(".kf-addon-stage"),
        note = el.querySelector(".kf-addon-note"), tip = el.querySelector(".kf-flow-tip");
    var str = flowStrings();
    stage.addEventListener("mouseleave", function () { tip.style.display = "none"; });
    var st = el._kfFlow || (el._kfFlow = { id: 0, cur: null, set: 0 });
    if (st.set >= (sets ? sets.length : 1)) st.set = 0;

    var totalSpan = document.createElement("div");
    totalSpan.style.cssFloat = "right";
    totalSpan.style.fontSize = "13px";
    totalSpan.style.lineHeight = "32px";
    bar.appendChild(totalSpan);

    var btns = [];
    var show = function (idx, animate) {
      st.set = idx;
      for (var bi = 0; bi < btns.length; bi++) {
        var on = bi === idx;
        btns[bi].style.background = on ? "var(--kf-accent,#151516)" : "transparent";
        btns[bi].style.color = on ? "var(--kf-on-accent,#f7f7f8)" : "inherit";
        btns[bi].style.borderColor = on ? "transparent" : "var(--kf-border,#c9c9ce)";
      }
      var LAY = layout(nodes, sets ? sets[idx].edges : all);
      if (!LAY.ok) {
        note.textContent = str.cycle(LAY.cycle.map(function (cid) { return labelOf(nodes, cid); }));
        while (stage.firstChild) stage.removeChild(stage.firstChild);
        totalSpan.textContent = "";
        st.cur = null;
        return;
      }
      var msgs = [];
      if (LAY.missing) msgs.push(str.missingNote(LAY.missing));
      if (LAY.dropped) msgs.push(str.droppedNote(LAY.dropped));
      note.textContent = msgs.join(str.joiner);
      var unitS = unit ? " " + esc(unit) : "";
      var setTotal = function (v) {
        totalSpan.innerHTML = esc(str.total) + " <b style=\"font-size:20px\">" + Math.round(v) + "</b>" + unitS;
      };
      var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!animate || reduced || !st.cur) { draw(stage, LAY, nodes, unit, tip, str); setTotal(LAY.total); st.cur = LAY; return; }
      var from = st.cur, my = ++st.id, t0 = null;
      var frame = function (ts) {
        if (my !== st.id || !document.body.contains(el)) return;
        if (t0 === null) t0 = ts;
        var k = Math.min((ts - t0) / 600, 1), ez = 1 - Math.pow(1 - k, 3);
        var mid = lerpLayout(from, LAY, ez);
        draw(stage, mid, nodes, unit, tip, str);
        setTotal(mid.total);
        if (k < 1) requestAnimationFrame(frame); else st.cur = LAY;
      };
      requestAnimationFrame(frame);
    };

    if (sets) {
      var seg = document.createElement("div");
      seg.style.cssFloat = "left";
      sets.forEach(function (s, ix) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = s.label;
        b.style.cssText = "font:inherit;font-size:13px;padding:6px 14px;border:1px solid #c9c9ce;" +
          "background:transparent;color:inherit;cursor:pointer;border-radius:8px;margin-right:8px";
        b.addEventListener("click", function () { show(ix, true); });
        seg.appendChild(b);
        btns.push(b);
      });
      bar.appendChild(seg);
    }
    show(st.set, false);
  }

  var hostSet = window.keifuFlow || {};
  window.keifuFlow = { unit: hostSet.unit || "", lang: hostSet.lang || "", layout: layout, tipXY: tipXY };
  window.keifu.registerView({
    id: "flow",
    label: "Flow",
    when: function (data) {
      var edges = (data && data.edges) || [];
      for (var i = 0; i < edges.length; i++) {
        var q = edges[i].qty;
        if ((q != null && q !== "") || edges[i].missing != null) return true;
      }
      return flowStrings().needsQty;
    },
    render: render
  });
})();
