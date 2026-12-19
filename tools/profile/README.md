# Profiling Searching for Sal

Use Node 24 and run `npm ci` in the project root. For browser runs, install Chrome and run `npm ci --prefix tools/claude` once for Puppeteer and Sharp. Set `CLAUDE_CHROME` if Chrome is installed elsewhere. No server or running review browser is required.

```sh
node tools/profile/run.mjs --build-only
node tools/profile/run.mjs --out .local/before
# Make one change, then replay with the same settings.
node tools/profile/run.mjs --out .local/after --baseline .local/before
```

Each run prints its directory. Omit `--out` for a fresh directory under `.local/profiles`. An explicit directory must be new. Only private builds are written. The profiler leaves the playable HTML and the review browser alone. Keep the checkout stable during each run because the packaging and instrumented builds read the source separately.

## Finding a bottleneck

Start with `summary.txt`. Use `report.json` to inspect the numbers behind it. All times are milliseconds unless indicated. Memory fields are bytes except for Node peak RSS in KiB.

1. **Packaging** — check `build.stages` for bundling, compression and assembly costs. `wallMs` includes a fresh Node process, esbuild metadata and report overhead. `build.modules` ranks minified contributions before gzip. `build.assets` ranks embedded strings. Size alone cannot establish time spent compiling a module.
2. **World startup** — check `startup.buildTimes` and `startup.stages` for slow stages and jumps in allocations. Stage durations include async waits within a stage. The total includes loading and yields between stages. Inspect `startup.cpu.game` for the closest game functions behind expensive native or Three.js calls. `cpu.self` attributes samples to the executing leaf. Counts can include time blocked in native calls. Open the corresponding Chrome `.cpuprofile` for stacks. The saved source map powers the file and line rankings.
3. **Frame drops** — start with `scenes[i].stats.worst`. Each row links the interval until the next animation callback to the preceding frame's systems, passes, heap and GPU query. FPS uses total elapsed frame time. Intervals over 20 and 34 ms are useful on a 60 Hz display. Callback cadence is a proxy for presentation. Check the actual refresh rate and repeat noisy runs.
4. **Rendering** — compare callback work, GPU elapsed time, and draw counts. Main, secondary scene cameras and postprocessing accumulate across all renders. Pass submission times are nested inside draw time. They can include driver waits. GPU queries run asynchronously and can overlap CPU work. Missing, disjoint or late results are excluded. Check `stats.gpu.n` when available. Software rendering has different bottlenecks.
5. **Memory** — compare `before`, `memory`, `stats.heap` and `largestImages`. The existing budget meter estimates texture, buffer and render target storage. Decoded audio and image backing are estimates too. These counters can overlap, exclude driver internals and do not measure total process memory. Repeat the same view several times to check for persistent growth across garbage collections.

## Replaying a problem

The default run loads one world in a fresh headless browser and records 90 frames each at street level, a shop threshold and inside the mail lines. It fixes Sal's first hiding spot, enables audio with browser output muted, and locks the usual full resolution at 1280 × 720. Each view gets five warmup draws and a reference PNG before live animation. The game uses its own time step. This covers camera and simulation work. Add targeted cases for traversal, interactions or other settings.

Use `--frames 20` for a smoke test or `--frames 300` for tails. Use `--no-cpu` to recheck timings without V8 sampling. Both modes still include timers and allocation tracking. World construction can dominate short runs. Use `--views file.json` to focus on one or more retake positions. Provide an array like this one. Optional `pan` is total horizontal look input in radians across the run.

```json
[{"name":"Hudson","x":0.226,"z":9.409,"yaw":0.112,"pitch":-0.222,"n":0,"level":0,"t":35.2,"hour":17.18101,"pan":0.6}]
```

## Checking quality

Compare on the same machine with similar background load. The tool checks the browser version, renderer, settings, views and sample count. Deltas are current minus baseline. `changedPct` counts pixels where any RGB channel changed by more than 16 out of 255. Review each pair of numbered PNGs even for a small delta. Timing, stateful animation and lighting can cause differences. A matching still cannot verify motion, interaction, sound or off-camera detail.

Prefer changes that avoid duplicate work, reuse identical resources or skip demonstrably invisible work. Check that reflections, shadows, small props, animation and text survive. Recheck gameplay using the [project checks](../../README.md#building-and-checking-the-game) and the affected actions in a normal build before accepting a speedup.

Run `node --test tools/profile/test.mjs` for the analysis tests. If the main loop changes, update the checked insertion points in `build.mjs` here and run a short capture.
