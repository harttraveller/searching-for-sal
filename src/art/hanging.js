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
  // Second floor, on the long wall (upstairs.js): key is the tenant's name.
  'lou:wall0': { piece: 'lou-margaret', frame: 'walnut', mat: 0, scale: 0.62, drop: 0.3, why: 'hung high, over the window head; Lou Byrne: the schooner he rigs for at Pier 46, a pierhead portrait from Hoboken' },
  'june:wall0': { piece: 'iris-window', frame: 'black', mat: 0, why: 'June: a window lit at one in the morning, when her father’s half hour went out; Iris Mora sold her the board from the stairs' },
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
// A framed piece standing on a shelf or a sideboard and leaning on the
// wall behind it: (x, y, z) is the middle of its bottom edge.
export function lean(key, x, y, z, w = 0.34, h = 0.44) {
  const row = plan[key];
  if (!row || row.ghost) return false;
  group(x, y, z, 0, () => group(0, h / 2 - 0.01, 0.017, 0, () => frame({ nail: false, ...row }, w, h)), 1, -(row.lean ?? 0.14));
  return true;
}
