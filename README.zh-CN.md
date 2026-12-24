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
  <a href="README.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.zh-CN.md"><b>简体中文</b></a> · <a href="README.zh-TW.md">繁體中文</a>
</p>

<p align="center">
  面向智能体的摘要：<a href="https://taisukey.github.io/keifu/llms.txt">llms.txt</a> · <a href="https://taisukey.github.io/keifu/llms-full.txt">llms-full.txt</a>
</p>

keifu（日语「系譜」，意为“谱系”）:

**谱系可视化，零依赖，单文件** —— keifu 绘制部件和修订版的家族树：谁来自谁，以及两个日期之间发生了什么变化。

- 一个用于网络数据的小型查看器 —— 将节点和边以 JSON 传入，即可获得四种视图：图、卡片、树、矩阵
- 单个 JavaScript 文件，gzip 后 28.6 KiB，无需构建 —— 也可在旧浏览器中运行（已在 iPad 3、iOS 9 上验证）
- 数据带有日期时，即可绘出谱系：时间线回放、派生边、被取代的节点以幽灵节点显示
- 差异模式比较两个日期：只有期间发生变化的部分会亮起 —— 新增、被替换、消失，以及离开日期不明 —— 其余则退后淡化
- 图导航：滚轮、双指捏合或 + / − 按钮缩放；拖动背景平移
- 工具栏搜索会将不匹配项变暗 —— 对标签、ID 和组名进行不区分大小写的子串匹配
- 深度选择器限制显示的代数：全部，或从根节点向下 1–5 代
- 布局切换时平滑过渡到位，而非直接跳变；在视图和布局切换期间，选中项保持标记（且在图中居中）
- 工具栏中的计数行 —— 节点 · 边 · 日期 —— 在每个视图中保持不变
- 矩阵视图将相同数据输出为邻接矩阵表格 —— 实心圆点表示组成边，圆环表示派生 —— 便于精确读取；被取代的节点保留，带标记并变暗
- 工具栏的播放控制行（适应 / 播放 / 滑块 / 日期）可以通过 `transport: "below"` 移到画面下方，如果宿主页面自带搜索和计数功能，可用 `tools: false` 隐藏工具栏中的对应工具。

**在线演示：[taisukey.github.io/keifu](https://taisukey.github.io/keifu/)** —— 演示页面通过按钮驱动整个 API，因此无需编写代码即可试用所有功能。

## 安装

三种方式，均无需构建：

- npm：

  ```sh
  npm install @taisukey/keifu
  ```

- 将 `keifu.js` 复制到项目中，并用 script 标签加载——无需安装其他任何东西
- 从 CDN 加载：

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

这就是一个完整页面：一个 script 标签，一次 mount 调用。

- 完全无需下载：打开 [Playground](https://taisukey.github.io/keifu/playground.html)，整理你的数据，然后点击 **open in CodePen**——会在你自己的会话中创建一个 Pen，并加载 CDN 构建，无需账号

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

mount 返回一个句柄：

- `setData` — 保留仍存在的节点的位置
- `setDay(day)` — 从宿主驱动时间线；值会吸附到不晚于它的最近一天，`null` 表示最新一天
- `play()` / `pause()` — 与工具栏按钮相同的回放，由宿主驱动
- `setDiff(from, to)` / `diffSummary()` / `diffDetail()` — 高亮窗口 (from, to] 内发生的变化；没有后继而离开的节点可以在 `meta.out` 中携带日期，挂载选项 `diff: [from, to]` 会在首次绘制时应用差异
- `select`、`focus`、`highlight`、`filter`、`expand`、`collapse`、`fit`
- `keifu.registerView({id, label, when, render})` — 从核心外部注册额外视图；如果视图的 `when(data)` 返回字符串而不是 `true`，其按钮仍可见但被禁用，并以该字符串作为原因
- `setLayout`、`setTone`（`std` / `dark` / `mono`）、`setTheme`
- 导出：`exportSVG()`、`exportDOT()`、`exportMermaid()`、`exportTimeline()` —— 以 DOT、Mermaid 或时间线文本导出完整数据集；当数据集无法用该表示法表达时，时间线导出会返回 `null`

同样支持文本输入：

- `keifu.fromMermaid(text)` —— Mermaid 流程图语法的常用子集：形状、链、`&` 扇出、边标签、作为派生边的点线链接、作为分组的子图、将 `click` 语句作为 `meta.url` 中的节点链接
- `keifu.fromDOT(text)` —— `exportDOT()` 所输出的 DOT 子集，因此 DOT 可以往返转换：簇作为分组，`×N` 标签作为数量，虚线边作为派生边，粗体节点作为根节点，`URL` 属性作为节点链接。无向图、类 HTML 标签和端口指定语法不在该子集内，会返回 `null`
- `keifu.fromTimeline(text)` —— 一种纯文本时间线表示法，每行一个 `YYYY-MM-DD label` 条目：`#` 标题作为分节分组，同一节中的连续条目作为派生边串联。条目末尾可以加 `@id` 固定节点 id，也可以加 URL（两者并存时 URL 在后），该 URL 会作为 `meta.url` 携带。无效的日历日期、无法识别的行和重复 id 会返回 `null`
- `keifu.toMermaid(nodes, edges)` 和 `keifu.toTimeline(nodes, dates)` —— 它们是句柄的 `exportMermaid()` / `exportTimeline()` 的纯函数对应版本，因此文本可以在三种格式间往返转换
- 一个诚实的局限：时间线表示法没有容纳独立事件文本的位置，因此通过它往返转换时会根据节点标签重新生成事件 —— 任意边集和原始事件措辞不会被保留（Mermaid 和 DOT 会完整保留图的结构）

选项：

- `transport` —— `"bar"`（默认）会将所有控件保留在顶栏；`"below"` 会将播放控件移到舞台下方，并将该栏分成若干高度固定的单行工具条
- `tools` —— `false` 会隐藏工具栏的搜索框、命中计数、计数行和深度选择器
- 回调：`onSelect`、`onHover`、`onDragEnd`、`onViewChange`、`onDayChange`
- 渲染钩子：`renderNode`（由图使用，并作为缩略图由卡片视图使用）和 `renderDetail`
- `renderDetail` 可以返回一个 Element（推荐）或字符串；字符串会作为 HTML 插入，因此在包含任何不可信值之前请先进行转义
- `nodeStyle` —— 按属性配置的字典；宿主提供的字符串和颜色
- 布局显示名称以用途为导向 —— 默认的 `layoutForce` / `layoutHierarchy` / `layoutTimeline` 字符串为 Spread / Hierarchy / Time —— 而 API 保留名称 `force` / `hierarchy` / `timeline`
- 包含 TypeScript 定义（`keifu.d.ts`）

## 主题

查看器的颜色和字体构成一个小而稳定的约定：

- **主题**是一个对象 `{vars, colors}`，在挂载时作为 `opts.theme` 传入，或稍后通过 `handle.setTheme(theme)` 应用；`null` 清除主题
- `vars` — 下表中的 CSS 自定义属性，以内联方式应用于查看器根元素，因此其优先级高于色调预设；键名可以带或不带前导 `--`
- `colors` — 按组/种类键设置的节点颜色（与 `opts.colors` 的键相同）

| 变量 | 用途 | 默认值 |
|---|---|---|
| `--kf-bg` | 查看器背景 | 透明 |
| `--kf-fg` | 文本颜色 | 继承 |
| `--kf-muted` | 次要文本 | `#777` |
| `--kf-border` | 边框和分隔线 | `#8886` |
| `--kf-edge` | 边线 | `#999` |
| `--kf-accent` | 活动按钮和高亮 | `#151516` |
| `--kf-on-accent` | 强调色上的文本 | `#f7f7f8` |
| `--kf-font` | 字体族 | `ui-monospace, SFMono-Regular, Menlo, monospace` |

- 变量的优先级，从高到低：主题变量 → 色调预设（`std` / `dark` / `mono`）→ 宿主页面在挂载元素或其祖先元素上设置的 CSS 变量 → 内置默认值
- 节点颜色的优先级：`nodeStyle` → 主题 `colors` → `opts.colors` → 内置调色板

两个现成配方（也已接入[在线演示](https://taisukey.github.io/keifu/demo.html)中的按钮）：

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

## 文件

- `keifu.js` —— 组件（UMD，可通过普通 script 标签使用；gzip 后 28.6 KiB，零依赖）
- `keifu.mjs` —— ES 模块构建（由 `build-esm.mjs` 从 `keifu.js` 生成）
- `keifu-sankey.js` —— 可选附加文件：在 `keifu.js` 之后加载，它会为带数量的数据注册一个桑基图视图（流量的画法遵循 `docs/recipes/sankey.html` 中的配方；其假设或折叠的内容会报告在图下方的注释行中）
- `keifu.d.ts` —— TypeScript 定义
- `ACCESSIBILITY.md` —— 该组件在无障碍方面做了什么、没做什么
- `CHANGELOG.md` —— 每个版本中的变更
- `RELEASE-CHECKLIST.md` —— 从本项目自身首个发布周期中提炼的发布模式（日语）
- `docs/` —— 在 taisukey.github.io/keifu 上提供的演示站点

## 不做的功能

为了保持小巧和专注，以下内容不会被加入：

- **不生成最终交付物。** 不会生成报告、订单或文档。库的职责止于交付：视图、差异和导出，由你自己的工具继续处理。
- **核心中不包含框架封装。** keifu 就是一个纯 JavaScript 文件。React/Vue 等皮肤（如果有）位于核心之外。
- **不获取数据、没有服务器、不进行追踪。** 你传入数据；任何内容都不会被发送到任何地方。
- **不会静默丢失数据。** 库无法使用的输入会通过 `issues()` 报告，绝不会被悄悄丢弃或重写。
- **不移除现有选项，就不新增选项。** 选项数量是招牌的一部分。
- **核心中不提供编辑功能。** keifu 用于阅读和决策；创作在文本中进行（Playground 编辑文本，而不是图）。曾考虑过单独的编辑器，并有意识地搁置了。
- **不提供特定领域的图表。** 家谱、学派谱系和部件修订版都是配方——由数据、图例和注释组成的文档——而不是库功能。核心功能的扩展只有一个准入标准：对所有领域都有用、小巧、零依赖。
- **不会超出上限新增视图或布局**（4 种视图、6 种布局），除非相应移除一个。
- **语法中没有关系词汇。** 边类型保持自由形式；婚姻、收养或师生等惯例存在于配方中。
- **keifu.js 中没有 3D。** 空间查看是 keifu-3d 的职责。

## 它从何而来

- 最初是 [chatmap](https://github.com/taisukey/chatmap)（一种将聊天线程绘制成图的 Muse 技能）底层的查看器
- 于 2026-11-26 提取为独立组件，后来移入此独立仓库
- 绘制任何带有节点和边的对象——物料清单（BOM）、站点树、家谱——chatmap 从此处继续使用它

## 家族

一种语法，为每种角色提供一个渲染器：

- keifu — 浏览器中的 2D，用于阅读（本仓库）
- [keifu-3d](https://github.com/taisukey/keifu-3d) — 3D，用于观看
- [keifu-tui](https://github.com/taisukey/keifu-tui) — 终端，用于从 shell 检查
- [keifu-mcp](https://github.com/taisukey/keifu-mcp) — MCP，让 AI 代理向系谱提问
- [keifu-balloon](https://github.com/taisukey/keifu-balloon) — 表达层，用于回放
- [keifu-quicklook](https://github.com/taisukey/keifu-quicklook) — Finder 中的 Quick Look，用于一览
- [ohgi](https://github.com/taisukey/ohgi) — 相同树的旭日图 / 冰柱图视图
- [holon](https://github.com/taisukey/holon) — 树探索，其中每个局部都可以成为整体
- [chatmap](https://github.com/taisukey/chatmap) — 将聊天线程绘制成地图的技能
- 语法本身：[keifu 语法 1](https://taisukey.github.io/keifu/grammar.html) — 用文字写成的规范。JSON Schema 与符合性指南也可以从这里找到
- 转换器：[转换器的约定](https://taisukey.github.io/keifu/converters.html) — 数据进出语法的方式，以及转换器所遵守的约定

一种语法。许多小工具，各做一件事。数据在它们之间原样传递。

## 许可证

MIT
