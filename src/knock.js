// A visitor who presses F on a thing with no working of its own still gets
// an answer: a knuckle on whatever is in front of them. Wood knocks, a pane
// ticks, a radiator rings, a cushion takes it quietly. Nothing is read from
// the picture. The built pieces themselves are asked, the drawn ones only,
// and each says what it is made of by the name of its batch.
import * as T from 'three';
import { scene } from './render.js';

const inverse = new T.Matrix4(),
  from = new T.Vector3(),
  step = new T.Vector3(),
  aim = new T.Vector3(),
  at = new T.Vector3();
// Light, mist and drops are not there to be knocked on. The knuckle goes
// through to whatever is behind them.
const nothing = /^(haze|lightgap|projected|warmpool|fire|flame|neon|gossamer|dew|film|rainpool|powder|cinema|relay|scar|stream|engineOil|gearOil)$/;
const byMode = [
  [/glass|vitrine|frontage|prism|auto|wired|glaze|silvered|mirror|display|lantern|glow|ice/, 'glass'],
  [/porcelain|enamel/, 'china'],
  [/metal|alloy|rod|chrome/, 'metal'],
  [/velvet|fur|linen|felt|cloth|hair|bryum|silk/, 'soft'],
  [/leaf|sprig|petal/, 'leaf'],
  [/paper|label|edition|silverprint|teststrip|vinyl/, 'paper'],
  [/tar|shingles|crosswalk|striping|ground|sidewall|ledge|chalk|stone|tile|coal|tenement|crown|curtainwall|city/, 'stone'],
];
// (sheet names are written camelCase: saddleStone, oldTin, yardGravel)
const byMap = [
  [/twill|tapestry|mohair|gingham|woven|sisal|silk/i, 'soft'],
  [/wood|floor-|oak|plank|parquet|panel|veneer|crate|bark|cedar|endgrain|walnut|mahogany/i, 'wood'],
  [/brick|stone|granite|road|limewash|plaster|concrete|tile|slate|asphalt|marble|cement|terrazzo|ashlar|flemish|gravel|clay/i, 'stone'],
  [/fabric|rug|carpet|curtain|tweed|wool|quilt|blanket|towel|canvas|velvet|linen|felt|cloth|knit|plaid|corduroy|flannel|chenille|denim|humus|soil|mulch/i, 'soft'],
  [/paper|page|poster|card|print|note|letter|news|sleeve|record|menu|ticket/i, 'paper'],
  [/leaf|moss|grass|fern|maple|jade/i, 'leaf'],
  [/metal|brass|steel|iron|chrome|copper|zinc|alumin/i, 'metal'],
  [/Tin$/, 'metal'],
];
export function matter(name) {
  // kind:map:mode:section:motion, read from the end: a rounded box's kind
  // holds colons of its own (edges.js), and its map was being read as a
  // number, so every sofa and table top rapped as paint.
  const parts = name.split(':'),
    map = parts.at(-4) ?? '',
    mode = parts.at(-3) ?? '';
  if (nothing.test(mode)) return null;
  for (const [like, what] of byMode) if (like.test(mode)) return what;
  for (const [like, what] of byMap) if (like.test(map)) return what;
  // A cushion in plain paint is still a cushion.
  if (/^(cushion|pillow|mattress|bolster|duvet|upholstery|drape|toadstool)/.test(name)) return 'soft';
  if (/^(frond|sedge|spear|planeLeaf)/.test(name)) return 'leaf';
  if (/^rind/.test(name)) return 'wood';
  // Paint over wood or plaster: a plain knuckle sound.
  return 'plain';
}
// Where a ray that starts at 'o' and moves by 'd' enters a box. Nothing for
// a miss, and nothing for a ray that starts inside.
function enters(o, d, min, max) {
  let near = -Infinity,
    far = Infinity;
  for (const c of ['x', 'y', 'z']) {
    const v = d[c];
    if (Math.abs(v) < 1e-12) {
      if (o[c] < min[c] - 1e-9 || o[c] > max[c] + 1e-9) return -1;
      continue;
    }
    const a = (min[c] - o[c]) / v,
      b = (max[c] - o[c]) / v;
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
    if (near > far) return -1;
  }
  return near > 0 ? near : -1;
}
// The nearest drawn piece along the aim, within 'reach' metres of the eye:
// { matter, distance, name }, or nothing.
export function knuckle(camera, reach, u = 0, v = 0) {
  camera.updateMatrixWorld();
  const o = camera.position;
  aim.set(u, v, 0.5).unproject(camera).sub(o).normalize();
  let best = reach,
    found = null;
  const most = 2 * reach * reach;
  for (const m of scene.children) {
    if (!m.isInstancedMesh || !m.visible || !m.name) continue;
    // A batch that is carried about as a whole (the express under the
    // street) is not where its pieces were built.
    if (m.position.x || m.position.y || m.position.z) continue;
    const what = matter(m.name);
    if (!what) continue;
    const ball = m.boundingSphere;
    if (ball && ball.center.distanceTo(o) > ball.radius + reach) continue;
    const shape = m.userData.source ?? m.geometry;
    if (!shape.boundingBox) shape.computeBoundingBox();
    const { min, max } = shape.boundingBox;
    // The farthest corner of the shape from its own origin, squared.
    const corner =
      Math.max(min.x * min.x, max.x * max.x) + Math.max(min.y * min.y, max.y * max.y) + Math.max(min.z * min.z, max.z * max.z);
    const a = m.instanceMatrix.array,
      n = m.instanceMatrix.count;
    for (let i = 0, k = 0; i < n; i++, k += 16) {
      const dx = a[k + 12] - o.x,
        dy = a[k + 13] - o.y,
        dz = a[k + 14] - o.z;
      // No piece reaches farther from its origin than its longest side
      // times the shape's farthest corner. (p + q)² ≤ 2 (p² + q²) spares
      // the square roots.
      const size =
        a[k] * a[k] + a[k + 1] * a[k + 1] + a[k + 2] * a[k + 2] +
        a[k + 4] * a[k + 4] + a[k + 5] * a[k + 5] + a[k + 6] * a[k + 6] +
        a[k + 8] * a[k + 8] + a[k + 9] * a[k + 9] + a[k + 10] * a[k + 10];
      if (dx * dx + dy * dy + dz * dz > most + 2 * corner * size || size === 0) continue;
      inverse.fromArray(a, k).invert();
      from.copy(o).applyMatrix4(inverse);
      // One metre along the aim in the piece's own frame, so the answer
      // stays in metres.
      step.copy(o).add(aim).applyMatrix4(inverse).sub(from);
      const t = enters(from, step, min, max);
      if (t < 0 || t >= best) continue;
      best = t;
      found = { matter: what, distance: t, name: m.name, at: at.copy(o).addScaledVector(aim, t).clone() };
    }
  }
  return found;
}
