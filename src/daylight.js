import { roomSun } from './weather.js';
import * as T from 'three';

// Project the two rows of buildings onto their own glass. This is an
// off-axis orthographic shadow camera. Each texel is a sight line through
// the actual geometry, including the awnings, sashes and interior furniture.
// The opposite side receives a softer, reflected lobe from the avenue.
const width = 2304,
  height = 800;
// The row whose glass faces the sun takes its beam. The row with its back
// to the sun takes a broad return from the lit fronts across the street.
export const sunward = roomSun[0] > 0 ? 0 : 1;
const side = sunward ? 1 : -1,
  slope = [
    [0.18, 0.16],
    [0.18, 0.16],
  ];
slope[sunward] = [(side * roomSun[2]) / roomSun[0], (-side * roomSun[1]) / roomSun[0]];
export function windowCameras(meshes) {
  const maps = [];
  for (let i = 0; i < 2; i++) {
    const x = i ? 15.35 : -4,
      s = i ? 1 : -1,
      [dz, dy] = slope[i];
    // d = s*(xWorld-x). The glass intercept is (z-dz*d, y+dy*d).
    const vp = new T.Matrix4().set(
      (-dz * s) / 20,
      0,
      1 / 20,
      (3 + dz * s * x) / 20,
      (dy * s) / 7,
      1 / 7,
      0,
      -1 - (dy * s * x) / 7,
      s / 6,
      0,
      0,
      (-s * x - 3.6) / 6,
      0,
      0,
      0,
      1,
    );
    maps.push({ vp, eye: new T.Vector3(), meshes, viewport: [0, i * height, width, height] });
  }
  return { size: [width, 2 * height], views: maps };
}
// Lint is visible in the shafts, not across the dark parts of a room.
// Re-use a single moving cloud, snapping it to the player's address.
export function windowMotes(scene, sampler) {
  const geom = new T.BufferGeometry(),
    count = 412,
    pos = new Float32Array(3 * count);
  const fract = (x) => x - Math.floor(x);
  for (let i = 0; i < pos.length; i++) pos[i] = fract(12783.517 * Math.sin((i + 48.1) * 8.56));
  geom.setAttribute('position', new T.BufferAttribute(pos, 3));
  const clock = { value: 0 };
  const dust = new T.Points(
    geom,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { daylight: sampler, clock },
    }),
  );
  dust.visible = false;
  dust.frustumCulled = false;
  scene.add(dust);
  return (p, y, z, t) => {
    const d = Math.max(-4 - p.x, p.x - 15.35);
    dust.visible = d > -0.42 && d < 7.92 && p.y > 0 && p.y < 13.41;
    clock.value = t;
    dust.position.set(p.x < 0 ? -4 : 15.35, y, z);
  };
}

// Small glints occupy a moving window on a world-space field, so camera
// motion gives them parallax without sending a cloud after the player.
export function closeAir(scene, sampler, common) {
  const h = { value: 0.07 };
  const points = new T.BufferGeometry(),
    seeds = [];
  for (let i = 0; i < 322; i++) {
    const v = Math.sin(962.7 * (i + 1)) * 1299.937;
    seeds.push(i * 0.754878, i * 0.56984, v - Math.floor(v));
  }
  points.setAttribute('position', new T.Float32BufferAttribute(seeds, 3));
  const air = new T.Points(
    points,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        h,
        daylight: sampler,
        sunMatrix: common.sunMatrix,
        sunBlend: common.sunBlend,
        time: common.time,
      },
    }),
  );
  air.frustumCulled = false;
  air.visible = false;
  scene.add(air);
  return (height) => {
    air.visible = height < 0.137;
    h.value = height;
  };
}
