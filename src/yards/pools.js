// Painted pools of lamplight for the yards. The yard lamps light nothing
// (fixture() in illumination.js stops at the stair hall), so each lit thing
// gets a soft warm disc drawn once over what is near it: mode 'warmpool'
// in render.js, an additive radial fall-off from the centre of a plane,
// its strength the tint. Inside capture() it can be dimmed with tintPart.
import { plane, pi } from '../render.js';

// On the ground (or any level top): centre, size across x and z, tint.
export function floorPool(x, y, z, w, d, tint = 0x6a4418, yaw = 0) {
  plane(x, y + 0.003, z, w, d, tint, 'white', yaw, -pi / 2, 0, 'warmpool');
}
// On a wall: yaw turns the face (0 faces +z; pi faces -z, out of the rear
// wall into the yard; -pi/2 faces -x).
export function wallPool(x, y, z, w, h, tint = 0x5a3a16, yaw = 0) {
  plane(x, y, z, w, h, tint, 'white', yaw, 0, 0, 'warmpool');
}
// The caged lamp beside every yard door (rearExit in yards.js): its wall
// and the step under it. dir is plans[id].dir.
export function doorLampPools(doorX, dir, tint = 0x5a3a16) {
  const u = doorX + dir * 0.814;
  wallPool(u, 1.75, -11.085, 2.2, 2.0, tint, pi);
  floorPool(u - dir * 0.3, 0, -11.9, 2.4, 1.8, tint);
}
