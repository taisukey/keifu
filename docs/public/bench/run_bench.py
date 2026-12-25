#!/usr/bin/env python3
"""keifu.js benchmark driver (stage 1: measurement only, nothing published).

Runs bench.html in headless Chromium via Playwright. One fresh page per
run; results are appended to a JSON file after every single run so a
timeout at a large scale never loses earlier measurements.
"""
import json
import os
import platform
import statistics
import subprocess
import sys
import time
from datetime import datetime, timezone

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = "file://" + os.path.join(HERE, "bench.html")
OUT = os.path.join(HERE, sys.argv[1] if len(sys.argv) > 1 else "results-vm.json")

SCALES = [100, 250, 500, 1000, 2500, 5000, 10000]
CONFIGS = (
    [("typical", "force", n) for n in SCALES]
    + [("typical", "hierarchy", n) for n in SCALES]
    + [("wide", "force", n) for n in SCALES]
    + [("deep", "force", n) for n in SCALES]
)


def runs_for(n, shape="typical"):
    # 10,000-node force runs are bounded by the 120 s settle cap twice
    # over (mount + setData); for the non-headline shapes one run is
    # enough to record the cap outcome honestly.
    if n == 10000:
        return 3 if shape == "typical" else 1
    return 5 if n <= 500 else 3


def env_info(browser):
    cpu = "unknown"
    try:
        with open("/proc/cpuinfo") as f:
            for line in f:
                if line.startswith("model name"):
                    cpu = line.split(":", 1)[1].strip()
                    break
    except OSError:
        pass
    mem = None
    try:
        with open("/proc/meminfo") as f:
            for line in f:
                if line.startswith("MemTotal"):
                    mem = line.split(":", 1)[1].strip()
                    break
    except OSError:
        pass
    return {
        "machine": "Muse VM (shared cloud VM, Linux)",
        "cpu": cpu,
        "vcpu": os.cpu_count(),
        "memTotal": mem,
        "os": platform.platform(),
        "browser": "Chromium (Playwright headless) " + browser.version,
        "date": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
        "keifuVersion": "0.21.1",
        "keifuSource": "mx canonical clone ~/muse-work/keifu/keifu-lang-work/keifu.js, md5 83c36915abeb64b5256622340afc243b, 107453 bytes",
    }


def main():
    results = {"environment": None, "runs": [], "summary": []}
    if os.path.exists(OUT):
        with open(OUT) as f:
            results = json.load(f)
    done = {(r["shape"], r["layout"], r["n"], r["seed"]) for r in results["runs"]}

    with sync_playwright() as p:
        browser = p.chromium.launch()
        if results["environment"] is None:
            results["environment"] = env_info(browser)
        for shape, layout, n in CONFIGS:
            for i in range(runs_for(n, shape)):
                seed = 1000 + i * 17
                key = (shape, layout, n, seed)
                if key in done:
                    continue
                page = browser.new_page(viewport={"width": 1000, "height": 700})
                page.goto(PAGE)
                cap_ms = 120000 if layout == "force" else 10000
                t_start = time.time()
                try:
                    r = page.evaluate(
                        "([s, n, l, sd, cap]) => window.bench.measure(s, n, l, sd, cap)",
                        [shape, n, layout, seed, cap_ms],
                    )
                    r["wallSec"] = round(time.time() - t_start, 2)
                except Exception as e:  # page hung or crashed: record, move on
                    r = {"shape": shape, "layout": layout, "n": n, "seed": seed,
                         "error": str(e)[:300], "wallSec": round(time.time() - t_start, 2)}
                results["runs"].append(r)
                done.add(key)
                with open(OUT, "w") as f:
                    json.dump(results, f, indent=1)
                print(json.dumps(r)[:220], flush=True)
                page.close()
        browser.close()

    # medians per config
    summary = []
    for shape, layout, n in CONFIGS:
        rs = [r for r in results["runs"]
              if r["shape"] == shape and r["layout"] == layout and r["n"] == n and "error" not in r]
        if not rs:
            summary.append({"shape": shape, "layout": layout, "n": n, "runs": 0})
            continue
        def med(k):
            return round(statistics.median([r[k] for r in rs]), 1)
        summary.append({
            "shape": shape, "layout": layout, "n": n, "runs": len(rs),
            "edges": rs[0]["edges"],
            "mountMs": med("mountMs"), "settleMs": med("settleMs"),
            "frameMs": med("frameMs"),
            "totalMs": med("totalMs"), "setDataMs": med("setDataMs"),
            "setDataTotalMs": med("setDataTotalMs"),
            "domEls": rs[0]["domEls"],
            "allSettled": all(r["settled"] for r in rs),
            "heapMB": (round(statistics.median(
                [r["heapAfterMount"] for r in rs if r["heapAfterMount"]]) / 1048576, 1)
                if any(r["heapAfterMount"] for r in rs) else None),
        })
    results["summary"] = summary
    with open(OUT, "w") as f:
        json.dump(results, f, indent=1)
    print("WROTE", OUT)


if __name__ == "__main__":
    main()
