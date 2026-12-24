---
title: "keifu — サンプル: データベースから作る部品カタログ"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-sample-parts-ja * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-sample-parts-ja { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-sample-parts-ja a { color:inherit; }
.pg-sample-parts-ja a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-sample-parts-ja .col { max-width:720px; }
.pg-sample-parts-ja .muted { color:var(--color-fg3); }
.pg-sample-parts-ja .box { border:1px solid var(--color-line); border-radius:12px; padding:12px; margin:10px 0 26px; }
.pg-sample-parts-ja h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-sample-parts-ja h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-sample-parts-ja .kf { --kf-border:var(--color-line); --kf-muted:var(--color-fg3); }
.pg-sample-parts-ja button { font:inherit; padding:4px 10px; border:1px solid var(--color-line); border-radius:999px; background:transparent; color:inherit; cursor:pointer; margin:0 4px 6px 0; }
.pg-sample-parts-ja button[aria-pressed="true"] { background:var(--hl); color:#000; border-color:transparent; }
.pg-sample-parts-ja .cards { display:flex; flex-wrap:wrap; gap:8px; margin:10px 0 26px; }
.pg-sample-parts-ja .card { border:1px solid var(--color-line); border-radius:12px; padding:8px 12px; text-align:left; min-width:128px; }
.pg-sample-parts-ja .card b { display:block; font-size:13px; }
.pg-sample-parts-ja .card span { color:var(--color-fg3); font-size:12px; }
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
.pg-sample-parts-ja .col > *:nth-child(2), .pg-sample-parts-ja .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-sample-parts-ja .col > *:nth-child(3), .pg-sample-parts-ja .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-sample-parts-ja .col > *:nth-child(4), .pg-sample-parts-ja .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-sample-parts-ja .col > *:nth-child(5), .pg-sample-parts-ja .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-sample-parts-ja .col > *:nth-child(6), .pg-sample-parts-ja .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-sample-parts-ja .col > *:nth-child(7), .pg-sample-parts-ja .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-sample-parts-ja .col > *:nth-child(8), .pg-sample-parts-ja .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-sample-parts-ja .col > *:nth-child(n+9), .pg-sample-parts-ja .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-sample-parts-ja #modeBtn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid currentColor; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-sample-parts-ja #modeBtn:hover { background:#ffff00; color:#000; border-color:#ffff00; }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
.pg-sample-parts-ja .kflogo-l, .pg-sample-parts-ja .kflogo-d { display: block; }
.pg-sample-parts-ja .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-sample-parts-ja .kflogo-l { display: none; }
.pg-sample-parts-ja .kflogo-d { display: block; }}
</style>

<div class="pg pg-sample-parts-ja">
<div class="col">
<p><button class="btn" type="button" id="modeBtn">mode: system</button></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># keifu — サンプル: データベースから作る部品カタログ</h1>
<p class="muted">小さな製品ページに keifu を埋め込む実例です。部品カタログや BOM 画面で行うのと同じ形になります。要点はデータの流れにあります。SQLite データベース（<a href="sample-parts.db" target="_blank" rel="noreferrer">sample-parts.db</a>）を短いスクリプト（<a href="sample-parts.py" target="_blank" rel="noreferrer">sample-parts.py</a>）で JSON（<a href="sample-parts.json">sample-parts.json</a>）に書き出し、このページがその JSON を取得して <b>keifu.mount</b> に渡します。グラフの周りにあるもの — フェーズのチップ、カード、詳細リンク — はすべて、ハンドルを操作するだけの素のホスト UI です。</p>
<p><a href="sample-parts.en.html">English</a> · <b>日本語</b></p>
<h2>## フェーズフィルタ（ホスト UI → handle.filter）</h2>
<p>
<button class="chip" data-phase="" aria-pressed="true">すべてのフェーズ</button>
<button class="chip" data-phase="design" aria-pressed="false">設計</button>
<button class="chip" data-phase="proto" aria-pressed="false">試作</button>
<button class="chip" data-phase="verify" aria-pressed="false">検証</button>
</p>
<div class="box" id="app"></div>
<p class="muted" id="msg">sample-parts.json を読み込み中…</p>
<h2>## 部品（ホスト UI → handle.focus / select）</h2>
<div class="cards" id="cards"></div>
<p class="muted">← <a href="index.ja.html">keifu</a> · <a href="demo.ja.html">デモ</a> · <a href="https://taisukey.github.io/keifu/edit.ja.html" target="_blank" rel="noreferrer">エディタ</a> · <a href="guide.ja.html">ガイド</a> · <a href="https://studiotico.com">studiotico.com</a></p>
</div>
</div>

<PageScript src="/page-js/sample-parts-ja.js" :deps="['/keifu.js']" />
