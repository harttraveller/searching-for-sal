# Playing and measuring the WebGPU build

Run `npm run build` and open `index.html` in a hardware-accelerated WebGPU browser. The portable HTML includes its assets. The local build alias `npm run build:webgpu` writes the same game to `.local/webgpu.html`. See the [migration report](../../notes/webgpu-independent.md).

The game checks the adapter, device and canvas before building the world. It displays instructions if WebGPU is unavailable and offers a reload on device loss. All cutaways use the same canvas. In a development console, `window.salGPU?.stats` shows the most recent frame. Invoking `await salGPU.inspect()` reads per-view indirect counts and can stall. Use it outside timing runs.

Run `node build.mjs --test --webgpu` and open `.local/test-webgpu.html?check` for the game's collision, route, tagging and pose checks. Verify that `window.salGPU?.stats?.frame` advances after the checks. Also exercise movement, changes of size, zoom and resizing in the playable build. Run the automated suites with `node --test tools/profile/test.mjs tools/profile/gpu-meter.test.mjs tools/asset-lab/*.test.mjs tests/*.mjs`.

## Measure the first playable frames

Use `--opening-turn` on a fresh page to measure leaving the loading screen and looking around. The loader has already drawn its first view. The first measured step runs the next gameplay frame at the original spawn. Eight stationary steps are included in the timing, followed by a continuous full turn to the right. The clock, people, daylight and camera advance normally from the opening state. The profiler hides the instruction card as on other routes. There is no retake or warm-up.

```sh
node tools/profile/live-gpu.mjs --opening-turn --size 1920x1080
node tools/profile/live-gpu.mjs --opening-turn --capture-only --frames 32
```

The default is one prepass lap, 240 frames at 16.666667 ms. Omit `--views`. Use at least 10 frames. A shorter capture turns faster, so match `--frames` and `--step-ms` when comparing the same movement. Captures save two images per step. Compare them with `live-diff.mjs`, which checks the initial controls in `views[0].start` and each subsequent pose.

For frame pacing, omit `--gpu-meter`. In `live-gpu.json`, `submitMs` and `gapMs` include `first`, `p95`, `max` and the one-based `worstFrame`. The gap follows that frame. There is no gap after the final submission. Match `submissions[i]` and `gaps[i]` to `counters[i]` to investigate spikes. The regular `--views street` test jumps to a different direction and time before its first measured step.

Use [street-detail.json](street-detail.json) to check prints from the pavement, through a window, inside the apartments, at night and on a repeat visit. The [street report](../../notes/webgpu-street-hitch.md) includes matched timing and image comparison commands.

## Measure returning to the street and reading prints

Use a single page for both legs. The first pan ages textures for 900 frames. The walk resets the view and time of day, then moves about 26 metres down the block. Shorter runs miss both the eviction pressure and the mailboxes. Each command starts a fresh page. Save separate directories before and after the change.

```sh
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --frames 900 --views street,walk
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --frames 900 --views street,walk --gpu-meter
node tools/profile/live-gpu.mjs --modes prepass --size 1280x720 --step-ms 16.666667 --frames 6 --views tools/profile/print-walk.json --capture-only
```

In `runs[1]`, check `counters[0].mipPasses` and the next several gaps. Include `counters[i].streetscape?.mipPasses` separately when summing work across cameras. A busy GPU can delay a later callback. On the [December route](../../notes/webgpu-street-pacing.md), `gaps[541]` and `gaps[582]` showed the cost of preparing mail and small papers. Compare `submissions` at the same indices. Also inspect the worst gap anywhere in each leg in case the work moved. Use the separate metered run for GPU pass durations and memory. Compare the last command's captures with `live-diff.mjs` at matching steps.

## Compare figure detail

Press **L** in the game to switch between adaptive and full figure detail. Use `?fullGeometry` for a fresh start without the alternate triangle lists or the toggle. This switch affects only the new figure detail levels. Keep resolution, zoom, temporal reflections and the simulation step the same between runs.

```sh
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --frames 4 --views tools/profile/figure-detail.json --capture-only --full-geometry --out .local/figures-full
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --frames 4 --views tools/profile/figure-detail.json --capture-only --out .local/figures-adaptive
node tools/profile/live-diff.mjs .local/figures-full .local/figures-adaptive
```

Check the street and 9× portraits at every size. Inspect both canvas and screen differences around hair, clothes and reflected silhouettes. Repeat with [figure-walk.json](figure-walk.json), 18 frames and a 75 ms step for an approach and two low-light window pans. Use fresh output directories. For timings, omit `--capture-only` and use `--views street,walk,street-repeat --frames 180 --step-ms 16.666667`. Measure `--gpu-meter` on separate runs. The [experiment report](../../notes/webgpu-figure-detail.md) explains how to interpret the triangle counts.

## Compare scenery detail

Press **K** while playing to switch the new scenery rules off or on. **L** controls characters independently. Loading with `?fullScenery` selects the original scenery and skips the new lists and the K shortcut. The original game already reduced detail for some distant shapes.

```sh
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --frames 4 --views tools/profile/scenery.json --capture-only --full-scenery --out .local/scenery-original
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --frames 4 --views tools/profile/scenery.json --capture-only --out .local/scenery-adaptive
node tools/profile/live-diff.mjs .local/scenery-original .local/scenery-adaptive
```

The [scenery route](scenery.json) looks down the parked rows from all four heights, then repeats at 9×. It also visits a cab door and wheel, shop windows, wet paving and two other vehicle styles. Check the [ground route](ground.json) separately at 720p with six frames. To measure performance, omit `--capture-only` and use `--views street,walk,street-repeat --frames 180`. Run `--gpu-meter` separately. Use fresh directories each time. One mesh can produce two indirect commands, so sum both counts by mesh and camera when checking which instances survived. See the [measurements](../../notes/webgpu-scenery.md).

## Compare adaptive shading

Use the normal single-sample prepass at 1920 × 1080 and a 16.666667 ms simulation step. Press **I** to compare in play or load `?fullShading` to start at full eye resolution. In this trial the eye uses five out of six columns during sustained outdoor movement at full stature. Both modes still output 1920 × 1080. The exact replay holds the existing whole-canvas quality setting at 1.

```sh
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views street,walk,street-repeat --frames 180 --full-shading
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views street,walk,street-repeat --frames 180
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views tools/profile/shading.json --frames 12 --capture-only --full-shading
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views tools/profile/shading.json --frames 12 --capture-only
```

Repeat the two timing commands with `--gpu-meter` in separate runs. Compare the capture directories with `node tools/profile/live-diff.mjs BEFORE_DIR AFTER_DIR`. Use `counters[i].shading` for the actual eye dimensions and `reduced` flag. Check steps 3–7 during the turn and steps 8–12 at rest. `panFrames` in a replay view spreads the total pan over that many initial steps and then holds yaw, while time continues. Leave at least that many steps in the run.

The slow look and turns at 34 cm, 7 cm and 8 mm should stay at full resolution. Repeat with four frames of `tools/profile/figure-detail.json` for zoom and close views. Check moving text, leaves, faces, glass, light and changes of brightness after stopping. Also repeat the 720p ground and camera comparisons. A 720p run alone cannot measure the speed or quality tradeoff because it never switches grids.

## Compare incremental lighting

Press **J** or load `?fullLighting` to compare the two sun update paths. Run each of the following with and without `--full-lighting`. That flag switches off sun command caching and restores reflection invalidation on shadow uploads. Moving shadows still follow each new pose during a six-frame street capture. To compare the pose fix itself, use the approved #6 build and the same replay files.

```sh
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views tools/profile/shadow-cycle.json --frames 180
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 75 --views tools/profile/shadow-cycle.json --frames 100
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views tools/profile/shadow-stop.json --frames 86 --capture-only
node tools/profile/live-gpu.mjs --modes prepass --size 1280x720 --step-ms 75 --views tools/profile/shadow-cycle.json --frames 36 --capture-only
node tools/profile/live-gpu.mjs --modes prepass --size 1280x720 --step-ms 75 --views tools/profile/shadow-detail.json --frames 27 --capture-only
```

The first timing run uses a normal simulation step. The second accelerates sunrise and sunset to expose more updates per second of wall time. Repeat timing runs separately with `--gpu-meter`. Compare `sun/bake` and `sun/moving` with frame gaps from the unmetered runs. Exclude the first step of each view when counting live updates. Its counters include a complete shadow map from the preceding seek, outside the timed loop.

In `counters[i]`, `sunMs` measures CPU work, `sunlight.lists` counts submitted lists, and `sunlight.published` marks a completed map. Check that `reused` is empty on publication. `sunlight.saved` and `recorded` count cached and freshly encoded indexed draws. The GPU still draws both. Compare capture directories with `node tools/profile/live-diff.mjs BEFORE_DIR AFTER_DIR`. Inspect moving reflections, the stop after step 73, the six-face dusk transition and all three smaller sizes. Also check the workbench with the lighting replay below.

## Compare visibility and deferred material evaluation

Press **O** in the playable build to switch the scheduling of visibility work and the treatment of opaque floors and roads during depth rendering. Load `?originalVisibility` to start with the old behavior. This leaves the approved figure, scenery, shading, reflection and lighting policies in place.

Run each command with and without `--original-visibility`. Use separate fresh pages and compare the same mode, resolution and replay on both sides. Repeat the first two runs with `--gpu-meter` for timestamp coverage. Use unmetered runs to judge frame pacing.

```sh
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views street,walk,street-repeat --frames 180
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views tools/profile/movement.json --frames 180
node tools/profile/live-gpu.mjs --modes direct,prepass --size 1280x720 --step-ms 16.666667 --views tools/profile/cameras.json --frames 4 --capture-only
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views tools/profile/figure-detail.json --frames 4 --capture-only
node tools/profile/live-gpu.mjs --modes prepass --size 1280x720 --step-ms 16.666667 --views tools/profile/mail.json --frames 5 --capture-only
```

In `counters[i].visibility`, `groups` counts dispatched workgroups and `wholeListGroups` gives the cost of dispatching that frame's entire list once per phase, including any split ranges. `small` counts commands packed into independent lanes, including clears. `deferred` counts submitted depth draws eligible to skip finish evaluation after the opening test. None of these counters measures shaded pixels.

Compare captures using `node tools/profile/live-diff.mjs BEFORE_DIR AFTER_DIR`. Add `--from direct --to direct` for the diagnostic path. In each view compare `inspect` instances and triangles. The main camera can report different call counts because a large object group now uses several consecutive indirect draws. Check overlapping surfaces, zoomed lettering, the grates, mail passages, ground closeups, cast shadows and moving foliage. See the [#8 report](../../notes/webgpu-visibility.md) for the complete matrix.

## Compare storefront resolution

The west and east shop windows use 716 × 416 reflection textures. Open the game with `?compactWindows` or pass `--compact-windows` to the live profiler to compare the previous 512 × 288 targets. Start a fresh page for each size. Keep temporal reuse enabled for both. Road puddles and interior mirrors are independent.

Run the following with and without `--compact-windows`. Repeat the timing commands with `--gpu-meter` for GPU pass coverage and peak allocations.

```sh
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views street,walk,street-repeat --frames 180
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views tools/profile/shop-glass.json --frames 100
node tools/profile/live-gpu.mjs --modes prepass --size 1920x1080 --step-ms 16.666667 --views tools/profile/shop-glass-detail.json --frames 4 --capture-only
```

Compare `counters[i].reused` on the walk, including the number of west and east frames. At the same camera speed, increasing the window resolution should preserve the projected motion limit. Close windows must still draw fresh. Inspect the reflected shop signs, cars and branches, then check the display behind the glass. The [spatial simulation report](../../notes/webgpu-spatial.md) includes the all-size replays and separate results for the simulation changes.

## Compare moving reflections

Use **G** in the playable WebGPU build to toggle reuse in the default `prepass` mode. Loading with `?fullReflections` disables reuse and the toggle. Use the same WebGPU mode on both sides of the comparison. The other WebGPU modes are unchanged.

Run each of the following with a new output directory. Check `stats.reused` and the frame counters for the view names. The first five frames after a camera jump draw fresh reflections. A short capture or a fast pan can miss the experiment entirely.

```sh
node tools/profile/live-gpu.mjs --modes prepass --capture-only --step-ms 16.666667 --frames 8 --views tools/profile/reflections.json --full-reflections --out .local/reflections-off
node tools/profile/live-gpu.mjs --modes prepass --capture-only --step-ms 16.666667 --frames 8 --views tools/profile/reflections.json --out .local/reflections-on
node tools/profile/live-diff.mjs .local/reflections-off .local/reflections-on
```

Repeat with [the west-facing route](reflections-west.json) and 12 frames. For timing, omit `--capture-only` and use `--frames 180 --views street,walk,street-repeat` with the same clock. Repeat in the opposite order. Add `--gpu-meter` in separate runs to inspect `east/reproject`, `west/reproject` and `wet/reproject`. Texture copies fall outside render pass timestamps. Inspect changes to frame gaps as well as shading costs. See the [measurements and visual checks](../../notes/webgpu-temporal.md).

Use [shop-glass.json](shop-glass.json) for a close pan, stationary view, approach and repeat pan. For image comparisons, [shop-glass-detail.json](shop-glass-detail.json) adds both sides of the pane, night, zoom, an upstairs sash and a grazing angle. See the [shop glass measurements](../../notes/webgpu-shop-glass.md) for the commands and reference results.

## Compare the sample positions

The default eye uses a single sample and FXAA. Use `?msaa` in the game or `--msaa` in the profiler for native four-sample antialiasing. Open the experiment with `?paired` to try two offset viewports at the WebGL sample positions measured on the M2 Max. The two views reuse visibility and animate at the same instant. They repeat geometry and shading, so time this mode separately. The reference and reflection cameras keep their existing sampling.

```sh
node tools/profile/sample-grid.mjs
node tools/profile/live-gpu.mjs --modes prepass --msaa --capture-only --frames 6 --views tools/profile/replay.json
node tools/profile/live-gpu.mjs --modes prepass --paired --capture-only --frames 6 --views tools/profile/replay.json
node tools/profile/live-gpu.mjs --modes prepass --paired --frames 180 --step-ms 16.666667 --views street,walk,street-repeat
```

The optional grid probe runs a synthetic WebGL comparison outside the game. It reports the actual WebGL sample count, differing pixels for red coverage, RGB color, quantized 8-bit depth and the depth silhouette, plus the sum of absolute green and blue errors. These are synthetic edges before lighting. Other adapters can return different WebGL sample counts or locations. Always follow with the full game replay at the same dimensions and clock. Check `msaa` and `paired` in the report. Older reports may omit `msaa`, so check the sampling default at the recorded revision. The profiler checks that the renderer used the requested sampling mode. Omit both options when measuring the default.

## Repeat a route without reloading

`--laps 3` runs the full list three times per renderer on one page. Each repeated view gets a lap suffix. Compare the same position on successive laps, including the first gap when the room or time changes. The meter tracks creation and explicit destruction. Browser reclamation of unreachable objects can reduce actual residency.

```sh
node tools/profile/live-gpu.mjs --modes prepass --gpu-meter --frames 45 --step-ms 16.666667 --views tools/profile/lighting-timing.json --laps 3
```

## Repeat a test

Use the [profiler prerequisites](README.md). The live profiler creates one temporary build per invocation and opens a fresh page for each mode in the same browser. An explicit `--out` directory must be new. The default location is under `.local/gpu-work`.

Chrome runs headless by default. Use `--browser firefox` for a visible Firefox window and keep the page visible during replay. Set `SAL_FIREFOX` or `CLAUDE_CHROME` to the browser executable if needed. Current modes require a hardware WebGPU device. Prefer comparing existing captures via `live-diff.mjs`. Only the optional historical comparison needs an archived profiler build with `--webgl-reference /path/to/old/exact.html --modes webgl,prepass`. This starts the old renderer on a separate page and can trigger its full shader compilation. Avoid running it on a machine with startup or responsiveness issues.

For timing, compare builds with matching modes on the same browser and machine. Run each browser separately. The profiler defaults to `frustum,hiz`. Select `prepass` explicitly for the playable default.

```sh
node tools/profile/live-gpu.mjs --modes prepass --frames 180 --step-ms 16.666667 --views street,threshold,walk,mail,flat-night,street-repeat
node tools/profile/live-gpu.mjs --browser firefox --modes prepass --frames 180 --step-ms 16.666667 --views street,threshold,walk,mail,flat-night,street-repeat
node tools/profile/live-gpu.mjs --size 1920x1080 --modes prepass --frames 180 --step-ms 16.666667 --views street,walk,street-repeat
node tools/profile/live-gpu.mjs --modes physical,hiz --frames 100 --views walk,street
```

| Mode | What changes |
| --- | --- |
| `webgl` | Archived builds only. Requires `--webgl-reference`. |
| `direct` | Encode indirect commands each frame. Use every instance in the CPU-selected ranges. |
| `bundle` | Cache opaque commands and reuse sorted transparent commands while their ordering stays valid. Keep the same instance ranges. |
| `frustum` | Also compact individual instances against each camera in compute. |
| `hiz` | Add current-frame hierarchical depth rejection. Defer lighting large opaque objects in planar reflections. Use `?hiz` to compare without an early depth pass for the eye. |
| `prepass` | Also defer lighting in the main camera and the street cube. Default in the game. The optional four-sample mode affects the main camera. |
| `physical` | Like `hiz`, with the original distance pass that moves entire transforms and tints. |

Every mode runs the live game with its renderer's lighting, reflections, exposure and post-processing. The [older geometry test](webgpu.md) is a separate unlit benchmark.

## Reading live-gpu.json

Check `complete`, `browser`, `viewport`, the requested modes and each run's `adapter`, `controls` and `quality`. Firefox can redact the adapter name. Check `isFallbackAdapter` and the reported hardware adapter. A partial run or a device loss cannot establish a speedup or a match.

Timed runs default to 60 frames at 1280 × 720. Each scene includes the first frame at that position. The simulation advances by 50 ms per step by default, matching the WebGL exact suite. Use 16.666667 ms to represent a 60 Hz simulation. Each view's total pan is split across its requested frames. Keep view order, resolution, frame count and step identical between runs. Adaptive resolution is off. The fixed clock, audio state, browser scheduling and scenes can differ from normal play.

* `fps` uses the mean of the actual gaps between animation callbacks. Check `gapMs.p95`, `over20`, `over34` and the largest gap. `submitMs` measures the synchronous game frame, including possible driver waits. `msPerFrame` includes a final queue drain. None of these are GPU timestamps.
* `counters` records per-frame work and `stats` describes the final frame. WebGL counts all Three.js calls and triangles. WebGPU counts encoded scene commands and records bundles, animated vertices and uploads of packed geometry, transforms and slot order. The `uploaded` byte count includes scene data submitted during sun bakes. It excludes texture data, uniforms and the per-camera draw records counted separately in `viewBytes`. The `mipPasses` counter includes new and updated textures. The `sunMs` counter measures CPU time submitting native bakes between camera frames and may include work before a timed block. WebGPU `inspect` reads actual indirect geometry counts after timing. Sky, sprites, post-processing and shadow work are outside those counts.

## Measure GPU passes and memory

Use a separate run for instrumentation. The [movement replay](movement.json) pans along the street, walks through the shop door, inspects the pavement at 8 mm, turns through 360° at dusk and returns to the original street. Each view starts at its specified pose. The clock and movement advance continuously within the view.

```sh
node tools/profile/live-gpu.mjs --modes prepass --frames 300 --step-ms 16.666667 --views tools/profile/movement.json --gpu-meter
```

* Check each run's `gpuMeter.status`. A timed run requests `timestamp-query` only when supported. The page resolves the timestamps in bulk after the queue drains. Unsupported adapters and capture-only runs still report allocations. WebGL runs have no native meter.
* Inspect `gpuMeter.ms` for distributions by pass and camera. The profiler merges overlapping intervals within each group. Camera groups can still overlap one another. Use `covered` for the union of sampled intervals, `span` for first start through last end, and `overlap` for the difference between summed and merged durations. These GPU counters exclude work outside measured passes. Never add them to CPU frame times.
* Check `zero`, `omittedFrames` and `invalid` before interpreting small costs. Browser clocks may round fast passes to zero. Frames with omitted passes are excluded. Compare `counters[i].gpuMs`, `submissions[i]`, `gaps[i]` (the time to the next callback), `sunMs` and any `streetscape` capture. Check rare events separately from the median. Repeat the run without the flag for FPS.
* `gpuMeter.memory` estimates logical buffer and texture bytes from allocation and explicit destruction, including mipmaps, array layers and sample counts. Inspect `peakBytes`, `liveBytes`, `unknownFormats` and the largest labels in `top`. This excludes browser and driver overhead, presentation surfaces, WebGL, unobserved garbage collection and diagnostic readbacks. Growth alone cannot establish a leak.
* `inspect` counts the surviving geometry once per view. Cameras with a depth prepass replay the large opaque draws, so actual raster work is higher. Their commands and bundles are counted separately in the frame totals. A street reflection refresh has its own `counters[i].streetscape` record with six faces and CPU submission time.

To reproduce the [lighting trials](../../notes/webgpu-lighting.md), run the nine-view sequence below. Start a new process for the pixel tests so exposure history from a timed camera jump cannot affect the reference.

```sh
node tools/profile/live-gpu.mjs --modes prepass --frames 90 --step-ms 16.666667 --views tools/profile/lighting-timing.json
```

## Check pixels separately

For indoor lighting, include the [Brass & Bell replay](lighting.json). Compare the cast shadows behind the jars and lamp arm, highlights on the shade and desk, and shade under the workbench with the [lighting report](../../notes/webgpu-lighting.md). The WebGPU modes share the local lighting shader, so comparing them alone can miss the regression.

```sh
node tools/profile/live-gpu.mjs --modes prepass --capture-only --frames 3 --views tools/profile/lighting.json
node tools/profile/workbench.mjs "$LIGHTING_CAPTURE"
```

Set `LIGHTING_CAPTURE` to the directory printed by the first command. The second command checks the pose, step size, resolution, matched controls and saved canvas hashes. It measures two tabletop strips on step three, one in direct light and one in the shadow of the lamp arm. Compare the two readings and their difference against a saved reference. On the M2 Max, a missing shadow produced a contrast of −1.4. The restored version and WebGL both produced 50.1. The full pixel comparison is still required.

Timed runs compare only the final browser screenshot per view. Use `--capture-only` for a canvas and a screenshot at **every step**. It defaults to three steps and omits timing. The first mode is the reference for all others.

```sh
node tools/profile/live-gpu.mjs --modes prepass --capture-only --frames 6 --views tools/profile/replay.json
node tools/profile/live-gpu.mjs --browser firefox --modes prepass --capture-only --frames 6 --views tools/profile/ground.json
node tools/profile/live-gpu.mjs --modes direct,prepass --capture-only --frames 4 --views tools/profile/cameras.json
```

Use saved WebGL captures for renderer parity and `direct,prepass` to isolate visibility changes within WebGPU. Repeat the relevant suites on each target browser. The [ground suite](ground.json) covers pavement at 7 cm and 8 mm, road surfaces, paint, indoor wood and a threshold, including 9× zoom on selected surfaces. Pass the JSON path for this suite. Named views come from [replay.json](replay.json).

Pair rows by zero-based `view` and one-based `step`. The profiler checks matching replay controls between modes. For each candidate row inspect both comparisons.

| Output | What it checks |
| --- | --- |
| `canvas`, `canvasHash`, `image.sameCanvas` | Game canvas before browser composition, normalized to top-down RGBA. The file ends in `-canvas.png`. Current `run.mjs --exact` also reads top-down RGBA. Its steps start at 0. |
| `image`, `screen` | Browser screenshot including overlays. The PNG comparison counts RGB differences. The `screen` hash includes alpha. |

**Claim pixel identity only for tested steps where every pair matches.** Require equal dimensions and quality, `image.sameCanvas === true`, zero `canvas.changed` and `image.changed`, and equal `screen` hashes throughout. A successful command records differences even when this criterion fails. Repeat the unchanged control to check stability. If the canvas matches but the screenshot differs, inspect overlays and presentation. If the canvas differs, inspect the renderer even if composition hides the change. Report the affected views, `changed`, `max` and `meanAbsoluteChannelError` for both outputs. Small errors or a visually convincing image still fall short of pixel identity.

## Compare two saved capture directories

Follow the [visual regression checks](README.md#checking-quality) for routine optimization. Use `--exact` when every changed pixel should fail the comparison.

Pass the directories printed by two matching `--capture-only` runs to compare builds without launching a browser. Both mode selectors default to `prepass`. To compare an earlier WebGL capture to either WebGPU sampling mode, use `--from webgl`. A single directory can be supplied twice when both modes are in one run.

```sh
node tools/profile/live-diff.mjs "$BEFORE" "$AFTER"
node tools/profile/live-diff.mjs "$REFERENCE" "$AFTER" --from webgl
```

The command reads the normalized PNGs and verifies dimensions, quality, stored hashes, browser, view order, time steps and controls. JSON includes the sampling flags, exact frame count, mean channel errors and per-frame pixel counts for canvas and screen. `over8` counts pixels where any compared channel differs by more than eight levels. Any nonzero difference fails an exact check. With `--exact`, mismatches return exit code 2 after emitting the measurements. Invalid comparisons fail with exit code 1.
