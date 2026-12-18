// Photographs printed large: a scene composed in code as a camera would
// see it, then given what a lens and film give: one plane sharp and the
// rest soft, the grain of the emulsion, the tone of the paper or the drift
// of an old colour print, the fall-off at the corners, a white border.
//
//   photograph('dee-pop', {
//     w, h, px, film: 'bw' | 'colour' | 'faded' | 'super8',
//     scene(s, w, h, r) {},      // draws the subject, sharp
//     focus: [x, y, rx, ry],      // the part in focus; the rest goes soft
//     soft: 0.25,                 // how small the out-of-focus copy is drawn (lower is softer)
//     grain: 0.5, border: 0.05, after(g, w, h, r) {},
//   });
import { piece } from './registry.js';
import { rng, noise, css, clamp, sheet, scaleOf, max, min, round, tau } from './kit.js';

let mottleCanvas = null;
// A tile of grain, made once.
let grainTile = null;
function grain() {
  if (grainTile) return grainTile;
  const S = 96,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const t = c.getContext('2d'),
    d = t.createImageData(S, S),
    q = d.data,
    r = rng('grain');
  for (let i = 0; i < q.length; i += 4) {
    // Clumps rather than salt: two grains of three sizes.
    const v = 128 + (r() + r() + r() - 1.5) * 90;
    q[i] = q[i + 1] = q[i + 2] = clamp(v, 0, 255);
    q[i + 3] = 255;
  }
  t.putImageData(d, 0, 0);
  return (grainTile = c);
}
// Draw the scene at a scale into a spare sheet and return it.
function render(spec, name, w, h, W, H, k) {
  const s = sheet(W, H, k);
  s.scale(W / w, H / h);
  spec.scene(s, w, h, rng('scene:' + name));
  return s.canvas;
}
const tones = {
  bw: 'grayscale(1) contrast(1.12)',
  warm: 'grayscale(1) sepia(0.28) contrast(1.08)',
  colour: 'saturate(0.92) contrast(1.04)',
  faded: 'saturate(0.62) sepia(0.32) contrast(0.9) brightness(1.06)',
  super8: 'saturate(1.25) sepia(0.2) contrast(1.15)',
};
export function photograph(name, spec) {
  return piece(name, {
    family: 'photo',
    ...spec,
    paint(g, w, h, r) {
      const k = scaleOf(g),
        b = (spec.border ?? 0.045) * w;
      const ix = b,
        iy = b,
        iw = w - 2 * b,
        ih = h - 2 * b - (spec.foot ?? 0) * w;
      // The print's paper: bright white for a modern print, cream for an old one.
      g.fillStyle = spec.paper ?? (spec.film === 'bw' || spec.film === 'warm' ? '#f2efe8' : '#f6f4ef');
      g.fillRect(0, 0, w, h);
      const W = max(8, round(iw * k)),
        H = max(8, round(ih * k));
      const sub = { ...spec, scene: (s, sw, sh, rr) => spec.scene(s, sw, sh, rr) };
      g.save();
      g.beginPath();
      g.rect(ix, iy, iw, ih);
      g.clip();
      g.translate(ix, iy);
      g.filter = tones[spec.film ?? 'bw'];
      // The soft copy everywhere, then the sharp one through a mask.
      const soft = spec.soft ?? 0.22;
      g.imageSmoothingEnabled = true;
      g.drawImage(render(sub, name, iw, ih, max(4, round(W * soft)), max(4, round(H * soft)), 0), 0, 0, iw, ih);
      if (spec.focus !== null) {
        const sharp = render(sub, name, iw, ih, W, H, 1);
        const m = sheet(W, H, 0);
        m.drawImage(sharp, 0, 0);
        m.globalCompositeOperation = 'destination-in';
        const [fx, fy, rx, ry] = spec.focus ?? [iw / 2, ih / 2, iw * 0.4, ih * 0.4];
        m.save();
        m.scale(W / iw, (H / ih) * (rx / ry));
        const gr = m.createRadialGradient(fx, (fy * ry) / rx, rx * 0.55, fx, (fy * ry) / rx, rx);
        gr.addColorStop(0, '#000');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        m.fillStyle = gr;
        m.fillRect(-iw, -ih * 4, iw * 3, ih * 12);
        m.restore();
        m.globalCompositeOperation = 'source-over';
        g.drawImage(m.canvas, 0, 0, iw, ih);
      }
      g.filter = 'none';
      // Uneven development and the world's own unevenness: a slow mottle.
      if (spec.mottle !== 0) {
        const n = noise('mottle:' + name),
          M = 10;
        mottleCanvas ??= document.createElement('canvas');
        mottleCanvas.width = mottleCanvas.height = M;
        const t = mottleCanvas.getContext('2d'),
          d = t.createImageData(M, M);
        for (let i = 0; i < M * M; i++) {
          const v = n((i % M) * 0.7, Math.floor(i / M) * 0.7) - 0.5;
          d.data[4 * i] = d.data[4 * i + 1] = d.data[4 * i + 2] = v > 0 ? 255 : 16;
          d.data[4 * i + 3] = Math.abs(v) * 2 * 255 * 0.2 * (spec.mottle ?? 1);
        }
        t.putImageData(d, 0, 0);
        g.imageSmoothingEnabled = true;
        g.drawImage(mottleCanvas, 0, 0, iw, ih);
      }
      // Light falls off toward the corners of the lens.
      const v = g.createRadialGradient(iw / 2, ih / 2, min(iw, ih) * 0.35, iw / 2, ih / 2, Math.hypot(iw, ih) * 0.62);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, `rgba(0,0,0,${spec.vignette ?? 0.32})`);
      g.fillStyle = v;
      g.fillRect(0, 0, iw, ih);
      // Grain, as large as the film is fast and the print is big.
      const gp = (spec.grainSize ?? 0.0022) * iw * k;
      if (gp > 0.5) {
        const pat = g.createPattern(grain(), 'repeat'),
          z = gp / k;
        g.save();
        g.globalCompositeOperation = 'overlay';
        g.globalAlpha = spec.grain ?? 0.45;
        g.scale(z, z);
        g.fillStyle = pat;
        g.fillRect(0, 0, iw / z, ih / z);
        g.restore();
      }
      spec.inside?.(g, iw, ih, r);
      g.restore();
      spec.after?.(g, w, h, r, [ix, iy, iw, ih]);
    },
  });
}
export { noise, tau };
