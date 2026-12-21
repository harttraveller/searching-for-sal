# Adaptive scenery and faster loading · 21 December 2026

The approved [character pass](webgpu-figure-detail.md) is on `codex/webgpu` at `1a601e5`. That is the starting point for this experiment on `codex/adaptive-scenery`. The new work is unmerged.

**Loading improved by about two seconds** on this Mac. The scenery work removes **152,000 triangles per sampled street frame** and adds about 0.28 MiB of tracked GPU allocations. The timing runs vary enough that a steady frame-rate improvement remains unproven. See [timings](webgpu-scenery-timing.csv), [frame comparisons](webgpu-scenery-frames.csv) and [crops](#visual-checks).

## Playtest

Open [the game](../index.html). Adaptive scenery starts enabled. Press **K** once for **Original scenery** and again for **Adaptive scenery**. Give the reflections a moment to refresh. **L** still controls people independently. Use `?fullScenery` to start with the previous scenery settings, skip the extra triangle lists and disable K.

- Look down the two rows of parked cars, then approach and back away from the cab. Watch the silver trim, rubber window seals, roof highlights and wheels.
- Turn beside the shop glass, then look down at the wet road. Inspect the reflected car outlines, especially under evening lights.
- Shrink all the way down by the curb. Check individual leaves, tyre lettering and the smallest glints. Zoom in, then pull back. Look for shimmer or a sudden change of shape while moving.

## Loading

The [loader change](../src/gpu/startup.js) is a separate commit, `3c66573`. The last lighting stage used to sleep for at least 4 ms after each completed GPU batch. On non-Windows browsers with `scheduler.yield()`, the game now yields a browser task after the queue finishes. This still gives input and cancellation a chance to run. All GPU drains, batch caps, the pause for hidden pages, slow-call backoff and spacing between compiles remain in place. Windows and browsers without the task API keep the previous timer.

| Chrome, 1280 × 720 | Final lighting stage | Total to ready |
| --- | ---: | ---: |
| Original, CPU sampling | 4.01 s | 12.12 s |
| Only loading change, CPU sampling | 2.00 s | 10.08 s |
| Original, no CPU sampling | 3.99 s | 11.85 s |
| Only loading change, no CPU sampling | 1.97 s | 9.82 s |
| Final scenery build, no CPU sampling | 1.86 s | 9.25 s |

The first two pairs isolate the loading change. Several earlier stages also ran faster in the last sample, so the extra half second is uncertain. In that sample building the block took 2.31 s, street construction took 1.41 s and assembly took 0.97 s. Those are the next places to profile. This measures a fresh local page with the game bundled, excluding network download. It does not establish when the reported slowdown began.

## Geometry

1. **Panels.** [Coachwork](../src/coachwork.js) marks the grids that form painted panels, seals and polished trim. The [shared simplifier](../src/geometry-detail.js) checks omitted vertices and diagonal crossings against a 0.75 mm budget per direction. It respects inside-out winding. The second list references the original positions, UVs and normals. Glass, lining and moving panels are excluded. For each camera, the [renderer](../src/gpu/view.js) tests the visible instances of each style. It switches below a projected displacement of 0.32 pixels and restores full detail at 0.40. It accounts for zoom and the displayed size of a cropped reflection.
2. **Mixed batches.** A wheel or leaf near the camera previously held every instance in the same draw at full detail. The existing [distance sort](../src/visibility.js) now finds a consecutive run of sufficiently distant instances at the end. No change to instance order. The [visibility pass](../src/gpu/visibility.js) writes the two ranges to disjoint parts of the original buffer, retaining each transform, tint and logical ID. This costs about six extra nonempty draws per sampled street frame. The first trial used the existing coarse models. Some leaf bounds were larger and the 9× comparison detected changes.
3. **Refinement.** Mixed batches now [keep all 32 spokes](../src/leaf-litter.js) of the original fallen leaf and connect every third ring. This gives 160 triangles instead of 544, keeps the boundary and uses the original crease normals. The [wheels](../src/wheels.js) also reuse their full vertex buffers. The extra split is disabled for a narrow field of view, including all three zoom settings. Reflections retain the prior wheel and leaf selection. Shadows, picking, collision, miniature ground materials, shader resolution and lighting settings are unchanged.

Mean post-cull triangles, rounded once per row. These are ten-frame 1080p samples of the 1.2-radian pan, a short forward walk with a turn, and an opposite sweep starting at yaw −1.45. Each step advances 16.666667 ms. Counts sum indirect commands over active cameras, excluding extra depth and shadow passes. The previous character optimization stays on.

| View | Original | Panels | Mixed | Refined | Reduction |
| --- | ---: | ---: | ---: | ---: | ---: |
| Street, 1.75 m | 4,958,007 | 4,856,891 | 4,800,216 | 4,806,208 | 3.06% |
| Street, 34 cm | 4,543,349 | 4,442,933 | 4,379,957 | 4,389,133 | 3.39% |
| Street, 7 cm | 4,665,147 | 4,566,063 | 4,486,720 | 4,496,368 | 3.62% |
| Street, 8 mm | 4,747,458 | 4,648,064 | 4,590,936 | 4,597,104 | 3.17% |
| Short walk | 3,540,516 | 3,459,002 | 3,397,658 | 3,404,290 | 3.85% |
| Opposite sweep | 2,044,431 | 2,021,753 | 2,007,566 | 2,009,974 | 1.69% |

At full height the main camera saved 78,261 triangles and the reflections saved 73,539. Of the combined reduction, about 101,117 came from body panels and trim, 21,384 from wheels and 29,300 from fallen leaves. After combining the two ranges by camera and mesh name, the original and refined runs had matching instance counts at each step of every route.

## Frame pacing

Headless Chrome 159.0.8154.112 on Apple M2 Max, Metal, 1920 × 1080. Fresh pages ran the street pan, walk and repeat pan in sequence. Each leg had 180 frames at a fixed 16.666667 ms game step. FPS uses real callback intervals. GPU times are medians of the union of timestamped passes from separate runs. Camera readbacks and screenshots ran outside these timings.

| Build | FPS, street / walk / repeat | p95 gap, ms | Median GPU coverage, ms |
| --- | --- | --- | --- |
| Original | 53.89 / 53.72 / 53.08 | 23.2 / 23.5 / 23.1 | 12.19 / 12.78 / 12.39 |
| Loading only | 53.40 / 54.06 / 53.65 | 22.6 / 23.3 / 22.8 | — |
| Panels | 53.80 / 53.02 / 51.96 | 22.6 / 22.8 / 23.4 | 12.45 / 13.50 / 12.26 |
| Mixed | 53.96 / 52.76 / 53.23 | 22.2 / 23.1 / 23.1 | 12.19 / 12.85 / 12.39 |
| Refined | 53.59 / 51.83 / 53.94 | 22.6 / 24.6 / 22.4 | 12.26 / 12.85 / 12.32 |

The worst gap at the first camera jump was 53.4 ms originally and 54.4 ms in the refined build. The walk was slower in the last fresh-page comparison. The peak tracked GPU allocation rose from 514.86 to 515.14 MiB. Timestamps had no invalid or missing samples. Some short intervals rounded to zero. The [timing CSV](webgpu-scenery-timing.csv) includes CPU submission, queue drain, individual legs, slow-frame counts and timestamp coverage.

### Switching in one session

One warm-up lap preceded four measured laps on the same page. The original setting retains the extra buffers when switching. Each lap resets the views and game clock. Sampled camera and simulation controls matched to seven decimal places, excluding elapsed page time. Reflection reuse matched frame by frame. Each setting contributes 1,074 callback intervals per experiment.

| Experiment | Order | Original FPS | Adaptive FPS | Original / adaptive p95, ms | Gaps over 20 ms |
| --- | --- | ---: | ---: | --- | --- |
| Panels | Off, on, on, off | 53.86 | 54.07 | 23.0 / 22.4 | 241 / 231 |
| Mixed | Off, on, on, off | 54.08 | 54.31 | 23.0 / 22.6 | 231 / 244 |
| Refined | Off, on, on, off | 56.53 | 54.02 | 21.9 / 22.7 | 120 / 246 |
| Refined, reverse order | On, off, off, on | 59.90 | 59.95 | 17.5 / 17.5 | 2 / 5 |

The first refined comparison favoured the original setting. Its own two street runs differed by 4.7 FPS (54.97 and 59.67). Reversing the order put both settings near the 60 Hz ceiling. The original had slightly fewer long intervals in both trials. The extra instance checks and draws may offset the saved triangles on this machine. These measurements leave open a slowdown under load. They do not demonstrate a reliable speedup or sustained 60 FPS.

## Visual checks

The [scenery route](../tools/profile/scenery.json) takes four consecutive 1920 × 1080 frames at each of 18 poses. It covers 1.75 m, 34 cm, 7 cm and 8 mm, including a pass at 9× for each height. It also checks the cab at arm’s length, the shop windows, the street at night and a walk along the curb. Every comparison checks the camera and simulation controls at the same game step and compares both the game canvas and the composed browser image. A pixel counts once if any channel changes. The “over 8” column counts pixels where the largest absolute channel difference exceeds 8 out of 255. A single bright glint can have a large difference even when it covers very little area.

| Compared with the approved build, 72 frames each | Exact on both | Changed canvas pixels, total | Over 8, total | Most changed in one frame | Most over 8 in one frame | Peak channel difference |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Loading only | 1 | 308 | 0 | 85 | 0 | 8 |
| Original scenery repeated after loading change | 72 | 0 | 0 | 0 | 0 | 0 |
| Panels | 32 | 71,953 | 2,330 | 4,085 | 182 | 151 |
| Mixed | 14 | 164,293 | 10,370 | 7,603 | 519 | 182 |
| Refined | 26 | 124,320 | 5,062 | 5,514 | 282 | 151 |

The first loader comparison matched the canvas in 59 of 72 frames. Repeating the control with the panel code present and `--full-scenery` matched both images throughout, suggesting some capture variation. The [CSV](webgpu-scenery-frames.csv) also records each incremental comparison. Relative to the first mixed trial, the refinement removed 51% of the changes over 8 at a cost of roughly 6,000 triangles per normal-height street frame.

The refined build changed at most 0.266% of a 1080p canvas in a single frame. The composed image had at most 5,495 changed pixels and 279 over 8. The largest individual difference came from a cab highlight at night. All 16 zoomed frames and all eight close cab views at 7 cm and 8 mm matched both images exactly. At 34 cm, two of the four sidewall views matched exactly and the worst had 17 canvas pixels over 8.

| Four street frames per height, original vs refined | Most changed on canvas | Most over 8 | Peak |
| --- | ---: | ---: | ---: |
| 1.75 m | 3,027 | 227 | 135 |
| 34 cm | 5,344 | 264 | 97 |
| 7 cm | 5,234 | 54 | 24 |
| 8 mm | 4,680 | 31 | 12 |

**Original, refined and amplified difference** from left to right. Each crop shows 408 × 202 source pixels at the same coordinates. Rows show the wet street at night, the 34 cm and 8 mm street views, the east shop window and a walk beside the cab. The first and last rows target the brightest difference, the middle rows target dense changes. The heat map scales the largest absolute channel change by 12, 8 and 2 for red, green and blue.

![Parked cars and glass at five camera positions, before and after, with amplified differences](image/scenery.png)

A blinded review of randomized pairs from 16 final poses found no consistent preference or new flicker in the short sequences. Earlier reviews noted a line in the yellow fender reflection and a changing thin orange sliver at zoom in both alternatives. The four-frame samples cannot rule out shimmer or a visible switch on a longer approach. That is the main reason to walk past the cab and the shop windows with **K** before merging.

### Other views at 1280 × 720

The camera controls come from the accepted character build. The ground and replay references come from that experiment before its final silver reflection guard and code cleanup. They provide an extra check for drift. The 1080p comparisons above use the exact branch point.

| Original vs refined | Exact on both | Exact on canvas | Most changed on canvas | Most over 8 | Peak |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ground | 36/54 | 54/54 | 0 | 0 | 0 |
| Replay | 30/54 | 30/54 | 8,889 | 658 | 160 |
| Cameras with depth prepass | 32/60 | 32/60 | 4,865 | 354 | 151 |
| Cameras with direct draws | 32/60 | 32/60 | 4,865 | 354 | 151 |

At the two smallest sizes, the [ground suite](../tools/profile/ground.json) covers pavement, road, paint, wood, a threshold and zoomed textures. The only ground differences on the browser screen were at most five pixels per frame by one level. The [replay](../tools/profile/replay.json) differences were confined to street and walking shots. The largest changed area was 0.965% of the canvas on the return to the street. Comparing direct draws with the depth prepass within each build matched 43 of 60 canvases in each case, with at most eight differing pixels and a peak of 45 in both.

## Verification and decision

- All 196 automated tests passed. The browser checks passed for 92 hiding spots and eight figure poses. The movement, size, zoom, resize and independent K/L toggle checks ran for 250 frames with no browser errors or WebGL requests.
- The [startup checks](../tools/profile/check-startup.mjs) passed, including missing or lost devices, hidden pages, cancellation, slow compiles, delayed lighting and the simulated Windows prompt. Native Chrome yielded tasks 364 times across 364 drains. Simulated Windows used zero task yields across 361 drains. Both had 41 asynchronous pipeline requests, at most one outstanding compile and one queued submission at a time. Windows hardware remains untested.
- Both release build commands produced the same 3,877,464-byte HTML file, 1,432 bytes larger than the approved build. For startup, use `node tools/profile/run.mjs --frames 20` and repeat with `--no-cpu`. For the image and performance runs see [Compare scenery detail](../tools/profile/live-gpu.md#compare-scenery-detail). Local captures are under `.local/scn/`, including `base-scene`, `fast-scene`, `panels-scene`, `split-scene`, `final-scene` and `final-{ground,replay,cam}`. The two CSV files retain the measurements independently of those local files.

**Recommendation.** Keep the loading change. Leave scenery for playtesting. Before adopting the extra draw complexity for performance, repeat the same walk on a slower GPU, especially near shop glass. A useful next experiment would be to skip uploading unchanged near and far draw records while standing still.
