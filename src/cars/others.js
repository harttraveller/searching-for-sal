// Two more of the parked cars answer, each its owner's: the dark estate
// parked ahead of Sal's cab (a family's car with a child's seat in the
// back and a ticket under the wiper; its hazard lights blink), and the
// film unit's wagon with the print case on its rack (a crew's walkie-talkie
// on the back seat calls for the cab). Both open their kerb-side doors.
// The second cab is built with Sal's (sal-cab.js).
//
// Built in the car's frame: +x the kerb side, +z the nose, y 0 the road.
import { animateParts, ball, box, capture, line, tintPart } from '../render.js';
import { swing, worked } from '../works.js';
import { touch } from '../touch.js';
import { doorParts } from './sal-cab.js';
import { seams } from '../coachwork.js';

const pi = Math.PI;
const dim = (parts, on, off) => parts.forEach((p) => tintPart(p, on ? 1 : off));
function doors(c, index, wingMirror, egg) {
  let first = true;
  const then = (open) => {
    if (open && first) {
      first = false;
      worked.listen?.('egg', egg);
    }
  };
  swing(
    0.93,
    0.6,
    seams[2],
    -1.05,
    { title: ['Open the door', 'Shut the door'], sound: 'fridge', time: 0.75, reach: 1.8, kind: 'door', ajar: [1.39, 0.75, 0.66, 0.92, 0.9, 0.53], then },
    () => doorParts(0, c, wingMirror, index, true),
  );
  swing(
    0.93,
    0.6,
    seams[1],
    -1.0,
    { title: ['Open the back door', 'Shut the back door'], sound: 'fridge', time: 0.75, reach: 1.8, kind: 'door', ajar: [1.3, 0.75, -0.37, 0.74, 0.9, 0.474], then },
    () => doorParts(1, c, wingMirror, index, true),
  );
}
export function carWorks(index, type, c, { wingMirror, cut }) {
  if (!cut) return;
  if (index === 1) {
    doors(c, index, wingMirror, {
      id: 'estate-door',
      name: 'No standing',
      line: 'Opened the dark estate parked ahead of Sal’s cab, the one with the ticket under its wiper.',
    });
    hazards();
  }
  if (index === 4) {
    doors(c, index, wingMirror, {
      id: 'unit-door',
      name: 'The unit’s wagon',
      line: 'Opened the film unit’s wagon on Hudson, the print case still on its rack.',
    });
    walkie();
  }
}
// The estate's hazard switch, a red triangle on the dash: four amber
// lamps blink with the relay ticking.
function hazards() {
  const st = { on: false, audio: null, lit: false };
  const lamps = capture(() => {
    for (const s of [-1, 1]) {
      ball(0.74 * s, 0.56, 2.43, 0.07, 0.04, 0.03, 0xffa21a, 'white', 'glow');
      ball(0.74 * s, 0.62, -2.42, 0.07, 0.05, 0.03, 0xff8a10, 'white', 'glow');
    }
  });
  box(0, 0.86, 0.626, 0.05, 0.03, 0.02, 0x1d1d1e, 'white', 0, 0, 0, 'metal');
  box(0, 0.86, 0.615, 0.026, 0.022, 0.006, 0xc4261d, 'white', 0, 0, 0, 'metal');
  // The relay: it puts the lamps out once the meshes exist, then sleeps
  // until the switch wakes it.
  st.lit = true;
  const relay = animateParts(
    0,
    0.86,
    0.62,
    () => {
      const now = performance.now() / 1000,
        lit = st.on && now % 0.9 < 0.45;
      if (lit !== st.lit) {
        st.lit = lit;
        dim(lamps, lit, 0.05);
        if (st.on) st.audio?.cars?.('tick');
      }
      return !st.on;
    },
    () => {},
    60,
  );
  touch(0.0, 0.86, 0.615, 0.08, 1.9, () => (st.on ? 'Switch off the hazards' : 'Press the hazard switch'), (audio) => {
    st.on = !st.on;
    st.audio = audio;
    relay.asleep = false;
    audio.cars?.('click');
    worked.listen?.('switch', { kind: 'switch', title: 'hazards' });
  }).arm = true;
}
// On the unit's back seat a crew walkie-talkie, turned up. Pressed, it
// gives the channel: the second unit wants its picture car back.
const crew = [
  'Second unit, anybody seen the cab driver? We need the taxi back for the pickup on Charles.',
  'Locking up Charles in ten. Background, stay by the barrier.',
  'Camera wants thirty-seven B again at six, with the cab. Somebody find him.',
];
function walkie() {
  const st = { k: 0 };
  box(-0.25, 0.69, -0.9, 0.06, 0.16, 0.035, 0x1c1c1c, 'white', 0.3, -1.3, 0, 'metal');
  line(-0.27, 0.71, -0.83, -0.29, 0.73, -0.7, 0.006, 0x111111, 'pole', 'white', 'metal');
  box(-0.25, 0.7, -0.95, 0.034, 0.02, 0.004, 0x3d3f42, 'white', 0.3, -1.3, 0, 'alloy');
  touch(-0.25, 0.7, -0.9, 0.12, 1.9, 'Press the walkie-talkie’s key', (audio, notify) => {
    audio.cars?.('radio', 5 + st.k);
    notify('“' + crew[st.k++ % crew.length] + '”', 5200);
  });
}
