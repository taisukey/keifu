---
title: "keifu recipe — the component, driven live"
---

<style>
:root { color-scheme:light; --color-gray:#8e8e95; --color-gray100:#e8e8ea; --color-gray980:#070708; --color-bg:#f7f7f8; --color-fg:var(--color-gray980); --color-fg3:var(--color-gray); --color-line:rgba(7,7,8,.22); --hl:#ffff00; --font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace; }
.pg-recipes-component * { box-sizing:border-box; }
html { background-color:var(--color-bg); -webkit-font-smoothing:antialiased; }
.pg-recipes-component { background-color:var(--color-bg); color:var(--color-fg); font-family:var(--font-mono); font-size:13px; line-height:22px; }
.pg-recipes-component a { color:inherit; }
.pg-recipes-component a:hover { background:var(--hl); color:#000; text-decoration:none; }
.pg-recipes-component .col { max-width:720px; }
.pg-recipes-component .muted { color:var(--color-fg3); }
.pg-recipes-component .box { border:1px solid var(--color-line); border-radius:12px; padding:12px; margin:10px 0 26px; }
.pg-recipes-component h1 { font-size:16px; font-weight:600; margin:0 0 6px; }
.pg-recipes-component h2 { font-size:13px; font-weight:600; margin:22px 0 4px; }
.pg-recipes-component .kf { --kf-border:var(--color-line); --kf-muted:var(--color-fg3); }
.pg-recipes-component button { font:inherit; padding:4px 10px; border:1px solid var(--color-line); border-radius:8px; background:transparent; color:inherit; cursor:pointer; margin:0 4px 6px 0; }
.pg-recipes-component button:hover { background:var(--color-fg); color:var(--color-bg); border-color:var(--color-fg); }
.pg-recipes-component button:focus-visible { outline:2px solid var(--color-fg); outline-offset:2px; }
html.dark { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); color-scheme:dark; }
html.dark { --color-bg:#151516; --color-fg:var(--color-gray100); --color-line:rgba(232,232,234,.22); --color-line-soft:rgba(232,232,234,.13); }
html.dark .kf[data-tone="std"] { --kf-fg:#eee; --kf-muted:#9a9a9a; --kf-border:#5558; --kf-edge:#8a8a8a; --kf-accent:#e8e8ea; --kf-on-accent:#151516; }
html.dark .kf[data-tone="std"] { --kf-fg:#eee; --kf-muted:#9a9a9a; --kf-border:#5558; --kf-edge:#8a8a8a; --kf-accent:#e8e8ea; --kf-on-accent:#151516; }
@keyframes kfblink {50%{opacity:0}}
@media screen and (prefers-reduced-motion: no-preference) {
@keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.pg-recipes-component .col > *:nth-child(2), .pg-recipes-component .sheet > *:nth-child(2) { animation-delay: .04s; }
.pg-recipes-component .col > *:nth-child(3), .pg-recipes-component .sheet > *:nth-child(3) { animation-delay: .08s; }
.pg-recipes-component .col > *:nth-child(4), .pg-recipes-component .sheet > *:nth-child(4) { animation-delay: .12s; }
.pg-recipes-component .col > *:nth-child(5), .pg-recipes-component .sheet > *:nth-child(5) { animation-delay: .16s; }
.pg-recipes-component .col > *:nth-child(6), .pg-recipes-component .sheet > *:nth-child(6) { animation-delay: .20s; }
.pg-recipes-component .col > *:nth-child(7), .pg-recipes-component .sheet > *:nth-child(7) { animation-delay: .24s; }
.pg-recipes-component .col > *:nth-child(8), .pg-recipes-component .sheet > *:nth-child(8) { animation-delay: .28s; }
.pg-recipes-component .col > *:nth-child(n+9), .pg-recipes-component .sheet > *:nth-child(n+9) { animation-delay: .32s; }}
.pg-recipes-component .kflogo-l, .pg-recipes-component .kflogo-d { display: block; }
.pg-recipes-component .kflogo-d { display: none; }
html.dark .pg-recipes-component .kflogo-l { display: none; }
html.dark .pg-recipes-component .kflogo-d { display: block; }
</style>

<div class="pg pg-recipes-component">
<div class="col">
<p class="muted"><a href="../">keifu</a> / <a href="./">recipes</a></p>
<img class="kflogo-l" src="../public/logo-light.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px"><img class="kflogo-d" src="../public/logo-dark.svg" alt="keifu logo" width="88" height="88" style="margin:22px 0 2px" aria-hidden="true">
<h1># Component — the library itself, driven live</h1>

<p class="muted">Not a dataset recipe — the library itself, driven from buttons. The mounts below are drawn by <b>keifu.js</b> alone, the component extracted from chatmap: one script tag, one JSON object each, no build, no dependencies. Source: <a href="https://github.com/taisukey/keifu/blob/main/keifu.js">keifu.js</a> in this repository (this page loads a copy of the same file). The data examples live in the <a href="https://taisukey.github.io/keifu/playground.html" target="_blank" rel="noreferrer">playground</a> as presets.</p>
<h2>## A bill of materials (DAG, quantities, a shared part)</h2>
<p class="muted">v0.2 adds a programmatic API. Drive it from outside:</p>
<p>
<button id="bFocus">focus(Circlip)</button>
<button id="bFit">fit()</button>
<button id="bFilter">filter(parts only)</button>
<button id="bUnfilter">filter(null)</button>
<button id="bCollapse">collapse(ENG-000)</button>
<button id="bExpand">expand(ENG-000)</button>
</p>
<p class="muted">Keyboard: click the graph frame, then arrow keys move the selection and Enter centres it.</p>
<p class="muted" id="log">events: —</p>
<div class="box" id="bom"></div>
<p class="muted">Take it out of the page — a file download, the export text, or a copied link:</p>
<p>
<button id="bSvg">export SVG ↓</button>
<button id="bDot">export DOT</button>
<button id="bShare">share link</button>
</p>
<pre id="dotOut" style="display:none;overflow:auto;border:1px solid var(--line,#ccc);padding:8px;font-size:11px;line-height:1.5"></pre>
<p class="muted">Wheel zooms, dragging the background pans, hovering a node fires onHover, ending a drag fires onDragEnd.</p>
<h2>## Custom rendering (renderNode / renderDetail) and tones</h2>
<p class="muted">This third mount draws each node with <b>renderNode</b> (an image badge + label) and replaces the detail panel with <b>renderDetail</b> — click a node. The detail HTML is yours, links included: <b>Project</b> and <b>Circlip</b> carry a <b>meta.url</b> that renderDetail turns into an anchor. Tone presets are built in:</p>
<p>
<button id="bToneStd">tone: std</button>
<button id="bToneDark">tone: dark</button>
<button id="bToneMono">tone: mono</button>
</p>
<p>
<button id="bThemeBlueprint">theme: blueprint</button>
<button id="bThemePaper">theme: paper</button>
<button id="bThemeOff">theme: none</button>
</p>
<p class="muted">Themes are the theming contract in action: a <b>{vars, colors}</b> object applied with <b>setTheme()</b>. vars are the <b>--kf-*</b> CSS variables (they outrank the tone presets); colors maps group/kind keys to node colours.</p>
<div class="box" id="custom"></div>
<h2>## The converters are in the playground</h2>
<p class="muted">Paste Mermaid, DOT or timeline text into the <a href="https://taisukey.github.io/keifu/playground.html" target="_blank" rel="noreferrer">playground</a> and it renders on the spot — <b>fromMermaid</b> / <b>fromDOT</b> / <b>fromTimeline</b> are exercised there. The promises they keep are in <a href="../converters.html">Converters</a>.</p>

<h2>## Driving the timeline from the host (setDay / play / pause)</h2>
<p class="muted">The timeline is not only the built-in slider's: <b>setDay</b> jumps (snapping to the nearest registered day, <code>null</code> is the latest), and <b>play</b> / <b>pause</b> drive playback from the host. The readout is the mount's <code>onDayChange</code>.</p>
<p>
<button id="bDay0">day 0</button>
<button id="bDay1">day 1</button>
<button id="bDay2">day 2</button>
<button id="bDayL">latest</button>
<button id="bPlay">play</button>
<button id="bPause">pause</button>
<span id="dayMsg" class="muted"></span>
</p>
<div class="box" id="drive"></div>
<p class="muted">← <a href="./">recipes</a> · <a href="../">keifu</a> · <a href="https://taisukey.github.io/keifu/playground.html" target="_blank" rel="noreferrer">playground</a> · <a href="../guide.html">guide</a> · <a href="https://studiotico.com">studiotico.com</a></p>
</div>
</div>

<PageScript src="/page-js/recipes-component.js" :deps="['/keifu.js']" />
