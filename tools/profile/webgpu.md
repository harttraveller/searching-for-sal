# Archived WebGPU feasibility replay

This benchmark depended on the retired Three.js WebGL draw list. The commands below describe the experiment at revision `34d972a`. Use saved results for historical comparisons. The current game and profiler use [native WebGPU](live-gpu.md).

For gameplay, see the [live WebGPU profiler](live-gpu.md) and [renderer results](../../notes/webgpu-renderer.md).

This experiment asks how quickly Three.js can submit and draw a fixed street scene on each backend. It cannot predict the game's frame rate after a port. It also cannot establish visual equivalence for the game's shaders.

Use the [profiler prerequisites](README.md). Close other GPU-heavy jobs first. Run the following from the repository root on Chrome with hardware WebGPU available.

```sh
node tools/profile/webgpu.mjs --frames 60
node tools/profile/webgpu.mjs --frames 60 --unpaced
```

The script creates a private directory under `.local/gpu-work`. Use `--out NEW_DIR` to choose a fresh directory. It leaves the playable build alone. It fails on a missing renderer, a WebGL fallback from WebGPURenderer, unavailable adapter identity, a reported fallback adapter or a recognized software renderer. Read the recorded hardware descriptions to confirm both backends used comparable adapters. Browser privacy settings may hide the precise GPU model.

## Inputs

A private fixed-clock build captures the first street frame from `replay.json` with the pan divided into sixty steps. `--frames` changes only the measured replay length. The capture observes Three's WebGL renderer and records submitted draw calls for the eye and active planar reflections. It skips cube, shadow, fullscreen and meter passes. The game's selected meshes, positions, indices, instance transforms and tints, pass dimensions, cropped viewports and off-axis camera projections supply both replays. The ordered draws go into flat scenes with sorting and frustum tests disabled. Each backend gets separate buffers. Instancing and draw ranges remain intact. Before timing, each pass must match the original call, triangle, point and line totals.

Both backends use unlit basic materials and single-sample RGBA8 offscreen targets with floating-point depth. Reflections are drawn but the proxy materials never sample them. Both use reversed depth if the source eye did, converting the conventional mirror clip planes accordingly. Custom GLSL, textures, shader animation, material-specific transparency, depth bias, lighting, postprocessing, gameplay, audio, browser compositing and new visibility decisions are outside this comparison. Real WebGPU integration requires matching or replacing these features.

The validation step also checks mesh and camera world transforms and the converted projection after drawing. An early run had the right draw totals with a camera at the origin. That run was discarded. Setting the camera's world matrix before drawing and checking the result caught this class of error.

## Reading the output

Read `webgpu.json` after `complete` is true. Each measured block follows five warmups and a queue drain. The order is WebGL, WebGPU, WebGPU, WebGL in one page. Inspect both directions and repeat noisy runs.

- `submitMs` measures time in the JavaScript render calls, including possible driver waits.
- By default, `gapMs` measures intervals between animation callbacks. With `--unpaced`, the timed loop runs without waiting for display refresh. It drains the queue every four frames, so every fourth interval includes a wait. Use this mode for throughput comparisons only.
- `msPerFrame` divides elapsed wall time by frames, including any pacing and all queue drains. WebGL polls a fence asynchronously and WebGPU awaits the submitted work. Poll overhead matters most in short runs. `tailMs` measures the last drain. These wall times exclude setup, warmup and readback.
- `game-N.png` shows the real target for pass N before postprocessing. `webgl-N.png` and `webgpu-N.png` show the two unlit replays. The images use top-left orientation and the targets' uncorrected RGB bytes. `comparisons` counts every differing RGB pixel, the largest channel delta and the mean absolute channel error. Compare the two proxies to investigate backend discrepancies. Compare the game and WebGL proxy to see how much the simplified workload omits.

Use the ordinary gameplay profiler and exact replay to evaluate any proposed optimization separately.

## Measured results

**Keep the WebGL 2 renderer for now.** The current draw pattern was more expensive to submit on Three.js WebGPU. A renderer swap alone has no measured path to 60 FPS here. A useful next experiment would change the draw pattern, for example by issuing a large static batch from a GPU-generated list of visible instances. Test a single material in the main view and a reflection with the game's lighting and compare the resulting pixels before expanding the port.

The [optimized WebGL build](../../notes/asset-optimization.md) at `eaa6fb5` supplied one street view at 1280 × 720 and t = 35.2 s. Chrome 159.0.8154.112 on the M2 Max reported Apple ANGLE Metal for WebGL and Apple metal-3 with `isFallbackAdapter: false` for WebGPU. Both replays used reversed depth and 1,054 materials. Each frame included 5,387 calls, 12,573,892 triangles and 1,050 points.

Each cell gives the two 60-frame blocks for that backend in chronological order. Times are milliseconds. Display pacing kept both near a 16.67 ms refresh interval. The three unpaced runs took **36%, 27% and 27% longer on WebGPU** using the mean of each backend's two blocks. Absolute times varied considerably between runs. Compare the two backends within the same row.

| Mode | WebGL wall/frame | WebGPU wall/frame | WebGL median submission | WebGPU median submission |
| --- | ---: | ---: | ---: | ---: |
| Display paced | 16.90 / 17.04 | 17.06 / 16.84 | 7.40 / 6.10 | 16.60 / 16.20 |
| Unpaced | 15.62 / 15.43 | 21.42 / 20.82 | 6.70 / 6.30 | 18.00 / 17.20 |
| Unpaced repeat 1 | 17.27 / 16.09 | 21.54 / 20.94 | 5.80 / 6.20 | 17.40 / 17.00 |
| Unpaced repeat 2 | 11.93 / 12.10 | 15.51 / 15.08 | 4.60 / 4.40 | 12.20 / 12.30 |

The local reports and full-size target images are under `.local/gpu-work/street-02` through `street-05` in table order. Runs 02 and 04 wrote complete results and closed Chrome but left the command waiting on a pipe. Run 03 used an explicit exit after writing the results. Run 05 verified the same cleanup in the final CLI.

The unlit backends differed at 629 pixels across the four targets. The same counts occurred in every measured run. The main view had a maximum channel difference of 221 out of 255, so even this simplified workload fails the exact-image check.

| Pass | Size | Calls | Triangles | Pixels differing between backends |
| --- | ---: | ---: | ---: | ---: |
| Shop reflection 1 | 716 × 416 | 742 | 2,176,687 | 16 |
| Shop reflection 2 | 716 × 416 | 424 | 1,324,594 | 1 |
| Wet road | 584 × 336 | 850 | 2,293,881 | 508 |
| Main camera | 1280 × 720 | 3,371 | 6,778,730 | 104 |

From left to right the columns show the original game target, the WebGL replay and the WebGPU replay. Rows follow the pass table. The wet road in both replays shows an important limitation. The [game shader](../../src/render.js#L795) discards ground and tar fragments during that reflection. Both basic materials draw those surfaces, obscuring part of the view. A WebGL follow-up could skip those draws before submission if callbacks, depth and all reflection pixels stay identical.

![Four street passes with the original target and both unlit replays](../../notes/image/webgpu-comparison.png)
