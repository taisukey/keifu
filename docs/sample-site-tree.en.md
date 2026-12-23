---
title: "keifu sample: a site tree — one map, three views (fictional data)"
---

<style>
.pg-sample-site-tree-en { font-family:system-ui,sans-serif; background:#f7f7f8; color:#151516; max-width:760px; line-height:1.7; }
.pg-sample-site-tree-en h1 { font-size:20px; }
.pg-sample-site-tree-en h2 { font-size:16px; margin-top:28px; }
.pg-sample-site-tree-en p, .pg-sample-site-tree-en li { color:#333; }
.pg-sample-site-tree-en img { max-width:100%; border:1px solid #ddd; border-radius:8px; }
.pg-sample-site-tree-en pre { background:#151516; color:#f7f7f8; border-radius:8px; padding:12px; overflow:auto; line-height:1.5; }
.pg-sample-site-tree-en code { font-family:ui-monospace,monospace; }
:root { --color-fg:#151516; --color-fg3:#8a8a90; }
@keyframes kfblink {50%{opacity:0}}
.pg-sample-site-tree-en .sg-head { margin:0 0 26px; }
.pg-sample-site-tree-en a { color:#151516; }
:root { --color-fg:#151516; --color-bg:#f7f7f8; --color-fg3:#6b6b70; --color-line:#cfcfd4; --color-line-soft:#e3e3e6; --hl:#ffff00; --font-mono:ui-monospace,Menlo,monospace; }
.pg-sample-site-tree-en .treebox { border: 1px solid var(--color-line); margin: 26px 0 8px; }
.pg-sample-site-tree-en .treebar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 8px 12px; border-bottom: 1px solid var(--color-line-soft); }
.pg-sample-site-tree-en .treebar .path { font-weight: 700; }
.pg-sample-site-tree-en .treebar .tools { margin-left: auto; display: flex; gap: 2px; }
.pg-sample-site-tree-en .treebar .tools button { background: none; border: 0; color: var(--color-fg3); cursor: pointer; padding: 8px 8px; min-height: 36px; font-size: 12px; line-height: 1; white-space: nowrap; }
.pg-sample-site-tree-en .treebar .tools button:hover { color: #000; background: var(--hl); }
.pg-sample-site-tree-en .tree { padding: 10px 12px 12px; overflow-x: hidden; }
.pg-sample-site-tree-en .tree ul { list-style: none; margin: 0; padding: 0; }
.pg-sample-site-tree-en .tree ul ul { margin-left: 10px; padding-left: 16px; border-left: 1px solid var(--color-line-soft); }
.pg-sample-site-tree-en .tree li { margin: 0; padding: 0; }
.pg-sample-site-tree-en .trow { display: flex; align-items: center; gap: 7px; min-height: 36px; padding: 4px 6px; margin: 0 -6px; cursor: pointer; user-select: none; white-space: nowrap; }
.pg-sample-site-tree-en .trow:hover { background: color-mix(in srgb, var(--color-fg) 7%, transparent); }
.pg-sample-site-tree-en .trow .tw { flex: none; width: 14px; text-align: center; color: var(--color-fg3); font-size: 11px; }
.pg-sample-site-tree-en .trow .kind { flex: none; color: var(--color-fg3); font-size: 11px; width: 30px; }
.pg-sample-site-tree-en .trow.folder .name { font-weight: 700; }
.pg-sample-site-tree-en .trow .count { color: var(--color-fg3); font-size: 11px; border: 1px solid var(--color-line-soft); padding: 0 6px; line-height: 18px; }
.pg-sample-site-tree-en .trow a { text-decoration: none; }
.pg-sample-site-tree-en .trow a:hover { background: var(--hl); color: #000; }
.pg-sample-site-tree-en .kids { display: block; }
.pg-sample-site-tree-en li.folded > .kids { display: none; }
.pg-sample-site-tree-en li.folded > .trow .count { display: inline-block; }
.pg-sample-site-tree-en .trow .count { display: none; }
.pg-sample-site-tree-en .treehint { padding: 0 12px 10px; color: var(--color-fg3); font-size: 12px; }
.pg-sample-site-tree-en .treecredit { padding: 0 12px 10px; font-size: 11px; }
.pg-sample-site-tree-en .treebar .tools button[aria-pressed="true"] { color: var(--color-bg); background: var(--color-fg); font-weight: 700; }
.pg-sample-site-tree-en .graphview { padding: 8px 6px 4px; position: relative; }
.pg-sample-site-tree-en .gzoom { position: absolute; right: 8px; top: 8px; display: flex; flex-direction: column; gap: 4px; z-index: 5; }
.pg-sample-site-tree-en .gzoom button { font: inherit; width: 28px; height: 28px; line-height: 1; padding: 0; border: 1px solid var(--color-line); border-radius: 6px; background: var(--color-bg); color: var(--color-fg); cursor: pointer; }
.pg-sample-site-tree-en .gzoom button:disabled { opacity: .35; cursor: default; }
.pg-sample-site-tree-en .graphview svg { display: block; width: 100%; height: auto; touch-action: none; }
.pg-sample-site-tree-en .gedge { stroke: var(--color-line); stroke-width: 1; }
.pg-sample-site-tree-en .gnode { cursor: pointer; }
.pg-sample-site-tree-en .gnode circle { fill: var(--color-bg); stroke: var(--color-fg3); stroke-width: 1.2; }
.pg-sample-site-tree-en .gnode.dir circle { fill: var(--color-fg); stroke: var(--color-fg); }
.pg-sample-site-tree-en .gnode:hover circle { stroke: var(--color-fg); stroke-width: 2.2; }
.pg-sample-site-tree-en .gnode text { font-family: var(--font-mono); font-size: 10.5px; fill: var(--color-fg); text-anchor: middle; pointer-events: none; }
.pg-sample-site-tree-en .gnode.dir text { font-weight: 700; }
.pg-sample-site-tree-en .cardsview[hidden] { display: none; }
.pg-sample-site-tree-en .cardsview { display: grid; grid-template-columns: repeat(auto-fill, minmax(148px, 1fr)); gap: 8px; padding: 10px 12px 12px; }
.pg-sample-site-tree-en .gcard { border: 1px solid var(--color-line-soft); padding: 8px 10px; }
.pg-sample-site-tree-en .gcard.file { cursor: pointer; }
.pg-sample-site-tree-en .gcard.file:hover { background: color-mix(in srgb, var(--color-fg) 7%, transparent); }
.pg-sample-site-tree-en .gcard .kind { color: var(--color-fg3); font-size: 11px; }
.pg-sample-site-tree-en .gcard { min-width: 0; }
.pg-sample-site-tree-en .gcard .to { overflow-wrap: anywhere; }
.pg-sample-site-tree-en .gcard .name { font-weight: 700; margin-top: 2px; overflow-wrap: anywhere; }
.pg-sample-site-tree-en .gcard .to { color: var(--color-fg3); font-size: 11px; margin-top: 2px; }
.pg-sample-site-tree-en h2 { scroll-margin-top:16px; }
html[data-mode="dark"] { --color-bg:#151516; --color-fg:#e8e8ea; --color-fg3:#9a9aa0; --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); color-scheme:dark; }
html[data-mode="system"] { color-scheme:light dark; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-bg:#151516; --color-fg:#e8e8ea; --color-fg3:#9a9aa0; --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); }
html[data-mode="system"] body { background:#151516; color:#e8e8ea; }}
html[data-mode="dark"] body { background:#151516; color:#e8e8ea; }
.pg-sample-site-tree-en #modeBtn { font:inherit; font-size:12px; padding:5px 12px; border:1px solid var(--color-line); border-radius:999px; background:transparent; color:inherit; cursor:pointer; }
html[data-mode="dark"] a { color:#e8e8ea; }
html[data-mode="dark"] .note { color:#b9b9be; }
html[data-mode="dark"] .tree .name { color:var(--color-fg); }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] a { color:#e8e8ea; }
html[data-mode="system"] .note { color:#b9b9be; }
html[data-mode="system"] .tree .name { color:var(--color-fg); }}
html[data-mode="dark"] p, html[data-mode="dark"] li { color:#d8d8dc; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] p, html[data-mode="system"] li { color:#d8d8dc; }}
.pg-sample-site-tree-en { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:13px; line-height:22px; }
.pg-sample-site-tree-en .col { max-width:640px; margin:0 auto; padding:28px 16px 8px; }
.pg-sample-site-tree-en h1 { font-size:15px; margin:28px 0 6px; }
.pg-sample-site-tree-en h2 { font-size:13px; margin:30px 0 6px; }
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-sample-site-tree-en .col > *:nth-child(2), .pg-sample-site-tree-en .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-sample-site-tree-en .col > *:nth-child(3), .pg-sample-site-tree-en .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-sample-site-tree-en .col > *:nth-child(4), .pg-sample-site-tree-en .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-sample-site-tree-en .col > *:nth-child(5), .pg-sample-site-tree-en .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-sample-site-tree-en .col > *:nth-child(6), .pg-sample-site-tree-en .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-sample-site-tree-en .col > *:nth-child(7), .pg-sample-site-tree-en .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-sample-site-tree-en .col > *:nth-child(8), .pg-sample-site-tree-en .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-sample-site-tree-en .col > *:nth-child(n+9), .pg-sample-site-tree-en .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-sample-site-tree-en #modeBtn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid currentColor; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-sample-site-tree-en #modeBtn:hover { background:#ffff00; color:#000; border-color:#ffff00; }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
</style>

<div class="pg pg-sample-site-tree-en">
<div class="col">
<div class="sg-head">
<p><button type="button" id="modeBtn">mode: system</button></p></div>
<p class="sg-lang"><a href="sample-site-tree.html">日本語</a> · <b>English</b> · <a href="./">keifu</a></p>
<h1>Site tree — one map, three views</h1>
<ul class="note">
<li>A sample that shows a site's structure in three views — tree, graph and cards. It is the same component used on the Studio Tico site and portal, packaged so you can copy it.</li><li>The data is a fictional workshop site (atelier.example). It is not a real site.</li><li>Single file, zero dependencies. Copy this page's source and replace the tree items and link targets with your own.</li>
</ul>
<div class="treebox">
        <div class="treebar">
          <span class="path">atelier.example/</span>
          <span class="muted">Site tree</span>
          <span class="tools">
            <button type="button" id="viewTree" aria-pressed="true">Tree</button>
            <button type="button" id="viewGraph" aria-pressed="false">Graph</button>
            <button type="button" id="viewCards" aria-pressed="false">Cards</button>
          </span>
        </div>
        <div class="tree" id="tree" role="tree" aria-label="Site tree">
          <ul>
            <li class="tnode" role="treeitem" aria-expanded="true">
              <div class="trow folder" data-toggle><span class="tw">▾</span><span class="kind">dir</span><span class="name">atelier.example/</span><span class="count"></span></div>
              <ul class="kids">
<li class="tnode" role="treeitem" aria-expanded="true"><div class="trow folder" data-toggle><span class="tw">▾</span><span class="kind">dir</span><span class="name">about/</span><span class="count"></span></div><ul class="kids"><li><div class="trow"><span class="tw"></span><span class="kind">txt</span><a href="#about" data-jump>profile.html</a></div></li><li><div class="trow"><span class="tw"></span><span class="kind">txt</span><a href="#about" data-jump>access.html</a></div></li></ul></li><li class="tnode" role="treeitem" aria-expanded="true"><div class="trow folder" data-toggle><span class="tw">▾</span><span class="kind">dir</span><span class="name">works/</span><span class="count"></span></div><ul class="kids"><li><div class="trow"><span class="tw"></span><span class="kind">txt</span><a href="#works" data-jump>lamp.html</a></div></li><li><div class="trow"><span class="tw"></span><span class="kind">txt</span><a href="#works" data-jump>chair.html</a></div></li><li><div class="trow"><span class="tw"></span><span class="kind">txt</span><a href="#works" data-jump>shelf.html</a></div></li></ul></li><li class="tnode" role="treeitem" aria-expanded="true"><div class="trow folder" data-toggle><span class="tw">▾</span><span class="kind">dir</span><span class="name">journal/</span><span class="count"></span></div><ul class="kids"><li><div class="trow"><span class="tw"></span><span class="kind">txt</span><a href="#journal" data-jump>2026-01.html</a></div></li><li><div class="trow"><span class="tw"></span><span class="kind">txt</span><a href="#journal" data-jump>2026-02.html</a></div></li></ul></li><li><div class="trow"><span class="tw"></span><span class="kind">txt</span><a href="#contact" data-jump>contact.html</a></div></li>
              </ul>
            </li>
          </ul>
        </div>
        <div class="graphview" id="graphview" hidden><div class="gzoom"><button type="button" id="gzIn" aria-label="Zoom in" title="Zoom in">+</button><button type="button" id="gzOut" aria-label="Zoom out" title="Zoom out" disabled>−</button></div></div>
        <div class="cardsview" id="cardsview" hidden></div>
        <div class="treehint">In every view, pressing a file jumps to its section.</div>
        <div class="treecredit muted">Drawing — the keifu library itself.</div>
      </div>
<h2>To use it on your own site</h2>
<ul>
<li>Copy this page's source (the box's CSS and scripts are all inside)</li><li>Replace the tree items (folders and files) and the # link targets with your own pages</li><li>The graph and cards are built automatically from the tree items — nothing else to make</li>
</ul>
<h2 id="about">about — about the workshop</h2>
<p>A section introducing the fictional workshop. In this sample, the files under about/ jump here.</p>
<h2 id="works">works — things made</h2>
<p>A lamp, a chair, a shelf. A section of fictional works.</p>
<h2 id="journal">journal — monthly notes</h2>
<p>A section of monthly records.</p>
<h2 id="contact">contact</h2>
<p>A contact section.</p>
<p class="note">A prototype sample. The data is fictional. · <a href="https://github.com/taisukey/keifu">GitHub</a></p>
</div>
</div>

<PageScript src="/page-js/sample-site-tree-en.js" />
