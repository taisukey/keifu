<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu ロゴ" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu ロゴ" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# テーマのレシピ

すぐ使えるレシピが2つあります（[部品のレシピ](https://taisukey.github.io/keifu/recipes/component.ja.html) のボタンにもつながっています）：

```js
// Blueprint — 紺のボード、淡い線、信号の黄色
viewer.setTheme({
  vars: {"--kf-bg":"#16324f","--kf-fg":"#e8f1f8","--kf-muted":"#9db8cc",
         "--kf-border":"#7fb2d955","--kf-edge":"#7fb2d9",
         "--kf-accent":"#ffd23f","--kf-on-accent":"#16324f"},
  colors: {bom:"#ffd23f"}
});

// Paper — 温かい紙、墨の字、朱のアクセント
viewer.setTheme({
  vars: {"--kf-bg":"#f6f1e7","--kf-fg":"#2b2620","--kf-muted":"#8a7f6d",
         "--kf-border":"#8a7f6d66","--kf-edge":"#8a7f6d",
         "--kf-accent":"#c73e1d","--kf-on-accent":"#fff8ec"},
  colors: {bom:"#c73e1d"}
});
```
