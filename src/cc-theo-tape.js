// Theo's tape recorder on the bedroom windowsill at 44, third floor. When
// he and his sister were children they made The Pelham Bay Hour out of
// whatever came through a cassette recorder at Orchard Beach; he still
// counts animals, and this afternoon he has set the old portable going on
// the sill, recording Hudson Street through the glass while he keeps a
// tally on an index card beside it. The reels go round. Press F and he
// has evidently been here before you: the tape runs back a little and
// plays on.
import * as T from 'three';
import { eased } from './edges.js';
import { add, ball, line, ring, plane, group, canvas, animateParts, pi } from './render.js';
import { write } from './handwriting.js';
import { touch } from './touch.js';
import { worked } from './works.js';

function paint() {
  canvas('ccTheoCounter', 96, 32, (c, w, h) => {
    c.fillStyle = '#161515';
    c.fillRect(0, 0, w, h);
    c.font = 'bold 26px monospace';
    for (const [i, digit] of [...'058'].entries()) {
      c.fillStyle = '#343233';
      c.fillRect(4 + i * 30, 2, 26, 28);
      c.fillStyle = i === 2 ? '#de7759' : '#efe5d4';
      c.fillText(digit, 9 + i * 30, 24);
    }
  });
  canvas('ccTheoTally', 200, 128, (c, w, h) => {
    c.fillStyle = '#fbfaf3';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#c9d6e6';
    for (let y = 30; y < h; y += 14) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.strokeStyle = '#e0a3a3';
    c.beginPath();
    c.moveTo(0, 24);
    c.lineTo(w, 24);
    c.stroke();
    const pen = { who: 'theo', color: '#3a3a40', px: 11 };
    write(c, 'HUDSON from 3F  Thu 3:10 -', 6, 18, { ...pen, px: 13 });
    const rows = [
      'pigeon  ||||  ||||  ||',
      'sparrow  ||||   dust bath, dry spot',
      'dog  1   wagon back seat, asleep',
      'squirrel  ||',
      'gull  1  high, going to the river',
      'hawk?  ask Ruth',
      'cat  1  in the window at 48 (again)',
    ];
    rows.forEach((r, i) => write(c, r, 6, 38 + i * 14, pen));
  });
  canvas('ccTheoTapeLabel', 128, 40, (c, w, h) => {
    c.fillStyle = '#efe6cf';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#b8402c';
    c.fillRect(0, 0, w, 6);
    write(c, 'PELHAM BAY HOUR\nHudson St. take 3', 6, 18, { who: 'theo', color: '#222', px: 11, leading: 13 });
  });
}

// Local axes: x along the sill, +z toward the room (the keys), y up.
function recorder(spin, rewinding) {
  const shell = 0x2b2a2c,
    trim = 0x8c8a86;
  // Two moulded shells sandwich a dark reveal and the brushed face plate.
  eased(0, 0.017, 0, 0.21, 0.034, 0.13, shell);
  eased(0, 0.034, 0, 0.207, 0.004, 0.127, 0x161518);
  eased(0, 0.045, 0, 0.21, 0.019, 0.13, 0x38383b);
  eased(0, 0.055, 0, 0.207, 0.004, 0.129, trim, 0, 0, 0, 'metal');
  for (const side of [-1, 1]) {
    for (let k = 0; k < 9; k++)
      add('box', side * 0.105, 0.019, -0.049 + 0.005 * k, 0.0006, 0.014, 0.0025, 0x131316);
    // Jack socket and recessed sleeve.
    add('round', side * 0.105, 0.019, 0.036, 0.013, 0.003, 0.013, trim, 'white', 0, 0, pi / 2, 'metal');
    add('round', side * 0.1065, 0.019, 0.036, 0.008, 0.001, 0.008, 0x121213, 'white', 0, 0, pi / 2);
  }
  // The cassette door, smoked, with the cassette and its label under it.
  add('box', -0.045, 0.0575, -0.012, 0.112, 0.003, 0.074, 0x161412, 'white', 0, 0, 0, 'metal');
  plane(-0.045, 0.0593, 0.009, 0.064, 0.02, 0xffffff, 'ccTheoTapeLabel', 0, -pi / 2, 0, 'label');
  for (const x of [-0.072, -0.018]) {
    // A pair of fixed viewing ports surround the moving hubs.
    add('round', x, 0.059, -0.022, 0.034, 0.001, 0.034, 0x563b2e);
    ring(x, 0.0596, -0.022, 0.017, 0.0009, trim, pi / 2, 0, 'metal');
    const at = new T.Vector3(x, 0.0595, -0.022);
    animateParts(
      at.x,
      at.y,
      at.z,
      (m, t) => m.makeRotationY(spin(t)) && false,
      () => {
        add('pole', at.x, at.y, at.z, 0.022, 0.002, 0.022, 0xe9e4d8, 'white', 0, 0, 0, 'lit');
        for (let k = 0; k < 3; k++)
          add('box', at.x, at.y + 0.0012, at.z, 0.004, 0.001, 0.02, 0x2b2a2c, 'white', 0, (k * pi) / 3, 0, 'lit');
      },
      12,
    );
  }
  // Speaker grille on the right.
  add('box', 0.06, 0.0575, -0.01, 0.075, 0.002, 0.085, 0x1b1b1c, 'white', 0, 0, 0, 'lit');
  for (let k = 0; k < 7; k++) add('box', 0.06, 0.0588, -0.046 + k * 0.012, 0.07, 0.0008, 0.003, 0x4c4b49, 'white', 0, 0, 0, 'metal');
  for (const x of [-0.096, 0.006])
    for (const z of [-0.044, 0.02]) {
      add('round', x, 0.0593, z, 0.005, 0.001, 0.005, trim);
      add('box', x, 0.05985, z, 0.003, 0.0002, 0.0007, 0x191819, 'white', 0, x * 30);
    }
  // Piano keys along the front: REC and PLAY held down.
  eased(0, 0.057, 0.048, 0.185, 0.002, 0.031, 0x18181a);
  const ink = 0x29272a;
  for (let k = 0; k < 6; k++) {
    const x = -0.075 + k * 0.03;
    // Release the latched pair as the rewind key drops. Drive each key
    // and its painted symbol together, from the same clock as the reels.
    const key = () => {
      const y = 0.0665;
      eased(x, y - 0.006, 0.048, 0.026, 0.012, 0.028, k === 0 ? 0xb42f25 : 0xc8c4b9);
      const bar = (dx, dz, w, d, angle = 0) =>
        add('box', x + dx, y + 0.0001, 0.045 + dz, w, 0.0003, d, ink, 'white', 0, angle);
      if (k === 0) add('round', x, y, 0.045, 0.008, 0.0005, 0.008, 0xffe8cd);
      else if (k === 4) bar(0, 0, 0.008, 0.008);
      else if (k === 5) {
        bar(0, 0.0045, 0.011, 0.0016);
        for (const s of [-1, 1]) bar(s * 0.0023, -0.001, 0.008, 0.0016, -s * 0.85);
      } else {
        const dir = k === 2 ? -1 : 1;
        for (const dx of k === 1 ? [0] : [-0.003, 0.003])
          for (const s of [-1, 1]) bar(dx, s * 0.002, 0.007, 0.0018, dir * s * 0.72);
      }
    };
    if (k >= 3) key();
    else animateParts(x, 0.0665, 0.048, (m, t) => {
      m.makeTranslation(0, (k === 2) === rewinding(t) ? -0.006 : 0, 0);
    }, key, 12);
  }
  // Record light clear of the eject key.
  add('round', 0.096, 0.057, 0.046, 0.009, 0.002, 0.009, 0x151518);
  animateParts(0.096, 0.058, 0.046, (m, t) => {
    m.makeTranslation(0, rewinding(t) ? -0.004 : 0, 0);
  }, () => ball(0.096, 0.058, 0.046, 0.006, 0.004, 0.006, 0xff3a22, 'white', 'label'), 12);
  // A carrying handle folded down at the back.
  line(-0.09, 0.056, -0.06, 0.09, 0.056, -0.06, 0.004, 0x1d1c1d, 'pole', 'white', 'lit');
  for (const x of [-0.09, 0.09])
    add('round', x, 0.057, -0.06, 0.01, 0.007, 0.01, 0x3b3938);
  // Tape counter window.
  eased(0.02, 0.043, 0.0655, 0.033, 0.013, 0.002, 0x181818);
  plane(0.02, 0.043, 0.067, 0.029, 0.01, 0xffffff, 'ccTheoCounter', 0, 0, 0, 'label');
  add('round', 0.044, 0.043, 0.066, 0.008, 0.005, 0.008, 0x262428, 'white', pi / 2);
  // Knurled volume wheel in a side slot.
  add('box', -0.058, 0.021, 0.065, 0.049, 0.012, 0.001, 0x111113);
  add('round', -0.058, 0.021, 0.04, 0.063, 0.009, 0.063, 0x38383a);
  for (let k = -6; k <= 6; k++) {
    const a = k * 0.106;
    add('box', -0.058 + 0.032 * Math.sin(a), 0.021, 0.04 + 0.032 * Math.cos(a),
      0.003, 0.009, 0.0027, k === 1 ? 0xe3daca : 0x75726d, 'white', 0, a);
  }
}

export function theoTape() {
  paint();
  // 44's third floor: the inner window stool of the bedroom's street
  // window (centred at z 15.57) tops out at y 7.711, room side of the sash
  // from x -4.36 to -4.10. The recorder faces the room, keys toward the bed.
  let kick = false,
    fastUntil = -1,
    angle = 0,
    last = -1;
  const spin = (t) => {
    if (t !== last) {
      if (kick) {
        fastUntil = t + 1.6;
        kick = false;
      }
      const dt = last < 0 ? 0 : Math.min(1, t - last);
      last = t;
      // Play speed is slow; rewinding goes backwards in a blur.
      angle += dt * (t < fastUntil ? -24 : 1.4);
    }
    return angle;
  };
  group(-4.235, 7.711, 15.4, -pi / 2, () => {
    recorder(spin, (t) => t < fastUntil);
    // The tally card beside it, held flat under a pencil.
    group(0.2, 0.0006, 0.01, 0.12, () => {
      plane(0, 0, 0, 0.125, 0.08, 0xffffff, 'ccTheoTally', 0, -pi / 2, 0, 'label');
      group(-0.07, 0.0036, 0.03, 0.1376, () => {
        const piece = (kind, x, length, d, color) =>
          add(kind, x, 0, 0, d, length, d, color, 'white', 0, 0, pi / 2);
        piece('round', 0.066, 0.119, 0.007, 0xd9a23a);
        piece('cap', 0.003, 0.009, 0.007, 0xe0bb88);
        piece('cap', -0.002, 0.002, 0.0041, 0x2b2926);
        piece('round', 0.127, 0.008, 0.0073, 0xb9afa0);
        piece('round', 0.133, 0.005, 0.0065, 0xc87060);
      });
    });
    let played = 0;
    touch(0, 0.04, 0, 0.12, 1.5, 'Theo’s tape recorder', (audio, notify) => {
      kick = true;
      audio?.toy?.('whirr');
      notify?.('It runs back a few seconds and plays: a bus kneeling, a pigeon close to the glass, Theo whispering “twenty-two.”');
      if (!played++)
        worked.listen?.('egg', {
          id: 'cc-theo-tape',
          name: 'Hudson Street, take 3',
          line: 'Played back a few seconds of the tape Theo is making of the street.',
        });
    });
  });
}
