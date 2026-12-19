import { hinged, lifted, posed } from './kit.js';

// A standpipe's cap, pulled off its thread and let hang on its chain:
// behind it, the bronze inlet's thread and the cap's gasket.
export function standpipeCap(build) {
  return posed(
    0,
    0,
    0.19,
    { title: ['Pull the cap off', 'Put the cap back'], reach: 2.6, time: 0.7, sound: 'chain', kind: 'street-pose' },
    (m, t) => {
      const out = Math.min(1, t * 3),
        drop = Math.max(0, t * 1.5 - 0.5);
      m.makeRotationX(1.2 * drop);
      m.setPosition(0, -0.17 * drop, 0.06 * out + 0.04 * drop);
    },
    build,
  );
}
// A handbill pasted round a lamp post's foot, held now only by its two top
// tapes: lifted, it shows the older bills' scraps and paste under it. In
// the frame of the bill's own group (municipal.js bulletin), which faces
// the bill along +z.
export function handbill(build) {
  hinged(0, 0.111, 0.174, -1.2, { axis: 'x', title: ['Lift the bill', 'Let the bill fall back'], reach: 2.8, time: 0.6, sound: 'paper', kind: 'street-hinge' }, build);
}
// A bunch of the market's flowers lifted out of its pail and held, the
// water running off the stems; in the pail's own frame (shops.js).
export function liftBunch(build) {
  lifted(0, 0.8, 0, { title: ['Lift out a bunch', 'Put the bunch back'], up: 0.32, turn: 0.22, lean: 0.3, toward: [0.22, 0, 0.02], reach: 2.2, time: 0.7, sound: 'stems', kind: 'street-lift' }, build);
}
