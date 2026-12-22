"use strict";
/* keifu-sankey.js — the Sankey view for keifu, as a separate file.
   Load it after keifu.js and it registers a "sankey" view through
   keifu.registerView; the core never grows, and hosts that do not
   need Sankey never pay for it. On data without quantities the view
   button stays visible but disabled, with the reason on it.
   Flow rule (the published recipe, docs/recipes/sankey.html):
   root flow = the root's own qty or 1; a child's flow is the sum,
   over each parent, of parent flow x edge qty. Edges without a
   usable qty count as 1 and are reported on the note line under the
   figure; revision-mixed data is folded to the latest chain and the
   folded parts are reported too; cyclic data is refused and named.
   The figure animates between days (650 ms, ease-out); under
   prefers-reduced-motion it is drawn in its final state.
   The add-on's own UI strings (the note line, the shared suffix)
   follow keifuSankey.lang when set, else the page's lang attribute,
   defaulting to Japanese; data words are never translated.
   Original implementation for this project; no code from any other
   diagram library is used or reproduced. ES5, zero dependencies. */
(function () {
  if (typeof window === "undefined" || !window.keifu) return;

  /* The add-on's own strings, as in keifu-flow.js: Japanese is the
     default; English is used when the host sets keifuSankey.lang or
     the page declares lang="en". Data words (node labels) are the
     host's and are never translated. */
  var STR = {
    ja: {
      sharedSuffix: "（共有）",
      cycle: function (names) { return "循環があるので描けません。関係する部品：" + names.join("・"); },
      dropped: function (n, names) { return "旧版 " + n + " 件は最新版に畳みました：" + names.join("・"); },
      assumed: function (n) { return "数量の無い辺 " + n + " 件を 1 として数えました"; },
      nonpos: function (n) { return "0 以下の数量の辺 " + n + " 件を 0 として描きました"; },
      joiner: "　",
      needsQty: "数量のあるデータで使えます (needs edges with qty)"
    },
    en: {
      sharedSuffix: " (shared)",
      cycle: function (names) { return "Cannot be drawn: the data contains a cycle. Parts involved: " + names.join(", "); },
      dropped: function (n, names) { return (n === 1 ? "1 older version was" : n + " older versions were") + " folded into the latest: " + names.join(", "); },
      assumed: function (n) { return (n === 1 ? "1 edge" : n + " edges") + " without a quantity counted as 1."; },
      nonpos: function (n) { return (n === 1 ? "1 edge" : n + " edges") + " with a quantity of 0 or less drawn as 0."; },
      joiner: " ",
      needsQty: "For data with quantities (needs edges with qty)"
    }
  };
  function sankeyLang() {
    var l = (typeof window !== "undefined" && window.keifuSankey && window.keifuSankey.lang) ||
      (typeof document !== "undefined" && document.documentElement && document.documentElement.lang) || "";
    l = String(l).toLowerCase().slice(0, 2);
    return STR[l] ? l : "ja";
  }
  function sankeyStrings() { return STR[sankeyLang()]; }

var KS = (function (global) {
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  var PALETTE = ["#a3762a", "#5f7d95", "#6d8155", "#8a6472", "#7a7a72"];

  function keifuSankey(data, opts) {
    opts = opts || {};
    var issues = [], dropped = [];
    var nodesIn = (data && data.nodes) || [], edgesIn = (data && data.edges) || [];
    var byId = Object.create(null), i, e, n;
    for (i = 0; i < nodesIn.length; i++) byId[nodesIn[i].id] = nodesIn[i];

    /* --- latest chain: resolve successors through derive edges --- */
    var succ = Object.create(null);
    for (i = 0; i < edgesIn.length; i++) if (edgesIn[i].type === "derive") succ[edgesIn[i].from] = edgesIn[i].to;
    function finalSucc(id) {
      var seen = {}, cur = id;
      while (succ[cur] && !seen[cur]) { seen[cur] = 1; cur = succ[cur]; }
      return cur === id ? null : cur;
    }
    var kept = Object.create(null);
    for (i = 0; i < nodesIn.length; i++) {
      n = nodesIn[i];
      if (n.superseded) dropped.push(n.id); else kept[n.id] = n;
    }
    /* --- derive cycles: a revision chain cannot loop --- */
    var dCyc = [];
    Object.keys(succ).forEach(function (start) {
      var path = [], pos = Object.create(null), cur = start;
      while (succ[cur] && pos[cur] === undefined) { pos[cur] = path.length; path.push(cur); cur = succ[cur]; }
      if (succ[cur] && pos[cur] !== undefined) {
        path.slice(pos[cur]).forEach(function (id) { if (dCyc.indexOf(id) < 0) dCyc.push(id); });
      }
    });
    if (dCyc.length) return { ok: false, cycle: dCyc, issues: issues, dropped: dropped,
                              flows: {}, edgeFlows: {}, shared: {}, svg: "" };

    /* --- composition edges, remapped to the latest chain --- */
    var best = Object.create(null); // JSON [from,to] -> edge (latest day wins)
    for (i = 0; i < edgesIn.length; i++) {
      e = edgesIn[i];
      if (e.type === "derive") continue;
      if (!byId[e.from] || !byId[e.to]) continue;
      if (byId[e.from].superseded) continue; // the old revision's own edges die with it
      var to = e.to;
      if (byId[to].superseded) {
        var s = finalSucc(to);
        if (!s || !kept[s]) continue; // discontinued part: the edge drops out
        to = s;
      }
      if (e.from === to) continue;
      var key = JSON.stringify([e.from, to]);
      var day = (typeof e.day === "number") ? e.day : -1;
      if (!best[key] || day >= (best[key]._day || -1)) {
        var q = (e.qty == null || !isFinite(Number(e.qty))) ? null : Number(e.qty);
        if (q === null) { issues.push({ kind: "qty-assumed", from: e.from, to: to, value: e.qty }); q = 1; }
        else if (q <= 0) issues.push({ kind: "qty-nonpositive", from: e.from, to: to, value: e.qty });
        best[key] = { from: e.from, to: to, qty: Math.max(0, q), _day: day };
      }
    }
    var edges = [];
    for (var k in best) if (Object.prototype.hasOwnProperty.call(best, k)) edges.push(best[k]);

    /* --- graph maps --- */
    var parents = Object.create(null), children = Object.create(null), ids = [];
    for (var id in kept) if (Object.prototype.hasOwnProperty.call(kept, id)) {
      parents[id] = []; children[id] = []; ids.push(id);
    }
    for (i = 0; i < edges.length; i++) {
      if (!kept[edges[i].from] || !kept[edges[i].to]) continue;
      parents[edges[i].to].push(edges[i]); children[edges[i].from].push(edges[i]);
    }
    /* --- topo order; refuse cycles --- */
    var indeg = Object.create(null), queue = [], order = [];
    ids.forEach(function (x) { indeg[x] = parents[x].length; if (!indeg[x]) queue.push(x); });
    while (queue.length) {
      var cur = queue.shift(); order.push(cur);
      children[cur].forEach(function (ed) { if (--indeg[ed.to] === 0) queue.push(ed.to); });
    }
    if (order.length !== ids.length) {
      var involved = ids.filter(function (x) { return order.indexOf(x) < 0; });
      return { ok: false, cycle: involved, issues: issues, dropped: dropped,
               flows: {}, edgeFlows: {}, shared: {}, svg: "" };
    }
    /* --- flows (the recipe rule) --- */
    var flows = Object.create(null), edgeFlows = Object.create(null);
    ids.forEach(function (x) {
      if (!parents[x].length) {
        var mq = kept[x].meta && kept[x].meta.qty;
        flows[x] = (mq != null && isFinite(Number(mq)) && Number(mq) >= 0) ? Number(mq) : 1;
      } else flows[x] = 0;
    });
    order.forEach(function (x) {
      children[x].forEach(function (ed) {
        var f = flows[x] * ed.qty;
        edgeFlows[JSON.stringify([ed.from, ed.to])] = f; flows[ed.to] += f;
      });
    });
    /* --- depth (longest path) and branch colours --- */
    var depth = Object.create(null);
    order.forEach(function (x) {
      var d = 0;
      parents[x].forEach(function (ed) { d = Math.max(d, depth[ed.from] + 1); });
      depth[x] = d;
    });
    function rootBranch(x) {
      if (depth[x] === 0) return null;
      if (depth[x] === 1) return x;
      var bs = Object.create(null), cnt = 0;
      parents[x].forEach(function (ed) { var b = rootBranch(ed.from); if (b && !bs[b]) { bs[b] = 1; cnt++; } });
      return cnt === 1 ? Object.keys(bs)[0] : "shared";
    }
    var branchOf = Object.create(null), shared = Object.create(null), bcolor = Object.create(null), bcount = 0;
    ids.forEach(function (x) {
      branchOf[x] = rootBranch(x);
      shared[x] = branchOf[x] === "shared";
      if (depth[x] === 1 && !(x in bcolor)) bcolor[x] = PALETTE[bcount++ % PALETTE.length];
    });
    function colOf(x) { return shared[x] ? "#7d7d84" : (bcolor[branchOf[x]] || "#151516"); }

    /* --- layout --- */
    var inSum = Object.create(null), outSum = Object.create(null), value = Object.create(null);
    ids.forEach(function (x) { inSum[x] = 0; outSum[x] = 0; });
    edges.forEach(function (ed) { var f = edgeFlows[JSON.stringify([ed.from, ed.to])]; outSum[ed.from] += f; inSum[ed.to] += f; });
    ids.forEach(function (x) { value[x] = Math.max(inSum[x], outSum[x]); if (!value[x]) value[x] = flows[x]; });
    /* Fit the tallest column to a target height: with a wide qty spread a
       fixed scale makes the figure thousands of px tall. Small data keeps
       the full scale; only the overflow is scaled down (gaps shrink too). */
    var sumByDepth = {};
    ids.forEach(function (x) { sumByDepth[depth[x]] = (sumByDepth[depth[x]] || 0) + value[x]; });
    var maxColSum = 0;
    Object.keys(sumByDepth).forEach(function (d) { if (sumByDepth[d] > maxColSum) maxColSum = sumByDepth[d]; });
    var SCALE = opts.scale || 23;
    if (maxColSum * SCALE > 540) SCALE = 540 / maxColSum;
    var GAP = Math.min(14, Math.max(4, SCALE * 0.6)), COLW = 218, X0 = 26, Y0 = 26, BARW = 16;
    var cols = {}, maxDepth = 0;
    ids.forEach(function (x) { (cols[depth[x]] = cols[depth[x]] || []).push(x); if (depth[x] > maxDepth) maxDepth = depth[x]; });
    var colIndex = Object.create(null);
    Object.keys(cols).sort(function (a, b) { return a - b; }).forEach(function (d) {
      var prev = cols[d - 1] || [], pIdx = {};
      prev.forEach(function (x, ix) { pIdx[x] = ix; });
      cols[d].sort(function (a, b) {
        function key(x) {
          if (!parents[x].length) return -1;
          var s = 0, c = 0;
          parents[x].forEach(function (ed) { if (pIdx[ed.from] != null) { s += pIdx[ed.from]; c++; } });
          return c ? s / c : 99;
        }
        return key(a) - key(b);
      });
      cols[d].forEach(function (x, ix) { colIndex[x] = ix; });
    });
    var posY = Object.create(null), H = 0;
    Object.keys(cols).forEach(function (d) {
      var y = Y0;
      cols[d].forEach(function (x) { posY[x] = y; y += value[x] * SCALE + GAP; });
      if (y - GAP > H) H = y - GAP;
    });
    H += Y0;
    var W = X0 * 2 + (maxDepth + 1) * COLW + 170;

    /* --- geometry (positions first; drawing and animation share it) --- */
    var outCur = Object.create(null), inCur = Object.create(null), geom = { W: W, H: H, nodes: Object.create(null), edges: [] };
    ids.forEach(function (x) { outCur[x] = posY[x]; inCur[x] = posY[x]; });
    order.forEach(function (x) {
      children[x].slice().sort(function (a, b) { return colIndex[a.to] - colIndex[b.to]; }).forEach(function (ed) {
        var f = edgeFlows[JSON.stringify([ed.from, ed.to])], t = f * SCALE;
        var g = { key: JSON.stringify([ed.from, ed.to]), from: ed.from, to: ed.to,
                  x1: X0 + depth[x] * COLW + BARW, y1: outCur[x],
                  x2: X0 + depth[ed.to] * COLW, y2: inCur[ed.to], t: t, color: colOf(ed.to) };
        outCur[x] += t; inCur[ed.to] += t;
        geom.edges.push(g);
      });
    });
    ids.forEach(function (x) {
      geom.nodes[x] = { x: X0 + depth[x] * COLW, y: posY[x], h: value[x] * SCALE,
                        color: colOf(x), label: (kept[x].label || x) + " ×" + flows[x] + (shared[x] ? sankeyStrings().sharedSuffix : "") };
    });
    return { ok: true, cycle: null, issues: issues, dropped: dropped,
             flows: flows, edgeFlows: edgeFlows, shared: shared,
             geom: geom };
  }

  /* Draw one geometry as an SVG string (animation frames lerp + draw). */
  keifuSankey.draw = function (geom) {
    var svg = ['<svg viewBox="0 0 ' + geom.W + ' ' + geom.H + '" xmlns="http://www.w3.org/2000/svg" role="img">'];
    geom.edges.forEach(function (g) {
      if (g.t <= 0.01) return;
      var mx = (g.x1 + g.x2) / 2, op = (g.opacity == null ? 0.32 : g.opacity);
      svg.push('<path d="M' + g.x1 + ',' + g.y1 + ' C' + mx + ',' + g.y1 + ' ' + mx + ',' + g.y2 + ' ' + g.x2 + ',' + g.y2 +
        ' L' + g.x2 + ',' + (g.y2 + g.t) + ' C' + mx + ',' + (g.y2 + g.t) + ' ' + mx + ',' + (g.y1 + g.t) + ' ' + g.x1 + ',' + (g.y1 + g.t) +
        ' Z" fill="' + g.color + '" opacity="' + op + '"/>');
    });
    Object.keys(geom.nodes).forEach(function (id) {
      var n = geom.nodes[id];
      if (n.h <= 0.01) return;
      var op = (n.opacity == null ? 0.92 : n.opacity);
      svg.push('<rect x="' + n.x + '" y="' + n.y + '" width="16" height="' + n.h + '" rx="2" fill="' + n.color + '" opacity="' + op + '"/>');
      svg.push('<text x="' + (n.x + 24) + '" y="' + (n.y + n.h / 2 + 4) + '" font-size="12.5" fill="currentColor" opacity="' +
        (n.opacity == null ? 1 : n.opacity) + '">' + esc(n.label) + '</text>');
    });
    svg.push('</svg>');
    return svg.join("");
  };

  /* Interpolate two geometries at t in [0,1] (enter: grow, leave: shrink). */
  keifuSankey.lerp = function (a, b, t) {
    function L(u, v) { return u + (v - u) * t; }
    var out = { W: L(a.W, b.W), H: L(a.H, b.H), nodes: Object.create(null), edges: [] };
    Object.keys(b.nodes).forEach(function (id) {
      var B = b.nodes[id], A = a.nodes[id];
      if (A) out.nodes[id] = { x: L(A.x, B.x), y: L(A.y, B.y), h: L(A.h, B.h), color: B.color, label: B.label, opacity: 0.92 };
      else out.nodes[id] = { x: B.x, y: B.y + B.h / 2, h: B.h * t, color: B.color, label: B.label, opacity: 0.92 * t };
    });
    Object.keys(a.nodes).forEach(function (id) {
      if (b.nodes[id]) return;
      var A = a.nodes[id];
      out.nodes[id] = { x: A.x, y: A.y + A.h / 2, h: A.h * (1 - t), color: A.color, label: A.label, opacity: 0.92 * (1 - t) };
    });
    var aE = {}, bE = {};
    a.edges.forEach(function (g) { aE[g.key] = g; });
    b.edges.forEach(function (g) { bE[g.key] = g; });
    Object.keys(bE).forEach(function (key) {
      var B = bE[key], A = aE[key];
      if (A) out.edges.push({ key: key, from: B.from, to: B.to, x1: L(A.x1, B.x1), y1: L(A.y1, B.y1),
                              x2: L(A.x2, B.x2), y2: L(A.y2, B.y2), t: L(A.t, B.t), color: B.color, opacity: 0.32 });
      else out.edges.push({ key: key, from: B.from, to: B.to, x1: B.x1, y1: B.y1 + B.t / 2,
                            x2: B.x2, y2: B.y2 + B.t / 2, t: B.t * t, color: B.color, opacity: 0.32 * t });
    });
    Object.keys(aE).forEach(function (key) {
      if (bE[key]) return;
      var A = aE[key];
      out.edges.push({ key: key, from: A.from, to: A.to, x1: A.x1, y1: A.y1 + A.t / 2,
                       x2: A.x2, y2: A.y2 + A.t / 2, t: A.t * (1 - t), color: A.color, opacity: 0.32 * (1 - t) });
    });
    return out;
  };

  /* An empty geometry (the grow-from-nothing start frame). */
  keifuSankey.empty = function () { return { W: 0, H: 0, nodes: Object.create(null), edges: [] }; };

  return keifuSankey;
})(window);

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function labelOf(nodes, id) {
    for (var i = 0; i < nodes.length; i++) if (nodes[i].id === id) return nodes[i].label || id;
    return id;
  }
  var hostSetS = window.keifuSankey || {};
  window.keifuSankey = { lang: hostSetS.lang || "" };
  window.keifu.registerView({
    id: "sankey",
    label: "Sankey",
    when: function (data) {
      for (var i = 0; i < data.edges.length; i++) {
        var e = data.edges[i];
        if (e.type !== "derive" && e.qty != null) return true;
      }
      return sankeyStrings().needsQty;
    },
    render: function (el, data) {
      var S = sankeyStrings();
      var r = KS({ nodes: data.nodes, edges: data.edges });
      el.innerHTML = '<div class="kf-addon-stage"></div><p class="kf-addon-note" style="margin:6px 2px 0;font-size:12px;opacity:.75"></p>';
      var stage = el.querySelector(".kf-addon-stage"), note = el.querySelector(".kf-addon-note");
      if (!r.ok) {
        note.textContent = S.cycle(r.cycle.map(function (id) { return labelOf(data.nodes, id); }));
        el._kfSankeyGeom = null;
        return;
      }
      var msgs = [];
      if (r.dropped.length) msgs.push(S.dropped(r.dropped.length,
        r.dropped.map(function (id) { return labelOf(data.nodes, id); })));
      var nAssume = 0, nNonpos = 0;
      r.issues.forEach(function (x) { if (x.kind === "qty-nonpositive") nNonpos++; else nAssume++; });
      if (nAssume) msgs.push(S.assumed(nAssume));
      if (nNonpos) msgs.push(S.nonpos(nNonpos));
      note.textContent = msgs.join(S.joiner);
      var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) { stage.innerHTML = KS.draw(r.geom); el._kfSankeyGeom = r.geom; return; }
      var st = el._kfSankeyAnim || (el._kfSankeyAnim = { id: 0 });
      var from = el._kfSankeyGeom || KS.empty(), to = r.geom, my = ++st.id, t0 = null;
      function frame(ts) {
        if (my !== st.id || !document.body.contains(el)) return;
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / 650, 1);
        stage.innerHTML = KS.draw(KS.lerp(from, to, easeOut(p)));
        if (p < 1) requestAnimationFrame(frame); else el._kfSankeyGeom = to;
      }
      requestAnimationFrame(frame);
    }
  });
})();
