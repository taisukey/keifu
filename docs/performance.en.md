# Performance: measured numbers

This page records, from actual measurement, how large a
graph keifu.js can draw. It is a record, not a promise.
The method and the raw data are all reachable from here.

The subject is keifu.js **v0.21.1** (107,453 bytes).

## How it was measured

- The data is synthetic lineage generated with a fixed-seed
  random source (generation time is never part of the
  timings). Three shapes:
  - **typical**: a branching tree (1–4 children) plus about
    0.3n cross edges — edges/nodes ≈ 1.3, close to the
    family's sample data
  - **wide**: a fan — the root to about √n children, then
    grandchildren spread evenly
  - **deep**: a single chain
- Scales: 100 / 250 / 500 / 1,000 / 2,500 / 5,000 / 10,000
  nodes. Layouts: force (the default) and hierarchy.
- **mount**: the synchronous time of `keifu.mount()`
  (ingest + DOM construction + first draw).
- **settle**: the time until the force layout comes to
  rest — node coordinates byte-identical for 6 consecutive
  rAF samples. Capped at 120 s.
- **frame**: the average frame time during settle
  (settle time ÷ frames) — the yardstick for how smooth
  interaction feels. 60 fps is 16.7 ms; 30 fps is 33 ms.
- **setData**: the synchronous time of `setData()` with a
  same-shape dataset from a different seed (the redraw
  representative).
- Every figure is the **median** of 3–5 runs (1 run for
  wide/deep at 10,000). 104 runs per environment, 0 errors.

Note: force settle has a designed floor of about 4.7 s
(the alpha decay needs roughly 285 frames). 4.7 s at
100 nodes is not a malfunction.

## Environments

| Item | Environment A (canonical) | Environment B |
|---|---|---|
| Machine | M1 Mac Mini | Muse VM (shared cloud VM, Linux) |
| CPU | Apple M1 | AMD EPYC 9D25 (4 vCPU, shared) |
| Memory | 8 GB | about 8 GB |
| OS | macOS 27.0.1 | Linux |
| Browser | Brave Browser 1.101.67 (Chromium 159.0.8154.113) | Chromium 156.0.8078.4 (Playwright) |
| Date | 2026-12-26 | 2026-12-25 |

In both environments the browser was measured headless
(no on-screen window). Absolute values move with the
environment; the headline numbers are Environment A's
(the M1), because frame time is the most
environment-sensitive figure. One scale was also
re-measured in a real on-screen window (below).

## Result 1: typical × force (the default layout)

### Environment A: M1

| Nodes | Edges | mount | settle | frame | setData | DOM elements |
|---:|---:|---:|---:|---:|---:|---:|
| 100 | 129 | 8 ms | 4.7 s | 16.6 ms | 9 ms | 592 |
| 250 | 324 | 14 ms | 4.7 s | 16.7 ms | 14 ms | 1,432 |
| 500 | 649 | 29 ms | 4.7 s | 16.6 ms | 33 ms | 2,832 |
| 1,000 | 1,299 | 81 ms | 5.2 s | 18.1 ms | 89 ms | 5,632 |
| 2,500 | 3,249 | 466 ms | 14.7 s | 51.9 ms | 494 ms | 14,032 |
| 5,000 | 6,499 | 1.8 s | 35.3 s | 124.3 ms | 1.9 s | 28,032 |
| 10,000 | 12,999 | 7.1 s | **hit the 120 s cap (never settled)** | 440.5 ms | 5.0 s | 56,032 |

### Environment B: VM

| Nodes | Edges | mount | settle | frame | setData | DOM elements |
|---:|---:|---:|---:|---:|---:|---:|
| 100 | 129 | 14 ms | 4.7 s | 16.7 ms | 5 ms | 592 |
| 250 | 324 | 25 ms | 7.1 s | 25.1 ms | 15 ms | 1,432 |
| 500 | 649 | 62 ms | 13.3 s | 46.8 ms | 43 ms | 2,832 |
| 1,000 | 1,299 | 156 ms | 25.1 s | 88.3 ms | 153 ms | 5,632 |
| 2,500 | 3,249 | 817 ms | 55.1 s | 194.0 ms | 840 ms | 14,032 |
| 5,000 | 6,499 | 3.2 s | 116.5 s | 410.3 ms | 4.4 s | 28,032 |
| 10,000 | 12,999 | 12.4 s | **hit the 120 s cap (never settled)** | 1,076.8 ms | 10.5 s | 56,032 |

## Result 2: typical × hierarchy (the deterministic layout, no simulation)

Hierarchy has no settle; instead the layout glides into
place (a morph). "Total incl. morph" is mount + morph time.

### Environment A: M1

| Nodes | Edges | mount | Total incl. morph | frame | setData |
|---:|---:|---:|---:|---:|---:|
| 100 | 129 | 7 ms | 0.66 s | 16.4 ms | 9 ms |
| 250 | 324 | 15 ms | 0.66 s | 16.1 ms | 16 ms |
| 500 | 649 | 32 ms | 0.67 s | 16.3 ms | 37 ms |
| 1,000 | 1,299 | 86 ms | 0.68 s | 17.3 ms | 101 ms |
| 2,500 | 3,249 | 526 ms | 0.88 s | 44.6 ms | 534 ms |
| 5,000 | 6,499 | 2.2 s | 3.2 s | 129.1 ms | 1.8 s |
| 10,000 | 12,999 | 8.1 s | 10.8 s | 337.4 ms | 5.4 s |

### Environment B: VM

| Nodes | Edges | mount | Total incl. morph | frame | setData |
|---:|---:|---:|---:|---:|---:|
| 100 | 129 | 14 ms | 0.67 s | 16.8 ms | 6 ms |
| 250 | 324 | 27 ms | 0.69 s | 23.0 ms | 19 ms |
| 500 | 649 | 68 ms | 0.77 s | 39.6 ms | 54 ms |
| 1,000 | 1,299 | 179 ms | 0.98 s | 57.5 ms | 164 ms |
| 2,500 | 3,249 | 912 ms | 1.77 s | 103.5 ms | 988 ms |
| 5,000 | 6,499 | 3.6 s | 5.7 s | 263.7 ms | 3.4 s |
| 10,000 | 12,999 | 14.0 s | 18.4 s | 548.1 ms | 9.2 s |

Hierarchy completes at every scale in both environments.
But mount itself dominates: even on the M1, 10,000 nodes
means about 8 s of synchronous work before the page
responds.

## Result 3: wide / deep × force (the shape difference)

### Environment A: M1

| Shape | Nodes | mount | settle | frame | Settled |
|---|---:|---:|---:|---:|:--|
| wide | 100 | 7 ms | 4.7 s | 16.6 ms | ✓ |
| wide | 250 | 13 ms | 4.7 s | 16.6 ms | ✓ |
| wide | 500 | 25 ms | 4.7 s | 16.6 ms | ✓ |
| wide | 1,000 | 80 ms | 5.1 s | 17.9 ms | ✓ |
| wide | 2,500 | 331 ms | 12.1 s | 42.7 ms | ✓ |
| wide | 5,000 | 1.3 s | 34.3 s | 120.6 ms | ✓ |
| wide | 10,000 | 5.2 s | 100.6 s | 354.3 ms | ✓ (1 run) |
| deep | 100 | 7 ms | 4.7 s | 16.6 ms | ✓ |
| deep | 250 | 12 ms | 4.7 s | 16.6 ms | ✓ |
| deep | 500 | 25 ms | 4.7 s | 16.6 ms | ✓ |
| deep | 1,000 | 68 ms | 4.8 s | 16.9 ms | ✓ |
| deep | 2,500 | 321 ms | 11.4 s | 40.3 ms | ✓ |
| deep | 5,000 | 1.3 s | 31.8 s | 112.0 ms | ✓ |
| deep | 10,000 | 5.6 s | 92.6 s | 353.6 ms | ✓ (1 run) |

### Environment B: VM

| Shape | Nodes | mount | settle | frame | Settled |
|---|---:|---:|---:|---:|:--|
| wide | 100 | 12 ms | 4.7 s | 16.7 ms | ✓ |
| wide | 250 | 22 ms | 6.5 s | 23.0 ms | ✓ |
| wide | 500 | 61 ms | 10.8 s | 38.1 ms | ✓ |
| wide | 1,000 | 148 ms | 21.2 s | 74.5 ms | ✓ |
| wide | 2,500 | 599 ms | 65.3 s | 229.9 ms | ✓ |
| wide | 5,000 | 2.2 s | hit the 120 s cap | 481.2 ms | ✗ |
| wide | 10,000 | 8.6 s | hit the 120 s cap | 1,176.7 ms | ✗ |
| deep | 100 | 14 ms | 4.8 s | 16.7 ms | ✓ |
| deep | 250 | 22 ms | 6.0 s | 21.2 ms | ✓ |
| deep | 500 | 55 ms | 10.5 s | 37.1 ms | ✓ |
| deep | 1,000 | 126 ms | 17.1 s | 59.6 ms | ✓ |
| deep | 2,500 | 593 ms | 42.5 s | 149.8 ms | ✓ |
| deep | 5,000 | 2.3 s | 96.7 s | 340.3 ms | ✓ |
| deep | 10,000 | 9.9 s | hit the 120 s cap | 909.3 ms | ✗ |

On the M1, wide and deep at 10,000 also settle within
120 s (on the VM, every shape fails there). The only
non-settling case on the M1 is typical at 10,000.

## Reading the steps

In Environment A (M1), the steps are in three places:

1. **The interaction step (frame)**: force frame time
   stays at 60 fps level (16.6–18.1 ms) up to 1,000
   nodes. At 2,500 it is 51.9 ms (about 19 fps), and
   dragging and zooming effectively stop being
   interactive there. At 5,000 it is 124.3 ms
   (about 8 fps).
2. **The first-paint step (mount)**: mount crosses 1 s
   between 2,500 (0.47 s) and 5,000 (1.8 s). At 5,000
   the picture takes about 2 s to appear.
3. **The settle step (settle)**: every shape settles up
   to 5,000 (35.3 s at most). At 10,000 only typical
   fails to settle within 120 s (its estimated need is
   about 125 s — right at the edge). Wide and deep
   settle even at 10,000.

### The Canvas trigger (a candidate)

This is not a decided specification; it is a yardstick
read off the measurements:

> The force graph view serves up to about 2,500 nodes
> (measured on the M1). Up to 1,000 it stays smooth
> (frame at or under 18 ms); at 2,500 the frame reaches
> about 52 ms (19 fps) and interactivity is spent, and
> mount reaches about 0.5 s. At 5,000 — mount 1.8 s,
> frame 124 ms — it is out of practical range. Beyond
> that scale is the trigger for considering a Canvas
> renderer.

Hierarchy completes even at 10,000, so this ceiling is
not keifu's as a whole: read it as the ceiling of the
force layout (and of synchronous mount weight).

## The on-screen spot check

On 2026-12-26, on the same M1 as Environment A, one
scale (typical × force, 2,500 nodes, 1 run) was
re-measured in Brave's normal GUI window:

| How measured | mount | settle | frame | setData |
|---|---:|---:|---:|---:|
| On screen (GUI, 1 run) | 498 ms | 16.2 s | 57.1 ms | 498 ms |
| Headless median (3 runs) | 466 ms | 14.7 s | 51.9 ms | 494 ms |

The on-screen run is about 10% heavier, but the same
magnitude. The tables above keep the headless medians;
this check confirms they do not drift far on a real
screen.

## Notes

- All measurement used synthetic data. Real data with a
  different shape will give different numbers.
- The family's published samples (the sample collection
  and the like) are all at or under 100 nodes, where
  mount is in the 10 ms class — everyday scale sits
  comfortably on the safe side.
- Heap size could not be used as a headline figure:
  `performance.memory` quantizes too coarsely (buckets
  with a 9.5 MB floor). Reference values are kept in
  the raw data (about 15–36 MB at 10,000 nodes).
- The iPad 3 (iOS 9) was not measured. Old Safari's
  rAF/transform behaviour differs and needs its own
  measurement.
- The 120 s settle cap is a measurement cutoff; left
  running longer, a capped case may still settle.

## Raw data and the harness

Every number can be checked against the raw data.

- Raw data (all 104 runs per environment: raw values,
  environment record, median summary):
  <a href="https://taisukey.github.io/keifu/bench/results-m1.json" target="_self">results-m1.json</a> (Environment A) /
  <a href="https://taisukey.github.io/keifu/bench/results-vm.json" target="_self">results-vm.json</a> (Environment B)
- The harness:
  <a href="https://taisukey.github.io/keifu/bench/bench.html" target="_self">bench.html</a>.
  Next to it,
  <a href="https://taisukey.github.io/keifu/bench/vendor/keifu.js" target="_self">vendor/keifu.js</a>,
  is the very keifu.js v0.21.1 that was measured
- The drivers:
  <a href="https://taisukey.github.io/keifu/bench/driver-m1.mjs" target="_self">driver-m1.mjs</a> (Environment A) /
  <a href="https://taisukey.github.io/keifu/bench/run_bench.py" target="_self">run_bench.py</a> (Environment B)
