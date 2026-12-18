// The fire in Luca's oven. The dome is open at the mouth, so one looks
// into it: a brick vault burnt clean over the fire and sooted toward the
// mouth, the oak pushed to the right-hand side as a pizzaiolo keeps it,
// a bed of coals under it, flames that lick up the side wall and roll
// across the crown, sparks drawn up and out. The fire lights the landing
// and the floor in front of it and breathes while it does. An iron door
// stands open beside the mouth; shut, it keeps the heat in. A log put on
// makes the fire flare.
//
// Built in the frame of the oven's group in interiors.js: origin on the
// floor under the dome, +z out of the mouth into the room, hearth at 1.271.
import * as T from 'three';
import { add, animateParts, ball, box, canvas, capture, line, pi, plane, shapes, tintPart } from '../render.js';
import { touch } from '../touch.js';
import { floorPool } from '../yards/pools.js';
import { variation } from '../street-trees.js';
import { worked } from '../works.js';
import { brazier } from './small.js';

const hearth = 1.271,
  base = 1.262,
  centreZ = 0.087,
  // The mouth: half width, the height where the arch springs, its rise.
  mouth = { w: 0.56, spring: 0.1, rise: 0.34 },
  iron = 0x26221f,
  brick = 0xb5694a;
const archTop = (x, m = mouth) => m.spring + m.rise * Math.sqrt(Math.max(0, 1 - (x / m.w) ** 2));

// A half sphere of radius 0.5 with the mouth cut from its front. W, H, D
// are the sizes it will be drawn at, so the cut is the same in metres.
function dome(name, W, H, D) {
  if (shapes[name]) return name;
  const g = new T.SphereGeometry(0.5, 96, 30, 0, 2 * pi, 0, pi / 2);
  const p = g.attributes.position,
    index = g.index.array,
    keep = [];
  const cut = { w: mouth.w + 0.07, spring: mouth.spring + 0.05, rise: mouth.rise + 0.05 };
  for (let k = 0; k < index.length; k += 3) {
    let X = 0,
      Y = 0,
      Z = 0;
    for (let j = 0; j < 3; j++) {
      const v = index[k + j];
      X += p.getX(v) / 3;
      Y += p.getY(v) / 3;
      Z += p.getZ(v) / 3;
    }
    X *= W;
    Y *= H;
    Z *= D;
    if (Z > 0.15 && Math.abs(X) < cut.w && Y < archTop(X, cut)) continue;
    keep.push(index[k], index[k + 1], index[k + 2]);
  }
  g.setIndex(keep);
  shapes[name] = g;
  return name;
}

// The vault as the fire lights it, painted once. u runs round the dome
// from the left side (0) past the mouth (0.25) to the fire side (0.5) and
// the back (0.75); v from the floor (bottom) to the crown (top).
function vaultMap() {
  canvas(
    'lucaVault',
    512,
    256,
    (c, w, h) => {
      const r = variation(4701);
      const img = c.createImageData(w, h),
        d = img.data;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const u = x / w,
            v = 1 - y / h;
          // Nearness to the fire round the dome, and height.
          const around = Math.cos((u - 0.52) * 2 * pi) * 0.5 + 0.5;
          const fire = around ** 2 * Math.exp(-v * 1.4);
          // The flame rolls over the crown toward the mouth and keeps it
          // burnt clean: pale brick with heat on it.
          const crown = Math.exp(-(((1 - v) * 2.6) ** 2)) * (0.35 + 0.65 * around);
          const mouthSoot = Math.exp(-(((u - 0.25) * 5) ** 2)) * (1 - 0.6 * v);
          let heat = Math.min(1.1, 1.15 * fire + 0.35 * crown) * (1 - 0.85 * mouthSoot);
          // Courses: rings of brick, staggered.
          const ring = v * 22,
            row = Math.floor(ring),
            along = u * 64 * Math.max(0.2, Math.cos(v * pi * 0.5)) + (row % 2) * 0.5,
            col = Math.floor(along);
          const joint = ring % 1 < 0.1 || along % 1 < 0.06 ? 0.5 : 1;
          const tone = 0.8 + 0.35 * (((row * 131 + col * 71) % 17) / 17);
          const soot = 0.05 + 0.04 * tone;
          let R = soot + heat * (0.9 + 0.2 * crown) * tone,
            G = soot * 0.7 + heat * (0.22 + 0.4 * heat * heat + 0.2 * crown) * tone,
            B = soot * 0.5 + heat * (0.03 + 0.18 * crown * heat) * tone;
          R *= joint;
          G *= joint;
          B *= joint;
          const i = 4 * (y * w + x);
          d[i] = Math.min(255, R * 200);
          d[i + 1] = Math.min(255, G * 190);
          d[i + 2] = Math.min(255, B * 180);
          d[i + 3] = 255;
        }
      c.putImageData(img, 0, 0);
      // Glints of white ash on the brick nearest the fire.
      for (let k = 0; k < 400; k++) {
        const u = 0.52 + r(-0.12, 0.12),
          v = r(0, 0.45);
        c.fillStyle = `rgba(255,${200 + r(0, 50)},${120 + r(0, 80)},${r(0.1, 0.4)})`;
        c.fillRect(u * w, (1 - v) * h, r(1, 3), r(1, 2));
      }
    },
    false,
    512 * 256,
  );
}
// The floor of the oven: coals heaped on the fire side, grey ash raked
// back, and the swept place in front where the pies go.
function hearthMap() {
  canvas(
    'lucaHearth',
    256,
    256,
    (c, w, h) => {
      const r = variation(4702);
      c.clearRect(0, 0, w, h);
      c.save();
      c.beginPath();
      c.ellipse(w / 2, h / 2, w / 2 - 1, h / 2 - 1, 0, 0, 7);
      c.clip();
      c.fillStyle = '#2a1c16';
      c.fillRect(0, 0, w, h);
      // Swept floor near the mouth (canvas bottom is +z, the mouth).
      const swept = c.createRadialGradient(w * 0.38, h * 0.8, 4, w * 0.38, h * 0.8, w * 0.3);
      swept.addColorStop(0, '#9b6a4a');
      swept.addColorStop(1, '#3a2a2200');
      c.fillStyle = swept;
      c.fillRect(0, 0, w, h);
      // The coal bed on the right (canvas right is +x, the fire side).
      const bed = c.createRadialGradient(w * 0.645, h * 0.55, 2, w * 0.645, h * 0.55, w * 0.22);
      bed.addColorStop(0, '#fff0a0');
      bed.addColorStop(0.25, '#ffa22a');
      bed.addColorStop(0.6, '#b8360c');
      bed.addColorStop(1, '#3a2a2200');
      c.fillStyle = bed;
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 900; k++) {
        const a = r(0, 6.28),
          d = Math.sqrt(r(0, 1)) * w * 0.2;
        const x = w * 0.645 + d * Math.cos(a),
          y = h * 0.55 + d * Math.sin(a) * 1.3;
        const hot = 1 - d / (w * 0.2);
        c.fillStyle = hot > 0.5 ? `rgba(255,${150 + 90 * hot},${40 + 60 * hot},0.8)` : `rgba(${40 + 140 * hot},${30 + 40 * hot},20,0.7)`;
        c.fillRect(x, y, r(1, 4), r(1, 3));
      }
      // Grey ash and cinders raked to the back and the left.
      for (let k = 0; k < 700; k++) {
        const x = r(0, w * 0.7),
          y = r(0, h * 0.55);
        const g = 90 + r(0, 90);
        c.fillStyle = `rgba(${g},${g * 0.95},${g * 0.9},${r(0.2, 0.6)})`;
        c.fillRect(x, y, r(1, 3), r(1, 2));
      }
      // Scorched flour where the last pies sat.
      for (let k = 0; k < 4; k++) {
        c.strokeStyle = 'rgba(40,20,10,0.5)';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(w * (0.3 + 0.13 * k), h * (0.72 + 0.04 * (k % 2)), 26, 0, 6.3);
        c.stroke();
      }
      c.restore();
    },
    false,
    256 * 256,
  );
}
function sootMap() {
  canvas('lucaSoot', 128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h * 0.75, 4, w / 2, h * 0.7, w * 0.52);
    g.addColorStop(0, 'rgba(12,8,6,0.85)');
    g.addColorStop(0.5, 'rgba(18,12,8,0.5)');
    g.addColorStop(1, 'rgba(20,14,10,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
}

// The flicker every lit thing near the fire shares, 0.75 to 1.25.
let flare = 0,
  shut = false;
const breath = (t) =>
  0.86 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 13.1 + 1.3) + 0.04 * Math.sin(t * 3.1 + 0.4) + 0.35 * flare;

export function ovenFire() {
  const W = 2.516,
    H = 2.079,
    D = 1.412;
  vaultMap();
  hearthMap();
  sootMap();
  // The fire's lamp first: everything that glows inside joins it.
  ball(0.3, 1.235, 0.15, 0.08, 0.06, 0.08, 0xffb04a, 'white', 'glow');
  // The shell, open at the mouth, and the lit vault inside it.
  add(dome('lucaDomeOut', W, H, D), 0, base, centreZ, W, H, D, 0xc47d53, 'brick');
  add(dome('lucaDomeIn', W - 0.12, H - 0.1, D - 0.08), 0, base + 0.004, centreZ, W - 0.12, H - 0.1, D - 0.08, 0xffffff, 'lucaVault', 0, 0, 0, 'glow');
  const lit = capture(() => {
    plane(0, hearth + 0.002, centreZ, W - 0.16, D - 0.1, 0xffffff, 'lucaHearth', 0, -pi / 2, 0, 'glow');
  });
  // The front of the oven: a flat brick face with an arched mouth, the
  // mouth lined back to the vault, a ring of voussoirs round it.
  const face = 0.84,
    depth = 0.1;
  const tall = 0.7;
  for (const s of [-1, 1]) box(s * 0.69, base + tall / 2, face, 0.26, tall, depth, brick, 'brick');
  box(0, base + tall + 0.025, face + 0.01, 1.68, 0.05, depth + 0.06, 0xd3a07c, 'stone');
  const strips = 14;
  for (let k = 0; k < strips; k++) {
    const x0 = -mouth.w + (2 * mouth.w * k) / strips,
      x1 = x0 + (2 * mouth.w) / strips,
      y = Math.min(archTop(x0), archTop(x1)) + 0.004;
    box((x0 + x1) / 2, base + (y + tall) / 2, face, x1 - x0 + 0.004, tall - y, depth, brick, 'brick');
    // The soffit of the mouth, dark with soot, back to the vault.
    box((x0 + x1) / 2, base + y + 0.01, 0.73, x1 - x0 + 0.004, 0.03, 0.24, 0x1d1410, 'brick');
  }
  for (const s of [-1, 1]) box(s * (mouth.w + 0.015), base + mouth.spring * 0.5 + 0.02, 0.73, 0.03, mouth.spring + 0.06, 0.24, 0x24180f, 'brick');
  // Voussoirs on the face round the arch, and a keystone.
  for (let j = 0; j <= 12; j++) {
    const a = (j * pi) / 12,
      x = (mouth.w + 0.07) * Math.cos(a),
      y = mouth.spring + (mouth.rise + 0.07) * Math.sin(a);
    box(x, base + y, face + 0.055, 0.15, 0.1, 0.03, j === 6 ? 0x7a3420 : j % 2 ? 0xa86a3e : 0x8c3a26, 'white', 0, 0, a - pi / 2);
  }
  for (const s of [-1, 1]) box(s * (mouth.w + 0.07), base + mouth.spring * 0.5, face + 0.055, 0.15, mouth.spring, 0.03, 0x8c3a26);
  // Soot licked up the face above the mouth, where the smoke leaves.
  plane(0, base + mouth.spring + mouth.rise + 0.12, face + 0.052, 0.8, 0.36, 0xffffff, 'lucaSoot', 0, 0, 0, 'scar');
  // A brass plate the builder fixed above the mouth.
  box(0, base + 0.63, face + 0.054, 0.26, 0.06, 0.006, 0xb98d3c, 'white', 0, 0, 0, 'metal');

  // ---- The fire itself, on the right as one faces the mouth -------------
  const r = variation(4703);
  // Oak, two splits burning and one put on lately, end grain to the mouth.
  for (const [x, z, a, len, lift, rad] of [
    [0.42, 0.18, 0.4, 0.6, 0.05, 0.05],
    [0.26, 0.1, -0.35, 0.56, 0.05, 0.048],
    [0.36, 0.16, 0.05, 0.52, 0.14, 0.052],
    [0.55, 0.0, 1.2, 0.5, 0.05, 0.045],
  ]) {
    const dx = Math.sin(a) * len * 0.5,
      dz = Math.cos(a) * len * 0.5;
    line(x - dx, hearth + lift, z - dz, x + dx, hearth + lift + 0.02, z + dz, rad, 0x2a1a12, 'pole', 'bark');
    // Its burning underside and its ends.
    line(x - dx * 0.9, hearth + lift - rad * 0.55, z - dz * 0.9, x + dx * 0.9, hearth + lift - rad * 0.5, z + dz * 0.9, rad * 0.7, 0xc8480c, 'pole', 'white', 'neon');
  }
  const embers = capture(() => {
    for (let k = 0; k < 46; k++) {
      const a = r(0, 6.28),
        d = Math.sqrt(r(0, 1)) * 0.32;
      const x = 0.36 + d * Math.cos(a),
        z = 0.15 + d * Math.sin(a) * 1.1,
        s = r(0.018, 0.045),
        hot = 1 - d / 0.32;
      ball(x, hearth + s * 0.25, z, s, s * 0.55, s * 0.9, hot > 0.6 ? 0xffd25a : hot > 0.3 ? 0xff8a1e : 0xb2300a, 'white', 'glow');
    }
  });
  // Tongues of flame round the logs, crossed so they have body from any
  // side, and two that roll over the crown toward the mouth.
  const flames = [
    [0.38, 0.15, 0.0, 0.46, 0.5],
    [0.3, 0.12, 1.1, 0.4, 0.46],
    [0.48, 0.08, 2.2, 0.36, 0.42],
    [0.22, 0.24, 0.6, 0.3, 0.34],
    [0.52, 0.22, 1.7, 0.3, 0.36],
    [0.14, 0.04, 2.8, 0.28, 0.3],
    [0.4, 0.28, 0.3, 0.24, 0.26],
    [0.6, 0.05, 0.9, 0.3, 0.4],
  ];
  for (const [x, z, yaw, w, h] of flames) plane(x, hearth + h / 2 - 0.02, z, w, h, 0xffffff, 'white', yaw, 0, 0, 'fire');
  plane(0.2, hearth + 0.62, 0.0, 0.62, 0.46, 0xffffff, 'white', 0.15, 0, 0.95, 'fire');
  plane(-0.05, hearth + 0.78, -0.05, 0.5, 0.36, 0xffffff, 'white', -0.2, 0.25, 1.25, 'fire');
  // The fire flaring when fed: more flame, hidden below the floor until then.
  animateParts(
    0,
    0,
    0,
    (m) => {
      if (flare < 0.01) m.makeTranslation(0, -40, 0);
      else m.makeTranslation(0, -0.5 * (1 - Math.min(1, flare * 1.6)), 0);
    },
    () => {
      plane(0.34, hearth + 0.38, 0.16, 0.6, 0.76, 0xffffff, 'white', 0.5, 0, 0, 'fire');
      plane(0.42, hearth + 0.34, 0.1, 0.5, 0.68, 0xffffff, 'white', 2.0, 0, 0, 'fire');
      plane(0.1, hearth + 0.7, 0.05, 0.8, 0.5, 0xffffff, 'white', 0.1, 0, 0.9, 'fire');
    },
    10,
  );
  // Sparks drawn up the fire wall and out under the crown to the mouth.
  for (let k = 0; k < 7; k++) {
    const period = 1.3 + 0.37 * k,
      phase = k * 0.61,
      x0 = 0.36 + 0.06 * Math.sin(k * 3),
      z0 = 0.12 + 0.05 * Math.cos(k * 2);
    animateParts(
      x0,
      hearth + 0.2,
      z0,
      (m, t) => {
        const u = ((t + phase) / period) % 1;
        if (shut || u > 0.92) return m.makeTranslation(0, -40, 0);
        m.makeTranslation(-0.35 * u - 0.04 * Math.sin(u * 9 + k), 0.22 * Math.sin(u * 1.7) + 0.02 * Math.sin(u * 23), 0.62 * u * u);
      },
      () => ball(x0, hearth + 0.2, z0, 0.008, 0.008, 0.008, k % 3 ? 0xffc35a : 0xfff0b0, 'white', 'glow'),
      10,
    );
  }
  // ---- What the fire lights in front of it ---------------------------
  const pools = capture(() => {
    floorPool(0, hearth - 0.03, 0.95, 1.3, 0.26, 0x8a4a16);
    floorPool(0.15, 0, 1.75, 2.6, 2.2, 0x5c3212);
    floorPool(0.1, 0, 1.3, 1.4, 0.9, 0x4a2a10);
  });
  // The breath of the fire on all of it.
  animateParts(
    0,
    0,
    0,
    () => {
      const t = performance.now() / 1000;
      flare = Math.max(0, flare - 0.004);
      const g = breath(t) * (shut ? 0.22 : 1);
      for (const p of pools) tintPart(p, g);
      for (const p of lit) tintPart(p, 0.8 + 0.2 * g);
      for (let k = 0; k < embers.length; k += 3) tintPart(embers[k], 0.75 + 0.3 * Math.sin(t * (2 + (k % 5)) + k));
    },
    () => {},
    9,
  );
  // The iron doors: a pair hung by straps and wheels from a rail across the
  // face, slid apart to stand either side of the mouth and pushed together
  // to keep the heat in. A single slab on a hinge stood out into the room
  // like a wall; these stay flat against the brick wherever they are.
  const door = { s: 1, goal: 1, last: 0 },
    dark = 0x3a332d,
    travel = 0.63;
  box(0, base + 0.585, face + 0.088, 2.58, 0.03, 0.012, dark, 'white', 0, 0, 0, 'metal');
  for (const s of [-1, 1]) {
    // The rail's ends turn back to the brick of the dome.
    box(s * 1.285, base + 0.585, face - 0.03, 0.012, 0.03, 0.25, dark, 'white', 0, 0, 0, 'metal');
    ball(s * 1.285, base + 0.585, face + 0.094, 0.03, 0.03, 0.02, dark, 'white', 'metal');
  }
  const slideTo = () => {
    const t = performance.now() / 1000,
      dt = Math.min(0.05, Math.max(0, t - door.last));
    door.last = t;
    if (door.s !== door.goal) door.s = door.goal > door.s ? Math.min(1, door.s + dt / 0.9) : Math.max(0, door.s - dt / 0.9);
    return door.s * door.s * (3 - 2 * door.s);
  };
  for (const s of [-1, 1])
    animateParts(
      0,
      0,
      0,
      (m) => {
        m.makeTranslation(s * travel * slideTo(), 0, 0);
      },
      () => {
        const x = s * 0.322,
          z = face + 0.1;
        box(x, base + 0.27, z, 0.636, 0.54, 0.018, iron, 'white', 0, 0, 0, 'metal');
        for (const y of [0.07, 0.47]) box(x, base + y, z + 0.013, 0.62, 0.035, 0.008, dark, 'white', 0, 0, 0, 'metal');
        for (let k = 0; k < 5; k++) ball(s * (0.06 + k * 0.13), base + 0.07, z + 0.019, 0.014, 0.014, 0.01, 0x4a423a, 'white', 'metal');
        // Straps up to the wheels that ride the rail.
        for (const u of [0.12, 0.52]) {
          box(s * u, base + 0.565, z - 0.004, 0.03, 0.07, 0.006, dark, 'white', 0, 0, 0, 'metal');
          ball(s * u, base + 0.6, z - 0.004, 0.04, 0.04, 0.014, 0x5a5148, 'white', 'metal');
        }
        // The handle by the meeting edge, a bent bar worn bright in the middle.
        for (const y of [0.2, 0.34]) line(s * 0.1, base + y, z + 0.009, s * 0.1, base + y, z + 0.055, 0.008, dark, 'pole', 'white', 'metal');
        line(s * 0.1, base + 0.2, z + 0.055, s * 0.1, base + 0.34, z + 0.055, 0.011, 0x8a7f72, 'pole', 'white', 'metal');
      },
      9,
    );
  const turn = (audio) => {
    door.goal = door.goal ? 0 : 1;
    shut = !door.goal;
    audio.luca?.('ovenDoor', !shut);
  };
  // Shut, they are taken where they meet; open, by either leaf where it hangs.
  touch(0, base + 0.27, face + 0.11, 0.36, 1.9, 'Open the oven doors', turn, () => door.goal === 0);
  for (const s of [-1, 1]) touch(s * (0.322 + travel), base + 0.27, face + 0.11, 0.3, 1.9, 'Shut the oven doors', turn, () => door.goal === 1);
  // A log on the fire: the touch sits at the mouth and is offered only
  // while the door stands open.
  touch(
    0.32,
    hearth + 0.14,
    face - 0.12,
    0.2,
    2.2,
    'Put a log on the fire',
    (audio, notify) => {
      flare = 1;
      audio.luca?.('log');
      worked.listen?.('fire', { at: 'Luca’s' });
    },
    () => !shut,
  ).arm = true;
  // The short lease's fire, in the woodbox under the hearth.
  brazier();
}
