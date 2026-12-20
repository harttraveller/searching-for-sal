# Street rendering and asset review · 19 December 2026

This continues the [street investigation](street-performance.md) and [Three.js audit](threejs-audit.md). The 60 FPS target requires 16.67 ms per frame. All timings below use Chrome 159 on the M2 Max with Metal-backed WebGL 2. The full game still exceeds that budget.

**Kept in the playable WebGL build** · Resize only just before drawing, share byte-identical index and UV buffers, and index identical vertices on rounded boxes. These geometry changes saved **7,381,312 tracked buffer bytes (6.5%)** without removing triangles. The accepted replays matched the unchanged controls in both suites. Repeated captures have shown small differences, documented below. This is a measured memory improvement. Street frame time remains far above the target.

## Black flashes

The [frame loop](../src/main.js#L1027) keeps the original slow-frame thresholds and scale factors. Canvas size changes are now pending until [the next draw](../src/main.js#L822). This also keeps the last picture visible behind a paused menu during a window resize.

The original 1920 × 1080 capture showed three cleared frames. After rebuilding, all **305 captured images retained the street**, including all three changes to 1612 × 907, 1354 × 762 and 1137 × 640. No context loss or script error occurred. This fixes the specific three flashes in the earlier report. Repeated flashes after the third change would need separate diagnosis. The release's existing adaptive resolution still reduces image resolution under sustained load.

Two unchanged nine-view controls matched, and the resize change matched all 54 frames at fixed quality, including raw pixels, composed screens and exposure. This replay disables adaptation. The 1080p capture and the [new regression test](../tools/claude/checks/resize.mjs) exercise the branch independently.

The regression test drove the release with 50 ms frame steps. The three adaptive draws and the first draw after resizing a paused window each retained all 256 sampled pixels. The paused canvas kept its previous backing size until play resumed.

## Reflections and wildlife

Each profile uses five warmup draws per view, audio enabled, 1280 × 720, quality 1 and V8 sampling off. Each row below covers 90 frames per view. The two controls bracket the four isolated candidates. Frame timing varies even with identical source. Read the timings within their series. GPU elapsed overlaps the main thread.

| Candidate | Street FPS | Street p95 ms | Street GPU mean ms | Street M triangles/frame | Shop FPS | Shop p95 ms | Mail FPS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Before resize fix | 14.1 | 83.4 | 37.7 | 12.859 | 25.2 | 83.3 | 39.1 |
| Resize fix, first control | 13.9 | 83.4 | 38.7 | 12.887 | 24.3 | 66.8 | 40.0 |
| Clip moving tails per exterior reflection | 13.6 | 83.4 | 38.8 | 12.554 | 23.9 | 100.0 | 38.9 |
| Cache shared lighting uniforms per mirror | 14.1 | 100.0 | 38.7 | 12.826 | 26.3 | 100.0 | 39.4 |
| Trim moving tails for the eye | 13.2 | 100.0 | 41.7 | 12.737 | 24.7 | 83.3 | 38.6 |
| Eye trimming plus packed wildlife in mirrors | 13.8 | 83.4 | 39.2 | 12.317 | 24.5 | 83.3 | 37.5 |
| Resize fix, repeat control | 13.9 | 100.0 | 38.9 | 12.858 | 23.5 | 83.3 | 39.1 |

**None of these four trials shipped.** The first used the actual oblique mirror frustum and live pose. It removed 74 secondary calls and about 358,000 triangles per street frame. Shop p95 rose, and 28 of 60 camera frames differed. Lighting caches improved one shop mean but worsened its tail and needed private renderer hooks. The packed wildlife trial saved about 570,000 street triangles and 1.17 million at the shop. It left nearly all calls and changed five camera frames. The eye-only and cache trials were dropped on timing alone. Freezing reflections remains a deliberately altered diagnostic from the first report.

A fifth trial reused world transforms across all cameras within one frame. The first run reached 10.0 FPS on the street and 11.4 in the shop during a period of higher GPU times. The repeat versus a fresh control measured 10.1 vs 9.7 street FPS, 14.8 vs 16.9 shop FPS and 26.1 vs 25.5 mail FPS. Four camera frames differed. This was too uncertain to keep.

### What happens when we simplify the pigeon?

A subagent built three cheaper versions and reviewed the pigeon, its flock and the squirrel. We compared frozen poses, including approach, takeoff, flight and landing. The original was restored after each comparison. All 15 original repeats matched. **All 45 simplified comparisons changed pixels.** In the image below each row runs from the original to mild, medium and lean. Open the image to inspect the overlapping feathers.

![Pigeon flight and rest at four mesh densities](image/wildlife-comparison.png)

| Studio geometry | Original | Mild | Medium | Lean |
| --- | ---: | ---: | ---: | ---: |
| Triangles per oval | 396 | 288 | 168 | 80 |
| Triangles per feather | 72 | 56 | 40 | 16 |
| Whole solo pigeon scene | 12,592 | 10,272 | 7,808 | 5,216 |
| Changed pixels in flight | 0 | 6,203 | 11,927 | 18,905 |
| Changed pixels at distance | 0 | 464 | 915 | 1,367 |

Lean feathers alone changed 18,446 pixels in flight. Lean ovals alone changed 459. Cream gaps opened between feathers and the wing tips sharpened. The lean squirrel's ear and eye rim changed. A future perceptual trial could preserve the feathers and target ovals separately.

In separate in-game builds, the same variants were allowed only for small projected batches. The 45-frame street runs measured 11.8, 14.4, 14.4 and 14.2 FPS respectively with 12.815, 12.595, 12.354 and 12.116 million triangles per frame. Shop results were 16.7, 24.3, 25.5 and 24.8 FPS. The unmodified game also reached 14.1 and 25.2 earlier, and street GPU times fell from 51.8 to about 39 ms across the series. The faster results did not increase with the triangle savings. Do not attribute the entire timing change to geometry. The playable game retains the original wildlife at every distance.

## Whole-world geometry review

The [per-builder table](asset-review.tsv) is sorted by full-detail construction cost. Reproduce it with the [asset review commands](../tools/profile/README.md#asset-review). The [creation skill](../skills/create-assets/SKILL.md) describes how to use the table, build a master, simplify in stages and review the result independently.

* The new trace found 2,281 builders in the world construction stages and another ten when including the sky, actors and Sal. Of **2,291 builders**, 2,290 own or contain mesh placements, including initially empty pools. The other registers a callback. The scan counted 13,040 named batches, 343 separate scene meshes and four point effects. The previous 2,190-entry scan was stale. Seven old entries moved and five were no longer called during construction.
* The trace found **2,676 distinct mesh geometries**. The full-detail triangle estimate across 605,594 placed instances was 37.21 million. This includes scene meshes and initial counts. In-game culling, detail changes, scheduled effects and repeated passes produce different numbers. Parent builders and shared surfaces overlap, so totals must come from placements and unique buffers.
* The 15-view, 60-frame [camera replay](../tools/profile/cameras.json) actually submitted 8,101 named batches tied to 1,984 builder rows. The replay includes apartments, a threshold, walking, night reflections, zoom, the street and mail lines. A batch counter cannot prove that every member was visible. A missing count does not imply an unused asset. Separate scene meshes lacking a unique batch ID are excluded from this join. The remaining unobserved paths and variants still need scene-specific inspection.
* Tested three grid resolutions on each of 2,658 eligible geometries, **7,974 trials**. The other 18 were single triangles, empty or invisible projections, zero extent or specialized instancing. The screen retained 787 shapes with some smaller candidate matching seven 32 × 32 masks. After 24 further directions with subpixel shifts only **330** still had a candidate. These would save an estimated 182,989 full-detail triangles across all placements, about 0.49%, even if every candidate were approved. No proxy was promoted from this test.
* Just one surface achieved a tenfold reduction with all silhouettes intact. The [curb ramp](../src/street-furniture.js#L429) called `ramp19` fell from 1,832 to 136 triangles. A separate 1 cm grid of height samples found up to 16.7 mm of surface error on one ramp and 11.3 mm on its counterpart. Both exceed the smallest player's height. The original walking surface stays.
* This is an automated structural and silhouette review of the constructed assets. The wildlife, ramps and shared buffers received deeper review. It is not a manual, lit, animated approval of every asset in every state. Studio has representative calls only. The table keeps special cases and missing previews visible.

## What the vertex checks caught

The [indexing experiment](../src/index-surface.js) joins identical complete vertices on static, non-indexed surfaces. The scan found 315 such surfaces used in 6,772 placements and 523 builder rows including parents. Their 285,708 vertex records compacted to 154,008. Expanding all indices reproduced every input word in the original triangle order, including signed zeros, UVs and normals. The estimated net saving was 3,642,984 bytes, and tracked buffers went from 113.5 to 109.9 MB.

**The unrestricted version failed the image check.** On the ordinary 54-frame replay it changed one screen pixel by one channel level. On the first 60-frame camera replay, 17 pixels across eight frames changed by one level. An unchanged Chrome control itself differed on three frames. A second comparison with that control still found 13 pixels across five frames. Two separate indexed runs matched one another. Software Canvas 2D with Metal WebGL reproduced changes in the same five raw frames. The composed screenshots also varied separately. Limiting the trial to extrusions alone reproduced the five affected frames. No pixels were masked. This is evidence to reject the broader change even with identical vertex inputs.

The [buffer-sharing pass](../src/pool-surface.js) instead reuses existing, immutable index or UV attributes across the registry. A short hash narrows the search, then a full byte and layout check determines whether to share. Position and normal data stay independent. The pools last for one assembly and the participating geometries have a common lifetime. If any consumer starts modifying or disposing a shared attribute independently it must first take its own copy. The four deformed curb ramps alone save 59,232 bytes this way without changing their walking surfaces.

Sharing alone affected 1,497 surfaces with 91,659 placements and saved **4,955,008 bytes** in the scan. The live allocation meter reported the same saving on two runs. Of the affected surfaces, 999 appeared in named batches during the 15-view replay. The sharing change matched 60/60 camera frames and 54/54 general gameplay frames, with zero changes to pixels, display size, quality or exposure.

The narrower indexing candidate touched only 213 rounded-box surfaces with 5,915 placements. Of those, 187 appeared in the sampled named batches. Combined with sharing, it matched 60/60 camera frames but an initial general replay differed on 21 of 54 frames, comprising 87 screenshot pixels by up to two channel levels. The table records both candidates separately.

**Final verification.** Rerunning that same build in isolation matched the original general control on **54/54** frames, including raw WebGL, the HUD, resolution, quality and exposure. The **60/60** camera match was against the sharing build, itself an exact match for the unmodified camera control. No thresholds or masks were applied. The earlier 21 differences did not reproduce, and their cause remains unresolved. These checks establish exact matches on these replays, not guaranteed identity on every run or view. The unrestricted indexing experiment reproduced its differences and stays out.

The release passed walking, sound toggle, 3× zoom, shrinking, growing and pixel mode. All 92 hiding spots and the full route, collision, stair, doorway, mail, subway and eight character pose checks passed. All 36 Node tests passed. See `rounded-camera`, `pool-camera`, `standard`, `rounded-replay`, `rounded-validation`, `reference`, `resize-check.log` and `checks.json` in the local evidence.

### Memory and frame time

These 90-frame runs used the same 1.2-radian pan. **Buffer usage repeated reliably. FPS did not.** In two controls the street averaged 10.4 and 10.7 FPS. Sharing buffers alone measured 14.5 and 10.1 FPS with identical allocation counts. Its GPU mean swung from 38.0 to 67.5 ms. These runs support a memory saving. They cannot establish a sustained FPS gain or isolate a small startup cost. The tracked buffer column excludes textures and render targets.

| Version in run order | Buffer MB | Packaging ms | Startup s | Street FPS / p95 ms | Shop FPS / p95 ms | Mail FPS / p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Control C | 113.53 | 418 | 21.35 | 10.4 / 116.7 | 16.6 / 100.0 | 23.3 / 100.1 |
| Shared index and UV buffers | 108.57 | 367 | 20.12 | 14.5 / 83.4 | 18.7 / 133.4 | 15.6 / 166.6 |
| Index extrusions only | 112.12 | 362 | 23.46 | 9.8 / 150.0 | 12.7 / 133.3 | 22.8 / 116.6 |
| Control D | 113.53 | 384 | 20.98 | 10.7 / 116.7 | 16.5 / 100.0 | 27.7 / 83.4 |
| Shared buffers and indexed rounded boxes | 106.15 | 362 | 21.31 | 10.8 / 133.3 | 16.4 / 116.6 | 24.4 / 100.0 |
| Shared buffers repeat | 108.57 | 354 | 21.14 | 10.1 / 133.3 | 15.8 / 100.1 | 25.0 / 100.0 |

## How to reproduce

Run the [profiling commands](../tools/profile/README.md) from a stable checkout. Use `--frames 90 --no-cpu` for timing, `--exact --views tools/profile/replay.json --frames 6` for the general replay and `--exact --assets --views tools/profile/cameras.json --frames 4` for camera coverage. Give each candidate and unchanged repeat its own output and pass the matching control with `--baseline`. Keep software Canvas 2D controls separate.

Local evidence lives under `.local/profiles/round3/`. The resize captures use `before`, `resize`, `reference`, `repeat`, `resize-exact` and `resize-cast.json`. The reflection and wildlife experiments use `pose-time`, `shared-time`, `eye-time`, `packed-time`, `control-time`, `transforms-time`, `transform-b` and `wild-*`. Studio PNGs and counts are under `.local/wild-work/captures/`. The construction scan and optional draw join use `.local/lab/geometry.json` and `.local/profiles/round3/cpu/assets.json`. The measurements above describe this machine and these camera paths.
