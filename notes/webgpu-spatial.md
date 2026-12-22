# Spatial simulation and storefront reflections · 21 December 2026

**Approved in playtesting and merged into `codex/webgpu` and `main`.** The trial started at the approved #8 visibility change (`67f4012`). The simulation (`dc2ae4d`) and restored storefront reflections (`3a3de24`) were tested together on `codex/spatial-simulation`. Both #5 image experiments remain on hold.

**The simulation costs less CPU time. The street still falls short of a steady 60 FPS.** The three measured systems took 2.25 → 1.46 ms per frame, with all 323 game canvases matching #8 before changing the windows. Restoring the previous storefront resolution roughly doubled the number of reflection pixels. With that change, the repeated street route averaged 57.29 FPS versus 57.62 for #8 and had more intervals above 20 ms. The close-glass route averaged 59.6–60.0 FPS per leg. The simulation is in its own commit (`dc2ae4d`) so the two changes can be evaluated independently.

### What to try

Walk past both rows of shop windows. Look at the reflected tree branches, cars and signs as you approach, turn, stop and zoom. The default uses the restored 716 × 416 storefront textures. Reload with [compact windows](../index.html?compactWindows) to compare the old 512 × 288 setting while keeping all the simulation changes. Pressing **G** controls reflection reuse, a different comparison.

Also try opening a door or drawer, calling a lift, turning away and back, using the piano keys and shrinking to read the nearby prints. There is no new simulation quality setting. The same animations, target tests, clock and print-resolution policy apply at all sizes.

## Simulation

Three systems used to scan their full collections even if the player had barely moved. The [neighborhood cache](../src/nearby.js) builds a list of things that could come into range within one metre of the current eye position. It rebuilds after one metre of cumulative displacement from that fixed point, including vertical motion. The actual tests still run at the current position every frame in registration order. A teleport immediately creates a new list. Each system has its own list.

1. **[Mechanisms](../src/render.js)**. The game has 5,579 mechanisms. About 1,680 were within the padded radius on the opening street view. The list only uses their fixed installation points and radii. The room, train, hand and sleep checks run in their original order. Eligible pose callbacks still run even when another mechanism has just woken them. Each driven slot has a single owner. Repeating an identical transform can skip its matrix writes and bounds expansion. A hidden batch stops recording dirty indices when the [uploader](../src/gpu/scene.js) will refresh the whole batch anyway. Later changes still advance its version.
2. **[Prints](../src/prints.js)**. The game tracks 1,924 sheets. The list covers the eye and a second, independent point under the magnifier. Changing that point, entering zoom or leaving it can change the list even with the player stationary. All copies of a shared print stay together. Full-size prints remain eligible for demotion after walking away or teleporting. The original reading distances, hysteresis and one-change-per-frame priority remain intact.
3. **[Interaction targets](../src/reach.js)**. Of 3,659 targets, 2,486 are mounted fixtures and keys. Separate near and far lists use the nearest point on each face and the maximum possible reach. [Doors and drawers](../src/works.js) invalidate both lists when their hit boxes move. Animals, lift controls and other freely moving targets remain live. [Picking](../src/touch.js) still checks actual arm length, availability, floors, obstructions, aim assistance and ties in order.

### Cost by change

The [simulation CSV](webgpu-spatial-cpu.csv) covers 1,000 frames per build. Each step is cumulative. Times are arithmetic means in milliseconds per frame, including any texture generation inside the print step. Columns are measured in the same instrumented run.

| Build | Mechanisms | Prints | Picking | Sum | Matrix writes / frame | Mean queued slots | Mean upload bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| #8 | 0.942 | 0.711 | 0.600 | 2.253 | 5,231 | 154,776 | 544,990 |
| Mechanisms | 0.748 | 0.738 | 0.569 | 2.055 | 3,718 | 1,886 | 443,198 |
| + Prints | 0.748 | 0.494 | 0.624 | 1.865 | 3,718 | 1,886 | 443,198 |
| + Picking | 0.736 | 0.515 | 0.212 | 1.463 | 3,718 | 1,886 | 443,198 |

The three tasks together cost 35% less in this diagnostic. Matrix writes fell 29% and mean upload bytes fell 19%. At the busiest point the combined pending list shrank from 428,347 to 3,045 entries. The longest individual batch shrank from 40,800 to 292. These are logical counts of pending indices and submitted bytes. Heap usage also depends on array capacities, the added cached matrices and browser allocation behavior.

### Behavioral checks

- The 1,000 frames per step matched the controls, selected print names and all 1,333 interaction query results. Only two queries hit anything on the ordinary route, so I also aimed directly at all 3,659 targets.
- In the built world, each target was probed at all four player heights with both near and far tests. All **29,272** selections or misses agreed with the original full scan, including overlapping and obstructed objects. The probe varied viewing direction, distance and aim offset. It did not activate every object.
- In a separate 20-view replay, the original and final builds matched all 360 snapshots of player controls, full-size print IDs and the bytes of 54,739 driven instance matrices per frame. The route covered street movement, ground, mail, interiors, the lamp, print zoom, a full turn and returns. Matrix comparison used hashes of the actual float32 arrays.
- [Regression tests](../tests/spatial-simulation.mjs) cover list boundaries, registration order, newly registered items, changing floors, a moving control, long faces, changing focus and shared prints. The [GPU upload test](../tests/gpu-scene-extra.mjs) also covers a hidden batch returning with a later change omitted from a saturated slot list.

## Window reflections

Commit `b331285` reduced each storefront target from 716 × 416 to 512 × 288. The new [shared dimensions](../src/mirrors.js) restore 297,856 pixels per storefront, up from 147,456. The [renderer](../src/gpu/renderer.js) and the crop projection use the same dimensions and the original 17-pixel edge padding. The wet road, indoor mirrors, anisotropy settings, material shaders and eye shading resolution are unchanged. The restored grid is still below the resolution of a 1080p display.

Simply increasing the resolution brought a surprise. On the walk the west window stopped borrowing the preceding frame entirely, falling from 61 reuses to zero. The [parallax test](../src/gpu/temporal.js) was measuring motion in reflection pixels. The same camera movement crossed the threshold on the larger grid. Expressing the window limit as the same fraction of the projected view (4.5 / 512) preserves the original tolerance at either resolution. Nearby, zoomed and fast-turn views retain the existing safeguards. [Tests](../tests/gpu-reflection-math.mjs) cover motion on both sides of the cutoff.

### Reflection comparisons

Each panel uses native-size game canvas crops. In the [first comparison](image/spatial-glass.png), the left column shows #9 with compact windows and the right shows the restored windows. The clearest increase in reflected detail is visible along the tree silhouette, car windows and lettering across the street. The glass texture and items inside the shop remain drawn at eye resolution.

![Compact and restored storefronts in daylight, at night and across the street](image/spatial-glass.png)

I also isolated the west window during a faster 20-frame dusk walk. The first resolution trial rendered every west frame fresh. The final version borrowed frames 8, 10, 12, 14, 16, 18 and 20, matching the schedule at 512 × 288. Against the higher-resolution trial the other 13 canvases and screenshots were identical. The seven borrowed frames changed 559,323 canvas pixels in total, 111,755 of them by over eight levels. The corresponding screenshot counts were 556,168 and 109,609. The tested frames show some softening in moving reflected lettering relative to fresh rendering. I did not see missing areas in those crops.

The [walking comparison](image/spatial-walk.png) shows **compact**, **restored with reuse** and **restored with fresh west glass** from left to right. Rows show frames 8, 14 and 18. Each row centers on a region with a large difference between fresh and reused glass. Look at the yellow sign reflected over the scales.

![Three versions of the moving reflection at the same camera poses](image/spatial-walk.png)

## Visual checks at all four sizes

The [per-frame CSV](webgpu-spatial-frames.csv) records the game canvas (RGBA) and browser screenshot (RGB) independently. A changed pixel counts once. The threshold column requires a difference greater than eight in at least one channel. Counts below use the playable prepass. The diagnostic direct frames and the separate 20-frame walking stress test are excluded from this table.

| Height | Exact canvases, #8 → simulation | Exact screenshots, #8 → simulation | Exact canvases, #8 → final | Canvas pixels over 8, #8 → final | Screenshot pixels over 8, #8 → final |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1.75 m | 133 / 133 | 116 / 133 | 9 / 133 | 5,615,254 | 5,032,931 |
| 34 cm | 36 / 36 | 22 / 36 | 22 / 36 | 77,947 | 71,150 |
| 7 cm | 28 / 28 | 14 / 28 | 19 / 28 | 63,890 | 58,578 |
| 8 mm | 72 / 72 | 64 / 72 | 60 / 72 | 89,428 | 77,441 |
| All | 269 / 269 | 216 / 269 | 110 / 269 | 5,846,519 | 5,240,100 |

Each simulation step also matched all 54 direct canvases. Across both modes the simulation-only version matched #8 in all 323 game canvases, all camera draw counts, instance counts and triangle counts. Browser screenshots showed small variation even on repeated runs of the unchanged build.

| Comparison across both modes | Exact canvases / 323 | Exact screenshots / 323 | Screenshot pixels changed | Screenshot pixels over 8 |
| --- | ---: | ---: | ---: | ---: |
| #8 repeated | 323 | 240 | 1,532 | 12 |
| Mechanisms vs #8 | 323 | 278 | 130 | 12 |
| Prints vs mechanisms | 323 | 261 | 1,513 | 24 |
| Picking vs prints | 323 | 287 | 172 | 36 |
| All simulation changes vs #8 | 323 | 234 | 1,569 | 24 |
| Window resolution vs simulation | 139 | 133 | 50,319,872 | 5,422,811 |
| Final vs #8 | 139 | 111 | 50,318,570 | 5,422,811 |

Increasing the reflection grid accounts for the substantial final image changes. The main eye's draw counts, triangle counts and instance counts stayed unchanged on this matrix. The shorter camera replays did not trigger the walking cutoff difference, which is why I added the separate 20-frame test. The full 54-frame ground suite and nine lighting canvases matched #8 even after restoring the windows. The [workbench strips](../tools/profile/workbench.mjs) measured 88.41 lit, 38.20 shaded and 50.21 contrast after every change.

The [simulation-only crops](image/spatial-simulation.png) compare #8 on the left and #9 on the right with the same compact windows. The rows show the full-size street, a 34 cm portrait, the sign in the 7 cm portrait view, 8 mm pavement at 9×, a notice upstairs and the lamp shadow.

![Matching simulation crops at every player size with prints and shadows](image/spatial-simulation.png)

## Frame pacing and GPU work

[Complete timing data](webgpu-spatial-timing.csv) include the raw summary for each view and build. Unmetered rows measure pacing. Separate metered rows measure GPU intervals. The following table uses 180 frames per view at 1920 × 1080. The CPU column gives median synchronous submission time during the first street turn. GPU coverage is the mean union of timestamped pass intervals. CPU and GPU times can overlap.

| Build in run order | Street FPS | Walk FPS | Return FPS | Street CPU, ms | Walk GPU coverage, ms | West frames reused on walk |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| #8 | 58.84 | 59.66 | 59.01 | 11.9 | 11.41 | 61 |
| Mechanisms | 58.81 | 59.35 | 58.70 | 11.6 | 12.54 | 61 |
| + Prints | 58.55 | 59.34 | 58.37 | 11.3 | 11.06 | 61 |
| + Picking | 58.70 | 59.01 | 58.39 | 11.0 | 11.27 | 61 |
| + Larger windows | 58.43 | 56.16 | 58.05 | 11.0 | 11.94 | 0 |
| Repeat of #8 | 57.29 | 58.62 | 57.77 | 11.9 | — | 61 |
| + Normalized window cutoff | 57.36 | 57.58 | 57.43 | 11.4 | 11.77 | 61 |

The simulation work reduced CPU submission time, but did not increase the average street frame rate. The larger windows raised tracked peak GPU allocations on this route from 534.59 to 538.13 MiB. On the walk, mean west GPU pass duration was 1.57 ms before restoring the windows, 2.58 ms immediately after and 1.83 ms after correcting the cutoff. The east window reused 72 frames throughout. The first run with the final build had 47 gaps over 20 ms across the three views versus 34 in the preceding #8 control. The first street turn still had a roughly 52 ms hitch in both builds.

The separate whole-game CPU profile across 630 frames per build also showed lower movement cost. Movement, including picking, averaged 0.449 → 0.251 ms and its p95 fell from 0.70 to 0.40 ms. The draw callback, which includes animation, reading prints and submitting all cameras, rose from 7.76 to 8.28 ms on average. Its p95 went from 12.60 to 13.50 ms. Those two profiles were taken at opposite ends of the session, so they include changes in machine load.

### Near shop windows

Each leg used 100 frames. No window reuse occurred on these legs. The cost of the west pass on the first close pan increased from 2.44 to 2.81 ms when comparing the simulation build with the final version. That still fit the display budget on most frames on this machine.

| View | #8 FPS | Simulation FPS | Larger windows FPS | Final FPS | Final p95 gap, ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Close pan | 59.49 | 59.65 | 59.33 | 59.58 | 16.8 |
| Stationary | 59.98 | 59.97 | 60.00 | 60.00 | 17.6 |
| Approach | 60.00 | 60.00 | 60.00 | 59.98 | 17.5 |
| Repeat pan | 59.40 | 60.01 | 59.98 | 60.00 | 17.6 |

The first pan still saw one gap above 34 ms. The following three views had no gaps above 20 ms. The higher-resolution setting may cost more on slower GPUs.

### Repeated street tests

The unchanged build slowed during this session. I bracketed two final runs with fresh #8 controls and ran compact windows between the two final runs. The route combined the street turn, walk and return. Each main comparison used 1,080 frames per setting with 1,074 measured intervals. The compact comparison used 540 frames.

| Setting | FPS | Median submission, ms | p95 gap, ms | Gaps over 20 ms | Gaps over 34 ms | Mean time including drain, ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| #8 (`repeat`, `reset`) | 57.62 | 11.7 | 20.8 | 71 | 4 | 17.55 |
| Final (`final`, `second`) | 57.29 | 11.1 | 21.2 | 101 | 3 | 17.63 |
| Final with compact windows (`compact`) | 57.67 | 10.7 | 21.2 | 46 | 1 | 17.53 |

The final pacing difference is small in absolute time, but the count above 20 ms went up. The compact run also had 46 such gaps in half as many frames. The measurements do not isolate how much of the change is due to window cost versus run-to-run variation. I recommend testing the denser setting first, then comparing compact windows on the same machine if movement feels uneven. A lower cost for one part of the simulation does not guarantee a higher frame rate when rendering dominates.

## Measurement and reproduction

Chrome 159.0.8154.113, Metal WebGPU on an Apple M2 Max, headless. The approved adaptive rendering settings were on, output quality 1. No visual readbacks or diagnostic timing hooks ran during frame-pacing measurements. All timestamp profiles reported OK with no omitted or invalid timestamps. Rounded zeros are in the CSV. GPU allocations are tracked buffers and textures, excluding driver and browser overhead. Timings on physical Windows hardware, Firefox and integrated PC graphics remain unverified.

- Start with the [profiler commands](../tools/profile/live-gpu.md#compare-storefront-resolution). Use 16.666667 ms simulation steps for the live runs. Each comparison used a fresh page. The `compact` run passed `--compact-windows` to the final version. The equivalent simulation-only commit is `dc2ae4d`.
- The instrumented CPU replay at 1600 × 900 timed `windClocks`, `readNearby` and `pick` with the real clock around each call in disposable profiling builds. It counted instance matrix version increments and the number of dirty slots after rendering. The ten views in order were street, threshold, mail, flat-night, walk, brass-bell-task-lamp, near-pan, approach-mail, mail-hall and mail-zoom. Each got 100 frames. Instrumentation, texture changes and compilation can affect these times. They are useful for comparing those functions and do not predict FPS directly.
- The separate full CPU profiler used `node tools/profile/run.mjs --frames 90 --views .local/sim/cpu.json` at 1280 × 720. The file contains the first seven poses above. Its camera pans do not simulate walking. The live WebGPU timing route does.
- For visual replays, run `--capture-only` using `--modes prepass --size 1920x1080` for four frames per view of the combined figure-detail, shop-glass-detail, print-walk, reflections and reflections-west JSON suites in that order. At 1280 × 720 use six frames of replay in direct and prepass modes, six of ground in prepass, then three of lighting in prepass at 50 ms per step. The moving comparison uses `--views walk --frames 20` at 1920 × 1080. The short walk turns faster than the timing run.
- The [frame data](webgpu-spatial-frames.csv) identify the unchanged repeat as `control`, incremental changes as `motion`, `paper`, `aim`, `windows` and `reuse`, and the comparisons against #8 as `simulation` and `final`. The `stride` rows compare the short walk against the larger windows without the cutoff correction (`reuse`) and against compact windows (`restored`). The archived summaries are in this report and its CSV files. Raw captures and disposable builds remain local under `.local/sim/`.
- Both production build commands produced the same 3,882,132-byte HTML, up 892 bytes from #8. All 216 automated tests passed. The [startup checks](../tools/profile/check-startup.mjs) passed, including simulated Windows safeguards, cancellation and device loss. The built game passed 92 hiding-spot checks, collision, routes, figure poses, movement, zoom, resizing and the existing comparison keys without a WebGL request.
