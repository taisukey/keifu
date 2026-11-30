<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img src="docs/logo-light.svg" alt="keifu logo" width="88">
  </picture>
</p>

# keifu

<p align="center">
  <a href="https://www.npmjs.com/package/@taisukey/keifu"><img src="https://img.shields.io/npm/v/@taisukey/keifu" alt="npm version"></a>
  <a href="https://github.com/taisukey/keifu/blob/main/LICENSE"><img src="https://img.shields.io/github/license/taisukey/keifu" alt="License: MIT"></a>
</p>
<p align="center">
  <a href="https://taisukey.github.io/keifu/"><img src="docs/demo-button.svg" alt="Try the keifu demo in your browser"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <b>日本語</b>
</p>

keifu（系譜）は、ノードとエッジを JSON で渡すと、グラフ／カード／ツリーの3つの見方で描く小さなビューアです。依存ゼロの JavaScript 1ファイル。データに日付（`day`）があれば、系譜まで描きます——再生できるタイムライン、派生（derive）のエッジ、置き換えられたノードのゴースト表示です。グラフはホイール／ピンチ／右下の＋/−ボタンで拡大縮小、背景のドラッグで移動できます。ツールバーの検索はラベル・id・グループ名に一致し、深さセレクタで表示する世代数を絞れます。導入は npm、`keifu.js` のコピー、CDN の script タグ1行のどれでも——ビルド工程はありません。ダウンロードすら不要の入口もあります： [Playground](https://taisukey.github.io/keifu/playground.ja.html) でデータを整えて「CodePen で開く」を押せば、CDN 版を読み込んだ Pen が自分のセッションに作られます（アカウント不要）。

**ライブデモ：[taisukey.github.io/keifu](https://taisukey.github.io/keifu/)** — デモページでは API の全部をボタンから試せます。コードを書かずに触れます。

## インストール

```sh
npm install @taisukey/keifu
```

`keifu.js` を自分のプロジェクトへコピーして `<script>` で読み込むだけでも使えます。他にインストールするものはなく、ビルドも不要です。

## 使い方

```js
import { mount } from "@taisukey/keifu";        // UMD 版なら keifu.mount(...)

const h = mount(document.getElementById("app"), {
  nodes: [
    { id: "asm", label: "組立品", kind: "assembly", day: 0 },
    { id: "prt", label: "部品",   kind: "part",     day: 1 }
  ],
  edges: [ { from: "asm", to: "prt", qty: 2, day: 1 } ],
  dates: ["2026-01-01", "2026-01-02"]
}, {});

h.setLayout("hierarchy");   // "force" | "hierarchy" | "timeline"
h.focus("prt");
```

`mount` はハンドルを返します（`setData`／`setDay`（時間軸をホストから駆動）／`play`・`pause`（再生もホストから）／`select`／`focus`／`filter`／`expand`／`collapse`／`setLayout`／`setTone`／`setTheme`／`exportSVG()`／`exportDOT()`／`exportMermaid()`／`exportTimeline()` など）。ツールバーには検索欄（一致はラベル・id・グループ名の部分一致、大文字小文字を区別しない）と件数の看板（ノード・関係・日数、ビューを替えても不変）、根から何世代まで見せるかの深さセレクタ（すべて／1〜5）があり、レイアウト切替はノードが滑って移り、選択はビューやレイアウトを替えても残ります。テキスト書き出しは3形式とも往復でき（`keifu.toMermaid`／`keifu.toTimeline` が純粋関数版）、入口側も Mermaid の click 文と DOT の URL 属性が meta.url を運びます。正直な制限が1つ：タイムライン記法には独立したイベント文の置き場がないため、往復ではイベントがノードのラベルから再生成され、任意の辺の組やイベントの原文は保持されません（Mermaid と DOT は形をそのまま保ちます）。TypeScript の型定義（`keifu.d.ts`）も同梱しています。

## テキストとの往復

- `keifu.fromMermaid(text)` — Mermaid フローチャートのよく使う部分（図形、チェーン、`&` の展開、エッジラベル、点線＝派生、サブグラフ＝グループ）を取り込む
- `keifu.fromDOT(text)` — `exportDOT()` が出す DOT の部分集合を取り込む（往復できる）。対象外の書き方は `null` を返す
- `keifu.fromTimeline(text)` — 1行に1件の `YYYY-MM-DD ラベル` というプレーンテキストの年表記法を取り込む（`#` 見出しが節＝グループ、節の中の連続した行は派生エッジでつながる）。行末に `@id` と URL を付けられ、URL はノードの `meta.url` になる

## テーマ

色とフォントは `--kf-*` の CSS 変数による小さな契約で、`setTheme({vars, colors})` で差し替えられます。色調プリセットは `std`／`dark`／`mono` の3種。詳しくは英語版 README の Theming の節をどうぞ。

## 出自

keifu は、Muse のチャット地図スキル [chat-map](https://github.com/taisukey/chat-map) のビューアとして生まれ、2026-11-26 に単体コンポーネントとして独立し、その後このリポジトリへ移りました。ノードとエッジで表せるものなら何でも描けます——部品表、サイトの木、家系図。

## ライセンス

MIT
