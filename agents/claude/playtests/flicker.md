# Does the picture hold still at small sizes?

Hart: "especially at a small scale when moving slightly textures often glitch".
Measured with `tools/claude/jitter.mjs` (each view drawn three to five times,
the eye moved between draws along a fixed slant, the direction of view held;
`jumped` = pixels that changed by more than 16 of 255 between two draws,
averaged). It now also logs the eye's exposure, white point, dark gain and
measured mean at every draw.

All the shader fixes below sit behind one switch, `claude.part('steady',
false | true)` (a uniform `steadied`, 1 in the game), so "off" and "on" are
the same build and world, one switch apart, in one sitting.

Views: `tools/claude/views/flicker-a.json` (the lead's start point, tea cup
table and letter slot at 8 mm, four floors at 8 mm), `flicker-b.json` (eight
more at 8 mm), `flicker-c.json` (eight at 7 cm), `flicker-d.json` (six at
34 cm, two small). Only the A file was measured: a browser turn took 30 to 60
minutes of waiting this afternoon. B, C and D are ready for the next round.

## Numbers (480 by 270, three draws, step 20 micrometres, about half a pixel at 1 cm from an 8 mm eye)

| view | where | off | on | change |
|---|---|---|---|---|
| a1-start8 | the start point, pavement, 8 mm | 1652 | 207 | -87 % |
| a2-teacup8 | table top in 50, 2nd floor, 8 mm | 2151 | 659 | -69 % |
| a3-slot47-8 | letter slot of 47, 8 mm | 1624 | 336 | -79 % |
| a5-oak44-8 | oak boards, 44 1st floor, 8 mm | 114 | 100 | -12 % |
| a6-rug8 | rug, 46 1st floor, 8 mm | 259 | (244 before the rug fix; not remeasured) | |
| a7-road8 | roadway, 8 mm | 49 | (52 before the relief fix; not remeasured) | |

At a step of one micrometre (arithmetic only, 800 by 450, five draws, before
any fix) every view was quiet (0 to 80 pixels) except the tea cup table (322)
and the rug (80): nothing here depends on single-precision position. The
trouble is a real creeping step.

## Causes, in order of size

1. **Close-up noise read one texel to a pixel** (`src/render.js`, `src/relief.js`). FIXED. The `grain` map's green channel and two of `reliefMap`'s channels are white noise. At 8 mm the `pore`/`detail`/`fine` octaves and the relief fields (`wear`, `pits`, `chip`, `coarse`, board grain) were magnified to a grid of bilinear blots, and the finest ones (`tooth` at 236 a metre, `dust` at 151) sat at one texel a pixel, where every hair of movement lands each pixel on another texel. New `steady(map, uv, r)` (r = pixel over texel): r of 3 or more is the plain reading, unchanged; under 1 it is read through the existing `cubic()`; between, it is held toward the map's own mean (its 1 by 1 mip). The finest octave (`tooth`, its tilt of the normal) lets go below 1.5 to 3.5 pixels a texel. Any card does the same: it is sampling arithmetic, not this renderer's filtering.
2. **Normals tilted by unresolved height** (`src/relief.js` `closeSurface`). FIXED. The bump is taken from `dFdx(h)`, differences over each 2 by 2 block of the screen; a height field finer than a few pixels gives a new tilt every pixel and the blocks pair differently after each sub-pixel move. Each field's share of the height now fades between 2 and 4 texels a pixel (`resolved()`). Any card.
3. **Sun glints on that relief** (`src/render.js`, the `spec` line). FIXED. A highlight of power 28 on a normal that changes within a pixel is a field of single-pixel glints that flash. Within 0.3 to 0.6 m of the eye the highlight widens by the normal's variation over a pixel (energy kept). Any card.
4. **Rug weave edges a pixel wide** (`closeSurface`, stock 6). FIXED: the crossings and grooves are widened by `fwidth(cell)`. Any card.
5. **Board fibres** (`render.js`, tiling 0.6 to 0.7: 22.75 repeats a metre across the grain) read through `steady()` too. FIXED.
6. **The eye still settling after a jump** (`darkEye`, `src/illumination.js`; exposure). NOT A FLICKER, noted: after `claude.walk` the dark gain is still moving for a second or more (road at 8 mm: 1.23, 1.28, 1.31 over three draws a quarter second apart; tea cup exposure 1.475 to 1.516). It moves one way and settles, and never pumped between two draws a micrometre apart (start 1.000 throughout, oak 1.792/1.791/1.793). It does put a faint whole-frame change in every diff picture until it settles.
7. **Left alone**: the far shadow filter turns its sample disk by `gl_FragCoord` (`shadowAt`, footprint over 5 mm), so far shadow edges re-dither as the eye moves; at 8 mm they are under the close-focus blur. The tea cup table keeps a band of moire at 4 to 10 cm where the board texture itself (the diffuse map) is seen at a grazing angle: this renderer's anisotropic filtering, probably not a real card's.

## The big picture

The four views of `day4.json` at 1.75 m, off against on: coffee 18 pixels,
flat 264, start-north 5503, start-east 2673 changed. The start views'
differences are the walker and the street trees' leaves (the clock ran
between the two runs); the steady code returns the plain reading wherever a
texel is under a third of a pixel, which is everything seen from 1.75 m but
a wall within about half a metre.
