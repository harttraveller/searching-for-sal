import { pipe } from '../assets/profiles.js';
import { vessel } from '../assets/miniatures.js';
// A dog's lead looped round the parking sign by Side B, and a steel bowl
// of water set down beside the post. No dog. The clip end lies open on
// the flags.
import { add, line, plane, pole, ring } from '../render.js';
import { touch } from '../touch.js';

export function leadAndBowl() {
  const px = 1.022,
    pz = 7.987,
    red = 0x8e2a22;
  // Two turns round the post at knee height, a half hitch.
  const hitch = [];
  for (let i = 0; i <= 36; i++) {
    const a = (i * Math.PI) / 9;
    hitch.push([0.052 * Math.sin(a), 0.465 - i * 0.0012, 0.052 * Math.cos(a)]);
  }
  hitch.push([-0.021, 0.416, 0.056], [-0.045, 0.446, 0.043], [-0.03, 0.456, 0.023], [-0.03, 0.43, 0.02]);
  add(pipe('redLead', hitch, 0.0075, 72, 8), px, 0, pz, 1, 1, 1, red);
  // Down the post and across the flags in a slack curve to the clip.
  let last = [px - 0.03, 0.43, pz + 0.02];
  for (let k = 1; k <= 12; k++) {
    const u = k / 12,
      p = [px - 0.03 - 0.52 * u, Math.max(0.009, 0.43 * (1 - u) ** 2.4), pz + 0.02 + 0.34 * Math.sin(u * 2.2)];
    line(...last, ...p, 0.011, red);
    last = p;
  }
  // The clip, open, and its swivel.
  add('pole', last[0] - 0.015, 0.006, last[2], 0.009, 0.03, 0.009, 0xa3a39b, 'white', 0, 0, Math.PI / 2, 'alloy');
  ring(last[0] - 0.036, 0.006, last[2], 0.008, 0.002, 0xa3a39b, Math.PI / 2, 0, 'alloy');
  add(
    pipe(
      'leadClip',
      [
        [0, 0, 0],
        [-0.015, 0, 0],
        [-0.026, 0, 0.009],
        [-0.018, 0, 0.018],
        [-0.011, 0, 0.014],
      ],
      0.0025,
    ),
    last[0] - 0.043,
    0.006,
    last[2],
    1,
    1,
    1,
    0xa3a39b,
    'white',
    0,
    0,
    0,
    'alloy',
  );
  // The bowl, a cafe's steel one, nearly full.
  const bx = px - 0.32,
    bz = pz - 0.26;
  vessel(bx, 0, bz, 0.1, 0.064, 0xb9bcbb, 'bowl', 'alloy');
  ring(bx, 0.06, bz, 0.1, 0.005, 0xcfd2d0, Math.PI / 2, 0, 'alloy');
  pole(bx, 0.052, bz, 0.087, 0.002, 0x687e81, 'white', 'alloy');
  touch(last[0], 0.01, last[2], 0.07, 2.0, 'Pick up the end of the lead', (audio, notify) => {
    audio.hand('cloth');
    notify('The clip is open and the lead is still tied. Whatever was on it slipped its collar, not the knot.', 3600);
  }).arm = true;
}
