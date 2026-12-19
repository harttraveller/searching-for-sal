import { stain } from '../assets/miniatures.js';
// 44 Hudson, 4th floor (Zoe's studio): where the cello stands, 8 mm.
// Zoe teaches cello (her December juries are Haydn D, Elgar,
// Saint-Saëns 1). Where she sits to play, the endpin has bitten the same
// board a hundred times: a cluster of pits a few millimetres across. The
// rosin that falls from the strings lies round them as an amber dust with
// glassy chips in it, and one bow hair that broke lies across the lot. At
// 8 mm the pits are craters, the chips are boulders of resin with the
// light in them, and the horsehair is a fallen trunk.
// Suite frame of floor 4. Zoe's studio is the left half (x < 0).
import { add, group, line, pi } from '../render.js';
import { found, seeded } from './kit-44-46.js';

export function rosin44() {
  const x = -2.05,
    z = -1.95;
  const r = seeded(4402);
  // The pits: a raw ring of crushed grain round a dark cone.
  for (let k = 0; k < 6; k++) {
    const px = x + 0.012 * Math.cos(k * 2.4) * Math.sqrt(k),
      pz = z + 0.012 * Math.sin(k * 2.4) * Math.sqrt(k),
      s = 0.0045 + 0.0018 * r();
    stain(px, 0.0001, pz, s * 0.72, s * 0.64, 0x98623c, r() * 3, 'petal', 0.00008);
    stain(px, 0.00019, pz, s * 0.51, s * 0.44, 0x4a2d16, r() * 3, 'petal', 0.00006);
    stain(px, 0.00026, pz, s * 0.35, s * 0.3, 0x281708, 0, 'petal', 0.00004);
  }
  // Rosin: dust round about, and chips of the cake, glassy amber.
  for (let k = 0; k < 70; k++) {
    const a = r() * 2 * pi,
      d = 0.05 * Math.sqrt(r());
    add(
      'pebble',
      x + d * Math.cos(a),
      0.0002,
      z + d * Math.sin(a),
      0.0005 + 0.0006 * r(),
      0.0002,
      0.0005 + 0.0006 * r(),
      0xd8b070,
      'white',
      0,
      a,
      0,
      'petal',
    );
  }
  for (let k = 0; k < 9; k++) {
    const a = r() * 2 * pi,
      d = 0.035 * Math.sqrt(r()),
      s = 0.0012 + 0.0022 * r();
    add(
      'pebble',
      x + d * Math.cos(a),
      s * 0.25,
      z + d * Math.sin(a),
      s,
      s * 0.55,
      s * 0.8,
      0xb8661a,
      'white',
      r(),
      a,
      r(),
      'bottleglass',
    );
  }
  // The bow hair, 0.15 mm thick, in a long bend across the pits.
  group(x, 0.0001, z, 0.5, () => {
    let px = -0.09,
      pz = 0.01;
    for (let k = 0; k < 14; k++) {
      const nx = px + 0.014,
        nz = 0.01 + 0.03 * Math.sin((k + 1) * 0.22) - 0.004 * k;
      line(px, 0.00008, pz, nx, 0.00008, nz, 0.000075, 0xf0ead8, 'pole', 'white', 'petal');
      px = nx;
      pz = nz;
    }
  });
  found(
    '44-4-rosin',
    'Endpin',
    'Stood in the pits Zoe’s cello has worn in her floor, among the rosin.',
    x,
    0,
    z,
    0.04,
    0.009,
  );
}
