# Windows freeze investigation · 21 December 2026

**The Windows player reached about 80% in the game before a loading timeout.** The updated loader passed a deliberately delayed startup on macOS. Windows stability is still unverified. Use separate, monitored Windows hardware for further tests.

## Slow load at 80%

After the device check the player reported a timeout in the full game. The [progress bar](../src/main.js) stays at 40 of 50 units throughout the final graphics stage. That covers geometry, further pipeline compilation, shadows, artwork, reflections and the first draw. The percentage alone cannot identify the job or distinguish the old 10-second step and 60-second overall limits.

The [loader](../src/gpu/startup.js) now lets the current job finish. After 10 seconds it shows “Still loading” with the stage name. It neither retries the job nor queues a replacement. If a long synchronous task prevented the timer from running, the next checkpoint yields for one second to let the player stop before more work goes out. A job that never returns can wait indefinitely until Stop, Escape, page exit or device failure. The isolated diagnostic retains its separate deadline.

The [startup regression test](../tools/profile/check-startup.mjs) held the first GPU queue wait at 80% through the 10-second notice and advanced the game clock by 60 seconds. Pipeline requests, submissions and queue waits stayed unchanged while held. Releasing the wait reached gameplay. Escape after a simulated 11-second synchronous shader call prevented the first pipeline request. On the same Mac the separate limited and native starts took 10.983 and 11.016 s versus 10.959 and 10.976 s before. All three loads kept 41 asynchronous requests, one at a time, zero synchronous requests, at most one submission per wait and at most 32 image copies per batch. All 183 automated tests passed.

The [street texture changes](webgpu-street-pacing.md#startup-and-memory) move two ink preparations into loading. The delayed 80% check still reached play, cancellation still worked, and both standard starts kept the same concurrency and peak GPU allocations. One native start on the Mac took 196 ms longer. This change adds 7.06 MiB of retained CPU ink data and some temporary canvas storage. Windows still needs separate validation.

## Windows device check

The player supplied a Firefox 162.0 result from diagnostic `4b32c8bb289e`. The adapter and device check took 95 ms. Firefox reported `isFallbackAdapter: false` and returned empty identification fields, so the specific GPU is unknown. The device accepted `indirect-first-instance` and a maximum 2D texture dimension of 16,384.

The [probe](../tools/profile/windows-probe.mjs) recorded the device, then received a page visibility event and stopped with `Page hidden.` before step 2. There is no `compiling` section and `compileRequests` is zero. The 95 ms maximum heartbeat gap covers the check itself. This result provides no shader timing or evidence about system responsiveness during compilation, scene allocation or rendering. The original freeze remains unexplained.

## What changed since the incident

The report described a Windows 11 machine with an i5-12600K, 32 GB of RAM and a 3 GB GTX 1060. The desktop alone was reportedly using about 1.8 GB of graphics memory. In a separate experiment on an older WebGL build, one street shader took 14–19 seconds to compile through D3D11. Submitting 20 programs together occupied 15 elevated-priority threads. The report did not reproduce the full freeze or identify the exact file that froze.

The [WebGPU migration](webgpu-independent.md) removed those WebGL programs. The [merged build](webgpu-performance-fixes.md) still overlapped four asynchronous requests, created 21 more pipelines synchronously and pushed all first-frame GPU commands through before waiting. Both CPU contention and graphics memory pressure remain plausible risks. The Mac measurements below establish what the game asks the browser to do. They cannot establish the cause on Windows.

## Current safeguards

- **Opening the file.** On Windows, the page waits for **Load game** before contacting WebGPU. An interrupted startup also prompts on the next load when the browser retains session storage. The game never retries automatically. With Web Locks available, a second same-origin tab cannot start a concurrent load.
- **Stopping.** Use **Stop loading** or **Escape**. A hidden page waits at the next checkpoint. Closing the page, device loss and uncaptured GPU errors also stop startup. There is no automatic fallback to WebGL.
- **Compilation.** Try the expensive street shaders before building the block or allocating its geometry, lamp and sun maps. Create modules on demand. Wait for each [asynchronous pipeline request](https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/createRenderPipelineAsync) before issuing another, including compute, shadows, mipmaps, exposure, post-processing and reflection work. This bounds application requests. Browser and driver thread counts remain outside the game's control.
- **Submissions.** At startup, [wait for submitted work](https://developer.mozilla.org/en-US/docs/Web/API/GPUQueue/onSubmittedWorkDone) between light batches, each of 12 sun lists, each of six reflection faces, texture batches and the first playable view. Preserve drawing order, camera time and full shadow resolution. A lamp or window batch stops at 16 cameras, 4,096 candidate meshes or about two million triangles. One mesh can exceed the triangle target.
- **Uploads.** Limit external copies to 32 images or roughly 8 MiB of source pixels at a time. Keep individual images intact, then generate at most 128 mip passes per submission. Reuse up to 1 MiB of instance staging space and compare single-mesh data separately. Flip large AO masks in 256 KiB strips. The startup waits end before interactive play.
- **Optional resolution limit.** Windows players can select a 921,600-pixel ceiling for the current session, equivalent to 1280 × 720 at 16:9. It is off by default. It leaves the lighting, material detail and scene assets intact. It cannot address shader compilation or most of the game's memory use.

These limits operate at application boundaries. A blocked main thread can delay input and timers. [Destroying the device](https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/destroy) releases its resources but cannot preempt work already queued. A browser hang or a driver stall is still possible.

## Measured results

The table records the original safeguards at `3352c8a`. The subsequent [shop glass shader](webgpu-shop-glass.md) brought the total to 41 asynchronous requests. Its Mac diagnostic `8be26d742b62` completed its single compile in 119 ms.

After the [street changes](webgpu-street-hitch.md), the limited and native startup checks took 10.959 and 10.976 s on the Mac. Both still recorded 41 asynchronous requests, one outstanding at peak, zero synchronous requests, at most one explicit submission between waits and at most 32 image copies per batch. Diagnostic `4b32c8bb289e` compiled one pipeline in 115 ms. The second tab stayed off the GPU and Escape stopped the first. Windows hardware validation remains open.

One sequential comparison against `3fc96da`, using separate fresh headless Chrome 159 sessions on an Apple M2 Max with Metal, GPU shader disk cache disabled, 1280 × 720. The timer ends when the loading panel disappears. An instrumented copy counted pipeline calls, explicit queue submissions, completed waits and external-image copies. The command count covers JavaScript calls to `queue.submit`. The browser may perform additional work for writes and copies.

| Startup metric | Merged WebGPU | Guarded WebGPU |
| --- | ---: | ---: |
| Time to ready | 7.229 s | 10.854 s |
| WebGL links | 0 | 0 |
| Asynchronous pipeline requests | 19 | 40 |
| Synchronous pipeline requests | 21 | 0 |
| Peak outstanding asynchronous requests | 4 | 1 |
| Explicit submissions in total | 129 | 275 |
| Completed queue waits | 1 | 367 |
| Maximum explicit submissions between completed waits | 129 | 1 |
| External images between waits, peak | 1,453 | 32 |
| Source pixel bytes between waits, peak at 4 bytes/pixel | 280.6 MiB | 10.8 MiB |
| Peak tracked GPU buffers and textures at startup | 470.2 MiB | 470.2 MiB |
| CPU instance staging plus single-mesh comparison storage | 38.5 MiB | 1.85 MiB |

This run traded 3.625 seconds of startup time for smaller bursts. The number of pipelines stayed at 40, including 17 street variants. The first pacing pass still submitted up to 25 buffers between waits. Separating mip generation reduced that to two, but the first view still issued 438 image copies totalling 83.4 MiB. Separating those copies and staging the sun uploads brought the peak to one explicit submission. A single large source accounts for the 10.8 MiB exception. The estimates for image copies and CPU staging are independent of GPU allocations.

A separate 1920 × 1080 launch measured 483.6 MiB in tracked textures and buffers by the second frame, versus 470.2 MiB with the optional ceiling. The 1080p route later peaked at 539.6 MiB. These figures exclude browser and driver storage, other applications, transient copies and actual residency. Free VRAM on the Windows PC remains unknown.

### Play and image checks at `3352c8a`

Full-resolution replay with adaptive scaling disabled, 90 frames per view at 16.67 ms simulation steps. Entries show FPS and 95th percentile callback gap in ms. The earlier column comes from the [merged build](webgpu-performance-fixes.md). Small timing changes require repeated runs to interpret. The first street view remains below 60 FPS.

| View | Before | Guarded |
| --- | ---: | ---: |
| 720p street | 56.8 / 20.5 | 55.5 / 20.3 |
| 720p walk | 60.0 / 17.5 | 60.0 / 17.4 |
| 720p return | 60.0 / 17.3 | 60.0 / 17.5 |
| 1080p street with GPU meter | 53.1 / 23.7 | 50.1 / 27.5 |
| 1080p walk with GPU meter | 60.0 / 17.5 | 60.0 / 18.7 |
| 1080p night apartment with GPU meter | 58.2 / 17.6 | 58.9 / 17.6 |
| 1080p return with GPU meter | 57.4 / 20.9 | 58.0 / 21.2 |

- All 63 final captures matched the merged build exactly on both the game canvas and the composited screen across the lighting, replay and small-scale suites. An earlier run also matched on every canvas, with up to five screen pixels changing by one channel level per frame. Brass & Bell lamp luminance stayed at 88.41 lit and 38.20 in shadow, with 50.21 contrast.
- All 173 automated tests passed. The browser test passed 92 hiding spots, routes, collisions, tagging and eight character poses with WebGL blocked. Paired and four-sample street captures and Asset Studio's register also rendered.
- [Startup checks](../tools/profile/check-startup.mjs) exercised missing WebGPU, unavailable or software adapters, denied access, slow shader-module creation, a stuck pipeline promise, late completion, manual stop, interrupted reload, device loss during loading and play, resolution limiting and resize. The simulated slow module stopped before the first pipeline. Cancel, timeout and loss while awaiting the first pipeline each produced one request, zero submissions and zero buffers larger than 1 MiB. A separate local-file check verified Escape and simultaneous tabs. The second tab made no adapter request. Simulating the Windows launch screen exercises the controls only.

## Isolated diagnostic

Run `node tools/profile/windows-probe.mjs` from the repository root to generate `.local/windows-probe.html`. It records the current opaque eye pipeline, shader and layouts in Node. The resulting offline file contains no game bootstrap or scene. No data is sent anywhere.

On **separate test hardware** with work saved, open that file and select **Check WebGPU**. Opening it alone makes no GPU request. Stop after the adapter and device check if anything looks wrong. **Compile once** is an independent, optional action with a ten-second deadline. It requests one real pipeline, makes no scene allocations and submits no draws. A one-second gap between page checks also stops the probe. Review the local JSON before copying it, as it contains browser and adapter details.

On the Mac, diagnostic version `4a3c0eb0b9fa` requested one pipeline in 116–216 ms in two checks. Instrumentation saw no network requests, buffers, textures, frame encoders or submissions. Caches affect these timings. The heartbeat only measures this page.

## Before any retest on the affected machine

1. Start with a separate Windows 11 test system, preferably a comparable 3 GB NVIDIA card. Record Chrome version, driver, adapter, idle CPU, dedicated and shared GPU memory. Save work. Keep an independent view of system responsiveness and account for the rest of the desktop's memory use.
2. Run only the diagnostic, stopping between the device and compile steps. Record cold and warm results separately. Stop at a timeout, loss, long pause, system lag, or unexpected memory pressure. A successful single compile leaves the other shaders, bakes, uploads and first frame untested.
3. On controlled hardware only, proceed incrementally through compilation, world build, shadows, reflections and the first frame. Watch CPU and GPU memory throughout. Verify that Stop works, other applications remain responsive, and repeated cold starts can reach play with headroom. Test the lower pixel ceiling before full resolution. The [full startup regression command](../tools/profile/README.md#startup-and-windows-testing) deliberately starts the game more than once. Reserve it for a machine already cleared for full loads.
4. Review those results before asking the affected player to opt in to any test. Keep the old build out of the retest. The full Windows load, system responsiveness and graphics memory measurements remain outstanding.
