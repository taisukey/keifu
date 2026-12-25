#!/usr/bin/env node
/* keifu bench driver for M1 + Brave (CDP), stage 2a.
   Same configs, seeds and run counts as run_bench.py (VM/Playwright),
   so the two environments stay comparable. One fresh page per run;
   results written to results-m1.json after every run.
   Usage: node driver.mjs [probe|full] */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "results-m1.json");
const PAGE = "file://" + path.join(HERE, "bench.html");
const PORT = 9333;
const MODE = process.argv[2] || "full";
const BRAVE = "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser";

const SCALES = [100, 250, 500, 1000, 2500, 5000, 10000];
const CONFIGS = [
  ...SCALES.map((n) => ["typical", "force", n]),
  ...SCALES.map((n) => ["typical", "hierarchy", n]),
  ...SCALES.map((n) => ["wide", "force", n]),
  ...SCALES.map((n) => ["deep", "force", n]),
];
function runsFor(n, shape) {
  if (n === 10000) return shape === "typical" ? 3 : 1;
  return n <= 500 ? 5 : 3;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitVersion() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return await r.json();
    } catch {}
    await sleep(500);
  }
  throw new Error("Brave remote debugging endpoint never came up");
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = [];
    ws.addEventListener("message", (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) {
        const { resolve, reject } = this.pending.get(m.id);
        this.pending.delete(m.id);
        if (m.error) reject(new Error(JSON.stringify(m.error)));
        else resolve(m.result);
      } else if (m.method) {
        for (const fn of this.listeners) fn(m);
      }
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    const msg = { id, method, params };
    if (sessionId) msg.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(msg));
    });
  }
  onEvent(fn) { this.listeners.push(fn); }
  waitEvent(method, sessionId, timeoutMs) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("timeout waiting " + method)), timeoutMs);
      this.listeners.push((m) => {
        if (m.method === method && (!sessionId || m.sessionId === sessionId)) {
          clearTimeout(t); resolve(m);
        }
      });
    });
  }
}

function median(xs) {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
const med1 = (xs) => Math.round(median(xs) * 10) / 10;

function summarize(results) {
  const summary = [];
  for (const [shape, layout, n] of CONFIGS) {
    const rs = results.runs.filter(
      (r) => r.shape === shape && r.layout === layout && r.n === n && !r.error);
    if (!rs.length) { summary.push({ shape, layout, n, runs: 0 }); continue; }
    const med = (k) => med1(rs.map((r) => r[k]));
    summary.push({
      shape, layout, n, runs: rs.length, edges: rs[0].edges,
      mountMs: med("mountMs"), settleMs: med("settleMs"), frameMs: med("frameMs"),
      totalMs: med("totalMs"), setDataMs: med("setDataMs"),
      setDataTotalMs: med("setDataTotalMs"), domEls: rs[0].domEls,
      allSettled: rs.every((r) => r.settled),
      heapMB: rs.some((r) => r.heapAfterMount)
        ? med1(rs.filter((r) => r.heapAfterMount).map((r) => r.heapAfterMount / 1048576))
        : null,
    });
  }
  return summary;
}

async function main() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "brave-bench-"));
  const brave = spawn(BRAVE, [
    "--headless=new", `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`, "--window-size=1000,700",
    "--no-first-run", "--no-default-browser-check", "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });
  brave.stderr.on("data", () => {});
  try {
    const version = await waitVersion();
    const ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.addEventListener("open", res, { once: true });
      ws.addEventListener("error", rej, { once: true });
    });
    const cdp = new CDP(ws);

    let results = { environment: null, runs: [], summary: [] };
    if (fs.existsSync(OUT)) results = JSON.parse(fs.readFileSync(OUT, "utf8"));
    const done = new Set(results.runs.map((r) => `${r.shape}|${r.layout}|${r.n}|${r.seed}`));

    async function newPage() {
      const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
      const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
      await cdp.send("Page.enable", {}, sessionId);
      await cdp.send("Runtime.enable", {}, sessionId);
      const loaded = cdp.waitEvent("Page.loadEventFired", sessionId, 60000);
      await cdp.send("Page.navigate", { url: PAGE }, sessionId);
      await loaded;
      return { targetId, sessionId };
    }

    if (results.environment === null) {
      const p = await newPage();
      const ua = await cdp.send("Runtime.evaluate",
        { expression: "window.bench ? window.bench.ua : navigator.userAgent", returnByValue: true }, p.sessionId);
      const kv = await cdp.send("Runtime.evaluate",
        { expression: "window.bench ? window.bench.version() : null", returnByValue: true }, p.sessionId);
      results.environment = {
        machine: "M1 Mac Mini",
        cpu: "Apple M1",
        memTotal: "8 GB",
        os: "macOS 27.0.1 (26A434)",
        browser: version.Browser + " (headless=new, CDP)",
        userAgent: ua.result.value,
        date: new Date().toISOString(),
        keifuVersion: kv.result.value || "0.21.1",
        keifuSource: "VM bench copy transferred to M1, md5 83c36915abeb64b5256622340afc243b, 107453 bytes",
      };
      await cdp.send("Target.closeTarget", { targetId: p.targetId });
      console.log("ENV", JSON.stringify(results.environment));
    }

    const plan = MODE === "probe"
      ? [{ shape: "typical", layout: "force", n: 100, seed: 1000 }]
      : CONFIGS.flatMap(([shape, layout, n]) =>
          Array.from({ length: runsFor(n, shape) }, (_, i) =>
            ({ shape, layout, n, seed: 1000 + i * 17 })));

    for (const cfg of plan) {
      const key = `${cfg.shape}|${cfg.layout}|${cfg.n}|${cfg.seed}`;
      if (MODE === "full" && done.has(key)) continue;
      const p = await newPage();
      const cap = cfg.layout === "force" ? 120000 : 10000;
      const t0 = Date.now();
      let r;
      try {
        const out = await cdp.send("Runtime.evaluate", {
          expression: `window.bench.measure(${JSON.stringify(cfg.shape)}, ${cfg.n}, ${JSON.stringify(cfg.layout)}, ${cfg.seed}, ${cap})`,
          awaitPromise: true, returnByValue: true,
        }, p.sessionId);
        if (out.exceptionDetails) throw new Error(JSON.stringify(out.exceptionDetails).slice(0, 300));
        r = out.result.value;
      } catch (e) {
        r = { shape: cfg.shape, layout: cfg.layout, n: cfg.n, seed: cfg.seed, error: String(e).slice(0, 300) };
      }
      r.wallSec = Math.round((Date.now() - t0) / 10) / 100;
      if (MODE === "full") {
        results.runs.push(r);
        results.summary = summarize(results);
        fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
      }
      console.log(JSON.stringify(r).slice(0, 220), flushLine());
      await cdp.send("Target.closeTarget", { targetId: p.targetId });
    }
    ws.close();
    console.log("WROTE", OUT);
  } finally {
    brave.kill("SIGTERM");
    await sleep(1000);
    try { brave.kill("SIGKILL"); } catch {}
    fs.rmSync(profile, { recursive: true, force: true });
  }
}
function flushLine() { return ""; }
main().catch((e) => { console.error("FATAL", e); process.exit(1); });
