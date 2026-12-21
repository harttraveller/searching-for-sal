# Adaptive character geometry · 21 December 2026

**Experiment #4 was approved in playtesting and merged into `codex/webgpu` at `1a601e5`.** The original comparison used `64faeb9` as the control. The 1080p street sample saved about 510,000 triangles per frame across the main camera and reflections. A warmed-up comparison went from **54.03 to 55.13 FPS** across three legs. The counts improved consistently. The frame-rate gain was small and varied by run. A steady 60 FPS remains open.

This first pass covers people. The [scenery experiment](webgpu-scenery.md) follows separately. The main tradeoffs are 3.71 MiB of extra GPU memory and small changes to distant silhouettes. See the [comparison crops](#crops-at-native-resolution).

## What to look for

Open [the game](../index.html) and press **L** during play. The game starts with **Adaptive figure detail**. The first press selects **Full figure detail**, the second restores adaptive. Allow the notice to fade and reflections to refresh. For a clean full-detail start use `?fullGeometry`. This skips the extra triangle lists and disables the toggle.

1. Follow the walker in the red jacket toward the two people outside the shop. Step forward and back. Watch hair, shoulders, hands and seams for a jump when detail changes.
2. Stand beside the glass, look down the street at an angle and turn slowly. Check reflected faces and the outline of the jacket against a bright background.
3. Try each size and zoom all the way in. At 8 mm check the shoes, fabric and pavement. Please flag any repeatable flicker or change in shape. The captures below sample specific routes and cannot rule out a pop at every angle.

## What changed

For selected regular patches of clothing, hair, faces and rounded parts, the [geometry builder](../src/geometry-detail.js) creates a second triangle list using the original vertices. It retains the original normals, colours, UVs, paint and animation. Each omitted row or column must pass a 1.6 mm local error test on its vertices and diagonal crossings. The latter catches twisted panels with straight edges. The code keeps the endpoints and wrap seam, skips meshes under 500 triangles and discards alternatives that save less than 20%. Irregular details keep their triangles. Sal, picking and shadows use the original geometry.

The [renderer](../src/gpu/view.js) estimates how large a 3.2 mm local displacement could look from each camera. It uses the nearest depth of the bounding sphere, off-axis position, object scale, field of view and viewport. It selects the shorter list below 0.32 pixels and restores the full one at 0.40 pixels. The gap reduces repeated switches. This estimates position error. A small shift can still change which surface covers a pixel or how a highlight looks.

The **first trial** used each camera's own pixel dimensions. A small reflection texture can fill the display when the player walks up to glass. The **final rule** includes the size of the displayed reflection and its crop. The main camera, both shop windows and wet street choose independently, even when they share a material record. Other mirrors and probes keep full detail. The two lists share a GPU vertex buffer and one indirect draw.

## Geometry saved

Mean triangles per sampled frame at 1920 × 1080, rounded after summing. Each route used ten fixed steps at 16.666667 ms. The four street pans turn through 1.2 radians. The short walk holds forward while turning and covers only the start of the timed walk. A separate sweep starts at yaw −1.45. The counts come from the WebGPU indirect commands after culling, once per active camera. They exclude extra depth and shadow passes. Camera IDs, draw names and instance counts matched between builds at each step.

| Route | Full | First trial | Final | Final reduction |
| --- | ---: | ---: | ---: | ---: |
| Street, 1.75 m | 5,467,725 | 4,867,717 | 4,958,007 | 9.32% |
| Street, 34 cm | 5,004,725 | 4,470,924 | 4,543,349 | 9.22% |
| Street, 7 cm | 5,143,532 | 4,592,653 | 4,665,147 | 9.30% |
| Street, 8 mm | 5,227,491 | 4,675,033 | 4,747,458 | 9.18% |
| Short walk | 3,857,263 | 3,540,516 | 3,540,516 | 8.21% |
| Opposite sweep | 2,290,592 | 2,020,859 | 2,044,431 | 10.75% |

At full height the main view fell from 3,087,404 to 2,937,575 triangles. Reflections fell from 2,380,321 to 2,020,433. They account for 71% of the reduction. The final rule spends about 90,000 triangles per frame on better reflections compared with the first trial.

## Timing

Headless Chrome 159.0.8154.112, Apple M2 Max, Metal, 1920 × 1080, prepass, FXAA and normal temporal reflections. Each fresh page ran street, walk and street-repeat in sequence, 180 frames each at a fixed 16.666667 ms step. FPS is the inverse mean callback gap. Separate metered runs measured the union of timestamped GPU passes. Pass times can overlap. Readbacks and screenshot comparisons ran separately.

| Fresh page | FPS, street / walk / repeat | p95 gap, ms | Median CPU submission, ms | Median GPU coverage, ms |
| --- | --- | --- | --- | --- |
| Full, run 1 | 58.39 / 59.04 / 57.74 | 19.2 / 19.9 / 20.6 | 10.1 / 8.9 / 10.7 | 12.65 / 13.11 / 12.65 |
| Full, run 2 | 53.89 / 53.74 / 54.47 | 22.5 / 23.2 / 23.4 | 11.4 / 10.1 / 11.0 | 12.39 / 12.12 / 12.19 |
| First trial | 54.13 / 55.61 / 54.18 | 22.3 / 22.2 / 22.7 | 11.6 / 9.7 / 11.3 | 11.80 / 12.12 / 11.93 |
| Final rule | 54.62 / 55.10 / 54.70 | 22.3 / 22.1 / 22.6 | 11.4 / 9.8 / 11.4 | 11.86 / 12.19 / 12.45 |

The two unchanged pages differ by more than the apparent gain between the second control and either experiment. The first street jump still cost 53.6 ms with the final rule. Do not compare these short runs directly to the [900-frame walk](webgpu-street-pacing.md).

### Switching on one warmed-up page

One adaptive warm-up lap of 540 frames preceded four measured laps in full, adaptive, adaptive, full order. The switch keeps both sets of indices resident. Each lap resets the same three views and simulation times. Seven sampled controls per leg agreed to seven decimals after excluding elapsed page time. Every frame had the same list of reused reflections in the unmetered runs. The two settings each produced 1,074 callback gaps. Each cell below gives full → adaptive.

| Route | FPS | p95 gap, ms | Gaps over 20 ms | Median GPU coverage, ms, separate repeat |
| --- | ---: | ---: | ---: | ---: |
| Street | 54.17 → 56.46 | 22.9 → 21.0 | 73 → 30 | 12.12 → 12.52 |
| Walk | 54.24 → 55.07 | 22.6 → 22.4 | 74 → 70 | 12.65 → 12.26 |
| Repeat | 53.67 → 53.91 | 23.0 → 22.6 | 74 → 92 | 12.32 → 12.32 |
| Pooled | **54.03 → 55.13** | **22.8 → 22.2** | **221 → 192** | **12.39 → 12.32** |

Mean time per frame including the final queue drains fell from 18.79 to 18.42 ms. Median CPU submission fell from 11.0 to 10.8 ms. Full detail had one 65.4 ms outlier on the repeat leg. Adaptive had more gaps over 20 ms on that leg, despite its 25.9 ms worst gap across the three legs. With GPU instrumentation, pooled FPS went from 55.12 to 55.00 and the first pan had higher GPU time. No timestamps were invalid or omitted. Of 53,712 sampled pass intervals, 9,096 rounded to zero. These results support a reduction in geometry work. They do not establish a consistent improvement in GPU time or a fix for hitches.

## Memory and startup

The alternate index buffer space costs 3.71 MiB. The GPU meter's peak allocation estimate on the three-leg route rose from 511.15 to 514.86 MiB. The original vertices remain resident. There is also a CPU copy of the alternate indices. The portable HTML grew by 1,788 bytes to 3,876,032 bytes.

The startup suite passed, including unavailable devices, cancellation, device loss and simulated slow loading at 80%. Both limited and native startup used 41 asynchronous pipeline requests, at most one pending and zero synchronous requests. In one run each, limited / native startup took 11.81 / 11.78 s versus 11.02 / 11.18 s in the earlier control. Estimated peaks were 471.72 / 485.09 MiB. Those single samples cannot isolate construction time. Windows and Framework performance remain unverified.

## Visual checks

[Frame-by-frame results](webgpu-figure-detail-frames.csv) include both geometry trials, the full-detail repeat control, main-view and combined totals, canvas and browser screen differences. Each comparison checks the camera, simulation state, resolution, quality, dimensions and image hashes. The full-detail repeat matched on both images for all 54 replay frames. The table reports the final rule against full detail. Each maximum is independent. Over 8 counts pixels where at least one channel changed by more than 8 on a 0–255 scale.

| Route | Exact canvas | Exact canvas and screen | Most changed canvas pixels in a frame | Most over 8 | Peak channel delta |
| --- | ---: | ---: | ---: | ---: | ---: |
| Figures, 1080p | 24/52 | 8/52 | 3,467 | 128 | 137 |
| Walk and evening windows, 1080p | 19/54 | 19/54 | 4,594 | 185 | 154 |
| Replay, 720p | 30/54 | 30/54 | 4,391 | 225 | 146 |
| Ground, 720p | 54/54 | 54/54 | 0 | 0 | 0 |
| Cameras, 720p, prepass | 35/60 | 35/60 | 3,823 | 205 | 136 |
| Same cameras, direct | 35/60 | 35/60 | 3,823 | 205 | 136 |

Across all 52 figure frames the first trial changed 53,321 canvas pixels, including 2,159 over 8. The final rule changed 38,384, including 1,545 over 8. The biggest improvement was in the close shop-window view. Its worst frame fell from 288 pixels over 8 to 13, and the maximum channel delta fell from 86 to 15. The original east-dusk pose was largely obstructed, so its exact result carries little weight.

| 1080p player height | Street max changed | Street max over 8 | Street peak delta | 9× portrait canvas |
| --- | ---: | ---: | ---: | ---: |
| 1.75 m | 3,467 | 128 | 116 | 4/4 exact |
| 34 cm | 1,826 | 117 | 133 | 4/4 exact |
| 7 cm | 1,695 | 116 | 106 | 4/4 exact |
| 8 mm | 1,763 | 75 | 100 | 4/4 exact |

The composed 9× portrait screens differed by at most 1/255. All four close shoe views at 8 mm matched on both outputs. The ground route includes 9× pavement, road and wood. The biggest single-channel differences are localized around distant people. They deserve a check in motion even where the average error is low.

The separate 1080p approach moves 4.2 m in 18 steps of 75 ms. It saved 502,814–539,624 triangles per frame across the cameras. Its largest colour shifts occurred at steps 3 and 14 on people against bright backgrounds. The worst frame by pixel count changed 0.22% of the canvas. On the two low-light window pans, the main view kept the same triangle count. The east evening view matched on both outputs for all 18 frames. The west night pan had up to 42 changed canvas pixels per frame, a peak change of 3/255 and no triangle count difference. Those small changes cannot be attributed to simplification from the counts alone.

### Crops at native resolution

Left to right, full detail, final adaptive detail and amplified absolute error. Black means identical. The error image maps the largest channel difference to red ×12, green ×8 and blue ×2, clipped at 255. From top to bottom, the 720p street at steps 1 and 3, the 1080p street at 8 mm step 3, a close glass reflection at step 4 and the separate 1080p approach at step 14. The first and last crops include their frame's largest channel change.

![Five native-size comparisons of pedestrians and their reflections](image/figure-detail.png)

### Reproduction

Use the [figure detail commands](../tools/profile/live-gpu.md#compare-figure-detail) for the two 1080p routes and the timed runs. For 720p captures, keep the 16.666667 ms step and run [replay](../tools/profile/replay.json) and [ground](../tools/profile/ground.json) for six frames per pose. Run [cameras](../tools/profile/cameras.json) for four frames per pose with `--modes direct,prepass`. Compare matching modes with `live-diff.mjs --from MODE --to MODE`. In the CSV, zoom step −1 is the wide view and 2 is 9×. The figures, ground, cameras and replay controls came from the parent build. The walk comparison uses the branch's startup switch.

Local captures for this run are in `.local/geom/`. The pairs are `basefig` and `display-quality`, `base-replay` and `display-replay`, `base-ground` and `display-ground`, `base-cam` and `display-cam`, and `held-base` and `held-new`. The earlier trial uses the `fig-` prefix in place of `display-`. The warmed-up runs are `paired2.json` and `paired2-meter.json`. These raw captures are local only. The CSV and comparison image travel with the branch.

All 190 automated tests passed. The playable test build passed the 92 hiding-spot checks and all eight figure pose checks with WebGL blocked. Movement, both **L** notices, shrinking, growing, zoom and resizing ran to 250 frames with no browser errors or WebGL requests.
