import { loft, pipe } from '../assets/profiles.js';
import { hands } from '../time.js';
import { animateParts, add, ball, box, canvas, group, line, pi, plane, pole } from '../render.js';
import { ruthPoster } from '../art/second-walls.js';

const cream = 0xffedcb,
  blue = 0x206089,
  dark = 0x1f2531,
  silver = 0xbfc8c2;
const ink = '#122437',
  yellow = '#ffbd23',
  paper = '#fff2ce';

// Ruth's two-colour relief print. The matching paper birds are drying over the tub.
function bird(c) {
  function cut(col, d) {
    c.fillStyle = col;
    c.fill(new Path2D(d));
  }
  cut(
    yellow,
    'M21 189 L79 143 Q140 80 170 91 C196 64 224 78 226 98 L245 105 L223 111 Q211 171 125 167 L39 205 L65 178 Z',
  );
  cut(
    ink,
    'M59 28 L145 67 Q178 83 167 119 Q149 144 97 127 L122 118 Q93 112 72 91 L106 93 Q76 80 55 54 L94 70 Z',
  );
  cut(yellow, 'M60 18 Q172 54 165 106 Q160 135 99 121 L132 114 Q79 105 67 82 L112 91 Q74 73 48 46 L99 65 Z');
  cut(ink, 'M88 44 Q152 68 154 102 Q145 76 88 44 M91 70 Q134 83 142 103 Z M103 95 L137 105 L130 105 Z');
  cut(paper, 'M195 116 Q207 109 218 115 Q206 113 198 123 Z');
  for (const [r, col] of [
    [8, paper],
    [5, ink],
    [1.5, paper],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(208, 96, r, 0, 2 * pi);
    c.fill();
  }
}

function poster() {
  // Her two-ink print of the bird and the cab: src/art/second-ruth.js.
  group(4.865, 1.889, -1.98, -pi / 2, () => {
    box(0, 0, 0.021, 1.108, 1.58, 0.044, dark);
    plane(0, 0, 0.045, 1.041, 1.514, 0xffffff, ruthPoster(), 0, 0, 0, 'sign');
  });
}

function laundry() {
  canvas('ruthDrying', 252, 220, bird);
  // The line runs along the bath between the two end walls.
  for (const z of [-7.88, -5.757]) {
    ball(4.252, 2.057, z, 0.044, 0.044, 0.044, silver);
    line(4.252, 2.057, z, 4.252, 1.964, -6.787, 0.004, cream);
  }
  for (const k of [-1, 0, 1]) {
    const z = -6.936 + k * 0.333;
    const y = 1.964 + (0.093 * Math.abs(z + 6.787)) / (z < -6.787 ? 1.093 : 1.03);
    for (const s of [-1, 1]) box(4.252 + s * 0.006, y, z, 0.008, 0.074, 0.015, 0xc28349, 'wood', 0, 0, -s * 0.065);
    line(4.252, y + 0.007, z - 0.009, 4.252, y + 0.007, z + 0.009, 0.005, silver);
    // Pivot each cutout on the tail in the clothespin.
    const a = -2.52 + 0.18 * k;
    const y0 = y + 0.1 * Math.sin(a) + 0.097 * Math.cos(a);
    const z0 = z + 0.1 * Math.cos(a) - 0.097 * Math.sin(a);
    plane(4.252, y0, z0, 0.282, 0.246, 0xffffff, 'ruthDrying', -pi / 2, 0, a);
  }
}

function lunch() {
  group(1.89, 0.947, -5.073, 0, () => {
    for (const s of [-1, 1])
      group(s * 0.175, 0, 0, 0.1 * s, () => {
        add('cushion', 0, 0.045, 0, 0.212, 0.09, 0.136, cream);
        for (const a of [-1, 1]) {
          add('pebble', a * 0.108, 0.051, 0, 0.049, 0.084, 0.129, 0xe3c496);
          add(
            pipe(
              'parcelCord',
              [
                [0, 0, -0.05],
                [0, 0.003, -0.064],
                [0, 0.037, -0.068],
                [0, 0.078, -0.064],
                [0, 0.09, -0.043],
                [0, 0.091, 0],
                [0, 0.09, 0.043],
                [0, 0.078, 0.064],
                [0, 0.037, 0.068],
                [0, 0.003, 0.064],
                [0, 0, 0.05],
              ],
              0.0017,
              28,
            ),
            a * 0.049,
            0,
            0,
            1,
            1,
            1,
            0x992526,
          );
        }
        line(-0.102, 0.091, 0, 0.102, 0.091, 0, 0.0016, 0x992526);
      });
    pole(0, 0.022, 0, 0.038, 0.044, blue);
    pole(0, 0.044, 0, 0.034, 0.004, 0xe2a52b);
    line(-0.015, 0.044, -0.01, 0.013, 0.103, -0.083, 0.004, silver);
  });
}

function alarm() {
  // The clock looks down the length of the bed.
  group(-1.528, 0.556, -6.907, -0.84, () => {
    const y = 0.099;
    for (const side of [-1, 1]) {
      line(0.063 * side, 0.003, 0, 0.026 * side, 0.075, 0, 0.007, silver);
      line(0.051 * side, 0.177, 0, 0.032 * side, 0.141, 0, 0.005, silver);
      add(
        loft('alarmBell', [
          [0, 0.033],
          [0.002, 0.035],
          [0.006, 0.034],
          [0.012, 0.03],
          [0.02, 0.026],
          [0.026, 0.019],
          [0.029, 0.009],
          [0.029, 0],
          [0.026, 0],
          [0.023, 0.017],
          [0.013, 0.025],
          [0, 0.031],
        ]),
        0.044 * side,
        0.17,
        0,
        1,
        1,
        1,
        silver,
        'white',
        0,
        0,
        -0.51 * side,
        'metal',
      );
      ball(0.06 * side, 0.199, 0, 0.011, 0.011, 0.011, silver);
    }
    pole(0, 0.182, 0, 0.002, 0.023, silver);
    line(-0.012, 0.192, 0, 0.012, 0.192, 0, 0.007, dark);
    line(0, y, -0.035, 0, y, 0.032, 0.08, blue);
    line(0, y, 0.032, 0, y, 0.036, 0.07, cream);
    for (let k = 0; k < 12; k++) {
      const a = (k * pi) / 6;
      box(Math.sin(a) * 0.059, y + Math.cos(a) * 0.059, 0.037, 0.003, 0.01, 0.002, dark, 'white', 0, 0, -a);
    }
    for (const [period, z, len, width, color] of [
      [60, 0.044, 0.054, 0.0012, 0x94332c],
      [3600, 0.041, 0.052, 0.002, dark],
      [43200, 0.039, 0.037, 0.0028, dark],
    ]) {
      animateParts(
        0,
        y,
        z,
        (m, t) => hands(m, t, period),
        () => line(0, y - 0.006, z, 0, y + len, z, width, color),
      );
    }
    ball(0, y, 0.045, 0.012, 0.012, 0.009, blue);
  });
}

export function ruth() {
  poster();
  laundry();
  lunch();
  alarm();
}
