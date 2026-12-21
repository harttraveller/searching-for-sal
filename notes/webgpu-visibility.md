# GPU visibility and deferred material evaluation · 21 December 2026

**Playtest on `codex/gpu-visibility`.** This is the first pass on #8. It starts at the approved #7 merge on `codex/webgpu` (`19900be`). Both #5 experiments are still on hold.

**The street turns improved slightly. Walking was mixed.** Across the two orders of the same-page comparison, the route averaged 53.94 → 54.58 FPS. The main camera spent 0.34 ms less on visibility in the back-to-back GPU profiles. The color pass still took over 9 ms. This change alone does not sustain 60 FPS on the street.

Press **O** to compare the new and original behavior. Turn past the windows, approach the grates, shrink and zoom into the pavement, enter the mail tubes and check the workbench. **I**, **J**, **K** and **L** still control shading resolution, lighting updates, scenery and figures independently.

## How it works

WebGPU already computes per-instance visibility from the current camera's depth pyramid, writes indirect draw counts and uses early depth tests to suppress expensive shading. This trial improves scheduling and delays a subset of material work. The final color pass still uses the original material shaders. There is no extra full-screen material buffer, frame of latency or readback during play.

1. **Pack independent draws.** [Camera scheduling](../src/gpu/view.js) separates the depth blockers from the later draws. Previously both stages dispatched the entire list and returned early for every command in the wrong phase. Now a [visibility workgroup](../src/gpu/visibility.js) handles up to 64 small commands, one per lane, when each has at most four instances. A retired draw is cleared before any cached depth bundle can execute it. Larger draws keep their stable ordering. The first street turn went from an estimated 9,210 whole-list groups per frame to 1,506 groups. Packing alone barely changed the time spent on visibility.
2. **Defer road and floor finishes.** The [coverage test](../src/gpu/finishes.js) accepts explicitly opaque ground, asphalt and slabs. It excludes ink, one-sided faces, passage materials and other finishes. The [depth shader](../src/gpu/surface.js) still checks the surveyed openings at grates, hatches and mail slots. For eligible draws it can then return immediately. Surface textures, grain and relief wait until color rendering. The average eligible count during the first street turn was 17.5 draws per frame. This counter describes command eligibility. Pixel coverage varies with the camera.
3. **Split long scans.** A single 64-lane group used to scan an entire large batch serially in runs of 64. The first trial divided opaque eye batches into consecutive ranges of 1,024 instances. Every range has its own stable indirect command. The order table, original instance numbers, wind, depth offsets and wood grain seeds stay intact. Mirrors share appearance data, so they keep the original ranges. Existing scenery detail splits and transparent ordering are unchanged.
4. **Preserve batch boundaries and reduce overhead.** In the first split trial, extra commands could count toward the 32-member bundle limit, potentially reordering later meshes in interleaved rooms. The final trial excludes those extra commands from the limit. It uses 2,048 instances per range and builds queues in the existing per-camera upload loop. The [tests](../tests/gpu-view-records.mjs) include interleaved rooms, a short last group, both indirect addressing modes, a shrinking batch, reactivation, changes of texture coverage and the original setting.

## Profiling method

Apple M2 Max, Chrome 159.0.8154.113, Metal WebGPU, headless, 1920 × 1080 output at quality 1. The approved adaptive shading policy was enabled. The simulation advanced by 16.666667 ms per frame. I used separate frame-pacing and GPU timestamp runs. Each stage used a frozen copy of the source. See the [replay commands](../tools/profile/live-gpu.md#compare-visibility-and-deferred-material-evaluation) and [timing CSV](webgpu-visibility-timing.csv).

The three-view street, walk and street-return runs used 180 frames per view. The movement route used 180 frames for each of five views and the shop glass route used 100 frames for each of four. GPU coverage is the union of timestamp intervals. The visibility measurement combines the main camera's visibility passes. Individual GPU intervals can overlap and short timestamps can round to zero. The counts of rounded, invalid and omitted timestamps are included with each metered row.

### First street turn

| Cumulative build | FPS | p95 gap, ms | Mean visibility, ms | Mean depth, ms | Mean eye color, ms | Mean GPU coverage, ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Approved #7 | 59.38 | 17.6 | 0.471 | 0.427 | 7.58 | 10.14 |
| Packed commands | 58.04 | 19.8 | 0.473 | 0.420 | 7.63 | 10.21 |
| Deferred finishes | 59.30 | 17.6 | 0.470 | 0.381 | 7.62 | 10.13 |
| 1,024-instance ranges | 54.03 | 22.7 | 0.140 | 0.429 | 9.14 | 12.57 |
| Repeated #7 control | 53.61 | 22.5 | 0.543 | 0.477 | 9.06 | 12.79 |
| 2,048-instance ranges, original bundle boundaries | 54.54 | 22.8 | 0.202 | 0.441 | 9.17 | 12.63 |

The first and repeated controls used the same source. The first street result changed by almost 6 FPS with no code change. The reason for this variation was not isolated. Comparing the initial 59.38 directly with the final 54.54 would substantially overstate the cost of the new code. The repeat and the final version ran back to back.

### Fresh pages in the same testing period

| View | FPS, #7 → #8 | Gaps over 20 ms | CPU submission median, ms | Time per frame including drain, ms | Mean GPU coverage, ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Street | 53.61 → 54.54 | 39 → 41 | 11.1 → 11.1 | 18.94 → 18.52 | 12.79 → 12.63 |
| Walk | 53.09 → 54.35 | 52 → 41 | 9.7 → 9.6 | 19.13 → 18.70 | 13.46 → 13.09 |
| Street again | 53.00 → 54.67 | 51 → 35 | 10.8 → 11.2 | 19.14 → 18.56 | 12.45 → 12.49 |

Main camera visibility on the first turn fell by 63%. The depth pass was about 8% faster and the color pass about 1% slower than the repeated control. The savings are small in the context of the whole frame. Packing reduced the dispatch count most. Dividing long batches had the larger effect on GPU time.

### On the same loaded page

I ran a warm-up lap followed by original, experimental, experimental, original, then repeated from a fresh page with the four settings reversed. Each lap used 180 frames each of street, street return and walk. I checked the replay controls at intervals, the per-frame shading grid and whether a sun update was in progress. Each setting got 2,160 measured frames across the two orders. Toggling in the same renderer keeps allocated command slots and previously created bundles. Inactive ranges draw zero instances. The fresh pages above also test the approved implementation without those slots.

The 1,024-instance split averaged 55.65 → 55.61 FPS. Gaps over 20 ms rose from 335 to 338. One order improved and the other regressed. That variant is excluded from the playable build.

The final 2,048-instance version improved the pooled result in both orders (53.49 → 54.22 and 54.40 → 54.94 FPS). Each view contributed 720 frames per setting.

| Paired route | FPS, original → final | p95 gap, ms | Gaps over 20 ms | Mean time including drain, ms |
| --- | ---: | ---: | ---: | ---: |
| Street | 53.01 → 54.48 | 23.7 → 22.9 | 190 → 158 | 19.15 → 18.65 |
| Walk | 53.57 → 53.09 | 23.3 → 23.9 | 191 → 214 | 18.97 → 19.12 |
| Street again | 55.29 → 56.26 | 22.2 → 21.6 | 116 → 94 | 18.37 → 18.04 |
| All | 53.94 → 54.58 | 23.0 → 23.1 | 497 → 466 | 18.83 → 18.60 |

Median CPU submission held at 10.5 ms. Two gaps exceeded 34 ms with the original setting and none did with the final setting. The pooled p95 was essentially unchanged. There is no consistent win while walking. The metered street sequence peaked at 534.52 → 534.59 MiB of tracked GPU buffers and textures. This excludes driver and browser allocations.

### Other routes

The [movement](../tools/profile/movement.json) and [shop glass](../tools/profile/shop-glass.json) routes used fresh pages. These comparisons span the change in baseline performance described above, so the faster early street measurements are included for context.

| View | FPS, initial #7 → final #8 | Final p95 gap, ms |
| --- | ---: | ---: |
| First street pan | 59.45 → 54.34 | 22.3 |
| Enter shop at 34 cm | 59.67 → 59.66 | 17.0 |
| Ground at 8 mm | 60.05 → 60.00 | 16.9 |
| 360° turn at dusk | 58.68 → 57.43 | 22.4 |
| Return to street | 60.00 → 56.48 | 22.4 |
| Pan close to glass | 59.55 → 59.38 | 17.3 |
| Hold by glass | 60.01 → 60.01 | 17.2 |
| Approach glass | 60.00 → 59.98 | 17.5 |
| Repeat close pan | 59.97 → 59.99 | 17.5 |

### Reading the data

In the CSV, `base` and `repeat` are independent runs of #7. The four cumulative changes are `pack`, `defer`, `ranges` and `ordered`. A suffix of `-m` denotes GPU timestamps. The `switch` and `reverse` runs include individual laps and a pooled row for each setting. The `both` rows combine the two orders. FPS uses the mean interval between consecutive frame starts within each leg. Time including drain also includes waiting for the GPU to finish at the end of each leg.

## Visual checks

**All three smaller sizes matched the approved game canvas exactly.** At full size, 65 pixels changed across 157 frames. The largest channel difference was 4 on a 0–255 scale. I saw no loss of detail in the side-by-side crops. These checks cover the replayed scenes on one Mac. They cannot rule out a brief artifact elsewhere.

The [frame comparisons](webgpu-visibility-frames.csv) separate the game's RGBA canvas from the browser's displayed RGB screenshot. A changed pixel counts once if any channel differs. `over8` counts pixels with at least one channel differing by more than eight levels. The following table compares the final build with #7 in the normal `prepass` mode.

| Height | Exact canvas frames | Changed canvas pixels | Peak channel difference | Exact screenshots | Screenshot pixels over 8 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1.75 m | 140 / 157 | 65 | 4 | 108 / 157 | 0 |
| 34 cm | 48 / 48 | 0 | 0 | 30 / 48 | 0 |
| 7 cm | 36 / 36 | 0 | 0 | 24 / 36 | 8 |
| 8 mm | 151 / 151 | 0 | 0 | 139 / 151 | 0 |
| All | 375 / 392 | 65 | 4 | 301 / 392 | 8 |

Of 545,587,200 canvas pixels, 37 changes occurred in `glass-stop` and one in `reflections`, all by a single level. The remaining 27 occurred in `west-edge`. Repeating #7 itself changed 19 window pixels by one level in a different view, `west-inside`. That variation does not fully explain the difference at the window edge. The eight larger screenshot differences at 7 cm also occurred when repeating #7. The repeated and final figure captures had identical screenshot hashes.

All 54 ground, 55 mail, 52 figure and nine lighting canvases matched #7. The [workbench check](../tools/profile/workbench.mjs) measured 88.41 on the lit wood and 38.20 under the lamp arm, with 50.21 contrast on #7 and every build of #8. Starting with `--original-visibility` matched all 52 original figure canvases and restored the original draw counts.

### Changes at each step

Each row compares with the preceding build except the last, which spans all four changes. Every pair had matching simulation controls, shading resolution, camera IDs, instance counts and triangle counts. Splitting ranges increased the total normal-mode draw count by 3.46% in the first trial and by 1.57% in the final version.

| Change | Exact canvases out of 392 | Changed canvas pixels | Peak | Draw calls across views | Exact diagnostic canvases out of 114 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pack | 379 | 38 | 1 | 439,063 | 91 |
| Defer finishes | 392 | 0 | 0 | 439,063 | 114 |
| Split at 1,024 | 386 | 11 | 1 | 454,251 | 113 |
| Preserve boundaries and split at 2,048 | 382 | 38 | 4 | 445,949 | 113 |
| Final vs #7 | 375 | 65 | 4 | 445,949 | 91 |

The diagnostic `direct` mode bypasses these optimizations. Comparing the final version to #7 there changed 573 canvas pixels, including two over eight levels. The unchanged #7 repeat reproduced them. All 114 final diagnostic canvases and screenshots matched that repeat exactly. The CSV includes 304 unchanged control pairs, 506 per step, 506 final comparisons and 52 with the new setting disabled.

### Reproduction

Use the [capture commands](../tools/profile/live-gpu.md#compare-visibility-and-deferred-material-evaluation) with `--capture-only`. Capture all views in each file at 16.666667 ms per step except for lighting, which uses 50 ms. The number in parentheses is the frame count **per view**.

- 1920 × 1080, prepass only — `figure-detail.json` (4), `shop-glass-detail.json` (4), `shading.json` (12).
- 1280 × 720, prepass only — `ground.json` (6), `mail.json` (5), `lighting.json` (3).
- 1280 × 720, direct and prepass — `replay.json` (6), `cameras.json` (4).

Both build commands produced identical 3,881,240-byte HTML files, up 1,216 bytes from #7. All 210 automated tests passed. The [startup suite](../tools/profile/check-startup.mjs) passed, including cancellation, device loss, slow compilation, limited hardware and simulated Windows pacing. In Chrome the built game passed the 92 hiding spot checks, movement, resizing, shrinking, zoom and the five comparison keys without requesting WebGL. Physical Windows hardware and Firefox remain untested for this pass.

### Playtest comparison

The left column shows #7 and the right shows #8. Each crop uses the original canvas pixels. From top to bottom the rows show the street, 34 cm portrait at 9×, 7 cm pavement, 8 mm pavement and wood at 9×, mail entry, lamp shadow, shop glass and the window edge with the largest normal-mode difference.

![Side-by-side game captures at four sizes including pavement, wood, shadows and shop glass](image/visibility-comparison.png)

**Recommendation.** Keep this trial separate for playtesting, especially while walking past the shop windows. The best remaining target is the main color pass. A follow-up could measure how much opaque geometry actually contributes a visible sample before attempting a larger deferred renderer. Any extra depth or ID pass would have to earn back its own cost and preserve glass order, animated surfaces and texture filtering.
