# The flats and stair halls: a critic's round

Forty-eight random standing points in the twenty-four flats and the eight
stair halls (`tools/claude/views/critic-flats.json`, seed 51), taken at
5:05 pm and again at 9 pm, 800 by 450, plus twenty-four chosen points
(`tools/claude/views/critic-flats-own.json`). Contact sheets:
`tools/claude/shots/tmp/critic-flats/sheet-*.jpg` (5:05 pm) and
`tools/claude/shots/tmp/critic-flats-21/sheet-*.jpg` (9 pm). Each view below
is `x z yaw pitch n feet`.

A note on the tool: `random-views.mjs --where flats` fails ("Cannot read
properties of undefined (reading 'length')"). Its flood from the street
climbs the stairs of No. 50 to y = 2.56 and stops; with the real stairs no
upper floor is reachable on its 0.2 m grid, so the "flats" pool is empty.
These views were drawn by a copy that also seeds the flood on every flat
floor of every house; the same seed with the fixed tool may not give the
same points, so use the views file, not the seed.

## Day (5:05 pm)

Does the light read as light in a room (a bright side, a dark side, a shadow
where a thing stands) or as a level lit evenly from nowhere? Of the 45
frames that could be judged: **20 real, 25 flat**. The real ones are almost
all of two kinds: a stair hall with its pendant and sconce (the pool on the
ceiling and the falloff down the wall are right), and a flat with its front
windows in the frame. The flat ones are walls: every frame whose middle is a
wall, at any size, is lit the same from corner to corner.

### The five systemic failings

1. **At 7 cm and 8 mm the floor is the picture, and the floor is a smear.**
   In 16 of the 21 small frames more than half the image is one floorboard
   texture magnified past its resolution: blurred streaks at 7 cm, blocky
   texels and a crosshatch moiré at 8 mm. Frames 03, 10, 12, 19, 21, 23,
   25, 28, 31, 33, 35, 37, 42, 43 (and 26, 45 behind the furniture). There
   is nothing on these floors but a few crumb dots. Hart's "when you get
   smaller, you realize they're there" fails in every one. Cure: a detail
   floor for the near metre at small sizes (grain, open joints with dust and
   a lost pin in them, finish worn at the door, a hair, a dropped lentil),
   and one "little world" per flat at skirting height in the room's busiest
   corner; the floor shader should never show a texel larger than a pixel.
2. **Walls are blank, evenly lit plaster, and the random eye mostly sees
   walls.** 00, 06, 08, 20, 34, 38, 40, 46 at full size, 32, 36, 44 small:
   a third to four fifths of the frame is one flat colour with a mottle on
   it, no gradient from the lamp or window two metres away, no picture
   rail, no nail hole, no switch plate, no scuff at hand height, no damp
   stain under a window. Window light does not spill onto the wall beside
   the window (08: a bright yard window set in a brick wall lit exactly as
   brightly as the brick a metre off). Cure: a window-side gradient and
   a lamp-side gradient on every wall (the light already knows where its
   lamps are), and a kit of wall wear (switches, outlets, nail holes, faded
   rectangles where a picture hung, hand grime at door edges) scattered by
   rule in every flat and on every landing.
3. **The halls are corridors in a game, not stairwells in a house.** 01,
   06, 07, 08, 13, 20, 29, 38, 39, 40: tan or peach plaster above a dado,
   a pendant, a door with a brass plate, nothing else. No bicycles, no
   prams, no notices from Brannigan on the wall, no radiator, no mailbox
   slots, no worn treads, no light switch timer, no window on the landing
   with anything on its sill. This is precisely Hart's "Half-Life 2": clean
   architecture with the life left out. Stair treads read pale and smooth
   (13, 29). Cure: per landing, the two or three things a hall in a West
   Village walk-up has (super's notice under a thumbtack, a pushchair, a
   radiator with a towel, a fire-extinguisher tag); treads with a worn,
   darker centre path.
4. **Lamp pools are dithered and some surfaces glow.** The lamp pool on a
   plain wall shows a coarse stipple at 800 px (24, 47); a sofa arm carries
   a glowing orange rectangle (14); chair and table feet glow white-orange
   at 8 mm (26); a sconce is a flat white cylinder with no gradation (40,
   46); a hall wall has a blown-out hot spot (29). These are the marks of
   a game renderer and the first thing a photographer's eye sees. Cure:
   find the pool's dither (blue-noise it or smooth it after the fact), give
   emissive shades a falloff, clamp the specular on fabric.
5. **The rooms that are furnished still read as sets: no contact shadow, no
   clutter in the middle, nothing on the floor.** 02, 22, 04, 14: furniture
   stands on the boards without a dark line where it meets them (the red
   armchair in 02 sits on the rug as if pasted), the floor between things
   is empty and evenly lit, and the art is generic (a bird poster, orbit
   and stripe prints, octagon "speakers" in 14, the stock Grand Central
   photograph in b03; cushions that are cubes, s04). Hart: "Art is generic",
   "general lack of implied narrative". The darkroom in 27 and the
   telescope room in 41 show what every flat needs: one thing the household
   does, visible from the door. Cure: an ambient-occlusion pass or baked
   contact darkening under every piece of furniture; per flat, things left
   on the floor (a bag by the door, shoes, a basket of washing, a cable).

### The twenty worst frames (5:05 pm, random and chosen), worst first

| # | stand at | mark | what is wrong | what to do in under an hour |
|---|---|---|---|---|
| 37 | -10.139 12.411 5.66 -0.39 3 7.25 | 1 | 44, 2nd floor, 8 mm. The whole frame is one orange floor texture magnified to blocky texels. | Detail floor at 8 mm; a dust ball and a dropped pin in the joint. |
| 21 | -10.191 2.709 0.2 -0.42 2 10.4 | 1 | 46, 3rd floor, 7 cm. Smeared boards crossed by thin black lines that read as a rendering fault. | Remove or soften the scratch lines; joint shadow; something at 7 cm. |
| 23 | -14.249 4.259 3.44 -0.51 2 10.4 | 1 | 46 hall, 7 cm: a dark smear of floor and nothing else. | A worn tread nosing, a dropped flyer, grit by the skirting. |
| 36 | -13.565 15.945 3.12 0.25 3 4.1 | 1 | 44 hall, 8 mm: dark beadboard over dark floor. | Light the dado from the stair bulb; grit, a lost button at the skirting. |
| 44 | -14.207 -12.804 4.48 -0.02 3 10.4 | 1 | 48 hall, 8 mm: a step edge and a wall in near-darkness. | A spill of light from under a door; something on the tread. |
| 20 | -13.067 0.452 4.54 -0.34 0 4.1 | 1 | 46 hall: 60 % of the frame is evenly lit mottled peach plaster, a closed door and a mat. | Switch, notice, radiator; a gradient from the stair light. |
| 38 | -13.416 15.478 3.08 0.04 0 10.4 | 1 | 44 hall, top: 80 % blank dim plaster above a dado. | Anything: a window, a framed fire notice, the skylight's light on the wall. |
| 40 | 22.007 -21.245 4.91 0.26 0 4.1 | 1 | 51, 1st-floor bathroom: blotchy stained plaster fills the frame; the shower riser crosses it; the sconce is a flat white cylinder. | Shade the sconce; a cabinet, a towel, a window; light falling off from the sconce. |
| 32 | -14.719 -11.997 6.12 -0.07 1 4.1 | 1 | 48 landing, 34 cm: a faceted brown sphere with green and blue lumps, unreadable, against a flat dim wall. | Make it legible (more faces, a real material) or replace it with a real thing. |
| s08 | 23.29 -8.39 2 0 0 10.4 | 1 | 49, 3rd floor (also random frame 34, eye at the wall): a gilt board "THE NEWSROOM ← Mel  Hal →" on the wall of a home, lit by its own spot: a caption and a signpost. | Drop the board; let the room say it (paper stacks, a scanner, a desk with proofs, two names on two doors in the household's own hands). |
| s02 | -9.869 10.993 4.8 0.45 0 4.1 | 1 | 44, 1st floor (as frame 04): a hard-edged dark band crosses the whole ceiling between two windows and nothing casts it. | Find what the sun's shadow map puts there (a wall or pier above the ceiling?) and remove it. |
| 00 | -9.861 10.359 0.27 0.19 0 10.4 | 2 | 44, 3rd floor bath door: half the frame is a blank brown wall; the door casing's wood grain is smeared; bath lit only by a mirror strip. | Window light in the bath; something on the near wall (towel hook, robe). |
| 06 | -13.525 -10.125 1.86 0.06 0 7.25 | 2 | 48 hall: half the frame is repeating buff brick lit flat, no gradient from the window beside it; the view out is a red wall with black slab windows. | Window-side gradient; curtains/blinds and a lit room in the building across. |
| 08 | -12.662 -0.241 1.43 0.05 0 4.1 | 2 | 46 hall: two thirds flat red brick, window light does not reach it; blank picture frame at the edge. | Light spill from the window; give the frame a picture. |
| 12 | -9.735 -19.154 0.3 -0.32 2 7.25 | 2 | 50, 2nd floor, 7 cm: 75 % smeared stretched floorboard. | As 37. |
| 28 | 21.661 11.808 4.99 0.25 2 10.4 | 2 | 45, 3rd floor, 7 cm: fridge with blank kraft tags, a door with a note, all evenly dim. | Light from the kitchen window across the fridge; write the tags. |
| 03 | 17.031 -20.792 3.48 -0.28 2 4.1 | 2 | 51, 1st floor, 7 cm under the chair: smeared floor, a felt foot. | What is under a chair: a lost pen cap, dust, a coin. |
| 14 | -7.612 -8.743 1.34 0.31 1 7.25 | 2 | 48, 2nd floor, 34 cm: glowing orange rectangle on the sofa arm; boxy sofa; cartoon octagon "speakers" print. | Clamp the arm's highlight; bevel the sofa; replace the print. |
| 24 | 19.144 0.472 4.7 0 1 4.1 | 2 | 47, 1st floor, 34 cm: the lamp's pool on the grey wall is a visible stipple; generic orbit/stripe prints. | Fix the dither; real prints. |

### What works

- 27 (`-6.825 -16.931 1.14 0.03 0 10.4`), 50's darkroom: red safelight through
  a door, prints on a line, sun patches on the floor: a room with a purpose
  and the light to prove it.
- 41 (`16.734 -20.4 2.56 -0.19 0 10.4`), 51's top flat: telescope, orrery, AC
  unit, sun on the side wall, water tanks outside; b06 (`-5.526 -20.228 1.48
  0 0 10.4`), sun through the window falling on the wall beside three
  signed prints: the one frame where daylight is drawn as a shape.
- Why: each has one thing the household does and a light with a direction.
  The stair halls with their pendant pools (01, 07, 13, 29, s10) are the
  best-lit spaces in the zone, though the emptiest.

### The 24 chosen pictures (5:05 pm)

Sixteen where the random set made me expect the worst (`s01`–`s16`) and
eight where I expected the best (`b01`–`b08`), in
`tools/claude/views/critic-flats-own.json`. Light: 14 real, 9 flat; marks
1: 2, 2: 9, 3: 7, 4: 4 (s11 is the eye against a door, not marked).
- The suspicions held: the ceiling band in 44 is real and hard (s02); the
  newsroom board is a caption seen whole (s08); the stair-hall brick is
  flat from any side and at 34 cm (s03, s09); the dither shows on every
  plain wall a lamp reaches (s05, s15, s16); the building across the yards
  is a block of identical black-slab windows with no curtain or room behind
  them (s13, also 06); the sofa cushions in 48 are plain cubes (s04). The
  "pole" in frame 40 is the shower riser of 51's bathroom, not a fault.
- The best: 50's top flat seen whole (b01, b06: a window-shaped patch of
  sun on the wall beside three prints signed I. Mora, the neighbour at 46's
  door plate; the darkroom's red), 49's top-floor bedroom (b05: a readable
  clipping on the pinboard, "Gold Repeater Missing After Shop Errand"), the
  window seat in 51's top flat at 34 cm (b02: spines that read). Still
  generic: 51's first-floor wall carries the stock Grand Central
  sunbeam photograph (b03); 47's top flat has a ceiling band of large flat
  untextured colour rectangles over an empty middle (b08, mark 2).

### Marks

45 frames judged (3 near-black, below). 1: 10, 2: 19, 3: 14, 4: 2, 5: 0.
By size: 1.75 m 17 frames, mean 2.4; 34 cm 7, mean 2.4; 7 cm 9, mean 1.8;
8 mm 12, mean 2.1. Not one 5.

### Frames that could not be judged

11 (`-9.714 -13.227 3.8 -0.33 3 7.25`), 17 (`26.066 -4.435 3.46 -0.22 3 10.4`),
30 (`25.926 16.48 4.93 -0.14 1 4.1`): near-black, a wall and a floor edge
and nothing else can be made out (halls of 50, 49, 45).

## After dark (9 pm)

The same 48 points with `claude.hours.setHour(21)`. Of the 43 that could be
judged: **16 real, 27 flat**. Marks: 1: 21, 2: 10, 3: 12, 4 and 5: none.
Night is worse than day in this zone, and it is where a visitor spends most
of a visit. Best at night: 27 (the red darkroom in a dark flat), 41 (a dark
room with the roofs and their string lights in the window), 04 (44's front
room: pendant pool on the ceiling, lit windows across the street; better
than by day).

### The three systemic failings after dark

1. **Lamps that shine and light nothing.** 51's first floor at 9 pm (02,
   03, 22, 42) has a floor lamp, two pendants, a table lamp and string
   lights all glowing, and the room is black around them; 50's pendant (27)
   and 49's string lights (46) the same. A bright shade in a black room is
   the least natural picture the game makes. Cure: in a flat whose household
   is home, each lit lamp must put a pool on the floor and the wall near
   it (as 04 and 14 do); in a flat whose household is out, put the lamps
   out too.
2. **The halls and some flats ignore the hour; several get brighter.** 06,
   08, 09, 13, 20, 29, 34, 36: the stair halls are brighter at 9 pm than at
   5 pm (13, 20, 29 blown to cream at the top of the wall), and brick beside
   a night-black window is lit as evenly as by day. 19, 21, 37 (44's and
   46's floors) keep a bright orange wash and the same dappled pattern they
   had in the 5 pm sun. 05, 24, 47 are identical to the day frames. Cure:
   at night a hall has only its bulbs: the fill that lights its walls
   evenly should follow the hour down; whatever draws the dappled sun on
   those floors must follow the sun.
3. **Small sizes go black, and the dark shows the dither.** At 7 cm and
   8 mm, 10, 11, 17, 33 are black and 03, 26, 31, 35, 42, 44, 45 near it;
   in the dark rooms the lamp-pool stipple becomes the main texture of a
   wall (22, 28, 46). Cure: the light a real flat has at night at floor
   level (street glow through the window, a strip under the door, a
   standby LED, the fridge), and a dither that does not show in the darks.

### The twelve worst frames after dark

| # | stand at | mark | what is wrong |
|---|---|---|---|
| 02 | 16.821 -21.38 3.97 -0.04 0 4.1 | 1 | 51, 1st floor: five lamps lit, the room black; the shades show a coarse stipple. |
| 21 | -10.191 2.709 0.2 -0.42 2 10.4 | 1 | 46, 3rd floor, 7 cm: floor bright orange with the 5 pm sun dapple at 9 pm; scratch lines. |
| 37 | -10.139 12.411 5.66 -0.39 3 7.25 | 1 | 44, 2nd floor, 8 mm: floor as bright as in sunshine, blocky texels. |
| 28 | 21.661 11.808 4.99 0.25 2 10.4 | 1 | 45, 3rd floor, 7 cm: dark wall covered in green stipple; the note on the door glows. |
| 06 | -13.525 -10.125 1.86 0.06 0 7.25 | 1 | 48 hall: buff brick lit as by day beside a night window. |
| 08 | -12.662 -0.241 1.43 0.05 0 4.1 | 1 | 46 hall: red brick brighter than at 5 pm, evenly. |
| 20 | -13.067 0.452 4.54 -0.34 0 4.1 | 1 | 46 hall: blank wall blown to orange-cream; nothing else. |
| 46 | 21.983 -10.387 3.76 0.43 0 4.1 | 1 | 49, 1st floor: black, string lights glowing and lighting nothing, stipple on the door casing. |
| 42 | 19.714 -16.809 3.38 0.16 3 4.1 | 1 | 51, 1st floor, 8 mm: black room with one grainy lit drawer pull floating in it. |
| 03 | 17.031 -20.792 3.48 -0.28 2 4.1 | 1 | 51, 1st floor, 7 cm: black floor, a chair foot. |
| 38 | -13.416 15.478 3.08 0.04 0 10.4 | 1 | 44 hall, top: blank plaster, as by day. |
| 36 | -13.565 15.945 3.12 0.25 3 4.1 | 1 | 44 hall, 8 mm: beadboard brighter than by day, nothing on it. |

Near-black at 9 pm, not marked: 10 (`20.247 10.018 2.12 -0.28 3 10.4`), 11,
17, 30, 33 (`16.223 -14.26 1.13 0.1 3 4.1`).
