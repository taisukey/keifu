---
title: "keifu — recipes"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-recipes-index * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-recipes-index { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-recipes-index a { color:inherit; }
.pg-recipes-index a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-recipes-index .col { max-width:720px; }
.pg-recipes-index .muted { color:var(--color-fg3); }
.pg-recipes-index h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-recipes-index h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-recipes-index .face { border:1px solid var(--color-line); border-radius:12px; padding:12px 14px; margin:10px 0; }
.pg-recipes-index .face b { font-size:13px; }
.pg-recipes-index .face p { margin:4px 0 0; }
.pg-recipes-index .face .thumb { float:right; width:190px; height:auto; margin:2px 0 8px 12px; border:1px solid var(--color-line-soft); border-radius:6px; background:#fff; }
.pg-recipes-index .face::after { content:""; display:block; clear:both; }
.pg-recipes-index .ja { display:block; color:var(--color-fg3); font-size:12px; margin-top:2px; }
html[data-mode="dark"] { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); color-scheme:dark; }
html[data-mode="system"] { color-scheme:light dark; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); }}
@keyframes kfblink {50%{opacity:0}}
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-recipes-index .col > *:nth-child(2), .pg-recipes-index .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-recipes-index .col > *:nth-child(3), .pg-recipes-index .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-recipes-index .col > *:nth-child(4), .pg-recipes-index .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-recipes-index .col > *:nth-child(5), .pg-recipes-index .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-recipes-index .col > *:nth-child(6), .pg-recipes-index .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-recipes-index .col > *:nth-child(7), .pg-recipes-index .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-recipes-index .col > *:nth-child(8), .pg-recipes-index .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-recipes-index .col > *:nth-child(n+9), .pg-recipes-index .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-recipes-index #modeBtn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid currentColor; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-recipes-index #modeBtn:hover { background:#ffff00; color:#000; border-color:#ffff00; }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
</style>

<div class="pg pg-recipes-index">
<p><button class="btn" type="button" id="modeBtn">mode: system</button></p>
<div class="col">
<p class="muted"><a href="../">keifu</a> / recipes</p>
<p><b>English</b> · <a href="index.ja.html">日本語</a></p>
<h1># Recipes</h1>
<p>A recipe is not a library. It is a document: one dataset, plus the heading,
legend and notes that make it readable for a purpose. The grammar stays the
same — <span class="muted">nodes / edges / day / group</span> — only the face changes.</p>
<p>The first recipe is a family. The Hoshino family below is fictional:
11 people, 15 relations, 3 generations. The same
<a href="people-data.json">people-data.json</a> feeds every face.</p>
<h2>## The faces</h2>
<div class="face"><b><a href="people.html">People — three faces of one family</a></b><span class="ja">A relationship map, a family tree, playback by generation</span>
<img class="thumb" src="../public/recipes/thumbs/people.svg" alt="">
<p>One screen, three readings of the same family — a relationship map, a
family tree, and a generation-by-generation playback. Switching the view
never changes the data: 11 people, 15 relations, 3 generations, throughout.</p></div>
<div class="face"><b><a href="print.html">Print figure (colour)</a></b><span class="ja">Print figure (colour)</span>
<img class="thumb" src="../public/recipes/thumbs/print.svg" alt="">
<p>A still figure for articles and CMS pages: title, caption, legend and
source in one SVG (exportSVG). Nothing to operate — it is meant to be read,
not touched.</p></div>
<div class="face"><b><a href="print-mono.html">Print figure (mono)</a></b><span class="ja">Print figure (mono)</span>
<img class="thumb" src="../public/recipes/thumbs/print-mono.svg" alt="">
<p>The same figure in the mono tone, for newspapers and print, where it
must survive black-and-white reproduction.</p></div>
<div class="face"><b><a href="keizu.html">Keizu — the formal genealogy</a></b><span class="ja">Keizu (the formal genealogy)</span>
<img class="thumb" src="../public/recipes/thumbs/keizu.svg" alt="">
<p>The formal Japanese genealogy style: name boxes with orthogonal
connectors, marriage as a double horizontal line, a birth child as a single
vertical line, an adopted child as a double one.</p></div>
<div class="face"><b><a href="pedigree.html">Pedigree — the ancestor chart</a></b><span class="ja">Pedigree (the ancestor chart)</span>
<img class="thumb" src="../public/recipes/thumbs/pedigree.svg" alt="">
<p>The Western ancestor chart: the person on the left, ancestors doubling
to the right, each carrying an Ahnentafel number (1 = the person,
2 = father, 3 = mother, 2n / 2n+1 from there).</p></div>
<div class="face"><b><a href="sankey.html">Flow of quantities — the Sankey rule</a></b><span class="ja">Flow of quantities (the Sankey rule)</span>
<img class="thumb" src="../public/recipes/thumbs/sankey.svg" alt="">
<p>Not a face but a rule: when the edges carry real quantities — a parts
list above all — flow is the root's qty multiplied down the edges and
summed per parent, and band thickness is proportional to flow. The
Since 0.20.0 the renderer ships as an add-on file, keifu-sankey.js;
the rule is still the recipe.</p></div>
<h2>## Making your own</h2>
<p>Write your data in the keifu format, pick the face that matches the
purpose — reading on screen, printing, or following the formal conventions —
and keep the heading, legend and notes with the data. That set is the recipe.</p>
<p class="muted"><a href="../demo.html">Live demo</a> · <a href="../guide.html">Guide</a> · <a href="../sample-parts.en.html">Sample: parts catalogue</a></p>
</div>
</div>

<PageScript src="/page-js/recipes-index.js" />
