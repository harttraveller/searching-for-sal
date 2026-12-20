# Lighting restoration · 20 December 2026

The WebGPU experiment now uses the original lamp, furniture and window depth bakes. The simulation still owns the switches, time of day and light positions. The GPU uses those inputs to shade each camera, including reflections. The release stays on WebGL while the renderer still differs.

See the [street performance and sampling follow-up](webgpu-street.md) for later timings and pixel comparisons.

## Lighting restoration result

**The lamp shadow is back. WebGPU still falls short of exact WebGL output and a steady 60 FPS.** The new build reached 38.4 FPS on the street and 59.4 FPS at the task lamp. That is 2.69× and 1.30× the WebGL rates on this route. The earlier WebGPU build ran at 48.7 FPS on the street with incomplete lighting and single-sample edges. Keeping the full lighting, reflections and miniature materials costs real frame time.

These measurements used the M2 Max in Chrome at 1280 × 720. Frame gaps include the first frame at each position and any stalls. The street still missed the 16.67 ms budget on most frames. The after-sunset camera had an especially long first transition.

| View | WebGL FPS | Earlier WebGPU FPS | Current FPS | p95 gap (ms) | Worst gap (ms) | Median CPU submission (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Street | 14.3 | 48.7 | 38.4 | 32.5 | 38.8 | 14.4 |
| Task lamp | 45.8 | 59.3 | 59.4 | 18.2 | 44.0 | 7.8 |
| Shop threshold | 24.6 | 60.1 | 59.5 | 18.3 | 29.8 | 8.0 |
| Walking | 14.1 | 49.8 | 39.2 | 30.7 | 81.7 | 13.7 |
| Mail slot | 30.7 | 58.0 | 57.4 | 18.5 | 70.6 | 7.9 |
| Apartment at night | 23.6 | 53.0 | 52.7 | 30.2 | 109.4 | 9.3 |
| Workbench after sunset | 47.2 | 55.1 | 53.9 | 18.4 | 135.8 | 7.6 |
| 47 Hudson | 19.0 | 54.6 | 54.5 | 27.2 | 89.0 | 10.8 |
| Street return | 14.5 | 46.9 | 37.1 | 35.4 | 69.9 | 14.8 |

The playable experiment now enables early depth on the main camera and reflections. Use `?hiz` to isolate the older planar-only behavior and `?webgl` to check the reference. A browser with no suitable WebGPU adapter or insufficient maximum texture height for the full lamp atlas returns to WebGL.

### Browser and resolution checks

| Browser and size | Street FPS | Walking FPS | Street return FPS | Task lamp FPS | Street p95 gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chrome 159, 1280 × 720 | 38.4 | 39.2 | 37.1 | 59.4 | 32.5 ms |
| Chrome 159, 1920 × 1080 | 29.9 | 30.7 | 29.2 | — | 44.4 ms |
| Firefox 162, 1280 × 720 | 36.1 | 36.8 | 35.1 | 70.0 | 39.0 ms |

Firefox supplied a hardware adapter and withheld its identity. Both 720p runs used the same nine views. Chrome at 1080p used the shorter street, walk and return sequence. The [timings](webgpu-lighting-timings.csv) label these final runs `final`, `city-hd` and `city-ff`. The separate `city-meter` instrumentation run measures GPU passes. The image-error tables below use Chrome at 720p.

## Brass & Bell

The two tabletop strips measured 88.22 and 38.11 in WebGL, 65.33 and 66.73 in the starting WebGPU build, and **88.21 and 38.11** with the lighting restored. Each strip is 48 × 8 pixels and starts at (716,398) or (716,414) in the raw canvas. The luma weights are 0.2126, 0.7152 and 0.0722. Both the shadow and the light falling beside it matter.

![The restored work light casts the shadow of the arm across the desk at Brass and Bell](image/webgpu-workbench.png)

In a fresh run of the [lighting replay](../tools/profile/lighting.json), the WebGL canvas matched the saved reference on all nine steps. Mean absolute error across the nine WebGPU canvases fell from 6.417 to 0.422 per 8-bit RGBA channel. The matching screen comparison fell from 6.386 to 0.485 per RGB channel. **All nine still differ.** The close-up includes differences at the edges of the metal springs, printed paper and distant railings.

| Third step | Earlier canvas error | Restored canvas error | Changed canvas pixels | Restored screen error | Changed screen pixels |
| --- | ---: | ---: | ---: | ---: | ---: |
| Workbench | 7.052 | 0.498 | 249,664 | 0.564 | 219,430 |
| Task lamp | 7.193 | 0.434 | 172,162 | 0.506 | 160,223 |
| After sunset | 5.282 | 0.380 | 268,396 | 0.428 | 230,939 |

## Fresh pixel comparisons

Each suite started in a fresh session with a 50 ms simulation step. These are the mean absolute differences from WebGL per 8-bit channel. The [individual frames](webgpu-lighting-frames.csv) include hash values, exact changed-pixel counts, maximum errors and pixels with any channel off by more than eight. The canvas uses RGBA and the screenshot uses RGB. The original WebGPU controls are the saved lighting, default replay and default ground runs from before this pass. The reference uses the same WebGL controls, including the same clock, camera and level of detail. The raw canvas excludes browser overlays.

| Suite | Frames | Canvas before | Canvas now | Screen before | Screen now | Exact pairs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Workbench, close lamp and sunset | 9 | 6.4165 | 0.4219 | 6.3864 | 0.4848 | 0 |
| Street, shops, walking and zoom | 54 | 2.2791 | 0.7749 | 2.6376 | 0.8663 | 0 |
| Miniature ground and materials | 27 | 1.5070 | 1.1345 | 1.6084 | 1.2031 | 0 |

**84 of 90 canvases moved closer to WebGL.** The average error fell by 93.4% on the lighting checks, 66.0% on the replay and 24.7% on the ground suite. Individual pixels can still differ by as much as 232 on the replay. The 8 mm timber view improved from 2.721 to 0.590 on step three. Six ground frames moved farther away, one at 7 cm and five at 8 mm with 9× zoom. The largest increase in mean error was 0.045 on zoomed pavement. The renderer retains the close-up material layers.

## Visibility and gameplay checks

The [15-camera test](webgpu-lighting-cameras.csv) used two steps per camera. In the playable `prepass` mode, all 30 raw canvases and all 30 screenshots matched the version just before the scheduling and slot changes (`glass`). The independent `direct` mode matched its own previous version on 27 of 30. The other three differed by 22 canvas pixels in total, with a maximum difference of ten.

Within the final build, `direct` and `prepass` matched on 25 of 30 frames. The two walking frames, two reflection frames and one walking pan differed at 200 canvas pixels in total, with a maximum difference of 88. The same five camera steps also differed in the earlier test sequence. This means there is still a visibility or rendering-order discrepancy to isolate even before comparing to WebGL.

All 118 automated tests passed. The Chrome gameplay test verified the 92 hiding spots, routes, collisions, tags, eight figure poses and resizing. WebGPU stayed active across the switch to 987 × 653 and 120 frames at 1920 × 1080. Simulating device loss returned to an active WebGL context at that size.

## What changed

* **Street.** The game transfers two static 16-bit depth maps during renderer setup. One holds the downward, lateral, close task, lantern and furniture views. The other holds the two window projections. A temporary sampler reads the raw depths and restores the GL state. There is no readback in the frame loop. Lanterns now cast shadows. Shopfronts, roof glass, yard lights and the cab use their own hours.
* **Rooms.** The room shader samples the same occluders for direct light and material highlights. It includes bounced light, lampshade transmission, contact under furniture, open doors, stairwells, the lift, figures and light through windows. A desk light can now illuminate the cutting mat while its arm casts a shadow over the desk and the floor underneath stays dark.
* **Metal.** Turned parts reflect the windows, switched fixtures and the surface beneath them. The reflections change with the viewing angle and distance.
* **Contact.** Additional floor samples project shadows away from the glass. A four-layer array leaves room for the miniature contact map and both depth textures. The roof stairs and rear shafts now receive their own lighting.
* **Emission.** Door gaps, additive pools, neon, projection, firelight, screen spill, glass, water and porcelain have separate responses.
* **Skyline.** Facades, ledges, tenements, glazed towers, crowns and distant terrain use their original lighting, window patterns, time of day and fog. The city camera compresses only projected depth. Buildings keep their positions for shading, and moving aircraft share the authored GL paths. The distant ground still has an opening around the playable block.

## Trials

Apple M2 Max, Chrome 159 with Metal, 1280 × 720, quality 1. Each build ran nine 90-frame views on the real animation scheduler with a 16.666667 ms simulation step. Frame gaps include stutters. A separate readback after timing checked 42 frames at 21 poses, two 50 ms steps per pose. All controls had to match. The last four columns are raw canvas RGB mean absolute errors on a 0–255 scale against the equivalent WebGL sequence. No tolerance counts as an exact match.

| Stage | Street FPS | Lamp FPS | Walk FPS | Return FPS | Bench | Replay | Ground | All |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| WebGL | 14.3 | 45.8 | 14.1 | 14.5 | — | — | — | — |
| Initial WebGPU | 48.7 | 59.3 | 49.8 | 46.9 | 8.807 | 4.302 | 10.910 | 7.778 |
| Street | 45.0 | 59.3 | 45.3 | 43.5 | 8.806 | 4.070 | 10.911 | 7.678 |
| Rooms | 37.8 | 59.4 | 37.7 | 36.3 | 3.001 | 3.644 | 10.396 | 6.446 |
| Metal | 37.2 | 59.3 | 37.1 | 35.6 | 2.425 | 3.634 | 10.396 | 6.359 |
| Metal with eye depth pass, timed GPU queries | 41.4 | 58.7 | 41.6 | 39.9 | 2.425 | 3.634 | 10.396 | 6.359 |
| Contact | 35.9 | 59.3 | 36.3 | 34.9 | 2.287 | 3.644 | 10.396 | 6.344 |
| Emission | 31.3 | 59.3 | 32.4 | 31.3 | 2.287 | 3.578 | 10.396 | 6.316 |
| Four samples on emission | 26.2 | 59.3 | 26.6 | 25.3 | 2.120 | 3.233 | 10.395 | 6.144 |
| Skip zero contributions | 31.8 | 58.7 | 32.1 | 31.0 | 2.287 | 3.578 | 10.396 | 6.316 |
| Street bounds | 32.1 | 58.8 | 31.8 | 31.0 | 2.287 | 3.578 | 10.396 | 6.316 |
| Separate blend paths | 34.2 | 59.3 | 34.5 | 32.8 | 2.287 | 3.578 | 10.396 | 6.316 |
| Fully opaque surfaces | 37.7 | 59.4 | 36.7 | 36.3 | 2.287 | 3.578 | 10.396 | 6.316 |
| Window particles, timed GPU queries | 37.2 | 58.7 | 37.1 | 35.8 | 2.286 | 3.578 | 10.396 | 6.315 |
| Remove zero-contribution shortcut | 36.8 | 58.7 | 37.1 | 35.3 | 2.286 | 3.578 | 10.396 | 6.315 |
| Separate day and night shaders | 36.5 | 58.7 | 39.5 | 36.0 | 2.286 | 3.578 | 10.396 | 6.315 |
| Road and figure shaders, early depth | 43.6 | 59.3 | 43.3 | 40.9 | 2.286 | 3.578 | 10.396 | 6.315 |
| Four samples on the main camera | 35.4 | 58.8 | 37.2 | 34.4 | 2.028 | 3.093 | 10.386 | 6.066 |
| Vertex-only depth on solids | 36.0 | 59.3 | 36.8 | 35.4 | 2.028 | 3.093 | 10.386 | 6.066 |
| Distant buildings, terrain and windows | 36.2 | 59.3 | 38.0 | 35.5 | 2.028 | 2.589 | 10.386 | 5.851 |
| Distant depth rejection, discarded | 36.4 | 59.3 | 38.0 | 35.6 | 2.028 | 2.589 | 10.386 | 5.851 |
| Window sample bounds | 37.1 | 59.4 | 37.6 | 35.2 | 2.028 | 2.589 | 10.386 | 5.851 |
| Shared shadow footprint | 37.2 | 58.6 | 38.0 | 36.0 | 2.028 | 2.589 | 10.386 | 5.851 |
| Right-size planar mip chains | 37.3 | 58.7 | 37.5 | 35.7 | 2.028 | 2.589 | 10.386 | 5.851 |
| Resolve slots once, 12-byte trial | 37.6 | 59.3 | 39.1 | 36.9 | 2.028 | 2.589 | 10.386 | 5.851 |
| Group depth work, original slots | 38.2 | 58.7 | 37.5 | 36.0 | 2.028 | 2.589 | 10.386 | 5.851 |
| Group depth work, packed slots | 38.0 | 58.7 | 38.5 | 36.1 | 2.028 | 2.589 | 10.386 | 5.851 |
| Final, remove redundant vertex binding | 38.4 | 59.4 | 39.2 | 37.1 | 2.028 | 2.589 | 10.386 | 5.851 |

The early depth trial matched the metal version in all 42 raw and composed frames. Its timestamp queries affect pacing. The broader camera checks in the [previous report](webgpu-performance.md) caught differences with early depth enabled, so these 42 matches alone cannot establish equivalence.

The long sequence stresses adaptation across jumps. The WebGL exposure meter reads asynchronously and can defer a reading while another is outstanding. WebGPU reads on the GPU every eligible frame. This can cause large differences following jumps. In the original build the second paint frame had 79.36 RGB error. Keep this stress test separate from fresh captures at a fixed time.

[All frame timings](webgpu-lighting-timings.csv) include the workbench before and after sunset, a threshold, the mail slot, a night apartment and the saved fourth-floor view at 47 Hudson. [Per-frame comparisons](webgpu-lighting-checks.csv) include the maximum channel difference, changed pixel counts and composed screenshots.


## Optimization decisions

* Skipping zero-light and open-floor work changed 49 canvas pixels over 42 frames with little gain. That experiment was removed. A separate trial with conservatively bounded outdoor batches matched that shortcut on 42 frames but barely affected speed. Time-specific shaders had mixed gains and required additional pipelines. Both trials were dropped.
* The GPU can compile away transparent work for solid surfaces. A second opaque pipeline eliminates discard instructions for a restricted set of guaranteed opaque materials. Painted cutouts, grated surfaces, one-sided materials and potentially translucent inks keep their original coverage checks. Changes between the two blend implementations affected 192 canvas pixels over 42 frames, maximum channel delta 2. The fully opaque pipeline then changed 14 pixels by one code each. Neither trial removed a light.
* Restored the window visibility test for the airborne dust and close-up particles. Roads and figures use separate shaders. The eye draws opaque blockers into depth before applying the more expensive lighting. With the restored light and particle shaders, the road, figure and early-depth change affected 157 pixels over 42 captures with a maximum difference of two. A vertex-only depth pass on the guaranteed opaque draws then matched all 42 four-sample color and screen captures exactly.
* The WebGL render target actually uses two samples on this Mac. A hardware probe found that Chrome rejected a WebGPU sample count of two for both color and depth textures and the render pipeline. Four samples improved the camera replay, so the eye uses four and resolves once after transparent draws. Post-processing uses the nearest available sample to WebGL’s measured depth location. Visibility takes the farthest of all four depths so one open sample prevents a false occlusion. The lens and projected depth still differ. Matching the exact two subpixel positions would require a separate coverage and resolve implementation.
* The two static 16-bit depth textures occupy 40.625 MiB for the 2560 × 8320 lamp atlas and 7.031 MiB for the window map. Four-sample eye color and depth add about 24.6 MiB at 720p. These allocations preserve the original lighting resolution. This hardware provided the necessary texture height in both browsers.
* Testing compressed distant boxes against the depth hierarchy changed 32 canvas pixels by up to two values, with no convincing speed gain. The retained version still tests their angular bounds. The wide window shadow filter now clamps taps at the edges of the map as WebGL does. Its run also differed from the skyline control by 32 pixels. Sharing the shadow filter width before the room branch changed 13 pixels by one value. Such small differences can also come from replay variation.
* The last five trials each matched their individual WebGPU controls in all 42 raw and composed images. The glass shader samples at most LOD 0.87 on shop windows and 1.33 on silver, so their full trilinear ranges require only two and three levels. The wet road keeps four. The renderer groups independent camera depth passes and preserves mirror-before-eye shading. Culling resolves the physical transform once per visible instance. Packing it with the draw and local indices into eight bytes avoids four bytes per camera slot in the 12-byte trial. The logical index still controls wind and wood grain. Small FPS differences between individual runs are inconclusive.
* The native two-sample WebGL path read depth at approximately (0.75, 0.25) in top-down coordinates. The nearest tested four-sample WebGPU location was (0.875, 0.375). Even at the same resolution, a thin silhouette can cover different samples. Matching the WebGL locations, interpolation, exposure history and final rounding remains open.

## What still costs time

A separate [GPU timestamp run](webgpu-lighting-gpu.csv) recorded all nine poses at 720p. The first street pan reached 38.2 FPS with timestamps active and 38.4 in the uninstrumented run. The table uses medians in milliseconds. Covered time is the union of measured GPU intervals. The other columns overlap and cannot be added together. In the first street view 427 of 2,701 measured intervals rounded to zero. No samples were marked invalid or omitted.

| View | GPU covered | Eye | Post processing | Wet surface | West reflection | East reflection | Live WebGPU MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Street | 20.05 | 16.38 | 12.98 | 5.96 | 2.69 | 3.74 | 636.97 |
| Task lamp | 8.19 | 7.21 | 6.42 | 1.25 | — | 0.52 | 641.04 |
| Walking | 19.27 | 15.34 | 13.04 | 5.70 | 3.67 | 3.54 | 653.51 |
| Street return | 19.92 | 16.06 | 12.65 | 5.90 | 2.62 | 3.74 | 710.17 |

Measured GPU intervals on the street exceeded the full 16.67 ms frame budget before accounting for unmeasured work. At the 95th percentile they covered 29.82 ms. CPU submission was 14.4 ms at the median in the uninstrumented run. That includes any waiting for the driver. WebGPU resource estimates rose by 73.2 MiB as new areas were visited. They exclude WebGL resources retained for fallback, driver overhead and browser memory. This one traversal cannot distinguish retained assets from a leak.

### Next experiments

1. **Match coverage in a controlled scene.** Compare two fixed sample grids on a thin railing, a lit workbench edge and a leaf. Record depth, color before exposure, resolved color and final screen separately. A software two-position resolve needs its own cost measurement. The current hardware modes cannot select the reference grid directly.
2. **Separate lighting from visibility.** Compare individual view depths and IDs at the five mismatching camera steps, starting with the wet reflection and walking tests. Keep the current order for transparent draws. Test identical input depth through both exposure paths to distinguish an adaptation change from a shading change.
3. **Reduce repeated street shading.** Measure the cost of each reflection and the main view with isolated timestamp controls. Compare a material-ID pass followed by lighting only the winning opaque samples with the current early-depth implementation. Preserve cutouts, material derivatives, subpixel coverage, blending and the full-size reflection targets. A run has to win on total GPU time and the frame-gap distribution.
4. **Measure long-session behavior.** Repeat the route until all areas are warm. Check for a plateau in texture residency and isolate the 135.8 ms after-sunset transition before changing cache lifetimes.

## Reproduce

```sh
npm run build:webgpu
node tools/profile/live-gpu.mjs --modes prepass --frames 90 --step-ms 16.666667 --views tools/profile/lighting-timing.json
node tools/profile/live-gpu.mjs --modes webgl,prepass --capture-only --frames 3 --views tools/profile/lighting.json
node tools/profile/workbench.mjs "$LIGHTING_CAPTURE"
node tools/profile/live-gpu.mjs --modes webgl,prepass --capture-only --frames 6 --views tools/profile/replay.json
node tools/profile/live-gpu.mjs --modes webgl,prepass --capture-only --frames 3 --views tools/profile/ground.json
node tools/profile/live-gpu.mjs --modes direct,prepass --capture-only --frames 2 --views tools/profile/cameras.json
node tools/profile/live-gpu.mjs --modes prepass --gpu-meter --frames 90 --step-ms 16.666667 --views tools/profile/lighting-timing.json
node tools/profile/live-gpu.mjs --modes prepass --frames 90 --step-ms 16.666667 --views street,walk,street-repeat --size 1920x1080
node tools/profile/live-gpu.mjs --browser firefox --modes prepass --frames 90 --step-ms 16.666667 --views tools/profile/lighting-timing.json
```

Set `LIGHTING_CAPTURE` to the output directory printed by the lighting capture command. Use a fresh browser session for each replay. The [lighting timing sequence](../tools/profile/lighting-timing.json) is the control for the FPS table. The additional 42 checks used the lighting, replay and ground poses consecutively on that same page, advancing each by two 50 ms steps and dividing the pan equally. Saved builds, full-size captures and the interactive comparison of all 21 poses are in `.local/restore` on the test machine.
