# Street performance and reflection checks · 19 December 2026

See the [lighting restoration and performance trials](webgpu-lighting.md) for the latest WebGPU measurements and remaining image differences.

The experimental game on `codex/webgpu` builds with `npm run build:webgpu`. Open `.local/webgpu.html` to play or add `?webgl` for the original renderer. The release still uses WebGL 2. See the [previous image checks](webgpu-parity.md) and [replay instructions](../tools/profile/live-gpu.md).

## Baseline before the lighting restoration at Brass & Bell · 20 December 2026

**These measurements describe the original regression.** The [original plan](webgpu-renderer.md#before-switching-the-release) identified incomplete lamp and window shadows. The street and ground checks missed the watchmaker's workbench. The local shadows were missing in the starting WebGPU build. The earlier FPS numbers therefore describe a renderer with incomplete lighting.

The [workbench lamp](../src/workbench.js#L98) is still present. WebGL [bakes depth from each lamp](../src/render.js#L2142), including higher resolution views for task lights, and [checks what blocks the light](../src/illumination.js#L736) before calculating highlights on timber, metal and glass. The original WebGPU implementation read the lamp position, direction and power but omitted those shadow lookups and material highlights. This explains the flat pool of light, the missing articulated arm and jar shadows, and the loss of sheen. The outdoor sun shadows use a separate path.

The [lighting replay](../tools/profile/lighting.json) reconstructs the scene from the reported views. These are approximate angles. Both renderers received identical controls at full quality, 1280 × 720, Chrome 159 on the M2 Max. All nine 50 ms frame pairs differed. For the close view on step three, mean 8-bit luma in two 48 × 8 strips of tabletop fell from **88.2 to 38.1** across the lamp shadow in WebGL. In WebGPU it went from **65.3 to 66.7**. Brightening or darkening the whole room cannot restore that contrast. The strips start at (716, 398) and (716, 414) in the raw canvas, with RGB weights 0.2126, 0.7152 and 0.0722.

| Third step | Changed canvas pixels | Max | Mean RGBA error | Changed screen pixels | Max | Mean RGB error |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Workbench | 884,143 | 216 | 7.052 | 847,653 | 209 | 7.072 |
| Task lamp close-up | 875,269 | 209 | 7.193 | 833,551 | 209 | 7.309 |
| After sunset | 857,910 | 222 | 5.282 | 819,086 | 215 | 5.158 |

Local captures are in `.local/lighting-workbench`. Inspect the lamp base and arm, jars, cutting mat, metal joints, lit drawers and floor under the bench. Keep the original WebGL view as the reference. Check the full frames alongside these details and profile the restored lighting separately.

```sh
node tools/profile/live-gpu.mjs --modes webgl,hiz --capture-only --frames 3 --views tools/profile/lighting.json
```

## Street results

**The default reached 49.7 FPS on the first street pan and 45.6 on the return.** The starting build recorded 46.1 and 47.0 FPS. The restored lighting costs time on the night walk and repeated street visit. Neither configuration holds the 16.67 ms budget.

For the faster experiment add `?prepass` to the WebGPU page. It reached 53.1 and 49.4 FPS. It changes a few pixels in the camera replay, so the default uses early depth only for planar reflections.

| Chrome 720p | Starting FPS | Restored lighting, early depth off | Default FPS | Optional prepass FPS | Default p95 ms | Worst gap ms | Default CPU median ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Street | 46.1 | 46.7 | 49.7 | 53.1 | 24.2 | 27.6 | 14.9 |
| Threshold | 59.4 | 59.3 | 58.7 | 58.7 | 17.0 | 45.1 | 8.5 |
| Night walk | 55.8 | 50.5 | 52.2 | 55.6 | 22.5 | 82.9 | 13.5 |
| Mail tube | 59.3 | 58.0 | 58.0 | 58.0 | 16.8 | 63.2 | 8.8 |
| Night apartment | 54.4 | 53.4 | 52.7 | 53.2 | 29.6 | 109.4 | 9.0 |
| Street return | 47.0 | 43.5 | 45.6 | 49.4 | 28.2 | 71.8 | 14.5 |

Of 89 intervals on the street pan, 71 exceeded 20 ms with early depth disabled. The default reduced that to 37. The optional prepass reduced it to 17. On the return those counts were 79, 58 and 12 respectively.

The biggest gain came from **drawing the depth of large opaque surfaces before lighting them**. The first pass preserves holes and alpha masks. The visibility test reads that depth. The color pass then reuses the visible instance ranges in the original order, so hidden surfaces can skip shading without changing tie order. The renderer caches separate bundles for coverage and color and invalidates both when a texture, draw list or buffer binding changes.

**Pixel checks.** Both the default and full prepass trial (`cache`) matched the new recording path with early depth disabled (`disabled`) on all 48 canvas hashes, 48 screen hashes and six timed screenshots. Against the older recording code with the same restored lighting (`reference` and `clone`), all 48 canvas and screen pairs matched, but the final walk and apartment screenshots each differed at (258, 513) and (213, 552) by one 8-bit level. The difference repeated even with the extra depth pass disabled. Limiting it to one camera group, skipping the first frame, keeping the cube in the original order and disabling it at night did not explain the difference. These are screenshot-only measurements on those two frames. Full pixel identity remains unproven.

## How the comparisons work

Each trial uses a frozen build, a fresh Chrome 159 page, hardware WebGPU on an Apple M2 Max, 1280 × 720 at quality 1, and a 16.666667 ms simulation step. The camera pans in the street, turns at the threshold, walks at night, visits the mail tube and the night apartment, then repeats the street pan. Each view lasts 90 frames. FPS uses the 89 real callback intervals. The first frame at each new position counts. CPU submission can include driver backpressure. The drained average includes the last GPU queue wait.

Each trial then checks two 50 ms steps at each of the 15 [camera positions](../tools/profile/cameras.json) followed by nine [ground positions](../tools/profile/ground.json). Both the raw canvas and the browser image must match at equal controls. Another six comparisons use the last screenshot of each timed view. This covers 8 mm pavement, road, paint, timber, fibres and 9× zoom. It cannot certify every position in the game. Timings vary between runs, so changes of a fraction of a frame per second are inconclusive.

[All trials and their controls](webgpu-trials.csv) include the 95th percentile and worst frame gap, late frames, CPU and drained times, and per-view geometry counts. The two 48-frame match counts apply to the whole trial. The final screenshot column is specific to each row.

### What worked and what did not

* **Pixel centres.** In each single-sample camera, project the oriented bounds with the existing wind margin. Reject the instance only if an entire interval on one axis misses every sample centre, including a 1/16-pixel guard. Keep uncertain near-plane cases. The final street frame fell from 6,524,574 to 5,908,286 triangles. A multisample target needs its own sample pattern.
* **Shadow lookups.** Reduce each completed sun map into conservative packed depth intervals. Each 4 × 4 region includes the surrounding texels touched by the actual filter. Only unanimous regions skip the expensive taps. Keep the original sampling around edges, ties and uncertain depths. The extra tables cost 1.76 MiB. The 48 canvas pairs, 48 screen pairs and six timed screenshots all matched.
* **Restored reflections.** A 384 × 384 view renders each face of the street cube with all nine mip levels at the original hour transitions. The shader uses reflected rays and local parallax for car paint, glass, mirrors, metal and small glossy details. The faces share the last eye's exposure and white point before adapting to a new room. These are intentional image changes, evaluated separately against WebGL. Actor and household poses can still be one update apart at a clock transition.
* **Hidden character parts.** Project each articulated mesh using its current joint matrix. The cabbie's expression expands the bounds by both vertical displacements and the largest lateral and forward offsets. Street geometry fell by another 203,276 triangles to 5,705,010. The mail tube fell from 850,964 to 207,572. These are distinct surviving triangles across active cameras, excluding repeated depth draws and shadow bakes. Fewer triangles alone did little for FPS.
* **Depth storage.** Start the minimum-depth hierarchy directly from the original attachment, keeping the odd row and column when dimensions halve. This removes one full-size float texture and a dispatch per view. The six allocated cameras save 7.89 MiB at 720p and 12.29 MiB at 1080p. There was no clear FPS gain from this change alone.
* **Shader trials.** A dedicated character pipeline had little effect. Specializing unprinted solid materials reached 55.8 FPS on the street, but 15 of 48 canvases changed. Compiling the depth shader separately changed nine. Neither trial shipped.

## Why the eye keeps its original draw order

I repeated the [15 camera views](../tools/profile/cameras.json) from a fresh scene, two steps each. This extends the short checks after the timed run by starting with a different camera and lighting history. For each control build, `direct` draws every instance in the CPU-selected ranges. Its comparison with `hiz` includes bundle reuse, per-instance rejection and drawing order. The [per-frame results](webgpu-visibility.csv) name the control for each comparison.

| Configuration | Control | Differing canvases / 30 | Total differing pixels on canvases | Largest channel change |
| --- | --- | ---: | ---: | ---: |
| Starting build | Own direct render | 9 | 20 | 1 |
| Restored reflections before early depth | Own direct render | 5 | 8 | 3 |
| Full early depth | Own direct render | 12 | 32 | 3 |
| Final default | Restored reflections before early depth | 0 | 0 | 0 |

The direct renders of both reflection builds matched one another on all 30 canvases. Full early depth changed 11 optimized canvases relative to the restored-reflection control. Restricting the extra depth draw to planar reflections preserved every optimized canvas in this comparison. **This does not remove the small differences already present relative to direct rendering.**

The final default and restored-reflection control had five different composed screenshots despite matching game canvases. The two pixel-mode steps, both mail turns and the second door step differed by 2, 3, 2, 3 and 4 pixels respectively, all by one channel level. These include the same coordinates seen in the timed walk and apartment comparisons. The differences in these five captures occur outside the game canvas. The timed screenshots have no separate canvas readback.

## Image quality against WebGL

The [81 frame pairs](webgpu-current-comparisons.csv) use the same saved WebGL controls as the [earlier run](webgpu-frame-comparisons.csv), six 50 ms steps for each of nine standard views and three for each of nine ground views at 1280 × 720. I checked the full camera controls and quality of every pair. Both the default and full prepass runs produced the same 81 canvas and screen hashes on this route. The separate camera stress test above caught the differences that this route missed.

| Mean absolute difference from WebGL in 8-bit channel levels | Earlier WebGPU | Current WebGPU |
| --- | ---: | ---: |
| Standard canvas, RGBA | 2.729 | 2.279 |
| Standard screen, RGB | 3.095 | 2.638 |
| Ground canvas, RGBA | 1.5074 | 1.5070 |
| Ground screen, RGB | 1.6088 | 1.6084 |

**No WebGPU frame was identical to WebGL.** The standard screen error fell 14.8%. The street's sixth frame still differs at 529,086 screen pixels, with a maximum single-channel difference of 220. Lighting and edge coverage remain visible sources of error. The original eye requests two samples. The WebGPU surface uses one sample with reversed depth.

![Three columns compare WebGL, earlier WebGPU and current WebGPU at the white car, shop and miniature pavement](image/webgpu-reflections.png)

The paint and windows now reflect the street. The foreground hood recovers the reflected building. These are unscaled canvas crops from the last step of each view. The ground suite matched 21 of the earlier WebGPU build's 27 canvas hashes, including all nine 9× zoom frames. Differences were confined to the three unzoomed road and three threshold frames. The miniature shader, textures, focus and drawing resolution have been retained.

## GPU costs and pauses

The new [profiler meter](../tools/profile/live-gpu.md#measure-gpu-passes-and-memory) runs in a separate diagnostic page. The [pass measurements](webgpu-pass-times.csv) cover 1,500 frames with moving daylight and a continuous walk from x = −3.15 m to −7.08 m across the shop doorway. The player then looks down at 8 mm, turns through 360° at dusk and returns to the street. Each segment uses a fixed starting position and advances the game clock for five simulated seconds.

The optional full prepass was active for the GPU timestamps below. The [movement route](../tools/profile/movement.json) was repeated without instrumentation. All five ending screenshots and camera controls of the unmetered full prepass run matched the metered run. The other columns describe the final default. These are the uninstrumented results at 720p in Chrome.

| 300 frames per view | Default FPS | Default p95 ms | Worst gap ms | Intervals above 20 ms | Optional prepass FPS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Street | 49.4 | 22.8 | 35.0 | 153/299 | 53.7 |
| Enter the shop | 59.8 | 17.2 | 42.3 | 2/299 | 59.8 |
| 8 mm pavement | 60.0 | 17.1 | 22.2 | 1/299 | 60.0 |
| Full turn at dusk | 57.7 | 20.4 | 76.5 | 19/299 | 58.4 |
| Street return | 49.4 | 22.6 | 48.0 | 157/299 | 52.8 |

During the 300-frame street pan, the average time covered by GPU pass intervals was **14.48 ms** and the 95th percentile was **16.19 ms**. The end-to-end cost was 18.72 ms per frame including the queue drain. Individual intervals overlap on this device. In particular the post-processing passes both span about 6 ms, with a combined interval of 6.01 ms. Adding the reported durations would overestimate the work. Subtracting GPU time from frame time also cannot identify CPU cost.

| Street group | Mean ms when active | p95 ms | Active frames |
| --- | ---: | ---: | ---: |
| Main view | 9.92 | 11.27 | 300 |
| Main view color pass | 6.93 | 8.00 | 300 |
| Main view depth pass | 2.48 | 3.01 | 300 |
| Main view depth hierarchy | 0.06 | 0.07 | 300 |
| Post-processing | 6.01 | 7.01 | 300 |
| Wet road | 4.69 | 5.24 | 300 |
| East windows | 3.10 | 3.60 | 300 |
| West windows | 2.17 | 3.15 | 186 |

There were no invalid or omitted timestamps. On the street 1,283 of 9,528 pass intervals rounded to zero. Avoid drawing conclusions about individual very short passes.

**Lighting transitions.** Refreshing the six cube faces used 52.1 ms of CPU submission on the seek to dusk, 45.8 ms crossing 18:45 during the turn and 39.8 ms on the return. The respective gaps were 76.2, 58.5 and 50.9 ms. The GPU intervals attributed to the six faces covered 23.6, 22.3 and 29.9 ms. These times can include driver waits and overlap CPU work. Natural clock transitions are rare. Abrupt hour jumps in this test trigger them much more often.

**Apartment.** In the full prepass run the worst interval was the fifth frame after entry. Its synchronous submission lasted 97.3 ms, with 10 new mip passes and no sun submission. The initial frame had already submitted the lighting refresh. The starting build also stalled on frame five, for 106 ms. This points to a separate issue with the room transition. Pinpoint the cost of individual print redraws, external texture copies and queue waits before expanding the print cache.

The same fifth frame on the final default took 109.0 ms to submit, with a 109.4 ms interval, 10 mip passes and no sun submission.

**Memory.** The estimated peak of explicitly allocated WebGPU buffers and textures rose from 562.9 MiB on the street to 570.1 MiB after entering the shop, 571.2 MiB at ground level and 572.7 MiB on the turn. It held there on the return. The four largest buffer reservations were 64 MiB for vertices, 50 MiB for transforms and colors, 32 MiB for indices and 16 MiB for wind. There were no unknown texture formats. This covers one short route. Driver overhead, WebGL, presentation, CPU assets and garbage collection are outside the accounting.

## Other browsers and resolutions

The three-view runs used street, walk and return in that order, 180 frames per view in Chrome 159 and 120 in Firefox 162. Firefox supplied a hardware WebGPU adapter with the identity redacted. Neither run used the meter. Earlier results are from the [preceding benchmark](webgpu-parity.md#playable-build-and-the-frame-budget) on this machine with the same settings.

| Run | Earlier FPS | Default FPS | Optional prepass FPS | Default p95 ms | Default CPU median ms | Default gaps over 34 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chrome 1080p · Street | 39.9 | 40.3 | 43.3 | 29.4 | 14.6 | 0/179 |
| Chrome 1080p · Walk | 47.4 | 44.0 | 47.0 | 26.7 | 13.1 | 3/179 |
| Chrome 1080p · Return | 39.9 | 39.3 | 42.6 | 30.5 | 14.1 | 2/179 |
| Firefox 720p · Street | 39.8 | 42.6 | 42.8 | 28.0 | 20.0 | 1/119 |
| Firefox 720p · Walk | 44.1 | 43.8 | 43.5 | 28.0 | 19.0 | 2/119 |
| Firefox 720p · Return | 41.4 | 41.9 | 41.3 | 29.0 | 20.0 | 1/119 |

Firefox's synchronous submission alone exceeds the 16.67 ms budget. Chrome has more CPU headroom, but the extra pixels at 1080p cost substantial GPU time. Neither browser sustains 60 FPS on the street. The night walk and Firefox return still need work.

## Priorities for the next pass

**First restore [indoor lamp shadows and highlights](#lighting-regression-at-brass--bell--20-december-2026).** Match the original task-light projection, shadow filtering, light blocked by furniture and material response. Check the bench in daylight and after sunset before resuming the performance work below.

1. **Reduce the cost of lighting opaque surfaces.** Separate coverage from the expensive lighting calculation while sharing the exact expression order and texture derivatives across materials. Make one change at a time. The earlier solid-material variant shows why algebraic equivalence alone is insufficient. Use the wet road and the eye as separate controls.
2. **Remove clock-change stalls.** Without the meter the 18:45 transition took 46.3 ms to submit on the default build and the interval lasted 59.2 ms. The optional prepass measured 42.9 and 55.0 ms respectively. Cache static cube membership by room and face, refresh moving bounds and reuse the same pose snapshot across all faces. Preserve the precise sky, exposure and time of the switch. Do not spread changing poses over six frames.
3. **Trace apartment work by sheet and camera.** Compare drawing, copying and mip generation times on the first seven room frames. In Firefox separate repeated scene traversal from queue waits, which can both appear as submission cost. Check the memory increase on repeated loops before keeping another full-size image.
4. **Compare sample coverage at edges.** Capture the car outlines, grates, thin branches and letters before and after a sample-resolve experiment. The current centre test is safe only for the single-sample path. A multisample experiment needs updated coverage bounds, per-sample depth handling and a separate pass budget. Keep the release renderer until the visual differences are resolved.

## Reproducing the measurements

Run each browser separately. The local captures are in `.local/round2`. The 720p comparison used `start`, `repeat`, `disabled`, `default` and `cache`. The `default-*` runs use planar early depth. The `new-*`, `meterfinal` and `moving` runs used early depth on all cameras before it became optional. The quality comparisons used `default-qa` and `default-ground` with saved WebGL frames from `.local/parity/final-qa` and `.local/parity/ground`. Fresh WebGL controls can be captured alongside WebGPU with the commands below.

```sh
npm run build:webgpu
node build.mjs --test --webgpu
node --test tools/profile/test.mjs tools/profile/gpu-meter.test.mjs tools/asset-lab/*.test.mjs tests/*.mjs
node tools/profile/live-gpu.mjs --modes hiz,prepass --frames 90 --step-ms 16.666667 --views street,threshold,walk,mail,flat-night,street-repeat
node tools/profile/live-gpu.mjs --modes hiz --frames 300 --step-ms 16.666667 --views tools/profile/movement.json
node tools/profile/live-gpu.mjs --size 1920x1080 --modes hiz --frames 180 --step-ms 16.666667 --views street,walk,street-repeat
node tools/profile/live-gpu.mjs --browser firefox --modes hiz --frames 120 --step-ms 16.666667 --views street,walk,street-repeat
node tools/profile/live-gpu.mjs --modes prepass --frames 300 --step-ms 16.666667 --views tools/profile/movement.json --gpu-meter
node tools/profile/live-gpu.mjs --modes direct,hiz --capture-only --frames 2 --views tools/profile/cameras.json
node tools/profile/live-gpu.mjs --modes webgl,hiz --capture-only --frames 6 --views tools/profile/replay.json
node tools/profile/live-gpu.mjs --modes webgl,hiz --capture-only --frames 3 --views tools/profile/ground.json
```

All 107 automated tests passed. The browser smoke test passed all 92 hiding spots and the route, tag, collision and pose checks. It exercised movement, player size, zoom, pixel mode and resizing to 987 × 653 and 1920 × 1080. Deliberate WebGPU device loss removed the native surface and restored a working WebGL canvas. That recovery test cannot rule out every intermittent flash.
