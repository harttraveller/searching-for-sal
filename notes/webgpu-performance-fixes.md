# Gemini performance pass and regression checks · 21 December 2026

The integration combines Gemini's five phases (`opt/performance`, `cb6d9b7`) with fixes for moving geometry, room visibility, missed artwork, adaptive resolution and Asset Studio. The previous WebGPU-only checkpoint is `0f4974f`. Startup and sustained street performance improved. **The first street view still hitches, and 1080p does not sustain 60 FPS.**

## Before and after

Headless Chrome 159 on an Apple M2 Max, Metal, full resolution, default `prepass` with moving reflections, 16.666667 ms simulation steps. The [live profiler](../tools/profile/live-gpu.md) disables adaptive scaling. Each table entry shows FPS followed by the 95th percentile callback gap in milliseconds. Individual runs are sensitive to browser and machine load.

| 720p, 90 frames per view, no GPU meter | Previous | Gemini | Corrected |
| --- | ---: | ---: | ---: |
| Street | 49.4 / 26.5 | 57.0 / 17.1 | 56.8 / 20.5 |
| Walk | 52.0 / 24.8 | 60.0 / 16.8 | 60.0 / 17.5 |
| Return | 47.9 / 25.8 | 60.0 / 16.8 | 60.0 / 17.3 |

The previous column uses the first of the two [migration runs](webgpu-independent.md). The corrected run's first street gap reached 96 ms. Both walking and returning stayed under 19 ms throughout.

| 1080p, 90 frames per view, GPU meter enabled | Before Gemini | Gemini phase 5 | Corrected |
| --- | ---: | ---: | ---: |
| Street | 36.6 / 33.5 | 47.4 / 25.2 | 53.1 / 23.7 |
| Walk | 40.1 / 32.3 | 54.2 / 22.4 | 60.0 / 17.5 |
| Apartment at night | 59.1 / 19.6 | 58.8 / 16.9 | 58.2 / 17.6 |
| Return | 36.1 / 36.0 | 51.9 / 24.5 | 57.4 / 20.9 |

The first two 1080p columns use Gemini's saved `opt-base/1080` and `opt-p5f/1080` captures. Peak tracked GPU allocations along that route went from 714.7 MiB to 537.8 MiB and then 539.6 MiB. This excludes driver overhead, transient storage and other processes. The 500 MB target remains open. The longest corrected street gap was 98.5 ms on the first step. In a separate **unmetered 1080p** test, 180 frames per view gave 54.8 / 59.7 / 57.7 FPS on the street, walk and return. The p95 gaps were 22.2 / 18.1 / 19.9 ms.

**Startup.** The instrumented workbench profile took 7.30 s to reach the game, down from 17.71 s at the previous checkpoint. World construction for the buildings fell from 11.58 s to 2.21 s. The separate compatibility test reached native gameplay at 7.38 s, versus 7.46 s in Gemini's build. The three short workbench profiles reached 60 FPS.

**Room transitions.** On a 120-frame 720p route, the shop entry stayed at 60 FPS with a worst gap of 31.2 ms versus 25.4 ms before the fixes. The first visit to the night apartment averaged 58.7 FPS with a worst gap of 50.8 ms versus 59.3 FPS and 42.8 ms. A full dusk turn peaked at 62.9 ms versus 64.4 ms. These are single comparisons. Visible sheets now render real content immediately. Full-resolution promotion still happens one sheet at a time.

## Quality checks

- [Per-frame comparisons](webgpu-performance-fixes-frames.csv) cover the lighting, replay and ground suites in order, at 1280 × 720, three 50 ms steps per view. The three comparisons use the previous WebGPU checkpoint, Gemini's build and an isolated bounds-only fix. On the third 8 mm paint frame, screen mean error against the previous build fell from 92.11 to 0.31 out of 255. Pixels changing by more than eight levels fell from 901,625 to 5,150. Updating cached bounds restores the raised paint after moving between road patches.
- Across all 63 frames, mean screen error against the checkpoint fell from 5.56 to 1.36. All 63 still differed. The lamp-arm contrast stayed at 50.21 versus 50.10. The largest remaining changes were in street views. Gemini's pass changes antialiasing, reflections, lettering and some geometry detail. Inspect the glass and road while moving, and handwritten text at reading distance. Use `?msaa` to compare four-sample antialiasing with the default FXAA. The profiler now supports `--msaa`. Older reports may omit that flag.
- Culling now accounts for the depth of a ceiling behind the window. The reflection probe can include restored exterior meshes behind the player. Lighting an opaque canvas no longer depends on whether the artwork was previously seen. Approaching an artwork after a distant view runs the same text-size check as a close first view.
- The [resize test](../tools/claude/checks/resize.mjs) forced four resolution drops, resized while paused, then simulated 60 Hz. Every resize submitted a visible frame. The 400 × 225 viewport recovered from 220 × 123 to full size over four steps. The profiler's timing runs alone cannot check this.
- 149 automated tests passed. The browser probe passed all 92 hiding spots and eight poses with WebGL blocked. All six cutaways and the animated flight checks passed. A separate 835-frame check showed the fish in the gazing ball, Saturn at night and the daytime telescope view without any WebGL requests. Asset Studio rendered the register in three sampling modes, grid, wireframe, drawer, resize, geese, airliner, Bijou and subway car without GPU validation errors.

## Windows follow-up

The [next startup pass](windows-startup.md) supersedes these measurements and adds an isolated diagnostic.

The [startup check](../tools/profile/check-startup.mjs) now counts all five street shader modules. It observed 17 asynchronous render pipeline requests, at most two outstanding together. The earlier counter saw only nine requests on Gemini's split shaders. This limit covers the street compilation queue. It cannot constrain all browser or driver threads. The missing-device cases, WebGL block, resize and device-loss tests passed on macOS.

Adam's Windows freeze remains unverified. Start with the [staged Windows investigation](webgpu-independent.md#windows-follow-up-before-wider-testing) on controlled hardware. The standard startup check launches the full game. Avoid that check on the affected machine until a limited test and an agreed retest are in place.
