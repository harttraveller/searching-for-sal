// 51 Hudson, fourth floor, Asha Rao's: on the boards under the ribbed
// skylight, the lampmen of the east side keep their moon table. The
// short lease trim the street lanterns, and on the nights of a full moon
// they turn the wicks down by half, as the city's lamplighters did by
// the moonlight schedule; so they need the moon, and this is the one
// glass on the block they can see it through lying down. Their sight is
// a watch crystal in a ring of brass wire on a cotton reel, tipped up at
// the glass; the table is pinned to a matchbox beside it.
import { add, ball, box, group, pi, plane, pole } from '../render.js';
import { scope } from '../peephole.js';
import { lens } from '../lens.js';
import { found, hoop, lamp, note, pool, slip, worn } from './kit-49-51.js';

note(
  'p51moon',
  'liu lampman',
  'MOON, for the lamps · east|Full  Mon 26 Oct  half wick|L.Q.  Sun 1 Nov|New  Mon 9 Nov  full wick|F.Q.  Tue 17 Nov|Full  Tue 24 Nov  half wick|seen through Miss Rao’s glass|Liu',
  0.74,
  21,
);
// Under the skylight's opening (u -3.29 to -0.94, z -2.18 to -4.10), at
// its street-side end, out of the way of the armchair.
export const sightAt = [-2.72, -2.42];

export function moonSight() {
  const [x, z] = sightAt;
  // The reel, on its side, and the crystal on a wire stalk above it,
  // tipped toward the middle of the skylight.
  group(x, 0, z, 0.3, () => {
    add('pole', 0, 0.014, 0, 0.022, 0.024, 0.022, 0xc8a878, 'white', 0, 0, pi / 2, 'porcelain');
    for (const s of [-1, 1]) add('pole', s * 0.012, 0.014, 0, 0.028, 0.003, 0.028, 0xb08858, 'white', 0, 0, pi / 2, 'porcelain');
    // Thread still on it, white.
    add('pole', 0, 0.014, 0, 0.0232, 0.018, 0.0232, 0xeee8da, 'white', 0, 0, pi / 2, 'petal');
    pole(0, 0.032, 0, 0.0008, 0.022, 0xb89440, 'white', 'alloy');
    group(0, 0.046, 0, 0, () => {
      hoop(0, 0, 0, 0.012, 0xc9a548, -0.45, 0, 'alloy');
      ball(0, 0, 0, 0.023, 0.023, 0.003, 0xeef3f6, 'white', 'glass');
    }, 1, -1.0);
  });
  // The matchbox with the table pinned to its striking side.
  group(x + 0.07, 0, z + 0.02, -0.4, () => {
    box(0, 0.007, 0, 0.053, 0.014, 0.036, 0xd9cfae, 'white', 0, 0, 0, 'petal');
    slip('p51moon', 0, 0.0145, 0.004, 0.034, 0xefe8d6, 0, -pi / 2);
  });
  lamp(x - 0.06, 0, z + 0.03, 0.9);
  pool(x - 0.05, z + 0.02, 0.11);
  // Where they come in: along the window seat's plinth from the west wall.
  worn(-4.7, -1.2, x - 0.06, z + 0.05);
  scope(x, 0.05, z, {
    title: ['Look through the sight', 'Look away'],
    kind: 'lens',
    at: [x, 0.05, z],
    toward: [-2.05, 3.1, -3.2],
    fov: 26,
    swing: 0.12,
    box: [0.03, 0.03, 0.02],
    reach: 0.35,
    id: 'moon-sight',
    ready: () => lens.height < 0.1,
  });
  found(x, 0, z, 0.2, 0.071, 'small-51-4-moon', 'The moon table', 'Found the lampmen’s moon table under Asha Rao’s skylight and looked up through their watch-crystal sight.');
}
