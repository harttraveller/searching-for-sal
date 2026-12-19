// Lenox Books' seafoam portable. +Z faces the typist. The carriage slides
// along the two continuous rails above the fixed basket and ribbon spools.
import * as T from 'three';
import { add, box, canvas, group, line, pi, plane, pole, ring, shapes } from '../render.js';
import { eased } from '../edges.js';
import { label } from '../props.js';

const enamel = 0x83b8a6,
  mint = 0xafd5bd,
  dark = 0x1c3935,
  rubber = 0x1c2023;
const steel = 0xbfcac5,
  brass = 0xd2ac61;
const rows = ['1234567890-=', 'QWERTYUIOP[]', "ASDFGHJKL;'", 'ZXCVBNM,./'];
const pitch = 0.0195;

function cheek() {
  const s = new T.Shape();
  s.moveTo(-0.116, 0.018);
  s.lineTo(0.116, 0.018);
  s.quadraticCurveTo(0.123, 0.041, 0.105, 0.044);
  s.lineTo(0.018, 0.068);
  s.bezierCurveTo(-0.015, 0.077, -0.012, 0.093, -0.048, 0.093);
  s.lineTo(-0.098, 0.093);
  s.quadraticCurveTo(-0.116, 0.093, -0.116, 0.071);
  s.closePath();
  return new T.ExtrudeGeometry(s, {
    depth: 0.014,
    bevelSegments: 4,
    bevelSize: 0.004,
    bevelThickness: 0.004,
  })
    .rotateY(-pi / 2)
    .translate(0.007, 0, 0);
}

function keyboard() {
  // A single transparent print sheet laid on the coplanar keytops.
  canvas(
    'hermesLegends',
    1200,
    400,
    (c) => {
      c.font = 'bold 48px Arial';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff6da';
      rows.forEach((row, j) =>
        [...row].forEach((letter, i) => c.fillText(letter, 600 + (i - (row.length - 1) / 2) * 100, j * 100 + 52)),
      );
    },
    false,
    240000,
  );
  group(
    0,
    0.047,
    0.055,
    0,
    () => {
      eased(0, -0.008, 0, 0.264, 0.018, 0.112, rubber);
      for (const [j, row] of rows.entries()) {
        const z = pitch * (j - 1.5);
        for (let i = 0; i < row.length; i++) {
          const x = pitch * (i - (row.length - 1) / 2);
          pole(x, 0.005, z, 0.002, 0.01, steel);
          add('cap', x, 0.012, z, 0.018, 0.008, 0.018, dark);
          pole(x, 0.016, z, 0.0083, 0.002, steel, 'white', 'metal');
          pole(x, 0.0173, z, 0.0075, 0.001, 0x204942);
        }
      }
      plane(0, 0.018, 0, 12 * pitch, 4 * pitch, 0xffffff, 'hermesLegends', 0, -pi / 2, 0, 'sign');
      for (const s of [-1, 1]) {
        eased(s * 0.112, 0.01, 0.029, 0.025, 0.014, 0.016, s < 0 ? 0x9b3729 : dark);
        box(s * 0.054, 0.005, 0.049, 0.008, 0.012, 0.008, steel);
      }
      eased(0, 0.014, 0.049, 0.151, 0.011, 0.016, dark, 0, 0, 0, 'porcelain', 'white', 0.32);
    },
    1,
    0.259,
  );
}

export function portable() {
  shapes.hermesCheek ??= cheek();
  for (const s of [-1, 1]) {
    for (const end of [-1, 1]) pole(s * 0.118, 0.005, end * 0.095, 0.012, 0.01, rubber);
    add('hermesCheek', s * 0.141, 0, 0, 1, 1, 1, enamel, 'white', 0, 0, 0, 'porcelain');
    for (let j = 0; j < 4; j++) box(s * 0.152, 0.054, -0.08 + j * 0.009, 0.001, 0.029, 0.003, dark, 'white', 0, 0.26);
  }
  eased(0, 0.013, 0, 0.301, 0.009, 0.239, dark);
  eased(0, 0.022, 0, 0.303, 0.014, 0.241, enamel, 0, 0, 0, 'porcelain');
  eased(0, 0.033, 0.115, 0.282, 0.019, 0.014, mint);
  eased(0, 0.052, -0.061, 0.281, 0.065, 0.117, enamel, 0, 0, 0, 'porcelain');
  eased(0, 0.078, 0, 0.266, 0.026, 0.023, mint, 0, 0.16, 0, 'porcelain');
  plane(
    0,
    0.08,
    0.0124,
    0.069,
    0.012,
    0xffffff,
    label('hermesBadge', 'H E R M E S', '#1e423c', '#efd395', 'Georgia', 6),
    0,
    0.16,
    0,
    'sign',
  );
  keyboard();
  // The radial slots of the type segment converge on the print guide.
  for (let i = -21; i <= 21; i++) {
    const a = i * 0.046;
    line(
      0.064 * Math.sin(a),
      0.087,
      -0.081 + 0.064 * Math.cos(a),
      0.027 * Math.sin(a),
      0.104,
      -0.081 + 0.027 * Math.cos(a),
      0.00085,
      steel,
    );
  }
  for (const s of [-1, 1]) {
    const x = s * 0.092;
    pole(x, 0.09, -0.033, 0.026, 0.011, rubber);
    pole(x, 0.096, -0.033, 0.023, 0.002, dark);
    ring(x, 0.097, -0.033, 0.021, 0.001, steel, pi / 2);
    pole(x, 0.099, -0.033, 0.005, 0.006, brass, 'white', 'metal');
    line(s * 0.07, 0.091, -0.036, s * 0.008, 0.113, -0.056, 0.0021, rubber);
    box(s * 0.009, 0.107, -0.056, 0.003, 0.033, 0.004, steel);
  }
  for (const z of [-0.079, -0.105]) line(-0.145, 0.094, z, 0.145, 0.094, z, 0.005, steel);
}

export function carriage() {
  eased(0, 0.1, -0.092, 0.326, 0.01, 0.039, dark);
  line(-0.163, 0.123, -0.086, 0.163, 0.123, -0.086, 0.018, rubber, 'round');
  line(-0.186, 0.123, -0.086, 0.186, 0.123, -0.086, 0.005, steel);
  for (const s of [-1, 1]) {
    eased(s * 0.157, 0.118, -0.087, 0.014, 0.042, 0.047, enamel, 0, 0, 0, 'porcelain', 'white', 0.28);
    for (const [x, r, w, c] of [
      [0.174, 0.013, 0.006, steel],
      [0.185, 0.017, 0.017, rubber],
      [0.194, 0.01, 0.002, brass],
    ]) {
      add('round', s * x, 0.123, -0.086, 2 * r, w, 2 * r, c, 'white', 0, 0, pi / 2);
    }
    for (let j = 0; j < 24; j++) {
      const a = (j * pi) / 12;
      line(
        s * 0.177,
        0.123 + 0.017 * Math.cos(a),
        -0.086 + 0.017 * Math.sin(a),
        s * 0.193,
        0.123 + 0.017 * Math.cos(a),
        -0.086 + 0.017 * Math.sin(a),
        0.0008,
        dark,
      );
    }
  }
  line(-0.162, 0.124, -0.071, -0.204, 0.158, -0.055, 0.003, steel);
  line(-0.204, 0.158, -0.055, -0.211, 0.159, -0.01, 0.003, steel);
  eased(-0.211, 0.159, -0.005, 0.013, 0.01, 0.031, dark);
  box(0, 0.114, -0.063, 0.305, 0.009, 0.005, steel);
  for (let j = -36; j <= 36; j++) box(j * 0.004, 0.114, -0.06, 0.0005, j % 5 ? 0.003 : 0.007, 0.001, rubber);
  plane(0, 0.16, -0.073, 0.125, 0.076, 0xffffff, 'hermesCard', 0, -0.18);
  line(-0.155, 0.128, -0.063, 0.155, 0.128, -0.063, 0.0016, steel);
  for (const x of [-0.052, 0.052]) line(x - 0.005, 0.128, -0.063, x + 0.005, 0.128, -0.063, 0.0035, dark);
}

// A live card fits the same 34 fixed-pitch columns as the escapement.
export function typeCard() {
  const tex = canvas('hermesCard', 750, 456, () => {}, false, 342000, true);
  const c = tex.image.getContext('2d');
  return (text) => {
    c.fillStyle = '#faf1d7';
    c.fillRect(0, 0, 750, 456);
    c.fillStyle = '#a04835';
    c.fillRect(24, 75, 702, 2);
    c.font = 'bold 19px Georgia';
    c.fillText('L E N O X    B O O K S', 36, 53);
    c.font = 'bold 24px Courier, monospace';
    c.fillStyle = '#292828';
    for (let i = 0; i < text.length; i++) c.fillText(text[i], 110 + (i % 34) * 15.6, 124 + Math.floor(i / 34) * 48);
    tex.needsUpdate = true;
  };
}
