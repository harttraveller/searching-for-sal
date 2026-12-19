// 48 Hudson, the second-floor landing, in the bay behind the turn of the
// stair: the short lease's notice board for the house, at the height of
// a skirting. A cork coaster screwed to the end wall, the notices on it
// held by dressmaker's pins, a thimble lamp on the floor in front so that
// it can be read at night. The notice is the Secretary's, of the first of
// October, on the dues; the card under it is the keeper's.
import { add, ball, box, pi, pole } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { note, pool, slip, tell, thimble } from './kit-48-50.js';

note(
  'p48notice',
  'o pell sec',
  'S.L.T.A. · NOTICE · 1 Oct. 2026|Dues: four 3¢ stamps for one|bay, two for each bay more.|To the Treasurer, sorting room|under No. 50, Tue. & Sat. 7–9 a.m.|52 on the roll.|O. Pell, Sec.',
  0.74,
  21,
);
note('p48button', 'a marsh keeper', 'FOUND, 3rd landing:|one coat button, brown,|four holes. Ask A. Marsh.', 1.3, 26);

export function corkBoard() {
  // The end wall of the bay, its face at u 4.85; the board faces -u.
  const wx = 4.796,
    z = -9.45;
  box(wx + 0.022, 0.055, z, 0.044, 0.034, 0.066, 0x805a39, 'wood');
  box(wx - 0.003, 0.055, z, 0.006, 0.075, 0.1, 0xb08a5a, 'white', 0, 0, 0, 'porcelain');
  // The rear of the coaster bears two brass threaded inserts.
  for (const side of [-1, 1]) {
    add(
      'pole',
      wx,
      0.055 + side * 0.03,
      z - side * 0.04,
      0.008,
      0.001,
      0.008,
      0x835534,
      'white',
      0,
      0,
      pi / 2,
      'alloy',
    );
    box(wx + 0.00063, 0.055 + side * 0.03, z - side * 0.04, 0.00026, 0.001, 0.005, 0x372d22);
  }
  // The rim of the coaster, and the screws that hold it.
  for (const s of [-1, 1]) {
    box(wx - 0.0065, 0.055, z + s * 0.049, 0.002, 0.075, 0.003, 0x8a6a42, 'white', 0, 0, 0, 'porcelain');
    box(wx - 0.0065, 0.055 + s * 0.0365, z, 0.002, 0.003, 0.1, 0x8a6a42, 'white', 0, 0, 0, 'porcelain');
    pole(wx - 0.007, 0.055 + s * 0.03, z - s * 0.04, 0.0025, 0.002, 0x8a8a86, 'white', 'alloy');
  }
  slip('p48notice', wx - 0.008, 0.062, z - 0.012, 0.042, 0xeee6d2, -pi / 2, 0, 0.03);
  slip('p48button', wx - 0.008, 0.03, z + 0.03, 0.03, 0xf2ead8, -pi / 2, 0, -0.06);
  // Pins with coloured heads.
  for (const [y, dz, c] of [
    [0.091, -0.03, 0x2f5a8e],
    [0.091, 0.006, 0x9a2a24],
    [0.04, 0.018, 0xd8c040],
    [0.04, 0.042, 0x2f5a8e],
  ]) {
    ball(wx - 0.013, y, z + dz, 0.0035, 0.0035, 0.0035, c, 'white', 'porcelain');
    box(wx - 0.0095, y, z + dz, 0.007, 0.0008, 0.0008, 0xc7c9c9, 'white', 0, 0, 0, 'porcelain');
  }
  // The lamp below it, on a tin lid.
  pole(wx - 0.04, 0.001, z, 0.014, 0.002, 0x8a8f94, 'white', 'porcelain');
  thimble(wx - 0.04, 0.002, z, 0.9);
  pool(wx - 0.06, z, 0.11);
  touch(
    wx - 0.008,
    0.055,
    z,
    0.05,
    0.2,
    'Read the notices',
    (audio, notify) => {
      notify(
        'S.L.T.A. NOTICE, 1 Oct. 2026. Dues: four 3¢ stamps for one bay, two for each bay more, to the Treasurer in the sorting room under No. 50, Tue. & Sat. 7–9 a.m. 52 on the roll. O. Pell, Sec. — Under it: FOUND, 3rd landing, one coat button, brown, four holes. Ask A. Marsh.',
        9000,
      );
      tell(
        'small-48-hall-board',
        'The notice board',
        'Read the short lease’s notice board at the foot of the end wall on the second-floor landing of 48.',
      );
    },
    () => lens.height < 0.1,
  );
}
