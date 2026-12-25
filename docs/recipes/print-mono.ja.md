---
title: "系図 — 星野三代（架空）"
---

<style>
.pg-recipes-print-mono-ja { background:#e8e6e1; color:#1a1a1a; font-family:"Hiragino Mincho ProN","Yu Mincho","YuMincho",serif; }
.pg-recipes-print-mono-ja .sheet { max-width:880px; margin:26px auto; background:#fdfcf9; padding:28px 34px 22px; box-shadow:0 1px 6px rgba(0,0,0,.18); }
.pg-recipes-print-mono-ja figure { margin:0; }
.pg-recipes-print-mono-ja .fighead { border-bottom:2.5px solid #1a1a1a; padding-bottom:8px; margin-bottom:4px; }
.pg-recipes-print-mono-ja .fighead .no { font-size:12px; letter-spacing:.2em; }
.pg-recipes-print-mono-ja h1 { font-size:21px; margin:2px 0 0; font-weight:600; letter-spacing:.06em; }
.pg-recipes-print-mono-ja #fig svg { width:100%; height:auto; display:block; }
.pg-recipes-print-mono-ja figcaption { border-top:1px solid #1a1a1a; margin-top:6px; padding-top:10px; font-size:13px; line-height:1.9; }
.pg-recipes-print-mono-ja .legend { display:flex; flex-wrap:wrap; gap:6px 22px; font-size:12px; margin-top:10px; padding:9px 12px; border:1px solid #999; }
.pg-recipes-print-mono-ja .legend b { font-weight:600; }
.pg-recipes-print-mono-ja .src { font-size:11px; color:#555; margin-top:8px; text-align:right; }
.pg-recipes-print-mono-ja #stage { position:absolute; left:-9999px; top:0; width:920px; height:640px; }
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-recipes-print-mono-ja .col > *:nth-child(2), .pg-recipes-print-mono-ja .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-recipes-print-mono-ja .col > *:nth-child(3), .pg-recipes-print-mono-ja .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-recipes-print-mono-ja .col > *:nth-child(4), .pg-recipes-print-mono-ja .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-recipes-print-mono-ja .col > *:nth-child(5), .pg-recipes-print-mono-ja .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-recipes-print-mono-ja .col > *:nth-child(6), .pg-recipes-print-mono-ja .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-recipes-print-mono-ja .col > *:nth-child(7), .pg-recipes-print-mono-ja .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-recipes-print-mono-ja .col > *:nth-child(8), .pg-recipes-print-mono-ja .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-recipes-print-mono-ja .col > *:nth-child(n+9), .pg-recipes-print-mono-ja .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
html.dark .pg-recipes-print-mono-ja .kflogo-l { display: block; }
</style>

<div class="pg pg-recipes-print-mono-ja">
<img class="kflogo-l" src="../public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<div class="sheet"><figure>
  <div class="fighead"><div class="no">図版</div><h1>星野三代の系譜</h1></div>
  <div id="fig"></div>
  <figcaption>星野家は幕末に興った商家である（本図は様式の試作につき、家名・人名・年次はすべて架空）。初代源一郎は高橋修に師事して興業の礎を学び、二代健太の代に佐藤家と盟友の契りを結んだ。三代に至り、両家の交わりは子弟の友誼に受け継がれている。</figcaption>
  <div class="legend"><span><b>凡例</b></span><span>┄ 破線＝血縁・師弟</span><span>─ 実線＝婚姻・盟友</span><span>（　）内は生没年</span><span>色分けは家ごと</span></div>
  <div class="src">資料：試作用サンプルデータ（架空）／描画：keifu</div>
</figure></div>
<div id="stage"></div>
</div>

<PageScript src="/page-js/recipes-print-mono-ja.js" :deps="['/keifu.js']" />
