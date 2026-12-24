---
title: "keifu — the extracted component, live"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-demo * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-demo { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-demo a { color:inherit; }
.pg-demo a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-demo .col { max-width:720px; }
.pg-demo .muted { color:var(--color-fg3); }
.pg-demo .box { border:1px solid var(--color-line); border-radius:12px; padding:12px; margin:10px 0 26px; }
.pg-demo h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-demo h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-demo .kf { --kf-border:var(--color-line); --kf-muted:var(--color-fg3); }
.pg-demo button { font:inherit; padding:4px 10px; border:1px solid var(--color-line); border-radius:8px; background:transparent; color:inherit; cursor:pointer; margin:0 4px 6px 0; }
.pg-demo button:hover { background:var(--color-fg); color:var(--color-bg); border-color:var(--color-fg); }
.pg-demo button:focus-visible { outline:2px solid var(--color-fg); outline-offset:2px; }
html[data-mode="dark"] { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); color-scheme:dark; }
html[data-mode="system"] { color-scheme:light dark; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); }}
html[data-mode="dark"] .kf[data-tone="std"] { --kf-fg:#eee; --kf-muted:#9a9a9a; --kf-border:#5558; --kf-edge:#8a8a8a; --kf-accent:#e8e8ea; --kf-on-accent:#151516; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] .kf[data-tone="std"] { --kf-fg:#eee; --kf-muted:#9a9a9a; --kf-border:#5558; --kf-edge:#8a8a8a; --kf-accent:#e8e8ea; --kf-on-accent:#151516; }}
@keyframes kfblink {50%{opacity:0}}
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-demo .col > *:nth-child(2), .pg-demo .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-demo .col > *:nth-child(3), .pg-demo .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-demo .col > *:nth-child(4), .pg-demo .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-demo .col > *:nth-child(5), .pg-demo .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-demo .col > *:nth-child(6), .pg-demo .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-demo .col > *:nth-child(7), .pg-demo .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-demo .col > *:nth-child(8), .pg-demo .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-demo .col > *:nth-child(n+9), .pg-demo .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-demo #modeBtn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid currentColor; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-demo #modeBtn:hover { background:#ffff00; color:#000; border-color:#ffff00; }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
.pg-demo .kflogo-l, .pg-demo .kflogo-d { display: block; }
.pg-demo .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-demo .kflogo-l { display: none; }
.pg-demo .kflogo-d { display: block; }}
</style>

<div class="pg pg-demo">
<div class="col">
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># keifu — the extracted component, live</h1>
<p><button id="modeBtn" type="button">mode: system</button></p>
<p><b>English</b> · <a href="demo.ja.html">日本語</a></p>
<p class="muted">The two mounts below are drawn by <b>keifu.js</b> alone — the component extracted from chatmap. One script tag, one JSON object each. No build, no dependencies. Source: <a href="https://github.com/taisukey/keifu/blob/main/keifu.js">keifu.js</a> in this repository (this page loads a copy of the same file).</p>
<h2>## A bill of materials (DAG, quantities, a shared part)</h2>
<p class="muted">v0.2 adds a programmatic API. Drive it from outside:</p>
<p>
<button id="bFocus">focus(Circlip)</button>
<button id="bFit">fit()</button>
<button id="bFilter">filter(parts only)</button>
<button id="bUnfilter">filter(null)</button>
<button id="bCollapse">collapse(ENG-000)</button>
<button id="bExpand">expand(ENG-000)</button>
</p>
<p class="muted">Keyboard: click the graph frame, then arrow keys move the selection and Enter centres it.</p>
<p class="muted" id="log">events: —</p>
<div class="box" id="bom"></div>
<p class="muted">Take it out of the page — a file download, the export text, or a copied link:</p>
<p>
<button id="bSvg">export SVG ↓</button>
<button id="bDot">export DOT</button>
<button id="bShare">share link</button>
</p>
<pre id="dotOut" style="display:none;overflow:auto;border:1px solid var(--line,#ccc);padding:8px;font-size:11px;line-height:1.5"></pre>
<p class="muted">Wheel zooms, dragging the background pans, hovering a node fires onHover, ending a drag fires onDragEnd.</p>
<h2>## A lineage (derive edges, a superseded draft, playback)</h2>
<div class="box" id="lin"></div>
<h2>## Custom rendering (renderNode / renderDetail) and tones</h2>
<p class="muted">This third mount draws each node with <b>renderNode</b> (an image badge + label) and replaces the detail panel with <b>renderDetail</b> — click a node. The detail HTML is yours, links included: <b>Project</b> and <b>Circlip</b> carry a <b>meta.url</b> that renderDetail turns into an anchor. Tone presets are built in:</p>
<p>
<button id="bToneStd">tone: std</button>
<button id="bToneDark">tone: dark</button>
<button id="bToneMono">tone: mono</button>
</p>
<p>
<button id="bThemeBlueprint">theme: blueprint</button>
<button id="bThemePaper">theme: paper</button>
<button id="bThemeOff">theme: none</button>
</p>
<p class="muted">Themes are the theming contract in action: a <b>{vars, colors}</b> object applied with <b>setTheme()</b>. vars are the <b>--kf-*</b> CSS variables (they outrank the tone presets); colors maps group/kind keys to node colours.</p>
<div class="box" id="custom"></div>
<h2>## From Mermaid (fromMermaid)</h2>
<p class="muted">Paste a Mermaid flowchart and render it with keifu. Supported subset: node shapes, chains, <b>&amp;</b> fan-out, edge labels (both forms), dotted links (drawn as derive edges) and subgraphs (which become groups).</p>
<p><textarea id="mmText" rows="9" style="width:100%;font:inherit;font-size:12px">flowchart TB
  subgraph Engine
    ENG[ENG-000] --> PST[PST-201]
    ENG --> CRK[CRK-100]
  end
  PRJ[Project] --> ENG
  PST --> CLIP[Circlip]
  CRK --> CLIP
  ENG -.-> NOTE[Assembly note]</textarea></p>
<p><button id="bMm">render from Mermaid</button> <span class="muted" id="mmMsg"></span></p>
<div class="box" id="mm"></div>
<h2>## From DOT (fromDOT)</h2>
<p class="muted">Paste a Graphviz DOT digraph and render it with keifu. This is the reverse of <b>exportDOT</b> above, so its output round-trips: groups come back from clusters, <b>×N</b> labels become quantities, dashed edges become derive edges and bold nodes become roots. Undirected graphs, HTML-like labels and port specifications are outside the subset and are refused.</p>
<p><textarea id="dotText" rows="11" style="width:100%;font:inherit;font-size:12px">digraph keifu {
  rankdir=TB;
  subgraph cluster_bom {
    label="bom";
    "proj" [label="Project", style="bold"];
    "eng" [label="ENG-000"];
    "pst" [label="PST-201"];
    "crank" [label="CRK-100"];
    "clip" [label="Circlip"];
  }
  "proj" -> "eng";
  "eng" -> "pst";
  "eng" -> "crank";
  "pst" -> "clip" [label="×2"];
  "crank" -> "clip" [label="×2"];
}</textarea></p>
<p><button id="bDotIn">render from DOT</button> <span class="muted" id="dotMsg"></span></p>
<div class="box" id="dot"></div>
<h2>## From timeline text (fromTimeline)</h2>
<p class="muted">Write a timeline as plain text — one <b>YYYY-MM-DD label</b> entry per line — and render it with keifu. A <b>#</b> heading opens a section (it becomes the group), consecutive entries in a section are chained as derive edges, and each entry also becomes a timeline event, so the day slider and the timeline view tell the story. An entry may end with <b>@id</b> to fix its node id. Invalid calendar dates, unrecognised lines and duplicate ids are refused.</p>
<p><textarea id="tlText" rows="9" style="width:100%;font:inherit;font-size:12px"># keifu releases
2026-11-26 v0.5.0 published to npm @v050
2026-11-27 moved into its own repository @repo
2026-11-27 v0.7.0 Mermaid import @v070
2026-11-27 v0.8.0 theme contract @v080
2026-11-28 v0.9.0 DOT import @v090
2026-11-28 v0.10.0 timeline text import @v0100</textarea></p>
<p><button id="bTl">render from timeline text</button> <span class="muted" id="tlMsg"></span></p>
<div class="box" id="tl"></div>
<h2>## Driving the timeline from the host (setDay / play / pause)</h2>
<p class="muted">The timeline is not only the built-in slider's: <b>setDay</b> jumps (snapping to the nearest registered day, <code>null</code> is the latest), and <b>play</b> / <b>pause</b> drive playback from the host. The readout is the mount's <code>onDayChange</code>.</p>
<p>
<button id="bDay0">day 0</button>
<button id="bDay1">day 1</button>
<button id="bDay2">day 2</button>
<button id="bDayL">latest</button>
<button id="bPlay">play</button>
<button id="bPause">pause</button>
<span id="dayMsg" class="muted"></span>
</p>
<div class="box" id="drive"></div>
<p class="muted">← <a href="./">keifu</a> · <a href="https://taisukey.github.io/keifu/edit.html" target="_blank" rel="noreferrer">editor</a> · <a href="guide.html">guide</a> · <a href="https://taisukey.github.io/chatmap/" target="_blank" rel="noreferrer">chatmap</a> · <a href="https://studiotico.com">studiotico.com</a></p>
</div>
</div>

<PageScript src="/page-js/demo.js" :deps="['/keifu.js']" />
