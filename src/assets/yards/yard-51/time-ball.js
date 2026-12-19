import { box, ball, pole, plane, line, ring, group, pi, point, eye } from '../../../render.js';
import { touch } from '../../../touch.js';
import { worked } from '../../../works.js';
import { pool, spin } from '../../../yards/yard-ground.js';

// ---- the time ball: the short lease's, at 7 cm --------------------------------
export function timeBall() {
  const X = 4.55,
    Z = -16.05;
  group(X, 0, Z, -pi / 2, () => {
    // A jam-jar lid for a platform, a spoke for the mast, matchstick ladder,
    // cotton guys to drawing pins in the fence boards.
    pole(0, 0.004, 0, 0.035, 0.008, 0xc8c2b0, 'white', 'alloy');
    line(0, 0.008, 0, 0, 0.46, 0, 0.0025, 0xb9bcbc, 'pole', 'white', 'alloy');
    box(0, 0.43, 0, 0.06, 0.003, 0.003, 0x8a6a4a, 'wood');
    for (let k = 0; k < 14; k++) box(0.006, 0.02 + k * 0.022, 0.004, 0.012, 0.0015, 0.0015, 0xd8b88a, 'wood');
    for (const s of [-1, 1]) line(0, 0.4, 0, s * 0.14, 0.0, -0.06, 0.0007, 0xd8d0c0, 'twig');
    // The halyard down the mast to its cleat, a matchstick in a cork.
    line(0.004, 0.41, 0.0, 0.012, 0.02, 0.0, 0.0006, 0xe8e0d0, 'twig');
    pole(0.016, 0.008, 0.0, 0.006, 0.016, 0xc49a64, 'wood');
    box(0.016, 0.02, 0.0, 0.002, 0.002, 0.02, 0xd8b88a, 'wood');
    // The despatch tube's speaking-pipe up from Stop 8, a drinking straw.
    line(-0.05, 0.0, 0.03, -0.05, 0.06, 0.03, 0.006, 0xd8d0c0, 'pole', 'white', 'porcelain');
    plane(0.03, 0.035, 0.046, 0.06, 0.036, 0xffffff, 'y51ball', 0, -0.2, 0, 'sign');
    // The keeper's lamp: a birthday candle stub in a thimble.
    pole(0.06, 0.009, -0.03, 0.009, 0.018, 0xb9bcbc, 'white', 'alloy');
    pole(0.06, 0.022, -0.03, 0.0035, 0.014, 0x6aa0d0, 'white');
    for (const a of [0, pi / 2]) plane(0.06, 0.034, -0.03, 0.004, 0.009, 0xffffff, 'white', a, 0, 0, 'fire');
    ball(0.06, 0.032, -0.03, 0.003, 0.005, 0.003, 0xffcf7a, 'white', 'glow');
    pool(0.06, 0.0095, -0.03, 0.22);
  });
  // The ball: a cork, painted red, rides the spoke.
  let hoistAt = -100,
    told = false;
  const up = 0.41,
    down = 0.3;
  // The ball rides up on the hour's last ten seconds of each minute, or
  // when hoisted by hand, and falls at once. The fall is seen as the first
  // frame that finds it down after a frame that found it up.
  let wasUp = false,
    byHandUp = false;
  const ballPart = spin(X, 0, Z, (m) => {
    const now = performance.now() / 1000,
      sec = now % 60,
      byHand = now - hoistAt;
    let y = down;
    if (byHand < 5) y = byHand < 2 ? down + (up - down) * (byHand / 2) : up;
    else if (sec >= 50) y = down + (up - down) * Math.min(1, (sec - 50) / 3);
    m.makeTranslation(0, y, 0);
    const isUp = y > down + 0.005;
    if (wasUp && !isUp && byHandUp && !told) {
      if (eye.position.y - centre.y < 0.1 && Math.hypot(eye.position.x - centre.x, eye.position.z - centre.z) < 0.8) {
        told = true;
        worked.listen?.('egg', {
          id: 'time-ball-51',
          name: 'At the drop',
          line: 'You hoisted the short lease’s time ball behind 51 and stood under it when it fell.',
        });
      }
    }
    if (isUp && !wasUp) byHandUp = byHand < 5;
    wasUp = isUp;
    return false;
  }, () => {
    ball(0, 0, 0, 0.026, 0.026, 0.026, 0xb02a22, 'wood');
    ring(0, 0, 0, 0.0135, 0.002, 0x1a1a18, pi / 2);
  }, 6);
  const centre = point(X, 0, Z);
  touch(X, 0.02, Z, 0.07, 1.7, 'Hoist the ball', (audio) => {
    hoistAt = performance.now() / 1000;
    ballPart.asleep = false;
    audio.hand('key');
    setTimeout(() => audio.hand('tick'), 5000);
    worked.listen?.('time-ball', { id: 'yard-51' });
  });
}
