---
title: "Flow — a keifu sample"
---

<style>
.pg-sample-flow-en * { box-sizing:border-box; }
.pg-sample-flow-en { font-family:-apple-system,"Hiragino Sans",sans-serif; color:#2a2a2c; background:#fbfbfc; letter-spacing:.01em; }
.pg-sample-flow-en h2 { font-size:21px; font-weight:650; letter-spacing:.03em; margin:0 0 18px; }
.pg-sample-flow-en .badge { float:right; padding:5px 12px; border:1px solid #d8a7ae; color:#a33; font-weight:600; letter-spacing:.06em; border-radius:999px; font-size:11px; }
.pg-sample-flow-en select { appearance:none; -webkit-appearance:none; padding-right:34px; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23151516' stroke-width='1.6'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 14px center; }
.pg-sample-flow-en button, .pg-sample-flow-en select { font:inherit; font-size:13px; letter-spacing:.02em; padding:8px 15px; margin:0 8px 10px 0; border:1px solid #e2e2e6; border-radius:8px; background:#fff; color:#2a2a2c; cursor:pointer; transition:border-color .18s ease; }
.pg-sample-flow-en button:hover, .pg-sample-flow-en select:hover { border-color:#9a9aa0; }
.pg-sample-flow-en #reason { font-size:14px; line-height:1.75; margin:16px 0 14px; min-height:1.5em; padding:14px 18px; background:#fff; border:1px solid #eeeef0; border-radius:12px; color:#3a3a3c; }
.pg-sample-flow-en #stage { background:#fff; border:1px solid #eeeef0; border-radius:16px; padding:24px 24px 20px; box-shadow:none; }
.pg-sample-flow-en .step { cursor:pointer; transition:opacity .5s ease; }
@keyframes gateClose {from{transform:scaleY(.15)}to{transform:scaleY(1)}}
.pg-sample-flow-en .gateDoor { transform-origin:center; transform-box:fill-box; animation:gateClose .6s ease both; }
@keyframes surge {0%{transform:translateX(-10px);opacity:.02}100%{transform:translateX(0);opacity:.10}}
.pg-sample-flow-en .surge { animation:surge .8s ease both; }
@keyframes tracePulse {0%{opacity:.25}50%{opacity:1}100%{opacity:1}}
.pg-sample-flow-en .tracePulse { animation:tracePulse .5s ease both; }
@keyframes ripple {0%{r:2;opacity:.7}100%{r:16;opacity:0}}
.pg-sample-flow-en .ripple { animation:ripple .8s ease both; fill:none; stroke-width:2; }
@keyframes passFlow {0%{stroke-dashoffset:24}100%{stroke-dashoffset:0}}
.pg-sample-flow-en .passFlow { stroke-dasharray:6 6; animation:passFlow .8s linear both; }
.pg-sample-flow-en .dim { opacity:.16; }
.pg-sample-flow-en #colorGui { font-size:11.5px; letter-spacing:.03em; margin:8px 0 2px; color:#8a8a90; }
.pg-sample-flow-en #colorGui label { margin-right:12px; }
.pg-sample-flow-en #colorGui input[type=color] { border:none; background:none; width:26px; height:20px; vertical-align:middle; cursor:pointer; }
.pg-sample-flow-en #textFace { background:#fff; border:1px solid #e8e8ea; border-radius:16px; padding:16px 20px; }
.pg-sample-flow-en .sg-lang { font-size:13px; margin:0 0 12px; color:#3a3a3c; }
.pg-sample-flow-en .sg-note { font-size:13.5px; line-height:1.75; color:#3a3a3c; margin:0 0 16px; padding-left:18px; }
.pg-sample-flow-en .sg-foot { font-size:12.5px; color:#6b6b70; margin-top:20px; }
.pg-sample-flow-en a { color:inherit; }
:root { --color-fg:#151516; --color-fg3:#8a8a90; }
@keyframes kfblink {50%{opacity:0}}
.pg-sample-flow-en .sg-head { margin:0 0 26px; }
.pg-sample-flow-en #stage svg { max-width:100%; height:auto; }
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
.pg-sample-flow-en #modeBtn { font:inherit; font-size:13px; padding:8px 15px; border:1px solid #e2e2e6; border-radius:8px; background:#fff; color:#2a2a2c; cursor:pointer; }
html[data-mode="dark"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; }
html[data-mode="dark"] .sg-note { color:#b9b9be; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; }
html[data-mode="system"] .sg-note { color:#b9b9be; }}
.pg-sample-flow-en { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:13px; line-height:22px; }
.pg-sample-flow-en .col { max-width:640px; margin:0 auto; padding:28px 16px 8px; }
.pg-sample-flow-en h1 { font-size:15px; margin:28px 0 6px; }
.pg-sample-flow-en h2 { font-size:13px; margin:30px 0 6px; }
.pg-sample-flow-en { background:#f7f7f8; }
.pg-sample-flow-en #stage { width:min(980px,94vw); margin-left:50%; transform:translateX(-50%); }
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-sample-flow-en .col > *:nth-child(2), .pg-sample-flow-en .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-sample-flow-en .col > *:nth-child(3), .pg-sample-flow-en .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-sample-flow-en .col > *:nth-child(4), .pg-sample-flow-en .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-sample-flow-en .col > *:nth-child(5), .pg-sample-flow-en .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-sample-flow-en .col > *:nth-child(6), .pg-sample-flow-en .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-sample-flow-en .col > *:nth-child(7), .pg-sample-flow-en .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-sample-flow-en .col > *:nth-child(8), .pg-sample-flow-en .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-sample-flow-en .col > *:nth-child(n+9), .pg-sample-flow-en .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-sample-flow-en .kflogo-l, .pg-sample-flow-en .kflogo-d { display: block; }
.pg-sample-flow-en .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-sample-flow-en .kflogo-l { display: none; }
.pg-sample-flow-en .kflogo-d { display: block; }}
</style>

<div class="pg pg-sample-flow-en">
<div class="col">
<div class="sg-head">
<p><button type="button" id="modeBtn">mode: system</button></p></div>
<p class="sg-lang"><a href="sample-flow.html">日本語</a> · <b>English</b> · <a href="./">keifu</a></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h2>Flow — the band's thickness is the quantity itself</h2>
<ul class="sg-note">
<li>A sample of the Flow view added by keifu's add-on file <b>keifu-flow.js</b>. Bands flow from the sources, split into what the cache answered and what went to the model, and arrive at Answered / Errors. A band's thickness is requests per second — each edge's qty, drawn as it is.</li>
<li>This is a different seat from Sankey, which propagates a root quantity by multiplying edge quantities. Flow is for data whose quantities already sit on the edges.</li>
<li>An edge whose quantity is not known yet is carried as <b>missing</b> in the data and drawn as a striped band with a "?" badge. Its thickness is nominal only, and it is never counted into totals. The Today / This week (average) buttons switch between quantity sets, and hovering a band shows its detail.</li>
<li>All data is fictional. No real data is included.</li>
</ul>
</div>
<div id="stage"><div id="app"></div>
<p style="font-size:12px;color:#666;line-height:1.8;margin-top:12px"><span style="display:inline-block;width:22px;height:9px;border-radius:2px;vertical-align:middle;margin:0 4px 0 0;background:#2e7d6b"></span>Answered by cache<span style="display:inline-block;width:22px;height:9px;border-radius:2px;vertical-align:middle;margin:0 4px 0 10px;background:#e8a100"></span>Sent to the model<span style="display:inline-block;width:22px;height:9px;border-radius:2px;vertical-align:middle;margin:0 4px 0 10px;background:#c0392b"></span>Errors<span style="display:inline-block;width:22px;height:9px;border-radius:2px;vertical-align:middle;margin:0 4px 0 10px;background:repeating-linear-gradient(45deg,#f3d9d7 0 3px,#c0392b 3px 4px)"></span>A striped band with "?" = the quantity is not known yet (missing). Its thickness is nominal only, and it is not counted into the total.</p>
</div>
<div class="col">
</div>
</div>

<PageScript src="/page-js/sample-flow-en.js" :deps="['/keifu.js', '/keifu-flow.js']" />
