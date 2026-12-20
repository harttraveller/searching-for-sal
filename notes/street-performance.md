# Street flashes and low FPS · 19 December 2026

**Update.** The [resize fix](asset-optimization.md#black-flashes) is now in the playable build. The rest of this investigation describes the original behavior and the controls used to isolate it.

**The earlier build cleared a finished frame when it lowered resolution.** That explains brief flashes with the HUD still visible. **Rendering the street also takes far longer than the 16.67 ms available for 60 FPS.** The slow frames triggered the resize bug. Fixing the bug alone leaves the street slow.

## What appeared on screen

Three consecutive frames captured from the playable HTML in Chrome, including the HUD.

| Before resize | Resize | Next frame |
| --- | --- | --- |
| ![View of the street before the resize](image/street-before-resize.jpg) | ![Cleared scene with the HUD still visible](image/street-resize.jpg) | ![Street visible again](image/street-after-resize.jpg) |

[The frame loop](../src/main.js#L1021) finishes drawing, then increments a counter for intervals over 39 ms. Faster frames subtract two. Once the counter exceeds 85, the game multiplies its resolution scale by 0.84. [The resize routine](../src/main.js#L963) sets the pixel ratio and then the size. Three r187 sets the canvas dimensions in both calls. That clears the drawing buffer before the browser can present the image.

- **Pixel probe.** In the release, I sampled the central 24 × 24 pixels immediately before and after the change, then after the next draw. All 576 were nonblack, then all 576 were zero, then all were nonblack again. This happened at all three transitions. No window resize, WebGL error or context loss was recorded.
- **Screen capture without pixel reads.** A second 1920 × 1080 run captured three dark frames at the three automatic resizes. The gaps to the next captured images were 66, 50 and 83 ms. These are Chrome capture timestamps, not physical monitor measurements.
- **Causal test.** A disposable copy recorded the same quality decisions but applied the resize just before the next draw. The same three sizes were selected. All 302 captured images retained the scene, with zero dark frames. This experiment left the playable HTML and sources unchanged.

With uninterrupted 8 FPS after play starts, 86 intervals take about 10.75 seconds. The initial scale of 1 steps down to 0.84, 0.7056 and 0.5927 before the guard stops further reductions. Flashes that continue after the third change need another explanation. Trace the [window resize handler](../src/main.js#L1185) and [context loss](../src/render.js#L2389) next. The [fixed-quality profiler](../tools/profile/build.mjs#L27) disables the adaptive branch, which is why the previous exact replays did not exercise it.

## Where frame time goes

The release averaged **11.2 FPS** during the initial 1920 × 1080 portion of a street sweep. The slowest eight consecutive intervals averaged **8.9 FPS** and the longest single interval was 233 ms. These numbers exclude the transitions and their probe frames. The camera swept different scenery as the resolution changed, so this run cannot estimate the effect of resolution alone. I did not reproduce sustained 8 FPS.

The following longer baseline uses this release's source, a 1.2-radian pan over 180 frames at 1280 × 720 and quality 1, five warmups, audio enabled, V8 sampling off. Chrome 159 on Apple M2 Max, ANGLE Metal. The starting point was outside 44 Hudson Street. The same route before round 2 was 11.6 FPS and after was 11.5 FPS.

| Per frame | Mean | Interpretation |
| --- | ---: | --- |
| Interval between browser frames | 86.9 ms | 11.5 FPS, p95 100 ms. All 180 intervals exceeded 34 ms. |
| Game callback | 84.4 ms | Includes driver waits. |
| Drawing within the callback | 82.1 ms | 97% of callback time. |
| All other callback work | 2.3 ms | Includes movement, actors, sound, lighting updates and input handling. |
| GPU elapsed | 48.6 ms | All 180 samples returned. GPU work overlaps the callback. |

| Rendering work | Calls per frame | Triangles per frame | Time in renderer calls |
| --- | ---: | ---: | ---: |
| Main camera | 3,387 | 6.92 M | 59.6 ms |
| Reflections | 1,951 | 5.84 M | 19.2 ms |
| Other passes, including shadow updates | 137 | 0.35 M | 0.9 ms |
| Total | 5,475 | 13.11 M | 79.7 ms |

Renderer calls sit inside frame work and can wait for earlier draws. The table does not allocate GPU time to each camera. A separate probe that split GPU queries across passes gave overlapping or inconsistent timings, so only whole-frame GPU queries are used here.

**CPU and driver.** In a fresh 90-frame street pan, WebGL uniform setters accounted for 2,300 of 5,072 non-idle V8 samples (45%). The single largest entry, `uniform4fv`, accounted for 1,446 (29%). These calls send shader parameters and can absorb driver waits. The exposure copy (`getBufferSubData`) had 210 samples (4%), garbage collection four. At the shop the exposure copy reached 38% of samples. It can cause stalls but is a weaker explanation for persistently low street FPS. Earlier [array caching tests](performance-priorities.md#what-changed-in-play) improved callback work but made long frames worse.

**Reflections.** [Shop windows and wet pavement](../src/mirrors.js#L98) update when the camera moves. The pan averaged 2.62 additional scene renders per frame. At rest the game staggers those updates. A matched 90-frame profile measured 8.70 million triangles at rest against 12.83 million during a pan, with 16.3 and 14.2 FPS respectively. The main camera remains expensive at rest.

**Geometry.** A separate draw counter sampled six frames of a 60-frame pan and repeated the sweep. The first six averaged 6.90 million triangles in fixed instanced batches, 3.70 million in moving instanced batches and 2.23 million on the named characters. Those counts include reflections. Just two [wildlife shapes](../src/assets/wildlife.js#L116), `wildOval` and `flightFeather`, accounted for 1.09 million triangles within the moving batches. Triangle counts describe work submitted, not how much of the image is visible or the fraction of frame time a group consumes.

**Memory.** The long pan tracked 525 MB of textures, buffers and render targets, above the project's 500 MB target. The separate JS heap snapshot was 460 MB. The GPU estimate omits some allocations, and the counters should not be summed into a process total. There was no evidence of a memory failure during the flashes.

## Which work matters most?

I ran seven 60-frame pans in one browser session, alternating full rendering with a single omission. The control for each row pools the two adjacent full runs. All camera and simulation work continued. These diagnostic changes deliberately alter the picture and were confined to a private build. They estimate the cost of broad categories. The effects overlap and cannot be added.

| Temporary omission | Full → trial FPS | Frame interval | GPU elapsed | Calls removed per frame |
| --- | ---: | ---: | ---: | ---: |
| Freeze reflection images after warmup | 15.2 → 22.1 | 65.8 → 45.3 ms | 36.9 → 25.5 ms | 1,950 |
| Hide moving instanced batches | 13.6 → 15.7 | 73.6 → 63.9 ms | 38.9 → 38.2 ms | 1,674 |
| Hide the eight named characters | 14.4 → 15.0 | 69.3 → 66.7 ms | 37.0 → 36.5 ms | 218 |

**Reflections had the largest effect.** Their omission cut the mean frame interval by 31%. Moving batches had a clearer effect on submission time than on GPU elapsed. Hiding the named characters saved little compared with the variation between full runs. Even the fastest trial only reached 22 FPS. No single group tested accounts for the gap to 60.

## Next work, preserving quality

1. **Fix the flash first.** Keep the existing quality choice and apply pending canvas sizes immediately before the next draw. Coalesce window resizes too. Validate in the live release with at least three size transitions and check the surrounding screenshots. Test pause, resume and fullscreen. This should remove the blank frame without a material increase in steady FPS.
2. **Reduce reflection and main-camera submissions.** Prove which batches a reflective pane or puddle can actually sample. Include distortion, filtering and mip borders. Keep the current refresh schedule and shader inputs. Measure CPU time, GPU time and long frames together. [The earlier reflection experiment](performance-priorities.md#mail-tubes-and-frame-pacing) made pacing worse at the shop.
3. **Split up the expensive moving groups conservatively.** Start with per-camera bounds for wildlife. Keep animation envelopes, instance IDs, order and shadow participation intact. Recheck the same route, pixel comparisons and exposure before accepting any change.
4. **Revisit shader state reuse alongside readback latency.** The street has thousands of tiny submissions, and the main camera still exceeds the 16.67 ms budget even when reflections are frozen. Check for GPU queue growth and the longest gaps between callbacks before declaring a faster submission path a win.

## Local evidence

The release and game sources are unchanged by this investigation. In `.local/profiles/street-diagnosis/`, `release-1080.json` contains the resize pixel samples, `shown.json` and `alternate.json` contain the live page capture timings, and `deferred/` is the private resize experiment. The sweep used a short W input followed by a continuous drag. Screen capture and synchronous pixel reads ran separately. The release FPS estimate excludes transition frames and their immediate neighbors.

The profiler outputs are in `sampled/` (90 frames per view with CPU sampling), `passes/` (draw counters with extra instrumentation) and `isolated/` (seven trial and control pans). The 180-frame timing comparison with V8 sampling disabled is in `.local/profiles/round2/long-final/`. The browser and hardware were the same, but view duration, pan speed, instrumentation and system load can change FPS. Use only matched pairs to estimate an effect.
