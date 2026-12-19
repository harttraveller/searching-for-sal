import * as T from 'three';
import { add, canvas, shapes, line, box, ball, pole, group, pi } from '../../../render.js';
import { paint, generator } from '../../../toys/kit.js';

// Under the train table: where the children go.
export function den() {
  const r = generator(7121);
  // A folded blanket for a floor, a torch left on, two picture books.
  canvas('denBlanket', 512, 384, (c, w, h) => {
    c.fillStyle = '#903c3b';
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 53) {
      c.fillStyle = '#efc783';
      c.fillRect(x + 9, 0, 11, h);
      c.fillRect(x + 25, 0, 2, h);
      c.fillStyle = '#e2a55370';
      c.fillRect(0, x, w, 9);
      c.fillRect(0, x + 14, w, 2);
    }
    for (let i = 0; i < 512; i += 3) {
      c.fillStyle = '#f8edda32';
      c.fillRect(0, i, w, 1);
      c.fillStyle = '#3a221429';
      c.fillRect(i, 0, 1, h);
    }
  });
  const mat = (shapes.denFolds ??= new T.PlaneGeometry(0.9, 0.7, 32, 36));
  if (!mat.userData.folded) {
    const p = mat.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        z = -p.getY(j);
      p.setXYZ(
        j,
        x + 0.008 * Math.cos(20 * z),
        0.012 + 0.0028 * Math.sin(x * 37 + z * 11) + 0.005 * Math.sin(z * 42) * x,
        z + 0.004 * Math.cos(9 * x),
      );
    }
    mat.computeVertexNormals();
    mat.userData.folded = true;
  }
  group(-2.6, 0, -2.2, 0.12, () => {
    box(0, 0.003, 0, 0.88, 0.006, 0.69, 0x8a3a3a);
    add('denFolds', 0, 0, 0, 1, 1, 1, 0xffffff, 'denBlanket', 0, 0, 0, 'petal');
    for (let j = 0; j < 58; j++) {
      const x = -0.439 + j * 0.0154;
      line(x, 0.011, 0.344, x + 0.007 * Math.cos(j), 0.003, 0.373 + 0.007 * Math.sin(j), 0.0027, 0xe3c39b, 'twig');
    }
  });
  group(-2.35, 0.012, -2.05, 0.7, () => {
    add('pole', 0, 0.016, 0, 0.03, 0.12, 0.03, 0x2a5a8a, 'white', 0, 0, pi / 2, 'metal');
    add('pole', 0.068, 0.016, 0, 0.042, 0.02, 0.042, paint.steel, 'white', 0, 0, pi / 2, 'metal');
    ball(0.079, 0.016, 0, 0.012, 0.03, 0.03, 0xfff0c0, 'white', 'glow');
  });
  for (const [x, z, a, c] of [
    [-2.85, -2.35, 0.4, 0xe6b23a],
    [-2.6, -2.5, -0.3, 0x3a7a4a],
  ]) {
    group(x, 0.012, z, a, () => {
      for (const s of [-1, 1]) {
        box(s * 0.075, 0.003, 0, 0.15, 0.004, 0.2, c, 'white', 0, 0, s * 0.05);
        box(s * 0.073, 0.008, 0, 0.142, 0.006, 0.19, 0xe7d9c1, 'white', 0, 0, s * 0.05);
        const name = 'storybook' + s;
        if (!shapes[name]) {
          const g = (shapes[name] = new T.PlaneGeometry(0.142, 0.19, 12, 2));
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const x = p.getX(i),
              u = 0.5 + x / 0.142;
            p.setXYZ(i, x, 0.014 + 0.003 * s * (u - 0.5) + 0.009 * Math.sin(pi * u), -p.getY(i));
          }
          g.computeVertexNormals();
          canvas(name, 176, 224, (ctx, w, h) => {
            ctx.fillStyle = '#ffeecd';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = s < 0 ? '#537c8d' : '#8badbc';
            ctx.fillRect(12, 16, w - 24, 128);
            ctx.fillStyle = '#ffdf6b';
            ctx.beginPath();
            ctx.arc(82 + 27 * s, 61, 24, 0, pi * 2);
            ctx.fill();
            ctx.fillStyle = '#46623c';
            ctx.beginPath();
            ctx.moveTo(12, 84);
            ctx.quadraticCurveTo(94, 97 + s * 42, 164, 84);
            ctx.lineTo(164, 144);
            ctx.lineTo(12, 144);
            ctx.fill();
            ctx.fillStyle = '#492f21';
            ctx.font = 'italic 15px Georgia';
            ctx.fillText(s < 0 ? 'Up went the sun' : 'and up went Lou!', 20, 177);
            ctx.fillText(s < 0 ? '8' : '9', 83, 209);
          });
        }
        add(name, s * 0.073, 0, 0, 1, 1, 1, 0xffffff, name, 0, 0, 0, 'petal');
      }
    });
  }
  // Crayons, worn to stubs, and one marble that got away.
  for (let k = 0; k < 6; k++)
    group(-2.95 + r(-0.15, 0.15), 0.017, -1.95 + r(-0.12, 0.12), r(0, pi), () => {
      add(
        'pole',
        0,
        0,
        0,
        0.009,
        r(0.03, 0.07),
        0.009,
        [0xc23a2a, 0x2a5a8a, 0xe6b23a, 0x3a7a4a, 0x7a3a6a, 0xd86a2a][k],
        'white',
        0,
        0,
        pi / 2,
      );
    });
  ball(-1.4, 0.008, -2.95, 0.016, 0.016, 0.016, 0x3a86c2, 'white', 'dew');
  ball(-3.7, 0.008, -1.4, 0.016, 0.016, 0.016, 0xd8402a, 'white', 'dew');
  // A red mitten, the left of a pair.
  group(-1.9, 0.004, -1.6, 0.9, () => {
    ball(0, 0.008, 0, 0.09, 0.016, 0.11, 0xb52a24, 'white', 'velvet');
    ball(0.045, 0.008, 0.03, 0.03, 0.014, 0.05, 0xb52a24, 'white', 'velvet');
    box(0, 0.008, -0.06, 0.085, 0.017, 0.03, 0xefe1b6, 'white', 0, 0, 0, 'velvet');
  });
  // Stickers on the underside of the table top, put where only they look.
  const stars = [0xe6b23a, 0xc23a2a, 0x3a86c2, 0x5fae5a, 0xe9e2d0];
  for (let k = 0; k < 26; k++) {
    const x = -2.5 + r(-1.1, 1.1),
      z = -2.15 + r(-0.9, 0.9);
    add('ball', x, 0.835, z, r(0.025, 0.05), 0.002, r(0.025, 0.05), stars[k % 5], 'white', 0, r(0, pi), 0, 'porcelain');
  }
  // A shoebox with a door cut in it, and in it the lost soldier.
  group(-3.3, 0, -2.7, 0.3, () => {
    for (const s of [-1, 1]) {
      if (s > 0) {
        for (const k of [-1, 1]) box(0.15, 0.06, 0.058 * k, 0.004, 0.12, 0.064, 0xd8c8a8, 'white', 0, 0, 0, 'petal');
        box(0.15, 0.099, 0, 0.004, 0.042, 0.052, 0xd8c8a8, 'white', 0, 0, 0, 'petal');
      } else box(-0.15, 0.06, 0, 0.004, 0.12, 0.18, 0xd8c8a8, 'white', 0, 0, 0, 'petal');
      box(0, 0.06, s * 0.09, 0.3, 0.12, 0.004, 0xd8c8a8, 'white', 0, 0, 0, 'petal');
    }
    box(0, 0.121, 0, 0.3, 0.003, 0.18, 0xe0d2b4, 'white', 0, 0, 0, 'petal');
    box(0.171, 0.039, -0.013, 0.004, 0.078, 0.049, 0xc7b294, 'white', 1.04, 0, 0, 'petal');
    group(0.05, 0, 0.02, 0, () => {
      pole(0, 0.012, 0, 0.004, 0.024, 0x2a5a8a, 'white', 'metal');
      ball(0, 0.028, 0, 0.007, 0.008, 0.007, 0xe8c0a0, 'white', 'metal');
      pole(0, 0.037, 0, 0.0045, 0.01, 0x1a1410, 'white', 'metal');
    });
  });
}
