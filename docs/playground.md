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

.pg-playground .split{width:min(1180px,calc(100vw - 40px));margin-left:50%;transform:translateX(-50%)}
@media (max-width:760px){.pg-playground .split{width:100%;margin-left:0;transform:none}}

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
<footer class="st-foot">
        <div class="frow">
          <span class="muted">© 2026 Studio Tico</span>
        </div>
              <div class="frow">
          <span class="ficons"><a href="mailto:info@studiotico.com" aria-label="Email"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3.4 6.2 12 12.4l8.6-6.2 1.1 1.7L12 15.2 2.3 7.9z"/></svg></a><a href="https://www.linkedin.com/in/taisukeyanase" target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M6.6 2h10.8A4.6 4.6 0 0 1 22 6.6v10.8A4.6 4.6 0 0 1 17.4 22H6.6A4.6 4.6 0 0 1 2 17.4V6.6A4.6 4.6 0 0 1 6.6 2zM5.7 5.5h2.8v2.8H5.7zM5.7 10.1h2.8v7.4H5.7zM10.8 17.5v-7.4h2.6v1.2c.7-.9 1.7-1.3 2.9-1.3 2.4 0 3.9 1.6 3.9 4.4v3.1h-2.8v-3c0-1.4-.6-2.1-1.7-2.1-1.2 0-1.9.8-1.9 2.2v2.9z"/></svg></a><a href="https://github.com/taisukey" target="_blank" rel="noopener" aria-label="GitHub"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="nonzero" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></a><a href="https://zenn.dev/taisukey" target="_blank" rel="noopener" aria-label="Zenn"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M.264 23.771h4.984c.264 0 .498-.147.645-.352L19.614.874c.176-.293-.029-.645-.381-.645h-4.72c-.235 0-.44.117-.557.323L.03 23.361c-.088.176.029.41.234.41zM17.445 23.419l6.479-10.408c.205-.323-.029-.733-.41-.733h-4.691c-.176 0-.352.088-.44.235l-6.655 10.643c-.176.264.029.616.352.616h4.779c.234-.001.468-.118.586-.353z"/></svg></a><a href="https://ko-fi.com/taisukey" target="_blank" rel="noopener" aria-label="Ko-fi"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="nonzero" d="M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208m0 1.947c4.208 0 5.09.052 6.571.182 2.624.311 4.13 1.584 4.13 4v.39c0 2.156-1.792 3.844-3.87 3.844h-.935l-.156.649c-.208 1.013-.597 1.818-1.039 2.546-.909 1.428-2.545 3.064-5.922 3.064h-.805c-2.571 0-4.831-.883-6.078-3.195-1.09-2-1.298-4.155-1.298-7.506 0-2.181.857-3.402 3.012-3.714 1.533-.233 3.559-.26 6.39-.26m6.547 2.287c-.416 0-.65.234-.65.546v2.935c0 .311.234.545.65.545 1.324 0 2.051-.754 2.051-2s-.727-2.026-2.052-2.026m-10.39.182c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298"/></svg></a></span>
        </div>
      </footer>
</div>
</div>

<PageScript src="/page-js/playground.js" :deps="['/keifu.js']" />
