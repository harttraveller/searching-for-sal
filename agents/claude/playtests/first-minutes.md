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

Seen in passing in run 1: the block clock ran 5:05 pm → 6:25 pm in the first ten minutes of play (about 8 minutes of clock per minute of play), then 6:25 → 10:33 pm in the next five (about 45 minutes of clock per minute). Dusk comes at about ten minutes of play and then the evening is gone in five.
