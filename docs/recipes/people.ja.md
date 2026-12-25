---
title: "keifu recipe — people: one family, three faces"
---

<style>
.pg-recipes-people-ja { background:#0d1117; color:#d7dce6; font:13px/1.6 ui-monospace, Menlo, monospace; }
.pg-recipes-people-ja header { padding:10px 14px 12px; border-bottom:1px solid #2a3040; }
.pg-recipes-people-ja .row { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:8px; }
.pg-recipes-people-ja .row:first-child { margin-top:0; }
.pg-recipes-people-ja h1 { font-size:14px; margin:0; font-weight:normal; }
.pg-recipes-people-ja .sign { color:#8a93a5; }
.pg-recipes-people-ja .sign b { color:#d7dce6; font-weight:normal; }
.pg-recipes-people-ja button.preset { background:#171c28; color:#d7dce6; border:1px solid #39415a; border-radius:6px; padding:6px 14px; font:inherit; cursor:pointer; }
.pg-recipes-people-ja button.preset[aria-pressed="true"] { border-color:#ffff00; color:#ffff00; }
.pg-recipes-people-ja .selchip { border:1px solid #39415a; border-radius:999px; padding:3px 12px; color:#8a93a5; }
.pg-recipes-people-ja .selchip b { color:#ffff00; font-weight:normal; }
.pg-recipes-people-ja #kf-app { position:relative; width:100vw; height:calc(100vh - 118px); }
.pg-recipes-people-ja #kf-app svg.dissolve { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-recipes-people-ja .col > *:nth-child(2), .pg-recipes-people-ja .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-recipes-people-ja .col > *:nth-child(3), .pg-recipes-people-ja .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-recipes-people-ja .col > *:nth-child(4), .pg-recipes-people-ja .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-recipes-people-ja .col > *:nth-child(5), .pg-recipes-people-ja .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-recipes-people-ja .col > *:nth-child(6), .pg-recipes-people-ja .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-recipes-people-ja .col > *:nth-child(7), .pg-recipes-people-ja .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-recipes-people-ja .col > *:nth-child(8), .pg-recipes-people-ja .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-recipes-people-ja .col > *:nth-child(n+9), .pg-recipes-people-ja .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-recipes-people-ja #kf-app { width: 100%; height: calc(100vh - 260px); min-height: 420px; }
.pg-recipes-people-ja .kflogo-d { display: block; }
</style>

<div class="pg pg-recipes-people-ja">
<img class="kflogo-d" src="../public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<header>
  <div class="row"><h1>人間関係サンプル（架空の星野家）</h1><span class="sign">— <b>11人</b> ・ 関係<b>15本</b> ・ <b>3世代</b>（ビューを替えても中身は同じ）</span></div>
  <div class="row">
    <button class="preset" id="pForce" aria-pressed="true">相関図</button>
    <button class="preset" id="pHier" aria-pressed="false">家系図</button>
    <button class="preset" id="pTime" aria-pressed="false">世代で再生</button>
    <span class="selchip">選択中：<b id="selName">なし</b></span><span class="sign"><a href="./index.ja.html" style="color:inherit">← recipes</a> · data: <a href="people-data.json" style="color:inherit">people-data.json</a></span>
  </div>
</header>
<div id="kf-app"></div>
</div>

<PageScript src="/page-js/recipes-people-ja.js" :deps="['/keifu.js']" />
