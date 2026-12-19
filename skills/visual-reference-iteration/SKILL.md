---
name: visual-reference-iteration
description: Use a generated edit of a screenshot as a visual target for improving lighting or assets in a running game or 3D scene. Use when asked to reproduce a reference in-engine or iterate with matched screenshots.
---

# Improve a scene from an edited screenshot

Use the chosen frame to diagnose a problem. Implement the fix across the game wherever that behavior applies. Judge success by improvements in other scenes as well as the reference view.

## Establish the original view

1. Find the screenshot and any existing edited target. Reuse an accepted target. For a concept-only request, create or reuse the edit, compare it with the original and stop without changing the project.
2. Reproduce the original in the running project. Save a camera preset or replay command with position, rotation, field of view, viewport, render scale, time, seed, light switches and relevant animation state. Allow exposure and temporal effects to settle for the same interval on each run.
3. If the camera is unknown, match foreground and distant landmarks against the original. Correct framing and perspective before judging light or proportion. Record any remaining mismatch. Save an unmodified baseline capture and identify the build.
4. Reserve several other views for validation before tuning. Include related views with different geometry, materials or scales and unrelated scenes that should remain stable. Capture their baselines too. Keep at least one of each out of tuning until the final check.

## Create a fixed target

Use an authorized image editor such as ChatGPT ImageGen or Nano Banana. Attach the screenshot as the edit input. Exclude unrelated desktop content and sensitive overlays. Check authorization before sending private material to an external service. If editing is unavailable, provide the prompt and explain which comparisons remain possible.

Adapt one prompt to the visible scene. Request a single full-frame image at the original aspect ratio.

**Lighting**

> Relight this exact frame. Preserve the camera, geometry, textures, art style, object placement and time of day. Let the existing desk bulb illuminate the tools and work surface. Show natural falloff toward the far edge, soft contact and cast shadows consistent with the bulb, reflections on brass and glass, and subtle light bouncing off the wood. Keep the background readable. Preserve the shaded side of the lamp. Add no new fixtures or filters.

**Assets**

> Improve only the watchmaker’s lamp in this screenshot. Keep the camera, lighting, surrounding objects, scale, mounting points and game style fixed. Refine its silhouette, joint construction, edge thickness and material finish so it reads clearly at gameplay distance. Preserve the moving parts and labels.

Save the input, prompt, service and chosen edit together. Check for invented lights, moved objects, changed lettering and impossible shadows. Discard misleading changes. If the composition drifts too far, retry from the original with narrower instructions. Keep the target fixed while iterating.

## Iterate in the running project

1. Compare **original, target and current build** at the same display size. Rank visible gaps by impact. Define a check for each. For example, compare the brightness of wood under the bulb with the same wood at the desk edge, then check the direction of the jar shadows. Avoid pixel scores across redrawn details.
2. Trace the largest gap to its cause. Change one related group of parameters, shaders, materials or meshes. Fix the shared implementation, deriving behavior from source properties, geometry or materials. Avoid branches keyed to camera position, scene IDs, screen coordinates or the target frame. Never substitute a baked copy of the reference.
3. Rebuild, verify the new build loaded, replay the saved view and inspect a fresh screenshot. Record the change, improvement and regression. Keep the strongest version. Repeat until the priority checks pass or further changes stop helping. Explain any remaining constraint.
4. Critique the result from another angle and in motion. Toggle the light, vary the hour, and look for leaks, clipping, flicker and lost detail. For assets, check scale, collisions, articulation and distant views. Recheck effects the user wants preserved. When independent reviewers are available, give them the images and ask them to be harsh critics. Ask one to identify the most visible gap against the target and another to look for regressions elsewhere. Verify each finding in the running project.
5. Replay the reserved views. Verify that the same improvement appears on other instances and unrelated scenes retain their intended appearance. If a regression appears, revisit the shared rule and test fresh views before accepting it.
6. Compare warmed frame times on the same hardware, route and resolution. Track startup and memory if the change adds baking or textures. Flag adaptive resolution changes that mask a slowdown.

Deliver the working result, a labeled comparison with genuine engine captures, reproduction steps, measured costs and remaining differences. Clearly identify the generated reference.
