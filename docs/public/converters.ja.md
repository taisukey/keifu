<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# 変換器の型：データの出入り口の約束

文法は1つ。道具は小さく、それぞれ1つの仕事。データはそのまま渡ります。

変換器は、データが文法へ出入りする口です。CSV の取り込み、
Mermaid への書き出し、セッション記録から作る系譜。一家には
13件を超える変換器があり、書き方は3系統（core の関数／単体
スクリプト／アダプタ群）に分かれています。書き方は揃えません。
揃えるのは守る約束と測り方で、どの変換器も入出力ペアで
測ります。

## 物差しは2つ

- [適合の案内](https://taisukey.github.io/keifu/conformance.ja.html)
  は文法そのものの物差しです。このデータは通る、このデータは
  名前を挙げて断る、を測ります。
- 変換ペアは変換器の物差しです。この入力からはこの文法が
  出る、この文法からはこの出力が出る、を測ります。変換の
  出力は、文法そのものの適合にも通ることが前提です。

ペアフィクスチャは CSV の変換器と一緒に、keifu-tui にあります：
[examples/converter-pairs.json](https://github.com/taisukey/keifu-tui/blob/main/examples/converter-pairs.json)。
keifu-tui のテストの一部として回ります。

## 約束

1. **ペアで測る**：変換器は入出力ペアのフィクスチャを持ちます
   （入力・期待出力・断る場合は期待するエラーの名前）。
   測れない変換は未完成として扱います。
2. **運べない物は名前を挙げて知らせる**：変換で運べない情報は、
   どの項目が・どのノードや辺の物かを名前で知らせます。
   黙って捨てない・黙って直さない・黙って補いません。
3. **往復は文法の等しさで測る**：戻せる変換は「行って戻すと
   文法として等しい」ことをペアで固定します。等しさは
   正規化した文法で比べます。戻せない変換は、その置き場で
   「一方向」と明記します。
4. **エラーは名前付きで断る**：何が・どこで・なぜ断るかを
   言葉にします。汎用の「変換に失敗しました」で終わらせません。
5. **上限と壊れた入力の扱いを明記する**：入力の大きさ・件数の
   上限を決めます。壊れた行・壊れた記録に出会ったら「全体を
   止める」か「名を挙げて飛ばす」か、変換ごとに決めて書きます。
6. **実データは扱わない**：フィクスチャとサンプルは架空データ
   だけです。
7. **欠けを潰さない**：数量の3態（無印＝1、0＝無いと分かって
   いる、missing＝まだ分からない）は変換をまたいでも保ちます。
   運べない形式では、潰す前に名前を挙げて知らせます。
8. **文法の版は勝手に上げない**：出力の `grammar` は現行の1
   です。知らない番号の入力は推測で読まず、名前を挙げて
   断ります（[版の約束](https://taisukey.github.io/keifu/grammar.ja.html)
   に従います）。

## CSV：往復が閉じた入口

keifu-tui の core には両方向があります。

- `parseCsv`：CSV から文法へ。
- `toCsv`：文法から、同じ CSV の列へ戻します。結果は
  `{ csv, dropped }` です。CSV 本文と、列で運べなかった物の
  名前の並び（events、dates、辺の `label` と `type`、`code` と
  `note` 以外の meta のキー、`superseded`）を返します。
  CSV → 文法 → CSV → 文法で文法は変わりません。ペア
  フィクスチャがそれを固定しています。

知っておく形が1つあります。CSV の1行が持てる `day` は1つで、
それはノードと、その行が運ぶ辺の両方に付きます。`toCsv` は
ノード自身の day が残るように行の順序を決め、どの辺も運ば
ない場合は親のない行を足します。

## 一方向のままの物（正直に）

- Mermaid と DOT（keifu-mcp の `to_mermaid`／`to_dot`）は
  書き出しだけです。戻す変換はありません。
- Excel（ohgi の `fromXLSX`）は読みだけです。書き出しは
  ありません。
- 数量の CSV（keifu-tui の `--query qty --format csv`）は
  集計の報告で、文法そのものの書き出しではありません。

## 新しい変換を足す時の順序

1. 入出力ペアのフィクスチャを先に書きます（正常・欠け・
   壊れた入力の最低3種）。
2. 落とす情報・運べない物を先に挙げ、知らせ方を決めます。
3. 一方向か往復かを決め、往復なら等しさの測り方をペアに
   入れます。
4. 上限と、壊れた入力の扱い（止める／飛ばす）を決めます。
5. 実装し、ペアを通し、出力が文法の適合にも通ることを
   確認します。

## 関連

- [keifu 文法 1](https://taisukey.github.io/keifu/grammar.ja.html) — 言葉での仕様
- [適合の案内](https://taisukey.github.io/keifu/conformance.ja.html) — 文法そのものの物差し
- [変換ペアフィクスチャ](https://github.com/taisukey/keifu-tui/blob/main/examples/converter-pairs.json) — keifu-tui にあるペア
- [Converters (English)](https://taisukey.github.io/keifu/converters.html)
