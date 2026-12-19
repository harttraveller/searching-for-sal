import * as T from 'three';
// Zoe accompanies string players, and the cellists who come up to the
// fourth floor of 44 to rehearse all sit in the same place on her striped
// rug and plant their endpins in it. Standing, you would never see it.
// Crouch, and there is a little constellation of punctures in the weave
// where the spikes went in, the fibres pushed up round each one, and a
// smaller second cluster where one of them sat further back.
// On the piano lid, the peel of an orange taken off in one long strip,
// still holding the shape of the orange as a loose spiral.
import { shapes, add, ball, plane, group, canvas, pi } from './render.js';

function seeded(s) {
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function holes() {
  canvas('ccSpikeHoles', 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const r = seeded(4471);
    const prick = (x, y, s) => {
      // Fibres pushed up and pale round the hole.
      c.fillStyle = 'rgba(200,196,180,0.28)';
      c.beginPath();
      c.arc(x, y, s * 2.1, 0, 2 * pi);
      c.fill();
      c.strokeStyle = 'rgba(232,224,204,0.5)';
      c.lineWidth = 0.8;
      for (let k = 0; k < 6; k++) {
        const a = r() * 2 * pi;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
        c.lineTo(x + Math.cos(a) * s * 2.6, y + Math.sin(a) * s * 2.6);
        c.stroke();
      }
      // The hole itself, dark down to the backing.
      c.fillStyle = 'rgba(22,18,16,0.95)';
      c.beginPath();
      c.arc(x, y, s, 0, 2 * pi);
      c.fill();
    };
    // The main cluster: one chair, one spot, years of rehearsals.
    for (let k = 0; k < 30; k++) {
      const a = r() * 2 * pi,
        d = Math.pow(r(), 0.7) * 34;
      prick(92 + Math.cos(a) * d, 120 + Math.sin(a) * d * 0.8, 2.4 + r() * 1.6);
    }
    // The second, smaller one, further back.
    for (let k = 0; k < 8; k++) {
      const a = r() * 2 * pi,
        d = r() * 14;
      prick(196 + Math.cos(a) * d, 180 + Math.sin(a) * d, 2.4 + r() * 1.4);
    }
  });
  // The plane is 0.2 m square, so one canvas pixel is under a millimetre.
  plane(-7.78, 10.4058, 14.86, 0.2, 0.2, 0xffffff, 'ccSpikeHoles', 0.3, -pi / 2, 0, 'scar');
}

function peel() {
  for (const sign of [-1, 1]) {
    const key = 'rind' + sign;
    if (!shapes[key]) {
      const g = (shapes[key] = new T.PlaneGeometry(1, 1, 136, 6));
      const { position: p, uv } = g.attributes;
      for (let j = 0; j < p.count; j++) {
        const t = uv.getX(j),
          v = uv.getY(j) - 0.5,
          a = t * 14.5 + 0.19 * Math.sin(11 * t);
        const width = Math.min(1, 9 * t, 13 * (1 - t)) * (0.018 + 0.004 * Math.sin(53 * t));
        const r =
          0.036 -
          0.012 * t +
          0.006 * Math.sin(t * 8) +
          0.003 * Math.cos(a * 3) +
          v * 0.007 * Math.sin(a) +
          sign * 0.001;
        p.setXYZ(
          j,
          r * Math.cos(a) + 0.009 * t,
          0.004 + 0.082 * t * t + 0.009 * t * Math.sin(12 * t) + width * v,
          -r * Math.sin(a),
        );
      }
      g.computeVertexNormals();
    }
    add(key, 0, 0, 0, 1, 1, 1, sign > 0 ? 0xe9841a : 0xf3d6ac, 'stone');
  }
}

export function zoeRug() {
  holes();
  // The piano lid top is at y 11.7585; the lamp stands at its east end.
  // It has slumped a little to one side.
  group(-7.25, 11.7585, 16.43, 0.6, () => group(0, 0.006, 0, 0, peel, 1, 0, 0.22));
}
