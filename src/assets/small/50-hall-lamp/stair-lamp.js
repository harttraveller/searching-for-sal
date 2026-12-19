import { wickLight } from '../../minuscule.js';
import { vessel } from '../../miniatures.js';
import { add, box, pi, plane, pole } from '../../../render.js';
import { slide } from '../../../works.js';
import { touch } from '../../../touch.js';
import { lens } from '../../../lens.js';
import { hoop, pool, seam, slip, tag, tell } from '../../../small/kit-48-50.js';

export function stairLamp() {
  // The end wall's face is at u -4.85; the lamp faces +u.
  const wx = -4.85,
    z = -9.4,
    lx = wx + 0.045;
  // The cap it stands on, and the tin.
  pole(lx, 0.0015, z, 0.016, 0.003, 0xb8a050, 'white', 'alloy');
  pole(lx, 0.0095, z, 0.028, 0.013, 0x2a2a2c, 'white', 'alloy');
  pole(lx, 0.0165, z, 0.0285, 0.0015, 0x3a3a3e, 'white', 'alloy');
  tag('p50polish', lx, 0.0174, z, 0.03, pi / 2, -pi / 2);
  // The reflector: a crown cork opened flat and bent, bright side out.
  vessel(lx - 0.036, 0.03, z, 0.021, 0.008, 0xe0ded6, 'bowl', 'alloy', 'white', 0, 0, -pi / 2);
  box(lx - 0.029, 0.014, z, 0.012, 0.003, 0.01, 0xbda85c, 'white', 0, 0, 0, 'alloy');
  pole(lx, 0.018, z, 0.005, 0.002, 0xab8040, 'white', 'alloy');
  vessel(lx, 0.018, z, 0.0035, 0.004, 0x9f7239, 'sleeve', 'alloy');
  vessel(lx, 0.0174, z, 0.012, 0.029, 0xe6dccc, 'tin', 'glass');
  // The wick on its pin, which turns it up; and the flame.
  slide(
    lx,
    0.017,
    z,
    [0, 0.004, 0],
    {
      title: ['Turn up the wick', 'Turn down the wick'],
      sound: 'metal',
      reach: 0.6,
      time: 0.6,
      kind: 'wick',
      then: (up) =>
        up &&
        tell(
          'small-50-hall-lamp',
          'The stair lamp',
          'Turned up the wick of the short lease’s stair lamp on the second-floor landing of 50.',
        ),
    },
    () => {
      pole(lx, 0.02, z, 0.0018, 0.008, 0xe8dcc0, 'white', 'porcelain');
      wickLight(lx, 0.028, z, 0.00295, 0xffc35a);
    },
  );
  // The key for the pin, a bent pin through the tin's side.
  hoop(lx + 0.029, 0.014, z, 0.003, 0xc7c9c9, 0, 0, 'alloy');
  // The card, nailed to the wall beside it, and the light it throws.
  slip('p50lamp', wx + 0.004, 0.05, z - 0.06, 0.042, 0xeee6d2, pi / 2, 0, 0.02);
  box(wx + 0.006, 0.083, z - 0.06, 0.004, 0.002, 0.002, 0x5a5a58, 'white', 0, 0, 0, 'alloy');
  touch(
    wx + 0.004,
    0.05,
    z - 0.06,
    0.025,
    0.2,
    'Read the card',
    (audio, notify) => {
      notify(
        'STAIR LAMP · No. 50 · 2nd, trimmed & filled: Mon 19 Oct Brandt, Thu 22 Brandt, Mon 26 Reyes, Thu 29 Reyes. Wick from Hogan; oil one dram a night. R. B.',
        8000,
      );
    },
    () => lens.height < 0.1,
  );
  pool(lx + 0.04, z, 0.22);
  seam(wx + 0.1, z, 0.12, pi / 2, 0.3, 0xffb860);
}
