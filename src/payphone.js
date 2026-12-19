import {perforated} from './assets/perforated.js';
import { change } from './change.js';
// A prop on loan for tonight's location shoot. When a familiar exchange
// is dialled, the loop of audio tape inside plays one of the old messages.
import * as T from 'three';
import {
  add,
  box,
  pole,
  ball,
  ring,
  line,
  shapes,
  point,
  solid,
  group,
  plane,
  pi,
  canvas,
  lettering,
  animateParts,
} from './render.js';
import { eased } from './edges.js';
import { label, iron, cream, glow } from './block.js';
import { touch } from './touch.js';
import { handhold } from './perches.js';
import { mover, worked } from './works.js';
import { handsetLifted } from './eggs/soundcheck.js';
const pewter = 0x9ba2a6,
  bright = 0xd2d1c5,
  black = 0x1c1e22,
  blue = 0x1d4276,
  orange = 0xe19b24;
const { sin, cos } = Math;
const table = 0.972;
const edge = (x, y, z, w, h, d, c = pewter) => eased(x, y, z, w, h, d, c, 0, 0, 0, 'alloy');
const sleeve = (x, y, z, r, h, c = pewter) =>
  add('pole', x, y, z, 2 * r, h, 2 * r, c, 'white', pi / 2, 0, 0, 'alloy');
const tag = (id, copy, x, y, z, w, h, fg = '#eae3b5', bg = '#143675', tilt = 0) =>
  plane(x, y, z, w, h, 0xffffff, label(id, copy, bg, fg, 'Arial', w / h), 0, tilt, 0, 'label');
function tokenArt() {
  // Subway token with a real opening. Nearest edges catch the amber
  // spill from a pilot lamp behind the baffle.
  const blank = new T.Shape();
  blank.absarc(0, 0, 0.0117, 0, 2 * pi, false);
  const slot = new T.Path();
  for (const [i, [x, y]] of [
    [-6, 6],
    [-3, 6],
    [0, 2],
    [3, 6],
    [6, 6],
    [1.5, -0.7],
    [1.5, -6],
    [-1.5, -6],
    [-1.5, -0.7],
    [-6, 6],
  ].entries())
    slot[i ? 'lineTo' : 'moveTo'](x * 0.001, y * 0.001);
  blank.holes.push(slot);
  shapes.subwayToken = new T.ExtrudeGeometry(blank, {
    depth: 0.00146,
    curveSegments: 25,
    bevelEnabled: true,
    bevelSize: 0.00011,
    bevelThickness: 0.00011,
    bevelSegments: 2,
  });
  lettering('tokenPress', 304, 304, null, '#693814', (c) => {
    c.translate(152, 152);
    c.font = 'bold 21px Georgia';
    c.textAlign = 'center';
    c.lineWidth = 3;
    for (const r of [98, 141]) {
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.stroke();
    }
    const s = 'NEW YORK CITY • GOOD FOR ONE FARE • ';
    for (const l of s) {
      c.fillText(l, 0, -112);
      c.rotate((2 * pi) / s.length);
    }
  });
}

function coinage() {
  tokenArt();
  const b = 0xc58a39;
  add('subwayToken', 0.015, 0.012, -0.048, 1, 1, 1, b, 'white', -0.22, -0.316, 0.47, 'alloy');
  plane(0.0144, 0.0124, -0.0463, 0.023, 0.023, 0xffffff, 'tokenPress', -0.316, -0.22, 0.47, 'sign');
  change(-0.011, 0.000087, 0.011, 1, 0.467);
  change(-0.011, 0.001671, 0.018, 2, 0.259);
  change(0.012, 0.000126, 0.035, 0, -0.496);
  group(-0.009, 0, -0.034, 0.033, () => {
    box(0, 0.011, 0, 0.027, 0.022, 0.00055, 0xe7d5ae, 'white', 0, -0.264);
    tag(
      'coinMessage',
      'Grate 03, ladder side.|Express under at :54.|Off the rungs :51 – :01.',
      0,
      0.011,
      0.00052,
      0.026,
      0.02,
      '#252459',
      '#f1d79c',
      -0.264,
    );
  });
}
function coinReturn() {
  // Intentionally leave space under the flap. The 7 cm head clears
  // the shelf. Only the 8 mm head clears the lip and the baffle.
  group(0.079, table, 0, 0, () => {
    edge(0, 0.059, 0.01, 0.074, 0.022, 0.146, black);
    for (const s of [-1, 1]) edge(0.033 * s, 0.026, 0.016, 0.011, 0.054, 0.144, bright);
    edge(0, 0.021, -0.056, 0.066, 0.045, 0.009);
    group(0, 0, 0.075, 0, () => {
      eased(0, 0.042, -0.013, 0.054, 0.043, 0.0027, bright, 0, 0.774, 0, 'alloy');
      line(-0.028, 0.056, 0.002, 0.028, 0.056, 0.002, 0.0023, black);
      for (const s of [-1, 1]) {
        line(0.018 * s, 0.056, 0.002, 0.027 * s, 0.056, 0.002, 0.0034, pewter);
        line(0.038 * s, 0.056, 0.002, 0.039 * s, 0.056, 0.002, 0.0038, bright);
        // Cheeks rise to the hinge on either side of the clear mouth.
        edge(0.033 * s, 0.053, 0.002, 0.011, 0.014, 0.016, pewter);
      }
      box(0, 0.025, -0.031, 0.054, 0.003, 0.004, iron);
      for (let j = 0; j < 6; j++)
        box(0, 0.027 + j * 0.0035, -0.026 + j * 0.0035, 0.051, 0.00093, 0.001, bright);
    });
    coinage();
    ball(-0.025, 0.031, -0.018, 0.003, 0.004, 0.004, 0xffb76f, 'white', 'glow');
    glow(-0.025, 0.033, -0.018, 0.022);
  });
}
function armored() {
  const cord = new T.CatmullRomCurve3(
    [
      [-0.086, 1.238, 0.168],
      [-0.092, 1.108, 0.287],
      [-0.169, 0.856, 0.286],
      [-0.218, 0.823, 0.277],
      [-0.229, 0.913, 0.273],
      [-0.211, 1.112, 0.233],
      [-0.186, 1.201, 0.099],
      [-0.111, 1.219, 0.008],
    ].map((q) => new T.Vector3(...q)),
  );
  shapes.armored = new T.TubeGeometry(cord, 84, 0.0045, 8);
  add('armored', 0, 0, 0, 1, 1, 1, 0x4d5053, 'white', 0, 0, 0, 'alloy');
  const p = new T.Vector3();
  for (let j = 0; j < 173; j++) {
    cord.getPointAt(j / 174, p);
    const v = cord.getTangentAt(j / 174);
    line(p.x, p.y, p.z, p.x + 0.0039 * v.x, p.y + 0.0039 * v.y, p.z + 0.0039 * v.z, 0.005, 0xbab7ab, 'rod');
  }
  sleeve(-0.085, 1.473, 0.094, 0.04, 0.046, black);
  // The handset lifts off its cradle and the line opens: a dial tone
  // until it goes back. The armoured cord stays where it hangs.
  mover(
    -0.085,
    1.29,
    0.125,
    (m, s) => m.makeRotationX(-0.42 * s).setPosition(0.012 * s, 0.03 * s, 0.11 * s),
    {
      title: ['Lift the handset', 'Hang up'],
      sound: 'metal',
      kind: 'fixture',
      time: 0.35,
      reach: 2.2,
      then(up, audio, notify) {
        hook.up = up;
        if (up && !handsetLifted(up, audio, notify)) audio.street?.('dial');
      },
    },
    () => {
      sleeve(-0.085, 1.477, 0.126, 0.032, 0.051, orange);
      sleeve(-0.085, 1.293, 0.125, 0.035, 0.054, orange);
      for (let s of [1, -1]) {
        const y = 1.385 + s * 0.093;
        add('cap', -0.085, y, 0.124, 0.074, 0.041, 0.074, orange, 'white', pi / 2);
        ball(-0.085, y, 0.148, 0.071, 0.069, 0.057, orange);
        const holes = [[0, 0, 0.0023]];
        for (let j = 0; j < 12; j++)
          holes.push([0.017 * Math.cos((j * pi) / 6), 0.017 * Math.sin((j * pi) / 6), 0.0021]);
        add('pole', -0.085, y, 0.098, 0.059, 0.002, 0.059, black, 'white', pi / 2);
        add(perforated('payphoneMouth', 0.063, 0, 0.004, holes), -0.085, y, 0.097, 1, 1, 1, orange, 'white', -pi / 2);
        for (let k = 0; k < 2; k++) ring(-0.085, y, 0.1 + 0.004 * k, 0.035, 0.0013, 0x754622);
      }
      eased(-0.085, 1.388, 0.147, 0.043, 0.192, 0.043, orange, 0, 0, 0, 'lit', 'white', 0.38);
      pole(-0.085, 1.254, 0.165, 0.009, 0.032, black);
    },
  );
}
const hook = { up: false };
function keys() {
  let digits = '',
    timer = -Infinity;
  const directory = {
    '0107': '“West Side Garage, dispatch. If it’s 8G47, he hasn’t brought it in. His shift ended at five.”',
    '0124': 'A machine: “June Lee. If it’s the bass chair, leave a number and who you’ve played with.”',
    '0131': '“Side B. A slide projector? Carousel or the old tray kind? Bring it by, Theo’s here till seven.”',
    '0141': '“It’s the single room, up three flights. I’ll hold it for Mr Ortiz till seven.”',
    '0147': '“Luca’s. Pickup? Fifteen minutes. Name?”',
    '0158': '“The Owl. The upright? Vic says it’s free if you take it down the stairs yourself.”',
    '0163': 'A man, tired: “The cufflink? Oval, silver, my father’s initials on it. I’m at 47, second floor. The name’s Bell.”',
    '0169': 'A woman answers before the first ring is over. “Is it about the cat? Which yard?”',
    '0172': '“Pratt. Is it a piano? What floor, and is there an elevator?”',
    '0176': 'A machine: “Bank Street sublet. It’s still available. Leave a number and when you need it from.”',
    '0186': '“Pimentel Express, ¿diga?” A forklift backs up behind her.',
    '0193': 'A recording: “You have reached P.S. 3. The office is closed. Parade volunteers, call after eight tomorrow.”',
    1953: '“Hudson line. Test complete.” A train passes in the background.',
    // The city's line, posted on the pay station across the street.
    311: 'A recording: “New York City, 311. If you are calling about a parking meter, have the six-digit number on the meter ready.” Then a hold tune, and “Your wait time is more than twenty minutes.”',
  };
  // One ink atlas, a separate moving cap per digit. The silver shoulder
  // and its legend travel together into the dark recess when pressed.
  lettering('dialPad', 800, 160, null, '#202427', (c) => {
    c.textAlign = 'center';
    const legend = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ', '', 'OPER', ''];
    for (let j = 0; j < 12; j++) {
      const x = (j % 10) * 80 + 40,
        y = Math.floor(j / 10) * 80 + 40;
      c.font = 'bold 46px Arial';
      c.fillText('123456789*0#'[j], x, y + (j === 9 ? 24 : legend[j] ? 7 : 16));
      c.font = 'bold 19px Arial';
      c.fillText(legend[j], x, y + 30, 70);
    }
  }).userData.editionRows = 2;
  edge(0.036, 1.361, 0.074, 0.149, 0.19, 0.012, pewter);
  edge(0.036, 1.361, 0.079, 0.136, 0.172, 0.006, black);
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const x = 0.036 + s * 0.065, y = 1.361 + t * 0.09;
      sleeve(x, y, 0.08, 0.0031, 0.002, bright);
      box(x, y, 0.0811, 0.0046, 0.0007, 0.0003, iron, 'white', 0, 0, s * 0.45 + t);
    }
  }
  for (let i = 0; i < 12; i++) {
    const key = '123456789*0#'[i],
      row = Math.floor(i / 3),
      col = i % 3;
    const x = 0.036 + 0.04366 * (col - 1),
      y = 1.361 + 0.042 * (1.5 - row);
    let stamped = -Infinity;
    animateParts(
      x,
      y,
      0.094,
      (m) => {
        const progress = Math.min(1, (performance.now() - stamped) / 145);
        m.makeTranslation(0, 0, -0.005 * sin(pi * progress));
      },
      () => {
        eased(x, y, 0.086, 0.039, 0.038, 0.016, bright, 0, 0, 0, 'alloy', 'white', 0.195);
        plane(x, y, 0.0942, 0.032, 0.032, i, 'dialPad', 0, 0, 0, 'edition');
        if (key === '5') ball(x, y + 0.0138, 0.094, 0.0032, 0.0032, 0.002, pewter);
      },
      1.55,
    );
    touch(x, y, 0.094, 0.0208, 0.958, 'Dial ' + key, (audio, tell) => {
      const now = performance.now();
      if (now - stamped < 163) return;
      if (now - timer > 14500 || key === '*') digits = '';
      stamped = timer = now;
      if (!'*#'.includes(key)) digits = (digits + key).slice(-10);
      const answer = directory[digits.slice(-4)] ?? (digits === '311' ? directory[311] : undefined);
      const hang = key === '#' || digits.length === 10;
      audio.keypad(row, col, !!answer || hang);
      tell(
        answer ?? (hang ? 'A hollow ring. The line clicks off.' : digits || (hook.up ? 'Dial tone.' : 'Dial tone, faint, from the handset on its hook.')),
        answer ? 5470 : 3550,
      );
      if (answer === directory[311])
        worked.listen?.('egg', {
          id: 'city-311',
          name: 'Your call is important',
          line: 'Rang 311 from the film company’s payphone and was put on hold by the city.',
        });
      if (answer || hang) digits = '';
    });
  }
}
export function callBox() {
  group(10.514, 0, -9.091, pi / 2, () => {
    // An aluminum hood and a return shelf. Keep the aisle into the coin
    // chute clear as far as the half-open flap.
    edge(0, 0.029, -0.127, 0.344, 0.058, 0.246, iron);
    box(0, 0.479, -0.117, 0.199, 0.956, 0.173, pewter, 'white', 0, 0, 0, 'alloy');
    solid(0, 0.46, -0.137, 0.237, 0.92, 0.2);
    for (const x of [-0.123, 0.123])
      for (const z of [-0.2, -0.056]) add('nut', x, 0.066, z, 0.021, 0.016, 0.021, iron);
    edge(0, table - 0.014, 0, 0.518, 0.028, 0.484);
    solid(0, table - 0.014, 0, 0.518, 0.028, 0.484);
    handhold('phone shelf', point(0, 0, 0), point(1, 0, 0), 0.518, 0.484, table, false, 0.079);
    for (const s of [-1, 1]) {
      edge(s * 0.248, 1.462, -0.037, 0.021, 1, 0.398);
      box(s * 0.261, 1.457, -0.05, 0.008, 0.937, 0.317, blue);
      plane(
        0.266 * s,
        1.411,
        -0.074,
        0.233,
        0.329,
        0xffffff,
        label('phoneFilm', 'NIGHT FARE|PROPERTY DEPT.|37 B  • HERO', '#e1b747', '#181c29', 'Arial', 0.74),
        (s * pi) / 2,
      );
    }
    edge(0, 1.454, -0.221, 0.48, 1, 0.041, 0x595c5c);
    edge(0, 1.947, 0.018, 0.53, 0.036, 0.527);
    box(0, 1.858, 0.232, 0.53, 0.154, 0.047, blue);
    tag('phoneSign', 'Telephone', 0, 1.858, 0.257, 0.48, 0.12);
    solid(0, 1.48, -0.147, 0.497, 1.032, 0.169);
    for (let s of [-1, 1]) solid(0.079 + s * 0.033, 0.997, 0.016, 0.011, 0.054, 0.144);
    solid(0.079, 1.031, 0.01, 0.074, 0.022, 0.146);
    solid(0.079, 0.994, -0.056, 0.066, 0.046, 0.009);
    solid(-0.051, 1.041, 0.01, 0.181, 0.139, 0.144);
    solid(0.131, 1.036, 0.012, 0.031, 0.12, 0.133);
    solid(0, 1.478, 0.012, 0.279, 0.777, 0.113);
    for (let s of [-1, 1]) solid(s * 0.249, 1.47, 0, 0.024, 0.985, 0.369);
    edge(0, 1.368, -0.091, 0.268, 0.786, 0.056, 0x25292c);
    edge(0, 1.406, 0.015, 0.287, 0.697, 0.111);
    edge(-0.05, 1.041, 0.017, 0.18, 0.142, 0.136);
    edge(0.131, 1.035, 0.02, 0.032, 0.119, 0.125);
    tag('dialRate', 'Local 25¢|5 • 10 • 25|U.S. COINS', -0.026, 1.043, 0.086, 0.113, 0.112);
    tag('return', 'RETURN', 0.079, 1.084, 0.088, 0.058, 0.017);
    coinReturn();
    sleeve(0, 1.673, 0.086, 0.039, 0.04);
    box(0, 1.675, 0.108, 0.005, 0.054, 0.005, black);
    tag('phoneLocal', '212 555 1953', 0.087, 1.673, 0.072, 0.084, 0.036, '#25252a', '#e9e2d3');
    tag(
      'dialLong',
      'CALL THE WORLD    /    25¢  LOCAL|LONG DISTANCE  •  DIAL 1 + AREA CODE',
      0,
      1.565,
      0.071,
      0.253,
      0.089,
      '#122939',
      '#e5bc3d',
    );
    tag(
      'dialHow',
      'This exchange: dial the last four digits|*  clears    •    #  hangs up',
      0.046,
      1.199,
      0.072,
      0.167,
      0.074,
    );
    for (let i = 0; i < 16; i++) {
      const y = 1.242 + 0.013 * i;
      box(
        0.122,
        y,
        0.073,
        0.022 * (0.668 + 0.308 * cos(i)),
        0.001,
        0.001,
        0x585e5e,
        'white',
        0,
        0,
        0.37 * sin(i * 0.23),
      );
    }
    box(-0.093, 1.681, 0.076, 0.051, 0.046, 0.019, blue);
    ball(-0.093, 1.686, 0.087, 0.013, 0.013, 0.006, 0x4cffad, 'white', 'glow');
    glow(-0.093, 1.686, 0.086, 0.039);
    ring(0.147, 0.892, -0.131, 0.057, 0.009, pewter);
    for (let j = 0; j < 6; j++)
      box(0.147, 0.849, -0.132, 0.076, 0.078 + 0.017 * sin(j), 0.003, 0xcfb87a, 'white', 0.2 * j, 0, 0.257);
    keys();
    armored();
  });
}
