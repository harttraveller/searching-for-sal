# Street frame pacing · 21 December 2026

**The 103 ms gap dropped to 44.1 ms.** It occurred when the profiler jumped to a different view of the street after loading. The player starts on the street facing a slightly different direction. A full turn from the actual start improved from **56.69 to 59.25 FPS at 1080p**, with 5 gaps above 20 ms instead of 27. The longer street route still has occasional stalls. A steady 60 FPS on the Framework remains unverified.

## What players see

Baseline `43f9856` includes the [shop glass optimization](webgpu-shop-glass.md). Measurements used headless Chrome 159.0.8154.112, Apple M2 Max, Metal, WebGPU prepass, FXAA, default temporal reflections, full drawing resolution and a 16.666667 ms simulation step. The timing runs below use the browser's real frame scheduler without GPU timestamps or per-frame screenshots. FPS is the reciprocal of the mean callback gap. Each leg has one fewer gap than frames. The final queue drain is included only in the separate elapsed time measurement.

The new [opening turn](../tools/profile/live-gpu.md#measure-the-first-playable-frames) starts immediately after the loader's first draw with game time zero. It hides the instruction card, runs eight stationary frames, then turns right through 360° over the remaining 232 frames. It preserves the spawn position, people and light. Load time is separate.

| Opening turn | FPS before → after | First gap, ms | p95 gap, ms | Worst gap, ms | Gaps >20 ms / 239 | p95 CPU submission, ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1920 × 1080 | 56.69 → 59.25 | 25.8 → 24.8 | 23.7 → 19.0 | 35.4 → 24.8 | 27 → 5 | 18.6 → 12.3 |
| 1280 × 720 | 59.26 → 60.02 | 23.3 → 24.5 | 20.1 → 18.4 | 35.1 → 24.5 | 12 → 2 | 18.7 → 11.4 |

The original benchmark takes 180 frames per leg on one page. It first resets yaw from 0.239 to 0, pitch from 0.024 to 0 and the clock from 0 to 35.2 s, then pans, walks at a different hour and repeats the pan. The control spent 43.8 ms baking sunlight during setup. Some counters include this work, but the frame timer starts after it finishes.

| Route | FPS before → after | p95 gap, ms | Worst gap, ms | Gaps >20 ms / 179 | Elapsed ms/frame including drain |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1080p pan | 54.63 → 58.23 | 22.7 → 18.9 | 103.0 → 55.8 | 28 → 5 | 18.56 → 17.22 |
| 1080p walk | 59.00 → 59.37 | 20.4 → 19.8 | 26.3 → 23.3 | 10 → 8 | 17.12 → 16.88 |
| 1080p return | 56.52 → 58.38 | 21.1 → 19.0 | 53.1 → 54.5 | 12 → 4 | 17.73 → 17.16 |
| 720p pan | 58.21 → 59.52 | 17.2 → 17.3 | 106.3 → 44.1 | 2 → 1 | 17.21 → 16.85 |
| 720p walk | 60.03 → 60.00 | 17.0 → 17.2 | 22.1 → 20.4 | 2 → 1 | 16.67 → 16.68 |
| 720p return | 59.99 → 59.96 | 17.0 → 17.1 | 18.5 → 18.1 | 0 → 0 | 16.69 → 16.69 |

Across the 537 gaps, 1080p averaged **56.66 → 58.65 FPS**, with **50 → 17** gaps over 20 ms. Gaps over 34 ms increased from two to three. The 720p runs averaged **59.40 → 59.83 FPS**, with **4 → 2** gaps over 20 ms. The 720p comparison ran in reverse order. Both sizes still had a 44.1 ms first gap in the final runs. Lower resolution helps the steady workload on this Mac but cannot predict performance on another GPU.

## What took 103 ms

The first frame call itself fell from 102.2 to 43.5 ms at 1080p. In a separate instrumented control, camera collection took 94.4 ms of a 114.8 ms call. It included 129 image copies taking 38.4 ms in `copyExternalImageToTexture` and 767 calls to draw text. Renderer finish took 6.1 ms. The ordinary first playable call took 25.2 ms with zero new images. The camera jump exposed many single-plane apartment prints, triggering synchronous painting and uploads even for art hidden behind walls.

### 1. Avoid painting invisible prints

[Registration](../src/visibility.js) records static planes and suitable opaque boxes during existing room setup. The [eye camera](../src/gpu/view.js) checks [print visibility](../src/print-visibility.js) before requesting paint.

1. Use the transformed sheet with 5 mm padding. The old sphere included a scale of one on the unused depth axis. Reject a sign from behind only when the shader already discards its back.
2. For an unpainted sheet, require the entire projection to land inside a single opaque panel in the same room. Inset that panel by 6 mm, allow 4 cm depth clearance and keep the near plane clear. Recheck visibility, layer, transforms, material, instance version and the actual drawn slots after sorting. A partial overlap, opening or ambiguous case retains the draw. Animated meshes and reflection cameras keep their existing behavior. Visible art uses the original resolution and is painted immediately.

The following traces used a 90-frame pan, which turns twice as far per step as the 180-frame run. The per-texture probe measured painting and the following upload path, including allocation. These elapsed times include browser waits. The last column comes from separate GPU-metered runs without the probe.

| First pan step | New prints | Uploads | Paint, ms | Upload path, ms | Instrumented call, ms | Metered first gap, ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Control | 54 | 130 | 35.9 | 40.7 | 115.1 | 101.8 |
| Sheet and facing test | 27 | 89 | 26.2 | 25.6 | 87.7 | 85.1 |
| Plus solid panels | 7 | 69 | 5.3 | 11.9 | 49.9 | 46.1 |
| All changes, 90-frame run | — | — | — | — | — | 45.5 |

A repeat of the facing trial and control gave 82.8 and 112.9 ms. Sustained performance varied considerably. The first facing trial averaged only 37.9 / 45.0 / 41.5 FPS over the three legs. The repeat averaged 43.8 / 48.0 / 48.5 against 47.1 / 52.6 / 44.2 in its control. The case for this test is the reproducible reduction in first-use work. The combined panel run reached 58.3 / 60.0 / 58.1.

Across the opening turn, the three stages painted 153 → 81 → 29 new sheets and uploaded 476 → 344 → 292 images. Cumulative paint and upload time fell from 108.7 + 139.9 to 35.9 + 34.8 ms. Startup uploads also fell, 1,483 → 1,415 → 1,407. The panel version alone reached 59.02 / 60.00 FPS at 1080p / 720p on the opening turn. In the longer 1080p pan the first frame's reported mip passes fell from 903 to 476, while bundle recordings changed only from 126 to 123.

### 2. Skip impossible character shadow tests

[Character shadows](../src/gpu/native-sun.js) now use four sets of 12 bins, 4 m wide with unbounded outer bins. Each bit represents one actor. The shader intersects the two relevant masks for shoe contacts in world space or silhouettes in light space, then processes candidates in their original order with the original shadow tests, taps and intensities. Bounds include padding and use the same float32 positions as the shader. The masks cost 192 bytes, fit in the existing 1 KiB studio buffer and add no pipelines.

Four metered runs alternated the panel build and shadow candidate in A–B–B–A order, 90 frames per leg at 1080p. All eye measurements were present. The first and return pans saved roughly 0.2 ms of median main-camera GPU time. The walk showed no clear change.

| Median eye GPU ms | A1 | B1 | B2 | A2 |
| --- | ---: | ---: | ---: | ---: |
| Street | 9.37 | 9.18 | 9.11 | 9.44 |
| Walk | 9.57 | 9.63 | 9.50 | 9.57 |
| Return | 9.63 | 9.37 | 9.37 | 9.50 |

### 3. Stop rebuilding unrelated draw commands

The [texture cache](../src/gpu/textures.js) now shares a retirement flag across all samplers of an allocation. On the next use after eviction, [cached batches](../src/gpu/view.js) check their members once and discard only affected depth and color bundles. A hidden member still binds a texture even when its instance count is zero. The check covers dormant bundles, older samplers and switches through direct rendering. Changes to global view bindings still invalidate all affected commands.

In matched 540-frame runs with the shadow change present, recording fell from **5,124 to 3,910 bundles** (24%). At renderer frames 180 and 420 the counts fell from 380 to 6 and 452 to 18 respectively. The three final screenshots were identical across this change. FPS went from 58.26 / 59.67 / 58.69 to 58.74 / 59.03 / 58.37. The first gap in that run was 48.3 ms. This saves CPU work without a consistent FPS gain here. The final route measurements above include stricter near-plane and transform checks.

## Image and gameplay checks

The [per-frame data](webgpu-street-hitch-frames.csv) records changed pixel positions, largest absolute channel delta and pixels with a channel delta above eight, separately for game canvas and composited screen. Totals below are summed over the listed frames. The comparison uses WebGPU on both sides with matched viewport, clock, controls and quality. The fast opening capture turns over 16 steps following the eight stationary steps. It samples the circle more sparsely than the timing run.

| Comparison in CSV | Frames | Canvas changes | Screen changes | Maximum channel delta / 255 |
| --- | ---: | ---: | ---: | ---: |
| Baseline twice, street detail (`control`) | 24 | 5 | 5 | 10 |
| Facing test, 1080p pan, walk and return (`faces`) | 12 | 0 | 0 | 0 |
| Panels, same 1080p route (`wall`) | 12 | 0 | 440 | 1 |
| Panels, 720p street detail (`panel-detail`) | 24 | 0 | 0 | 0 |
| Added shadow masks vs panels (`shadow-detail`) | 24 | 0 | 0 | 0 |
| Panels, 720p opening turn (`turn`) | 24 | 0 | 24 | 1 |
| Final 720p opening turn (`checked-turn`) | 24 | 0 | 0 | 0 |
| Final 1080p pan, walk and return (`checked-street`) | 12 | 0 | 0 | 0 |
| Final street detail (`checked-room`) | 24 | 0 | 50 | 1 |
| Final cameras, direct mode (`cams-direct`) | 30 | 0 | 0 | 0 |
| Final cameras, default prepass (`cams`) | 30 | 5 | 40 | 4 |
| Final lighting, replay and ground (`broad-checked`) | 63 | 4 | 0 | 1 |
| Same suite vs earlier `3352c8a` (`prior-checked`) | 63 | 4 | 140 | 1 |

All five changed camera pixels were in street step 1, near the pedestrian and shopfronts. The four one-level canvas changes in the combined suite were in flat-night step 1. The workbench light and shadow strips still averaged 88.41 and 38.20, contrast 50.21. The first street-detail step drew 1,552 eye calls vs 1,558, with identical reflection counts. Captures include zoom, apartment art, the view through a sash, after dark, miniature surfaces and a return visit.

For comparison, the unchanged street-detail control varied on the second step of the return pan. Comparing that second control to the final build (`alternate`) yielded the same five canvas differences and 55 screen differences. Comparing direct mode to prepass **within** each build (`cams-control`, `cams-pair`) gave seven canvas pixels above eight in both, with a maximum delta of 64. The corresponding before/after checks of each mode had none above eight. The CSV also includes the run before the last visibility guards (`final-room`, `final-shop` for the street route, `broad`, `old`) and the combined suite across the last guard (`broad-control`, 63 exact). The end screenshots of the timed legs changed by at most one level at 1080p (12, 34, 0 pixels) and matched exactly at 720p.

The 90-frame GPU runs recorded a peak logical allocation of 522.5 → 516.4 → 511.2 MiB for baseline, facing and panels. It remained 511.2 MiB after all three optimizations. This counter excludes driver and other process memory. The [Windows startup checks](windows-startup.md) still measured 41 serial pipeline requests, no synchronous pipelines and at most 32 images per batch. Both production packages matched byte for byte. All 182 automated tests passed. Browser checks covered 92 hiding spots, eight poses, movement with WebGL blocked, Escape, second-tab exclusion, the isolated diagnostic and three Asset Studio sampling modes. Windows and Framework hardware remain untested.

## Next priorities

The [longer street walk](webgpu-street-pacing.md) follows up on the first two items with a browser trace, separate GPU timings, cache changes and first-use measurements.

1. **Find the remaining long gaps.** Two 1080p gaps of 55.8 and 54.5 ms followed frame calls of only 8.1 and 9.0 ms, with 16 and 4 bundles recorded and 7 and 6 mip passes respectively. The baseline return also had a 53.1 ms gap. A separate metered repeat saw no gap above 30 ms after the initial jump. Median GPU pass coverage was 11.08 / 11.14 / 11.08 ms with no invalid or omitted samples. Capture browser scheduling, queue waits and garbage collection on a longer continuous walk before attributing the pauses to any one of them.
2. **Reduce first-use uploads further.** Trace the remaining images by material and time of first visibility. Test sharing identical sources and mip chains before considering background preparation. Check startup limits, upload counts, peak allocation and fast reversals. Keep full detail on the first visible frame.
3. **Revisit reflection demand on slower hardware.** A tighter wet-road crop remains unproven for crossing streets, tilted surfaces, puddles, distortion, filtered taps and reprojected edges. This pass leaves reflection coverage and refresh rules intact. Compare the same 720p and native-size routes on a Framework before choosing a GPU-specific change.

## Reproduction

Run from the repository root on each build with fresh output directories. For the baseline, use the updated profiler with the game sources from `43f9856`. The profiler builds its own instrumented HTML. The temporary per-texture probes were diagnostic only. For timing repeat at `1280x720`, then add `--gpu-meter` separately. Captures use 720p unless specified.

```sh
node tools/profile/live-gpu.mjs --opening-turn --size 1920x1080
node tools/profile/live-gpu.mjs --modes prepass --step-ms 16.666667 --size 1920x1080 --frames 180 --views street,walk,street-repeat
node tools/profile/live-gpu.mjs --opening-turn --capture-only --frames 24
node tools/profile/live-gpu.mjs --modes prepass --capture-only --frames 4 --size 1920x1080 --step-ms 16.666667 --views street,walk,street-repeat
node tools/profile/live-gpu.mjs --modes prepass --capture-only --frames 2 --step-ms 16.666667 --views tools/profile/street-detail.json
node tools/profile/live-gpu.mjs --modes direct,prepass --capture-only --frames 2 --views tools/profile/cameras.json
node -e "console.log(JSON.stringify(['lighting','replay','ground'].flatMap(k=>require('./tools/profile/'+k+'.json'))))" > .local/street-suite.json
node tools/profile/live-gpu.mjs --modes prepass --capture-only --frames 3 --views .local/street-suite.json
node tools/profile/live-diff.mjs "$BEFORE" "$AFTER"
node tools/profile/workbench.mjs "$COMBINED_CAPTURE"
node tools/profile/check-startup.mjs
```

Local artifacts are under `.local/hitch/`. Timing pairs are `turn-base` / `checked-turn`, `turn-base720` / `checked-turn720`, `base-timing` / `checked-long` and `base720` / `check720`. Capture pairs are `turn-base-images` / `checked-turn-images`, `base-street` / `checked-street`, `base-detail` / `checked-detail`, `base-cams` / `checked-cams` and `../glass-pass/broad` / `broad-checked`. Use the matching pair for `BEFORE` and `AFTER`. Add `--from direct --to direct` for the second camera comparison.
