# Shop glass and street frame times · 21 December 2026

The new shader saves **0.53–0.92 ms of median main-camera GPU time** when a window fills the screen, compared with the first baseline. Both the early prototype of this shader and the final version beat both baseline runs in each view. The improvement is local to the glass. **The wider street still falls short of a steady 60 FPS.**

## Review of the original priorities

The [original list](performance-priorities.md) predates the current WebGPU renderer. It already has per-camera visibility, resident geometry, indirect commands, a depth prepass, specialized opaque shaders and [guarded reflection reuse](webgpu-temporal.md). The [recent performance pass](webgpu-performance-fixes.md) also changed handwriting, texture creation, visibility, startup and CPU work. Repeating the WebGL draw-call experiments would measure a renderer the game no longer uses.

1. **Completed here, item 12 extended to shop glass.** A plain pane covers a large fraction of the screen when walking near a shop. The underlying paint is opaque even though the final glass is transparent. That distinction lets the compiler skip unused material work while keeping the live reflection.
2. **Next, item 23, the first street hitch.** Separate first-use texture creation, mipmap generation and render bundle recording. Measure what runs inside the slow frame before preloading anything. Recheck startup memory and the [Windows limits](windows-startup.md) before moving work earlier.
3. **Then item 5, reflection demand.** Establish which wet road and window reflections can actually reach the eye. Include cross streets, puddles, angled panes, surface distortion and texture filtering before narrowing a reflection. Keep the original view wherever visibility is uncertain.

## What changed

The [view collector](../src/gpu/view.js) selects the new program for plain, alpha-blended frontage in the main camera with an opaque base map, no ink, no tiling and no special finish or passage flags. Cached records recheck eligibility. Mirrors, other glass materials, masks and additive draws keep their existing paths.

The [fragment entry point](../src/gpu/surface.js) specializes the material inputs and calls the same surface finish and glazing functions. It retains both sides of the pane, microscopic normals, grain, distortion and live reflection sampling. It uses the same vertex transform, depth test, alpha blend and sampling state. The nearby reflection refresh rule still excludes shop panes within 2.8 m from temporal reuse. Lighting, geometry, camera resolution and reflection frequency are unchanged.

## Measurements

Baseline `3352c8a` includes the Windows safeguards. Fresh headless Chrome 159 sessions on an Apple M2 Max with Metal, default WebGPU prepass, full 1920 × 1080, 16.666667 ms simulation steps. Each shop leg ran for 90 frames. Median GPU milliseconds for the entire main camera are below. All timed legs had 90 valid eye samples, with no omitted frames or invalid timestamps.

| Shop view | Baseline 1 | Baseline 2 | Early return | Dedicated shader trial | Final |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pan | 8.91 | 8.98 | 8.85 | 8.52 | 8.32 |
| Stationary | 8.78 | 8.98 | 8.72 | 8.13 | 7.86 |
| Approach | 8.72 | 8.91 | 8.72 | 8.26 | 8.19 |
| Repeat pan | 8.85 | 8.98 | 8.78 | 8.45 | 8.26 |

The first attempt returned early inside the general shader after sampling the paint and grain. It saved at most 0.07 ms against baseline 1. We discarded it. Giving the compiler a separate entry point was more effective. The final version also keeps draw caching. Median time covered by all measured GPU passes fell from 11.01 to 10.22 ms on the first pan and 10.81 to 10.03 ms on the repeat. Overlapping passes count once.

Without the GPU meter the first pan went from 57.5 to 58.8 FPS. The 95th percentile gap fell from 22.8 to 21.4 ms, and the worst gap from 41.9 to 38.1 ms. The stationary view went from 59.3 to 60.0 FPS. Approach and repeat both stayed at 60.0. In the metered run the first pan's 95th percentile gap worsened from 21.2 to 24.3 ms. The GPU savings are more consistent than the change in frame pacing.

### Wider street control

Each cell gives FPS and the 95th percentile callback gap in milliseconds. The normal runs used 180 frames per leg. The instrumented runs used 90.

| Route | Normal before | Normal after | Metered before | Metered after |
| --- | ---: | ---: | ---: | ---: |
| Street | 54.8 / 23.1 | 55.3 / 21.8 | 51.5 / 25.0 | 51.4 / 25.5 |
| Walk | 59.3 / 19.3 | 58.8 / 21.0 | 60.0 / 18.3 | 60.0 / 18.4 |
| Return | 57.8 / 20.5 | 56.8 / 21.0 | 58.7 / 19.3 | 58.7 / 19.3 |

The normal walk and return were slightly slower. The metered route showed no consistent difference in GPU cost. Peak tracked allocation remained 522.5 MiB. The largest normal street gap was the first one in both builds, 102.0 and 102.7 ms. The frame call itself took 101.3 and 101.9 ms, including any browser or driver waits. The return leg began with a gap of only 18.9 and 19.0 ms.

The first metered street frame reported 127 newly recorded bundles, 912 mip passes and 21,384,028 uploaded bytes on both builds. The first return frame reported 109, 7 and 2,190,524. These counters can include setup work such as the sun bake that precedes the timer. The next investigation should time the operations within the frame separately before assigning the stall to any of them.

### Startup and gameplay

One extra main-camera pipeline is compiled through the same serial loader. The [startup checks](../tools/profile/check-startup.mjs) recorded 41 asynchronous requests, one outstanding at peak, zero synchronous pipelines and one explicit queue submission at most between waits. Native startup was 11.23 s versus 10.79 s in the earlier control. The limited-resolution run was 11.26 s versus 10.84 s. These are individual cold runs on a Mac. They cannot isolate the cost of a single pipeline or establish Windows stability.

All 175 automated tests passed. Browser checks covered 92 hiding spots, eight poses and movement with WebGL blocked, the offline one-pipeline diagnostic, Escape, a second tab, cancellation, timeout, device loss and Asset Studio in all three sampling modes. The two production packages were byte-identical.

## Visual checks

The game canvas and composited screen were compared separately in fresh sessions. Counts are totals of changed pixel positions across frames. The largest channel difference in the default mode was one level out of 255.

| Comparison | Frames | Canvas changes | Screen changes |
| --- | ---: | ---: | ---: |
| Same baseline twice, 1080p shop | 32 | 0 | 725 |
| Early return, 1080p shop | 32 | 2 | 727 |
| Dedicated shader trial, 1080p shop | 32 | 5 | 728 |
| Final, 1080p shop | 32 | 5 | 728 |
| Final, close glass at 720p | 18 | 0 | 0 |
| Final, lighting, replay and miniature detail at 720p | 63 | 0 | 140 |

The five final canvas differences were one pixel each on pan frames 3 and 4, approach frame 8, and repeat pan frames 3 and 4. The unchanged control had the same maximum of 42 screen pixels per frame as the final run. The [detail route](../tools/profile/shop-glass-detail.json) covers a 9 cm approach, looking out through the pane, night, zoom, upstairs and an oblique edge. The 63-frame comparison also agreed with the pre-safeguards build `3fc96da` to the same tolerances. Brass & Bell task lamp luminance stayed at 88.41 lit and 38.20 in shadow, a contrast of 50.21.

For the two optional sampling modes, the same close glass suite ran for two frames per view at 720p. With four-sample MSAA all 12 canvases matched and 17 screen pixels differed by one level in total. In paired mode the first comparison had 431 changed canvas pixels and 427 screen pixels. Of these, 430 canvas and all 427 screen changes were on the first inside view, concentrated around parked cars. Five pixels exceeded eight levels, with a maximum of 16. Repeating the final build against itself reproduced that entire one-frame difference. Two runs of the baseline matched exactly. Reversing the order of the builds left one canvas pixel changed by one level and all 12 screens identical. The source of the intermittent variation remains unresolved.

## Reproduce

Run each command from the repo root on each build, retaining the printed output directories. Supply the same detail JSON to the earlier build. Omit `--gpu-meter` for normal pacing. Capture in separate runs.

```sh
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --frames 90 --views tools/profile/shop-glass.json --gpu-meter
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --frames 180 --views street,walk,street-repeat
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --frames 8 --views tools/profile/shop-glass.json --capture-only
node tools/profile/live-gpu.mjs --modes prepass --size 1280x720 --step-ms 16.666667 --frames 3 --views tools/profile/shop-glass-detail.json --capture-only
node tools/profile/live-diff.mjs "$BEFORE" "$AFTER"
```

The broad capture concatenates `lighting.json`, `replay.json` and `ground.json` in that order, with three 50 ms steps per view. Local profiles and frame comparisons are under `.local/glass-pass/`. The main pairs are `before-gpu` and `after-gpu`, `before-images` and `after-images`, `detail-base` and `detail-after`, and `street-plain-before` and `street-plain-after`.
