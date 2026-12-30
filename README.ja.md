<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img src="docs/logo-light.svg" alt="keifu logo" width="88">
  </picture>
</p>

# keifu

<p align="center">
  <a href="https://www.npmjs.com/package/@taisukey/keifu"><img src="https://img.shields.io/npm/v/@taisukey/keifu" alt="npm version"></a>
  <a href="https://github.com/taisukey/keifu/blob/main/LICENSE"><img src="https://img.shields.io/github/license/taisukey/keifu" alt="License: MIT"></a> <a href="https://deepwiki.com/taisukey/keifu"><img src="https://devin.ai/assets/askdeepwiki.png" alt="Ask DeepWiki" height="20"></a>
</p>
<p align="center">
  <a href="https://taisukey.github.io/keifu/demo.html"><img src="docs/demo-button.svg" alt="Try the keifu demo in your browser"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <b>日本語</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a>
</p>

> keifu-family：ファウンデーション・レイヤー・stable

keifu（系譜）：

**系図の可視化を、依存ゼロ・単一ファイルで**——部品と改訂の系譜（誰から誰が生まれたか）と、2つの日付のあいだの差分を描きます。

- ノードとエッジを JSON で渡すと、グラフ／カード／ツリー／行列の4つの見方で描く小さなビューア
- JavaScript 1ファイル、gzip 32.3 KiB、ビルド不要——古いブラウザでも動く（iPad 3／iOS 9 で実機確認）
- 日付（`day`）があれば系譜まで描く：再生できるタイムライン、派生（derive）のエッジ、置き換えられたノードのゴースト表示
- 差分モードは2つの日付を比べる：あいだで変わった部分（追加・差替・廃止・時期不明）だけが光り、それ以外は薄く沈む
- グラフはホイール／ピンチ／右下の＋/−ボタンで拡大縮小、背景のドラッグで移動
- ツールバーの検索はラベル・id・グループ名への部分一致（大文字小文字を区別しない）で、一致しないものを薄くする
- 深さセレクタで、根から表示する世代数を絞れる（すべて／1〜5）
- レイアウト切替はノードが滑って移り、選択はビューやレイアウトを替えても残る（グラフでは中央に寄る）
- 件数の看板（ノード・関係・日数）は全ビューで不変
- 行列（Matrix）ビューは同じデータを隣接表で出す——構成の辺は塗り点、派生の辺は輪。置き換えられたノードも印付きで残り、薄く表示されます。行列は4つの見方の1つ、正規ビューです。絵を1マスずつ確かめる時の席です
- ツールバーの再生行（全体表示／再生／スライダー／日付）は `transport: "below"` で絵の下へ移せる。検索・件数・深さの道具は `tools: false` で隠せる（ホスト側に検索がある時など）
- ダウンロードすら不要の入口もある：[Playground](https://taisukey.github.io/keifu/playground.ja.html) でデータを整えて「CodePen で開く」を押せば、CDN 版を読み込んだ Pen が自分のセッションに作られる（アカウント不要）

**ライブデモ：[taisukey.github.io/keifu/demo.html](https://taisukey.github.io/keifu/demo.html)** — デモページでは API の全部をボタンから試せます。コードを書かずに触れます。

- **サンプル — 源流（genryū）：[taisukey.github.io/keifu/sample-genryu.html](https://taisukey.github.io/keifu/sample-genryu.html)** — 影響がどこまで波及し、どこで止まったかを辿る試作の見方。データはすべて架空です。

## 性能

約束ではなく実測です——keifu.js v0.21.1、M1 Mac Mini（Apple M1、8 GB）、Brave 1.101.67（headless）、2026-12-26。合成の系譜データ（分岐ツリー＋横断辺、辺／ノード比 約1.3）、force レイアウト、3ランの中央値：

| ノード | mount（初回描画） | settle（静止まで） | frame（1フレーム） |
| ---: | ---: | ---: | ---: |
| 100 | 8 ms | 4.7 s | 16.6 ms |
| 1,000 | 81 ms | 5.2 s | 18.1 ms |
| 2,500 | 466 ms | 14.7 s | 51.9 ms |
| 5,000 | 1.8 s | 35.3 s | 124.3 ms |

- 1,000 ノードまでは滑らかです。目安として、force のグラフ view は約2,500ノードまで——それを超える規模は Canvas 描画を検討する引き金です
- 計測方法、もう1つの環境の表、全ての形とレイアウト、生データまで含む全記録：[性能](https://taisukey.github.io/keifu/performance.html)

## インストール

入口は3つ、どれもビルド不要：

- npm：

  ```sh
  npm install @taisukey/keifu
  ```

- `keifu.js` を自分のプロジェクトへコピーして `<script>` で読み込む。他にインストールするものはない
- CDN から読み込む（英語版 README に完全なページの例あり）：

  ```html
  <script src="https://cdn.jsdelivr.net/npm/@taisukey/keifu@0.21/keifu.js"></script>
  ```

**コーディングエージェント向け:** スキルを同梱しています。`npx skills add taisukey/keifu`
で、nodes/edges の文法、やらない事、よくある誤用をエージェントへ教えられます。
エージェント向けの要約は [llms.txt](https://taisukey.github.io/keifu/llms.txt) と [llms-full.txt](https://taisukey.github.io/keifu/llms-full.txt) にあります。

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
- 入口の報告：`issues()`——取り込み時に落とした入力（数値として読めない qty／day、宛先のない edge、使える id のない・重複した node、本文のない event、オブジェクトでない項目）を、黙って消さずに返す。id は文字列として読むので、数値の id とその文字列形は同じノードを指す
- 差分：`setDiff(from, to)`／`diffSummary()`／`diffDetail()`（窓は (from, to]。後継なく抜けたノードは抜けた日を `meta.out` に書ける。mount の `diff: [from, to]` で最初の描画から差分にもできる）
- 選択と表示：`select`／`focus`／`filter`／`expand`／`collapse`／`setLayout`／`setTone`／`setTheme`
- 書き出し：`exportSVG()`／`exportDOT()`／`exportMermaid()`／`exportTimeline()`
- テキスト書き出しは3形式とも往復できる（`keifu.toMermaid`／`keifu.toTimeline` が純粋関数版）。入口側も Mermaid の click 文と DOT の URL 属性が `meta.url` を運ぶ
- 正直な制限が1つ：タイムライン記法には独立したイベント文の置き場がないため、往復ではイベントがノードのラベルから再生成され、任意の辺の組やイベントの原文は保持されない（Mermaid と DOT は形をそのまま保つ）
- TypeScript の型定義（`keifu.d.ts`）も同梱

## テキストとの往復

- `keifu.fromMermaid(text)` — Mermaid フローチャートのよく使う部分（図形、チェーン、`&` の展開、エッジラベル、点線＝派生、サブグラフ＝グループ）を取り込む。対象外の文や、同じ id に2つのラベルがある場合は、部分的に読まず `null` を返す（`classDef` や `style` のような見た目の文は、置き場がないため読み飛ばす）
- `keifu.fromDOT(text)` — `exportDOT()` が出す DOT の部分集合を取り込む（往復できる）。対象外の書き方は `null` を返す
- `keifu.fromTimeline(text)` — 1行に1件の `YYYY-MM-DD ラベル` というプレーンテキストの年表記法を取り込む（`#` 見出しが節＝グループ、節の中の連続した行は派生エッジでつながる）。行末に `@id` と URL を付けられ、URL はノードの `meta.url` になる

- `keifu.registerView({id, label, when, render})` で、外からビューを足せる。同梱の例は別ファイル `keifu-sankey.js`——数量のあるデータ向けの Sankey ビューで、想定した数量や畳んだ旧版は絵の下の注記行に必ず出す。Sankey は意図して正規ビューではなく、任意の追加ファイルです。同じ型の追加ファイルに `keifu-diff.js` があります。`keifu.js` の後に読み込み、`keifuDiff.merge(before, after)` で2つのデータを統合すると Diff ビューが登録され、追加・削除・変更されたノードと辺を1つの木で描きます。色は符号としてだけ使い、件数は注記行に出します。判定規則は keifu-tui の `--diff` と keifu-mcp の `diff` 道具と同じです。答えるのは「どれだけ、どこへ流れるか」だけで、数量の無いデータには要らないため、本体ファイルには入れていません同じ型の追加ファイルに `keifu-flow.js` もあります。`keifu.js` の後に読み込むと Flow ビューが登録され、辺の qty そのものを帯の太さとして列の間に描きます（Sankey の伝播計算が効かない、量がすでに辺に乗っているデータ向け）。`missing` の辺は縞の帯＋「?」で描き、合計には数えません

## テーマ

- 色とフォントは `--kf-*` の CSS 変数による小さな契約で、`setTheme({vars, colors})` で差し替えられる
- 色調プリセットは `std`／`dark`／`mono` の3種
- 詳しくは英語版 README の Theming の節をどうぞ

## 入れないもの

小さく、領分を守るために、次は入れません：

- **完成品は作らない**：帳票・発注・文書そのものは生成しない。ライブラリの仕事は「渡す」まで——見方、差分、書き出しを、あなたの道具が受け取れる形で出す。
- **フレームワークの皮は中核に混ぜない**：素の JavaScript 1ファイル。React／Vue 等の皮は、作るとしても中核の外に置く。
- **データの取得・サーバ・トラッキングはしない**：データは渡すもの。どこかへ送信することはない。
- **データを黙って落とさない**：使えない入力は `issues()` で報告する。静かに捨てたり書き換えたりしない。
- **データの意味に関わる設定は、既存の何かを消す提案とセットでなければ増やさない**：設定の数は看板の一部。置き場の都合だけの設定（transport／tools）はデータの設定ではないので、数に入れない。
- **中核で編集はしない**：keifu は読んで決める道具。作る側はテキストに置く（Playground が編集するのは図でなくテキスト）。専用エディタは検討の末、意図して棚上げした。
- **題材専用の図は入れない**：家系図・学派の系譜・部品の改訂はレシピ（データ＋凡例＋注記の文書）で表す。本体が育つのは「どの題材にも効く・小さい・依存ゼロ」の門を通った時だけ。
- **ビューとレイアウトは上限を超えて増やさない**（ビュー4・レイアウト6）。増やす時は既存のどれかを外す。
- **関係の語彙は文法に入れない**：edge の種別は自由な文字列のまま。婚姻・養子・師弟などの約束事はレシピに置く。
- **3D は keifu.js に入れない**：空間で見るのは keifu-3d の役割。

## 出自

- Muse のチャット地図スキル [chatmap](https://github.com/taisukey/chatmap) のビューアとして生まれた
- 2026-11-26 に単体コンポーネントとして独立し、その後このリポジトリへ移った
- ノードとエッジで表せるものなら何でも描ける——部品表、サイトの木、家系図

## 一家

文法は1つ、役割ごとにレンダラーを分けます。

- keifu — ブラウザの 2D、読むため（この repo）
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D、眺めるため
- [keifu-tui](https://github.com/taisukey/keifu-tui) — ターミナル、シェルから確認するため
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — MCP、エージェントが系譜へ質問するため
- [keifu-quicklook](https://github.com/taisukey/keifu-quicklook) — Finder の Quick Look、ひと目で見るため
- [ohgi](https://github.com/taisukey/ohgi) — 同じ木のサンバースト／icicle 表示
- [holon](https://github.com/taisukey/holon) — どの部分も全体になれる木の探索
- [chatmap](https://github.com/taisukey/chatmap) — チャットのスレッドを地図にするスキル
- 文法そのもの：[keifu 文法 1](https://taisukey.github.io/keifu/grammar.ja.html) — 言葉での仕様。JSON Schema と適合の案内もここから辿れます。
- 変換器：[変換器の型](https://taisukey.github.io/keifu/converters.ja.html) — データの出入り口の約束と、変換器を測るペアフィクスチャ。


## 開発

デモ頁には [e2e](https://github.com/e2e-inc/e2e) による E2E 回帰門番が
付いています（開発専用で、ライブラリ本体は依存ゼロのままです）。
決定的テストは `tests/e2e/demo.e2e.ts`、自然文ステップ1本は
`tests/e2e/agent.e2e.ts` にあり、その記録が `.e2e/cache/` に入っている
ため、CI ではモデル鍵なしで再生されます。

```sh
npm ci
npx e2e-web install chromium   # 初回のみ
npm run test:e2e               # e2e run --strict-cache
```

デモ頁を変えて記録を取り直すときは、モデル鍵を環境変数に入れて1回
実行し、更新された `.e2e/cache/` をコミットします。

```sh
DEEPSEEK_API_KEY=... npx e2e run tests/e2e/agent.e2e.ts
```

## ライセンス

MIT

保守は [Studio Tico](https://studiotico.com/) が行っています。
