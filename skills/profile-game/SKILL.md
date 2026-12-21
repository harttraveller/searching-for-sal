---
name: profile-game
description: Use the Searching for Sal profiler to diagnose slow builds, startup delays, frame drops, low FPS, CPU or GPU bottlenecks and memory growth, or to verify that an optimization preserves game quality.
---

# Profile Searching for Sal

Run commands from the repo root. See the [profiler guide](../../tools/profile/README.md) for setup, retake JSON and metric definitions. For a diagnosis request, report evidence and next experiments without changing the game.

## Choose the capture

- For a system freeze, keep the full game off the affected machine. Use `node tools/profile/windows-probe.mjs` to generate the [isolated diagnostic](../../notes/windows-startup.md#isolated-diagnostic). On separate controlled hardware it checks a device, then offers one optional compile without building the world. A pass cannot clear the machine for a full run.
- For packaging alone, run `node tools/profile/run.mjs --build-only`. For slow loading, use the full profile and `node tools/profile/check-startup.mjs` to check compatibility, cancellation, pipeline concurrency and queue pressure. On Windows, append `--full-game` to browser profiles only when the machine is cleared for full startup.
- For general performance, run `node tools/profile/run.mjs`. Save the printed directory as the baseline. Keep the checkout stable during capture because packaging and instrumentation read the source separately.
- For the playable WebGPU renderer, follow the [live profiler guide](../../tools/profile/live-gpu.md). Compare frame pacing with `node tools/profile/live-gpu.mjs --modes prepass --frames 180 --step-ms 16.666667 --views street,walk,street-repeat`. Chrome is the default. Add `--browser firefox` for a separate run in a visible Firefox window. Keep the replay visible. Set `SAL_FIREFOX` to its executable if needed.
- For an opening hitch, also run `node tools/profile/live-gpu.mjs --opening-turn --size 1920x1080`. It measures the first eight gameplay frames at spawn followed by a full turn. The street retake changes the camera and simulation time first. Report the two separately. Use [street-detail.json](../../tools/profile/street-detail.json) for exterior and interior print and shadow comparisons.
- For stalls after walking or turning back, use the [long street walk](../../tools/profile/live-gpu.md#measure-returning-to-the-street-and-reading-prints). Keep `street,walk` together at 900 frames per leg. Compare the first burst of mip passes, the gaps after walk frames 542 and 583, and peak and final allocations. Check [print-walk.json](../../tools/profile/print-walk.json) separately for distant, close, zoomed and repeat views.
- For WebGPU pass timings and allocations, run `node tools/profile/live-gpu.mjs --modes prepass --gpu-meter --frames 300 --step-ms 16.666667 --views tools/profile/movement.json`. This covers a doorway crossing, the smallest player, a turn at dusk and a return to the street. Repeat without the meter for FPS.
- For lighting changes, capture before and after with `--modes prepass --capture-only --frames 3 --views tools/profile/lighting.json` at 1280 × 720. Run `node tools/profile/workbench.mjs <capture directory>` to check the work light on both sides of the lamp arm shadow. Keep the full pixel comparisons and the screen captures.
- When testing WebGL edge or depth differences, run `node tools/profile/sample-grid.mjs` and record the actual sample count. Repeat the WebGPU capture with `--paired` and compare to the default at the same resolution and step. The optional `?paired` game mode repeats the main camera at two subpixel offsets. A matching synthetic grid still requires pixel checks on real frames. Report its cost separately.
- For changes to camera visibility, compare `--modes direct,prepass --capture-only --frames 2 --views tools/profile/cameras.json` before and after. Check both candidate canvases against their own controls and against the preceding build. The playable default is `prepass`. Use `hiz` to measure the effect of disabling early depth for the main camera and cube.
- For a specific location, pass `--views path/to/views.json` with the reported retake and a representative control view. Use `pan` for camera rotation. Reproduce interactions such as walking through a door separately in the playable game.
- Use `--frames 20` for a smoke test or longer runs such as `--frames 300` for intermittent stalls. Use `--laps 3` to compare allocations and transition spikes at the same views without reloading. Count explicit releases separately from memory reclaimed by the browser.

## Trace the cost

For instrumented WebGPU runs, check `gpuMeter.status`, dropped or invalid samples, and rounded zeros. Use `gpuMeter.ms.covered` for the union of pass intervals. The eye, reflections, shadows and post-processing can overlap. Inspect `counters[i].gpuMs` alongside capture and bake events. `gpuMeter.memory` tracks logical allocations and explicit releases. Validate suspected leaks independently.

For live renderer runs, read `live-gpu.json`. Check `complete`, browser, hardware adapter, controls and full resolution. Compare `gapMs.p95`, slow frame counts, `submitMs` and `msPerFrame` with the final queue drain. Repeat under similar load and report slower runs too. Archived WebGL runs count all Three.js calls. WebGPU `inspect` counts indirect scene draws only.

For `run.mjs`, read `summary.txt` first, then use `report.json` to check the leading hypothesis.

- Compare `build.stages` with `startup.buildTimes`. Treat module sizes as evidence about bundle weight only.
- For stutters, inspect `scenes[i].stats.worst` alongside p95 and p99 intervals. Check which systems or passes were expensive on those frames. For sustained low FPS, also examine median intervals and mean work.
- For heavy geometry, use the [asset review](../../tools/profile/README.md#asset-review) to join shared builders to actual submissions. Treat silhouette matches as candidates. Check [creation and simplification](../create-assets/SKILL.md) before editing shared shapes.
- Follow `cpu.game` to the nearest game callers and `cpu.self` to the executing functions. Inspect the matching `.cpuprofile` for call paths. Native samples can include driver waits.
- Check GPU sample coverage, indirect commands and candidate triangles. Use exact replay for post-cull counts. GPU work can overlap CPU work. Never add those timings or interpret missing GPU samples as zero.
- Compare stage snapshots, scene `before` and `memory`, and heap trends. Look for persistent growth after collection. Avoid calling a single heap increase a leak.

## Verify an optimization

When asked to optimize, target one measured cost at a time. Prefer reusing identical resources, eliminating repeated work or skipping demonstrably invisible work. Preserve resolution, detail, lighting, reflections, animation, audio and gameplay.

**The default is no perceptible loss of quality.** Keep measuring exact differences. Use the [visual regression checks](../../tools/profile/README.md#checking-quality) to decide what they mean. Compare with both the preceding build and a known-good reference to catch gradual drift. Never treat a low average error or the agent's visual impression alone as proof that a change is safe. If a visible tradeoff is uncertain, keep the established behavior by default and show the user the affected area before adopting the change.

For `run.mjs`, replay with the same options and append `--baseline <previous-run-directory>`. Omit `--out` for a fresh output directory. Compare on the same machine under similar load. Deltas are current minus baseline. Repeat noisy results. If sampling overhead is suspected, capture a separate matched pair with `--no-cpu` on both runs.

For strict WebGPU checks, run `node tools/profile/run.mjs --exact --frames 6 --views tools/profile/replay.json` before changing the game. Repeat the unchanged control and each candidate with `--baseline <exact-run-directory>`. Investigate mismatches in the game buffer, composed screen and exposure on every affected frame. The exact check still fails on differences. Require zero differences throughout when pixel identity is explicitly requested. Keep these readbacks separate from performance runs.

For camera culling, also compare `--exact --frames 4 --views tools/profile/cameras.json`. For mail-tube occlusion, use `--exact --frames 5 --views tools/profile/mail.json`. Give each suite its own baseline. Check the calls and triangles in `exact.json` to confirm the optimized path ran. Compare actual callback start gaps as well as browser frame intervals when faster submission changes exposure readback stalls.

Inspect the numbered PNG pairs from the general profiler even when `changedPct` is small. They show the starting views only. Check motion, interactions and sound in a normal build and run the relevant [game checks](../../README.md#building-and-checking-the-game). Report the affected views, source locations, measured changes, quality checks, remaining uncertainty and paths to the captures.

## Verify the live renderer

For indoor light or material changes, include `node tools/profile/live-gpu.mjs --modes prepass --capture-only --frames 3 --views tools/profile/lighting.json`. Check the [Brass & Bell workbench](../../notes/webgpu-lighting.md) for cast shadows, material highlights and light leaking beneath the furniture. Use a fresh page for each capture. Check the lamp shadow strips as well as full-frame errors. Report any pixel changes even when the measured difference is small.

Use `node tools/profile/live-gpu.mjs --modes prepass --capture-only --frames 6 --views tools/profile/replay.json` before and after changes. Repeat with `--views tools/profile/ground.json` for close pavement, paint, road, wood and zoom. Use `--modes direct,prepass` with the replay suite and four frames of `tools/profile/cameras.json` to isolate visibility within WebGPU. Run the applicable pairs in each target browser. The first mode supplies the reference. Capture-only saves every step and omits timing.

For adaptive character geometry, [compare figure detail](../../tools/profile/live-gpu.md#compare-figure-detail) with and without `--full-geometry`. Check the 9× portraits at all four heights, approach the walkers and inspect the shop windows at night. Measure triangles in the main view and reflections separately.

For [scenery comparisons](../../tools/profile/live-gpu.md#compare-scenery-detail), keep figure detail fixed and use `--full-scenery` as the control. Compare the parked cars, shop windows and ground at all sizes and at 9×. Sum the near and distant draws for split batches before comparing visible instance counts.

Use `node tools/profile/live-diff.mjs "$BEFORE" "$AFTER"` for two saved WebGPU capture directories. Add `--from webgl` when the baseline is an archived WebGL capture. The game has no WebGL fallback. Add `--exact` to fail on any changed pixel. Verify the paired flags and retain the per-frame counts in the report.

Require a complete replay with matching controls, quality and dimensions. Repeat the unchanged control to measure variation. Check both canvas and screen for every step. Compare `inspect` for WebGPU work counts. Report [differences in both images](../../tools/profile/live-gpu.md#check-pixels-separately) even if the CLI succeeds. Reserve pixel identity for the tested pairs with zero differences throughout. Use a WebGL reference for any claim of parity with the original renderer.
