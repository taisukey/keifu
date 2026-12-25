---
title: "keifu — one JSON in, graph / cards / tree / matrix out, lineage included"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --color-line-soft:rgba(7,7,8,.13); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-index * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-index { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-index a { color:inherit; }
.pg-index a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-index :focus-visible { outline:2px solid var(--color-fg); outline-offset:2px; }
.pg-index .col { max-width:640px; }
.pg-index .muted { color:var(--color-fg3); }
.pg-index h1 { font-size:15px; margin:28px 0 6px; }
.pg-index h2 { font-size:13px; margin:30px 0 6px; }
.pg-index p { margin:0 0 10px; white-space:pre-wrap; overflow-wrap:anywhere; }
.pg-index .btn { display:inline-block; border:1px solid var(--color-fg); padding:6px 14px; text-decoration:none; margin:0 8px 8px 0; }
.pg-index .btn:hover { background:var(--hl); color:#000; border-color:var(--hl); }
.pg-index .btnsel { font:inherit; padding:6px 10px; border:1px solid var(--color-fg); background:transparent; color:inherit; margin:0 8px 8px 0; cursor:pointer; }
.pg-index .card { border:1px solid var(--color-line); padding:10px 14px; margin:0 0 10px; }
.pg-index .card b { display:block; }
.pg-index .card span { color:var(--color-fg3); }
.pg-index ul { padding-left:18px; margin:0 0 10px; }
.pg-index footer { margin-top:44px; color:var(--color-fg3); border-top:1px solid var(--color-line-soft); padding-top:10px; }
.pg-index button.btn { font:inherit; background:none; color:inherit; cursor:pointer; }
@keyframes kfblink {50%{opacity:0}}
html.dark { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); color-scheme:dark; }
html.dark { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); }
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-index .col > *:nth-child(2), .pg-index .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-index .col > *:nth-child(3), .pg-index .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-index .col > *:nth-child(4), .pg-index .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-index .col > *:nth-child(5), .pg-index .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-index .col > *:nth-child(6), .pg-index .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-index .col > *:nth-child(7), .pg-index .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-index .col > *:nth-child(8), .pg-index .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-index .col > *:nth-child(n+9), .pg-index .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-index .kflogo-l, .pg-index .kflogo-d { display: block; }
.pg-index .kflogo-d { display: none; }
html.dark .pg-index .kflogo-l { display: none; }
html.dark .pg-index .kflogo-d { display: block; }
</style>

<div class="pg pg-index">
<div class="col">
<p class="muted" style="margin-top:14px">An open-source library from <a href="https://studiotico.com/">studiotico.com</a></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># keifu</h1>
<p>One JSON in — graph, cards, tree and matrix out, lineage included.
One JavaScript file, 28.6 KiB gzipped — runs in old browsers too (verified on an iPad 3).
JSON を渡せば、系譜ごと描く。依存ゼロ、単一ファイル。</p>
<p><span class="muted">Try it:</span><a class="btn" href="https://taisukey.github.io/keifu/playground.html" target="_blank" rel="noreferrer">Playground</a><a class="btn" href="demo.html">Live demo</a><a class="btn" href="https://taisukey.github.io/keifu/edit.html" target="_blank" rel="noreferrer">Editor</a></p>
<p><span class="muted">Read:</span><a class="btn" href="guide.html">Guide</a><a class="btn" href="recipes/">Recipes</a><a class="btn" href="sample-parts.en.html">Sample</a></p>
<p><span class="muted">Samples:</span><select class="btnsel" aria-label="Samples" onchange="if(this.value){location.href=this.value}"><option value="" selected>Choose…</option><option value="samples.en.html">Collection</option><option value="sample-parts.en.html">Parts list</option><option value="sample-genryu.en.html">Genryū</option><option value="sample-site-tree.en.html">Site tree</option><option value="sample-convert.en.html">CSV conversion</option><option value="sample-coffee.en.html">Coffee</option><option value="sample-flow.en.html">Flow</option></select></p>
<div id="topfig" style="margin:20px 0 4px"></div>
<p class="muted">The library itself, live on this page — drag the nodes, press play, switch the view (Graph / Cards / Tree / Matrix). For room to play: <a href="https://taisukey.github.io/keifu/playground.html" target="_blank" rel="noreferrer">Playground</a>.</p>
<h2>## What it is</h2>
<p>A tiny viewer for relationship data — parts, pages, notes, anything with nodes and edges. Feed it one JSON object and it renders four reading views of the same data: an interactive graph (drag, zoom, five layouts), cards for scanning, a tree for reading structure, and a matrix for exact cross-reading. When the data carries days, a fourth layer appears: the lineage — a timeline with playback, derivation edges, and ghost display for what was superseded.
No build step, no dependencies, no CDN, no tracking. It runs from a single file, even offline or from file://, and the nodes stay in the DOM as plain SVG.</p>
<h2>## Data shape</h2>
<p>{ nodes: [{ id, label, kind, group, day }], edges: [{ from, to, qty, type, day }], dates: [...], events: [{ day, text }] }
That is the whole contract. The mount returns a handle — select, focus, filter, collapse, setLayout, setTone, exportSVG — and options carry callbacks and render hooks.</p>
<h2>## Get it</h2>
<ul>
<li><a href="https://www.npmjs.com/package/@taisukey/keifu">npm</a> — npm install @taisukey/keifu</li>
<li>Or copy keifu.js from the <a href="https://github.com/taisukey/keifu">GitHub repository</a> and load it with a script tag</li>
<li>Extracted from <a href="https://github.com/taisukey/chatmap">chatmap</a>, where it still draws the maps</li>
<li>Made by <a href="https://studiotico.com/">Studio Tico</a></li>
</ul>
</div>
</div>

<PageScript src="/page-js/index.js" :deps="['/keifu.js']" />
