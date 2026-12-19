import { mm, sectioned, sweep, oval } from './assets/wildlife.js';
// Yesterday's sun print, washing in the yard behind 50. A cyanotype comes
// off the roof grey-green and only turns blue in water: Dee Ruiz leaves it
// face up in an enamel tray of cold water by the yard wall and changes the
// water from the bucket now and then, until the yellow has all run out.
// Yesterday's was Celeste's: three swan feathers and a scrap of tulle from
// the costume she is making on the top floor of 48, laid on the paper and
// left in the sun. They have come up white on Prussian blue. A brown bottle
// of peroxide stands by to deepen it; her rubber gloves hang on the bucket.
// This is the second half of the print going on the roof upstairs.
import { add, ring, ball, line, plane, group, solid, section, canvas, animateParts, pi } from './render.js';
import { touch } from './touch.js';
import { worked } from './works.js';

function paint() {
  canvas('ccSwanPrint', 160, 200, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#1f3f78');
    g.addColorStop(1, '#173264');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // The brushed edge of the sensitizer, ragged against the white paper.
    c.fillStyle = '#eef0ec';
    c.fillRect(0, 0, w, 8);
    c.fillRect(0, h - 10, w, 10);
    for (let x = 0; x < w; x += 6) {
      c.fillRect(x, 8, 4, (x * 7) % 5);
      c.fillRect(x + 2, h - 12, 3, (x * 5) % 4);
    }
    // Three feathers: a quill and soft vanes either side.
    const feather = (x0, y0, len, ang) => {
      c.save();
      c.translate(x0, y0);
      c.rotate(ang);
      c.fillStyle = 'rgba(240,244,248,0.92)';
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-len * 0.22, -len * 0.45, -2, -len);
      c.quadraticCurveTo(len * 0.18, -len * 0.5, 0, 0);
      c.fill();
      // The vanes lay on the paper unevenly. Fine blue separations run
      // out from the shaft, breaking the white silhouette near the tip.
      c.save();
      c.clip();
      for (const side of [-1, 1])
        for (let j = 0; j < 24; j++) {
          const t = 0.1 + j * 0.035;
          c.lineWidth = j % 7 ? 0.7 : 1.45;
          c.strokeStyle = j % 7 ? '#3753806a' : '#28436aa8';
          c.beginPath();
          c.moveTo(-2 * t + side, -len * t);
          c.quadraticCurveTo(side * 8, -len * (t + 0.04), side * 14, -len * (t + 0.15));
          c.stroke();
        }
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,1)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(0, 6);
      c.quadraticCurveTo(-3, -len * 0.5, -2, -len);
      c.stroke();
      // Wisps at the base.
      c.lineWidth = 0.8;
      for (let k = 0; k < 6; k++) {
        c.beginPath();
        c.moveTo(0, -k * 3);
        c.lineTo(-10 + k, -k * 3 - 6);
        c.moveTo(0, -k * 3);
        c.lineTo(9 - k, -k * 3 - 5);
        c.stroke();
      }
      c.restore();
    };
    feather(52, 160, 120, -0.25);
    feather(84, 168, 135, 0.02);
    feather(112, 158, 105, 0.3);
    // The tulle: a net of fine pale lines across one corner.
    c.strokeStyle = 'rgba(220,230,240,0.45)';
    c.lineWidth = 0.7;
    for (let k = -8; k < 12; k++) {
      c.beginPath();
      c.moveTo(k * 7, 120);
      c.lineTo(k * 7 + 60, 200);
      c.moveTo(k * 7 + 60, 120);
      c.lineTo(k * 7, 200);
      c.stroke();
    }
  });
  // The water: two states of the light on it, shown in turn.
  for (const k of [0, 1])
    canvas('ccWashWater' + k, 128, 160, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(170,200,210,0.16)';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(255,255,255,0.35)';
      c.lineWidth = 1.2;
      for (let j = 0; j < 9; j++) {
        const y = 12 + j * 17 + k * 8;
        c.beginPath();
        c.moveTo(10 + ((j * 37 + k * 20) % 50), y);
        c.quadraticCurveTo(40 + k * 10, y - 4, 70 + ((j * 23) % 40), y + 1);
        c.stroke();
      }
    });
  canvas('ccPeroxide', 64, 96, (c, w, h) => {
    c.fillStyle = '#f2efe6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#25356a';
    c.font = 'bold 13px sans-serif';
    c.textAlign = 'center';
    c.fillText('HYDROGEN', w / 2, 30);
    c.fillText('PEROXIDE', w / 2, 46);
    c.font = '11px sans-serif';
    c.fillText('3%  USP', w / 2, 66);
  });
}

function tray() {
  const enamel = 0xeceae4,
    rim = 0x1f2f52;
  solid(0, 0.03, 0, 0.44, 0.06, 0.54);
  // An old 16 by 20 developing tray, chipped at one corner.
  add('box', 0, 0.006, 0, 0.44, 0.012, 0.54, enamel, 'white', 0, 0, 0, 'lit');
  for (const s of [-1, 1]) {
    add('box', s * 0.218, 0.032, 0, 0.008, 0.055, 0.54, enamel, 'white', 0, 0, 0, 'lit');
    add('box', 0, 0.032, s * 0.268, 0.44, 0.055, 0.008, enamel, 'white', 0, 0, 0, 'lit');
    add('box', s * 0.218, 0.061, 0, 0.012, 0.005, 0.55, rim, 'white', 0, 0, 0, 'lit');
    add('box', 0, 0.061, s * 0.268, 0.45, 0.005, 0.012, rim, 'white', 0, 0, 0, 'lit');
  }
  // Chips follow the rolled rim instead of hanging over the wash.
  for (const [x, w] of [[0.18, 0.005], [0.19, 0.012], [0.2, 0.004]])
    add('box', x, 0.0635, 0.268, w, 0.0004, 0.01, 0x784733, 'white', 0, x * 3 - 0.5);
  for (const side of [-1, 1]) {
    add('round', side * 0.218, 0.061, 0, 0.009, 0.542, 0.009, rim, 'white', pi / 2);
    add('round', 0, 0.061, side * 0.268, 0.009, 0.444, 0.009, rim, 'white', 0, 0, pi / 2);
  }
  // The print, face up under the water.
  plane(0, 0.014, 0, 0.32, 0.4, 0xffffff, 'ccSwanPrint', 0.06, -pi / 2, 0, 'label');
  for (const k of [0, 1])
    animateParts(
      0,
      0.045,
      0,
      (m, t) => {
        if (Math.floor(t / 0.8) % 2 !== k) m.makeScale(1e-4, 1e-4, 1e-4);
        return false;
      },
      () => plane(0, 0.045, 0, 0.42, 0.52, 0xffffff, 'ccWashWater' + k, 0, -pi / 2, 0, 'scar'),
      14,
    );
}

function bucket() {
  solid(0, 0.14, 0, 0.29, 0.28, 0.29);
  // A galvanised bucket of clean water, and the gloves over its rim.
  mm(() => {
    sectioned(
      'printPail',
      [
        [0, 0],
        [0, 123],
        [6, 126],
        [235, 154],
        [274, 159],
        [280, 160],
        [280, 156],
        [235, 151],
        [7, 122],
        [6, 0],
      ],
      0x9a9e9f,
      'white',
      48,
    );
    for (const [y, r] of [
      [8, 125],
      [211, 152],
      [228, 154],
      [279, 159],
    ])
      ring(0, y, 0, r, 3.5, 0x909798, pi / 2);
    add('round', 0, 239, 0, 300, 2, 300, 0x6f8994);
    sweep(
      'printHandle',
      Array.from({ length: 25 }, (_, i) => [
        166 * Math.cos((pi * i) / 24),
        245 + 191 * Math.sin((pi * i) / 24),
        0,
        3.5,
      ]),
      0x696d71,
    );
    for (const s of [-1, 1]) {
      oval(s * 160, 245, 0, 17, 35, 34, 0x797b7c);
      group(140, 280, 52 * s, -s * 0.34, () => {
        const yellow = 0xe1b734;
        sectioned(
          'washMitten',
          [
            [-89, 0, 0, 0, 28],
            [-83, 10, 30, 0, 28],
            [-54, 10, 38, 0, 30],
            [-17, 12, 39, 0, 29],
            [0, 18, 37, 0, 15],
            [8, 15, 38, 0, 12],
            [12, 0, 0, 0, 11],
          ],
          yellow,
        );
        for (let j = -1.5; j <= 1.5; j++)
          sweep(
            'rubberFinger' + j,
            [
              [28, -69, j * 16, 9],
              [28, -94, j * 17, 8],
              [25, -130 + 8 * Math.abs(j), j * 18, 6.7],
              [23, -135 + 8 * Math.abs(j), j * 18, 0],
            ],
            yellow,
          );
        sweep(
          'rubberThumb' + s,
          [
            [29, -41, s * 29, 12],
            [34, -67, s * 41, 10],
            [30, -88, s * 47, 8],
            [29, -94, s * 48, 0],
          ],
          yellow,
        );
        oval(-14, -15, 0, 46, 48, 77, yellow, 0, 0, 0.62);
      });
    }
  });
}
export function printWash() {
  paint();
  // Yard of 50 (west side, building 6): in the yard frame x runs north
  // toward Perry, z is minus the depth behind the shopfront. The north side
  // is 50's own brick wall at x 4.94; the door is at x -3.817 on the rear
  // wall (z -11) and swings over the south end. The tray is on the flags
  // against the north wall, clear of the vine screen at z -14.95.
  group(-4, 0, -18, pi / 2, () =>
    section(2, true, 'yard', () => {
      group(4.55, 0, -14.06, 0.3, bucket);
      // The peroxide, brown glass, by the wall.
      group(4.7, 0, -12.98, 0, () => {
        add('pole', 0, 0.09, 0, 0.07, 0.18, 0.07, 0x4a2a12, 'white', 0, 0, 0, 'lit');
        add('cap', 0, 0.2, 0, 0.07, 0.04, 0.07, 0x4a2a12, 'white', 0, 0, 0, 'lit');
        add('pole', 0, 0.23, 0, 0.032, 0.025, 0.032, 0xeeeeee, 'white', 0, 0, 0, 'lit');
        plane(0, 0.09, 0.0355, 0.05, 0.075, 0xffffff, 'ccPeroxide', 0, 0, 0, 'label');
      });
      let seen = 0;
      group(4.36, 0, -13.48, 0.08, () => {
        tray();
        touch(0, 0.04, 0, 0.25, 1.6, 'The print in the tray', (audio, notify) => {
          audio?.fixture?.('paper');
          notify?.(
            'Yesterday’s print, washing out. The yellow has run off and the blue has come up: three swan feathers and a scrap of tulle, Celeste’s, white on Prussian blue.',
          );
          if (!seen++)
            worked.listen?.('egg', {
              id: 'cc-print-wash',
              name: 'Blue print',
              line: 'Found Dee’s sun print washing out in the yard behind 50.',
            });
        });
      });
    }),
  );
}
