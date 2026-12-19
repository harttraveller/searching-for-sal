// What the west roofs (44, 46, 48, 50) share: one sheet of small print for
// all their papers (one byte a texel, one ink, read by the edition shader
// as a 10 by 10 atlas), a string of bulbs that keeps the hour until a hand
// works its switch, and a scatter of grit for the tar.
import { add, ball, box, capture, group, lettering, line, plane, pole, ring, section, textures, tintPart } from '../render.js';
import { touch } from '../touch.js';
import { day } from '../hours.js';
import { every } from '../eggs/kit.js';

const cells = new Map(),
  S = 112,
  N = 10;
export function cell(key, aspect, paint) {
  if (cells.has(key)) return;
  if (cells.size >= N * N) throw Error('The west roofs sheet is full: ' + key);
  cells.set(key, [cells.size, aspect, paint]);
}
function sheet() {
  if (textures.roofsWest) return;
  lettering(
    'roofsWest',
    N * S,
    N * S,
    null,
    0x221c1a,
    (c) => {
      for (const [i, aspect, paint] of cells.values()) {
        const w = 240 * Math.sqrt(aspect),
          h = 240 / Math.sqrt(aspect);
        c.save();
        c.translate((i % N) * S, Math.floor(i / N) * S);
        c.scale(S / w, S / h);
        c.beginPath();
        c.rect(0, 0, w, h);
        c.clip();
        c.textAlign = 'left';
        c.textBaseline = 'alphabetic';
        paint(c, w, h);
        c.restore();
      }
    },
    N * N * S * S,
  );
}
// A label 'w' wide with its middle at (x, y, z), facing +z before the turns.
export function tag(key, x, y, z, w, yaw = 0, rx = 0, rz = 0) {
  const entry = cells.get(key);
  if (!entry) throw Error('No west roof label called ' + key);
  sheet();
  add('plane', x, y, z, w, w / entry[1], 1, entry[0], 'roofsWest', rx, yaw, rz, 'edition');
}
// The same on a patch of paper. Lying flat: rx = -pi / 2.
export function slip(key, x, y, z, w, paper = 0xeee2c6, yaw = 0, rx = 0, rz = 0) {
  const [, aspect] = cells.get(key);
  group(
    x,
    y,
    z,
    yaw,
    () => {
      plane(0, 0, 0, w * 1.06, (w / aspect) * 1.06, paper, 'white', 0, 0, 0, 'label');
      tag(key, 0, 0, 0.0006, w);
    },
    1,
    rx,
    rz,
  );
}
// The roof's own section, drawn only from roof height.
export const deck = (id, build) => section(Math.floor(id / 2) - 1, !(id % 2), 'deck', build);

// A string of bulbs hung on its wire between the points given (each
// [x, y, z]), sagging 'dip' in each span, a bulb every 'pitch' metres.
// Returns the bulbs' parts and sockets, for a switch.
export function bulbs(points, dip = 0.22, pitch = 0.62) {
  const parts = [];
  for (let k = 1; k < points.length; k++) {
    const a = points[k - 1],
      b = points[k],
      len = Math.hypot(b[0] - a[0], b[2] - a[2]),
      n = Math.max(2, Math.round(len / pitch));
    const at = (t) => a.map((u, i) => u + t * (b[i] - u) - (i === 1 ? dip * 4 * t * (1 - t) : 0));
    for (let i = 1; i <= n; i++) {
      const p = at((i - 1) / n),
        q = at(i / n);
      line(...p, ...q, 0.005, 0x1e1d1b);
      if (i === n) continue;
      const [x, y, z] = q;
      pole(x, y - 0.03, z, 0.014, 0.05, 0x24231f, 'white', 'metal');
      parts.push(...capture(() => ball(x, y - 0.085, z, 0.05, 0.068, 0.05, 0xffd58a, 'white', 'glow')));
    }
  }
  return parts;
}
// A switch for a string of bulbs: lit from dusk to two in the morning
// until somebody works it by hand, then as they left it.
export function bulbSwitch(parts, x, y, z, reach = 1.4) {
  const state = { on: null, byHand: false };
  const set = (on) => {
    if (state.on === on) return;
    state.on = on;
    for (const p of parts) tintPart(p, on ? 1 : 0.16);
  };
  const dusk = () => {
    const h = day.hour % 24;
    return h >= 18.3 || h < 2;
  };
  every(() => {
    if (!state.byHand) set(dusk());
  });
  touch(x, y, z, 0.07, reach, () => (state.on ? 'Switch the lights off' : 'Switch the lights on'), (audio) => {
    state.byHand = true;
    set(!state.on);
    audio.hand('switch', state.on);
  });
  return state;
}

// One made thing of each kind, put down by hand where a small visitor
// will come on them: [kind, x, z, turn], kind 0 washer, 1 cigarette end,
// 2 crown cap, 3 feather.
export function lost(list) {
  for (const [t, x, z, turn] of list) made(t, x, z, turn);
}
// Small hard things on the tar, all of them drawn with shapes the block
// already has: pea gravel washed off the ballast, a lost washer, a
// cigarette end, a crown cap, a feather. 'spots' are [x, z, radius, n].
export function grit(spots, seed) {
  let s = seed >>> 0 || 1;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (const [cx, cz, rad, n] of spots) {
    for (let k = 0; k < n; k++) {
      const a = r() * 6.283,
        d = rad * Math.sqrt(r()),
        x = cx + Math.cos(a) * d,
        z = cz + Math.sin(a) * d,
        size = 0.005 + r() * r() * 0.02,
        grey = [0xb5ad9f, 0x9c968c, 0xcfc5b3, 0x8a847c, 0xc2ae90][k % 5];
      ball(x, size * 0.32, z, size, size * 0.7, size * 0.85, grey);
    }
    // One made thing to a spot, turned by the seed.
    made(Math.floor(r() * 4), cx + (r() - 0.5) * rad, cz + (r() - 0.5) * rad, r() * 3);
  }
}
function made(t, x, z, turn) {
  {
    if (t === 0) {
      // A galvanised washer off the tank's hold-down bolts.
      ring(x, 0.0016, z, 0.012, 0.0045, 0x9a9a92, Math.PI / 2, 0, 'metal');
    } else if (t === 1) {
      // A cigarette end, the filter tan, burnt to the band.
      group(x, 0.0035, z, turn, () => {
        add('pole', 0, 0, 0.0, 0.0075, 0.021, 0.0075, 0xc79a5c, 'white', Math.PI / 2, 0, 0, 'label');
        add('pole', 0, 0, 0.017, 0.0072, 0.013, 0.0072, 0xe9e4d8, 'white', Math.PI / 2, 0, 0, 'label');
        box(0, 0, 0.024, 0.0068, 0.0068, 0.0015, 0x3b3633);
      });
    } else if (t === 2) {
      // A crown cap, crimped, lying on its back.
      pole(x, 0.003, z, 0.0135, 0.006, 0xb33a2a, 'white', 'metal');
      pole(x, 0.0062, z, 0.0105, 0.0005, 0xd8d0c0, 'white', 'metal');
    } else {
      // A pigeon's covert feather, grey with a darker tip.
      group(x, 0.002, z, turn, () => {
        plane(0, 0, 0, 0.022, 0.055, 0x8f939a, 'white', 0, -Math.PI / 2 + 0.05, 0, 'linen');
        plane(0, 0.0004, 0.022, 0.018, 0.012, 0x4c4f55, 'white', 0, -Math.PI / 2 + 0.05, 0, 'linen');
        line(0, 0.0008, -0.03, 0, 0.0008, 0.028, 0.0006, 0xd9d6cf);
      });
    }
  }
}
