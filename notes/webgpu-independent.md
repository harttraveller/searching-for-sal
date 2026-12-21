# A single WebGPU renderer · 20 December 2026

The playable [index.html](../index.html) and the local build both run on WebGPU. The game opens one graphics context, checks for a hardware adapter and device before constructing the block, and offers browser guidance if initialization fails. Device loss stops play and offers a reload. There is no automatic renderer switch.

The previous build at `34d972a` still compiled WebGL programs and used WebGL for several passes even when WebGPU drew the street. Removing that work saved about three seconds in one matched startup comparison here. **A Windows freeze is still an open issue.** Both new street runs also fell short of 60 FPS.

## What changed

- Three.js still supplies geometry, materials, transforms and cameras. The game submits rendering work through WebGPU. Canvas 2D still paints signs, art and other textures. The old WebGL renderer, warmup, shader sources and framebuffer transfers have been removed.
- [Light cameras](../src/gpu/light-cameras.js) capture the static scene before the neighbors appear. The native shadow pipeline writes directly to [lamp, lantern, floor and window depth textures](../src/gpu/light-maps.js). Sun, moving shadows, reflection views, the gazing ball, lenses, sky, flight effects and all six masked cutaways use the same device.
- [Surface compilation](../src/gpu/renderer.js) shares two asynchronous slots across single-sample and multisample variants. This only limits outstanding surface pipeline requests. Other passes compile separately and browsers and drivers control their own thread counts.
- The asset viewer, review tools and [profiler](../tools/profile/README.md) use WebGPU. Use stored captures to compare against WebGL. An archived build requires an explicit profiler option. The separate sample-grid diagnostic still compares rasterization APIs outside the game.

## Loading and frame times

Chrome 159 on an Apple M2 Max, Metal, 1280 × 720. Each startup used a fresh headless process with Chrome's GPU shader disk cache disabled. The loading time ends when the loading panel disappears. Counters ran through the second rendered frame. Each row is a single observation and operating system caches can persist.

| Build | WebGL program links | Surface requests | Peak outstanding | Load |
| --- | ---: | ---: | ---: | ---: |
| Previous WebGPU with WebGL startup | 134 | 20 | 20 | 20.841 s |
| WebGPU alone before limiting compilation | 0 | 22 | 22 | 18.335 s |
| Two surface requests at a time | 0 | 22 | 2 | 18.057 s |
| Final with early device and canvas checks | 0 | 22 | 2 | 17.813 s |

In a separate instrumented final run, building the block took 11.58 s of 17.71 s. The final lighting stage including renderer creation and waiting for the first draw took 1.29 s. Packaging took 343 ms. The allocation meter recorded a peak of 651 MiB of logical WebGPU buffers and textures at startup and 663 MiB by the end of the three workbench views. This exceeds the 500 MB target. Actual card residency, browser overhead, driver storage and transient allocations require separate measurement. Avoid adding the JS heap and estimated image bytes to infer process memory.

The street test used 90 frames per view, 16.666667 ms simulation steps, full resolution, default `prepass`, moving reflections enabled and no GPU meter. Each cell shows FPS and the 95th percentile callback gap in milliseconds.

| View | Previous WebGPU | Final | Final repeat |
| --- | ---: | ---: | ---: |
| Street | 51.3 / 24.7 | 49.4 / 26.5 | 50.3 / 24.5 |
| Walk | 52.7 / 24.4 | 52.0 / 24.8 | 51.0 / 25.1 |
| Return | 49.0 / 23.8 | 47.9 / 25.8 | 47.7 / 28.0 |

Both final runs were slightly slower than the single previous run. More alternating trials would be needed to attribute the difference. The three separate 24-frame Brass & Bell profiles each reached 60 FPS with 9.6–10.7 ms p95 of covered GPU pass time.

## Visual and gameplay checks

The [per-frame comparison](webgpu-independent-frames.csv) covers 21 views in order from `lighting.json`, `replay.json` and `ground.json` at 50 ms per step. Each of the three steps saves the canvas and the composed screen. Mean errors are absolute channel differences on a 0–255 scale. The final build matched the initial WebGPU-only trial on all 63 frames after limiting compilation and moving the device checks.

| Reference and candidate | Both images exact | Canvas mean error | Screen mean error |
| --- | ---: | ---: | ---: |
| Previous WebGPU to final | 3 / 63 | 0.169 | 0.172 |
| Original WebGL to previous WebGPU | 0 / 63 | 0.864 | 0.941 |
| Original WebGL to final | 0 / 63 | 1.002 | 1.078 |

- The largest count of screen pixels changing by more than eight levels relative to the previous WebGPU build was 20,635 of 921,600 on the first walking frame. Check movement past shop glass and street shadows by eye. Small averages can hide visible differences.
- The Brass & Bell task lamp retained 88.21 lit and 38.11 shadow luminance, with the same 50.10 contrast as the previous WebGPU build and the original WebGL capture. The 27 close ground frames differed by at most three levels per screen channel relative to the previous WebGPU build, including 8 mm and 9× views.
- With WebGL blocked, the test build passed all 92 hiding spots, routes, collisions, tagging and eight pose checks, then advanced through movement. Camera retakes and scripted interactions checked the gazing ball and fish, Saturn after dark, daylight telescope, all six cutaways, birds and aircraft. The tank lining had hidden the ducks and was corrected before the final cutaway check. These checks do not cover every interaction or hardware combination.
- All 142 automated tests passed. The [startup check](../tools/profile/check-startup.mjs) simulated a missing API, missing adapter, reported software fallback, denied adapter and denied device. All displayed guidance before creating a graphics context. The native run recorded only one WebGPU context, successfully resized twice and showed a reload prompt after deliberate device loss. One earlier run left its Node harness alive after Chrome exited. A fresh run with step logging completed cleanly.

## Windows follow-up before wider testing

The reported freeze occurred on a Windows PC with a 3 GB GTX 1060. The previous WebGL shader burst is gone. These Mac measurements cannot establish the cause of the machine freeze or rule out other compilation, memory or driver issues.

1. Build a small, cancellable Windows startup probe with no world construction. Check adapter limits, then compile one representative pipeline at a time. Record elapsed time, CPU utilization, responsiveness outside the browser, GPU memory pressure and device loss. Stop at the first sign of resource pressure.
2. On controlled Windows hardware, compare one versus two outstanding surface requests, then add the lighting resources and remaining startup stages incrementally. Check peak memory and transient allocations before attempting a full cold start.
3. Get agreement before any retest on the affected PC. Avoid asking the player to rerun the old full build. A successful browser support check alone cannot establish that a full load is safe.
