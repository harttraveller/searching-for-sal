import { vessel } from '../assets/miniatures.js';
// The pickle barrel the soup board tells people to ask about, in the
// pocket between the till and the cereal bay: oak staves, iron hoops,
// brine, the half-sours riding in it, the tongs on a nail. Its loose lid
// lifts off and is set back. And the cat's two bowls by the back door.
// World frame.
import { add, ball, box, group, line, pi, pole, ring, solid } from '../render.js';
import { mover } from '../works.js';
import { generator } from '../eggs/kit.js';
import { iron } from '../block.js';

const oak = 0x7b5230,
  brine = 0x5d6a3a;

function barrel() {
  group(-7.95, 0, 5.72, 0, () => {
    const r = generator(4646);
    solid(0, 0.4, 0, 0.5, 0.8, 0.5);
    // Staves: a ring of narrow boards bellied at the middle.
    for (let k = 0; k < 18; k++) {
      const a = (k * 2 * pi) / 18;
      for (const [y, h, rad] of [[0.18, 0.36, 0.225], [0.575, 0.43, 0.226]])
        add('box', rad * Math.cos(a), y, rad * Math.sin(a), 0.08, h, 0.025, k % 3 ? oak : 0x6f4826, 'wood', 0, -a + pi / 2, 0);
    }
    for (const y of [0.06, 0.32, 0.5, 0.74]) ring(0, y, 0, y > 0.2 && y < 0.6 ? 0.245 : 0.235, 0.008, iron, pi / 2);
    // The brine and what rides in it.
    pole(0, 0.7, 0, 0.215, 0.004, brine, 'white', 'dew');
    for (let k = 0; k < 16; k++) {
      const a = r() * 2 * pi,
        d = 0.17 * Math.sqrt(r());
      add('ball', d * Math.cos(a), 0.703, d * Math.sin(a), 0.11, 0.032, 0.035, k % 4 ? 0x5b7a2e : 0x6f8a3a, 'white', 0, r() * pi, 0.1);
    }
    for (let k = 0; k < 6; k++) add('ball', 0.15 * Math.cos(k), 0.706, 0.15 * Math.sin(k), 0.012, 0.004, 0.012, 0xe8e2c0, 'white', 0, 0, 0, 'petal');
    // The tongs on the rim.
    line(0.2, 0.8, -0.05, 0.05, 0.72, 0.03, 0.006, 0xb9bcbd, 'pole', 'white', 'metal');
    line(0.2, 0.8, -0.03, 0.06, 0.72, 0.06, 0.006, 0xb9bcbd, 'pole', 'white', 'metal');
    // The lid: boards on two battens, a knob.
    mover(
      0,
      0.79,
      0,
      (m, s) => m.makeRotationZ(-0.5 * s).setPosition(0.28 * s, 0.12 * Math.sin(pi * s) + 0.02 * s, 0),
      {
        title: ['Lift the barrel lid', 'Put the lid back'],
        sound: 'none',
        kind: 'lid',
        time: 0.5,
        reach: 1.6,
        then: (open, audio) => audio.market?.('barrel', open),
      },
      () => {
        pole(0, 0.8, 0, 0.25, 0.02, 0x8a5d36, 'wood');
        for (const x of [-0.08, 0.08]) box(x, 0.816, 0, 0.04, 0.014, 0.4, 0x6f4826, 'wood');
        pole(0, 0.826, 0, 0.025, 0.036, 0x5a3a20, 'wood');
      },
    );
  });
}

function bowls() {
  group(-11.55, 0, 2.32, 0.4, () => {
    vessel(0, 0, 0, 0.065, 0.044, 0x8e2e2a, 'bowl');
    for (let i = 0; i < 61; i++) {
      const r = 0.0065 * Math.sqrt(i);
      add(
        'pebble',
        r * Math.cos(i * 2.4),
        0.039 + 0.003 * Math.sin(3.1 * i),
        r * Math.sin(i * 2.4),
        0.012,
        0.008,
        0.011,
        i % 2 ? 0x734527 : 0x4d3018,
      );
    }
    pole(0, 0.036, 0, 0.055, 0.004, 0x5b3a22);
    for (let k = 0; k < 9; k++)
      add(
        'pebble',
        0.07 * Math.cos(k * 2.3) * 0.4 + 0.12,
        0.004,
        0.06 * Math.sin(k * 1.7),
        0.01,
        0.006,
        0.009,
        0x5b3a22,
      );
    vessel(0, 0, 0.16, 0.06, 0.044, 0xd9d6cc, 'bowl');
    pole(0, 0.038, 0.16, 0.052, 0.002, 0x4d5d63, 'white', 'dew');
  });
}

export function pantryFloor() {
  barrel();
  bowls();
}
