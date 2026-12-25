---
title: "keifu — テキストで編集する"
---

<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# テキストでkeifuを編集する

3つの記法を入れると、JSONひとつが出てきます。あなたがテキストを書き、keifuが描く — 読めないテキストは推測せずに拒否します。


## ワークフロー

- [エディタ](https://taisukey.github.io/keifu/edit.ja.html)で書く — サンプルから始めて、1行ずつ変えていく。

- 入力するたびにグラフが描き直されます。拒否されたときは、最後にうまく描けた状態が残ります。

- エクスポート: ページ用のJSON、Graphviz用のDOT、または共有リンク（データは #d= フラグメントに載ります）。

## Mermaid — 構造

```text
flowchart TD
  A[Start] --> B[Middle]
  B --> C[End]
  B -.-> D[A note]
```

- ヘッダーは flowchart か graph。 [label] がノードのテキストで、-.-> は派生エッジ。

- [label] は省略できます——id だけ（`A` のように）書けば、id そのものがテキストになります。

- subgraph はそのメンバーをグループにまとめます。

- リンク付きの click 文（`click A href "https://…"`）はノードの meta.url になります。その他のスタイル指定（classDef、linkStyle）はエラーではなくスキップされます。

## DOT — Graphvizファイル

```text
digraph keifu {
  "a" [label="Start"];
  "b" [label="End"];
  "a" -> "b";
}
```

- digraph のみ。クラスターはグループになり、style="bold" はルートを示し、×N のエッジラベルは qty になります。

- ノードの URL="…"（または href="…"）属性は meta.url になります。

- 拒否されるもの: 無向グラフ、HTML風ラベル、ポート（a:b）。

- 往復可能: keifu 自身の exportDOT() の出力はそのまま読み直せます。

## タイムライン記法 — 履歴

```text
# my project
2026-01-05 first prototype @proto
2026-02-14 first test run
2026-03-30 shipped @v1
```

- 1行に1件: YYYY-MM-DD、空白、ラベル。実在する暦の日付のみ。

- \# 見出しがセクションを開き、セクション内の項目は派生エッジでつながります。

- 末尾の @id がノードidを固定します。なければidは自動で割り当てられます。

- 行末にリンクを付けられます（`2026-03-30 shipped @v1 https://example.com`）。ノードの meta.url として運ばれます。

## どれを使うか

履歴 → タイムライン記法。構造 → Mermaid。既存の .dot ファイル → DOT。どれも同じデータを生み出します。

## 組み込む

```text
<div id="here"></div>
<script src="keifu.js"></script>
<script>keifu.mount(document.getElementById("here"), DATA, {});</script>
```

ファイル1枚、ビルド不要。[コンポーネントのレシピ](./recipes/component.ja.html)ではボタンからすべてのハンドルメソッドを操作できます。

## 拒否されるとき

- Mermaid — flowchart ヘッダーがない、[ 括弧が閉じていない。

- DOT — digraph でない、HTML風ラベル、ポート、} の欠落。

- タイムライン — 不正な日付、日付のない行、同じ @id の重複。
