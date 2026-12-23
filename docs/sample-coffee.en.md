---
title: "The lineage of a cup of coffee - a keifu sample"
---

<style>
.pg-sample-coffee-en * { box-sizing:border-box; }
.pg-sample-coffee-en { font-family:-apple-system,"Hiragino Sans",sans-serif; color:#2a2a2c; background:#fbfbfc; letter-spacing:.01em; }
.pg-sample-coffee-en h2 { font-size:21px; font-weight:650; letter-spacing:.03em; margin:0 0 18px; }
.pg-sample-coffee-en .badge { float:right; padding:5px 12px; border:1px solid #d8a7ae; color:#a33; font-weight:600; letter-spacing:.06em; border-radius:999px; font-size:11px; }
.pg-sample-coffee-en select { appearance:none; -webkit-appearance:none; padding-right:34px; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23151516' stroke-width='1.6'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 14px center; }
.pg-sample-coffee-en button, .pg-sample-coffee-en select { font:inherit; font-size:13px; letter-spacing:.02em; padding:8px 15px; margin:0 8px 10px 0; border:1px solid #e2e2e6; border-radius:8px; background:#fff; color:#2a2a2c; cursor:pointer; transition:border-color .18s ease; }
.pg-sample-coffee-en button:hover, .pg-sample-coffee-en select:hover { border-color:#9a9aa0; }
.pg-sample-coffee-en #reason { font-size:14px; line-height:1.75; margin:16px 0 14px; min-height:1.5em; padding:14px 18px; background:#fff; border:1px solid #eeeef0; border-radius:12px; color:#3a3a3c; }
.pg-sample-coffee-en #stage { background:#fff; border:1px solid #eeeef0; border-radius:16px; padding:24px 24px 20px; box-shadow:none; }
.pg-sample-coffee-en .step { cursor:pointer; transition:opacity .5s ease; }
@keyframes gateClose {from{transform:scaleY(.15)}to{transform:scaleY(1)}}
.pg-sample-coffee-en .gateDoor { transform-origin:center; transform-box:fill-box; animation:gateClose .6s ease both; }
@keyframes surge {0%{transform:translateX(-10px);opacity:.02}100%{transform:translateX(0);opacity:.10}}
.pg-sample-coffee-en .surge { animation:surge .8s ease both; }
@keyframes tracePulse {0%{opacity:.25}50%{opacity:1}100%{opacity:1}}
.pg-sample-coffee-en .tracePulse { animation:tracePulse .5s ease both; }
@keyframes ripple {0%{r:2;opacity:.7}100%{r:16;opacity:0}}
.pg-sample-coffee-en .ripple { animation:ripple .8s ease both; fill:none; stroke-width:2; }
@keyframes passFlow {0%{stroke-dashoffset:24}100%{stroke-dashoffset:0}}
.pg-sample-coffee-en .passFlow { stroke-dasharray:6 6; animation:passFlow .8s linear both; }
.pg-sample-coffee-en .dim { opacity:.16; }
.pg-sample-coffee-en #colorGui { font-size:11.5px; letter-spacing:.03em; margin:8px 0 2px; color:#8a8a90; }
.pg-sample-coffee-en #colorGui label { margin-right:12px; }
.pg-sample-coffee-en #colorGui input[type=color] { border:none; background:none; width:26px; height:20px; vertical-align:middle; cursor:pointer; }
.pg-sample-coffee-en #textFace { background:#fff; border:1px solid #e8e8ea; border-radius:16px; padding:16px 20px; color:#2a2a2c; white-space:pre-wrap; overflow-wrap:break-word; }
.pg-sample-coffee-en .sg-lang { font-size:13px; margin:0 0 12px; color:#3a3a3c; }
.pg-sample-coffee-en .sg-note { font-size:13.5px; line-height:1.75; color:#3a3a3c; margin:0 0 16px; padding-left:18px; }
.pg-sample-coffee-en .sg-foot { font-size:12.5px; color:#6b6b70; margin-top:20px; }
.pg-sample-coffee-en a { color:inherit; }
:root { --color-fg:#151516; --color-fg3:#8a8a90; --hl:#ffff00; }
@keyframes kfblink {50%{opacity:0}}
.pg-sample-coffee-en #stage svg { max-width:100%; height:auto; }
html[data-mode="dark"] { color-scheme:dark; }
html[data-mode="dark"] body { background:#151516; color:#e8e8ea; }
html[data-mode="dark"] #stage { background:#fbfbfc; color:#2a2a2c; border-radius:12px; padding:10px; }
html[data-mode="dark"] #reason { background:#1d1d1f; border-color:#333336; color:#e8e8ea; }
html[data-mode="dark"] select, html[data-mode="dark"] button { background:#1d1d1f; color:#e8e8ea; border-color:#333336; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] body { background:#151516; color:#e8e8ea; }
html[data-mode="system"] #stage { background:#fbfbfc; color:#2a2a2c; border-radius:12px; padding:10px; }
html[data-mode="system"] #reason { background:#1d1d1f; border-color:#333336; color:#e8e8ea; }
html[data-mode="system"] select, html[data-mode="system"] button { background:#1d1d1f; color:#e8e8ea; border-color:#333336; }}
html[data-mode="system"] { color-scheme:light dark; }
.pg-sample-coffee-en #modeBtn { display:inline-block; font:inherit; font-size:13px; padding:6px 14px; border:1px solid #151516; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-sample-coffee-en #modeBtn:hover { background:var(--hl); color:#000; border-color:var(--hl); }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
html[data-mode="dark"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; }
html[data-mode="dark"] .sg-note { color:#b9b9be; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; }
html[data-mode="system"] .sg-note { color:#b9b9be; }}
.pg-sample-coffee-en { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:13px; line-height:22px; }
.pg-sample-coffee-en .col { max-width:640px; margin:0 auto; padding:28px 16px 8px; }
.pg-sample-coffee-en h1 { font-size:15px; margin:28px 0 6px; }
.pg-sample-coffee-en h2 { font-size:13px; margin:30px 0 6px; }
.pg-sample-coffee-en { background:#f7f7f8; }
.pg-sample-coffee-en #stage { width:min(820px,94vw); margin-left:50%; transform:translateX(-50%); }
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; translate: 0 8px; } to { opacity: 1; translate: 0 0; } }
.pg-sample-coffee-en .col > *:nth-child(2), .pg-sample-coffee-en .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-sample-coffee-en .col > *:nth-child(3), .pg-sample-coffee-en .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-sample-coffee-en .col > *:nth-child(4), .pg-sample-coffee-en .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-sample-coffee-en .col > *:nth-child(5), .pg-sample-coffee-en .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-sample-coffee-en .col > *:nth-child(6), .pg-sample-coffee-en .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-sample-coffee-en .col > *:nth-child(7), .pg-sample-coffee-en .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-sample-coffee-en .col > *:nth-child(8), .pg-sample-coffee-en .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-sample-coffee-en .col > *:nth-child(n+9), .pg-sample-coffee-en .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-sample-coffee-en #app { background:#fffdf8; border:1px solid #e7dcc8; border-radius:16px; padding:18px 14px 10px; }
html[data-mode="dark"] #app { background:#fbfbfc; border-color:#333336; }
.pg-sample-coffee-en table.u { border-collapse:collapse; width:100%; font-size:13px; margin:10px 0 4px; }
.pg-sample-coffee-en table.u th, .pg-sample-coffee-en table.u td { border:1px solid #e2e2e6; padding:6px 10px; text-align:left; }
.pg-sample-coffee-en table.u th { background:#f3e7d3; color:#6b4226; }
html[data-mode="dark"] table.u th { background:#2a2019; color:#e8c9a0; }
html[data-mode="dark"] table.u th, html[data-mode="dark"] table.u td { border-color:#333336; }
.pg-sample-coffee-en .kf-detail h4 { margin:0 0 6px; color:#6b4226; }
.pg-sample-coffee-en .kflogo-l, .pg-sample-coffee-en .kflogo-d { display: block; }
.pg-sample-coffee-en .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-sample-coffee-en .kflogo-l { display: none; }
.pg-sample-coffee-en .kflogo-d { display: block; }}
</style>

<div class="pg pg-sample-coffee-en">
<div class="col">
<div class="sg-head">
<p><button type="button" id="modeBtn">mode: system</button></p></div>
<p class="sg-lang"><b>English</b> · <a href="sample-coffee.html">日本語</a> · <a href="./">keifu</a></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<img src="./public/coffee.webp" alt="A cup of coffee, a sack of green beans and a hand grinder in morning light" style="display:block;width:100%;height:auto;border-radius:16px;margin:18px 0 6px">
<h2 style="color:#6b4226">The lineage of a cup of coffee - from bean to cup</h2>
<ul class="sg-note">
<li>Where does a morning cup come from? This sample draws the road to the cup in the photo, in keifu's grammar. The chart is the breakdown of the photo.</li>
<li>Only everyday units: grams, yen, minutes. Beans 15g, hot water 240g, brewing 3 minutes, cost about 45 yen.</li>
<li>From picking to the cup: about half a year. In your own hands: about 15 minutes.</li>
<li>Press a box in the chart to see that step's breakdown (amount, money, time).</li>
</ul>
<div id="app"></div>
<p class="muted" id="msg">Press a box to see that step's breakdown.</p>
<h3 style="color:#6b4226">The breakdown - grams, yen, minutes</h3>
<table class="u">
<tr><th>Step</th><th>Amount</th><th>Money</th><th>Time</th></tr>
<tr><td>Pick and dry</td><td>Cherries, about 90g, to green beans 15g</td><td>Beans, 36 yen</td><td>Drying, about 3 weeks</td></tr>
<tr><td>The journey (ship and land)</td><td>Still 15g of green beans</td><td>(inside the bean price)</td><td>About 40 days</td></tr>
<tr><td>Roasting</td><td>15g to 13g (the water leaves)</td><td>-</td><td>12 min</td></tr>
<tr><td>Grinding</td><td>Grounds 13g</td><td>-</td><td>30 sec</td></tr>
<tr><td>Brewing</td><td>Grounds 13g + water 240g, to 220ml</td><td>Water and heat 6 yen, paper 3 yen</td><td>3 min</td></tr>
<tr><td><b>Total</b></td><td><b>One cup, 220ml</b></td><td><b>About 45 yen</b></td><td><b>About 6 months from picking / 15 min in your hands</b></td></tr>
</table>
<p class="muted">A cup at a cafe costs about 450 yen. The 400 yen difference is the price of the place, the maker's work, and their time.</p>
<p class="muted">The photo is a generated image. The numbers are sample figures (beans counted at 240 yen per 100g). The chart is drawn by keifu 0.21.1.</p>
</div>
</div>

<PageScript src="/page-js/sample-coffee-en.js" :deps="['/keifu.js']" />
