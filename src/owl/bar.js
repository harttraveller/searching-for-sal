import { bottle } from '../assets/household.js';
// On the bar, in the shop frame: the ice bucket with its lid, the house
// rye that pours, the board where somebody was cutting limes and went to
// answer the phone, the tabs on the spike.
import { add, shapes, ball, box, group, line, pi, pole } from '../render.js';
import * as T from 'three';
import { paper } from '../printshop.js';
import { mover, swing } from '../works.js';
import { touch } from '../touch.js';
import { brass } from '../block.js';
import { flatSlip, slip } from './sheet.js';
import './words.js';

const top = 1.15,
  silver = 0xbdc0bd;

export function bar() {
  // ---- The ice bucket, steel, double-walled, at the near end -------------
  const ix = 2.3,
    iz = -2.45;
  pole(ix, top + 0.11, iz, 0.1, 0.22, silver, 'white', 'metal');
  for (const y of [0.02, 0.2]) pole(ix, top + y, iz, 0.103, 0.012, 0x8d8f90, 'white', 'metal');
  pole(ix, top + 0.205, iz, 0.088, 0.01, 0xdfe8ec);
  for (let k = 0; k < 9; k++) {
    const a = k * 2.4,
      r = 0.03 + 0.025 * (k % 3);
    box(
      ix + r * Math.sin(a),
      top + 0.215 + 0.008 * (k % 2),
      iz + r * Math.cos(a),
      0.03,
      0.026,
      0.03,
      0xe8f2f6,
      'white',
      a,
      0.3 * k,
      0,
      'bottleglass',
    );
  }
  // Tongs down on the bar beside it.
  line(ix - 0.02, top + 0.005, iz + 0.14, ix + 0.17, top + 0.005, iz + 0.2, 0.004, silver);
  line(ix - 0.02, top + 0.005, iz + 0.15, ix + 0.17, top + 0.005, iz + 0.23, 0.004, silver);
  let lid;
  lid = swing(
    ix - 0.1,
    top + 0.225,
    iz,
    1.9,
    { axis: 'z', title: ['Lift the lid', 'Put the lid on'], sound: 'metal', time: 0.35, kind: 'lid', reach: 1.6 },
    () => {
      pole(ix, top + 0.228, iz, 0.105, 0.012, silver, 'white', 'metal');
      ball(ix, top + 0.245, iz, 0.03, 0.022, 0.03, brass, 'white', 'metal');
    },
  );
  touch(
    ix + 0.02,
    top + 0.22,
    iz,
    0.06,
    1.6,
    'Take some ice',
    (audio) => audio.owl?.('ice'),
    () => lid.state.goal === 1,
  );

  // ---- The house rye, uncorked, beside the glasses -----------------------
  const bx = 2.33,
    bz = -4.72;
  mover(
    bx,
    top + 0.15,
    bz,
    (m, s) => {
      m.makeRotationX(-2.0 * s);
      m.elements[13] = 0.1 * s;
      m.elements[14] = -0.04 * s;
    },
    {
      title: ['Pour a measure', 'Stand the bottle up'],
      sound: 'none',
      time: 0.6,
      kind: 'bottle',
      reach: 1.7,
      then: (poured, audio) => poured && audio.owl?.('pour'),
    },
    () => {
      bottle(bx, top, bz, 0.04, 0.305, 0x662f14);
      const label = paper('owlRye', 'HUDSON|RYE|90  PROOF', 0.093, 0.091, '#e8d6a8', '#4c2416', 'Georgia');
      shapes.ryeBand ??= new T.CylinderGeometry(0.0407, 0.0407, 0.091, 18, 1, true, -1.16, 2.32);
      add('ryeBand', bx, top + 0.096, bz, 1, 1, 1, 0xffffff, label, 0, -1.1, 0, 'sign');
    },
  );

  // ---- Limes half cut, the knife down on the board -----------------------
  group(2.28, top, -5.62, 0.2, () => {
    box(0, 0.01, 0, 0.28, 0.02, 0.18, 0xc9a070, 'wood');
    for (const [u, v, half] of [
      [-0.08, -0.03, false],
      [0.0, 0.04, true],
      [0.05, 0.05, true],
    ]) {
      if (half) {
        ball(u, 0.028, v, 0.05, 0.035, 0.05, 0x6f9a2a);
        pole(u, 0.046, v, 0.023, 0.002, 0xc9d97a);
      } else ball(u, 0.045, v, 0.052, 0.05, 0.052, 0x5d8a24);
    }
    for (let k = 0; k < 4; k++) box(0.09, 0.026, -0.05 + k * 0.022, 0.04, 0.012, 0.014, 0x86a83a, 'white', 0.4 * k);
    box(-0.02, 0.022, -0.06, 0.12, 0.002, 0.018, silver, 'white', -0.5, 0, 0, 'metal');
    box(-0.11, 0.024, -0.015, 0.06, 0.012, 0.018, 0x2a1c14, 'white', -0.5);
  });

  // ---- The spike with tonight's tabs, a towel over the rail --------------
  group(2.42, top, -3.75, 0, () => {
    pole(0, 0.01, 0, 0.03, 0.02, 0x2a2a2a);
    line(0, 0.02, 0, 0, 0.16, 0, 0.002, silver);
    for (let k = 0; k < 4; k++)
      slip('owlTab', 0.004 * k, 0.03 + 0.006 * k, 0.003 * k, 0.065, 0xf2ead8, 0.6 * k, -pi / 2);
  });
  flatSlip('owlMatch', 2.1, top + 0.001, -5.3, 0.036, 0x7c1c1e, 0.7);
}
