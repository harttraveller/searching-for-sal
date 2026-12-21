# Long street walk · 21 December 2026

**The worst gap on the walking leg fell from 127–132 ms to 28.8 ms.** The walk averaged 59.60 FPS at 1080p on the M2 Max. It still had 14 gaps over 20 ms. The first jump to the profiler's street view still cost 48.9 ms. A steady 60 FPS on the Framework remains unverified.

This follows the [first street pass](webgpu-street-hitch.md). The comparison starts at `220549d` with the slow-load fix in place. We kept the prepass, FXAA, temporal reflections, shadows, full resolution and the existing distances for reading small print. No change to asset geometry or shader quality.

## The long walk

Headless Chrome 159.0.8154.112, Metal, Apple M2 Max, 1920 × 1080, 16.666667 ms simulation step. Each run used a fresh page. A 900-frame pan ages the texture cache, then the profiler resets the camera and changes the hour from 17.18 to 19.3. The 900-frame walk goes from (−0.474, 9.43) to (−3.608, −16.860). The sudden view change is a stress test. The later hitches happen during continuous movement.

Each leg has 899 callback intervals. FPS is the inverse of the mean gap, with no per-frame screenshots or GPU timestamps during these runs. Frame numbers are one-based and identify the frame **before** the gap. The second cache trial includes the first change. The final build also releases the original hall thumbnail after its first use.

| Walk | FPS | p95 gap, ms | Worst, ms | Gaps >20 / >34 ms | Frame 4, ms | Frame 542, ms | Frame 583, ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Control A | 58.89 | 17.7 | 131.8 | 16 / 5 | 75.1 | 131.8 | 44.8 |
| Control B | 58.70 | 18.1 | 127.4 | 21 / 4 | 79.8 | 127.4 | 44.8 |
| Prepare ink during loading | 59.34 | 17.7 | 55.6 | 17 / 2 | 55.6 | 16.7 | 16.6 |
| Also retain small images | 59.54 | 17.7 | 29.1 | 16 / 0 | 14.8 | 16.3 | 16.6 |
| Final build | **59.60** | **17.7** | **28.8** | **14 / 0** | **21.0** | **16.5** | **17.3** |

The final walk took 16.78 ms/frame including the last GPU queue drain, down from 16.98 and 17.04. Median CPU submission went from 6.2–6.3 to 6.6 ms. The benefit was concentrated in the slowest frames. The preceding pan averaged 58.87 / 58.92 FPS in the controls and 59.07 FPS in the final run. Its worst gap went from 46.7 / 47.5 to 48.9 ms.

### 1. Keep the original ink

A separate Chrome trace caught a 123.6 ms gap at frame 542. The game spent 123.2 ms in that frame, including 110.9 ms in `RasterImplementation::RasterCHROMIUM`. At frame 583 the gap was 42.4 ms, with 30.1 ms in rasterization. Logging texture names on a separate replay traced those to the hall mail and the paper collection at 48–50 Hudson. The shorter benchmark ends well before either event.

[Print preparation](../src/prints.js) now saves the exact red channel sampled by the two opaque ink textures, in 64-row strips. It paints the full hall mail once while loading and saves the papers before shrinking their canvas. Full-size uploads still wait until reading distance. The first distant hall view uses directly drawn small text. After a close look, the game uses the same high-quality reduction of the original as before. Both appearances are preserved. The release of the first thumbnail leaves the reduction ready for the next visit.

### 2. Keep recently visible labels through a turn

A different trace interval lasted 84.2 ms after just 12.2 ms of game work. The prior camera change had triggered thousands of mip passes. In a diagnostic run with extra visibility checks, the first six steps uploaded 386 images, including 292 with at most 10,000 pixels. Size alone was a poor guide to the cost of rebuilding many chains of smaller texture levels.

[Texture eviction](../src/gpu/textures.js) still runs under pressure every 60 frames. It gives the most recently seen images of up to 32 KiB a longer lifetime, up to 1,440 frames since use instead of 360. They share at most 4 MiB or 1/32 of the soft budget, whichever is smaller, using the cache's existing byte estimates. Shadow-only entries and textures with spare print allocations are excluded. The remaining candidates leave in the original order. Under budget the cache still skips eviction.

| Mip passes on the walk | Control and ink only | Both changes |
| --- | ---: | ---: |
| First frame, main counter | 2,028 | 889 |
| First frame, separate streetscape capture | 226 | 79 |
| First six frames combined | 3,157 | 1,450 |
| Entire walk combined | 4,235 | 2,528 |

Separate GPU timestamp runs put the savings at the start of the walk. Coverage is the union of measured GPU pass intervals. It excludes idle time and can include overlapping passes. These runs are separate from the FPS table.

| Walk | Frame 1 textures, ms | Frame 1 coverage, ms | Median coverage, ms | Gap after frame 4, ms | Peak allocation, MiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Control | 21.30 | 38.01 | 9.31 | 56.0 | 498.50 |
| Ink only | 21.36 | 41.35 | 9.11 | 57.7 | 498.50 |
| Also retain small images | 9.90 | 25.36 | 9.11 | 19.8 | 498.50 |
| Final build | 8.98 | 27.53 | 9.24 | 15.5 | 499.62 |

In the final walk, 4,098 of 22,250 timestamp samples rounded to zero. None were omitted or invalid. The large drop in texture time supports upload pressure as a contributor. The trace did not establish a single cause for every delayed callback.

## Startup and memory

- The two CPU arrays contain 7,398,400 bytes (7.06 MiB). The first visit also needs an extra 600² thumbnail, about 1.37 MiB until the first promotion. Painting the largest sheet can temporarily use a 2400² RGBA canvas (21.97 MiB) and a strip of up to 600 KiB. The CPU cache avoids retaining both full RGBA canvases.
- The metered long route peaked at 498.50 MiB of logical WebGPU allocations in the control and 499.62 MiB in the final build. Retaining small images raised the pan endpoint from 444.32 to 447.56 MiB and the walk endpoint from 409.04 to 413.00 MiB. The meter excludes browser and CPU storage. It cannot measure physical VRAM or driver reclamation.
- On the same Mac, the startup check with shader disk caching disabled took 11.110 → 11.020 s with the limited adapter and 10.986 → 11.182 s with native limits. These are single runs. Startup peak allocations were unchanged at 468.05 and 481.38 MiB. The simulated stall at 80% reached gameplay after release. Stop, Escape, device loss and unsupported paths passed. All three completed loads used 41 asynchronous pipeline requests, one at a time, zero synchronous requests, at most one submission per wait and at most 32 copies per batch. [Windows validation](windows-startup.md) remains open.

## Shorter controls and rejected trials

| Route | FPS before → after | p95 gap, ms | Worst, ms | Gaps >20 ms |
| --- | ---: | ---: | ---: | ---: |
| 240-frame opening turn | 58.53 → 58.79 | 20.4 → 19.7 | 34.8 → 28.5 | 12 → 9 |
| 180-frame pan | 58.16 → 57.87 | 19.6 → 19.6 | 48.2 → 51.5 | 6 → 6 |
| 180-frame walk | 59.67 → 59.01 | 18.1 → 19.5 | 23.5 → 23.2 | 4 → 7 |
| 180-frame return | 58.06 → 58.37 | 19.8 → 19.3 | 25.3 → 23.1 | 7 → 4 |

The short tests were mixed. In particular, the initial pan and short walk showed no consistent win. Two independent experiments against the original control were dropped.

- Extending the opaque panel visibility check to more cold images lowered short-route peak allocations from 511.15 to 506.92 MiB. The first gap rose from 48.2 to 48.8 ms. Pan, walk and return ran at 57.95, 59.02 and 57.74 FPS. The target drawer labels still uploaded after the turn. All 24 street-detail captures matched exactly.
- Uploading only dirty pages of the visible slot order cut reported scene uploads on the short walk from 117.67 to 79.73 MiB. Its FPS fell from 59.67 to 58.69. The long walk ran at 58.83 FPS with a 135.6 ms maximum. The added CPU bookkeeping didn't earn its place. The three short endpoint images differed by at most 1/255.

## Visual and gameplay checks

The [per-frame comparisons](webgpu-street-pacing-frames.csv) record both canvas and screen deltas. A separate diagnostic read the four base levels back from WebGPU on the control, ink-only and final builds. The byte digests matched for the 600² and 2400² hall mail and 320² and 1280² papers, including the original promotion steps. No texture readback or tracing runs in the game.

The initial seven-view checks matched in all 28 frames for ink alone and for both changes. One camera mostly saw the side of the mailbox. The revised [print walk](../tools/profile/print-walk.json) shows the floor flyers, the handwritten corkboard notices at 7 cm player height, both at 3× zoom and a return to the hall. All 48 canvas and screen pairs on that route matched exactly. The same overlapping flyer lettering is visible in both builds.

The wider lighting, street, reflection and ground-detail checks matched in all 63 frames against the saved capture from the previous street pass. Workbench light, shadow and contrast remained 88.41, 38.20 and 50.21.

The timed walk endpoints matched exactly, as did all three short-route endpoints. The long pan endpoint differed from control A at 42 pixels by at most 2/255. The controls differed from each other at 62 pixels by at most 2/255. The opening turn differed at 21 pixels by 1/255. These spot checks cannot establish identity at every point in play.

All 185 automated tests passed. With WebGL calls blocked, the browser game check passed 92 hiding spots, the traversal checks and all eight figure poses. Frames continued advancing with zero WebGL requests.

## Next priorities

1. Trace the first camera jump separately from normal spawn. The remaining 48–52 ms gap appears even before cache expiry. The initial image names were distinct. Compare actual sources and measure pipeline, raster and queue costs before moving more work into loading.
2. Inspect the remaining frame 9 delay on the long walk and repeat the short route on slower hardware. Include more reversals after the 1,440-frame grace period and verify that allocations plateau. Keep timing and image capture separate.
3. Measure reflection demand on the Framework before changing crops or reuse. Check wet roads, tilted glass, the orb, tiny ground details and sunlit interiors before accepting any quality tradeoff.

Use the [long walk commands](../tools/profile/live-gpu.md#measure-returning-to-the-street-and-reading-prints), the [opening turn](../tools/profile/live-gpu.md#measure-the-first-playable-frames) and the [short-route controls](webgpu-street-hitch.md#reproduction). Keep the step size, route order, browser, viewport and image mode fixed.
