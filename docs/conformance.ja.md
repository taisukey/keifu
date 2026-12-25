<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# 適合: 自分の実装を文法1に当てる

keifu 一家の外の実装者向けの案内です。フィクスチャは、
小さな入力と、それぞれの答えを固定した一式です。自分の
実装に当てて、答えを比べます。

## フィクスチャの在りか

- 正本:
  [keifu-tui の `examples/conformance.json`](https://github.com/taisukey/keifu-tui/blob/main/examples/conformance.json)
- 同じファイルが、keifu・ohgi・holon の各 repo の `tests/`
  にも写しが置かれます。写しは正本とバイト単位で一致する
  ことが条件で、各 repo の適合テストが SHA-256 ハッシュで
  確かめます。
- この約束はフィクスチャ自身の `note` 欄にも書かれて
  います。写し同士が食い違ったら、正本が勝ちます。

## ケースの読み方

`cases` の各要素には次が入ります。

- `name` — ケースの名前。例：`ok-qty-zero`、`reject-cycle`
- `data` — 入力。文法のデータそのもの
- `expect` — `accept`（受け入れる）か `reject`（断る）
- `appliesTo` — 任意。ある場合は、名前が挙がった種類の
  道具にだけ適用されます。自分の道具が含まれないケースは
  読み飛ばします。例：`ok-missing-qty` は数量を組み立てる
  `keifu-tui` と `keifu-mcp` 向けで、数量を組み立てない
  閲覧道具は読み飛ばします。

ケースは全12件で、`accept` が5件、`reject` が7件です。

ファイルには `unchanged` ブロックも入ります。`ok-sample`
で、ルート `proj` の下の部品 `clip` の合計数量は4、辺は
8本、という答えです。「データはそのまま渡ります」の
確かめ方で、数量を組み立てる実装からは同じ数字が
出なければなりません。

## Schema が判定できる範囲と、できない範囲

[文法1の JSON Schema](https://taisukey.github.io/keifu/schema/keifu-grammar-1.schema.json)
が見るのは構造だけです。`reject` 7件の切り分けは次の
とおりです。

- Schema が断る4件：`reject-grammar-2`（文法の版が1で
  ない）、`reject-qty-negative`（数量が負）、
  `reject-qty-and-missing`（1本の辺に両方書いた）、
  `reject-missing-spelling`（`unweighed` / `unpriced` /
  `unknown` 以外の言葉）
- 実装側が意味で断る3件：`reject-duplicate-id`（id の
  重複）、`reject-dangling`（無いノードを指す辺）、
  `reject-cycle`（循環）

数量の答え合わせも実装側の仕事です。上の `unchanged`
ブロックと、`missing` の辺を1でも0でもなく「まだ
分からない」として数える扱いは、[文法1の仕様](https://taisukey.github.io/keifu/grammar.ja.html)
にあります。

## 自分の実装での回し方

言語に依らない手順です。

1. 正本のフィクスチャを取る。手元に写しを置く場合は
   ハッシュを確かめる
2. ケースごとに、`appliesTo` があって自分の道具の種類が
   含まれなければ、読み飛ばす
3. `data` を自分の読み込み・検証に渡す
4. 答えを比べる。`accept` は読み込めること、`reject` は
   名前付きで断ること（黙って直すのは不可）
5. 数量を組み立てる道具は、`unchanged` の数字も確かめる
6. 通過と失敗をケース名ごとに数え、失敗がどの規則で
   起きたか分かるようにする

短く疑似コードで書くと、こうなります。

```
for case in fixture.cases:
    if case.appliesTo and myKind not in case.appliesTo: skip
    result = load(case.data)        # 成功、または名前付きの拒否
    check (result is ok) == (case.expect == "accept")
```

一家自身のテストは小さく、依存もありません。実例として
読めます。

- [keifu `tests/test-conformance.js`](https://github.com/taisukey/keifu/blob/main/tests/test-conformance.js) — 閲覧道具での受け入れ／拒否
- [keifu `tests/test-schema.js`](https://github.com/taisukey/keifu/blob/main/tests/test-schema.js) — 上の Schema の切り分け
- keifu-tui `tests/keifu-tui.test.mjs` — core の検証で
  同じケースを当てる

## 適合を名乗る時の目安

- 適用されるケースが全部通ること。`accept` は全部
  読み込め、`reject` は全部名前付きで断り、数量を
  組み立てる場合は `unchanged` の数字も一致すること
- どのフィクスチャ（正本）で確かめたか、自分の道具に
  適用されたのが何件かを添えること。`appliesTo` で
  読み飛ばしたケースは失敗ではなく、読み飛ばしたと
  書きます

## 関連

- [keifu 文法 1](https://taisukey.github.io/keifu/grammar.ja.html) — 言葉での仕様
- [文法1の JSON Schema](https://taisukey.github.io/keifu/schema/keifu-grammar-1.schema.json) — 構造。機械が読める形
- [Conformance guide (English)](https://taisukey.github.io/keifu/conformance.html)
- [変換器の型](https://taisukey.github.io/keifu/converters.ja.html) — データの出入り口の約束と、変換器を測るペアフィクスチャ
