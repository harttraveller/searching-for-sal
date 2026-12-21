# Moving street reflections · 20 December 2026

**Experiment 1 is awaiting playtesting.** The reference is the `codex/webgpu` checkpoint `6d74edf`. The experiment lives on `codex/temporal-reflections`. The WebGL release is unchanged. These comparisons use the same native WebGPU sampling on both sides.

**Result so far.** Pooling the two long runs per build, the first street pan improved from 44.4 to 48.8 FPS. Including the return pans narrows the improvement to 44.2 → 46.8 FPS. One return was slower with reuse. The branch saves GPU work, but the gain in smoothness is inconsistent and the 60 FPS target remains unmet.

## Try it

Run `npm run build:webgpu` and open `.local/webgpu.html` in Chrome with a hardware WebGPU adapter. **G** switches between temporal reflections (on at startup) and redrawing the visible reflections on each camera change. A brief message shows the setting. Both modes keep the existing staggered updates while stationary. Use `?fullReflections` for a control session that skips loading the new pipeline and disables the toggle.

1. Walk along the sidewalk. Compare the reflected signs, lampposts and window frames across the street. Strafe with A and D while watching a vertical edge. Try both settings while moving.
2. Look down at the wet road. Inspect small pools of light and moving reflections, especially when stopping or reversing direction.
3. Approach a window, zoom in, turn quickly and return to a slow walk. Watch for a jump when crossing the distance threshold or starting to move again. Fast keyboard turns and still frames alone can hide the difference.

The useful question is whether motion feels smoother without distracting blur, shimmer or reflection lag. Reviewers can veto the change even if aggregate errors are small. No subsequent quality tradeoff is included.

## What changed

The original renderer draws a reflected view of the street separately for each window bank and for wet surfaces. During gentle motion the new [history code](../src/gpu/temporal.js) borrows the preceding frame for glass or pavement on alternating frames. A borrowed image can never supply another borrowed image. The next scheduled draw replaces it, including the first stationary frame after a borrowed update.

The shader transforms the current reflection ray into the previous camera, accounting for viewport cropping, the oblique near plane and reversed depth. Two lookups of the previous depth estimate parallax for a translation. Sampling stays within the old crop. The GPU copies one color level into a scratch texture, writes the estimate into the original texture and regenerates its mip chain. The two windows share scratch storage. This keeps existing material bindings, texture dimensions, eye antialiasing, shadow maps, lighting, geometry and close-up surface detail.

Only the WebGPU prepass path can borrow. Shop glass within 4.25 m, interior mirrors, views through the inside of shop glass and wet surfaces within 65 cm draw normally. Zoom below 55°, a changed projection, a turn of about 1° or more per frame, translation of 8.5 cm or more, excessive projected motion, missed frames, time jumps over 70 ms and plane changes prevent reuse. Resizing, camera cuts, new sun or cube captures, cutaways and mode switches invalidate history.

There are no motion vectors for individual objects. A reflected pedestrian, car, light or leaf can be a frame behind. Areas newly revealed by motion can stretch along the previous crop edge. Interpolation can soften fine reflected edges, and alternating with fully drawn frames can make them shimmer. A small whole-frame average can hide a conspicuous local change.

## Measurements

Chrome 159.0.8154.112 on an Apple M2 Max, Metal, 1280 × 720, DPR 1, quality 1, simulation step 16.666667 ms except for the general replay. The [timing data](webgpu-temporal-timings.csv) includes every measured variant, submission times, queue drain, gaps, reuse counts and available timestamps. The [profiler guide](../tools/profile/live-gpu.md#compare-moving-reflections) gives reproduction commands.

### Unmetered gameplay

Each long run pans along the street, walks at dusk, then returns to the street. Each leg has 180 frames and 179 frame gaps. The initial reference and the repeat bracket the first guarded test. The last pair uses the same branch, first with reuse disabled at load and then enabled. Results vary with run order and load.

| Run | Street FPS | Walk FPS | Return FPS | Street p95 gap | Worst street gap | Street gaps over 16.67 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Checkpoint | 46.5 | 49.1 | 45.1 | 23.2 ms | 30.5 ms | 175 |
| Guarded | 49.5 | 51.2 | 48.0 | 26.3 ms | 29.7 ms | 176 |
| Checkpoint repeated | 42.5 | 47.4 | 43.1 | 29.9 ms | 32.4 ms | 176 |
| Same branch, disabled | 44.4 | 47.8 | 44.0 | 27.6 ms | 30.5 ms | 175 |
| Same branch, enabled | 48.1 | 49.1 | 42.2 | 26.6 ms | 30.0 ms | 175 |

Pooling all frame gaps from the two checkpoint runs and comparing them to the two guarded runs gives 45.5 → 47.8 FPS across all three legs. Street and return p95 together improved from 28.5 to 27.4 ms, but 702 of 716 gaps still exceeded 16.67 ms with reuse. The last back-to-back test had a first-pan gain of 8.3% and a return loss of 4.2%. Its two street legs together averaged 44.2 → 44.9 FPS. The result is sensitive to which section of the route is timed.

The shorter [movement route](../tools/profile/movement.json) gave mixed results over 84 frames per leg.

| Leg | Checkpoint FPS | Guarded FPS | Reused views |
| --- | ---: | ---: | ---: |
| Street | 46.4 | 45.0 | 79 |
| Enter shop | 58.6 | 59.3 | 0 |
| Tiny ground | 60.0 | 60.0 | 0 |
| Full turn at dusk | 54.1 | 50.8 | 0 |
| Return | 45.8 | 47.4 | 79 |

The fast dusk turn still had a 78.8 ms gap. The approach does little for the cost of changing scenes, lighting transitions or fast rotation.

### Profiling each iteration

Separate 90-frame runs used GPU timestamps. Covered time is the union of measured passes. The texture copy is outside those timestamps. No overlapping pass durations are added. The last two columns use the same 56-frame reflection replay against the checkpoint. MAE is mean absolute error in 8-bit RGBA levels. The last column counts pixel occurrences with a change above eight levels in any channel.

| Version | Street FPS | Street worst gap | Median covered GPU | Tracked resources | Canvas MAE | Above 8 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Checkpoint | 47.2 | 28.0 ms | 15.86 ms | 637.0 MiB | 0 | 0 |
| Compile on demand | 47.2 | 229.2 ms | 13.70 ms | 638.9 MiB | 0.01014 | 25,943 |
| Compile at initialization | 53.2 | 29.1 ms | 13.57 ms | 638.9 MiB | 0.01014 | 25,943 |
| Sample history during surface shading | 53.8 | 28.9 ms | 13.57 ms | 640.2 MiB | 0.01173 | 29,360 |
| **Guarded prototype** | **49.3** | **32.7 ms** | **14.29 ms** | **638.9 MiB** | **0.00782** | **17,336** |

The initial shader compilation caused a large first-use hitch. Compiling alongside other shaders removed that spike in the repeat, with all 56 frames identical to the initial method. Sampling history directly required extra depth storage and changed more pixels for little measured gain. The final version keeps the separate reprojection pass and protects nearby storefronts. That safeguard cut the number of pixel changes above eight by 33% compared with the first version. It also gave up 26 west-window reuses in the street benchmark.

The final street pass reused 43 east and 42 wet images in 90 frames. Each reprojection pass cost about 0.13 ms at the median, before mipmaps and copies. The baseline median east and wet color passes were 2.29 and 3.74 ms. Median covered GPU time fell about 10%, but p95 covered time rose from 16.84 to 20.71 ms. Tracked live allocations rose about 1.9 MiB. These estimates exclude driver memory and do not predict displayed frame rate by themselves.

On the last metered street frame, indirect inspection found 2,767,383 eye triangles and 889,180 wet triangles in both builds. Reusing the east view skipped its 1,556,925 triangles on that frame. Across 90 frames the reported mean command count fell from 9,177 to 7,934.

## Visual checks

See [per-frame results](webgpu-temporal-frames.csv) for both the canvas and the composed screen. Comparisons check the saved PNG hashes, resolution, quality, view controls, step and browser. The original control repeated exactly on all 56 reflection frames.

- **Street, wet road and glass.** [Seven scenes](../tools/profile/reflections.json) at eight frames each. All 43 fresh frames matched. Thirteen used a borrowed view, of which 12 changed visible pixels. Mean absolute canvas error was 0.00782 over all 56 frames and 0.03370 on the 13 reuse frames. Peak channel difference reached 105 at night. The largest count above eight was 3,328 pixels (0.36% of the canvas) on the paving approach. The worst full 32 × 32 tile averaged 4.48 levels of absolute luma change near the upper right edge of that view. No claim of pixel identity.
- **General replay.** All 54 [frames](../tools/profile/replay.json) at 50 ms per step matched on both outputs. No reuse occurred in those short clips. This checks the unaffected paths including the mail tubes, close-up detail, zoom and pixel-art mode.
- **Disabled control.** Loading this branch with `?fullReflections` matched the checkpoint exactly on all 56 reflection frames, on both outputs.
- **Opposite sidewalk.** [Four more views](../tools/profile/reflections-west.json) compared this branch with reuse off and on. Of 48 frames, 27 matched. All 20 frames with reuse showed some difference. One fresh frame (close east, step 3) differed by a single level at four pixels. That small discrepancy is unexplained. Mean error was 0.02254 on the canvas and 0.02840 on screen.

**Look first at the record shop and the market next door.** At 4.55 m from the west windows, just beyond the protected distance, the camera can see large reflections while panning. West glass step 8 reached a peak channel change of 127. Step 12 changed 7,482 pixels by more than eight levels on the canvas (0.81%) and 7,231 on screen. A 32 × 32 tile by the market averaged 8.06 levels of absolute luma change on step 6. This is the most useful stress case for deciding whether to keep the tradeoff. Inspect the reflected tree, lights and cars while moving, as well as the return to sharp detail on stopping.

## Playable build

A real-time keyboard route used the normal game loop and 27 segments per build. It included approaching the market, backing away from the glass, strafing across the windows, looking down at wet paving, zooming, turning and walking south. The checkpoint covered 28.3 m over 1,467 recorded frames. The experiment covered 25.3 m over 1,455 frames. Timed inputs produced slightly different paths, so these runs are used for behavior only. Both stayed at 1280 × 720 in WebGPU. No browser errors, GPU errors, fallback or black frames in 15 sampled screenshots per build.

The branch reused 145 east and 168 wet views. Every one followed a real render of that view on the immediately preceding frame. None occurred below 55° field of view. The west windows were protected on this walk. This automated route cannot judge shimmer or guarantee that no transient flash occurred between screenshots.

All 137 automated tests passed. The test build passed the 92 hiding spot checks, routes and eight figure pose checks. Pressing G disabled reuse throughout a 40-frame walk and re-enabled it during movement. Resizing to 987 × 653 and 1920 × 1080 worked. Simulated device loss restored a working WebGL canvas. Testing here used Chrome on one Mac. The gain and visual behavior on other machines and browsers remain open.

## Playtest follow-up · Optical instruments and close glass

The WebGPU canvas covered the WebGL lens composite. The garden sphere also used a custom WebGL material and depended on a cube capture that only ran on the WebGL path. The game now decides which canvas to show before collecting the frame. It temporarily draws through WebGL when using a lens or when the gazing ball is within its 9 m visibility range and in the camera frustum. The WebGPU device stays alive and its reflection history is invalidated until the view returns. The wall painting now wraps over the projecting piers, which previously left brick stripes through the revealed fish even with the lens working.

At Asha’s telescope the Roman shade also crossed the daytime sightline. The fabric and lighting opening now match. The refractor points at the west water tank with a 4.5° field of view. The [reported position](reports/20261219-203240-issue-telescope-view-of-saturn-now-blocked.md) was at 18:12 in the game. Saturn now starts at the almanac sunset of 17:56, 40 minutes earlier, and remains until 06:36. The instrument selects its view on entry.

Checked both playable builds in Chrome at 1280 × 720 with F, a 385-pixel drag to the right at the ball, a pause for focus, and F to step back. The ball reflected the garden on approach. The whole fish appeared after the drag. The original telescope position showed the tank at noon and Saturn at 18:12 with pixel art enabled and at 21:00 with it disabled. The WebGPU canvas resumed on exit from the telescope and back on the street. No browser errors. All 139 automated tests passed.

For a visual check, compared 248,171 interior pixels per image in a 300-pixel-radius circle, excluding the step-back prompt. The sunset and night views matched the WebGL build exactly. The fish differed at one pixel by one channel level. These real-time captures have independent animation and exposure. The daytime tank differed by 1.44 channel levels on average, and a pedestrian crossed the opening garden reflection in one run.

### Movement 30 cm from the shop window

Run `node tools/profile/live-gpu.mjs --modes prepass --views tools/profile/shop-glass.json --frames 90 --step-ms 16.666667`. The [route](../tools/profile/shop-glass.json) includes a close pan, the same location at rest, walking up to the glass and a second pan. GPU counters were collected in separate runs with `--gpu-meter`.

| Chrome on M2 Max | First pan FPS | Still FPS | Approach FPS | Repeat pan FPS | First pan p95 / worst gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| 720p before fixes, metered | 50.8 | 60.0 | 53.9 | 51.2 | 25.6 / 52.1 ms |
| 720p after restoring the optical views, metered | 58.3 | 60.0 | 60.0 | 60.0 | 21.7 / 47.6 ms |
| 720p final, unmetered | 57.5 | 60.0 | 60.1 | 60.0 | 23.2 / 50.4 ms |
| 1080p final, metered | 45.6 | 59.5 | 54.5 | 48.0 | 29.7 / 49.9 ms |

The close-window slowdown remains open. At 1080p, the west window was shaded on all 90 moving frames and on 30 of 90 stationary frames. The 4.25 m quality guard deliberately keeps this view fresh. The west view cost a median 3.80 ms during the first pan. The eye cost 13.24 ms and the union of measured GPU passes took 16.45 ms, up from 13.57 ms at rest. Other overhead and frame scheduling also matter. The optical fixes leave the close-glass algorithm unchanged, so the faster 720p repeats do not establish a performance fix.

### Gazing ball follow-up

Removed the automatic zoom and camera movement when the painting is discovered. The view keeps the original wide framing. In the WebGPU build the discovery still appeared after a one-second pause. All 223,983 sampled interior pixels matched across a four-second hold and after a 55-pixel pan away and the same drag back. The comparison used a 285-pixel-radius circle in the 1280 × 720 window, excluding the prompt. Panning changed 223,696 of those pixels, confirming that the camera was responding. The field-note check now samples the painting on arrival and after the discovery delay.

### Elevator audio follow-up

At 48 Hudson the car comes down from the fourth floor when the player approaches. The motor and bell used to play at a fixed volume across the map. Each car now has its own moving sound source. Distance, including height, controls both the direct sound and the signal sent to the room reverb.

The [walk-away check](../tools/claude/sound/list.mjs) holds motor speed constant and measures the stereo output in Chrome at 48 kHz. The motor measured −40.3 dBFS RMS inside the car, −58.6 dBFS at 5 m and −112.6 dBFS at 16 m. Before the change it measured about −28.8 dBFS at all three positions. In the WebGPU build the car continued descending after the player returned to the street. Neither the motor nor the subsequent bell registered there in the game's audible sound list.
