import { vessel } from '../assets/miniatures.js';
// 47, the stair hall: the short lease's notice, at 7 cm. Kay at 49 printed
// four hundred of these on canary stock (her job 26-114), and they are up
// at the foot of the skirting in every hall on the block, held by a
// sequin pin; this one has the east side's own lamp beside it, a wick in a
// watch crystal on a nail, and the lampmen trim it as they pass. Turned
// up, it lights the notice and the boards round it.
// Built in the landing's frame at (x, z), the wall behind local -z.
import { animateParts, ball, box, capture, group, line, pole, tintPart } from '../render.js';
import { touch } from '../touch.js';
import { at2, cell, egg, ink, nail, pi, pool, rows, wallPool } from './kit-45-47.js';

cell('meeting47', 0.66, (c, w) => {
  rows(c, ['SHORT LEASE TENANTS’'], w / 2, 26, 'bold #px Georgia', 15, 1, 'center');
  rows(c, ['ASSOCIATION'], w / 2, 44, 'bold #px Georgia', 15, 1, 'center');
  c.fillRect(20, 52, w - 40, 1.5);
  rows(c, ['A MEETING OF MEMBERS'], w / 2, 74, '#px Georgia', 13, 1, 'center');
  rows(c, ['Monday, November 2, at 7 p.m.', 'in the sorting room under No. 50'], w / 2, 96, 'italic #px Georgia', 12, 1.3, 'center');
  rows(
    c,
    [
      '1. The bay at No. 46: the Secretary’s report.',
      '2. Winter working of the boiler, from Nov. 1.',
      '3. The 120–400 gr. rate at 11¢.',
      '4. Lampmen’s rota for December.',
      '5. The renewal of 2035: dues in arrears.',
    ],
    18,
    134,
    '#px Georgia',
    10.5,
    1.45,
  );
  rows(c, ['Members two years behind may attend', 'but may not vote.'], w / 2, 222, 'italic #px Georgia', 10.5, 1.3, 'center');
  rows(c, ['O. PELL, Secretary'], w / 2, 262, 'bold #px Georgia', 12, 1, 'center');
  rows(c, ['K. 49 Hudson · 26-114'], w - 12, 284, '#px Arial', 7, 1, 'right');
});

export function notice47(x, z, yaw) {
  let bright = 0;
  group(x, 0, z, yaw, () => {
    // The canary sheet, pinned through its head with a sequin and a pin.
    group(0, 0.052, 0.0024, 0, () => {
      box(0, 0, 0, 0.056, 0.085, 0.0006, 0xf2d64a);
      ink('meeting47', 0, 0, 0.0005, 0.052);
    });
    vessel(0, 0.091, 0.003, 0.0024, 0.00078, 0x9a2a6a, 'funnel', 'metal', 'white', pi / 2);
    ball(0, 0.091, 0.0045, 0.0016, 0.0016, 0.0016, 0xb5b8bc, 'white', 'alloy');
    line(0, 0.091, 0.0045, 0, 0.091, -0.004, 0.00035, 0xc8ccd0, 'pole', 'white', 'alloy');
    // The lamp on its nail beside it.
    nail([0.05, 0.072, 0.008], [0.05, 0.072, -0.004]);
    line(0.05, 0.072, 0.008, 0.05, 0.06, 0.01, 0.0003, 0x8a8a84);
    pole(0.05, 0.056, 0.01, 0.0068, 0.0025, 0x6a6a64, 'white', 'metal');
    ball(0.05, 0.058, 0.01, 0.0116, 0.006, 0.0116, 0xdde4e4, 'white', 'glass');
    const flames = capture(() => {
      ball(0.05, 0.0602, 0.01, 0.0026, 0.0036, 0.0026, 0xffc46a, 'white', 'glow');
      ball(0.05, 0.0596, 0.01, 0.0014, 0.0018, 0.0014, 0xfff0c0, 'white', 'glow');
    });
    const pools = capture(() => {
      pool(0.03, 0, 0.04, 0.2, 0.12, 0x7a4c1c);
      wallPool(0.025, 0.06, 0.0015, 0.16, 0.12, 0x5a3a16);
    });
    animateParts(
      0.05,
      0.06,
      0.01,
      () => {
        bright = Math.max(0, bright - 0.0015);
        const t = performance.now() / 1000,
          flicker = 0.06 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3);
        pools.forEach((p) => tintPart(p, 0.7 + 0.9 * bright + flicker));
        flames.forEach((p) => tintPart(p, 1 + 0.5 * bright + flicker));
      },
      () => {},
      0.8,
    );
    // A drip of tallow-dark oil on the boards under it, and the trimmings.
    ball(0.05, 0.0003, 0.012, 0.006, 0.0004, 0.005, 0x3a2a1a);
    for (let k = 0; k < 3; k++)
      box(0.062 + k * 0.004, 0.0004, 0.02 + k * 0.003, 0.0012, 0.0008, 0.004, 0x2a1a12, 'white', k);
  });
  const [lx, lz] = at2(x, z, yaw, 0.05, 0.01);
  touch(lx, 0.058, lz, 0.01, 0.25, 'Turn up the lampmen’s wick', (audio) => {
    bright = 1;
    audio.hand('switch', true);
    egg('47-hall-lamp', 'The lampmen’s lamp', 'You turned up the short lease’s lamp by its notice in the hall of 47.');
  });
  void pi;
}
