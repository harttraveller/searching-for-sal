import { Quaternion, Vector3, DynamicDrawUsage } from 'three';

// A continuous skin from the wrist into the sleeve, in elbow space.
// The watch stays rigid while the skin follows both elbow and wrist.
const sides = 28;
const profile = [
  // height, lateral and front radii, lateral and front offsets, occlusion
  [-265, 28, 37],
  [-254, 28, 37],
  [-242, 30, 38],
  [-221, 32, 40],
  [-190, 37, 44, 1, 1],
  [-153, 44, 48, 2, 2],
  [-112, 49, 54, 4, 3],
  [-83, 52, 57, 5, 4],
  [-59, 53, 57, 4, 4],
  [-40, 54, 57, 3, 2],
  [-22, 50, 54, 2, 0],
  [-8, 50, 53, 1, -2],
  [5, 49, 52, 0, -3],
  [20, 50, 53, 0, -2],
  [39, 52, 56, 0, 0, .94],
  [62, 55, 61, 0, 2, .81],
  [83, 57, 64, 0, 3, .56],
  [105, 57, 64, 0, 3, .52],
  [124, 54, 60, 0, 3, .46],
];

export function armSkin(b, sign, skin) {
  profile.forEach(([y, w, d, x = 0, z = 0, light = 1], k) => {
    for (let i = 0; i < sides; i++) {
      const a = 2 * Math.PI * i / sides;
      const outer = Math.sin(a) * sign;
      const front = Math.cos(a);
      const flex = Math.exp(-(((y + 86) / 69) ** 2));
      const tendon = 1.4 * Math.cos(5 * a + y * .017) * Math.max(0, -y / 265);
      const muscle = flex * (2.7 * Math.sin(3 * a * sign + .008 * y) + 1.6 * Math.cos(a * 5));
      const pit = Math.exp(-(((y - 4 + outer * 14) / 10) ** 2)) * Math.max(0, front);
      const bulge = k < 2 ? 0 : muscle + tendon - 3 * pit;
      // Save the undeformed circular coordinate and height for skin detail.
      const lightness = k < 2 ? .96 : light * (.89 + .11 * outer - .16 * pit + .014 * muscle);
      b.v(x * sign + (w + bulge) * Math.sin(a), y, z + (d + bulge) * front,
        skin, lightness, 23, .5 + .5 * outer, .5 + .5 * front, (y + 265) / 389);
    }
    if (k) b.band(sides);
  });
}

export function bindElbow(mesh) {
  const { position, normal } = mesh.geometry.attributes;
  const end = profile.length * sides;
  const rest = position.array.slice(0, 3 * end);
  const normals = normal.array.slice(0, 3 * end);
  // Supply a radial normal at the boundary to match the palm.
  for (let i = 0; i < sides; i++) {
    const a = 2 * Math.PI * i / sides;
    new Vector3(Math.sin(a) / 28, 0, Math.cos(a) / 37).normalize()
      .multiplyScalar(127).toArray(normals, 3 * i);
  }
  position.setUsage(DynamicDrawUsage);
  normal.setUsage(DynamicDrawUsage);
  // The upper end can sweep through the entire arc of the elbow.
  mesh.geometry.computeBoundingSphere();
  mesh.geometry.boundingSphere.center.set(0, 0, 0);
  mesh.geometry.boundingSphere.radius = 290;
  const inverse = new Quaternion(), rotation = new Quaternion(), v = new Vector3();
  const twist = new Quaternion();
  return (hand, shoulder) => {
    // Use the actual joint when the IK target is just beyond full extension.
    hand.position.set(0, -265, 0).applyQuaternion(mesh.quaternion)
      .add(mesh.position).applyQuaternion(shoulder.quaternion).add(shoulder.position);
    // Bring the distal rings into the hand frame as the wrist rolls.
    twist.copy(shoulder.quaternion).multiply(mesh.quaternion).invert().multiply(hand.quaternion);
    inverse.copy(mesh.quaternion).invert();
    for (let i = 0; i < end; i++) {
      const j = 3 * i;
      const y = rest[j + 1];
      if (y > -153 && y < -59) continue;
      if (i % sides === 0) {
        const t = Math.min(1, y <= -153 ? (-y - 153) / 112 : (y + 59) / 121);
        rotation.identity().slerp(y <= -153 ? twist : inverse, t * t * (3 - 2 * t));
      }
      v.fromArray(rest, j);
      if (y <= -153) {
        // Keep the forearm axis straight as the cross-section twists.
        v.y = 0;
        v.applyQuaternion(rotation);
        v.y += y;
      } else v.applyQuaternion(rotation);
      v.toArray(position.array, 3 * i);
      v.fromArray(normals, j).applyQuaternion(rotation).toArray(normal.array, 3 * i);
    }
    for (const attr of [position, normal]) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, rest.length);
      attr.needsUpdate = true;
    }
    mesh.geometry.boundingBox = null;
  };
}

export function salHand(b, s, skin) {
  // The palm faces the thigh. The thumb is forward and the little
  // finger curls furthest inward. Match the wrist ring through the wave.
  b.loft([
    [-97, 13, 32, -3 * s, 3, .84],
    [-87, 19, 44, -2 * s, 2],
    [-71, 23, 48, 0, 2],
    [-52, 26, 48, 0, 2],
    [-32, 28, 45, 0, 3],
    [-18, 28, 40, 0, 1, .96],
    [-7, 28, 37, 0, 0, .96],
    [0, 28, 37, 0, 0, .96],
  ], skin, 8, sides);
  for (let i = 0; i < 4; i++) {
    const z = -32 + i * 22;
    const length = [58, 73, 80, 73][i];
    const y = [-78, -86, -88, -84][i];
    const curl = [51, 45, 36, 22][i];
    const r = i ? 10.4 : 9.3;
    const digit = (t, bend, width, light = 1) =>
      [y - length * t, r * width, r * width, s * (3 - curl * bend), z + (i - 1) * t * 2, light];
    b.loft([
      digit(1.03, 1.08, .32), digit(1, 1, .71), digit(.93, .85, .82),
      digit(.77, .58, .83), digit(.71, .5, .91, .85), digit(.64, .41, .86),
      digit(.47, .22, .96), digit(.4, .17, 1.02, .93), digit(.32, .11, .99),
      digit(.1, .02, 1.07, .86), digit(0, 0, 1.18, .81), digit(-.2, 0, 1.14, .66),
    ], skin, 8, 14);
    b.ell(s * (11 - .8 * curl), y - .92 * length, z + (i - 1) * 1.8,
      1.9, 7.4, 5.8, 0xcb9075, -.63 * s, 12, 8);
  }
  b.loft([
    [-105, 4, 5, -39 * s, 61], [-101, 9, 10, -38 * s, 61],
    [-91, 11, 12, -34 * s, 60], [-79, 12, 12, -29 * s, 57],
    [-66, 13, 14, -23 * s, 53], [-51, 17, 17, -17 * s, 46],
    [-34, 18, 19, -12 * s, 37], [-14, 16, 18, -6 * s, 24],
    [0, 10, 11, 0, 20],
  ], skin, 8, 16);
  b.ell(-34 * s, -93, 71, 7, 8, 2, 0xd49b7b, -.39 * s, 12, 8);
}
