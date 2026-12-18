# Going in and up, played blind

A visitor's playtest of the review build of `main-3s1yg3` at 87102ec (18 December, 19:40 to 21:13 UTC, when the machine restarted), then of later merges. Played with the game's own keys from where the game puts a visitor (`claude.run` with keys held, `claude.face`, `claude.aim` to turn to a thing as a mouse would, `claude.press`). No source read but `run`, `face`, `place` in the probes. Standing points are `x z yaw pitch n feet`. Pictures in `going-up/` beside this file, 800 by 450.

How it was played, honestly: each sitting is a script that walks, looks round in eight to twelve directions (`claude.offers()`, `claude.far()`), uses what answers and takes a picture. Climbing is done by feeling for the way up (a step of W in sixteen headings, then W along the one that rose): a person with eyes would find the stair quicker. Seven sittings, about twenty-five minutes of browser in two and a half hours of waiting (each turn came 8 to 25 minutes after asking). **Which world**: everything in "The first five minutes" and the time line down to the flat is on the older world (87102ec); the card, the first-floor stair hall and the second-floor lift are on the merged world (ac74ca6 at 21:19, then 3bb1327/18052f7 at 22:15). At 22:20 the lead closed the browser slot for memory: runs 2 (a flat at night) and 3 (the first five minutes on tonight's merge) were **not played**; their scripts are ready (`tools/claude/shots/tmp/up-r2.mjs`, `up-r3.mjs`).

## The first five minutes (run 1)

- **Load**, 5:05 pm, `-0.47 9.43 0.24 0.02 0 0`, "Outside 44 Hudson". The first frame (`r1-00-first.jpg`) is a painting: low sun up Hudson, Hudson Market's green front with its string of bulbs, crates of pears and pumpkins, a hydrant, chalk hopscotch, a man walking toward you. **stopped to look.**
- **On screen** with the game's frame shown (`claude.ui(true)`): "Searching for Sal · Easy · 00:00 · THURSDAY, OCTOBER 29 · Outside 44 Hudson · 1.75 m". That is all the text. No card, no word of what the game is or who Sal is, no keys (at 87102ec; the card is promised in a later merge).
- **After the merge at 21:19 (ac74ca6) the first screen has a card** (read from the page; the game's own filmed frame does not include it): "Find Sal. He drives the yellow cab at the curb: yellow checked shirt, flat cap. He is hiding somewhere on this block. Sal is full size. He is on the street, in a shop, in a yard or on a roof." Then the keys: WASD walk, Q E smaller larger, F use what the dot is on, Z zoom, H ask a neighbor, Esc menu. It says what the game is and who to look for: good. But it says Sal is **not** in a flat and is full size, so a stranger who reads it has no reason to go upstairs into a flat or to shrink: the card itself steers people away from the stair halls, the flats and the small worlds. It is still on screen after three seconds of play.
- **Look round from the start**, eight directions: `claude.offers()` empty, `claude.far()` null every way. Nothing answers or rings from where the game puts you. **dead.**
- **The west pavement north** (x = -1, stopping every 2.5 m from z 7 to -13.9 and looking west at the fronts): offers empty and the dot rang on nothing at every one of ten stops, past 46 (Hudson Market), 48 (Village Coffee) and 50 (Lenox Books). Pictures: the market window "HUDSON • 46 Provisions since 1958 Daily 7 am – 10 pm" with flowers in pails (fine), 48's window with a man on his phone (`r1-02`, fine). **dull**: a minute of walking past glass with nothing to do.
- **The way in** was found by eye, not by the game: at `-1.0 -13.9 1.57 0.05 0 0` a lit narrow passage between 48 and 50, a brass sign "50 APARTMENTS", two bell panels, a corridor of hanging lamps (`r1-05-passage.jpg`). It is plain and handsome once you are in front of it; from the pavement a metre away **nothing rings** (`far` null, offers empty at 2.5 m). A stranger who does not look left at the right moment walks by.
- **Time to find a way up from the start: about 9 s of walking (sim 8.5 s)**, but only because the script stopped at every door; the game did nothing to point at it.
- **The bells**: step into the mouth of the passage (`-3.6 -13.9 1.57 0 0 0`) and six buttons answer: "Buzz 4F", "Buzz 3F", "Buzz 2F" on each side (n = 13 to 24 of 1296 screen points: small but found). Each press gives a voice, and they are the best writing met so far: "I'm halfway through a print. Don't open that door." · "It's your move. I haven't got all day." · "I don't have another copy of chapter seven." · "Can you bend your knees in it? Good. Now try the wings." · Someone mutes the strings. "We start at eight." **stopped to look.** But the bell panel itself (`r1-08-bells.jpg`) is a black box with three white slips and three studs: the names are not readable at arm's length, and nothing buzzes the door open; the voices are notes, there is no sound of a latch.
- **The corridor** (`r1-07-corridor.jpg`): long, lit by three hanging glass lamps, boards, a dado rail. **fine**, close to a photograph.

## Run 1: up (time line)

`t` is game time from load (the script's sim), `h` the block clock.

| t | h | where | what | mark |
|---|---|---|---|---|
| 0:00 | 5:05 | start | first frame, no text but the HUD | stopped to look |
| 0:00–0:10 | 5:06 | west pavement, z 7 → -13.9 | ten stops, nothing answers, nothing rings | dull |
| 0:10 | 5:06 | -1.0 -13.9, looking west | the "50 APARTMENTS" passage found by eye (`r1-05-passage.jpg`) | stopped to look |
| 0:10–0:15 | 5:07 | -3.6 -13.9 | six bells, five voices | stopped to look |
| 0:20 | 5:08 | the corridor | lit, long, fine (`r1-07-corridor.jpg`) | fine |
| 0:20–1:05 | 5:08–5:14 | foot of 50's stair, -14.4 -14.7 | **the foot of the stair is nearly black** (`r1-13-stairfoot-black.jpg`): a brick jamb, then a wall of black, a handrail at the right edge. The first sitting's walker went round in a loop of four points here for 45 s without finding the flight | ugly, dead |
| 1:05 | 5:14 | landing door at the stair foot | "Open door" → "Close door": a door to the back yard (`r1-14`): NO SMOKING sign on the glass, a poster | fine |
| 1:10–3:00 | 5:15–5:30 | behind 50 Hudson | went out of the back door by mistake: a yard with stepping stones, a fence of black planks, a bench, a pergola with bulbs, a ginkgo (`r1-up2-yard.jpg`). A good frame; nothing in it answered at 1.75 m | fine, then dull |
| (sitting C/D) 0:12–0:45 | 5:07–5:11 | 50's stair | climbing by feel: the flight is found going south-west (yaw 5.5); feet 2.05 at a half landing (`r1c-up-01`, a brown wall and a red wall filling the frame), 4.10 at the first floor | fine |
| 1:08 | 5:15 | first landing, -14.6 -14.4 4.1 | a window onto the back yards: fire escapes, a pergola, ivy (`r1d-00-landing1.jpg`). From the landing two things answer: "Open door" (2 m) and "Switch off" (2.5 m) | fine |
| 1:24 | 5:16 | same | the landing switch: "Switch off" → "Switch on": no visible change in a sunlit hall | dead |
| 1:26 | 5:16 | flat door, -11.94 -18.82 | "Open door" → it opens; walked through to "50 Hudson, 2nd floor, North" | fine |
| 1:27 | 5:16 | in the flat, -9.76 -18.43 4.1 | four views: a bathroom with a basin, mirror and cistern; a kitchen counter with shelves; a table of books, a green banker's lamp and sash windows (`r1d-flat-07.jpg`); a bed alcove with a chalkboard "OUT / BACK" list, a framed note, a typewriter on a desk, a pendant shade (`r1d-flat-09.jpg`) | stopped to look |
| 1:28–1:44 | 5:17 | same | what answers from the middle of the room, in twelve directions at two pitches: **three things**: two drawers of one chest and the bedroom door. Lamp, tap, book, window: none answered (the banker's lamp on the table, the basin tap, the books, the sash windows) | dead |
| 1:45 | 5:17 | 34 cm, same spot | three drawers, the door, and **three "Switch off" at y 2.75–3.18**, i.e. on the floor below, offered through the floor | dead (and a fault) |
| 1:50 | 5:17 | 7 cm | one drawer, 0.42 m away; looking north and west the frame is **black** (`r1d-flat-7cm-black.jpg`) | ugly |
| 1:52 | 5:17 | 8 mm | the drawer still offered at n = 5; F at it: "The dot opens on things that answer. Walk up to one and press F." Nothing made for 7 cm or 8 mm within the turn | dead |
| 2:06–2:44 | 5:18–5:28 | first landing | climb to the second floor: from the landing the feel for a way up found nothing in sixteen headings (the flight on from this landing is not found by walking forward a metre from the flat door) | dead (the script's limit as much as the game's) |

- **First dull moment**: 0:00–0:10, the west pavement: ten stops looking at shop fronts and nothing answers or rings. `-1.0 4.5 1.57 0.05 0 0`, `r1-01`.
- **First dead thing**: the start itself: nothing within reach in eight directions. `-0.47 9.43 0.24 0.02 0 0`. Inside: the flat's lamp, tap, books and windows do not answer: `-9.76 -18.43 * -0.15 0 4.1`.
- **First ugly frame**: the foot of 50's stair, a wall of black with a brick jamb. `-14.43 -14.73 * 0 0 0`, `r1-13-stairfoot-black.jpg`. Also: walking 3 s west from the pavement at z -3.5 put the face into 48's red pilaster and a green column, a frame of two flat colours (`r1-in-wall.jpg`).

After the restart (world at ac74ca6, then 3bb1327): two more climbs of 50's stair reached the first floor again (sim 0:15 to 4:08 with the feel-walk; a person sees the flight at once). From the first-floor landing window, `-14.63 -13.96 * 0 0 4.1` at 6:02 pm (`r1g-04-stairhall.jpg`): **the best frame indoors so far** — a brick wall with a cast-iron "2", the flight on up with its turned balusters and handrail, a hanging enamel shade lit warm, a flat door with its small sign, the yards and a water tower through the glass. **stopped to look.** From that spot, though, nothing answers (`offers` empty in twelve directions) and the dot rings on nothing, not even the flat door at the top of the next flight.

Merged world (18052f7), 22:17–22:20, the last sitting before the slot was closed:

| t | h | where | what | mark |
|---|---|---|---|---|
| 0:15 | 5:07 | the kerb outside 50, `-1.0 -13.9 1.57 0.05 0 0` | still **nothing rings and nothing answers** from the kerb (`far` null, offers empty) | dead |
| 4:09 | 5:42 | first-floor landing, `-14.63 -13.78 * 0 0 4.1` | offers empty in twelve directions | dull |
| 9:20 | 6:28 | second-floor landing, `-12.32 -22.56 * 0 0 7.25` | arrived with the face against a wall: a frame of two flat browns, nothing else (`r1h-04-landing2-wall.jpg`) | ugly |
| 9:22 | 6:28 | same | **the lift**: "Call the car" (n = 9, small) and "Try the gate" (n = 70). F on "Call the car": nothing said, the prompt stays "Call the car", no sound reported; F on the gate: "Latched while the car is running." Looking at the gate (`r1h-06-liftgate.jpg`): a blue steel gate, the brick shaft and cables above, a counterweight: a real lift shaft, well made | fine, but no answer to the call |

Not reached before the slot was closed: a locked door, going under a door small, the third and fourth floors, the roof, the lift ride, run 2 (night), run 3.

## The ten changes that would most improve it, most valuable first

1. **Make the apartment passages ring from the pavement.** "50 APARTMENTS" is the way up and it is silent from 2.5 m: let the bell panel (or the brass sign) ring on the dot from the kerb, and the name slips be legible at arm's length.
2. **Light the foot of the stairs.** At 5:10 pm the stair foot of 50 is a black wall (`r1-13-stairfoot-black.jpg`); a stranger sees no flight. A globe or a lit window at the turn.
3. **The five things a hand tries first in a flat must answer**: the banker's lamp on the table, the basin tap, a book on the table, a sash window, the bedside lamp. In the first flat entered only drawers and a door answered.
4. **Something for 34 cm, 7 cm and 8 mm within three steps of a flat's door**: under the bed, at the skirting by the chest. Nothing answered at those sizes where one stands on entering.
5. **The landing switch should change something visible by day** (the globe's glow, a click, the shade going dark); "Switch off" in a sunlit hall looks dead.
6. **Bells that let you in**: after the voices, a buzz and the latch clicking, or the door to the corridor ajar.
7. **Do not offer things on the floor below** ("Switch off" at y 2.75 seen from the 4.1 floor at 34 cm).
8. **The black frames at 7 cm** in the flat (`r1d-flat-7cm-black.jpg`) and at the stair foot.
9. **The card steers people away from the flats and the small sizes.** "Sal is full size. He is on the street, in a shop, in a yard or on a roof." A stranger who reads it has no reason to ring a bell, climb, enter a flat or press Q. Add one line that invites them in and down ("The neighbours are home; some doors are open. Get small and look closer.").
10. **"Call the car" must answer at once**: a click, the car's hum in the shaft, a note ("The car is coming up"), the prompt changing to "Waiting for the car". As it is the press looks dead; the gate line ("Latched while the car is running") is good.

## What worked and must not be broken

- The first frame at 5:05 pm (`r1-00-first.jpg`).
- The "50 APARTMENTS" passage and its lit corridor (`r1-05-passage.jpg`, `r1-07-corridor.jpg`).
- The five voices on the bells: the best writing met.
- The flat at 50 2nd floor North: bathroom, kitchen, books, lamp, typewriter, chalkboard list (`r1d-flat-07.jpg`, `r1d-flat-09.jpg`): reads as someone's home.
- The flat door opens with one press and the place line changes as you go in.

## Faults

- `claude.errors()` empty at the end of every sitting.
- Offers through the floor at 34 cm in 50 2nd North (three "Switch off" at y 2.75–3.18).
- Black frames: the stair foot of 50 (`-14.4 -14.7`, both sittings), 7 cm in the flat (`-9.76 -18.43`).
- Back door at the stair foot leads to the yard; easy to take for the way on.
- Arriving at the second-floor landing of 50 (`-12.32 -22.56`, 7.25) the eye can stand pressed to a wall: a frame of two flat colours (`r1h-04-landing2-wall.jpg`). Also on the pavement at `-3.4 -3.5` facing west (`r1-in-wall.jpg`).
- The second-floor lift's "Call the car" target is small (n = 9 of 1296 points at 0.6 m).
- Never stuck: every place walked into could be walked out of with the keys. `claude.walk` was never used.
