---
title: "keifu sample: from CSV to a lineage — a parent–child table, converted (fictional data)"
---

<style>
.pg-sample-convert-en * { box-sizing:border-box; }
.pg-sample-convert-en { font-family:-apple-system,"Hiragino Sans",sans-serif; color:#2a2a2c; background:#f7f7f8; max-width:900px; }
@media (max-width:640px) {
.pg-sample-convert-en {  }}
.pg-sample-convert-en h2 { font-size:21px; font-weight:650; letter-spacing:.03em; margin:0 0 18px; }
.pg-sample-convert-en h3 { font-size:16px; font-weight:650; margin:30px 0 10px; }
.pg-sample-convert-en p, .pg-sample-convert-en li { font-size:14px; line-height:1.8; color:#3a3a3c; }
.pg-sample-convert-en pre { background:#fff; border:1px solid #e8e8ea; border-radius:12px; padding:14px 18px; overflow-x:auto; font-size:12.5px; line-height:1.65; }
.pg-sample-convert-en pre.term { background:#151516; color:#f7f7f8; border-color:#151516; }
.pg-sample-convert-en code { font-family:ui-monospace,Menlo,monospace; font-size:12.5px; }
.pg-sample-convert-en table { border-collapse:collapse; background:#fff; font-size:13.5px; }
.pg-sample-convert-en th, .pg-sample-convert-en td { border:1px solid #e0e0e3; padding:6px 14px; text-align:left; }
.pg-sample-convert-en th { background:#f0f0f2; font-weight:650; }
.pg-sample-convert-en td.n { text-align:right; font-variant-numeric:tabular-nums; }
.pg-sample-convert-en .tree { background:#fff; border:1px solid #e8e8ea; border-radius:12px; padding:14px 18px; font-size:14px; line-height:1.9; }
.pg-sample-convert-en .tree ul { list-style:none; margin:0; padding-left:22px; }
.pg-sample-convert-en .tree>ul { padding-left:0; }
.pg-sample-convert-en .tree .qty { color:#6b6b70; font-size:12.5px; margin-left:8px; }
.pg-sample-convert-en .tree .miss { color:#a33; font-size:12.5px; margin-left:8px; }
.pg-sample-convert-en .sg-lang { font-size:13px; margin:0 0 12px; color:#3a3a3c; }
.pg-sample-convert-en .sg-note { font-size:13.5px; line-height:1.75; color:#3a3a3c; margin:0 0 16px; padding-left:18px; }
.pg-sample-convert-en .sg-foot { font-size:12.5px; color:#6b6b70; margin-top:20px; }
.pg-sample-convert-en a { color:inherit; }
:root { --color-fg:#151516; --color-fg3:#8a8a90; }
@keyframes kfblink {50%{opacity:0}}
.pg-sample-convert-en .sg-head { margin:0 0 26px; }
.pg-sample-convert-en { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:13px; line-height:22px; background:#f7f7f8; }
.pg-sample-convert-en .col { max-width:640px; margin:0 auto; padding:28px 16px 8px; }
.pg-sample-convert-en h1 { font-size:15px; margin:28px 0 6px; }
.pg-sample-convert-en h2 { font-size:13px; margin:30px 0 6px; }
.pg-sample-convert-en #modeBtn { font:inherit; font-size:13px; padding:8px 15px; border:1px solid #e2e2e6; border-radius:8px; background:#fff; color:#2a2a2c; cursor:pointer; }
html[data-mode="dark"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; color-scheme:dark; }
html[data-mode="dark"] body { background:#151516; color:#e8e8ea; }
html[data-mode="dark"] pre, html[data-mode="dark"] table { color:#2a2a2c; }
html[data-mode="dark"] .sg-note { color:#b9b9be; }
html[data-mode="dark"] #modeBtn { background:#1d1d1f; color:#e8e8ea; border-color:#333336; }
html[data-mode="system"] { color-scheme:light dark; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] { --color-fg:#e8e8ea; --color-fg3:#9a9aa0; }
html[data-mode="system"] body { background:#151516; color:#e8e8ea; }
html[data-mode="system"] pre, html[data-mode="system"] table { color:#2a2a2c; }
html[data-mode="system"] .sg-note { color:#b9b9be; }
html[data-mode="system"] #modeBtn { background:#1d1d1f; color:#e8e8ea; border-color:#333336; }}
html[data-mode="dark"] p, html[data-mode="dark"] li { color:#d8d8dc; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] p, html[data-mode="system"] li { color:#d8d8dc; }}
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-sample-convert-en .col > *:nth-child(2), .pg-sample-convert-en .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-sample-convert-en .col > *:nth-child(3), .pg-sample-convert-en .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-sample-convert-en .col > *:nth-child(4), .pg-sample-convert-en .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-sample-convert-en .col > *:nth-child(5), .pg-sample-convert-en .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-sample-convert-en .col > *:nth-child(6), .pg-sample-convert-en .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-sample-convert-en .col > *:nth-child(7), .pg-sample-convert-en .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-sample-convert-en .col > *:nth-child(8), .pg-sample-convert-en .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-sample-convert-en .col > *:nth-child(n+9), .pg-sample-convert-en .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-sample-convert-en #modeBtn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid currentColor; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-sample-convert-en #modeBtn:hover { background:#ffff00; color:#000; border-color:#ffff00; }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
.pg-sample-convert-en .kflogo-l, .pg-sample-convert-en .kflogo-d { display: block; }
.pg-sample-convert-en .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-sample-convert-en .kflogo-l { display: none; }
.pg-sample-convert-en .kflogo-d { display: block; }}
</style>

<div class="pg pg-sample-convert-en">
<div class="col">
<div class="sg-head">
<p><button type="button" id="modeBtn">mode: system</button></p></div>
<p class="sg-lang"><a href="sample-convert.html">日本語</a> · <b>English</b> · <a href="./">keifu</a></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:0 0 14px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:0 0 14px" aria-hidden="true">
<h2>From CSV to a lineage — a parent–child table, converted</h2>
<ul class="sg-note">
<li>A parent–child table from a spreadsheet or CSV becomes the keifu grammar, unchanged.</li>
<li>All data on this page is fictional. No real data is included.</li>
<li>A row whose quantity is not known yet stays as missing, and is not counted in the roll-up.</li>
</ul>
<h3>1. The parent–child table (CSV)</h3>
<p>One row is one part, and the <code>parent</code> column points at its parent. <code>qty</code> is the quantity on the edge to that parent, and <code>missing</code> marks a quantity that is not known yet. A part used in two places, like the screw, gets one extra row so each parent carries its own quantity. You can try this CSV as-is: <a href="sample-convert.csv">sample-convert.csv</a>.</p>
<pre>id,label,kind,group,day,parent,qty,missing,code,note
pump,Pump unit,root,Body,0,,,,PMP-0,A small fictional pump
motor,Motor,part,Drive,0,pump,1,,MTR-1,
case,Pump case,assembly,Body,0,pump,1,,PMP-100,
imp,Impeller,part,Drive,1,motor,1,,IMP-10,
shaft,Shaft,part,Drive,1,motor,2,,SHF-20,
cover,Case cover,part,Body,1,case,1,,CVR-30,
screw,Set screw,part,Fasteners,2,case,4,,SCR-M4,Shared part
screw,,,,,cover,2,,
seal,Sealing material,part,Fasteners,2,case,,unpriced,SEL-40,Price not confirmed</pre>
<h3>2. The grammar (JSON)</h3>
<p>Converted, it becomes a grammar of 8 nodes and 8 edges. The data passes unchanged.</p>
<pre>{
  &quot;grammar&quot;: 1,
  &quot;nodes&quot;: [
    {
      &quot;id&quot;: &quot;pump&quot;,
      &quot;label&quot;: &quot;Pump unit&quot;,
      &quot;kind&quot;: &quot;root&quot;,
      &quot;group&quot;: &quot;Body&quot;,
      &quot;day&quot;: 0,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;PMP-0&quot;,
        &quot;note&quot;: &quot;A small fictional pump&quot;
      }
    },
    {
      &quot;id&quot;: &quot;motor&quot;,
      &quot;label&quot;: &quot;Motor&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;Drive&quot;,
      &quot;day&quot;: 0,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;MTR-1&quot;
      }
    },
    {
      &quot;id&quot;: &quot;case&quot;,
      &quot;label&quot;: &quot;Pump case&quot;,
      &quot;kind&quot;: &quot;assembly&quot;,
      &quot;group&quot;: &quot;Body&quot;,
      &quot;day&quot;: 0,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;PMP-100&quot;
      }
    },
    {
      &quot;id&quot;: &quot;imp&quot;,
      &quot;label&quot;: &quot;Impeller&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;Drive&quot;,
      &quot;day&quot;: 1,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;IMP-10&quot;
      }
    },
    {
      &quot;id&quot;: &quot;shaft&quot;,
      &quot;label&quot;: &quot;Shaft&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;Drive&quot;,
      &quot;day&quot;: 1,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;SHF-20&quot;
      }
    },
    {
      &quot;id&quot;: &quot;cover&quot;,
      &quot;label&quot;: &quot;Case cover&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;Body&quot;,
      &quot;day&quot;: 1,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;CVR-30&quot;
      }
    },
    {
      &quot;id&quot;: &quot;screw&quot;,
      &quot;label&quot;: &quot;Set screw&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;Fasteners&quot;,
      &quot;day&quot;: 2,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;SCR-M4&quot;,
        &quot;note&quot;: &quot;Shared part&quot;
      }
    },
    {
      &quot;id&quot;: &quot;seal&quot;,
      &quot;label&quot;: &quot;Sealing material&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;Fasteners&quot;,
      &quot;day&quot;: 2,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;SEL-40&quot;,
        &quot;note&quot;: &quot;Price not confirmed&quot;
      }
    }
  ],
  &quot;edges&quot;: [
    {
      &quot;from&quot;: &quot;pump&quot;,
      &quot;to&quot;: &quot;motor&quot;,
      &quot;qty&quot;: 1,
      &quot;day&quot;: 0
    },
    {
      &quot;from&quot;: &quot;pump&quot;,
      &quot;to&quot;: &quot;case&quot;,
      &quot;qty&quot;: 1,
      &quot;day&quot;: 0
    },
    {
      &quot;from&quot;: &quot;motor&quot;,
      &quot;to&quot;: &quot;imp&quot;,
      &quot;qty&quot;: 1,
      &quot;day&quot;: 1
    },
    {
      &quot;from&quot;: &quot;motor&quot;,
      &quot;to&quot;: &quot;shaft&quot;,
      &quot;qty&quot;: 2,
      &quot;day&quot;: 1
    },
    {
      &quot;from&quot;: &quot;case&quot;,
      &quot;to&quot;: &quot;cover&quot;,
      &quot;qty&quot;: 1,
      &quot;day&quot;: 1
    },
    {
      &quot;from&quot;: &quot;case&quot;,
      &quot;to&quot;: &quot;screw&quot;,
      &quot;qty&quot;: 4,
      &quot;day&quot;: 2
    },
    {
      &quot;from&quot;: &quot;cover&quot;,
      &quot;to&quot;: &quot;screw&quot;,
      &quot;qty&quot;: 2
    },
    {
      &quot;from&quot;: &quot;case&quot;,
      &quot;to&quot;: &quot;seal&quot;,
      &quot;missing&quot;: &quot;unpriced&quot;,
      &quot;day&quot;: 2
    }
  ]
}</pre>
<h3>3. First view: the tree</h3>
<div class="tree"><ul>
<li>Pump unit <span class="qty">[PMP-0]</span><ul>
<li>Motor <span class="qty">[MTR-1] ×1</span><ul>
<li>Impeller <span class="qty">[IMP-10] ×1</span></li>
<li>Shaft <span class="qty">[SHF-20] ×2</span></li>
</ul></li>
<li>Pump case <span class="qty">[PMP-100] ×1</span><ul>
<li>Case cover <span class="qty">[CVR-30] ×1</span><ul>
<li>Set screw <span class="qty">[SCR-M4] ×2</span></li>
</ul></li>
<li>Set screw <span class="qty">[SCR-M4] ×4 (shown again)</span></li>
<li>Sealing material <span class="qty">[SEL-40]</span><span class="miss">×? (unpriced: not known yet)</span></li>
</ul></li>
</ul></li>
</ul></div>
<h3>4. Second view: the quantity roll-up</h3>
<p>What one pump needs, counted all the way down the branches.</p>
<table><tr><th>Part</th><th>Code</th><th>Total</th><th>Note</th></tr>
<tr><td>Pump case</td><td>PMP-100</td><td class="n">1</td><td></td></tr>
<tr><td>Case cover</td><td>CVR-30</td><td class="n">1</td><td></td></tr>
<tr><td>Impeller</td><td>IMP-10</td><td class="n">1</td><td></td></tr>
<tr><td>Motor</td><td>MTR-1</td><td class="n">1</td><td></td></tr>
<tr><td>Set screw</td><td>SCR-M4</td><td class="n">6</td><td>×4 under the case plus ×2 under the cover</td></tr>
<tr><td>Sealing material</td><td>SEL-40</td><td class="n">?</td><td>the unknown part is not counted</td></tr>
<tr><td>Shaft</td><td>SHF-20</td><td class="n">2</td><td></td></tr>
</table>
<h3>5. Third view: open it in a terminal</h3>
<p>The same CSV opens in keifu-tui for checking in a terminal (below is the actual <code>--print</code> output).</p>
<pre class="term">Pump unit [PMP-0]
├─ Motor [MTR-1]
│  ├─ Impeller [IMP-10]
│  └─ Shaft [SHF-20] ×2
└─ Pump case [PMP-100]
   ├─ Case cover [CVR-30]
   │  └─ Set screw [SCR-M4] ×2
   ├─ Set screw [SCR-M4] ×4 ↩ (shown above)
   └─ Sealing material [SEL-40] ×? (unpriced)</pre>
<pre><code>npx @taisukey/keifu-tui sample-convert.en.csv --print
npx @taisukey/keifu-tui sample-convert.en.csv --query qty pump</code></pre>
<footer class="sg-foot">A sample. · <a href="https://github.com/taisukey/keifu">GitHub</a> · Sibling samples: <a href="sample-parts.en.html">Parts list</a> · <a href="sample-genryu.en.html">Genryū</a> · <a href="sample-site-tree.en.html">Site tree</a></footer>
</div>
</div>

<PageScript src="/page-js/sample-convert-en.js" />
