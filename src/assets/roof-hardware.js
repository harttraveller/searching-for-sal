import { add, box, canvas, group, line, pi, plane, ring } from '../render.js';
import { cutout } from './miniatures.js';
import { loft, pipe } from './profiles.js';

export function clothesClip() {
  // The jaw profile has a recess for the cord, a second for the arbor.
  const jaw = cutout(
    'splitJaw',
    [
      [-0.042, 0.001],
      [-0.031, 0.001],
      [-0.029, 0.005],
      [-0.026, 0.0055],
      [-0.024, 0.001],
      [-0.009, 0.001],
      [-0.007, 0.004],
      [-0.004, 0.006],
      [0.001, 0.007],
      [0.006, 0.005],
      [0.009, 0.002],
      [0.041, 0.011],
      [0.042, 0.016],
      [0.015, 0.015],
      [0.014, 0.013],
      [0.011, 0.013],
      [0.01, 0.015],
      [-0.029, 0.011],
      [-0.042, 0.009],
    ],
    0.015,
  );
  for (const s of [-1, 1]) {
    add(jaw, 0.0075 * s, 0, 0, 1, 1, 1, s > 0 ? 0xd99c5b : 0xe0b175, 'white', 0, s > 0 ? 0 : pi, pi / 2);
  }
  for (const side of [-1, 1])
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const z = sign * (0.006 + j * 0.0015);
        line(0.00751 * side, -0.038, z, 0.00751 * side, 0.011 + j * 0.003, z + 0.003, 0.00018, 0xbc844d, 'twig');
      }
    }
  const wire = [
    [-0.002, 0.0125, 0.014],
    [-0.0088, 0.0125, 0.014],
    [-0.009, 0.009, 0.011],
  ];
  for (let i = 0; i <= 55; i++) {
    const a = (i * pi) / 5;
    wire.push([-0.008 + (0.016 * i) / 55, 0.006 * Math.cos(a), 0.006 * Math.sin(a)]);
  }
  wire.push([0.009, -0.004, -0.007], [0.009, 0.0125, -0.014], [0.002, 0.0125, -0.014]);
  add(pipe('clipCoil', wire, 0.00088, 80, 6), 0, 0, 0, 1, 1, 1, 0x736d64, 'white', 0, 0, 0, 'metal');
}

export function leadPencil(c) {
  add(
    loft(
      'hexPencil',
      [
        [0, 0],
        [0, 0.005],
        [0.125, 0.005],
        [0.125, 0],
      ],
      6,
    ),
    0,
    0,
    0,
    1,
    1,
    1,
    c,
  );
  add(
    loft(
      'cutCedar',
      [
        [0.124, 0.005],
        [0.131, 0.0034],
        [0.138, 0.0011],
      ],
      8,
    ),
    0,
    0,
    0,
    1,
    1,
    1,
    0xf3c587,
  );
  add(
    loft(
      'leadTip',
      [
        [0.137, 0.0012],
        [0.141, 0.0003],
        [0.141, 0],
      ],
      8,
    ),
    0,
    0,
    0,
    1,
    1,
    1,
    0x29262a,
  );
  for (const y of [0.002, 0.004, 0.011, 0.013]) ring(0, y, 0, 0.005, 0.00055, 0xd7ba78, pi / 2);
  line(0, 0.001, 0, 0, 0.014, 0, 0.005, 0xb5996a);
  line(0, -0.006, 0, 0, 0.001, 0, 0.0049, 0xc67461);
}

// Recessed loudspeaker, perforated metal mesh and a back-painted radio dial.
export function radioFace(c) {
  canvas(
    'hudsonMesh',
    384,
    384,
    (ctx, w, h) => {
      ctx.fillStyle = '#31241b';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        ctx.beginPath();
        ctx.arc(192, 192, i, 0, 2 * pi);
        ctx.strokeStyle = i < 60 ? '#161617' : i % 6 ? '#332f2b' : '#756352';
        ctx.stroke();
      }
      for (let j = 0; j < 40; j++)
        for (let i = 0; i < 40; i++) {
          ctx.beginPath();
          ctx.arc(i * 10 + 5 * (j % 2), j * 10, 4.1, 0, 2 * pi);
          ctx.strokeStyle = '#dcbd86';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
    },
    false,
    115200,
  );
  canvas('clearDial', 560, 182, (ctx, w, h) => {
    ctx.fillStyle = '#302720';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffdea0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 25px Georgia';
    for (let i = 0; i <= 50; i++) {
      const x = 36 + i * 9.8;
      ctx.fillRect(x, 60, 2, i % 5 ? 12 : 22);
      ctx.fillRect(x, 92, 2, i % 5 ? 12 : 22);
      if (!(i % 10)) {
        ctx.fillText(88 + i * 0.4, x, 44);
        ctx.fillText([55, 65, 80, 100, 130, 160][i / 10], x, 148);
      }
    }
    ctx.fillStyle = '#ff5b35';
    ctx.fillRect(277, 7, 5, h - 14);
  });
  box(0, 0, 0, 0.272, 0.154, 0.009, c);
  plane(-0.06, 0, 0.005, 0.137, 0.135, 0xffffff, 'hudsonMesh', 0, 0, 0, 'sign');
  for (const x of [-0.129, 0.009]) box(x, 0, 0.006, 0.003, 0.138, 0.004, 0xc8a365);
  for (const y of [-0.068, 0.068]) box(-0.06, y, 0.006, 0.138, 0.003, 0.004, 0xc8a365);
  box(0.071, 0.038, 0.006, 0.114, 0.049, 0.006, 0xc99e57);
  plane(0.071, 0.038, 0.01, 0.109, 0.043, 0xffffff, 'clearDial', 0, 0, 0, 'sign');
  for (const s of [-1, 1]) {
    const x = 0.071 + s * 0.032;
    for (const [z, r, col] of [
      [0.004, 0.024, 0xc8ad78],
      [0.01, 0.021, 0x2e2420],
      [0.018, 0.021, 0x44352c],
      [0.023, 0.015, 0xccac68],
    ]) {
      line(x, -0.029, z, x, -0.029, z + 0.006, r, col);
    }
    box(x + 0.006 * s, -0.018, 0.029, 0.002, 0.008, 0.001, 0xffffdd, 'white', 0, 0, -0.43 * s);
    for (let j = -3; j <= 3; j++) {
      const a = j * 0.54;
      box(
        x + 0.028 * Math.sin(a),
        -0.029 + 0.028 * Math.cos(a),
        0.005,
        0.001,
        0.003,
        0.001,
        0x644229,
        'white',
        0,
        0,
        -a,
      );
    }
  }
}
