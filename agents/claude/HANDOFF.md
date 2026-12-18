# Handoff · 18 Dec 2026, 15:30 UTC

Written by Claude for whichever session carries on. Read this first, then `agents/claude/ENGINE.md` (how the game is built, the review tools, the traps), `agents/claude/CANON.md` (what the world is and is not), then `notes/ideas-and-issues-v5.md`, which is Hart's list and the real backlog.

This file was last rewritten part of the way through a long cloud session on the branch `main-3s1yg3`. If a later date stands at the top, trust that one.

## Where the game stands

The branch `main-3s1yg3` holds the work; `main` is as Hart left it on 17 Dec. `index.html` on the branch is rebuilt (`node build.mjs`) and pushed only after the checks under "Checks" pass, so the file on the branch is always a build that loaded clean. `git log -1 --format=%cd -- index.html` says how old it is; the sources may be ahead of it. A friend of Hart's plays from that file, so push a fresh, checked one after each batch of merges.

What a visitor finds now that was not there on 17 Dec, by Hart's line numbers where a line asked for it:

| In the sources | Hart's line |
| --- | --- |
| A day that runs: sun, moon, sky, street lanterns on photocells, each household's lamps on its own hours, shops that keep hours, the block after dark | 79 (ticked) |
| Real staircases in all eight houses, tread by tread, with rails and open wells | 81, 83 (ticked); 36 left for Hart |
| A freight lift in every house, in a bay off the stair hall, that carries the visitor at every size it was tried at | 72 (ticked); 23 left for Hart |
| Use things with F: about a thousand worked parts (doors, drawers, cupboards, taps, fridges, switches, ovens), zoom with Z | 33 (ticked) |
| F on anything else raps it with a knuckle, in the sound of what it is made of; the centre dot opens into a ring on a thing that would answer from nearer, across a room; a thing a pace out of reach is named, dimmed, with "step closer" | "things I try do nothing" |
| Handwritten notes and papers, rewritten as the residents' own; no placeholder lines; needless labels gone | 25, 30, 34 (ticked); 28 for Hart to judge |
| Doors that are locked say "Locked, maybe there's another way in..." | Hart's message of 17 Dec |
| Door viewers at eye height that can be looked through | 22 (ticked) |
| Achievements for the session (seventy-one feats, a toast, a page in the menu), nothing stored; 59 were earned by play in a blind run, Hart's four examples among them | 74 to 78 |
| A washing line across Hudson Street to walk at 7 cm | 77 |
| Easter eggs: more than thirty, each reported to the achievements when found; a second set in work | 73 |
| Art on the walls: programmed prints, pixel pieces, thirty posters, a painter's nineteen pictures, hung to suit the household; a second pass in work | 80 |
| All eight shops rebuilt as places (Side B, Hudson Market, Village Coffee, Lenox Books, Tiny Town with a railway to ride, Luca's, the Night Owl, Brass & Bell) | 45 |
| Eight back yards, each a different place | 45 |
| Street furniture that answers (mailbox, newsstand, payphone, hydrant, clock post, pay station) | "things I try do nothing" |
| The city round the block: backs and yards of the next streets, four corner houses built whole; the far city in work | 38 |
| Interior light: lamps cast shadows and fall off, unlit rooms fall dark, the sun patch bounces; after dark the street lanterns throw the windows' shapes into the upper rooms; indoors the eye takes half of the lamps' colour out and opens to the dark at the small sizes | 20, 29 |
| Small places made for 7 cm and 8 mm inside the flats of 44, 46, 48 and 50 (thirty-two); 45, 47, 49 and 51 in work | "little worlds" |
| Ants that walk in columns to a nest, leaves that stand on their lobes, life under a leaf, dust kept off the letter-box slots | 31, 26, 27 |
| A loading bar with the stage named | 71 (ticked) |

Ticked in Hart's notes so far (each was in a pushed build and checked): 22, 25, 30, 33, 34, 71, 72, 79, 81, 83. The rest of the table is in the sources but not ticked: tick a line only after it has been seen in the pushed build.

Left for Hart on purpose, with the facts in the session's final report: 23 (the lifts stand in a bay off each stair hall; nothing shows that this is the dead-end hallway he meant), 36 (stairs were widened where the house allows; the widths are in the report), 16 (the fire was softened by measurement; nobody here can hear it).

Harsh view of where it still fails (see the critics' rounds in `agents/claude/critiques/` and the playtests in `agents/claude/playtests/`): out of doors little was made for 7 cm and 8 mm (marks 2.0 and 1.4 out of 5 against 2.8 at full height); yard walls, house backs and parapets are clean planes of one brick map; dark ironwork reads as unlit cut-outs; past the barriers at Charles and Perry the roads are empty; in the flats the floor at small sizes is a smear with nothing on it; stair halls at night are an orange wash; from a shop door few things answer; dozens of new sounds have never been heard by anyone. Job files that answer each of these are in `agents/claude/briefs/` (its README says which ran).

## How the work was done, and how to carry it on

One lead session merged the work of sub-agents, each in its own git worktree on its own branch, each given three texts: a common header, a news file, and a job file (`agents/claude/briefs/`: `00_header.txt`, `01_news.txt`, then one numbered job). `agents/claude/briefs/README.md` says which jobs ran and which are still waiting. A job names the files its agent owns, so that two agents never edit one file; new things go in new files called from an existing builder with one line.

What made it work, and what did not:
- A fan-out of fifteen agents on the largest model spent the account's usage limit in about 35 minutes. Seven to eleven on the cheaper model, each committing after every working step, ran for a day.
- Browser time, not the number of agents, limits what gets done: every look at the game needs one of three software-rendered browsers for minutes. An agent whose job needs no picture (the sounds, the writing) costs nothing there. Keep the lead's own sittings short, write them as one script, and end them with `cam.mjs stop`.
- Agents report in the form ENGINE.md gives. Their own doubts ("not looked at", "unproven") were the most useful lines: every one was true.
- A merge is `git merge --no-ff --no-commit <branch>`, then the bundle check, then a scan of the staged diff for `window.`, `globalThis`, storage and `Math.random`, then a read of a sample of the writing against CANON.md and the fiction's date (Thursday 29 October 2026: nothing in the world is dated later unless it is plainly an appointment), then the commit. The long checks run on batches of merges, before a push.
- Critics and blind playtesters found more than any amount of building. Give a critic Hart's own words and tell it to be as harsh. Send work back when its pictures are not better than the ones before it: the far city went back once.

## Checks

In the order they cost. Run them with the sound on where a browser is involved (sound starts only on a real key press: W A S D, Q, E, F, H or an arrow).

1. `node tools/claude/checks/bundle.mjs` (and `--review`): bundles in memory, seconds. Catches a bad import or a syntax error before a four-minute world build does.
2. `node tools/claude/cam.mjs build`, `reload`, then `eval "JSON.stringify(claude.errors())"`: the review build loads and nothing threw. A GLSL error shows here and nowhere earlier.
3. Pictures: `node tools/claude/cam.mjs views FILE.json --dir NAME --w 800 --h 450`, then `node tools/claude/sheet.mjs` for a contact sheet. Look at them. `sh tools/claude/hours.sh FILE.json 17.0833 21 3 7 12` takes one set at several hours.
4. `sh tools/claude/checks/movers.sh drawer door tap ...`: works a sample of each kind of part for real (finds it with the centre dot, presses F, waits, checks the title changed and the aim point followed, puts it back).
5. `node build.mjs --test && node tools/claude/checks/suite.mjs`: the project's own `?check` (92 hiding spots reachable and tag-able, no page errors). Six to ten minutes on a machine with no graphics card.
6. `node tools/claude/checks/stairs.mjs --fast`: climbs all eight stairs to the roof. Without `--fast` it draws every frame at 1280 by 720 and times out on a software renderer.
7. `node tools/claude/checks/culls.mjs --rule rear|moving|street|empty`: a drawing rule that hides things must never change the picture.
8. `node build.mjs && node tools/claude/checks/smoke.mjs`: loads the release `index.html` itself, presses real keys, opens the menu's achievements page, reads the page's faults, and confirms nothing debugging hangs on `window`. Only then commit `index.html` and push.
9. `node tools/claude/checks/basecost.mjs [page]`: draw calls, triangles and the graphics process's memory at fixed standing points, for any built page, to set one build beside another.

Review probes live in `tools/claude/probe-extra.js` (never in the shipped game): `claude.offers()` lists what would answer a use from where the eye stands; `claude.prompt()` gives what F would do now (`climb`) and what is named a pace out of reach (`nearly`); `claude.knock()` says what a knuckle would find and `claude.knocks()` what F has rapped; `claude.far()` the thing the dot has opened on; `claude.movers()` works parts; `claude.feats()` lists the achievements and `claude.run()` plays the game's own frames without drawing; `claude.cost()` counts real draw calls, `claude.drawn()` the objects in the frame's lists (not the same number); `claude.whereDiffers(rule)` shows what a culling rule changed; `claude.hours.setHour(h)` sets the clock; `claude.eyeNow()` reads the eye's exposure and white balance; `claude.peek('expression')` reads the bundle's own scope.

## A cloud container: what bites

- No graphics card: Chrome draws with a software renderer. The world takes 65 to 260 s to build, a 1600 by 900 picture many seconds. Always pass `--w 800 --h 450` (or 320 by 180 for logic).
- Memory: a browser with the world loaded takes about 5 GB and the shell's memory group allows 13.4 GB. Without swap the kernel killed browsers twenty times in a day. A swap file fixes that (`fallocate -l 16G FILE && chmod 600 FILE && mkswap FILE && swapon FILE`, in a directory of your own, never at `/`): at the limit cold textures are paged out instead. With swap three browsers run; a fourth only makes all of them slower, because the four cores are the limit then.
- `tools/claude/cloud/memguard.mjs` stops a whole browser before the kernel kills half of one (with swap: only when the swap runs short); `tools/claude/cloud/fair.mjs` hands the browser slots round a team of agents (slot files in `/tmp/claude-browsers`; a holder that never pauses gives its browser up after a quarter of an hour when others wait). Start both with `nohup node ... &` after any restart, and turn the swap on again.
- Never run two browser tools from one checkout at once, and do every experiment inside one `cam.mjs eval` or one shell script: the page can be given to another agent between two commands.
- A helper that prints only an eval's last line hides its error: print the line that says `Error` when there is one.
- The container is reclaimed when idle: commit and push to keep anything.

## Traps met this session (ENGINE.md has the full list)

- Nothing may hang state on `window` or `globalThis` in the game; a tool imports what it needs in `probe-extra.js`.
- Out of doors never use mode `lit`: the shader takes anything beyond x = -4 or x = 15.35 as inside a house.
- A light term in the shared shader that names a place must also name its storey: the glow of Luca's oven lit the walls of the flat above for a day before a night picture showed it.
- `shapes` is one global table: give a new shape a name nobody else could pick.
- A part scaled to zero in one axis stops the world from ever finishing its build.
- Never `rand()` at build time; `variation(seed)` in `src/street-trees.js` gives a seeded one.
- A backtick inside a GLSL template string ends the JavaScript string.
- Pictures taken straight after an hour change had half the lanterns off; `claude.hours.setHour` now sets the photocells too.
- A file that several programs rewrite and read (the browser slots) must be replaced whole (write a temporary file, rename it): read half written, a slot's record looked like nobody's, and its holder lost a loaded world.
- A room's batch whose every instance has been trimmed away still passed through the frame (program, textures, uniforms, no draw). `rules.empty` in `src/render.js` leaves such a batch out: 1,400 fewer objects in the frame's lists at the start point, 2,200 looking down the street from a top flat. It cannot change the picture, because three.js issues no draw for a batch of no instances; where `claude.sameWithout('empty')` reports a few pixels it is the reflections taking their turns between the two frames (the pass list it prints shows a different mirror in each).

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
- Two Dependabot pull requests (semver, sharp: the review tools' packages, not the game) were open and untouched at the time of writing.
