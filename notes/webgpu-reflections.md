# Hudson Street reflections and lighting · 20 December 2026

The window reflections now shade less of the street. In the sampled street frame the east window view lost **27.3% of its submitted triangles**. The changes that reduce work passed 16 native WebGPU pixel checks against the [preceding build](webgpu-street.md). A separate lighting correction intentionally changes pixels to match WebGL more closely. Across two runs the street averaged **38.7 → 39.8 FPS**. The game still misses both 60 FPS and pixel identity.

Build with `npm run build:webgpu` and open `.local/webgpu.html`. The default uses native four-sample coverage. Use `?paired` for the slower two-position comparison or `?webgl` for the original renderer. WebGL remains the release renderer.

## Street frame pacing

Chrome 159.0.8154.112 on Apple M2 Max, Metal 3, 1280 × 720, full quality. Each timing block has 180 frames of animation with a fixed 16.666667 ms simulation step, 179 measured gaps and no GPU timestamp instrumentation. A street pan, a walk and a return ran in sequence. CPU time includes submission and any queue backpressure. A frame gap above 16.67 ms misses the 60 FPS budget.

The first comparison ran the preceding WebGPU build immediately before the new one. The second reversed their order. Arrows always point from the preceding WebGPU build to the new one.

| Test order | View | Before FPS | After FPS | p95 gap ms | Worst gap ms | Over 16.67 ms | Over 34 ms | CPU median ms | Drained ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Before first | Street | 37.7 | 39.4 | 31.7 → 30.9 | 37.2 → 33.8 | 176 → 176 | 2 → 0 | 16.7 → 15.6 | 27.0 → 25.8 |
| Before first | Walk | 41.1 | 42.2 | 30.6 → 29.6 | 72.2 → 86.6 | 172 → 172 | 4 → 5 | 15.0 → 13.6 | 24.7 → 24.0 |
| Before first | Return | 36.6 | 38.7 | 32.1 → 31.2 | 81.9 → 77.9 | 179 → 177 | 6 → 4 | 16.5 → 15.6 | 27.7 → 26.2 |
| After first | Street | 39.8 | 40.1 | 30.4 → 29.4 | 36.3 → 35.2 | 179 → 175 | 1 → 1 | 16.5 → 15.7 | 25.5 → 25.3 |
| After first | Walk | 43.9 | 42.3 | 28.5 → 28.6 | 69.6 → 75.0 | 169 → 172 | 4 → 4 | 15.1 → 14.2 | 23.1 → 24.0 |
| After first | Return | 39.4 | 39.4 | 30.0 → 29.6 | 76.4 → 81.6 | 179 → 177 | 2 → 1 | 16.1 → 15.6 | 25.7 → 25.8 |

Pooling the 358 street gaps per build gives 25.84 → 25.15 ms on average, about a 2.7% FPS gain. The new build missed 16.67 ms on **351/358** street gaps. Both comparisons had lower street p95 and lower median CPU submission, but the gain in average street FPS narrowed from 1.7 to 0.3 when testing the new build first. Walking lost 1.6 FPS on that repeat. Its worst gap increased in both tests. No reliable improvement in walking or transition spikes was established.

Run-to-run variation is larger than the measured street gain. An earlier 180-frame run of the unchanged starting build (`s0180`) reached 44.8 / 47.2 / 37.0 FPS. The previous report measured 44.1 FPS on the street. Those numbers illustrate why the two comparisons above use nearby runs on the same machine.

## Reflection workload

| Last frame of the 90-frame street pan | Starting WebGPU | Tighter projection | Finer depth test | Final | Reduction |
| --- | ---: | ---: | ---: | ---: | ---: |
| East window | 2,141,730 | 2,021,151 | 1,724,943 | 1,556,925 | 27.3% |
| Wet paving | 939,796 | 899,760 | 889,180 | 889,180 | 5.4% |
| Main view | 3,010,042 | 2,958,110 | 2,767,383 | 2,767,383 | 8.1% |

The counts come from the GPU's indirect draw commands at one instant. The reduction in geometry does not translate directly to a frame rate increase. The east color pass had a median timestamp span of 2.88 and 3.01 ms in the two controls and 2.42 ms after. Wet paving moved from 4.19 and 4.39 ms to 4.00 ms. The final main color pass spanned 11.86 ms. GPU pass intervals overlap on this device. Adding them would overstate the frame time. Tracked WebGPU allocation ended the return view at 640.9 MiB compared with 640.8 MiB before. This excludes JS, browser and driver allocations.

* **Projection.** At grazing angles, a box can move toward a mirror and sideways at the same time. Bounding the numerator and denominator independently overestimates its projected size. For each axis we now bound the projected displacement using `(delta.xyz − q × delta.w) / (p.w + delta.w)`, where `q = p.xyz / p.w`. Intersecting this interval with the old one tightens the screen footprint and reversed depth. Eye-plane crossings bypass the division. The wind and expression margins remain.
* **Hidden geometry.** A coarser depth tile can span both a solid wall and a gap beside it. The renderer now queries one level finer where possible. It checks all touched cells in a rectangle up to 3 × 3, starting with its corners. A hole or a depth tie keeps the object. Odd dimensions and single-pixel borders keep their coverage guards.
* **Shared preparation.** The planar views share a single traversal, world-space bounding spheres and compatible packed draw records within each reflection frame. Each camera still checks layers, clipping, visibility, ground restrictions, blend order and draw indices. The eye and the streetscape cube build independent records. Non-train batches store world transforms on their instances, so they skip rebuilding the identity parent transform. Train travel and animated parts still update.
* **Window mask.** Actual frontage geometry supplies the bounds of each window, including both ends of a sash's travel. The window cameras start at near depth outside the projected panes. A small depth-only draw opens the guarded rectangles before the existing occlusion test. Padding covers glass distortion, mip filtering and eye samples. Missing or unsupported motion data, uncertain perspective crossings and empty bounds leave the full pass available. The wet road, room mirrors and cube retain their original targets. Reflection sizes, update cadence, material detail and lamp shadows are unchanged.
* **Lighting.** The reduced lighting buffer now uses WebGL's two triangles and interpolated texture coordinates. Calculating UVs directly from the fragment position could select a neighboring depth texel at the 55% grid boundaries. This changed reconstructed normals. The other fullscreen passes retain their single triangles.

## Image checks

Both modes improved the mean error in all three suites. Neither matched a complete frame against WebGL. The [per-frame CSV](webgpu-reflections-frames.csv) includes the WebGL comparisons, comparisons with each mode's preceding build, and the direct camera checks. Each suite starts on a fresh page with 50 ms simulation steps. The comparison verifies controls, browser, quality and PNG hashes against saved reference captures. Errors are mean absolute differences per 8-bit channel, RGBA on the canvas and RGB on the composed screen. A frame is exact if both match at every pixel.

| Suite | Mode | Exact frames | Canvas error before → after | Screen error before → after | Peak canvas delta |
| --- | --- | ---: | ---: | ---: | ---: |
| Replay | Native | 0/54 | 0.76244 → 0.75715 | 0.85585 → 0.85010 | 232 |
| Replay | Paired | 0/54 | 0.18056 → 0.16849 | 0.17931 → 0.16561 | 220 |
| Lamp | Native | 0/9 | 0.38788 → 0.38415 | 0.44098 → 0.43656 | 175 |
| Lamp | Paired | 0/9 | 0.08699 → 0.07903 | 0.08415 → 0.07449 | 141 |
| Ground | Native | 0/27 | 1.13455 → 1.13413 | 1.20312 → 1.20266 | 189 |
| Ground | Paired | 0/27 | 1.05912 → 1.05828 | 1.12396 → 1.12303 | 181 |

The street pan alone fell from 1.58837 to 1.57633 canvas error with the default sample pattern and from 0.20795 to 0.17947 in paired mode. Paired remains optional. The final short street tests ran at 40.7 FPS native with timestamps enabled and 33.9 FPS paired with timestamps disabled. These checks have different instrumentation and do not isolate the exact cost of the second viewport.

* **Lamp.** On the third task lamp step WebGL measured 88.22 in the light and 38.11 in shadow. Both WebGPU modes measured 88.21 and 38.11. The arm's contrast was 50.10 in all three measurements, rounded after subtraction.
* **Miniature detail.** The road at 8 mm and 9× zoom in paired mode got slightly worse, from 1.41785 to 1.41796 mean canvas error. The largest remaining close-up mismatch is magnified pavement, with 4.20115 mean error in native mode and 3.92390 in paired mode. The lighting grid alone cannot correct that gap.
* **Camera visibility.** On the 15-camera test the default prepass matched direct WebGPU on 24/30 frames. The previous build matched 29/30. Across 27,648,000 canvas pixels, 57 differed by at most two channel levels, up from two pixels previously. There were 52 changed screen pixels. Changes occurred on stationary street, walking and walking pan. This is a separate comparison from the WebGL checks.

I repeated the 30-frame camera test with only the light grid changed (`gridCameras`). Its canvas matched the final prepass everywhere except **two sky pixels**, each differing by one level. All 57 differing canvas pixels from the direct comparison therefore also appeared without the new reflection optimizations. The lighting-only comparison had 12 additional differences on the composed screen at x = 1050 and 1062, y = 661–663 in both street frames. The underlying canvases were identical there. Repeating the final build unchanged (`finish2Cameras`) differed at two pixels in the first reflection frame by one level. The source of the residual differences is unresolved.

With the light grid, tighter bounds and shared preparation but without the window mask and fixed batch transforms (`gridCoreCameras`), the camera sequence differed from the lighting-only version at 12 canvas pixels and 24 screen pixels. Against the final version, this intermediate build differed at ten canvas and ten screen pixels. The maximum canvas difference was one level in both tests.

The local [comparison viewer](../.local/pace/reflections.html) shows the last frame from each of 21 camera positions. Pick the earlier WebGPU build or WebGL on the left, and native or paired on the right. All 84 combinations and the keyboard slider passed the viewer check. The viewer and raw PNGs are local profiling artifacts. The CSVs are in the repository.

## Individual trials

The [timing CSV](webgpu-reflections-timing.csv) includes frame gaps, CPU submission, drained time, memory, GPU pass medians and indirect triangle counts. The [trial pixels](webgpu-reflections-trials.csv) include changed pixel counts, maximum error, mean error and counts above eight levels on canvas and screen. Each short run timed 90 frames per view and then captured two 50 ms steps at each of eight camera positions. The first eight captures are street, walk, stationary street and reflections. The remaining eight cover the task lamp, a dark apartment, 8 mm pavement and 8 mm wood. The longer independent replays above are the quality checks for those scenes because abrupt camera transitions can leave the renderers with different exposure histories.

Street error below is mean absolute error per RGBA channel against WebGL on the first eight captures. Changed pixels and maximum channel delta compare all 16 captures against the named WebGPU reference. `final` and `fidelity` are the preceding pass's native and paired builds. The paired trials use the two offset viewports. The native short trials have GPU timestamps enabled.

| Run | Change | Street FPS | Walk | Return | Street error | Reference | Canvas changes | Screen changes | Max |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| s0 | WebGPU control | 45.1 | 48.0 | 44.9 | 1.20490 | final | 0 | 0 | 0 |
| s0r | Repeat control | 37.3 | 41.9 | 36.3 | 1.20490 | s0 | 0 | 0 | 0 |
| oblique | Projection bounds | 37.8 | 43.3 | 38.1 | 1.20490 | s0 | 0 | 0 | 0 |
| tiles | Finer query on projection bounds | 38.2 | 40.0 | 38.8 | 1.20490 | oblique | 0 | 0 | 0 |
| gather | Shared reflection preparation | 39.9 | 41.8 | 37.0 | 1.20490 | s0 | 0 | 0 | 0 |
| one | Singleton fast path on finer query | 37.2 | 40.4 | 36.8 | 1.20490 | tiles | 0 | 0 | 0 |
| identity | Fixed batch transforms | 38.1 | 40.5 | 37.0 | 1.20490 | s0 | 0 | 0 | 0 |
| holes | Fixed window boxes on finer query | 41.3 | 47.2 | 44.2 | 1.20490 | tiles | 0 | 0 | 0 |
| core2 | Finer query with shared preparation | 44.4 | 44.0 | 36.7 | 1.20490 | s0 | 7 | 5 | 2 |
| cutglass | Scene window mask on core2 | 38.5 | 40.1 | 37.1 | 1.20490 | s0 | 0 | 0 | 0 |
| spec2 | Planar pipeline on core2 | 40.2 | 43.6 | 37.6 | 1.20490 | s0 | 2 | 2 | 1 |
| depth3 | Separate post depth plane | 39.2 | 40.1 | 36.9 | 1.20490 | s0 | 0 | 0 | 0 |
| lens | Explicit edge neighbor | 37.6 | 40.2 | 36.4 | 1.20634 | s0 | 138009 | 127980 | 127 |
| lensPair | Explicit edge neighbor, paired | 30.9 | 33.0 | 29.8 | 0.17847 | fidelity | 127453 | 117449 | 124 |
| matrix2 | Round camera inputs | 37.6 | 39.9 | 35.8 | 1.19758 | s0 | 2060572 | 1801104 | 127 |
| gridQA | WebGL light grid | 37.9 | 43.1 | 38.7 | 1.19592 | s0 | 233196 | 214329 | 50 |
| gridPair | WebGL light grid, paired | 31.3 | 32.8 | 30.2 | 0.15084 | fidelity | 231921 | 213122 | 42 |
| unlit2 | Combined before light grid | 40.2 | 43.3 | 39.0 | 1.20490 | s0 | 0 | 0 | 0 |
| finishQA | Combined | 40.7 | 43.2 | 40.0 | 1.19592 | unlit2 | 233196 | 214329 | 50 |
| finishPairQA | Combined, paired | 33.9 | 35.6 | 33.9 | 0.15084 | gridPair | 40 | 40 | 4 |

The intermediate `core2` result differed by seven canvas pixels, by at most two levels. The scene-derived mask restored a 16/16 match with the starting build. The final build also matched the isolated lighting correction in all 16 native captures. That isolates the native changes to the light grid in these tests. In paired mode the combined result matched the isolated lighting correction on 11/16 checks. The other five differed by 40 canvas pixels and 40 screen pixels in total, with a peak change of four levels. See the CSV for the additional comparisons against the previous paired build.

### What stayed out

* A manually estimated window mask gave the same triangle counts as the preceding finer depth test. Deriving the mask from the scene removed a further 168,018 triangles from the east reflection on the street and on the return.
* A shortcut for commands containing one instance and a second set of compiled planar shaders gave no consistent timing gain. The specialized shaders also changed two canvas pixels.
* Copying a depth sample to a separate integer texture added 3.5 MiB at 720p. The first experiment hit a binding error on close focus. A corrected rerun passed all 16 checks but gave no reliable speedup. Only the valid rerun is scored.
* Explicitly choosing an interior neighbor at screen edges increased street error in both modes. Rounding camera matrix inputs like WebGL lowered the average native street error slightly but changed over two million canvas pixels across the checks, with a peak delta of 127. The lighting grid gave a larger improvement with less disruption.

## Playable build checks

The experimental and test builds succeeded. All 131 automated tests passed, including checks for oblique projections, narrow occlusion gaps, shared records, window travel and depth clears. The playable test build passed the 92 hiding-spot checks in native and paired modes. Both exercised movement, resizing to 987 × 653 and then 1920 × 1080, and WebGL fallback after simulated device loss. During a 120-frame turn at 1080p the native path averaged 39.9 FPS and the paired path 30.1 FPS. That interactive turn uses a different camera path from the 720p benchmark.

## Reproducing the measurements

Use the [live profiler](../tools/profile/live-gpu.md). Run one browser at a time, on the same machine. Capture each side of a change into separate output directories. The timing and image files above keep the historical results.

```sh
node tools/profile/live-gpu.mjs --modes prepass --frames 180 --step-ms 16.666667 --views street,walk,street-repeat
node tools/profile/live-gpu.mjs --modes prepass --gpu-meter --frames 90 --step-ms 16.666667 --views street,walk,street-repeat
node tools/profile/live-gpu.mjs --modes direct,prepass --capture-only --frames 2 --views tools/profile/cameras.json
node tools/profile/live-gpu.mjs --modes webgl,prepass --capture-only --frames 6 --views tools/profile/replay.json
node tools/profile/live-gpu.mjs --modes webgl,prepass --capture-only --frames 3 --views tools/profile/lighting.json
node tools/profile/live-gpu.mjs --modes webgl,prepass --capture-only --frames 3 --views tools/profile/ground.json
node tools/profile/workbench.mjs "$LIGHTING"
node tools/profile/live-diff.mjs "$BEFORE" "$AFTER" --exact
node tools/profile/live-diff.mjs "$REFERENCE" "$AFTER" --from webgl
```

Repeat the three visual suites with `--paired` for the optional comparison. For the camera test compare `--from direct --to prepass` within one capture as well as each path against its own earlier build.
