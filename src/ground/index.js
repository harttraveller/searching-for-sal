// Everything new on the street's ground, built in the street stage from
// curbFinds() (sweepings.js): the prints, the pavement's stamp, the leaf
// drifts, the kerb and gutter, the tree pits, the small things and the
// places made of them.
import { section } from '../render.js';
import { printed, tag } from './print.js';
import { stamp } from './pavement.js';
import { leafDrifts } from './leaves.js';
import { kerbAndGutter, micaFlakes, mossPatches } from './kerb.js';
import { pits } from './pits.js';
import { finds, findPrints } from './finds.js';
import { openPlaces, places } from './places.js';

function prints() {
  // The contractor pressed his stamp into the wet concrete in 1987.
  printed('stamp', 'MARINO CONCRETE CORP.|WOODSIDE N.Y.|1987', 2.2, 30, 'Georgia, serif');
}
export function groundWorks() {
  prints();
  findPrints();
  stamp(tag);
  leafDrifts();
  kerbAndGutter();
  mossPatches();
  pits();
  openPlaces();
  // Everything smaller than a pixel from a standing eye in one section,
  // drawn only while the eye is below 25 cm.
  section(0, true, 'below', () => {
    micaFlakes();
    finds();
    places();
  });
}
