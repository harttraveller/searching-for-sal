# Blind playtest: the four east shops (45, 47, 49, 51)

**Coverage is partial: 45 Tiny Town (new build, f23df27) at 1.75 m only. 47, 49 and 51 got
pictures but no prompt sweep. No small-size runs.** Browser time was the limit. One
`claude.walk` + `claude.prompt()` took 1 s when the machine was quiet and 5–30 s under load.
My page was lost seven times in the middle of a sweep (slot handed on, a protocol timeout at
30 min, the memory guard), and each loss threw away every reading not yet on disk. None of
these freezes came from the game; I could not reproduce any of them as a game fault.

## Method
- Pictures from the doorway (16.0, cz, facing east) and from the middle (19.5, cz) in four
  directions, at 640×360, on the old build.
- Prompt sweep: stand at a point, turn through 16 yaws at pitch −0.3 and −0.75, read
  `claude.prompt().climb`. On any prompt: press F, play 1 s, read again, press F again.
  An earlier grid run on the old build covered x 15.6–19, z 9–15 at 0.8 m steps,
  8 yaws × pitch 0/−0.5 (640 readings).

## 45 Tiny Town: what a visitor got (new build)
| # | what | stand (x z yaw pitch n feet) | expected | happened |
|---|---|---|---|---|
| 1 | counter goods: till, bell, jack-in-the-box, music box, lamp | 20.8 13.4 (all 16 yaws × 2 pitches) and 20.8 10.6 (same) | ring, pop, play a tune | **no prompt for any of them.** The only prompt was "Switch off", 2.3 m away at (19.96, 0.94, 15.42), probably the counter lamp. That one toggles. |
| 2 | robot just inside the door (chest door) | 16.6 12, all 32 headings | open the chest, see it beat | **no prompt at all** |
| 3 | shop window from inside: chess, zoetrope, tops, kaleidoscopes, puzzle books | 16.6 9.4 and 16.6 14.6, facing west, all headings | spin, look into, turn pages | **no prompt** from either spot |
| 4 | wind-up penguin on the floor | pitch −0.75 at every ring above and at 18.5 9.5 | wind it, it walks | never found; no prompt |
| 5 | Ferris wheel display, gift-wrap counter, ABC blocks | 19.5 12 (pictures), grid run | turn the wheel, lift a block | no prompt (grid run, old build) |
| 6 | red wagon "Comet" with teddy | 19.5 12 facing E (picture), grid | pull it, pick up the teddy | no prompt (grid) |
| 7 | toy railway on the floor / train table | grid x ≤ 19; 18.5 9.5 ring | start the train, work the points | no prompt; did not see a train run while sweeping |
| 8 | marble run spiral by the window | 16.6 9.4 ring | drop a marble | no prompt |
| 9 | chandelier / hanging planes | many | — | answered only through the switches |

What answered and was worth it: the **light switch** by the door (17.4 8.25 3.14 −0.45 0 0,
hit at y 1.19 z 9.13), which toggles "Switch off" ↔ "Switch on". The same prompt also
comes from 16.6 9.4 facing east (hit at y 0.88) and from 18.5 9.5 1.96 −0.3 (hit at
(17.35, 1.23, 9.97)). Those may be the same switch or a second one; I did not look.
The counter lamp also toggles (see row 1).
Answered with nothing behind it: none seen.
On the coordinator's question: from natural standing places at 1.75 m, I found **none** of the
new Tiny Town stock by its prompt. Either it needs a closer reach than 1–2 m, or its prompts
do not show. The switch shows that reach is at least 2.3 m. I could not check by eye whether
the window is visible from the street on the new build, because the picture sitting never
got a browser.

## 47, 49, 51: inventory from pictures (not yet tried)
- 47 Luca's: wood-fired oven with fire, counter with pizzas and a dough box, menu board,
  tomato crates, log stacks, booth with three tables, sauce bottles, sideboard with plates,
  framed photos, trophies, door marked "47 Apartments".
- 49 Night Owl: bar with stools, bottle shelves, glasses, bar lamps, stage with drum kit,
  microphone, double bass, upright piano with music, candle tables, "Tonight" board,
  speaker cabinet. No back door seen from the middle.
- 51 Brass & Bell: wall of clocks (cuckoo, sunburst, blue faces), grandfather clock with
  pendulum, long-case clock, gear wall clock, two banks of index drawers, a green safe on
  the floor, a glass case of carriage clocks, a workbench with green lamp and loupe,
  a stool, a sideboard with cupboards, door marked "51 Apartments". Drawers, safe and
  strikes were all **untested**.

## Small sizes
Not reached in any room. The 34 cm rings (the den under the train table, and 51, 47, 49)
were queued after the 1.75 m rings and never ran.

## Broken
- No page errors: `claude.errors()` was empty after every load.
- No game freezes reproduced. Every hang was the tool or the browser pool.

## Counts
Headings read: about 1,000 (640 grid + about 330 ring readings that were kept).
Distinct things that answered: 2 (the door light switch and the counter lamp, both toggles).
Prompt with no visible change: 0 (both toggles flip their label; I took no picture).
Tempting things tried with no prompt: 9 groups above, covering about 20 named objects.
