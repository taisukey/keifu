<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# keifu 文法 1

文法は1つ。道具は小さく、それぞれ1つの仕事。データはそのまま渡ります。

このページは、データの意味についての一家の正本です。機械が読める
構造は
[文法1の JSON Schema](https://taisukey.github.io/keifu/schema/keifu-grammar-1.schema.json)
にあり、このページは同じ文法を言葉で述べたものです。

## 形

```json
{
  "grammar": 1,
  "nodes": [ { "id": "eng", "label": "エンジン" },
             { "id": "carb", "label": "キャブレター" } ],
  "edges": [ { "from": "eng", "to": "carb", "qty": 1 } ],
  "events": [ { "day": 0, "text": "設計開始" } ],
  "dates": [ "2026-01-01" ]
}
```

- `grammar` — 版です。省略された場合は 1 を意味します（版付けが
  始まる前に書かれたファイルはすべてこれです）。それ以外の値は
  名前付きで断られます。
- `nodes` と `edges` は必須です。`events` と `dates` は任意です。
- 道具が使わない項目は、落とさず運びます。データは道具の間を
  そのまま渡ります。

## ノード

- `id` — 空でない文字列。ファイルの中で一意です。
- `label` — 文字列です。必ず書いてください。名前の無いノードは
  描けても読めません。
- 任意の項目：`kind`、`group`（文字列）、`day`（数）、
  `superseded`（真偽値。ゴーストとして描かれます）、`meta`
  （オブジェクト。`code`、`role`、`note` はあれば文字列で、
  それ以外のキーはそのまま通ります）。

## 辺

- `from` が親、`to` が子です。どちらも同じファイルのノードを
  指します。
- 1つのノードが複数の親を持てます。形は木だけではなく
  DAG（有向非循環グラフ）です。共有される部品は1度だけ書き、
  それぞれの親から辿れます。
- 同じ辺が2度現れてもよいです。両方とも残り、両方とも数えます。
- 任意の項目：`qty`、`missing`、`label`、`type`（後ろ2つは
  文字列。`"derive"` は keifu で破線に描かれます）、`day`。

## 数量：3つの異なる言明

- `qty` も `missing` も無い — 数量は **1** です。
- `qty: 0` — **無いと分かっている**、です。
- `missing` — **まだ分かっていない**、理由つきです。次の3語の
  うち1つです。

  | 言葉 | 意味 |
  |---|---|
  | `unweighed` | まだ量っていない |
  | `unpriced` | まだ見積もっていない |
  | `unknown` | 理由も含めて不明 |

- `qty` と `missing` の両書きは、名前付きで断られます。数量が
  分かったら `missing` を消し、分からなくなったら数量を
  消してください。
- 3語以外の綴りは、名前付きで断られます。新しい理由はまず
  `unknown` に置き、語彙を増やすかは一家の裁定に回します。
- `missing` は辺の言葉で、ノードの言葉ではありません。ノードに
  `missing` を付けると、辺への案内つきで名前付きで断られます。
- `qty` は有限の数で、負にはなりません。
- 合計は、黙って補完されません。集計は分かっている分だけを
  数え、答えはその旨を数の隣に書きます。keifu-tui は欠けた辺を
  通って届いた行に印を付け、根の下の欠けた辺の数を数えます。

欠けているものが数量ではなく葉の *値* の場合は、同じ3語が
それを運びます。そちらは ohgi の席で、手引きは下にリンクして
あります。語彙は1つで、欠けが住む場所は、道具が何を構成するか
で変わります。

## 日、dates、events

- `day` は数です。データ自身の時間軸の位置で、それ自体は
  暦の日付ではありません。
- `dates` は暦の日の名前です。`dates[day]` が、その日の
  ラベルです。
- `events` — `{ day, text, node? }` の形です。その日に何が
  起きたか。任意でノードに結び付けられます。

## 検証が断るもの

JSON Schema は構造の規則を述べます。次の意味の検査は各道具の
検証の仕事で、Schema には入っていません。

- ノード id の重複
- `from` や `to` がどのノードも指さない辺（宙ぶらりんの辺）
- 循環

問題の知らせ方は、道具ごとに席が違います。

- keifu-tui と keifu-mcp は、読み込みの時点で名前付きで
  断ります。黙って直すことはしません。
- keifu（ビューア）は問題を `issues()` に記録し、描ける分は
  描き続けます。記録されるのは、grammar の値、id の重複、
  宙ぶらりんの辺、循環、おかしい数量、数量が欠けた辺です。
- ohgi は `fromEdges` / `fromKeifu` の `missing` を名前付きで
  断ります。ohgi の欠けは葉の値に住むからです。holon は
  `fromKeifu` の数量が欠けた辺を名前付きで断ります。そちらでは
  まだ構成していません。

## 版の約束

- 文法の番号が上がるのは、今あるデータの読みが変わる時
  （破壊的変更）だけです。古いデータの読みが変わらない
  追加では上げません。
- 追加とは、新しい任意の項目です。読み手は使わない項目を
  無視して読み続けます。これは一家で実測済みです。keifu、
  keifu-tui、ohgi、holon のいずれも、文書・ノード・辺・
  `meta`・events への未知の項目を受け入れます。JSON Schema
  も追加の項目を開けてあります。
- 知らない番号に出会った読み手は、名前を挙げて断ります。
  推測で読む事はしません。
- 文法1のデータは、将来の道具でも読み続けられます。
  文法2が出る時は、変換の道具を一緒に出します。

## 約束

- 同じ `{ nodes, edges }` のデータが、一家の道具の間をそのまま
  渡ります。keifu が描き、ohgi が量り、holon が潜って調べ、
  keifu-tui がターミナルで確かめ、keifu-mcp が質問に答えます。
- 運べないものがある道具は、それを名前で言います。断るか、
  問題として記録するかです。黙って落としたり、直したり、
  補完したりはしません。

## 関連

- [文法1の JSON Schema](https://taisukey.github.io/keifu/schema/keifu-grammar-1.schema.json) — 構造。機械が読める形
- [適合フィクスチャ](https://github.com/taisukey/keifu-tui/blob/main/examples/conformance.json) — 受け入れる／断るのケース一式。各道具はこれで確かめられます
- [適合の案内](https://taisukey.github.io/keifu/conformance.ja.html) — 自分の実装にフィクスチャを当てる手順
- [Missing quantities（keifu-tui）](https://github.com/taisukey/keifu-tui/blob/main/docs/missing.md) — 欠けた辺がある時、ターミナルがどう答えるか
- [欠けの文法（ohgi）](https://github.com/taisukey/ohgi/blob/main/docs/missing.md) — 同じ言葉を葉の値で使う手引き
- [keifu grammar 1 (English)](https://taisukey.github.io/keifu/grammar.html)
