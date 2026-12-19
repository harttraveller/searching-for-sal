// The band's things answer: each drum and cymbal of the house kit its own
// voice, the bass's four open strings, the microphone (the PA's pilot
// light comes up with it) and the light board by the coat check with its
// three tumblers, STAGE, HOUSE and BAR, as Frankie taped them.
// kit(), strings() and microphone() are called inside the frames of the
// kit, the bass and the mic stand in owl.js; the rest is in the shop frame.
import { group, animateParts, ball, box, capture, line, pole, point, ring, pi, tintPart } from '../render.js';
import { eased } from '../edges.js';
import { Box3 } from 'three';
import { touch, touchBox } from '../touch.js';
import { light } from '../works.js';
import { lamps } from '../illumination.js';
import { egg, every } from '../eggs/kit.js';
import { slip, tag } from './sheet.js';
import './words.js';

const silver = 0xbdc0bd,
  black = 0x1d1a21,
  steel = 0x3b3a3c;
const play = (audio, kind, k) => audio.owl?.(kind, k);

// ---- The house kit, in the frame of traps() ------------------------------
export function kit() {
  const hits = [
    ['Kick the bass drum', 0, 0.301, 0.18, 0.2, 'kick'],
    ['Press the bass drum pedal', 0, 0.05, -0.3, 0.07, 'kick'],
    ['Hit the tom', 0.063, 0.81, 0.016, 0.13, 'tom', 0],
    ['Hit the floor tom', -0.451, 0.62, -0.189, 0.17, 'tom', 1],
    ['Hit the snare', 0.354, 0.69, -0.25, 0.15, 'snare'],
    ['Hit the ride cymbal', -0.617, 1.04, 0.214, 0.22, 'ride'],
    ['Hit the crash cymbal', 0.465, 1.15, 0.274, 0.18, 'crash'],
    ['Hit the hi-hat', 0.704, 0.86, -0.379, 0.13, 'hat', 0],
    ['Press the hi-hat pedal', 0.677, 0.04, -0.498, 0.07, 'hat', 1],
  ];
  for (const [title, x, y, z, r, kind, k] of hits) touch(x, y, z, r, 1.9, title, (audio) => play(audio, kind, k));
  // The crash is cracked from the edge in, a hairline in the lathe marks.
  // Same roll, origin and spun profile as the crash in drum-kit.js.
  group(
    0.465,
    1.14,
    0.274,
    0,
    () => {
      const r = 0.214;
      const trace = [0.371, 0.397, 0.448, 0.486, 0.51, 0.6, 0.667, 0.703, 0.79, 0.835, 0.864, 0.957, 1];
      let last;
      for (const t of trace) {
        const a = 0.21 + 0.013 * Math.sin(t * 66);
        const h = t < 0.51 ? 0.04 + 0.057 * (0.51 - t) : t < 0.835 ? 0.017 + 0.071 * (0.835 - t) : 0.103 * (1 - t);
        const point = [r * t * Math.cos(a), r * h + 0.00032, r * t * Math.sin(a)];
        if (last) line(...last, ...point, 0.00054, 0x27190e);
        last = point;
      }
    },
    1,
    0,
    0.19,
  );
}

// ---- The bass's open strings, in the frame of bass() ----------------------
// Low to high is E, A, D, G; whoever plucks them in that order has tuned
// up the way Eddie does before the first set.
const open = [28, 33, 38, 43],
  heard = [];
// 'body' is the bass's own solids, which must not hide its strings: a box
// round a bass turned to the room is far wider than the bass.
export function strings(body = []) {
  open.forEach((midi, i) => {
    const j = i - 1.5,
      x = j * 0.0228;
    const bounds = new Box3().setFromPoints(
      [0, 1, 2, 3, 4, 5, 6, 7].map((k) => point(x + (k & 1 ? 0.0115 : -0.0115), 0.95 + (k & 2 ? 0.275 : -0.275), 0.1 + (k & 4 ? 0.012 : -0.012))),
    );
    touchBox(bounds, 1.7, 'Pluck the ' + 'EADG'[i] + ' string', (audio) => {
      play(audio, 'pluck', midi);
      heard.push(i);
      if (heard.length > 4) heard.shift();
      if (heard.join() === '0,1,2,3')
        egg('owl-tuned', 'Open strings', "Plucked the bass's four open strings, low to high, as the bassist does before a set.");
    }, body);
  });
}

// ---- The microphone, in the frame of mic() -------------------------------
let pilot = null,
  micOn = false;
export function microphone() {
  touch(0, 1.57, 0, 0.1, 1.8, () => (micOn ? 'Switch the microphone off' : 'Switch the microphone on'), (audio) => {
    micOn = !micOn;
    slider.asleep = false;
    play(audio, 'mic', micOn ? 1 : 0);
    if (pilot) tintPart(pilot, micOn ? 1 : 0.12);
  });
  // The switch on the stem: a small slide in a chrome plate.
  // Mount the slide to the lower band of the microphone grille.
  eased(0, 1.479, 0.0245, 0.019, 0.022, 0.016, steel);
  eased(0, 1.47, 0.033, 0.018, 0.04, 0.006, silver, 0, 0, 0, 'alloy');
  eased(0, 1.47, 0.036, 0.0105, 0.025, 0.001, black);
  for (const s of [-1, 1]) {
    const y = 1.47 + s * 0.016;
    ball(0, y, 0.036, 0.0036, 0.0036, 0.0014, steel);
    box(0, y, 0.0367, 0.0023, 0.0004, 0.0002, black, 'white', 0, 0, 0.42 * s);
  }
  box(0, 1.462, 0.0366, 0.007, 0.005, 0.0003, 0xb52c21);
  const slider = animateParts(0, 1.465, 0.038, m => {
    m.makeTranslation(0, micOn ? 0.011 : 0, 0);
    return true;
  }, () => {
    eased(0, 1.465, 0.038, 0.009, 0.012, 0.004, 0x323237);
    for (let j = -2; j <= 2; j++)
      box(0, 1.465 + j * 0.0018, 0.0401, 0.0075, 0.0008, 0.0006, steel);
  });
}

// ---- The PA's pilot light and the light board (shop frame) ----------------
export function board() {
  // A red jewel on the PA's face, dark until the microphone is on.
  pole(-1.77, 1.44, -2.205, 0.014, 0.012, black);
  [pilot] = capture(() => ball(-1.77, 1.44, -2.198, 0.016, 0.016, 0.012, 0xff3a24, 'white', 'glow'));
  let dimmed = false;
  every(() => {
    if (dimmed || !pilot?.mesh) return;
    dimmed = true;
    tintPart(pilot, micOn ? 1 : 0.12);
  });
  // The light board on the back wall, beside the coat check: a steel box
  // with three tumbler switches and a pilot over each.
  const bx = -3.18,
    by = 1.3,
    bz = -7.915;
  box(bx, by, bz + 0.03, 0.56, 0.4, 0.06, steel, 'white', 0, 0, 0, 'metal');
  box(bx, by, bz + 0.061, 0.5, 0.34, 0.003, 0x58575a, 'white', 0, 0, 0, 'metal');
  line(bx - 0.24, by + 0.2, bz + 0.03, bx - 0.24, 3.8, bz + 0.03, 0.012, steel);
  const stagePoints = [point(-3.377, 3.049, -5.377), point(-3.377, 3.049, -3.76)];
  let groups = null;
  // The club's own lamps, found once the block is lit: the two cans over
  // the band, the lamps over and behind the bar, and the rest of the house.
  function find() {
    if (groups) return groups;
    const all = lamps().filter((l) => l.at && !l.hall && l.hall !== 0);
    const stage = all.filter((l) => stagePoints.some((p) => Math.hypot(l.at[0] - p.x, l.at[1] - p.y, l.at[2] - p.z) < 0.5));
    const row = stage[0]?.row;
    const mine = all.filter((l) => l.row === row && !stage.includes(l));
    // Shop x is world z + 8 here; the bar is on the right, past x 1.3.
    const bar = mine.filter((l) => l.at[2] + 8 > 1.3);
    const house = mine.filter((l) => !bar.includes(l) && l.at[1] > 2);
    return (groups = [stage, house, bar]);
  }
  const state = [true, true, true],
    levers = [],
    jewels = [];
  ['STAGE', 'HOUSE', 'BAR'].forEach((name, i) => {
    const x = bx - 0.16 + 0.16 * i,
      jewel = capture(() => ball(x, by + 0.1, bz + 0.068, 0.024, 0.024, 0.012, 0xffb04a, 'white', 'glow'))[0];
    jewels[i] = jewel;
    ring(x, by + 0.1, bz + 0.064, 0.011, 0.003, silver, pi / 2);
    tag('owlBoard' + i, x, by + 0.15, bz + 0.064, 0.13);
    box(x, by - 0.04, bz + 0.066, 0.05, 0.08, 0.008, silver, 'white', 0, 0, 0, 'metal');
    const motion = animateParts(
      x,
      by - 0.04,
      bz + 0.07,
      (m) => {
        m.makeRotationX(state[i] ? -0.5 : 0.5);
        return true;
      },
      () => {
        line(x, by - 0.04, bz + 0.07, x, by - 0.005, bz + 0.07, 0.007, black);
        ball(x, by - 0.003, bz + 0.07, 0.016, 0.016, 0.016, 0x2a2525);
      },
      6,
    );
    levers[i] = motion;
    touch(x, by - 0.03, bz + 0.08, 0.05, 1.5, () => (state[i] ? 'Switch the ' + name.toLowerCase() + ' lights off' : 'Switch the ' + name.toLowerCase() + ' lights on'), (audio) => {
      state[i] = !state[i];
      motion.asleep = false;
      audio.hand('switch', state[i]);
      light(find()[i], state[i], audio);
      if (jewel) tintPart(jewel, state[i] ? 1 : 0.15);
      if (i === 0 && !state[0])
        egg('owl-ballad', 'For the ballad', 'Took the stage lights down to leave the room on its candles, as the note on the board asks.');
    });
  });
  // The band's lights come up for the first set and go down after the
  // last: at 5 pm the cans over the kit are dark, at 9 they are on. A
  // visitor's hand on the board holds until the next change of the hour.
  let showing = null;
  every(({ hour }) => {
    if (!jewels[0]?.mesh || hour === undefined) return;
    const h = hour % 24,
      show = h >= 20.5 || h < 3;
    if (show === showing) return;
    showing = show;
    state[0] = show;
    levers[0].asleep = false;
    light(find()[0], show);
    tintPart(jewels[0], show ? 1 : 0.15);
  });
  slip('owlBoardNote', bx + 0.4, by + 0.02, bz + 0.005, 0.16, 0xf4e8c8, 0, 0, 0.06);
}
