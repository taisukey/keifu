<img class="kflogo-l" src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px">
<img class="kflogo-d" src="./public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
# Theming recipes

Two ready-made recipes (also wired to buttons on the [component recipe](https://taisukey.github.io/keifu/recipes/component.html)):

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
