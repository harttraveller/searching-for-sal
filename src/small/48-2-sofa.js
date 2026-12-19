import { fluff } from '../assets/minuscule.js';
// 48 Hudson, second floor, under Mina Adler's sofa: what a tailor's floor
// sheds and nobody sweeps, wool lint of every colour she has cut this
// year, and in it, for the eight-millimetre visitor, a casemaking clothes
// moth's larva grazing a fallen navy remnant. It spins its case of silk
// and the fibres it eats, adding at both ends as it grows, so the case is
// banded with the cloths it has eaten in order: grey, navy, a red thread,
// navy again. The head and the first three pairs of legs come out of the
// front of the case to feed; the frass behind it is the colour of the
// cloth.
import { add, animateParts, ball, group, line, pi, plane } from '../render.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { studios } from '../flats.js';
import { found } from './kit-48-50.js';

const navy = 0x1f2a44,
  grey = 0x6f6c68,
  red = 0x8c2128;
// A soft private generator, so nothing here moves the global one.
const r = (k) => ((Math.sin(k * 12.9898 + 4.1) * 43758.5453) % 1 + 1) % 1;

export function underSofa() {
  const [, , , , , , sx, sz] = studios[4];
  group(sx + 0.26, 0, sz + 0.05, 0.4, () => {
    // The remnant: a square of navy wool, grazed bare along a wandering
    // track with three holes eaten right through.
    plane(0, 0.0007, 0, 0.11, 0.08, navy, 'white', 0, -pi / 2, 0, 'petal');
    for (let k = 0; k < 14; k++) {
      const t = k / 13,
        x = -0.04 + 0.07 * t,
        z = 0.012 * Math.sin(t * 5);
      plane(x, 0.00078, z, 0.007, 0.006, 0x3a4664, 'white', t, -pi / 2, 0, 'petal');
    }
    for (const [x, z, d] of [
      [-0.02, -0.004, 0.004],
      [0.006, 0.01, 0.0026],
      [0.022, 0.0, 0.003],
    ])
      plane(x, 0.0008, z, d, d * 0.8, 0x14110e, 'white', 0, -pi / 2, 0, 'petal');
    // Lint: fibres of the year's cloths, curled across the boards, and two
    // felted balls of dust.
    const wools = [navy, grey, red, 0x2f4a3a, 0xc8b89a, 0x5a3a4a, 0x1a1a1a];
    for (let k = 0; k < 40; k++) {
      const a = r(k) * 2 * pi,
        d = 0.03 + 0.17 * r(k + 50),
        x = Math.cos(a) * d,
        z = Math.sin(a) * d * 0.7,
        b = r(k + 90) * pi,
        l = 0.006 + 0.014 * r(k + 120);
      line(
        x,
        0.0003,
        z,
        x + Math.cos(b) * l,
        0.0004 + 0.0004 * r(k),
        z + Math.sin(b) * l,
        0.00009,
        wools[k % wools.length],
        'pole',
        'white',
        'petal',
      );
    }
    for (const [x, z, s] of [
      [-0.12, 0.05, 0.018],
      [0.1, -0.07, 0.012],
    ]) {
      fluff(x, z, s, 0xa49d91);
    }
    // Frass behind the larva, the colours of what it ate.
    for (let k = 0; k < 16; k++)
      ball(
        -0.016 - 0.0012 * k + 0.0008 * Math.sin(k),
        0.0009,
        0.006 + 0.0012 * Math.cos(k * 1.7),
        0.00045,
        0.0004,
        0.0006,
        k % 5 ? navy : grey,
        'white',
        'petal',
      );
    // The case, 7 mm, lying on the grazed track, anchored with silk.
    group(-0.008, 0.0016, 0.004, 0.35, () => {
      const bands = [grey, grey, navy, red, navy, navy];
      bands.forEach((c, k) =>
        ball(-0.0032 + k * 0.0013, 0, 0, 0.0019, 0.0016 - Math.abs(k - 2.5) * 0.00012, 0.0017, c, 'white', 'petal'),
      );
      for (let k = 0; k < 10; k++)
        line(
          -0.004 + k * 0.0008,
          0.0004,
          -0.0007,
          -0.004 + k * 0.0008 + 0.0003,
          0.0007,
          0.0007,
          0.00005,
          0xd8d0c0,
          'pole',
          'white',
          'petal',
        );
      for (const s of [-1, 1])
        line(-0.0035, -0.0004, 0, -0.0055, -0.0016, s * 0.002, 0.00004, 0xe8e0d0, 'pole', 'white', 'petal');
      // The front of the larva, out of the case and feeding: it lifts and
      // dips its head every few seconds of the street's clock.
      animateParts(
        0.0042,
        0,
        0,
        (m, t) => {
          const q = Math.sin((t ?? performance.now() / 1000) * 1.1);
          m.makeRotationZ(-0.25 + 0.22 * Math.max(0, q)).premultiply(
            m.clone().makeRotationY(0.25 * Math.sin((t ?? 0) * 0.37)),
          );
        },
        () => {
          ball(0.0048, 0, 0, 0.0012, 0.0011, 0.0011, 0xece4d4, 'white', 'petal');
          ball(0.0058, -0.0001, 0, 0.0009, 0.0009, 0.001, 0x7a4a22, 'white', 'petal');
          for (const s of [-1, 1])
            for (let k = 0; k < 3; k++)
              line(
                0.0045 + k * 0.0004,
                -0.0004,
                s * 0.0004,
                0.0046 + k * 0.0004,
                -0.0011,
                s * 0.0007,
                0.00005,
                0x8a6a3a,
                'pole',
                'white',
                'petal',
              );
        },
        2,
      );
    });
    touch(
      -0.008 + 0.004,
      0.002,
      0.004,
      0.006,
      0.06,
      'Look at the case',
      (audio, notify) => {
        notify(
          'A clothes moth’s larva in the case it spins of silk and the wool it eats, adding at both ends as it grows: grey, then navy, then a red thread, then navy again. It drags the case with it when it moves. Behind it, its droppings are the colour of the cloth.',
          9000,
        );
      },
      () => lens.height < 0.02,
    );
  });
  found(
    sx + 0.2,
    0,
    sz + 0.05,
    0.16,
    0.071,
    'small-48-2-sofa',
    'Under the tailor’s sofa',
    'Walked in under Mina Adler’s sofa, where the lint of a year’s cutting lies, and found a moth’s larva grazing a navy remnant.',
  );
}
