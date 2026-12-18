# The street, the yards and the roofs: a critic's round

Pictures: 24 random street views (seed 31), 24 roof views, 24 chosen views
(16 where the random ones looked worst, 8 where the zone should be at its
best), all at 5:05 pm, and 16 random street views at 9 pm (seed 33). All at
800 by 450, every one opened and read at full size.

- Views: `tools/claude/views/critic-street.json`, `critic-roofs.json`,
  `critic-own.json` (names `s..` suspect, `b..` best), `critic-night.json`.
- Contact sheets (git-ignored, on this machine):
  `tools/claude/shots/tmp/critic-street/sheet-{1,2,3}.jpg`,
  `tools/claude/shots/tmp/critic-roofs/sheet-{1,2,3}.jpg`,
  `tools/claude/shots/tmp/critic-own/sheet-{1,2,3}.jpg`,
  `tools/claude/shots/tmp/critic-night/sheet-{1,2}.jpg`.

Findings about the tools, not frames:
- `random-views.mjs --where roofs` dies (`Cannot read properties of undefined
  (reading 'length')`): its flood from the street never reaches a roof, so the
  roof pool is empty. The roof round here is 24 seeded points over the eight
  roof rectangles (x −11.4…−4.4 and 15.7…22.7, z −22.4…16.4, feet 13.55),
  sizes and angles drawn as random-views does.
- Roof `23-roof-175cm` (−4.641 −10.771, feet given 13.55, landed 11.88) is
  broken: the eye is in a black box over a flat grey floor, below the roof.
  `13` and `18` near x −4.6…−5.0 also land at 11.8–12.2 m. The front strip
  of the west roofs drops the visitor into something below roof level.
- In all 24 random street frames the achievement toast "PUT UP — walked into
  the pigeons" sits over the upper right quarter: `claude.ui(false)` does
  not hide toasts, and the first view at 34 cm sets it off. A visitor who
  steps into the pigeons gets it too; it stays up for the whole visit of the
  random round.

## The five systemic failings

**1. Nothing outdoors is made for 7 cm or 8 mm.** At those sizes the frame is
a blurred carpet of grit or roofing felt with the world melted behind it.
Day marks by size: 8 mm averages 1.4, 7 cm 2.0, against 2.8 at full height.
Shows in street 04, 05, 20, 07; roofs 01, 02, 12, 15, 17, 18; own s04, s05,
b03, b08; night 01, 07, 11. The canon promises a short lease and a commons;
the pavement, gutter, kerb, tree pit and roof membrane carry none of it.
Cure: an instanced scatter of true-size things on every outdoor ground,
section by section (bottle caps, a ring-pull, cigarette ends, chewing gum
discs, glass grit, a token, mortar crumbs, ants on a dropped crust; on roofs
gravel, tar blisters, feathers, a lost washer, moss in seams), and a
shallower depth of field at 7 cm and 8 mm so the middle distance reads.

**2. Bare walls: big clean planes of tiled brick and flat copings.** The yard
walls, the rears of the houses, the parapets and the copings are one crisp
brick map repeated, with no stain, patch, pipe, wire, vent, meter, bolt,
crack, or a lived thing hung on them. In the yards that is most of the
frame. Shows in s08, s09, s10, s12, s16, b04, b06, r13, r14, r20, s14.
Cure: on every rear wall downpipes with brackets, cables and a satellite
dish, AC sleeves, rust runs under each sill, patched brick in a second
colour, efflorescence at the foot; break the copings into stones with
lichen and gull droppings; put something hung, leaned or nailed on each
yard wall.

**3. The edges of the block are a 2002 game.** Past Charles Street (and past
Perry at street level) the city is boxes with one window map, flat lids,
empty roads, one lamp model repeated, no clutter and no shadow worth the
name. From the roof of 44 the house across Charles is the same flat-lidded
box as the one north of 50 that is being rebuilt. Shows in s01, s02, s15,
13, b01, 17 (far end), r19, r00 and r10 (the distant carpet of boxes).
Cure: extend the Perry rebuild to Charles: cornices, parapets, tanks and
roof clutter on the first row of buildings across each street; parked cars
and people and shop light along Charles; break up the window map.

**4. The ground is one surface.** Pavement and road are one dark blue-grey
wet slab, even in low 5 pm sun; the moss grows in ruler-straight lines
along every joint; the same maple-leaf card lies everywhere; the roofs all
carry the same stamped black splatter. At 34 cm the ground fills half the
frame and has nothing to say. Shows in 00, 08, 16, 21, 22, s03; roofs 00,
02, 05, 06, 10, 14. Cure: lighter, drier, warmer concrete flags with
varied joints, a kerb with chips, gutter silt and a wet edge only where
water runs; moss in patches, not lines; three or four leaf species in
clumps against kerbs and steps; vary the roof stains and add ponding marks.

**5. Black, flat-shaded objects.** Lamp-post bases, bollards, the iron roof
railings, the standpipe by Lenox Books, the film unit's barrier and the
undersides of cars read as unlit cut-outs with no highlight; the film
lamp is a flat yellow-white disc. Shows in 08, 12, 18, 23, 13, s01, s04,
07, r09, r03 (the black cube top left). Cure: paint and metal with a real
roughness and a lit edge; worn paint on bollards; lettered, stencilled,
taped and scuffed film barriers; a lamp with a lens, barn doors and cable.

## The twenty worst frames (day), worst first

`x z yaw pitch n feet` as in the views files; roof fly views give `x y z`.

1. **s02** `6.0 19.5 3.14 0.05 0 0` — 1. Looking south down the street past
   Charles: two rows of identical box houses, one window map, two cars, empty
   road over the lower 40%. Half-Life 2 in one frame. Add cornices and stoops
   to the first two houses each side, park six cars, put people on both
   pavements.
2. **s15** fly `-8 15.2 16.3 3.14 -0.35 0` — 1. From 44's roof south over
   Charles: a flat brown-lidded box house fills the middle, and behind it a
   carpet of identical boxes. Parapet, tank, bulkhead, skylights and laundry
   on that lid; it is the same fault as north of 50.
3. **s09** `-19.902 1.569 1.6657 -0.1 0 0` — 1. Yard 46: five identical
   empty tomato cages against a bare brick wall that fills 70% of the frame.
   Put the plants in the cages (dead October vines, last green tomatoes),
   string and canes; a hose on a bracket and a hung tool on the wall.
4. **s10** `31.344 -16.541 -0.974 0.1 0 0` — 1. Yard 51: a bare brick wall
   and a black boarded window; one creeper. A bin, a drainpipe, a cat's run
   along the coping, rust under the boarding.
5. **s04** `4.6 -2.0 1.57 0 2 -0.12` — 1. Under a parked car at 7 cm: the
   underside is a flat grey board with two bars, the road under it black
   and empty. Exhaust, axle, oil drip and its stain, a lost hubcap or a cat.
6. **20-street-8mm** `12.212 -17.188 5.31 -0.19 3 0` — 1. Pure blurred grit;
   nothing at all for this size. Scatter (failing 1) and less blur.
7. **05-street-8mm** `7.302 -5.096 5.4 -0.29 3 -0.12` — 1. Three quarters
   dark noise of asphalt, a blurred cab above. Gutter silt, a ring-pull, a
   bottle cap with its lettering; a stream along the kerb.
8. **r17-roof-8mm** `-7.275 16.099 5.01 -0.19 3 13.55` — 1. A seam strip of
   roofing across grey grit. Gravel stones, a tar blister, a lost washer.
9. **b03** `30.576 -10.096 -1.652 0.2 2 0` — 1. Yard 49 at 7 cm: the back of
   a folding chair in the dark, nothing else. Something under the chair:
   a dropped bottle top, a paper plate, ash, a cat's bowl.
10. **07-street-7cm** `0.36 14.965 3.66 -0.27 2 0` — 1. The film barrier at
    Charles: a black slab with white squares over grit. Print the unit's
    stencils and tape on it; cables and sandbags at its foot.
11. **r02-roof-34cm** `-6.285 10.302 5.99 -0.49 1 13.55` — 1. Stamped black
    stains, one seam, a plain grey planter box. Vary the stains, plant the
    box, add a watering can.
12. **r01-roof-7cm** `19.36 14.254 2.33 -0.28 2 13.55` — 1. Blurred felt and
    a flat orange parapet. Same cure.
13. **r04-roof-8mm** `-6.301 -3.295 5.12 0.17 3 13.55` (lands 13.17) — 1. In a
    crevice between two blank walls (nose against wall).
14. **s14** fly `22.8 15.2 8 -1.5708 -0.05 0` — 1. Almost black brick filling
    the frame on the east roof's back edge (nose against brick): the wall is
    unlit at 5 pm on a roof.
15. **s01** `0.36 14.965 3.66 0 0 0` — 2. Charles at full height: the
    barrier is a row of black blocks; across the street box houses; the road
    a mottled plain. As s02 and 07.
16. **13-street-175cm** `12.381 13.358 2.75 0.11 0 0` — 2. The film lamp is a
    flat glowing disc; behind, Charles is empty asphalt and box houses.
17. **s08** `-20.612 -5.665 2.083 0.2 0 0` — 2. Yard 48: the ailanthus trunk
    is two stacked cylinders with a ring seam, the wall a clean tiled brick,
    the vine leaves large flat cards. Join the trunk; dirty the wall.
18. **s12** `-21.5 2 -0.9 0.45 0 0` — 2. Rears of the west houses: the ivy is
    a flat orange carpet laid on the wall, the rest blank brick with few
    windows. Ivy with depth and bare stems at its edge; pipes, AC, laundry.
19. **b04** `31.6 10.859 -1.123 0 2 0` — 2. Yard 45 at 7 cm: a child's bike
    against a pale repeated brick wall; the ground a brown smear with one
    ruler-straight chalk line. Chalk drawn by a child, cracks, a lost toy.
20. **00-street-34cm** `10.212 -0.246 3.29 -0.46 1 0` — 2. Two thirds of the
    frame is dark empty pavement; one tree pit. Failing 4.

## Night, 9 pm (for the agent reworking the outdoor night; not in the twenty)

- Street lamps throw no pool on the pavement: under a lamp is as dark as
  between lamps (09, 12, 13).
- People are lit flat and bright, as if they carried their own light: the
  man reading a paper at Charles (04), the walkers at 13 and 14, the people
  at 09. They read as cut-outs pasted on a dark plate.
- Far windows are flat white or pale blue rectangles with nothing behind
  them (04, 10, 15).
- The vault-light grates in the pavement glow as a bright white grid, like a
  keyboard (00, 09).
- The Night Owl at nine, with the trio on, lights nothing in front of it: the
  pavement before the club is dark (12).
- At 7 cm and 8 mm the street at night is black or a black blur (01, 07, 11).
- What works: the open shops. Tiny Town (00) and Luca's (02) glow warm with
  real depth and are the best night frames, 3 and 4.
- Night marks: 1 ×2, 2 ×10, 3 ×3, 4 ×1.

## Frames that work

- **b05** (fly `-4.8 15.3 -3 -1.5708 -0.25`, 5): the east row from the west
  roof at 5 pm: fire escapes, tanks, trees, warm low sun. A painting.
- **b02, 09, 11, 17, 12** (4): the street at full height on the sidewalk,
  shopfronts with string lights, flowers, chalkboard, taxis, autumn trees;
  **s16** (4): the east yards looking up, with laundry and string lights.
  **r05** (4): under a water tank at 34 cm, against the sun.
- Why: depth, warm light from one side, layers of clutter people put there.
  The whole zone works only at full height and only looking along the street.

## Marks

Day, 71 frames (one broken): 1 ×17, 2 ×21, 3 ×23, 4 ×9, 5 ×1.

| size | frames | mean |
|---|---|---|
| 1.75 m | 33 | 2.8 |
| 34 cm | 14 | 2.5 |
| 7 cm | 14 | 2.0 |
| 8 mm | 10 | 1.4 |

By round: street random 24, mean 2.8; roofs 23, mean 2.2; chosen 24 (16
suspect, 8 best), mean 2.2. The eleven yard frames average 2.1; only s16
(looking up, at the laundry) passes 3.
