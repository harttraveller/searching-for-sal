# Blind playtest: the four east shops (45, 47, 49, 51) — interim

Status: interim write-up. Browser time was the bottleneck: on this shared machine one
`claude.walk` + `claude.prompt()` took 1 s at best and 5–30 s under load, and the page
was lost (slot taken, protocol timeout, or memory guard) five times mid-sweep, each time
taking the readings with it. Readings below are only those that survived to disk.

## Method
Pictures from the doorway and the middle of each shop, four directions (640×360).
Then a prompt sweep: stand at a point, turn through 8 or 16 yaws at pitch −0.3/−0.45/−0.75,
read `claude.prompt().climb`; on any prompt press F, let 1–1.2 s pass, read again, press again.

## What answered
| what | room | stand (x z yaw pitch n feet) | result |
|---|---|---|---|
| light switch (wall by the door) | 45 Tiny Town | 17.4 8.25 3.14 −0.45 0 0 | "Switch off" → "Switch on" → "Switch off": toggles. Also found facing east from 16.6 9.4 4.71 −0.75 (hit at y 0.88). |

## Tempting things tried that gave no prompt (from where tried)
| what | room | stand | expected | happened |
|---|---|---|---|---|
| anything just inside the front door (robot by the door?) | 45 | 16.6 12, 16 yaws × pitch −0.3/−0.75 | something to use within a step of the door | no prompt at any of 32 headings |
| shop window display from inside | 45 | 16.6 9.4 and 16.6 14.6, facing west | window toys (zoetrope, tops, kaleidoscopes, chess) | no prompt from these spots at 1.75 m |
| everything in the front 3.4 m of the shop | 45 | grid x 15.6–19, z 9–15, 0.8 m step, 8 yaws × pitch 0/−0.5 (640 readings, old build) | at least the door, the counter goods, the display | only the light switch answered |

## Inventory from pictures (to try; not yet reached by the sweep)
- 45 Tiny Town: Ferris wheel display (spinning?), "Free gift wrap" counter with ABC blocks,
  red wagon "Comet" with teddy, toy railway track along the floor and train table with trees,
  marble-run spiral by the window, chandelier with balloon, wall shelves of boxed games,
  model planes hanging, cash register on the back counter.
- 47 Luca's Pizza: wood-fired oven with fire, counter with pizzas and a dough box, menu board,
  tomato crates, log stacks, booth with three tables, sauce bottles, "47 Apartments" door,
  sideboard with plates, framed photos, trophies on a shelf.
- 49 Night Owl: bar with stools, bottle shelves, glasses, lamps on the bar, stage with drum kit,
  microphone, double bass, upright piano with sheet music, small tables with candles,
  "Tonight" board, speaker cabinet.
- 51 Brass & Bell: wall of clocks (cuckoo, sunburst, blue-faced), grandfather clock with
  pendulum and weights, long-case clock, big gear wall clock, wall of index drawers
  (two cabinets), green safe on the floor, glass display case with carriage clocks,
  workbench with green lamp, loupe and tools, stool, sideboard with cupboards and small clocks,
  "51 Apartments" door.

## Small sizes
Not reached yet (34 cm sweep was queued after the 1.75 m sweep in every attempt).

## Broken / ugly
- 51: the sign "We do not fit batteries or repair quartz / Estimates $25, credited to the work"
  reads fine from the middle; no fault seen.
- No page errors (`claude.errors()` empty after every load).
- Freezes seen were all tool-side (slot loss, protocol timeouts, memory guard), none
  reproducible as a game fault.

## Counts (so far)
Readings: ~730 headings read; distinct things answered: 1 (light switch); prompt without change: 0.
