// The listening station at Side B. Two decks on the desk: the arm swings
// over and comes down on the cue, the platter runs up to speed and the
// record is heard; lift the arm and it runs down. The left deck has the
// Park Row Trio's side B on it (the tune the trio plays at the Night
// Owl), the right a test pressing Eddie Marsh left for Theo. A lighted
// glass on a gooseneck is set over the left stylus: through it, the groove.
// Built in the shop frame, from sideB() in side-b.js.
import { loft, pipe } from '../assets/profiles.js';
import { add, ring, animateParts, box, group, line, pi, plane, point, pole, solid } from '../render.js';
import { mover, worked } from '../works.js';
import { touch } from '../touch.js';
import { scope } from '../peephole.js';
import { brass } from '../block.js';
import { tag } from './sheet.js';
import './words.js';

const walnut = 0x5b3a24,
  alloy = 0xb9bab2,
  vinyl = 0x0d0c0e;
const egg = (id, name, line) => worked.listen?.('egg', { id, name, line });
const at = (x, y, z) => {
  const p = point(x, y, z);
  return [p.x, p.y, p.z];
};

// Where the stylus comes down, in the deck's frame: the arm's pivot, its
// length and the swing that puts the needle in the lead-in groove.
const pivot = [0.165, 1.11, -0.125],
  arm = 0.235,
  swing = -0.48,
  centre = [-0.045, 0];
const needle = [pivot[0] + arm * Math.sin(swing), pivot[2] + arm * Math.cos(swing)];

function deck(x, z, side, label) {
  const sound = side === 'trio' ? 'trio' : 'band';
  const where = at(x, 1.1, z);
  const spin = { goal: 0, w: 0, angle: 0, last: 0, speed: 1, playing: false };
  let platter;
  group(x, 0, z, 0, () => {
    // A walnut plinth, a brushed top plate, the platter's bearing.
    box(0, 1.03, 0, 0.5, 0.08, 0.4, walnut, 'wood');
    box(0, 1.0715, 0, 0.49, 0.003, 0.39, alloy, 'white', 0, 0, 0, 'metal');
    solid(0, 1.03, 0, 0.5, 0.08, 0.4);
    for (const a of [-1, 1]) for (const b of [-1, 1]) box(a * 0.22, 0.995, b * 0.17, 0.04, 0.01, 0.04, 0x1a1817);
    pole(centre[0], 1.076, centre[1], 0.14, 0.006, 0x1d1c1c);
    // The platter, the mat and the record turn together.
    platter = animateParts(
      centre[0],
      1.08,
      centre[1],
      (m) => {
        const t = performance.now() / 1000,
          dt = Math.min(0.05, Math.max(0, t - spin.last));
        spin.last = t;
        // A belt drive: a second or so up to speed, longer to run down.
        const target = spin.goal * 3.491 * spin.speed;
        spin.w += (target - spin.w) * Math.min(1, dt * (spin.goal ? 2.2 : 0.7));
        spin.angle = (spin.angle + spin.w * dt) % (2 * pi);
        m.makeRotationY(-spin.angle);
        if (!spin.goal && spin.w < 0.02) {
          spin.w = 0;
          return true;
        }
      },
      () => {
        const [cx, cz] = centre;
        const drum = loft(
          'vinylRim',
          [
            [-0.5, 0],
            [-0.5, 1],
            [0.5, 1],
            [0.5, 0],
          ],
          108,
        );
        const platterDisc = (x, y, z, r, h, c, map = 'white', mode) =>
          add(drum, x, y, z, r, h, r, c, map, 0, 0, 0, mode);
        platterDisc(cx, 1.0825, cz, 0.152, 0.013, alloy, 'white', 'metal');
        // The strobe dots on the rim, which stand still at the right speed.
        for (let k = 0; k < 36; k++) {
          const a = (k / 36) * 2 * pi;
          box(cx + 0.1528 * Math.cos(a), 1.0825, cz + 0.1528 * Math.sin(a), 0.004, 0.006, 0.003, 0x3a3836, 'white', -a);
        }
        platterDisc(cx, 1.0895, cz, 0.149, 0.0015, 0x232222);
        platterDisc(cx, 1.0915, cz, 0.1515, 0.0022, vinyl, 'white', 'metal');
        // The run-out and the lead-in catch the light differently.
        platterDisc(cx, 1.0928, cz, 0.06, 0.0004, 0x1c1b1d, 'white', 'metal');
        platterDisc(cx, 1.0932, cz, 0.0505, 0.0006, side === 'trio' ? 0xd9b35a : 0xf1ede2);
        tag(label, cx, 1.0937, cz, 0.1, 0, -pi / 2);
        pole(cx, 1.097, cz, 0.0035, 0.012, alloy, 'white', 'metal');
      },
      6,
    );
    platter.asleep = true;
    // The arm: its base, the rest it lies on, the cue lever.
    pole(pivot[0], 1.084, pivot[2], 0.026, 0.026, 0x2b2a29, 'white', 'metal');
    pole(pivot[0], 1.1, pivot[2], 0.012, 0.012, alloy, 'white', 'metal');
    box(pivot[0], 1.088, pivot[2] + 0.205, 0.012, 0.03, 0.012, 0x2b2a29);
    box(pivot[0], 1.1035, pivot[2] + 0.205, 0.022, 0.004, 0.014, 0x2b2a29);
    box(pivot[0] + 0.05, 1.085, pivot[2] + 0.02, 0.012, 0.024, 0.012, alloy, 'white', 0, 0, 0, 'metal');
    box(pivot[0] + 0.05, 1.099, pivot[2] + 0.03, 0.01, 0.006, 0.03, 0x1a1817);
    // Speed keys, 33 and 45, at the front left.
    for (const k of [0, 1])
      box(-0.205 + k * 0.034, 1.075, 0.165, 0.028, 0.006, 0.02, k ? 0x6b6a64 : 0xd8d6cc, 'white', 0, 0, 0, 'metal');
  });
  const play = (audio, on) => {
    audio.sideB?.(sound, on, where, spin.speed);
    audio.sideB?.('crackle', on, where, spin.speed);
  };
  let timer = 0;
  group(x, 0, z, 0, () =>
    mover(
      pivot[0],
      pivot[1],
      pivot[2],
      (m, s) => {
        // Up on the cue, across, and down into the lead-in.
        const across = Math.min(1, Math.max(0, (s - 0.12) / 0.62)),
          lift = 0.012 * (s < 0.12 ? s / 0.12 : s < 0.74 ? 1 : (1 - s) / 0.26);
        m.makeRotationY(swing * across * across * (3 - 2 * across));
        m.setPosition(0, lift, 0);
      },
      {
        title: ['Put the needle down', 'Lift the needle'],
        sound: 'none',
        kind: 'turntable',
        time: 2.1,
        reach: 1.5,
        hit: [pivot[0] - 0.02, 1.11, pivot[2] + 0.11, 0.09, 0.05, 0.3],
        then: (on, audio) => {
          clearTimeout(timer);
          audio.sideB?.('cue', on);
          spin.goal = on ? 1 : 0;
          spin.playing = false;
          platter.asleep = false;
          if (on)
            timer = setTimeout(() => {
              spin.playing = true;
              play(audio, true);
            }, 1950);
          else play(audio, false);
        },
      },
      () => {
        const [px, py, pz] = pivot;
        // A straight arm on a gimbal, the counterweight behind, the headshell
        // with its finger lift, the cartridge and its stylus.
        line(px, py, pz - 0.055, px, py, pz + 0.205, 0.0032, alloy, 'pole', 'white', 'metal');
        add('round', px, py, pz - 0.075, 0.034, 0.03, 0.034, 0x2a2928, 'white', pi / 2, 0, 0, 'metal');
        box(px, py - 0.004, pz + 0.225, 0.018, 0.006, 0.038, 0x1a1817, 'white', -0.35);
        box(px + 0.013, py - 0.001, pz + 0.24, 0.016, 0.003, 0.004, alloy, 'white', -0.35, 0, 0, 'metal');
        box(px, py - 0.0105, pz + 0.229, 0.012, 0.01, 0.017, side === 'trio' ? 0x9e2a20 : 0x2f3f5c, 'white', -0.35);
        // The cantilever and the diamond, which sits in the groove.
        line(px, py - 0.0168, pz + arm, px, py - 0.0128, pz + arm - 0.005, 0.0003, alloy, 'pole', 'white', 'metal');
        box(px, py - 0.0172, pz + arm, 0.0003, 0.0006, 0.0003, 0xe8f0ff, 'white', 0, 0, 0, 'metal');
      },
    ),
  );
  // The speed key. A record cut at 33⅓ played at 45 runs a third fast.
  touch(
    x - 0.188,
    1.08,
    z + 0.165,
    0.03,
    1.4,
    () => (spin.speed > 1 ? 'Press 33' : 'Press 45'),
    (audio) => {
      spin.speed = spin.speed > 1 ? 1 : 1.35;
      platter.asleep = false;
      audio.sideB?.('speed');
      if (spin.playing) {
        play(audio, true);
        if (side === 'trio' && spin.speed > 1)
          egg('sideb-45', 'Forty-five', 'Played the Park Row Trio a third too fast at the listening desk at Side B.');
      }
    },
  ).arm = true;
  return { needle: at(x + needle[0], 1.0935, z + needle[1]), spin };
}

// ---- The groove under the left stylus ------------------------------------
// About a hundredth of the record's face, true to scale: a groove pitch of
// a tenth of a millimetre, the land between in polished black, the walls
// cut with the music. While the record turns the cut runs under the tip.
function groove(x, z, spin) {
  const [nx, nz] = needle,
    a = Math.atan2(nz - centre[1], nx - centre[0]);
  group(x + nx, 1.0927, z + nz, -a, () => {
    // Local x runs out from the spindle, local z along the groove.
    animateParts(
      0,
      0,
      0,
      (m) => {
        if (!spin.playing) return;
        // About 38 cm of groove a second under the lead-in at 33⅓; shown
        // slowed a thousand times, as the tip feels it.
        const t = performance.now() / 1000;
        m.makeTranslation(0, 0, ((t * 0.0004 * spin.speed) % 0.0012) - 0.0006);
      },
      () => {
        for (let g = -9; g <= 9; g++) {
          for (let k = -10; k < 10; k++) {
            // A zigzag two segments long, so the cut runs on without a seam.
            const z0 = k * 0.0006,
              wob = 0.000016 * (k % 2 ? 1 : -1) * (1 + 0.6 * Math.sin(g * 0.9));
            box(
              g * 0.0001 + wob,
              0,
              z0,
              0.000045,
              0.00004,
              0.00064,
              0x050506,
              'white',
              (k % 2 ? 1 : -1) * 0.05,
              0,
              0,
              'metal',
            );
          }
        }
      },
      1.2,
    );
    // Dust in the groove, a fibre, a fleck of last year's cleaning fluid.
    for (let k = 0; k < 7; k++)
      add(
        'ball',
        0.0004 * Math.sin(k * 2.1),
        0.000044,
        0.0009 * Math.cos(k * 1.3) + 0.0022,
        0.00006 + 0.00003 * (k % 3),
        0.000069,
        0.00014 - 0.000014 * k,
        k % 2 ? 0xa79682 : 0x76685e,
        'white',
        k,
        k * 0.7,
      );
    const lint = pipe(
      'stylusLint',
      [
        [-0.00071, 0, 0.00052],
        [-0.00034, 0.00016, 0.00044],
        [-0.00008, 0.00013, 0.00064],
        [0.00033, 0, 0.00058],
      ],
      0.000021,
    );
    add(lint, 0, 0.00004, 0, 1, 1, 1, 0x867c6a);
    line(-0.0012, 0.00004, -0.0031, 0.0009, 0.00005, -0.0016, 0.00001, 0xd6d0c0, 'pole', 'white', 'petal');
  });
}

// ---- The glass on a gooseneck ------------------------------------------------
// A lighted magnifier clamped by the deck, set low beside the stylus and
// looking along the groove at the tip.
function glass(x, z) {
  const [nx, nz] = needle,
    r = Math.hypot(nx - centre[0], nz - centre[1]),
    out = [(nx - centre[0]) / r, (nz - centre[1]) / r],
    tip = [x + nx, 1.0928, z + nz],
    to = [tip[0] + 0.034 * out[0], 1.104, tip[2] + 0.034 * out[1]],
    base = [x - 0.0, 0.99, z + 0.21];
  pole(base[0], base[1] + 0.006, base[2], 0.022, 0.012, 0x24221f, 'white', 'metal');
  const yaw = Math.atan2(-(tip[0] - to[0]), -(tip[2] - to[2]));
  const neck = pipe(
    'deckGlassArm',
    [
      [0, 0.012, 0],
      [0, 0.104, -0.024],
      [0.008, 0.19, -0.095],
      [to[0] - base[0], 0.183, to[2] - base[2]],
      [to[0] - base[0], to[1] - base[1] + 0.016, to[2] - base[2]],
    ],
    0.003,
  );
  add(neck, ...base, 1, 1, 1, 0x34312c, 'white', 0, 0, 0, 'metal');
  group(to[0], to[1], to[2], yaw, () => {
    ring(0, 0, 0, 0.016, 0.0022, 0x2b2824, -0.3, 0, 'metal');
    const glass = loft(
      'planoLens',
      [
        [-0.0021, 0],
        [-0.0018, 0.009],
        [-0.0006, 0.015],
        [0.0006, 0.015],
        [0.0018, 0.009],
        [0.0021, 0],
      ],
      36,
    );
    add(glass, 0, 0, 0, 1, 1, 1, 0xd9edf2, 'white', pi / 2 - 0.3, 0, 0, 'vitrine');
    box(0.021, 0, 0, 0.008, 0.008, 0.01, 0xfff0c8, 'white', 0, 0, 0, 'glow');
  });
  scope(to[0], to[1], to[2], {
    title: ['Look through the glass at the stylus', 'Step back'],
    kind: 'lens',
    at: [to[0] - 0.006 * out[0], 1.1, to[2] - 0.006 * out[1]],
    toward: tip,
    fov: 2.4,
    near: 0.002,
    box: [0.05, 0.03, 0.05],
    reach: 1.3,
    id: 'sideb-stylus',
    sound: 'glass',
  });
}

export function listeningDesk() {
  const left = deck(2.32, -2.36, 'trio', 'sbLabelA');
  deck(3.12, -2.36, 'band', 'sbLabelB');
  groove(2.32, -2.36, left.spin);
  glass(2.32, -2.36);
}
