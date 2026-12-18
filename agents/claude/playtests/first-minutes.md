# The first twenty minutes, played cold

A visitor's playtest of the review build of `main-3s1yg3` at 9b8016a ("The knock, the ring and the eye"), 18 December 16:00 to 19:15 UTC. Played only with the game's own keys from where the game puts a visitor (`claude.run` with keys held, `claude.face`, `claude.press`, `claude.aim` to turn to a thing as the mouse would); no source read but `run`, `face`, `place` in the probes. Pictures are in `first-minutes/` beside this file, 800 by 450 (only those cited by file name with `.jpg` are committed; the rest were looked at and are named for the record). Standing points are `x z yaw pitch n feet`.

How it was played, honestly: browser turns were scarce (one turn of fifteen minutes in the first ninety), so each run is a prepared script that walks to the nearest thing that answers, presses F, and takes a picture every half minute of game time. Where the script was blind (it went to the nearest answering thing, which a person would tire of sooner), that is said. In run 1 the first twelve pictures are covered by the pause menu, which my script left open (my fault, not the game's); the log of those lines (positions, prompts, presses) is real.

(Committed after every sitting.)

## The first minute

- **Load.** 5:05 pm, Thursday 29 October. The eye stands on the west pavement at `-0.47 9.43 0.24 0.02 0 0`, "Outside 44 Hudson", looking north up Hudson Street into a low sun (`r1-00-first`). As a painting this frame is good: long shadows, a lamp post against the sun, orange trees, a hydrant, crates of pumpkins and pears, a woman walking toward you. A stranger stops and looks. **stopped to look.**
- On screen, briefly: "WASD to walk · Q/E to change size · F to use or tag · Z to zoom". That is the whole of the instruction. Nothing says who Sal is, what Sal looks like, that Sal is hidden, or that the game is a search. The HUD's Sal portrait (top left, `r1-01-help`) is the only hint that there is someone to find.
- **H** shows and hides the HUD (it is not help): title, Sal's face, "Easy", a clock "00:00", a bulb (Hint), a muted speaker ("Enable sound"), the menu, date and place bottom left, "− 1.75 m +" bottom right. A stranger pressing H for help gets the HUD toggled and nothing else.
- **Esc**: "Paused": Resume, New hiding place, Difficulty · Easy, Back to where you started, Achievements · 0 of 71, Street motion · On, Close focus · On, How to play (`r1-02-esc`). "How to play" is the last item, below the fold of an 800 by 450 window: a stranger has to scroll the menu to find it.
- **Achievements page**: "0 of 71 this visit. Nothing is kept when the page is closed." Then 71 one-line riddles grouped WAYS IN, SIZES, PLACES…: "Under the door · Some flats are behind a shut door", "By the slot · Every shop has a slot in the floor near the back", "Through the bars · Three grates at the curb are numbered", "Cat height · Press Q", "Roof access · The stairs go on past the fourth floor", "Inside the post · One lamp post on Hudson Street is hollow". **This is the best help in the game**: it is the only place that tells a stranger there are ways in, small places, roofs, a hollow lamp post, an old local under the street. It is buried at item five of a pause menu. It helps a stranger; it does not get in the way.
- Turned left to the crates (`-0.47 9.43 1.10 -0.35 0 0`) and pressed **F**: no knock, no sound; the note "The dot opens on things that answer. Walk up to one and press F." (The crates are about a metre and a half away: the knock does not reach them, and the dot did not ring on them.) **dead.**
- Turned round through eight directions at the start (`r1-look0…7`, under the menu): `claude.offers()` found **nothing at all within reach in any direction** from where the game puts you, and the dot rang on nothing at eye level. The first thing a stranger can use is inside a shop.

## Run 1: the curious walker (time line)

Game time `t`, block clock `h`. Line pictures `r1-NN` (under the menu until r1-12) and `r1b-NN` (the same run after the menu was shut, continued without a reload).

| t | h | where | what | mark |
|---|---|---|---|---|
| 0:30 | 5:09 | start, -0.47 9.43 | as loaded, low sun up Hudson | stopped to look |
| 1:00 | 5:13 | same, facing crates | turned to crates | fine |
| 1:30 | 5:17 | same | F on crates: a note, no knock | dead |
| 2:00 | 5:21 | -7.28 14.03, Side B Records | turned left, walked 3 s straight into the record shop door | fine |
| 2:30 | 5:25 | -7.87 14.03 | "Flip through" on a bin: records tilt, "Let it fall back" | fine |
| 3:00–6:00 | 5:29–5:53 | same bin | six more bins, the same flip each time; every bin is the same working | dull |
| 6:30 | 6:01 | -7.87 14.03 -0.79 -0.60 | looking down into a flipped bin: **whole frame black** but the prompt (`r1-10`, also r1-11, r1-12, r1b-01; four pictures) | ugly |
| 7:30 | 6:09 | -9.90 12.25, the back wall | a plain dark blue wall, a light switch, a grey plaque, poster grid (`r1b-03`) | dull |
| 8:00 | 6:13 | -9.90 12.28 2.11 -0.39 | counter, banker's lamp "Switch off": **the room does not change** between on and off (`r1b-04`) | dead |
| 9:00 | 6:25 | -9.90 12.28 2.38 -0.47 | cash register "Ring no sale" → "Shut the drawer"; the register is four black boxes (`r1b-07`) | ugly |
| 9:30 | 6:47 | -6.29 14.02 | the front window: records on pegboard, Fourth Ward and Swim Team covers twice in one view (`r1b-09`) | dull |
| 10:00 | 7:10 | -5.94 14.02 | the New Arrivals bin, lettered dividers JAZZ A-H, DUB (`r1b-10`) | fine |
| 11:00 | 8:18 | 0.74 9.26, the street | out again: night has fallen in about a minute of play (`r1b-12`) | stopped to look |
| 11:30 | 8:40 | -0.92 0.07, outside Village Coffee | lamp-lit pavement, tables, a man on his phone (`r1b-13`) | fine |
| 12:00–13:00 | 9:03–9:25 | -2.65 -1.71 … -2.68 1.67, outside 46 | Hudson Market's window "Provisions since 1958 · Daily 7 am – 10 pm" (`r1b-15`); nothing within reach answers | dull |
| 13:30 | 9:48 | 2.66 6.83, in the road | nothing within reach | dull |
| 14:00 | 10:10 | 8.31 4.42 | Luca's Pizza front across the road (`r1b-17`) | fine |
| 14:30 | 10:33 | 9.28 4.42 | the east pavement at night, a man reading a paper at the newsstand | stopped to look |

(The browser was taken at 14:30 of game time; the run was not finished: no door to a stair hall was found by walking the west pavement, no paper was read.)

- **First dull moment**: 3:00, the record bins: seven bins, one working, the same tilt every time, no record you can pull out and look at. `-7.87 14.03 2.95 -0.94 0 0`.
- **First dead thing**: 1:30, F on the crates of fruit beside the start: nothing, and nothing else within reach of the start in any direction. `-0.47 9.43 1.10 -0.35 0 0`.
- **First ugly frame**: 6:30, looking into a flipped bin: a black screen with "Let it fall back" on it. `-7.87 14.03 -0.79 -0.60 0 0`, `r1-10.jpg`.

## Run 2: the shrinker

Fresh load, same start. Q within the first second, then at each size a look round in four quarters (`claude.offers()` for what answers within reach, a picture each), then the nearest answering thing, then Q again. Then E three times, walk into the first shop the start faces (Hudson Market, 3 s), and the same there. The clock runs slower when small (34 cm: about 6 minutes of clock per minute of play; 7 cm and 8 mm: about 4).

| t | h | where | what | mark |
|---|---|---|---|---|
| 0:30 | 5:08 | start, 34 cm | Q: the camera drops to cat height, nothing else changes | fine |
| 1:00 | 5:11 | -0.47 9.43 0.24 -0.12 1 0 | the chalk hopscotch, the hydrant, the crates from below, low sun: a lovely frame (`r2-02`) | stopped to look |
| 1:30–2:30 | 5:14–5:19 | same, three quarters | one thing within reach in four directions: "Pick up the end of the lead" | dull |
| 3:00 | 5:22 | -0.23 9.13 -0.69 -0.27 1 0 | a red dog's lead tied to the lamp post: F says "The clip is open and the lead is still tied. Whatever was on it slipped its collar, not the knot." (`r2-06`). The first line of story in the game, and it is good. F again says the same; nothing follows from it | stopped to look |
| 3:30 | 5:25 | -1.38 7.08, 34 cm | nothing within reach; turned and walked | dull |
| 4:00 | 5:27 | same, 7 cm | Q again | fine |
| 4:30–6:00 | 5:29–5:34 | -1.38 7.08, 7 cm, four quarters | weeds in the paving joints, a leaf, the hopscotch lines as wide as roads, a sky at the end of the street (`r2-09`, `r2-11`). **Nothing within reach in any direction** | dull |
| 6:30–7:00 | 5:36–5:38 | -2.02 5.83, 7 cm | nothing; walked into the foot of the shopfront | dull |
| 7:30 | 5:39 | 8 mm | Q again | fine |
| 8:00–9:30 | 5:40–5:43 | -2.02 5.83, 8 mm, four quarters | asphalt grain the size of boulders, an orange brick plinth, the hydrant across the road out of focus (`r2-16`, `r2-18`). Nothing made for 8 mm within reach, nothing rings | dull |
| 10:00 | 5:45 | 8 mm, F at the ground | the knock: "stone" (the only knock of the three runs; `claude.knocks()` = `box:stone:ground`) | fine |
| 10:30 | 5:48 | E E E, 1.75 m | grew back in three presses | fine |
| 11:00 | 5:52 | -8.10 4.34 1.44 -0.05 0 0, Hudson Market | inside the first shop: a blank paper-towel roll, a red blob with no shape, low-poly canisters under a "TAKE A NUMBER · CARDS $10 MIN" board (`r2-22`) | ugly |
| 11:30–13:00 | 5:55–6:04 | same, 34 cm, four quarters | a barrel ("Lift the barrel lid", 1.5 m away), cereal boxes with price tags, a blank teal wall (`r2-24`) | dull |
| 13:30–14:00 | 6:07–6:09 | -8.31 3.21 … 4.72, 34 cm | walked into a teal shelf end: a dark frame of flat planks (`r2-28`) | ugly |
| 14:30–17:00 | 6:11–6:21 | -8.31 4.72, 7 cm, four quarters | floorboards and the shop seen low, the street through the door (`r2-30`, `r2-31`); nothing within reach | dull |
| 17:30–20:00 | 6:23–6:36 | -8.36 5.03, 8 mm, four quarters | boards, grit, the barrel's foot as a black wall (`r2-36`, `r2-39`); nothing within reach | dull |

- At no size, on the street or in the shop, was anything made for the small visitor within a few steps of where the game puts you. A shrinker who does not already know where to go (the achievements page's riddles are the only clue) finds pleasant low views and nothing to do. Hart's "even if you don't see them, when you get smaller, you realize they're there" is not true of the first twenty minutes.
- **First dull moment**: 1:30, 34 cm at the start: one thing within reach. `-0.47 9.43 1.81 -0.12 1 0`.
- **First dead thing**: 4:30, 7 cm on the pavement at the start: nothing in four directions. `-1.38 7.08 0.51 -0.12 2 0`, `r2-11.jpg`.
- **First ugly frame**: 11:00, the counter display just inside Hudson Market. `-8.10 4.34 1.44 -0.05 0 0`, `r2-22.jpg`.

## Run 3: the one who waits for night

Fresh load. A slow walk of the block at full height: the west pavement north with the shops on the left, across, the east pavement south, looking up at the flats at the corners, a picture every half minute, F now and then at whatever is ahead. No `setHour` was needed: the lamps came on by themselves.

**How long the evening takes** (measured in runs 1 and 3, the same both times): the clock runs 5:05 → 6:25 pm in the first ten minutes of play (8 minutes of clock a minute), then at about 6:25 it jumps to 45 minutes of clock a minute: 6:25 → 10:30 pm in five and a half minutes of play. The street lamps and shop lights are on by 6:15. So the golden hour, the best-looking thing in the game, lasts ten minutes, and the evening, when the block should come alive, passes in five. Small, the clock runs slower (34 cm: 6 min a minute; 7 cm and 8 mm: 4).

| t | h | where | what | mark |
|---|---|---|---|---|
| 0:30 | 5:09 | start | low sun up Hudson, as in run 1 | stopped to look |
| 1:00 | 5:13 | -0.47 9.43 facing west | 44's and 46's shopfronts | fine |
| 1:30 | 5:17 | -0.47 1.65 | Hudson Market's window: hanging bulbs, pails of zinnias, the A-board (`r3-03`) | stopped to look |
| 2:00 | 5:21 | -0.47 -6.13 | Village Coffee's front, door open onto a tiled floor (`r3-04`); F at the paving ahead: a note, no knock | fine |
| 2:30 | 5:25 | -0.47 -13.91 1.57 0.05 0 0 | **a lit passage marked "50 APARTMENTS"**, two bell panels, stairs beyond (`r3-05.jpg`): the way up, plainly drawn, and nothing rings on it from the pavement four metres away | stopped to look |
| 3:00 | 5:29 | same, looking up east | water towers, fire escapes, a parking meter "Pay by plate HUDSON 105192 $5.00 / hr" (`r3-06.jpg`) | stopped to look |
| 3:30 | 5:33 | 0.56 -13.91 | tried to cross: stopped after a metre by the parked cars | dead |
| 4:00–6:30 | 5:37–5:57 | 0.56 -12.35 | **stuck** between the parked cars and the kerb: W south does not move; the view is two car bonnets and the east side (`r3-10`) | dead |
| 7:00–8:30 | 6:05–6:13 | 7.50 -4.57 → 13.20 1.49 | (my walk re-planned around the cars) across and down the east pavement: Luca's door, the checked floor, the oven glowing at the back (`r3b-04`, `r3b-05`) | stopped to look |
| 9:00 | 6:25 | 13.20 10.82, Tiny Town | a toy shop window full of things; "45 APARTMENTS" and a bell panel by its door (`r3b-06`) | fine |
| 9:30 | 6:47 | 13.20 13.93, looking up | dusk; the clock now races | fine |
| 10:00–13:30 | 7:10–9:25 | 9.86 12.32 → 10.58 10.73 | **stuck again** among the cars trying to cross back west; the view across: Side B Records and Hudson Market lit, the lamp post, a bicycle (`r3b-09`, `r3b-13.jpg`) | stopped to look (once), then dull |
| 14:00 | 9:47 | 10.58 10.71 1.57 0.40 0 0 | looking up at the flats over 44 and 46 at a quarter to ten: **every window of three storeys dark**, a string of bulbs on the roof (`r3b-15.jpg`) | dead |

- **What changes at night**: the street lamps and shop windows light the pavement, the wet road shines, the shop interiors glow through the glass; it is the second-best look in the game after the golden hour. **What goes dead**: the flats. At 9 pm and 9:47 pm the three upper storeys over the west side were black in every window; across Perry Street a building had a few lit windows. A stranger who waits for night to see the households at home sees empty buildings. Shops: Hudson Market says "Daily 7 am – 10 pm"; the run did not reach ten with a picture of it (the run 1 pictures at 10:10–10:33 pm show Luca's still lit).
- **What is worth staying for**: ten minutes of golden hour, then two minutes of dusk. Nothing happens at the change (no sound was reported, no event, no note); the clock simply races.
- **First dull moment**: 4:00, stuck between cars at `0.56 -12.35 3.14 0 0 0`, looking at bonnets.
- **First dead thing**: 3:30, the street cannot be crossed where a person would cross it: parked cars bumper to bumper along both kerbs, and W into the gap between two of them stops dead. `0.56 -13.91 -1.57 0 0 0`.
- **First ugly frame**: none in this run that was not already in runs 1 and 2; the worst is the dark flats, `r3b-15.jpg`.
