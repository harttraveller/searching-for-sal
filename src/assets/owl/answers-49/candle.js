import { loft } from '../../profiles.js';
import { add, ball, pole, capture, tintPart } from '../../../render.js';
import { turning } from '../../../doorways.js';
import { appear } from '../../../homes/handy.js';
import { touch } from '../../../touch.js';

// A table's candle in its red glass: pinched out, and lit again from the
// matchbook beside it. Capture the flame here so its handles are local.
export function candle(x, y, z, mx, mz, matches, yaw) {
  pole(x, y + 0.004, z, 0.045, 0.008, 0xe9dcc6);
  add(
    loft('owlRubyGlass', [
      [0, 0.031],
      [0.004, 0.035],
      [0.069, 0.042],
      [0.072, 0.041],
      [0.072, 0.038],
      [0.008, 0.032],
      [0.008, 0],
    ]),
    x,
    y + 0.008,
    z,
    1,
    1,
    1,
    0xb02f22,
    'white',
    0,
    0,
    0,
    'bottleglass',
  );
  pole(x, y + 0.03, z, 0.03, 0.035, 0xffdea3);
  pole(x, y + 0.052, z, 0.0013, 0.011, 0x301b14);
  const buildFlame = () => {
    // fixture() reads the instance scale. A unit-height profile lets the
    // 32 mm flame register as a local accent controlled by the matchbook.
    const height = 0.032;
    add(
      loft(
        'owlFlame',
        [
          [0, 0],
          [0.002, 0.005],
          [0.01, 0.0065],
          [0.016, 0.005, 0.005, 0, 0.001],
          [height, 0, 0, 0, 0.005],
        ].map((section) => section.map((v) => v / height)),
        12,
      ),
      x,
      y + 0.055,
      z,
      height,
      height,
      height,
      0xffbf72,
      'white',
      0,
      0,
      0,
      'glow',
    );
  };
  let lit = true, wake;
  const glows = capture(() => {
    wake = appear(x, y + 0.055, z, () => lit, buildFlame, 0.05);
  });
  const light = (on) => {
    lit = on;
    wake();
    for (const p of glows) tintPart(p, +lit);
  };
  touch(
    x,
    y + 0.06,
    z,
    0.07,
    1.6,
    () => (lit ? 'Pinch out the candle' : 'Light the candle'),
    (audio) => {
      if (lit) {
        light(false);
        audio.hand('cloth');
      } else strike(audio);
    },
  );
  // The matchbook: a match struck burns a few seconds over it, and lights
  // the candle if the candle is out.
  let match;
  const flame = turning(
    mx,
    y,
    mz,
    (m, e) => {
      const on = e < 3.2;
      if (on) m.makeTranslation(0, 0.002 * Math.sin(e * 31), 0);
      else {
        m.makeScale(0.0001, 0.0001, 0.0001);
        tintPart(match, 0);
      }
      return !on;
    },
    () => {
      // A moving light spills from its built position, so build it raised.
      pole(mx, y + 0.022, mz, 0.0015, 0.04, 0xe8dcc0);
      [match] = capture(() => ball(mx, y + 0.045, mz, 0.008, 0.016, 0.008, 0xffb040, 'white', 'glow'));
    },
    90,
  );
  const strike = (audio) => {
    tintPart(match, 1);
    flame.start();
    audio.answers?.('spring');
    if (!lit) setTimeout(() => light(true), 600);
  };
  touch(mx, y + 0.01, mz, 0.06, 1.8, () => (flame.busy(3.2) ? 'Strike another match' : 'Strike a match'), strike);
  matches(mx, y, mz, yaw);
}
