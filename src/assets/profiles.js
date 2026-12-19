// Sections are [height, half width, half depth, fore/aft offset, sideways
// offset]. Returning down the inside makes a real lip and hollow lining.
import * as T from 'three';
import { shapes } from '../render.js';

export function loft(name, sections, sides = 24) {
  if (shapes[name]) return name;
  const points = [],
    uv = [],
    indices = [];
  for (const [j, [y, w, d = w, z = 0, x = 0]] of sections.entries()) {
    for (let i = 0; i < sides; i++) {
      const a = (i * 2 * Math.PI) / sides;
      points.push(x + w * Math.sin(a), y, z + d * Math.cos(a));
      uv.push(i / sides, j / (sections.length - 1));
      if (j) {
        const k = (j - 1) * sides + i,
          l = (j - 1) * sides + ((i + 1) % sides);
        indices.push(k, l, k + sides, l, l + sides, k + sides);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  geo.userData.profile = true;
  shapes[name] = geo;
  return name;
}

export function pipe(name, points, radius, steps = 20, sides = 8) {
  if (shapes[name]) return name;
  const tube = new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), steps, radius, sides);
  shapes[name] = tubeMesh(tube);
  return name;
}

// Compressed or extended in Y by the caller. The last half turn at
// each end closes against the seat instead of ending in mid-air.
export function spring(name, turns, radius, wire, height) {
  if (shapes[name]) return name;
  const points = Array.from({ length: turns * 10 + 1 }, (_, i) => {
    const angle = (i * Math.PI) / 5;
    const rise = Math.max(0, Math.min(1, (i - 5) / (10 * turns - 10)));
    return [radius * Math.cos(angle), rise * height, radius * Math.sin(angle)];
  });
  return pipe(name, points, wire, 12 * turns, 6);
}

// TubeGeometry also retains its construction curve and three vectors per
// section. Only keep the indexed surface once the tube has been shaped.
export function tubeMesh(tube) {
  const surface = new T.BufferGeometry();
  surface.setIndex(tube.index);
  for (const [name, attribute] of Object.entries(tube.attributes)) surface.setAttribute(name, attribute);
  surface.userData.profile = true;
  return surface;
}
