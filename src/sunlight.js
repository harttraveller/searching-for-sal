// Two square-texel views of the 64 x 36 m block. Moving silhouettes
// have their own texture in gpu/native-sun.js.
export const sunWidth = 2560, sunHeight = 1440;

// A two-metre post near sunset moves its shadow tip much faster than at
// noon. Ignore the part beyond the block. Use angle as a second limit for
// taller buildings and vertical receivers. The weak moon can wait longer.
export function shadowDue(from, to, daylight, elapsedMs) {
  if (elapsedMs < (daylight ? 1100 : 8000)) return false;
  const radians = from.angleTo(to);
  if (!daylight) return radians > .05;
  const a = 2 / Math.max(.08, from.y), b = 2 / Math.max(.08, to.y);
  return radians > .006 || Math.hypot(from.x * a - to.x * b, from.z * a - to.z * b) > .078;
}
