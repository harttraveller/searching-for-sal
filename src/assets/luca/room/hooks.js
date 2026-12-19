import { box, line, pi, pole, ring } from '../../../render.js';
import { sway } from '../../../luca/answers-47.js';

// ---- By the door: the delivery bag and the bicycle chain -------------
export function hooks() {
  const X = 4.9,
    Z = -0.28;
  box(X, 1.62, Z, 0.03, 0.06, 0.4, 0x6b3a1e, 'wood');
  for (const dz of [-0.12, 0.12]) line(X - 0.015, 1.62, Z + dz, X - 0.07, 1.66, Z + dz, 0.006, 0x8a7a5a, 'pole', 'white', 'metal');
  // An insulated bag, red, the shop's name long worn off its flap.
  sway(X - 0.07, 1.66, Z - 0.12, [X - 0.25, 1.35, Z - 0.12], 0.2, ['Swing the bag', 'Swing the bag again'], 0.12, () => {
    box(X - 0.25, 1.35, Z - 0.12, 0.36, 0.3, 0.12, 0xa3221a, 'white', 0, 0, 0.04);
    box(X - 0.25, 1.5, Z - 0.12, 0.37, 0.02, 0.13, 0x6a1610);
    line(X - 0.07, 1.66, Z - 0.12, X - 0.25, 1.5, Z - 0.12, 0.01, 0x1d1d1d);
  }, 'paper');
  // The chain lock in a hank, the key on its ring.
  sway(X - 0.07, 1.62, Z + 0.12, [X - 0.08, 1.36, Z + 0.12], 0.2, ['Rattle the chain', 'Rattle the chain again'], 0.2, () => {
    for (let k = 0; k < 18; k++) ring(X - 0.08, 1.58 - k * 0.022, Z + 0.12 + 0.01 * Math.sin(k), 0.012, 0.004, 0x5a5c58, pi / 2 * (k % 2), 0, 'metal');
    box(X - 0.08, 1.17, Z + 0.12, 0.05, 0.07, 0.03, 0x2a2a2a, 'white', 0, 0, 0, 'metal');
  }, 'clink');
}
