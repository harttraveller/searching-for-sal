import { ball, pole, capture, tintPart } from '../../../render.js';
import { turning } from '../../../doorways.js';
import { touch } from '../../../touch.js';

// A table's candle in its red glass: pinched out, and lit again from the
// matchbook beside it. Capture the flame here so its handles are local.
export function candle(x, y, z, mx, mz, matches, yaw) {
  pole(x, y + 0.004, z, 0.045, 0.008, 0xe9dcc6);
  ball(x, y + 0.05, z, 0.085, 0.1, 0.085, 0xe0402c, 'white', 'bottleglass');
  const glows = capture(() => {
    ball(x, y + 0.05, z, 0.045, 0.055, 0.045, 0xff7a3a, 'white', 'glow');
    ball(x, y + 0.056, z, 0.018, 0.034, 0.018, 0xffe0a0, 'white', 'glow');
  });
  let lit = true;
  const light = (on, audio) => {
    lit = on;
    for (const p of glows) tintPart(p, lit ? 1 : 0.06);
  };
  touch(x, y + 0.06, z, 0.07, 1.6, () => (lit ? 'Pinch out the candle' : 'Light the candle'), (audio) => {
    if (lit) {
      light(false);
      audio.hand('cloth');
    } else strike(audio);
  });
  // The matchbook: a match struck burns a few seconds over it, and lights
  // the candle if the candle is out.
  const flame = turning(
    mx,
    y,
    mz,
    (m, e) => {
      const on = e < 3.2;
      m.makeTranslation(0, on ? 0.05 + 0.002 * Math.sin(e * 31) : 0, 0);
      return !on;
    },
    () => {
      pole(mx, y - 0.035, mz, 0.0015, 0.04, 0xe8dcc0);
      ball(mx, y - 0.012, mz, 0.008, 0.016, 0.008, 0xffb040, 'white', 'glow');
    },
    4,
  );
  const strike = (audio) => {
    flame.start();
    audio.answers?.('spring');
    if (!lit) setTimeout(() => light(true), 600);
  };
  touch(mx, y + 0.01, mz, 0.06, 1.8, () => (flame.busy(3.2) ? 'Strike another match' : 'Strike a match'), strike);
  matches(mx, y, mz, yaw);
}
