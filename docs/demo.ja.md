---
title: "keifu — 抽出されたコンポーネントをライブで"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-demo-ja * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-demo-ja { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-demo-ja a { color:inherit; }
.pg-demo-ja a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-demo-ja .col { max-width:720px; }
.pg-demo-ja .muted { color:var(--color-fg3); }
.pg-demo-ja .box { border:1px solid var(--color-line); border-radius:12px; padding:12px; margin:10px 0 26px; }
.pg-demo-ja h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-demo-ja h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-demo-ja .kf { --kf-border:var(--color-line); --kf-muted:var(--color-fg3); }
.pg-demo-ja button { font:inherit; padding:4px 10px; border:1px solid var(--color-line); border-radius:8px; background:transparent; color:inherit; cursor:pointer; margin:0 4px 6px 0; }
.pg-demo-ja button:hover { background:var(--color-fg); color:var(--color-bg); border-color:var(--color-fg); }
.pg-demo-ja button:focus-visible { outline:2px solid var(--color-fg); outline-offset:2px; }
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
.pg-demo-ja .col > *:nth-child(2), .pg-demo-ja .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-demo-ja .col > *:nth-child(3), .pg-demo-ja .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-demo-ja .col > *:nth-child(4), .pg-demo-ja .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-demo-ja .col > *:nth-child(5), .pg-demo-ja .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-demo-ja .col > *:nth-child(6), .pg-demo-ja .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-demo-ja .col > *:nth-child(7), .pg-demo-ja .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-demo-ja .col > *:nth-child(8), .pg-demo-ja .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-demo-ja .col > *:nth-child(n+9), .pg-demo-ja .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-demo-ja #modeBtn { display:inline-block; font:inherit; font-size:13px; line-height:22px; padding:6px 14px; border:1px solid currentColor; border-radius:0; background:none; color:inherit; cursor:pointer; }
.pg-demo-ja #modeBtn:hover { background:#ffff00; color:#000; border-color:#ffff00; }
html[data-mode="dark"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }
@media (prefers-color-scheme:dark) {
html[data-mode="system"] #modeBtn { border-color:#e8e8ea; color:#e8e8ea; background:none; }}
.pg-demo-ja .kflogo-l, .pg-demo-ja .kflogo-d { display: block; }
.pg-demo-ja .kflogo-d { display: none; }
@media (prefers-color-scheme: dark) {
.pg-demo-ja .kflogo-l { display: none; }
.pg-demo-ja .kflogo-d { display: block; }}
</style>

<div class="pg pg-demo-ja">
<div class="col">
<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># keifu — 抽出されたコンポーネントをライブで</h1>
<p><button id="modeBtn" type="button">mode: system</button></p>
<p><a href="demo.html">English</a> · <b>日本語</b></p>
<p class="muted">下の 2 つのマウントは <b>keifu.js</b> だけで描画されています — chatmap から抽出されたコンポーネントです。スクリプトタグ 1 つ、それぞれ JSON オブジェクト 1 つ。ビルドなし、依存関係なし。ソース: このリポジトリの <a href="https://github.com/taisukey/keifu/blob/main/keifu.js">keifu.js</a>（このページは同じファイルのコピーを読み込みます）。</p>
<h2>## 部品表（DAG、数量、共有部品）</h2>
<p class="muted">v0.2 でプログラマティック API を追加しました。外部から操作できます:</p>
<p>
<button id="bFocus">focus(Circlip)</button>
<button id="bFit">fit()</button>
<button id="bFilter">filter(部品のみ)</button>
<button id="bUnfilter">filter(null)</button>
<button id="bCollapse">collapse(ENG-000)</button>
<button id="bExpand">expand(ENG-000)</button>
</p>
<p class="muted">キーボード: グラフの枠をクリックしてから、矢印キーで選択を移動し、Enter で中央に寄せます。</p>
<p class="muted" id="log">イベント: —</p>
<div class="box" id="bom"></div>
<p class="muted">ページの外へ持ち出す——ファイルのダウンロード、書き出しテキストの表示、リンクのコピー：</p>
<p>
<button id="bSvg">SVG を書き出す ↓</button>
<button id="bDot">DOT を書き出す</button>
<button id="bShare">共有リンク</button>
</p>
<pre id="dotOut" style="display:none;overflow:auto;border:1px solid var(--line,#ccc);padding:8px;font-size:11px;line-height:1.5"></pre>
<p class="muted">ホイールでズーム、背景をドラッグでパン、ノードにホバーすると onHover、ドラッグの終了で onDragEnd が発火します。</p>
<h2>## 系譜（derive エッジ、置き換えられたドラフト、再生）</h2>
<div class="box" id="lin"></div>
<h2>## カスタム描画（renderNode / renderDetail）とトーン</h2>
<p class="muted">3 つ目のマウントは各ノードを <b>renderNode</b>（画像バッジ + ラベル）で描画し、詳細パネルを <b>renderDetail</b> に置き換えます — ノードをクリックしてください。詳細の HTML は自在に書け、リンクも入れられます: <b>Project</b> と <b>Circlip</b> は <b>meta.url</b> を持ち、renderDetail がそれをアンカーに変換します。トーンのプリセットは組み込みです:</p>
<p>
<button id="bToneStd">トーン: std</button>
<button id="bToneDark">トーン: dark</button>
<button id="bToneMono">トーン: mono</button>
</p>
<p>
<button id="bThemeBlueprint">テーマ: blueprint</button>
<button id="bThemePaper">テーマ: paper</button>
<button id="bThemeOff">テーマ: none</button>
</p>
<p class="muted">テーマはテーマ契約の実例です: <b>{vars, colors}</b> オブジェクトを <b>setTheme()</b> で適用します。vars は <b>--kf-*</b> の CSS 変数（トーンのプリセットより優先されます）、colors は group/kind のキーをノードの色に対応させます。</p>
<div class="box" id="custom"></div>
<h2>## Mermaid から（fromMermaid）</h2>
<p class="muted">Mermaid のフローチャートを貼り付けて keifu で描画します。対応するサブセット: ノード形状、チェーン、<b>&amp;</b> によるファンアウト、エッジラベル（両形式）、点線リンク（derive エッジとして描画）、サブグラフ（グループになります）。</p>
<p><textarea id="mmText" rows="9" style="width:100%;font:inherit;font-size:12px">flowchart TB
  subgraph Engine
    ENG[ENG-000] --> PST[PST-201]
    ENG --> CRK[CRK-100]
  end
  PRJ[Project] --> ENG
  PST --> CLIP[Circlip]
  CRK --> CLIP
  ENG -.-> NOTE[Assembly note]</textarea></p>
<p><button id="bMm">Mermaid から描画</button> <span class="muted" id="mmMsg"></span></p>
<div class="box" id="mm"></div>
<h2>## DOT から（fromDOT）</h2>
<p class="muted">Graphviz DOT の digraph を貼り付けて keifu で描画します。これは上の <b>exportDOT</b> の逆変換なので、出力は往復します: グループはクラスタから復元され、<b>×N</b> ラベルは数量になり、破線エッジは derive エッジになり、太字ノードはルートになります。無向グラフ、HTML 風ラベル、ポート指定はサブセット外で拒否されます。</p>
<p><textarea id="dotText" rows="11" style="width:100%;font:inherit;font-size:12px">digraph keifu {
  rankdir=TB;
  subgraph cluster_bom {
    label="bom";
    "proj" [label="Project", style="bold"];
    "eng" [label="ENG-000"];
    "pst" [label="PST-201"];
    "crank" [label="CRK-100"];
    "clip" [label="Circlip"];
  }
  "proj" -> "eng";
  "eng" -> "pst";
  "eng" -> "crank";
  "pst" -> "clip" [label="×2"];
  "crank" -> "clip" [label="×2"];
}</textarea></p>
<p><button id="bDotIn">DOT から描画</button> <span class="muted" id="dotMsg"></span></p>
<div class="box" id="dot"></div>
<h2>## タイムラインのテキストから（fromTimeline）</h2>
<p class="muted">タイムラインをプレーンテキストで書きます — 1 行につき <b>YYYY-MM-DD ラベル</b> のエントリを 1 つ — それを keifu で描画します。<b>#</b> 見出しがセクションを開き（セクションがグループになります）、セクション内で連続するエントリは derive エッジでつながれ、各エントリはタイムラインイベントにもなるので、日付スライダーとタイムライン表示が物語を伝えます。エントリの末尾に <b>@id</b> を付けるとノード id を固定できます。不正なカレンダー日付、解釈できない行、重複した id は拒否されます。</p>
<p><textarea id="tlText" rows="9" style="width:100%;font:inherit;font-size:12px"># keifu releases
2026-11-26 v0.5.0 published to npm @v050
2026-11-27 moved into its own repository @repo
2026-11-27 v0.7.0 Mermaid import @v070
2026-11-27 v0.8.0 theme contract @v080
2026-11-28 v0.9.0 DOT import @v090
2026-11-28 v0.10.0 timeline text import @v0100</textarea></p>
<p><button id="bTl">タイムラインのテキストから描画</button> <span class="muted" id="tlMsg"></span></p>
<div class="box" id="tl"></div>
<h2>## ホスト側から時間を駆動する（setDay / play / pause）</h2>
<p class="muted">時間軸は内蔵スライダーだけのものではありません。<b>setDay</b> は日へジャンプし（登録された日へ吸着、<code>null</code> は最新）、<b>play</b> と <b>pause</b> は再生をホストから駆動します。読み出しはマウントの <code>onDayChange</code> です。</p>
<p>
<button id="bDay0">0日目</button>
<button id="bDay1">1日目</button>
<button id="bDay2">2日目</button>
<button id="bDayL">最新</button>
<button id="bPlay">再生</button>
<button id="bPause">停止</button>
<span id="dayMsg" class="muted"></span>
</p>
<div class="box" id="drive"></div>
<p class="muted">← <a href="index.ja.html">keifu</a> · <a href="https://taisukey.github.io/keifu/edit.ja.html" target="_blank" rel="noreferrer">エディタ</a> · <a href="guide.ja.html">ガイド</a> · <a href="https://taisukey.github.io/chatmap/" target="_blank" rel="noreferrer">chatmap</a> · <a href="https://studiotico.com">studiotico.com</a></p>
</div>
</div>

<PageScript src="/page-js/demo-ja.js" :deps="['/keifu.js']" />
