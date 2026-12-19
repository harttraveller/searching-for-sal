import * as T from 'three';
import { add, box, pole, ball, group, solid, pi, ring, line, shapes } from '../render.js';
import { brass } from '../props.js';
import { strings } from '../owl/stage.js';
const { sin, cos } = Math;
const silver = 0xbdc0bd;
const black = 0x1d1a21;

// Carved double bass. The blocks, bouts and ribs come off the same
// outline. The fingerboard continues past the neck onto the belly.
export function bass() {
  const outline = new T.Shape();
  outline.moveTo(0, 0.192);
  for (let s of [-1, 1]) {
    const points = [
      [
        [0.212, 0.114],
        [0.376, 0.254],
        [0.321, 0.508],
      ],
      [
        [0.305, 0.563],
        [0.264, 0.592],
        [0.259, 0.659],
      ],
      [
        [0.137, 0.632],
        [0.136, 0.799],
        [0.213, 0.821],
      ],
      [
        [0.262, 0.981],
        [0.146, 1.146],
        [0.061, 1.158],
      ],
      [
        [0.058, 1.172],
        [0.044, 1.193],
        [0, 1.193],
      ],
    ];
    if (s < 0) for (let [[a, b], [c, d], [e, f]] of points) outline.bezierCurveTo(-a, b, -c, d, -e, f);
    else
      for (let j = 4; j >= 0; j--) {
        let [[a, b], [c, d]] = points[j],
          [e, f] = j ? points[j - 1][2] : [0, 0.192];
        outline.bezierCurveTo(c, d, a, b, e, f);
      }
  }
  outline.closePath();
  // The ribs and back share a mould. Only the thin spruce table is pierced.
  shapes.bassBody = new T.ExtrudeGeometry(outline, {
    depth: 0.153,
    bevelSegments: 3,
    bevelSize: 0.009,
    bevelThickness: 0.009,
    curveSegments: 12,
  });
  for (const s of [-1, 1]) {
    const hole = new T.Path();
    hole.moveTo(s * 0.131, 0.536);
    hole.bezierCurveTo(s * 0.16, 0.55, s * 0.132, 0.579, s * 0.124, 0.558);
    hole.bezierCurveTo(s * 0.149, 0.63, s * 0.093, 0.683, s * 0.096, 0.772);
    hole.bezierCurveTo(s * 0.122, 0.794, s * 0.081, 0.812, s * 0.082, 0.78);
    hole.bezierCurveTo(s * 0.074, 0.709, s * 0.127, 0.597, s * 0.114, 0.56);
    hole.bezierCurveTo(s * 0.11, 0.538, s * 0.118, 0.532, s * 0.131, 0.536);
    outline.holes.push(hole);
  }
  shapes.bassTable = new T.ExtrudeGeometry(outline, { depth: 0.012, bevelEnabled: false, curveSegments: 16 }).scale(
    1,
    0.5,
    1,
  );
  group(
    -3.695,
    0.004,
    -3.928,
    0.801,
    () => {
      const body = [solid(0, 0.812, 0, 0.575, 1.17, 0.251), solid(0, 0.217, -0.052, 0.221, 0.077, 0.151)];
      pole(0, 0.151, -0.083, 0.011, 0.29, silver);
      ball(0, 0.02, -0.083, 0.047, 0.038, 0.047, black);
      add('bassBody', 0, 0, -0.166, 1, 1, 1, 0x36180d);
      add('bassTable', 0, 0, 0.004, 1, 2, 1, 0xd67731, 'wood');
      box(0, 1.409, -0.027, 0.078, 0.671, 0.092, 0xa1581b, 'wood');
      box(0, 1.259, 0.051, 0.087, 0.814, 0.043, black, 'white', 0, -0.062);
      add('ball', 0, 1.759, -0.046, 0.084, 0.255, 0.119, 0x743c20, 'white', -0.197);
      line(-0.052, 1.901, -0.104, 0.052, 1.901, -0.104, 0.048, 0x813b11);
      for (let side of [-1, 1]) {
        ring(0.051 * side, 1.901, -0.104, 0.029, 0.006, 0xba6c24, 0, pi / 2);
        for (let j = 0; j < 2; j++) {
          let y = 1.719 + j * 0.081;
          line(0, y, -0.041, 0.081 * side, y, -0.041, 0.009, brass);
          ball(0.084 * side, y, -0.041, 0.012, 0.036, 0.033, brass);
        }
        box(0.052 * side, 0.574, 0.055, 0.017, 0.086, 0.074, 0xeec282);
      }
      box(0, 0.614, 0.097, 0.178, 0.069, 0.012, 0xe3ae72);
      add('cap', 0, 0.361, 0.052, 0.093, 0.305, 0.034, black, 'white', pi + 0.185);
      for (let j = -1.5; j <= 1.5; j++) {
        line(j * 0.019, 0.396, 0.082, j * 0.026, 0.641, 0.107, 0.002, brass, 'twig');
        line(j * 0.026, 0.641, 0.107, j * 0.013, 1.672, 0.049, 0.0017, silver, 'twig');
      }
      strings(body);
    },
    1,
    -0.087,
    0.124,
  );
}
