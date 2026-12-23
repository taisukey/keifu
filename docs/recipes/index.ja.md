---
title: "keifu — レシピ"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-recipes-index-ja * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-recipes-index-ja { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-recipes-index-ja a { color:inherit; }
.pg-recipes-index-ja a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-recipes-index-ja .col { max-width:720px; }
.pg-recipes-index-ja .muted { color:var(--color-fg3); }
.pg-recipes-index-ja h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-recipes-index-ja h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-recipes-index-ja .face { border:1px solid var(--color-line); border-radius:12px; padding:12px 14px; margin:10px 0; }
.pg-recipes-index-ja .face b { font-size:13px; }
.pg-recipes-index-ja .face p { margin:4px 0 0; }
.pg-recipes-index-ja .face .thumb { float:right; width:190px; height:auto; margin:2px 0 8px 12px; border:1px solid var(--color-line-soft); border-radius:6px; background:#fff; }
.pg-recipes-index-ja .face::after { content:""; display:block; clear:both; }
.pg-recipes-index-ja .ja { display:block; color:var(--color-fg3); font-size:12px; margin-top:2px; }
html[data-mode="dark"] { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); color-scheme:dark; }
html[data-mode="system"] { color-scheme:light dark; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); }}
@keyframes kfblink {50%{opacity:0}}
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-recipes-index-ja .col > *:nth-child(2), .pg-recipes-index-ja .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-recipes-index-ja .col > *:nth-child(3), .pg-recipes-index-ja .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-recipes-index-ja .col > *:nth-child(4), .pg-recipes-index-ja .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-recipes-index-ja .col > *:nth-child(5), .pg-recipes-index-ja .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-recipes-index-ja .col > *:nth-child(6), .pg-recipes-index-ja .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-recipes-index-ja .col > *:nth-child(7), .pg-recipes-index-ja .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-recipes-index-ja .col > *:nth-child(8), .pg-recipes-index-ja .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-recipes-index-ja .col > *:nth-child(n+9), .pg-recipes-index-ja .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-recipes-index-ja #modeBtn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid currentColor; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-recipes-index-ja #modeBtn:hover { background:#ffff00; color:#000; border-color:#ffff00; }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
</style>

<div class="pg pg-recipes-index-ja">
<p><button class="btn" type="button" id="modeBtn">mode: system</button></p>
<div class="col">
<p class="muted"><a href="../">keifu</a> / レシピ</p>
<p><a href="index.html">English</a> · <b>日本語</b></p>
<h1># レシピ</h1>
<p>レシピはライブラリではありません。文書です。1つのデータに、目的に合わせて
読めるようにするための見出し・凡例・注記を添えたものがレシピです。文法
（<span class="muted">nodes / edges / day / group</span>）は変わらず、変わるのは顔だけです。</p>
<p>最初のレシピは「家族」です。下の星野家は架空の家族で、11人・関係15本・
3世代。<a href="people-data.json">people-data.json</a> という同じデータが、
すべての顔の源になっています。</p>
<h2>## 顔の一覧</h2>
<div class="face"><b><a href="people.ja.html">相関図・家系図・世代で再生</a></b>
<img class="thumb" src="../public/recipes/thumbs/people.svg" alt="">
<p>同じ家族を1画面で3通りに読む顔です。相関図、家系図、世代ごとの再生。
ビューを替えてもデータは変わりません。11人・関係15本・3世代のままです。</p></div>
<div class="face"><b><a href="print.ja.html">出版物の図版（カラー）</a></b>
<img class="thumb" src="../public/recipes/thumbs/print.svg" alt="">
<p>記事や CMS に貼るための静止画です。題・キャプション・凡例・出典までが
1つの SVG（exportSVG）に入っています。操作するものではなく、読むものです。</p></div>
<div class="face"><b><a href="print-mono.ja.html">出版物の図版（モノクロ）</a></b>
<img class="thumb" src="../public/recipes/thumbs/print-mono.svg" alt="">
<p>同じ図版のモノクロ版です。新聞や印刷など、白黒で再現されても
崩れないための顔です。</p></div>
<div class="face"><b><a href="keizu.ja.html">系図（本式）</a></b>
<img class="thumb" src="../public/recipes/thumbs/keizu.svg" alt="">
<p>日本の系図の正式な様式です。姓名枠と直交コネクタで組み、婚姻は横の
二重線、実子は縦の一本線、養子は縦の二重線で表します。</p></div>
<div class="face"><b><a href="pedigree.ja.html">ペディグリー（先祖図）</a></b>
<img class="thumb" src="../public/recipes/thumbs/pedigree.svg" alt="">
<p>西洋の先祖図です。本人を左に置き、先祖が右へ倍々に広がります。
各人に Ahnentafel 番号（本人＝1、父＝2、母＝3、以降は 2n／2n+1）が付きます。</p></div>
<div class="face"><b><a href="sankey.ja.html">数量の流れ（Sankey の規則）</a></b>
<img class="thumb" src="../public/recipes/thumbs/sankey.svg" alt="">
<p>顔ではなく規則のレシピです。辺が実在の数量を持つデータ — 部品表が
その最たるもの — では、流量は根の qty を辺ごとに掛け下ろし、親ごとに
合計したもの、帯の太さは流量に比例します。描き手は 0.20.0 から追加ファイル keifu-sankey.js として同梱されています。
規則がレシピであることに変わりはありません。</p></div>
<h2>## 自分のレシピを作るには</h2>
<p>データを keifu の形式で書き、目的に合う顔（画面で読む、印刷する、
正式な様式に沿う）を選び、見出し・凡例・注記をデータと一緒に保つ。
その一式がレシピです。</p>
<p class="muted"><a href="../demo.html">ライブデモ</a> · <a href="../guide.html">ガイド</a> · <a href="../sample-parts.html">サンプル：部品カタログ</a></p>
</div>
</div>

<PageScript src="/page-js/recipes-index-ja.js" />
