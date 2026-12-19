// In the yard of 48, among the pots: a silvered glass gazing ball on a cast
// concrete column, bought in 1962 and never broken. Look into the ball to
// see the fish painted on the back wall in its proper proportions.
// Yard frame of 48.
import { ball, pi, pole, ring, canvas, plane } from '../render.js';
import { scope } from '../peephole.js';
import { on } from '../feats.js';
import { egg } from './kit.js';

// An anamorphic fish over the garden wall. Plot in angular coordinates
// first, then project each stroke back onto the brick. The glass reverses
// the stretch, bringing the scales and porthole eye back into circles.
function flyingFish(x, y, at, span) {
  const wall = -17.865, distance = at - wall;
  canvas('flyingFish', 1280, 480, (c, w, h) => {
    c.translate(w / 2, h / 2);
    c.scale(w / 5.12, -h / 1.92);
    c.lineCap = c.lineJoin = 'round';
    const dark = '#203247', red = '#cf4b30', ivory = '#ffe6a0', blue = '#559f9a';
    function stroke(ink, width, count, path, fill = false) {
      c.beginPath();
      for (let i = 0; i <= count; i++) {
        const [u, v] = path(i / count);
        const r = Math.hypot(u,v);
        const factor = distance * Math.tan(span * r) / Math.max(r, 1e-5);
        c.lineTo(u * factor, v * factor);
      }
      if (fill) {
        c.closePath();
        c.fillStyle = ink;
        c.fill();
      } else {
        c.strokeStyle = ink;
        c.lineWidth = width;
        c.stroke();
      }
    }
    const dot = (x, y, r, ink) => stroke(ink, 0, 54, t =>
      [x + r * Math.cos(2*pi*t), y + r * Math.sin(2*pi*t)], true);
    const body = t => [-.12 + .47 * Math.cos(t*2*pi), .21 * Math.sin(t*2*pi)];
    stroke(red, 0, 64, t => {
      const a = t*2*pi;
      return [.466+.205*Math.cos(a), .164*Math.sin(a)*(1+Math.cos(a))+.03];
    }, true);
    stroke(dark, 0, 96, body, true);
    stroke(ivory, .026, 96, body);
    dot(-.393,.052,.098,ivory);
    dot(-.413,.053,.062,red);
    dot(-.428,.057,.037,dark);
    dot(-.441,.072,.012,ivory);
    for (let i=0;i<6;i++) for (let k=-1;k<=1;k++) {
      const a = -.236 + i*.088;
      stroke((i+k)%2 ? blue : ivory,.025,18,t =>
        [a + .032*Math.sin(t*pi), .107*k+.045*Math.cos(t*pi)]);
    }
    for (let j=0;j<3;j++) stroke(j===1?ivory:blue,.026,140,t =>
      [-.69+t*1.38, -.246-j*.038+.024*Math.sin(t*24+j*.84)]);
    for (const [u,v,r] of [[-.66,.08,.028],[-.723,.156,.039],[-.61,.23,.019],[.27,.24,.043]])
      dot(u,v,r,ivory);
    // Let bits of the underlying masonry show through the paint.
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = '#0005';
    for (let k=0;k<38;k++) c.fillRect(-2.56,k*.075-.96,5.12,.004);
  }, false, 480000);
  plane(x,y,wall,5.12,1.92,0xffffff,'flyingFish',0,0,0,'powder');
}

export function gazingBall(id) {
  if (id !== 4) return;
  const x = -1.5,
    z = -15.6,
    top = 0.82,
    r = 0.15;
  pole(x, 0.04, z, 0.17, 0.08, 0x9a948a, 'stone');
  pole(x, top / 2, z, 0.075, top, 0xaaa398, 'stone');
  ring(x, top - 0.01, z, 0.09, 0.02, 0x9a948a, pi / 2, 0, 'stone');
  ball(x, top + r - 0.01, z, 2 * r, 2 * r, 2 * r, 0xdfe4e8, 'white', 'metal');
  const at = z - r - 0.045, fov = 110;
  flyingFish(x, 1.03, at, fov * pi / 360);
  scope(x, top + r, z, {
    title: ['Look into the gazing ball', 'Step back'],
    kind: 'fisheye',
    at: [x, 1.03, at],
    toward: [x, 1.03, -17.86],
    fov,
    swing: 0.62,
    fill: 0.95,
    box: [0.3, 0.3, 0.3],
    reach: 1.5,
    id: 'egg-gazing-ball',
  });
  on('scope', (d) => {
    if (d?.id === 'egg-gazing-ball')
      egg('gazing-ball', 'The yard in a ball', 'Looked into the gazing ball in the yard of 48 and found a fish in the glass.');
  });
}
