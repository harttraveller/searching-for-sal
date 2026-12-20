# Three.js audit and asset review plan · 19 December 2026

**Follow-up.** See [the measured results](asset-optimization.md) for the resize fix, reflection trials, full construction scan and wildlife comparison. The rest of this document records the audit before those changes.

**Searching for Sal uses WebGL 2.** The [game](../src/render.js#L40) creates a [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) with [Three.js r187](../package.json#L12). “ANGLE Metal” in our Mac measurements identifies the browser's graphics backend. The game never requests WebGPU.

Switching to [WebGPURenderer](https://threejs.org/docs/pages/WebGPURenderer.html) would require a port. Its WebGL fallback still needs compatible materials. There are 21 [ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html) construction sites across 18 source files, plus [direct framebuffer access](../src/depth-map.js#L10), [reversed depth](../src/photography.js#L209) and [exposure readback](../src/photography.js#L294) to address. A useful feasibility test would reproduce one street view with its real materials, shadows and reflections, then compare pixels, p95 frame time and GPU time on both backends. A simple mesh demo would miss most of this work.

## What matters on the street

These are [existing measurements](street-performance.md#where-frame-time-goes) from Chrome on an M2 Max. This pass checked source and prior experiments. It did not rerun the game.

* At 1280 × 720 the long street pan averaged **86.9 ms per frame** against a **16.67 ms** budget. It submitted **5,475 draws and 13.11 million triangles** per frame. Reflections accounted for 1,951 draws and 5.84 million triangles.
* In separate [diagnostic trials](street-performance.md#which-work-matters-most), freezing reflections cut mean frame time by 31%, hiding moving batches by 13% and hiding the eight named characters by about 4% amid run-to-run variation. Each trial changed the image and had its own control. The percentages overlap. Even frozen reflections reached only 22.1 FPS.
* The [black flash](street-performance.md#what-appeared-on-screen) has a separate fix to test in the release. Apply an adaptive resize immediately before the next draw. That change took the private capture from three blank frames to zero. The fixed-quality replay skips this branch.

**Priority order.** Fix the resize ordering first. Then reduce work repeated across reflections and the eye, and run one shared-asset experiment alongside that work. For reflections, measure which rooms and moving groups can be proven invisible through each reflector. Preserve update cadence and test the shop as well as the street. The [previous reflection trial](performance-priorities.md#implementation-results) hurt frame pacing at the shop. For dynamic objects, measure unchanged matrix uploads and test coalescing dirty ranges. Track p95 as well as the mean.

One small memory experiment from tip 74 is to set `depth: false` on the display canvas only. Both the [final composite](../src/photography.js#L242) and [peephole](../src/peephole.js#L167) disable depth testing and writes. Retain all offscreen depth and scene antialiasing. Check actual buffer allocation, both views, recovery and pixel parity before keeping it.

## All 100 tips

Numbers refer to [Jocelyn Lecamus’s Utsubo guide](https://www.utsubo.com/blog/threejs-best-practices-100-tips). **In use** means the technique is present in the game or profiler. **Partial** includes narrower coverage or a different implementation of the idea. **Absent** means I found no implementation in the project. **Outside** marks advice specific to a different stack, deployment or decision. These are source findings. They do not certify every path, prove that a resource never leaks or predict a speedup.

I counted **25 in use, 31 partial, 14 absent and 30 outside**. The counts give each tip equal weight. The timing evidence above sets the priorities.

| Tips | Status | What the project does |
| --- | --- | --- |
| 1–3, 7–8, 10, 13–15, 19–20 | Outside | The renderer uses WebGL 2 and GLSL. There is no WebGPU initialization, feature negotiation, node graph, GPU workgroup or indirect draw path. |
| 4 | Partial | [Motes and glints](../src/daylight.js#L143) animate from seeds in vertex shaders. No compute dispatch is needed for these effects. |
| 5 | Partial | [Warmup](../src/render.js#L2021) uses `compile`, checks program readiness where available and yields under the loading screen. No `compileAsync` call. |
| 6, 9 | Outside | Migration and expected gains are decisions to benchmark. No matched WebGPU measurement exists here. |
| 11 | In use | The [frame passes](../src/photography.js#L277) use synchronous render calls. Exposure readback is asynchronous. |
| 12 | Absent | No runtime occlusion queries. [Geometric visibility tests](../src/visibility.js#L379) cover some cases. Reusing stale query results can hide newly visible objects. |
| 16 | Partial | [Ants](../src/ants.js#L93) and [ground life](../src/ground-life.js#L469) use update ranges. [Other dynamic transforms](../src/render.js#L338) still cross from CPU to GPU and the exposure meter reads back pixels. |
| 17–18 | Outside | Gameplay simulation and procedural world construction run in JavaScript. There is no compute pipeline. |
| 21, 24, 28–29, 38 | Outside | The [offline build](../build.mjs#L35) embeds code and artwork. Geometry comes from builders. There is no glTF decoder, Draco, Meshopt or glTF bitmap lifecycle. |
| 22 | Absent | Images use WebP and generated canvases. No KTX2 pipeline. Lossy transcoding would need separate visual review. |
| 23 | Partial | [Characters](../src/characters.js#L160) pack normals and other attributes and select index width. Check other builders for unnecessary attributes and duplicated vertices. |
| 25 | Partial | [Exact replay](../tools/profile/README.md#checking-quality) can compare rendered pixels. There is no automatic comparison for every asset variant. |
| 26–27 | Partial | [Trees](../src/street-trees.js#L105) and [leaves](../src/visibility.js) change detail, and [prints](../src/prints.js) vary resolution. Coverage varies by asset. |
| 30 | Outside | The guide's mobile draw target is a heuristic. Our desktop street count far exceeds it. No matching phone measurement here. |
| 31, 33 | In use | [Assembly](../src/render.js#L1957) instances repeated shapes and reuses materials. Two batches sharing a material can still require two draws. |
| 32, 35 | Absent | No `BatchedMesh` or `DataArrayTexture`. Check instance IDs, sorting, sampler settings and culling granularity before combining batches. |
| 34 | Partial | Builders such as [characters](../src/characters.js#L160) assemble indexed geometry directly. No general static merge pass. |
| 36 | In use | Three's frustum tests plus [camera-specific static culling](../src/visibility.js#L418). [Moving groups](../src/visibility.js#L289) still draw all or none. |
| 37, 41 | Partial | [Replaced prints](../src/prints.js#L77), [shadow resources](../src/depth-map.js#L33) and [peephole textures](../src/peephole.js#L319) have cleanup paths. Many resources live for the session. |
| 39 | Partial | [Grains](../src/grains.js#L21) reuse capacity. Pooling varies by system. |
| 40 | In use | The [texture registry](../src/render.js#L45) and print cache share resources. |
| 42, 69–70, 72, 90 | Outside | The game uses plain JavaScript without React, React Three Fiber or Suspense. |
| 43 | Absent | No general mobile precision downgrade. Test depth, distant surfaces and the smallest player scale before changing precision. |
| 44–45, 47 | Partial | [Material shaders](../src/render.js#L577) use compact inputs and arithmetic masks alongside branches. Some [shadow loops](../src/footfalls.js#L37) depend on active counts. |
| 46, 48 | In use | [Screen effects](../src/photography.js#L113) share channels. [Main-view depth](../src/photography.js#L201) uses reversed floating-point depth where supported. |
| 49 | Partial | Cutouts and opaque surfaces reduce blending, but [glass and transparent effects](../src/render.js#L1830) can still overlap. |
| 50–51, 82 | Outside | The shader and post-processing stack uses GLSL without TSL or the WebGPU pipeline. |
| 52 | In use | [Materials and programs](../src/render.js#L1961) are shared across compatible meshes. |
| 53, 55, 58 | Partial | [Room light selection](../src/illumination.js#L244), [baked occlusion](../src/render.js#L1893) and [shadow selection](../src/render.js#L2267) limit work. Dynamic lighting remains. |
| 54, 57, 60–62 | In use | [Fitted lamp projections and atlases](../src/render.js#L2052) avoid six faces per lamp. [Scheduled updates](../src/hours.js#L316) and [contact shadows](../src/footfalls.js#L31) reduce full shadow renders. |
| 56, 59 | Absent | [Sun tiles](../src/sunlight.js) serve changing light directions. No cascaded shadow maps or environment-based ambient light. Reflections do use a cube map. |
| 63, 67, 71 | In use | The [plain JS loop](../src/main.js#L983) mutates state with elapsed time and [toggles mesh visibility](../src/visibility.js#L298). |
| 64–66, 68 | Partial | Paused or hidden views skip work. The active world animates at rest. [Some allocations](../src/mirrors.js#L173) remain. [Adaptive scaling](../src/main.js#L1021) has the resize issue above. |
| 73 | Partial | [Custom post-processing](../src/photography.js#L138) combines effects without the suggested library. |
| 74–76 | Partial | [Canvas AA is off](../src/render.js#L40) and high performance requested. Default depth remains. The [scene target](../src/photography.js#L211) uses 2× MSAA. Tone operations occur both [earlier](../src/render.js#L1803) and in the final pass. |
| 77, 79–81 | In use | [Thresholded bloom and combined effects](../src/photography.js#L113), [scaled light buffers](../src/photography.js#L259) and a [pixel budget](../src/main.js#L963). |
| 78 | Absent | No final FXAA or SMAA. Swapping AA techniques would change edge pixels. |
| 83 | Outside | The scene is the main experience from launch. There is no below-the-fold viewer. |
| 84, 87–88 | Absent | The [single-file game](../README.md) has no runtime code splitting, worker-based construction or scene streaming. Worker generation could still be tested for startup. |
| 85 | In use | [Startup](../src/main.js#L1347) begins loading critical resources early. |
| 86, 89 | Partial | [Build](../build.mjs#L35) embeds gzipped JS and compressed art. [Startup](../src/main.js#L1329) stages work with progress and yields. No interactive partial scene or CDN dependency. |
| 91–92, 96 | Partial | [Custom counters](../tools/profile/browser.js), [test controls](../tests/probe.js) and [DevTools CPU sampling](../tools/profile/run.mjs#L110) cover parts of these workflows. No stats-gl or lil-gui dependency. |
| 93, 95 | Absent | No project Spector.js capture or mesh BVH. [Tagging](../src/characters.js#L347) already narrows candidates and [touch](../src/touch.js#L97) uses simple bounds. |
| 94, 97, 99 | In use | The [profiler](../tools/profile/browser.js#L7) collects renderer counters, frame intervals and WebGL disjoint GPU timers when supported. Use whole-frame GPU timings on this machine. |
| 98 | In use | [Context recovery](../src/render.js#L2389) shows a notice and reloads on restoration with a repeat-loss guard. This restarts play. |
| 100 | Absent | The [game loop](../src/main.js#L1034) uses `requestAnimationFrame` directly. The profiler hooks that loop. |

## A first asset review

Start with the [pigeon](../src/pigeons.js#L47) and its flock. [Two shared shapes](../src/assets/wildlife.js#L115) account for 1.09 million submitted triangles in the sampled street frames, including reflections **across all their wildlife users**. An oval costs 396 triangles and a feather 72. Even a tenfold reduction in both would remove about 981,000 triangles per frame and could leave every draw call in place. This is why the pilot needs a frame-time test.

1. **Establish the reference.** In [Asset Studio](../README.md#L105), save the pigeon and flock views. Record approach, takeoff, flight and landing in the game. Freeze the seed, pose, lens, lighting and camera path. Keep unseen angles for the final review. Studio lighting differs from the game.
2. **Try an exact change first.** Tag the contiguous instance ranges owned by each bird during assembly. Refit conservative bounds once per pose, including wing travel and shader displacement. For each camera, test whether an entire batch or trailing range can safely be skipped. Preserve instance IDs, order, animation callbacks and picking. Compare [exact replays](../tools/profile/README.md#checking-quality) including reflections, shadows and the other users of these shapes. Reject an unexplained changed pixel.
3. **Test simplification separately.** Have a subagent try progressively fewer oval segments and feather rows at small projected sizes. Keep curvature near the silhouette and joints, and retain the original close-up mesh. Sweep across both switch distances in motion to check for popping. A second reviewer compares randomized A/B clips, stills and difference images at all four player sizes, including 8 mm, zoom, day and night. Label any changed pixels as a perceptual candidate. Keep those variants out of the pixel-identical build.
4. **Measure each step independently.** Repeat matched street and shop pans before and after each change with image capture off. Record mean and p95 frame intervals, GPU elapsed, calls and triangles by camera, resident buffer bytes, packed bytes and build time separately. Keep a simpler version only for a measurable benefit with the agreed visual standard. Record failures too.

## Extending the review to every scene

The local Asset Studio scan (`.local/lab/coverage.tsv`) identified **2,190 builders**. Of those, 1,916 have direct previews, 232 link to a parent and 42 lack a preview. The [catalog](../tools/asset-lab/models.json) contains representative calls. It cannot establish that every placed object, procedural variant or state has been seen.

* Join builder IDs to live placements, scene, variant, shared geometry and material, and the passes that draw them. Include interiors, transit, underground routes and state-dependent objects. Keep missing previews and unvisited states visible in the queue. Review them in the parent or in-game.
* Sort shared builders by measured cost across their consumers, then visit every remaining entry. Give one editing agent ownership of each shared builder and have a separate reviewer check the affected scenes. Track the reference, candidate, measurements, verdict and outstanding coverage per entry. An asset can pass unchanged.
* After the pilot, encode the proven steps in a creation skill. **Design the best version first without a geometry budget.** Save that master and its reference views. Simplify one feature at a time, retain the best accepted version and stop when the next step harms the design or saves too little. Keep exact and perceptual results separate.
