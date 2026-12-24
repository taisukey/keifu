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
  <a href="README.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-TW.md"><b>繁體中文</b></a>
</p>

<p align="center">
  面向代理的摘要：<a href="https://taisukey.github.io/keifu/llms.txt">llms.txt</a> · <a href="https://taisukey.github.io/keifu/llms-full.txt">llms-full.txt</a>
</p>

keifu（日語「系譜」，意為「譜系」）：

**譜系視覺化，零依賴，單一檔案** —— keifu 繪製零件和修訂版的家族樹：誰來自誰，以及兩個日期之間發生了什麼變化。

- 一個用於網狀結構資料的小型檢視器 —— 將節點和邊以 JSON 傳入，即可獲得四種檢視：圖、卡片、樹、矩陣
- 單個 JavaScript 檔案，gzip 後 28.6 KiB，無需建置 —— 也可在舊瀏覽器中執行（已在 iPad 3、iOS 9 上驗證）
- 資料帶有日期時，即可繪出譜系：時間軸播放、衍生邊、被取代的節點以幽靈節點顯示
- 差異模式比較兩個日期：只有期間發生變化的部分會亮起 —— 新增、被替換、消失，以及離開日期不明 —— 其餘則退後淡化
- 圖導覽：滾輪、雙指捏合或 + / − 按鈕縮放；拖曳背景平移
- 工具列搜尋會將不符合項目變暗 —— 對標籤、ID 和群組名稱進行不區分大小寫的子字串比對
- 深度選擇器限制顯示的代數：全部，或從根節點向下 1–5 代
- 版面配置切換時平滑過渡到位，而非直接跳變；在檢視和版面配置切換期間，選取項目保持標記（且在圖中置中）
- 工具列中的計數列 —— 節點 · 邊 · 日期 —— 在每個檢視中保持不變
- 矩陣檢視將相同資料輸出為鄰接矩陣表格 —— 實心圓點表示組成邊，圓環表示衍生 —— 便於精確讀取；被取代的節點保留，帶標記並變暗
- 工具列的播放控制列（符合畫面 / 播放 / 滑桿 / 日期）可以透過 `transport: "below"` 移到畫面下方，如果宿主頁面內建搜尋和計數功能，可用 `tools: false` 隱藏工具列中的對應工具

**線上示範：[taisukey.github.io/keifu](https://taisukey.github.io/keifu/)** —— 示範頁面透過按鈕驅動整個 API，因此無需撰寫程式即可試用所有功能。

## 安裝

三種方式，均無需建置：

- npm：

  ```sh
  npm install @taisukey/keifu
  ```

- 將 `keifu.js` 複製到專案中，並用 script 標籤載入——無需安裝其他任何東西
- 從 CDN 載入：

  ```html
  <script src="https://cdn.jsdelivr.net/npm/@taisukey/keifu@0.21/keifu.js"></script>
  <div id="app"></div>
  <script>
    keifu.mount(document.getElementById("app"), {
      nodes: [{ id: "a", label: "Parent" }, { id: "b", label: "Child" }],
      edges: [{ from: "a", to: "b", type: "derive" }]
    });
  </script>
  ```

這就是一個完整頁面：一個 script 標籤，一次 mount 呼叫。

- 完全無需下載：開啟 [Playground](https://taisukey.github.io/keifu/playground.html)，整理你的資料，然後點選 **open in CodePen**——會在你自己的工作階段中建立一個 Pen，並載入 CDN 建置，無需帳號

## 用法

```js
import { mount } from "@taisukey/keifu";        // or: const h = keifu.mount(...) with the UMD file

const h = mount(document.getElementById("app"), {
  nodes: [
    { id: "asm", label: "Assembly", kind: "assembly", day: 0 },
    { id: "prt", label: "Part",     kind: "part",     day: 1 }
  ],
  edges: [ { from: "asm", to: "prt", qty: 2, day: 1 } ],
  dates: ["2026-01-01", "2026-01-02"]
}, {});

h.setLayout("hierarchy");   // "force" | "hierarchy" | "timeline"
h.focus("prt");
```

mount 回傳一個物件：

- `setData` — 保留仍存在的節點的位置
- `setDay(day)` — 從宿主驅動時間軸；值會吸附到不晚於它的最近一天，`null` 表示最新一天
- `play()` / `pause()` — 與工具列按鈕相同的回放，由宿主驅動
- `setDiff(from, to)` / `diffSummary()` / `diffDetail()` — 醒目標示區間 (from, to] 內發生的變化；沒有後繼而離開的節點可以在 `meta.out` 中攜帶日期，掛載選項 `diff: [from, to]` 會在首次繪製時套用差異
- `select`、`focus`、`highlight`、`filter`、`expand`、`collapse`、`fit`
- `keifu.registerView({id, label, when, render})` — 從核心外部註冊額外檢視；如果檢視的 `when(data)` 回傳字串而不是 `true`，其按鈕仍可見但被停用，並以該字串作為原因
- `setLayout`、`setTone`（`std` / `dark` / `mono`）、`setTheme`
- 匯出：`exportSVG()`、`exportDOT()`、`exportMermaid()`、`exportTimeline()` —— 以 DOT、Mermaid 或時間軸文字匯出完整資料集；當資料集無法用該表示法表達時，時間軸匯出會回傳 `null`

同樣支援文字輸入：

- `keifu.fromMermaid(text)` —— Mermaid 流程圖語法的常用子集：形狀、鏈、`&` 扇出、邊標籤、作為衍生邊的點線連結、作為群組的子圖、將 `click` 陳述式作為 `meta.url` 中的節點連結
- `keifu.fromDOT(text)` —— `exportDOT()` 所輸出的 DOT 子集，因此 DOT 可以往返轉換：叢集作為群組，`×N` 標籤作為數量，虛線邊作為衍生邊，粗體節點作為根節點，`URL` 屬性作為節點連結。無向圖、類 HTML 標籤和連接埠指定語法不在該子集內，會回傳 `null`
- `keifu.fromTimeline(text)` —— 一種純文字時間軸表示法，每行一個 `YYYY-MM-DD label` 項目：`#` 標題作為分節群組，同一節中的連續項目作為衍生邊串聯。項目末尾可以加 `@id` 固定節點 id，也可以加 URL（兩者並存時 URL 在後），該 URL 會作為 `meta.url` 攜帶。無效的日曆日期、無法辨識的行和重複 id 會回傳 `null`
- `keifu.toMermaid(nodes, edges)` 和 `keifu.toTimeline(nodes, dates)` —— 它們是該物件的 `exportMermaid()` / `exportTimeline()` 的純函式對應版本，因此文字可以在三種格式間往返轉換
- 一個誠實的侷限：時間軸表示法沒有容納獨立事件文字的位置，因此透過它往返轉換時會根據節點標籤重新產生事件 —— 任意邊集和原始事件措辭不會被保留（Mermaid 和 DOT 會完整保留圖的結構）

選項：

- `transport` —— `"bar"`（預設）會將所有控制項保留在頂端列；`"below"` 會將播放控制項移到舞台下方，並將該欄分成若干高度固定的單行工具列
- `tools` —— `false` 會隱藏工具列的搜尋框、命中計數、計數列和深度選擇器
- 回呼：`onSelect`、`onHover`、`onDragEnd`、`onViewChange`、`onDayChange`
- 渲染鉤子：`renderNode`（由圖使用，並作為縮圖由卡片檢視使用）和 `renderDetail`
- `renderDetail` 可以回傳一個 Element（建議）或字串；字串會作為 HTML 插入，因此在包含任何不可信值之前請先進行跳脫
- `nodeStyle` —— 依屬性設定的字典；宿主提供的字串和顏色
- 版面配置顯示名稱以用途為導向 —— 預設的 `layoutForce` / `layoutHierarchy` / `layoutTimeline` 字串為 Spread / Hierarchy / Time —— 而 API 仍沿用 `force` / `hierarchy` / `timeline` 名稱
- 包含 TypeScript 定義（`keifu.d.ts`）

## 主題

檢視器的顏色和字型構成一個小而穩定的約定：

- **主題**是一個物件 `{vars, colors}`，在掛載時作為 `opts.theme` 傳入，或稍後透過 `handle.setTheme(theme)` 套用；`null` 清除主題
- `vars` — 下表中的 CSS 自訂屬性，以行內方式套用於檢視器根元素，因此其優先順序高於色調預設組合；鍵名可以帶或不帶前導 `--`
- `colors` — 按群組/種類鍵設定的節點顏色（與 `opts.colors` 的鍵相同）

| 變數 | 用途 | 預設值 |
|---|---|---|
| `--kf-bg` | 檢視器背景 | 透明 |
| `--kf-fg` | 文字顏色 | 繼承 |
| `--kf-muted` | 次要文字 | `#777` |
| `--kf-border` | 邊框和分隔線 | `#8886` |
| `--kf-edge` | 邊線 | `#999` |
| `--kf-accent` | 作用中的按鈕和醒目標示 | `#151516` |
| `--kf-on-accent` | 強調色上的文字 | `#f7f7f8` |
| `--kf-font` | 字型家族 | `ui-monospace, SFMono-Regular, Menlo, monospace` |

- 變數的優先順序，從高到低：主題變數 → 色調預設組合（`std` / `dark` / `mono`）→ 宿主頁面在掛載元素或其祖先元素上設定的 CSS 變數 → 內建預設值
- 節點顏色的優先順序：`nodeStyle` → 主題 `colors` → `opts.colors` → 內建調色盤

兩個現成配方（也已接入[線上示範](https://taisukey.github.io/keifu/demo.html)中的按鈕）：

```js
// Blueprint — navy board, pale lines, signal yellow
viewer.setTheme({
  vars: {"--kf-bg":"#16324f","--kf-fg":"#e8f1f8","--kf-muted":"#9db8cc",
         "--kf-border":"#7fb2d955","--kf-edge":"#7fb2d9",
         "--kf-accent":"#ffd23f","--kf-on-accent":"#16324f"},
  colors: {bom:"#ffd23f"}
});

// Paper — warm stock, ink text, vermilion accent
viewer.setTheme({
  vars: {"--kf-bg":"#f6f1e7","--kf-fg":"#2b2620","--kf-muted":"#8a7f6d",
         "--kf-border":"#8a7f6d66","--kf-edge":"#8a7f6d",
         "--kf-accent":"#c73e1d","--kf-on-accent":"#fff8ec"},
  colors: {bom:"#c73e1d"}
});
```

## 檔案

- `keifu.js` —— 元件（UMD，可透過普通 script 標籤使用；gzip 後 28.6 KiB，零依賴）
- `keifu.mjs` —— ES 模組建置（由 `build-esm.mjs` 從 `keifu.js` 產生）
- `keifu-sankey.js` —— 選用附加檔案：在 `keifu.js` 之後載入，它會為帶數量的資料註冊一個桑基圖檢視（流量的畫法遵循 `docs/recipes/sankey.html` 中的配方；其假設或摺疊的內容會報告在圖下方的註釋行中）
- `keifu.d.ts` —— TypeScript 定義
- `ACCESSIBILITY.md` —— 該元件在無障礙方面做了什麼、沒做什麼
- `CHANGELOG.md` —— 每個版本中的變更
- `RELEASE-CHECKLIST.md` —— 從本專案自身首個發布週期中提煉的發布模式（日語）
- `docs/` —— 在 taisukey.github.io/keifu 上提供的展示網站

## 不做的功能

為了保持小巧和專注，以下內容不會被加入：

- **不產生最終交付物。** 不會產生報告、訂單或文件。函式庫的職責止於交付：檢視、差異和匯出，由你自己的工具繼續處理。
- **核心中不包含框架封裝。** keifu 就是一個純 JavaScript 檔案。React/Vue 等皮膚（如果有）位於核心之外。
- **不取得資料、沒有伺服器、不進行追蹤。** 你傳入資料；任何內容都不會被傳送到任何地方。
- **不會靜默遺失資料。** 函式庫無法使用的輸入會透過 `issues()` 回報，絕不會被悄悄丟棄或重寫。
- **不移除現有選項，就不新增選項。** 選項數量是招牌的一部分。
- **核心中不提供編輯功能。** keifu 用於閱讀和決策；創作在文字中進行（Playground 編輯文字，而不是圖）。曾考慮過單獨的編輯器，並刻意擱置了。
- **不提供特定領域的圖表。** 家譜、學派譜系和零件修訂版都是配方——由資料、圖例和註解組成的文件——而不是函式庫功能。核心功能的擴充只有一個門檻：對所有領域都有用、小巧、零依賴。
- **不會超出上限新增檢視或版面配置**（4 種檢視、6 種版面配置），除非相應移除一個。
- **語法中沒有關係詞彙。** 邊類型保持自由形式；婚姻、收養或師生等慣例存在於配方中。
- **keifu.js 中沒有 3D。** 空間檢視是 keifu-3d 的職責。

## 它從何而來

- 最初是 [chatmap](https://github.com/taisukey/chatmap)（一種將聊天討論串繪製成圖的 Muse 技能）底層的檢視器
- 於 2026-11-26 提取為獨立元件，後來移入此獨立儲存庫
- 繪製任何帶有節點和邊的物件——物料清單（BOM）、網站樹、家譜——chatmap 從此處繼續使用它

## 家族

一種語法，為每種角色提供一個渲染器：

- keifu — 瀏覽器中的 2D，用於閱讀（本儲存庫）
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D，用於觀看
- [keifu-tui](https://github.com/taisukey/keifu-tui) — 終端機，用於從 shell 檢查
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — MCP，讓 AI 代理向系譜提問
- [keifu-balloon](https://github.com/taisukey/keifu-balloon) — 表達層，用於回放
- [keifu-quicklook](https://github.com/taisukey/keifu-quicklook) — Finder 中的 Quick Look，用於一覽
- [ohgi](https://github.com/taisukey/ohgi) — 相同樹的旭日圖 / 冰柱圖檢視
- [holon](https://github.com/taisukey/holon) — 樹探索，其中每個局部都可以成為整體
- [chatmap](https://github.com/taisukey/chatmap) — 將聊天討論串繪製成地圖的技能
- 語法本身：[keifu 語法 1](https://taisukey.github.io/keifu/grammar.html) — 用文字寫成的規範。JSON Schema 與符合性指南也可以從這裡找到
- 轉換器：[轉換器的約定](https://taisukey.github.io/keifu/converters.html) — 資料進出語法的方式，以及轉換器所遵守的約定

一種語法。許多小工具，各做一件事。資料在它們之間原樣傳遞。

## 授權條款

MIT
