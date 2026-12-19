import { bicycle } from './assets/bicycle.js';
import { lamp } from './assets/street-lamp.js';
import { hydrant } from './assets/fire-hydrant.js';
import { curbFinds } from './sweepings.js';
import { publicWorks, waterBoxes } from './street-furniture.js';
import { newsstand } from './kiosk.js';
import { dailies } from './dailies.js';
import { callBox } from './payphone.js';
import { utilities } from './municipal.js';
import { sidewalkClock } from './clockpost.js';
import { parking, nextTo, plugs, vents } from './curb.js';
import { gardens } from './street-gardens.js';
import { trees } from './street-trees.js';
import { secrets } from './street-secrets.js';
import { chassis, car } from './street-cars.js';
import * as T from 'three';
import { add, box, plane, ring, pole, solid, group, pi, pick, rand, canvas, point, shapes } from './render.js';
import { iron, red, steam } from './block.js';
import { carRail } from './eggs/car-rail.js';
import { springtail } from './eggs/springtail.js';
import { potsy } from './eggs/potsy.js';
import { express as ventDraught } from './eggs/express.js';
import { brassBoat } from './eggs/boat.js';
import { payphoneRings } from './eggs/soundcheck.js';
import { pathEggs } from './eggs/path.js';
import { streetAnswers } from './street-answers/index.js';
export const streetHides = [
  ['By the basil pot in the tree bed north of Village Coffee', 1.168, -10.518],
  ['Among the daffodil bulbs in the tree bed outside Side B', 1.081, 13.122],
  ['Among the bundle straps in the tree bed by the newsstand', 10.49, 2.581],
  ['By the fallen sparrow’s nest outside Brass & Bell', 10.711, -16.477],
  ['By the pumpkins in the tree bed across from Village Coffee', 10.484, -6.765],
  ['By the paper boat in the tree bed outside Tiny Town', 10.767, 9.547],
  ['Among the snails in the tree bed north of the bicycle', 0.491, -0.46],
  ['Behind the loose slat of the pumpkin crate outside Side B', 0.745, 10.75],
  ['On the glass vault lights in the sidewalk outside 45', 12.407, 9.553],
  ['By the broken string of pearls under the red coupe', ...nextTo('cherry', -0.425, 0.655)],
  ['By the dropped film under the film unit’s wagon', ...nextTo('unit', -0.22, 0.413)],
  ['Under the oil pan of the dark car parked ahead of his cab', ...nextTo('estate', 0.24, -1.18)],
  ['In the spilled mail by the hydrant toward Charles Street', 1.18, 6.299],
];
const black = 0x1a1a19,
  nickel = 0xb5b1aa;
function patina() {
  // Plane-tree bark sheds in nested peeling plates.
  canvas(
    'bark',
    512,
    768,
    (c, w, h) => {
      c.fillStyle = '#644d36';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 450; i++) {
        let x = rand(0, w),
          y = rand(0, h),
          r = rand(4, 33),
          k = rand(0.65, 2.86);
        c.beginPath();
        for (let j = 0; j < 30; j++) {
          const a = (pi * j) / 15,
            d = r * rand(0.69, 1.15);
          c.lineTo(x + d * Math.cos(a), y + k * d * Math.sin(a));
        }
        c.closePath();
        c.fillStyle = pick([
          '#886a48',
          '#937657',
          '#a88f68',
          '#73583f',
          '#62523b',
          '#453222',
          '#523a2b',
          '#b7a688',
        ]);
        c.fill();
        c.lineWidth = 1;
        c.strokeStyle = '#3227158c';
        c.stroke();
      }
      for (let i = 0; i < 15000; i++) {
        c.fillStyle = i % 2 ? '#c8ab6e43' : '#21180f56';
        c.fillRect(rand(0, w), rand(0, h), rand(1, 3), rand(1, 6));
      }
    },
    true,
  );
  canvas(
    'hydrant',
    512,
    512,
    (c, w, h) => {
      c.fillStyle = '#e53d2d';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const a = rand(0, w),
          b = rand(0, h),
          r = rand(1, 14);
        for (let k = 0; k < 35; k++) {
          c.fillStyle = pick(['#b72e20', '#e43018', '#8d442e', '#5e3828', '#583c29', '#cf2411', '#492e20']);
          c.fillRect(a + r * rand(-1, 1), b + r * rand(-1, 1), rand(0.7, 4), rand(0.4, 5));
        }
      }
      for (let i = 0; i < 6000; i++) {
        c.fillStyle = pick(['#c5995b50', '#3c211c77', '#7c352491']);
        c.fillRect(rand(0, w), rand(0, h), rand(1, 2), rand(1, 2));
      }
    },
    true,
  );
  shapes.trunk = new T.LatheGeometry(
    [
      [0.334, 0.0],
      [0.303, 0.045],
      [0.293, 0.093],
      [0.29, 0.183],
      [0.232, 0.403],
      [0.203, 0.932],
      [0.202, 1.481],
      [0.215, 1.97],
      [0.161, 2.41],
      [0.15, 2.73],
      [0, 2.81],
    ].map((v) => new T.Vector2(...v)),
    19,
  );
  const attr = shapes.trunk.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    let x = attr.getX(i),
      y = attr.getY(i),
      z = attr.getZ(i);
    const a = Math.atan2(x, z),
      r = 1 + 0.079 * Math.cos(a * 7 + y * 0.86) + 0.057 * Math.sin(a * 4 - y * 1.75);
    attr.setXYZ(i, x * r + 0.055 * Math.sin(y * 1.9), y, z * r - 0.067 * Math.sin(y * 1.1));
  }
  shapes.trunk.computeVertexNormals();
  shapes.chain = new T.TorusGeometry(1, 0.188, 5, 14);
  shapes.cast = new T.LatheGeometry(
    [
      [0.2, 0.019],
      [0.208, 0.047],
      [0.196, 0.077],
      [0.169, 0.098],
      [0.154, 0.215],
      [0.162, 0.727],
      [0.177, 0.805],
      [0.199, 0.866],
      [0.196, 0.894],
      [0.189, 0.92],
      [0.172, 0.956],
      [0.153, 0.979],
      [0.126, 0.996],
      [0.093, 1.013],
      [0.048, 1.02],
      [0, 1.021],
    ].map((p) => new T.Vector2(...p)),
    28,
  );
}

function press() {
  // The day's three papers: src/dailies.js.
  dailies();
}
function manhole() {
  for (const [index, agency] of ['C O N  E D', 'N Y C   S E W E R', 'E C S'].entries())
    canvas('ironwork' + index, 512, 512, (c, w, h) => {
      c.translate(w / 2, h / 2);
      c.beginPath();
      c.arc(0, 0, 255, 0, pi * 2);
      c.clip();
      c.fillStyle = '#423935';
      c.fillRect(-256, -256, 512, 512);
      for (let i = -11; i < 12; i++)
        for (let j = -11; j < 12; j++) {
          c.save();
          c.translate(i * 23, j * 23);
          c.rotate((i + j) % 2 ? pi * 0.25 : -pi * 0.25);
          c.fillStyle = '#211e1b';
          c.fillRect(-4, -12, 11, 28);
          c.fillStyle = '#a3896a';
          c.fillRect(-6, -14, 10, 27);
          c.fillStyle = '#594e45';
          c.fillRect(-5, -12, 9, 25);
          c.restore();
        }
      for (let r of [103, 164, 224, 241, 249]) {
        c.lineWidth = r === 164 ? 64 : 6;
        c.strokeStyle = '#352d29';
        c.beginPath();
        c.arc(0, 0, r, 0, pi * 2);
        c.stroke();
        c.lineWidth = 2;
        c.strokeStyle = '#897663';
        c.beginPath();
        c.arc(0, 0, r - 2, 0, pi * 2);
        c.stroke();
      }
      c.textAlign = 'center';
      c.font = 'bold 38px Georgia';
      const stamps = [agency, ['N E W   Y O R K', 'MADE IN INDIA', 'E M P I R E   C I T Y'][index]];
      for (let i = 0; i < 2; i++)
        [...stamps[i]].forEach((ch, j, letters) => {
          c.save();
          c.rotate(i * pi + (j - 0.5 * (letters.length - 1)) * Math.min(0.227, 2.72 / letters.length));
          c.fillStyle = '#17120c';
          c.fillText(ch, 2, -144);
          c.fillStyle = '#98836d';
          c.fillText(ch, 0, -147);
          c.restore();
        });
      for (let k = 0; k < [10667, 10667, 10666][index]; k++) {
        c.fillStyle = k % 2 ? '#19120e80' : '#bca89332';
        c.fillRect(rand(-256, 256), rand(-256, 256), rand(1, 3), rand(1, 3));
      }
    });
  waterBoxes();
  for (const [index, [x, z]] of vents.entries()) {
    pole(x, -0.119, z, 0.424, 0.017, iron);
    plane(x, -0.108, z, 0.851, 0.851, 0xffffff, 'ironwork' + index, rand(0, pi), -pi / 2);
    ring(x, -0.111, z, 0.416, 0.007, 0x876951, pi / 2);
    for (let k = -2; k <= 2; k++)
      box(x + k * 0.046, -0.105, z, 0.021, 0.006, 0.242 - Math.abs(k) * 0.048, 0x181513);
    for (let j = 0; j < 6; j++) {
      const a = (j * pi) / 3;
      add('nut', x + 0.348 * Math.sin(a), -0.108, z + 0.348 * Math.cos(a), 0.019, 0.012, 0.019, 0x876856);
    }
    steam.push([point(x, -0.092, z), 1.1]);
  }
}
export function street() {
  carRail();
  springtail();
  potsy();
  ventDraught();
  brassBoat();
  payphoneRings();
  chassis();
  patina();
  press();
  utilities();
  publicWorks();
  secrets();
  trees();
  gardens();
  for (let i = 0; i < 4; i++) {
    // Leave the last tree, construction barriers and crossing signals clear.
    lamp(1.11, [3.15, -5.81, -14.77, -18.27][i], i === 1);
    lamp(10.26, [6, -3.31, -12.62, -20.49][i], false);
  }
  callBox();
  curbFinds();
  bicycle(0.596, 3.14);
  for (const [x, z] of plugs) hydrant(x, z);
  Object.values(parking).forEach(([x, z, color, plate, taxi], index) => {
    car(x, z, color, pi, taxi, index, plate);
  });
  delineators();
  sidewalkClock();
  manhole();
  newsstand();
  pathEggs();
  streetAnswers();
}

// The base of each rebound post is bolted to the painted hatching.
// A few have taken a hit, their collars following the bent stalk.
function delineators() {
  for (const [z, lean] of [
    [-20.3, 0.019],
    [-16.47, 0.173],
    [-11.849, -0.025],
    [-7.63, 0.037],
    [-1.255, -0.091],
    [2.389, 0.02],
    [5.89, null],
    [9.263, 0.017],
    [15.386, 0.037],
  ]) {
    group(3.084, -0.12, z, 0, () => {
      pole(0, 0.016, 0, 0.144, 0.032, 0x312f2e);
      pole(0, 0.04, 0, 0.079, 0.045, 0x857e6f);
      for (let j = 0; j < 3; j++) {
        const a = (j * pi) / 1.5;
        add(
          'nut',
          0.111 * Math.cos(a),
          0.038,
          0.111 * Math.sin(a),
          0.022,
          0.012,
          0.022,
          0xa69d8e,
          'white',
          0,
          a,
          0,
          'metal',
        );
      }
      solid(0, 0.024, 0, 0.23, 0.043, 0.23);
      if (lean === null) {
        pole(0, 0.071, 0, 0.041, 0.033, 0xc7bba5);
        pole(0, 0.088, 0, 0.034, 0.004, 0x312e29);
        for (let i = 0; i < 8; i++) {
          const a = (i * pi) / 4;
          add(
            'cap',
            0.038 * Math.sin(a),
            0.094 + 0.004 * Math.sin(i),
            0.038 * Math.cos(a),
            0.019,
            0.024 + 0.012 * Math.cos(i),
            0.012,
            0xded5bc,
            'white',
            -0.374,
            a,
          );
        }
        solid(0, 0.073, 0, 0.081, 0.063, 0.081);
        return;
      }
      const a = Math.sin(lean),
        b = Math.cos(lean);
      const rubber = (t, h, d, c, mode) =>
        add('hub', 0, 0.05 + b * t, a * t, d, h, d, c, 'white', lean, 0, 0, mode);
      rubber(0.367, 0.734, 0.079, 0xe2decf);
      rubber(0.739, 0.013, 0.075, 0xc7baa4);
      for (const t of [0.468, 0.619]) rubber(t, 0.082, 0.082, 0xb9bbb9, 'metal');
      for (const t of [0.032, 0.046, 0.06, 0.074, 0.088]) rubber(t, 0.012, 0.094, 0xc5baa7);
      for (let i = 0; i < 3; i++)
        solid(
          0,
          0.05 + b * (i + 0.5) * 0.245,
          a * (i + 0.5) * 0.245,
          0.075,
          b * 0.245,
          0.082 + 0.245 * Math.abs(a),
        );
    });
  }
}
