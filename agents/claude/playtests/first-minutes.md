# The first twenty minutes, played cold

A visitor's playtest of the review build of `main-3s1yg3` at 9b8016a ("The knock, the ring and the eye"), 18 December 16:00 to 19:15 UTC. Played only with the game's own keys from where the game puts a visitor (`claude.run` with keys held, `claude.face`, `claude.press`, `claude.aim` to turn to a thing as the mouse would); no source read but `run`, `face`, `place` in the probes. Pictures are in `first-minutes/` beside this file, 800 by 450. Standing points are `x z yaw pitch n feet`.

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

(to come)

## Run 3: the one who waits for night

Seen in passing in run 1: the block clock ran 5:05 pm → 6:25 pm in the first ten minutes of play (about 8 minutes of clock per minute of play), then 6:25 → 10:33 pm in the next five (about 45 minutes of clock per minute). Dusk comes at about ten minutes of play and then the evening is gone in five.
