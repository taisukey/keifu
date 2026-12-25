---
title: "keifu playground — paste data, see the lineage"
---

<style>
:root{color-scheme:light;
--color-gray:#8e8e95;
--color-gray100:#e8e8ea;
--color-gray980:#070708;
--color-bg:#f7f7f8;
--color-fg:var(--color-gray980);
--color-fg3:var(--color-gray);
--color-line:rgba(7,7,8,.22);
--color-line-soft:rgba(7,7,8,.13);
--hl:#ffff00;
--font-mono:ui-monospace,"SF Mono",SFMono-Regular,Menlo,Monaco,"Cascadia Mono",Consolas,"Liberation Mono","Hiragino Kaku Gothic ProN",monospace}.pg-playground *{box-sizing:border-box}.pg-playground{background-color:var(--color-bg);-webkit-font-smoothing:antialiased}.pg-playground ::selection{background:var(--hl);color:#000}.pg-playground{background-color:var(--color-bg);color:var(--color-fg);font-family:var(--font-mono);font-size:13px;line-height:22px;padding:4px 0}.pg-playground a{color:inherit}.pg-playground a:hover{background:var(--hl);color:#000;text-decoration:none}.pg-playground :focus-visible{outline:2px solid var(--color-fg);outline-offset:2px}.pg-playground .col{max-width:1180px}.pg-playground .split{display:flex;gap:16px;align-items:flex-start}.pg-playground .pane{flex:1;min-width:0}.pg-playground .pane-label{font-size:11px;letter-spacing:.08em;color:var(--color-fg3);margin:0 0 6px}.pg-playground .pane textarea{height:600px}
@media (max-width:760px){.pg-playground{padding:4px 0}.pg-playground .split{flex-direction:column}.pg-playground .pane{width:100%}.pg-playground .pane textarea{height:320px}}.pg-playground .muted{color:var(--color-fg3)}.pg-playground .lockup{display:flex;align-items:center;gap:16px}.pg-playground .lockup .mark{flex:none;color:var(--color-fg)}.pg-playground .lockup .mark svg{height:40px;width:auto;display:block}.pg-playground .lockup .word{font-weight:700;font-size:15px;letter-spacing:.06em;white-space:nowrap}.pg-playground h1{font-size:15px;margin:28px 0 6px}.pg-playground h2{font-size:13px;margin:30px 0 6px}.pg-playground p{margin:0 0 10px;white-space:pre-wrap;overflow-wrap:anywhere}.pg-playground .btn{display:inline-block;border:1px solid var(--color-fg);border-radius:8px;padding:6px 10px;text-decoration:none;margin:0 8px 8px 0}.pg-playground .btn:hover{background:var(--hl);color:#000;border-color:var(--hl)}.pg-playground button.btn{font:inherit;background:none;color:inherit;cursor:pointer}.pg-playground .lockup .cursor{animation:kfblink 1.1s steps(1) infinite}
@keyframes kfblink{50%{opacity:0}}.pg-playground .lockup .typed{color:var(--color-fg3);font-weight:400}
@media (prefers-reduced-motion: reduce){.pg-playground .lockup .cursor{animation:none}}.pg-playground button.btn[aria-pressed="true"]{background:var(--color-fg);color:var(--color-bg)}.pg-playground select{font:inherit;font-size:13px;background:transparent;color:inherit;border:1px solid var(--color-line);border-radius:8px;padding:6px 28px 6px 10px;margin:0 4px;cursor:pointer}.pg-playground body.dragover{outline:3px dashed var(--color-fg);outline-offset:-8px}.pg-playground textarea{width:100%;font:inherit;font-size:12px;line-height:1.6;background:transparent;color:inherit;border:1px solid var(--color-line);padding:8px}.pg-playground pre{overflow:auto;border:1px solid var(--color-line-soft);padding:8px;font-size:11px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}.pg-playground .box{border:1px solid var(--color-line);padding:10px;margin:0 0 10px;min-height:120px}.pg-playground footer{margin-top:44px;color:var(--color-fg3);border-top:1px solid var(--color-line-soft);padding-top:10px}html[data-mode="dark"]{--color-bg:#151516;--color-fg:var(--color-gray100);--color-line:rgba(232,232,234,.22);--color-line-soft:rgba(232,232,234,.13);color-scheme:dark}html[data-mode="system"]{color-scheme:light dark}
@media (prefers-color-scheme:dark){html[data-mode="system"]{--color-bg:#151516;--color-fg:var(--color-gray100);--color-line:rgba(232,232,234,.22);--color-line-soft:rgba(232,232,234,.13)}}html[data-mode="dark"] .kf[data-tone="std"]{--kf-fg:#eee;--kf-muted:#9a9a9a;--kf-border:#5558;--kf-edge:#8a8a8a;--kf-accent:#e8e8ea;--kf-on-accent:#151516}
@media (prefers-color-scheme:dark){html[data-mode="system"] .kf[data-tone="std"]{--kf-fg:#eee;--kf-muted:#9a9a9a;--kf-border:#5558;--kf-edge:#8a8a8a;--kf-accent:#e8e8ea;--kf-on-accent:#151516}}.pg-playground footer.st-foot .ficons{display:inline-flex;align-items:center}.pg-playground footer.st-foot .ficons a{color:inherit;opacity:.6;line-height:0;margin-right:15px}.pg-playground footer.st-foot .ficons a:last-child{margin-right:0}.pg-playground footer.st-foot .ficons a:hover{opacity:1;background:none}.pg-playground footer.st-foot .ficons svg{width:17px;height:17px;display:block}.pg-playground footer.st-foot .frow{display:flex;align-items:center;margin-top:9px}.pg-playground footer.st-foot .frow:first-child{margin-top:56px}.pg-playground footer.st-foot .frow .mark{flex:none;color:inherit;margin-right:12px}.pg-playground footer.st-foot .frow .mark svg{height:26px;width:auto;display:block}.pg-playground footer.st-foot .ckglyph{flex:none;margin-right:12px;display:inline-flex;opacity:.6}.pg-playground footer.st-foot .ckglyph svg{width:17px;height:17px;display:block}.pg-playground footer.st-foot .muted{opacity:.65}
@media (max-width:560px){.pg-playground .lockup .word{white-space:normal}.pg-playground .lockup{align-items:flex-start}}.pg-playground /* Motion: blocks rise in quietly on load. Screen only;
     reduced-motion readers get none of it. */
  @media screen and (prefers-reduced-motion: no-preference){
    @keyframes kf-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    .col > *, .sheet > *, .st-foot { animation: kf-rise .55s cubic-bezier(.2,.7,.2,1) both; }
    .col > *:nth-child(2), .sheet > *:nth-child(2) { animation-delay: .04s; }
    .col > *:nth-child(3), .sheet > *:nth-child(3) { animation-delay: .08s; }
    .col > *:nth-child(4), .sheet > *:nth-child(4) { animation-delay: .12s; }
    .col > *:nth-child(5), .sheet > *:nth-child(5) { animation-delay: .16s; }
    .col > *:nth-child(6), .sheet > *:nth-child(6) { animation-delay: .20s; }
    .col > *:nth-child(7), .sheet > *:nth-child(7) { animation-delay: .24s; }
    .col > *:nth-child(8), .sheet > *:nth-child(8) { animation-delay: .28s; }
    .col > *:nth-child(n+9), .sheet > *:nth-child(n+9) { animation-delay: .32s; }
  }

.VPDoc:has(.pg-playground) .aside{display:none}
.VPDoc .content-container.content-container:has(.pg-playground){max-width:none}

</style>

<div class="pg pg-playground">
<div class="col">
<p class="muted" style="margin-top:14px">An open-source library from <a href="https://studiotico.com/">studiotico.com</a></p>
<picture><source media="(prefers-color-scheme: dark)" srcset="./public/logo-dark.svg"><img src="./public/logo-light.svg" alt="keifu logo" width="88" height="88" style="display:block;margin:22px 0 2px"></picture>
<h1># keifu playground</h1>
<p>Paste data in any shape keifu reads — timeline text, Mermaid, GraphViz (DOT), JSON or CSV — and the graph redraws as you type. Or drop a file anywhere on this page (.json / .mmd / .dot / .gv / .csv / .txt); it is read locally, never uploaded. When it looks right, take it away: a share link that carries your text, or the embed code for your own page. If the data carries days, the compare row under the graph lights up only what changed between two days.</p>
<p>
<button class="btn" type="button" id="presetParts">Parts list (JSON)</button><button class="btn" type="button" id="presetFamily">Family tree (Mermaid)</button><button class="btn" type="button" id="presetVersions">Version lineage (timeline)</button><button class="btn" type="button" id="presetStory">Revision story (JSON)</button><button class="btn" type="button" id="presetEngBom">Engine BOM (JSON)</button><button class="btn" type="button" id="presetLineage">Draft lineage (JSON)</button><button class="btn" type="button" id="presetBlank">Blank start</button><button class="btn" type="button" id="modeBtn">mode: system</button>
</p>
<div class="split">
<div class="pane">
<p class="pane-label">DATA</p>
<p><textarea id="src" rows="11" spellcheck="false"></textarea></p>
<p><button class="btn" type="button" id="fileBtn">load a file</button><input type="file" id="fileIn" accept=".json,.csv,.dot,.gv,.mmd,.txt" hidden><span class="muted">Accepted files: JSON, Mermaid, GraphViz (DOT), timeline text, CSV with <b>from,to</b> columns (label / qty / type optional). Drag &amp; drop works anywhere on this page.</span></p>
<p><span class="muted" id="msg" aria-live="polite"></span></p>
</div>
<div class="pane">
<p class="pane-label">RESULT</p>
<div class="box" id="view"></div>
<p id="diffRow" hidden><span class="muted">Compare days</span><select id="diffFrom" aria-label="from"></select>→<select id="diffTo" aria-label="to"></select><button class="btn" type="button" id="diffBtn" aria-pressed="false">compare</button> <span class="muted" id="diffMsg" aria-live="polite"></span></p>
</div>
</div>
<h2>## Take it away</h2>
<p id="takeLine"><b id="takeName"></b><span id="takeRest"></span></p>
<p>
<button class="btn" type="button" id="shareBtn">share link</button><button class="btn" type="button" id="embedBtn">embed code</button><button class="btn" type="button" id="codepenBtn">open in CodePen</button><button class="btn" type="button" id="copyOut">copy</button>
</p>
<p class="muted">The graph above, as data — this JSON is all keifu needs:</p>
<pre id="dataOut"></pre>
<pre id="out" hidden></pre>
<p class="muted" id="outMsg"></p>
</div>
</div>

<PageScript src="/page-js/playground.js" :deps="['/keifu.js']" />
