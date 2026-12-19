// Bakelite superhet on Luca's shelf. The dial backing is the pilot lamp.
import { add, box, canvas, capture, group, line, pi, plane, ring } from '../render.js';
import { eased } from '../edges.js';

export function tableRadio(x, y, z) {
  const cream = 0xf2dfb2,
    brown = 0x562c1c,
    gold = 0xd39a55;
  canvas(
    'lucaScale',
    840,
    156,
    (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#fff2c8';
      c.font = 'bold 32px Georgia';
      c.textAlign = 'center';
      for (let j = 0; j <= 60; j++) c.fillRect(42 + j * 12.6, 74, 3, j % 5 ? 12 : 29);
      ['55', '60', '70', '80', '90', '100', '120', '140', '160'].forEach((n, i) => c.fillText(n, 42 + i * 94.5, 59));
      c.font = 'bold 20px Georgia';
      c.fillText('B R O A D C A S T     •     K I L O C Y C L E S', 420, 136);
      c.fillStyle = '#ff5b32';
      c.fillRect(316, 9, 5, 112);
    },
    false,
    131040,
  );
  let dial;
  group(x, y, z, pi / 2, () => {
    for (const s of [-1, 1]) eased(0.091 * s, 0.006, 0, 0.038, 0.012, 0.109, 0x281c14);
    eased(0, 0.089, 0, 0.27, 0.161, 0.147, brown, 0, 0, 0, 'porcelain', 'white', 0.18);
    eased(0, 0.089, 0.063, 0.245, 0.136, 0.034, gold, 0, 0, 0, 'lit', 'white', 0.38);
    eased(0, 0.089, 0.067, 0.239, 0.13, 0.03, 0x361d19, 0, 0, 0, 'lit', 'white', 0.38);
    const face = 0.084;
    dial = capture(() => box(0, 0.126, face, 0.207, 0.04, 0.004, 0x4c341a, 'white', 0, 0, 0, 'glow'));
    plane(0, 0.126, face + 0.0022, 0.205, 0.038, 0xffffff, 'lucaScale', 0, 0, 0, 'sign');
    for (const s of [-1, 1]) {
      const a = s * 0.084;
      for (const [r, b, c] of [
        [0.022, 0.086, gold],
        [0.019, 0.092, brown],
        [0.016, 0.098, cream],
      ])
        add('round', a, 0.064, b, r * 2, 0.009, r * 2, c, 'white', pi / 2);
      ring(a, 0.064, 0.103, 0.012, 0.001, gold);
      box(a + 0.004 * s, 0.073, 0.103, 0.002, 0.011, 0.001, brown, 'white', 0, 0, -s * 0.41);
    }
    for (let j = -12; j <= 12; j++) line(j * 0.0043, 0.035, 0.083, j * 0.0043, 0.095, 0.083, 0.00085, 0x876744);
    for (let j = -4; j <= 4; j++) eased(0, 0.065 + j * 0.007, 0.086, 0.115 - j * j * 0.0008, 0.003, 0.006, cream);
    for (let j = -6; j <= 6; j++) box(j * 0.012, 0.082, -0.074, 0.005, 0.073, 0.002, 0x261a17);
  });
  return dial;
}
