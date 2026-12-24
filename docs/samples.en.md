---
title: "keifu samples — reading lineages in the units of daily life"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --color-line-soft:rgba(7,7,8,.13); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-samples-en * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-samples-en { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-samples-en a { color:inherit; }
.pg-samples-en a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-samples-en :focus-visible { outline:2px solid var(--color-fg); outline-offset:2px; }
.pg-samples-en .col { max-width:720px; }
.pg-samples-en .muted { color:var(--color-fg3); }
.pg-samples-en h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-samples-en h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-samples-en p { margin:0 0 10px; }
.pg-samples-en .btn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid var(--color-fg); border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-samples-en .btn:hover { background:var(--hl); color:#000; border-color:var(--hl); }
.pg-samples-en .note { border:1px solid var(--color-line); padding:10px 14px; margin:0 0 14px; }
.pg-samples-en .cards { display:flex; flex-wrap:wrap; gap:8px; margin:14px 0 8px; }
.pg-samples-en .card { text-decoration:none; display:block; border:1px solid var(--color-line); border-radius:12px; padding:8px 12px; min-width:150px; flex:1 1 150px; }
.pg-samples-en .card:hover { background:none; border-color:var(--color-fg); }
.pg-samples-en .card img { display:block; width:100%; height:72px; object-fit:cover; border-radius:6px; margin:0 0 8px; }
.pg-samples-en .card b { display:block; font-size:13px; }
.pg-samples-en .card span { display:block; color:var(--color-fg3); font-size:12px; }
.pg-samples-en .card .ctot { color:var(--color-fg); font-size:14px; margin-top:2px; }
.pg-samples-en .sample { margin-top:44px; border-top:1px solid var(--color-line-soft); padding-top:18px; }
.pg-samples-en .cap { color:var(--color-fg3); margin:0 0 4px; }
.pg-samples-en .photo { display:block; width:100%; height:auto; border-radius:16px; margin:10px 0 14px; }
.pg-samples-en .snum { letter-spacing:.08em; color:var(--color-fg3); font-size:11px; margin:0; }
.pg-samples-en .unit { font-weight:600; margin:0 0 2px; }
.pg-samples-en .total { font-size:30px; line-height:38px; font-weight:650; margin:4px 0 4px; }
.pg-samples-en .acc-camera .total { color:#2f4b7c; }
.pg-samples-en .acc-coffee .total { color:#6b4226; }
.pg-samples-en .acc-curry .total { color:#b45f06; }
.pg-samples-en .acc-pump .total { color:#33665e; }
.pg-samples-en .miss { display:inline-block; border:1px dashed #b3372a; color:#b3372a; border-radius:999px; padding:0 7px; font-size:11.5px; line-height:19px; white-space:nowrap; }
.pg-samples-en .box { border:1px solid var(--color-line); border-radius:12px; padding:12px; margin:12px 0 8px; }
.pg-samples-en .kf { --kf-border:var(--color-line); --kf-muted:var(--color-fg3); }
.pg-samples-en table.u { border-collapse:collapse; width:100%; font-size:13px; margin:8px 0 6px; }
.pg-samples-en table.u th, .pg-samples-en table.u td { border:1px solid var(--color-line-soft); padding:6px 10px; text-align:left; }
.pg-samples-en table.u th { border-bottom:2px solid var(--color-line); }
html[data-mode="dark"] .pg-samples-en table.u th, html[data-mode="dark"] .pg-samples-en table.u td { background:transparent; color:var(--color-fg); }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] .pg-samples-en table.u th, html[data-mode="system"] .pg-samples-en table.u td { background:transparent; color:var(--color-fg); }}
.pg-samples-en .terms { border:1px solid var(--color-line); padding:4px 14px; margin:10px 0 14px; }
.pg-samples-en .terms p { margin:8px 0; }
.pg-samples-en .kflogo-l, .pg-samples-en .kflogo-d { display:block; }
.pg-samples-en .kflogo-d { display:none; }
html[data-mode="dark"] { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); color-scheme:dark; }
html[data-mode="system"] { color-scheme:light dark; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); }}
html[data-mode="dark"] .acc-camera .total { color:#9db8e8; }
html[data-mode="dark"] .acc-coffee .total { color:#e8c9a0; }
html[data-mode="dark"] .acc-curry .total { color:#e8a75c; }
html[data-mode="dark"] .acc-pump .total { color:#7fb5a8; }
html[data-mode="dark"] .miss { border-color:#e88a7d; color:#e88a7d; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] .acc-camera .total { color:#9db8e8; }
html[data-mode="system"] .acc-coffee .total { color:#e8c9a0; }
html[data-mode="system"] .acc-curry .total { color:#e8a75c; }
html[data-mode="system"] .acc-pump .total { color:#7fb5a8; }
html[data-mode="system"] .miss { border-color:#e88a7d; color:#e88a7d; }}
html[data-mode="dark"] .kf[data-tone="std"] { --kf-fg:#eee; --kf-muted:#9a9a9a; --kf-border:#5558; --kf-edge:#8a8a8a; --kf-accent:#e8e8ea; --kf-on-accent:#151516; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] .kf[data-tone="std"] { --kf-fg:#eee; --kf-muted:#9a9a9a; --kf-border:#5558; --kf-edge:#8a8a8a; --kf-accent:#e8e8ea; --kf-on-accent:#151516; }}
@keyframes kfblink {50%{opacity:0}}
@media (prefers-color-scheme: dark) {
.pg-samples-en .kflogo-l { display:none; }
.pg-samples-en .kflogo-d { display:block; }}
</style>

<div class="pg pg-samples-en">
<div class="col">
<p><button class="btn" type="button" id="modeBtn">mode: system</button></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># keifu samples — reading lineages in the units of daily life</h1>
<p>A keifu (lineage) is a small grammar for tracing what something is made of, as a tree. It does not need machinery to be useful. The price of a set of camera gear, the cost of one cup of coffee, the ingredients of tonight's curry, the parts of a small pump — each one reads in the same shape, down to how much, how many, and what is still unknown.</p>
<p class="note">Note: every item, price and amount on this page is fictional sample data, not a real product or price. The photographs are images of the subjects.</p>
<p><b>English</b> · <a href="samples.html">日本語</a></p>
<div class="cards">
<a class="card" href="#camera"><img src="./public/samples-camera.webp" alt="Camera lenses lined up on a wooden desk"><b>Camera gear</b><span>Unit: yen</span><span class="ctot" id="ctot-camera">Loading…</span></a>
<a class="card" href="#coffee"><img src="./public/samples-coffee.webp" alt="Coffee being poured into a cup, with coffee beans"><b>One cup of coffee</b><span>Unit: yen</span><span class="ctot" id="ctot-coffee">Loading…</span></a>
<a class="card" href="#curry"><img src="./public/samples-curry.webp" alt="A bowl of curry and rice"><b>Tonight's curry</b><span>Units: grams / pieces</span><span class="ctot" id="ctot-curry">Loading…</span></a>
<a class="card" href="#pump"><img src="./public/samples-pump.webp" alt="The parts of a small pump, taken apart and laid out"><b>A small pump</b><span>Unit: pieces</span><span class="ctot" id="ctot-pump">Loading…</span></a>
</div>
<h2>## Not pretending the unknown away</h2>
<p>The "+ ?" after each total is the point of this grammar. What is not known is never rounded to 0 or 1; it stays, with a name. Colour is used only as this sign, never as decoration.</p>
<div class="terms">
<p><span class="miss">×? unpriced</span> The price is not known. Left out of the total.</p>
<p><span class="miss">×? unknown</span> Neither the amount nor the price is known yet. A seat is kept for looking it up later.</p>
<p><span class="miss">×? unweighed</span> Never weighed. Kept honestly as a gap, instead of writing "a pinch".</p>
</div>

<div class="sample acc-camera" id="camera">
<p class="cap">The photo first; the diagram is its breakdown — Camera gear</p>
<img class="photo" src="./public/samples-camera.webp" alt="Camera lenses lined up in a row on a wooden desk">
<p class="snum">SAMPLE 01</p>
<h2>## Camera gear</h2>
<p class="unit">Price = yen</p>
<p class="total" id="tot-camera">Loading…</p>
<p class="muted">The total of the parts whose price is known. The telephoto lens, received second-hand, is not in it.</p>
<p>A hobby kit, re-read as "what would it cost to put it all together now". Not just the body and three lenses — the strap, the bag, the memory card and the spare battery hang on the same tree. Because the one lens without a price is not set to ¥0, the total keeps its honest shape: "¥256,080 + ?".</p>
<p>Missing: the telephoto lens (used) — price unknown <span class="miss">×? unpriced</span>. It was received second-hand, so there is no price it was bought for.</p>
<div class="box" id="app-camera"></div>
<h2>## Breakdown</h2>
<table class="u" id="tbl-camera"></table>
<p class="muted"><span id="nn-camera"></span> nodes · <span id="ne-camera"></span> edges · Data: <a href="samples-data/camera.json" target="_blank" rel="noreferrer">camera.json</a></p>
</div>

<div class="sample acc-coffee" id="coffee">
<p class="cap">The photo first; the diagram is its breakdown — One cup of coffee</p>
<img class="photo" src="./public/samples-coffee.webp" alt="Coffee being poured into a white cup, with coffee beans spread around it">
<p class="snum">SAMPLE 02</p>
<h2>## One cup of coffee</h2>
<p class="unit">Cost = yen</p>
<p class="total" id="tot-coffee">Loading…</p>
<p class="muted">The total of the beans, water, milk and sugar. The electricity has not been counted yet.</p>
<p>Not a café price — the cost of one cup brewed at home. The diagram makes it visible at a glance that the beans carry almost all of it. The style of this grammar is to leave it as "¥95 + ?", never to state it flatly as "¥95".</p>
<p>Missing: electricity — still unknown <span class="miss">×? unknown</span>. The kettle's share has not been measured, so it stays out of the total.</p>
<div class="box" id="app-coffee"></div>
<h2>## Breakdown</h2>
<table class="u" id="tbl-coffee"></table>
<p class="muted"><span id="nn-coffee"></span> nodes · <span id="ne-coffee"></span> edges · Data: <a href="samples-data/coffee.json" target="_blank" rel="noreferrer">coffee.json</a></p>
</div>

<div class="sample acc-curry" id="curry">
<p class="cap">The photo first; the diagram is its breakdown — Tonight's curry</p>
<img class="photo" src="./public/samples-curry.webp" alt="A bowl of curry rice on a wooden table">
<p class="snum">SAMPLE 03</p>
<h2>## Tonight's curry</h2>
<p class="unit">Ingredients = grams / pieces</p>
<p class="total" id="tot-curry">Loading…</p>
<p class="muted">The pork and rice counted by weight, and the ingredients counted by the piece. The salt stays "a pinch" — it has not been weighed.</p>
<p>A recipe becomes a lineage too. A branch read by weight (grams) and a branch read by count (pieces) sit under the same pot. Only the salt goes in by feel every time, so it is left honestly as "not weighed" rather than converted into grams.</p>
<p>Missing: salt — not weighed <span class="miss">×? unweighed</span>. A gap kept so that "a pinch" is never pinned down as 1 g.</p>
<div class="box" id="app-curry"></div>
<h2>## Breakdown</h2>
<table class="u" id="tbl-curry"></table>
<p class="muted"><span id="nn-curry"></span> nodes · <span id="ne-curry"></span> edges · Data: <a href="samples-data/recipe.json" target="_blank" rel="noreferrer">recipe.json</a></p>
</div>

<div class="sample acc-pump" id="pump">
<p class="cap">The photo first; the diagram is its breakdown — A small pump</p>
<img class="photo" src="./public/samples-pump.webp" alt="The parts of a small pump, taken apart and laid out on a white background">
<p class="snum">SAMPLE 04</p>
<h2>## A small pump</h2>
<p class="unit">Parts = pieces</p>
<p class="total" id="tot-pump">Loading…</p>
<p class="muted">The total of the parts that can be counted. How much sealant the finishing takes has not been decided yet.</p>
<p>This is the sample for the generic keifu.json. The same grammar that reads daily life also reads a machine's parts list as-is: a case and a cover, two shafts, a motor, six set screws — "how many parts in all" reads with its gap attached.</p>
<p>Missing: sealant — still unknown <span class="miss">×? unknown</span>. How much it takes is only known by doing the work, so it is not counted in the pieces.</p>
<div class="box" id="app-pump"></div>
<h2>## Breakdown</h2>
<table class="u" id="tbl-pump"></table>
<p class="muted"><span id="nn-pump"></span> nodes · <span id="ne-pump"></span> edges · Data: <a href="samples-data/keifu.json" target="_blank" rel="noreferrer">keifu.json</a></p>
</div>

<p style="margin-top:44px">Every item, price and amount is fictional sample data. Totals are written as "the known part + the unknown part (?)", and what is unknown stays under the names unpriced / unknown / unweighed. The diagrams are drawn with keifu 0.21.1.</p>
<p class="muted">← <a href="index.html">keifu</a> · <a href="demo.html">Demo</a> · <a href="https://taisukey.github.io/keifu/edit.html" target="_blank" rel="noreferrer">Editor</a> · <a href="guide.html">Guide</a> · <a href="https://studiotico.com">studiotico.com</a></p>
</div>
</div>

<PageScript src="/page-js/samples-en.js" :deps="['/keifu.js']" />
