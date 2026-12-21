import { tanks } from './eaves.js';
export const drop = [tanks[7][0] + 0.691, -tanks[7][1]];
export const dropPeriod = 2.419;
export const dropHeight = 0.604;
export const dripAge = Math.sqrt((2 * dropHeight) / 9.81);
export const cushions = Array.from({ length: 8 }, () => []);
// All distances in metres in the facade coordinate frame. The water and
// gravel share the centre of a fall cut in the tar at each drain.
export const scuppers = [
  [2.621, 5.223],
  [-3.259, 4.857],
  [-2.718, 4.644],
  [3.507, 5.079],
  [3.896, 5.472],
  [-3.681, 4.936],
  [-3.439, 5.078],
  [3.857, 4.719],
];

// A trapped bubble in the pitch raises a shoulder just proud of the
// membrane. Use the same radii for drawing and footing at insect scale.
export const blisters = scuppers.map(([x, d], id) =>
  Array.from({ length: 6 }, (_, j) => {
    const a = 0.576 + j * 0.296 + id * 0.39,
      r = 0.712 + j * 0.137;
    return [
      x - Math.sign(x) * r * (0.24 + Math.cos(a) ** 2),
      d + Math.sin(a) * 0.446,
      0.02 + 0.011 * ((id + 2 * j) % 5),
      0.016 + 0.013 * ((id + j) % 3),
      0.003 + 0.0017 * (j % 4),
    ];
  }),
);
export function raisedTar(id, x, d) {
  let rise = 0;
  for (const [u, z, r, s, h] of cushions[id]) {
    if (Math.abs(x - u) > r || Math.abs(d - z) > s) continue;
    const q = ((x - u) / r) ** 2 + ((d - z) / s) ** 2;
    if (q < 1) rise = Math.max(rise, Math.sqrt(1 - q) * h);
  }
  if (d < 4.14 || d > 5.995) return rise;
  for (const [u, z, r, s, h] of blisters[id]) {
    const w = ((x - u) / r) ** 2 + ((z - d) / s) ** 2;
    if (w < 1) rise = Math.max(rise, Math.sqrt(1 - w) * h);
  }
  return rise;
}
