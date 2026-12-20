# Hudson Street performance and pixel checks · 20 December 2026

The [final reflection pass](webgpu-reflections.md) updates these measurements and checks the lighting grid against WebGL.

**The street improved from 38.4 to 44.1 FPS on an M2 Max in Chrome 159 at 1280 × 720.** Walking improved from 40.7 to 46.5 FPS. The sunset stall nearly halved. The game still misses 60 FPS and exact WebGL parity. An optional sampling mode brings the image closer to WebGL and costs about seven frames per second on the street.

The [lamp restoration](webgpu-lighting.md) is the starting point. This work leaves the WebGL release alone. Use `npm run build:webgpu` and open `.local/webgpu.html` for the experiment. The default uses native four-sample antialiasing. Append `?paired` to try the two WebGL sample positions measured on this machine, or `?webgl` for the reference.

## Frame pacing

The same three views ran for 180 frames each at 16.666667 ms of simulation per frame. The table compares the original renderer, the preceding WebGPU build and the integrated WebGPU build with the GPU meter off. Each view has 179 measured gaps. The p95 column is the gap exceeded by 5% of frames. CPU submission can include backpressure. Drained time includes waiting for GPU completion at the end of each block.

| View | WebGL FPS | Previous WebGPU FPS | Optimized FPS | p95 ms, before → after | Worst ms, before → after | Gaps over 20 ms | Gaps over 34 ms | CPU median ms | Drained ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Street | 14.3 | 38.4 | 44.1 | 33.0 → 27.8 | 41.2 → 29.4 | 177 → 172 | 4 → 0 | 13.1 → 13.7 | 26.4 → 23.0 |
| Walk | 15.6 | 40.7 | 46.5 | 32.7 → 27.5 | 56.9 → 62.7 | 167 → 125 | 7 → 3 | 12.0 → 12.7 | 24.9 → 21.8 |
| Return | 14.3 | 37.1 | 41.7 | 35.5 → 30.9 | 64.7 → 71.8 | 176 → 171 | 13 → 3 | 13.4 → 14.3 | 27.3 → 24.3 |

In the current build 175 of 179 street gaps, 171 of 179 walking gaps and 175 of 179 return gaps exceeded 16.67 ms. Most street frames still exceed 20 ms. Even the average street interval needs to drop from about 22.7 to 16.7 ms. The worst walking and return gaps increased despite the lower p95. Additional commands also cost some CPU time. The earlier depth and leaf changes on their own measured 44.0 / 47.5 / 42.7 FPS. See `reference`, `fast180` and `final180` in the [timing data](webgpu-street-timing.csv).

In the intermediate depth and leaf build at 1920 × 1080 in Chrome the renderer ran at 34.3 / 36.1 / 32.9 FPS for street, walk and return. Firefox 162 exposed a hardware adapter and managed 38.8 / 40.3 / 38.2 FPS at 1280 × 720. Both checks used 90 frames per view. Firefox redacted its adapter name.

## What changed

* **Leaves.** The tree vein texture starts with a full opaque gradient. Its detailed blades get their outline from the mesh. That texture now carries an explicit coverage guarantee. This lets opaque blades use a shader with no alpha discard. Bough cards, cutouts, see-through ink and one-sided finishes keep their original paths.
* **Solid detail.** The first depth pass and its depth pyramid still reject instances hidden behind broad surfaces. After culling, the renderer reuses the remaining indirect commands to put guaranteed solid detail into depth before spending time on lighting. This runs inside the color pass with color writes disabled. It saves a second attachment load and keeps the original draw order for actual colors, ties, glass, sky and particles. Cached depth bundles follow changes to coverage, materials and geometry. Camera sizes, lamp shadows, texture levels, reflection updates and simulation steps are preserved.
* **Lit windows.** A derivative inside a branch at the edge of a window could use an incomplete group of neighboring pixels. Computing the UV footprint before branching removes most of the disagreement between the two WebGPU camera paths. The temporary exception for window depth could then be removed.
* **Paired sampling.** Two guarded, scissored viewports put the samples at (0.75, 0.25) and (0.25, 0.75) in top-down pixel space. They share one simulation, visibility list and draw order. The shader reconstructs surface attributes at the pixel center, then the image resolves once after blending. An even stride keeps derivative groups aligned at odd sizes. Geometry and shading are still repeated. This mode is opt-in.

* **Unlit materials.** The reader’s newspaper, falling leaves and birds use Three.js basic materials. WebGPU now uses their unlit color and respects the alpha test, side, reflection, opacity and per-instance tint in the appropriate passes. Two 32 × 32 newspaper patches at (832, 352) and (480, 352) on the first two street checks improved from 13.85 and 15.40 to 3.18 and 4.66 mean absolute RGB error.
* **Print caches.** The GPU reuses just two allocations per print that switches size. It still uploads new content, rebuilds mip levels and honors ordinary disposal. The household label sheet now keeps its original full and reduced canvases just like the hall mail sheet. This adds about 5.5 MiB of uncompressed RGBA canvas storage outside the GPU meter. All other print recipes keep their regular redraw schedule.

### Additional trials

Centering the sky and particles on paired draws reduced eight-frame street error from 0.21715 to 0.20668. A separate skyline pipeline removed the distant terrain discard for city draws. It kept all 16 frames identical but the timings were close to ordinary variation, so the extra pipeline stays out.

Loose paper was missing the daylight minimum, ink response, room fill, exposure limit and direct light attenuation in the WebGL material. In the first walking check, the 128 × 48 patch around the spilled mail at (992, 672) went from 12.1552 to 1.0833 mean absolute RGB error. The number of pixels off by 32 or more fell from 1,151 to 74. The 156 × 80 reflection patch at (260, 635) on the second reflection frame went from 6.3597 to 0.6425.

## Why the street is expensive

An instrumented build varied one feature at a time for 66 frames on the same panning street. Full rendering measured 37.7 FPS at the start and 38.1 at the end. The following omissions deliberately produce incorrect frames. They only diagnose cost. Effects overlap, so adding the savings would overstate the opportunity.

| Diagnostic omission | FPS |
| --- | ---: |
| Hold both shop window views | 46.2 |
| Hold the wet pavement view | 46.3 |
| Hold all planar reflections | 54.3 |
| Skip reflection mip generation | 38.0 |
| Hide wind-animated geometry | 42.8 |
| Hide the skyline and distant terrain | 40.6 |
| Hide actors | 39.2 |
| Skip sky, transparency and particles | 40.5 |
| Skip the color of large blockers | 49.5 |
| Skip all opaque detail color | 60.0 |

Rendering the reflected scene costs much more than filtering the result. Even freezing all reflections missed 60 FPS on the starting build. The detail test motivated rejecting hidden detail before lighting it in every view.

## Pixel checks

The [synthetic test](../tools/profile/sample-grid.mjs) draws the same thin railing, sloped desk edge and leaf shapes on both APIs. This machine returned two WebGL samples. Across 49,152 pixels, native four-sample WebGPU differed on 3,123 RGB pixels and 2,428 depth values rounded to 8 bits. The paired version differed on zero for both. The test has a linear color ramp and no materials, lighting, textures or exposure. It cannot establish full-scene parity.

The full tests use 50 ms simulation steps, matched camera controls, quality 1 and 1280 × 720 output. Each suite starts on its own fresh page. The WebGL references are the saved lighting, replay and miniature captures. Mean absolute error is measured per 8-bit channel, RGBA on canvas and RGB on the composed screen. Exact means zero differing pixels on both. The previous and current columns below use the native sample grid. Paired includes the center correction for sky and particles.

| Suite | Frames | Canvas previous | Canvas current | Canvas paired | Screen previous | Screen current | Screen paired |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Brass & Bell | 9 | 0.4219 | 0.3879 | 0.0870 | 0.4848 | 0.4410 | 0.0841 |
| Replay | 54 | 0.7749 | 0.7624 | 0.1806 | 0.8663 | 0.8559 | 0.1793 |
| Ground and wood | 27 | 1.1345 | 1.1345 | 1.0591 | 1.2031 | 1.2031 | 1.1240 |

* Against WebGL, both current modes matched **0 of 90 frames**. Compared with the previous WebGPU build, paired sampling and the material corrections reduced replay canvas error by 77%. Close-up error fell only 7%. On the ground it actually changes more pixels against WebGL on average, despite the smaller mean error.
* Against the previous WebGPU build, the default renderer changed 36 canvas pixels and 35 screen pixels across 27 close-up frames, by at most two channel levels. All six wood frames stayed identical. The lighting and replay comparisons include intentional changes to printed materials. Across the nine lighting frames, 384,948 canvas pixels changed with a maximum channel change of 74. Across the 54 replay frames 94,506 changed, with a maximum of 205. Sixteen of those frames were unchanged.
* On the task lamp, bright and shadowed strips measured 88.21 and 38.11 for both WebGPU modes against 88.22 and 38.11 in WebGL. The difference across the shadow stayed at 50.10.
* Before the material corrections, the optimized depth and leaf build matched all 27 previous close-ups. Six pixels changed in the lighting suite, all by one level. The 54-frame replay changed 737 canvas pixels. See the intermediate [native](webgpu-street-frames.csv), [paired](webgpu-street-paired.csv) and [previous-build](webgpu-street-regression.csv) comparisons.

### Where the differences concentrate

The [regional analysis](webgpu-street-regions.csv) compares RGB in the raw canvases, without browser overlays or the canvas alpha channel. For each camera it aggregates all steps and splits the image into the outer five pixels and the interior. The border occupies just 2.16% of the image. In paired mode it accounts for 22.5% of the street error, 41.4% on the stationary street, 33.8% at the task lamp and 72.5% on painted pavement. The worst tile by mean RGB error is on the bottom edge in 18 of 21 views. The last row of 32-pixel tiles is only 16 pixels tall, so the calculation divides by the actual pixel count.

At 8 mm with 9× zoom the inside of the image still has a mean RGB error of 5.13 on pavement, 2.92 on wood and 1.86 on the road. Centering coverage alone cannot address those differences. Compare the material and depth outputs before post-processing to distinguish close-up texture filtering from lighting and exposure. The border merits a separate test of texture clamping and depth tangents at the screen boundary. The specific causes remain unconfirmed.

### Camera check

Direct versus optimized WebGPU improved from 25 to 29 identical frames across 15 cameras and two steps in the depth and leaf trial. Changed canvas pixels fell from 200 to two. On the second walking pan the red channel changed from 72 to 71 at (1062, 372) and from 64 to 63 at (1063, 373).

Replaying the walking pan by itself did not reproduce those two pixels. In that isolated test the eye, wet ground, east and west images read back before post-processing matched direct rendering for both steps with early depth enabled or disabled on the eye. This leaves a sequence-dependent discrepancy. Keep the preceding camera history when trying to reproduce it.

The integrated build reproduced this result. Of 27,648,000 tested canvas pixels, two changed by one channel level. The same two pixels differed on the composed screen. This comparison checks visibility and depth order inside WebGPU. It does not establish a match to WebGL.

[Current native comparisons against WebGL](webgpu-street-final.csv) · [Current paired comparisons against WebGL](webgpu-street-final-paired.csv) · [Changes against previous WebGPU and direct camera checks](webgpu-street-final-regression.csv)

## Individual trials

Each row uses its own frozen build. The first three measurements are FPS across 90 frames per view in Chrome at 720p. The two baseline runs illustrate run-to-run noise. In particular, the isolated print allocation run was slower on walking and return. Its benefit is stable allocation. Differences smaller than this variation need repeat measurements. The paired tests use the same settings with paired sampling enabled. The integrated runs are `final` and `fidelity`. The latter averaged 36.6 FPS on the street compared with 43.5 FPS for the native run. It cut the street error from 1.20490 to 0.17100.

The image checks follow timing on the same page. They use two steps each for street, walk, stationary street, reflections, task lamp, apartment at night, 8 mm pavement and 8 mm wood. Street error is the mean RGBA error against WebGL over the first eight frames. Canvas and screen changes count pixels across **all 16** against the named comparison build. Max is the largest absolute canvas channel change. Zero on a WebGPU comparison says nothing about WebGL identity.

| Run | Change | Street | Walk | Return | Street error | Reference | Canvas changes | Screen changes | Max |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| gl | WebGL | 14.4 | 15.2 | 14.3 | — | — | — | — | — |
| base | WebGPU control | 37.9 | 39.2 | 36.9 | 1.23760 | — | — | — | — |
| base2 | Repeat control | 37.3 | 39.1 | 36.2 | 1.23760 | base | 0 | 0 | 0 |
| paired | Two fractional viewports | 33.3 | 34.4 | 32.1 | 0.21715 | base | 5648263 | 5050093 | 202 |
| slope | Estimate depth from four samples | 36.0 | 37.1 | 35.5 | 1.26013 | base | 1769001 | 1572961 | 126 |
| ledge | Draw window frames once | 38.0 | 40.1 | 36.5 | 1.23740 | base | 208 | 208 | 88 |
| canopy | Solid leaf coverage | 40.8 | 43.0 | 39.3 | 1.23760 | base | 1 | 0 | 1 |
| leafglass | Combine leaves and window fix | 37.2 | 41.1 | 37.7 | 1.23740 | canopy | 208 | 208 | 88 |
| alpha | More certified opaque textures | 40.1 | 41.8 | 38.9 | 1.23740 | leafglass | 11 | 11 | 12 |
| detail | Extra depth on all detail | 40.2 | 43.3 | 38.0 | 1.23763 | base | 75 | 73 | 51 |
| allbut | Extra depth except skyline | 41.2 | 44.7 | 40.4 | 1.23744 | leafglass | 89 | 88 | 68 |
| cut | Extra depth on masked materials | 39.7 | 41.0 | 39.0 | 1.23742 | leafglass | 16 | 16 | 53 |
| solid | Extra depth on solid detail | 43.0 | 44.0 | 40.8 | 1.23742 | leafglass | 63 | 62 | 68 |
| mirror | Only in reflections | 39.6 | 43.1 | 39.0 | 1.23740 | leafglass | 0 | 0 | 0 |
| eye | Only in the eye | 43.1 | 44.8 | 41.8 | 1.23742 | leafglass | 63 | 62 | 68 |
| width | Calculate window width before branching | 43.4 | 45.2 | 41.5 | 1.23725 | leafglass | 226 | 226 | 121 |
| center | Paired with leaves and window fix | 34.6 | 35.7 | 33.1 | 0.21715 | paired | 0 | 0 | 0 |
| pairDepth | Paired with solid depth | 36.7 | 36.1 | 33.4 | 0.21715 | center | 0 | 0 | 0 |
| inpass | Depth in the color pass | 44.0 | 47.4 | 40.6 | 1.23725 | width | 0 | 0 | 0 |
| prime | Restore window depth | 43.6 | 46.2 | 40.9 | 1.23725 | width | 0 | 0 | 0 |
| fast | Integrated depth and leaves | 43.5 | 46.0 | 43.4 | 1.23725 | inpass | 0 | 0 | 0 |
| precise | Same build, paired | 35.7 | 37.2 | 35.2 | 0.21715 | center | 0 | 0 | 0 |
| sprites | Center sky and sprite attributes | 36.4 | 38.5 | 36.1 | 0.20668 | precise | 332850 | 308040 | 21 |
| towers | Specialized skyline shader | 44.0 | 47.4 | 43.2 | 1.23725 | fast | 0 | 0 | 0 |
| paper | Loose paper response | 44.0 | 47.7 | 44.2 | 1.21226 | fast | 559340 | 465137 | 154 |
| pairPaper | Loose paper, paired | 37.7 | 39.3 | 36.1 | 0.19013 | precise | 552451 | 462098 | 154 |
| retained | Two print sizes | 43.7 | 44.5 | 40.3 | 1.23725 | fast | 0 | 0 | 0 |
| basic | Unlit material support | 45.0 | 47.8 | 44.4 | 1.20490 | paper | 8056 | 7737 | 206 |
| pairBasic | Unlit materials, paired | 37.0 | 38.7 | 36.0 | 0.18148 | pairPaper | 7663 | 7350 | 206 |
| final | Integrated build | 43.5 | 46.5 | 43.1 | 1.20490 | basic | 0 | 0 | 0 |
| fidelity | Integrated build, paired | 36.6 | 38.5 | 35.6 | 0.17100 | pairBasic | 333139 | 308078 | 21 |

The four-sample depth estimate made the image worse. The wider texture classification and masked-depth trials introduced new differences. Those were discarded. The in-pass version reproduced the separate solid-depth pass on all 16 checks. Removing the window exception and skipping batches with no visible solids retained those pixels.

Rapid jumps in the timing page give very different results from the fresh suites. For example, the second pavement step after a night scene has mean canvas error 103.41 in the optimized build. Exposure history carries across these jumps and the two backends meter light differently. That makes this sequence useful for detecting transition errors and unsuitable as a substitute for a fresh close-up capture. The exact cause needs a controlled comparison of meter input and adaptation state.

[All trial image differences](webgpu-street-steps.csv) · [Frame timing, including stalls and memory samples](webgpu-street-timing.csv)

## Three laps with GPU timestamps

Each lap used the [nine lighting views](../tools/profile/lighting-timing.json) in order for 45 frames per view without reloading. All 27 blocks returned GPU timestamps. The [per-view data](webgpu-street-route.csv) records CPU submission, frame gaps, pass durations and tracked allocation size in MiB. The profiler measures overlapping GPU passes. Use the union of timestamp intervals for covered time and keep pass times separate.

On the first street block the median measured GPU coverage was 16.65 ms. The eye alone measured 12.39 ms, wet reflection 4.78 ms, east window 3.41 ms, west window 2.29 ms and post-processing 9.04 ms. Their work overlaps. The first street p95 for GPU coverage reached 20.05 ms.

| Lap | Allocations on return, MiB | Sunset worst gap ms | CPU submission at that gap ms | GPU coverage ms | Cube ms | Flat worst gap ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 707.15 | 137.2 | 136.8 | 38.73 | 24.84 | 117.3 |
| 2 | 759.53 | 128.2 | 127.9 | 38.67 | 24.64 | 89.5 |
| 3 | 811.91 | 135.5 | 135.1 | 43.58 | 29.10 | 87.3 |

The sunset spike landed on the first interval on all three laps. All six cube faces refreshed in that frame. CPU submission includes blocking. The flat spike landed on interval five without a cube refresh. Neither disappeared on a warm return. Each repeated lap created exactly 557 textures and 54,924,865 more logical bytes, with stable buffer storage. The meter subtracts explicit destruction and cannot observe browser garbage collection. This measures allocation churn and gives an upper bound on the retained resources it tracks. Physical GPU residency was not measured.

### Isolating the texture and redraw costs

Individual print timings on the second version identified the 1200 × 1200 `handy` sheet. Entering the apartment spent 93.4, 70.0 and 67.0 ms painting labels. Switching back at sunset spent 67.7, 56.6 and 61.3 ms painting them again. This led to a narrower change than caching every print.

| Trial | Same end screens vs baseline | Apartment worst gap by lap, ms | Sunset worst gap by lap, ms | Tracked MiB at the three returns |
| --- | ---: | --- | --- | --- |
| Original allocations | 27/27 | 117.3 / 89.5 / 87.3 | 137.2 / 128.2 / 135.5 | 707.1 / 759.5 / 811.9 |
| Reuse both GPU sizes | 27/27 | 113.6 / 88.8 / 86.3 | 135.6 / 125.4 / 138.4 | 695.1 / 695.1 / 695.1 |
| Also skip redraw before shrinking | 25/27 | 99.1 / 78.0 / 80.7 | 69.9 / 68.7 / 73.2 | 695.1 / 695.1 / 695.1 |
| Skip redraw and keep label sheet | 22/27 | 85.7 / 66.6 / 70.2 | 74.2 / 74.5 / 69.2 | 695.1 / 695.1 / 695.1 |
| Reuse both GPU sizes and keep label sheet | 27/27 | 86.9 / 71.3 / 74.6 | 69.1 / 67.5 / 69.0 | 695.1 / 695.1 / 695.1 |

Skipping a redraw of the full sheet before shrinking changed 75 and 91 pixels at the threshold on laps two and three. That shortcut stays out. The last row isolates the retained change on the same shading as the first. These are hashes of end-of-view screenshots, one per 45-frame block. The separate capture suites check canvas and screen at every step. See the [cache tests](webgpu-street-caches.csv) and [timing rows](webgpu-street-timing.csv).

### Integrated three-lap check

With the material and sky changes enabled, tracked allocations again stayed at **695.075 MiB and 2,699 textures** after each return. Worst apartment gaps were 79.9, 68.4 and 61.9 ms. The sunset transition took 75.1, 66.5 and 58.3 ms. As expected after the material fixes, nine of the 27 final screens match the original allocations trial exactly. Use the isolated comparisons above to judge the caches. This allocation change retains a second GPU size for prints that have switched. The route plateau only covers the rooms visited here.

In the [integrated route](webgpu-street-final-route.csv), across the six street blocks, median covered GPU time ranged from 16.45 to 16.84 ms and p95 from 20.51 to 22.68 ms. Eye color took 11.34–11.73 ms at the median, the wet view 4.72–4.85 ms and the two window views 2.29–2.42 and 3.41–3.54 ms. Post-processing took 8.91–9.24 ms with substantial overlap. Even median GPU time leaves almost no room in the 60 FPS budget. The next speed work should target repeated shading, lens processing and CPU submission together.

## Build and play checks

Both experimental builds succeeded and all 124 automated tests passed. The browser checks ran with `?check` and `?check&paired` after updating the test harness to recognize combined flags. Both passed the 92 hiding spots and route checks, resized to 987 × 653 and rendered 120 frames at 1920 × 1080. After deliberately losing the WebGPU device, both resumed on a valid WebGL canvas. These interactive checks used keyboard turns and different visible camera sets. Use the fixed replay above for FPS comparisons.

The local slider at `.local/pace/comparison.html` shows the last step of each of 21 views. It lets you compare WebGL or the previous WebGPU build against the current default or paired mode. All 84 combinations loaded two full-size images, and the divider passed a keyboard check. The slider depends on local capture directories. The linked CSV files retain the measurements independently.

## Repeat the measurements

Follow the [live profiler guide](../tools/profile/live-gpu.md). Run browsers serially. For the second sampling mode, repeat the timing and capture commands with `--paired`. The saved trial rows use local experimental builds. The following commands measure the current source.

```sh
npm run build:webgpu
node build.mjs --test --webgpu
node --test tools/profile/test.mjs tools/profile/gpu-meter.test.mjs tools/asset-lab/*.test.mjs tests/*.mjs
node tools/profile/sample-grid.mjs
node tools/profile/live-gpu.mjs --modes prepass --gpu-meter --frames 45 --step-ms 16.666667 --views tools/profile/lighting-timing.json --laps 3
node tools/profile/live-gpu.mjs --modes webgl,prepass --frames 180 --step-ms 16.666667 --views street,walk,street-repeat
node tools/profile/live-gpu.mjs --modes direct,prepass --capture-only --frames 2 --views tools/profile/cameras.json
node tools/profile/live-gpu.mjs --modes webgl,prepass --capture-only --frames 3 --views tools/profile/lighting.json
node tools/profile/workbench.mjs "$LIGHTING_CAPTURE"
node tools/profile/live-gpu.mjs --modes webgl,prepass --capture-only --frames 6 --views tools/profile/replay.json
node tools/profile/live-gpu.mjs --modes webgl,prepass --capture-only --frames 3 --views tools/profile/ground.json
node tools/profile/live-gpu.mjs --modes prepass --frames 90 --step-ms 16.666667 --views street,walk,street-repeat --size 1920x1080
node tools/profile/live-gpu.mjs --browser firefox --modes prepass --frames 90 --step-ms 16.666667 --views street,walk,street-repeat
```

Run `node tools/profile/live-diff.mjs "$BEFORE" "$AFTER" --exact` on saved capture directories. Specify `--from webgl` for a WebGL reference. Both mode selectors default to `prepass`. The comparison verifies PNG hashes, browser, control state and resolution before scoring.

## Remaining priorities

1. Reduce the remaining 70 ms spikes at time-of-day transitions. Measure CPU submission around each cube face and the remaining expensive print recipes separately. Preserve the seven-sheet update order and every requested light change.
2. Measure a material-ID and depth buffer for visible opaque surfaces in the eye and reflections. Preserve edge samples, mip derivatives and blending. Recheck animated foliage and the wet view in motion.
3. Feed identical resolved color and depth through both post-processing paths. Compare the meter input, exposure history and final grade on the same simulation steps. Track tiny-scale shading separately.
4. Repeat the full route and camera sequence after each change. A pass requires zero canvas and composed differences and frame gaps within the 16.67 ms budget.
