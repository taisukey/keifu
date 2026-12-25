---
title: "keifu — JSONひとつで、グラフ／カード／ツリー／行列、系譜まで"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --color-line-soft:rgba(7,7,8,.13); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-index-ja * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-index-ja { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-index-ja a { color:inherit; }
.pg-index-ja a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-index-ja :focus-visible { outline:2px solid var(--color-fg); outline-offset:2px; }
.pg-index-ja .col { max-width:640px; }
.pg-index-ja .muted { color:var(--color-fg3); }
.pg-index-ja h1 { font-size:15px; margin:28px 0 6px; }
.pg-index-ja h2 { font-size:13px; margin:30px 0 6px; }
.pg-index-ja p { margin:0 0 10px; white-space:pre-wrap; overflow-wrap:anywhere; }
.pg-index-ja .btn { display:inline-block; border:1px solid var(--color-fg); padding:6px 14px; text-decoration:none; margin:0 8px 8px 0; }
.pg-index-ja .btn:hover { background:var(--hl); color:#000; border-color:var(--hl); }
.pg-index-ja .btnsel { font:inherit; padding:6px 10px; border:1px solid var(--color-fg); background:transparent; color:inherit; margin:0 8px 8px 0; cursor:pointer; }
.pg-index-ja .card { border:1px solid var(--color-line); padding:10px 14px; margin:0 0 10px; }
.pg-index-ja .card b { display:block; }
.pg-index-ja .card span { color:var(--color-fg3); }
.pg-index-ja ul { padding-left:18px; margin:0 0 10px; }
.pg-index-ja footer { margin-top:44px; color:var(--color-fg3); border-top:1px solid var(--color-line-soft); padding-top:10px; }
.pg-index-ja button.btn { font:inherit; background:none; color:inherit; cursor:pointer; }
@keyframes kfblink {50%{opacity:0}}
html.dark { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); color-scheme:dark; }
html.dark { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); }
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-index-ja .col > *:nth-child(2), .pg-index-ja .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-index-ja .col > *:nth-child(3), .pg-index-ja .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-index-ja .col > *:nth-child(4), .pg-index-ja .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-index-ja .col > *:nth-child(5), .pg-index-ja .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-index-ja .col > *:nth-child(6), .pg-index-ja .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-index-ja .col > *:nth-child(7), .pg-index-ja .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-index-ja .col > *:nth-child(8), .pg-index-ja .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-index-ja .col > *:nth-child(n+9), .pg-index-ja .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-index-ja .kflogo-l, .pg-index-ja .kflogo-d { display: block; }
.pg-index-ja .kflogo-d { display: none; }
html.dark .pg-index-ja .kflogo-l { display: none; }
html.dark .pg-index-ja .kflogo-d { display: block; }
</style>

<div class="pg pg-index-ja">
<div class="col">
<p class="muted" style="margin-top:14px"><a href="https://studiotico.com/">studiotico.com</a> が公開するオープンソースライブラリ</p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># keifu</h1>
<p>JSONひとつを入れる — グラフ、カード、ツリー、行列が出てくる。系譜も込み。
JavaScriptファイルはひとつ、gzip 28.6 KiB——古いブラウザでも動く（iPad 3 で実機確認）。
JSON を渡せば、系譜ごと描く。依存ゼロ、単一ファイル。</p>
<p><span class="muted">触ってみる:</span><a class="btn" href="https://taisukey.github.io/keifu/playground.ja.html" target="_blank" rel="noreferrer">プレイグラウンド</a><a class="btn" href="demo.ja.html">ライブデモ</a><a class="btn" href="https://taisukey.github.io/keifu/edit.ja.html" target="_blank" rel="noreferrer">エディタ</a></p>
<p><span class="muted">読む:</span><a class="btn" href="guide.ja.html">ガイド</a><a class="btn" href="recipes/index.ja.html">レシピ</a><a class="btn" href="sample-parts.html">サンプル</a></p>
<p><span class="muted">サンプル:</span><select class="btnsel" aria-label="サンプル" onchange="if(this.value){location.href=this.value}"><option value="" selected>選ぶ…</option><option value="samples.html">サンプル集</option><option value="sample-parts.html">部品表</option><option value="sample-genryu.html">源流</option><option value="sample-site-tree.html">サイトツリー</option><option value="sample-convert.html">CSV変換</option><option value="sample-coffee.html">コーヒー1杯</option><option value="sample-flow.html">量の流れ</option></select></p>
<div id="topfig" style="margin:20px 0 4px"></div>
<p class="muted">このページで実際に動いている、ライブラリそのものです — ノードを引っ張り、再生を押し、見方（グラフ／カード／ツリー／行列）を切り替えてみてください。広い場所で遊ぶなら:<a href="https://taisukey.github.io/keifu/playground.ja.html" target="_blank" rel="noreferrer">プレイグラウンド</a>。</p>
<h2>## これは何か</h2>
<p>関係データのための小さなビューア — 部品、ページ、メモ、ノードとエッジを持つものなら何でも。JSONオブジェクトをひとつ渡せば、同じデータを4つの読み方で描きます。操作できるグラフ（ドラッグ、ズーム、5つのレイアウト）、ざっと目を通すカード、構造を読むツリー、正確に読み合わせる行列。データが日を含むときは、4つ目の層が現れます。系譜 — 再生できるタイムライン、派生エッジ、置き換えられたもののゴースト表示。
ビルド手順なし、依存なし、CDNなし、トラッキングなし。単一ファイルから動き、オフラインでも file:// でも動きます。ノードはプレーンなSVGのままDOMに残ります。</p>
<h2>## データの形</h2>
<p>{ nodes: [{ id, label, kind, group, day }], edges: [{ from, to, qty, type, day }], dates: [...], events: [{ day, text }] }
契約はこれだけです。mount はハンドルを返します — select、focus、filter、collapse、setLayout、setTone、exportSVG — オプションでコールバックとレンダーフックを渡せます。</p>
<h2>## 入手する</h2>
<ul>
<li><a href="https://www.npmjs.com/package/@taisukey/keifu">npm</a> — npm install @taisukey/keifu</li>
<li>または <a href="https://github.com/taisukey/keifu">GitHubリポジトリ</a> から keifu.js をコピーし、scriptタグで読み込む</li>
<li><a href="https://github.com/taisukey/chatmap">chatmap</a> から抽出され、そこでは今もマップを描いています</li>
<li><a href="https://studiotico.com/">Studio Tico</a> 制作</li>
</ul>
</div>
</div>

<PageScript src="/page-js/index-ja.js" :deps="['/keifu.js']" />
