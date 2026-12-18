# Blind playtest: five shops (44, 46, 50 west; 45, 51 east)

Played as a visitor, without the source. Hour 17.08 (5:05 pm) throughout: all five
shops were lit and open. Standing points `x z yaw pitch n feet`; yaw 0 = north,
1.571 = west, 3.142 = south, -1.571 = east. `n` in `claude.offers()` is grid points
of 48 by 27.

Status: **stopped at the lead's word** (14:07 UTC). Covered: pictures + `offers()` at
sidewalk, door, middle, back in four directions for all five shops; a full 1.5 m grid of
`offers()` for the record shop only, and 5 grid points of the toy shop's front window.
NOT covered: no presses at all (`claude.press('KeyF')` was never run, so "answers" below
means only "offers() lists it": nothing is confirmed to change on use), no grid for 46,
50, 51 and most of 45, no small-size look (34 cm, 7 cm, 8 mm) anywhere, no 9 pm look.
Most of the session was spent queued for a browser (slots busy 30-50 min at a time).

## First reading (door / middle / back, 4 directions, pitch -0.2)

The single biggest finding already: **from the door of every shop, nothing answers.**
`offers()` is empty at x = -5 (west) / 16.3 (east) in all four directions in four of
the five shops; a visitor who walks in and looks around sees a full shop and no
prompt anywhere. Reach is about 1.4 m, so everything has to be walked up to.

| shop | point | what offers() named |
|---|---|---|
| 44 Records | door -5 12 | nothing (N S E W) |
| 44 Records | middle -8 12 | "Flip through" x7 on the bins along z 12.64 (n 60-80: good) |
| 44 Records | back -11 12 | "Switch off" -10.6,1.29,12.7 (counter lamp, n 195); wall switch -11.86,1.41,12.7; "Ring no sale" -10.69,1.03,13.1 (n 20) |
| 45 Toys | door 16.3 12 | facing E only: two ceiling "Switch off" at 18.45,2.83 (n 2 each, 2.5 m off) |
| 45 Toys | middle 19.3 12 | S: "Switch off" 19.4,1.19,12.54 (n 159); "Ring up the till" 18.93,0.88,13.31 (n 51). E: "Switch off" 21.32,2.08,12.82 (n 7) |
| 45 Toys | back 22.4 12 | W: five "Switch off" (wall lamps 21.3,0.9-2.1,12.7; ceiling 19.84,2.83) |
| 46 Market | sidewalk W | two "Switch off" over the window at -4.48,2.51,3.12/0.88 (n 4) - lamps OUTSIDE answer from the pavement |
| 46 Market | door -5 2 | nothing |
| 46 Market | middle -8 2 | "Weigh the ham" -8.84,1.94,2.18 (n 127); "Ring the bell" -8.55,1.52,2.85 (n 39); "Switch off" -8.61,1.09,3.4 |
| 46 Market | back -11 2 | nothing in any direction |
| 50 Books | door -5 -18 | nothing |
| 50 Books | middle -8 -18 | facing E only: ceiling "Switch off" -5.96,2.75 (n 6) |
| 50 Books | back -11 -18 | "Spin the globe" -10.45,0.86,-18.82 (n 122); four "Open the drawer" at -11.48 (n 14, 29, 8, 3); two ceiling lamps n 3 and 1 |
| 51 Clocks | door 16.3 -18 | facing S: "Switch off" 17.27,1.52,-16.98 (n 111), "Ring bell" 16.98,1.28,-16.75 (n 38), "Switch off" 16.83,1.19,-16.59 |

## 44 Side B Records (west, z 8.25-15.75, x -4.8 to -11.8)

Grid: offers() from 30 standing points 1.5 m apart, 4 directions x pitch -0.1 and -0.55.
38 things answer. Nothing answers from the doorway (x -5 to -5.8, z 11-13).

What `offers()` named (best stand `x z yaw pitch`, best n of 48x27):
- "Try it" -11.85,1.02,14.68: n 648 from -11.8 14.25 3.142 -0.1 (a huge target, back SW corner; only 3 of 30 points)
- counter lamp "Switch off" -10.6,1.29,12.7 n 426; second desk lamp -10.77,1.11,9.31 n 244; listening-desk lamp -6.28,1.31,10.21 n 114 (1 point only)
- "Tear off a number" x4 on the back-wall flyer -11.66,1.65,8.33-8.58 (n 213/119/38/30)
- "Flip through" x17 along the two bin rows z 12.64 and z 13.43/14.44 (n 18-115): the shop's main thing, good targets
- wall switch -11.86,1.41,12.7 n 77; "Ring no sale" -10.69,1.03,13.1 n 77
- "Put the needle down" -6.38,1.11,8.73 n 65 and 9.54 n 42; "Press 45" -6.19,1.08,9.87 n 13; "Look through the glass at the stylus" -6.25,1.1,9.6 n 8 (all only from -7.3 9.75)
- ceiling "Switch off" -6.19,2.55,16.01 n 41; -9.85,2.55,16.01 n 35; -9.98,3.15,13.58 n 4
- "Play the tape" -10.75,1.07,9.16 n 14; "Switch the amplifier on" -10.38,0.55,10.67 n 12

Seen in the pictures and NOT in any list (does nothing from anywhere on the grid):
orange armchair and the note lying on its seat (-8.5, 9.5); the two big floor speakers
beside the hi-fi stack and at the back wall; the stacked amps with VU meters as a whole
(only two small spots answer); the "NEW ARRIVALS" bin by the south window (-5.5, 15);
the crate of LPs on the floor (-8.5, 10.5) and the box under the listening desk; the
cassette wall ("CASSETTES / DUBS"); the records shelved on every wall; the umbrella
stand and door mat; the window-seat records; the posters and the hand-written notes
("27 May 84 JACK + K" on the back wall, "...needed for nights" card); the bar stool by
the counter; the cardboard box on the floor at the back (-9.5, 9.5).

## 45 Tiny Town toys (east, z 12) - pictures from 16.3, 19.3, 22.4 at z 12; grid only at x 16

Answers (offers): front-window display at floor level x 15.5-16.3, z 8.6-10.4, reached
from 16 9.75 (yaw 0 or 3.142, pitch -0.55): "Spin the zoetrope" (n 27), "Look into the
kaleidoscope" x2 (n 21, 18), "Switch off the town lights" (n 20), "Spin the top" x4
(n 8-18), "Set the points for the siding" (n 8, nearly unfindable). Window lamps "Switch
off" 17.29,1.08,8.8-10.0 (n 69-89). "Ring up the till" 18.93,0.88,13.31 (n 51, from
19.3 12 3.142). Counter lamp 19.4,1.19,12.54 (n 159). Back wall lamps 21.3,0.9-2.1,12.7.
Ceiling lamps 18.45/19.84,2.83 (n 2 from the door: unfindable from there).
Seen and not in any list (rough; full grid not done):
- the big Ferris wheel by the counter (~19.5, 13) - wants a turn
- the spiral marble run in the SE corner (~17, 15) - wants a marble dropped
- the floor train track round the shop and its train
- the teddy bear in the red wagon (~18.5, 14) - pull the wagon, hug the bear
- the toy plane and balloon hanging from the ceiling
- the little houses and trees on the green table (~17.5, 10.5)
- "FREE GIFT WRAP" counter front, the abacus-like toy on the counter
- the shelves of boxed toys, dolls, sailboats on every wall
- the shelf of black figures on the north wall
- nothing at all answers from the doorway 16.3 12 in three of four directions

## 46 Hudson Market (west, z 2) - pictures only, no grid

Answers: "Weigh the ham" -8.84,1.94,2.18 (n 127) and "Ring the bell" -8.55,1.52,2.85
(n 39) and a counter lamp -8.61,1.09,3.4, all from -8 2. From the pavement (-2.4 2
yaw 1.571) two outdoor lamps over the window answer "Switch off" (n 4). Nothing from the
door (-5 2) or from the back (-11 2) in any direction.
Seen and not listed from where I stood (stand within 0.8 m before calling dead):
- the glass-fronted drinks fridges on the north wall (-9, -1) - doors to open
- the chest freezer beside them
- "TAKE A NUMBER" ticket dispenser over the deli (-9, 0)
- the deli case of meats (GENOA, BOILED HAM tags) - only the ham scale answers
- the produce crates under the front window: oranges, apples, peppers, pumpkins
- the ORDERS counter ("Ring twice for ...", order slips) (-8, 5)
- the shelves: oil & vinegar, tea & coffee, cereals, tinned goods, cordials
- the stairs at the back (-11, 0) going up behind a door, the dark back doorway
- the paper slip lying on the floor (-8, 0.5)
- the hanging salamis over the deli

## 50 Lenox Books (west, z -18) - pictures only, no grid

Answers: "Spin the globe" -10.45,0.86,-18.82 (n 122) and four "Open the drawer" on the
card-catalogue chest at -11.48 (n 29, 14, 8, 3), from -11 -18 yaw 0. Ceiling lamps n 1-6.
Nothing from the door (-5 -18) or the middle (-8 -18) except one ceiling lamp.
Seen and not listed:
- the two rolling library ladders on the shelf rails (-6, -14 and -10, -22) - climb, slide
- the books on every shelf - pull one out; "STAFF PICKS" and "ART - NEW YORK" sections
- the cash register on the desk by the window (-6, -15)
- the table-lamp on the side table by the armchair (-10.5, -19)
- the leather armchair and the sofa - sit
- the stacks of books on the floor by the door
- the plant by the window, the waste bin
- the back passage between shelves (-11, -21) ends in a blank dark wall

## 51 Brass & Bell clocks (east, z -18) - pictures and offers at door only

Answers: from the door 16.3 -18 yaw 3.142: "Switch off" 17.27,1.52,-16.98 (n 111),
"Ring bell" 16.98,1.28,-16.75 (n 38), "Switch off" 16.83,1.19,-16.59. The middle and
back were not read (browser lost). Pictures not reviewed.

## Counts (offers only; no presses made)

| shop | standing pts read | things offers() named | seen & wanted, not named |
|---|---|---|---|
| 44 Records | 30 grid + 16 views | 38 (4 with n <= 14) | 14 |
| 45 Toys | 5 grid + 16 views | 22 (siding n 8, ceiling lamps n 2) | 10+ |
| 46 Market | 13 views | 5 | 10+ |
| 50 Books | 13 views | 9 (drawer n 3, lamps n 1-6) | 8 |
| 51 Clocks | 6 views | 3 | not read |

Prompt-without-change: not tested (no presses). Broken: none seen; `claude.errors()` empty
at every point read.
