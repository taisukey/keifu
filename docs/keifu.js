/* keifu （系譜） — nodes/edges JSON in, Graph / Cards / Tree out.
   Zero dependencies, no build step, single file.
   Original implementation, written for this project from its own earlier
   code (the Studio Tico LP graph and the chatmap templates). No code from
   any other graph library is used or reproduced; public API names are
   generic functional terms (mount / select / focus / fit).
   Spec: ../COMPONENT-SPEC.md — Roadmap: ../KEIFU-ROADMAP.md
     (Phase 1: programmatic control + viewport;
      Phase 2: layouts force/hierarchy/timeline, Barnes-Hut for large n;
      Phase 3: renderNode/renderDetail hooks, nodeStyle dict, tone presets;
      Phase 4: exportSVG, keyboard navigation)
   Usage: keifu.mount(el, data, opts)
     data: {nodes:[{id,label,kind,group,day,meta,superseded}],
            edges:[{from,to,qty,label,type,day}],
            events:[{day,text}] (optional),
            dates:[...] (optional labels for day indices)}
     opts: {strings:{...}, colors:{kindOrGroup: cssColor},
            onSelect(id), onHover(id|null), onDragEnd(id),
            onViewChange(view), onDayChange(day), view:"graph",
            layout:"force"|"hierarchy"|"timeline"|"layered"|"placed",
            tone:"std"|"dark"|"mono",
            nodeStyle:{kindOrGroup:{color,radius,shape}},
            renderNode(node,{color,radius,svgNS}) -> SVGElement,
            renderDetail(node,{children,parents}) -> string|Element}
   Returns a handle: {setData, select, focus, highlight, filter,
                      expand, collapse, fit, setLayout, setTone,
                      exportSVG, exportDOT, destroy}.
   Import entry points: keifu.fromMermaid(text), keifu.fromDOT(text) and
   keifu.fromTimeline(text) turn Mermaid flowchart / Graphviz DOT /
   plain-text timeline text into the same data shape (null when the
   text is outside the supported subset).
*/
(function (global) {
  "use strict";
  // Legacy bridges (inert where the modern API exists): Object.values
  // for pre-ES2017 engines, and touch/mouse translation for browsers
  // without Pointer Events (e.g. Safari before iOS 13), so the graph
  // stays draggable there instead of merely rendering.
  if (!Object.values) {
    Object.values = function (o) {
      return Object.keys(o).map(function (k) { return o[k]; });
    };
  }
  var HAS_POINTER = typeof window !== "undefined" && !!window.PointerEvent;
  var LEGACY_TOUCH = !HAS_POINTER && typeof window !== "undefined" &&
    ("ontouchstart" in window || (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0));
  function synthEvent(src, pointerId, x, y) {
    return {
      pointerId: pointerId, clientX: x, clientY: y, target: src.target,
      preventDefault: function () { if (src.preventDefault) src.preventDefault(); },
      stopPropagation: function () { if (src.stopPropagation) src.stopPropagation(); }
    };
  }
  function addPointer(el, type, fn) {
    if (HAS_POINTER) { el.addEventListener("pointer" + type, fn); return; }
    var target = (type === "move" || type === "up" || type === "cancel") ? window : el;
    if (LEGACY_TOUCH) {
      if (type === "enter" || type === "leave") return;
      var touchType = { down: "touchstart", move: "touchmove", up: "touchend", cancel: "touchcancel" }[type];
      target.addEventListener(touchType, function (e) {
        var i, t;
        for (i = 0; i < e.changedTouches.length; i++) {
          t = e.changedTouches[i];
          fn(synthEvent(e, t.identifier + 2, t.clientX, t.clientY));
        }
        // No blanket preventDefault here: the handlers decide per
        // gesture, so a vertical swipe on the graph's background can
        // still scroll the host page (see attachViewport).
      }, { passive: false });
    } else {
      var mouseType = { down: "mousedown", move: "mousemove", up: "mouseup", cancel: "mouseup", enter: "mouseover", leave: "mouseout" }[type];
      target.addEventListener(mouseType, function (e) { fn(synthEvent(e, 1, e.clientX, e.clientY)); });
    }
  }
  var NS = "http://www.w3.org/2000/svg";
  var DEFAULT_STRINGS = {
    graph: "Graph", cards: "Cards", tree: "Tree", matrix: "Matrix", fit: "Fit",
    zoomIn: "Zoom in", zoomOut: "Zoom out",
    composition: "Composition", whereUsed: "Where used",
    shared: "shared", superseded: "superseded", play: "▶", pause: "❚❚",
    search: "Search",
    /* counts is a function in the defaults so the English plurals
       come out right ("1 node · 1 edge · 1 day"); a host may still
       pass a "{n} nodes · {e} edges · {d} days" template string,
       which refreshCounts fills in as before. */
    counts: function (n, e, d) {
      return n + (n === 1 ? " node" : " nodes") + " · " +
        e + (e === 1 ? " edge" : " edges") + " · " +
        d + (d === 1 ? " day" : " days");
    },
    layoutForce: "Spread", layoutHierarchy: "Hierarchy", layoutTimeline: "Time", layoutLayered: "Layers", layoutPlaced: "Placed", layoutLabel: "Layout",
    depth: "Depth", depthAll: "All"
  };
  var PALETTE = ["#d97706", "#2563eb", "#dc2626", "#059669", "#7c3aed", "#0891b2", "#be185d", "#65a30d"];

  /* Added views: a separate file may register one extra view with
     keifu.registerView({ id, label, when, render }). when(data) returns
     true, or a string saying why the view is unavailable for this data
     (the view's button is then disabled and carries the string as its
     title). render(el, data) draws into the view body and may return an
     HTML string instead. data is { nodes, edges } — the ingested copies.
     The id must not reuse a built-in view's (graph / cards / tree /
     matrix); such a registration is refused, as is a malformed def. */
  var extraViews = [];
  function registerView(def) {
    if (!def || !def.id || typeof def.render !== "function") return;
    if (def.id === "graph" || def.id === "cards" || def.id === "tree" || def.id === "matrix") return;
    for (var i = 0; i < extraViews.length; i++) if (extraViews[i].id === def.id) { extraViews[i] = def; return; }
    extraViews.push(def);
  }

  var cssDone = false;
  function injectCSS() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement("style");
    s.textContent = [
      ".kf{font-size:13px;line-height:1.5;font-family:var(--kf-font,ui-monospace,SFMono-Regular,Menlo,monospace);font-weight:normal;font-style:normal;font-variant:normal;color:var(--kf-fg,inherit);background:var(--kf-bg,transparent)}",
      ".kf *{box-sizing:border-box}",
      ".kf-bar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px}",
      ".kf-laygrp{display:inline-flex;gap:6px;flex-wrap:nowrap;flex:none}",
      "@media (max-width:560px){.kf-laygrp{flex-wrap:wrap;max-width:100%}}",
      ".kf-date{white-space:nowrap;flex:none}",
      ".kf-bar.kf-strips{display:block}",
      ".kf-strip{display:flex;gap:6px;align-items:center;min-height:36px}",
      ".kf-strip>*{flex:none}",
      ".kf-strips .kf-laygrp{flex-wrap:nowrap;overflow-x:auto;max-width:100%}",
      ".kf-transport{display:flex;gap:6px;align-items:center;margin:8px 0}",
      ".kf-transport>*{flex:none}",
      ".kf-transport input[type=range]{width:200px}",
      "@media (max-width:560px){.kf-transport input[type=range]{flex:1 1 auto;width:auto;min-width:80px}}",
      ".kf-bar button{font:inherit;padding:6px 10px;border:1px solid var(--kf-border,#8886);border-radius:8px;background:transparent;color:inherit;cursor:pointer;flex:none}",
      ".kf-bar select{flex:none}",
      ".kf-bar button[aria-pressed='true']{background:var(--kf-accent,#151516);color:var(--kf-on-accent,#f7f7f8);border-color:transparent}",
      ".kf-bar button:disabled{opacity:.4;cursor:default}",
      ".kf svg{display:block;width:100%;height:auto;touch-action:none}",
      ".kf-stage{position:relative}",
      ".kf-mx-scroll{overflow:auto}",
      ".kf-zoom{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:4px}",
      ".kf-zoom button{font:inherit;width:28px;height:28px;line-height:1;padding:0;border:1px solid var(--kf-border,#8886);border-radius:6px;background:var(--kf-bg,#fff);color:inherit;cursor:pointer}",
      ".kf-zoom button:disabled{opacity:.35;cursor:default}",
      ".kf-zoom .kf-fitbtn{border-radius:50%}",
      ".kf-edge{stroke:var(--kf-edge,#999);stroke-width:1.2}",
      ".kf-edge.derive{stroke-dasharray:5 4}",
      ".kf-node{cursor:pointer}",
      ".kf-node .kf-dot{stroke:#fff;stroke-width:1.5}",
      ".kf-node text{fill:var(--kf-fg,inherit);font-size:11px;text-anchor:middle;pointer-events:none}",
      ".kf-node.dim,.kf-edge.dim{opacity:.15}",
      ".kf-node.ghost{opacity:.35}",
      ".kf-node.ghost .kf-dot{stroke-dasharray:3 3}",
      ".kf-node.df-same{opacity:.22}",
      ".kf-node.df-new .kf-dot{stroke:#059669;stroke-width:3.5}",
      ".kf-node.df-rep .kf-dot{stroke:#d97706;stroke-width:3.5}",
      ".kf-node.df-gone{opacity:.55}",
      ".kf-node.df-gone .kf-dot{stroke:#dc2626;stroke-width:2.5}",
      ".kf-node.df-gone text{text-decoration:line-through}",
      ".kf-node.df-unknown{opacity:.55}",
      ".kf-node.df-unknown .kf-dot{stroke:#8a8a8f;stroke-width:2.5;stroke-dasharray:4 3}",
      ".kf-node.df-new .kf-dot,.kf-node.df-rep .kf-dot,.kf-node.df-gone .kf-dot,.kf-node.df-unknown .kf-dot,.kf-node.df-same .kf-dot{fill:#dcdce0}",
      ".kf-edge.df-same{opacity:.15}",
      ".kf-edge.df-new{stroke:#059669;stroke-width:2.4}",
      ".kf-edge.df-gone{stroke:#dc2626;stroke-dasharray:4 4;opacity:.65}",
      ".kf-edge.df-unknown{opacity:.35}",
      ".kf-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}",
      ".kf-card{border:1px solid var(--kf-border,#8886);border-radius:10px;padding:8px 10px;cursor:pointer;text-align:left;background:transparent;color:inherit;font:inherit}",
      ".kf-card b{display:block;font-size:13px}",
      ".kf-card span{color:var(--kf-muted,#777);font-size:11px}",
      ".kf-group{grid-column:1/-1;font-size:11px;color:var(--kf-muted,#777);margin-top:6px}",
      ".kf-tree{font-size:13px}",
      ".kf-trow{padding:2px 0 2px 4px;cursor:pointer;white-space:nowrap}",
      ".kf-trow:focus-visible{outline:2px solid var(--kf-accent,#888);outline-offset:-2px}",
      ".kf-trow .kf-tog{display:inline-block;width:14px;color:var(--kf-muted,#777)}",
      ".kf-tkids{margin-left:16px;border-left:1px solid var(--kf-border,#8884);padding-left:6px}",
      ".kf-detail{border:1px solid var(--kf-border,#8886);border-radius:10px;padding:10px 12px;margin-top:8px}",
      ".kf-detail h4{margin:0 0 4px;font-size:13px}",
      ".kf-detail .kf-sec{margin-top:6px;font-size:11px;color:var(--kf-muted,#777)}",
      ".kf-detail ul{margin:2px 0 0;padding-left:16px}",
      ".kf-events{margin-top:8px;font-size:12px}",
      ".kf-events div{padding:2px 0}",
      ".kf-events b{margin-right:8px}",
      ".kf input[type=range]{width:170px;flex:none;accent-color:var(--kf-accent,#151516)}",
      ".kf-bar input[type=search]{font:inherit;padding:4px 10px;border:1px solid var(--kf-border,#8886);border-radius:999px;background:transparent;color:inherit;min-width:110px}",
      ".kf-search-n{font-size:11px;color:var(--kf-muted,#777);min-width:14px}",
      ".kf-counts{font-size:11px;color:var(--kf-muted,#777);margin-left:6px}",
      ".kf-bar select{font:inherit;padding:4px 6px;border:1px solid var(--kf-border,#8886);border-radius:999px;background:transparent;color:inherit}",
      ".kf .kf-thumb{width:60px;height:60px;display:block;margin:0 auto 6px}",
      ".kf-card.hit{border-color:var(--kf-accent,#151516);box-shadow:0 0 0 1px var(--kf-accent,#151516)}",
      ".kf-card.sel{border-color:var(--kf-accent,#151516);box-shadow:0 0 0 2px var(--kf-accent,#151516)}",
      ".kf-trow.sel{background:rgba(127,127,127,.16);font-weight:600}",
      ".kf[data-tone='dark']{--kf-fg:#eee;--kf-muted:#9a9a9a;--kf-border:#5558;--kf-edge:#8a8a8a;--kf-accent:#e8e8ea;--kf-on-accent:#151516}",
      ".kf[data-tone='mono']{--kf-muted:#8a8a8a;--kf-accent:#d9b400;--kf-on-accent:#151516}",
      "@keyframes kfSlideR{from{transform:translateX(26px);opacity:0}to{transform:none;opacity:1}}",
      "@keyframes kfSlideL{from{transform:translateX(-26px);opacity:0}to{transform:none;opacity:1}}",
      ".kf-slide-r{animation:kfSlideR .24s ease-out}",
      ".kf-slide-l{animation:kfSlideL .24s ease-out}",
      "@media (prefers-reduced-motion: reduce){.kf-slide-r,.kf-slide-l{animation:none}}"
    ].join("\n");
    document.head.appendChild(s);
  }

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }

  function mount(el, data, opts) {
    injectCSS();
    opts = opts || {};
    var S = Object.assign({}, DEFAULT_STRINGS, opts.strings || {});
    var root = document.createElement("div");
    root.className = "kf";
    root.dataset.tone = opts.tone || "std";
    el.appendChild(root);

    var W = 640, H = 420;
    var state = {
      view: opts.view || "graph", day: Infinity, selected: null,
      diff: (opts.diff && typeof opts.diff[0] === "number" && typeof opts.diff[1] === "number" && isFinite(opts.diff[0]) && isFinite(opts.diff[1])) ? { from: opts.diff[0], to: opts.diff[1] } : null,
      timer: null, raf: null,
      vb: { x: 0, y: 0, w: W }, mxZoom: 1,
      filterFn: null, collapsed: Object.create(null), highlightId: null,
      layout: opts.layout || "force", alpha: 1, tone: opts.tone || "std",
      themeColors: null, searchQ: "", morphLayout: null, morphRaf: null, scrollSel: false, depthMax: 0
    };
    var N = [], E = [], byId = Object.create(null), days = [];
    var evList = [];
    var ingestIssues = [];
    var colorCache = Object.create(null);
    var depthMap = Object.create(null);
    var svgEl = null;
    var zoomInBtn = null, zoomOutBtn = null;

    var GRAY_RAMP = ["#bbbbbb", "#999999", "#777777", "#555555", "#cccccc", "#888888"];
    function own(obj, key) {
      return obj && Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
    }
    /* nodeStyle resolves per property: kind -> group -> default */
    function styleProp(n, prop) {
      if (!opts.nodeStyle) return undefined;
      var v = own(own(opts.nodeStyle, n.kind), prop);
      if (v !== undefined) return v;
      v = own(own(opts.nodeStyle, n.group), prop);
      if (v !== undefined) return v;
      return own(own(opts.nodeStyle, "default"), prop);
    }
    function colorOf(n) {
      var key = n.group || n.kind || "";
      var sc = styleProp(n, "color");
      if (sc) return sc;
      var tc = own(state.themeColors, key);
      if (tc) return tc;
      var oc = own(opts.colors, key);
      if (oc) return oc;
      if (!colorCache[key]) {
        var idx = Object.keys(colorCache).length;
        colorCache[key] = state.tone === "mono" ? GRAY_RAMP[idx % GRAY_RAMP.length] : PALETTE[idx % PALETTE.length];
      }
      return colorCache[key];
    }
    /* Theming contract: a theme is {vars, colors}. vars are CSS custom
       properties (the --kf-* set) applied inline on the viewer root, so
       they outrank the tone presets; colors maps group/kind keys to node
       colours and sits between nodeStyle and opts.colors in precedence.
       Passing null clears both. Vars may be written with or without the
       leading "--". */
    var appliedVars = [];
    function applyThemeVars(theme) {
      appliedVars.forEach(function (k) { root.style.removeProperty(k); });
      appliedVars = [];
      state.themeColors = null;
      if (theme) {
        if (theme.vars) Object.keys(theme.vars).forEach(function (k) {
          var name = k.indexOf("--") === 0 ? k : "--" + k;
          root.style.setProperty(name, theme.vars[k]);
          appliedVars.push(name);
        });
        if (theme.colors) state.themeColors = theme.colors;
      }
      colorCache = Object.create(null);
    }
    function radiusOf(n) {
      var sr = styleProp(n, "radius");
      if (sr != null) return sr;
      var deg = childrenOf(n.id).length + parentsOf(n.id).length;
      return 12 + Math.min(8, deg * 1.2);
    }
    function childrenOf(id) { return E.filter(function (e) { return e.from === id; }); }
    function parentsOf(id) { return E.filter(function (e) { return e.to === id; }); }
    function dayOf(x) { return (x.day == null ? 0 : x.day); }

    function hiddenSet() {
      var hid = Object.create(null), q = Object.keys(state.collapsed);
      while (q.length) {
        var cur = q.shift();
        childrenOf(cur).forEach(function (e) {
          if (!hid[e.to]) { hid[e.to] = 1; q.push(e.to); }
        });
      }
      if (state.depthMax > 0) {
        N.forEach(function (n) { if ((depthMap[n.id] || 0) > state.depthMax) hid[n.id] = 1; });
      }
      return hid;
    }
    var _hid = Object.create(null);
    function visNode(n) {
      if (dayOf(n) > state.day) return false;
      if (_hid[n.id]) return false;
      if (state.filterFn && !state.filterFn(n)) return false;
      return true;
    }
    function visEdge(e) {
      return dayOf(e) <= state.day && byId[e.from] && byId[e.to] && visNode(byId[e.from]) && visNode(byId[e.to]);
    }
    function refreshVis() { _hid = hiddenSet(); }

    /* Door rule for the numeric fields (qty, day): a number, or a
       string that reads as one, coerces; anything else cannot be
       used and returns null for the caller to record. (Number("")
       is 0 and Number(true) is 1 — JS accidents, not readings.) */
    function numAtDoor(v) {
      if (typeof v === "number") return isFinite(v) ? v : null;
      if (typeof v === "string" && v.trim() !== "") { var n = Number(v); return isFinite(n) ? n : null; }
      return null;
    }

    function load(d, keepPos) {
      var prev = Object.create(null);
      if (keepPos) N.forEach(function (n) { prev[n.id] = n; });
      data = d || { nodes: [], edges: [] };
      ingestIssues = [];
      /* Grammar contract (core semantics, conformance fixture):
         grammar absent = 1; anything else is named in issues().
         The viewer keeps rendering — hosts that need a hard
         refusal read issues() — but nothing is silently dropped. */
      if (data.grammar != null && data.grammar !== 1)
        ingestIssues.push({ kind: "grammar", value: data.grammar });
      byId = Object.create(null); colorCache = Object.create(null);
      /* A field present but not an array cannot be read at all:
         recorded once, read as empty. */
      function field(name, kind) {
        var v = data[name];
        if (v == null) return [];
        if (!Array.isArray(v)) { ingestIssues.push({ kind: kind, value: v }); return []; }
        return v;
      }
      var rawNodes = field("nodes", "node");
      N = [];
      rawNodes.forEach(function (n, i) {
        /* An entry that is not an object, or carries no usable id,
           cannot be addressed by edges or the handle: dropped at
           the door and recorded, never kept as an unaddressable
           shadow in byId. Ids are read as strings — the door rule
           qty and day already follow — so a numeric id and a
           string endpoint name the same node everywhere (the
           strict comparisons in childrenOf/parentsOf included). */
        if (!n || typeof n !== "object") { ingestIssues.push({ kind: "node", value: n }); return; }
        var c = Object.assign({}, n);
        if (c.id == null || String(c.id) === "") { ingestIssues.push({ kind: "node", value: c.label }); return; }
        c.id = String(c.id);
        /* A repeated id cannot name two nodes: the first wins, later
           duplicates are dropped at the door and recorded, never
           silently shadowed in byId. */
        if (byId[c.id]) {
          ingestIssues.push({ kind: "duplicate-id", id: c.id, value: c.label });
          return;
        }
        /* day is a number, nothing else (same door rule as qty): a
           value that does not coerce is recorded and read as day 0,
           so it cannot open a NaN bucket in the day list. */
        if (c.day != null) { var nd = numAtDoor(c.day); if (nd != null) c.day = nd; else { ingestIssues.push({ kind: "day", id: c.id, value: n.day }); c.day = 0; } }
        var old = prev[c.id];
        if (old) { c.x = old.x; c.y = old.y; c.vx = old.vx; c.vy = old.vy; }
        else {
          var ang = (i / Math.max(1, rawNodes.length)) * Math.PI * 2;
          var rx = Math.min(270, 90 + rawNodes.length * 4);
          var ry = Math.min(180, 60 + rawNodes.length * 2.7);
          c.x = W / 2 + Math.cos(ang) * rx; c.y = H / 2 + Math.sin(ang) * ry;
          c.vx = 0; c.vy = 0;
        }
        c.drag = false;
        byId[c.id] = c; N.push(c);
      });
      E = [];
      field("edges", "edge").forEach(function (e) {
        if (!e || typeof e !== "object") { ingestIssues.push({ kind: "edge", value: e }); return; }
        var c = Object.assign({}, e);
        if (c.from != null) c.from = String(c.from);
        if (c.to != null) c.to = String(c.to);
        /* An edge naming a node that is not there cannot be drawn.
           It is dropped, never silently: recorded for the host in
           issues(), value naming the missing endpoint (from wins
           when both are missing). */
        if (!byId[c.from] || !byId[c.to]) {
          ingestIssues.push({ kind: "dangling-edge", from: c.from, to: c.to, value: byId[c.from] ? c.to : c.from });
          return;
        }
        if (c.day != null) { var ed = numAtDoor(c.day); if (ed != null) c.day = ed; else { ingestIssues.push({ kind: "day", from: c.from, to: c.to, value: e.day }); c.day = 0; } }
        /* qty is a count, nothing else: coerce at the door so a
           crafted dataset cannot smuggle markup into the detail
           panel (or any other rendering) through a string qty.
           A value that does not coerce is dropped from the edge,
           never silently: it is recorded for the host in issues(). */
        if (c.qty != null) { var q = numAtDoor(c.qty); if (q != null) { c.qty = q; if (q < 0) ingestIssues.push({ kind: "qty-negative", from: c.from, to: c.to, value: e.qty }); } else { c.qty = null; ingestIssues.push({ kind: "qty", from: c.from, to: c.to, value: e.qty }); } }
        /* missing-qty (keifu-tui / keifu-mcp grammar): the viewer
           does not compose quantities, so it names the edge in
           issues() instead of letting "not known yet" pass as a
           plain edge. Rendering continues. */
        if (c.missing != null) ingestIssues.push({ kind: "missing-qty", from: c.from, to: c.to, value: c.missing });
        E.push(c);
      });
      /* Events are normalised like nodes and edges: a day that
         does not coerce is recorded and read as day 0 (the event
         still shows, as a node with a bad day still shows); an
         entry with no text cannot be shown and is recorded. */
      evList = [];
      field("events", "event").forEach(function (ev) {
        if (!ev || typeof ev !== "object") { ingestIssues.push({ kind: "event", value: ev }); return; }
        if (ev.text == null || String(ev.text) === "") { ingestIssues.push({ kind: "event", value: ev.text }); return; }
        var c = { day: 0, text: String(ev.text) };
        if (ev.day != null) { var vd = numAtDoor(ev.day); if (vd != null) c.day = vd; else ingestIssues.push({ kind: "day", value: ev.day }); }
        evList.push(c);
      });
      var ds = Object.create(null);
      N.concat(E).forEach(function (x) { ds[dayOf(x)] = 1; });
      evList.forEach(function (ev) { ds[ev.day] = 1; });
      days = Object.keys(ds).map(Number).sort(function (a, b) { return a - b; });
      state.alpha = 1;
      if (state.selected && !byId[state.selected]) state.selected = null;
      if (state.highlightId && !byId[state.highlightId]) state.highlightId = null;
      Object.keys(state.collapsed).forEach(function (k) { if (!byId[k]) delete state.collapsed[k]; });
      depthMap = Object.create(null);
      var dq = [];
      N.forEach(function (n) { if (!parentsOf(n.id).length) { depthMap[n.id] = 0; dq.push(n.id); } });
      while (dq.length) {
        var cur2 = dq.shift();
        childrenOf(cur2).forEach(function (e) {
          if (depthMap[e.to] === undefined) { depthMap[e.to] = depthMap[cur2] + 1; dq.push(e.to); }
        });
      }
      N.forEach(function (n) {
        if (depthMap[n.id] === undefined) {
          depthMap[n.id] = 0;
          ingestIssues.push({ kind: "cycle", id: n.id });
        }
      });
      refreshVis();
      refreshCounts();
      refreshExtraBtns();
    }

    var bar = document.createElement("div"); bar.className = "kf-bar"; root.appendChild(bar);
    var transportBelow = opts.transport === "below";
    var toolsShown = opts.tools !== false;
    var stripViews = null, stripLay = null, stripSearch = null, stripMeta = null, transportEl = null;
    if (transportBelow) {
      bar.classList.add("kf-strips");
      stripViews = document.createElement("div"); stripViews.className = "kf-strip"; bar.appendChild(stripViews);
      stripLay = document.createElement("div"); stripLay.className = "kf-strip"; bar.appendChild(stripLay);
      if (toolsShown) {
        stripSearch = document.createElement("div"); stripSearch.className = "kf-strip"; bar.appendChild(stripSearch);
        stripMeta = document.createElement("div"); stripMeta.className = "kf-strip"; bar.appendChild(stripMeta);
      }
      transportEl = document.createElement("div"); transportEl.className = "kf-transport";
    }
    var viewBtns = Object.create(null);
    [["graph", S.graph], ["cards", S.cards], ["tree", S.tree], ["matrix", S.matrix]].concat(extraViews.map(function (d) { return [d.id, d.label]; })).forEach(function (pair) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = pair[1];
      b.setAttribute("aria-pressed", state.view === pair[0] ? "true" : "false");
      b.addEventListener("click", function () { setView(pair[0]); });
      viewBtns[pair[0]] = b; (stripViews || bar).appendChild(b);
    });
    var layGrp = document.createElement("span"); layGrp.className = "kf-laygrp";
    var laySel = document.createElement("select");
    laySel.className = "kf-layout";
    laySel.setAttribute("aria-label", S.layoutLabel);
    [["force", S.layoutForce], ["hierarchy", S.layoutHierarchy], ["timeline", S.layoutTimeline], ["layered", S.layoutLayered], ["placed", S.layoutPlaced]].forEach(function (pair) {
      var o = document.createElement("option");
      o.value = pair[0]; o.textContent = pair[1];
      laySel.appendChild(o);
    });
    laySel.value = state.layout;
    laySel.addEventListener("change", function () { applyLayout(laySel.value); });
    layGrp.appendChild(laySel);
    layGrp.style.display = state.view === "graph" ? "" : "none";
    (stripLay || bar).appendChild(layGrp);
    var playBtn = document.createElement("button"); playBtn.type = "button"; playBtn.textContent = S.play;
    playBtn.addEventListener("click", togglePlay);
    var slider = document.createElement("input"); slider.type = "range"; slider.min = 0; slider.step = 1;
    slider.addEventListener("input", function () { stopPlay(); setDay(days[Number(slider.value)], true); });
    var dateEl = document.createElement("span"); dateEl.className = "kf-date";
    (transportEl || bar).appendChild(playBtn); (transportEl || bar).appendChild(slider); (transportEl || bar).appendChild(dateEl);
    var searchInput = null, searchCount = null, countsEl = null, depthSel = null;
    if (toolsShown) {
      searchInput = document.createElement("input");
      searchInput.type = "search"; searchInput.className = "kf-search";
      searchInput.placeholder = S.search;
      searchInput.setAttribute("aria-label", S.search);
      searchCount = document.createElement("span");
      searchCount.className = "kf-search-n";
      searchCount.setAttribute("aria-live", "polite");
      (stripSearch || bar).appendChild(searchInput); (stripSearch || bar).appendChild(searchCount);
      countsEl = document.createElement("span");
      countsEl.className = "kf-counts";
      (stripMeta || bar).appendChild(countsEl);
      depthSel = document.createElement("select");
      depthSel.className = "kf-depth";
      depthSel.setAttribute("aria-label", S.depth);
      [[0, S.depth + ": " + S.depthAll], [1, S.depth + ": 1"], [2, S.depth + ": 2"],
       [3, S.depth + ": 3"], [4, S.depth + ": 4"], [5, S.depth + ": 5"]].forEach(function (pair) {
        var o = document.createElement("option");
        o.value = pair[0]; o.textContent = pair[1];
        depthSel.appendChild(o);
      });
      depthSel.addEventListener("change", function () {
        state.depthMax = Number(depthSel.value);
        renderBody();
      });
      (stripMeta || bar).appendChild(depthSel);
    }
    function refreshCounts() {
      if (!countsEl) return;
      countsEl.textContent = typeof S.counts === "function"
        ? S.counts(N.length, E.length, days.length)
        : S.counts.replace("{n}", N.length).replace("{e}", E.length).replace("{d}", days.length);
    }
    function hitNode(n, q) {
      return n.label.toLowerCase().indexOf(q) >= 0 ||
        String(n.id).toLowerCase().indexOf(q) >= 0 ||
        (n.group != null && String(n.group).toLowerCase().indexOf(q) >= 0);
    }
    function searchMatches() {
      var q = state.searchQ;
      if (!q) return [];
      return N.filter(function (n) { return visNode(n) && hitNode(n, q); });
    }
    function applySearch() {
      if (searchCount) searchCount.textContent = state.searchQ ? String(searchMatches().length) : "";
      if (state.view === "graph") applyDim(); else renderBody();
    }
    if (searchInput) searchInput.addEventListener("input", function () {
      state.searchQ = searchInput.value.replace(/^\s+|\s+$/g, "").toLowerCase();
      applySearch();
    });
    if (searchInput) searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var ms = searchMatches();
        if (ms.length) { if (state.view === "graph") focusOn(ms[0].id); else select(ms[0].id, true); }
      } else if (e.key === "Escape" || e.key === "Esc") {
        searchInput.value = ""; state.searchQ = ""; applySearch();
      }
    });
    root.setAttribute("tabindex", "0");
    root.setAttribute("aria-label", "keifu viewer (arrow keys move the selection, Enter focuses)");
    root.addEventListener("keydown", function (e) {
      if (state.view !== "graph") return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "BUTTON" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT" || e.target.isContentEditable)) return;
      var dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (e.key === "Enter" && state.selected) { e.preventDefault(); focusOn(state.selected); return; }
      var d = dirs[e.key];
      if (!d) return;
      e.preventDefault();
      var vis = N.filter(visNode);
      if (!vis.length) return;
      var cur = state.selected ? byId[state.selected] : null;
      if (!cur || !visNode(cur)) { select(vis[0].id, true); return; }
      var best = null, bestScore = Infinity;
      vis.forEach(function (n) {
        if (n === cur) return;
        var dx = n.x - cur.x, dy = n.y - cur.y;
        var primary = dx * d[0] + dy * d[1];
        if (primary <= 4) return;
        var perp = Math.abs(dx * d[1] - dy * d[0]);
        var score = primary + perp * 2;
        if (score < bestScore) { bestScore = score; best = n; }
      });
      if (best) select(best.id, true);
    });
    var body = document.createElement("div"); root.appendChild(body);
    if (transportEl) root.appendChild(transportEl);
    var detail = document.createElement("div"); root.appendChild(detail);
    var eventsBox = document.createElement("div"); eventsBox.className = "kf-events"; root.appendChild(eventsBox);

    function dayLabel(d) {
      if (data.dates && data.dates[d] != null) return data.dates[d];
      return "day " + d;
    }
    function setDay(d, fire) {
      var changed = state.day !== d;
      state.day = d;
      var idx = days.indexOf(d);
      slider.max = Math.max(0, days.length - 1);
      slider.value = idx < 0 ? days.length - 1 : idx;
      dateEl.textContent = (d === Infinity || idx < 0) ? "" : dayLabel(d);
      renderBody(); renderEvents();
      if (fire && changed && opts.onDayChange) opts.onDayChange(d);
    }
    function stopPlay() { if (state.timer) { clearInterval(state.timer); state.timer = null; playBtn.textContent = S.play; } }
    function togglePlay() {
      if (state.timer) { stopPlay(); return; }
      if (motionReduced()) { /* no auto-advance under reduced motion: jump to the last day */
        if (days.length) setDay(days[days.length - 1], true);
        return;
      }
      playBtn.textContent = S.pause;
      var i = days.indexOf(state.day); if (i < 0 || i >= days.length - 1) i = -1;
      state.timer = setInterval(function () {
        i++;
        if (i >= days.length) { stopPlay(); return; }
        setDay(days[i], true);
      }, 900);
    }
    function renderEvents() {
      if (!evList.length) { eventsBox.innerHTML = ""; return; }
      eventsBox.innerHTML = evList.filter(function (ev) { return ev.day <= state.day; })
        .map(function (ev) { return "<div><b>" + esc(dayLabel(ev.day)) + "</b>" + esc(ev.text) + "</div>"; }).join("");
    }
    var VIEW_ORDER = Object.create(null);
    VIEW_ORDER.graph = 0; VIEW_ORDER.cards = 1; VIEW_ORDER.tree = 2; VIEW_ORDER.matrix = 3;
    extraViews.forEach(function (d, i) { VIEW_ORDER[d.id] = 4 + i; });
    function applyLayout(name) {
      if (["force", "hierarchy", "timeline", "layered", "placed"].indexOf(name) < 0) return;
      state.layout = name;
      laySel.value = name;
      if (state.view === "graph") renderBody();
    }
    function setView(v) {
      var changed = state.view !== v;
      var dir = changed ? Math.sign(VIEW_ORDER[v] - VIEW_ORDER[state.view]) : 0;
      state.view = v;
      if (changed) state.scrollSel = true;
      Object.keys(viewBtns).forEach(function (k) { viewBtns[k].setAttribute("aria-pressed", k === v ? "true" : "false"); });
      layGrp.style.display = v === "graph" ? "" : "none";
      renderBody();
      if (changed && dir) {
        body.classList.remove("kf-slide-r", "kf-slide-l");
        void body.offsetWidth;
        body.classList.add(dir > 0 ? "kf-slide-r" : "kf-slide-l");
      }
      if (changed && opts.onViewChange) opts.onViewChange(v);
    }

    function applyView() {
      if (!svgEl) return;
      var h = state.vb.w * H / W;
      svgEl.setAttribute("viewBox", state.vb.x + " " + state.vb.y + " " + state.vb.w + " " + h);
      if (zoomInBtn) {
        zoomInBtn.disabled = state.vb.w <= W / 8 + 0.01;
        zoomOutBtn.disabled = state.vb.w >= W * 2.5 - 0.01;
      }
    }
    function zoomStep(f) {
      var h = state.vb.w * H / W;
      var cx = state.vb.x + state.vb.w / 2, cy = state.vb.y + h / 2;
      var nw = Math.min(W * 2.5, Math.max(W / 8, state.vb.w * f));
      var s = nw / state.vb.w;
      state.vb.x = cx - (cx - state.vb.x) * s;
      state.vb.y = cy - (cy - state.vb.y) * s;
      state.vb.w = nw;
      applyView();
    }
    function fit() {
      if (state.view === "matrix") {
        if (state.mxZoom !== 1) { state.mxZoom = 1; renderBody(); }
        return;
      }
      state.vb = { x: 0, y: 0, w: W };
      applyView();
    }
    function toSVG(svg, clientX, clientY) {
      var pt = svg.createSVGPoint(); pt.x = clientX; pt.y = clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }
    function attachViewport(svg) {
      svg.addEventListener("wheel", function (e) {
        e.preventDefault();
        var c = toSVG(svg, e.clientX, e.clientY);
        var factor = e.deltaY > 0 ? 1.12 : 0.89;
        var nw = Math.min(W * 2.5, Math.max(W / 8, state.vb.w * factor));
        var s = nw / state.vb.w;
        state.vb.x = c.x - (c.x - state.vb.x) * s;
        state.vb.y = c.y - (c.y - state.vb.y) * s;
        state.vb.w = nw;
        applyView();
      }, { passive: false });
      var pan = null, pointers = Object.create(null), pinchD = 0;
      // Legacy touch only: a background touch starts as a pan
      // *candidate*. Until its direction is clear the page may still
      // scroll; a vertical-dominant move yields the gesture to the
      // page, a horizontal-dominant one claims it as a pan. (Native
      // Pointer Events need none of this: touch-action:none in the
      // stylesheet already gives the graph the gesture.)
      var panCand = null, yielded = Object.create(null);
      addPointer(svg, "down", function (e) {
        pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (Object.keys(pointers).length === 2) {
          var ps = Object.values(pointers);
          pinchD = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
          pan = null; panCand = null;
        } else if (e.target === svg) {
          if (LEGACY_TOUCH) panCand = { id: e.pointerId, x: e.clientX, y: e.clientY, vb: Object.assign({}, state.vb) };
          else pan = { x: e.clientX, y: e.clientY, vb: Object.assign({}, state.vb) };
        }
      });
      addPointer(svg, "move", function (e) {
        if (yielded[e.pointerId]) return;
        if (pointers[e.pointerId]) pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (panCand && e.pointerId === panCand.id) {
          var cdx = e.clientX - panCand.x, cdy = e.clientY - panCand.y;
          if (Math.abs(cdx) < 8 && Math.abs(cdy) < 8) return;
          if (Math.abs(cdy) > Math.abs(cdx)) {
            yielded[e.pointerId] = 1;
            delete pointers[e.pointerId];
            panCand = null;
            return;
          }
          pan = { x: panCand.x, y: panCand.y, vb: panCand.vb };
          panCand = null;
        }
        var ids = Object.keys(pointers);
        if (ids.length === 2 && pinchD > 0) {
          if (!HAS_POINTER) e.preventDefault();
          var ps2 = Object.values(pointers);
          var d = Math.hypot(ps2[0].x - ps2[1].x, ps2[0].y - ps2[1].y);
          var c = toSVG(svg, (ps2[0].x + ps2[1].x) / 2, (ps2[0].y + ps2[1].y) / 2);
          var nw = Math.min(W * 2.5, Math.max(W / 8, state.vb.w * pinchD / Math.max(20, d)));
          var s = nw / state.vb.w;
          state.vb.x = c.x - (c.x - state.vb.x) * s;
          state.vb.y = c.y - (c.y - state.vb.y) * s;
          state.vb.w = nw;
          pinchD = d;
          applyView();
          return;
        }
        if (!pan) return;
        if (!HAS_POINTER) e.preventDefault();
        var rect = svg.getBoundingClientRect();
        var scale = state.vb.w / rect.width;
        state.vb.x = pan.vb.x - (e.clientX - pan.x) * scale;
        state.vb.y = pan.vb.y - (e.clientY - pan.y) * scale;
        applyView();
      });
      function endPointer(e) { delete pointers[e.pointerId]; delete yielded[e.pointerId]; if (panCand && panCand.id === e.pointerId) panCand = null; if (!Object.keys(pointers).length) { pan = null; pinchD = 0; } }
      addPointer(svg, "up", endPointer);
      addPointer(svg, "cancel", endPointer);
    }

    function computeLayout(vis) {
      var i, n;
        function depth(id, visiting) {
          if (memo[id] != null) return memo[id];
          if (visiting[id]) return -1;
          visiting[id] = 1;
          var d = 0;
          parentsOf(id).forEach(function (e) {
            if (!byId[e.from] || !visNode(byId[e.from])) return;
            var pd = depth(e.from, visiting);
            if (pd >= 0) d = Math.max(d, pd + 1);
          });
          delete visiting[id];
          memo[id] = d; return d;
        }
      if (state.layout === "layered") {
        /* Columns by group in first-appearance order, barycenter
           sweeps to reduce edge crossings. */
        var cols = [], colOf = Object.create(null);
        vis.forEach(function (nd) {
          var g = nd.group || "";
          if (colOf[g] == null) { colOf[g] = cols.length; cols.push([]); }
          cols[colOf[g]].push(nd);
        });
        var idx = Object.create(null);
        var reindex = function () { cols.forEach(function (col) { col.forEach(function (nd, j) { idx[nd.id] = j; }); }); };
        reindex();
        var nbrs = Object.create(null);
        vis.forEach(function (nd) { nbrs[nd.id] = []; });
        E.forEach(function (e) {
          if (!byId[e.from] || !byId[e.to] || !visNode(byId[e.from]) || !visNode(byId[e.to])) return;
          nbrs[e.from].push(e.to); nbrs[e.to].push(e.from);
        });
        var keyOf = function (nd) {
          var ns = nbrs[nd.id]; if (!ns.length) return idx[nd.id];
          var s = 0;
          ns.forEach(function (id) { var c = cols[colOf[byId[id].group || ""]]; s += c.length > 1 ? idx[id] / (c.length - 1) : 0.5; });
          return s / ns.length;
        };
        for (var sweep = 0; sweep < 4; sweep++) {
          var order2 = sweep % 2 ? cols.slice().reverse() : cols;
          order2.forEach(function (col) {
            col.sort(function (a, b) { return keyOf(a) - keyOf(b); });
            reindex();
          });
        }
        cols.forEach(function (col, ci) {
          var x = cols.length <= 1 ? W / 2 : 70 + ci * (W - 140) / (cols.length - 1);
          col.forEach(function (nd, j) {
            nd.x = x; nd.y = (j + 0.5) * H / col.length;
            nd.vx = 0; nd.vy = 0;
          });
        });
      } else if (state.layout === "hierarchy") {
        var memo = Object.create(null);
        var levels = Object.create(null), maxD = 0;
        vis.forEach(function (nd) { var d = depth(nd.id, Object.create(null)); maxD = Math.max(maxD, d); (levels[d] = levels[d] || []).push(nd); });
        Object.keys(levels).forEach(function (dk) {
          var lv = levels[dk];
          lv.sort(function (a, b) { return a.label < b.label ? -1 : (a.label > b.label ? 1 : 0); });
          var rowH = maxD > 0 ? Math.min(120, (H - 110) / maxD) : 0;
          lv.forEach(function (nd, j) {
            nd.x = (j + 0.5) * W / lv.length;
            nd.y = maxD > 0 ? 56 + Number(dk) * rowH : H / 2;
            nd.vx = 0; nd.vy = 0;
          });
        });
      } else if (state.layout === "timeline") {
        var byDay = Object.create(null);
        vis.forEach(function (nd) { (byDay[dayOf(nd)] = byDay[dayOf(nd)] || []).push(nd); });
        Object.keys(byDay).forEach(function (dk) {
          var idx = days.indexOf(Number(dk));
          var x = days.length <= 1 ? W / 2 : 64 + (idx < 0 ? 0 : idx) * (W - 128) / (days.length - 1);
          var col = byDay[dk];
          col.forEach(function (nd, j) {
            nd.x = x; nd.y = (j + 0.5) * H / col.length;
            nd.vx = 0; nd.vy = 0;
          });
        });
      } else if (state.layout === "placed") {
        /* Nodes with meta.pos [x, y] are placed by those coordinates
           (y up, normalised into the stage); the rest go on a circle. */
        var placed = [], unplaced = [];
        vis.forEach(function (nd) {
          if (nd.meta && nd.meta.pos && nd.meta.pos.length >= 2) placed.push(nd); else unplaced.push(nd);
        });
        if (placed.length) {
          var mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity;
          placed.forEach(function (nd) {
            mnx = Math.min(mnx, nd.meta.pos[0]); mxx = Math.max(mxx, nd.meta.pos[0]);
            mny = Math.min(mny, nd.meta.pos[1]); mxy = Math.max(mxy, nd.meta.pos[1]);
          });
          var sx = mxx > mnx ? (W - 120) / (mxx - mnx) : 0, sy = mxy > mny ? (H - 92) / (mxy - mny) : 0;
          placed.forEach(function (nd) {
            nd.x = sx ? 60 + (nd.meta.pos[0] - mnx) * sx : W / 2;
            nd.y = sy ? 46 + (mxy - nd.meta.pos[1]) * sy : H / 2;
            nd.vx = 0; nd.vy = 0;
          });
        }
        unplaced.forEach(function (nd, j) {
          var a = unplaced.length <= 1 ? -Math.PI / 2 : (j / unplaced.length) * Math.PI * 2 - Math.PI / 2;
          nd.x = W / 2 + Math.cos(a) * Math.min(W, H) * 0.3;
          nd.y = H / 2 + Math.sin(a) * Math.min(W, H) * 0.3;
          nd.vx = 0; nd.vy = 0;
        });
      }
    }

    var edgeEls = [], nodeEls = [];
    var diffClass = Object.create(null);
    function computeDiff() {
      diffClass = Object.create(null);
      if (!state.diff) return;
      var lo = Math.min(state.diff.from, state.diff.to), hi = Math.max(state.diff.from, state.diff.to);
      var inWin = function (d) { return d != null && d > lo && d <= hi; };
      N.forEach(function (n) {
        if (n.day > hi) { diffClass[n.id] = "future"; return; }
        if (inWin(n.day)) { diffClass[n.id] = "new"; return; }
        var hasSucc = false, succInWin = false;
        E.forEach(function (e) {
          if (e.type === "derive" && e.from === n.id) {
            hasSucc = true;
            if (inWin(e.day)) succInWin = true;
          }
        });
        if (succInWin) { diffClass[n.id] = "rep"; return; }
        var out = n.meta && n.meta.out;
        if (!hasSucc && out != null && inWin(out)) { diffClass[n.id] = "gone"; return; }
        if (!hasSucc && out == null && n.superseded) {
          diffClass[n.id] = (days.length && lo <= n.day && hi >= days[days.length - 1]) ? "gone" : "unknown";
          return;
        }
        diffClass[n.id] = "same";
      });
    }
    function renderGraph() {
      computeDiff();
      if (state.morphRaf) { cancelAnimationFrame(state.morphRaf); state.morphRaf = null; }
      var kfLastGroup = null;
      if (state.layout === "layered") {
        var kfSeen = Object.create(null);
        N.forEach(function (n) { if (!visNode(n)) return; var g = n.group || ""; if (!kfSeen[g]) { kfSeen[g] = 1; kfLastGroup = g; } });
      }
      body.innerHTML = "";
      var svg = document.createElementNS(NS, "svg");
      svgEl = svg;
      svg.setAttribute("role", "img");
      edgeEls = []; nodeEls = [];
      E.forEach(function (e) {
        if (!visEdge(e)) return;
        var ln = document.createElementNS(NS, "line");
        var eCls = "kf-edge" + (e.type === "derive" ? " derive" : "");
        if (state.diff) {
          var lo2 = Math.min(state.diff.from, state.diff.to), hi2 = Math.max(state.diff.from, state.diff.to);
          var ca = diffClass[e.from], cb = diffClass[e.to];
          if (e.day != null && e.day > lo2 && e.day <= hi2) eCls += " df-new";
          else if (ca === "gone" || cb === "gone") eCls += " df-gone";
          else if (ca === "unknown" || cb === "unknown") eCls += " df-unknown";
          else if (ca === "same" && cb === "same") eCls += " df-same";
        }
        ln.setAttribute("class", eCls);
        svg.appendChild(ln);
        var item = { el: ln, a: byId[e.from], b: byId[e.to], label: null };
        if (e.qty != null || e.label) {
          var t = document.createElementNS(NS, "text");
          t.setAttribute("font-size", "10"); t.setAttribute("text-anchor", "middle");
          t.setAttribute("fill", "var(--kf-muted,#777)");
          t.textContent = e.qty != null ? "×" + e.qty : e.label;
          svg.appendChild(t); item.label = t;
        }
        edgeEls.push(item);
      });
      N.forEach(function (n) {
        if (!visNode(n)) return;
        var g = document.createElementNS(NS, "g");
        var dc = state.diff ? diffClass[n.id] : null;
        g.setAttribute("class", "kf-node" + (n.superseded ? " ghost" : "") + (dc ? " df-" + dc : ""));
        var r = radiusOf(n), inner = null;
        var labelEl = null;
        if (opts.renderNode) {
          try { inner = opts.renderNode(n, { color: colorOf(n), radius: r, svgNS: NS }); } catch (err) { inner = null; }
        }
        if (inner) {
          g.appendChild(inner);
        } else {
          var shapeKind = styleProp(n, "shape"), shape;
          if (shapeKind === "rect") {
            shape = document.createElementNS(NS, "rect");
            shape.setAttribute("x", -r); shape.setAttribute("y", -r * 0.72);
            shape.setAttribute("width", r * 2); shape.setAttribute("height", r * 1.44);
            shape.setAttribute("rx", 4);
          } else if (shapeKind === "diamond") {
            shape = document.createElementNS(NS, "polygon");
            shape.setAttribute("points", "0," + (-r) + " " + r + ",0 0," + r + " " + (-r) + ",0");
          } else {
            shape = document.createElementNS(NS, "circle");
            shape.setAttribute("r", r);
          }
          shape.setAttribute("fill", colorOf(n));
          shape.setAttribute("class", "kf-dot");
          var t = document.createElementNS(NS, "text");
          if (state.layout === "layered") {
            var isCirc = shape.nodeName.toLowerCase() === "circle";
            var effR = isCirc ? Math.min(r, 9) : r;
            if (isCirc) shape.setAttribute("r", effR);
            t.textContent = n.label.length > 18 ? n.label.slice(0, 17) + "…" : n.label;
            if ((n.group || "") === kfLastGroup) {
              t.setAttribute("x", -(effR + 6)); t.style.textAnchor = "end";
            } else {
              t.setAttribute("x", effR + 6); t.style.textAnchor = "start";
            }
            t.setAttribute("y", 4); t.style.fontSize = "10px";
          } else {
            t.textContent = n.label;
            t.setAttribute("y", r + 13);
            labelEl = t;
          }
          g.appendChild(shape); g.appendChild(t);
          if (dc && dc !== "same") {
            var bd = document.createElementNS(NS, "text");
            bd.setAttribute("x", r + 3); bd.setAttribute("y", -r - 1);
            bd.setAttribute("font-size", "13"); bd.setAttribute("font-weight", "700");
            bd.setAttribute("fill", dc === "new" ? "#059669" : dc === "rep" ? "#d97706" : dc === "unknown" ? "#8a8a8f" : "#dc2626");
            bd.textContent = dc === "new" ? "+" : dc === "rep" ? "\u21bb" : dc === "unknown" ? "?" : "\u2212";
            g.appendChild(bd);
          }
        }
        svg.appendChild(g);
        nodeEls.push({ el: g, n: n, label: labelEl });
        attachDrag(g, n, svg);
        addPointer(g, "enter", function () { if (opts.onHover) opts.onHover(n.id); });
        addPointer(g, "leave", function () { if (opts.onHover) opts.onHover(null); });
      });
      var stage = document.createElement("div");
      stage.className = "kf-stage";
      stage.appendChild(svg);
      var zoomBox = document.createElement("div");
      zoomBox.className = "kf-zoom";
      zoomInBtn = document.createElement("button");
      zoomInBtn.type = "button"; zoomInBtn.textContent = "+";
      zoomInBtn.setAttribute("aria-label", S.zoomIn);
      zoomInBtn.addEventListener("click", function () { zoomStep(0.8); });
      zoomOutBtn = document.createElement("button");
      zoomOutBtn.type = "button"; zoomOutBtn.textContent = "−";
      zoomOutBtn.setAttribute("aria-label", S.zoomOut);
      zoomOutBtn.addEventListener("click", function () { zoomStep(1.25); });
      var fitBtnG = document.createElement("button");
      fitBtnG.type = "button"; fitBtnG.className = "kf-fitbtn"; fitBtnG.textContent = "\u2302";
      fitBtnG.setAttribute("aria-label", S.fit); fitBtnG.title = S.fit;
      fitBtnG.addEventListener("click", function () { fit(); });
      zoomBox.appendChild(fitBtnG); zoomBox.appendChild(zoomInBtn); zoomBox.appendChild(zoomOutBtn);
      stage.appendChild(zoomBox);
      body.appendChild(stage);
      attachViewport(svg);
      applyView();
      applyDim();
      if (state.layout === "force") { draw(); kick(); }
      else {
        var vis = N.filter(visNode);
        var prev = null;
        if (state.morphLayout !== state.layout && !motionReduced()) {
          prev = Object.create(null);
          vis.forEach(function (n) { prev[n.id] = { x: n.x, y: n.y }; });
        }
        computeLayout(vis);
        var layChanged = state.morphLayout !== state.layout;
        state.morphLayout = state.layout;
        if (prev) startMorph(vis, prev);
        else { draw(); if (layChanged && state.selected) centreOn(state.selected); }
      }
    }
    function startMorph(vis, prev) {
      /* Layout switches morph instead of jump-cutting: nodes glide from
         wherever they were to the new layout's targets over ~550 ms
         (easeInOutCubic). Only called when the layout actually changed
         and reduced motion is off — day scrubbing and re-renders stay
         instant. A node with no previous position starts at its target. */
      if (state.morphRaf) cancelAnimationFrame(state.morphRaf);
      var targets = Object.create(null);
      vis.forEach(function (n) {
        targets[n.id] = { x: n.x, y: n.y };
        if (prev[n.id]) { n.x = prev[n.id].x; n.y = prev[n.id].y; }
      });
      draw();
      var t0 = null, DUR = 550;
      function frame(ts) {
        if (t0 == null) t0 = ts;
        var t = Math.min(1, (ts - t0) / DUR);
        var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        vis.forEach(function (n) {
          var tg = targets[n.id], pv = prev[n.id];
          if (!pv) return;
          n.x = pv.x + (tg.x - pv.x) * e;
          n.y = pv.y + (tg.y - pv.y) * e;
        });
        draw();
        if (t < 1) state.morphRaf = requestAnimationFrame(frame);
        else { state.morphRaf = null; resolveLabels(); if (state.selected) centreOn(state.selected); }
      }
      state.morphRaf = requestAnimationFrame(frame);
    }
    function labelWidth(s) {
      /* Estimated advance width at the 11px label size: wide glyphs
         (CJK etc.) count a full em, the rest about 0.56em. Deliberately
         a touch generous so borderline pairs still get separated. */
      var w = 0;
      for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 0xFF ? 11 : 6.2;
      return w;
    }
    function resolveLabels() {
      /* Label collision pass (0.19.1): in the layouts whose labels sit
         centred under their dots, two neighbours at the same height can
         print over each other. Estimate each label's box from its text,
         walk top-to-bottom, and step a label down one line (13px, up to
         3 steps) while it overlaps an already-placed label. Runs when
         the picture is at rest — after a layout settles, at a morph's
         end, and on plain draws — never mid-animation. Idempotent: the
         offset is recomputed from the base position every time. */
      var items = [];
      nodeEls.forEach(function (o) {
        if (!o.label) return;
        items.push({ o: o, base: radiusOf(o.n) + 13, w: labelWidth(o.n.label || "") });
      });
      items.sort(function (a, b) { return (a.o.n.y - b.o.n.y) || (a.o.n.x - b.o.n.x); });
      var placed = [];
      items.forEach(function (it) {
        var shift = 0, tries = 0;
        var hits = function () {
          var x0 = it.o.n.x - it.w / 2, x1 = it.o.n.x + it.w / 2, y = it.o.n.y + it.base + shift;
          for (var i = 0; i < placed.length; i++) {
            var q = placed[i];
            if (x0 < q.x1 && x1 > q.x0 && Math.abs(y - q.y) < 12) return true;
          }
          return false;
        };
        while (hits() && tries < 3) { shift += 13; tries++; }
        it.o.label.setAttribute("y", it.base + shift);
        placed.push({ x0: it.o.n.x - it.w / 2, x1: it.o.n.x + it.w / 2, y: it.o.n.y + it.base + shift });
      });
    }
    function draw() {
      edgeEls.forEach(function (e) {
        e.el.setAttribute("x1", e.a.x); e.el.setAttribute("y1", e.a.y);
        e.el.setAttribute("x2", e.b.x); e.el.setAttribute("y2", e.b.y);
        if (e.label) { e.label.setAttribute("x", (e.a.x + e.b.x) / 2); e.label.setAttribute("y", (e.a.y + e.b.y) / 2 - 4); }
      });
      nodeEls.forEach(function (o) {
        o.el.setAttribute("transform", "translate(" + o.n.x + "," + o.n.y + ")");
      });
      if (!state.raf && !state.morphRaf) resolveLabels();
    }
    function bhRepulsion(vis) {
      var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      vis.forEach(function (n) {
        minX = Math.min(minX, n.x); minY = Math.min(minY, n.y);
        maxX = Math.max(maxX, n.x); maxY = Math.max(maxY, n.y);
      });
      var size = Math.max(maxX - minX, maxY - minY, 10) + 20;
      function cell(x, y, sz) { return { x: x, y: y, s: sz, mass: 0, cx: 0, cy: 0, body: null, bodies: null, kids: null }; }
      var rootC = cell(minX - 10, minY - 10, size);
      function accum(c, n) {
        c.cx = (c.cx * c.mass + n.x) / (c.mass + 1);
        c.cy = (c.cy * c.mass + n.y) / (c.mass + 1);
        c.mass++;
      }
      function insertInto(c, n) {
        var mx = c.x + c.s / 2, my = c.y + c.s / 2;
        var q = (n.x >= mx ? 1 : 0) + (n.y >= my ? 2 : 0);
        if (!c.kids[q]) c.kids[q] = cell(q % 2 ? mx : c.x, q >= 2 ? my : c.y, c.s / 2);
        insert(c.kids[q], n);
      }
      function insert(c, n) {
        if (c.kids) { insertInto(c, n); accum(c, n); return; }
        if (c.bodies) { c.bodies.push(n); accum(c, n); return; }
        if (c.mass === 0) { c.body = n; accum(c, n); return; }
        if (c.body === n) { accum(c, n); return; }
        if (c.s <= 1) { c.bodies = [c.body, n]; c.body = null; accum(c, n); return; }
        c.kids = [null, null, null, null];
        var old = c.body; c.body = null;
        insertInto(c, old);
        insertInto(c, n);
        accum(c, n);
      }
      vis.forEach(function (n) { insert(rootC, n); });
      function pair(n, ox, oy, m) {
        var dx = n.x - ox, dy = n.y - oy;
        var d2 = dx * dx + dy * dy || 1, d = Math.sqrt(d2);
        var f = 3800 * m / (d2 + 50);
        n.vx += dx / d * f; n.vy += dy / d * f;
      }
      function apply(c, n) {
        if (!c || c.mass === 0) return;
        if (c.bodies) {
          c.bodies.forEach(function (o) { if (o !== n) pair(n, o.x, o.y, 1); });
          return;
        }
        if (!c.kids) { if (c.body && c.body !== n) pair(n, c.body.x, c.body.y, 1); return; }
        var dx = n.x - c.cx, dy = n.y - c.cy;
        var d2 = dx * dx + dy * dy || 1, d = Math.sqrt(d2);
        var containsSelf = n.x >= c.x && n.x < c.x + c.s && n.y >= c.y && n.y < c.y + c.s;
        if (c.s / d < 0.85 && !containsSelf) { pair(n, c.cx, c.cy, c.mass); return; }
        for (var i = 0; i < 4; i++) apply(c.kids[i], n);
      }
      vis.forEach(function (n) { apply(rootC, n); });
    }
    function tick() {
      if (state.layout !== "force") { state.raf = null; state.moving = false; return; }
      var i, j, a, b, dx, dy, d2, f, d;
      var vis = N.filter(visNode);
      if (vis.length > 50) {
        bhRepulsion(vis);
      } else {
        for (i = 0; i < vis.length; i++) {
          a = vis[i];
          for (j = i + 1; j < vis.length; j++) {
            b = vis[j];
            dx = a.x - b.x; dy = a.y - b.y;
            d2 = dx * dx + dy * dy || 1;
            f = 3800 / (d2 + 50); d = Math.sqrt(d2);
            a.vx += dx / d * f; a.vy += dy / d * f;
            b.vx -= dx / d * f; b.vy -= dy / d * f;
          }
        }
      }
      E.forEach(function (e) {
        if (!visEdge(e)) return;
        a = byId[e.from]; b = byId[e.to];
        dx = a.x - b.x; dy = a.y - b.y;
        var dd = Math.sqrt(dx * dx + dy * dy) || 1;
        var rest = (a.kind === "root" || b.kind === "dir") ? 122 : 100;
        var stretch = (dd - rest) / dd;
        b.vx += dx * stretch * 0.03; b.vy += dy * stretch * 0.03;
        a.vx -= dx * stretch * 0.03; a.vy -= dy * stretch * 0.03;
      });
      vis.forEach(function (n) {
        n.vx += (W / 2 - n.x) * 0.0022;
        n.vy += (H / 2 - n.y) * 0.0022;
      });
      state.alpha *= 0.985;
      var maxv = 0, al = state.alpha;
      vis.forEach(function (n) {
        if (n.drag) { n.vx = 0; n.vy = 0; return; }
        n.vx *= 0.86; n.vy *= 0.86;
        if (Math.abs(n.vx) < 0.02) n.vx = 0;
        if (Math.abs(n.vy) < 0.02) n.vy = 0;
        n.x += n.vx * al; n.y += n.vy * al;
        if (n.x < 46) { n.x = 46; n.vx = 0; } else if (n.x > W - 46) { n.x = W - 46; n.vx = 0; }
        if (n.y < 18) { n.y = 18; n.vy = 0; } else if (n.y > H - 26) { n.y = H - 26; n.vy = 0; }
        maxv = Math.max(maxv, (Math.abs(n.vx) + Math.abs(n.vy)) * al);
      });
      if (!state.syncing) draw();
      var moving = maxv > 0.03 && al > 0.015;
      state.moving = moving;
      if (moving && !state.syncing) {
        if (motionReduced()) { state.raf = null; settleSync(); } /* preference turned on mid-animation: stop animating */
        else { state.raf = requestAnimationFrame(tick); }
      }
      else { state.raf = null; if (!state.syncing) resolveLabels(); }
    }
    function motionReduced() {
      return typeof window !== "undefined" && !!window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    function settleSync() {
      /* Reduced motion: run the simulation to rest in one go, no animation.
         Intermediate draws are skipped (tick checks state.syncing); only
         the settled state is drawn, once, at the end. */
      state.syncing = true;
      var guard = 0;
      do { tick(); } while (state.moving && ++guard < 1000);
      state.syncing = false;
      draw();
    }
    function kick() {
      if (state.raf || state.view !== "graph" || state.layout !== "force") return;
      if (motionReduced()) { settleSync(); return; }
      state.raf = requestAnimationFrame(tick);
    }
    function attachDrag(g, n, svg) {
      var moved = 0, sx = 0, sy = 0;
      addPointer(g, "down", function (e) {
        e.stopPropagation();
        if (state.morphRaf) { cancelAnimationFrame(state.morphRaf); state.morphRaf = null; }
        if (!HAS_POINTER) e.preventDefault(); // a node claims its gesture: drag wins over page scroll
        state.alpha = Math.max(state.alpha, 0.6);
        n.drag = true; moved = 0; sx = e.clientX; sy = e.clientY;
        if (g.setPointerCapture) try { g.setPointerCapture(e.pointerId); } catch (err) {}
        kick();
      });
      addPointer(g, "move", function (e) {
        if (!n.drag) return;
        moved = Math.max(moved, Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy));
        var loc = toSVG(svg, e.clientX, e.clientY);
        n.x = loc.x; n.y = loc.y;
        draw(); kick();
      });
      addPointer(g, "up", function () {
        n.drag = false;
        if (moved < 5) select(n.id, true);
        else if (opts.onDragEnd) opts.onDragEnd(n.id);
        kick();
      });
      addPointer(g, "cancel", function () { n.drag = false; kick(); });
    }
    function focusNode() {
      var id = state.highlightId || state.selected;
      return id ? byId[id] : null;
    }
    function applyDim() {
      if (state.view !== "graph") return;
      var sel = focusNode();
      var q = state.searchQ;
      nodeEls.forEach(function (o) {
        var dim = false;
        if (sel && o.n !== sel) {
          dim = !E.some(function (e) {
            return (e.from === sel.id && e.to === o.n.id) || (e.to === sel.id && e.from === o.n.id);
          });
        }
        if (q && !hitNode(o.n, q)) dim = true;
        o.el.classList.toggle("dim", dim);
      });
      edgeEls.forEach(function (e) {
        var dim = !!sel && e.a !== sel && e.b !== sel;
        if (q && (e.a.label.toLowerCase().indexOf(q) < 0 || e.b.label.toLowerCase().indexOf(q) < 0)) dim = true;
        e.el.classList.toggle("dim", dim);
        if (e.label) e.label.style.opacity = dim ? 0.15 : 1;
      });
    }

    function renderCards() {
      body.innerHTML = "";
      var wrap = document.createElement("div"); wrap.className = "kf-cards";
      var groups = Object.create(null);
      N.forEach(function (n) { if (visNode(n)) (groups[n.group || n.kind || ""] = groups[n.group || n.kind || ""] || []).push(n); });
      Object.keys(groups).forEach(function (gname) {
        var h = document.createElement("div"); h.className = "kf-group"; h.textContent = gname;
        wrap.appendChild(h);
        groups[gname].forEach(function (n) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "kf-card" + (state.searchQ && hitNode(n, state.searchQ) ? " hit" : "") + (n.id === state.selected ? " sel" : "");
          b.setAttribute("data-kf-id", n.id);
          b.innerHTML = "<b>" + esc(n.label) + "</b><span>" + esc(n.kind || "") +
            (n.meta && n.meta.role ? " — " + esc(n.meta.role) : "") +
            (n.superseded ? " · " + esc(S.superseded) : "") + "</span>";
          if (opts.renderNode) {
            /* Cards honour renderNode too: the hook's drawing becomes the
               card's thumbnail (fixed radius 24 in a 60x60 frame). */
            var inner = null;
            try { inner = opts.renderNode(n, { color: colorOf(n), radius: 24, svgNS: NS }); } catch (err) { inner = null; }
            if (inner) {
              var fig = document.createElementNS(NS, "svg");
              fig.setAttribute("viewBox", "-30 -30 60 60");
              fig.setAttribute("class", "kf-thumb");
              fig.setAttribute("aria-hidden", "true");
              fig.appendChild(inner);
              b.insertBefore(fig, b.firstChild);
            }
          }
          b.addEventListener("click", function () { select(n.id, true); });
          wrap.appendChild(b);
        });
      });
      body.appendChild(wrap);
      if (state.scrollSel) { state.scrollSel = false; scrollSelIntoView(); }
    }

    function renderTree() {
      body.innerHTML = "";
      var wrap = document.createElement("div"); wrap.className = "kf-tree";
      var hasParent = Object.create(null);
      E.forEach(function (e) { if (visEdge(e)) hasParent[e.to] = 1; });
      var roots = N.filter(function (n) { return visNode(n) && !hasParent[n.id]; });
      roots.forEach(function (r) { wrap.appendChild(treeRow(r, [])); });
      body.appendChild(wrap);
      if (state.scrollSel) { state.scrollSel = false; scrollSelIntoView(); }
    }
    function treeRow(n, path) {
      var box = document.createElement("div");
      var row = document.createElement("div"); row.className = "kf-trow" + (n.id === state.selected ? " sel" : "");
      var allKids = childrenOf(n.id).map(function (e) { return byId[e.to]; }).filter(function (k) { return !!k; });
      var kids = allKids.filter(function (k) { return visNode(k); });
      var shared = parentsOf(n.id).length > 1;
      var cyclic = path.indexOf(n.id) >= 0;
      var folded = !!state.collapsed[n.id];
      /* The toggle follows the structural children, not the visible ones:
         a collapsed node's children are hidden, so keying the toggle off
         visibility would make collapse a one-way door. */
      var canToggle = !!allKids.length && !cyclic;
      row.innerHTML = "<span class='kf-tog'>" + (canToggle ? (folded ? "▸" : "▾") : "·") + "</span>" +
        esc(n.label) + (shared ? " <span style='color:var(--kf-muted,#777)'>(" + esc(S.shared) + ")</span>" : "") +
        (n.superseded ? " <span style='color:var(--kf-muted,#777)'>(" + esc(S.superseded) + ")</span>" : "");
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.setAttribute("data-kf-id", n.id);
      if (canToggle) row.setAttribute("aria-expanded", folded ? "false" : "true");
      function activate() {
        if (canToggle) {
          var hadFocus = document.activeElement === row;
          if (state.collapsed[n.id]) delete state.collapsed[n.id]; else state.collapsed[n.id] = 1;
          refreshVis(); renderBody();
          if (hadFocus) { /* the re-render replaced the row: give the new one focus back.
                             Matched by attribute value, never by a built selector —
                             node ids are unrestricted strings. */
            var rows = body.querySelectorAll(".kf-trow");
            for (var i = 0; i < rows.length; i++) {
              if (rows[i].getAttribute("data-kf-id") === n.id) { rows[i].focus(); break; }
            }
          }
        } else select(n.id, true);
      }
      row.addEventListener("click", function (ev) { ev.stopPropagation(); activate(); });
      row.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
          ev.preventDefault(); ev.stopPropagation();
          if (!ev.repeat) activate(); /* holding the key down must not toggle repeatedly */
        }
      });
      box.appendChild(row);
      if (kids.length && !cyclic && !folded) {
        var kw = document.createElement("div"); kw.className = "kf-tkids";
        kids.forEach(function (k) { kw.appendChild(treeRow(k, path.concat([n.id]))); });
        box.appendChild(kw);
      }
      return box;
    }

    function renderDetail() {
      var n = state.selected ? byId[state.selected] : null;
      if (!n) { detail.innerHTML = ""; return; }
      if (opts.renderDetail) {
        var derived = {
          children: childrenOf(n.id).map(function (e) { return { node: byId[e.to], qty: e.qty, edge: e }; }),
          parents: parentsOf(n.id).map(function (e) { return { node: byId[e.from], qty: e.qty, edge: e }; })
        };
        var out = null;
        try { out = opts.renderDetail(n, derived); } catch (err) { out = null; }
        if (typeof out === "string") { detail.innerHTML = out; return; }
        if (out && out.nodeType) { detail.innerHTML = ""; detail.appendChild(out); return; }
      }
      var kids = childrenOf(n.id), pars = parentsOf(n.id);
      var h = "<div class='kf-detail'><h4>" + esc(n.label) + "</h4>";
      h += "<div>" + esc(n.kind || "") + (n.meta && n.meta.role ? " — " + esc(n.meta.role) : "") + "</div>";
      if (n.meta && n.meta.note) h += "<div>" + esc(n.meta.note) + "</div>";
      if (kids.length) {
        h += "<div class='kf-sec'>" + esc(S.composition) + "</div><ul>" + kids.map(function (e) {
          return "<li>" + esc(byId[e.to].label) + (e.qty != null ? " ×" + esc(e.qty) : "") + "</li>";
        }).join("") + "</ul>";
      }
      if (pars.length) {
        h += "<div class='kf-sec'>" + esc(S.whereUsed) + "</div><ul>" + pars.map(function (e) {
          return "<li>" + esc(byId[e.from].label) + (e.qty != null ? " ×" + esc(e.qty) : "") + "</li>";
        }).join("") + "</ul>";
      }
      h += "</div>";
      detail.innerHTML = h;
    }

    function select(id, fire) {
      state.selected = id;
      renderDetail(); applyDim();
      var els = body.querySelectorAll("[data-kf-id]");
      for (var i = 0; i < els.length; i++)
        els[i].classList.toggle("sel", els[i].getAttribute("data-kf-id") === id);
      if (fire && opts.onSelect) opts.onSelect(id);
    }
    function extraViewDef(id) {
      for (var i = 0; i < extraViews.length; i++) if (extraViews[i].id === id) return extraViews[i];
      return null;
    }
    function refreshExtraBtns() {
      var avail = Object.create(null);
      extraViews.forEach(function (d) {
        var b = viewBtns[d.id]; if (!b) return;
        var w = true;
        try { w = d.when ? d.when({ nodes: N, edges: E }) : true; } catch (err) { w = true; }
        avail[d.id] = (w === true);
        if (w === true) { b.disabled = false; b.removeAttribute("title"); }
        else { b.disabled = true; b.title = String(w); }
      });
      /* A view that is on stage while its data stops qualifying must
         not stay up behind a disabled button: fall back to graph. */
      if (extraViewDef(state.view) && !avail[state.view]) setView("graph");
    }
    function renderExtra(id) {
      var def = extraViewDef(id); if (!def) return;
      body.innerHTML = "";
      var out = null;
      try { out = def.render(body, { nodes: N, edges: E }); } catch (err) { out = null; }
      if (typeof out === "string") body.innerHTML = out;
    }
    function renderMatrix() {
      /* Adjacency matrix: rows are parents, columns are children. A filled
         dot is a composition edge (radius grows with qty); a ring is a
         derive edge. Nothing is dropped: superseded nodes stay, marked and
         dimmed, and edges past the current day are dimmed, not removed.
         The grid is one path and hover uses one overlay rect — per-cell
         rects would grow the svg with N-squared. Cell size adapts so
         large matrices stay legible. Colours follow the current tone. */
      body.innerHTML = "";
      var order = N.slice().sort(function (a, b) {
        var da = (typeof a.day === "number") ? a.day : 0, db = (typeof b.day === "number") ? b.day : 0;
        if (da !== db) return da - db;
        var la = a.label || a.id, lb = b.label || b.id;
        return la < lb ? -1 : la > lb ? 1 : 0;
      });
      var idx = Object.create(null);
      order.forEach(function (n, i) { idx[n.id] = i; });
      var NN = order.length;
      var CELL = NN <= 24 ? 36 : Math.max(16, Math.floor(1000 / NN));
      var FONT = CELL < 24 ? 10.5 : 12;
      /* Margins are sized from the longest label, not fixed: a column
         header is rotated -58 degrees around its anchor, so it reaches
         L*cos(58) to the right and L*sin(58) up, where L is the label's
         width (the viewer font is monospace: ~0.62em per latin char,
         1em per wide char). With fixed margins the last header of a
         small matrix ran past the viewBox and was clipped. The row
         labels are end-anchored, so the left margin must fit them too. */
      var COS58 = 0.53, SIN58 = 0.848;
      var labW = order.map(function (n) {
        var lab = (n.label || n.id) + (n.superseded ? " (" + S.superseded + ")" : "");
        var wpx = 0;
        for (var ci = 0; ci < lab.length; ci++) wpx += (lab.charCodeAt(ci) > 0xff ? 1 : 0.62) * FONT;
        return wpx;
      });
      var maxLab = labW.reduce(function (a, b) { return Math.max(a, b); }, 0);
      var X0 = Math.max(132, Math.ceil(maxLab) + 14);
      var Y0 = Math.max(118, Math.ceil(maxLab * SIN58) + 16);
      var Wd = X0 + NN * CELL + 20;
      for (var hi = 0; hi < NN; hi++) {
        var reach = X0 + hi * CELL + CELL / 2 + 4 + labW[hi] * COS58;
        if (reach + 8 > Wd) Wd = Math.ceil(reach) + 8;
      }
      /* The stage stretches the svg to the full width of the body (CSS
         width:100%), so the viewBox width is the scale. The graph's
         viewBox is W wide; a narrower matrix viewBox would render
         proportionally larger than every other view. Pad to W and
         centre the grid, so the default scale matches. */
      if (Wd < W) { X0 += Math.floor((W - Wd) / 2); Wd = W; }
      var Hd = Y0 + NN * CELL + 44;
      var s = ['<svg viewBox="0 0 ' + Wd + ' ' + Hd + '" xmlns="http://www.w3.org/2000/svg" role="img">'];
      s.push('<rect class="kf-mx-rowhi" x="' + X0 + '" y="-999" width="' + (NN * CELL) + '" height="' + CELL + '" fill="currentColor" opacity="0.07"/>');
      s.push('<rect class="kf-mx-colhi" x="-999" y="' + Y0 + '" width="' + CELL + '" height="' + (NN * CELL) + '" fill="currentColor" opacity="0.07"/>');
      var gp = [], gi;
      for (gi = 0; gi <= NN; gi++) {
        gp.push('M' + (X0 + gi * CELL) + ',' + Y0 + ' V' + (Y0 + NN * CELL));
        gp.push('M' + X0 + ',' + (Y0 + gi * CELL) + ' H' + (X0 + NN * CELL));
      }
      s.push('<path d="' + gp.join(" ") + '" stroke="rgba(127,127,127,.35)" fill="none"/>');
      E.forEach(function (e) {
        if (!(e.from in idx) || !(e.to in idx)) return;
        var cx = X0 + idx[e.to] * CELL + CELL / 2, cy = Y0 + idx[e.from] * CELL + CELL / 2;
        var dim = (typeof e.day === "number" && isFinite(state.day) && e.day > state.day);
        if (e.type === "derive") {
          s.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.min(7, CELL * 0.32) + '" fill="none" stroke="currentColor" stroke-width="1.6" opacity="' + (dim ? 0.15 : 0.75) + '"/>');
          return;
        }
        var q = (e.qty == null) ? 1 : Math.max(0, e.qty);
        var rad = Math.min(4 + 2.2 * Math.sqrt(q), Math.max(6, CELL * 0.38));
        s.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + rad.toFixed(1) + '" fill="currentColor" opacity="' + (dim ? 0.10 : (q >= 2 ? 0.92 : 0.55)) + '"/>');
      });
      s.push('<rect class="kf-mx-hit" x="' + X0 + '" y="' + Y0 + '" width="' + (NN * CELL) + '" height="' + (NN * CELL) + '" fill="transparent"/>');
      order.forEach(function (n, i) {
        var sup = !!n.superseded;
        var label = (n.label || n.id) + (sup ? " (" + S.superseded + ")" : "");
        var fill = sup ? "#8a8a90" : "currentColor";
        s.push('<text x="' + (X0 - 10) + '" y="' + (Y0 + i * CELL + CELL / 2 + 4) + '" text-anchor="end" font-size="' + FONT + '" fill="' + fill + '">' + esc(label) + '</text>');
        s.push('<g transform="translate(' + (X0 + i * CELL + CELL / 2 + 4) + ',' + (Y0 - 10) + ') rotate(-58)"><text x="0" y="0" font-size="' + FONT + '" fill="' + fill + '">' + esc(label) + '</text></g>');
      });
      s.push('</svg>');
      /* Same stage furniture as the graph view: a .kf-stage holding the
         figure plus the shared .kf-zoom + / - box. The svg sits in a
         scroll box and its CSS width is the zoom factor (100% = the
         default fit computed above), so zooming in keeps every cell
         reachable by scrolling. state.mxZoom survives re-renders, so
         day changes keep the zoom, as the graph keeps state.vb. */
      var stageM = document.createElement("div"); stageM.className = "kf-stage";
      var scrollM = document.createElement("div"); scrollM.className = "kf-mx-scroll";
      scrollM.innerHTML = s.join("");
      var svgElM = scrollM.querySelector("svg");
      svgElM.style.width = (state.mxZoom * 100) + "%";
      /* Host pages may cap svg at max-width:100% of the stage (the
         published samples do); the zoom width must override that cap
         or zooming in would change nothing. */
      svgElM.style.maxWidth = "none";
      stageM.appendChild(scrollM);
      var zoomBoxM = document.createElement("div"); zoomBoxM.className = "kf-zoom";
      var mxIn = document.createElement("button");
      mxIn.type = "button"; mxIn.textContent = "+";
      mxIn.setAttribute("aria-label", S.zoomIn);
      mxIn.disabled = state.mxZoom >= 4 - 1e-9;
      mxIn.addEventListener("click", function () {
        state.mxZoom = Math.min(4, state.mxZoom * 1.25); renderBody();
      });
      var mxOut = document.createElement("button");
      mxOut.type = "button"; mxOut.textContent = "−";
      mxOut.setAttribute("aria-label", S.zoomOut);
      mxOut.disabled = state.mxZoom <= 1 + 1e-9;
      mxOut.addEventListener("click", function () {
        state.mxZoom = Math.max(1, state.mxZoom / 1.25); renderBody();
      });
      var fitBtnM = document.createElement("button");
      fitBtnM.type = "button"; fitBtnM.className = "kf-fitbtn"; fitBtnM.textContent = "\u2302";
      fitBtnM.setAttribute("aria-label", S.fit); fitBtnM.title = S.fit;
      fitBtnM.addEventListener("click", function () { fit(); });
      zoomBoxM.appendChild(fitBtnM); zoomBoxM.appendChild(mxIn); zoomBoxM.appendChild(mxOut);
      stageM.appendChild(zoomBoxM);
      body.appendChild(stageM);
      var hitM = body.querySelector(".kf-mx-hit");
      if (svgElM && hitM) {
        var rowhiM = body.querySelector(".kf-mx-rowhi"), colhiM = body.querySelector(".kf-mx-colhi");
        hitM.addEventListener("mousemove", function (ev) {
          var pt = svgElM.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
          var loc = pt.matrixTransform(svgElM.getScreenCTM().inverse());
          var cc = Math.floor((loc.x - X0) / CELL), rr = Math.floor((loc.y - Y0) / CELL);
          if (rr < 0 || cc < 0 || rr >= NN || cc >= NN) { rowhiM.setAttribute("y", -999); colhiM.setAttribute("x", -999); return; }
          rowhiM.setAttribute("y", Y0 + rr * CELL); colhiM.setAttribute("x", X0 + cc * CELL);
        });
        hitM.addEventListener("mouseleave", function () {
          rowhiM.setAttribute("y", -999); colhiM.setAttribute("x", -999);
        });
      }
    }
    function renderBody() {
      refreshVis();
      if (state.view === "graph") renderGraph();
      else if (state.view === "cards") renderCards();
      else if (state.view === "matrix") renderMatrix();
      else if (extraViewDef(state.view)) renderExtra(state.view);
      else renderTree();
      renderDetail();
    }
    function focusOn(id) {
      var n = byId[id]; if (!n) return;
      var changed = false, seen = Object.create(null), queue = [id];
      seen[id] = 1;
      while (queue.length) {
        var cur = queue.shift();
        parentsOf(cur).forEach(function (e) {
          if (seen[e.from]) return;
          seen[e.from] = 1;
          if (state.collapsed[e.from]) { delete state.collapsed[e.from]; changed = true; }
          queue.push(e.from);
        });
      }
      if (changed) renderBody();
      select(id, false);
      refreshVis();
      if (!visNode(n)) return;
      var h = state.vb.w * H / W;
      state.vb.x = n.x - state.vb.w / 2;
      state.vb.y = n.y - h / 2;
      applyView();
    }

    function centreOn(id) {
      var n = byId[id]; if (!n || !visNode(n)) return;
      var h = state.vb.w * H / W;
      state.vb.x = n.x - state.vb.w / 2;
      state.vb.y = n.y - h / 2;
      applyView();
    }
    function scrollSelIntoView() {
      if (!state.selected) return;
      var els = body.querySelectorAll("[data-kf-id]");
      for (var i = 0; i < els.length; i++)
        if (els[i].getAttribute("data-kf-id") === state.selected && els[i].scrollIntoView) { els[i].scrollIntoView({ block: "nearest" }); return; }
    }

    if (opts.theme) applyThemeVars(opts.theme);
    load(data, false);
    state.day = days.length ? days[days.length - 1] : Infinity;
    slider.max = Math.max(0, days.length - 1); slider.value = Math.max(0, days.length - 1);
    if (days.length) dateEl.textContent = dayLabel(state.day);
    renderBody(); renderEvents();

    return {
      setData: function (d) {
        stopPlay();
        load(d, true);
        state.day = days.length ? days[days.length - 1] : Infinity;
        slider.max = Math.max(0, days.length - 1); slider.value = Math.max(0, days.length - 1);
        if (days.length) dateEl.textContent = dayLabel(state.day);
        renderBody(); renderEvents();
      },
      setDiff: function (from, to) {
        state.diff = (typeof from === "number" && typeof to === "number" && isFinite(from) && isFinite(to)) ? { from: from, to: to } : null;
        if (state.view === "graph") renderGraph();
      },
      diffSummary: function () {
        var s = { "new": 0, rep: 0, gone: 0, same: 0, unknown: 0 };
        Object.keys(diffClass).forEach(function (k) { if (s[diffClass[k]] != null) s[diffClass[k]]++; });
        return s;
      },
      diffDetail: function () {
        var c = Object.create(null);
        Object.keys(diffClass).forEach(function (k) { c[k] = diffClass[k]; });
        return c;
      },
      issues: function () {
        return ingestIssues.map(function (x) { return { kind: x.kind, id: x.id, from: x.from, to: x.to, value: x.value }; });
      },
      setDay: function (d) {
        /* Host-side day control: accepts a day value from the data model.
           An exact day wins; any other number snaps to the latest day not
           after it (or the first day when below range); null/Infinity
           means the latest day. Fires onDayChange like the slider does. */
        if (!days.length) return;
        var target;
        if (d == null || d === Infinity) target = days[days.length - 1];
        else if (days.indexOf(d) >= 0) target = d;
        else {
          target = days[0];
          for (var i = 0; i < days.length; i++) { if (days[i] < d) target = days[i]; }
        }
        stopPlay();
        setDay(target, true);
      },
      play: function () { if (!state.timer) togglePlay(); },
      pause: function () { stopPlay(); },
      select: function (id) { select(id == null ? id : String(id), false); },
      focus: function (id) { focusOn(id == null ? id : String(id)); },
      highlight: function (id) { state.highlightId = id == null ? id : String(id); applyDim(); },
      filter: function (fn) { state.filterFn = fn || null; renderBody(); },
      expand: function (id) { delete state.collapsed[String(id)]; renderBody(); },
      collapse: function (id) { state.collapsed[String(id)] = 1; renderBody(); },
      fit: function () { fit(); },
      exportSVG: function () {
        if (state.view !== "graph" || !svgEl) return null;
        var clone = svgEl.cloneNode(true);
        clone.setAttribute("xmlns", NS);
        var nums = (clone.getAttribute("viewBox") || "").match(/-?[\d.]+/g);
        var vx = nums ? Number(nums[0]) : 0, vy = nums ? Number(nums[1]) : 0;
        var vw = nums ? Number(nums[2]) : W, vh = nums ? Number(nums[3]) : H;
        /* Output size is stable (the canvas size); the viewBox carries the
           current zoom/pan region, whose aspect always matches W:H. */
        clone.setAttribute("width", W);
        clone.setAttribute("height", H);
        var dark = state.tone === "dark";
        var st = document.createElementNS(NS, "style");
        st.textContent = ".kf-edge{stroke:#999;stroke-width:1.2}.kf-edge.derive{stroke-dasharray:5 4}" +
          ".kf-node text{fill:" + (dark ? "#eee" : "#222") + ";font:11px ui-monospace,monospace;text-anchor:middle}" +
          ".kf-node .kf-dot{stroke:#fff;stroke-width:1.5}.kf-node.dim,.kf-edge.dim{opacity:.15}" +
          ".kf-node.ghost{opacity:.35}.kf-node.ghost .kf-dot{stroke-dasharray:3 3}";
        clone.insertBefore(st, clone.firstChild);
        var bg = document.createElementNS(NS, "rect");
        bg.setAttribute("x", vx); bg.setAttribute("y", vy);
        bg.setAttribute("width", vw); bg.setAttribute("height", vh);
        bg.setAttribute("fill", dark ? "#151516" : "#ffffff");
        clone.insertBefore(bg, st.nextSibling);
        return new XMLSerializer().serializeToString(clone);
      },
      exportDOT: function () {
        /* Data-level export (the full current dataset, regardless of view,
           day or collapse state) as a Graphviz DOT digraph. Groups become
           clusters; qty rides in the edge label as "×N" (after any label
           text), derive edges are dashed. All ids and labels are quoted
           and escaped. */
        function q(s) {
          return '"' + String(s == null ? "" : s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, "\\n") + '"';
        }
        function nodeLine(n) {
          var attrs = ["label=" + q(n.label || n.id)];
          if (n.kind === "root") attrs.push('style="bold"');
          if (n.meta && n.meta.url) attrs.push("URL=" + q(n.meta.url));
          return "  " + q(n.id) + " [" + attrs.join(", ") + "];";
        }
        var out = ["digraph keifu {", "  rankdir=TB;"];
        var groups = Object.create(null), order = [];
        N.forEach(function (n) {
          if (n.group) {
            if (!groups[n.group]) { groups[n.group] = []; order.push(n.group); }
            groups[n.group].push(n);
          }
        });
        N.forEach(function (n) { if (!n.group) out.push(nodeLine(n)); });
        order.forEach(function (g) {
          var cid = "cluster_" + String(g).replace(/[^A-Za-z0-9_]/g, "_");
          out.push("  subgraph " + cid + " {");
          out.push("    label=" + q(g) + ";");
          groups[g].forEach(function (n) { out.push("  " + nodeLine(n)); });
          out.push("  }");
        });
        E.forEach(function (e) {
          var attrs = [];
          var lab = joinQtyLabel(e.label || "", e.qty != null ? e.qty : null);
          if (lab) attrs.push("label=" + q(lab));
          if (e.type === "derive") attrs.push('style="dashed"');
          out.push("  " + q(e.from) + " -> " + q(e.to) + (attrs.length ? " [" + attrs.join(", ") + "]" : "") + ";");
        });
        out.push("}");
        return out.join("\n") + "\n";
      },
      exportMermaid: function () { return buildMermaid(N, E); },
      exportTimeline: function () { return buildTimeline(N, (data && data.dates) || null); },
      setTone: function (name) {
        if (["std", "dark", "mono"].indexOf(name) < 0) return;
        state.tone = name;
        root.dataset.tone = name;
        colorCache = Object.create(null);
        renderBody();
      },
      setTheme: function (theme) {
        applyThemeVars(theme || null);
        renderBody();
      },
      setLayout: function (name) { applyLayout(name); },
      destroy: function () { stopPlay(); if (state.raf) cancelAnimationFrame(state.raf); if (state.morphRaf) cancelAnimationFrame(state.morphRaf); root.remove(); }
    };
  }

  /* Edge-label quantity convention shared by the DOT and Mermaid
     text forms: a label that is exactly "×N", or ends with " ×N",
     carries qty N — signed and fractional N included, so every qty
     the door accepts (0, -2, 2.5, …) round-trips exactly; the rest
     is the label text. joinQtyLabel is its inverse. */
  function splitQtyLabel(s) {
    var m = /^×(-?\d+(?:\.\d+)?)$/.exec(s);
    if (m) return { qty: Number(m[1]) };
    m = /^(.*\S)\s+×(-?\d+(?:\.\d+)?)$/.exec(s);
    if (m) return { label: m[1], qty: Number(m[2]) };
    return { label: s };
  }
  function joinQtyLabel(label, qty) {
    var parts = [];
    if (label) parts.push(label);
    if (qty != null) parts.push("×" + qty);
    return parts.join(" ");
  }

  /* fromMermaid(text) — import the common subset of Mermaid flowchart
     syntax (flowchart / graph; the direction word is ignored) as keifu
     data. Supported: node shapes A[label], A(label), A{label},
     A((label)), A>label]; quoted labels; chains (A --> B --> C);
     fan-out / fan-in with & (A --> B & C); edge labels in both forms
     (A -->|x| B and A -- x --> B); dotted links (-.->) become derive
     edges; subgraphs become node groups; click statements
     (click A href "https://…") set the node's meta.url. Presentation
     statements (classDef, class, style, linkStyle, direction) and
     the callback form of click are skipped — keifu data has no
     place for them, and styling lives in the mount options. Like
     the other importers, anything else outside the subset refuses
     the whole import (null, never a partial read): a statement the
     parser cannot consume whole, one id carrying two different
     labels, an unbalanced subgraph, or content before the header.
     Written from the publicly documented Mermaid
     flowchart syntax; no library source used. */
  function fromMermaid(text) {
    if (typeof text !== "string") return null;
    var nodes = [], byId = Object.create(null), edges = [];
    var headerSeen = false, groupStack = [], bad = false;
    function reg(id, label) {
      var n = byId[id];
      if (!n) {
        n = { id: id, label: label != null ? label : id };
        byId[id] = n; nodes.push(n);
      } else if (label != null) {
        if (n.label === n.id) n.label = label;
        else if (n.label !== label) bad = true; /* two labels, one id */
      }
      if (groupStack.length && !n.group) n.group = groupStack[groupStack.length - 1];
      return n;
    }
    function unq(s) {
      s = String(s).trim();
      if (s.length >= 2 && s.charAt(0) === '"' && s.charAt(s.length - 1) === '"')
        return s.slice(1, -1).replace(/&quot;/g, '"');
      return s;
    }
    var SHAPE = /^([A-Za-z0-9_][A-Za-z0-9_-]*)\s*(?:\(\((.*?)\)\)|\[((?:"[^"]*")|[^\]]*)\]|\(((?:"[^"]*")|[^)]*)\)|\{((?:"[^"]*")|[^}]*)\}|>((?:"[^"]*")|[^\]]*)\])?/;
    var OP_START = /^(-->|---|-\.->|-\.-|==>|===|--x|--o|--\s|-\.\s|==\s)/;
    function parseSpec(s) {
      var m = SHAPE.exec(s);
      if (!m) return null;
      var label = null, i;
      for (i = 2; i <= 6; i++) if (m[i] != null) { label = unq(m[i]); break; }
      var id = m[1], len = m[0].length;
      if (label == null) {
        /* No shape: the greedy id may have eaten the hyphens of an
           operator written without spaces (A-->B, A---B, A-.->B).
           Walk the id back until what follows starts an operator. */
        var tail0 = s.slice(len);
        for (var cut = id.length - 1; cut >= 1; cut--) {
          if (id.charAt(cut - 1) === "-") continue;
          if (OP_START.test(id.slice(cut) + tail0)) {
            len -= id.length - cut;
            id = id.slice(0, cut);
            break;
          }
        }
      }
      return { id: id, label: label, len: len };
    }
    var OPS = [
      { re: /^--\s+(.+?)\s*-->/, type: null },
      { re: /^--\s+(.+?)\s*---/, type: null },
      { re: /^-\.\s+(.+?)\s*\.->/, type: "derive" },
      { re: /^==\s+(.+?)\s*==>/, type: null },
      { re: /^-->(?:\|([^|]*)\|)?/, type: null },
      { re: /^---/, type: null },
      { re: /^-\.->\|([^|]*)\|/, type: "derive" },
      { re: /^-\.->/, type: "derive" },
      { re: /^-\.-/, type: "derive" },
      { re: /^==>/, type: null },
      { re: /^===/, type: null },
      { re: /^--x/, type: null },
      { re: /^--o/, type: null }
    ];
    function parseChain(s) {
      var pos = 0;
      function skipWs() { while (pos < s.length && /\s/.test(s.charAt(pos))) pos++; }
      function parseList() {
        var list = [];
        for (;;) {
          skipWs();
          var sp = parseSpec(s.slice(pos));
          if (!sp) return list.length ? list : null;
          pos += sp.len;
          reg(sp.id, sp.label);
          list.push(sp.id);
          skipWs();
          if (s.charAt(pos) === "&") { pos++; continue; }
          return list;
        }
      }
      var prevList = parseList();
      if (!prevList) return false;
      for (;;) {
        skipWs();
        if (pos >= s.length) return true;
        var rest = s.slice(pos), op = null, i, m = null;
        for (i = 0; i < OPS.length; i++) {
          m = OPS[i].re.exec(rest);
          if (m) { op = OPS[i]; break; }
        }
        if (!op) return false;
        pos += m[0].length;
        var label = m[1] != null ? unq(m[1]) : null;
        var nextList = parseList();
        if (!nextList) return false;
        prevList.forEach(function (a) {
          nextList.forEach(function (b) {
            var e = { from: a, to: b };
            if (label) {
              var ql = splitQtyLabel(label);
              if (ql.qty != null) e.qty = ql.qty;
              if (ql.label) e.label = ql.label;
            }
            if (op.type) e.type = op.type;
            edges.push(e);
          });
        });
        prevList = nextList;
      }
    }
    /* Split into statements on newlines and ";" — but only outside
       quoted labels, where "%%" comments are also recognised. */
    function splitStatements(src) {
      var out = [], cur = "", inQ = false, i, c;
      src = src.replace(/\r\n?/g, "\n");
      for (i = 0; i < src.length; i++) {
        c = src.charAt(i);
        if (c === '"') inQ = !inQ;
        if (!inQ && c === "%" && src.charAt(i + 1) === "%") {
          while (i < src.length && src.charAt(i) !== "\n") i++;
          c = "\n";
        }
        if (!inQ && (c === ";" || c === "\n")) { out.push(cur); cur = ""; continue; }
        cur += c;
      }
      out.push(cur);
      return out;
    }
    splitStatements(text).forEach(function (raw) {
      var stmt = raw.trim();
      if (!stmt) return;
      (function (stmt) {
        if (!headerSeen) {
          if (/^(flowchart|graph)\b/.test(stmt)) headerSeen = true;
          else bad = true; /* content before the header */
          return;
        }
        var sg = /^subgraph\s+(.+)$/.exec(stmt);
        if (sg) {
          var t = sg[1].trim();
          var bm = /\[([^\]]*)\]\s*$/.exec(t);
          groupStack.push(bm ? unq(bm[1]) : t);
          return;
        }
        if (stmt === "end") {
          if (!groupStack.length) bad = true; /* unbalanced end */
          else groupStack.pop();
          return;
        }
        var ck = /^click\s+([A-Za-z0-9_][A-Za-z0-9_-]*)\s+(?:href\s+)?(?:"([^"]*)"|(\S+))/.exec(stmt);
        if (ck) {
          var cu = ck[2] != null ? ck[2] : ck[3];
          /* Only a URL-shaped target becomes meta.url; the callback
             form (click A call fn()) stays a skipped statement. */
          if (/^(https?:)?\/\//.test(cu) || cu.charAt(0) === "/" || cu.charAt(0) === "#" || /^[^\s]+\.[^\s]+$/.test(cu))
            reg(ck[1]).meta = { url: cu };
          return;
        }
        if (/^(classDef|class|style|linkStyle|direction)\b/.test(stmt)) return;
        if (!parseChain(stmt)) bad = true; /* not consumed whole */
      })(stmt);
    });
    if (!headerSeen || bad || groupStack.length) return null;
    return { nodes: nodes, edges: edges };
  }

  /* fromDOT(text) — import the subset of Graphviz DOT that exportDOT
     emits (plus the common hand-written shapes of the same subset) as
     keifu data, so exportDOT output round-trips and outside Graphviz
     assets in the same subset can be displayed. Supported: a digraph
     header (required; a text without one returns null), node
     statements with label / style="bold" (restored as kind "root"),
     edge statements and chains with label="×N" (restored as qty) and
     style="dashed" (derive edges), subgraph cluster blocks (restored
     as groups; the cluster's label wins over its sanitised name),
     quoted or bare ids, comments, and the escapes exportDOT writes
     (\\, \", \n). Graph-level attributes and node / edge / graph
     default statements are ignored. Undirected graphs, HTML-like
     labels <...> and port specifications (a:port -> b) are outside
     the subset and return null rather than a partial read — as do
     unbalanced braces and subgraph nesting past 100 levels. Only
     cluster subgraphs become groups; other escapes than the three
     above are kept verbatim. Written from the publicly documented
     DOT grammar; no library source used. */
  function fromDOT(text) {
    if (typeof text !== "string") return null;
    /* Tokeniser: a quoted string is a single token (its escapes are
       resolved here, so ";", "}" or "->" inside a label can never be
       mistaken for syntax), comments (//, block, #) are dropped, and
       an unquoted "<" — an HTML-like label — is fatal to the import. */
    var toks = [], i = 0, fatal = false;
    function isIdStart(c) { return /[A-Za-z_\u0080-\u00ff]/.test(c); }
    function isIdChar(c) { return /[A-Za-z0-9_\u0080-\u00ff]/.test(c); }
    while (i < text.length && !fatal) {
      var c = text.charAt(i);
      if (c === " " || c === "\t" || c === "\r" || c === "\n" || c === "\f") { i++; continue; }
      if (c === "#" || (c === "/" && text.charAt(i + 1) === "/")) {
        while (i < text.length && text.charAt(i) !== "\n") i++;
        continue;
      }
      if (c === "/" && text.charAt(i + 1) === "*") {
        var cend = text.indexOf("*/", i + 2);
        i = cend < 0 ? text.length : cend + 2;
        continue;
      }
      if (c === '"') {
        var s = "", j = i + 1;
        while (j < text.length) {
          var d = text.charAt(j);
          if (d === "\\" && j + 1 < text.length) {
            var e = text.charAt(j + 1);
            if (e === "n") s += "\n";
            else if (e === '"') s += '"';
            else if (e === "\\") s += "\\";
            else if (e === "\n") { /* line continuation: drop both */ }
            else s += "\\" + e; /* other escapes stay verbatim */
            j += 2; continue;
          }
          if (d === '"') break;
          s += d; j++;
        }
        if (j >= text.length) fatal = true; /* unterminated string */
        toks.push({ t: "id", v: s, q: true });
        i = j + 1; continue;
      }
      if (c === "<") { fatal = true; break; }
      if (c === "-" && text.charAt(i + 1) === ">") { toks.push({ t: "->" }); i += 2; continue; }
      if (c === "-" && text.charAt(i + 1) === "-") { toks.push({ t: "--" }); i += 2; continue; }
      if ("{}[]=,;:".indexOf(c) >= 0) { toks.push({ t: c }); i++; continue; }
      if (isIdStart(c) || /[0-9]/.test(c) || (c === "-" && /[0-9.]/.test(text.charAt(i + 1)))) {
        var k = i + (c === "-" ? 1 : 0);
        while (k < text.length && (isIdChar(text.charAt(k)) || text.charAt(k) === ".")) k++;
        toks.push({ t: "id", v: text.slice(i, k) });
        i = k; continue;
      }
      i++; /* unknown character: skip */
    }
    if (fatal) return null;

    var pos = 0;
    function peek() { return toks[pos] || null; }
    function next() { return toks[pos++] || null; }
    function isKw(tok, kw) { return !!tok && tok.t === "id" && !tok.q && tok.v.toLowerCase() === kw; }

    var nodes = [], byId = Object.create(null), edges = [];
    var frames = []; /* open subgraph frames {name, label} */
    function reg(id) {
      var n = byId[id];
      if (!n) { n = { id: id, label: id, frames: [] }; byId[id] = n; nodes.push(n); }
      frames.forEach(function (f) { if (n.frames.indexOf(f) < 0) n.frames.push(f); });
      return n;
    }
    function parseAttrs() {
      var attrs = Object.create(null);
      while (peek() && peek().t === "[") {
        next();
        while (peek() && peek().t !== "]") {
          var k = next();
          if (k.t === "id") {
            if (peek() && peek().t === "=") {
              next();
              var v = next();
              if (v && v.t === "id") attrs[k.v.toLowerCase()] = v.v;
            } else attrs[k.v.toLowerCase()] = "";
          }
        }
        if (peek() && peek().t === "]") next();
      }
      return attrs;
    }
    function styleHas(style, word) {
      if (!style) return false;
      return style.split(/[\s,]+/).indexOf(word) >= 0;
    }
    function parseStatements(frame, depth) {
      while (pos < toks.length && !fatal) {
        var tok = peek();
        if (tok.t === "}") { next(); return true; }
        if (tok.t === ";") { next(); continue; }
        if (isKw(tok, "subgraph") || tok.t === "{") {
          var fr = { name: null, label: null };
          if (isKw(tok, "subgraph")) {
            next();
            var nm = peek();
            if (nm && nm.t === "id") { fr.name = nm.v; next(); }
          }
          if (peek() && peek().t === "{") {
            next();
            if (depth >= 100) { fatal = true; return false; } /* nesting cap */
            frames.push(fr);
            var subClosed = parseStatements(fr, depth + 1);
            frames.pop();
            if (!subClosed) fatal = true; /* EOF inside a subgraph */
          }
          continue;
        }
        if (tok.t !== "id") { next(); continue; }
        var t1 = toks[pos + 1] || null;
        if (t1 && t1.t === "=") { /* level attribute: rankdir=…, label=… */
          var keyTok = next(); next();
          var valTok = next();
          if (frame && keyTok.v.toLowerCase() === "label" && valTok && valTok.t === "id")
            frame.label = valTok.v;
          continue;
        }
        if ((isKw(tok, "graph") || isKw(tok, "node") || isKw(tok, "edge")) && t1 && t1.t === "[") {
          next(); parseAttrs(); continue; /* default attributes: ignored */
        }
        var first = reg(tok.v); next();
        if (peek() && peek().t === ":") { fatal = true; return; } /* port */
        var chain = [first], isEdge = false;
        while (peek() && (peek().t === "->" || peek().t === "--")) {
          if (peek().t === "--") { fatal = true; return; } /* undirected */
          next();
          var nt = next();
          if (!nt || nt.t !== "id") { fatal = true; return; }
          chain.push(reg(nt.v));
          if (peek() && peek().t === ":") { fatal = true; return; } /* port */
          isEdge = true;
        }
        var attrs = parseAttrs();
        if (isEdge) {
          for (var q = 0; q + 1 < chain.length; q++) {
            var e = { from: chain[q].id, to: chain[q + 1].id };
            if (attrs.label != null) {
              var ql = splitQtyLabel(attrs.label);
              if (ql.qty != null) e.qty = ql.qty;
              if (ql.label) e.label = ql.label;
            }
            if (styleHas(attrs.style, "dashed")) e.type = "derive";
            edges.push(e);
          }
        } else {
          if (attrs.label != null) first.label = attrs.label;
          if (styleHas(attrs.style, "bold")) first.kind = "root";
          var u = attrs.url != null ? attrs.url : attrs.href;
          if (u) first.meta = { url: u };
        }
      }
      return false; /* EOF before the closing brace */
    }

    var t0 = peek();
    if (isKw(t0, "strict")) { next(); t0 = peek(); }
    if (isKw(t0, "graph")) return null; /* undirected: outside the subset */
    if (!isKw(t0, "digraph")) return null; /* no header: same rule as fromMermaid */
    next();
    var gname = peek();
    if (gname && gname.t === "id") next(); /* graph name: unused */
    if (!peek() || peek().t !== "{") return null;
    next();
    var closed = parseStatements(null, 0);
    if (fatal || !closed) return null;
    nodes.forEach(function (n) {
      for (var d = n.frames.length - 1; d >= 0; d--) {
        var f = n.frames[d];
        if (!f.name || f.name.indexOf("cluster") !== 0) continue; /* only clusters group */
        var g = f.label || f.name.slice(7).replace(/^_/, "");
        if (g) { n.group = g; break; }
      }
      delete n.frames;
    });
    return { nodes: nodes, edges: edges };
  }

  /* fromTimeline(text) — import a plain-text timeline notation (in the
     spirit of Markwhen): one dated entry per line becomes a node plus a
     timeline event. A line "YYYY-MM-DD label" (a colon after the date
     is allowed) is an entry; a "#" line opens a section whose name
     becomes the group of the entries that follow; consecutive entries
     inside one section are chained with derive edges, in file order.
     The distinct dates, sorted ascending, become the day indices and
     are returned as the data's `dates` labels. An entry may end with
     "@id" to fix its node id; ids are otherwise n1, n2, ... in file
     order (skipping ids already taken). An entry may also end with a
     URL (after the "@id" when both are present), which is carried on
     the node as meta.url — the same convention renderDetail hosts use
     for detail links. "//" lines are comments.
     Strict like the other importers — null, never a partial import,
     for: no dated entries, an invalid calendar date, a content line
     that matches nothing, a missing label, or a duplicate id. */
  function fromTimeline(text) {
    if (typeof text !== "string") return null;
    var lines = text.split(/\r\n|\r|\n/);
    var entries = []; /* {date, label, id, group, sec} */
    var usedIds = Object.create(null);
    var group = null;
    var sec = 0; /* section instance: a reopened heading starts a new one */
    var auto = 0;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].replace(/^\s+|\s+$/g, "");
      if (!line) continue;
      if (line.indexOf("//") === 0) continue;
      if (line.charAt(0) === "#") {
        group = line.replace(/^#+\s*/, "");
        if (!group) return null;
        sec++;
        continue;
      }
      var m = line.match(/^(\d{4})-(\d{2})-(\d{2})\s*:?\s+(\S[\s\S]*)$/);
      if (!m) return null; /* a content line that matches nothing */
      var y = Number(m[1]), mo = Number(m[2]), da = Number(m[3]);
      var dim = [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      if (mo < 1 || mo > 12 || da < 1 || da > dim[mo - 1]) return null; /* not a real calendar date */
      var label = m[4].replace(/\s+$/g, "");
      var url = null;
      var um = label.match(/^(.*?)\s+(https?:\/\/[^\s]+)$/);
      if (um) { label = um[1]; url = um[2]; }
      var id = null;
      var im = label.match(/^(.*?)\s+@([A-Za-z0-9_-]+)$/);
      if (im) { label = im[1]; id = im[2]; }
      if (/^@[A-Za-z0-9_-]+$/.test(label)) return null; /* an id with no label */
      if (!label) return null;
      if (id) {
        if (usedIds[id]) return null; /* duplicate id */
      } else {
        do { auto++; id = "n" + auto; } while (usedIds[id]);
      }
      usedIds[id] = 1;
      entries.push({ date: m[1] + "-" + m[2] + "-" + m[3], label: label, id: id, group: group, sec: sec, url: url });
    }
    if (!entries.length) return null;
    var seen = Object.create(null), dates = [];
    entries.forEach(function (e) { if (!seen[e.date]) { seen[e.date] = 1; dates.push(e.date); } });
    dates.sort();
    var dayOf = Object.create(null);
    dates.forEach(function (d, ix) { dayOf[d] = ix; });
    var nodes = [], edges = [], events = [], prev = null;
    entries.forEach(function (e) {
      var n = { id: e.id, label: e.label, day: dayOf[e.date] };
      if (e.group) n.group = e.group;
      if (e.url) n.meta = { url: e.url };
      nodes.push(n);
      events.push({ day: dayOf[e.date], text: e.label });
      if (prev && prev.sec === e.sec) edges.push({ from: prev.id, to: e.id, type: "derive" });
      prev = e;
    });
    return { nodes: nodes, edges: edges, events: events, dates: dates };
  }

  /* buildMermaid(nodes, edges) — the data-level Mermaid twin of the
     handle's exportDOT: the full dataset as flowchart text. Groups
     become subgraphs; qty rides in the edge label as "×N" (after
     any label text); derive edges are dotted; nodes with meta.url
     gain a click line (which fromMermaid reads back). Ids that are
     not Mermaid-safe are
     renamed (m1, m2, …) in the export only — labels carry identity. */
  function buildMermaid(nodes, edges) {
    function mq(t) { return '"' + String(t == null ? "" : t).replace(/"/g, "#quot;") + '"'; }
    /* Strict like buildTimeline: a dataset the notation cannot
       carry whole — a node with no usable id, a repeated id, an
       edge naming a missing node, an edge label holding both "|"
       and a newline — returns null instead of a partial text. */
    var seenIds = Object.create(null), vi, ve;
    for (vi = 0; vi < nodes.length; vi++) {
      if (!nodes[vi] || nodes[vi].id == null || String(nodes[vi].id) === "" || seenIds[String(nodes[vi].id)]) return null;
      seenIds[String(nodes[vi].id)] = 1;
    }
    for (vi = 0; vi < edges.length; vi++) {
      ve = edges[vi];
      if (!ve || ve.from == null || ve.to == null || !seenIds[String(ve.from)] || !seenIds[String(ve.to)]) return null;
      var vlab = joinQtyLabel(ve.label || "", ve.qty != null ? ve.qty : null);
      if (vlab.indexOf("|") >= 0 && vlab.indexOf("\n") >= 0) return null;
    }
    var used = Object.create(null), safe = Object.create(null), mi = 0;
    nodes.forEach(function (n) { if (/^[A-Za-z][A-Za-z0-9_]*$/.test(n.id) && !used[n.id]) { safe[n.id] = n.id; used[n.id] = 1; } });
    nodes.forEach(function (n) { if (!safe[n.id]) { do { mi++; } while (used["m" + mi]); safe[n.id] = "m" + mi; used["m" + mi] = 1; } });
    function stmt(n) { return safe[n.id] + "[" + mq(n.label || n.id) + "]"; }
    var out = ["flowchart TD"], groups = Object.create(null), order = [];
    nodes.forEach(function (n) {
      if (n.group) { if (!groups[n.group]) { groups[n.group] = []; order.push(n.group); } groups[n.group].push(n); }
    });
    nodes.forEach(function (n) { if (!n.group) out.push("  " + stmt(n)); });
    order.forEach(function (g, gi) {
      out.push("  subgraph g" + gi + "[" + mq(g) + "]");
      groups[g].forEach(function (n) { out.push("    " + stmt(n)); });
      out.push("  end");
    });
    edges.forEach(function (e) {
      var lab = joinQtyLabel(e.label || "", e.qty != null ? e.qty : null);
      var from = safe[e.from], to = safe[e.to];
      if (!lab) { out.push("  " + from + (e.type === "derive" ? " -.-> " : " --> ") + to); return; }
      /* "|" cannot ride in the |label| form and a newline cannot
         ride unquoted: use the dash form for "|", a quoted label
         for a newline ("&quot;" is what the importer restores). */
      var term = e.type === "derive" ? ".->" : "-->";
      if (lab.indexOf("|") < 0 && lab.indexOf("\n") < 0) {
        if (e.type === "derive") out.push("  " + from + " -. " + lab + " .-> " + to);
        else out.push("  " + from + " -->|" + lab + "| " + to);
      } else if (lab.indexOf("\n") < 0 && lab.indexOf(term) < 0) {
        if (e.type === "derive") out.push("  " + from + " -. " + lab + " .-> " + to);
        else out.push("  " + from + " -- " + lab + " --> " + to);
      } else {
        var qlab = '"' + lab.replace(/"/g, "&quot;") + '"';
        if (e.type === "derive") out.push("  " + from + " -.->|" + qlab + "| " + to);
        else out.push("  " + from + " -->|" + qlab + "| " + to);
      }
    });
    nodes.forEach(function (n) { if (n.meta && n.meta.url) out.push("  click " + safe[n.id] + " href " + mq(n.meta.url)); });
    return out.join("\n") + "\n";
  }

  /* buildTimeline(nodes, dates) — the dataset as timeline notation
     that fromTimeline reads back: one dated entry per node, grouped
     into sections (the ungrouped section first, so its entries are
     not absorbed into a neighbour on re-import), each entry carrying
     its @id and its meta.url. Strict like the importers: returns
     null when the dataset cannot be expressed — no ISO date labels,
     a node without a day, or an id the notation cannot carry.
     Re-importing chains consecutive entries of a section with derive
     edges and regenerates the events from the labels, so the edge
     set and the events of the original are not preserved verbatim. */
  function buildTimeline(nodes, dates) {
    if (!dates || !dates.length) return null;
    for (var i = 0; i < dates.length; i++) if (!/^\d{4}-\d{2}-\d{2}$/.test(dates[i])) return null;
    var byGroup = Object.create(null), order = [];
    function sec(name) {
      if (!byGroup[name]) { byGroup[name] = { name: name, items: [] }; order.push(byGroup[name]); }
      return byGroup[name];
    }
    for (var j = 0; j < nodes.length; j++) {
      var n = nodes[j];
      if (typeof n.day !== "number" || !dates[n.day]) return null;
      if (!/^[A-Za-z0-9_-]+$/.test(n.id)) return null;
      sec(n.group || "").items.push({ n: n, ix: j });
    }
    var out = [];
    order.sort(function (a, b) { return (a.name === "" ? 0 : 1) - (b.name === "" ? 0 : 1); });
    order.forEach(function (sc) {
      if (sc.name) out.push("# " + sc.name);
      sc.items.sort(function (a, b) { return a.n.day - b.n.day || a.ix - b.ix; });
      sc.items.forEach(function (it) {
        var nd = it.n;
        var line = dates[nd.day] + " " + (nd.label || nd.id) + " @" + nd.id;
        if (nd.meta && nd.meta.url) line += " " + nd.meta.url;
        out.push(line);
      });
    });
    return out.join("\n") + "\n";
  }

  global.keifu = { mount: mount, registerView: registerView, fromMermaid: fromMermaid, fromDOT: fromDOT, fromTimeline: fromTimeline, toMermaid: buildMermaid, toTimeline: buildTimeline, version: "0.21.1" };
})(typeof window !== "undefined" ? window : this);
