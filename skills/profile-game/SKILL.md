---
name: profile-game
description: Use the Searching for Sal profiler to diagnose slow builds, startup delays, frame drops, low FPS, CPU or GPU bottlenecks and memory growth, or to verify that an optimization preserves game quality.
---

# Profile Searching for Sal

Run commands from the repo root. See the [profiler guide](../../tools/profile/README.md) for setup, retake JSON and metric definitions. For a diagnosis request, report evidence and next experiments without changing the game.

## Choose the capture

- For packaging alone, run `node tools/profile/run.mjs --build-only`. For a long loading screen, run the full browser profile so it measures world construction and shader startup.
- For general performance, run `node tools/profile/run.mjs`. Save the printed directory as the baseline. Keep the checkout stable during capture because packaging and instrumentation read the source separately.
- For a specific location, pass `--views path/to/views.json` with the reported retake and a representative control view. Use `pan` for camera rotation. Reproduce interactions such as walking through a door separately in the playable game.
- Use `--frames 20` for a smoke test or longer runs such as `--frames 300` for intermittent stalls. Repeat a view within one run to investigate memory growth.

## Trace the cost

Read `summary.txt` first, then use `report.json` to check the leading hypothesis.

- Compare `build.stages` with `startup.buildTimes`. Treat module sizes as evidence about bundle weight only.
- For stutters, inspect `scenes[i].stats.worst` alongside p95 and p99 intervals. Check which systems or passes were expensive on those frames. For sustained low FPS, also examine median intervals and mean work.
- Follow `cpu.game` to the nearest game callers and `cpu.self` to the executing functions. Inspect the matching `.cpuprofile` for call paths. Native samples can include driver waits.
- Check GPU sample coverage, submission times, calls and triangles per pass. GPU work can overlap CPU work. Never add those timings or interpret missing GPU samples as zero.
- Compare stage snapshots, scene `before` and `memory`, and heap trends. Look for persistent growth after collection. Avoid calling a single heap increase a leak.

## Verify an optimization

When asked to optimize, target one measured cost at a time. Prefer reusing identical resources, eliminating repeated work or skipping demonstrably invisible work. Preserve resolution, detail, lighting, reflections, animation, audio and gameplay.

Replay with the same options and append `--baseline <previous-run-directory>`. Omit `--out` for a fresh output directory. Compare on the same machine under similar load. Deltas are current minus baseline. Repeat noisy results. If sampling overhead is suspected, capture a separate matched pair with `--no-cpu` on both runs.

Inspect the numbered PNG pairs even when `changedPct` is small. They show the starting views only. Check motion, interactions and sound in a normal build and run the relevant [game checks](../../README.md#building-and-checking-the-game). Report the affected views, source locations, measured changes, quality checks, remaining uncertainty and paths to the captures.
