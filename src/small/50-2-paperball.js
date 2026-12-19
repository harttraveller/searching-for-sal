import * as T from 'three';
import { shapes } from '../render.js';
// 50 Hudson, second floor, Artie North's: a page he balled up and threw
// at the basket and missed, lying between the end of the desk and the
// basket. At eight millimetres it is a cave of folded paper with a way in
// where it lies open on the boards, and in it a silverfish, as long as
// the visitor is tall, grazing the size off the inside of the sheet. They
// eat the starch and the glue, not the ink: where it has fed the paper is
// scraped thin and pale in patches with ragged edges, and the typing
// stands out on what is left. Its scales, shed as it goes, lie on the
// paper like spilt mica.
import { add, ball, group, line, pi, plane } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { typed } from '../handwriting.js';
import { cell, found, tag } from './kit-48-50.js';

const page = 0xf1ead8,
  fold = 0xe3dac4,
  silver = 0xb8bcc0;

// The inside of the page, the top of chapter eight, struck through.
cell('p50ball', 1.2, (c, w) => {
  c.font = typed(17);
  const lines = ['EIGHT', '', 'The Giants were down by two in the', 'seventh and Sal had the radio on the', 'sill xxxxxxx xxxxx so the whole block', 'could hear it, or that was the story.', 'Vic said it was so she would not have'];
  lines.forEach((t, i) => c.fillText(t, w * 0.06, 26 + i * 24));
  c.fillRect(w * 0.06, 26 + 3 * 24 - 6, w * 0.8, 1.6);
});

export function paperBall() {
  const bx = -4.05,
    bz = -2.93,
    r = 0.034;
  group(bx, 0, bz, 0.3, () => {
    if (!shapes.foldedNewsprint) {
      const geo = new T.IcosahedronGeometry(1, 4),
        p = geo.attributes.position;
      const triangles = [];
      for (let k = 0; k < p.count; k += 3) {
        const x = p.getX(k),
          y = p.getY(k);
        if ((x > 0.38 && y < 0.32) || y < -0.92) continue;
        for (let j = k; j < k + 3; j++) {
          const u = p.getX(j),
            v = p.getY(j),
            w = p.getZ(j);
          const d = 0.937 + 0.082 * Math.sin(u * 28 + v * 18) * Math.cos(w * 19);
          triangles.push(u * d, Math.max(0.022, 0.764 + v * d), w * d);
        }
      }
      const shell = new T.BufferGeometry();
      shell.setAttribute('position', new T.Float32BufferAttribute(triangles, 3));
      shell.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((triangles.length * 2) / 3), 2));
      shell.computeVertexNormals();
      shapes.foldedNewsprint = shell;
    }
    add('foldedNewsprint', 0, 0, 0, r, r, r, page, 'white', 0, 0, 0, 'petal');
    // The floor of the cave is the sheet itself, its typed side up where
    // it opened, lying across the boards.
    plane(0.004, 0.0009, 0, 0.05, 0.042, page, 'white', 0, -pi / 2, 0.2, 'petal');
    tag('p50ball', 0.004, 0.0013, 0, 0.044, 0.2 - pi / 2, -pi / 2);
    // Where the size has been eaten: pale, scraped, ragged, and round the
    // patches the shed scales.
    for (let k = 0; k < 11; k++) {
      const x = -0.016 + 0.003 * k + 0.002 * Math.sin(k * 3.1),
        z = 0.006 * Math.sin(k * 1.9);
      plane(x, 0.00145, z, 0.0026 + 0.0012 * Math.abs(Math.sin(k)), 0.002, 0xfbf8f0, 'white', 0, -pi / 2, k, 'petal');
    }
    for (let k = 0; k < 40; k++) {
      const a = k * 2.4,
        d = 0.003 + 0.0004 * k;
      plane(
        -0.004 + Math.cos(a) * d,
        0.0016,
        Math.sin(a) * d * 0.8,
        0.00035,
        0.0005,
        k % 2 ? silver : 0xd8dce0,
        'white',
        0,
        -pi / 2,
        a,
        'porcelain',
      );
    }
    // The silverfish, ten millimetres and the shape of a carrot, grazing,
    // its head towards the patch it is on.
    group(-0.006, 0.0019, 0.002, 0.5, () => {
      for (let k = 0; k < 10; k++) {
        const t = k / 9,
          w = 0.0016 * (1 - 0.75 * t) + 0.0003;
        ball(
          0.0045 - t * 0.0085,
          0.0002,
          0,
          0.0007,
          0.00045 + w * 0.12,
          w,
          k % 2 ? silver : 0x9ea2a8,
          'white',
          'porcelain',
        );
      }
      // The head, the antennae long and swept back a little, the three
      // tails, and the legs under the thorax.
      ball(0.0053, 0.0002, 0, 0.0009, 0.0005, 0.0012, 0x8a8a8a, 'white', 'porcelain');
      for (const s of [-1, 1]) {
        line(0.0058, 0.0004, s * 0.0003, 0.0092, 0.0012, s * 0.0028, 0.00004, 0x8a7e6e, 'pole', 'white', 'petal');
        line(0.0092, 0.0012, s * 0.0028, 0.0118, 0.0007, s * 0.0046, 0.00003, 0x8a7e6e, 'pole', 'white', 'petal');
        line(-0.004, 0.0002, s * 0.0002, -0.0088, 0.0004, s * 0.0024, 0.00003, 0x9a9282, 'pole', 'white', 'petal');
        for (let k = 0; k < 3; k++)
          line(
            0.0035 - k * 0.0012,
            0,
            s * 0.0008,
            0.0036 - k * 0.0013,
            -0.0003,
            s * 0.0019,
            0.00005,
            0xb0a490,
            'pole',
            'white',
            'petal',
          );
      }
      line(-0.004, 0.0002, 0, -0.0095, 0.0005, 0, 0.00003, 0x9a9282, 'pole', 'white', 'petal');
    });
    touch(
      -0.006,
      0.002,
      0.002,
      0.006,
      0.06,
      'Look at the silverfish',
      (audio, notify) => {
        notify(
          'A silverfish, grazing the starch size off the inside of the page. It does not eat the ink: where it has fed the paper is scraped thin and pale, and the typing stands out on what is left. It sheds its scales as it goes.',
          9000,
        );
      },
      () => lens.height < 0.02,
    );
  });
  found(
    bx,
    0,
    bz,
    0.03,
    0.0081,
    'small-50-2-ball',
    'Inside the paper ball',
    'Went into a page Artie North threw at his basket and missed, at eight millimetres, and found a silverfish eating the size off chapter eight.',
  );
}
