---
title: "keifu レシピ — コンポーネントをボタンで駆動"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-recipes-component-ja * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-recipes-component-ja { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-recipes-component-ja a { color:inherit; }
.pg-recipes-component-ja a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-recipes-component-ja .col { max-width:720px; }
.pg-recipes-component-ja .muted { color:var(--color-fg3); }
.pg-recipes-component-ja .box { border:1px solid var(--color-line); border-radius:12px; padding:12px; margin:10px 0 26px; }
.pg-recipes-component-ja h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-recipes-component-ja h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-recipes-component-ja .kf { --kf-border:var(--color-line); --kf-muted:var(--color-fg3); }
.pg-recipes-component-ja button { font:inherit; padding:4px 10px; border:1px solid var(--color-line); border-radius:8px; background:transparent; color:inherit; cursor:pointer; margin:0 4px 6px 0; }
.pg-recipes-component-ja button:hover { background:var(--color-fg); color:var(--color-bg); border-color:var(--color-fg); }
.pg-recipes-component-ja button:focus-visible { outline:2px solid var(--color-fg); outline-offset:2px; }
html.dark { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); color-scheme:dark; }
html.dark { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); }
html.dark .kf[data-tone="std"] { --kf-fg:#eee; --kf-muted:#9a9a9a; --kf-border:#5558; --kf-edge:#8a8a8a; --kf-accent:#e8e8ea; --kf-on-accent:#151516; }
html.dark .kf[data-tone="std"] { --kf-fg:#eee; --kf-muted:#9a9a9a; --kf-border:#5558; --kf-edge:#8a8a8a; --kf-accent:#e8e8ea; --kf-on-accent:#151516; }
@keyframes kfblink {50%{opacity:0}}
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-recipes-component-ja .col > *:nth-child(2), .pg-recipes-component-ja .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-recipes-component-ja .col > *:nth-child(3), .pg-recipes-component-ja .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-recipes-component-ja .col > *:nth-child(4), .pg-recipes-component-ja .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-recipes-component-ja .col > *:nth-child(5), .pg-recipes-component-ja .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-recipes-component-ja .col > *:nth-child(6), .pg-recipes-component-ja .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-recipes-component-ja .col > *:nth-child(7), .pg-recipes-component-ja .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-recipes-component-ja .col > *:nth-child(8), .pg-recipes-component-ja .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-recipes-component-ja .col > *:nth-child(n+9), .pg-recipes-component-ja .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-recipes-component-ja .kflogo-l, .pg-recipes-component-ja .kflogo-d { display: block; }
.pg-recipes-component-ja .kflogo-d { display: none; }
html.dark .pg-recipes-component-ja .kflogo-l { display: none; }
html.dark .pg-recipes-component-ja .kflogo-d { display: block; }
</style>

<div class="pg pg-recipes-component-ja">
<div class="col">
<p class="muted"><a href="../index.ja.html">keifu</a> / <a href="./">レシピ</a></p>
<img class="kflogo-l" src="../public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="../public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># コンポーネント — ライブラリその物をボタンで駆動</h1>

<p class="muted">データのレシピではなく、ライブラリその物をボタンで駆動する頁。以下のマウントは chatmap から抽出されたコンポーネント <b>keifu.js</b> だけで描かれる。スクリプトタグ1つと JSON 1つずつ、ビルドも依存もなし。ソースはこのリポジトリの <a href="https://github.com/taisukey/keifu/blob/main/keifu.js">keifu.js</a>（この頁も同じファイルの写しを読む）。データの実例は<a href="https://taisukey.github.io/keifu/playground.ja.html" target="_blank" rel="noreferrer">プレイグラウンド</a>のプリセットにある。</p>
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
<h2>## 変換器はプレイグラウンドで</h2>
<p class="muted">Mermaid、DOT、タイムラインのテキストは<a href="https://taisukey.github.io/keifu/playground.ja.html" target="_blank" rel="noreferrer">プレイグラウンド</a>に貼ればその場で描かれる。<b>fromMermaid</b> / <b>fromDOT</b> / <b>fromTimeline</b> の実演はそちらで。守る約束は<a href="../converters.ja.html">変換</a>に書いてある。</p>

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
<p class="muted">← <a href="./">レシピ</a> · <a href="../index.ja.html">keifu</a> · <a href="https://taisukey.github.io/keifu/playground.ja.html" target="_blank" rel="noreferrer">プレイグラウンド</a> · <a href="../guide.ja.html">ガイド</a> · <a href="https://studiotico.com">studiotico.com</a></p>
</div>
</div>

<PageScript src="/page-js/recipes-component-ja.js" :deps="['/keifu.js']" />
