// The refrigeration bank at the back of Hudson Market, under the soup
// board: a two-door dairy cooler on cold light and a chest freezer in the
// corner beside it. The doors open on milk in deposit bottles, eggs,
// butter, seltzer and beer; the lid on ice cream, peas, a bag of ice, and
// three dozen pasticciotti for Saturday's repast that are not for sale.
// Behind the freezer, by the warm grille, is where the cat keeps things.
// Built in the world frame, as the rest of the shop is.
import { add, ball, box, group, line, pi, plane, pole, ring, solid, wall } from '../render.js';
import { swing } from '../works.js';
import { touch } from '../touch.js';
import { egg, generator } from '../eggs/kit.js';
import { brass, cream, iron } from '../block.js';
import { slip } from './sheet.js';

const carcass = 0x262826,
  chrome = 0xa9acaa,
  wire = 0x8d918f,
  icy = 0xd5e8f2;

// One kind of thing in rows on a shelf: n across a width w from x0.
function row(n, x0, w, y, z, each) {
  for (let k = 0; k < n; k++) each(x0 + ((k + 0.5) * w) / n, y, z, k);
}
// A quart of milk in a returnable glass bottle, a blue cap.
// What stands in the cold light is lit by it, whatever the shop's lamps
// do: 'label' light, one batch for each shape.
const L = 'label',
  // The cabinet's light falls off toward the floor.
  dim = (c, y) => {
    const f = 0.62 + 0.24 * Math.min(1, y / 1.8);
    return (((c >> 16) & 255) * f) << 16 | (((c >> 8) & 255) * f) << 8 | ((c & 255) * f);
  };
const quart = (x, y, z, k) => {
  pole(x, y + 0.1, z, 0.045, 0.2, dim(0xf4f1e6, y), 'white', L);
  pole(x, y + 0.215, z, 0.03, 0.03, dim(0xf4f1e6, y), 'white', L);
  pole(x, y + 0.233, z, 0.032, 0.008, dim(k % 4 === 3 ? 0xb8462d : 0x2f5a8e, y), 'white', L);
};
const carton = (x, y, z, k) => {
  box(x, y + 0.1, z, 0.095, 0.2, 0.095, dim(k % 2 ? 0xe9e3d2 : 0xf0ead8, y), 'white', 0, 0, 0, L);
  box(x, y + 0.205, z, 0.07, 0.025, 0.095, dim(k % 3 ? 0xc33a2c : 0x3c6a3a, y), 'white', 0, 0.6, 0, L);
};
const eggs = (x, y, z, k) => {
  box(x, y + 0.035 + 0.07 * (k % 2), z, 0.3, 0.068, 0.12, dim(0xa9a08e, y), 'white', 0, 0, 0, L);
};
const butter = (x, y, z, k) => box(x, y + 0.03, z, 0.13, 0.06, 0.07, dim(k % 2 ? 0xe9d36c : 0xd9c25a, y), 'white', 0, 0, 0, L);
const cup = (x, y, z, k) => {
  pole(x, y + 0.045, z, 0.04, 0.09, dim(0xf2efe6, y), 'white', L);
  pole(x, y + 0.091, z, 0.041, 0.004, dim([0xc75b8a, 0x5e8f4e, 0xd8a33a][k % 3], y), 'white', L);
};
const seltzer = (x, y, z, k) => {
  pole(x, y + 0.12, z, 0.045, 0.24, dim(k % 3 ? 0x2f6c74 : 0x3f7f88, y), 'white', L);
  add('cap', x, y + 0.28, z, 0.09, 0.08, 0.09, dim(0x2f6c74, y), 'white', 0, 0, 0, L);
  pole(x, y + 0.33, z, 0.016, 0.02, dim(0xb0b2b1, y), 'white', L);
};
const beer = (x, y, z, k) => {
  pole(x, y + 0.1, z, 0.033, 0.2, dim(0x4b2a12, y), 'white', L);
  pole(x, y + 0.225, z, 0.012, 0.05, dim(0x4b2a12, y), 'white', L);
  box(x, y + 0.09, z + 0.032, 0.05, 0.06, 0.002, dim(k % 2 ? 0xe2c78a : 0xd6dbe0, y), 'white', 0, 0, 0, L);
};

function cooler() {
  // Back to the wall, its middle on the old preserves bay, front at x −11.14.
  group(-11.9, 0, -0.8, pi / 2, () => {
    solid(0, 1.1, 0.4, 1.7, 2.2, 0.72);
    box(0, 2.15, 0.41, 1.72, 0.12, 0.74, carcass);
    box(0, 0.11, 0.41, 1.72, 0.22, 0.74, carcass);
    for (let k = 0; k < 9; k++) box(0, 0.05 + k * 0.016, 0.782, 1.4, 0.006, 0.004, 0x111211);
    for (const s of [-1, 1]) box(s * 0.845, 1.1, 0.41, 0.03, 2.2, 0.74, carcass);
    box(0, 1.15, 0.06, 1.66, 1.86, 0.02, 0x8fa3ab, 'white', 0, 0, 0, L);
    box(0, 1.15, 0.41, 0.04, 1.86, 0.7, 0x8fa3ab, 'white', 0, 0, 0, L);
    // The cold light: a tube down each side of each bay, behind the
    // mullions, in short lengths so it reads as glass and not as a lamp
    // to switch.
    for (const x of [-0.8, -0.04, 0.04, 0.8])
      for (let k = 0; k < 34; k++) box(x, 0.27 + k * 0.053, 0.69, 0.014, 0.05, 0.014, icy, 'white', 0, 0, 0, 'glow');
    for (const y of [0.24, 0.62, 1.0, 1.38, 1.76]) {
      box(0, y, 0.38, 1.64, 0.012, 0.6, wire, 'white', 0, 0, 0, 'metal');
      box(0, y + 0.035, 0.68, 1.64, 0.05, 0.006, 0xc9ccc6, 'white', 0, 0, 0, L);
    }
    // Left bay: milk and cream on the top three, eggs and butter below.
    const west = -0.8,
      east = 0.04;
    row(6, west, 0.76, 1.765, 0.5, quart);
    row(6, west, 0.76, 1.765, 0.3, quart);
    row(7, west, 0.76, 1.385, 0.5, carton);
    row(7, west, 0.76, 1.385, 0.32, carton);
    row(2, west, 0.76, 1.005, 0.5, eggs);
    row(2, west, 0.76, 1.005, 0.32, eggs);
    row(5, west, 0.76, 0.625, 0.52, butter);
    row(8, west, 0.76, 0.625, 0.36, cup);
    row(6, west, 0.76, 0.245, 0.5, quart);
    // Right bay: seltzer, beer, and the gaps where it has sold.
    row(8, east, 0.76, 1.765, 0.5, cup);
    row(7, east, 0.76, 1.385, 0.5, seltzer);
    row(7, east, 0.76, 1.385, 0.3, seltzer);
    row(5, east, 0.76, 1.005, 0.52, (x, y, z, k) => k !== 2 && seltzer(x, y, z, k));
    row(9, east, 0.76, 0.625, 0.52, (x, y, z, k) => k % 4 !== 3 && beer(x, y, z, k));
    row(9, east, 0.76, 0.625, 0.4, beer);
    row(9, east, 0.76, 0.245, 0.5, beer);
    row(9, east, 0.76, 0.245, 0.38, beer);
    // Two glass doors, hinged at the outer sides.
    for (const [hinge, sign] of [[-0.83, 1], [0.83, -1]]) {
      const c = hinge + sign * 0.41;
      swing(
        hinge,
        0,
        0.79,
        -sign * 1.55,
        {
          title: ['Open the cooler', 'Close the cooler'],
          sound: 'none',
          kind: 'door',
          time: 0.6,
          reach: 1.8,
          then: (open, audio) => audio.market?.('cooler', open),
        },
        () => {
          for (const y of [0.27, 2.03]) box(c, y, 0.795, 0.8, 0.06, 0.035, carcass);
          for (const x of [hinge + sign * 0.02, hinge + sign * 0.8]) box(x, 1.15, 0.795, 0.04, 1.82, 0.035, carcass);
          plane(c, 1.15, 0.8, 0.76, 1.72, 0xffffff, 'white', 0, 0, 0, 'vitrine');
          const h = hinge + sign * 0.74;
          box(h, 1.15, 0.84, 0.024, 0.7, 0.024, chrome, 'white', 0, 0, 0, 'metal');
          for (const y of [0.83, 1.47]) box(h, y, 0.822, 0.02, 0.02, 0.05, chrome, 'white', 0, 0, 0, 'metal');
        },
      );
    }
  });
}

function freezer() {
  // Its back a hand off the north wall, for the compressor's air.
  group(-11.15, 0, -2.26, 0, () => {
    // An insulated chest with room for a visitor below the open lid.
    wall(0, 0.158, 0, 1.2, 0.244, 0.68, 0xd9d4c7);
    box(0, 0.035, 0, 1.18, 0.07, 0.66, 0x3b3b38);
    for (const s of [-1, 1]) {
      wall(s * 0.571, 0.57, 0, 0.058, 0.58, 0.68, 0xd9d4c7);
      wall(0, 0.57, s * 0.311, 1.084, 0.58, 0.058, 0xd9d4c7);
      box(s * 0.57, 0.839, 0, 0.07, 0.04, 0.69, 0x9a9b97, 'white', 0, 0, 0, 'metal');
      box(0, 0.839, s * 0.31, 1.07, 0.04, 0.07, 0x9a9b97, 'white', 0, 0, 0, 'metal');
    }
    // A raised shelf at the back, two rows of pints above the deep bin.
    wall(0, 0.29, 0, 1.084, 0.02, 0.564, 0xe7eef0);
    wall(0, 0.66, -0.152, 1.084, 0.02, 0.26, 0xe7eef0);
    // The lid light catches the shelf and its stock, as in the dairy case.
    plane(0, 0.671, -0.152, 1.082, 0.258, 0x788c97, 'white', 0, -pi / 2, 0, L);
    solid(0, 0.713, -0.15, 1.012, 0.086, 0.212);
    box(0, 0.681, -0.024, 1.084, 0.022, 0.008, 0x9a9b97);
    const r = generator(4646);
    for (let k = 0; k < 18; k++) {
      const x = -0.46 + (k % 9) * 0.115,
        z = -0.21 + Math.floor(k / 9) * 0.12;
      pole(x, 0.71, z, 0.045, 0.08, dim([0xf0e6cf, 0x6b3f2a, 0xd88aa0, 0xece3b8][Math.floor(r() * 4)], 0.71), 'white', L);
      pole(x, 0.753, z, 0.046, 0.006, dim([0x8c2a24, 0x284a76, 0x3d6a3a][k % 3], 0.75), 'white', L);
    }
    for (let k = 0; k < 3; k++)
      add('ball', -0.05 + k * 0.14, 0.34, 0.13, 0.12, 0.08, 0.17, k % 2 ? 0x4f8a3c : 0x5d9a48, 'white', 0, 0.1 * k, 0);
    add('cap', 0.416, 0.35, 0.13, 0.19, 0.1, 0.2, 0xdfe9ee, 'white', 0, 0.4, 0, 'petal');
    // A foil tray with the tape on it, for after Saturday's Mass.
    // Its wire basket hooks over the front edge, clear of the lid gasket.
    for (const x of [-0.5, -0.16]) {
      line(x, 0.582, 0.032, x, 0.817, 0.28, 0.004, wire);
      pole(x, 0.7, 0.267, 0.004, 0.236, wire);
      line(x, 0.58, 0.032, x, 0.58, 0.267, 0.004, wire);
    }
    for (let k = 0; k < 6; k++)
      line(-0.5, 0.58, 0.032 + k * 0.047, -0.16, 0.58, 0.032 + k * 0.047, 0.004, wire);
    solid(-0.33, 0.595, 0.14, 0.32, 0.038, 0.215);
    box(-0.33, 0.599, 0.13, 0.3, 0.03, 0.2, 0xb7bbbd, 'white', 0.1, 0, 0, 'metal');
    group(-0.33, 0.6155, 0.13, 0.1, () => slip('mkTray', 0, 0, 0, 0.16, 0xe9dcb4, 0, -pi / 2, 0, 1.02));
    // The power lamp, green, on the front.
    box(0.5, 0.74, 0.342, 0.012, 0.012, 0.004, 0x7cf06a, 'white', 0, 0, 0, 'glow');
    // The lid lifts on its hinges at the back.
    swing(
      0,
      0.86,
      -0.34,
      -1.2,
      {
        axis: 'x',
        shut: [0, 0.895, 0, 1.22, 0.07, 0.7],
        title: ['Lift the freezer lid', 'Shut the freezer lid'],
        sound: 'none',
        kind: 'lid',
        time: 0.7,
        reach: 1.7,
        then: (open, audio) => audio.market?.('lid', open),
      },
      () => {
        box(0, 0.895, 0, 1.22, 0.07, 0.7, 0xd9d4c7);
        box(0, 0.86, 0, 1.12, 0.004, 0.6, 0x9aa0a0);
        box(0, 0.85, 0.17, 0.48, 0.016, 0.04, icy, 'white', 0, 0, 0, L);
        box(0, 0.9, 0.355, 0.4, 0.03, 0.025, 0x9a9b97, 'white', 0, 0, 0, 'metal');
      },
    );
    // The compressor grille on the back, at the west end, warm.
    for (let k = 0; k < 7; k++) box(-0.42, 0.08 + k * 0.03, -0.342, 0.26, 0.012, 0.006, 0x1a1a19);
  });
}

// Behind the freezer, between its warm grille and the wall: the cat's.
function hoard() {
  const st = { k: 0 };
  group(-10.75, 0, -2.72, 0, () => {
    const r = generator(1958);
    // Bottle caps from the seltzer, a hair elastic, a twist tie, a cork,
    // a ping-pong ball from somewhere upstairs, and her felt mouse.
    for (let k = 0; k < 6; k++)
      add('round', -0.45 + k * 0.13 + 0.03 * r(), 0.003, 0.02 * r() - 0.01, 0.03, 0.006, 0.03, k % 2 ? 0xb0b2b1 : 0x2f5a8e, 'white', 0, r() * 3, 0, 'metal');
    ring(-0.18, 0.004, 0.03, 0.03, 0.004, 0xc23b6a, pi / 2);
    line(0.1, 0.002, -0.02, 0.2, 0.002, 0.03, 0.002, 0x3c7a3c);
    pole(0.3, 0.012, -0.03, 0.011, 0.04, 0xb88a5a);
    ball(-0.34, 0.02, 0.02, 0.04, 0.04, 0.04, 0xf4f1e8);
    for (let k = 0; k < 14; k++) ball(-0.5 + 0.08 * k + 0.03 * r(), 0.003, 0.04 * r() - 0.02, 0.012, 0.007, 0.01, 0x6a4a2c);
    for (let k = 0; k < 5; k++) ball(-0.55 + 0.25 * k, 0.01, 0.05 * r(), 0.05, 0.02, 0.04, 0x8d8a83, 'white', 'petal');
    // The mouse: grey felt, a string tail, one bead eye gone.
    group(0.05, 0, 0.0, 0.7, () => {
      add('ball', 0, 0.018, 0, 0.07, 0.036, 0.04, 0x7c7d80, 'white', 0, 0, 0);
      add('ball', 0.03, 0.02, 0, 0.03, 0.028, 0.028, 0x7c7d80, 'white', 0, 0, 0);
      ball(0.042, 0.03, 0.012, 0.012, 0.012, 0.004, 0xd9a3a8);
      ball(0.044, 0.026, -0.008, 0.005, 0.005, 0.005, 0x111111);
      line(-0.035, 0.008, 0, -0.1, 0.002, 0.03, 0.0015, 0xc9bda4);
      touch(0, 0.02, 0, 0.06, 0.5, 'Squeeze the mouse', (a) => {
        a.market?.('squeak');
        if (++st.k === 1)
          egg('biscuits-hoard', 'Behind the freezer', 'Found where the shop cat keeps her things, behind the freezer at Hudson Market.');
      });
    });
  });
}

export function cold() {
  cooler();
  freezer();
  hoard();
}
