# Incremental lighting and shadows · 21 December 2026

**Approved and merged** into `codex/webgpu` at `19900be` after playtesting on `codex/incremental-lighting`. The trial started at the approved #6 merge (`b41f40c`). Both #5 image experiments remain on hold.

**The benefit is concentrated in turns while the sun is moving quickly.** With frequent shadow updates, sunset street performance rose from 54.5 to 58.3 FPS. The three accelerated views had 12 frame intervals longer than 20 ms, down from 28. Ordinary street movement remained near 60 FPS on this Mac. A 48.7 ms gap in the first ordinary street run still missed the target.

Try the same turn facing shop windows and wet pavement at sunrise or sunset. Watch reflected signs, shadows at people's feet and the moment you stop turning. **J** switches between incremental and original update behavior. Allow a few frames after switching to refill the reflection history. Both modes keep the moving shadow fix. **I** still controls #6 independently.

## What changed

1. **Keep usable reflections until the next sun map is complete.** The game already builds the other 2560 × 1440 shadow layer one list at a time. Uploading caster data for the hidden layer used to discard reflection history on every slice. Now only completion of the twelfth list invalidates it. The existing limits on movement, distance to glass, resize, camera jumps and history age still apply. A reflection can use the immediately preceding real render once. This is the change that can affect the appearance of reflections.
2. **Cache commands for unchanged casters.** Each group of 64 scene roots has its own WebGPU render bundle. Each update still traverses the current scene, checks visibility, refreshes transforms and resolves textures. A changed material binding, texture binding, draw argument or draw count replaces that group's commands. Each list retains just the latest version. The GPU redraws the casters into the new sun projection even on a cache hit. Lamp and window maps keep their existing startup path.
3. **Keep moving shadows current during street reflection updates.** Previously a six-frame environment capture used the first frame's silhouettes for all six faces while contact positions kept moving. Each new pose now draws its own depth once, which other views in that frame can share. The live sunset trace went from 95 to 100 moving passes in 100 frames. Immediate and startup captures still share a single pose across all six faces.

Shadow resolution, update thresholds, the 540 ms blend, indoor lighting and texture detail are unchanged. The panel of glass closest to the player still gets a fresh reflection. This pass does not make that expensive path cheaper.

## Measurements

Apple M2 Max, Chrome 159.0.8154.113, Metal WebGPU, headless, prepass, 1920 × 1080 output, quality 1 with #6 active. Chrome updated during testing. I repeated the affected baseline runs and excluded the older browser build. Timing runs were separate from image readbacks. The [timing CSV](webgpu-incremental-lighting-timing.csv) includes submission time, end-of-run drain, slow intervals, GPU coverage, counters and each paired lap.

### Normal speed

Each row compares 180 frames at 16.666667 ms per simulation step on the approved build and this branch. The first three routes never triggered a live sun update. The next three had 24 update frames each.

| View | FPS before → after | p95 gap, ms | Gaps over 20 ms | Mean sun CPU on update frames, ms |
| --- | ---: | ---: | ---: | ---: |
| Street | 59.42 → 59.39 | 17.6 → 17.6 | 1 → 1 | — |
| Walk | 59.70 → 60.02 | 17.6 → 17.6 | 4 → 3 | — |
| Street again | 59.33 → 59.66 | 18.0 → 18.1 | 3 → 2 | — |
| Sunset street | 59.57 → 59.63 | 17.5 → 17.6 | 2 → 2 | 2.30 → 2.15 |
| Sunset glass | 59.69 → 60.00 | 17.4 → 17.5 | 2 → 1 | 3.16 → 3.31 |
| Morning street | 60.23 → 60.12 | 17.6 → 17.6 | 3 → 0 | 2.80 → 2.94 |

Command reuse varied from 96% at sunset on the street to 20% near glass and 46% in the morning. Near glass and in the morning, the final sun CPU means were slightly higher than the baseline. The normal-speed benefit is small and inconsistent.

### Frequent shadow updates

I accelerated simulation to 75 ms per frame to measure repeated refreshes. Each 100-frame view included 58 live slices and four completed maps. The initial seek runs outside the timed loop. The following rows are cumulative. Each triple gives sunset street, glass and morning street in that order.

| Build | FPS | Gaps over 20 ms | Mean sun CPU per slice, ms | Median covered GPU time on update frames, ms |
| --- | --- | --- | --- | --- |
| Approved #6 | 54.55 / 59.91 / 57.11 | 14 / 1 / 13 | 2.22 / 2.53 / 2.36 | 12.32 / 10.36 / 11.93 |
| Invalidate on publication | 58.49 / 59.89 / 59.15 | 4 / 1 / 4 | 2.12 / 2.46 / 2.29 | 10.75 / 9.83 / 10.68 |
| Add command reuse | 58.92 / 59.78 / 58.83 | 4 / 1 / 6 | 1.91 / 2.32 / 2.18 | 10.68 / 9.70 / 11.60 |
| Add current moving shadows | 58.28 / 59.70 / 59.17 | 7 / 1 / 4 | 1.94 / 2.28 / 2.14 | 10.88 / 9.77 / 10.75 |

The final run reused 151,596 of 170,124 indexed shadow draws (89.1%) and allowed 169 reflection reprojections during updates. No completed map reused a reflection on its publication frame. The sunset street p95 gap fell from 21.0 to 20.4 ms. Frames including the queue drain averaged 18.90 → 17.54 ms on that leg.

GPU coverage comes from separate metered runs. Median GPU time for the shadow pass itself stayed at 0.524 ms on the sunset street. Very short GPU timestamps can round to zero. There were no invalid or omitted timestamps. The peak tracked allocations across those three views were 538.8 MiB in both runs. That meter counts textures and buffers and cannot measure driver memory for cached commands.

### Same-page comparison

I repeated the three normal-speed sun views on one loaded page, warmed up once, then used J's underlying switch in the order original, incremental, incremental, original. I repeated with the opposite order on a fresh page. Each lap ran the three 180-frame turns with a seek and queue drain before each turn. I checked the camera and time at intervals and matched the shading widths and live slice counts frame by frame. Both modes include the moving shadow fix.

| Order | FPS before → after | p95 gap, ms | Gaps over 20 ms | Mean CPU submission on update frames, ms |
| --- | ---: | ---: | ---: | ---: |
| Original first | 59.43 → 59.86 | 18.8 → 17.6 | 44 → 19 | 12.33 → 11.41 |
| Incremental first | 58.66 → 58.73 | 21.0 → 20.4 | 70 → 58 | 13.10 → 12.67 |
| Both, 2,160 frames per setting | 59.04 → 59.29 | 20.4 → 19.4 | 114 → 77 | 12.71 → 12.04 |

Across both orders, the sunset street accounted for most of the improvement (71 → 38 gaps over 20 ms). Morning went from 42 to 35 and glass from 1 to 4. The second run slowed down for both modes. Its last morning lap averaged 55.36 FPS with the new behavior, slightly worse than 55.68 on the preceding original lap. This remains short of steady 60 FPS. All results here are for this Mac. They do not establish performance on a Framework or Windows PC.

## Visual checks

**The images differ during motion.** On reflected window signs and lights, a little fine detail shifts between two samples. The other conspicuous differences follow the edges of pedestrians' shadows while the street environment updates. The new shadow positions track their feet. Inspect these areas in play before deciding on a merge.

The [individual frame comparisons](webgpu-incremental-lighting-frames.csv) include the approved build, each successive change, the final result and controls. I compared the game canvas and composed screen separately at matching poses, simulation times and shading resolutions. “Over 8” counts a pixel if any channel differs by more than 8 out of 255. A low whole-frame average can hide a large local change.

| Test | Largest count over 8 in one canvas frame | What changed |
| --- | ---: | --- |
| Sunset street, 720p | 7,390 (0.80%) | Reflected shop signs and lettering during the turn |
| Nearby glass, 720p | 0 | Maximum channel difference of 1 |
| Morning street, 720p | 7,146 (0.78%) | Reflections on the opposite side of the street |
| 34 cm, 720p | 4,915 (0.53%) | Lights and lettering in glass |
| 7 cm, 720p | 3,019 (0.33%) | Defocused highlights |
| 8 mm, 720p | 2,718 (0.29%) | Defocused highlights |
| Turn then stop, 1080p | 8,588 (0.41%) | Most above threshold at step 66, while moving |
| Dusk transition, 720p | 1,360 (0.15%) | Pedestrian shadow follows the current pose |
| Stationary street camera, 720p | 4,420 (0.48%) | Updated pedestrian shadow under the walker |
| Brass & Bell, 720p | 0 | All nine final canvas and composed frames identical |

The [full-size crops](image/incremental-lighting.png) follow the table from top to bottom. Each row shows the approved build on the left, this branch in the middle and amplified absolute differences on the right. The heat map uses the largest channel difference at each pixel, multiplied by 12, 8 and 2 for red, green and blue. The samples use the frame with the most pixels above threshold for each view, plus the standard lamp-arm test.

![Window reflections at four scales, a turn, a moving shadow and the workbench](image/incremental-lighting.png)

- **Turn and stop.** At 1080p, the live update ran from steps 66 through 77. The camera stopped after step 73. Step 74 returned to 1920 columns with no reflection reuse. One pixel exceeded 8 at step 74 and two at step 75. From step 76 through step 86 only three canvas pixels differed by one level. Across this test, the accelerated cycle and small-scale captures, the largest shift in whole-frame mean luma was 0.092 on a 0–255 scale.
- **Shadows.** The [lamp test](../tools/profile/workbench.mjs) measured lit wood at 88.41, shaded wood at 38.20 and contrast at 50.21 for the approved build and all three changes. The ground suite matched exactly in all 54 canvas and screen captures, including magnified pavement and wood. In the general replay, all changes above 8 occurred on the moving shadow during steps 2–6 of the stationary street view.
- **Separate changes.** Switching reflection invalidation alone changed 28 of 108 cycle canvases and 17 of 108 detail canvases. Adding the command cache changed 16 pixels across the cycle, by one level each. Its 108 detail canvases and nine lamp canvases matched the prior step exactly, with up to five composed pixels per frame changing by one level. The moving-shadow fix then shifted shadow edges on the staged faces. An unchanged repeat of the approved cycle matched in all 108 frames on both outputs.
- **Camera and figure coverage.** Across both direct and prepass camera checks, the largest difference followed the legs of a pedestrian in the stationary street view. In the 1080p figure suite, 50 of 52 frames including all four sizes and close views matched on canvas and screen. The two changed frames showed the updated shadow during the walk. Disabling the two optimizations kept the corrected shadows. The largest difference in that control was on step 6 of the sunset street capture.
- **Consistency.** Across 1,482 comparisons including intermediate builds and controls, eye triangle counts and shading dimensions matched. Counts across all views can change when a reflection is reused. Full step data, including small nonzero differences after the sky transition, are in the CSV.

## Reproducing the run

Use the [lighting replay commands](../tools/profile/live-gpu.md#compare-incremental-lighting). The CSV labels `base`, `first`, `bundles` and `final` correspond to the four cumulative builds above. Runs ending in `-real` use the normal-speed cycle, `-event` uses the accelerated cycle and `-m` adds the GPU meter. The ordinary street, walk and return used 180 frames per view at the normal step. For the other capture suites I used 16.666667 ms steps, six frames per view for ground and general replay, four for cameras and figures, and the standard 50 ms, three-frame lamp test.

All 204 automated tests passed. The release and explicit WebGPU builds were identical at 3,880,024 bytes, up 920 bytes. Startup checks passed, including delayed operations, missing adapters and device loss. In the browser test build all 92 hiding spots passed. I exercised walking, turning, shrinking and growing, zoom, resize and the I/J/K/L controls. No WebGL context requests or browser errors were recorded. This test does not replace an actual Windows run.
