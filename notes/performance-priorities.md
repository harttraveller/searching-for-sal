# Searching for Sal performance priorities · 19 December 2026

**Spatial simulation #9 and storefront reflections, 21 December.** [Profiling and visual checks](webgpu-spatial.md) cover nearby mechanisms, prints and interaction targets plus a separate restoration of the previous window resolution. The three systems took 35% less CPU time in the diagnostic. The repeated street route averaged 57.62 → 57.29 FPS with sharper reflections and more gaps above 20 ms. Both changes were approved in playtesting and merged through `codex/webgpu`, `optimization-pass` and `fix-reports` into `main`. Load `?compactWindows` for the old resolution.

**GPU visibility and deferred material evaluation #8, 21 December.** [Profiling and visual checks](webgpu-visibility.md) cover the first trial on `codex/gpu-visibility`. The paired street route improved from 53.94 to 54.58 FPS. Both turns improved, though the walking leg was slightly slower. Approved and merged into `codex/webgpu` at `67f4012`. Press **O** to compare.

**Incremental lighting #7, 21 December.** [Shadow updates and reflection comparisons](webgpu-incremental-lighting.md) were approved in playtesting and merged into `codex/webgpu` at `19900be`. Press **J** to compare during a turn near sunrise or sunset. The accelerated sunset street replay improved from 54.5 to 58.3 FPS. The ordinary street replay was already near 60.

**Adaptive shading #6, 21 December.** [Timing and visual comparisons](webgpu-shading.md) cover the street, shopfronts, the return to full detail and all four sizes. Approved in playtesting and merged into `codex/webgpu` at `b41f40c`. Press **I** to compare.

**Depth images #5, 21 December.** Both trials are on hold. Garden grass remains on `codex/depth-impostors` at `b899935`. Distant people in reflections remain on `codex/dense-depth-images` at `68eba9a`. Neither change is in #6.

**Scenery #4, 21 December.** [Adaptive cars, wheels and leaf litter](webgpu-scenery.md) and [faster loading](webgpu-scenery.md#loading) were approved and merged into `codex/webgpu` at `7a59d18`. The 1080p street sample drew 3.1% fewer triangles. Loading was about two seconds faster on this Mac. **K** compares the scenery rules.

**Character geometry #4, 21 December.** [Adaptive character geometry](webgpu-figure-detail.md) was approved in playtesting and merged into `codex/webgpu` at `1a601e5`. The 1080p street sample drew 9.3% fewer triangles. Use **L** to compare with full figure detail. The [visual comparisons](webgpu-figure-detail.md#visual-checks) cover all four sizes.

**Current development branch, 21 December.** On `codex/webgpu`, the [longer street walk](webgpu-street-pacing.md) exposed two expensive paper redraws and a burst of texture uploads after a turn. The worst gap on the walking leg fell from 127–132 ms to 28.8 ms at 1080p on the M2 Max. The first camera jump remains slow. See the [next priorities](webgpu-street-pacing.md#next-priorities).

The earlier [street hitch investigation](webgpu-street-hitch.md) covers the first playable frames, turning from spawn, hidden prints, character shadow costs and texture eviction. The branch also includes the WebGPU-only renderer, temporal reflections, Gemini's performance changes, the Windows startup safeguards and the [shop glass optimization](webgpu-shop-glass.md).

**Windows freeze follow-up, 21 December.** Firefox acquired a device. A subsequent full load timed out around 80%. The [updated loader](windows-startup.md#slow-load-at-80) continues waiting for slow jobs and keeps Stop and Escape available. Windows validation is still open.

**21 December update.** The [performance pass and regression checks](webgpu-performance-fixes.md) cover startup, street frame times, miniature paint, window visibility, adaptive resolution, Asset Studio and remaining Windows risks.

**20 December update.** The [WebGPU-only migration](webgpu-independent.md) removes WebGL startup and cutaways, measures the remaining frame-time and memory costs and records the Windows freeze follow-up. The older entries below describe earlier builds.

The [temporal reflection experiment](webgpu-temporal.md) measures the first change under perceptual review. It is now integrated. See the [previous reflection pass](webgpu-reflections.md) for the baseline renderer, the [street performance and sampling report](webgpu-street.md) for antialiasing and the [lighting report](webgpu-lighting.md) for shadow restoration.

See the [earlier street benchmarks and pixel checks](webgpu-performance.md) for the restored reflection cube, camera depth passes, GPU timestamps and memory measurements.

**WebGPU follow-up.** See the [image comparisons and updated timings](webgpu-parity.md) for miniature ground detail, Firefox support, the cost of matching shadows and the source of the mail-tube stalls.

**WebGPU experiment.** The [live GPU-driven renderer](webgpu-renderer.md) now runs gameplay with lighting, reflections, compute visibility and cached indirect commands. The [original fixed street replay](../tools/profile/webgpu.md#measured-results) tested 5,387 unchanged Three.js draws. WebGL 2 was the default at this stage.

**Round 3.** [Street rendering and asset review](asset-optimization.md) covers the resize fix, reflection and wildlife trials, exact geometry checks and the [2,291-builder review table](asset-review.tsv). That release used WebGL 2 and the original wildlife detail.

**Street investigation.** [Black flashes and street frame times](street-performance.md) includes the captured blank frame, a resize-order test and separate measurements of reflections, moving batches and characters.

The [Three.js audit and asset review plan](threejs-audit.md) maps all 100 Utsubo tips to the game and proposes a first test on shared wildlife geometry.

**The 60 FPS goal remains open.** The latest build culls static geometry in the main view, skips work hidden above the mail tubes, reuses lamp casters and removes unused shadow storage. The [10× paths](#paths-to-a-tenfold-improvement) remain research goals.

## Implementation results

Round 2 continues the [ranked experiments](#ranked-experiments) from step 5. The first three measurements include a trial of reflection culling. The playable build keeps the original reflection path because it delivered steadier frame intervals at the shop. Round 1 covers steps 1–4.

## Round 2 · Camera visibility and shadow maps

### Playable build against the round 2 control

**Mail was the clearest win.** The final build delivered 34.0 FPS there, up 28% from 26.5. The median reached 16.7 ms, but 12 of 60 frames still took over 34 ms. The street pan regressed slightly in this pair. A steady 60 FPS requires a frame every 16.67 ms.

| View | FPS before → final | p95 interval, ms | Mean GPU time, ms | Frames ≤16.8 ms out of 60 |
| --- | ---: | ---: | ---: | ---: |
| Street pan | 12.0 → 11.8 | 100.0 → 100.0 | 49.1 → 49.4 | 0 → 0 |
| Shop threshold | 19.9 → 20.2 | 83.4 → 83.3 | 36.5 → 36.8 | 11 → 11 |
| Mail | 26.5 → 34.0 | 66.8 → 66.7 | 25.0 → 23.1 | 19 → 37 |
| Night apartment | 25.4 → 25.5 | 83.3 → 83.3 | 28.4 → 27.9 | 22 → 23 |
| Street still | 12.8 → 12.6 | 83.4 → 83.4 | 72.7 → 69.3 | 0 → 0 |
| Repeat pan | 11.8 → 11.6 | 100.0 → 100.1 | 48.5 → 48.9 | 0 → 0 |

In the six-view run, throughput went **16.06 → 16.27 FPS**, mean interval **62.27 → 61.48 ms**, mean callback work **52.79 → 52.06 ms**, mean GPU **43.35 → 42.57 ms** and frames over 34 ms **265 → 252** of 360. Both p95 intervals were 100 ms. The 16.8 ms count allows for browser timestamp rounding. World startup took **21.821 → 20.773 s** and lighting **4.185 → 2.615 s**. Packaging took **396 → 423 ms**. The separate route check overlapped the start of the final build, finishing before the measured frames. See the isolated repeat below.

**Isolated repeat over 180 frames per view.** The first three views ran alone, with the same total pan spread over three times as many frames. Compare only within this pair (`long-before` and `long-final`). All 540 GPU samples returned on each side.

| View | FPS before → final | Median interval, ms | p95 interval, ms | Frames over 34 ms | Mean callback work, ms | Mean GPU, ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Street pan | 11.6 → 11.5 | 83.4 → 83.4 | 100.0 → 100.0 | 179 → 180 | 83.4 → 84.4 | 49.1 → 48.6 |
| Shop threshold | 19.4 → 19.8 | 50.0 → 50.0 | 83.4 → 83.4 | 120 → 116 | 33.2 → 31.5 | 36.1 → 35.9 |
| Mail | 24.7 → 34.6 | 33.4 → 16.7 | 66.7 → 66.7 | 80 → 40 | 24.5 → 14.2 | 25.9 → 20.8 |

Throughput across these three views rose **16.81 → 18.04 FPS**. Mail reached the 16.8 ms cutoff on 125 of 180 frames, up from 51. It submitted 635 fewer calls and 1.86 million fewer triangles per frame. The overall p95 stayed at 100 ms. Lighting took **3.659 → 2.504 s**, world startup **21.934 → 20.024 s**, packaging **351 → 341 ms**. The peak tracked allocation fell from 540.5 to 528.6 MB. At the end of the mail view the control had 2,470 textures and 36.7 MB of image backing. The release had 2,352 textures and 82.2 MB of image backing. Fewer submitted materials can leave painted canvases pending upload. The image backing increase matters, and the tracked GPU delta cannot measure the shadow attachment saving.

**Next for 60 FPS.** The final six-view run's street pan still submitted 5,336 calls and 12.79 million triangles per frame, down from 5,420 and 13.03 million. Its 84.0 ms of callback work and 49.4 ms of GPU work can overlap. Each separately exceeds the budget by a wide margin. Prioritize proving whole street and reflection groups invisible through real window openings, then reducing submission cost for the remaining runs. Repeat the shop latency checks with each reduction. The mail roof proof can be extended to the sides and floor after checking actual coverage at joints and openings.

### Mail tubes and frame pacing

**Kept the first part of [path A](#path-a--prove-invisibility-before-submitting-work).** [The builder](../src/underways.js#L490) registers the actual uncut metal arches between mail stations. The central 21 of 23 panels overlap and extend below the 8 mm visitor's eye. [The visibility test](../src/visibility.js#L379) checks near-plane clearance, pixel scale, eye position and every panel's participation after the distance sort. An upward ray from the permitted strip hits the metal within 30 mm of transverse travel unless it exits the run first. Bound the entire piece against that exit, leaving 20 mm of extra room at each end. Only ordinary opaque, depth-tested static pieces at least twice as far away qualify. Keep the tube, junctions, moving objects, masks, transparent surfaces and shadows. The optimization stands down outside the narrow proven region.

With culling still applied to both the eye and reflected cameras, the mail view went from **26.9 to 34.6 FPS**, mean callback work **20.9 → 13.6 ms**, mean GPU **26.4 → 21.9 ms**, and main calls **1,314 → 821**. The median interval fell **33.3 → 16.7 ms**, p95 stayed at 66.7 ms and frames over 34 ms fell **22 → 14** of 60. Across all views this step moved throughput **16.35 → 16.78 FPS**, mean work **51.52 → 50.04 ms** and mean GPU **41.73 → 41.69 ms**. The aggregate p95 stayed at 100 ms.

**Kept the original meter.** In a separate branch off step 7, starting the 8 × 8 read immediately after resolving the main image put its fence ahead of the lens and ambient passes. The shop copy went from 88.7 to 92.1 ms on average. Shop p95 remained 116.7 ms and mean GPU time across the six views rose from 43.52 to 51.15 ms. Throughput of 16.16 → 16.41 FPS was insufficient reason to keep that change.

**Removed extra mirror culling.** An instrumented pair compared the mail optimization with and without reflection trimming. Trimming both produced 16.68 FPS overall against 16.57 with the eye alone. The shop reached 21.2 against 20.2 FPS, but p95 interval grew from **83.4 to 116.7 ms**, p95 callback start gap from **123.8 to 153.9 ms**, and mean meter copy from **60.0 to 93.0 ms**. The eye-only version also delivered a better mail result in this pair, 34.6 against 32.1 FPS. Prefer the shorter long frames. Preserve existing mirror refresh, crops, quality and per-pass distance selection.

### Initial experiments in priority order

The starting point is the playable build from round 1. Chrome 159.0.8154.112, Apple M2 Max, Metal, 1280 × 720, quality 1, audio on. Each timing column adds one change. Each uses five warmups and 60 measured frames per view, CPU sampling off, with all 360 GPU samples returned. FPS is total frames divided by the sum of the intervals. Treat the small differences as noisy.

| Metric | Before | 5 · Camera culling | 6 · Lamp lists | 7 · Depth only |
| --- | ---: | ---: | ---: | ---: |
| FPS | 16.06 | 16.53 | 16.31 | 16.35 |
| Mean frame interval, ms | 62.27 | 60.51 | 61.29 | 61.15 |
| p95 interval, ms | 100.0 | 100.0 | 100.0 | 100.0 |
| Frames ≤16.8 ms, allowing for timestamp rounding | 52 | 72 | 74 | 74 |
| Frames over 34 ms | 265 | 252 | 257 | 253 |
| Mean callback work, ms | 52.79 | 50.43 | 51.62 | 51.52 |
| Mean GPU time, ms | 43.35 | 42.81 | 41.96 | 41.73 |
| Light and shadow, s | 4.185 | 3.883 | 2.584 | 2.518 |
| World ready, s | 21.821 | 22.113 | 20.655 | 20.638 |
| Packaging, ms | 396 | 376 | 370 | 355 |

Each cell below is **FPS / p95 interval in ms / mean callback work in ms**.

| View | Before | 5 · Camera culling | 6 · Lamp lists | 7 · Depth only |
| --- | ---: | ---: | ---: | ---: |
| Street pan | 12.0 / 100.0 / 81.5 | 12.0 / 100.0 / 81.1 | 11.8 / 100.1 / 83.8 | 11.9 / 100.1 / 83.6 |
| Shop threshold | 19.9 / 83.4 / 31.0 | 22.1 / 116.7 / 25.8 | 21.6 / 116.6 / 26.9 | 21.3 / 116.7 / 27.8 |
| Mail | 26.5 / 66.8 / 21.4 | 25.5 / 66.7 / 22.0 | 26.3 / 66.8 / 22.0 | 26.9 / 66.7 / 20.9 |
| Night apartment | 25.4 / 83.3 / 26.5 | 26.9 / 66.7 / 22.6 | 26.5 / 83.3 / 23.3 | 26.5 / 83.3 / 23.8 |
| Street still | 12.8 / 83.4 / 75.1 | 13.3 / 83.4 / 71.3 | 13.0 / 83.4 / 73.2 | 13.0 / 83.4 / 72.6 |
| Repeat pan | 11.8 / 100.0 / 81.1 | 12.0 / 100.0 / 79.8 | 11.9 / 100.0 / 80.5 | 12.0 / 100.0 / 80.4 |

**The 60 FPS budget is 16.67 ms.** After step 7 the street pan still spent 83.6 ms in the callback and 50.6 ms on the GPU on average. These overlap. Even the least expensive view averaged 26.4 ms on the GPU. A separate pair repeated the round 2 control and step 7 in reverse order, with meter timing enabled. It gave 16.28 FPS before and 16.16 after. The lighting stage fell from 3.984 to 2.510 s in that pair. The evidence supports a startup saving and specific reductions in submitted work. It does not establish a sustained overall FPS gain.

### What changed

**5. [Per-camera culling](../src/visibility.js#L418).** In this initial trial the eye and each cropped reflection read the four side planes from their own final projection. For fixed batches, reuse the sorted bounds, include alternate shapes and a conservative vine sway allowance, and trim only an invisible suffix. Skip moving rigs and other unbounded shader motion. Restore visibility and counts even on failure. No instance reorder, extra upload, shadow culling, resolution change or change to detail selection.

| Four fixed steps per view | Mean calls before → after | Mean triangles before → after | Reduction |
| --- | ---: | ---: | ---: |
| Street pan | 5,391 → 5,133 | 12,852,431 → 12,288,746 | 4% |
| Shop threshold | 1,203 → 816 | 5,543,588 → 3,677,441 | 34% |
| Mail | 1,385 → 1,310 | 5,224,719 → 4,948,905 | 5% |
| Night apartment | 1,487 → 1,087 | 5,215,034 → 3,926,430 | 25% |
| Zoom | 639 → 252 | 5,381,489 → 1,765,827 | 67% |
| Door crossing | 543 → 356 | 2,941,629 → 1,601,222 | 46% |

An earlier suffix-only version reached 16.19 FPS. The wider bounds account for coarse geometry and include the moving vine envelope. A separate attempt to compact visible instances into new buffers and pass their original IDs to the shader cut street triangles by about 13%, but **41 of 60 frames changed**. It used 10.6 MB more tracked storage and reached only 16.13 FPS. Rejected.

**Frame pacing needs work.** At the shop, callback start gaps over 50 ms fell from 19 to 14 of 59 after culling, but their p95 rose from 120.9 to 149.8 ms. In the reverse-order pair the mean 256-byte meter copy took 56.2 ms before and 88.7 ms after step 7. All 18 and 12 gaps over 90 ms respectively contained one of these copies. The CPU can queue more GPU work before a read. Reducing geometry alone did not fix that wait.

**6. [Lamp bake](../src/render.js#L2071).** Update scene transforms once while only the cameras move. Gather per-room lists in original scene order, including shared floors and separate stair sections. Street lights retain the full list. Restore the scene and render flags in a finally block. Scene updates fell **1,083 → 1**, top-level visits **14,278,272 → 349,743** and lighting time **3.883 → 2.584 s**. A separate probe matched every one of the 21,299,200 D16 texels, all 1,083 views, world transforms, the seed and the order of 121,790 draws. Simulated runs also compared 1,872 views and checked recovery after interrupted draws.

**7. [Depth-only shadow storage](../src/depth-map.js).** Keep the original D16 textures, sampler state, clears and viewports. The lamp, sun and window atlases never sample their R8 outputs. On supported framebuffers this removed **32,876,800 bytes** of nominal color storage. A probe inspected actual formats and attachment identities and matched the 65,753,600 bytes of depth data across all three atlases, including a forced fallback to the original R8 targets. The sampler check first recovered all 65,536 possible depth codes. Recheck Three's external framebuffer behavior and private texture handle when upgrading from r187.

Tracked GPU allocations still peaked at 529.3 MB in the four initial runs. The meter omits these mutable R8 allocations. Do not subtract 32.9 MB from that total or claim the 500 MB goal is met. The release mail view still held the 23.04 MB canvas for `hallPostSheet`. Uploading it speculatively would add about 7.68 MB of GPU storage and could introduce a stall. Leave print promotion unchanged for now.

### Round 2 image verification

**The standard and mail suites passed. The extended suite was unstable.** One complete 60-frame comparison matched at zero tolerance. The separate default Chrome runs did not. Across two captures of each version per rendering mode there was no frame where both controls agreed and both releases agreed on a different image. This distinction matters for diagnosis. A failed comparison still counts as a failure.

- **Mail coverage.** For both the initial tube trial and the final build, all 55 frames in [11 route views](../tools/profile/mail.json) matched step 7, including turns, looking at the roof, walking along the east tube, both sides of the crossing, a station approach, off-axis, night, zoom and pixel art. Mail triangles fell 29% and zoomed mail triangles fell 64%. Near the junction they rose by 2% because the safety check keeps the tube geometry intact. The standard replay also matched 54/54.
- **Standard Chrome.** The original [nine-view replay](../tools/profile/replay.json) matched **54/54** frames at each step, comparing culling to the round 1 playable build, then comparing each subsequent step to its predecessor. The resolved WebGL buffer, decoded screen including the HUD, dimensions, quality and meter state matched exactly. The rejected earlier meter and the final release also matched 54/54. Directly against round 1, the final build submitted 2% fewer street triangles, 26% fewer at the shop, 32% fewer in the mail tube and 60% fewer at 5.2× zoom.
- **Additional camera checks.** The [15-view replay](../tools/profile/cameras.json) with software Canvas 2D and Metal WebGL deliberately includes a grazing facade, night reflections and a steep upward view. The first two unchanged controls matched. Two additional unchanged runs each differed on frame 46, the third night-reflection frame, by one level in one channel at different pixels. Against the initial control the culling, lamp and depth builds matched **59, 60 and 59 of 60**. The culling build matched unchanged `control4` exactly, including blue at (1227, 388). The depth build matched unchanged `control3` exactly, including green at (1146, 384). Isolating culling to the eye or the mirrors reproduced the same output as `control4`. A concurrent culling repeat matched the original raw buffers but changed the avatar region of all 60 screenshots. This run failed the screen comparison. No differing pixels were masked. These observations establish variation in the controls, with no guarantee of bitwise repeatability on every run or device.
- **Software Canvas 2D on the final build.** Against the first control, `camera-steady` matched all 60 WebGL buffers and meter readings, but only 28 screenshots. Across 32 frames, 63 pixels differed by one level at five fixed screen positions. A fresh baseline (`camera-control`) matched the original. The second final replay (`camera-final`) reproduced those differences and the two variable night-reflection pixels, for 65 changed screen pixels and 59/60 matching raw buffers. Both runs failed the strict comparison. The five recurring differences are confined to the composited screen.
- **Control for those screen differences.** Loading the unchanged sources again (`paired-base`) reproduced all 63 one-level differences at the same five sites and matched the release capture `camera-steady` on **60/60** raw buffers, screens and meter readings. The second page with the release (`paired-steady`) switched back on those five sites and varied at the two night pixels. This pair still failed 32 screen comparisons and one raw comparison. The unchanged game itself can produce different output even with software Canvas 2D.
- **Extended suite in default Chrome.** Across separate launches, 50/60 WebGL buffers and 54/60 screens matched. The six differing screens each had a single red channel off by one level on the street. A repeat of the unchanged game reproduced all ten raw differences and the six screen differences, plus three other frames looking up. With fresh pages in one browser, the two builds matched 49/60 in both streams. The 11 changed screenshots differed at 23 pixels in total, at most two channel levels. Eight of these frames also differed between two releases of the same code. All 60 exposure states matched throughout. No successful default Chrome comparison of the entire expanded suite was observed.
- **Gameplay.** All 18 Node tests passed. In Chrome the rebuilt game handled walking, zoom, shrinking and growing, pixel mode and the sound toggle with no browser error. All 92 hiding spots passed collision, route and tag checks. The game also passed the shop, doorway, stair, transport, crossing, walker and pose checks. The audio waveform was not compared.

Timing captures are under `.local/profiles/round2/` in `before`, `after-bounds`, `after-rooms` and `after-depth`. The reverse-order capture used `meter-depth` and `meter-before`. Standard comparisons use `normal-cull`, `normal-rooms` and `normal-depth`. Additional captures use `ref`, `repeat`, `control3`, `control4`, `bounds-exact`, `room-exact` and `depth-exact`. For the later trials see `after-tube`, `meter-leading`, `meter-eye`, `meter-both`, `after-steady`, `normal-tube`, `normal-leading`, `normal-steady`, `tube-ref`, `tube-pixels`, `tube-steady`, `camera-steady` and `checks.json`. The later full camera checks use `camera-control`, `camera-final`, `gpu-control`, `gpu-final` and the `paired-*` directories. The atlas probes are in `.local/lamp-candidate/` and `.local/memory-candidate/`.

## Round 1 · Empty batches and pen fitting

This round starts from `383a04b`. Its game sources match the original profile. The fresh control ran slower than the historical baseline, so use the **within-round** comparisons below. I measured one change at a time on Chrome 159.0.8154.112, Apple M2 Max, Metal, 1280 × 720, quality 1, audio enabled, five warmups and 60 live frames per view with CPU sampling off. The GPU timer returned 360 samples per run. Starting with the empty-batch run I also timed the meter's existing buffer copies. The separately recorded pixel replays include no timing results.

### Results for the playable build

| Metric | Original | After empty batches | After pen fitting |
| --- | ---: | ---: | ---: |
| Throughput, 360 frames / total elapsed | 15.69 FPS | 15.86 FPS | 16.04 FPS |
| Mean frame interval | 63.75 ms | 63.05 ms | 62.36 ms |
| p95 frame interval | 100 ms | 100 ms | 100 ms |
| Frames over 34 ms | 282 | 269 | 271 |
| Mean callback work | 55.87 ms | 53.87 ms | 52.91 ms |
| Mean GPU time | 42.92 ms | 42.39 ms | 42.83 ms |
| World ready | 22.553 s | 22.399 s | 21.855 s |
| Brick, glass and eight front doors | 12.654 s | 12.355 s | 12.344 s |
| Packaging | 388 ms | 373 ms | 363 ms |
| HTML bytes | 3,906,857 | 3,906,921 | 3,907,021 |

The combined run used **5.3% less callback time** and delivered **2.2% higher throughput**. The overall p95 interval was unchanged. The mail lines slowed from 26.3 to 25.5 FPS and apartment p95 rose from 66.7 to 83.3 ms. A single sequence cannot establish a sustained FPS improvement. Startup varied by more than the isolated lettering saving. In particular the lighting stage alone fell 290 ms after the pen change. Neither edit targets packaging, lighting or GPU memory. Prefer the direct counts and sheet timings for attribution.

### Pixel checks and gameplay

The new [exact replay](../tools/profile/README.md#checking-quality) advances a private build in 50 ms steps, locks quality at 1, fixes the initial hiding place, waits for metering and disables CSS animation and transitions. It hashes the entire resolved RGBA buffer and decoded page capture separately on **every** frame, including the HUD in the second image. Zero tolerance. Each run covers 49,766,400 pixels per image stream across the [nine views](../tools/profile/replay.json), six frames each. These include all four player sizes, still and moving views, reflections, a dusk walk, a night apartment, zoom and pixel art.

- **Default Chrome.** Against the original `pixels0`, both the empty-batch pass (`pixels1`) and the combined build (`pixels4`) matched **54/54** frames in both streams. The combined build also matched step 1 on all 54. Exposure state, actual calls and triangle counts matched throughout.
- **Control variation.** A separate repeat of the original (`control-repeat`) differed on 14 frames. Twelve composited frames had a single pixel off by one channel level. Two additional changes were confined to the raw buffer. A counter-instrumented step 1 repeat (`pixels1-control`) and the rejected reader (`pixels2`) had small differences on the six dusk walking frames. The cache (`pixels3`) matched all 54 frames against `pixels0`. No differing pixels were ignored or rounded. Treat the matches as results for those runs, with no guarantee of repeatability on every browser.
- **Repeatable second control.** With `--exact --cpu-canvas` on both sides, Chrome used software Canvas 2D for texture painting and retained Apple M2 Max Metal for WebGL. The original repeat (`cpu-repeat`), step 1 (`cpu1`) and combined game (`cpu4`) each matched the new original (`cpu0`) on **54/54** frames. All buffer and screen hashes, exposure values, submitted calls and triangles matched. This mode produced different textures from default Chrome, so each comparison uses its own control. The playable game and all timing runs use the usual browser settings.
- **Live runs.** Differences in real-time screenshots reached 52% of a starting night view in the timing comparison. Elapsed animation and meter delivery vary. These screenshots cannot compare identical logical frames. The independent replay is the quality check.
- **Gameplay.** All 11 Node tests passed. The rebuilt release handled walking, zoom, shrinking and growing, pixel mode and toggling audio without a browser error. The test build passed 92 hiding-spot collision, route and tag checks, plus doorways, staircases, transport routes, walker paths and pose checks. See `checks.json` in the local run directory. Audio output was not compared sample by sample.

To rerun, capture the unmodified source first, repeat the control and use a fresh output path for each candidate. Keep each mode paired with its own baseline.

```sh
node tools/profile/run.mjs --exact --frames 6 --views tools/profile/replay.json --out .local/control
node tools/profile/run.mjs --exact --frames 6 --views tools/profile/replay.json --baseline .local/control
```

### What changed in play

**1. Kept the empty-batch change.** [Visibility](../src/visibility.js#L304) hides only empty leaves it found visible outside rooms, restores them before the eye pass and [cleans up even on exceptions](../src/render.js#L2589). The existing room and detail switches still apply. Across 54 fixed frames, empty scene setup attempts dropped **59,749 → 366** (99.4% fewer). The six street pan frames alone fell from 14,518 to 54. Actual submissions stayed at 158,513 calls and 443,435,441 triangles, identical frame by frame. This removes CPU setup without removing visible geometry. Mean callback work fell **55.87 → 53.87 ms**, average interval **63.75 → 63.05 ms**. The latter is a small change within possible run variation. The still street lost 0.13 FPS and apartment p95 rose by one refresh in this pair.

**2. Kept the existing exposure reader.** A private version reused one 256-byte buffer and collected it at the next frame boundary, preserving the 8 × 8 weights and Three's readiness checks. Mean threshold read cost went **54.8 → 56.6 ms**, mail **47.4 → 43.3 ms**. Wall-clock p95 between callback starts improved (threshold 122.7 → 75.5 ms, mail 90.9 → 66.1 ms), but threshold gaps over 50 ms increased from 21 to 29 of 59. More waiting landed in the callback. Mean callback work across all views rose 53.87 → 62.15 ms and two views slowed down. Reject this version.

**3. Deferred the shader cache.** Starting again from step 1, I cached the exact Float32 bits of the eight shared arrays per linked program. The cache forwarded partial writes and refreshed on in-place edits. In matched counter replays, uploads dropped **405,815 → 8,987** (97.8%). Live callback work dropped **53.87 → 23.36 ms**. Throughput rose **15.86 → 17.36 FPS** across the six equal-length samples, but p95 interval rose **100 → 150 ms**. Average street meter copy time rose **8.9 → 152.8 ms**. The measurements are consistent with the CPU queuing more GPU work before readback completed.

A follow-up that deferred the next frame while a reading was pending reduced that copy to 0.95 ms but dropped street FPS to 9.8. A second follow-up copied at the next boundary even when the GPU fence had yet to signal, keeping the bytes private until publication. Average throughput was 15.63 FPS, street p95 rose to 200 ms and the repeat reached 216.7 ms. Both follow-ups failed the timing test. **The cache and both follow-ups remain outside the game.** The prototype and tests are in `uniform/src/uniform-cache.js` and `uniform/tests/uniform-cache.mjs` in the local run directory. The last timing is in `after-early`. Reduce GPU work or isolate readback before revisiting this cache. Require improved long frames alongside the mean.

### Startup and lettering

**4. Retain the shared handwriting surface.** A smaller [fitting pass](../src/handwriting.js#L352) lets the existing outer text measurement and line wrapping run. It skips only direct pen work under an empty clip in [48–50](../src/small/kit-48-50.js#L36) and [49–51](../src/small/kit-49-51.js#L39). Hand-drawn symbols retain their path effects. Textured strokes still reach the shared bitmap. Hall notes use transparent ink and keep their full original path. Twelve trial regions in the hall checks actually changed during fitting.

| Isolated experiment | Result | Decision |
| --- | --- | --- |
| Keep the scratch strokes but skip clipped copies | All 12 whole-sheet and scratch records matched. Painting the 48–50 sheet took 960 → 1,382 ms, then 980 → 1,495 ms in reverse order. | Reject the slowdown. |
| Skip clipped textured strokes on the scratch surface too | Five of 12 records differed, including the 48–50 sheet, its smaller resident image and a later hall redraw. | Reject on pixels. |
| Skip only ordinary clipped pen lines | The 49–51 sheet took 12.5 ms against 21.8 and 20.3 ms in two controls. The 48–50 sheet took 932 ms against 960 and 980 ms. | The clearest saving is about 9 ms on the 49–51 sheet. |

The retained pen change matched **12/12** full records and **234/234** records in a second run including individual note regions before fitting, after trials and after final painting. Sheet checks include the initial image, growth where applicable, resident images, a forced redraw and the shared scratch bitmap. The size, smallest-print measurements and seed must match. The independent checks and startup measurements are under `.local/layout-candidate/`, `.local/layout-fit/` and `.local/layout-pen/`. Their readback runs are unsuitable for timing.

### Live measurements

Each cell is **FPS / p95 interval in ms / mean callback work in ms**. Read left to right for the first change. Final adds pen fitting to Empty. The last three columns are rejected trials. Meter and Cache each branch directly from Empty. Pacing adds a wait to Cache. These timings include frame simulation and driver waits. GPU and CPU times can overlap.

| View | Control | Empty | Final | Meter | Cache | Pacing |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Street pan | 11.5 / 100.1 / 85.4 | 11.8 / 100.1 / 82.8 | 12.0 / 100.1 / 81.4 | 12.0 / 100.1 / 82.9 | 12.2 / 166.6 / 36.1 | 9.8 / 133.3 / 35.1 |
| Threshold | 19.6 / 83.3 / 34.3 | 19.8 / 83.3 / 32.2 | 20.0 / 83.4 / 31.2 | 20.2 / 83.4 / 49.2 | 23.1 / 100.0 / 15.1 | 17.1 / 133.4 / 15.7 |
| Mail | 26.3 / 66.7 / 23.1 | 26.7 / 66.7 / 22.0 | 25.5 / 66.7 / 22.8 | 26.1 / 66.7 / 37.2 | 31.3 / 83.3 / 13.0 | 20.8 / 116.6 / 13.2 |
| Night apartment | 24.3 / 66.7 / 33.0 | 25.0 / 83.3 / 28.0 | 24.8 / 83.3 / 27.2 | 24.0 / 66.8 / 41.1 | 26.5 / 116.6 / 17.1 | 20.1 / 116.6 / 17.3 |
| Street still | 12.8 / 99.9 / 75.4 | 12.6 / 83.4 / 75.6 | 12.9 / 83.4 / 74.5 | 12.7 / 83.4 / 78.2 | 14.5 / 150.1 / 26.0 | 12.2 / 133.4 / 26.3 |
| Repeat pan | 11.5 / 100.1 / 84.1 | 11.6 / 100.1 / 82.6 | 12.0 / 100.0 / 80.3 | 11.8 / 100.0 / 84.3 | 12.3 / 166.7 / 32.9 | 9.8 / 133.4 / 33.7 |

Tracked textures, buffers and targets peaked around 529.3 MB in all six runs. That remains above the 500 MB resource target. Compare the original timing captures locally under `.local/profiles/round1/` in `before`, `after-empty`, `after-pen`, `after-meter`, `after-uniform` and `after-paced`. Snapshot directories there contain the corresponding private builds. The measurements are short runs on one device.

## Historical baseline

Revision `b28301c`. Headless Chrome 159.0.8154.112 on Apple M2 Max using Metal, 1280 × 720 at quality 1, 90 measured frames per case after five warmup draws. All 540 GPU queries returned in the timing run. These are animation callback intervals on one machine. Normal play can reduce resolution under load. The profiler holds it fixed.

| View | FPS | Median / p95 interval (ms) | Frames over 34 ms | Mean main / secondary triangles (millions) |
| --- | ---: | ---: | ---: | ---: |
| Street pan, 1.75 m | 14.3 | 66.7 / 100.0 | 90 | 7.13 / 5.85 |
| Shop threshold, 34 cm | 24.5 | 33.4 / 66.7 | 45 | 2.97 / 2.57 |
| Mail lines, 8 mm | 31.4 | 33.3 / 66.6 | 23 | 5.21 / 0 |
| Apartment at night, 7 cm | 27.6 | 33.4 / 66.6 | 41 | 3.68 / 1.66 |
| Street, fixed camera | 15.1 | 66.7 / 83.4 | 90 | 7.00 / 1.93 |
| Street pan repeated | 12.5 | 83.3 / 100.1 | 89 | 7.13 / 5.85 |

Packaging took **0.34 s**. Building the world in Chrome took **20.77 s**, including 11.52 s for “Brick, glass and eight front doors”, 3.40 s for “Light and shadow” and 2.03 s for “The street”. Defer build pipeline changes. On the street, drawing occupied 66.8 of 68.4 ms of mean callback time. The GPU averaged 37.8 ms and can overlap CPU work. Avoid adding these times or treating submission time as pure CPU cost.

## Ranked experiments

The original ranking follows. See [implementation results](#implementation-results) for the status of all seven experiments. The exposure reader and shader cache still need a solution to the long frames caused by queued GPU work.

### 1. Skip zero-instance batches before Three.js sets up a draw

**Best first change for street FPS.** In a separate 20-frame street pan, 49,043 of 157,172 main and reflection calls to `renderBufferDirect` had zero instances. That's about 2,452 per frame, mostly reflections. Three.js sets up the program before its final zero-count check. These attempts are absent from the GPU draw-call count.

[Visibility](../src/visibility.js#L304) already hides empty room batches. Extend this to eligible non-room batches per pass. Preserve the original visibility of each object, re-evaluate before [the eye pass](../src/render.js#L2589) and restore it even on failure. Keep gameplay visibility, animation, shadow lists and picking intact. Verify identical submitted triangles, moving people and objects reappearing at pass boundaries. Track setup attempts as well as FPS.

### 2. Remove exposure readback stalls

**Highest priority for intermittent freezes.** In a separate run timing only the readback, the 256-byte `getBufferSubData` call averaged 43.4 ms at the threshold and 36.1 ms in the mail lines. All 27 threshold and 24 mail gaps over 50 ms between consecutive callback starts contained a readback. These are wall-clock start times, separate from the table's browser timestamps. Queued GPU work can contribute to the wait.

[Camera metering](../src/photography.js#L286) already uses an asynchronous read and a fence. First test collecting completed reads before submitting more rendering work, reusing the pixel-pack buffer only after its fence signals. Measure callback-start gaps again to catch stalls outside the game loop. If waits persist, prototype GPU-side reduction and adaptation. Preserve the 8 × 8 sample grid, weighting, cadence and [gain response](../src/illumination.js#L347). Compare gain over time through indoor/outdoor transitions, zoom, shrinking and sudden light changes. Reject a fix that moves the stall or adds exposure lag.

### 3. Upload unchanged shader arrays once per program

Eight shared arrays produced 397,630 uploads in 20 street frames. **393,508 repeated the previous value at that uniform location**. Native `uniform4fv` led street self samples. Measure again after item 1 because their costs overlap.

Start with [shop and yard state](../src/weather.js#L52), [headhouse and sun matrices](../src/render.js#L550), then [foot and moving-shadow data](../src/footfalls.js#L15). Cache exact uploaded values or use explicit versions per linked program and context. Invalidate on relink, pass-specific changes and context restoration. Values mutate in place. Object identity alone is unsafe. Keep per-material ink separate. Verify switches, shadow motion, sunset and reflections. Fewer calls may expose a GPU bottleneck.

### 4. Fit handwritten text without painting discarded versions

**First startup experiment.** [`scribe`](../src/handwriting.js#L344) took 5,573 of 12,480 non-idle startup self samples. A counter run found 1,312 of 9,286 line draws inside fitting loops in [48–50](../src/small/kit-48-50.js#L36), [49–51](../src/small/kit-49-51.js#L39) and [the halls](../src/halls/sheet.js#L20). Another opportunity is [canvas sizing](../src/render.js#L80). At least 817 canvases were painted twice at increasing widths. Their first passes totaled about 2.13 s, including necessary measurement. The two counts overlap.

Extract measurement from [`write`](../src/handwriting.js#L538) and paint only the selected size. Keep the exact metrics that feed `finest`, including trial text, or the atlas resolution can change. Preserve seeds, line breaks, pressure, paper grain and strikeouts. Compare final atlas pixels, dimensions and zoomed lettering. Only then extend the approach to canvases whose painters have no other side effects.

### 5. Cull large static batches separately for each camera

[Mirror crops and staggered refresh](../src/mirrors.js#L98) already exist. In four sampled street frames, padded instance boxes outside the four side planes accounted for about 1.33 million main and 0.86 million reflected triangles per frame among the batches checked. This geometric estimate excludes moving rigs and small batches. It cannot prove visibility for shader-displaced vertices.

Test coarse spatial bounds on the largest static box, pole and ledge groups first. Keep a batch when uncertain. Preserve [instance IDs used by wood grain and depth bias](../src/render.js#L601), picking handles, ordering, animation margins and the reflected camera's own frustum. Never cull shadows from the eye's viewpoint. Check slow pans, grazing angles, doorways, close zoom and reflections for popping. Reject splits that increase submission time more than they save.

### 6. Reuse transforms and room draw lists during lamp baking

The [lamp atlas](../src/render.js#L2083) received 1,083 scene renders during startup. The scene had 13,264 top-level children at readiness. Three.js updates scene transforms on each render even when most children are hidden. Lamp shadows accounted for 939 startup samples attributed to the nearest game caller.

Update static transforms once during the synchronous bake and submit only the relevant room casters per tile, following the existing [sun lists](../src/render.js#L2265). Retain distinct street, stair and floor rules, camera updates and all shadow texels. Restore scene state and compare complete depth atlases including cutouts, thin rails and both sides of doors.

### 7. Reduce backing storage without shrinking textures

The profiler’s estimates for textures, buffers and renderbuffers totaled **523–529 MB** across the timing run, already above the [500 MB resource target](../README.md#building-and-checking-the-game). This estimate omits some allocations. Avoid summing browser heap, backing stores and GPU estimates into a process total. A repeated street pan ended within 1.8 MB of its first tracked GPU total. These short runs cannot establish a leak.

- Inspect [print promotion](../src/prints.js#L53) first. Estimated image backing rose from 38 MB on the street to 83 MB underground. [`hallPostSheet`](../src/halls/sheets.js#L8) alone held 23 MB there. Track whether promoted canvases are actually uploaded. Defer unused repaints only if the same full-size pixels are ready before any eye, zoom or mirror can sample them. Check for new first-use stalls.
- The [lamp](../src/render.js#L2133), [sun](../src/render.js#L515) and [window](../src/daylight.js#L24) maps sample depth. Their single-channel color attachments cover 32.9 million texels, roughly 33 MB nominally. Investigate a depth-only framebuffer path with a compatibility fallback. Three.js currently expects a color texture. Confirm actual allocations separately because the budget meter misses `texImage2D` color storage. Keep depth precision, comparisons, dimensions and clear behavior unchanged.

## Paths to a tenfold improvement

The strongest bet is to **compile the block into visibility data and ordered draw commands**. On each frame, answer two questions cheaply. Which commands can possibly matter to this camera? Which consecutive commands can the GPU execute together? Keep every remaining vertex, shader effect, animation and sample. For startup, move deterministic construction off the critical path and retain exactly the products the first frame needs.

| Goal | Baseline → 10× target | What has to change |
| --- | --- | --- |
| Moving street | 69.9 → 7.0 ms per frame | At the original 1.6 ms of non-draw callback work, drawing has ~5.4 ms left, down from 66.8. GPU elapsed must independently fall from 37.8 to ≤7 ms, about 5.4×. |
| Mail lines | 31.8 → 3.2 ms per frame | Eliminate readback stalls **and** most geometry work. Even the 20.0 ms mean GPU time needs a 6.3× improvement. |
| World ready | 20.77 → 2.08 s | Removing the entire 11.52 s building stage still leaves 9.24 s. A fast reload and a fast first visit need separate designs. |

Treat these as work budgets. A refresh-limited browser cannot demonstrate 143 presented FPS on a 60 Hz display. Measure sustained production with bounded frames in flight, callback time, GPU time, presentation gaps and input latency separately. A fast queue fill followed by a drain is a failed result. Recheck p95 and p99. Ratios for different work items cannot be multiplied into an FPS forecast.

### What the second pass found

I wrapped individual nonempty scene draws in WebGL 2 `ANY_SAMPLES_PASSED` queries on frames 1, 6 and 12 of each 12-frame replay of `b28301c`. Counts include the eye and scene reflections, excluding fullscreen effects and shadow cameras. These are expensive diagnostic probes. A zero means no sample passed at that point in the actual draw order. A positive can still be overwritten later.

| View | Draws tested | Zero samples | Triangles in zero-sample draws | Consecutive program + face runs, all → survivors |
| --- | ---: | ---: | ---: | ---: |
| Street pan | 16,283 | 62.6% | 31.7% | 3,287 → 1,198 |
| Threshold | 3,589 | 75.1% | 63.1% | 869 → 269 |
| Mail lines | 4,143 | 90.0% | 75.8% | 849 → 24 |
| Apartment at night | 5,159 | 83.6% | 65.2% | 1,225 → 243 |
| Stationary street | 12,740 | 61.6% | 24.5% | 2,367 → 867 |
| Street pan repeated | 16,340 | 62.8% | 32.2% | 3,297 → 1,194 |

**The combination is the opportunity.** Take the street's 16,283 calls. Remove the 10,200 known misses retrospectively. Preserve the order of all 6,083 survivors. Within each pass, they form 1,716 consecutive material/side runs or 1,198 program/side runs. That last count is **13.6× fewer groups** than original calls. Batching by program alone before culling offers only 5×. The 13.6× scenario assumes perfect foreknowledge and compatible state. Real texture, geometry, hook and blend boundaries will split runs. It also leaves 26.6 million submitted triangles across three frames. The GPU needs its own plan.

### Path A · Prove invisibility before submitting work

1. **Start inside the mail tube.** Use [the surveyed tube network](../src/conduit.js#L5) to build cells and opening polygons. Clip a camera cone through the next junction, chute, grate or hatch, recursively retaining a union of possible sight lines. Intersect this with actual rendered walls and [shader-cut openings](../src/transit-light.js#L8). The [current test](../src/render.js#L2534) can admit entire levels. In the mail view, 1,242 of 1,381 eye object/side pairs failed all three probes. Some trees passed samples even underground. Never drop the entire surface by location alone.
2. **Extend the same structure to apartments.** Export openings from the geometry builders for doors, windows, roof access, stairs, rear walls and peepholes. A coarse bitset per cell can contain every reachable batch with all doors open. At runtime narrow that set using the actual aperture and door pose. Use outward-rounded bounds, including sub-centimetre gaps, protrusions, lens shift and the near plane. Fall back on the current path when the eye straddles a boundary. Collision solids alone cannot certify occlusion.
3. **Cache by viewpoint, independently of aim.** For a pure pan the eye stays at one point. Each fixed [reflecting plane](../src/mirrors.js#L98) also has a fixed virtual eye. Build a six-face directional map of guaranteed opaque coverage, with the farthest blocker depth per completely covered angular cell. Reject a group only if its nearest possible point is strictly behind blockers across its whole angular footprint. Recheck that the blockers participate in this pass, survive clipping and cover every MSAA sample. Invalidate on translation, changed apertures, layers, displacement, LOD, clip or depth rules. Keep uncertain cells. Reuse visibility proofs, never last frame's colors.
4. **Break up the giant surviving batches logically.** [Moving bounds](../src/render.js#L344) grow to contain every past excursion. Group parts by animal, vehicle, articulated subtree or plant, refit conservative bounds once per pose, and test them for every camera. `wildOval` and `flightFeather` alone submitted ~1.08 million triangles per street frame across the measured cameras. Preserve [eye-selected tree LOD](../src/street-trees.js#L105), bend margins, slot order and complete shadow casters. Compact only visible indices, retaining the original post-sort slot for shading.
5. **Trace reflection demand from the receiving surface.** [Current crops](../src/mirrors.js#L58) use large facade and street boxes. Project actual reflective pane and pool polygons onto the existing target grid. Enlarge required regions for [glass distortion](../src/render.js#L1395), wet-road jitter, roof ripples, bilinear filtering and every contributing mip texel. Start by using the union to exclude whole batches. For tighter scissors keep the projection, viewport, full clear, mip generation and derivative neighborhoods. Include any region that could be sampled before the next staggered refresh. Use the original crop if uncertain.

**First test:** generate proposed rejection flags without acting on them. Intersect them with the query trace. Investigate every rejected draw with passing samples. Then run exact replays. Of 1,931 eye object/side pairs present throughout the street pan, 291 changed pass/fail status. Even with a fixed eye 29 changed. Previous-frame query results can prioritize tests but cannot authorize skipping a draw.

### Path B · Compile the surviving render stream

6. **Cache the sorted stream, patch only changes.** Separate static records from moving or callback-driven objects. Compile immutable geometry, vertex layout, draw range, texture bindings and state once. For a fixed projection, merge dynamic records into the cached static order. On a pan, recompute changing depth keys and reuse only proven stable runs. Preserve Three's distinct opaque and transparent comparators, double-sided passes and tie order. Key by actual view and projection matrices, crop, layer mask, target, visibility and detail versions. A single camera object represents several reflections.
7. **Send a run in one call.** The test device exposes `WEBGL_multi_draw` but lacks the base-instance extension. Pack compatible indexed geometry into shared buffers with rebased indices. Use `gl_DrawID` to index a table of instance offsets, material records and original slot IDs. Reconstruct the original Float32 attributes exactly, including [timber seeds and depth tie-breaks](../src/render.js#L601). Keep transforms and arithmetic order identical. First pilot opaque white lit groups. Retain ordinary draws for unsupported devices, custom callbacks and incompatible layouts. Capture actual run lengths after all constraints.
8. **Give tiny signs a separate strategy.** Of 2,940 single-instance street draws with at most four triangles, 2,518 passed no samples. Cull first. Group surviving sheets into texture arrays only when dimensions, format, sampler state, orientation and every mip level match. Store the original ink and stock per draw. Update layer indirection when [print resolution changes](../src/prints.js#L53). Avoid rescaling or cropping a common atlas. When groups are too small, retain the texture and reuse its command setup.
9. **Publish frame data once.** Original experiment 3's eight arrays imply 19,882 calls → 206 changed values per street frame, about **96× fewer uploads** in that subset. Start with byte-exact per-program caches. Then test one aligned uniform block per state version with separate pass data, checking each linked layout and padding. The observed 2.60 MB/frame of array payload included 2.56 MB of repeats. A blocked graphics queue can move the wait to the next API call. Judge total frame time.
10. **Keep instance data in place during travel.** In a 60-frame forward walk of ~12.3 m, `bufferSubData` carried 346 MB versus 40 MB in the fixed street case. [Distance sorting](../src/visibility.js#L214) swaps matrices, colors, bounds and handles together. Replay those exact permutations on a compact index vector. Update only changed 16-float matrices, 3-float colors and contiguous index spans. Coalesce nearby ranges, retain pending updates for hidden meshes, and use full writes when dense. Preserve [motion side effects](../src/render.js#L327). Instrument writers separately before assigning the entire increase to sorting.
11. **Represent a whole rejected batch by one integer.** When every remaining entry takes the same `flip(i, --end)` rejection from index zero, the partition rotates the array left by one. If a conservative bound proves this for the whole batch, accumulate a circular offset modulo the count. Resolve it before interaction, a partial sort, shadow work or any full-detail use. Differential-test every slot and tag against the existing loop. Simply leaving a hidden batch unsorted can change the next visible image.

**Hard barriers:** the [airliner](../src/duet-airliner.js#L417), [geese](../src/duet-geese.js#L212) and [pigeon coop](../src/duet-pigeon-coop.js#L390) can update simulation from invisible draws. Preserve callback timing. [Grate masks](../src/duet-grate-museum.js#L326) and other `AlwaysDepth` draws can erase earlier occlusion. End any relevant visibility proof or reordered segment there.

### Path C · Avoid shading work whose answer is already known

12. **Give solid white geometry a discard-free program.** The [white map](../src/render.js#L194) is a solid 2 × 2 image. Named `white:lit` groups accounted for 13.73 of 38.91 million street triangles. Prove opacity for a narrow whitelist of materials. Remove the [redundant alpha lookup and discard](../src/render.js#L845) for those variants so the driver can reject hidden fragments early. Keep the original lighting expression, object order and depth bias. Exclude special shaders, bake passes and cutouts. Measure actual device behavior. The compiler may already eliminate some work.
13. **Seed depth using a few real occluders.** Test an early depth-only draw of large opaque facades and floors within order-safe segments. Use the actual vertices, coverage, sample pattern, depth convention and transformation shader. Replay original shading in original order with the original inclusive depth test. Limit the pilot to segments where seeding cannot change any earlier blend, depth tie, mask, callback or sampled resource. Never fill a window, [grate or mail slot](../src/render.js#L791) with a box. Drop this path if extra vertex work costs more than the fragment work saved.
14. **Answer a whole shadow kernel with one bounds check.** When a [sun tile](../src/render.js#L709) finishes, build conservative min/max depth per block including a border wide enough for all 12 spiral or 16 close taps, filtering and clamping. When the receiver reference is ≤ the minimum, every comparison returns one. Above the maximum, all return zero. Otherwise run the original kernel. Keep the original accumulation, edge fade and tile blend. Round bounds outward, invalidate by tile generation, and exclude the moving actor strip. Apply the same test separately to [window light](../src/daylight.js#L95). Count certified fragments and check texture-unit pressure.
15. **Index the reach of dynamic light terms.** [Foot shadows](../src/footfalls.js#L34) already have strict cutoffs in world and light space. Build a small bit mask per spatial tile of which terms could pass those tests. Evaluate set bits in original order. Use the projected prism for a moving silhouette. Never truncate nonzero tails of lamp light. Preserve derivative neighborhoods in shader branches.
16. **Keep the 64 exposure readings exact.** Move the existing [meter draw](../src/photography.js#L286) to the earliest point after its source frame is resolved, fence that small transfer ahead of unrelated work, and keep the same logical publication frame. Test whether a deferred read can stay pending where [the gain target clamps to one](../src/illumination.js#L347). Retain the paired gain, exact 64 byte values, stamp and JavaScript summation order before any dependent transition. A GPU floating-point average can change the image. Reject the path if read timing, the focus history or exposure changes.
17. **Specialize the lens without changing samples.** In the [20-tap blur](../src/lens.js#L61), foreground pixels with nonpositive signed radius already use weight permission 1. Skip only the unused depth calculations, keeping every color tap in order. In [pixel-art mode](../src/photography.js#L126), evaluate the final pass once per logical cell and broadcast an exact result if all pixels in that cell demonstrably agree. Keep the original source dimensions, mip choice, cell-center coordinates, partial cells, noise and output quantization. No benefit is expected in normal mode.

### Path D · Move startup work out of the first visit

**New finding.** In a separate instrumented startup, 3,477 [scratch-to-page copies](../src/handwriting.js#L382) took **7.25 s** inside `drawImage` out of 7.44 s in the affected line routine. The requested patches contained 17.45 million pixels. Summing the backing surface area at each call gives 1.49 billion pixels, an 85× difference. This is a clue about synchronization or copying. It does not measure bytes actually transferred.

I tested two shortcuts in private builds. Unchecked timing and pixel checks ran separately. Pixel checks compared the ordered names, sizes and SHA-256 digests of RGBA bytes from 628 destination paints at the end of each affected paint, including sizing passes.

| Scratch surface | Time inside copies, single run | Changed paint outputs vs original |
| --- | ---: | ---: |
| Original grow-only canvas | 7.28 s | 1 / 628 on control repeat (`small4446`) |
| `willReadFrequently: true` | 4.58 s | 628 / 628 |
| Power-of-two size pool | 6.69 s | 464 / 628 |

**Reject both shortcuts.** The checks concern intermediate pixels. Final frames could hide some differences, especially for single-channel lettering. The original control mismatch also needs isolation before claiming parity. Prefer removing proven duplicate work over changing raster backends.

18. **Cache the expensive result at the consumption boundary.** Store exact upload bytes for selected immutable prints after the original raster and downsample, with separate near and far versions. Start with [per-piece seeded art](../src/art/registry.js#L26). Reuse on repeat visits to a room. Rank entries by measured time avoided per resident byte and revisit rate. Retain the original seed after painting, side effects, dimensions, color conversion, mip chain, zoom target, hysteresis and seven-transition budget including hits. A GPU mip is not equivalent to [Canvas downsampling](../src/prints.js#L35). A session cache only improves revisits.
19. **Save layout decisions instead of pixels.** Record line breaks, winning point size, exact advances, `finest`, final dimensions and deterministic random decisions for pure recipes. Use a fast path only when all layout inputs match, including loaded font bytes, effective text state, transforms and metrics. Rerun the original painter at the original dimensions. Start with the fitting loops in original experiment 4. This can remove repeated work without shipping a large image cache. Avoid a metrics-only substitution for arbitrary painters that inspect previous pixels.
20. **Compile static construction into a stream.** At build time record [batch pages](../src/render.js#L440) in original order, geometry payloads, registration slots and seed boundaries. Replay contiguous typed arrays into [assembly](../src/render.js#L1958). Preserve exact IDs or their ordering, handle indices, pre-Float32 collision/contact inputs, transforms, and live closures. Run dynamic registration in its original sequence. Pilot a single static building and compare serialized transforms, colors, solids and interaction results. Measure added HTML bytes, decompression, peak memory and first use.
21. **Bake from coverage alone.** [Shadow generation](../src/render.js#L2039) needs depth and the exact surviving samples. Split casters into guaranteed solid, guaranteed discarded and full coverage-shader cases. For solids, avoid creating unrelated RGB art and binding lighting resources before the bake. Keep the original vertex path, sidedness, displacement, clip rules, alpha tests and derivatives for exceptions. Verify every depth texel. Pair this with the room lists in original experiment 6. The initial cube and camera still require RGB.
22. **Start shader linking as soon as variants are known.** The confirmed run had zero programs through assembly, then 117 after lighting and 132 after neighbors. Use a previous build's variant manifest to issue compilation in the same context during earlier loading yields. Match instancing, defines, target encoding, sides and depth modes. Retain ownership until real materials acquire the programs and poll each unique program once. [Current warmup](../src/render.js#L2021) handles misses. Avoid changing object IDs, visible progress and memory peaks.
23. **Build a dependency manifest for the first complete frame.** Trace the union of required geometry, render targets, text and textures for all possible initial hiding spots, six cube faces, shadows, eye and reflections. Mark direct canvas readers, audio and gameplay registrations too. Use the manifest to schedule independent work early and postpone only proven non-consumers. Before a retake, zoom, teleport or door opening, require the exact original resources. Never show placeholders. Benchmark the first trip through every deferred area. A hitch moved to the first doorway is a regression.
24. **Keep a prepared world for repeat sessions.** The game already reuses the world for [new rounds](../src/main.js#L311). For iterative development, separate content-dependent data from ephemeral round state and rebuild only the invalidated dependency closure. A changed font invalidates text metrics and atlases. A changed occluder invalidates every affected shadow and cube face. Compare against a clean build. Preserve offline, single-file play and the existing no-save behavior. Label this a warm development win, separate from cold startup.

### Recommended sequence and stopping rules

| Order | First prototype | Evidence needed to continue |
| --- | --- | --- |
| 1 | Deterministic replay below, then original experiments 1 and 3 with unchanged shaders | Zero divergent frames. Check whether API waits simply move elsewhere. |
| 2 | Mail-cell rejection, then facade and reflected visibility | No false rejection in diagnostic mode. Report remaining draws **and** triangles by camera. |
| 3 | Compile remaining opaque runs and keep instance data resident | Count legal groups after all state splits. Stop if table fetches, sorting or extra copies offset the CPU savings. |
| 4 | Solid shader, reflection footprints, shadow certificates and metering, one at a time | Check GPU and input latency as well as CPU. Retain the original path on hardware without a verified win. |
| 5 | In parallel with rendering research, attack startup with measurement-only layout, overlap and one prebuilt room | Time the whole cold path. Account for the single-file size and first-use costs. |

If those changes expose simulation as the next limit, [aiming](../src/touch.js#L46) can scan targets across four near and three far slack tiers. Query static room cells once plus a dynamic list, visit every blocker cell crossed by the ray, then run the original exact tests in registration order. Preserve moving reach envelopes and ties. This is lower priority given the original callback budget.

The second-pass files are local under `.local/profiles/audit-shH299/`. `coverage/report.json` holds per-draw queries. `passes/report.json` contains scratch and upload traffic. `raster/` contains the isolated tests. The per-pass GPU timers reported overlapping or batched durations, even for tiny passes, so the budgets above use the original whole-frame queries. The occlusion probe wrote its complete six-view report and closed Chrome. I stopped its idle Node process afterward.

## How to verify a change

**Exactness comes first.** The [normal comparison](../tools/profile/report.mjs) flags only RGB deltas above 16 in a starting screenshot. Use [exact replay](../tools/profile/README.md#checking-quality) in a separate run to compare all bytes of every tested frame.

1. **Get a repeatable control.** On the same browser, GPU, driver and viewport, replay a recorded sequence of logical frames twice. Fix input, hiding spot, seeds, font readiness, time steps, clock reads, resize, focus and meter delivery frames. Record the original adaptive-resolution decisions or keep both runs at quality 1. First isolate any control variation, including `small4446`. Do not mask unstable pixels.
2. **Compare every frame.** Capture the resolved game output before the browser discards it and the composited UI separately. Require identical dimensions, color encoding and RGBA bytes, with zero differing pixels. On the first mismatch, compare original and candidate draw order, transforms, uniforms, texture levels, depth, reflections, focus history and exposure readings. Optimized internal layouts may differ. Compare the values the next stage actually consumes. Keep unverified devices on the reference path.
3. **Test discontinuities.** Cover a stationary view with moving actors, a slow pan, walking, doors, mirrors, zoom, all four sizes, pixel art, transition into night, changing lamps, a camera cut and a restored graphics context. Include signs seen only through reflections, sky schedules, special depth masks and a crossing of the distance-sort boundary. Check targeting, collisions, audio cues and game state too.
4. **Measure separately.** Remove validation readbacks, per-draw queries and hashing. Alternate baseline and candidate runs on an idle machine. Record cold and warm results separately. Use long runs for tail latency and memory growth. Compare on identical logical inputs before testing normal adaptive play. A different frame cadence changes the scene's time, so unmatched live screenshots cannot settle parity.

Follow the [profiling skill](../skills/profile-game/SKILL.md). The timing table uses `--no-cpu`. I collected CPU stacks and extra counters on a frozen working copy based on `601f306` while edits were underway. Its game sources differed from `b28301c` only in faces, hair, tailoring and wardrobe. That copy took 19.70 s to load and ran the first street pan at 14.1 FPS without CPU sampling. The ranking held across both copies. Additional private instrumentation counted work over 20 frames per case and timed readbacks over 90 frames per case. The counter run is unsuitable for measuring speedups. This machine’s captures are under `.local/profiles/audit-shH299/` in `b28301c`, `timing`, `sampled`, `counters` and `readbacks`. The private probes live in `diag` and `waits`. These artifacts are ignored by Git.

```sh
node tools/profile/run.mjs --views views.json --no-cpu --out .local/before
# Change one thing, then replay with the same settings.
node tools/profile/run.mjs --views views.json --no-cpu --out .local/after --baseline .local/before
```

Use fresh output directories. Review paired PNGs, test moving scenes in a normal build and run the [game checks](../README.md#building-and-checking-the-game). Keep resolution, geometry, motion, shadows, reflections, audio and interaction fidelity fixed.

<details>
<summary>Six-case views.json</summary>

```json
[
 {"name":"street","x":-0.474,"z":9.43,"yaw":0,"pitch":0,"n":0,"level":0,"pan":1.2},
 {"name":"threshold","x":-3.45,"z":12,"yaw":1.5708,"pitch":-0.42,"n":1,"level":0,"pan":-0.6},
 {"name":"mail","x":-11.547,"z":7.6,"yaw":0,"pitch":0,"n":3,"level":-0.155},
 {"name":"flat-night","x":17.031,"z":-20.792,"yaw":3.48,"pitch":-0.28,"n":2,"level":4.1,"hour":22,"pan":-0.8},
 {"name":"street-still","x":-0.474,"z":9.43,"yaw":0,"pitch":0,"n":0,"level":0},
 {"name":"street-repeat","x":-0.474,"z":9.43,"yaw":0,"pitch":0,"n":0,"level":0,"pan":1.2}
]
```

</details>
