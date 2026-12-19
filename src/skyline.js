import { label } from './block.js';
import { walkHead } from './street-furniture.js';
import { whiteHorse } from './neighbors.js';
import { skyPaint, hourSky, hourUniforms } from './weather.js';
import { farZ } from './photography.js';
import { solarTime } from './render.js';
import { horizon, distantTank } from './horizon.js';
import { acrossCorner } from './city/across.js';
import * as T from 'three';
import { box, add, plane, canvas, line, group, rand, pick, scene, pi, textures, shapes } from './render.js';
import { streetBlades } from './assets/skyline/street-blades.js';

function tankShape() {
  shapes.tankCap ??= new T.CylinderGeometry(0.052, 0.5, 1, 40);
}

// Every tower is solid. Window spacing is evaluated in metres, independent
// of the size of the tower or the street's position relative to it.
export function skyline() {
  const palette = [0xc8a189, 0xa27568, 0xa0837a, 0xbda38b, 0x877f7b, 0x635c5d, 0xb68d6e];
  function tower(x, z, w, d, y, h, col, style = 'city') {
    box(x, y + h * 0.5, z, w, h, d, col, 'white', 0, 0, 0, style);
  }
  tankShape();
  for (const dir of [-1, 1]) {
    moreStreet(dir);
    // Receding cross streets, gaps at intersections, staggered roof lines.
    // The pavement beyond each crossing ends at the next corner.
    const start = dir < 0 ? 31.19 : 25.29;
    // The roadway past the crossing; the ground either side of it is the
    // far city's (far/river.js).
    // Continue at the grade of the cross street. The old slab was below
    // the cars and had no markings or lamp pools beyond the first block.
    tower(5.65, dir * (start + 106), 21, 212, -0.314, 0.19, 0x615751, 'ledge');
    for (let s of [-1, 1])
      for (let j = 0; j < 13; j++) {
        const x = 5.5 + s * (17.65 + rand(-0.5, 2.8)),
          z = dir * (dir < 0 ? 36 + j * 11.4 : 31 + j * 11.4),
          h = rand(8.94, j < 4 ? 14.65 : j < 10 ? 13.61 : 18.22);
        if (j % 5 === 1 && j !== 1) continue;
        if (j === 1) {
          tower(x + s * 2.74, z, 16.23, 10.19, 0, h * 0.82, 0x815c48);
          tower(x + s * 2.74, z, 16.73, 10.51, h * 0.82, 0.45, 0x504642, 'ledge');
          continue;
        }
        // The corner house past each crossing is built whole in city/across.js.
        if (j === 0) acrossCorner(x, z, dir, s, h, pick(palette));
        else {
          tower(x, z, 15, 10.8, 0, h, pick(palette));
          tower(x, z, 15.45, 11, h, 0.78, 0x574943, 'ledge');
        }
        if (j) dress(x, z, dir, s, j, h);
        if (j < 5) {
          for (let dy = 3.42; j && dy < h - 0.4; dy += 3.17) {
            tower(x, z, 15.21, 11, dy, 0.127, 0x755b48, 'ledge');
          }
          if (j) tower(x, z, 15.5, 11.05, 3.26, 0.35, 0x413c3b, 'ledge');
          if (j === 4 && dir === -1 && s === -1) whiteHorse(x + 7.535, z);
          else corner(x, z, dir, s, j, h);
        }
        if ((j + (s === -1 ? 2 : 0) + (dir === -1 ? 1 : 0)) % 4 === 0)
          distantTank(x + s * 1.928, z - 0.934, h + 0.722, j < 5);
        else {
          tower(x + s * 3.664, z + dir * 2.24, 3.459, 4.278, h, 2.244, 0x735c4b, 'ledge');
          for (let k = 0; k < 3; k++)
            tower(
              x - s * 4.41,
              z + dir * (0.751 + k * 0.45),
              0.341,
              0.291,
              h + 0.418,
              1.314,
              0x734331,
              'ledge',
            );
        }
      }
    // Cars thin out along the next two stretches beyond the intersection.
    for (let j = 0; j < 12; j++) {
      const x = (j % 3 ? 3.4 : 7.96) + 0.25 * Math.sin(j * 35);
      parked(x, dir * (start + 70 + j * 9.1 + (j > 6 ? 8 : 0)), Math.PI,
        [0x543939, 0x292c33, 0x777574, 0xc49647, 0x49585b][j % 5], j % 3, false);
    }
    // Two avenue lanes well beyond the walkable block. Keep the
    // sightline between the cars open all the way to the towers.
    for (let j = 0; j < 32; j++) {
      const z = dir * rand(32, 88),
        x = rand(1.6, 9.4),
        c = pick([0x302d2b, 0xe19327, 0x8c7474, 0x273947]);
      // Still consume the original placement samples for the distant
      // towers, while leaving gaps between cars outside this block.
      if (j >= 10) continue;
      const X = (j % 2 ? 8.546 : 4.376) + 0.036 * (x - 5);
      const Z = dir * ((dir < 0 ? 35.47 : 29.651) + Math.floor(j / 2) * 8.946 + Math.abs(z) * 0.024);
      const taxi = c === 0xe19327;
      parked(X, Z, pi, taxi ? 0xffad1a : j === 3 ? 0xb7c1c2 : c, taxi ? 0 : j % 3, taxi);
    }
    for (let s of [-1, 1]) {
      const x = 5.6 + s * 5.3,
        z = dir * (dir < 0 ? 23.71 : 17.78);
      tower(x, z, 0.145, 0.145, -0.1, 5.795, 0x332f2e, 'ledge');
      if (s === dir) streetBlades(x, z, dir);
      walkHead(x, z, s);
      tower(x - 1.59 * s, z, 3.23, 0.115, 5.47, 0.071, 0x292829, 'ledge');
      line(x, 4.86, z, x - s * 1.11, 5.448, z, 0.058, 0x352e26);
      tower(x - s * 3, z, 0.389, 0.375, 4.39, 1.094, 0xd07c19, 'ledge');
      for (let j = 0; j < 3; j++)
        add(
          'pole',
          x - s * 3,
          4.606 + j * 0.312,
          z - dir * 0.225,
          0.238,
          0.144,
          0.238,
          j === 2 ? 0xff3311 : 0x25221c,
          'white',
          pi / 2,
          0,
          0,
          j === 2 ? 'glow' : 'ledge',
        );
    }
    for (let j = 0; j < 8; j++)
      box(2.27 + j * 0.968, -0.115, dir * (dir < 0 ? 23.9 : 18.03), 0.54, 0.007, 1.63, 0xe7dbc7);
  }
  horizon();
}

// What the houses past the crossings wear on the street front, from their
// own numbers (never the global rand(), which places the cars and towers
// after them): a cornice, a shop band and its window, a front fire escape
// on some, an awning on others.
let dressSeed = 1;
const hr = () => (dressSeed = (Math.imul(dressSeed, 1664525) + 1013904223) >>> 0) / 4294967296;
const cornices = [0xd8c5a6, 0x4a3e38, 0x2f2a28, 0xcbb593, 0x6e5a48, 0xe4d6bc];
const fronts = [0x2c2626, 0x3b2f28, 0x22282e, 0x4a2b25, 0x2c3a33, 0x5d2f28];
function dress(x, z, dir, s, j, h) {
  dressSeed = 7919 + j * 31 + (dir + 1) * 17 + (s + 1) * 5;
  hr();
  const fx = x - s * 7.5;
  const c = cornices[Math.floor(hr() * cornices.length)];
  // The cornice over the front, and its frieze.
  trim(fx - s * 0.25, h - 0.42, z, 0.55, 0.62, 11.3, c);
  trim(fx - s * 0.12, h - 0.95, z, 0.26, 0.42, 11.0, c);
  for (let k = -3; k <= 3; k++) trim(fx - s * 0.3, h - 0.85, z + k * 1.6, 0.42, 0.3, 0.22, c);
  if (j >= 5) {
    // The shop at the foot: a painted band, its window, lit after dusk.
    const f = fronts[Math.floor(hr() * fronts.length)];
    trim(fx - s * 0.12, 1.75, z, 0.24, 3.6, 10.6, f);
    trim(fx - s * 0.2, 3.3, z, 0.12, 0.5, 9.8, 0xd9c79f);
    trim(fx - s * 0.26, 1.55, z + 0.8, 0.04, 2.1, 6.4, 0xff0000 | (40 + Math.floor(hr() * 180)));
    if (hr() < 0.5) {
      const a = [0x7a2a24, 0x2a4a3a, 0x2c3550, 0x8a6a2a][Math.floor(hr() * 4)];
      box(fx - s * 0.75, 2.95, z + 0.8, 1.4, 0.06, 6.8, a, 'white', 0, 0, s * 0.42, 'ledge');
      trim(fx - s * 1.38, 2.6, z + 0.8, 0.05, 0.45, 6.8, a);
    }
  }
  if (j >= 3 && hr() < 0.45) {
    // A fire escape down the front: a platform and a rail at each storey.
    for (let y = 3.3 + 3.17; y < h - 1.2; y += 3.17) {
      trim(fx - s * 0.55, y, z - 1.6, 1.1, 0.07, 4.6, dark);
      trim(fx - s * 1.08, y + 0.5, z - 1.6, 0.04, 0.04, 4.6, dark);
      trim(fx - s * 1.08, y + 0.95, z - 1.6, 0.05, 0.05, 4.6, dark);
      for (const t of [-1, 1]) trim(fx - s * 1.08, y + 0.48, z - 1.6 + t * 2.28, 0.04, 0.95, 0.04, dark);
      const xx = fx - s * 0.58;
      for (let k = 0; k < 13; k++) {
        const t = (k + 0.5) / 13;
        trim(xx, y - 3.17 * t, z - 3.29 + 3.38 * t, 0.678, 0.058, 0.278, dark);
      }
      for (const side of [-1, 1]) {
        const u = xx + side * 0.333;
        for (const dy of [-0.049, 0.878])
          line(u, y + dy, z - 3.29, u, y + dy - 3.17, z + 0.09, 0.034, dark, 'box', 'white', 'ledge');
        for (const t of [0, 0.33, 0.67, 1])
          trim(u, y + 0.418 - 3.17 * t, z - 3.29 + 3.38 * t, 0.045, 0.963, 0.045, dark);
      }
    }
  }
}

// The far block shares its silhouettes with the vehicles on Hudson Street.
// These instances need no collision proxies, engine parts or tire treads.
const dark = 0x222027,
  silver = 0xc9bda8,
  warm = 0xffcc79;
function trim(x, y, z, w, h, d, c, rx = 0, mode = 'ledge') {
  box(x, y, z, w, h, d, c, 'white', 0, rx, 0, mode);
}
function parked(x, z, yaw, c, type, taxi) {
  group(x, -0.12, z, yaw, () => {
    const suffix = type === 1 ? 'W' : type === 2 ? 'C' : '';
    for (const panel of ['bonnet', 'flank', 'nose', 'tail', 'roof' + suffix])
      add(panel, 0, 0, 0, 1, 1, 1, c, 'white', 0, 0, 0, 'metal');
    for (const panel of ['windows', 'sideglass'])
      add(panel + suffix, 0, 0, 0, 1, 1, 1, 0xffffff, 'carGlass', 0, 0, 0, 'glass');
    trim(0, 0.247, 0, 1.638, 0.157, 4.48, dark);
    trim(0, 0.008, 0, 1.824, 0.004, 4.533, 0x2d2522);
    trim(0, 0.528, 2.418, 0.923, 0.291, 0.031, dark);
    for (let y of [0.438, 0.531, 0.624]) trim(0, y, 2.439, 0.874, 0.016, 0.011, silver);
    trim(0, 0.318, 2.419, 1.53, 0.035, 0.042, silver);
    trim(0, 0.354, -2.472, 1.57, 0.041, 0.029, silver);
    for (const t of [-1, 1]) {
      trim(0, 0.413, t > 0 ? 2.461 : -2.492, 0.34, 0.148, 0.019, 0xe6a539);
      const plate = taxi ? 'T5386C' : type === 2 ? 'MLH 4710' : type === 1 ? 'JGN 3014' : 'KXA 1165';
      plane(
        0,
        0.413,
        t > 0 ? 2.471 : -2.502,
        0.332,
        0.145,
        0xffffff,
        label('parked-' + plate, 'NEW YORK|' + plate, '#edad42', '#1d202b', 'Arial', 2.29),
        t > 0 ? 0 : pi,
        0,
        0,
        'label',
      );
      for (const seam of [-1.009, -0.132, 0.923]) {
        const z = seam === -0.132 && type === 2 ? -0.55 : seam;
        const u = t * (seam < 0.7 ? 0.942 : 0.938);
        line(u - t * 0.017, 0.301, z, u, 0.779, z, 0.007, dark, 'box', 'white', 'ledge');
        line(u, 0.779, z, u - t * 0.009, 0.852, z, 0.007, dark, 'box', 'white', 'ledge');
        if (seam < 0 && (type !== 2 || seam > -0.8)) trim(u, 0.792, z + 0.123, 0.024, 0.032, 0.157, silver);
      }
      trim(t * 0.891, 0.967, 0.767, 0.223, 0.121, 0.158, c);
      trim(t * 0.916, 0.842, -0.062, 0.021, 0.038, 2.698, silver, 0.03);
      box(t * 0.805, 1.176, type === 2 ? -0.55 : -0.214, 0.057, 0.541, 0.097, dark, 'white', 0, 0, t * 0.264, 'ledge');
      trim(t * 0.583, 0.593, 2.401, 0.381, 0.151, 0.049, 0xd8d4c8);
      trim(t * 0.594, 0.612, -2.444, 0.361, 0.163, 0.058, 0x8a1d14);
      for (const u of [-1, 1]) {
        for (const [X, r, w, col] of [
          [0.838, 0.673, 0.233, 0x17181b],
          [0.957, 0.41, 0.015, silver],
          [0.968, 0.25, 0.018, 0x3a3533],
        ])
          add('pole', t * X, 0.337, 1.454 * u, r, w, r, col, 'white', 0, 0, pi / 2, 'ledge');
      }
      if (taxi) trim(t * 0.949, 0.648, 0, 0.011, 0.067, 2.024, dark);
      if (type === 1) trim(0, 1.639, -0.593 + 0.586 * t, 1.317, 0.087, 0.089, dark);
    }
    if (taxi) {
      trim(0, 1.583, -0.143, 0.764, 0.131, 0.449, dark);
      trim(0, 1.689, -0.143, 0.689, 0.154, 0.317, warm, 0, 'glow');
    }
  });
}

const storefronts = [
  ['MONTROSE   •   BAKERY', 0x324d42, '#905637'],
  ['ORCHARD   HARDWARE', 0x8e3726, '#764929'],
  ['PERLA    TRATTORIA', 0x8e3427, '#c67535'],
  ['FULTON    OPTICAL', 0x263644, '#425767'],
  ['PAPER    &    INK', 0x5e3945, '#907753'],
  ['HARBOR   CLEANERS', 0x305954, '#748f8b'],
  ['VILLAGE    ANTIQUES', 0x503831, '#956440'],
  ['BROOME     FLORAL', 0x355344, '#466853'],
  ['PETIT   DÉJEUNER', 0x343a46, '#bd955f'],
  ['SANTOS    FRAMING', 0x373e25, '#614337'],
  ['DOROTHY’S    PIES', 0x733729, '#844331'],
  ['EDWARDS    PHARMACY', 0x215554, '#577171'],
  ['BOULEVARD    PRINT', 0x323045, '#7e5a6d'],
  ['M. TSUI   •   TAILOR', 0x3b3031, '#807264'],
  ['THE    LAST   WORD', 0x531c21, '#573b26'],
  ['PRIMROSE    WINES', 0x39283e, '#62422c'],
];
// Painted stock and lamps sit behind the three-dimensional bay frames.
// Each window uses a separate stream so it never moves trees or cars.
function display(id) {
  const key = 'windowBay' + id;
  if (textures[key]) return key;
  const [title, colour, back] = storefronts[id];
  let seed = id + 19;
  const next = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  canvas(key, id < 8 ? 640 : 480, id < 8 ? 288 : 216, (g, w, h) => {
    if (id >= 8) {
      g.scale(0.75, 0.75);
      w = 640;
      h = 288;
    }
    const fade = g.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, '#191620');
    fade.addColorStop(0.59, back);
    fade.addColorStop(1, '#473525');
    g.fillStyle = fade;
    g.fillRect(0, 0, w, h);
    // Each of the eight windows has the stock of the trade shown above it.
    const disk = (x, y, a, b, c, angle = 0) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, a, b, angle, 0, pi * 2);
      g.fill();
    };
    if (id >= 8) {
      for (let r = 0; r < 3; r++) {
        let y = 128 + r * 60;
        g.fillStyle = '#402719';
        g.fillRect(0, y, w, 7);
        for (let i = 0, x = -3; x < w; i++) {
          const dx = 16 + next() * 35;
          g.fillStyle = ['#813330', '#2d5748', '#b9754a', '#e9cd94', '#7a8ca3'][Math.floor(next() * 5)];
          const dy = 10 + next() * 20;
          if (id === 8 || id === 10)
            disk(x + dx * 0.5, y - 10, dx * 0.45, 9 + next() * 6, next() > 0.5 ? '#9c4f1c' : '#edad49');
          else if (id === 15) {
            g.fillStyle = next() > 0.5 ? '#482626' : '#133325';
            g.fillRect(x + 8, y - 37, 18, 37);
            g.fillRect(x + 14, y - 52, 6, 18);
            g.fillStyle = '#e5c994';
            g.fillRect(x + 8, y - 21, 18, 14);
          } else {
            g.fillRect(x, y - dy - 16, dx - 3, dy + 16);
            g.fillStyle = '#ede6cb';
            g.fillRect(x + 3, y - dy - 10, dx - 8, id === 9 ? dy : 5);
          }
          x += Math.max(id === 15 ? 29 : 14, dx);
        }
      }
    } else if (id === 3) {
      g.fillStyle = '#233242';
      g.fillRect(0, 72, w, 216);
      for (let k = 0; k < 5; k++) {
        const x = 65 + k * 128;
        g.strokeStyle = '#ecd29b';
        g.lineWidth = 4;
        for (let t of [-1, 1]) {
          g.beginPath();
          g.ellipse(x + 22 * t, 169, 21, 17, 0, 0, pi * 2);
          g.stroke();
          g.fillStyle = '#485c65';
          g.fillRect(x + 23 * t - 12, 213, 28, 52);
        }
      }
    } else if (id === 2) {
      for (let k = 0; k < 4; k++) {
        g.fillStyle = '#492622';
        g.fillRect(k * 164, 61, 37, 190);
        g.fillStyle = '#f8dab2';
        g.fillRect(k * 164 + 37, 213, 96, 68);
        g.fillStyle = '#92362a';
        g.fillRect(k * 164 + 58, 213, 42, 68);
        g.fillStyle = '#203121';
        g.fillRect(k * 164 + 92, 181, 13, 32);
        g.fillRect(k * 164 + 96, 171, 5, 12);
        disk(k * 164 + 58, 201, 5, 16, '#fff2a4');
      }
    } else if (id === 5) {
      g.fillStyle = '#332930';
      g.fillRect(0, 129, w, 7);
      for (let i = 0; i < 15; i++) {
        const x = i * 44;
        g.fillStyle = ['#c6cbcf', '#556378', '#813c34', '#decb9d'][Math.floor(next() * 4)];
        g.fillRect(x, 154, 38, 76 + next() * 47);
        disk(x + 19, 157, 19, 13, g.fillStyle);
        g.fillStyle = '#342c32';
        g.fillRect(x + 17, 132, 4, 17);
      }
    } else if (id === 6) {
      for (let k = 0; k < 7; k++) {
        const x = k * 93 + 43,
          y = 119 + next() * 39;
        g.fillStyle = '#491c16';
        g.fillRect(x - 31, y, 62, 166);
        disk(x, y, 31, 33, '#622d20');
        disk(x, y + 5, 24, 24, '#ebc782');
        g.fillStyle = '#201918';
        g.fillRect(x - 2, y - 11, 4, 19);
        g.fillRect(x, y + 5, 16, 3);
        g.fillStyle = '#d49453';
        g.fillRect(x - 2, y + 38, 4, 57);
        disk(x, y + 89, 9, 11, '#d6a54c');
      }
    } else if (id === 7) {
      for (let k = 0; k < 23; k++) {
        const x = k * 29,
          y = 154 + next() * 73;
        g.fillStyle = '#433225';
        g.fillRect(x - 12, y, 23, 134);
        for (let j = 0; j < 16; j++) {
          disk(
            x + next() * 43 - 22,
            y + next() * 50 - 23,
            9,
            24,
            j % 2 ? '#39664f' : '#6e8547',
            next() * 2 - 1,
          );
          if (j % 2)
            disk(
              x + next() * 48 - 24,
              y - next() * 37,
              10,
              10,
              ['#c04526', '#eb9d72', '#ffecd4', '#ffd145'][k % 4],
            );
        }
      }
    } else
      for (let j = 0; j < 3; j++) {
        const y = 251 - j * (id === 0 ? 32 : 39);
        for (let x = 11; x < 620; x += id === 0 ? 49 : 13) {
          const height = next() * 27 + 4;
          if (id === 0) disk(x, y - 10, 23, 12, j % 2 ? '#9d5828' : '#d3954c', -0.2);
          else {
            g.fillStyle = ['#cc904e', '#d9ae83', '#c0472a', '#38383b', '#ffcd77', '#435c51'][
              (6 * next()) | 0
            ];
            g.fillRect(x, y - height, next() * 10 + 4, height);
          }
        }
        g.fillStyle = '#372921';
        g.fillRect(0, y, w, 6);
        g.fillStyle = '#937449';
        g.fillRect(0, y + 6, w, 3);
      }
    const lamps = [4, 2, 4, 3, 5, 3, 3, 2][id];
    for (let j = 0; j < lamps; j++) {
      const x = ((j + 0.5) * 640) / lamps,
        y = 86 + next() * 28;
      const halo = g.createRadialGradient(x, y, 0, x, y, 83);
      halo.addColorStop(0, '#ffe298d4');
      halo.addColorStop(1, '#ed8f2300');
      g.fillStyle = halo;
      g.fillRect(x - 84, y - 84, 168, 168);
      g.fillStyle = '#282222';
      g.fillRect(x - 2, 0, 4, y);
      g.beginPath();
      g.arc(x, y, 18, pi, 2 * pi);
      g.fill();
      g.fillStyle = '#fff1b1';
      g.fillRect(x - 15, y, 30, 6);
    }
    g.fillStyle = '#b8d7f422';
    for (const x of [21, 252, 487]) {
      g.beginPath();
      g.moveTo(x, 41);
      g.lineTo(x + 128, 41);
      g.lineTo(x + 22, h);
      g.lineTo(x - 40, h);
      g.fill();
    }
    g.fillStyle = '#' + colour.toString(16);
    g.fillRect(0, 0, w, 59);
    g.fillStyle = '#ffeaba';
    g.textAlign = 'center';
    g.font =
      id % 3 === 0 ? 'bold 42px Arial' : id % 3 === 1 ? 'bold 41px Georgia' : 'italic bold 42px Georgia';
    g.fillText(title, w / 2, 44, w - 39);
    g.fillRect(0, 55, w, 3);
  });
  return key;
}
function bay(width, id, shade, quiet = false) {
  const paint = storefronts[id][1];
  trim(0, 1.611, 0.016, width, 3.21, 0.058, paint);
  plane(0, 1.814, 0.055, width - 0.306, 2.618, 0xffffff, display(id), 0, 0, 0, 'label');
  trim(0, 0.48, 0.124, width, 0.112, 0.269, 0xc4a575);
  for (const k of [-1, 1]) trim(k * (width / 2 - 0.071), 1.511, 0.118, 0.131, 3.022, 0.192, paint);
  const count = width > 6 ? 5 : 4;
  for (let j = 1; j < count; j++) trim(width * (j / count - 0.5), 1.539, 0.098, 0.065, 2.079, 0.091, paint);
  trim(0, 2.59, 0.142, width, 0.088, 0.231, 0xd6b977);
  if (quiet) {
    trim(0, 2.867, 0.091, width - 0.13, 0.54, 0.074, paint);
    for (let j = -2; j <= 2; j++)
      trim(j * width * 0.187, 2.883, 0.149, width * 0.169, 0.277, 0.038, 0x302b35);
  }
  if (shade) {
    trim(0, 2.467, 0.519, width - 0.023, 0.069, 0.91, paint, 0.285);
    trim(0, 2.249, 0.948, width - 0.023, 0.191, 0.083, paint);
    if (id % 3 === 1 || id === 2) {
      for (let j = 0; j < 10; j++) {
        const x = width * ((j + 0.5) / 10 - 0.5);
        trim(x, 2.473, 0.519, width * 0.044, 0.071, 0.912, 0xf7d6a4, 0.285);
        trim(x, 2.249, 0.956, width * 0.043, 0.191, 0.082, 0xf7d6a4);
      }
    }
  }
}
function corner(x, z, dir, s, j, h) {
  const id = ((dir > 0 ? 4 : 0) + (s > 0 ? 2 : 0) + j) % 8;
  if (j === 0 || j === 2) {
    const angle = dir < 0 ? 0 : pi;
    group(x, 0, z - dir * 5.413, angle, () => {
      for (let t of [-1, 1])
        group(3.731 * t, 0, 0, 0, () => bay(7.451, (id + (t > 0 ? 1 : 0)) % 8, j === 0 || t === 1, j !== 0));
      if (j !== 0) return;
      // A switchback fire escape, short enough to leave the corner glazing clear.
      for (let i = 0; i < Math.min(4, Math.floor((h - 3.53) / 3.17)); i++) {
        group(1.392, 3.476 + i * 3.17, 0.511, 0, () => {
          trim(0, 0, 0, 4.745, 0.093, 0.941, dark);
          trim(0, 0.883, 0.441, 4.779, 0.069, 0.056, dark);
          for (let k = -8; k <= 8; k++) trim(0.287 * k, 0.444, 0.446, 0.038, 0.888, 0.036, dark);
          const slope = i % 2 ? -1 : 1;
          for (const t of [-1, 1]) {
            for (const dy of [-0.036, 0.874])
              line(
                -1.842 * slope,
                dy,
                t * 0.36,
                1.842 * slope,
                3.17 + dy,
                t * 0.36,
                0.028,
                dark,
                'box',
                'white',
                'ledge',
              );
            for (let k = 0; k < 6; k++)
              trim((k / 5 - 0.5) * 3.684 * slope, 0.427 + k * 0.634, t * 0.36, 0.036, 0.922, 0.039, dark);
          }
          for (let k = 0; k < 15; k++) {
            const t = (k + 0.5) / 15;
            trim((t - 0.5) * 3.684 * slope, 3.17 * t, 0, 0.258, 0.053, 0.756, dark);
          }
        });
      }
    });
  }
  group(x - s * 7.512, 0, z, (-s * pi) / 2, () => {
    for (const t of [-1, 1])
      group(2.681 * t, 0, 0, 0, () => bay(5.349, 8 + ((id + 4 + (t > 0 ? 1 : 0)) % 8), j < 3 && t < 0, j !== 0));
  });
}
function moreStreet(dir) {
  const start = dir < 0 ? 31.26 : 25.36;
  // Carry the centre stripe through a second crossing and on into haze.
  for (let j = 0; j < 34; j++) {
    if (j === 10 || j === 22) continue;
    trim(5.65, -0.12, dir * (start + 2.7 + 5.8 * j), 0.127, 0.009, 2.7, 0xdad1bb);
  }
  for (let crossing of [61, 131]) {
    for (let k = -4; k <= 4; k++)
      for (let end of [-1, 1])
        trim(5.65 + 0.87 * k, -0.12, dir * (start + crossing + end * 3.8), 0.46, 0.012, 1.51, 0xede3ce);
  }
  for (const s of [-1, 1]) {
    const x = 5.65 + s * 5.142;
    // Extend the sidewalk to meet the varying building setbacks.
    trim(5.65 + s * 9.432, -0.114, dir * (start + 30), 10.427, 0.178, 60, 0xb9aaa0);
    for (const [distance, span] of [[98, 66], [163, 56]])
      trim(5.65 + s * 9.432, -0.114, dir * (start + distance), 10.427, 0.178, span, 0xa79b8f);
    for (let j = 0; j < 95; j++) {
      if ((j >= 30 && j <= 32) || (j >= 64 && j <= 67)) continue;
      const z = dir * (start + 0.99 + j * 1.993);
      trim(5.65 + s * 4.124, -0.041, z, 0.139, 0.095, 1.983, 0xe3cbb0);
      trim(5.65 + s * 6.981, 0.004, z, 5.61, 0.006, 0.019, 0x5b4d44);
      if (j % 6 !== 1) continue;
      add('pole', x, 1.889, z, 0.108, 3.778, 0.108, dark, 'white', 0, 0, 0, 'ledge');
      add('pole', x, 0.287, z, 0.25, 0.574, 0.25, dark, 'white', 0, 0, 0, 'ledge');
      add('cap', x, 3.963, z, 0.323, 0.446, 0.323, 0xffc855, 'white', pi, 0, 0, 'lantern');
      add('cap', x, 4.286, z, 0.51, 0.229, 0.51, dark, 'white', 0, 0, 0, 'ledge');
      trim(x, 2.865, z, 0.671, 0.889, 0.087, s === 1 ? 0x523046 : 0x345564);
      for (const a of [-1, 1]) {
        trim(x, 2.865 + 0.397 * a, z, 0.671, 0.022, 0.103, 0xd7b374);
        box(x + 0.155 * a, 2.868, z, 0.159, 0.159, 0.103, 0xd3a26d, 'white', 0, 0, pi / 4, 'ledge');
      }
      if (j === 1 || j === 13) {
        // Corner waste baskets and adjacent stacks of bundled papers.
        const X = x + s * 1.193,
          Z = z + dir * 1.977;
        add('cap', X, 0.43, Z, 0.687, 0.852, 0.687, 0x234439, 'white', pi, 0, 0, 'ledge');
        for (let h of [0.178, 0.769, 0.867])
          add(
            'pole',
            X,
            h,
            Z,
            h > 0.2 ? 0.721 : 0.557,
            0.052,
            h > 0.2 ? 0.721 : 0.557,
            dark,
            'white',
            0,
            0,
            0,
            'ledge',
          );
        for (let k = 0; k < 3; k++) {
          trim(X, 0.082 + 0.146 * k, Z + 0.623, 0.534, 0.142, 0.367, 0xc7bca4);
          trim(X, 0.082 + 0.146 * k, Z + 0.623, 0.047, 0.149, 0.384, 0x53442e);
        }
      }
    }
  }
}

export function atmosphere() {
  // The far city is not drawn again in the mirrors (the wet road, the shop
  // glass): at their size it is a band of haze that costs its triangles
  // twice. Built by now, so its batches can be found by their mode.
  scene.traverse((o) => {
    if (o.isMesh && ['tenement', 'curtainwall', 'crown', 'farland'].includes((o.name || '').split(':')[2])) o.layers.disable(1);
  });
  const sky = new T.Mesh(
    new T.SphereGeometry(365, 42, 22),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { noiseTex: { value: textures.grain }, sun: hourSky.sun, moon: hourSky.moon, skyMix: hourSky.mix, time: solarTime, farZ, cityNight: hourUniforms.cityNight },
      // The sky lies on the far plane, wherever the pass in hand keeps it.
      vertexShader: `varying vec3 D;uniform float farZ;
   void main(){D=position;vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);gl_Position=vec4(p.xy,p.w*farZ,p.w);}`,
      // After dark the city lights the bottom of the sky: a dull orange dome,
      // strongest over the towers to the north, by the far windows' cityNight.
      fragmentShader: ('uniform float cityNight;\n' + skyPaint).replace(
        'gl_FragColor=vec4(c,1.);',
        'float lo=max(d.y,0.);c+=vec3(.2,.1,.045)*cityNight*exp(-lo*7.)*(.35+.65*pow(max(0.,-d.z*.8+.2),2.));gl_FragColor=vec4(c,1.);',
      ),
    }),
  );
  sky.layers.enable(1);
  sky.frustumCulled = false;
  sky.renderOrder = 999;
  scene.add(sky);
}
