// The named backlist on the fiction case at Lenox Books answers the hand.
// Every book on its two named shelves draws out a hand's length and goes
// back. Four of them come down and open, and each opens on what a used
// copy carries: the owner's name, the shop's pencilled price and note,
// a library's date-due slip, and the first page, which for these four is
// long out of copyright and printed here as it is in the book.
// Called for each volume of those two shelves from books() in
// interiors.js, in the case's frame: x along the shelf, +z out of it.
import * as T from 'three';
import { shapes, add, animateParts, box, line, lettering, pi, plane, textures } from '../render.js';
import { doorMat } from '../sideb/answers.js';
import { lightSwitch, mover, slide } from '../works.js';
import { volume, library } from '../reading.js';
import { typed, write } from '../handwriting.js';
import { plate } from '../printshop.js';

// ---- The four that open ----------------------------------------------------
// Each: a left page (the inside of the front board or the free endpaper)
// and a right page (the first page of the text).
const opens = {
  15: {
    left(c, w, h) {
      write(c, 'Margaret Fallon|Gramercy Park|1906', 30, 64, { who: 'margaret fallon 1906', px: 17, tool: 'fountain', leading: 21 });
      write(c, '$18', w - 58, 28, { who: 'gita', px: 15, tool: 'pencil' });
      write(c, '1st, 3rd ptg.|hinge tender', w - 112, 220, { who: 'gita', px: 12, tool: 'pencil', leading: 15 });
    },
    right: ['BOOK FIRST', 'I', [
      'SELDEN paused in surprise. In the afternoon rush of the Grand Central Station his eyes had been refreshed by the sight of Miss Lily Bart.',
      'It was a Monday in early September, and he was returning to his work from a hurried dip into the country; but what was Miss Bart doing in town at that season? If she had appeared to be catching a train, he might have inferred that he had come on her in the act of transition between one and another of the country-houses which disputed her presence after the close of the Newport season; but her desultory air perplexed him.',
    ]],
  },
  17: {
    left(c, w, h) {
      c.lineWidth = 1.2;
      c.strokeRect(48, 70, w - 96, 92);
      c.font = 'italic 12px Georgia';
      c.textAlign = 'center';
      c.fillText('Ex Libris', w / 2, 92);
      c.font = '15px Georgia';
      c.fillText('HELEN  V.  KOVACS', w / 2, 122);
      c.font = '9px Georgia';
      c.fillText('Bank Street', w / 2, 146);
      c.textAlign = 'left';
      write(c, '$12', w - 58, 28, { who: 'gita', px: 15, tool: 'pencil' });
      write(c, 'Kovacs estate|10/26  box 3', 26, 232, { who: 'gita', px: 12, tool: 'pencil', leading: 15 });
    },
    right: ['BOOK I', 'I', [
      'ON a January evening of the early seventies, Christine Nilsson was singing in Faust at the Academy of Music in New York.',
      'Though there was already talk of the erection, in remote metropolitan distances "above the Forties," of a new Opera House which should compete in costliness and splendour with those of the great European capitals, the world of fashion was still content to reassemble every winter in the shabby red and gold boxes of the sociable old Academy.',
    ]],
  },
  21: {
    left(c, w, h) {
      // A date-due slip, tipped in by the library, its stamps fading.
      c.lineWidth = 1;
      c.strokeRect(30, 22, w - 60, h - 70);
      c.font = 'bold 10px Georgia';
      c.textAlign = 'center';
      c.fillText('THE NEW YORK PUBLIC LIBRARY', w / 2, 40);
      c.font = '9px Georgia';
      c.fillText('HUDSON PARK BRANCH  ·  66 LEROY STREET', w / 2, 53);
      c.fillText('This book is due on the date last stamped', w / 2, 67);
      c.fillRect(36, 74, w - 72, 0.8);
      c.textAlign = 'left';
      const stamps = ['MAR 3 1964', 'APR 21 1966', 'OCT 9 1968', 'NOV 2 1971', 'JUN 14 1973', 'SEP 30 1975', 'FEB 6 1978'];
      c.font = typed(11);
      stamps.forEach((s, k) => c.fillText(s, 46 + (k % 2) * 86, 94 + Math.floor(k / 2) * 22 + (k % 2) * 4));
      c.save();
      c.translate(w / 2, 200);
      c.rotate(-0.18);
      c.lineWidth = 2;
      c.strokeRect(-56, -16, 112, 30);
      c.font = 'bold 18px Arial';
      c.textAlign = 'center';
      c.fillText('DISCARD', 0, 6);
      c.restore();
      write(c, '$6  ex-lib', 32, h - 18, { who: 'gita', px: 14, tool: 'pencil' });
    },
    right: ['', 'I', [
      'DURING a portion of the first half of the present century, and more especially during the latter part of it, there flourished and practised in the city of New York a physician who enjoyed perhaps an exceptional share of the consideration which, in the United States, has always been bestowed upon distinguished members of the medical profession.',
    ]],
  },
  26: {
    left(c, w, h) {
      write(c, 'For Dad, for the train|to Albany and back.|Christmas 1987|Teresa', 26, 70, { who: 'teresa 1987 daughter', px: 17, leading: 22 });
      write(c, '$7  sm. stain', w - 104, h - 20, { who: 'gita', px: 13, tool: 'pencil' });
    },
    right: ['', 'INTRODUCTION', [
      'LAST summer, in a season of intense heat, Jim Burden and I happened to be crossing Iowa on the same train. He is a legal counsel for one of the great Western railways and lives in New York. He and I are old friends, we grew up together in the same Nebraska town, and we had a great deal to say to each other.',
    ]],
  },
};
// One page: 256 by 300, cream, the ink printed or written.
function page(id, paint, width = 256) {
  if (textures[id]) return id;
  lettering(id, width, 300, '#efe4cc', '#2a2420', (c, w, h) => {
    c.fillStyle = c.strokeStyle = '#fff';
    paint(c, w, h);
  });
  return id;
}
// Words set to a measure, a line at a time.
function setText(c, paras, x, y, width, px, lead) {
  c.font = px + 'px Georgia';
  for (const [k, para] of paras.entries()) {
    let line = k ? '    ' : '';
    for (const word of para.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (c.measureText(next).width > width && line.trim()) {
        c.fillText(line, x, y);
        y += lead;
        line = word;
      } else line = next;
    }
    if (line) c.fillText(line, x, y), (y += lead);
  }
}
function textPage(i, [book, chapter, paras]) {
  return page('lxAnsR' + i, (c, w, h) => {
    c.textAlign = 'center';
    if (book) (c.font = '10px Georgia'), c.fillText(book.split('').join(' '), w / 2, 34);
    c.font = '13px Georgia';
    c.fillText(chapter, w / 2, book ? 58 : 44);
    c.textAlign = 'left';
    setText(c, paras, 24, book ? 84 : 72, w - 48, 10.5, 13.5);
    c.font = '9px Georgia';
    c.textAlign = 'center';
    c.fillText(i === 26 ? 'ix' : '1', w / 2, h - 14);
  });
}
function spine(i) {
  const [title, author] = library[i];
  return page('lxAnsS' + i, (c, W, H) => {
    // Upright, read with the head turned: the title runs down the spine.
    c.translate(W, 0);
    c.rotate(pi / 2);
    c.textAlign = 'center';
    c.font = 'bold 26px Georgia';
    c.fillText(title, H / 2, W * 0.46, H * 0.78);
    c.font = '17px Georgia';
    c.fillText(author.toUpperCase(), H / 2, W * 0.78, H * 0.7);
    for (const u of [0.038, 0.05, 0.95, 0.962]) c.fillRect(u * H, 5, 1.5, W - 10);
  }, 80);
}

const tilt = new T.Matrix4(),
  turn = new T.Matrix4(),
  hinge = new T.Matrix4();
const step = (e, a, b) => Math.min(1, Math.max(0, (e - a) / (b - a)));
function opener(i, x, base, z, w, h, d) {
  const mid = base + h / 2,
    cz = z - d / 2,
    cloth = library[i][2] ?? 0x3a2f2a,
    rise = 1.27 - mid;
  // The pose of the book, about its middle, with 'e' eased from 0 to 1:
  // drawn out, then turned to face the hand and tilted to the eye.
  const held = (m, e) => {
    const p1 = step(e, 0, 0.45),
      p2 = step(e, 0.35, 1);
    turn.makeRotationY((-pi / 2) * p2);
    tilt.makeRotationX(-0.42 * p2);
    m.multiplyMatrices(tilt, turn).setPosition(0.5 * d * p2, rise * p2, 0.28 * p1 + 0.1 * p2);
    return m;
  };
  // A lightly worn gilt stamp on the outside, on the moving board.
  const [title, author] = library[i];
  const stamp = 'lenoxBoard' + i;
  if (!textures[stamp]) lettering(stamp, 256, 340, null, '#dfb971', (c, W, H) => {
    c.textAlign = 'center';
    c.strokeRect(7, 7, W - 14, H - 14);
    c.strokeRect(12, 12, W - 24, H - 24);
    c.font = 'bold 26px Georgia';
    c.fillText(title, W / 2, 97, W - 42);
    c.font = 'italic 19px Georgia';
    c.fillText(author, W / 2, 135, W - 58);
    c.fillRect(87, 164, 82, 1);
    c.translate(W / 2, 259);
    for (let j = 0; j < 8; j++) {
      c.beginPath();
      c.ellipse(0, 12, 5, 13, 0, 0, 2 * pi);
      c.stroke();
      c.rotate(pi / 4);
    }
  });
  const book = mover(
    x,
    mid,
    cz,
    held,
    {
      title: ['Open the book', 'Close the book'],
      sound: 'none',
      kind: 'book',
      time: 0.9,
      reach: 1.6,
      then: (open, audio) => {
        cover.asleep = false;
        audio.westAnswers?.('page', open ? 1 : 0);
      },
    },
    () => {
      // The back board, the block of pages, the spine and its title.
      box(x - 0.45 * w, mid, cz, 0.1 * w, h, d, cloth);
      box(x - 0.01 * w, mid, cz - 0.01, 0.78 * w, h * 0.965, d * 0.93, 0xe3c9a3);
      box(x, mid, z - w * 0.073, w, h, w * 0.156, cloth);
      plane(x, mid, z + w * 0.012, w * 0.98, h, 0xffffff, spine(i), 0, 0, 0, 'sign');
      for (const edge of [-1, 1]) {
        box(x, mid + edge * h * 0.484, z - w * 0.156, w * 0.79, 0.002, 0.004, 0x9e5438);
      }
      // The first page, on the block under the front board.
      plane(x + 0.381 * w, mid, cz - 0.01, d * 0.9, h * 0.93, 0xffffff, textPage(i, opens[i].right), pi / 2, 0, 0, 'sign');
    },
  );
  // The front board swings on the spine, from the same pose as the book.
  const at = new T.Vector3(0.45 * w, 0, d / 2);
  const cover = animateParts(
    x,
    mid,
    cz,
    (m) => {
      const s = book.state.s,
        e = s * s * (3 - 2 * s);
      held(m, e);
      hinge.makeTranslation(at.x, at.y, at.z).multiply(turn.makeRotationY(-2.92 * step(e, 0.45, 1))).multiply(tilt.makeTranslation(-at.x, -at.y, -at.z));
      m.multiply(hinge);
      if (s === book.state.goal) return true;
    },
    () => {
      box(x + 0.45 * w, mid, cz, 0.1 * w, h, d, cloth);
      plane(x + 0.504 * w, mid, cz - d * 0.019, d * 0.9, h * 0.94, 0xffffff, stamp, pi / 2, 0, 0, 'sign');
      box(x + 0.501 * w, mid, z - d * 0.043, 0.00035, h * 0.992, 0.0028, 0x271f1a);
      plane(x + 0.399 * w, mid, cz, d * 0.94, h * 0.95, 0xffffff, page('lxAnsL' + i, opens[i].left), -pi / 2, 0, 0, 'sign');
    },
    9,
  );
}

// Every other volume on the two shelves: out a hand's length, and back.
export function shelved(i, x, base, z, w, h, d) {
  if (opens[i]) return opener(i, x, base, z, w, h, d);
  slide(
    x,
    base,
    z - d / 2,
    [0, 0, 0.11],
    {
      title: ['Draw the book out', 'Push the book back'],
      sound: 'none',
      kind: 'book',
      time: 0.3,
      reach: 1.6,
      then: (open, audio) => audio.westAnswers?.('slide', open ? 1 : 0),
    },
    () => volume(i, x, base, z, w, h, d),
  );
}

// ---- The piles by the door ------------------------------------------------
// In the shop frame (x across the front, +z to the street). On the tallest
// of the three piles, a jacketed copy laid on top, not yet priced: it
// comes up in the hand, its front to the eye, and goes back on the pile.
export function lenoxAnswers() {
  // At the door: the mat, a ginkgo leaf come in on a shoe under it, and a
  // switch on the back of the north jamb.
  doorMat(0, -0.81, 0, () => {
    if (!shapes.ginkgoFan) {
      const fan = new T.Shape();
      fan.moveTo(0, 0);
      for (let i = -16; i <= 16; i++) {
        const a = i * 0.076,
          r = i ? 0.035 + 0.0017 * Math.cos(i * 2.8) : 0.024;
        fan.lineTo(Math.sin(a) * r, Math.cos(a) * r);
      }
      fan.closePath();
      shapes.ginkgoFan = new T.ShapeGeometry(fan);
    }
    add('ginkgoFan', 0.12, 0.00081, 0.04, 1, 1, 1, 0xd9b23a, 'white', -pi / 2, 0.7, 0, 'petal');
    for (let j = -5; j <= 5; j++) {
      const a = j * 0.185 + 0.7;
      line(0.12, 0.00089, 0.04, 0.12 - 0.029 * Math.sin(a), 0.00089, 0.04 - 0.029 * Math.cos(a), 0.00018, 0xb89332);
    }
    line(0.12, 0.0008, 0.04, 0.15, 0.0008, 0.08, 0.001, 0x8a6a2a, 'pole', 'white', 'petal');
    for (let k = 0; k < 9; k++)
      add(
        'pebble',
        -0.35 + k * 0.085,
        0.0006,
        0.24 + 0.012 * Math.sin(k * 2.1),
        0.012,
        0.001,
        0.008,
        0x6a5a48,
        'white',
        0,
        k,
        0,
        'petal',
      );
  });
  lightSwitch(0.875, 1.25, -0.485, pi);
  const x = -2.387,
    z = -1.756,
    y = 0.37;
  mover(
    x,
    y,
    z,
    (m, s) => {
      turn.makeRotationX(1.25 * s);
      m.copy(turn).setPosition(0.05 * s, 0.78 * s, 0.32 * s);
    },
    {
      title: ['Pick up the book', 'Put it back on the pile'],
      sound: 'none',
      kind: 'book',
      time: 0.6,
      reach: 1.6,
      then: (up, audio) => audio.westAnswers?.('stack', up ? 1 : 0),
    },
    () => {
      box(x, y, z, 0.236, 0.034, 0.316, 0x2b3047, 'white', 0.08);
      box(x + 0.004, y, z, 0.224, 0.028, 0.31, 0xefe3c6, 'white', 0.08);
      plate('bookshop', 17, x, y + 0.0175, z, 0.232, 0.312, 0.08, -pi / 2);
    },
  );
}
