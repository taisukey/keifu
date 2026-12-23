---
title: "keifu サンプル：CSV から系譜へ — 親子表の変換例（架空データ）"
---

<style>
.pg-sample-convert * { box-sizing:border-box; }
.pg-sample-convert { font-family:-apple-system,"Hiragino Sans",sans-serif; color:#2a2a2c; background:#f7f7f8; max-width:900px; }
@media (max-width:640px) {
.pg-sample-convert {  }}
.pg-sample-convert h2 { font-size:21px; font-weight:650; letter-spacing:.03em; margin:0 0 18px; }
.pg-sample-convert h3 { font-size:16px; font-weight:650; margin:30px 0 10px; }
.pg-sample-convert p, .pg-sample-convert li { font-size:14px; line-height:1.8; color:#3a3a3c; }
.pg-sample-convert pre { background:#fff; border:1px solid #e8e8ea; border-radius:12px; padding:14px 18px; overflow-x:auto; font-size:12.5px; line-height:1.65; }
.pg-sample-convert pre.term { background:#151516; color:#f7f7f8; border-color:#151516; }
.pg-sample-convert code { font-family:ui-monospace,Menlo,monospace; font-size:12.5px; }
.pg-sample-convert table { border-collapse:collapse; background:#fff; font-size:13.5px; }
.pg-sample-convert th, .pg-sample-convert td { border:1px solid #e0e0e3; padding:6px 14px; text-align:left; }
.pg-sample-convert th { background:#f0f0f2; font-weight:650; }
.pg-sample-convert td.n { text-align:right; font-variant-numeric:tabular-nums; }
.pg-sample-convert .tree { background:#fff; border:1px solid #e8e8ea; border-radius:12px; padding:14px 18px; font-size:14px; line-height:1.9; }
.pg-sample-convert .tree ul { list-style:none; margin:0; padding-left:22px; }
.pg-sample-convert .tree>ul { padding-left:0; }
.pg-sample-convert .tree .qty { color:#6b6b70; font-size:12.5px; margin-left:8px; }
.pg-sample-convert .tree .miss { color:#a33; font-size:12.5px; margin-left:8px; }
.pg-sample-convert .sg-lang { font-size:13px; margin:0 0 12px; color:#3a3a3c; }
.pg-sample-convert .sg-note { font-size:13.5px; line-height:1.75; color:#3a3a3c; margin:0 0 16px; padding-left:18px; }
.pg-sample-convert .sg-foot { font-size:12.5px; color:#6b6b70; margin-top:20px; }
.pg-sample-convert a { color:inherit; }
:root { --color-fg:#151516; --color-fg3:#8a8a90; }
@keyframes kfblink {50%{opacity:0}}
.pg-sample-convert .sg-head { margin:0 0 26px; }
.pg-sample-convert { font-family:ui-monospace,Menlo,Consolas,monospace; font-size:13px; line-height:22px; background:#f7f7f8; }
.pg-sample-convert .col { max-width:640px; margin:0 auto; padding:28px 16px 8px; }
.pg-sample-convert h1 { font-size:15px; margin:28px 0 6px; }
.pg-sample-convert h2 { font-size:13px; margin:30px 0 6px; }
.pg-sample-convert #modeBtn { font:inherit; font-size:13px; padding:8px 15px; border:1px solid #e2e2e6; border-radius:8px; background:#fff; color:#2a2a2c; cursor:pointer; }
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
.pg-sample-convert .col > *:nth-child(2), .pg-sample-convert .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-sample-convert .col > *:nth-child(3), .pg-sample-convert .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-sample-convert .col > *:nth-child(4), .pg-sample-convert .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-sample-convert .col > *:nth-child(5), .pg-sample-convert .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-sample-convert .col > *:nth-child(6), .pg-sample-convert .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-sample-convert .col > *:nth-child(7), .pg-sample-convert .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-sample-convert .col > *:nth-child(8), .pg-sample-convert .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-sample-convert .col > *:nth-child(n+9), .pg-sample-convert .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-sample-convert #modeBtn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid currentColor; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-sample-convert #modeBtn:hover { background:#ffff00; color:#000; border-color:#ffff00; }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
.pg-sample-convert .kflogo-l, .pg-sample-convert .kflogo-d { display: block; }
.pg-sample-convert .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-sample-convert .kflogo-l { display: none; }
.pg-sample-convert .kflogo-d { display: block; }}
</style>

<div class="pg pg-sample-convert">
<div class="col">
<div class="sg-head">
<p><button type="button" id="modeBtn">mode: system</button></p></div>
<p class="sg-lang"><b>日本語</b> · <a href="sample-convert.en.html">English</a> · <a href="./">keifu</a></p>
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:0 0 14px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:0 0 14px" aria-hidden="true">
<h2>CSV から系譜へ — 親子表の変換例</h2>
<ul class="sg-note">
<li>表計算や CSV の親子表が、そのまま系譜の文法になります。</li>
<li>データはすべて架空です。実データは入っていません。</li>
<li>数量が「まだ分からない」行は、欠け（missing）として残り、集計では数えません。</li>
</ul>
<h3>1. 親子表（CSV）</h3>
<p>1行が1つの部品で、<code>parent</code> 列が親を指します。<code>qty</code> は親との間の数量、<code>missing</code> は「まだ分からない」の印です。止めねじのように2か所で使う部品は、部品の行をもう1行足して、親ごとに数量を書きます。この CSV は<a href="sample-convert.csv">こちら</a>からそのまま試せます。</p>
<pre>id,label,kind,group,day,parent,qty,missing,code,note
pump,ポンプ本体,root,本体,0,,,,PMP-0,架空の小型ポンプ
motor,モーター,part,駆動,0,pump,1,,MTR-1,
case,ポンプケース,assembly,本体,0,pump,1,,PMP-100,
imp,インペラ,part,駆動,1,motor,1,,IMP-10,
shaft,シャフト,part,駆動,1,motor,2,,SHF-20,
cover,ケースカバー,part,本体,1,case,1,,CVR-30,
screw,止めねじ,part,締結,2,case,4,,SCR-M4,共用部品
screw,,,,,cover,2,,
seal,シール材,part,締結,2,case,,unpriced,SEL-40,価格は未確認</pre>
<h3>2. 文法（JSON）</h3>
<p>変換すると、ノード8つ・辺8つの文法になります。データはそのまま渡ります。</p>
<pre>{
  &quot;grammar&quot;: 1,
  &quot;nodes&quot;: [
    {
      &quot;id&quot;: &quot;pump&quot;,
      &quot;label&quot;: &quot;ポンプ本体&quot;,
      &quot;kind&quot;: &quot;root&quot;,
      &quot;group&quot;: &quot;本体&quot;,
      &quot;day&quot;: 0,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;PMP-0&quot;,
        &quot;note&quot;: &quot;架空の小型ポンプ&quot;
      }
    },
    {
      &quot;id&quot;: &quot;motor&quot;,
      &quot;label&quot;: &quot;モーター&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;駆動&quot;,
      &quot;day&quot;: 0,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;MTR-1&quot;
      }
    },
    {
      &quot;id&quot;: &quot;case&quot;,
      &quot;label&quot;: &quot;ポンプケース&quot;,
      &quot;kind&quot;: &quot;assembly&quot;,
      &quot;group&quot;: &quot;本体&quot;,
      &quot;day&quot;: 0,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;PMP-100&quot;
      }
    },
    {
      &quot;id&quot;: &quot;imp&quot;,
      &quot;label&quot;: &quot;インペラ&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;駆動&quot;,
      &quot;day&quot;: 1,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;IMP-10&quot;
      }
    },
    {
      &quot;id&quot;: &quot;shaft&quot;,
      &quot;label&quot;: &quot;シャフト&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;駆動&quot;,
      &quot;day&quot;: 1,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;SHF-20&quot;
      }
    },
    {
      &quot;id&quot;: &quot;cover&quot;,
      &quot;label&quot;: &quot;ケースカバー&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;本体&quot;,
      &quot;day&quot;: 1,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;CVR-30&quot;
      }
    },
    {
      &quot;id&quot;: &quot;screw&quot;,
      &quot;label&quot;: &quot;止めねじ&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;締結&quot;,
      &quot;day&quot;: 2,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;SCR-M4&quot;,
        &quot;note&quot;: &quot;共用部品&quot;
      }
    },
    {
      &quot;id&quot;: &quot;seal&quot;,
      &quot;label&quot;: &quot;シール材&quot;,
      &quot;kind&quot;: &quot;part&quot;,
      &quot;group&quot;: &quot;締結&quot;,
      &quot;day&quot;: 2,
      &quot;meta&quot;: {
        &quot;code&quot;: &quot;SEL-40&quot;,
        &quot;note&quot;: &quot;価格は未確認&quot;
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
<h3>3. 見せ方その1：ツリー</h3>
<div class="tree"><ul>
<li>ポンプ本体 <span class="qty">[PMP-0]</span><ul>
<li>モーター <span class="qty">[MTR-1] ×1</span><ul>
<li>インペラ <span class="qty">[IMP-10] ×1</span></li>
<li>シャフト <span class="qty">[SHF-20] ×2</span></li>
</ul></li>
<li>ポンプケース <span class="qty">[PMP-100] ×1</span><ul>
<li>ケースカバー <span class="qty">[CVR-30] ×1</span><ul>
<li>止めねじ <span class="qty">[SCR-M4] ×2</span></li>
</ul></li>
<li>止めねじ <span class="qty">[SCR-M4] ×4（再掲）</span></li>
<li>シール材 <span class="qty">[SEL-40]</span><span class="miss">×?（unpriced：まだ分からない）</span></li>
</ul></li>
</ul></li>
</ul></div>
<h3>4. 見せ方その2：数量の集計</h3>
<p>ポンプ本体を1つ作るのに必要な数を、枝の下まで集計した表です。</p>
<table><tr><th>部品</th><th>コード</th><th>合計</th><th>注記</th></tr>
<tr><td>ポンプケース</td><td>PMP-100</td><td class="n">1</td><td></td></tr>
<tr><td>ケースカバー</td><td>CVR-30</td><td class="n">1</td><td></td></tr>
<tr><td>インペラ</td><td>IMP-10</td><td class="n">1</td><td></td></tr>
<tr><td>モーター</td><td>MTR-1</td><td class="n">1</td><td></td></tr>
<tr><td>止めねじ</td><td>SCR-M4</td><td class="n">6</td><td>ケースに ×4、カバーに ×2 の合計</td></tr>
<tr><td>シール材</td><td>SEL-40</td><td class="n">?</td><td>まだ分からない分は数えません</td></tr>
<tr><td>シャフト</td><td>SHF-20</td><td class="n">2</td><td></td></tr>
</table>
<h3>5. 見せ方その3：ターミナルで開く</h3>
<p>同じ CSV を keifu-tui で開くと、ターミナルで点検できます（下は <code>--print</code> の実出力です）。</p>
<pre class="term">ポンプ本体 [PMP-0]
├─ モーター [MTR-1]
│  ├─ インペラ [IMP-10]
│  └─ シャフト [SHF-20] ×2
└─ ポンプケース [PMP-100]
   ├─ ケースカバー [CVR-30]
   │  └─ 止めねじ [SCR-M4] ×2
   ├─ 止めねじ [SCR-M4] ×4 ↩ (shown above)
   └─ シール材 [SEL-40] ×? (unpriced)</pre>
<pre><code>npx @taisukey/keifu-tui sample-convert.csv --print
npx @taisukey/keifu-tui sample-convert.csv --query qty pump</code></pre>
<footer class="sg-foot">サンプルです。 · <a href="https://github.com/taisukey/keifu">GitHub</a> · 兄弟サンプル：<a href="sample-parts.ja.html">部品表</a> · <a href="sample-genryu.html">源流</a> · <a href="sample-site-tree.html">サイトツリー</a></footer>
</div>
</div>

<PageScript src="/page-js/sample-convert.js" />
