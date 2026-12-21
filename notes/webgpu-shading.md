# Adaptive shading on Hudson Street · 21 December 2026

**Approved and merged** into `codex/webgpu` at `b41f40c` after playtesting on `codex/adaptive-shading`. The trial started at `7a59d18` with the character, scenery and loading work from #4. Both depth-image experiments from #5 remain on hold.

**Street movement averaged 55.31 → 57.85 FPS on the same loaded page.** The number of intervals over 20 ms fell from 332 to 142 across two comparisons. This remains short of sustained 60 FPS. I recommend playtesting the 1600-column version. It costs about 19 MiB of additional tracked GPU memory and visibly softens some small lettering while moving. Full detail returned on the first stationary frame in both stop tests.

## Try it

Open [the game](../index.html) in a hardware WebGPU browser. Start at normal height with a large window. **I** switches between **Adaptive shading** and **Full resolution shading**. The game starts in adaptive mode unless you use `?fullShading`. **K**, **L** and **G** still control scenery, figures and reflections independently.

- Walk toward the market. Read the gold window lettering and chalkboard while moving, then stop. Watch the flowers and faces for a change of sharpness.
- Turn back and forth beside the glass. Look for shimmer along the window trim and changes in brightness or reflection alignment. Try a slow pan as well.
- Zoom in, shrink through all three sizes, then inspect pavement, the curb and the watchmaker's desk. These views keep the original shading resolution.
- To check activation in the console, inspect `salGPU.stats.shading`. Its width can change while the canvas and UI stay the same size. The Windows 720p option and the game's existing reduced-quality fallback prevent this trial from engaging.

## What changes

At 1920 × 1080, the trial draws the main camera into **1600 × 1080** during sustained horizontal movement or panning on the street. The light mask follows that width. The final film pass reconstructs the missing columns at display resolution. Vertical detail, projection, field of view, point sizes, shadow maps, reflection targets, geometry thresholds and the UI retain their original settings. The narrower sample grid changes which subpixel details survive rasterization and depth culling.

The [motion rule](../src/gpu/shading.js) requires two successive steps of at least three projected pixels of yaw or 1.8 cm of horizontal travel. It stays active down to 1.5 pixels or 0.9 cm. A stop, camera reset, resize, large jump or departure from the eligible view clears the motion history. Pure pitch and head bob do not count. Player size must be 1.75 m. The player must be on the street at ground level, unzoomed, in the normal single-sample prepass, at full quality with at least 1500 × 850 output pixels. Pixel art and instruments are excluded.

[Camera surfaces](../src/gpu/view.js) share draw records, indirect commands and bundles. The first qualifying move allocates a second color target, depth target, depth pyramid and pair of lighting masks. The [film pass](../src/gpu/post.js) reuses its existing left, centre and right linear samples to approximate a horizontal Catmull–Rom reconstruction. It caps the correction and fades it where edge smoothing is strongest. This adds no extra texture lookups, shader pipeline or history image. Exposure still meters the current camera image and keeps its existing response time.

## Measurements

Chrome 159.0.8154.112 on an Apple M2 Max, Metal WebGPU, headless. Each fresh run used 180 steps apiece of `street`, `walk` at dusk and `street-repeat`, with a fixed 16.666667 ms simulation step. FPS is the reciprocal of mean frame-start interval. Each route contributes 179 intervals. The [timing CSV](webgpu-shading-timing.csv) includes CPU submission, the final queue drain, GPU timestamps and reduced-frame counts.

| Fresh 1080p run | Pan FPS | Walk FPS | Repeat FPS | Pooled FPS | p95 gap | Gaps over 20 ms / 537 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Approved game | 53.00 | 53.81 | 53.89 | 53.56 | 22.6 ms | 119 |
| 1440 columns, linear | 58.31 | 58.37 | 58.41 | 58.36 | 21.0 ms | 35 |
| 1440 columns, sharpened | 58.44 | 56.12 | 57.74 | 57.42 | 20.7 ms | 44 |
| 1600 columns, sharpened | 56.60 | 57.75 | 55.19 | 56.49 | 21.7 ms | 67 |

The linear trial softened small type. In the second trial I also corrected point expansion to use display pixels and made pitch independent of the pan detector. The 1600-column trial protects more horizontal detail, resets motion on camera restores and clamps the correction on the strongest edges. Every variant switched for 178 of 180 frames per timing leg.

### GPU and startup

The same routes ran again with timestamp queries. The table gives the median union of GPU pass intervals on each leg. Individual pass intervals can overlap.

| Version | Pan | Walk | Repeat | Peak tracked GPU memory | Rounded zeros / 15,252 samples |
| --- | ---: | ---: | ---: | ---: | ---: |
| Approved | 12.45 ms | 12.26 ms | 12.26 ms | 515.1 MiB | 3,665 |
| 1440 linear | 11.14 ms | 11.27 ms | 10.81 ms | 532.6 MiB | 3,612 |
| 1440 sharpened | 10.55 ms | 11.21 ms | 11.01 ms | 532.6 MiB | 3,675 |
| 1600 sharpened | 11.40 ms | 11.73 ms | 11.21 ms | 534.5 MiB | 3,710 |

All twelve timestamp legs reported OK, with no invalid or omitted samples. Rounded zeros limit fine timing claims. The pan's median eye color interval fell from 9.50 to 8.00 ms. Tracked resources peaked 19.4 MiB higher. These are logical texture and buffer sizes, excluding driver overhead.

One 720p startup per build with CPU sampling disabled took 9.593 s before and 9.643 s after. Both reported 494.9 MB of tracked GPU resources at the last lighting stage. Packaging took 361 and 378 ms. These single runs establish no meaningful load-time change. The worst fresh frame-start gap was 49.2 ms before and 50.5 ms after, both on the first interval before the grid switch.

### Same-page timing

After one warm-up lap, I replayed the three legs four times, alternating modes with the same live renderer. A second page reversed the order. I verified sampled controls to seven decimals and compared reflection reuse on every step. Each condition has 1,074 intervals per order.

| Order | Full → adaptive FPS | p95 gap | Gaps over 20 ms | Mean ms per frame with final queue drain |
| --- | ---: | ---: | ---: | ---: |
| Full, adaptive, adaptive, full | 55.17 → 57.91 | 21.9 → 20.5 | 169 → 69 | 18.41 → 17.42 |
| Adaptive, full, full, adaptive | 55.45 → 57.79 | 22.3 → 20.7 | 163 → 73 | 18.30 → 17.45 |
| Combined | **55.31 → 57.85** | **22.0 → 20.6** | **332 → 142** | 18.36 → 17.43 |

The street pan averaged 56.26 → 59.25 FPS, the walk 55.31 → 57.52 and the repeat pan 54.38 → 56.83. The slowest adaptive walk was 54.80 FPS, below all four full-resolution walks. The worst adaptive interval was 33.4 ms, compared with 28.3 ms for full resolution. The 57% reduction in intervals over 20 ms is encouraging. Even with the improvement, the 95th percentile remains above the 16.67 ms budget.

## Visual comparisons

The [frame CSV](webgpu-shading-frames.csv) records 904 paired comparisons across the controls and three trials, covering both the raw canvas and the composed screenshot. Each pair matches controls, browser, outer dimensions, quality, camera and step. The unchanged 52-frame character route repeated exactly. All three trials were captured at all four sizes on that route and on the new [movement and stop route](../tools/profile/shading.json). The following results compare the selected 1600-column build with the approved game.

| 1080p figures, scenery and motion | Frames | Reduced | Exact in both images | Most canvas pixels over 8 | Most screen pixels over 8 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1.75 m | 100 | 42 | 48 | 254,561 | 217,654 |
| 34 cm | 36 | 0 | 35 | 0 | 0 |
| 7 cm | 36 | 0 | 36 | 0 | 0 |
| 8 mm | 36 | 0 | 31 | 15 | 13 |

“Over 8” counts pixels where at least one channel differs by more than eight levels out of 255. The worst moving frame passed that threshold on **12.3%** of the canvas. A single channel differed by as much as 248. The output is visibly different in enlarged comparisons. Among the eight reduced character frames, average absolute error per channel was 1.524 for linear, 1.534 for sharpened and 1.392 for the final version on the canvas. The corresponding screen errors were 1.736, 1.748 and 1.585. Canvas averages include alpha and screen averages use RGB.

**Why keep 1600 columns for playtesting?** A blinded reviewer saw six randomly arranged sets of street crops, including small lettering, pedestrians and reflections. They ranked the original clearest and the 1600-column option second in all six, with lower confidence in the two middle choices. The linear version lost sign outlines and the most flower and number plate detail. On the fourth full-size street frame, the root mean square of horizontal differences between neighbouring grayscale pixels was 14.58 for the reference, 12.04 for linear, 13.05 for sharpened and 13.45 for the selected build. This measures edge contrast only. Thin silhouettes and tiny text can still shimmer in motion.

**Turn and stop.** The final version switched at step 3, then rendered full resolution at step 8, the first stationary frame. All ten stopped frames across the street and glass tests matched exactly. All 64 full-resolution frames in this replay matched, including the slow look and the three smaller turns. The straight walk switched on step 3 and stayed reduced. Across the figure and scenery suites all 32 zoomed frames matched exactly.

**Small sizes.** The four 8 mm near-shoes frames immediately after the full-size face had the largest inactive differences. At most 15 canvas pixels passed the eight-level threshold, with mean absolute error below 0.0044. To isolate this, I moved the near-shoes view to the start of a fresh page and followed it with the 8 mm, 7 cm and 34 cm street cameras. All 16 canvas frames matched exactly. Each screenshot had at most 37 one-level changes. This is consistent with the meter carrying exposure from the preceding view. The 34 cm difference on the original route affected three pixels by one level. All 54 close-ground frames at 720p matched in both images.

| Other checks | Canvas exact | Screen exact | Peak channel delta, canvas / screen |
| --- | ---: | ---: | ---: |
| 1080p workbench, lamp and sunset | 24/24 | 0/24 | 0 / 1 |
| 720p gameplay replay | 54/54 | 11/54 | 0 / 1 |
| 720p camera suite, direct | 60/60 | 18/60 | 0 / 1 |
| 720p camera suite, prepass | 34/60 | 34/60 | 8 / 8 |
| 1080p figure route, adaptation disabled | 51/52 | 51/52 | 1 / 1 |

The 1080p workbench check used the three views in [lighting.json](../tools/profile/lighting.json) at rest and then with a 0.04 radian pan, four steps per view. The canvas was identical throughout. Each composed screenshot differed on at most 47 pixels by one level. The 720p checks include rooms, lighting, reflections and the street. The grid remained full throughout. The disabled comparison changed only three canvas pixels and two screen pixels at the west window.

### Crops

Left is the approved game, centre is the trial and right shows the largest channel change multiplied by 12, 8 and 2 for red, green and blue. Rows show moving market lettering, autumn foliage, evening lights, shop glass in motion, that same glass on the first stationary frame, the 8 mm near-shoes view and the 8 mm zoom. View at actual size to inspect the text.

![Street detail, glass, miniature views and amplified changes](image/shading.png)

## Verification

- All 200 automated checks passed. The browser completed 92 hiding spots, eight figure poses and 283 frames including walking, turning, shrinking, zooming, enlarging, I/K/L controls and resizing. No WebGL requests or browser errors were recorded.
- In a texture allocation trace, seven changes to the reduced grid created a single additional set. Both sets of eye color, depth, depth pyramid and light masks released on resize to 1024 × 768.
- The [startup suite](../tools/profile/check-startup.mjs) passed including cancellation, slow compilation and lighting, device loss and the simulated Windows prompt. Native and simulated limited launches each requested 41 pipelines, with at most one outstanding compile and one queued submission. Actual Windows and Framework hardware remain untested.
- Both release build commands produced the same 3,879,104-byte HTML file, up 1,640 bytes. See [reproduction commands](../tools/profile/live-gpu.md#compare-adaptive-shading). Local runs are under `.local/shade/` with the prefixes `base`, `first`, `sharp` and `final`. The unchanged 1080p figure and scenery controls came from `.local/dense/base-*` with matching source files. The 720p controls came from `.local/scn/final-*`.
