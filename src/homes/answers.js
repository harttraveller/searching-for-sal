// What a hand tries in a flat and finds answering. A book on a shelf comes
// out a hand's length, and if it is one of the old ones the household
// keeps, it falls open at its first page; the top book of a pile comes up
// into the hand. One builder each, called from the shared builders that
// make books in every flat (interiors.js, suites.js), so every shelf in
// the block answers the same way.
import { mover, slide } from '../works.js';
import { point } from '../render.js';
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
