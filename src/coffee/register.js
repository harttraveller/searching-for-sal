// Village Coffee's register, including the working drawer and float.
import { add, box, line, pi, plane, pole } from '../render.js';
import { eased } from '../edges.js';
import { slide } from '../works.js';
import { banknote } from '../assets/register-print.js';
import { till } from '../assets/cash-register.js';
import { flatSlip } from './sheet.js';
import './words.js';

const enamel = 0x164b4a,
  trim = 0xd6a15c,
  tray = 0x252324;
function front() {
  eased(0, 0.049, 0.216, 0.44, 0.078, 0.018, enamel, 0, 0, 0, 'porcelain');
  for (const y of [0.018, 0.08]) box(0, y, 0.225, 0.426, 0.002, 0.0018, trim, 'white', 0, 0, 0, 'metal');
  for (const s of [-1, 1]) {
    // The brass pull stands proud of the drawer's face.
    add('round', s * 0.063, 0.05, 0.226, 0.027, 0.004, 0.027, trim, 'white', pi / 2, 0, 0, 'metal');
    line(s * 0.063, 0.05, 0.225, s * 0.063, 0.05, 0.245, 0.005, trim, 'pole', 'white', 'metal');
    for (let i = 0; i < 3; i++)
      box(s * 0.123, 0.051 - i * 0.006, 0.225, 0.068 - 0.015 * i, 0.002, 0.002, trim, 'white', 0, 0, 0, 'metal');
  }
  line(-0.067, 0.05, 0.245, 0.067, 0.05, 0.245, 0.007, trim, 'round', 'white', 'metal');
  line(-0.052, 0.05, 0.245, 0.052, 0.05, 0.245, 0.008, 0x462921, 'round', 'white', 'porcelain');
  add('round', 0.184, 0.049, 0.226, 0.032, 0.005, 0.032, trim, 'white', pi / 2, 0, 0, 'metal');
  add('round', 0.184, 0.049, 0.229, 0.021, 0.003, 0.021, 0x948778, 'white', pi / 2, 0, 0, 'metal');
  box(0.184, 0.049, 0.231, 0.003, 0.015, 0.0015, 0x171612);
}

function float() {
  // Five pockets for folded notes and the spring clips that hold them.
  box(0, 0.017, 0.013, 0.416, 0.009, 0.388, tray);
  for (const s of [-1, 1]) box(s * 0.205, 0.037, 0.013, 0.006, 0.042, 0.388, tray);
  for (const z of [-0.177, -0.096, 0.072, 0.203]) box(0, 0.037, z, 0.407, 0.042, 0.006, tray);
  flatSlip('cfFloat', 0, 0.022, -0.137, 0.091, 0xf4ecd6);
  for (let k = 0; k < 5; k++) {
    const x = (k - 2) * 0.08,
      count = [9, 6, 4, 3, 1][k];
    if (k < 4) box(x + 0.04, 0.037, -0.012, 0.004, 0.04, 0.166, tray);
    const top = 0.022 + count * 0.0011;
    box(x, (top + 0.021) / 2, -0.012, 0.066, top - 0.021, 0.154, 0xb7b494);
    plane(x, top + 0.0004, -0.012, 0.154, 0.066, 0xffffff, banknote(k), pi / 2, -pi / 2, 0, 'sign');
    line(x - 0.018, 0.058, -0.094, x + 0.018, 0.058, -0.094, 0.004, trim, 'pole', 'white', 'metal');
    for (const s of [-1, 1])
      line(x + s * 0.01, 0.058, -0.094, x + s * 0.01, top + 0.004, -0.044, 0.0018, trim, 'pole', 'white', 'metal');
    eased(x, top + 0.003, -0.044, 0.028, 0.006, 0.011, trim, 0, 0, 0, 'metal');
  }
  // Loose change in six wells, each with one stack and a few stray coins.
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.067;
    if (i < 5) box(x + 0.0335, 0.037, 0.136, 0.004, 0.04, 0.128, tray);
    const r = [0.012, 0.009, 0.0105, 0.0095, 0.012, 0.012][i];
    const metal = i === 3 || i === 5 ? 0xbb6f42 : 0xc5c3b7;
    for (let j = 0; j < 5; j++) {
      const n = [5 + (i % 4), 2, 1, 3, 1][(j + i * 2) % 5];
      // Keep the change inside the dividers without disturbing the world's random seed.
      const a = x + ((j + i) % 2 ? -0.013 : 0.013) + 0.004 * Math.sin(8 * i + 5 * j);
      const z = 0.093 + j * 0.022 + 0.004 * Math.cos(4 * i + 3 * j);
      for (let k = 0; k < n; k++) pole(a, 0.0225 + k * 0.002, z, r, 0.002, metal, 'white', 'metal');
      pole(a, 0.0217 + n * 0.002, z, r * 0.78, 0.0004, i === 3 || i === 5 ? 0x965833 : 0xaba697, 'white', 'metal');
    }
  }
}

export function coffeeRegister() {
  till(0, 0, 0, 1, enamel, '6.75', 'VILLAGE COFFEE');
  return slide(
    0,
    0.04,
    0.2,
    [0, 0, 0.32],
    {
      title: ['Ring no sale', 'Shut the drawer'],
      sound: 'none',
      kind: 'till',
      time: 0.32,
      reach: 1.5,
      hit: [0, 0.045, 0.214, 0.44, 0.07, 0.02],
      then: (open, audio) => audio.books?.('till', open),
    },
    () => {
      front();
      float();
    },
  );
}
