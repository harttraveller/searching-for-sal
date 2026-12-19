import { pinProfile } from '../assets/minuscule.js';
// 48 Hudson, second floor, Mina Adler's: behind her two trunks in the
// recess opposite the bed, in the slot the width of a hand between the
// lower trunk and the skirting of the party wall, the short lease keeps
// the pins it takes up from her floor. A tailor drops a few every day;
// the lampmen want them for wick-picks and the Association trades the
// rest to Mr Hogan for wick. They lie in bundles of six, tied, stacked on
// two matches like a timber yard, with the count of the month on a card
// and the loose ones in a matchbox.
//
// From the room it is nothing: a pin standing in a crack of the boards at
// the mouth of the slot with a red silk flag knotted to it, and after
// dark a warm line on the boards from the thimble lamp inside.
import { ring, add, ball, box, group, line, pi, pole } from '../render.js';
import { slide } from '../works.js';
import { touch } from '../touch.js';
import { lens } from '../lens.js';
import { cardDoor, found, note, pool, seam, slip, thimble, thread, worn } from './kit-48-50.js';
import { printed } from './kit-48-50.js';

const steel = 0xc8cacc,
  red = 0x9a2228;
const small = () => lens.height < 0.1;

note(
  'p48pins',
  'r brandt lampman',
  'PINS · 48 – 2F (Mrs Adler)|up from the boards, by leave|Oct. 1–28 ........ 61|Lampmen: Szabo 6 · Brandt 6|Reyes 4 · Marsh 6 · Pell 2|To Hogan, for wick ... 12|In hand 25 (4 bent)|R. Brandt',
  0.68,
  23,
);
printed('p48match', 'SAFETY MATCHES|STRIKE ON BOX|60 · MADE IN SWEDEN', 1.5, 30, 'Arial');

// A pin, 'len' long, lying along local z from (x, y, z).
function pin(x, y, z, yaw = 0, len = 0.029) {
  group(x, y, z, yaw, () => {
    add(pinProfile(), 0, 0.0003, len / 2, 0.0006, len, 0.0006, steel, 'white', pi / 2, 0, 0, 'alloy');
    ball(0, 0.0003, 0, 0.0016, 0.0016, 0.0016, steel, 'white', 'alloy');
  });
}
function bundle(x, y, z, yaw) {
  group(x, y, z, yaw, () => {
    for (let k = 0; k < 6; k++) pin(((k % 3) - 1) * 0.0009, 0.0009 * Math.floor(k / 3), -0.0145, 0, 0.029);
    for (const t of [-0.006, 0.006]) {
      for (let k = -1; k <= 1; k++) ring(0, 0.00078, t + k * 0.00028, 0.00135, 0.00016, red, 0, 0, 'petal');
      ball(0.00126, 0.001, t, 0.00073, 0.00053, 0.00057, red, 'white', 'petal');
    }
  });
}

export function trunks() {
  // The slot: the skirting's face is at u = -4.787, the lower trunk's back
  // at -4.713; it runs from the recess (z -5.86) back to z -6.71.
  const u = -4.752;
  group(0, 0, 0, 0, () => {
    // At the mouth, the flag: a pin driven into the crack between two
    // boards, a thread of red silk knotted near its head.
    add('pole', u, 0.018, -5.79, 0.0007, 0.036, 0.0007, steel, 'white', 0.12, 0, 0.08, 'alloy');
    ball(u + 0.003, 0.0355, -5.788, 0.0017, 0.0017, 0.0017, 0x1c3a8a, 'white', 'porcelain');
    thread(u + 0.0015, 0.031, -5.789, u + 0.012, 0.024, -5.77, red, 0.0003);
    thread(u + 0.012, 0.024, -5.77, u + 0.016, 0.012, -5.776, red, 0.0003);
    // Feet have kept the dust off a strip from the bed's end to the slot.
    worn(-4.62, -5.0, u, -5.8, 0.03);
    // The door: a card, the four of hearts, on pins in the end of the
    // trunk's side rail, standing open against the trunk.
    cardDoor(u, -5.858, 0, 1.45, 0xf1ece0, 0x23406a);
    // Inside: the timber yard. Two kitchen matches for sleepers, bundles
    // of six on them, three courses.
    for (const z of [-6.02, -6.06]) add('box', -4.776, 0.0012, z, 0.017, 0.0024, 0.0024, 0xd8b98a, 'white', 0, pi / 2, 0, 'petal');
    for (let c = 0; c < 3; c++)
      for (let k = 0; k < 2 - (c === 2 ? 1 : 0); k++) bundle(-4.781 + k * 0.004, 0.0026 + c * 0.0021, -6.04, 0);
    // The bent ones, laid aside.
    for (let k = 0; k < 4; k++)
      group(-4.778, 0.0004, -6.1 - k * 0.006, 0.2 * k, () => {
        add('pole', 0, 0, 0.007, 0.0006, 0.014, 0.0006, steel, 'white', pi / 2, 0, 0, 'alloy');
        add('pole', 0.003, 0, 0.0185, 0.0006, 0.01, 0.0006, steel, 'white', pi / 2, 0.5, 0, 'alloy');
      });
    // The count, on a card propped against the skirting.
    slip('p48pins', -4.784, 0.026, -6.19, 0.034, 0xeee4cc, pi / 2, -0.08);
    touch(-4.782, 0.024, -6.19, 0.02, 0.2, 'Read the card', (audio, notify) => {
      audio.hand?.('paper', true);
      notify('PINS · 48 – 2F (Mrs Adler), up from the boards, by leave. Oct. 1–28: 61. Lampmen: Szabo 6, Brandt 6, Reyes 4, Marsh 6, Pell 2. To Hogan, for wick: 12. In hand 25 (4 bent). R. Brandt.', 8000);
    }, small);
    // The matchbox, the loose ones in its drawer. Its tray runs out
    // toward the slot's mouth.
    const mz = -6.36,
      mx = -4.768;
    group(mx, 0, mz, 0, () => {
      // The sleeve: top, bottom, two sides; the striking strips brown.
      box(0, 0.0158, 0, 0.0355, 0.0008, 0.053, 0xe9dcc0, 'white', 0, 0, 0, 'petal');
      box(0, 0.0004, 0, 0.0355, 0.0008, 0.053, 0xe9dcc0, 'white', 0, 0, 0, 'petal');
      for (const s of [-1, 1]) box(s * 0.0174, 0.0081, 0, 0.0008, 0.0154, 0.053, 0x5a3a28, 'white', 0, 0, 0, 'petal');
      slip('p48match', 0, 0.0164, 0, 0.03, 0xd8c070, 0, -pi / 2, 0);
      slide(0, 0, 0, [0, 0, 0.034], { title: ['Open the matchbox', 'Shut the matchbox'], reach: 0.6, time: 0.4, kind: 'drawer' }, () => {
        box(0, 0.0012, 0, 0.033, 0.0008, 0.051, 0xf2ead8, 'white', 0, 0, 0, 'petal');
        for (const s of [-1, 1]) box(s * 0.016, 0.0072, 0, 0.0008, 0.012, 0.051, 0xf2ead8, 'white', 0, 0, 0, 'petal');
        for (const s of [-1, 1]) box(0, 0.0072, s * 0.025, 0.033, 0.012, 0.0008, 0xf2ead8, 'white', 0, 0, 0, 'petal');
        for (let k = 0; k < 9; k++) pin(-0.012 + (k % 5) * 0.006, 0.0018 + 0.0007 * Math.floor(k / 5), -0.018 + (k % 2) * 0.004, 0.06 * (k - 4), 0.029);
        // One needle among them, and a hook and eye.
        add('pole', 0.008, 0.0028, 0.002, 0.0008, 0.038, 0.0008, 0xb8bcc0, 'white', pi / 2, 0.1, 0, 'alloy');
        line(-0.01, 0.0022, 0.012, -0.004, 0.0022, 0.016, 0.0004, 0x303030, 'pole', 'white', 'alloy');
      });
    });
    // Their lamp, in the far end, and the light it lets out.
    thimble(-4.766, 0, -6.6);
    pool(-4.752, -6.45, 0.11);
    pool(-4.74, -5.86, 0.06, 0xffa850);
    seam(-4.74, -5.86, 0.07, pi, 0.05);
    found(u, 0, -6.2, 0.14, 0.071, 'small-48-2-pins', 'Behind the trunks', 'Went in behind Mina Adler’s trunks at seven centimetres and found where the short lease keeps the pins it takes up from her floor.');
  });
}
