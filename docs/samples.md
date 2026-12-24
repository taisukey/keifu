---
title: "keifu サンプル集 — 生活の単位で読む系譜"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --color-line-soft:rgba(7,7,8,.13); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-samples * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-samples { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-samples a { color:inherit; }
.pg-samples a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-samples :focus-visible { outline:2px solid var(--color-fg); outline-offset:2px; }
.pg-samples .col { max-width:720px; }
.pg-samples .muted { color:var(--color-fg3); }
.pg-samples h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-samples h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-samples p { margin:0 0 10px; }
.pg-samples .btn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid var(--color-fg); border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-samples .btn:hover { background:var(--hl); color:#000; border-color:var(--hl); }
.pg-samples .note { border:1px solid var(--color-line); padding:10px 14px; margin:0 0 14px; }
.pg-samples .cards { display:flex; flex-wrap:wrap; gap:8px; margin:14px 0 8px; }
.pg-samples .card { text-decoration:none; display:block; border:1px solid var(--color-line); border-radius:12px; padding:8px 12px; min-width:150px; flex:1 1 150px; }
.pg-samples .card:hover { background:none; border-color:var(--color-fg); }
.pg-samples .card img { display:block; width:100%; height:72px; object-fit:cover; border-radius:6px; margin:0 0 8px; }
.pg-samples .card b { display:block; font-size:13px; }
.pg-samples .card span { display:block; color:var(--color-fg3); font-size:12px; }
.pg-samples .card .ctot { color:var(--color-fg); font-size:14px; margin-top:2px; }
.pg-samples .sample { margin-top:44px; border-top:1px solid var(--color-line-soft); padding-top:18px; }
.pg-samples .cap { color:var(--color-fg3); margin:0 0 4px; }
.pg-samples .photo { display:block; width:100%; height:auto; border-radius:16px; margin:10px 0 14px; }
.pg-samples .snum { letter-spacing:.08em; color:var(--color-fg3); font-size:11px; margin:0; }
.pg-samples .unit { font-weight:600; margin:0 0 2px; }
.pg-samples .total { font-size:30px; line-height:38px; font-weight:650; margin:4px 0 4px; }
.pg-samples .acc-camera .total { color:#2f4b7c; }
.pg-samples .acc-coffee .total { color:#6b4226; }
.pg-samples .acc-curry .total { color:#b45f06; }
.pg-samples .acc-pump .total { color:#33665e; }
.pg-samples .miss { display:inline-block; border:1px dashed #b3372a; color:#b3372a; border-radius:999px; padding:0 7px; font-size:11.5px; line-height:19px; white-space:nowrap; }
.pg-samples .box { border:1px solid var(--color-line); border-radius:12px; padding:12px; margin:12px 0 8px; }
.pg-samples .kf { --kf-border:var(--color-line); --kf-muted:var(--color-fg3); }
.pg-samples table.u { border-collapse:collapse; width:100%; font-size:13px; margin:8px 0 6px; }
.pg-samples table.u th, .pg-samples table.u td { border:1px solid var(--color-line-soft); padding:6px 10px; text-align:left; }
.pg-samples table.u th { border-bottom:2px solid var(--color-line); }
html[data-mode="dark"] .pg-samples table.u th, html[data-mode="dark"] .pg-samples table.u td { background:transparent; color:var(--color-fg); }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] .pg-samples table.u th, html[data-mode="system"] .pg-samples table.u td { background:transparent; color:var(--color-fg); }}
.pg-samples .terms { border:1px solid var(--color-line); padding:4px 14px; margin:10px 0 14px; }
.pg-samples .terms p { margin:8px 0; }
.pg-samples .kflogo-l, .pg-samples .kflogo-d { display:block; }
.pg-samples .kflogo-d { display:none; }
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
.pg-samples .kflogo-l { display:none; }
.pg-samples .kflogo-d { display:block; }}
</style>

<div class="pg pg-samples">
<div class="col">
<p><button class="btn" type="button" id="modeBtn">mode: system</button></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># keifu サンプル集 — 生活の単位で読む系譜</h1>
<p>系譜（けいふ）は、ものごとの内訳を木の形でたどるための小さな文法です。難しい機械の話でなくても使えます。カメラ機材の値段、コーヒー1杯の原価、今夜のカレーの材料、小さなポンプの部品——どれも「いくら・どれだけ・あと何が分からないか」まで、同じ形で読めます。</p>
<p class="note">ご注意：登場する品目・値段・分量はすべて架空の見本データで、実在の製品や価格ではありません。写真は題材のイメージです。</p>
<p><a href="samples.en.html">English</a> · <b>日本語</b></p>
<div class="cards">
<a class="card" href="#camera"><img src="./public/samples-camera.webp" alt="木の机に並んだカメラレンズ"><b>カメラ機材</b><span>単位は「円」</span><span class="ctot" id="ctot-camera">読み込み中…</span></a>
<a class="card" href="#coffee"><img src="./public/samples-coffee.webp" alt="カップに注がれるコーヒーとコーヒー豆"><b>コーヒー1杯</b><span>単位は「円」</span><span class="ctot" id="ctot-coffee">読み込み中…</span></a>
<a class="card" href="#curry"><img src="./public/samples-curry.webp" alt="ごはんとカレーの入った器"><b>今夜のカレー</b><span>単位は「グラム／個」</span><span class="ctot" id="ctot-curry">読み込み中…</span></a>
<a class="card" href="#pump"><img src="./public/samples-pump.webp" alt="分解して並べた小さなポンプの部品"><b>小さなポンプ</b><span>単位は「個」</span><span class="ctot" id="ctot-pump">読み込み中…</span></a>
</div>
<h2>## 「分からない」を、なかったことにしない</h2>
<p>合計の後ろの「＋？」が、この文法の大事なところです。分からないものは 0 にも 1 にもせず、名前を付けて残します。色は飾りではなく、この符号のためだけに使います。</p>
<div class="terms">
<p><span class="miss">×? unpriced</span> 値段が分からない。合計には入れない。</p>
<p><span class="miss">×? unknown</span> 量も値段も、まだ分からない。あとで調べる席を残す。</p>
<p><span class="miss">×? unweighed</span> 量っていない。「少々」と書く代わりに、正直に欠けとして残す。</p>
</div>

<div class="sample acc-camera" id="camera">
<p class="cap">写真が先、図はその内訳 — カメラ機材</p>
<img class="photo" src="./public/samples-camera.webp" alt="木の机に一列に並んだカメラレンズ">
<p class="snum">SAMPLE 01</p>
<h2>## カメラ機材</h2>
<p class="unit">値段 ＝ 円</p>
<p class="total" id="tot-camera">読み込み中…</p>
<p class="muted">分かった分の合計。中古で譲り受けた望遠レンズの値段は、ここに入っていません。</p>
<p>趣味の機材一式を「いま全部そろえ直すといくらか」で読み直した見本です。本体とレンズ3本だけでなく、ストラップやバッグ、メモリーカード、予備バッテリーまで同じ木にぶら下がります。値段の分からない1本を 0 円にしないので、合計は「256,080円＋？」と正直な形になります。</p>
<p>欠け：中古の望遠レンズ — 値段不明 <span class="miss">×? unpriced</span>。譲り受けたものなので、買った値段がそもそもありません。</p>
<div class="box" id="app-camera"></div>
<h2>## 内訳</h2>
<table class="u" id="tbl-camera"></table>
<p class="muted">ノード <span id="nn-camera"></span> · 辺 <span id="ne-camera"></span> · データ: <a href="samples-data/camera.json" target="_blank" rel="noreferrer">camera.json</a></p>
</div>

<div class="sample acc-coffee" id="coffee">
<p class="cap">写真が先、図はその内訳 — コーヒー1杯</p>
<img class="photo" src="./public/samples-coffee.webp" alt="白いカップに注がれるコーヒーと、周りに広がるコーヒー豆">
<p class="snum">SAMPLE 02</p>
<h2>## コーヒー1杯</h2>
<p class="unit">原価 ＝ 円</p>
<p class="total" id="tot-coffee">読み込み中…</p>
<p class="muted">豆・水・ミルク・砂糖の合計。電気は、まだ数えられていません。</p>
<p>喫茶店の値段ではなく、家で淹れる1杯の原価です。豆の値段がほとんどを占めることが、図にするとひと目で分かります。「95円」と言い切らず「95円＋？」と残すのが、この文法の流儀です。</p>
<p>欠け：電気 — まだ分からない <span class="miss">×? unknown</span>。ケトルで沸かす分は測っていないので、合計には入れません。</p>
<div class="box" id="app-coffee"></div>
<h2>## 内訳</h2>
<table class="u" id="tbl-coffee"></table>
<p class="muted">ノード <span id="nn-coffee"></span> · 辺 <span id="ne-coffee"></span> · データ: <a href="samples-data/coffee.json" target="_blank" rel="noreferrer">coffee.json</a></p>
</div>

<div class="sample acc-curry" id="curry">
<p class="cap">写真が先、図はその内訳 — 今夜のカレー</p>
<img class="photo" src="./public/samples-curry.webp" alt="木のテーブルの上に置かれたカレーライスの器">
<p class="snum">SAMPLE 03</p>
<h2>## 今夜のカレー</h2>
<p class="unit">材料 ＝ グラム／個数</p>
<p class="total" id="tot-curry">読み込み中…</p>
<p class="muted">重さで数えた豚肉とごはんの合計と、個で数えた材料。塩は「少々」のまま、量っていません。</p>
<p>レシピも系譜になります。重さ（グラム）で読む枝と、個数で読む枝が、1つの鍋の下に並びます。塩だけは毎回手の感覚で入れているので、グラムに直さず「量っていない」と正直に残しました。</p>
<p>欠け：塩 — 未計量 <span class="miss">×? unweighed</span>。「少々」を 1g と決め打ちしないための欠けです。</p>
<div class="box" id="app-curry"></div>
<h2>## 内訳</h2>
<table class="u" id="tbl-curry"></table>
<p class="muted">ノード <span id="nn-curry"></span> · 辺 <span id="ne-curry"></span> · データ: <a href="samples-data/recipe.json" target="_blank" rel="noreferrer">recipe.json</a></p>
</div>

<div class="sample acc-pump" id="pump">
<p class="cap">写真が先、図はその内訳 — 小さなポンプ</p>
<img class="photo" src="./public/samples-pump.webp" alt="白い背景に分解して並べた小さなポンプの部品一式">
<p class="snum">SAMPLE 04</p>
<h2>## 小さなポンプ</h2>
<p class="unit">部品 ＝ 個数</p>
<p class="total" id="tot-pump">読み込み中…</p>
<p class="muted">数えられる部品の合計。仕上げに塗るシール材の量は、まだ決まっていません。</p>
<p>汎用の keifu.json の見本です。生活題材と同じ文法が、機械の部品表にもそのまま効きます。ケースとカバー、シャフト2本、モーター、止めねじ6本——「部品は全部でいくつか」が、欠けつきで読めます。</p>
<p>欠け：シール材 — まだ分からない <span class="miss">×? unknown</span>。塗る量が作業してみないと決まらないので、個数には入れません。</p>
<div class="box" id="app-pump"></div>
<h2>## 内訳</h2>
<table class="u" id="tbl-pump"></table>
<p class="muted">ノード <span id="nn-pump"></span> · 辺 <span id="ne-pump"></span> · データ: <a href="samples-data/keifu.json" target="_blank" rel="noreferrer">keifu.json</a></p>
</div>

<p style="margin-top:44px">品目・値段・分量はすべて架空の見本データです。合計は「分かった分＋分からない分（？）」の形で表し、分からないものは unpriced / unknown / unweighed の名前で残します。図は keifu 0.21.1 で描いています。</p>
<p class="muted">← <a href="index.ja.html">keifu</a> · <a href="demo.ja.html">デモ</a> · <a href="https://taisukey.github.io/keifu/edit.ja.html" target="_blank" rel="noreferrer">エディタ</a> · <a href="guide.ja.html">ガイド</a> · <a href="https://studiotico.com">studiotico.com</a></p>
</div>
</div>

<PageScript src="/page-js/samples.js" :deps="['/keifu.js']" />
