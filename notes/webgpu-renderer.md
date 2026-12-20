# Live WebGPU renderer · 19 December 2026

The [lighting restoration report](webgpu-lighting.md) supersedes the lighting, antialiasing and timing limitations described below.

See the [latest street benchmarks and pixel checks](webgpu-performance.md) for the restored reflection cube, camera depth passes, GPU timestamps and memory measurements.

The game has an experimental second rendering path on `codex/webgpu`. Run `npm run build:webgpu` and open `.local/webgpu.html`. Use [the profiling guide](../tools/profile/live-gpu.md) to repeat these measurements. Keep the default release on WebGL 2. Visual parity and consistent 16.67 ms frames are still open.

**Update.** The [follow-up measurements](webgpu-parity.md) cover miniature surfaces, Firefox, moving shadows, native sun maps and mail stutter. The figures and open tasks below describe the earlier build.

## Initial playable results

**The last 1080p run averaged 59.3 FPS on the street and 59.4 FPS while walking.** This run approaches the target. The slower [earlier runs](#full-route-and-resolution-checks) and the tail of the frame time distribution rule out a sustained 60 FPS claim. All results below use hardware Chrome 159 on an Apple M2 Max, 180 frames per view and a fixed simulation step of 16.666667 ms. Resolution stayed fixed. The measurements include the first interval at each location.

| Final run | View | FPS | p95 interval ms | Median CPU ms | Gaps >20 ms | Gaps >34 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1080p | Street pan | 59.3 | 17.6 | 13.1 | 4 | 1 |
| 1080p | Walk | 59.4 | 19.8 | 12.0 | 8 | 2 |
| 1080p | Return to street | 60.0 | 17.4 | 12.8 | 3 | 0 |
| 720p | Street pan | 59.3 | 17.5 | 12.5 | 3 | 1 |
| 720p | Shop threshold | 59.7 | 17.6 | 8.4 | 1 | 1 |
| 720p | Walk | 59.7 | 20.2 | 11.6 | 9 | 0 |
| 720p | Mail tubes | 49.5 | 17.7 | 7.9 | 5 | 3 |
| 720p | Apartment at night | 47.7 | 17.7 | 8.6 | 7 | 5 |
| 720p | Return to street | 57.1 | 17.7 | 12.5 | 7 | 3 |

The 1080p and 720p runs (`road-fhd`, `road-time`) include the restored road markings. Compared with `repeat-time` on the same 720p route, street and walk averages held at 59.3 and 59.7 FPS. The walk p95 moved from 19.1 to 20.2 ms. The final street frame executed 219 cached command groups at 720p and re-recorded three of them. The 1080p route goes directly from walking back to the street. The longer 720p route changes location and time of day in between.

The first gaps on entering the mail tubes and night apartment in the 720p replay were 599 and 614 ms. Dropping the first ten frames of those samples gives 59.7 and 60.3 FPS, respectively. These are instant test-camera jumps. The frequency and duration of stalls during ordinary travel need a continuous-play trace.

## What changed

The [frozen Three.js backend test](../tools/profile/webgpu.md) carried 5,387 street draws across unchanged. In a follow-up control, ordinary WebGPU averaged 20.16 ms, WebGL 15.31 ms and WebGPU using cached render commands 10.42 ms. That test was a single unlit view. The new path renders real gameplay and the changing reflection cameras, using Three.js for scene construction and native WebGPU for the view.

| Mechanism | Implementation and limits |
| --- | --- |
| Command reuse | [View](../src/gpu/view.js) records indexed draws into reusable groups by room and state. Shopfront, wet road, interior mirror and eye use distinct camera data. Transparent draws sort by group, priority, camera depth and object ID. A new print binding, changed membership, a replacement wind buffer or resize invalidates the affected commands. |
| GPU visibility | [Compute culler](../src/gpu/visibility.js) projects the world-space bounds of each candidate instance, including known wind displacement, into the actual cropped frustum. The game still chooses rooms, coarse batches, distance levels and camera passes. |
| Indirect drawing | Each 64-lane workgroup writes an indexed indirect command. Two bit masks and prefix counts keep survivors in source order. The optional first-instance feature saves per-draw vertex-buffer offsets. The fallback binds an offset and writes zero to firstInstance. No live count readback. |
| Resident scene | [Packed geometry and transforms](../src/gpu/scene.js) stay at stable addresses. [Texture uploads](../src/gpu/textures.js) track versions, preserve print coverage and batch mip generation. The [distance partition](../src/visibility.js) moves slot indices in the experimental path. Original matrices stay in place, including for targeting and interactions. |
| Occlusion | Large opaque pieces draw first. [The depth pyramid](../src/gpu/hiz.js) takes the minimum reversed depth, including overlapping texels at odd edges. Only fully covered bounds strictly behind the current camera's opaque depth are rejected. Unsafe projections, animated faces and ties survive. |
| Animation | [One compute dispatch](../src/gpu/animation.js) runs the leaf, sprig and laundry formulas for the largest active prefix of each required shape. All cameras reuse offsets for the same LOD and moment. Gameplay, flight schedules and character rigs still run on the CPU. |
| Exposure | [GPU metering](../src/gpu/exposure.js) preserves the 8 × 8 center-weighted meter, 4 × 4 samples per cell, square-root encoding and adaptation limits. The following frame consumes the gain from storage. There is no exposure readback during play. Position, white balance and hour settings still come from the game. |

### Research behind the design

* [Three.js migration guidance](https://threejs.org/manual/pages/webgpurenderer) explains the custom GLSL material incompatibility. The renderer uses WGSL ports and the existing scene data. [Chrome's large scene guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/large-scene-rendering) informed the decision to group draws and compare frame submission costs.
* [Render bundle reuse](https://toji.dev/webgpu-best-practices/render-bundles.html) and [bind group design](https://toji.dev/webgpu-best-practices/bind-groups.html) informed the separation between stable command addresses and mutable data. The [WebGPU specification](https://www.w3.org/TR/webgpu/#dom-gpurendercommandsmixin-drawindexedindirect) defines the five-word command and the optional first-instance feature.
* [Hierarchical depth bounds](https://miketuritzin.com/post/hierarchical-depth-buffers/) motivated full coverage at odd dimensions. [Workgroup reductions](https://webgpufundamentals.org/webgpu/lessons/webgpu-compute-shaders-histogram.html) informed the meter. [WebGPU timing guidance](https://webgpufundamentals.org/webgpu/lessons/webgpu-timing.html) informed the use of end-to-end frame throughput and separate diagnostic readback.

## Experiment log

All runs used hardware Chrome 159 on the Apple M2 Max. Raw local results are under `.local/live-gpu/`. Camera poses, lighting and animation advance with the simulation. Use matching controls inside each series. Workloads changed between milestones.

The original [game profiler](../tools/profile/README.md) measured WebGL at 1280 × 720 and quality 1 for 60 frames per view. Street averaged **14.2 FPS**, p95 99.9 ms, with mean main and secondary submissions of 6.91 and 5.87 million triangles. Shop threshold averaged 24.7 FPS. These gameplay measurements and the manual-clock WebGPU harness differ in scheduling and shader coverage. Their ratio cannot isolate a backend speedup.

### Moving-camera controls

Early native street measurements used the same 60 steps and still lacked the full character, camera and local light passes. The two right columns count indirect geometry on the final street and threshold frames. All final composited images in the two locations matched the uncached native controls.

| Mode | Street FPS | Street p95 ms | Street triangles | Threshold triangles |
| --- | ---: | ---: | ---: | ---: |
| Encode draws each frame | 54.6 | 32.4 | 11,887,357 | 5,569,828 |
| Cache commands | 55.3 | 32.9 | 11,887,357 | 5,569,828 |
| Compact against camera | 55.3 | 30.4 | 8,705,084 | 811,456 |
| Add depth pyramid | 56.2 | 31.2 | 6,457,520 | 722,532 |

This series (`motion`) cut final street triangles by 46%. The moving scene showed a much smaller timing benefit than the frozen one. After adding the camera, actors and lamps, a 120-step run (`lit-time`) measured 58.3 FPS for the pan and 45.8 FPS walking. A 50 ms simulation step stressed the distance partition roughly every third frame.

### Reordering cost

The paired `order` run used 100 steps at 50 ms. Moving slot numbers instead of copying transforms and tints reduced tracked uploads over walking frames 6–100 from 4.01 to 1.14 MB per frame. Counts and final images matched at both locations.

| Variant | Walk FPS | Walk p95 ms | Pan FPS | Pan p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Move full records | 43.4 | 42.9 | 56.6 | 22.1 |
| Move indices | 55.5 | 34.7 | 56.0 | 20.8 |

### Full route and resolution checks

The following tests lock resolution, advance the simulation 16.666667 ms per step for 180 steps at each location, and include the first step after a pose change. FPS uses all 179 real animation callback intervals. The p95 column gives the interval that 95% of frames met or beat. The 60 FPS budget is 16.67 ms. CPU time covers synchronous frame submission and any driver stalls it encounters. It can overlap GPU work.

The first 720p series (`full-time`) preceded the fixes for glass ordering, flight schedules, exposure settling and interactive depth masks. The second (`order-fix`) sorted glass for each camera independently. The third (`glass`) also reuses a glass bundle when the ordered draw list and bindings match. Each entry is **FPS / p95 interval in ms**.

| View at 1280 × 720 | Before corrections | Corrected order | Cached sorted glass |
| --- | ---: | ---: | ---: |
| Street pan | 59.1 / 17.2 | 40.2 / 51.4 | 39.6 / 41.4 |
| Shop threshold | 59.7 / 17.1 | 44.2 / 47.7 | 59.3 / 17.2 |
| Walk | 59.3 / 21.2 | 31.9 / 55.8 | 37.6 / 49.6 |
| Mail tubes | 48.6 / 16.9 | 47.7 / 26.0 | 48.6 / 17.0 |
| Apartment at night | 46.6 / 17.2 | 42.7 / 41.8 | 38.1 / 53.5 |
| Return to street | 56.5 / 17.6 | 37.8 / 49.8 | 28.3 / 65.0 |

The street ended with 3,018,962 main-view triangles in all three runs. Median CPU submission was 13.9, 13.6 and 14.1 ms respectively. Waiting for the last submitted work to complete took 13.3, 133.2 and 94.9 ms. These waits happen once at the end of each sample. The figures suggest queued work and leave the cause of the variation unresolved. They cannot isolate a cost for sorting glass. The last mail and night transitions included gaps of 650 and 685 ms. The mail run averaged 59.3 FPS after dropping its first ten frames. A percentile alone can hide those stalls.

| View at 1920 × 1080 (`fhd`) | FPS | p95 ms | Median CPU ms | Gaps >20 ms | Gaps >34 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Street pan | 40.3 | 39.1 | 18.1 | 122 | 19 |
| Walk | 46.1 | 30.4 | 17.5 | 59 | 5 |
| Return to street | 39.9 | 38.2 | 17.0 | 128 | 16 |

The 720p repeat (`repeat-time`) used the same game code as `glass`. The pan improved to 59.3 FPS with only 3 of 179 intervals over 20 ms. Walking reached 59.7 FPS. The repeat confirms that identical settings can give very different results. No test reduced the pixel count to meet the frame target.

### Visual checks

The [nine-view replay](../tools/profile/replay.json) covers a street pan, a shop, underground mail tubes, an apartment at night, a stationary street, a second pan, walking, zoom and pixel mode. Each view uses six steps of 50 ms at 1280 × 720. All 54 screenshots and framebuffer hashes from the WebGL release path (`webgl-final`) matched the pre-port WebGL control. An earlier comparison differed in 46 screenshot pixels by at most one channel level over 12 frames. Two later passes matched exactly. This is a check on the original path alone.

The initial direct vs. optimized WebGPU check (`final-qa`) matched 52 of 54 frames. Two frames differed at the same pixel (429, 362). Its blue value was 135 in the direct image and 136 in the optimized image. Both the canvas hash and the browser screenshot detected it. The WebGL and WebGPU images also showed a missing cycle lane, which prompted a [road shader](../src/gpu/road.js) pass. It restores the lane, arrow and bicycle stencils, tyre tracks and rain history from the parking survey.

**After the road fix** (`road-qa`), the same two WebGPU frames still differed by one pixel each, with a maximum channel delta of one. The street's mean absolute RGB error against WebGL fell from 10.18 to 9.44 on a 0–255 scale. All nine final views still differ visibly or numerically from WebGL. The table pairs each sixth frame with its corresponding WebGL screenshot. The triangle counts are the native renderer's indexed indirect draws across the active cameras. They exclude sky, sprites, post-processing and shadow bakes.

| View | Direct triangles | Optimized triangles | Removed | Pixels differing from WebGL, of 921,600 | Mean RGB error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Street | 11,890,094 | 6,600,244 | 44.5% | 885,199 | 9.44 |
| Shop threshold | 5,549,525 | 720,088 | 87.0% | 881,894 | 5.53 |
| Mail tubes | 5,206,739 | 954,132 | 81.7% | 768,670 | 1.47 |
| Apartment at night | 4,275,706 | 279,304 | 93.5% | 897,623 | 5.60 |
| Stationary street | 9,264,491 | 4,734,738 | 48.9% | 876,055 | 11.53 |
| Return to street | 11,897,900 | 6,593,798 | 44.6% | 884,210 | 10.68 |
| Walk | 11,397,970 | 4,671,816 | 59.0% | 868,951 | 11.52 |
| Zoom | 5,356,040 | 11,966 | 99.8% | 903,019 | 13.09 |
| Pixel mode | 5,823,486 | 1,200,592 | 79.4% | 357,862 | 1.54 |

The expanded [camera suite](../tools/profile/cameras.json) (`road-cameras`) checked four steps in each of 15 views, including near-grazing angles, doorways, night reflections, a mail-tube turn and a skyward pan. All 60 optimized frames matched direct WebGPU on both canvas hashes and screenshots. Together the two final suites matched 112 of 114 frames. The two one-pixel differences in the six-step replay remain unresolved.

**WebGL on the left, WebGPU on the right.** The four pairs show the street, shop threshold, mail tubes and night apartment. These previews are reduced for reading. Counts above use the full-resolution PNGs. Check the reflected cars, light on the entrance mat and the wood grain in the apartment.

![Four pairs of WebGL and WebGPU gameplay captures](image/live-webgpu.png)

### Gameplay and recovery

All 65 automated tests passed. The hardware browser check built with `node build.mjs --test --webgpu` passed all 92 hiding spots, collision, route, tagging and pose checks. The browser session exercised movement, player size, zoom, pixel mode and resizing from 1280 × 720 to 987 × 653 and 1920 × 1080. The test page drew 120 native frames during 120 animation callbacks at 1080p. Destroying its WebGPU device then removed the native overlay and restored a working WebGL view. This checks recovery on one machine. It does not establish that every transition is flash-free.

## Before switching the release

1. **Match the original materials and lighting.** The native shaders approximate specialised finishes, small surface details, the wet road, glass, local illumination and window light. Moving pedestrian shadows, indoor window dust, the garden reflection and parts of the lamp and window shadowing still need native implementations. The native main target uses single-sampled RGBA16F and reversed depth. The original requests multisampling. Resolve these differences before using the native renderer for quality-sensitive comparisons.
2. **Trace transitions and long runs.** Collect CPU profiles during play through a doorway and on the same replay jump. Separate scene updates, resource creation, shader compilation, transfers and queue waits. Add optional GPU timestamps around the eye, reflected views and post-processing on adapters that support them. Repeat under comparable load. The current measurements tell us how often frames arrive late but cannot attribute each delay to a GPU pass.
3. **Remove the synchronous bridge.** The experiment still starts the WebGL game and uses its baked sunlight. [Each changed sun tile](../src/gpu/sun.js) requires a blocking 7,372,800-byte transfer. A missed bake may need two. Move the bake and the moving shadow strip to WebGPU and verify both the steady map and the crossfade. Interactive cutaways temporarily show the original WebGL mask pass.
4. **Measure total memory and startup.** The two renderers retain resources concurrently. The native path reserves 64 MiB for vertices and 32 MiB for indices, plus transforms, slot indices, wind, texture sources, per-camera buffers and render targets. The original budget meter misses native allocations. Measure peak residency on travel, repeated resizing and smaller devices before deciding how to size those pools. The optional indirect first-instance fallback still needs a separate adapter check.
