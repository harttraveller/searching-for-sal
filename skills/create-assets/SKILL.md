---
name: create-assets
description: Create, refine or simplify a Searching for Sal game asset. Use when building a prop, character, vehicle or environment detail, or reviewing an existing builder for geometry and memory savings without compromising its design.
---

# Create and simplify an asset

## Design the master

Build the strongest design first, without a geometry budget. For an existing asset, start from the approved version. Keep the silhouette, scale, materials, lettering, joint locations and interaction cues intentional. The player can shrink to 8 mm and can zoom. Tiny details can become landmarks.

Keep independent builders in `src/assets/` and placement in the owning scene. Preserve existing builder names and review IDs when extracting code. See [Asset Studio](../../README.md#updating-the-library) for prerequisites, aliases, wrappers and catalog refresh. Preserve deterministic random consumption, animation callbacks, picking and collisions.

Run `npm run assets` and use **Copy view** to save the camera, time, display settings and interaction state. Capture reference views in the game too. Studio has different lighting and a copied URL cannot reproduce every stateful sequence. Save a reproducible master in a separate snapshot before simplifying it. Keep the master out of the shipping bundle when only the optimized version is needed.

## Measure and iterate

1. Follow [profile-game](../profile-game/SKILL.md). Run the [geometry review](../../tools/profile/README.md#asset-review) to identify shared shapes and all their users. Match the flagged geometry to the actual builder arguments, placements and cameras. A Studio preset may show a parent or a different variant. Count triangle submissions, draw calls, buffer bytes, packed size and build cost separately.
2. Give one editing agent ownership of each affected shared builder. Have it work on a private candidate, one change per comparison. Start with exact savings such as shared geometry, identical indexed vertices, redundant attributes or safely invisible work. Preserve normals, UV and color seams, winding, instance IDs, draw order and shader inputs. Never weld a moving buffer solely because vertices match at rest.
3. For perceptual trials, simplify concealed and nearly flat regions before silhouettes. Try successively fewer profile sections or subdivisions. Protect joints, cutouts and highlights. Keep a full close and zoom representation and test projected-size transitions in both directions. Treat a tenfold reduction as an experiment.
4. Compare the candidate to the original master at every step. Keep the best acceptable step. Stop when further savings are negligible, the design changes or frame pacing suffers. Passing the small silhouette screen is only a reason to inspect a candidate.

## Review independently

Have a second agent review randomized A/B stills and motion without telling it which is cheaper. Include held-out angles, day and night, movement, reflections, shadows, zoom and all relevant player sizes. Check at least one other consumer of shared geometry. Check picking, interactions, collisions and sound in the game. Compare the same animation instant and seed. Look for flicker, lost layering and seams as well as changed outlines.

For walkable or layered surfaces, measure depth, contact and clearance on both sides of each join at the smallest player scale. Compare with the gameplay height or collision function as well as the master. A curb can match every sampled outline while moving the pavement farther than the player is tall.

Check that the affected placement was drawn in the needed passes. Use the profiler's exact controls and qualify pixel identity by tested coverage. A changed pixel means the candidate belongs in the perceptual results unless the difference is traced to an unstable control and a clean comparison confirms parity. Keep perceptual changes separate when exact output is required. Run matched performance tests separately from screenshots. Report the master, variant, affected scenes, measured deltas, reviewer decision, any unresolved coverage and the reason for keeping or discarding it. An unchanged asset can be the best result.
