# WebGPU image and frame pacing checks · 19 December 2026

See the [lighting restoration and performance trials](webgpu-lighting.md) for the latest WebGPU measurements and remaining image differences.

See the [latest street benchmarks and pixel checks](webgpu-performance.md) for the restored reflection cube, camera depth passes, GPU timestamps and memory measurements.

The playable experiment is `.local/webgpu.html` after `npm run build:webgpu`. The [renderer design](webgpu-renderer.md) describes the first pass. See [replay commands](../tools/profile/live-gpu.md). WebGL 2 remains the release renderer. Only a zero-difference result qualifies as pixel identity.

## The ground at miniature scale

The previous WebGPU renderer magnified the base texture as the player shrank. It missed the layers that reveal finer structure at each distance. The [surface shader](../src/gpu/finishes.js) now uses the authored grain and relief maps, sample footprint, cubic filtering, height gradients and distance transitions. The ground can show wear, then aggregate, then tiny pits and dust. The [street shader](../src/gpu/road.js) restores wet patches and surface repairs. The [small details](../src/gpu/tiny.js) include reflective beads on raised stripes, fibers that bend underfoot, moss and dew. Geometry, texture sizes, the simulation and camera resolution are preserved.

![From left to right, WebGL, the previous WebGPU game and the updated WebGPU game at the same coordinates](image/webgpu-ground.png)

The [ground replay](../tools/profile/ground.json) fixes nine poses and pans, including the smallest player size and 9× zoom. These are 288 × 236 crops at (496, 218), shown at native pixel scale in the file. The first two numbers below measure **the whole frame**, mean absolute RGB difference from WebGL in 8-bit channel levels. The last three columns measure average horizontal luminance change in the crop, a check for lost texture contrast. Matching contrast alone cannot establish image identity.

| View | Previous error | Updated error | WebGL contrast | Previous contrast | Updated contrast |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pavement, 7 cm | 38.42 | 0.60 | 17.44 | 1.98 | 17.46 |
| Pavement, 8 mm | 36.89 | 0.93 | 8.31 | 1.37 | 8.31 |
| Pavement, 8 mm, 9× | 30.22 | 5.42 | 4.77 | 1.66 | 4.95 |
| Asphalt, 8 mm | 20.39 | 0.32 | 2.32 | 1.52 | 2.32 |
| Asphalt, 8 mm, 9× | 19.54 | 2.68 | 2.83 | 1.47 | 2.81 |
| Road paint, 8 mm | 75.79 | 0.25 | 2.65 | 1.32 | 2.65 |
| Wood, 8 mm | 6.42 | 3.63 | 1.82 | 1.32 | 1.85 |
| Wood, 8 mm, 9× | 7.70 | 3.21 | 2.85 | 1.14 | 2.85 |
| Threshold, 8 mm | 10.82 | 0.48 | 2.59 | 1.42 | 2.60 |

These are the third canvas captures after steps of 50 ms in Chrome 159, 1280 × 720. The local runs are `ground` (WebGL), `old-ground` (previous build), `ground-tiny` (before native shadows) and `alloy-ground`. The ground looks much closer. Even the road paint has 192,164 pixels with at least one different channel out of 921,600. The largest remaining close-up error is zoomed pavement. The wood and some reflective materials still need work.

## Firefox

Firefox 162.0.1 returned no adapter in headless mode on this Mac. In a separate window it provided a non-fallback adapter with identifying strings redacted. The original game lost the device on its first native frame. The first reported validation error mentioned a render bundle. Disabling bundles still lost the device. An isolated draw test could execute both bundles and direct indirect commands.

The first gameplay upload generated **6,280 mip levels**. One texture submission held every one of those render passes. Firefox's Metal implementation [limits outstanding native command buffers](https://github.com/mozilla-firefox/firefox/blob/main/third_party/rust/wgpu-hal/src/metal/adapter.rs#L54-L64) and [reports device loss on exhaustion](https://github.com/mozilla-firefox/firefox/blob/main/third_party/rust/wgpu-hal/src/metal/command.rs#L454-L475). [Texture uploads](../src/gpu/textures.js) now submit at most 128 mip passes at once, preserving level order and every resolution. This change allowed the entire route to finish with render bundles enabled. The browser did not expose a diagnostic proving the precise internal limit that failed. A [regression test](../tests/gpu-textures.mjs) exercises 3,200 levels, no-change frames and one texture update.

The first successful Firefox run (`ff-mips`) measured 37.6 FPS on the street, 43.0 walking and 41.8 on returning to the street. The respective p95 intervals were 35, 31 and 30 ms. These results use actual browser callbacks. The experimental game displays a WebGL notice and a suggestion to try hardware-accelerated Chromium if the native path fails. Explicit `?webgl` and ordinary release builds do not show this notice.

## Incremental measurements

The local folder is `.local/parity/`. These are 1280 × 720 hardware Chrome tests on an Apple M2 Max, 90 frames per view, at a simulation step of 16.666667 ms. Each timed route is street, threshold, walk, mail, flat at night, return to street. Columns show average FPS and p95 real frame interval in milliseconds. Frame timing includes transitions. The final column is mean absolute RGB error on a 0–255 scale over nine screenshots, equally weighted.

| Change | Street FPS / p95 | Walk FPS / p95 | Mail FPS | Flat FPS | RGB error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Previous playable renderer | 57.4 / 20.5 | 59.3 / 20.4 | 42.4 | 38.9 | 8.06 |
| Match WebGL RGBA8 targets | 58.0 / 20.4 | 59.4 / 20.2 | 42.3 | 39.2 | 8.06 |
| Apply exposure before drawing, 90 ms meter cadence | 58.2 / 20.9 | 59.4 / 19.6 | 42.7 | 39.6 | 8.06 |
| Material grain, relief and print sampling | 57.4 / 20.0 | 59.3 / 20.1 | 42.7 | 39.3 | 7.97 |
| Lighting, fog, emissive response and bounded mip upload | 56.8 / 20.7 | 59.4 / 20.7 | 42.1 | 38.3 | 5.93 |
| Filtered windows, display cases and mirrors | 56.2 / 21.5 | 58.1 / 22.1 | 42.0 | 39.1 | 5.62 |
| Road and roof materials, puddles, painted and repaired surfaces | 55.0 / 20.5 | 57.4 / 20.3 | 42.7 | 39.7 | 4.78 |
| Defer unused WebGL cube refresh | 56.2 / 20.9 | 59.2 / 20.8 | 42.7 | 40.1 | 4.78 |
| Miniature surfaces and light | 52.1 / 21.2 | 54.3 / 22.4 | 42.7 | 39.3 | 4.78 |
| Skip unchanged transforms and narrow slot writes | 50.7 / 25.5 | 54.1 / 22.4 | 42.7 | 39.3 | 4.78 |
| Per-camera draw records | 51.7 / 24.4 | 54.6 / 22.9 | 42.4 | 39.7 | 4.78 |
| Native sun maps, original filter and moving shadows | 46.4 / 24.3 | 54.7 / 22.2 | 42.4 | 39.8 | 4.44 |
| Trial caching all small print copies | 47.1 / 24.5 | 57.2 / 20.9 | 42.7 | 55.5 | 4.44 |
| Project oriented bounds, still using trial cache | 46.7 / 24.4 | 55.5 / 21.4 | 43.1 | 54.8 | 4.44 |
| Trial caching only large thumbnails, extra logging | 46.3 / 25.4 | 54.8 / 21.7 | 42.7 | 52.4 | 4.44 |
| Keep just the mail sheet at both sizes | 47.5 / 23.6 | 56.8 / 21.2 | 59.3 | 54.4 | 4.44 |
| Cast-alloy finish, retained | 47.2 / 24.2 | 56.1 / 21.0 | 59.4 | 54.4 | 3.22 |
| Trial specializing plain opaque surfaces, rejected | 50.4 / 21.9 | 58.6 / 20.9 | 59.4 | 54.1 | 3.22 |

These incremental image checks replayed six steps of 50 ms per view after timing and compared the sixth screenshot to the original WebGL exact control. They help rank the changes. They include different camera history from a cold replay. The lighting-only benchmark browser closed before returning valid results, so that row includes the texture submission fix. No timing gain can be assigned to either change individually. The final cross-renderer checks use fresh pages, matched controls and separate canvas and screen comparisons.

## What the timing changes mean

* **Data transfer.** Both the [scene updates](../src/gpu/scene.js) and [camera-local draw indices](../src/gpu/view.js) preserved all nine sampled WebGPU canvas hashes. On the return to the street, packed scene writes averaged 1,882,971 bytes per frame before and 927,301 after. The first street pass barely changed, from 1,206,709 to 1,204,495. Per-camera metadata is separate from these totals. The return visit's median CPU submission went from 12.8 to 10.6 ms across the two changes. This did little for sustained street FPS.
* **Sun.** The [native depth pass](../src/gpu/native-sun.js) renders static casters in 12 lists and publishes only complete tiles. It also draws moving silhouettes and shades shoe contacts. It removes the blocking 7,372,800-byte transfer through the CPU on every changed tile. The D16-to-uint copy stays on the GPU. WebGL still starts the game, handles cutaways and remains available on device loss. It can reconstruct outstanding sun tiles on demand. The shadow filter uses four bilinear comparisons up close and 12 rotated samples at a distance. This improves the image at a cost. The native sun and receiver changes together lowered street FPS from 51.7 to 46.4. The initial 12 native lists took about 301 ms of CPU submission in the mail-cache run. The time spent baking and the time spent shading a frame need separate GPU timestamps.
* **Visibility.** The [compute pass](../src/gpu/visibility.js) projects the oriented half-axes before taking absolute values. It clips the tested rectangle at the viewport, expands the depth query by a pixel and keeps the wind margin and near-plane bypass. Against the same cache variant, the last street frame went from 6,629,384 to 6,524,574 triangles across views. Mail went from 954,132 to 874,824. All nine sampled WebGPU canvas hashes and six timed screenshots matched. The street gain in geometry was small.
* **Stalls.** The CPU profile found 452 samples in the canvas downsample when leaving the mail tubes. On arrival the main thread was mostly idle during a similarly long gap. A first trial retained all original thumbnails. It helped the exit but changed 113 channel values by one in the shop threshold replay. That version was rejected. Logging which sheets changed exposed the 2400 × 2400 hall letter atlas. [Caching this sheet alone](../src/prints.js) at original and thumbnail sizes avoids replaying thousands of drawing operations when entering and leaving. Its original RGBA canvas costs about 22 MiB before browser overhead. The largest gap fell from **591 to 48 ms** in mail and **575 to 110 ms** in the following night apartment. The comparison includes the tighter bounds. Bounds alone left a 584 ms mail gap. All nine post-timing WebGPU canvas hashes and all six timed screenshots matched the pre-cache native sun build. Other print sources retain their existing memory policy.
* **Cast iron and the rejected shader variant.** The largest earlier close-up mismatch in the regular route was the [lettered coal-hole cover](../src/eggs/coal-hole.js) outside 44. Using its alloy sky bands, rim and grit changed the zoomed screenshot error from 11.54 to 1.76. This uses the original uncaptured lighting formula. A separate pipeline for unprinted opaque surfaces raised FPS to 50.4 on the street. Three of the nine post-timing captures changed by one channel level each. Two of the timed screenshots changed by two levels in a single channel. The faster shader was left out.
* **Initial upload.** The final build counts the work submitted by the 12 sun lists in addition to the eye. The first native frame now reports 123,439,052 bytes of packed scene uploads, 474,720 bytes of camera records and 12,453 generated mip levels. The extra residency and duplicate WebGL resources need a memory profile. Upload volume does not measure peak memory.

## Playable build and the frame budget

The retained build is the alloy run. These are real callback intervals at a fixed 16.666667 ms simulation step and full resolution. The target is 16.67 ms, including the frames where the player turns or enters a room. One machine and one pass per row limit how precisely timings can be compared. A few tenths of a frame per second can be normal variation.

| Browser and renderer | View | FPS | p95 ms | Median CPU ms | Gaps >34 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| Firefox, WebGL, 720p | Street | 16.9 | 70 | 50 | 119/119 |
| Firefox, WebGL, 720p | Walk | 18.9 | 72 | 45 | 119/119 |
| Firefox, WebGL, 720p | Return | 18.0 | 62 | 50 | 119/119 |
| Firefox, WebGPU, 720p | Street | 39.8 | 32 | 21 | 3/119 |
| Firefox, WebGPU, 720p | Walk | 44.1 | 28 | 19 | 1/119 |
| Firefox, WebGPU, 720p | Return | 41.4 | 28 | 20 | 0/119 |
| Chrome, WebGPU, 720p | Street | 47.2 | 24.2 | 12.7 | 0/89 |
| Chrome, WebGPU, 720p | Walk | 56.1 | 21.0 | 11.9 | 0/89 |
| Chrome, WebGPU, 720p | Return | 46.4 | 23.8 | 13.3 | 3/89 |
| Chrome, WebGPU, 1080p | Street | 39.9 | 28.1 | 14.2 | 0/179 |
| Chrome, WebGPU, 1080p | Walk | 47.4 | 25.0 | 12.4 | 3/179 |
| Chrome, WebGPU, 1080p | Return | 39.9 | 29.1 | 13.8 | 1/179 |

Firefox ran the two renderers in separate pages of one visible browser. The Chrome 720p route includes the threshold, mail and night apartment between street visits. The 1080p and Firefox routes use just the three street views. The original WebGPU experiment rendered fewer surface and shadow effects and reached higher street FPS. The latest 720p threshold and mail tests averaged 59.3 and 59.4 FPS, though the largest gaps still reached 43 and 45 ms. **The game does not sustain 60 FPS.**

## Frame checks

The original WebGL controls matched all 54 stored canvas hashes, 54 screen hashes, meter readings and draw counts. Each new WebGPU comparison used the same controls, resolution, camera history and 50 ms simulation steps as the corresponding WebGL page. The [81 frame pairs](webgpu-frame-comparisons.csv) contain top-down RGBA canvas hashes and difference counts for the canvas and the composed screenshot. None were pixel-identical between renderers. Over the 54 standard frames the average error was 2.73 per RGBA channel on the canvas and 3.10 per RGB channel on the screenshot. The 27 ground captures averaged 1.51 and 1.61 respectively. Alpha contributes to the canvas denominator. The miniature table above uses only RGB for texture comparison.

The sixth step of each standard view is below. The maximum is the largest single channel error, which can be large at shifted silhouettes even when the mean is small.

| View | Canvas pixels changed | Max | Mean RGBA error | Screen pixels changed | Max | Mean RGB error |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| street | 623989 | 227 | 4.00 | 582080 | 220 | 4.76 |
| threshold | 671451 | 113 | 1.43 | 613498 | 99 | 1.61 |
| mail | 631383 | 123 | 0.50 | 539485 | 114 | 0.54 |
| flat-night | 857830 | 118 | 1.77 | 794934 | 118 | 1.77 |
| street-still | 546941 | 232 | 3.93 | 518037 | 229 | 4.78 |
| street-repeat | 634935 | 227 | 5.09 | 589219 | 220 | 6.08 |
| walk | 759608 | 242 | 4.04 | 717240 | 240 | 4.72 |
| zoom | 724306 | 76 | 2.09 | 693150 | 76 | 1.55 |
| pixel | 152184 | 86 | 0.53 | 146682 | 85 | 0.58 |

The local final runs are `alloy`, `alloy-full`, `final-ff`, `alloy-qa` and `alloy-ground`. WebGL controls are in `final-qa` and `ground`. All 86 automated tests passed. The hardware browser smoke test immediately before the alloy shader adjustment passed 92 hiding spots and the route, collision, tag and figure checks. It exercised movement, size, zoom, pixel mode, resizing to 987 × 653 and 1920 × 1080 and deliberate device loss. The native canvas was removed and WebGL resumed. A single recovery test cannot exclude every source of black frames.

## Next measurements

1. Restore a native streetscape reflection cube for the cars, alloy, glass and small reflective materials. Inspect the white car and the threshold after a clock change. Compare the unsampled edges separately from lighting. The original eye requests two samples, while the current WebGPU surface uses a single sample and reversed depth. Test coverage and depth resolve alongside the existing camera visibility checks.
2. Time the reflection and eye passes on-device before changing native shadows again. At the end of the street pan the eye still drew 2.97 million triangles and the two reflected cameras drew 3.56 million together. An exact result needs the same reflections, shadow taps and close-up detail. Test conservative tile rejection for fully lit or fully shadowed regions and recheck the tiny views.
3. Measure a continuous doorway crossing and long sessions with the sun moving. Capture peak texture memory, high-percentile frame gaps, queue waits and camera reconstruction during cutaways. The remaining slowest night-apartment gap was 104 ms. Retain the original release until frame equivalence and pacing are established.
