# Searching for Sal

Open [index.html](index.html) in a browser with WebGPU and hardware acceleration enabled. The game runs directly from the file, with no server or internet connection. If the browser cannot provide a hardware device, try a recent version of Chrome or Edge with hardware acceleration enabled.

On Windows, choose **Load game** to begin. A checkbox lets you limit the picture to about 720p for this session. **Stop loading** or **Escape** stops further startup work. If the game has frozen your computer before, leave the game closed while we [check the Windows issue](notes/windows-startup.md).

Find the cabbie in a yellow checked shirt and a flat cap. Click Sal’s portrait to choose a difficulty. A new search picks a hiding spot at random and avoids repeating the last one. All shops and apartments are available on every difficulty.

| Difficulty | Sal’s height | Hiding spots | Player height for tagging |
| --- | --- | --- | --- |
| Easy | 1.73 m | 17 | Any |
| Medium | 31.6 cm | 22 | 34 cm or smaller |
| Hard | 6.4 cm | 53 | 7 cm or smaller |

## Controls

| Input | Action |
| --- | --- |
| WASD / Shift | Walk / run |
| Click, then move the mouse | Look around. Esc opens the menu and releases the mouse. Drag or use the arrow keys for an alternative. |
| Q / E, wheel or − / + | Shrink / grow. Step clear of low furniture and door frames before growing. |
| F at a handhold | Climb a ladder, pull up to a worktop or follow a cable. Press again during the climb to reverse. |
| F or click | Use what the center dot is on: a door, a drawer, a tap, a light switch, a lamp, a fridge, a telephone, a lift's rope. The line at the bottom of the screen says what F will do. The dot opens into a ring on a thing that will answer from nearer. On anything else F raps it with a knuckle, and wood, glass, iron, china and cloth each sound like themselves. The same key tags Sal. |
| Z, double-click or a two-finger click | Look closer, ×3. The wheel goes on to ×5 and ×9 and back. Z again lets go. |
| H | Ask a neighbor, then reveal the place, then show directions. Press again to hide the route. |
| V | Hide or restore the interface |
| P | Toggle pixel art |
| R | Return to the start without moving Sal |
| M | Toggle the city soundscape |
| Menu | Pause, toggle street motion, read the controls or start a new search |

The menu also lists the achievements earned on this visit. They are kept for the visit only. Nothing is written to the browser.

On a touchscreen, use landscape orientation. Move with the left pad, swipe to look, use − and + for scale, and tap Sal to tag him.

## Filing notes while you play

```
node tools/reports.mjs
```

Play at the address it prints, [127.0.0.1:4747](http://127.0.0.1:4747/). A line at the top shows where you stand, which way you face, the frame rate and when the file was built. Press B to file a note about the view in front of you. Type what is wrong or what would make it better, press Tab to change the kind (broken, issue, regression, idea, love) and Enter to save. Shift+B saves the view with no words. Esc cancels.

Each note lands in `notes/reports/` as a page and a picture. The page records your words, where you stood, what the centre dot was on, the round, the settings, any faults from the console and a line that retakes the same view. Pass `--dir` to choose another folder. The catcher serves `index.html` afresh on every load and the top line says when a newer build is ready.

Without the catcher, add `?debug` to the address of `index.html`. B works the same way and the two files download.

### Revisiting a report

In the running game, press **T** or click **Retake** on the debug bar. Paste the JSON, the **Retake** line or the entire Markdown report and press **Enter**. The game holds the view at the recorded street time. Press **B** to file a follow-up, **Space** to play from there, or **T** then **Enter** to repeat the last jump. **Esc** cancels a paste.

You can also append `#retake=` followed by the JSON to the current address without reloading the world. For example, this opens a view outside 44 Hudson.

```text
index.html#retake={"x":0.226,"z":9.409,"yaw":0.112,"pitch":-0.222,"n":0,"level":0,"t":35.2,"hour":17.18101,"pixel":false}
```

For a link that loads the game from scratch, `?retake=` works too. When building a link in code, use `encodeURIComponent(JSON.stringify(view))` for the value. In the debug console, call `window.retake(view)` with the object itself or `window.retake()` to open the paste box.

Retakes restore the position, facing, size and recorded view settings in the current world. Earlier reports may lack the exact eye height, zoom or daylight. Doors, switches and other interactions keep their current state. If a spot is now blocked, the camera stays there for inspection and looks for safe footing when you resume.

The [December field report review](notes/report-review.md) links each of the first 100 reports to its picture and records what changed.

## Exploring the block

Press **P** or choose **Pixel art** in the pause menu to switch views mid-game. To start in pixel art, open `index.html?pixel` or add `&pixel` to an existing query such as `?debug&pixel`.

Try Q three times. You can walk at 1.75 m, 34 cm, 7 cm and 8 mm. Motion and sound slow down as you get smaller. The search timer and daylight cycle keep the same pace at all four sizes. Audio starts on the first movement or look gesture. Press M to mute it. The [recording credits and edit list](docs/field-recordings.md) cover the CC0 New York soundwalk, subway, café and other location sounds.

Most things a hand would work answer it. Doors open and shut. A few are locked, and the gap under a locked door is wide enough at 7 cm. Each apartment door has a viewer at eye height. From the room it shows the hall, and from the hall it works backwards, as a real one does. Switch plates work the ceiling lights and every lamp is its own switch. Drawers, cupboards, fridges, taps, ovens, tills, telephones, radios and record players do what they do.

Each house has a freight lift at the back of its stair hall, put in between 1897 and 1926. Call the car from a landing with the bell cord or the button, raise the gate, step in and work the rope, the car switch or the buttons. A small visitor uses the toe plate by the gate.

The search starts at 5:05 pm. The sun sets about five minutes into a walk and it is dark after nine minutes. The street lanterns come on one by one and the households light their lamps. The toy shop shuts at seven, the market at eleven and the Night Owl at three. A shut shop keeps one lamp on at the back. It’s 10:30 pm after thirteen minutes of play. Dawn begins around minute seventeen and a full day takes just over thirty-nine minutes.

At the top of the stairs, step out onto the roof. You can cross to the other buildings on your side of the street. At 44, 47 and 51 you can climb the tank ladder and walk onto its cap. Press F to retrace your steps down the ladder. Each building also has a yard beyond the back stairs. Some service doors are shut and leave a small gap.

For a first walk, look for a concert listing at the newsstand, then see where the band ended up. Bring the volume up near a clock. Try the piano or the meter when the action prompt appears. You can follow the lives of the neighbors without starting a new search. Their letters, belongings and appointments stay where they were when Sal moves.

<details>
<summary>How to reach the upstairs rooms</summary>

Four entrances face Hudson Street. The other four are through the shops. Some flights turn back at a half landing. Look for apartment doors on the landings, including two facing each other in a small vestibule above the Night Owl. Slide under a closed door at 7 cm or 8 mm and step clear before growing.

</details>

<details>
<summary>Where the brass envelopes lead</summary>

At 8 mm, look behind the oven at Luca’s for a brass envelope under a bent vent cover. Face the opening from the shop and walk beneath the lip. Follow the ramp down. A current helps you along the long stretches of pipe between stops. Each side has four stops. The junction between the middle shops takes you across the street. Look for a different sound as a capsule passes overhead. To leave a stop, line up with its striped runner and walk up the ramp.

</details>

<details>
<summary>Three places to change scale</summary>

* Go through the striped awning in Tiny Town at 7 cm. The floor model has four stories. The ground-floor toy shop in the model contains a smaller copy with a door that opens at 8 mm.
* By the bakery window, find a missing square of violet pavement glass. Descend at 7 cm or 8 mm. The flour bin gives you a way onto the long handle of the peel.
* Walk over one of the numbered street grates at 7 cm. Follow the prompt down and grow on the platform. The express comes once a minute on the world clock. If you stay small, look for a drain marked SIG 12 and a cable. The same key takes you back up. The post line has a hatch to the station too.

</details>

The [art studies](docs/studies.md) describe the photographs used for reference and the two original generated textures. The [resident directory](docs/residents.md) links to 36 two-page stories. The [building plans](docs/plans.md) list the entrances and architectural references. Run `node docs/portraits.mjs` for a stand-alone, printable reading edition.

## Reviewing one model

Run `npm run assets` and open [Asset Studio](http://127.0.0.1:4748/). Only the selected model is built. Set `ASSET_PORT` to change the port.

For new models and simplification work, follow the [asset creation skill](skills/create-assets/SKILL.md). The [geometry review](tools/profile/README.md#asset-review) measures shared surfaces across builders and checks cheaper alternatives.

- Press **/** or click **Browse**. Search by name, file or function. Filter by category, motion, actions or review status. **Hide simple parts** skips static builders with fewer than four parts. Use **↑** and **↓** then **Enter** to open a result. Outside search, **←** and **→** cycle through the filtered list. **Clear** resets the filters.
- Press **P** to pass or **F** to fail. Each mark saves immediately and opens the next unreviewed match. The footer shows how many are left. **Backspace** undoes the last mark and returns to that asset. Use the status menu to change or clear a mark without advancing.
- In **Browse**, combine **Unreviewed**, **Passed** or **Failed** with the other filters. When reviewing a specific set of marks, P and F advance through that set. Existing **Reviewed** and **Revisit** marks remain separate.
- Marks are stored in this browser for the current server address and port. Use **Browse → Export reviews** to download all marked assets as JSON, including their IDs and source files. **Clear** only resets filters.
- Try the [pigeon](http://127.0.0.1:4748/?asset=pigeon) or [squirrel](http://127.0.0.1:4748/?asset=squirrel). Click **Approach** to move a simulated visitor close enough to startle it. **Follow** tracks the animal. **Step away** moves the visitor back. **Reset** starts the behavior over.
- Play or scrub the [gerbil engine](http://127.0.0.1:4748/?asset=gerbil-engine), [passing train](http://127.0.0.1:4748/?asset=subway) or [Sal](http://127.0.0.1:4748/?asset=sal). Try a door on [Sal’s cab](http://127.0.0.1:4748/?asset=car-sal), the [lamp switch](http://127.0.0.1:4748/?asset=lamp) or a key on the [piano](http://127.0.0.1:4748/?asset=piano). Sound is optional.
- Drag to orbit, Shift-drag to pan, scroll to zoom and press **Home** to fit. Use the view buttons, grid, wireframe and background switch for detail work. The footer identifies the source.
- **Copy view** pauses playback and copies a local URL with the model, camera, time, display settings and door or drawer positions. Share it with feedback. Save a change to the model or an import to reload the same view. A compile error appears in the tab and clears on the next successful build.

Use the same local port and source revision when sharing a link. The studio uses the game's geometry and materials with separate lighting. Walkers stay in place. A link cannot replay a sequence of interactions, and a time slider cannot rewind every stateful animation. Check placement, collisions, shadows and interactions that need other parts of the world in the full game.

### Splitting a review

1. Run the same project revision and port. Open **Reviewers** and choose **Hart** or **Adam**. Both browsers divide the same full catalog before skipping local marks. This keeps the queues separate even when one browser has more saved reviews.
2. Compare the **Split** codes under **Reviewers**. If they differ, use **Copy link** beside your teammate’s name and have them open the full link. It carries the assignments and skips work already marked in the sending browser.
3. **Browse**, the picker, the arrow keys and P/F stay in your queue. Select your name again to resume at your first unreviewed asset. Opening an old URL for someone else’s asset keeps you in your queue. Choose **Browse all assets** to leave it.
4. Marks stay local. To combine work, have teammates send their **Browse → Export reviews** files to one person. **Browse → Import reviews** fills in missing marks and skips unknown IDs and existing decisions. Exports contain no reviewer names.
5. For an even split of the remaining work, pause and merge results first. **Only one person** should click **Reviewers → Balance remaining**. To expand the team, add the new names first. Send each person a fresh link, then compare split codes and resume. Adding a name or balancing changes assignments.

### Updating the library

The catalog includes whole models, assemblies and small parts. The game and studio use the same builders. Put a new independent model in `src/assets/` and leave placement in its caller. When splitting an existing builder, `src/assets/<original module>/<model>.js` with the original function name keeps the review ID. Keep stateful helpers with their owner when they need its private state.

- Editing an existing builder needs only a save. To discover new builders, install the [review tools](tools/claude) with `npm ci --prefix tools/claude` and run `npm run assets:scan` with Chrome available. This traces top-level functions in a local build, tries representative calls in isolation, and updates [models.json](tools/asset-lab/models.json). The intermediate inventory and [coverage table](.local/lab/coverage.tsv) stay local. The table lists source lines, callers, failures and links to the closest available preview.
- Inline details and closures belong to the surrounding model. The scan covers the world construction paths it runs. It skips very large assemblies and calls whose arguments require live objects or unnamed callbacks. A row in the catalog represents one example of a builder, with extra variants for cars and the gerbil.
- Add texture and geometry prerequisites to [setup.json](tools/asset-lab/setup.json) before scanning. Use [names.js](tools/asset-lab/names.js) for aliases or [catalog.js](tools/asset-lab/catalog.js) for custom builds like the [register](http://127.0.0.1:4748/?asset=register&open=1). Private builders are exposed only in the studio bundle.
- Run `node tools/claude/checks/assets.mjs` to check search, interactions, camera restore and live reload in a disposable copy. Add `--all` to open every entry in a fresh page.

## Building and checking the game

Both `npm run build` and `npm run build:webgpu` build the same WebGPU game. The first writes `index.html` and the second writes `.local/webgpu.html`. There is no renderer fallback. The default uses FXAA. Append `?msaa` for native four-sample antialiasing or `?paired` to try the slower two-view experiment. See the [performance and regression checks](notes/webgpu-performance-fixes.md), [migration results](notes/webgpu-independent.md) and [WebGPU profiler](tools/profile/live-gpu.md) for performance and visual checks.

For the [isolated graphics diagnostic](notes/windows-startup.md#isolated-diagnostic), run `node tools/profile/windows-probe.mjs`. This creates a separate local file. The full regression check, `node tools/profile/check-startup.mjs`, loads the complete game in disposable Chrome sessions. It blocks WebGL requests and exercises startup failures, cancellation, shader concurrency, queue pacing, resizing and device loss. See the [profiler guide](tools/profile/README.md) before running it on Windows.

On the [temporal reflections branch](notes/webgpu-temporal.md), press **G** while walking to switch between reusing and redrawing distant reflections. The experiment starts enabled. Open with `?fullReflections` for a full session with reuse disabled. See the [earlier reflection benchmarks](notes/webgpu-reflections.md) and [street and sampling report](notes/webgpu-street.md) for background.

Run `node tools/profile/run.mjs --build-only` for packaging costs or `node tools/profile/run.mjs` for a [full performance profile](tools/profile/README.md). The full run uses Chrome and the review dependencies (`npm ci --prefix tools/claude`). It reports startup costs, frame spikes, CPU callers, rendering work and memory, and saves screenshots for before-and-after checks.

The playable HTML is already built. To edit it, run `npm ci`, change the source, and run `npm run build`. The build bundles Three.js, gzips the JavaScript and embeds the compressed textures and sound files. Only `index.html` is needed for distribution.

Run `node build.mjs --test` and open `.local/test.html` with `?check` appended to the file URL. This separate build checks all 92 targets with the real collision geometry, a flood fill at each difficulty, route validation and camera ray casts. It also checks the shop aisles, stair flights, door clearances, the garden bridge, both street closures, pedestrian routes and paths back to the street. There are additional checks for the door lintels, each ramp down into the mail lines and all six connecting runs. The check also walks the toy stairs, enters the smaller shop, goes up the bakery peel, and exercises the station grates, shrine, post interchange and rail ledge in both directions. The release page excludes these test hooks.

Use `?budget` on the test build to see tracked WebGPU buffers and textures, including multisample targets, and the JS heap where available. Chrome reports more precise heap data with `--enable-precise-memory-info`. The meter and the [full profiler](tools/profile/README.md) also estimate image backing and decoded audio. Tracked GPU allocations alone currently exceed the 500 MB target. Actual residency, browser memory, shader binaries and driver overhead can vary independently.

## World and rendering

- The scene uses metres throughout. Movement and hints share the same collision and elevation rules. The route search penalizes segments that need shrinking.
- Buildings, vehicles, furniture, most merchandise, flower geometry, people and small objects are generated in JavaScript. A small set of WebP textures supplies material detail, faces and Sal’s portrait. The original foliage, crowd, market, flower and skyline images are excluded from the build.
- The tree canopies use recursive branches and folded leaves with three levels of detail. Repeated geometry is instanced by room. Small debris and plants are generated in nearby cells from stable seeds as the player shrinks.
- A static sunlight depth map, floor occlusion and a captured environment provide the base lighting. The camera pass adds contact shading and light scattering. Puddles use a reduced-resolution reflected view. While moving, the renderer can reuse a single previous frame for distant reflections. At rest, exterior reflections take turns updating. Planar cameras reflect the current street and room in the shopfronts and upstairs windows. Two sheared shadow projections capture daylight through the actual window openings. Indoor lights follow the lamp positions, and exposure adapts when entering or leaving a darker space.
- A distance pass shortens the instance buffers for small details in the reflection views. The renderer keeps small copies of printed materials in distant rooms and repaints the full textures as you approach. If the WebGPU device is lost, the game stops and offers to reload.
- Sal and seven neighbors have articulated bodies. A café regular types, a man takes a smoke break, a reader turns to the paper and Manny works on a chess problem. Three pedestrians follow repeating itineraries, stopping to browse, hail a cab and stretch. Sal reacts when you approach. Cross-street traffic travels beneath the viaducts. Street motion can be switched off independently of Sal’s gestures. The system reduced-motion preference removes walking bob and reduces falling leaves. The closed platform has its own cast of passengers, moving light and air pressure effects on a common timetable.

The playable area covers one block, with eight ground-floor shops, 24 residential floors and 27 homes. The north end is closed for water main work. A film crew has the south end. The streets and buildings beyond the barriers are scenery. Collision uses simplified solids. Some decorative props are passable, some reflections and shadows are baked, and the procedural detail has a finite scale.
