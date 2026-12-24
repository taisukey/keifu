---
title: "keifu — sample: a parts catalogue from a database"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-sample-parts * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-sample-parts { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-sample-parts a { color:inherit; }
.pg-sample-parts a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-sample-parts .col { max-width:720px; }
.pg-sample-parts .muted { color:var(--color-fg3); }
.pg-sample-parts .box { border:1px solid var(--color-line); border-radius:12px; padding:12px; margin:10px 0 26px; }
.pg-sample-parts h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-sample-parts h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-sample-parts .kf { --kf-border:var(--color-line); --kf-muted:var(--color-fg3); }
.pg-sample-parts button { font:inherit; padding:4px 10px; border:1px solid var(--color-line); border-radius:999px; background:transparent; color:inherit; cursor:pointer; margin:0 4px 6px 0; }
.pg-sample-parts button[aria-pressed="true"] { background:var(--hl); color:#000; border-color:transparent; }
.pg-sample-parts .cards { display:flex; flex-wrap:wrap; gap:8px; margin:10px 0 26px; }
.pg-sample-parts .card { border:1px solid var(--color-line); border-radius:12px; padding:8px 12px; text-align:left; min-width:128px; }
.pg-sample-parts .card b { display:block; font-size:13px; }
.pg-sample-parts .card span { color:var(--color-fg3); font-size:12px; }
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
.pg-sample-parts .col > *:nth-child(2), .pg-sample-parts .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-sample-parts .col > *:nth-child(3), .pg-sample-parts .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-sample-parts .col > *:nth-child(4), .pg-sample-parts .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-sample-parts .col > *:nth-child(5), .pg-sample-parts .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-sample-parts .col > *:nth-child(6), .pg-sample-parts .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-sample-parts .col > *:nth-child(7), .pg-sample-parts .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-sample-parts .col > *:nth-child(8), .pg-sample-parts .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-sample-parts .col > *:nth-child(n+9), .pg-sample-parts .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-sample-parts #modeBtn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid currentColor; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-sample-parts #modeBtn:hover { background:#ffff00; color:#000; border-color:#ffff00; }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
.pg-sample-parts .kflogo-l, .pg-sample-parts .kflogo-d { display: block; }
.pg-sample-parts .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-sample-parts .kflogo-l { display: none; }
.pg-sample-parts .kflogo-d { display: block; }}
</style>

<div class="pg pg-sample-parts">
<div class="col">
<p><button class="btn" type="button" id="modeBtn">mode: system</button></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># keifu — sample: a parts catalogue from a database</h1>
<p class="muted">A worked example of embedding keifu in a small product page, the way a parts catalogue or a BOM screen would. The data path is the point: a SQLite database (<a href="sample-parts.db" target="_blank" rel="noreferrer">sample-parts.db</a>) is exported by a short script (<a href="sample-parts.py" target="_blank" rel="noreferrer">sample-parts.py</a>) to JSON (<a href="sample-parts.json">sample-parts.json</a>), and this page fetches the JSON and hands it to <b>keifu.mount</b>. Everything around the graph — the phase chips, the cards, the detail links — is plain host UI driving the handle.</p>
<p><b>English</b> · <a href="sample-parts.ja.html">日本語</a></p>
<h2>## Phase filter (host UI → handle.filter)</h2>
<p>
<button class="chip" data-phase="" aria-pressed="true">all phases</button>
<button class="chip" data-phase="design" aria-pressed="false">design</button>
<button class="chip" data-phase="proto" aria-pressed="false">proto</button>
<button class="chip" data-phase="verify" aria-pressed="false">verify</button>
</p>
<div class="box" id="app"></div>
<p class="muted" id="msg">loading sample-parts.json…</p>
<h2>## Parts (host UI → handle.focus / select)</h2>
<div class="cards" id="cards"></div>
<p class="muted">← <a href="./">keifu</a> · <a href="demo.html">demo</a> · <a href="https://taisukey.github.io/keifu/edit.html" target="_blank" rel="noreferrer">editor</a> · <a href="guide.html">guide</a> · <a href="https://studiotico.com">studiotico.com</a></p>
</div>
</div>

<PageScript src="/page-js/sample-parts.js" :deps="['/keifu.js']" />
