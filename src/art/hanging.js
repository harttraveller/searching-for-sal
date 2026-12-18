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
//   bare    true: nothing hangs and nothing ever did (the wall stays empty)
//   egg     { at: [u, v], r, title, id, name, line }: a detail on the sheet
//           (u, v from its top left, 0…1) that answers when looked at close
//   scale   of the slot (1); drop: metres lower (+ up)
//   why     who owns it and why, in a few words (read by people, not code)
import './math.js';
import './sky.js';
import './pixel.js';
import './poster-travel.js';
import './poster-stage.js';
import './poster-notices.js';
import './plain-things.js';
import './painted-all.js';
import { frame, ghost } from './frames.js';
import { group } from '../render.js';
import { touch } from '../touch.js';
import { worked } from '../works.js';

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
  '4:bed1': { piece: 'tenprint', frame: 'metal', mat: 0.05, why: 'Imani: the one-line maze, framed as a joke about her job' },
  // 47, fourth floor: Vera worked the ferry for thirty-two years.
  '7:bed1': { piece: 'tide', frame: 'clips', why: 'Vera keeps her own tide graph for the week, on graph paper' },
  // 48, third floor: Ari and Luis.
  '8:bedroom': { piece: 'mandelbrot', frame: 'gilt', mat: 0.09, light: true, why: 'Luis bought it at the benefit auction and paid too much' },
  '8:hall1': { piece: 'isoblock', frame: 'metal', mat: 0.06, why: 'Ari: this corner of the block in sixty-four pixels, a present from a nephew who makes games' },
  '8:hall2': { ghost: true, wall: 0xeedac0, why: 'the third print went to Luis’s mother; the patch is still there' },
  // 48, fourth floor: Celeste dresses the benefit.
  '9:bed-1': { piece: 'voronoi', frame: 'painted', mat: 0.05, why: 'Celeste: glass colours she uses for costume' },
  // 49, third floor: Kay sets type.
  '10:room-1': { piece: 'truchet', frame: 'oak', mat: 0.07, why: 'Kay: a coin-toss lino block, printed on her own press' },
  // 50, third floor: Gia and Gita play chess.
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

  // The painted, drawn and photographed pieces (painter.js, painted-*.js).
  // 44/3: Theo's study wall is his own photograph.
  '0:bed1': { bare: true, why: 'Theo’s own silver print of a striper already hangs here (homes/river.js); the screenprint went' },
  // 44/4: Ken printed Evelyn Glass's name, set for her cards, the week she died.
  '1:studio1': { piece: 'ken-stick', frame: 'black', mat: 0.08, egg: { at: [0.55, 0.47], r: 0.03, title: 'Read the type', id: 'ken-stick', name: 'Set by hand', line: 'You read Evelyn Glass’s name backward in the type in Ken’s composing stick.' }, why: 'Ken: printed on Monday for Saturday’s funeral; it was meant for the cover of his book' },
  // 45/3: the Parks. Sun's old street, and the twins' school pictures.
  '2:room-1': { piece: 'sun-street', frame: 'metal', mat: 0.06, why: 'Sun and Joe: Forty-sixth Street, from the drawer of the old block, enlarged' },
  '2:room1': { piece: 'robin-house', frame: 'pinned', scale: 0.55, why: 'the twins’ room: Robin in first grade, the house with two red roofs, taped up since' },
  '2:bed-1': { piece: 'lou-ftrain', frame: 'pinned', scale: 0.8, tilt: -0.03, why: 'Sun and Joe: Lou’s F train, this term, stuck over their bed' },
  // 45/4: Mrs Park's village and market, by her husband's elder brother.
  '3:bedroom': { piece: 'park-village', frame: 'walnut', mat: 0.07, why: 'Mrs Park: the village outside Daegu, gouache by her brother-in-law, given the year she left' },
  '3:east1': { piece: 'park-market', frame: 'walnut', mat: 0.06, why: 'Mrs Park: the silk stalls at Seomun Market where lot 53 came from' },
  // 46/3: Jules sleeps by day behind green felt; nothing on her walls.
  '4:studio-1': { bare: true, why: 'Jules: nights on 6 North; the room is for sleep and her father plugged every window; nothing hung' },
  '4:bed-1': { bare: true, why: 'Jules: as above' },
  '4:studio1': { piece: 'imani-abstract', frame: 'painted', mat: 0, why: 'Imani: ten Tuesdays at the Y, palette knife, cake colours' },
  // 46/4: Fern's own plate.
  '5:bed1': { piece: 'fern-plantain', frame: 'oak', mat: 0.08, egg: { at: [0.815, 0.88], r: 0.025, title: 'Look at the corner', id: 'fern-corner', name: 'Also seen this way', line: 'You found the little picture in the corner of Fern’s plantain plate.' }, why: 'Fern: the plantain plate, the one she could show her old drawing teacher' },
  // 47/3: Otis and Bea. The seascape from a church sale, an older picture under it.
  '6:room-1': { piece: 'otis-seascape', frame: 'gilt', mat: 0, egg: { at: [0.905, 0.93], r: 0.03, title: 'Look under the flake', id: 'otis-flake', name: 'Painted over', line: 'You found an older signature under a flake of paint in the seascape at 47.' }, why: 'Otis: a church-sale seascape in the junk-shop gilt frame; R. Tully painted it over somebody else’s harbour' },
  '6:bed-1': { piece: 'otis-boat', frame: 'oak', mat: 0, why: 'Otis: his father’s boat, painted from his sister’s snapshot before Dolly found it' },
  '6:room1': { piece: 'bea-fish', frame: 'pinned', scale: 0.5, why: 'Bea: the tank she sent over by flag, drawn again for art class' },
  // 48/3: the aunts' wedding present, in the hall where it has to hang.
  '8:hall0': { piece: 'aunts-portrait', frame: 'gilt', mat: 0, why: 'Ari and Luis: the aunts had them painted from the City Hall photograph; neither likes it' },
  // 49/4: Hal moved in with a mattress and two stools; the walls are the racecourse's rails.
  '11:bed-1': { bare: true, why: 'Hal: everything pushed to the walls for the pencil races; nothing hung since Ellie left' },
  // 50/3: the chess players; the three over the sofa hung across the windows.
  '12:bedroom': { piece: 'square-chess', frame: 'painted', mat: 0, why: 'Gia and Gita: Washington Square in October, forty dollars from the weekend painter' },
  '12:hall0': { piece: 'dee-manny', frame: 'black', mat: 0.08, why: 'Gia: Dee’s print of Manny Ortiz by the river, with her own elbow in it' },
  '12:east0': { bare: true, why: 'across the window: taken down' },
  '12:east1': { bare: true, why: 'across the window: taken down' },
  '12:east2': { bare: true, why: 'across the window: taken down' },
  // 50/4: Dee's father, from the first frames of a roll.
  '13:bed-1': { piece: 'dee-pop', frame: 'black', mat: 0.09, egg: { at: [0.62, 0.975], r: 0.03, title: 'Read the edge of the film', id: 'dee-pop', name: 'Before the numbers start', line: 'You read the frame number on the edge of the film in Dee’s print of her father.' }, why: 'Dee: Pop on the first frame of a roll, half a picture before the numbers start' },
  // 51/3: Nina's mother and Vi; Dario's first show.
  '14:room-1': { piece: 'nina-peas', frame: 'metal', mat: 0.07, why: 'Nina: eleven seconds of her mother carrying peas, one frame enlarged from the copy' },
  '14:room1': { piece: 'dario-stage', frame: 'oak', mat: 0, why: 'Dario: oil on board from the back of the house the night he lit his first show' },
  // Second floor, on the side wall (upstairs.js, hangOn ':side').
  'lou:side0': { piece: 'lou-margaret', frame: 'walnut', mat: 0, scale: 0.62, drop: 0.3, why: 'hung high, over the window head; Lou Byrne: the schooner he rigs for at Pier 46, a pierhead portrait from Hoboken' },
  // ---- The last pass (second-*.js): what each household would own.
  // 51/2: in the frame where the stock Grand Central photograph hung.
  'ed:wall0': { piece: 'second-ed-window', frame: 'oak', mat: 0, egg: { at: [0.69, 0.985], r: 0.035, title: 'Read under the signature', id: 'ed-window', name: 'Who leaves the zero up', line: 'You read the dedication scratched into the paint under the signature on Pop’s window at 51.' }, why: 'Ed: the painter who rode up Broadway with Sal painted Pop’s window, the calendars at 2 and 3, and brought it down in the spring' },
  // Generic screenprints taken down; in their place an impression from Iris
  // Mora's Plain things, bought at the café show this autumn.
  'sol:desk0': { piece: 'plain-key', frame: 'black', mat: 0.03, why: 'Sol: Door key, from the café show; he cuts the shop’s keys himself and liked the bit' },
  'sol:desk1': { bare: true, why: 'Sol: the second print came down; the gear train needs the light' },
  'ed:desk1': { bare: true, why: 'Ed: the scorecard went over the bed; nothing here but the Catskills bill' },
  '3:bed-1': { piece: 'plain-teaspoon', frame: 'oak', mat: 0.06, why: 'Mrs Park: Teaspoon, bought at the café for the sixth cup that went missing' },
  '8:bed-1': { piece: 'plain-bag', frame: 'black', mat: 0.07, why: 'Ari and Luis: Paper bag, the aunts’ Wednesday hero comes in one' },
  '6:bed1': { piece: 'plain-chair', frame: 'black', mat: 0.07, why: 'Bea: Folding chair, from the café show; the aunts at 48 bring their own' },
  // 50/2: the second print of the stock Grand Central photograph.
  'artie:wall0': { piece: 'second-artie-list', frame: 'black', mat: 0.04, egg: { at: [0.8, 0.85], r: 0.035, title: 'Read the last line', id: 'artie-list', name: 'Sixteenth time', line: 'You read Artie’s pencil beside the last house on the list of refusals at 50.' }, why: 'Artie: every house that turned the book down, typed on the Royal; Vic started it after the same editor got it twice' },
  'artie:desk0': { bare: true, why: 'Artie: the screenprint came down; Vic’s card went over the bed' },
  'artie:desk1': { bare: true, why: 'Artie: as above' },
  '11:bed1': { piece: 'plain-shoe', frame: 'black', mat: 0.07, why: 'Mel: One brown shoe, from the café show; the paper ran the review' },
  // 50/3: the chess players' own paper in place of two screenprints.
  '12:bed-1': { piece: 'second-chess-problem', frame: 'black', mat: 0.05, why: 'Gia and Gita: the puzzle they spent three evenings on, the pawn that must not be a queen' },
  '12:hall2': { piece: 'second-chess-score', frame: 'oak', mat: 0.06, why: 'Gia: the scoresheet of the game Manny Ortiz won on West Street, rain on it' },
  'lou:desk0': { bare: true, why: 'Lou Byrne: the screenprint came down; his mother’s lines went over the bed' },
  'mina:side0': { piece: 'iris-window', frame: 'black', mat: 0, why: 'Mina collects Iris: the oil she painted for a paperback cover in 1998, beside Milk and the Green coat' },
};

// Called from inside a room's picture group. True when the plan hung it.
export function hang(key, w, h) {
  const row = plan[key];
  if (!row) return false;
  if (row.bare) return true;
  if (row.ghost) return ghost(row, w, h);
  const sheet = frame(row, w, h);
  if (sheet && row.egg) answer(row, sheet);
  return !!sheet;
}
// A detail on a picture that rewards standing close and looking at it.
function answer(row, { W, H }) {
  const { at: [u, v], r = 0.02, title, id, name, line } = row.egg;
  touch((u - 0.5) * W, (0.5 - v) * H + (row.drop ?? 0), 0.012, r, 0.55, title, () => worked.listen?.('egg', { id, name, line }));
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
