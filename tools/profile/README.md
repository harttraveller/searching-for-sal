# Profiling Searching for Sal

For camera replays and pass timings use the [live WebGPU profiler](live-gpu.md). It measures real game frames, compares GPU visibility strategies and checks rendered pixels. Both profilers use the playable WebGPU renderer.

Use Node 24 and run `npm ci` in the project root. For browser runs, install Chrome and run `npm ci --prefix tools/claude` once for Puppeteer and Sharp. Set `CLAUDE_CHROME` if Chrome is installed elsewhere. No server or running review browser is required.

```sh
node tools/profile/run.mjs --build-only
node tools/profile/run.mjs --out .local/before
# Make one change, then replay with the same settings.
node tools/profile/run.mjs --out .local/after --baseline .local/before
```

Each run prints its directory. Omit `--out` for a fresh directory under `.local/profiles`. An explicit directory must be new. Only private builds are written. The profiler leaves the playable HTML and the review browser alone. Keep the checkout stable during each run because the packaging and instrumented builds read the source separately.

## Startup and Windows testing

For a reported machine freeze, keep the game closed on the affected PC. Use `node tools/profile/windows-probe.mjs` to generate `.local/windows-probe.html`. It runs offline, requests a device on the first click and offers one real street shader compile on a second click. No scene, draw calls or automatic game launch. Even one compile can stall a driver. Start on a separate test machine and follow the [Windows test plan](../../notes/windows-startup.md).

For a machine already cleared to run the **full game**, build it and run `node tools/profile/check-startup.mjs`. The check disables Chrome's GPU shader disk cache, blocks WebGL, checks error handling, stalls a pipeline promise, cancels startup, verifies the request and upload limits, resizes the canvas and simulates device loss. It prints measured startup counters. `peakImageBytes` estimates four bytes per external source pixel between completed queue waits. One large image can exceed the 8 MiB target.

Windows players must choose **Load game**. On cleared test hardware, append `--full-game` to `check-startup.mjs`, `run.mjs` or `live-gpu.mjs` to acknowledge that prompt in automation. These runs can start the full game multiple times. The build-only path and the isolated probe generator need no such flag.

The `slow-lighting` case holds the first queue wait at 80% until the loading status changes, checks that no further submissions were made, then lets the game finish. It adds 60 seconds to the clock to exercise the former overall limit. The `slow-module` case adds 11 seconds before testing Escape. Use only `limited` and `native` for startup timings.

## Finding a bottleneck

Start with `summary.txt`. Use `report.json` to inspect the numbers behind it. All times are milliseconds unless indicated. Memory fields are bytes except for Node peak RSS in KiB.

1. **Packaging** — check `build.stages` for bundling, compression and assembly costs. `wallMs` includes a fresh Node process, esbuild metadata and report overhead. `build.modules` ranks minified contributions before gzip. `build.assets` ranks embedded strings. Size alone cannot establish time spent compiling a module.
2. **World startup** — check `startup.buildTimes` and `startup.stages` for slow stages and jumps in allocations. Stage durations include async waits within a stage. The total includes loading and yields between stages. Inspect `startup.cpu.game` for the closest game functions behind expensive native or Three.js calls. `cpu.self` attributes samples to the executing leaf. Counts can include time blocked in native calls. Open the corresponding Chrome `.cpuprofile` for stacks. The saved source map powers the file and line rankings.
3. **Frame drops** — start with `scenes[i].stats.worst`. Each row links the interval until the next animation callback to the preceding frame's systems, passes, heap and GPU query. FPS uses total elapsed frame time. Intervals over 20 and 34 ms are useful on a 60 Hz display. Callback cadence is a proxy for presentation. Check the actual refresh rate and repeat noisy runs.
4. **Rendering** — compare callback work, indirect command counts and candidate triangles before GPU culling. With timestamp queries, `gpuMs` measures the union of covered pass intervals. This can overlap CPU work. Check `stats.gpu.n` before interpreting a timing. Use the live profiler for individual passes and exact mode for post-cull geometry counts.
5. **Memory** — compare `before`, `memory`, `stats.heap` and `largestImages`. The existing budget meter estimates texture, buffer and render target storage. Decoded audio and image backing are estimates too. These counters can overlap, exclude driver internals and do not measure total process memory. Repeat the same view several times to check for persistent growth across garbage collections.

## Replaying a problem

The default run loads one world in a fresh headless browser and records 90 frames each at street level, a shop threshold and inside the mail lines. It fixes Sal's first hiding spot, enables audio with browser output muted, and locks the usual full resolution at 1280 × 720. Each view gets five warmup draws and a reference PNG before live animation. The game uses its own time step. This covers camera and simulation work. Add targeted cases for traversal, interactions or other settings.

Use `--frames 20` for a smoke test or `--frames 300` for tails. Use `--no-cpu` to recheck timings without V8 sampling. Both modes still include timers and allocation tracking. World construction can dominate short runs. Use `--views file.json` to focus on one or more retake positions. Provide an array like this one. Optional `pan` is total horizontal look input in radians across the run.

```json
[{"name":"Hudson","x":0.226,"z":9.409,"yaw":0.112,"pitch":-0.222,"n":0,"level":0,"t":35.2,"hour":17.18101,"pan":0.6}]
```

## Checking quality

The default goal for optimizations is **no perceptible loss of quality**. Pixel comparisons help locate changes. A small average can hide a missing shadow, and one bad frame can be a visible flash.

1. Save matching views before and after each change. Repeat the unchanged build to measure noise. Keep a known-good reference, such as the original WebGL capture, so a series of small edits cannot quietly erase detail.
2. Review the worst frames and the affected areas at native scale, then zoom in to diagnose differences. Include side-by-side crops or a slider in the report when changes are localized. Record the affected camera and step, the size and magnitude of changes, and what the player sees. A channel threshold such as `over8` is a diagnostic, never an automatic pass.
3. Check the features at risk. For lighting, measure the [lamp arm shadow](live-gpu.md#check-pixels-separately) on both sides and inspect highlights and light leaks. For detail, compare pavement, wood and road at 8 mm and at 9× zoom. For reflections and visibility, turn and walk past windows, wet paving and doorways. Play the sequence at normal speed to catch flicker, popping, stale reflections and black frames.
4. Keep changes with a measured benefit when the evidence supports preserved quality. Fix or revert a clear regression. For borderline changes, preserve the known-good default and show the user the comparison. State which views or behaviors remain untested.

Use separate fixed-step replays for image comparisons. For WebGPU, follow the [live renderer guide](live-gpu.md#check-pixels-separately). For strict regression tests, exact mode defaults to six frames per view. Its strict result is useful for locating differences even when pixel identity is optional.

```sh
node tools/profile/run.mjs --exact --views tools/profile/replay.json --frames 6 --out .local/control
# Repeat the unchanged game first, then use the same command with a fresh output after each edit.
node tools/profile/run.mjs --exact --views tools/profile/replay.json --frames 6 --out .local/candidate --baseline .local/control
```

The nine views include all four sizes, panning, a stationary camera, a short walk, night, zoom and pixel art. In this mode `walk: true` holds W. Each frame advances the game clock by 50 ms at quality 1, with Sal's spot fixed, CSS transitions and animations disabled, and exposure reads allowed to finish before the next step. The game runs its normal movement, lighting, animation and rendering code. Real timers, hardware, browser and font rasterization can still vary. Investigate any control mismatch before judging a candidate. Use live profiles for timing and a playable build for input, audio and adaptation checks.

For camera or visibility changes, also run both builds with `--exact --views tools/profile/cameras.json --frames 4`. The 15 views add a mail-tube turn, a grazing view along the facade, night reflections, a doorway crossing, a walking pan and a steep upward view. Capture each run separately so simultaneous browsers do not compete for graphics memory.

For changes to mail-tube visibility, use `--exact --views tools/profile/mail.json --frames 5`. These 11 views cover both sides, straight runs, a crossing, a station approach, an off-center eye, a view up at the metal panels, night, zoom and pixel art. Compare the call and triangle counts in `exact.json` to confirm the optimization was exercised.

`exact.json` records SHA-256 hashes of the top-down RGBA canvas readback and the decoded page screenshot including the HUD for **every frame**. A different hash, size or quality fails the comparison and sets a nonzero exit status. `differences.json` lists zero-based frame numbers across all views. PNGs use zero-based `view-frame.png` names. Post-cull scene draw counts and triangles are diagnostics. They may change without altering pixels. Keep runs short when disk space is limited.

If two unchanged controls differ, try `--exact --cpu-canvas` on a **new** pair. This requests software Canvas 2D texture rasterization while leaving the game on WebGPU. It can change texture pixels compared with the standard browser path. Keep the results separate, check the renderer in `exact.json` and also test normal Chrome. Never mask differing pixels or use the diagnostic flag for timings.

## Asset review

Run these from the root with the same dependencies as the profiler. The geometry pass traces the construction of the world, including props without standalone previews, the street actors and Sal. It leaves the catalog and playable HTML alone.

```sh
node tools/asset-lab/scan.mjs --geometry
node tools/asset-lab/report.mjs
# Optional submission counts. Choose a new output directory each run.
node tools/profile/run.mjs --exact --assets --frames 4 --views tools/profile/cameras.json --out .local/asset-cameras
node tools/asset-lab/report.mjs .local/asset-cameras/assets.json
```

Open `.local/lab/review.tsv` for the ranked builders and `.local/lab/geometry.json` for the geometry, section and placement records. The optional `assets.json` separates the eye from other perspective cameras for each view. Counts cover the indirect scene batches with visible instances on every replay frame. They exclude shadow maps, post-processing and other separate passes. Objects sharing a name share a counter. Unnamed meshes have no reliable placement join. The table counts the full related batch even when just one instance belongs to that builder. Parent builders include their children, so **never add the rows**. For world totals, count each placement once and each geometry buffer once. Full-detail counts are construction estimates before culling, distance changes and runtime spawning.

- **Share buffers** measures duplicate index or UV storage across finished shapes. Count each shared allocation once, even when the shape appears thousands of times.
- **Index trial** means the tool expanded compact indices and verified the original vertex bytes in order. It measures net savings on distinct registry surfaces before any sharing. Do not add the two byte columns. Identical vertex data can still give different rendered pixels when switching draw methods. Treat this as a trial until the game passes exact replay.
- **Inspect LOD** means a smaller mesh matched seven 32 × 32 silhouettes and 24 held-out, shifted views. This test ignores shading, transparency, animation, UVs, small holes and close-up detail. These meshes are discarded after scoring. Inspect the master and any proposed variant in [Asset Studio](../../README.md#reviewing-one-model) and the actual game before making a visual decision.
- **Special geometry** covers empty pools, point effects or meshes the silhouette test could not evaluate. **Logic only** registers no triangle mesh. **Retain** means the automated tests found no qualifying change.

Use the [creation skill](../../skills/create-assets/SKILL.md) for independent review and [exact replay](#checking-quality) for visual regression. Run `node tools/claude/checks/resize.mjs` on a rebuilt release to exercise adaptive changes which exact mode disables.

## Timing screenshots

Compare on the same machine with similar background load. The tool checks the browser version, renderer, settings, views and sample count. Deltas are current minus baseline. `changedPct` counts pixels where any RGB channel changed by more than 16 out of 255. Review each pair of numbered PNGs even for a small delta. Timing, stateful animation and lighting can cause differences. A matching still cannot verify motion, interaction, sound or off-camera detail.

Prefer changes that avoid duplicate work, reuse identical resources or skip demonstrably invisible work. Check that reflections, shadows, small props, animation and text survive. Recheck gameplay using the [project checks](../../README.md#building-and-checking-the-game) and the affected actions in a normal build before accepting a speedup.

Run `node --test tools/profile/test.mjs` for the analysis tests. If the main loop changes, update the checked insertion points in `build.mjs` here and run a short capture.
