---
title: "genryū — a keifu sample"
---

<style>
.pg-sample-genryu-en * { box-sizing:border-box; }
.pg-sample-genryu-en { font-family:-apple-system,"Hiragino Sans",sans-serif; color:#2a2a2c; background:#fbfbfc; letter-spacing:.01em; }
.pg-sample-genryu-en h2 { font-size:21px; font-weight:650; letter-spacing:.03em; margin:0 0 18px; }
.pg-sample-genryu-en .badge { float:right; padding:5px 12px; border:1px solid #d8a7ae; color:#a33; font-weight:600; letter-spacing:.06em; border-radius:999px; font-size:11px; }
.pg-sample-genryu-en select { appearance:none; -webkit-appearance:none; padding-right:34px; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23151516' stroke-width='1.6'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 14px center; }
.pg-sample-genryu-en button, .pg-sample-genryu-en select { font:inherit; font-size:13px; letter-spacing:.02em; padding:8px 15px; margin:0 8px 10px 0; border:1px solid #e2e2e6; border-radius:8px; background:#fff; color:#2a2a2c; cursor:pointer; transition:border-color .18s ease; }
.pg-sample-genryu-en button:hover, .pg-sample-genryu-en select:hover { border-color:#9a9aa0; }
.pg-sample-genryu-en #reason { font-size:14px; line-height:1.75; margin:16px 0 14px; min-height:1.5em; padding:14px 18px; background:#fff; border:1px solid #eeeef0; border-radius:12px; color:#3a3a3c; }
.pg-sample-genryu-en #stage { background:#fff; border:1px solid #eeeef0; border-radius:16px; padding:24px 24px 20px; box-shadow:none; }
.pg-sample-genryu-en .step { cursor:pointer; transition:opacity .5s ease; }
@keyframes gateClose {from{transform:scaleY(.15)}to{transform:scaleY(1)}}
.pg-sample-genryu-en .gateDoor { transform-origin:center; transform-box:fill-box; animation:gateClose .6s ease both; }
@keyframes surge {0%{transform:translateX(-10px);opacity:.02}100%{transform:translateX(0);opacity:.10}}
.pg-sample-genryu-en .surge { animation:surge .8s ease both; }
@keyframes tracePulse {0%{opacity:.25}50%{opacity:1}100%{opacity:1}}
.pg-sample-genryu-en .tracePulse { animation:tracePulse .5s ease both; }
@keyframes ripple {0%{r:2;opacity:.7}100%{r:16;opacity:0}}
.pg-sample-genryu-en .ripple { animation:ripple .8s ease both; fill:none; stroke-width:2; }
.pg-sample-genryu-en .gateTag { opacity:0; transition:opacity .25s ease; pointer-events:none; }
.pg-sample-genryu-en .gateTag.on { opacity:1; }
.pg-sample-genryu-en .gateHit { cursor:pointer; }
@keyframes passFlow {0%{stroke-dashoffset:24}100%{stroke-dashoffset:0}}
.pg-sample-genryu-en .passFlow { stroke-dasharray:6 6; animation:passFlow .8s linear both; }
.pg-sample-genryu-en .dim { opacity:.16; }
.pg-sample-genryu-en #colorGui { font-size:11.5px; letter-spacing:.03em; margin:8px 0 2px; color:#8a8a90; }
.pg-sample-genryu-en #colorGui label { margin-right:12px; }
.pg-sample-genryu-en #colorGui input[type=color] { border:none; background:none; width:26px; height:20px; vertical-align:middle; cursor:pointer; }
.pg-sample-genryu-en #textFace { background:#fff; border:1px solid #e8e8ea; border-radius:16px; padding:16px 20px; color:#2a2a2c; white-space:pre-wrap; overflow-wrap:break-word; }
.pg-sample-genryu-en .sg-lang { font-size:13px; margin:0 0 12px; color:#3a3a3c; }
.pg-sample-genryu-en .sg-note { font-size:13.5px; line-height:1.75; color:#3a3a3c; margin:0 0 16px; padding-left:18px; }
.pg-sample-genryu-en .sg-foot { font-size:12.5px; color:#6b6b70; margin-top:20px; }
.pg-sample-genryu-en a { color:inherit; }
:root { --color-fg:#151516; --color-fg3:#8a8a90; --hl:#ffff00; }
@keyframes kfblink {50%{opacity:0}}
.pg-sample-genryu-en #stage svg { max-width:100%; height:auto; }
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
.pg-sample-genryu-en #modeBtn { display:inline-block; font:inherit; font-size:13px; padding:6px 14px; border:1px solid #151516; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-sample-genryu-en #modeBtn:hover { background:var(--hl); color:#000; border-color:var(--hl); }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
html[data-mode="dark"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; }
html[data-mode="dark"] .sg-note { color:#b9b9be; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; }
html[data-mode="system"] .sg-note { color:#b9b9be; }}
.pg-sample-genryu-en { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:13px; line-height:22px; }
.pg-sample-genryu-en .col { max-width:640px; margin:0 auto; padding:28px 16px 8px; }
.pg-sample-genryu-en h1 { font-size:15px; margin:28px 0 6px; }
.pg-sample-genryu-en h2 { font-size:13px; margin:30px 0 6px; }
.pg-sample-genryu-en { background:#f7f7f8; }
.pg-sample-genryu-en #stage { width:min(820px,94vw); margin-left:50%; transform:translateX(-50%); }
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; translate: 0 8px; } to { opacity: 1; translate: 0 0; } }
.pg-sample-genryu-en .col > *:nth-child(2), .pg-sample-genryu-en .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-sample-genryu-en .col > *:nth-child(3), .pg-sample-genryu-en .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-sample-genryu-en .col > *:nth-child(4), .pg-sample-genryu-en .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-sample-genryu-en .col > *:nth-child(5), .pg-sample-genryu-en .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-sample-genryu-en .col > *:nth-child(6), .pg-sample-genryu-en .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-sample-genryu-en .col > *:nth-child(7), .pg-sample-genryu-en .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-sample-genryu-en .col > *:nth-child(8), .pg-sample-genryu-en .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-sample-genryu-en .col > *:nth-child(n+9), .pg-sample-genryu-en .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-sample-genryu-en .kflogo-l, .pg-sample-genryu-en .kflogo-d { display: block; }
.pg-sample-genryu-en .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-sample-genryu-en .kflogo-l { display: none; }
.pg-sample-genryu-en .kflogo-d { display: block; }}
</style>

<div class="pg pg-sample-genryu-en">
<div class="col">
<div class="sg-head">
<p><button type="button" id="modeBtn">mode: system</button></p></div>
<p class="sg-lang"><a href="sample-genryu.html">日本語</a> · <b>English</b> · <a href="./">keifu</a></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h2>Genryū — tracing where an influence came from<span class="badge" id="badge">Source: step 4</span></h2>
<ul class="sg-note">
<li>A prototype of a new keifu view: it traces how far an instruction that came in from outside spreads, and where it stops.</li>
<li>All data is fictional. No real data is included.</li>
<li>Two faces (graphic / text) over the same data, with the same meaning.</li>
</ul>
<select id="scenario" onchange="loadScenario(this.value)">
<option value="0">Case 1: a price-research spread</option>
<option value="1">Case 2: an email-summary spread</option>
<option value="2">Case 3: a contract-review spread</option>
<option value="3">Case 4: normal flow (the gate stays open)</option>
<option value="4">Case 5: an external-execution spread</option></select>
<button onclick="setFace('graphic')">Graphic view</button>
<button onclick="setFace('text')">Text view</button>
<button onclick="play()">Play</button><button onclick="reset()">Reset</button>
<button onclick="traceGate()">Trace why it was blocked</button>
<div id="colorGui">Colours (prototype):
<label>Spread <input type="color" id="cTaint" value="#b3543f" onchange="setColors()"></label>
<label>Normal <input type="color" id="cBase" value="#151516" onchange="setColors()"></label>
<label>Gate <input type="color" id="cGate" value="#151516" onchange="setColors()"></label>
<label>Background <input type="color" id="cBg" value="#f7f7f8" onchange="setColors()"></label></div>
<div id="reason"></div><div id="stage"></div><pre id="textFace" style="display:none;font-size:13.5px;line-height:1.75"></pre>
<footer class="sg-foot">A prototype sample. · <a href="https://github.com/taisukey/keifu">GitHub</a> · Sibling samples: <a href="https://taisukey.github.io/ohgi/sample-meeting.en.html" target="_blank" rel="noreferrer">ohgi</a> · <a href="https://taisukey.github.io/holon/sample-meeting.en.html" target="_blank" rel="noreferrer">holon</a> · <a href="https://taisukey.github.io/keifu-tui/sample-meeting.en.html" target="_blank" rel="noreferrer">keifu-tui</a> · <a href="https://taisukey.github.io/chatmap/sample-quote-drawer.en.html" target="_blank" rel="noreferrer">chatmap</a></footer>
</div>
</div>

<PageScript src="/page-js/sample-genryu-en.js" />
