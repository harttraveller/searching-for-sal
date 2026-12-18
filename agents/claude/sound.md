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

PLACEHOLDER-BODY

## The table

Figures are now; `(was)` is before this round, shown where it moved.

<!-- table -->
<!-- /table -->
