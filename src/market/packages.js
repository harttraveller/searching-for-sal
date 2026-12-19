// Hudson Market's cold case. All dimensions are in the shelf frame.
import * as T from 'three';
import { add, box, plane, pole, shapes } from '../render.js';
import { label } from '../props.js';
import { loft } from '../assets/profiles.js';
import { eased } from '../edges.js';

const L = 'label';
const stamps = {
  quart: ['ROSE HILL|WHOLE MILK', '#f3ebd7', '#1e5079'],
  beer: ['PIER 5|LAGER', '#f5dfab', '#7c2820'],
  seltzer: ['HUDSON|SELTZER', '#175a71', '#fff4cb'],
  cup: ['MEADOW|YOGURT', '#fff9df', '#8d3038'],
  butter: ['C R E A M E R Y|BUTTER', '#f4da69', '#962324'],
  carton: ['ROSE HILL|CREAM', '#983127', '#ffedd0'],
  eggs: ['RIVER FARM    •    12 LARGE EGGS', '#f6e9cd', '#48552f'],
  peas: ['GARDEN|PEAS', '#edf4c8', '#236030'],
};
export function stamp(kind) {
  const [text, bg, ink] = stamps[kind];
  return label('cold-' + kind, text, bg, ink, 'Georgia', kind === 'eggs' ? 6 : 1.85);
}

function wrap(kind, x, y, z, r, h) {
  shapes.coldWrap ??= new T.CylinderGeometry(1, 1, 1, 20, 1, true, -1.34, 2.68);
  add('coldWrap', x, y, z, r + 0.0007, h, r + 0.0007, 0xffffff, stamp(kind), 0, 0, 0, L);
}
export function bottle(kind, x, y, z, r, h, color, cap) {
  // A pushed-up base, long sloping shoulder, narrow neck and rolled lip.
  const shell = loft(
    'coldBottle',
    [
      [0, 0],
      [0, 0.88],
      [0.019, 1],
      [0.571, 1],
      [0.624, 0.95],
      [0.696, 0.67],
      [0.754, 0.5],
      [0.822, 0.45],
      [0.909, 0.45],
      [0.922, 0.54],
      [0.975, 0.54],
      [0.975, 0],
    ],
    20,
  );
  add(shell, x, y, z, r, h, r, color, 'white', 0, 0, 0, L);
  wrap(kind, x, y + h * 0.301, z, r, h * 0.28);
  pole(x, y + h * 0.977, z, r * 0.586, h * 0.046, cap, 'white', L);
  pole(x, y + h * 0.956, z, r * 0.605, h * 0.012, cap, 'white', L);
}

export function carton(x, y, z, k) {
  const cream = 0xf4ecd6,
    red = k % 3 ? 0x983127 : 0x366948;
  box(x, y + 0.082, z, 0.095, 0.164, 0.095, cream);
  for (const s of [-1, 1]) {
    box(x, y + 0.184, z + s * 0.024, 0.095, 0.004, 0.064, red, 'white', 0, s * 0.7);
    if (!shapes.cartonGable) {
      const end = new T.Shape();
      end.moveTo(-0.047, 0);
      end.lineTo(0.047, 0);
      end.lineTo(0, 0.039);
      end.closePath();
      shapes.cartonGable = new T.ShapeGeometry(end);
    }
    add('cartonGable', x + s * 0.047, y + 0.164, z, 1, 1, 1, cream, 'white', 0, (s * Math.PI) / 2);
    box(x, y + 0.023, z + s * 0.0476, 0.095, 0.01, 0.001, red);
  }
  box(x, y + 0.211, z, 0.095, 0.016, 0.004, cream);
  plane(x, y + 0.099, z + 0.048, 0.095, 0.062, 0xffffff, stamp('carton'), 0, 0, 0, L);
}
export function eggs(x, y, z) {
  const pulp = 0xbbaa86;
  for (let j = 0; j < 6; j++)
    for (const s of [-1, 1])
      add('cap', x - 0.125 + j * 0.05, y + 0.019, z + s * 0.028, 0.049, 0.038, 0.053, pulp, 'white', Math.PI);
  eased(x, y + 0.051, z, 0.295, 0.036, 0.116, pulp);
  box(x, y + 0.036, z, 0.302, 0.005, 0.124, 0x958469);
  for (const s of [-1, 1]) box(x + s * 0.07, y + 0.04, z + 0.062, 0.025, 0.022, 0.005, pulp);
  plane(x, y + 0.0695, z, 0.257, 0.048, 0xffffff, stamp('eggs'), 0, -Math.PI / 2, 0, L);
}
export function butter(x, y, z) {
  eased(x, y + 0.03, z, 0.127, 0.06, 0.07, 0xf0d581);
  for (const s of [-1, 1]) {
    const fold = loft(
      'butterFold',
      [
        [0, 0.038, 0.002],
        [0.025, 0, 0],
      ],
      4,
    );
    add(fold, x + s * 0.064, y + 0.004, z, 1, 1, 1, 0xe4b847, 'white', 0, Math.PI / 2);
    add(fold, x + s * 0.064, y + 0.056, z, 1, 1, 1, 0xf9df98, 'white', Math.PI, Math.PI / 2);
  }
  plane(x, y + 0.03, z + 0.0353, 0.106, 0.047, 0xffffff, stamp('butter'), 0, 0, 0, L);
}
export function cup(x, y, z, k) {
  const tint = [0xbb4360, 0x578644, 0xda9438][k % 3];
  pole(x, y + 0.045, z, 0.04, 0.09, 0xf3ebda);
  wrap('cup', x, y + 0.049, z, 0.04, 0.054);
  pole(x, y + 0.086, z, 0.044, 0.007, tint);
  pole(x, y + 0.091, z, 0.042, 0.004, 0xf1e6db);
  pole(x, y + 0.094, z, 0.038, 0.002, tint);
}
