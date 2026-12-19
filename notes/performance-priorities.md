# Searching for Sal performance priorities · 19 December 2026

Start with **empty batches on the street** and **GPU readback stalls indoors**. For faster startup, separate text layout from painting. These address different bottlenecks. No optimization has been applied or benchmarked yet. The counts below measure existing work. Actual savings require a controlled comparison.

## Baseline

Revision `b28301c`. Headless Chrome 159.0.8154.112 on Apple M2 Max using Metal, 1280 × 720 at quality 1, 90 measured frames per case after five warmup draws. All 540 GPU queries returned in the timing run. These are animation callback intervals on one machine. Normal play can reduce resolution under load. The profiler holds it fixed.

| View | FPS | Median / p95 interval (ms) | Frames over 34 ms | Mean main / secondary triangles (millions) |
| --- | ---: | ---: | ---: | ---: |
| Street pan, 1.75 m | 14.3 | 66.7 / 100.0 | 90 | 7.13 / 5.85 |
| Shop threshold, 34 cm | 24.5 | 33.4 / 66.7 | 45 | 2.97 / 2.57 |
| Mail lines, 8 mm | 31.4 | 33.3 / 66.6 | 23 | 5.21 / 0 |
| Apartment at night, 7 cm | 27.6 | 33.4 / 66.6 | 41 | 3.68 / 1.66 |
| Street, fixed camera | 15.1 | 66.7 / 83.4 | 90 | 7.00 / 1.93 |
| Street pan repeated | 12.5 | 83.3 / 100.1 | 89 | 7.13 / 5.85 |

Packaging took **0.34 s**. Building the world in Chrome took **20.77 s**, including 11.52 s for “Brick, glass and eight front doors”, 3.40 s for “Light and shadow” and 2.03 s for “The street”. Defer build pipeline changes. On the street, drawing occupied 66.8 of 68.4 ms of mean callback time. The GPU averaged 37.8 ms and can overlap CPU work. Avoid adding these times or treating submission time as pure CPU cost.

## Ranked experiments

### 1. Skip zero-instance batches before Three.js sets up a draw

**Best first change for street FPS.** In a separate 20-frame street pan, 49,043 of 157,172 main and reflection calls to `renderBufferDirect` had zero instances. That's about 2,452 per frame, mostly reflections. Three.js sets up the program before its final zero-count check. These attempts are absent from the GPU draw-call count.

[Visibility](../src/visibility.js#L279) already hides empty room batches. Extend this to eligible non-room batches per pass. Preserve the original visibility of each object, re-evaluate before [the eye pass](../src/render.js#L2556) and restore it even on failure. Keep gameplay visibility, animation, shadow lists and picking intact. Verify identical submitted triangles, moving people and objects reappearing at pass boundaries. Track setup attempts as well as FPS.

### 2. Remove exposure readback stalls

**Highest priority for intermittent freezes.** In a separate run timing only the readback, the 256-byte `getBufferSubData` call averaged 43.4 ms at the threshold and 36.1 ms in the mail lines. All 27 threshold and 24 mail gaps over 50 ms between consecutive callback starts contained a readback. These are wall-clock start times, separate from the table's browser timestamps. Queued GPU work can contribute to the wait.

[Camera metering](../src/photography.js#L285) already uses an asynchronous read and a fence. First test collecting completed reads before submitting more rendering work, reusing the pixel-pack buffer only after its fence signals. Measure callback-start gaps again to catch stalls outside the game loop. If waits persist, prototype GPU-side reduction and adaptation. Preserve the 8 × 8 sample grid, weighting, cadence and [gain response](../src/illumination.js#L347). Compare gain over time through indoor/outdoor transitions, zoom, shrinking and sudden light changes. Reject a fix that moves the stall or adds exposure lag.

### 3. Upload unchanged shader arrays once per program

Eight shared arrays produced 397,630 uploads in 20 street frames. **393,508 repeated the previous value at that uniform location**. Native `uniform4fv` led street self samples. Measure again after item 1 because their costs overlap.

Start with [shop and yard state](../src/weather.js#L52), [headhouse and sun matrices](../src/render.js#L549), then [foot and moving-shadow data](../src/footfalls.js#L15). Cache exact uploaded values or use explicit versions per linked program and context. Invalidate on relink, pass-specific changes and context restoration. Values mutate in place. Object identity alone is unsafe. Keep per-material ink separate. Verify switches, shadow motion, sunset and reflections. Fewer calls may expose a GPU bottleneck.

### 4. Fit handwritten text without painting discarded versions

**First startup experiment.** [`scribe`](../src/handwriting.js#L344) took 5,573 of 12,480 non-idle startup self samples. A counter run found 1,312 of 9,286 line draws inside fitting loops in [48–50](../src/small/kit-48-50.js#L36), [49–51](../src/small/kit-49-51.js#L39) and [the halls](../src/halls/sheet.js#L20). Another opportunity is [canvas sizing](../src/render.js#L79). At least 817 canvases were painted twice at increasing widths. Their first passes totaled about 2.13 s, including necessary measurement. The two counts overlap.

Extract measurement from [`write`](../src/handwriting.js#L538) and paint only the selected size. Keep the exact metrics that feed `finest`, including trial text, or the atlas resolution can change. Preserve seeds, line breaks, pressure, paper grain and strikeouts. Compare final atlas pixels, dimensions and zoomed lettering. Only then extend the approach to canvases whose painters have no other side effects.

### 5. Cull large static batches separately for each camera

[Mirror crops and staggered refresh](../src/mirrors.js#L98) already exist. In four sampled street frames, padded instance boxes outside the four side planes accounted for about 1.33 million main and 0.86 million reflected triangles per frame among the batches checked. This geometric estimate excludes moving rigs and small batches. It cannot prove visibility for shader-displaced vertices.

Test coarse spatial bounds on the largest static box, pole and ledge groups first. Keep a batch when uncertain. Preserve [instance IDs used by wood grain and depth bias](../src/render.js#L600), picking handles, ordering, animation margins and the reflected camera's own frustum. Never cull shadows from the eye's viewpoint. Check slow pans, grazing angles, doorways, close zoom and reflections for popping. Reject splits that increase submission time more than they save.

### 6. Reuse transforms and room draw lists during lamp baking

The [lamp atlas](../src/render.js#L2067) received 1,083 scene renders during startup. The scene had 13,264 top-level children at readiness. Three.js updates scene transforms on each render even when most children are hidden. Lamp shadows accounted for 939 startup samples attributed to the nearest game caller.

Update static transforms once during the synchronous bake and submit only the relevant room casters per tile, following the existing [sun lists](../src/render.js#L2235). Retain distinct street, stair and floor rules, camera updates and all shadow texels. Restore scene state and compare complete depth atlases including cutouts, thin rails and both sides of doors.

### 7. Reduce backing storage without shrinking textures

The profiler’s estimates for textures, buffers and renderbuffers totaled **523–529 MB** across the timing run, already above the [500 MB resource target](../README.md#building-and-checking-the-game). This estimate omits some allocations. Avoid summing browser heap, backing stores and GPU estimates into a process total. A repeated street pan ended within 1.8 MB of its first tracked GPU total. These short runs cannot establish a leak.

- Inspect [print promotion](../src/prints.js#L53) first. Estimated image backing rose from 38 MB on the street to 83 MB underground. [`hallPostSheet`](../src/halls/sheets.js#L8) alone held 23 MB there. Track whether promoted canvases are actually uploaded. Defer unused repaints only if the same full-size pixels are ready before any eye, zoom or mirror can sample them. Check for new first-use stalls.
- The [lamp](../src/render.js#L2097), [sun](../src/render.js#L514) and [window](../src/daylight.js#L23) maps sample depth. Their single-channel color attachments cover 32.9 million texels, roughly 33 MB nominally. Investigate a depth-only framebuffer path with a compatibility fallback. Three.js currently expects a color texture. Confirm actual allocations separately because the budget meter misses `texImage2D` color storage. Keep depth precision, comparisons, dimensions and clear behavior unchanged.

## How to verify a change

Follow the [profiling skill](../skills/profile-game/SKILL.md). The timing table uses `--no-cpu`. I collected CPU stacks and extra counters on a frozen working copy based on `601f306` while edits were underway. Its game sources differed from `b28301c` only in faces, hair, tailoring and wardrobe. That copy took 19.70 s to load and ran the first street pan at 14.1 FPS without CPU sampling. The ranking held across both copies. Additional private instrumentation counted work over 20 frames per case and timed readbacks over 90 frames per case. The counter run is unsuitable for measuring speedups. This machine’s captures are under `.local/profiles/audit-shH299/` in `b28301c`, `timing`, `sampled`, `counters` and `readbacks`. The private probes live in `diag` and `waits`. These artifacts are ignored by Git.

```sh
node tools/profile/run.mjs --views views.json --no-cpu --out .local/before
# Change one thing, then replay with the same settings.
node tools/profile/run.mjs --views views.json --no-cpu --out .local/after --baseline .local/before
```

Use fresh output directories and the same machine. Confirm a repeatable improvement in the relevant metric and recheck the other views. Review paired PNGs, test moving scenes in a normal build and run the [game checks](../README.md#building-and-checking-the-game). Keep resolution, geometry, motion, shadows, reflections, audio and interaction fidelity fixed. Timing and animation can change a few pixels even in control runs.

<details>
<summary>Six-case views.json</summary>

```json
[
 {"name":"street","x":-0.474,"z":9.43,"yaw":0,"pitch":0,"n":0,"level":0,"pan":1.2},
 {"name":"threshold","x":-3.45,"z":12,"yaw":1.5708,"pitch":-0.42,"n":1,"level":0,"pan":-0.6},
 {"name":"mail","x":-11.547,"z":7.6,"yaw":0,"pitch":0,"n":3,"level":-0.155},
 {"name":"flat-night","x":17.031,"z":-20.792,"yaw":3.48,"pitch":-0.28,"n":2,"level":4.1,"hour":22,"pan":-0.8},
 {"name":"street-still","x":-0.474,"z":9.43,"yaw":0,"pitch":0,"n":0,"level":0},
 {"name":"street-repeat","x":-0.474,"z":9.43,"yaw":0,"pitch":0,"n":0,"level":0,"pan":1.2}
]
```

</details>
