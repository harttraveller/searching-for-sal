import * as T from 'three';
import { loft } from './assets/profiles.js';
// The red glove from the board. A card on the Village Coffee notice board
// reads: FOUND 10/26, child's glove, red, on the hydrant, ask at the
// counter. Whoever found it brought it in, and the staff put it where
// they could see it: on the bottom shelf behind the bar, between two
// bottles, with a note so nobody tidies it away. A small knit glove,
// thumb out, the fingers still a little curled from the hand.
import { add, line, plane, group, canvas, section, shapes, pi } from './render.js';


function knit() {
  canvas('duetKnit', 64, 64, (c, w, h) => {
    c.fillStyle = '#a8191d';
    c.fillRect(0, 0, w, h);
    // Columns of V stitches.
    for (let x = 0; x < 8; x++)
      for (let y = 0; y < 10; y++) {
        const X = x * 8,
          Y = y * 6.4;
        c.strokeStyle = y % 2 ? '#c8282a' : '#bf2326';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(X + 0.5, Y);
        c.lineTo(X + 4, Y + 5.5);
        c.lineTo(X + 7.5, Y);
        c.stroke();
        c.fillStyle = '#6e0d12';
        c.fillRect(X + 3.4, Y + 5, 1.2, 1.4);
      }
  }, true);
  // The ribbed cuff runs the other way, with a white stripe knitted in.
  canvas('duetRib', 64, 64, (c, w, h) => {
    for (let x = 0; x < 16; x++) {
      c.fillStyle = x % 2 ? '#8f1418' : '#c3252a';
      c.fillRect(x * 4, 0, 4, h);
    }
    c.fillStyle = '#efe6d6';
    c.fillRect(0, 26, w, 9);
    c.fillStyle = '#d9cfbe';
    for (let x = 0; x < 16; x += 2) c.fillRect(x * 4, 26, 4, 9);
  });
  canvas('duetFoundNote', 96, 96, (c, w, h) => {
    c.fillStyle = '#f6e27a';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8d062';
    c.fillRect(0, 0, w, 14);
    c.fillStyle = '#2b3a6b';
    c.font = 'italic 17px "Comic Sans MS", "Segoe Print", cursive';
    c.textAlign = 'center';
    c.fillText('FOUND', 48, 34);
    c.font = 'italic 14px "Comic Sans MS", "Segoe Print", cursive';
    c.fillText('on hydrant', 48, 55);
    c.fillText('10/26', 48, 74);
    c.strokeStyle = '#2b3a6b';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(24, 40);
    c.lineTo(72, 38);
    c.stroke();
  });
}

// Lying palm down in its own frame: cuff towards +z, fingers towards -z.
function glove() {
  const mode = 'velvet';
  if (!shapes.lostGlove) {
    // A single outline keeps the gauge continuous through the finger webs.
    const s = new T.Shape();
    s.moveTo(-27, -38);
    s.bezierCurveTo(-28, -18, -32, 5, -31, 24);
    for (const [x, y, dx] of [
      [-24, 65, -5],
      [-8, 77, -2],
      [8, 74, 1],
      [24, 61, 4],
    ]) {
      s.lineTo(x + dx - 4, y);
      s.bezierCurveTo(x + dx - 4, y + 7, x + dx + 4, y + 7, x + dx + 4, y);
      s.lineTo(x + 4, 28);
      if (x < 24) s.quadraticCurveTo(x + 8, 22, x + 12, 28);
    }
    s.lineTo(32, 9);
    s.quadraticCurveTo(34, 4, 39, 8);
    s.lineTo(51, 19);
    s.bezierCurveTo(56, 24, 63, 17, 58, 10);
    s.bezierCurveTo(34, -18, 32, -2, 27, -38);
    s.closePath();
    const g = new T.ExtrudeGeometry(s, {
      depth: 6,
      bevelSize: 3.2,
      bevelThickness: 4.2,
      bevelSegments: 5,
      curveSegments: 9,
    });
    const { position: p, uv } = g.attributes;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      uv.setXY(i, x / 28, y / 28);
      p.setZ(i, p.getZ(i) + Math.max(0, y - 42) ** 2 * 0.005 + Math.sin(x * 0.18) * 0.6);
    }
    g.computeVertexNormals();
    shapes.lostGlove = g;
  }
  add('lostGlove', 0, 0.005, 0, 0.001, 0.001, 0.001, 0xffffff, 'duetKnit', -pi / 2, 0, 0, mode);
  const cuff = loft(
    'woolCuff',
    [
      [30, 31, 8],
      [35, 32, 9],
      [75, 32, 9],
      [83, 34, 10],
      [85, 33, 10],
      [85, 30, 7],
      [82, 30, 6],
      [36, 28, 5],
    ],
    48,
  );
  add(cuff, 0, 0.01, 0, 0.001, 0.001, 0.001, 0xffffff, 'duetRib', pi / 2, 0, 0, mode);
  // A loose end of yarn from the cuff.
  line(-0.026, 0.004, 0.083, -0.036, 0.0012, 0.104, 0.0011, 0xb32025, 'pole', 'white', mode);
}

export function redGlove() {
  knit();
  // Village Coffee is shop 1 on the left side. The back shelves stand in a
  // frame turned to face the bar; the lowest shelf's top is at 1.212 m.
  group(-4, 0, -8, pi / 2, () =>
    section(1, true, 'shop', () =>
      group(-4.652, 0, -3.71, pi / 2, () => {
        // In the gap between the ninth and tenth bottles.
        group(0.262, 1.212, 0.03, 0.42, glove, 1.1);
        // The note is stuck to the shelf's front lip under the glove.
        plane(0.255, 1.153, 0.1285, 0.068, 0.068, 0xffffff, 'duetFoundNote', 0, 0, 0.05, 'label');
      }),
    ),
  );
}
