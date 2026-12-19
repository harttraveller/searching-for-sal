import { hydrantCap, hydrantWater } from '../streetworks/hydrant.js';
import { benchmark, valveWear } from '../curios.js';
import * as T from 'three';
import { add, box, plane, ring, pole, solid, line, group, pi, shapes } from '../render.js';
import { iron, cream, red, label } from '../props.js';

export function hydrant(x, z) {
  benchmark(x, z);
  group(x, 0, z, 0, () => {
    valveWear();
    solid(0, 0.5, 0, 0.412, 1.08, 0.412);
    add('cast', 0, 0, 0, 1, 1, 1, 0xffffff, 'hydrant');
    for (let i = 0; i < 12; i++) {
      const a = (pi * i) / 6,
        X = Math.sin(a),
        Z = Math.cos(a);
      for (const y of [0.127, 0.872])
        add('nut', X * 0.196, y, Z * 0.196, 0.037, 0.044, 0.037, 0x644634, 'white', 0, a, 0, 'metal');
      line(0.197 * X, 0.881, 0.197 * Z, 0.09 * X, 1.011, 0.09 * Z, 0.011, 0xc72b17, 'rod');
    }
    for (const [y, r, h] of [
      [0.047, 0.229, 0.058],
      [0.1, 0.217, 0.031],
      [0.791, 0.183, 0.019],
      [0.815, 0.218, 0.038],
      [0.842, 0.219, 0.023],
      [1.02, 0.079, 0.024],
    ]) {
      pole(0, y, 0, r, h, 0xc98f7b, 'hydrant');
      if (y === 0.815 || y === 0.1) ring(0, y + 0.019, 0, r, 0.004, 0x523529, pi / 2);
    }
    shapes.hydrantDrive ??= new T.CylinderGeometry(0.46, 0.5, 1, 5);
    add('hydrantDrive', 0, 1.061, 0, 0.099, 0.078, 0.099, 0x654433, 'white', 0, 0, 0, 'metal');
    const stamp = label(
      x > 5 ? 'bonnet49' : 'bonnet46',
      x > 5 ? 'A. P. SMITH   /   1946' : 'O’BRIEN   /   1933',
      '#762b18',
      '#da8052',
      'Times',
      6,
    );
    for (let j of [-1, 1])
      group(0, 0, 0, (j * pi) / 4, () => {
        box(0, 0.358, 0.195, 0.168, 0.037, 0.023, 0x792710);
        plane(0, 0.358, 0.207, 0.161, 0.028, 0xffffff, stamp, 0, 0, 0, 'sign');
      });
    for (let a of [-1, 0, 1])
      group(0, 0, 0, (a * pi) / 2, () => {
        add('pole', 0, 0.563, 0.181, 0.194, 0.203, 0.194, 0xffffff, 'hydrant', pi / 2);
        // The road-side cap outside 46 comes off (streetworks/hydrant.js).
        (x < 5 && a === 1 ? hydrantCap : (build) => build())(() => {
          for (const [z, r, c] of [
            [0.212, 0.111, red],
            [0.23, 0.099, iron],
            [0.255, 0.105, 0xbc2d1b],
            [0.27, 0.103, red],
          ])
            add('pole', 0, 0.564, z, r * 2, 0.019, r * 2, c, 'white', pi / 2);
          add('nut', 0, 0.564, 0.302, 0.088, 0.058, 0.088, 0x693a28, 'white', pi / 2, 0, 0, 'metal');
          ring(0, 0.564, 0.279, 0.091, 0.006, 0x5a2e20);
          for (let i = 0; i < 9; i++)
            box(0.088 * Math.sin(i * 0.698), 0.564 + 0.088 * Math.cos(i * 0.698), 0.28, 0.011, 0.011, 0.012, 0xe84d22);
        });
      });
    if (x < 5) hydrantWater(1.66 - x, [2.146 - x, 6.15 - z]);
    // Equal arc length links lie between two fixed lugs. The road-side
    // cap remains free to unscrew and drop.
    const path = new T.QuadraticBezierCurve3(
      new T.Vector3(0, 0.48, 0.279),
      new T.Vector3(0.206, -0.029, 0.228),
      new T.Vector3(0.217, 0.473, 0.119),
    );
    line(0, 0.48, 0.251, 0, 0.48, 0.286, 0.01, iron);
    line(0.159, 0.473, 0.09, 0.22, 0.473, 0.119, 0.011, iron);
    const links = Math.round(path.getLength() / 0.038);
    for (let i = 0; i <= links; i++) {
      const p = path.getPointAt(i / links),
        t = path.getTangentAt(i / links);
      const yaw = Math.atan2(-t.z, t.x),
        tilt = Math.asin(t.y);
      group(
        p.x,
        p.y,
        p.z,
        yaw,
        () => {
          add('chain', 0, 0, 0, 0.024, 0.014, 0.015, 0x694a31, 'white', i % 2 ? pi / 2 : 0, 0, 0, 'metal');
        },
        1,
        0,
        tilt,
      );
    }
    plane(
      0,
      0.355,
      0.161,
      0.145,
      0.082,
      0xffeedd,
      label('nyc', 'DEP|H-4417', '#dfcbac', '#201912', 'Arial', 2),
      0,
      0,
      -0.12,
    );
    plane(0, 0.263, 0.16, 0.134, 0.04, cream, label('water', 'A.P. SMITH • 1934', null, '#f8c374', 'Arial', 4.8));
  });
}
