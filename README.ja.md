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

keifu（系譜）：

- ノードとエッジを JSON で渡すと、グラフ／カード／ツリーの3つの見方で描く小さなビューア
- 依存ゼロの JavaScript 1ファイル、ビルド不要
- 日付（`day`）があれば系譜まで描きます：再生できるタイムライン、派生（derive）のエッジ、置き換えられたノードのゴースト表示
- 差分モードは2つの日付を比べます：あいだで変わった部分（追加・差替・廃止・時期不明）だけが光り、それ以外は薄く沈む
- グラフはホイール／ピンチ／右下の＋/−ボタンで拡大縮小でき、背景のドラッグで移動できます
- ツールバーの検索はラベル・id・グループ名への部分一致（大文字小文字を区別しない）で、一致しないものを薄くします
- 深さセレクタで、根から表示する世代数を絞れます（すべて／1〜5）
- レイアウト切替はノードが滑って移り、選択はビューやレイアウトを替えても残ります（グラフでは中央に寄ります）
- 件数の看板（ノード・関係・日数）は全ビューで変わりません
- ダウンロードすら不要の入口もあります：[Playground](https://taisukey.github.io/keifu/playground.ja.html) でデータを整えて「CodePen で開く」を押せば、CDN 版を読み込んだ Pen が自分のセッションに作られます（アカウント不要）

**ライブデモ：[taisukey.github.io/keifu](https://taisukey.github.io/keifu/)** — デモページでは API の全部をボタンから試せます。コードを書かずに触れます。

## インストール

入口は3つ、どれもビルド不要：

- npm：

  ```sh
  npm install @taisukey/keifu
  ```

- `keifu.js` を自分のプロジェクトへコピーして `<script>` で読み込みます。他にインストールするものはありません
- CDN から読み込みます（英語版 README に完全なページの例があります）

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

`mount` はハンドルを返します：

- データと時間軸：`setData`／`setDay`（時間軸をホストから駆動）／`play`・`pause`（再生もホストから）
- 差分：`setDiff(from, to)`／`diffSummary()`／`diffDetail()`（窓は (from, to]。後継なく抜けたノードは抜けた日を `meta.out` に書けます。mount の `diff: [from, to]` で最初の描画から差分にもできる）
- 選択と表示：`select`／`focus`／`filter`／`expand`／`collapse`／`setLayout`／`setTone`／`setTheme`
- 書き出し：`exportSVG()`／`exportDOT()`／`exportMermaid()`／`exportTimeline()`
- テキスト書き出しは3形式とも往復できる（`keifu.toMermaid`／`keifu.toTimeline` が純粋関数版）。入口側も Mermaid の click 文と DOT の URL 属性が `meta.url` を運ぶ
- 正直な制限が1つ：タイムライン記法には独立したイベント文の置き場がないため、往復ではイベントがノードのラベルから再生成され、任意の辺の組やイベントの原文は保持されません（Mermaid と DOT は形をそのまま保ちます）
- TypeScript の型定義（`keifu.d.ts`）も同梱

## テキストとの往復

- `keifu.fromMermaid(text)` — Mermaid フローチャートのよく使う部分（図形、チェーン、`&` の展開、エッジラベル、点線＝派生、サブグラフ＝グループ）を取り込みます
- `keifu.fromDOT(text)` — `exportDOT()` が出す DOT の部分集合を取り込む（往復できる）。対象外の書き方は `null` を返します
- `keifu.fromTimeline(text)` — 1行に1件の `YYYY-MM-DD ラベル` というプレーンテキストの年表記法を取り込む（`#` 見出しが節＝グループ、節の中の連続した行は派生エッジでつながる）。行末に `@id` と URL を付けられ、URL はノードの `meta.url` になる

## テーマ

ビューアの色とフォントは、小さく安定した契約です：

- **テーマ**は `{vars, colors}` というオブジェクトで、`mount` のときに `opts.theme` で渡すか、後から `handle.setTheme(theme)` で適用します。`null` で解除します
- `vars` — 下の表の CSS カスタムプロパティ。ビューアのルートにインラインで当たるため、色調プリセットより強く効きます。キーは先頭の `--` を付けても付けなくても構いません
- `colors` — グループ／種類（kind）のキーで引くノードの色（`opts.colors` と同じキー）

| 変数 | 役割 | 既定値 |
|---|---|---|
| `--kf-bg` | ビューアの背景 | transparent |
| `--kf-fg` | 文字の色 | inherited |
| `--kf-muted` | 二次的な文字 | `#777` |
| `--kf-border` | 枠線と区切り | `#8886` |
| `--kf-edge` | エッジの線 | `#999` |
| `--kf-accent` | 有効なボタンとハイライト | `#151516` |
| `--kf-on-accent` | アクセント色の上の文字 | `#f7f7f8` |
| `--kf-font` | フォント | `ui-monospace, SFMono-Regular, Menlo, monospace` |

- vars の優先順位（強い順）：テーマの vars → 色調プリセット（`std`／`dark`／`mono`）→ ホストのページがマウント先やその祖先に置いた CSS 変数 → 組み込みの既定値
- ノード色の優先順位：`nodeStyle` → テーマの `colors` → `opts.colors` → 組み込みのパレット

出来合いのレシピが2つあります（[ライブデモ](https://taisukey.github.io/keifu/demo.html)のボタンにもつながっています）：

```js
// Blueprint — 紺のボード、淡い線、信号の黄色
viewer.setTheme({
  vars: {"--kf-bg":"#16324f","--kf-fg":"#e8f1f8","--kf-muted":"#9db8cc",
         "--kf-border":"#7fb2d955","--kf-edge":"#7fb2d9",
         "--kf-accent":"#ffd23f","--kf-on-accent":"#16324f"},
  colors: {bom:"#ffd23f"}
});

// Paper — 暖かい紙、墨の文字、朱のアクセント
viewer.setTheme({
  vars: {"--kf-bg":"#f6f1e7","--kf-fg":"#2b2620","--kf-muted":"#8a7f6d",
         "--kf-border":"#8a7f6d66","--kf-edge":"#8a7f6d",
         "--kf-accent":"#c73e1d","--kf-on-accent":"#fff8ec"},
  colors: {bom:"#c73e1d"}
});
```

## ファイル

- `keifu.js` — 本体（UMD、`<script>` タグでそのまま使える）
- `keifu.mjs` — ES モジュール版（`build-esm.mjs` が `keifu.js` から生成）
- `keifu.d.ts` — TypeScript の型定義
- `ACCESSIBILITY.md` — アクセシビリティについて、この部品がやること・やらないこと
- `CHANGELOG.md` — 版ごとの変更
- `RELEASE-CHECKLIST.md` — このプロジェクト自身の最初のリリース周期から蒸留した、リリースの型（日本語）
- `docs/` — taisukey.github.io/keifu で配信されるデモサイト

## 出自

- Muse のチャット地図スキル [chat-map](https://github.com/taisukey/chat-map) のビューアとして生まれました
- 2026-11-26 に単体コンポーネントとして独立し、その後このリポジトリへ移りました
- ノードとエッジで表せるものなら何でも描けます——部品表、サイトの木、家系図

## ライセンス

MIT
