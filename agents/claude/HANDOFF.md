# Handoff · 19 Dec 2026, 04:20 UTC

Written by Claude for whichever session carries on. Read this first, then `agents/claude/ENGINE.md` (how the game is built, the review tools, the traps), `agents/claude/CANON.md` (what the world is and is not), then `notes/ideas-and-issues-v5.md`, which is Hart's list and the real backlog.

This file was rewritten at the end of a long cloud session on the branch `main-3s1yg3`. If a later date stands at the top, trust that one.

## Paused on 19 Dec at 04:20 UTC, part-way through four fixes

Hart came back, sent four faults found while reviewing with a friend, and then asked for a pause. The sources hold the work as it stood. `index.html` was not rebuilt: it is still the checked build of 02:40 UTC, so the sources are ahead of the built game. Nothing below has been through the checks beyond the bundle check and one load of the world without page errors.

- **Washing that the lines ran through.** Done, and seen in pictures for the street line and the yard of 47: the washing now hangs from the lower strand of each pulley loop (`src/drying.js`, `src/washline.js`). Left: look again at the roof and court lines, and walk the street line's upper strand at 7 cm, which lost the pegs that stood on it.
- **Sinks.** The eight first-floor flats still had the flat slab of Hart's picture; `galleySink` in `src/flats.js` gives them a bowl. Written, and found in all eight flats by a search of the scene; not yet seen in a picture, and the tap not worked. The bath, basin, coffee bar and yard taps have not been looked at.
- **Asha's telescope** (top flat of 51, `refractor` in `src/suites.js`). F at the eyepiece now looks through it. By day the view is wrong: it lands on the window's roller blind. It is to be turned to the water tank on the roof of 44, as her story has it (the tank stands at −7.02, 17.39, 14.27; from the tripod that is a yaw of 0.913 for the group and a tilt of 0.133). Whether that line clears the pier between the windows is not settled: `claude.pick` takes screen coordinates from −1 to 1, so the centre is `pick(0, 0)`. The night view (a painted Saturn, and the egg "Lot 16") has not been seen.
- **Shelves a visitor walks through.** Not started. Hart did not say which shelves.

While this was being written Hart pushed his review to this branch, and it is merged in. It is where the next sitting starts:

- `notes/reports/`: 91 reports filed from inside the game, each a note and its picture, with the place, the facing and a retake line for the camera tool (74 issues, 11 loves, 3 ideas, 3 regressions). They name the build they were made on: 18 Dec, 22:27. Only one has been read so far, the telescope's: Hart wants a beautiful view of the moon, or of Jupiter or Saturn.
- `notes/ideas-and-issues-v5.9.md`: what does not fit a report (the frame rate, the pigeons, the phrase "things that answer", which is to go, and two ideas).
- His `.gitignore` now ignores `tools/claude/shots` and `tools/claude/snap` whole.

## Where the game stands

The branch `main-3s1yg3` holds the work; `main` is as Hart left it on 17 Dec. `index.html` on the branch is rebuilt (`node build.mjs`) and pushed only after the checks under "Checks" have run on that very file, and the commit message of each rebuild says what the checks found. `git log -1 --format='%cd %s' -- index.html` says how old it is and what it was built from; the sources may be ahead of it. A friend of Hart's plays from that file, so push a fresh, checked one after each batch of merges. The file there at the time of writing was built from `40029e2` and pushed at 02:40 UTC on 19 Dec (`f5c82d5`); that commit's message says what its checks found, and "The load that sticks" below says what is not settled about it.

What a visitor finds now that was not there on 17 Dec, by Hart's line numbers where a line asked for it:

| In the sources | Hart's line |
| --- | --- |
| A day that runs (about 53 minutes of play): sun, moon, sky, street lanterns on photocells, each household's lamps on its own hours, shops that keep hours and look shut when they are, the three who stand on the pavement going home at night, things of the small hours | 79 (ticked) |
| Real staircases in all eight houses, tread by tread, with rails and open wells, widened where the house allows | 81, 83 (ticked); 36 left for Hart with the widths |
| A freight lift in every house, in a bay at the end of the stair hall, that carries the visitor at every size it was tried at; its call button answers | 72, 23 (ticked) |
| Use things with F: about two thousand worked parts (doors, drawers, cupboards, taps, fridges, switches, ovens, a thousand books that draw out of their shelves, seventy-three sash windows that go up and let the street in), zoom with Z | 33 (ticked) |
| F on anything else raps it with a knuckle, in the sound of what it is made of; the centre dot opens into a ring on a thing that would answer from nearer; a thing a pace out of reach is named, dimmed, with "step closer" | "things I try do nothing" |
| Bell panels at the eight street doors that are answered by whoever is in, by the hour, differently at a second ring and not at all at a third; fruit, a pumpkin, sign plates, standpipe caps and shop bells on the street that answer; Sal's cab opens (doors, trip sheet, licence, two-way, glovebox, boot) | "things I try do nothing" |
| Handwritten notes and papers, rewritten as the residents' own; no placeholder lines; needless labels gone | 25, 30, 34 (ticked); 28 for Hart to judge |
| Doors that are locked say "Locked, maybe there's another way in..." | Hart's message of 17 Dec |
| Door viewers at eye height that can be looked through | 22 (ticked) |
| Achievements for the session (seventy-two feats, a toast, a page in the menu), nothing stored; 59 of the 71 there were then were earned by play in a blind run | 74 to 78 (ticked) |
| A washing line across Hudson Street to walk at 7 cm | 77 (ticked) |
| Easter eggs: about sixty, each reported to the achievements when found | 73 (ticked) |
| Art on the walls: programmed prints, pixel pieces, thirty posters, a painter's nineteen pictures, each household's own things, hung to suit who lives there | 80 (not ticked: see below) |
| All eight shops rebuilt as places, and their things answer (records come out of the bins at Side B, the market's counter works) | 45 |
| Eight back yards, each a different place; seven roofs that are somebody's place (49's, the last, has a strike's placards drying, a pencil race down the fall of the tar and a waltz on a wire stand; 48's is slate, reachable at 7 cm) | 45 |
| Street furniture that answers (mailbox, newsstand, payphone, hydrant, clock post, pay station) | "things I try do nothing" |
| The city round the block: backs and yards of the next streets, four corner houses built whole, blocks of houses to the horizon | 38 (ticked) |
| Interior light: lamps cast shadows and fall off, unlit rooms fall dark, the sun patch bounces, contact shade under things; after dark the street lanterns throw the windows' shapes into the upper rooms; indoors the eye takes half of the lamps' colour out and opens to the dark at the small sizes | 20, 29 |
| Small places made for 7 cm and 8 mm inside the flats and halls of all eight houses (about eighty); the flats' floors (nails, knots, joints with things fallen in, crumbs and grit); a pavement worth kneeling on | "little worlds" |
| Ants that walk in columns to a nest, leaves that stand on their lobes, tardigrades in the water film under a leaf, dust kept off the letter-box slots | 31, 26, 27 (ticked) |
| A loading bar with the stage named | 71 (ticked) |
| The flicker at the small sizes; the fire recording softened by measurement | 17, 16 (ticked) |

Ticked in Hart's notes (each was in a pushed build and checked): 16, 17, 22, 23, 25, 26, 27, 30, 31, 33, 34, 38, 71, 72, 73, 74, 75, 76, 77, 78, 79, 81, 83, 85. Line 85 is his instruction to send critics through the whole place at random spots and sizes with his own criticisms in hand: it was carried out in several rounds, the last on the build pushed at 22:46 UTC on 18 Dec, and the tick says only that it was done. The marks are low and are given below.

Not ticked, on purpose:
- 36: the stairs were widened as far as each house allows (44 1.50 m, 45 1.02, 46 1.45, 47 1.02, 48 1.02, 49 1.60, 50 1.02, 51 1.65). Whether that is wide enough is Hart's call.
- 28, 45 and 82 (implied narrative, boring environments, the Half-Life 2 look): only Hart can say.
- 20 and 29 (interior light): much was done, and the last critics still call walls and ceilings flat away from a lamp or a sun patch.
- 80 (art): everything in his line that could be built here is built and hung by household (`src/art/hanging.js` gives the reason for each piece), except art fitted to AI-made images, which needs an image maker this session did not have. The last critic still called three prints stock (a bird-and-moon poster, two record prints), so the line is his to tick.

Harsh view of where it still fails. The last critics' round looked at 90 frames taken from random places at random sizes on the build pushed at 22:46 UTC on 18 Dec (what came after it: the roof of 49, the books, the sash windows, and answers to what the critics found that could be answered that night: the street tree whose crown stood inside 51's hall and bath, the film lamp that went out at nine, a rag bag and a blank box on 48's landings, lit shades clipped to white by day) and marked the flats and stair halls 2.11 of 5, the street by day and at nine 2.60, and the roofs 2.5. No frame got a 5; eight got a 4. Their write-ups, each with the lead's note on what the critic had wrong, are `agents/claude/critiques/final-flats.md`, `final-street.md` and `final-roofs.md`; the blind playtests are in `agents/claude/playtests/`. In order of weight:
- At 7 cm and 8 mm the floor, the pavement or the roof felt fills the picture and is a magnified texture with specks on it. The eighty-odd places made for those sizes are found only by someone who knows where they are: a random stand point finds nothing made for it (the street at 8 mm: 1.5 of 5), and nothing near a flat's door says "get small here".
- Indoor walls, brick and ceilings away from a lamp or a sun patch are one flat tone, with no falloff from a window a metre away.
- The stair halls are corridors: a door, a plate, a stair, one or two things on a landing. Their light is the one thing the critic praised.
- At night nobody is in a lit room (the Night Owl has a lit stage and an empty house), the lamps that glow throw no pool on what stands beside them, and the far windows are flat tiles.
- The seven roofs share one prop list (telescopes on three, string bulbs on five) and one stained floor.
- In a flat, drawers, doors, taps, lamps (from arm's length), books and the sash windows answer. Curtains and blinds, pictures, beds, plants and the papers lying on tables do not: F raps them with a knuckle and that is all.
- A landing switch thrown by day changes nothing a visitor can see.
- Dozens of sounds have never been heard by anyone: `agents/claude/sound.md` lists what to listen to first.
- Things proved only by measurement, never by a person's eye or ear, are named as such in the commit that made them ("Not yet seen in a browser").

## How the work was done, and how to carry it on

One lead session merged the work of sub-agents, each in its own git worktree on its own branch, each given three texts: a common header, a news file, and a job file (`agents/claude/briefs/`: `00_header.txt`, `01_news.txt`, then one numbered job). `agents/claude/briefs/README.md` says which jobs ran. A job names the files its agent owns, so that two agents never edit one file; new things go in new files called from an existing builder with one line.

What made it work, and what did not:
- A fan-out of fifteen agents on the largest model spent the account's usage limit in about 35 minutes. Seven to eleven on the cheaper model, each committing after every working step, ran for a day.
- Browser time, not the number of agents, limits what gets done: every look at the game needs a software-rendered browser for minutes. An agent whose job needs no picture (the sounds, the writing, a critic working from pictures already taken) costs nothing there.
- The lead's own looking is one shell script a sitting (`tools/claude/sitting.sh` is the pattern): bundles, the three builds, then the release checks, then the pictures. Checks first: a checked `index.html` can be pushed while the pictures are still being taken. Start it with `nohup`, poll its log, and never edit a script that is running.
- Agents report in the form ENGINE.md gives. Their own doubts ("not looked at", "unproven") were the most useful lines: every one was true. The lead then looks at exactly those things in its next sitting.
- A merge is `git merge --no-ff --no-commit <branch>`, then the bundle check, then a scan of the staged diff for `window.`, `globalThis`, storage, `Math.random`, new `solid(` in a hall or on a roof, and dates, then a read of a sample of the writing against CANON.md and the fiction's date (Thursday 29 October 2026: nothing in the world is dated later unless it is plainly an appointment), then the commit. `index.html` never goes into a merge commit.
- Critics and blind playtesters found more than any amount of building. Give a critic Hart's own words and tell it to be as harsh. Give a playtester no map and no `claude.walk`. Send work back when its pictures are not better than the ones before it.

## Checks

In the order they cost. Run them with the sound on where a browser is involved (sound starts only on a real key press: W A S D, Q, E, F, H or an arrow).

1. `node tools/claude/checks/bundle.mjs` (and `--review`): bundles in memory, seconds. Catches a bad import or a syntax error before a four-minute world build does. It does not read GLSL.
2. `node build.mjs --test && node tools/claude/checks/suite.mjs`: the project's own `?check` (every hiding spot reachable and tag-able, the stairs, the lifts, two lanes on every roof at all four sizes, no page errors). Eight to ten minutes on a machine with no graphics card.
3. `node tools/claude/checks/stairs.mjs --fast`: climbs all eight stairs to the roof.
4. `node build.mjs && timeout 420 node tools/claude/checks/smoke.mjs --shots DIR`: loads the release `index.html` itself, presses real keys, opens the menu's achievements page, reads the page's faults, and confirms nothing debugging hangs on `window`. Only then commit `index.html` and push. Keep the `timeout`: left to itself the played run waits 45 minutes on a page that never finishes its build (see "The load that sticks").
5. `node tools/claude/cam.mjs build`, `reload`, then `eval "JSON.stringify(claude.errors())"`: the review build loads and nothing threw. A GLSL error shows here and in the suite's console check, nowhere earlier.
6. Pictures: `node tools/claude/cam.mjs views FILE.json --dir NAME --w 800 --h 450 --jpg 84`. Look at them. `claude.hours.setHour(h)` first for another hour (21 and 3 are the ones that show the night).
7. `sh tools/claude/checks/movers.sh drawer door tap ...` or `claude.movers({test, near, kind})`: works a sample of each kind of part for real (finds it with the centre dot, presses F, waits, checks the title changed and the aim point followed, puts it back).
8. `node tools/claude/checks/culls.mjs --rule rear|moving|street|empty`: a drawing rule that hides things must never change the picture.
9. `node tools/claude/checks/basecost.mjs [page]`: draw calls, triangles and the graphics process's memory at fixed standing points, to set one build beside another.

Review probes live in `tools/claude/probe-extra.js` (never in the shipped game): `claude.offers()` lists what would answer a use from where the eye stands; `claude.prompt()` gives what F would do now (`climb`), what is named a pace out of reach (`nearly`), the note on screen and the place; `claude.knock()` says what a knuckle would find and `claude.knocks()` what F has rapped; `claude.far()` the thing the dot has opened on; `claude.movers()` works parts; `claude.feats()` lists the achievements; `claude.play(s)` runs the game for s seconds and leaves it held; `claude.cost()` counts real draw calls; `claude.hours.setHour(h)` sets the clock; `claude.eyeNow()` reads the eye's exposure and white balance; `claude.peek('expression')` reads the bundle's own scope (`fits(x, z, height, feetY)` is the collision test).

## The load that sticks

Found on the last night. What it is, is known. Whether it is cured is not proven.

- What a visitor would see: the loading bar stops at "Under the street" and never moves again. A reload cures it.
- How often: 4 of 25 played runs (`smoke.mjs`, the whole load) of the release file built from `2ecb0ad` (never pushed), between 01:27 and 03:14 UTC on 19 Dec, all four in the lead checkout's browser. None in 7 whole loads of the same file in a browser of its own, none in 58 short loads of it that stopped after the heads (`sticks.mjs`, below), none in the 8 played runs of the build that was on the branch that night (`7730a43`), and none in the two days of release checks before. Whether the earlier builds were free of it or lucky is not known.
- What it is: an endless loop in the browser's own optimising compiler. The fourth stuck page was examined alive, and its stacks are in `agents/claude/stuck-load-stacks.txt`. A background thread of V8, compiling a hot function for TurboFan, was going round a hash set for good, in the Maglev inliner's code and beside its escape analysis of inlined allocations. The main thread had asked for a minor garbage collection and was waiting for every thread to reach a safepoint, which that thread never does. An earlier stuck load, traced with `--js-flags=--trace-opt` (a three-line wrapper named in `CLAUDE_CHROME`: `exec chromium "$@" --js-flags=--trace-opt >> FILE 2>&1`), names the function: `faceShell` in `src/faces.js`, the 7,140 steps a head that build its skin, being replaced with optimised code while it ran (on-stack replacement). In a clean load that compile takes 22 to 44 ms.
- Whose fault: the browser's. It is Chrome for Testing 158.0.8127.88 with V8 15.8.62.31, a release build, so a visitor's own Chrome 158 has the same compiler. What sets it off is code that has stood in `src/faces.js` since 17 Dec: `main` and every build of this session carry that loop. It deserves a report to the V8 project, with the old release file as the way to reproduce it (`node build.mjs` in a checkout of commit `2ecb0ad` makes that file); nobody has written one.
- What was done: the loop's body now stands in a function of its own (`shellPoint`), which makes no function and unpacks no list at each step, so the compiler is given a different thing to chew. The heads are the same heads (the old and the new builder gave the same numbers in all 231,168 calls for the eight sitters). The build on the branch (`f5c82d5`) has the change and passed the release checks.
- Whether that cured it: the pushed build stuck in 0 of 34 played runs between 02:36 and 03:40 UTC on 19 Dec (21 in the lead checkout's browser, where all four of the old shape's stuck loads were, and 13 in the other), against 4 in 25 for the old shape the same night, part of them side by side with it. Had the fault been as frequent as before, 34 clean runs in a row would come up about one time in four hundred. That is evidence for this machine, not proof: 34 clean runs cannot rule out a fault that strikes one load in twelve, and they say nothing of another machine or another Chrome.
- The same compiler could loop on other code, during play as well as during the build. Nothing of the kind has been seen. A page that stops dead with one processor core busy would be the sign.
- Not done: a line on the loading screen that tells a visitor to reload when the bar has stood still for a minute or two. A stuck page's main thread is asleep, so no script can show it; a CSS animation started afresh at each stage might. There was no time left to try one on a stuck page.
- To hunt it: `timeout 230 node tools/claude/checks/smoke.mjs FILE` in a loop is the only thing that has shown it; leave the browser alone when the timeout fires. `sh tools/claude/cloud/autopsy.sh OUTDIR` then says which threads run, what they ask of the kernel, and gives their stacks with the strings near each frame (the browser has no symbols; the strings are the nearest thing to names). It did its work on the fourth stuck page. `node tools/claude/checks/sticks.mjs FILE 40` loads a release file forty times only as far as the stage after the heads, 23 s a try, and stops at the first page that no longer answers: quicker, but in 58 tries it never caught one.

## A cloud container: what bites

- No graphics card: Chrome draws with a software renderer. The world takes 100 s to 6 minutes to build, an 800 by 450 picture 15 to 30 s. Always pass `--w 800 --h 450` (or 320 by 180 for logic). Every `claude.walk` draws a frame: a sweep of sixty stand points is minutes, not seconds.
- Memory: a browser with the world loaded took 5 GB on 18 Dec, takes about 6 GB now and grows past 7 GB over a long sitting with many changes of hour; the shell's memory group allows 13.4 GB. Two browsers fit; three thrash (a world load that takes four minutes took eight, and an eval stood still for a quarter of an hour). When a second browser loaded its world beside a lead browser that had grown to 7 GB, the lead's page went on answering but every picture from it was a flat blue field with the sky's glare in it: look at the first picture after any such moment, and at file sizes (a real 800 by 450 JPEG is 30 to 200 KB, a blank one 4 to 7). Without swap the kernel kills browsers; a swap file (`fallocate -l 16G FILE && chmod 600 FILE && mkswap FILE && swapon FILE`, in a directory of your own, never at `/`) turns a kill into slowness.
- `tools/claude/cloud/memguard.mjs` logs memory every minute and stops a whole browser before the kernel kills half of one. It also stops a browser that has grown past `recycleAt` while its slot has stood untouched for 45 s, and one long `eval` looks exactly like that: it stopped the lead's own browser in the middle of a sitting. When the lead works alone, raise `recycleAt` to 9 GB or so; `tools/claude/cloud/fair.mjs` hands the browser slots round a team of agents (slot files in `/tmp/claude-browsers`). Start both with `nohup node ... &` after any restart, and turn the swap on again. To take a slot out of use, write `{"owner":"/reserved/for/memory","pid":0,"used":4102444800000,"keep":true}` to its file and stop the browser on its port: while the lead runs a release sitting, leave the agents one slot between them.
- Never run two browser tools from one checkout at once, and do every experiment inside one `cam.mjs eval` or one shell script: the page can be given to another agent between two commands.
- A helper that prints only an eval's last line hides its error: print the line that says `Error` when there is one. Put `timeout` on every eval in a script.
- The container is reclaimed when idle: commit and push to keep anything.

## Traps met this session (ENGINE.md has the full list)

- Nothing may hang state on `window` or `globalThis` in the game; a tool imports what it needs in `probe-extra.js`.
- Out of doors never use mode `lit`: the shader takes anything beyond x = -4 or x = 15.35 as inside a house.
- A light term in the shared shader that names a place must also name its storey.
- `shapes` is one global table: give a new shape a name nobody else could pick. A material's mode name, uppercased, is its `#define`: a new name is a new shader branch.
- A part scaled to zero in one axis stops the world from ever finishing its build. A matrix with a negative determinant draws nothing (its faces are culled).
- Never `rand()` at build time; `variation(seed)` in `src/street-trees.js` gives a seeded one.
- The game's own check walks two straight lanes from the stair door to the rear on every roof, at all four sizes, and every stair at full height: a deck chair in a lane failed four lines, and hall fittings with collision once shut four houses' stairs. After adding any `solid(` on a roof, a stair or a hall, prove the way with `fits`.
- A thing that keeps hours by shrinking where it stands (`whileOut` in `src/night-things.js`) must shrink to nothing an 8 mm visitor could find. Anything built inside `animateParts` casts no contact shade and cannot be rapped: enter its resting box by hand (`footing` in `src/homes/answers.js`), as the books and the sashes do.
- Trim paint over the dark `wood` map reads black indoors (the meter cupboards, the boards under the return stairs): use the `white` map with the colour lightened.
- `dew` adds open-sky light: under a cover use `film`.
- A `glow` face on the pavement within 2.4 m of the house fronts and between 2 and 3.3 m up is taken for a shop's awning bulb and goes out when that shop shuts (the glow branch in `src/render.js`). The film unit's lamp went dark at nine that way.
- Nothing stops a thing of the city from being built inside a house. A street tree on each cross street stands a pace and a half from the block's end wall, and its crown ran three metres into the rooms of 44, 45, 50 and 51 for a day before a critic's random stand point landed in it (he took it for furniture). `crownTree` in `src/neighbors.js` now leaves off what would run inside the two rows of houses when it is told the tree is by a wall. After moving or adding anything tall near the block, `claude.knock(6)` from inside the nearest room says what a hand meets first.
- `claude.walk` stands the eye anywhere, inside a cupboard or a window bed as readily as on a floor. A black or faceted picture from a view file is first of all a stand point inside something: try `claude.peek('fits(x, z, 1.75, feetY)')` before blaming the light.
- A lost graphics context (a tab left in the background, a driver reset, a card out of memory) was tried for the first time on the last night, with the `WEBGL_lose_context` extension. The repaint in place that stood in `src/render.js` left the sky and nothing else. The page now reloads itself when the context comes back, shows a plain notice while it is away, and stops with a notice at a second loss inside two minutes. Nothing a visitor has done survives the reload, because the game stores nothing: if progress is ever stored, this is where it must be read back. The time of the last such restart is kept in `sessionStorage` (`lost-graphics`), the only thing the game stores.
- A visitor does not aim dead centre: the far ring and the near aim are both helped by a few degrees (`src/touch.js`). An allowance that is too generous finds switches through walls and floors.
- The clock once stood still for good after forty minutes of play; nobody had played that long. Leave the game running for an hour before calling a release good, or run `tools/claude/checks/soak.mjs`.
- A file that several programs rewrite and read (the browser slots) must be replaced whole (write a temporary file, rename it).

## How Hart wants this done

- **Be a harsh critic.** Judge pictures against real photographs and paintings. Say what is still ugly or dull first. No praise for basic progress. Beauty outranks literal accuracy. Hart wants the imagination supplied: rooms with implied stories, wonder at the 7 cm and 8 mm sizes, "no matter where you look".
- "The vast majority of the time that I have tried to do something, it has not worked": whatever looks as if it should work, works. Prove it by using it with the game's own controls, not by reading the code.
- Tick a line in Hart's notes only when the fix is in the pushed `index.html` and checked. Change only that one character.
- Hart commits on his own machine. A cloud session commits to keep its work, on its own branch, and never rewrites or force-pushes `main`. No pull request unless Hart asks for one.
- Stop only programs you started.

## The repository

**Treat everything written into this repository as published.** Keep personal details and machine-specific files out of it.

- `tools/claude/.chrome-profile` is the profile of the tools' headless browser. It was committed by accident once and is now ignored. Never commit a browser profile.
- `main` was rewritten on 17 Dec to take that folder out of every commit. Do not rewrite or force-push `main` again without Hart's word.
- Heavy, and still in history: `tools/gemini/shots` (417 MB) and `tools/claude/shots` (245 MB). Commit a new picture only when a ticket or a write-up cites it.
- Working pictures belong under `tools/claude/shots/tmp/` (ignored): give the tools `--dir tmp/NAME`. A cloud session's stop hook asks for every untracked file to be committed. At the close on 19 Dec the three sets that job files cite (`walk2`, `hours/h21`, `hours/h3`) were committed, and 813 uncited working pictures were moved into `tools/claude/shots/tmp/uncited-19dec/`, where they last only as long as that container. `tools/claude/hours.sh` still writes outside `tmp/`.
- Two Dependabot pull requests (semver, sharp: the review tools' packages, not the game) were open and untouched at the time of writing.
