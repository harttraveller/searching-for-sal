# Every sound of the game, measured

Nobody on the team can hear. These are numbers, taken from renders of the
game's own code, and what they cannot tell is said at the end.

## Method

1. `node tools/claude/sound/run.mjs --group <ref|hand|shop|street|egg|seq|bed>`
   bundles `src/sound.js` with esbuild as `build.mjs` does (one hook added to
   the returned object so the harness reaches `start`, the samples and the
   beds; the pigeons' module, which pulls in the renderer, is stubbed), puts
   the twelve field recordings in the page as `build.mjs` does, and opens one
   headless Chromium page with no world.
2. `window.AudioContext` there hands back an `OfflineAudioContext` (stereo,
   48 kHz). Each sound gets a fresh `soundscape()`, `toggle()` on, and is
   called 0.5 s into the render exactly as its caller calls it (the limiter
   starts pulled down for its first quanta, so nothing is measured there).
   Placed voices and beds get `listen()` ten times a second from a listener
   standing where the list says. `Math.random` is seeded, so before and
   after are the same grain.
3. Each sound is rendered twice: after the master gain and the limiter (what
   the visitor hears; all figures below) and with both replaced by a wire
   (the voice itself). `limiter dB` is the second peak less the first: about
   0 means the compressor's make-up gain gives back the master's −2.7 dB and
   nothing is pulled down; only peaks over about −9 dBFS are.
4. Measured (`tools/claude/sound/page.js`): peak; RMS and K-weighted LUFS
   (BS.1770 filters, momentary) over the loudest 400 ms; length to 60 dB
   under the peak; spectral centroid and the energy shares above 5 kHz and
   below 80 Hz (Hann frames of 4096); crest (peak less loudest RMS); DC;
   onset (how close to its peak the first 0.5 ms already stands); the largest
   step between neighbouring samples; for each buffer the voice used, how far
   from zero it starts and ends; for loops the seam (last sample against
   first, beside the largest step inside) and pops (5 ms frames 6 and 9 dB
   over the median frame, per second).
5. Beds are judged on their steady part (after 1.5 s), over 20 to 60 s.
6. The reference is the median LUFS-M of the visitor's step down (`land`,
   at 1.75 m and at 7 cm), a door opened and shut, a drawer opened and shut.
7. Flags: `loud` a one-shot more than 8 dB over the reference, or a bed over
   −28 LUFS-M (the street bed on the pavement); `inaudible` more than 25 dB
   under the full-size step (−69); `bright` a third or more of the energy
   above 5 kHz; `hard start` the first 0.5 ms within 1 dB of the peak and a
   quarter of the energy above 5 kHz; `limited`, `near clip` (peak over −6),
   `seam`, `pops` (more than four 9 dB pops a second).
8. `node tools/claude/sound/table.mjs --write` writes the table below from
   `tools/claude/sound/out/` (git ignores it; no WAV is ever written);
   `node tools/claude/sound/apart.mjs <regexp>` ranks pairs of sounds by how
   alike they measure (third-octave spectra, centroid, length, loudness).
9. One page, one sound at a time, each run of a group under two minutes.

## What the numbers found

326 rows (some sounds at two places or sizes; every voice and kind in
`src/sound.js` with a caller, as merged at 18:06). Against the reference
(−37.0 LUFS-M: the step down, a door, a drawer), 75 rows were flagged
before this round (the knock and the newest eggs as first committed) and
11 are now: 7 loud and 1 inaudible that are Hart's own older sounds, left
on purpose, and 3 bright (below). The visitor has no footstep of
their own except `land()`, the step down (−44 LUFS-M at 1.75 m, −37 at
7 cm); that is the reference the brief calls "a footstep".

- **Loud** (24). The worst was the loudspeaker talk in the flats
  (`fixture talk`, −15.9 LUFS-M, peak −3.9 dBFS, the only voice the limiter
  pulled): its two resonators ring to about twice full scale. Then running
  water (`bath` −18.8, the bar tap −19.1, the flats' tap −22.3), the flush
  (−17.0), the Night Owl's kick and toms (−19.4, −21.1), the freight lift's
  motor (−21.5), the slicer, Side B's test pressing and tape (−26 to −27),
  the espresso wand (−28.2).
- **Bright** (49, 15 of them the knock). Almost all are the dry clicks of `knock()` played
  fast (`latch`, `snap`, `tick` at rate 1.5 to 2.6): their noise, made at
  22 kHz and played at twice the speed, reached past 20 kHz; 36 to 56% of
  their energy was above 5 kHz. And the water: 40 to 61% above 5 kHz (the
  gas ring 61%, the bar tap 49%): it was hiss, not water.
- **Hard start** (27, 11 of them the knock): `latch` and `snap` reached their peak within
  0.4 ms, so every switch, metal catch and lift latch began on a spike.
- **Silent** (2): the dancers' answer at 51 (`egg('taps')`, asked for by
  `src/eggs/pipes.js`, had no voice: now three soft shoe taps and a brush,
  −36.4 LUFS-M, beside the broom and the rap). And the shortwave's second
  ticks at Brass & Bell. `chime()`
  rose over 17 ms and was told to have fallen by 5 ms; a note shorter than
  the rise never sounded. Nothing else in the game is that short.
- **Pops** (1): Side B's record surface, 9.4 ticks a second standing 9 dB
  over its hiss.
- **Inaudible** (1): the heirloom clock in the flat over 44 is heard only
  within about 0.4 m (range 0.37): at 1.75 m beside it, −104 LUFS-M; at
  7 cm, 0.3 m off, −62.7. That is Hart's own design and is left.
- No loop has a seam (each ends within its own largest step of its start),
  no buffer starts away from zero, and a loop turned off (a tap, a record)
  fades out without a step: measured on the flats' tap, the bar tap and
  Side B's band.

## The fire (Hart's line 16)

Measured on the cut itself (`art/sound/oven.mp3`, 7.29 s loop, seam 0.003
against an inner step of 0.010) and as heard 1.3 m from Luca's oven:
centroid 250 Hz, 0% of the energy above 5 kHz, −40.0 LUFS-M, and in 5 ms
frames **no** frame stands 6 dB over the median frame; the loudest stands
5.4 dB over. The two passes recorded in `docs/field-recordings.md` have
already made it a low roar. A real hearth (not measured here: from general
knowledge) spits 10 to 25 dB over its roar at irregular intervals of a
fraction of a second to a few seconds. This fire is softer than that, so
nothing was changed. The `log` laid on the coals (−36.7 LUFS-M, two quiet
ticks) and the flare event (the same cut slowed, −48.2) were left too.

## What was changed (all in `src/sound.js`)

1. `knock()`: every dry sample passes a gentle low-pass (6.8 kHz, Q 0.5).
   The clicks' share above 5 kHz fell from 36–56% to 20–36%; their loudness
   moved by 1 dB at most; the reference door and drawer by under 0.5 dB.
2. `snap` and `latch` rise over 1.1 ms instead of 0.43 ms (`impact()` takes
   a rise; every other sample keeps the old one). Onsets went from 0 dB to
   −5 to −10 dB under the peak; no row is a hard start now.
3. `chime()` rises over at most two fifths of the note: the shortwave tick
   sounds (−60 LUFS-M, a 5 ms pip); notes of 43 ms or longer are unchanged.
4. The talk on a loudspeaker (`mumble`) is normalised to a 0.3 peak: talk
   −15.9 → −36.2 LUFS-M, 3 dB under the radio. Luca's crossed line, which
   uses the same sample, was raised from 0.05 to 0.2 so that it is not lost:
   −31.5 → −40.0, 3 dB under the dial tone in the same receiver (−37.2).
5. Running water: the `water` sample is rolled off above about 3.5 kHz
   (two poles, run round the loop so its seam stays shut), and the levels
   lowered: tap 0.2 → 0.09 (−22.3 → −35.0), bath 0.3 → 0.18 (−18.8 →
   −29.3), refill 0.09 → 0.05, the bar tap 0.28 → 0.12 (−19.1 → −31.5).
   Above 5 kHz: tap 40 → 8%, bar tap 49 → 14%, gas ring 61 → 27%. The
   hydrant on the street uses the bath and is now −41.9 (was −33.5).
6. The flush's cistern 0.5 → 0.12 (−17.0 → −29.4).
7. The freight lift's motor `0.035 + 0.05 × speed` → `0.014 + 0.02 × speed`
   (−21.5 → −29.1 over a ride).
8. The Night Owl: kick 0.5 → 0.16 (−19.4 → −29.3), toms 0.36 → 0.14
   (−21.1 → −29.3 floor), crash 0.13 → 0.08 (−26.1 → −29.9); the drums'
   samples now fade over their last 40 ms (they ended 39 dB under their
   peak, not at zero).
9. Levels: the espresso wand 0.3 → 0.17 (the level of the old milk event;
   −28.2 → −33.2), the slicer 0.3 → 0.16 (−26.2 → −31.7), Side B's test
   pressing 0.36 → 0.22 (−27.0 → −31.2) and tape 0.34 → 0.22 (−26.6 →
   −30.4).
10. Luca's fizz: one pole near 5 kHz on the sample (above 5 kHz 48 → 34%);
    Side B's record surface: ticks 0.08–0.3 instead of 0.3–1 (9 dB pops
    9.4 → 1.1 a second; the once-a-turn scratch stays).

Left loud on purpose: Hart's own recordings and older voices, heard for weeks
(the street bed −27.8 on the pavement, a passing car −21.2, the train in the
vault −20.5, doves and pigeons −27 to −28 at 2 m, the piano −26 to −28).
Left bright: Luca's fizz (34%: fizz is bright), and two latches played
very fast that measure under −49 LUFS-M (the bar tap shut, Luca's radio
knob).

## The knock (`tap(what, size)`, F on a thing with no working)

Measured as `rap()` in `src/main.js` calls it, nine matters at the four
sizes (36 rows, group `knock`). Before is the lead's voice as committed in
`9b8016a`; now is after the changes below.

- Quiet: all between −42.8 LUFS-M (wood and plain at 1.75 m, 6 dB under the
  reference) and −56.9 (china at 8 mm); none near −69. Each smaller size is
  2 to 4 dB quieter, as the voice intends.
- Short: 0.19 to 0.74 s to 60 dB under the peak (cloth the longest: a
  brush, not a rap).
- Harsh: before, wood, plain and metal had 44 to 59% of their energy above
  5 kHz (the plain knock played `wood` at rate 2, ×1.9 for 8 mm) and seven
  began on their peak. Now the most is metal's 31% at 34 cm; no row is
  flagged.
- Told apart: by `apart.mjs`, the closest pair before was leaf and paper
  (score 2.2: spectra 0.24 apart, 0.38 octaves, the same length, 0.8 dB:
  one brush of the same sample each), then wood and plain (the same sample,
  0.01 octaves apart, only 6 dB quieter). Now the closest pair at any size
  scores 2.97 (leaf and paper at 1.75 m: 0.67 octaves apart, paper raps
  twice); wood and plain stand 0.24 to 0.45 octaves and a spectrum 0.6
  apart. Whether 3 is "plainly different" to an ear is not known: it is
  the first thing to listen to.

Changes: a `knuckle` sample (the `wood` impact with 0.35 noise instead of
0.5 and a 2.2 ms rise) for wood and plain; plain is `landing` at 0.85 with
a faint knuckle on top, a dull thud; paper raps twice at 2.2, leaf brushes
once at 1.0; cloth, leaf and paper now rise in pitch for a smaller visitor
as the other matters do (they only grew quieter).


## Listen to these first

What the numbers cannot judge, in order:

1. The knock on the nine matters (below): whether each says its matter.
2. The running water after its top was taken off: water, or a muffled roar?
3. The fire: a low roar with no pop over 5.4 dB. Is it still a fire, or now
   too dull to read as one?
4. The talk on a loudspeaker, 20 dB down: still a voice through a wall?
5. The dry clicks under the new ceiling (a light switch, a door's latch, a
   till): still crisp, or dull?
6. The Night Owl's kit against the trio playing there (−32.3 at 2 m).
7. The freight lift's ride: a 60 Hz sawtooth with 22% of its energy under
   80 Hz. On headphones it may drone; on a laptop it may vanish.
8. The shortwave's second ticks, now heard: a pip each second at the
   bench, which may be wearing.
9. Luca's mixer (37 Hz hum, 79% under 80 Hz) and fridge: inaudible on small
   speakers, a drone on large ones.
10. Side B's record surface after its ticks were lowered.

## Silent or never called

- Silent: the shortwave's second ticks and the dancers' `taps` at 51 (both
  fixed above). The heirloom clock at
  full size (by design).
- Measured and ordinary, no change: the east row's answers
  (`answers()`, 17 kinds, −37.6 to −57.2 LUFS-M, at most 26% above 5 kHz),
  the west row's (`westAnswers()`, 16 kinds both ways, −38.4 to −57.4)
  and the third set of eggs (skully, release, bellback, kite, coin, lap,
  tape, broom, rap).
- No caller found (by grep of `src/`): `audio.dial()` (the safe's dial),
  `egg('drip')`, `egg('hop')`, `luca('shake')`, `fixture('sash')`. They are
  measured in the table and left in place.

## The table

Figures are now; `(was)` is before this round, shown where it moved.

<!-- table -->
Reference (median LUFS-M of the visitor's step, doors and drawers): -37.0

326 sounds measured. Flagged before: 75 (loud 24, bright 49, near clip 1, pops 1, silent 2, hard start 27, inaudible 1). Flagged now: 11 (loud 7, bright 3, inaudible 1).

| sound | peak dBFS | LUFS-M (was) | RMS 400 ms | length s | centroid Hz | >5 kHz (was) | <80 Hz | crest dB | onset dB | max step dBFS | limiter dB | flags now (was) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **bed** |
| street avenue (pavement) | -15.6 | -27.8 | -27.1 | 58.50 | 650 | 0% | 2% | 11.5 | -16.3 | -29.3 | 0.1 | loud |
| street motors (pavement) | -22.4 | -33.2 | -32.3 | 58.50 | 448 | 0% | 17% | 9.9 | -20.5 | -39.2 | 0.1 |  |
| street avenue (in a shop) | -27.5 | -39.9 | -39.0 | 18.50 | 478 | 0% | 2% | 11.5 | -13.8 | -51.4 | 0.1 |  |
| footsteps (cafe bed, 1 m) | -24.1 | -34.4 | -33.6 | 28.50 | 383 | 0% | 3% | 9.5 | -14.7 | -45.1 | 0.1 |  |
| fire (Luca oven bed, 1.3 m) | -30.8 | -40.0 | -38.8 | 58.50 | 250 | 0% | 7% | 8.0 | -24.2 | -47.0 | 0.1 |  |
| trio (Night Owl, 2 m) | -19.5 | -32.3 | -31.0 | 38.50 | 188 | 0% | 14% | 11.5 | -21.3 | -39.1 | 0.1 |  |
| duct (in the pipe) | -30.0 | -40.5 | -38.1 | 18.50 | 178 | 0% | 38% | 8.0 | -6.9 | -57.2 | 0.1 |  |
| fixture tap | -24.8 | -34.1 (-22.3) | -35.5 | 18.50 | 2001 | 8% (40%) | 3% | 10.7 | -11.0 | -32.8 | 0.1 |  (loud, bright) |
| fixture bath | -18.5 | -28.1 (-18.8) | -28.6 | 18.50 | 1237 | 2% (17%) | 6% | 10.1 | -15.2 | -29.9 | 0.1 |  (loud) |
| fixture gas | -34.1 | -44.0 (-39.8) | -46.2 | 18.50 | 3529 | 26% (61%) | 1% | 12.1 | -7.6 | -38.1 | 0.1 |  (bright) |
| fixture hum (fridge) | -27.1 | -31.2 | -28.7 | 18.50 | 94 | 0% | 57% | 1.7 | -15.7 | -60.9 | 0.1 |  |
| fixture kettle | -27.0 | -36.3 | -38.8 | 18.50 | 2882 | 6% | 0% | 11.8 | -14.5 | -36.2 | 0.1 |  |
| fixture radio | -22.8 | -32.9 | -31.6 | 28.50 | 179 | 0% | 13% | 8.7 | -12.4 | -47.8 | 0.1 |  |
| fixture record | -21.1 | -31.2 | -29.6 | 28.50 | 166 | 0% | 19% | 8.5 | -27.0 | -47.6 | 0.1 |  |
| fixture talk | -24.0 | -36.2 (-15.9) | -34.8 | 18.50 | 187 | 0% | 0% | 10.8 | -15.6 | -51.5 | 0.1 |  (loud, near clip) |
| sideB trio deck | -21.5 | -31.5 | -30.2 | 28.50 | 189 | 0% | 13% | 8.7 | -12.3 | -41.2 | 0.1 |  |
| sideB band (test pressing) | -20.7 | -31.2 (-27.0) | -29.9 | 28.50 | 219 | 0% | 5% | 9.3 | -12.8 | -34.5 | 0.1 |  (loud) |
| sideB crackle | -28.0 | -45.2 (-47.6) | -45.6 | 18.50 | 772 | 1% | 28% | 17.6 | -33.1 | -35.4 | 0.1 |  (pops) |
| sideB tape (sea) | -20.9 | -30.4 (-26.6) | -29.2 | 32.50 | 483 | 1% | 23% | 8.3 | -19.3 | -39.5 | 0.1 |  (loud) |
| sideB valves | -37.5 | -41.7 | -39.2 | 18.50 | 94 | 0% | 57% | 1.7 | -15.7 | -71.3 | 0.1 |  |
| luca fizz | -24.6 | -35.9 (-33.6) | -38.5 | 18.50 | 4173 | 34% (48%) | 1% | 13.9 | -12.8 | -29.1 | 0.1 | bright |
| luca mixer | -30.1 | -36.3 | -31.8 | 18.50 | 57 | 0% | 79% | 1.7 | -24.5 | -68.2 | 0.1 |  |
| luca cold (fridge) | -33.0 | -36.1 | -34.8 | 18.50 | 177 | 0% | 0% | 1.8 | -6.5 | -61.3 | 0.1 |  |
| luca tone (phone) | -33.3 | -37.2 | -36.5 | 18.50 | 398 | 0% | 0% | 3.2 | -19.9 | -59.0 | 0.1 |  |
| market slicer | -24.7 | -31.8 (-26.2) | -30.6 | 18.50 | 235 | 0% | 0% | 6.0 | -9.4 | -43.9 | 0.1 |  (loud) |
| fixture tap turned off | -25.0 | -34.1 (-22.9) | -35.5 | 0.90 | 1934 | 7% (41%) | 4% | 10.5 | -20.4 | -32.8 | 0.1 |  (loud, bright) |
| coffee tap turned off | -22.9 | -33.4 (-19.1) | -35.4 | 0.90 | 2767 | 16% (50%) | 2% | 12.5 | -8.4 | -29.7 | 0.1 |  (loud, bright) |
| sideB band stopped | -24.1 | -32.0 (-27.8) | -31.2 | 0.90 | 294 | 0% | 0% | 7.2 | -21.0 | -35.1 | 0.1 |  (loud) |
| coffee tap running | -22.8 | -32.3 (-19.1) | -34.3 | 18.50 | 2771 | 16% (49%) | 2% | 11.5 | -15.2 | -29.6 | 0.1 |  (loud, bright) |
| hydrant (street, bath bed) | -29.3 | -40.5 (-33.5) | -40.4 | 18.50 | 822 | 0% | 7% | 11.0 | -11.1 | -45.7 | 0.1 |  |
| **egg** |
| egg clank | -17.8 | -31.4 (-31.9) | -32.5 | 0.40 | 1936 | 9% | 19% | 14.7 | -12.4 | -26.6 | 0.1 |  |
| egg scrape | -27.8 | -42.9 (-43.5) | -44.2 | 0.68 | 1943 | 7% | 10% | 16.4 | -45.7 | -35.7 | 0.1 |  |
| egg riser | -19.3 | -34.2 | -34.7 | 2.31 | 729 | 1% | 0% | 15.5 | -11.0 | -27.4 | 0.1 |  |
| egg pebble | -30.7 | -46.4 | -48.3 | 1.64 | 2278 | 14% | 7% | 17.6 | -4.9 | -38.9 | 0.1 |  |
| egg vane | -49.9 | -57.0 | -57.4 | 2.39 | 1094 | 0% | 0% | 7.5 | -39.1 | -64.9 | 0.1 |  |
| egg clap | -15.1 | -34.2 | -36.2 | 0.98 | 2272 | 6% | 0% | 21.2 | -15.4 | -22.2 | 0.1 |  |
| egg soundcheck | -27.2 | -40.2 | -39.6 | 7.37 | 509 | 0% | 0% | 12.4 | -42.6 | -49.0 | 0.1 |  |
| egg express | -24.1 | -34.6 | -36.1 | 3.39 | 1769 | 10% | 32% | 11.9 | -54.7 | -30.4 | 0.1 |  |
| egg boat | -29.1 | -49.2 | -51.7 | 0.30 | 2936 | 15% (24%) | 0% | 22.6 | -5.1 | -37.4 | 0.1 |  |
| egg boat (asphalt) | -49.2 | -58.3 | -57.6 | 0.59 | 457 | 0% | 0% | 8.4 | -28.6 | -72.5 | 0.1 |  |
| egg spoons | -40.5 | -45.7 | -48.5 | 1.67 | 2742 | 4% | 0% | 8.1 | -35.6 | -47.1 | 0.1 |  |
| egg drip | -43.9 | -57.7 | -59.7 | 0.29 | 1906 | 0% | 0% | 15.8 | -32.6 | -56.7 | 0.1 |  |
| egg hop | -31.2 | -49.2 (-47.8) | -51.1 | 0.16 | 3001 | 24% (44%) | 0% | 19.9 | -5.2 | -35.7 | 0.1 |  (bright) |
| egg tick | -32.8 | -53.4 | -55.8 | 0.15 | 2780 | 13% (20%) | 0% | 23.0 | -5.4 | -40.9 | 0.1 |  |
| egg squeak (near) | -47.1 | -52.2 | -52.4 | 0.70 | 1076 | 0% | 0% | 5.3 | -35.4 | -63.1 | 0.1 |  |
| egg chalk (C5) | -33.4 | -45.5 | -45.3 | 0.74 | 626 | 0% | 0% | 11.9 | -11.2 | -43.9 | 0.1 |  |
| egg phone (across) | -40.5 | -50.7 | -51.2 | 1.25 | 1194 | 0% | 0% | 10.7 | -38.6 | -59.0 | 0.1 |  |
| egg shopbell up | -34.6 | -41.7 | -42.0 | 2.54 | 1112 | 0% | 0% | 7.4 | -43.2 | -49.9 | 0.1 |  |
| egg skully pick up | -34.2 | -55.8 | -58.5 | 0.12 | 3096 | 13% | 0% | 24.4 | -5.3 | -41.8 | 0.1 |  |
| egg skully flick | -27.1 | -47.6 | -49.9 | 0.53 | 2305 | 12% | 2% | 22.8 | -7.0 | -31.7 | 0.1 |  |
| egg skully flick (last, 13) | -27.1 | -47.6 | -49.9 | 0.62 | 2350 | 12% | 2% | 22.8 | -7.0 | -31.7 | 0.1 |  |
| egg release | -25.0 | -41.4 | -43.5 | 1.32 | 2342 | 17% | 0% | 18.5 | -52.4 | -30.8 | 0.1 |  |
| egg bellback | -38.5 | -47.0 | -49.5 | 1.95 | 2177 | 0% | 0% | 11.0 | -41.1 | -48.2 | 0.1 |  |
| egg coin | -26.6 | -44.5 | -46.9 | 0.74 | 3473 | 22% | 0% | 20.3 | -12.9 | -31.1 | 0.1 |  |
| egg lap | -36.0 | -53.2 | -55.2 | 2.11 | 2471 | 9% | 0% | 19.1 | -15.5 | -42.3 | 0.1 |  |
| egg broom | -21.0 | -36.7 | -37.5 | 0.56 | 1782 | 13% | 16% | 16.5 | -13.0 | -29.9 | 0.1 |  |
| egg taps | -24.7 | -36.4 (-300.7) | -38.2 | 0.71 | 2576 | 16% (0%) | 2% | 13.6 | -69.3 | -30.9 | 0.1 |  (silent) |
| egg kite up | -30.9 | -39.3 | -39.4 | 2.30 | 1257 | 4% | 9% | 8.5 | -54.6 | -42.6 | 0.1 |  |
| egg kite down | -33.4 | -46.0 | -45.5 | 0.42 | 849 | 2% | 16% | 12.1 | -53.9 | -47.8 | 0.1 |  |
| egg tape (3 knocks back) | -36.2 | -50.9 | -52.7 | 1.76 | 2506 | 16% | 1% | 16.5 | -61.6 | -42.0 | 0.1 |  |
| egg rap (3, through a wall) | -23.7 | -36.3 | -38.1 | 0.75 | 2650 | 19% | 2% | 14.4 | -13.7 | -30.0 | 0.1 |  |
| egg rap (13, on iron) | -33.6 | -48.2 | -49.7 | 0.98 | 2094 | 13% | 0% | 16.1 | -2.9 | -38.7 | 0.1 |  |
| **hand** |
| hand switch open | -26.7 | -47.8 | -50.7 | 0.08 | 4001 | 27% (36%) | 0% | 24.0 | -9.2 | -30.2 | 0.1 |  (bright) |
| hand switch shut | -26.2 | -46.9 | -49.7 | 0.09 | 3655 | 23% (28%) | 0% | 23.4 | -9.5 | -30.6 | 0.1 |  (hard start) |
| hand cupboard open | -30.8 | -48.3 (-48.9) | -50.0 | 0.20 | 2238 | 11% | 0% | 19.2 | -2.9 | -36.4 | 0.1 |  |
| hand cupboard shut | -26.2 | -43.9 (-42.5) | -45.8 | 0.17 | 2943 | 22% (44%) | 2% | 19.6 | -5.5 | -31.1 | 0.1 |  (bright) |
| hand fridge open | -28.9 | -44.5 (-43.9) | -44.4 | 0.40 | 905 | 2% | 14% | 15.4 | -5.7 | -36.0 | 0.1 |  |
| hand fridge shut | -24.3 | -44.3 (-43.5) | -45.2 | 0.14 | 1910 | 16% (28%) | 1% | 20.9 | -8.0 | -32.2 | 0.1 |  |
| hand lid open | -28.9 | -47.1 (-45.3) | -49.0 | 0.16 | 3001 | 24% (48%) | 1% | 20.1 | -4.9 | -35.0 | 0.1 |  (bright, hard start) |
| hand lid shut | -28.1 | -45.6 (-44.4) | -47.5 | 0.18 | 2988 | 22% (42%) | 1% | 19.4 | -5.2 | -32.4 | 0.1 |  (bright) |
| hand locked | -22.1 | -37.4 (-36.9) | -39.6 | 0.28 | 3262 | 24% (38%) | 1% | 17.6 | -6.2 | -27.0 | 0.1 |  (bright, hard start) |
| hand paper | -30.0 | -44.1 | -44.7 | 0.32 | 1478 | 6% | 7% | 14.8 | -53.0 | -39.1 | 0.1 |  |
| hand cloth | -30.4 | -40.2 | -39.7 | 0.74 | 687 | 1% | 13% | 9.2 | -64.7 | -47.6 | 0.1 |  |
| hand glass | -39.2 | -48.8 | -51.4 | 0.50 | 2271 | 0% | 0% | 12.3 | -35.6 | -48.7 | 0.1 |  |
| hand metal | -25.1 | -44.0 (-42.9) | -46.3 | 0.17 | 3259 | 26% (41%) | 0% | 21.3 | -6.6 | -28.4 | 0.1 |  (bright, hard start) |
| hand ding | -30.2 | -35.9 | -37.5 | 1.99 | 1706 | 0% | 0% | 7.4 | -33.9 | -40.3 | 0.1 |  |
| hand thud | -22.0 | -39.6 | -40.5 | 0.18 | 1825 | 14% (17%) | 1% | 18.6 | -12.3 | -30.9 | 0.1 |  |
| hand key | -29.7 | -48.5 | -50.3 | 0.18 | 2262 | 11% | 0% | 20.6 | -4.9 | -37.9 | 0.1 |  |
| hand other | -30.2 | -49.3 | -51.3 | 0.15 | 2903 | 22% (27%) | 0% | 21.1 | -2.3 | -35.7 | 0.1 |  |
| travel up (size) | -36.8 | -47.2 | -46.6 | 0.58 | 594 | 0% | 0% | 9.9 | -30.0 | -60.0 | 0.1 |  |
| travel down (size) | -36.7 | -47.4 | -46.6 | 0.62 | 352 | 0% | 0% | 9.9 | -29.7 | -62.6 | 0.1 |  |
| feat (achievement) | -36.6 | -43.4 | -42.6 | 2.99 | 361 | 0% | 0% | 6.0 | -33.8 | -59.8 | 0.1 |  |
| win (Sal found) | -21.8 | -29.7 | -29.2 | 2.32 | 595 | 0% | 0% | 7.4 | -38.0 | -40.7 | 0.1 |  |
| fixture cord | -26.4 | -46.6 | -49.2 | 0.13 | 3083 | 17% (25%) | 0% | 22.8 | -14.1 | -32.3 | 0.1 |  |
| fixture sash | -18.4 | -30.8 (-31.2) | -30.6 | 0.69 | 919 | 3% | 12% | 12.2 | -75.4 | -26.5 | 0.1 |  |
| fixture rings | -29.2 | -39.8 | -39.9 | 0.63 | 1014 | 3% | 11% | 10.6 | -65.9 | -39.4 | 0.1 |  |
| fixture toaster | -23.0 | -41.7 (-40.9) | -44.0 | 4.07 | 3049 | 22% (30%) | 0% | 21.0 | -6.3 | -27.2 | 0.1 |  (hard start) |
| fixture pop | -21.3 | -40.6 (-39.2) | -42.9 | 0.26 | 2777 | 23% (40%) | 0% | 21.6 | -7.1 | -24.2 | 0.1 |  (bright, hard start) |
| fixture strike | -31.3 | -43.1 | -42.4 | 0.83 | 875 | 2% | 16% | 11.1 | -4.9 | -38.2 | 0.1 |  |
| fixture sash shut | -18.6 | -30.3 (-30.9) | -30.0 | 0.71 | 845 | 2% | 14% | 11.4 | -75.1 | -28.0 | 0.1 |  |
| fixture flush (cistern+refill) | -23.6 | -29.4 (-17.0) | -31.0 | 11.07 | 2249 | 12% (20%) | 3% | 7.4 | -61.3 | -31.7 | 0.1 |  (loud) |
| **knock** |
| tap glass 1.75 m | -40.3 | -47.7 | -50.3 | 0.56 | 2267 | 0% | 0% | 10.0 | -36.1 | -50.0 | 0.1 |  |
| tap glass 34 cm | -42.8 | -49.8 | -52.8 | 0.56 | 2755 | 0% | 0% | 10.0 | -33.8 | -50.7 | 0.1 |  |
| tap glass 7 cm | -45.0 | -51.8 | -55.0 | 0.56 | 3449 | 0% | 0% | 10.1 | -33.5 | -51.1 | 0.1 |  |
| tap glass 8 mm | -47.1 | -53.4 | -56.7 | 0.56 | 4328 | 18% | 0% | 9.6 | -34.9 | -51.3 | 0.1 |  |
| tap china 1.75 m | -41.8 | -52.3 | -54.1 | 0.50 | 1729 | 0% | 0% | 12.2 | -34.0 | -54.0 | 0.1 |  |
| tap china 34 cm | -43.9 | -53.6 | -56.0 | 0.50 | 2078 | 0% | 0% | 12.1 | -35.5 | -54.2 | 0.1 |  |
| tap china 7 cm | -45.9 | -55.1 | -58.0 | 0.50 | 2596 | 0% | 0% | 12.1 | -33.3 | -54.8 | 0.1 |  |
| tap china 8 mm | -48.3 | -56.9 | -60.0 | 0.50 | 3289 | 15% | 0% | 11.7 | -33.7 | -54.8 | 0.1 |  |
| tap metal 1.75 m | -26.8 | -43.5 (-42.6) | -45.8 | 0.34 | 3440 | 29% (46%) | 0% | 19.1 | -6.7 | -31.1 | 0.1 |  (bright, hard start) |
| tap metal 34 cm | -29.3 | -46.5 (-45.1) | -48.9 | 0.33 | 3487 | 31% (52%) | 0% | 19.6 | -7.0 | -32.2 | 0.1 |  (bright, hard start) |
| tap metal 7 cm | -32.0 | -50.1 (-48.1) | -52.5 | 0.35 | 3489 | 30% (55%) | 0% | 20.6 | -8.1 | -34.5 | 0.1 |  (bright, hard start) |
| tap metal 8 mm | -35.0 | -53.7 (-51.1) | -56.3 | 0.36 | 3450 | 25% (56%) | 0% | 21.3 | -9.5 | -37.7 | 0.1 |  (bright, hard start) |
| tap soft 1.75 m | -33.9 | -43.7 | -43.2 | 0.74 | 687 | 1% | 13% | 9.2 | -64.7 | -51.1 | 0.1 |  |
| tap soft 34 cm | -35.9 | -46.1 | -45.9 | 0.67 | 809 | 2% | 11% | 10.0 | -63.9 | -52.0 | 0.1 |  |
| tap soft 7 cm | -38.1 | -49.0 (-48.3) | -49.0 | 0.57 | 991 | 2% | 9% | 10.9 | -55.0 | -52.6 | 0.1 |  |
| tap soft 8 mm | -40.3 | -51.9 (-50.5) | -52.3 | 0.51 | 1186 | 3% (1%) | 7% | 11.9 | -53.0 | -53.6 | 0.1 |  |
| tap leaf 1.75 m | -33.5 | -47.0 | -47.0 | 0.39 | 1162 | 4% | 8% | 13.6 | -53.7 | -45.2 | 0.1 |  |
| tap leaf 34 cm | -35.5 | -49.4 | -49.8 | 0.38 | 1319 | 5% | 7% | 14.3 | -53.7 | -45.8 | 0.1 |  |
| tap leaf 7 cm | -38.2 | -52.4 (-51.4) | -53.0 | 0.32 | 1478 | 6% | 7% | 14.8 | -53.0 | -47.3 | 0.1 |  |
| tap leaf 8 mm | -40.3 | -55.4 (-53.6) | -56.3 | 0.30 | 1669 | 7% (5%) | 9% | 15.9 | -45.5 | -48.2 | 0.1 |  |
| tap paper 1.75 m | -34.0 | -47.4 (-46.4) | -48.5 | 0.38 | 1850 | 8% | 9% | 14.5 | -46.2 | -41.4 | 0.1 |  |
| tap paper 34 cm | -36.0 | -50.0 (-48.4) | -51.3 | 0.37 | 2047 | 11% (7%) | 9% | 15.3 | -46.9 | -43.4 | 0.1 |  |
| tap paper 7 cm | -38.4 | -53.1 (-50.6) | -54.5 | 0.35 | 2290 | 14% (7%) | 9% | 16.2 | -39.9 | -45.6 | 0.1 |  |
| tap paper 8 mm | -40.3 | -56.3 (-52.8) | -57.9 | 0.31 | 2553 | 16% (7%) | 8% | 17.6 | -40.9 | -46.3 | 0.1 |  |
| tap stone 1.75 m | -27.8 | -46.6 (-45.5) | -47.5 | 0.21 | 1799 | 16% (31%) | 1% | 19.7 | -5.8 | -35.0 | 0.1 |  |
| tap stone 34 cm | -30.1 | -49.7 (-48.1) | -50.5 | 0.24 | 1716 | 15% (35%) | 1% | 20.4 | -5.8 | -37.0 | 0.1 |  (bright) |
| tap stone 7 cm | -32.3 | -53.2 (-51.1) | -53.9 | 0.20 | 1638 | 13% (38%) | 1% | 21.6 | -6.1 | -41.0 | 0.1 |  (bright) |
| tap stone 8 mm | -35.7 | -56.8 (-54.4) | -57.5 | 0.19 | 1628 | 11% (39%) | 1% | 21.8 | -2.3 | -44.5 | 0.1 |  (bright, hard start) |
| tap wood 1.75 m | -27.3 | -42.8 (-38.5) | -44.3 | 0.27 | 2550 | 24% (44%) | 1% | 17.0 | -11.6 | -32.6 | 0.1 |  (bright) |
| tap wood 34 cm | -29.5 | -46.1 (-41.2) | -47.4 | 0.29 | 2459 | 23% (49%) | 1% | 18.0 | -11.7 | -34.3 | 0.1 |  (bright) |
| tap wood 7 cm | -32.3 | -49.9 (-44.3) | -51.1 | 0.28 | 2274 | 20% (54%) | 1% | 18.8 | -6.6 | -37.2 | 0.1 |  (bright, hard start) |
| tap wood 8 mm | -34.8 | -53.7 (-47.4) | -54.8 | 0.28 | 2182 | 18% (59%) | 1% | 19.9 | -7.1 | -42.2 | 0.1 |  (bright, hard start) |
| tap plain 1.75 m | -27.9 | -43.1 (-44.2) | -44.0 | 0.30 | 1871 | 14% (46%) | 3% | 16.0 | -13.3 | -35.6 | 0.1 |  (bright, hard start) |
| tap plain 34 cm | -29.8 | -46.0 (-47.0) | -46.9 | 0.30 | 1927 | 15% (51%) | 2% | 17.0 | -9.3 | -38.2 | 0.1 |  (bright, hard start) |
| tap plain 7 cm | -32.1 | -49.4 (-50.0) | -50.3 | 0.29 | 1926 | 16% (55%) | 1% | 18.2 | -9.0 | -40.2 | 0.1 |  (bright, hard start) |
| tap plain 8 mm | -34.4 | -53.0 | -53.9 | 0.27 | 1858 | 16% (57%) | 1% | 19.5 | -5.5 | -41.8 | 0.1 |  (bright, hard start) |
| **ref** |
| land 0.05 (step down at 1.75 m) | -26.3 | -44.3 | -45.2 | 0.13 | 2249 | 18% | 1% | 18.9 | -7.9 | -32.4 | 0.1 |  |
| land 1 (step down at 7 cm) | -19.1 | -37.0 | -38.0 | 0.13 | 2249 | 18% | 1% | 18.9 | -7.9 | -25.1 | 0.1 |  |
| hand door open | -24.2 | -41.2 | -43.5 | 0.20 | 3304 | 28% (32%) | 0% | 19.3 | -15.5 | -30.0 | 0.1 |  |
| hand door open + creak | -24.2 | -41.2 | -43.5 | 0.46 | 3252 | 27% (31%) | 0% | 19.3 | -15.5 | -30.0 | 0.1 |  |
| hand door shut | -18.8 | -33.9 | -35.8 | 0.23 | 2864 | 23% (28%) | 1% | 17.1 | -4.7 | -24.8 | 0.1 |  |
| hand drawer open | -25.9 | -36.5 | -36.9 | 0.57 | 1241 | 5% (8%) | 8% | 11.0 | -71.2 | -32.0 | 0.1 |  |
| hand drawer shut | -25.9 | -36.6 | -37.2 | 0.54 | 1403 | 6% (9%) | 6% | 11.3 | -71.2 | -31.6 | 0.1 |  |
| hand door shut at 8 mm | -18.8 | -33.8 | -35.8 | 0.68 | 2889 | 24% (29%) | 1% | 17.0 | -4.7 | -24.8 | 0.1 |  |
| hand drawer open at 8 mm | -25.8 | -36.5 | -36.9 | 0.99 | 1272 | 5% (8%) | 7% | 11.1 | -71.3 | -31.9 | 0.1 |  |
| hand cupboard shut at 8 mm | -26.2 | -43.8 (-42.5) | -45.7 | 0.62 | 2970 | 22% (44%) | 1% | 19.6 | -5.5 | -31.1 | 0.1 |  (bright) |
| **seq** |
| shortwave second tick | -33.0 | -60.3 (-300.7) | -60.4 | 0.05 | 1007 | 0% | 0% | 27.4 | -17.5 | -49.7 | 0.1 |  (silent) |
| shortwave minute tone | -35.4 | -45.5 | -45.5 | 0.72 | 997 | 0% | 0% | 10.1 | -37.2 | -53.1 | 0.1 |  |
| boat horn (roof) | -34.8 | -45.8 | -44.4 | 3.17 | 147 | 0% | 0% | 9.6 | -38.1 | -68.4 | 0.1 |  |
| vault ring (2 m) | -33.9 | -41.3 | -42.6 | 2.11 | 1571 | 0% | 0% | 8.7 | -37.5 | -44.8 | 0.1 |  |
| brass quarter (Westminster q1, near) | -24.8 | -34.0 | -33.3 | 3.71 | 370 | 0% | 0% | 8.4 | -34.7 | -47.1 | 0.1 |  |
| brass hour stroke x3 (near) | -22.2 | -32.1 | -30.0 | 6.13 | 98 | 0% | 16% | 7.7 | -36.1 | -56.1 | 0.1 |  |
| traffic (car passing) | -12.1 | -21.2 | -21.6 | 15.99 | 788 | 0% | 0% | 9.5 | -91.2 | -27.5 | 0.1 | loud |
| turn (car turning, 21 m) | -25.4 | -32.9 | -31.4 | 4.48 | 366 | 1% | 2% | 6.1 | -72.1 | -42.3 | 0.1 |  |
| dove (2 m) | -18.7 | -28.1 | -27.4 | 1.32 | 396 | 0% | 0% | 8.7 | -78.2 | -44.0 | 0.1 | loud |
| wings (pigeons up, 2 m) | -14.7 | -26.9 | -27.0 | 2.69 | 1075 | 5% | 14% | 12.2 | -85.2 | -23.6 | 0.1 | loud |
| cup set down (cafe, 1 m) | -20.0 | -38.1 | -39.3 | 0.79 | 1840 | 4% | 0% | 19.3 | -78.4 | -31.9 | 0.1 |  |
| wand (cafe milk, 1 m) | -24.0 | -32.8 | -35.7 | 5.41 | 3688 | 24% | 0% | 11.7 | -72.4 | -31.2 | 0.1 |  |
| oven flare (event, 1.3 m) | -38.9 | -48.2 | -47.0 | 7.87 | 250 | 0% | 7% | 8.0 | -49.1 | -55.2 | 0.1 |  |
| drip (vault, at ear) | -21.3 | -30.2 | -29.9 | 1.51 | 733 | 0% | 0% | 8.5 | -74.0 | -31.3 | 0.1 |  |
| drip (roof tank, 1 m) | -35.6 | -44.9 | -44.7 | 1.23 | 878 | 0% | 0% | 9.1 | -64.0 | -44.1 | 0.1 |  |
| train (local, from street) | -30.8 | -39.3 | -37.6 | 15.07 | 129 | 0% | 27% | 6.7 | -64.1 | -62.4 | 0.1 |  |
| train (local, in the vault) | -10.5 | -20.5 | -20.3 | 15.07 | 495 | 0% | 14% | 9.8 | -87.3 | -26.8 | 0.1 | loud |
| clock tick (watch shop, 1 m) | -33.5 | -49.6 | -50.7 | 0.25 | 1607 | 2% | 1% | 17.3 | -25.6 | -45.2 | 0.1 |  |
| clock tock (heirloom, 1.75 m, beside) | -87.7 | -104.5 | -105.8 | 0.26 | 1568 | 1% | 0% | 18.1 | -9.8 | -99.2 | 0.1 | inaudible |
| clock tock (heirloom, 7 cm, 0.3 m) | -45.8 | -62.7 | -63.5 | 0.27 | 1283 | 1% | 0% | 17.7 | -25.3 | -58.6 | 0.1 |  |
| **shop** |
| books ladder | -21.3 | -33.3 | -32.2 | 1.82 | 692 | 2% | 17% | 10.9 | -74.4 | -28.6 | 0.1 |  |
| books book | -29.7 | -40.8 (-40.3) | -41.1 | 0.55 | 1329 | 6% (10%) | 13% | 11.4 | -56.6 | -36.0 | 0.1 |  |
| books card | -28.1 | -40.0 | -41.2 | 0.52 | 1863 | 10% (22%) | 4% | 13.1 | -65.4 | -34.5 | 0.1 |  |
| books key | -27.5 | -47.6 | -50.3 | 0.12 | 3260 | 20% (36%) | 0% | 22.8 | -12.5 | -32.6 | 0.1 |  (bright) |
| books return | -24.1 | -36.4 | -38.2 | 1.71 | 2343 | 11% (15%) | 2% | 14.1 | -48.3 | -30.4 | 0.1 |  |
| books globe | -29.0 | -38.1 | -36.5 | 3.90 | 364 | 0% | 23% | 7.5 | -18.7 | -49.5 | 0.1 |  |
| books till | -17.2 | -30.7 | -31.9 | 1.52 | 1643 | 5% | 6% | 14.7 | -47.7 | -26.6 | 0.1 |  |
| books case | -16.6 | -30.8 (-31.5) | -32.1 | 1.82 | 1947 | 8% | 15% | 15.5 | -23.2 | -24.5 | 0.1 |  |
| books bell | -27.7 | -33.6 | -35.6 | 2.08 | 1850 | 1% | 0% | 7.9 | -32.9 | -37.2 | 0.1 |  |
| books till shut | -18.5 | -34.6 | -35.8 | 0.42 | 1988 | 13% (17%) | 5% | 17.3 | -79.5 | -26.3 | 0.1 |  |
| coffee shot | -26.3 | -42.0 | -40.7 | 9.73 | 268 | 1% | 74% | 14.3 | -6.1 | -30.9 | 0.1 |  |
| coffee grind | -30.8 | -45.1 | -46.4 | 2.38 | 1926 | 8% (13%) | 3% | 15.6 | -14.1 | -36.7 | 0.1 |  |
| coffee dome | -41.9 | -49.5 | -51.8 | 0.88 | 1997 | 0% | 0% | 9.9 | -35.4 | -52.7 | 0.1 |  |
| coffee clock | -21.8 | -41.9 | -44.3 | 0.13 | 2770 | 12% (20%) | 0% | 22.5 | -15.7 | -27.9 | 0.1 |  |
| coffee flag | -32.9 | -55.5 | -58.5 | 0.11 | 2104 | 6% (11%) | 0% | 25.6 | 0.0 | -39.3 | 0.1 |  |
| coffee pour | -37.1 | -47.8 (-47.1) | -49.1 | 0.81 | 2174 | 12% (17%) | 8% | 12.0 | 0.0 | -41.8 | 0.1 |  |
| coffee gauge | -30.4 | -52.4 | -55.5 | 0.20 | 3848 | 11% (21%) | 0% | 25.2 | -5.1 | -36.7 | 0.1 |  |
| coffee dome down | -32.9 | -47.7 | -49.9 | 0.75 | 2207 | 6% | 0% | 17.0 | -5.4 | -41.2 | 0.1 |  |
| coffee coin (3 in jar) | -34.3 | -48.5 | -51.6 | 0.38 | 3113 | 2% (5%) | 0% | 17.3 | -4.5 | -40.8 | 0.1 |  |
| coffee tap off | -30.1 | -49.6 (-48.0) | -52.0 | 0.10 | 3802 | 35% (56%) | 0% | 21.9 | -6.6 | -32.8 | 0.1 | bright (bright, hard start) |
| coffee wand (steam) | -24.2 | -33.2 (-28.2) | -36.0 | 5.42 | 3627 | 23% | 0% | 11.8 | -11.9 | -31.6 | 0.1 |  (loud) |
| toy comb (lullaby, 4 notes) | -30.4 | -39.0 | -39.2 | 2.52 | 782 | 0% | 0% | 8.8 | -33.3 | -44.9 | 0.1 |  |
| toy crank (4 notes) | -36.3 | -47.5 | -47.2 | 1.25 | 587 | 1% | 0% | 10.9 | -7.9 | -46.5 | 0.1 |  |
| toy pop | -27.0 | -47.0 (-46.1) | -47.9 | 0.27 | 1693 | 13% (24%) | 1% | 21.0 | -5.5 | -34.8 | 0.1 |  |
| toy wind | -34.1 | -48.4 | -51.0 | 0.70 | 3057 | 14% (25%) | 0% | 16.9 | -5.5 | -41.9 | 0.1 |  |
| toy whirr | -35.9 | -49.2 | -49.2 | 1.16 | 651 | 2% | 0% | 13.3 | -2.8 | -40.0 | 0.1 |  |
| toy till | -24.0 | -32.1 | -33.7 | 1.99 | 1900 | 4% (6%) | 3% | 9.7 | -9.6 | -31.9 | 0.1 |  |
| toy marble | -40.2 | -47.9 | -49.1 | 0.84 | 1411 | 1% | 0% | 8.9 | -5.5 | -46.5 | 0.1 |  |
| sideB cue on | -34.2 | -56.0 (-54.9) | -57.5 | 2.01 | 1844 | 13% (32%) | 1% | 23.2 | -4.9 | -41.6 | 0.1 |  |
| sideB cue off | -34.2 | -52.9 | -55.4 | 0.23 | 2984 | 15% (24%) | 0% | 21.2 | -18.0 | -42.3 | 0.1 |  |
| sideB speed on | -27.6 | -46.9 (-45.4) | -49.4 | 0.10 | 3838 | 32% (52%) | 0% | 21.8 | -6.6 | -30.3 | 0.1 |  (bright, hard start) |
| sideB flip on | -31.2 | -44.7 (-44.3) | -45.1 | 0.39 | 1367 | 6% | 7% | 13.9 | -53.8 | -42.2 | 0.1 |  |
| sideB till on | -16.8 | -30.5 | -31.9 | 1.52 | 1800 | 6% | 5% | 15.1 | -48.0 | -25.1 | 0.1 |  |
| sideB till off | -19.7 | -34.8 | -36.0 | 0.44 | 1934 | 12% (15%) | 5% | 16.3 | -78.3 | -26.7 | 0.1 |  |
| sideB tab on | -29.9 | -44.5 (-43.9) | -45.7 | 0.30 | 1971 | 10% (14%) | 9% | 15.8 | -46.8 | -37.1 | 0.1 |  |
| sideB amp on | -24.4 | -44.7 | -47.1 | 0.14 | 2303 | 18% (29%) | 1% | 22.7 | -15.0 | -30.3 | 0.1 |  |
| sideB amp off | -24.4 | -45.1 | -47.7 | 0.10 | 3123 | 17% | 0% | 23.3 | -15.0 | -30.3 | 0.1 |  |
| sideB fish on | -41.9 | -51.6 (-51.0) | -52.7 | 1.04 | 1890 | 9% (13%) | 7% | 10.8 | -46.5 | -49.4 | 0.1 |  |
| sideB reel on | -24.6 | -43.3 (-42.4) | -45.6 | 0.61 | 3616 | 30% (43%) | 0% | 21.0 | -6.3 | -28.8 | 0.1 |  (bright, hard start) |
| sideB reel off | -24.6 | -42.4 (-41.5) | -44.7 | 0.21 | 3247 | 27% (48%) | 1% | 20.1 | -6.3 | -28.8 | 0.1 |  (bright, hard start) |
| luca ovenDoor | -22.6 | -37.7 | -39.7 | 0.67 | 2499 | 14% | 4% | 17.0 | -17.2 | -28.7 | 0.1 |  |
| luca log | -22.5 | -36.7 (-37.3) | -37.8 | 1.95 | 1411 | 7% | 13% | 15.3 | -18.3 | -29.7 | 0.1 |  |
| luca dough | -33.1 | -49.5 (-48.9) | -49.3 | 0.38 | 839 | 3% | 15% | 16.2 | -6.1 | -40.6 | 0.1 |  |
| luca shake | -39.2 | -56.7 (-56.2) | -59.9 | 0.34 | 4611 | 19% (43%) | 0% | 20.7 | -0.2 | -43.9 | 0.1 |  (bright, hard start) |
| luca seat | -23.7 | -39.3 | -40.7 | 0.66 | 1666 | 12% (17%) | 8% | 17.0 | -4.6 | -28.9 | 0.1 |  |
| luca frame | -32.6 | -47.5 (-46.7) | -48.9 | 0.46 | 2022 | 13% (24%) | 5% | 16.3 | -5.5 | -37.8 | 0.1 |  |
| luca bellows | -33.2 | -44.8 | -46.3 | 0.60 | 2039 | 9% (16%) | 3% | 13.1 | -63.8 | -41.4 | 0.1 |  |
| luca phone | -24.4 | -42.8 (-42.1) | -45.1 | 0.17 | 3592 | 29% (41%) | 0% | 20.7 | -6.1 | -29.0 | 0.1 |  (bright, hard start) |
| luca radio | -29.2 | -52.5 (-51.5) | -55.5 | 0.02 | 4626 | 37% (53%) | 0% | 26.4 | -7.8 | -33.7 | 0.1 | bright (bright, hard start) |
| luca ovenDoor shut | -22.6 | -38.0 | -40.1 | 0.76 | 2227 | 13% | 9% | 17.4 | -17.2 | -28.7 | 0.1 |  |
| luca phone hung up | -24.1 | -41.8 | -44.1 | 0.16 | 3394 | 29% (35%) | 0% | 19.9 | -6.4 | -30.1 | 0.1 |  (bright, hard start) |
| luca crossed (mumble) | -27.4 | -40.0 (-31.5) | -38.7 | 2.75 | 213 | 0% | 0% | 11.3 | -67.5 | -54.0 | 0.1 |  |
| market switch | -24.8 | -43.4 | -45.9 | 0.16 | 3434 | 23% (39%) | 0% | 21.1 | -14.1 | -30.7 | 0.1 |  (bright) |
| market bell | -25.9 | -31.6 | -33.3 | 1.89 | 1704 | 0% | 0% | 7.4 | -13.7 | -36.0 | 0.1 |  |
| market tab | -31.2 | -47.0 (-46.3) | -48.3 | 0.25 | 2050 | 11% (15%) | 9% | 17.1 | -46.3 | -39.1 | 0.1 |  |
| market serve | -24.9 | -40.4 (-39.9) | -41.9 | 0.42 | 1495 | 2% | 0% | 17.1 | -6.6 | -29.2 | 0.1 |  |
| market scale | -30.4 | -48.2 | -48.8 | 1.19 | 1902 | 12% (18%) | 5% | 18.5 | -56.7 | -38.5 | 0.1 |  |
| market till | -17.2 | -30.2 | -31.4 | 1.55 | 1694 | 6% | 5% | 14.1 | -45.3 | -25.3 | 0.1 |  |
| market cooler | -27.5 | -41.2 | -41.1 | 0.42 | 1126 | 4% | 11% | 13.6 | -61.3 | -36.3 | 0.1 |  |
| market lid | -30.6 | -41.9 | -40.7 | 0.53 | 565 | 0% | 18% | 10.1 | -67.9 | -48.4 | 0.1 |  |
| market grind | -32.3 | -46.2 | -48.4 | 2.58 | 2809 | 17% (20%) | 0% | 16.2 | -12.9 | -37.6 | 0.1 |  |
| market barrel | -23.7 | -39.1 | -40.1 | 0.49 | 1563 | 11% (14%) | 14% | 16.4 | -4.6 | -28.9 | 0.1 |  |
| market squeak | -50.0 | -59.5 | -61.6 | 0.50 | 1900 | 1% | 0% | 11.6 | -34.8 | -63.1 | 0.1 |  |
| market till shut | -21.0 | -36.3 | -37.3 | 0.42 | 1855 | 13% (21%) | 5% | 16.3 | -78.1 | -25.7 | 0.1 |  |
| market cooler shut | -25.1 | -43.4 | -44.4 | 0.19 | 2001 | 16% (22%) | 3% | 19.3 | -7.8 | -34.2 | 0.1 |  |
| market lid shut | -21.8 | -36.8 (-37.3) | -38.0 | 0.31 | 2133 | 17% | 14% | 16.1 | -13.0 | -29.3 | 0.1 |  |
| market barrel shut | -19.3 | -34.5 | -36.1 | 0.47 | 2452 | 18% (21%) | 4% | 16.8 | -4.2 | -25.5 | 0.1 |  |
| owl kick | -18.9 | -29.4 (-19.4) | -27.8 | 0.57 | 121 | 0% | 28% | 8.9 | -8.9 | -41.8 | 0.1 |  (loud) |
| owl snare | -14.2 | -29.3 | -30.6 | 0.33 | 2011 | 14% (19%) | 0% | 16.4 | -12.1 | -20.9 | 0.1 |  |
| owl ride | -23.9 | -31.5 | -33.8 | 2.47 | 3240 | 24% (31%) | 2% | 10.0 | -14.6 | -29.4 | 0.1 |  |
| owl crash | -23.6 | -30.0 (-26.1) | -32.2 | 2.99 | 2998 | 20% (23%) | 2% | 8.6 | -11.0 | -30.2 | 0.1 |  (loud) |
| owl pour | -35.5 | -51.4 | -51.6 | 0.65 | 1009 | 3% | 3% | 16.1 | -37.4 | -46.1 | 0.1 |  |
| owl ice | -32.0 | -46.8 | -49.3 | 0.38 | 3061 | 15% (26%) | 1% | 17.3 | -5.7 | -38.2 | 0.1 |  |
| owl knob | -20.2 | -34.1 | -36.1 | 0.48 | 2704 | 20% (29%) | 1% | 15.9 | -17.1 | -26.1 | 0.1 |  |
| owl tom rack | -21.3 | -30.6 (-22.4) | -29.5 | 0.56 | 171 | 0% | 0% | 8.2 | -9.7 | -45.9 | 0.1 |  (loud) |
| owl tom floor | -21.2 | -29.3 (-21.1) | -27.7 | 0.84 | 112 | 0% | 0% | 6.5 | -16.9 | -47.8 | 0.1 |  (loud) |
| owl hat open | -27.2 | -35.9 (-35.3) | -38.4 | 1.72 | 3716 | 30% (44%) | 1% | 11.2 | -12.8 | -33.2 | 0.1 |  (bright) |
| owl hat closed | -17.8 | -34.3 (-34.7) | -36.6 | 0.19 | 3275 | 24% (34%) | 2% | 18.8 | -16.4 | -24.6 | 0.1 |  (bright) |
| owl pluck E1 (28) | -24.6 | -39.6 | -36.1 | 1.14 | 236 | 1% | 82% | 11.5 | -22.8 | -35.4 | 0.1 |  |
| owl pluck A1 (33) | -26.5 | -39.1 | -36.5 | 1.16 | 263 | 1% | 84% | 10.0 | -21.0 | -35.4 | 0.1 |  |
| owl mic on | -18.3 | -34.5 (-35.0) | -34.8 | 0.87 | 1331 | 7% | 47% | 16.5 | -12.4 | -27.1 | 0.1 |  |
| owl mic off | -22.7 | -40.0 | -40.8 | 0.17 | 1758 | 13% | 6% | 18.1 | -13.3 | -32.0 | 0.1 |  |
| musicBox | -31.4 | -38.1 | -39.7 | 11.38 | 1234 | 0% | 0% | 8.3 | -37.4 | -43.5 | 0.1 |  |
| cuckoo | -25.4 | -36.2 | -35.7 | 2.34 | 727 | 0% | 0% | 10.3 | -72.1 | -44.4 | 0.1 |  |
| counter bell once | -26.7 | -34.0 | -34.9 | 2.03 | 1386 | 0% | 0% | 8.3 | -40.5 | -39.3 | 0.1 |  |
| counter bell twice | -24.7 | -34.0 | -34.9 | 2.74 | 1000 | 0% | 0% | 10.2 | -42.5 | -39.3 | 0.1 |  |
| safe open | -20.0 | -32.8 (-33.2) | -34.6 | 0.43 | 2346 | 12% | 6% | 14.6 | -17.3 | -26.5 | 0.1 |  |
| safe shut | -20.0 | -33.2 (-33.6) | -35.1 | 0.61 | 2282 | 12% | 9% | 15.2 | -17.3 | -26.5 | 0.1 |  |
| dial (safe) | -34.3 | -51.0 | -54.1 | 0.24 | 3821 | 26% (41%) | 0% | 19.8 | -5.8 | -41.0 | 0.1 |  (bright) |
| piano C4 | -19.4 | -26.2 | -25.4 | 2.92 | 294 | 0% | 0% | 6.0 | -32.7 | -42.2 | 0.1 | loud |
| piano C6 | -18.1 | -29.2 | -29.6 | 1.10 | 1197 | 0% | 0% | 11.6 | -40.9 | -29.3 | 0.1 |  |
| piano C2 | -19.5 | -28.1 | -25.2 | 2.92 | 73 | 0% | 89% | 5.7 | -37.0 | -52.5 | 0.1 | loud |
| railway whistle (near) | -33.0 | -47.8 | -47.4 | 0.97 | 747 | 0% | 0% | 14.4 | -32.8 | -54.3 | 0.1 |  |
| railway bell (near) | -39.6 | -44.2 | -46.3 | 2.99 | 1979 | 3% | 0% | 6.6 | -32.4 | -48.8 | 0.1 |  |
| answers dominoes 28 | -29.9 | -45.3 | -47.6 | 2.17 | 3013 | 16% | 0% | 17.6 | -9.5 | -34.7 | 0.1 |  |
| answers stand | -40.3 | -57.2 | -60.1 | 0.93 | 3279 | 13% | 0% | 19.8 | -4.9 | -47.1 | 0.1 |  |
| answers ratchet 10 | -35.3 | -51.5 | -54.5 | 1.36 | 3615 | 13% | 0% | 19.3 | -4.9 | -41.6 | 0.1 |  |
| answers growl | -36.3 | -47.6 | -47.9 | 0.77 | 1093 | 0% | 0% | 11.7 | -36.8 | -51.4 | 0.1 |  |
| answers wagon | -30.2 | -39.8 | -39.2 | 0.76 | 690 | 1% | 14% | 9.0 | -64.9 | -39.9 | 0.1 |  |
| answers block | -22.3 | -39.9 | -41.8 | 0.18 | 3015 | 24% | 1% | 19.5 | -5.5 | -27.3 | 0.1 |  |
| answers beads 4 | -31.1 | -46.0 | -48.5 | 0.32 | 2890 | 14% | 0% | 17.4 | -5.6 | -39.4 | 0.1 |  |
| answers doll | -30.8 | -48.3 | -50.4 | 0.16 | 2918 | 25% | 2% | 19.6 | -2.6 | -36.1 | 0.1 |  |
| answers propeller | -37.6 | -53.5 | -56.7 | 1.38 | 3960 | 24% | 0% | 19.1 | 0.0 | -44.0 | 0.1 |  |
| answers shopbell 86 | -31.2 | -38.4 | -39.3 | 2.28 | 1387 | 0% | 0% | 8.1 | -40.9 | -43.9 | 0.1 |  |
| answers note 72 | -31.6 | -43.3 | -42.9 | 0.71 | 567 | 0% | 0% | 11.3 | -11.0 | -45.5 | 0.1 |  |
| answers note 96 | -31.7 | -40.3 | -42.8 | 0.75 | 2254 | 3% | 0% | 11.1 | -11.3 | -40.6 | 0.1 |  |
| answers drum 1 | -20.7 | -37.6 | -38.7 | 0.18 | 2093 | 16% | 1% | 18.0 | -11.5 | -28.3 | 0.1 |  |
| answers paper | -33.6 | -46.1 | -46.4 | 0.42 | 1284 | 5% | 7% | 12.8 | -53.7 | -44.5 | 0.1 |  |
| answers clink | -36.6 | -48.6 | -51.7 | 0.35 | 2907 | 0% | 0% | 15.1 | 0.0 | -42.9 | 0.1 |  |
| answers spring | -29.6 | -48.2 | -50.3 | 0.39 | 3274 | 26% | 0% | 20.7 | -56.9 | -32.8 | 0.1 |  |
| answers tick 2 | -34.2 | -55.3 | -57.5 | 0.60 | 3154 | 24% | 0% | 23.4 | -5.5 | -40.8 | 0.1 |  |
| westAnswers fruit 1 | -38.4 | -53.3 | -54.1 | 0.30 | 1625 | 7% | 9% | 15.6 | -45.7 | -46.8 | 0.1 |  |
| westAnswers fruit 0 | -35.0 | -55.6 | -57.9 | 0.10 | 3187 | 22% | 0% | 22.9 | -3.1 | -40.6 | 0.1 |  |
| westAnswers pumpkin 1 | -35.5 | -49.4 | -49.8 | 0.38 | 1319 | 5% | 7% | 14.3 | -53.7 | -45.8 | 0.1 |  |
| westAnswers pumpkin 0 | -23.4 | -38.4 | -39.9 | 0.34 | 2261 | 12% | 4% | 16.5 | -18.3 | -30.6 | 0.1 |  |
| westAnswers salami 1 | -33.4 | -46.3 | -46.0 | 1.59 | 993 | 3% | 14% | 12.6 | -53.7 | -46.9 | 0.1 |  |
| westAnswers salami 0 | -33.4 | -46.3 | -46.0 | 1.59 | 993 | 3% | 14% | 12.6 | -53.7 | -46.9 | 0.1 |  |
| westAnswers steady 1 | -35.5 | -49.2 | -49.4 | 0.36 | 1248 | 4% | 7% | 13.9 | -53.7 | -46.5 | 0.1 |  |
| westAnswers steady 0 | -35.5 | -49.2 | -49.4 | 0.36 | 1248 | 4% | 7% | 13.9 | -53.7 | -46.5 | 0.1 |  |
| westAnswers page 1 | -32.2 | -45.7 | -46.2 | 0.37 | 1414 | 6% | 7% | 14.0 | -53.4 | -42.3 | 0.1 |  |
| westAnswers page 0 | -31.8 | -44.2 | -44.7 | 0.39 | 1471 | 7% | 6% | 12.9 | -53.8 | -38.3 | 0.1 |  |
| westAnswers slide 1 | -35.7 | -49.7 | -50.8 | 0.34 | 1822 | 8% | 4% | 15.1 | -52.9 | -45.3 | 0.1 |  |
| westAnswers slide 0 | -35.7 | -49.7 | -50.8 | 0.34 | 1822 | 8% | 4% | 15.1 | -52.9 | -45.3 | 0.1 |  |
| westAnswers stack 1 | -31.7 | -46.4 | -46.9 | 0.33 | 1609 | 10% | 9% | 15.2 | -57.3 | -37.3 | 0.1 |  |
| westAnswers stack 0 | -31.3 | -46.0 | -46.7 | 0.41 | 1795 | 11% | 8% | 15.4 | -57.8 | -36.8 | 0.1 |  |
| westAnswers board 1 | -26.3 | -42.9 | -44.9 | 0.21 | 3207 | 25% | 0% | 18.5 | -4.5 | -30.6 | 0.1 |  |
| westAnswers board 0 | -25.7 | -42.0 | -44.0 | 0.41 | 3078 | 29% | 1% | 18.2 | -13.5 | -30.5 | 0.1 |  |
| westAnswers tape 1 | -33.4 | -54.8 | -57.7 | 0.11 | 3109 | 15% | 0% | 24.2 | -8.6 | -38.3 | 0.1 |  |
| westAnswers tape 0 | -33.4 | -54.8 | -57.7 | 0.11 | 3109 | 15% | 0% | 24.2 | -8.6 | -38.3 | 0.1 |  |
| westAnswers grille 1 | -27.9 | -45.4 | -47.6 | 0.20 | 3024 | 24% | 1% | 19.7 | -15.0 | -33.8 | 0.1 |  |
| westAnswers grille 0 | -27.9 | -45.4 | -47.6 | 0.20 | 3024 | 24% | 1% | 19.7 | -15.0 | -33.8 | 0.1 |  |
| westAnswers stool 1 | -39.2 | -57.4 | -58.9 | 0.62 | 2142 | 12% | 0% | 19.6 | -44.3 | -47.4 | 0.1 |  |
| westAnswers stool 0 | -39.2 | -57.4 | -58.9 | 0.62 | 2152 | 12% | 0% | 19.7 | -44.3 | -47.4 | 0.1 |  |
| westAnswers mat 1 | -30.4 | -39.6 | -38.5 | 0.87 | 524 | 0% | 17% | 8.2 | -64.8 | -49.7 | 0.1 |  |
| westAnswers mat 0 | -30.4 | -39.6 | -38.5 | 0.87 | 524 | 0% | 17% | 8.2 | -64.8 | -49.7 | 0.1 |  |
| westAnswers umbrella 1 | -29.5 | -42.8 | -43.7 | 0.47 | 1674 | 9% | 5% | 14.1 | -68.2 | -36.1 | 0.1 |  |
| westAnswers umbrella 0 | -29.9 | -43.0 | -44.0 | 0.44 | 1864 | 10% | 5% | 14.1 | -67.9 | -35.6 | 0.1 |  |
| westAnswers vu 1 | -24.6 | -45.2 | -47.9 | 0.21 | 3532 | 21% | 0% | 23.3 | -14.5 | -30.8 | 0.1 |  |
| westAnswers vu 0 | -24.6 | -45.4 | -48.0 | 0.10 | 3277 | 19% | 0% | 23.4 | -14.5 | -30.8 | 0.1 |  |
| westAnswers box 1 | -33.4 | -44.8 | -44.5 | 0.48 | 906 | 2% | 15% | 11.1 | -53.9 | -47.8 | 0.1 |  |
| westAnswers box 0 | -33.4 | -45.1 | -44.9 | 0.49 | 985 | 3% | 13% | 11.5 | -53.7 | -46.9 | 0.1 |  |
| westAnswers cup 1 | -34.1 | -54.8 | -57.5 | 0.12 | 3490 | 17% | 0% | 23.4 | -3.4 | -37.8 | 0.1 |  |
| westAnswers cup 0 | -33.1 | -54.3 | -57.0 | 0.06 | 3384 | 18% | 0% | 23.9 | -3.4 | -37.6 | 0.1 |  |
| **street** |
| street post | -32.2 | -44.1 (-43.7) | -44.5 | 0.64 | 1367 | 6% | 7% | 12.4 | -53.4 | -41.3 | 0.1 |  |
| street keys | -26.6 | -48.3 | -51.2 | 0.06 | 3330 | 13% (20%) | 0% | 24.6 | -5.3 | -33.4 | 0.1 |  |
| street slip | -31.4 | -48.7 | -48.5 | 0.98 | 886 | 3% | 0% | 17.1 | -41.8 | -36.4 | 0.1 |  |
| street coin | -27.6 | -45.0 (-44.0) | -47.7 | 0.33 | 3615 | 22% (42%) | 0% | 20.1 | -44.5 | -30.4 | 0.1 |  (bright) |
| street shutter | -26.3 | -40.5 | -41.8 | 0.71 | 2120 | 14% | 7% | 15.5 | -14.5 | -35.2 | 0.1 |  |
| street dial (payphone) | -33.1 | -40.7 | -39.9 | 2.40 | 396 | 0% | 0% | 6.9 | -30.1 | -58.9 | 0.1 |  |
| buzzer 0 | -35.8 | -48.0 | -46.6 | 0.69 | 185 | 0% | 0% | 10.8 | -30.5 | -50.4 | 0.1 |  |
| buzzer 3 | -36.1 | -47.7 | -46.6 | 0.69 | 239 | 0% | 0% | 10.5 | -29.4 | -50.3 | 0.1 |  |
| bicycle bell | -30.9 | -36.1 | -37.7 | 1.19 | 1634 | 0% | 0% | 6.9 | -30.0 | -42.6 | 0.1 |  |
| keypad 5 | -27.2 | -42.4 | -42.7 | 0.25 | 1053 | 0% | 0% | 15.6 | -36.6 | -44.2 | 0.1 |  |
| keypad + call tone | -27.2 | -40.0 | -39.8 | 0.79 | 727 | 0% | 0% | 12.7 | -36.6 | -44.2 | 0.1 |  |
| receipt | -38.0 | -49.6 (-47.7) | -49.2 | 0.88 | 649 | 1% | 0% | 11.2 | -24.9 | -48.7 | 0.1 |  |
| chimes (yard 45) | -35.9 | -40.7 | -41.5 | 2.33 | 1392 | 0% | 0% | 5.6 | -41.4 | -50.5 | 0.1 |  |
| lift gate open (wood) | -24.7 | -35.6 | -36.2 | 0.65 | 1619 | 11% (16%) | 7% | 11.5 | -75.1 | -34.0 | 0.1 |  |
| lift gate open (iron) | -27.4 | -38.0 | -38.0 | 0.75 | 1235 | 6% (11%) | 10% | 10.6 | -72.4 | -36.7 | 0.1 |  |
| lift gate shut (iron) | -27.4 | -37.5 | -37.3 | 0.77 | 1065 | 5% (9%) | 11% | 9.8 | -72.4 | -36.7 | 0.1 |  |
| lift shut (wood) | -18.5 | -33.0 (-33.4) | -34.8 | 0.30 | 2607 | 16% (19%) | 1% | 16.3 | -18.4 | -24.6 | 0.1 |  |
| lift shut (iron) | -16.5 | -31.2 | -33.5 | 0.24 | 3457 | 29% (38%) | 1% | 17.0 | -3.4 | -21.1 | 0.1 |  (bright) |
| lift latched | -22.6 | -38.6 | -40.9 | 0.24 | 3441 | 25% (37%) | 0% | 18.3 | -6.4 | -28.5 | 0.1 |  (bright, hard start) |
| lift contactor in | -21.5 | -36.8 (-36.3) | -39.2 | 0.24 | 3515 | 29% (48%) | 0% | 17.8 | -14.7 | -26.8 | 0.1 |  (bright) |
| lift contactor out | -21.2 | -34.9 | -36.8 | 0.35 | 2964 | 24% (34%) | 6% | 15.7 | -15.9 | -26.4 | 0.1 |  (bright) |
| lift pass | -25.5 | -41.7 (-40.4) | -43.9 | 0.24 | 3462 | 32% (50%) | 1% | 18.4 | -2.6 | -30.9 | 0.1 |  (bright, hard start) |
| lift bell | -29.7 | -37.5 | -37.2 | 2.21 | 690 | 0% | 0% | 7.4 | -37.8 | -46.8 | 0.1 |  |
| lift button | -29.8 | -47.8 (-48.2) | -49.1 | 0.17 | 1898 | 8% | 0% | 19.3 | -10.2 | -38.8 | 0.1 |  |
| lift motor ride (0 to 1 to 0) | -22.5 | -29.1 (-21.5) | -28.1 | 7.11 | 435 | 1% | 22% | 5.6 | -56.0 | -37.1 | 0.1 |  (loud) |
| wind gust (line) | -25.1 | -33.8 | -33.6 | 19.99 | 757 | 0% | 1% | 8.5 | -69.5 | -44.3 | 0.1 |  |
<!-- /table -->
