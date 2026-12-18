// The hanging plan: which piece hangs on which wall, in what frame. One row
// a wall. A wall with no row keeps whatever its room hung there before.
//
// The key names the household and the wall (see art-plan.md for the list):
//   'n:slot'  n = household 0…15 above the second floor (suites.js `homes`),
//             slot = room-1 / room1 (the two bedrooms of a shared flat or the
//             Parks'), studio-1 / studio1, bed-1 / bed1 (over the bed),
//             bedroom, hall0…2, east0…2 (the one-bedroom flats), dining0…3.
// A row:
//   piece   a name from the registry (math.js, pixel.js, …), or none for a ghost
//   frame   black · oak · walnut · gilt · metal · box · painted · clips · pinned
//   mat     width of the mount in metres (0 for none; default 0.06)
//   tilt    radians off true (the one that is never straightened)
//   light   true: a brass picture light over it (a lamp that switches)
//   ghost   true: nothing hangs; a cleaner patch and the nail are left
//   scale   of the slot (1); drop: metres lower (+ up)
//   why     who owns it and why, in a few words (read by people, not code)
import './math.js';
import './sky.js';
import './pixel.js';
import './poster-travel.js';
import './poster-stage.js';
import './poster-notices.js';
import './plain-things.js';
import { frame, ghost } from './frames.js';
import { group } from '../render.js';

export const plan = {
  // 44, third floor: Clara surveys, Theo records the river.
  '0:room-1': { piece: 'hilbert', frame: 'walnut', mat: 0.07, light: true, why: 'Clara is an architect; an atlas plate of a city that is one line' },
  '0:room1': { piece: 'flowfield', frame: 'oak', mat: 0.05, tilt: 0.035, why: 'Theo records the tide; slack water, bought at a print fair, never straightened' },
  '0:bed-1': { piece: 'island', frame: 'black', mat: 0.05, why: 'Clara again: contour lines are her trade' },
  // 44, fourth floor: Zoe plays the cello.
  '1:studio-1': { piece: 'harmonograph', frame: 'black', mat: 0.08, why: 'Zoe: a pendulum drawing of a fifth, three to two' },
  '1:bed-1': { piece: 'gameboy', frame: 'black', mat: 0.06, why: 'Zoe: four greens, from the handheld she grew up with' },
  // 45, third floor: the Park children's room.
  '2:bed1': { piece: 'sprites', frame: 'pinned', why: 'Lou and Robin: a sprite sheet stuck up with tape' },
  // 46, third floor: Jules on nights, Imani.
  '4:studio-1': { piece: 'onebit', frame: 'black', mat: 0.07, why: 'Jules: a one-bit portrait from a friend, Mac-paint dither' },
  '4:bed1': { piece: 'tenprint', frame: 'metal', mat: 0.05, why: 'Imani: the one-line maze, framed as a joke about her job' },
  // 46, fourth floor: Fern grows things.
  '5:bed1': { piece: 'sunflower', frame: 'oak', mat: 0.07, why: 'Fern: seeds on the golden angle; she counts spirals' },
  // 47, third floor: Otis builds the schooner, Bea makes flags.
  '6:room-1': { piece: 'lorenz', frame: 'gilt', mat: 0.08, why: 'Otis: a sailor’s weather, the butterfly in a junk-shop gilt frame' },
  '6:room1': { piece: 'moire', frame: 'black', mat: 0.06, why: 'Bea: two patterns laid over each other, like flags in a wind' },
  // 47, fourth floor: Vera worked the ferry for thirty-two years.
  '7:bed1': { piece: 'tide', frame: 'clips', why: 'Vera keeps her own tide graph for the week, on graph paper' },
  // 48, third floor: Ari and Luis.
  '8:bedroom': { piece: 'mandelbrot', frame: 'gilt', mat: 0.09, light: true, why: 'Luis bought it at the benefit auction and paid too much' },
  '8:hall0': { piece: 'reaction', frame: 'oak', mat: 0.06, why: 'Ari: a coral of numbers, over the hall table' },
  '8:hall1': { piece: 'isoblock', frame: 'metal', mat: 0.06, why: 'Ari: this corner of the block in sixty-four pixels, a present from a nephew who makes games' },
  '8:hall2': { ghost: true, wall: 0xeedac0, why: 'the third print went to Luis’s mother; the patch is still there' },
  // 48, fourth floor: Celeste dresses the benefit.
  '9:bed-1': { piece: 'voronoi', frame: 'painted', mat: 0.05, why: 'Celeste: glass colours she uses for costume' },
  // 49, third floor: Kay sets type.
  '10:room-1': { piece: 'truchet', frame: 'oak', mat: 0.07, why: 'Kay: a coin-toss lino block, printed on her own press' },
  // 50, third floor: Gia and Gita play chess.
  '12:bedroom': { piece: 'sphere', frame: 'black', mat: 0.09, why: 'Gita: a plotter study, all line and no tone' },
  // 51, third floor: Dario lights the stage.
  '14:room1': { piece: 'moire', frame: 'metal', mat: 0.05, why: 'Dario: interference, the same edition as Bea’s; they met at the fair' },
  '12:sideboard-3': { piece: 'harmonograph', frame: 'oak', mat: 0.04, nail: false, why: 'Gia: the same edition as Zoe’s, never hung, leaning on the sideboard' },
  // 51, fourth floor: Asha watches the sky.
  // ---- Posters and plain things, outside the sixteen flats above the
  // second floor. Keys name a place, not a household:
  //   cafe:wall0…2 over the banquette at 48 (1.02 × 1.315), cafe:label0
  //   luca:back (1.37 × 1.774), owl:back0…2 (where the three photographs
  //   hung, 0.994 wide), sideb:board0…1 (pinned on the notice wall)
  //   ruth/iris/mina/june/ed:desk0…1 over the second-floor desk (0.342 × 0.402)
  //   lou/mina/june:side0…1 on the side wall of 45, 48, 49 second floor (0.754 × 0.974)
  //   hallNN:j on the stair wall of NN Hudson, j = 0 lobby, 1…3 floors 2…4 (0.62 × 0.85)
  // The café shows Iris Mora's plain things this autumn, with a label.
  'cafe:wall0': { piece: 'plain-radiator', frame: 'black', mat: 0.1, why: 'Iris Mora, Plain things, at Village Coffee: the one with the label' },
  'cafe:label0': { piece: 'plain-label', frame: 'pinned', glass: false, nail: false, why: 'the price, too high' },
  'cafe:wall1': { piece: 'plain-lemon', frame: 'black', mat: 0.1, why: 'Iris Mora: the lemon' },
  'cafe:wall2': { piece: 'plain-shoe', frame: 'black', mat: 0.1, why: 'Iris Mora: one brown shoe' },
  // Luca and Mara came from Bari by this line.
  'luca:back': { piece: 'poster-adriatica', frame: 'gilt', mat: 0, why: 'Luca: the line that brought him, New York to Bari, 1955' },
  // The Night Owl's own bills, framed by Vic over sixty years.
  'owl:back0': { piece: 'poster-owl1951', frame: 'black', mat: 0.03, why: 'the Owl in 1951, wood type' },
  'owl:back1': { piece: 'poster-owl1967', frame: 'black', mat: 0.03, tilt: -0.02, why: 'the Owl in 1967' },
  'owl:back2': { piece: 'poster-owl1994', frame: 'black', mat: 0.03, why: 'the Owl in 1994, a Thursday residency before June' },
  // Side B: whatever the customers bring in goes on the wall.
  'sideb:board0': { piece: 'poster-owl1979', frame: 'pinned', tilt: 0.05, why: 'Theo: the punk Mondays at the Owl, a copy someone kept' },
  'sideb:board1': { piece: 'poster-bankstreet', frame: 'pinned', tilt: -0.03, why: 'Theo: a one-sheet from the Bijou’s skip' },
  'sideb:window': { piece: 'poster-owl2026', frame: 'pinned', why: 'Theo: the trio’s October bill, in the window facing the street' },
  // Second floor: Ruth's film bills, Mina's and Iris's plain things, June's
  // gig bills, Ed's railway.
  'ruth:desk0': { piece: 'poster-northpier', frame: 'black', mat: 0.015, why: 'Ruth: North Pier, whose reel two is in her cans' },
  'ruth:desk1': { piece: 'poster-sixflights', frame: 'black', mat: 0.015, why: 'Ruth: a 1946 one-sheet she saved from the Bijou cellar' },
  'iris:desk0': { piece: 'plain-mop', frame: 'pinned', tilt: 0.02, why: 'Iris: Mop, two colours down, pinned up to look at' },
  'mina:desk0': { piece: 'plain-teaspoon', frame: 'oak', mat: 0.03, why: 'Mina collects Iris’s plain things: the teaspoon' },
  'mina:side1': { piece: 'plain-milk', frame: 'black', mat: 0.1, why: 'Mina: Milk, beside her Green coat' },
  'june:side0': { piece: 'poster-owl2026', frame: 'clips', why: 'June: this month’s Thursdays, one of the sixty' },
  'june:side1': { piece: 'poster-owl1951', frame: 'oak', mat: 0.04, why: 'June: the Owl when it had dancing; Vic gave her a copy' },
  'ed:desk0': { piece: 'poster-catskills', frame: 'metal', mat: 0.02, why: 'Ed: the line he dispatches, as it sold itself in 1937' },
  // The stair halls.
  'hall44:0': { piece: 'poster-letting', frame: 'walnut', mat: 0.04, why: 'Carmody’s letting bill of 1931, framed in the lobby of the house Carmody built' },
  'hall44:1': { piece: 'poster-lamplighter', frame: 'black', mat: 0.03, why: 'Ruth’s landing: one that would not fit in her flat' },
  'hall45:0': { piece: 'poster-saturn', frame: 'pinned', why: 'over the toy shop: a planetarium-shop bill' },
  'hall45:1': { piece: 'poster-kerry', frame: 'oak', mat: 0.04, why: 'Lou Byrne’s landing: his mother’s coast' },
  'hall46:0': { piece: 'poster-rally1974', frame: 'black', mat: 0.04, why: 'the rally of 1974 was held on this stoop' },
  'hall46:1': { piece: 'plain-chair', frame: 'black', mat: 0.1, why: 'Iris’s landing: Folding chair, hung by the artist' },
  'hall46:2': { piece: 'plain-bag', frame: 'black', mat: 0.1, why: 'Iris’s house: Paper bag' },
  'hall46:3': { piece: 'plain-key', frame: 'black', mat: 0.1, tilt: 0.015, why: 'Iris’s house: Door key' },
  'hall47:0': { piece: 'poster-lostcat', frame: 'black', mat: 0.05, why: 'the cat came home in 1989; somebody framed the bill' },
  'hall47:3': { piece: 'poster-merrow', frame: 'oak', mat: 0.04, why: 'Vera’s landing: a harbor steamer to an island nobody found' },
  'hall48:0': { piece: 'poster-plainthings', frame: 'pinned', why: 'the café’s show, posted next door' },
  'hall48:1': { piece: 'poster-threeprint', frame: 'metal', mat: 0.03, why: 'the print-room show of the three printmakers upstairs' },
  'hall48:2': { piece: 'poster-ponce', frame: 'black', mat: 0.03, why: 'a 1958 airline bill' },
  'hall49:0': { piece: 'poster-blockparty', frame: 'pinned', why: 'the block party of 1986, music on this stoop' },
  'hall49:2': { piece: 'poster-tidetable', frame: 'black', mat: 0.02, why: 'a 1996 one-sheet' },
  'hall50:0': { piece: 'poster-pellgomez', frame: 'metal', mat: 0.03, why: 'Pell Gomez’s show, kept by Gita' },
  'hall50:1': { piece: 'poster-eclipse', frame: 'walnut', mat: 0.05, why: 'Artie’s landing: the 1925 eclipse bill' },
  'hall50:3': { piece: 'poster-mars', frame: 'pinned', why: 'Dee’s landing: the roof-top Mars night of 1956' },
  'hall51:1': { piece: 'poster-transit', frame: 'metal', mat: 0.03, why: 'Ed’s landing: a system the city never built' },
  'hall51:2': { piece: 'poster-palisade', frame: 'oak', mat: 0.04, why: 'a 1934 steamer bill' },
  'hall51:3': { piece: 'poster-opennight', frame: 'black', mat: 0.04, why: 'Asha’s landing: an open night at the observatory' },
  'hall49:1': { piece: 'poster-bynight', frame: 'black', mat: 0.03, why: 'June’s landing: New York by night, 1939' },
  '15:bed1': { piece: 'stars', frame: 'black', mat: 0.05, light: true, why: 'Asha: tonight’s sky, drawn for the roof of 51' },
};

// Called from inside a room's picture group. True when the plan hung it.
export function hang(key, w, h) {
  const row = plan[key];
  if (!row) return false;
  if (row.ghost) return ghost(row, w, h);
  return frame(row, w, h);
}
// True when the plan has a row for this wall (a builder then skips painting
// whatever it used to hang there).
export const planned = (key) => !!plan[key];
// Hang `key` on a wall in another builder's frame: (x, y, z) is the middle
// of the picture on the wall's face, yaw turns it to face into the room.
export function hangOn(key, x, y, z, yaw, w, h) {
  if (!plan[key]) return false;
  let done = false;
  group(x, y, z + 0, yaw, () => (done = hang(key, w, h)));
  return done;
}
// A framed piece standing on a shelf or a sideboard and leaning on the
// wall behind it: (x, y, z) is the middle of its bottom edge.
export function lean(key, x, y, z, w = 0.34, h = 0.44) {
  const row = plan[key];
  if (!row || row.ghost) return false;
  group(x, y, z, 0, () => group(0, h / 2 - 0.01, 0.017, 0, () => frame({ nail: false, ...row }, w, h)), 1, -(row.lean ?? 0.14));
  return true;
}
