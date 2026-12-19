import * as T from 'three';
import { shapes } from '../render.js';

// Stamp through in the local XZ plane, with the lower face at Y=0.
export function perforated(id, w, d, h, holes) {
  if (shapes[id]) return id;
  const path = new T.Shape();
  if (d) {
    path.moveTo(-w / 2, -d / 2);
    path.lineTo(-w / 2, d / 2);
    path.lineTo(w / 2, d / 2);
    path.lineTo(w / 2, -d / 2);
    path.closePath();
  } else path.absarc(0, 0, w / 2, 0, 2 * Math.PI, true);
  for (const [x, z, r] of holes) {
    const bore = new T.Path();
    bore.absarc(x, -z, r, 0, Math.PI * 2, false);
    path.holes.push(bore);
  }
  shapes[id] = new T.ExtrudeGeometry(path, { depth: h, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2);
  return id;
}
