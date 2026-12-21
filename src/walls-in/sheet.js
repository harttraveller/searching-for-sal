// What the walls of the flats and stair halls carry, drawn on one sheet:
// stains, ghosts, cracks, scuffs, the super's papers, a father's pencil
// marks. Every mark is a quad of one merged shape a room, laid three
// millimetres off the plaster in mode 'powder' (lit by the room, soft
// alpha, no depth write), so all the marks of a flat or a hall are one
// draw call. The sheet is 1024 square, colour, painted once.
import * as T from 'three';
import { add, canvas, point, shapes, scene } from '../render.js';
import { on } from '../feats.js';
import { typed, write, hand } from '../handwriting.js';

// A private generator: never the global rand().
export function gen(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

// Cells of the sheet, in pixels: [x, y, w, h].
export const cells = {
  grime: [0, 0, 128, 128],
  crack: [128, 0, 128, 128],
  leak: [256, 0, 128, 128],
  ghost: [384, 0, 128, 128],
  tape: [512, 0, 128, 128],
  patch: [640, 0, 128, 128],
  mantel: [768, 0, 128, 128],
  scorch: [896, 0, 64, 128],
  streak: [960, 0, 64, 128],
  scuff: [0, 128, 256, 64],
  arc: [0, 192, 256, 64],
  chairs: [256, 128, 256, 32],
  chips: [256, 160, 256, 32],
  seam: [256, 192, 256, 64],
  filled: [512, 128, 64, 64],
  hole: [576, 128, 64, 64],
  sticker: [640, 128, 64, 64],
  bell: [704, 128, 64, 64],
  bloom: [768, 128, 128, 128],
  rub: [896, 128, 128, 128],
  wash: [0, 256, 192, 256],
  prams: [192, 256, 192, 256],
  paint: [384, 256, 192, 256],
  boiler: [576, 256, 192, 160],
  lucy: [960, 256, 64, 512],
};
// One mark of each household's own on its wall, written there by one of
// them: 160 by 128 pixels each, in rows of six below the rest.
export const stories = [];
for (let k = 0; k < 24; k++) {
  const key = 'story' + k;
  cells[key] = [(k % 6) * 160, 512 + Math.floor(k / 6) * 128, 160, 128];
  stories.push(key);
}

const S = 1024;
function blot(c, r, x, y, rad, rgb, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(x, y, rad, rad * (0.6 + 0.5 * r()), r() * 3, 0, 6.283);
  c.fill();
}
function jag(c, r, x, y, len, ang, wob) {
  c.moveTo(x, y);
  for (let k = 0; k < len; k += 6) {
    ang += (r() - 0.5) * wob;
    x += Math.cos(ang) * 6;
    y += Math.sin(ang) * 6;
    c.lineTo(x, y);
  }
  return [x, y, ang];
}
// A super's notice, typed on the office machine.
function notice(c, w, h, r, paper, head, body, date) {
  c.fillStyle = paper;
  c.fillRect(6, 6, w - 12, h - 12);
  // Yellowed from the edge, a fold across the middle.
  for (let k = 0; k < 14; k++) blot(c, r, 6 + r() * (w - 12), r() < 0.5 ? 10 : h - 10, 40, '160,120,50', 0.12);
  c.fillStyle = 'rgba(90,70,40,0.18)';
  c.fillRect(6, h * 0.48, w - 12, 1.2);
  c.fillStyle = '#26211c';
  c.textAlign = 'center';
  c.font = typed(19, 'bold');
  c.fillText(head, w / 2, 40, w - 30);
  c.fillRect(22, 50, w - 44, 1.4);
  c.textAlign = 'left';
  c.font = typed(12.5);
  let y = 72;
  for (const para of body) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (line && c.measureText(next).width > w - 40) {
        c.fillText(line, 20, y);
        y += 16;
        line = word;
      } else line = next;
    }
    c.fillText(line, 20, y);
    y += 24;
  }
  c.font = typed(11);
  c.fillText('W. Brannigan, Supt.   ' + date, 20, h - 18, w - 36);
  // The drawing pins.
  for (const x of [16, w - 16]) {
    blot(c, r, x, 14, 7, '40,30,25', 0.5);
    c.fillStyle = '#b8a070';
    c.beginPath();
    c.arc(x, 13, 4.5, 0, 6.283);
    c.fill();
  }
}

const paint = {
  // The grey bloom of hands: dense where they land, fading out.
  // Hands: a broad veil of palm-sized ovals overlapping, warm grey, no
  // core, never much darker than the wall.
  grime(c, w, h, r) {
    for (let k = 0; k < 34; k++) {
      const x = w * (0.2 + 0.6 * r()),
        y = h * (0.2 + 0.6 * r());
      blot(c, r, x, y, 12 + r() * 10, '104,92,78', 0.045);
    }
  },
  // A hairline from a corner, branching once, with a lighter lip.
  crack(c, w, h, r) {
    c.lineCap = 'round';
    for (const [col, off, lw] of [
      ['rgba(255,250,238,0.35)', 1.2, 1.6],
      ['rgba(46,38,32,0.85)', 0, 1.3],
    ]) {
      const q = gen(77);
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.beginPath();
      const [x, y, a] = jag(c, q, 8 + off, 8 + off, 200, 0.9, 0.9);
      jag(c, q, x - 70, y - 60, 90, a + 0.9, 1.1);
      c.stroke();
    }
  },
  // Brown tide marks where water came down the wall, and paint lifted
  // over it in blisters.
  leak(c, w, h, r) {
    for (let ring = 0; ring < 4; ring++) {
      const spread = 0.25 + ring * 0.18;
      c.strokeStyle = `rgba(112,78,40,${0.5 - ring * 0.08})`;
      c.lineWidth = 2.4 - ring * 0.4;
      c.fillStyle = `rgba(150,112,60,${0.12})`;
      c.beginPath();
      for (let k = 0; k <= 40; k++) {
        const t = k / 40,
          x = w / 2 + (t - 0.5) * w * spread * 2 * (0.9 + 0.2 * Math.sin(t * 17 + ring)),
          y = 6 + h * (0.35 + ring * 0.14) * Math.sin(t * Math.PI) * (0.85 + 0.3 * r());
        k ? c.lineTo(x, y) : c.moveTo(x, 6);
      }
      c.closePath();
      c.fill();
      c.stroke();
    }
    // Drips that ran on below the tide.
    for (let k = 0; k < 3; k++) {
      const x = w * (0.35 + 0.15 * k);
      c.fillStyle = 'rgba(120,84,44,0.28)';
      c.fillRect(x, h * 0.6, 2.5, h * (0.2 + 0.1 * r()));
    }
    // Blisters, one burst with a flake gone.
    for (let k = 0; k < 6; k++) {
      const x = w * (0.35 + r() * 0.3),
        y = h * (0.15 + r() * 0.25),
        rad = 5 + r() * 9;
      blot(c, r, x - 2, y - 2, rad, '255,248,230', 0.5);
      c.strokeStyle = 'rgba(70,52,34,0.45)';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(x, y, rad * 0.8, 0.4, 3.6);
      c.stroke();
    }
    c.fillStyle = 'rgba(196,184,160,0.85)';
    c.beginPath();
    c.ellipse(w * 0.55, h * 0.27, 12, 8, 0.3, 0, 6.283);
    c.fill();
    c.strokeStyle = 'rgba(60,44,30,0.6)';
    c.stroke();
  },
  // Where a picture hung for twenty years: cleaner inside, a line of dust
  // where the frame's edge stood off the wall.
  // Where a picture hung: paint a few per cent cleaner and paler, its edge
  // soft over a couple of centimetres, no outline; a faint line of dust only
  // where the top of the frame sat.
  ghost(c, w, h) {
    c.filter = 'blur(5px)';
    c.fillStyle = 'rgba(255,252,244,0.17)';
    c.fillRect(16, 16, w - 32, h - 32);
    c.filter = 'blur(1.5px)';
    c.fillStyle = 'rgba(96,84,68,0.1)';
    c.fillRect(17, 13, w - 34, 3);
    c.filter = 'none';
  },
  // A poster that came down: its four tape corners, a torn scrap of it, and
  // the square of wall the sun did not reach.
  tape(c, w, h, r) {
    c.fillStyle = 'rgba(255,250,236,0.18)';
    c.fillRect(28, 20, w - 56, h - 40);
    for (const [x, y] of [
      [28, 20],
      [w - 28, 20],
      [28, h - 20],
      [w - 28, h - 20],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate((x < w / 2) === (y < h / 2) ? -0.78 : 0.78);
      c.fillStyle = 'rgba(214,196,140,0.78)';
      c.fillRect(-18, -6, 36, 12);
      c.fillStyle = 'rgba(160,140,90,0.5)';
      c.fillRect(-18, -6, 36, 1.5);
      c.restore();
    }
    // A scrap of the poster left under one piece: a red corner.
    c.fillStyle = 'rgba(176,52,40,0.9)';
    c.beginPath();
    c.moveTo(w - 46, 20);
    c.lineTo(w - 28, 20);
    c.lineTo(w - 28, 44);
    c.lineTo(w - 36, 33);
    c.fill();
  },
  // A patch of newer plaster: whiter, smoother, the trowel's arcs in it.
  patch(c, w, h, r) {
    c.fillStyle = 'rgba(248,246,240,0.38)';
    c.beginPath();
    for (let k = 0; k <= 24; k++) {
      const a = (k / 24) * 6.283,
        d = w * (0.36 + 0.08 * Math.sin(a * 3 + 1) + 0.04 * r());
      const x = w / 2 + Math.cos(a) * d,
        y = h / 2 + Math.sin(a) * d * 0.75;
      k ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.fill();
    c.strokeStyle = 'rgba(120,112,100,0.16)';
    c.lineWidth = 1.5;
    for (let k = 0; k < 7; k++) {
      c.beginPath();
      c.arc(w * (0.3 + r() * 0.4), h * (0.3 + r() * 0.4), 30 + r() * 40, r() * 6, r() * 6 + 1.4);
      c.stroke();
    }
    c.strokeStyle = 'rgba(80,70,60,0.22)';
    c.stroke();
  },
  // A mantelpiece taken out: its outline in different paint, the plugs of
  // its fixings, soot above where the shelf stopped it, the opening boarded.
  mantel(c, w, h, r) {
    c.fillStyle = 'rgba(246,240,226,0.4)';
    c.fillRect(10, 64, w - 20, 26);
    c.fillRect(18, 90, 34, h - 96);
    c.fillRect(w - 52, 90, 34, h - 96);
    const g = c.createLinearGradient(0, 64, 0, 0);
    g.addColorStop(0, 'rgba(48,40,34,0.32)');
    g.addColorStop(1, 'rgba(48,40,34,0)');
    c.fillStyle = g;
    c.fillRect(40, 0, w - 80, 64);
    c.strokeStyle = 'rgba(70,58,46,0.4)';
    c.lineWidth = 2;
    c.strokeRect(10, 64, w - 20, 26);
    c.strokeRect(70, 120, w - 140, h - 126);
    c.fillStyle = 'rgba(210,204,190,0.35)';
    c.fillRect(70, 120, w - 140, h - 126);
    for (const [x, y] of [
      [30, 77],
      [w - 30, 77],
      [35, 160],
      [w - 35, 160],
      [35, 230],
      [w - 35, 230],
    ])
      blot(c, r, x, y, 5, '60,48,36', 0.7);
  },
  // Soot up the wall from an outlet that overheated once.
  scorch(c, w, h, r) {
    for (let k = 0; k < 40; k++) {
      const t = r();
      blot(c, r, w / 2 + (r() - 0.5) * 30 * (1 - t), h - 30 - t * (h - 60), 8 + t * 22, '30,24,20', 0.1 * (1 - t) + 0.03);
    }
    blot(c, r, w / 2, h - 34, 14, '20,16,14', 0.6);
  },
  // The edge of a door at the latch: a vertical streak of hands.
  streak(c, w, h, r) {
    for (let k = 0; k < 70; k++) {
      const y = h * 0.5 + (r() - 0.5) * h * 0.7 * Math.pow(r(), 0.5);
      blot(c, r, w * (0.25 + r() * 0.5), y, 6 + r() * 14, '52,44,36', 0.06 + 0.08 * (1 - Math.abs(y / h - 0.5) * 2));
    }
  },
  // Furniture and feet: black rubber marks and a grey band.
  scuff(c, w, h, r) {
    for (let k = 0; k < 26; k++) blot(c, r, r() * w, h * (0.45 + 0.25 * r()), 10 + r() * 20, '56,50,44', 0.07);
    c.lineCap = 'round';
    for (let k = 0; k < 16; k++) {
      c.strokeStyle = `rgba(28,24,22,${0.3 + 0.3 * r()})`;
      c.lineWidth = 1 + r() * 2;
      c.beginPath();
      const x = 8 + r() * (w - 40),
        y = h * (0.3 + r() * 0.5);
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 10, y - 3 + r() * 6, x + 12 + r() * 26, y + (r() - 0.5) * 8);
      c.stroke();
    }
  },
  // A bed-head rubbed against the wall for years: a dark, slightly shiny arc.
  arc(c, w, h, r) {
    c.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      c.strokeStyle = `rgba(66,56,46,${0.06 + 0.03 * k})`;
      c.lineWidth = 26 - k * 4;
      c.beginPath();
      c.ellipse(w / 2, h + 10, w * 0.44, h * 0.82, 0, Math.PI * 1.06, Math.PI * 1.94);
      c.stroke();
    }
  },
  // Chair backs pushed against the wall behind a table.
  chairs(c, w, h, r) {
    for (const x of [w * 0.22, w * 0.72]) {
      for (let k = 0; k < 8; k++) blot(c, r, x + (r() - 0.5) * 50, h / 2 + (r() - 0.5) * 12, 8 + r() * 10, '48,40,34', 0.14);
      c.fillStyle = 'rgba(30,26,22,0.35)';
      c.fillRect(x - 30, h / 2 - 2, 60, 3);
    }
  },
  filled(c, w, h, r) {
    for (let k = 0; k < 3; k++) blot(c, r, w / 2 + (r() - 0.5) * 6, h / 2 + (r() - 0.5) * 6, 12 - k * 2, '252,250,244', 0.6);
    blot(c, r, w / 2, h / 2, 3, '120,110,96', 0.4);
  },
  hole(c, w, h, r) {
    blot(c, r, w / 2, h / 2, 14, '90,80,68', 0.35);
    c.fillStyle = 'rgba(24,20,18,0.95)';
    c.beginPath();
    c.arc(w / 2, h / 2, 3.6, 0, 6.283);
    c.fill();
    c.fillStyle = 'rgba(255,250,240,0.6)';
    c.fillRect(w / 2 - 6, h / 2 + 4, 5, 2);
  },
  // A child's sticker behind a door, printed, a corner lifting.
  sticker(c, w, h) {
    c.fillStyle = '#f4f0e6';
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5,
        d = k % 2 ? 12 : 28;
      c.lineTo(w / 2 + Math.cos(a) * d, h / 2 + 2 + Math.sin(a) * d);
    }
    c.fill();
    c.fillStyle = '#e2a91c';
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5,
        d = k % 2 ? 9 : 23;
      c.lineTo(w / 2 + Math.cos(a) * d, h / 2 + 2 + Math.sin(a) * d);
    }
    c.fill();
    c.fillStyle = '#c0391f';
    c.beginPath();
    c.arc(w / 2, h / 2 + 3, 6, 0, 6.283);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.95)';
    c.beginPath();
    c.moveTo(w / 2 + 20, h / 2 + 22);
    c.lineTo(w / 2 + 6, h / 2 + 16);
    c.lineTo(w / 2 + 13, h / 2 + 7);
    c.fill();
  },
  // A bell push painted over three times: a ring in the paint.
  bell(c, w, h, r) {
    c.strokeStyle = 'rgba(70,60,50,0.4)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(w / 2, h / 2, 18, 0, 6.283);
    c.stroke();
    c.strokeStyle = 'rgba(255,250,240,0.5)';
    c.beginPath();
    c.arc(w / 2 - 1, h / 2 - 1, 9, 0, 6.283);
    c.stroke();
  },
  // Round a switch plate: grime thick at the upper side where hands miss.
  bloom(c, w, h, r) {
    for (let k = 0; k < 60; k++) {
      const a = r() * 6.283,
        d = 18 + Math.pow(r(), 1.4) * 40;
      blot(c, r, w / 2 + Math.cos(a) * d * 0.7, h / 2 + Math.sin(a) * d - 6, 5 + r() * 10, '50,42,34', 0.05 + 0.1 * (1 - d / 60));
    }
  },
  // The outside corner at a turn of the stair, rubbed dark by shoulders and
  // by every wardrobe that went up.
  rub(c, w, h, r) {
    for (let k = 0; k < 60; k++) {
      const x = w / 2 + (r() - 0.5) * w * 0.25 * Math.pow(r(), 0.5);
      blot(c, r, x, h * (0.1 + 0.8 * r()), 8 + r() * 16, '96,84,70', 0.04);
    }
  },
  wash(c, w, h, r) {
    notice(c, w, h, r, '#efe7d2', 'STAIRS', [
      'The stairs and landings of this house are washed Monday and Thursday mornings before 9.',
      'Take mats and boots in on those mornings. Anything left on a landing is put in the cellar.',
      'Do not shake mats down the well.',
    ], 'Rev. 3/2019');
  },
  prams(c, w, h, r) {
    notice(c, w, h, r, '#f2ecd8', 'HALLS', [
      'Strollers and bicycles may be kept in the ground floor hall under the stair, folded, and chained to the pipe, not to the newel.',
      'Nothing on the landings above. The Fire Dept. inspects these halls every November.',
    ], '10/2025');
  },
  paint(c, w, h, r) {
    notice(c, w, h, r, '#ece6d4', 'PAINTING', [
      'The halls of Nos. 44, 46 and 48 are to be painted from Monday 16 November, top floor first, one floor a day.',
      'Wet paint for two days a floor. Keep doors shut and nothing on the landings.',
      'The colour is the same.',
    ], '10/26');
  },
  boiler(c, w, h, r) {
    c.fillStyle = '#e9e1c8';
    c.fillRect(6, 6, w - 12, h - 12);
    for (let k = 0; k < 10; k++) blot(c, r, 6 + r() * (w - 12), 10 + r() * (h - 20), 30, '150,110,50', 0.1);
    c.fillStyle = '#2a241e';
    write(c, 'Riser valve behind this panel.|Do not paint over it.|Do not hang anything on the pipe.', 16, 34, {
      who: 'w brannigan super',
      px: 17,
      width: w - 30,
      color: '#2a241e',
      tool: 'felt',
    });
    c.font = hand('w brannigan super', 15, 'felt');
    c.fillText('W.B. 1/12', w - 86, h - 18);
    blot(c, r, 14, 14, 6, '40,30,25', 0.5);
  },
  // Lucy Bell's height, every birthday, on the bathroom casing: Sol's
  // pencil, a line and the date.
  lucy(c, w, h, r) {
    const marks = [
      ['LUCY 3', '6/97', 0.82],
      ['4', '6/98', 0.9],
      ['5', '6/99', 0.98],
      ['6', '6/00', 1.06],
      ['7', '6/01', 1.13],
      ['8', '6/02', 1.2],
      ['9', '6/03', 1.27],
      ['10', '6/04', 1.33],
      ['11', '6/05', 1.4],
      ['12', '6/06', 1.47],
    ];
    // The strip covers 0.75 to 1.5 m above the floor.
    for (const [who, when, y] of marks) {
      const py = h - ((y - 0.75) / 0.75) * h;
      c.fillStyle = 'rgba(40,40,46,0.85)';
      c.fillRect(2, py - 1, 46 + r() * 10, 2);
      c.font = hand('sol', 15, 'pencil');
      c.fillText(who, 4, py - 4, w - 8);
      c.font = hand('sol', 12, 'pencil');
      c.fillText(when, 50, py + 12, w - 52);
    }
  },
  // Chips knocked out of the top edge of a dado: paler plaster showing.
  chips(c, w, h, r) {
    for (let k = 0; k < 22; k++) {
      const x = r() * w,
        s = 4 + r() * 12;
      c.fillStyle = `rgba(232,224,206,${0.6 + 0.3 * r()})`;
      c.beginPath();
      c.moveTo(x, h * 0.3);
      c.lineTo(x + s, h * 0.3);
      c.lineTo(x + s * 0.6, h * 0.3 + s * 0.7);
      c.fill();
      c.fillStyle = 'rgba(40,34,28,0.3)';
      c.fillRect(x, h * 0.3 + 1, s, 1);
    }
    for (let k = 0; k < 30; k++) blot(c, r, r() * w, h * 0.55, 8 + r() * 8, '50,42,34', 0.08);
  },
  // A long crack along the line of a stair, filled once and opened again.
  seam(c, w, h, r) {
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(244,240,230,0.35)';
    c.lineWidth = 7;
    c.beginPath();
    jag(c, gen(11), 6, h * 0.5 + 1, w - 20, 0, 0.4);
    c.stroke();
    c.strokeStyle = 'rgba(46,38,32,0.8)';
    c.lineWidth = 1.2;
    c.beginPath();
    jag(c, gen(11), 6, h * 0.5, w - 20, 0, 0.4);
    c.stroke();
  },
};

// The size each mark was drawn for, where its cell is smaller.
const design = {
  grime: [256, 256],
  crack: [256, 256],
  leak: [256, 256],
  ghost: [256, 256],
  tape: [256, 256],
  patch: [256, 256],
  mantel: [256, 256],
  scorch: [128, 256],
  streak: [128, 256],
  scuff: [256, 128],
  arc: [256, 128],
  chairs: [256, 64],
  chips: [448, 64],
  seam: [448, 128],
  wash: [224, 300],
  prams: [224, 300],
  paint: [224, 300],
  boiler: [224, 186],
  lucy: [96, 768],
};
// What each household wrote on its own wall, by the door, the desk or the
// window, in the writer's own hand: [writer, text, tool]. The order is the
// flats', 44 to 51, second floor first.
export const words = [
  ['ruth', 'dues pd 10/27 ck 288|reel 2 splice 1,410 ft', 'pencil'],
  ['architect', 'crack|4/25  0.3|10/25  0.4|4/26  0.4|10/26  0.6 mm', 'pencil'],
  ['ken', 'case 33 1/4 x 16 1/2|sill 34 — fits', 'pencil'],
  ['lou', 'W.O. 0917  C-14|4 1/2 hrs @ 62', 'pencil'],
  ['robin', 'ROBIN P.|RM 214|3RD GRADE', 'crayon'],
  ['park', 'window 148 x 92|2 panels  lot 53', 'pencil'],
  ['iris', 'cad. yel + white|cab, 2 coats', 'pencil'],
  ['jules', 'JURY Mon 11/2|Rm 452  60 Centre|8:30', 'pen'],
  ['fern', 'fed 10/1  10/15|10/29  fish 1/2 tsp', 'pencil'],
  ['sol', 'Herschede — wt|out to E.  11/6', 'pencil'],
  ['otis', 'Sat 31  bus 8:15|boat to Lou Fri', 'pencil'],
  ['vera', 'Whitehall 5:10|Dolly', 'pencil'],
  ['mina', 'Novak 355|shorten 1 1/2', 'pencil'],
  ['luis', 'Kowal — cello|Wed 10/28  $420', 'pencil'],
  ['celeste', 'Harbor 812|bodice, no steam', 'pencil'],
  ['june', 'Ferraro Tues 11/3|A 440', 'pencil'],
  ['kay', '26-114|400 canary  Mon', 'pencil'],
  ['hal', 'galley 14 by 9|no name till charged', 'pencil'],
  ['artie', 'Front St  $85|ck 4417 Sept', 'pencil'],
  ['gia', 'game 7|16. Qb8+  sent 10/24', 'pencil'],
  ['dee', 'Tri-X  D-76 1:1|9 1/2 min @ 68', 'pencil'],
  ['ed', 'Sec 128 Row 14|seats 3 & 4', 'pencil'],
  ['lights', 'Tues 11/3  7:30|6 cues  hold K', 'pencil'],
  ['asha', 'P.S. 3 lot 16|1 hr at the scope', 'pencil'],
];
function story(c, w, h, r, key) {
  const [who, text, tool] = words[+key.slice(5)];
  // A slip of paper, pinned or taped, paler than any plaster, and the
  // household's words on it in dark ink, pencil or crayon.
  c.fillStyle = 'rgba(50,42,34,0.3)';
  c.fillRect(4, 5, w - 6, h - 7);
  c.fillStyle = '#f4efe3';
  c.fillRect(2, 2, w - 6, h - 7);
  const ink = tool === 'crayon' ? '#8c1d18' : tool === 'pen' ? '#0f1a38' : '#202024';
  // Twice over, as a hand goes back over its own figures: dark enough to
  // read from a step away.
  for (let k = 0; k < 2; k++)
    write(c, text, 8, 24, { who, px: tool === 'crayon' ? 22 : 18, width: w - 16, color: ink, tool, leading: tool === 'crayon' ? 26 : 22 });
}

let sheetMade = false;
function sheet() {
  if (sheetMade) return;
  sheetMade = true;
  canvas(
    'wallsInSheet',
    S,
    S,
    (c) => {
      c.clearRect(0, 0, S, S);
      let n = 1;
      for (const [key, [x, y, w, h]] of Object.entries(cells)) {
        c.save();
        c.translate(x, y);
        c.beginPath();
        c.rect(0, 0, w, h);
        c.clip();
        // Each mark is drawn at the size it was designed for.
        const [dw, dh] = design[key] ?? [w, h];
        c.scale(w / dw, h / dh);
        (paint[key] ?? story)(c, dw, dh, gen(9001 + 31 * n++), key);
        c.restore();
      }
    },
    false,
    S * S,
    false,
    false,
    true,
  );
}

// The marks of one room, gathered in world space and laid as one shape.
let layer = null,
  room = '';
// How many marks each room got, by kind (read by the survey tool).
export const tally = {};
export function begin(name = '') {
  layer = [];
  room = name;
}
// A mark on the wall the group faces: centred at (x, y, z) in the group's
// frame, w by h metres, facing local +z turned by 'yaw' about y, rolled
// by 'roll' in its own plane. 'flip' mirrors it left to right.
const tmp = new T.Matrix4(),
  rot = new T.Matrix4();
export function mark(key, x, y, z, w, h, yaw = 0, roll = 0, flip = false) {
  if (!layer) throw Error('walls-in: mark outside a room');
  const t = (tally[room] ??= {});
  t[key] = (t[key] ?? 0) + 1;
  const [cx, cy, cw, ch] = cells[key];
  // A little in from the cell's edge so mipmaps do not bleed.
  const u0 = (cx + 1) / S,
    u1 = (cx + cw - 1) / S,
    v0 = 1 - (cy + ch - 1) / S,
    v1 = 1 - (cy + 1) / S;
  rot.makeRotationY(yaw).multiply(tmp.makeRotationZ(roll));
  const corner = (a, b) => {
    const v = new T.Vector3(a * w * 0.5, b * h * 0.5, 0).applyMatrix4(rot);
    return point(x + v.x, y + v.y, z + v.z);
  };
  const n = new T.Vector3(0, 0, 1).applyMatrix4(rot);
  const o = point(x, y, z),
    normal = point(x + n.x, y + n.y, z + n.z).sub(o).normalize();
  const [a, b] = flip ? [u1, u0] : [u0, u1];
  layer.push([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1), normal, [a, v0, b, v0, b, v1, a, v1]]);
}
// Every room's marks go into one shape in world space, laid once when the
// block is built (lay(), outside any room): one draw call for all of them.
const laid = { pos: [], nor: [], uv: [], index: [] };
export function end() {
  const list = layer;
  layer = null;
  if (!list?.length) return;
  sheet();
  (tally[room] ??= {})._first = laid.pos.length / 12;
  for (const [p0, p1, p2, p3, n, t] of list) {
    const base = laid.pos.length / 3;
    for (const p of [p0, p1, p2, p3]) {
      laid.pos.push(p.x, p.y, p.z);
      laid.nor.push(n.x, n.y, n.z);
    }
    laid.uv.push(...t);
    laid.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
}
export function lay() {
  if (!laid.pos.length || shapes.wallsInMarks) return;
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(laid.pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(laid.nor, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(laid.uv, 2));
  g.setIndex(laid.index);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  shapes.wallsInMarks = g;
  add('wallsInMarks', 0, 0, 0, 1, 1, 1, 0xffffff, 'wallsInSheet', 0, 0, 0, 'powder');
  laid.pos = laid.nor = laid.uv = laid.index = [];
  // Kept out of the outside mirrors' pass (layer 1), where nothing indoors
  // is seen: the mesh exists from the first frame on.
  let done = false;
  on('tick', () => {
    if (done) return;
    done = true;
    scene.traverse((o) => o.name?.startsWith('wallsInMarks:') && o.layers.disable(1));
  });
}
