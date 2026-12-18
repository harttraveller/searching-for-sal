// What a hand tries in a flat and finds answering. A book on a shelf comes
// out a hand's length, and if it is one of the old ones the household
// keeps, it falls open at its first page; the top book of a pile comes up
// into the hand. One builder each, called from the shared builders that
// make books in every flat (interiors.js, suites.js), so every shelf in
// the block answers the same way.
import * as T from 'three';
import { mover, slide, worked } from '../works.js';
import { point, scene, tintPart } from '../render.js';
import { lamps } from '../illumination.js';
import { address, floors } from '../geography.js';
import { touch, everyTouch } from '../touch.js';
import { registerContact } from '../contact.js';

// A part that moves is no footing for a small visitor, so the book at rest
// stays a box to stand on and walk round, as it was before it could move.
function footing(x, y, z, w, h, d) {
  const o = point(0, 0, 0),
    p = point(x, y, z),
    a = point(1, 0, 0).sub(o).multiplyScalar(w),
    b = point(0, 1, 0).sub(o).multiplyScalar(h),
    c = point(0, 0, 1).sub(o).multiplyScalar(d);
  registerContact('box', 'lit', [a.x, a.y, a.z, 0, b.x, b.y, b.z, 0, c.x, c.y, c.z, 0, p.x, p.y, p.z, 1]);
}

// The first lines of the books on the block's shelves that anyone may
// print: what a reader sees when the book falls open at page one.
const firsts = {
  Dubliners: 'There was no hope for him this time: it was the third stroke.',
  'Three Lives': 'The tradesmen of Bridgepoint learned to dread the sound of “Miss Mathilda”, for with that name the good Anna always conquered.',
  'Pride & Prejudice': 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.',
  'To the Lighthouse': '“Yes, of course, if it’s fine to-morrow,” said Mrs. Ramsay. “But you’ll have to be up with the lark,” she added.',
  'The Age of Innocence': 'On a January evening of the early seventies, Christine Nilsson was singing in Faust at the Academy of Music in New York.',
  Orlando: 'He—for there could be no doubt of his sex, though the fashion of the time did something to disguise it—was in the act of slicing at the head of a Moor which swung from the rafters.',
  Walden: 'When I wrote the following pages, or rather the bulk of them, I lived alone, in the woods, a mile from any neighbor, in a house which I had built myself.',
  'Leaves of Grass': 'I celebrate myself, and sing myself, / And what I assume you shall assume,',
  Persuasion: 'Sir Walter Elliot, of Kellynch Hall, in Somersetshire, was a man who, for his own amusement, never took up any book but the Baronetage.',
  'Little Women': '“Christmas won’t be Christmas without any presents,” grumbled Jo, lying on the rug.',
  'The Beautiful and Damned': 'In 1913, when Anthony Patch was twenty-five, two years were already gone since irony, the Holy Ghost of this later day, had, theoretically at least, descended upon him.',
  'The King in Yellow': 'Along the shore the cloud waves break, / The twin suns sink behind the lake,',
  'Lyric Ballads': 'Five years have past; five summers, with the length / Of five long winters!',
  'A Room with a View': '“The Signora had no business to do it,” said Miss Bartlett, “no business at all.”',
  Middlemarch: 'Miss Brooke had that kind of beauty which seems to be thrown into relief by poor dress.',
  'The Great Gatsby': 'In my younger and more vulnerable years my father gave me some advice that I’ve been turning over in my mind ever since.',
  'Moby-Dick': 'Call me Ishmael. Some years ago—never mind how long precisely—having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little.',
  'Wuthering Heights': '1801.—I have just returned from a visit to my landlord—the solitary neighbour that I shall be troubled with.',
  'A Farewell to Arms': 'In the late summer of that year we lived in a house in a village that looked across the river and the plain to the mountains.',
  'The Invisible Man': 'The stranger came early in February, one wintry day, through a biting wind and a driving snow, the last snowfall of the year.',
  'The House of Mirth': 'Selden paused in surprise. In the afternoon rush of the Grand Central Station his eyes had been refreshed by the sight of Miss Lily Bart.',
  'The Jungle': 'It was four o’clock when the ceremony was over and the carriages began to arrive.',
  Hamlet: 'BERNARDO. Who’s there? / FRANCISCO. Nay, answer me. Stand and unfold yourself.',
};

// A book standing on a shelf, its spine to local +z, its middle at
// (x, y, z) and 'd' deep. 'build' draws it where it stands; 'body' is
// [x, y, z, w, h, d] of its main box, kept as footing.
export function shelfBook(title, x, y, z, d, build, body) {
  const words = firsts[title];
  if (body) footing(...body);
  slide(
    x,
    y,
    z,
    [0, 0, Math.min(0.12, d * 0.5)],
    {
      title: ['Draw the book out', 'Push the book back'],
      sound: 'none',
      kind: 'book',
      time: 0.3,
      reach: 1.6,
      range: 9,
      then: (out, audio, notify) => {
        audio.westAnswers?.('slide', out ? 1 : 0);
        if (out && words) notify(title + ' — ' + words, 6000);
      },
    },
    build,
  );
}

// The top book of a pile lying flat, its middle at (x, y, z) in the
// pile's frame: up into the hand, tipped open toward the eye, and down.
export function pileBook(title, x, y, z, build, body) {
  const words = firsts[title];
  if (body) footing(...body);
  mover(
    x,
    y,
    z,
    (m, s) => {
      m.makeRotationX(0.9 * s);
      m.setPosition(0, 0.16 * s, 0.04 * s);
    },
    {
      title: ['Pick up the book', 'Put it back on the pile'],
      sound: 'none',
      kind: 'book',
      time: 0.45,
      reach: 1.6,
      range: 9,
      then: (up, audio, notify) => {
        audio.westAnswers?.('stack', up ? 1 : 0);
        if (up && words) notify(title + ' — ' + words, 6000);
      },
    },
    build,
  );
}

// ---- Small lamps -------------------------------------------------------
// A glowing piece that lights no room (a desk lamp's bulb under its shade,
// a night light, a dial, a lamp by a bed set too low for the lamp table)
// still has a switch on its flex. Once the block is built, each such piece
// in a flat that no lamp owns, with those within a hand of it, is made its
// own switch: off, its glass goes dark; on, it comes back.
const m4 = new T.Matrix4(),
  v3 = new T.Vector3();
// Asked again, it answers with the places it made switches at.
let made = null;
export function smallLamps() {
  if (made) return made;
  const owned = new Set();
  for (const lamp of lamps()) for (const part of lamp.glows) owned.add(part.mesh?.id + ':' + part.i);
  const taken = everyTouch().map((o) => o.at);
  const loose = [];
  for (const mesh of scene.children) {
    if (!mesh.isInstancedMesh || !mesh.instanceColor || mesh.name.split(':').at(-3) !== 'glow') continue;
    if (mesh.name.split(':').at(-1) === '1') continue;
    for (let i = 0; i < mesh.count; i++) {
      if (owned.has(mesh.id + ':' + i)) continue;
      mesh.getMatrixAt(i, m4);
      v3.setFromMatrixPosition(m4);
      const { depth } = address(v3.x, v3.z),
        level = floors.findLastIndex((base) => base <= v3.y + 0.05);
      if (level < 1 || level > 3 || depth < 0.3 || depth > 7.9) continue;
      const h = v3.y - floors[level];
      // Below knee height it is a pilot, a dial or an oven's bulb, which
      // its own appliance works.
      if (h > 2.4 || h < 0.45) continue;
      const size = Math.max(Math.hypot(m4.elements[0], m4.elements[1], m4.elements[2]), Math.hypot(m4.elements[4], m4.elements[5], m4.elements[6]), Math.hypot(m4.elements[8], m4.elements[9], m4.elements[10]));
      if (size < 0.02 || size > 0.7) continue;
      loose.push({ at: v3.clone(), flame: mesh.name.startsWith('twig:'), part: { mesh, i, rgb: [mesh.instanceColor.getX(i), mesh.instanceColor.getY(i), mesh.instanceColor.getZ(i)] } });
    }
  }
  const groups = [];
  for (const g of loose) {
    const near = groups.find((c) => c.parts.some((p) => p.at.distanceTo(g.at) < 0.3));
    if (near) near.parts.push(g);
    else groups.push({ parts: [g] });
  }
  made = [];
  for (const c of groups) {
    const mid = c.parts.reduce((s, p) => s.add(p.at), new T.Vector3()).multiplyScalar(1 / c.parts.length);
    if (taken.some((at) => at.distanceTo(mid) < 0.25)) continue;
        let on = true;
    const flame = c.parts.every((p) => p.flame);
    made.push(mid.toArray().map((v) => +v.toFixed(2)));
    const title = flame ? ['Light the candle', 'Put the candle out'] : ['Switch on', 'Switch off'];
    touch(mid.x, mid.y, mid.z, 0.14, 1.6, () => title[+on], (audio) => {
      on = !on;
      // A wick put out keeps no glow at all; a bulb's glass stays faintly lit.
      for (const p of c.parts) tintPart(p.part, on ? 1 : flame ? 0.02 : 0.11);
      if (flame) audio.fixture?.(on ? 'strike' : 'none');
      else audio.hand('switch', on);
      worked.listen('lamp', { small: true, at: mid });
    }).arm = true;
  }
  return made;
}
