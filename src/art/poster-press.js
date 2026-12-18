// The job printer's kit shared by every poster: stock, flat inks laid one
// over another as a press lays them (each colour a little off the last),
// the printer's line and the union label in the margin, and what happened
// to the sheet afterwards: folds, tape, pin holes, sun.
import { paper, css, rgb, mix, tone, tau, PI, sin, cos, min, max, clamp, noise } from './kit.js';
import { type, typeWidth } from './type.js';

// Lay the stock. Returns nothing; the whole sheet is the poster.
export function stockOf(g, w, h, r, colour = '#efe4cc', fibres = 0.6) {
  paper(g, w, h, colour, r, fibres);
}
// One ink: everything `draw` paints goes down in `colour`, multiplied into
// what is under it, nudged by the press's registration error.
export function ink(g, colour, draw, { off = [0, 0], alpha = 0.94, mode = 'multiply' } = {}) {
  g.save();
  g.globalCompositeOperation = mode;
  g.globalAlpha = alpha;
  g.translate(off[0], off[1]);
  g.fillStyle = g.strokeStyle = css(colour);
  draw(colour);
  g.restore();
}
// A flat shape from a list of points.
export function poly(g, pts, colour) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (colour) g.fillStyle = css(colour);
  g.fill();
}
export function disc(g, x, y, rad, colour) {
  g.beginPath();
  g.arc(x, y, rad, 0, tau);
  if (colour) g.fillStyle = css(colour);
  g.fill();
}
export function rect(g, x, y, w, h, colour) {
  if (colour) g.fillStyle = css(colour);
  g.fillRect(x, y, w, h);
}
// A ridge of hills or a coast from x0 to x1, filled down to `floor`.
export function ridge(g, x0, x1, y, amp, floor, seed, colour, { scale = 3, sharp = 0.5 } = {}) {
  const n = noise(seed);
  g.beginPath();
  g.moveTo(x0, floor);
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      x = x0 + (x1 - x0) * t;
    let v = n.fbm(t * scale, seed * 0.13, 3);
    v = sharp ? 1 - Math.abs(v * 2 - 1) * sharp - (1 - sharp) * (1 - v) : v;
    g.lineTo(x, y - amp * v);
  }
  g.lineTo(x1, floor);
  g.closePath();
  g.fillStyle = css(colour);
  g.fill();
}
// Small print in a system face (fine print reads at any size).
export function small(g, text, x, y, size, colour = '#2a2622', align = 'left', style = '') {
  g.save();
  g.font = `${style} ${size}px Arial, Helvetica, sans-serif`.trim();
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.fillStyle = css(colour);
  g.fillText(text, x, y);
  g.restore();
}
export function serif(g, text, x, y, size, colour = '#2a2622', align = 'left', style = '') {
  g.save();
  g.font = `${style} ${size}px Georgia, 'Times New Roman', serif`.trim();
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.fillStyle = css(colour);
  g.fillText(text, x, y);
  g.restore();
}
// A line of display type fitted to a measure, centred on x.
export function line(g, text, x, y, measure, face = 'gothic', colour = '#1d1b1a', { max: biggest = Infinity, align = 'center', track = 0 } = {}) {
  const size = min(biggest, measure / typeWidth(text, 1, face, track));
  type(g, text, x, y, size, face, { align, colour: css(colour), track });
  return size;
}
// The union label: an oval with the local's number, as every union shop's
// job carried in the margin.
export function bug(g, x, y, s, colour = '#2a2622', local = '6') {
  g.save();
  g.translate(x, y);
  g.strokeStyle = g.fillStyle = css(colour, 0.85);
  g.lineWidth = s * 0.06;
  g.beginPath();
  g.ellipse(0, 0, s, s * 0.62, 0, 0, tau);
  g.stroke();
  g.font = `bold ${s * 0.34}px Arial, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('UNION', 0, -s * 0.22);
  g.fillText(local, 0, s * 0.24);
  g.font = `${s * 0.17}px Arial, sans-serif`;
  g.fillText('LABEL · N.Y.', 0, s * 0.02);
  g.restore();
}
// Fold lines: the sheet came folded in an envelope or a tube of eight.
export function folds(g, w, h, across = 1, down = 1, strength = 1) {
  g.save();
  for (const [n, vertical] of [
    [across, true],
    [down, false],
  ])
    for (let i = 1; i <= n; i++) {
      const p = (vertical ? w : h) * (i / (n + 1));
      const lw = max(w, h) * 0.0018;
      for (const [d, colour] of [
        [-lw, css('#ffffff', 0.22 * strength)],
        [lw, css('#3a3026', 0.18 * strength)],
      ]) {
        g.fillStyle = colour;
        if (vertical) g.fillRect(p + d, 0, lw, h);
        else g.fillRect(0, p + d, w, lw);
      }
      // Ink cracks along the fold.
      g.fillStyle = css('#f4ecdc', 0.35 * strength);
      for (let k = 0; k < 40; k++) {
        const t = ((k * 0.618) % 1) * (vertical ? h : w);
        if (vertical) g.fillRect(p - lw * 0.5, t, lw, lw * 6);
        else g.fillRect(t, p - lw * 0.5, lw * 6, lw);
      }
    }
  g.restore();
}
// Yellowed tape at the corners (and the ghost of older tape).
export function tape(g, w, h, r, corners = [0, 1, 2, 3], colour = '#e8d79a') {
  const s = min(w, h) * 0.09;
  for (const c of corners) {
    const x = c % 2 ? w - s * 0.4 : s * 0.4,
      y = c > 1 ? h - s * 0.35 : s * 0.35;
    g.save();
    g.translate(x, y);
    g.rotate((c % 3 ? 1 : -1) * (0.7 + r.range(-0.15, 0.15)));
    g.fillStyle = css(colour, 0.55);
    g.fillRect(-s * 0.65, -s * 0.2, s * 1.3, s * 0.4);
    g.fillStyle = css(tone(rgb(colour), 0.7), 0.25);
    g.fillRect(-s * 0.65, -s * 0.2, s * 1.3, s * 0.03);
    g.restore();
  }
}
// Four pin holes and the little tears round them.
export function pins(g, w, h, r) {
  for (const [x, y] of [
    [0.03, 0.025],
    [0.97, 0.028],
    [0.035, 0.975],
    [0.965, 0.97],
  ]) {
    disc(g, x * w + r.range(-2, 2), y * h, max(w, h) * 0.003, '#2b241c');
  }
}
// Sun and years: the yellow comes up, the reds go first.
export function age(g, w, h, r, amount = 0.4) {
  g.save();
  g.globalCompositeOperation = 'multiply';
  const wash = g.createRadialGradient(w / 2, h / 2, min(w, h) * 0.2, w / 2, h / 2, max(w, h) * 0.75);
  wash.addColorStop(0, css('#fff6e2', 1));
  wash.addColorStop(1, css('#d9bf8a', 1));
  g.globalAlpha = amount;
  g.fillStyle = wash;
  g.fillRect(0, 0, w, h);
  g.restore();
  g.save();
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = amount * 0.35;
  g.fillStyle = '#7a6a50';
  g.fillRect(0, 0, w, h);
  g.restore();
}
// Ink worn thin: specks of paper showing through a flat.
export function speckle(g, w, h, r, n = 500, colour = '#efe4cc', size = 1) {
  g.fillStyle = css(colour, 0.7);
  for (let i = 0; i < n; i++) {
    const s = size * r.range(0.5, 2.2);
    g.fillRect(r() * w, r() * h, s, s * r.range(0.4, 1.3));
  }
}
// Screen dots for a photograph in two tones.
export function dots(g, x0, y0, w, h, pitch, colour, dark) {
  g.save();
  g.beginPath();
  g.rect(x0, y0, w, h);
  g.clip();
  g.fillStyle = css(colour);
  g.beginPath();
  const a = 0.785,
    c = cos(a),
    s = sin(a),
    cx = x0 + w / 2,
    cy = y0 + h / 2,
    reach = Math.hypot(w, h) / 2 + pitch;
  for (let v = -reach; v <= reach; v += pitch)
    for (let u = -reach; u <= reach; u += pitch) {
      const x = cx + u * c - v * s,
        y = cy + u * s + v * c;
      if (x < x0 - pitch || x > x0 + w + pitch || y < y0 - pitch || y > y0 + h + pitch) continue;
      const d = clamp(dark(x, y));
      if (d < 0.06) continue;
      const rad = pitch * 0.7 * Math.sqrt(d);
      g.moveTo(x + rad, y);
      g.arc(x, y, rad, 0, tau);
    }
  g.fill();
  g.restore();
}
// A man or a woman seen against the light, standing: (x, y) the feet,
// s the height. `hat`, `coat` (how far the hem flares), `woman`.
export function figure(g, x, y, s, colour, { hat = true, woman = false, lean = 0, arm = 0 } = {}) {
  g.save();
  g.translate(x, y);
  g.transform(1, 0, lean, 1, 0, 0);
  g.fillStyle = css(colour);
  const head = s * 0.065;
  // Legs
  if (woman) {
    poly(g, [[-s * 0.05, 0], [-s * 0.03, -s * 0.3], [s * 0.03, -s * 0.3], [s * 0.05, 0], [s * 0.035, 0], [0, -s * 0.22], [-s * 0.035, 0]]);
    poly(g, [[-s * 0.16, -s * 0.28], [-s * 0.08, -s * 0.78], [s * 0.08, -s * 0.78], [s * 0.15, -s * 0.28]]);
  } else {
    poly(g, [[-s * 0.09, 0], [-s * 0.07, -s * 0.45], [s * 0.07, -s * 0.45], [s * 0.09, 0], [s * 0.03, 0], [0, -s * 0.36], [-s * 0.03, 0]]);
    poly(g, [[-s * 0.14, -s * 0.36], [-s * 0.13, -s * 0.8], [s * 0.13, -s * 0.8], [s * 0.15, -s * 0.36]]);
  }
  // Shoulders, neck, head
  poly(g, [[-s * 0.15, -s * 0.74], [-s * 0.1, -s * 0.82], [s * 0.1, -s * 0.82], [s * 0.15, -s * 0.74]]);
  g.fillRect(-s * 0.025, -s * 0.86, s * 0.05, s * 0.06);
  g.beginPath();
  g.ellipse(0, -s * 0.9, head * 0.8, head, 0, 0, tau);
  g.fill();
  if (arm) poly(g, [[s * 0.12, -s * 0.78], [s * 0.12 + arm * s * 0.25, -s * 0.62], [s * 0.1 + arm * s * 0.25, -s * 0.58], [s * 0.1, -s * 0.7]]);
  if (hat && !woman) {
    g.fillRect(-s * 0.09, -s * 0.945, s * 0.18, s * 0.018);
    poly(g, [[-s * 0.055, -s * 0.945], [-s * 0.045, -s * 1.0], [s * 0.045, -s * 1.0], [s * 0.055, -s * 0.945]]);
  }
  if (woman) {
    g.beginPath();
    g.ellipse(-head * 0.2, -s * 0.9, head * 1.1, head * 1.1, 0, PI * 0.9, PI * 2.2);
    g.fill();
  }
  g.restore();
}
// A city's edge at night: towers with lit windows. Returns nothing.
export function skyline(g, x0, x1, base, tall, r, colour, light, { lit = 0.3, wide = [0.03, 0.09] } = {}) {
  let x = x0;
  const w = x1 - x0;
  while (x < x1) {
    const bw = w * r.range(wide[0], wide[1]),
      bh = tall * r.range(0.25, 1) * (r.chance(0.12) ? 1.5 : 1);
    rect(g, x, base - bh, bw, bh, colour);
    if (r.chance(0.3)) {
      rect(g, x + bw * 0.25, base - bh - bh * 0.12, bw * 0.5, bh * 0.12, colour);
      if (r.chance(0.5)) rect(g, x + bw * 0.47, base - bh * 1.12 - bh * 0.15, bw * 0.06, bh * 0.15, colour);
    }
    if (light) {
      const cw = bw / 6,
        ch = cw * 1.3;
      for (let yy = base - bh + ch; yy < base - ch; yy += ch * 2)
        for (let xx = x + cw * 0.7; xx < x + bw - cw; xx += cw * 1.6) if (r() < lit) rect(g, xx, yy, cw * 0.8, ch, light);
    }
    x += bw * r.range(0.85, 1.05);
  }
}
export { mix, tone, rgb, css };
