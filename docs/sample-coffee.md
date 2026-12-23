---
title: "コーヒー1杯の来歴 — keifu 見本"
---

<style>
.pg-sample-coffee * { box-sizing:border-box; }
.pg-sample-coffee { font-family:-apple-system,"Hiragino Sans",sans-serif; color:#2a2a2c; background:#fbfbfc; letter-spacing:.01em; }
.pg-sample-coffee h2 { font-size:21px; font-weight:650; letter-spacing:.03em; margin:0 0 18px; }
.pg-sample-coffee .badge { float:right; padding:5px 12px; border:1px solid #d8a7ae; color:#a33; font-weight:600; letter-spacing:.06em; border-radius:999px; font-size:11px; }
.pg-sample-coffee select { appearance:none; -webkit-appearance:none; padding-right:34px; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23151516' stroke-width='1.6'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 14px center; }
.pg-sample-coffee button, .pg-sample-coffee select { font:inherit; font-size:13px; letter-spacing:.02em; padding:8px 15px; margin:0 8px 10px 0; border:1px solid #e2e2e6; border-radius:8px; background:#fff; color:#2a2a2c; cursor:pointer; transition:border-color .18s ease; }
.pg-sample-coffee button:hover, .pg-sample-coffee select:hover { border-color:#9a9aa0; }
.pg-sample-coffee #reason { font-size:14px; line-height:1.75; margin:16px 0 14px; min-height:1.5em; padding:14px 18px; background:#fff; border:1px solid #eeeef0; border-radius:12px; color:#3a3a3c; }
.pg-sample-coffee #stage { background:#fff; border:1px solid #eeeef0; border-radius:16px; padding:24px 24px 20px; box-shadow:none; }
.pg-sample-coffee .step { cursor:pointer; transition:opacity .5s ease; }
@keyframes gateClose {from{transform:scaleY(.15)}to{transform:scaleY(1)}}
.pg-sample-coffee .gateDoor { transform-origin:center; transform-box:fill-box; animation:gateClose .6s ease both; }
@keyframes surge {0%{transform:translateX(-10px);opacity:.02}100%{transform:translateX(0);opacity:.10}}
.pg-sample-coffee .surge { animation:surge .8s ease both; }
@keyframes tracePulse {0%{opacity:.25}50%{opacity:1}100%{opacity:1}}
.pg-sample-coffee .tracePulse { animation:tracePulse .5s ease both; }
@keyframes ripple {0%{r:2;opacity:.7}100%{r:16;opacity:0}}
.pg-sample-coffee .ripple { animation:ripple .8s ease both; fill:none; stroke-width:2; }
@keyframes passFlow {0%{stroke-dashoffset:24}100%{stroke-dashoffset:0}}
.pg-sample-coffee .passFlow { stroke-dasharray:6 6; animation:passFlow .8s linear both; }
.pg-sample-coffee .dim { opacity:.16; }
.pg-sample-coffee #colorGui { font-size:11.5px; letter-spacing:.03em; margin:8px 0 2px; color:#8a8a90; }
.pg-sample-coffee #colorGui label { margin-right:12px; }
.pg-sample-coffee #colorGui input[type=color] { border:none; background:none; width:26px; height:20px; vertical-align:middle; cursor:pointer; }
.pg-sample-coffee #textFace { background:#fff; border:1px solid #e8e8ea; border-radius:16px; padding:16px 20px; color:#2a2a2c; white-space:pre-wrap; overflow-wrap:break-word; }
.pg-sample-coffee .sg-lang { font-size:13px; margin:0 0 12px; color:#3a3a3c; }
.pg-sample-coffee .sg-note { font-size:13.5px; line-height:1.75; color:#3a3a3c; margin:0 0 16px; padding-left:18px; }
.pg-sample-coffee .sg-foot { font-size:12.5px; color:#6b6b70; margin-top:20px; }
.pg-sample-coffee a { color:inherit; }
:root { --color-fg:#151516; --color-fg3:#8a8a90; --hl:#ffff00; }
@keyframes kfblink {50%{opacity:0}}
.pg-sample-coffee #stage svg { max-width:100%; height:auto; }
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
.pg-sample-coffee #modeBtn { display:inline-block; font:inherit; font-size:13px; padding:6px 14px; border:1px solid #151516; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-sample-coffee #modeBtn:hover { background:var(--hl); color:#000; border-color:var(--hl); }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
html[data-mode="dark"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; }
html[data-mode="dark"] .sg-note { color:#b9b9be; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; }
html[data-mode="system"] .sg-note { color:#b9b9be; }}
.pg-sample-coffee { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:13px; line-height:22px; }
.pg-sample-coffee .col { max-width:640px; margin:0 auto; padding:28px 16px 8px; }
.pg-sample-coffee h1 { font-size:15px; margin:28px 0 6px; }
.pg-sample-coffee h2 { font-size:13px; margin:30px 0 6px; }
.pg-sample-coffee { background:#f7f7f8; }
.pg-sample-coffee #stage { width:min(820px,94vw); margin-left:50%; transform:translateX(-50%); }
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; translate: 0 8px; } to { opacity: 1; translate: 0 0; } }
.pg-sample-coffee .col > *:nth-child(2), .pg-sample-coffee .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-sample-coffee .col > *:nth-child(3), .pg-sample-coffee .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-sample-coffee .col > *:nth-child(4), .pg-sample-coffee .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-sample-coffee .col > *:nth-child(5), .pg-sample-coffee .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-sample-coffee .col > *:nth-child(6), .pg-sample-coffee .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-sample-coffee .col > *:nth-child(7), .pg-sample-coffee .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-sample-coffee .col > *:nth-child(8), .pg-sample-coffee .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-sample-coffee .col > *:nth-child(n+9), .pg-sample-coffee .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-sample-coffee #app { background:#fffdf8; border:1px solid #e7dcc8; border-radius:16px; padding:18px 14px 10px; }
html[data-mode="dark"] #app { background:#fbfbfc; border-color:#333336; }
.pg-sample-coffee table.u { border-collapse:collapse; width:100%; font-size:13px; margin:10px 0 4px; }
.pg-sample-coffee table.u th, .pg-sample-coffee table.u td { border:1px solid #e2e2e6; padding:6px 10px; text-align:left; }
.pg-sample-coffee table.u th { background:#f3e7d3; color:#6b4226; }
html[data-mode="dark"] table.u th { background:#2a2019; color:#e8c9a0; }
html[data-mode="dark"] table.u th, html[data-mode="dark"] table.u td { border-color:#333336; }
.pg-sample-coffee .kf-detail h4 { margin:0 0 6px; color:#6b4226; }
.pg-sample-coffee .kflogo-l, .pg-sample-coffee .kflogo-d { display: block; }
.pg-sample-coffee .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-sample-coffee .kflogo-l { display: none; }
.pg-sample-coffee .kflogo-d { display: block; }}
</style>

<div class="pg pg-sample-coffee">
<div class="col">
<div class="sg-head">
<p><button type="button" id="modeBtn">mode: system</button></p></div>
<p class="sg-lang"><b>日本語</b> · <a href="sample-coffee.en.html">English</a> · <a href="./">keifu</a></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<img src="./public/coffee.webp" alt="朝の光の中で、コーヒー1杯と生豆の袋と手挽きミル" style="display:block;width:100%;height:auto;border-radius:16px;margin:18px 0 6px">
<h2 style="color:#6b4226">コーヒー1杯の来歴 — 豆から、カップまで</h2>
<ul class="sg-note">
<li>朝の1杯は、どこから来たのか。写真のカップまでの道のりを、keifu の文法で描いた見本です。図は、写真の内訳です。</li>
<li>数字は生活の単位だけにしました：グラム・円・分。豆15g、湯240g、抽出3分、原価およそ45円。</li>
<li>実を摘んでからカップまで、およそ半年。でも、自分の手元にかかるのは15分ほどです。</li>
<li>図の箱を押すと、その一段の内訳（量・お金・時間）が出ます。</li>
</ul>
<div id="app"></div>
<p class="muted" id="msg">箱を押すと、その一段の内訳が出ます。</p>
<h3 style="color:#6b4226">内訳 — グラムと、円と、分</h3>
<table class="u">
<tr><th>一段</th><th>量</th><th>お金</th><th>時間</th></tr>
<tr><td>摘む・乾かす</td><td>実 約90g → 生豆 15g</td><td>豆 36円</td><td>乾かす 約3週間</td></tr>
<tr><td>旅（船と陸）</td><td>生豆 15g のまま</td><td>（豆の値段の内側）</td><td>約40日</td></tr>
<tr><td>焙煎</td><td>15g → 13g（水分が抜ける）</td><td>—</td><td>12分</td></tr>
<tr><td>挽く</td><td>粉 13g</td><td>—</td><td>30秒</td></tr>
<tr><td>抽出</td><td>粉13g ＋ 湯240g → 220ml</td><td>水と光熱 6円・紙 3円</td><td>3分</td></tr>
<tr><td><b>合計</b></td><td><b>1杯 220ml</b></td><td><b>およそ45円</b></td><td><b>摘んでから約半年／手元では15分</b></td></tr>
</table>
<p class="muted">カフェで頼む1杯はおよそ450円。差の400円は、場所と、淹れる人の手間と、その時間の値段です。</p>
<p class="muted">写真は生成画像です。数字は目安の見本データ（豆は100gあたり240円で計算）。図は keifu 0.21.1 で描いています。</p>
</div>
</div>

<PageScript src="/page-js/sample-coffee.js" :deps="['/keifu.js']" />
