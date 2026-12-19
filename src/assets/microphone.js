import * as T from 'three';
import { shapes, add, box, pole, group, solid, line } from '../render.js';
import { iron } from '../props.js';
import { paperOnWall as sign } from '../printshop.js';
import { eased } from '../edges.js';
import { microphone } from '../owl/stage.js';
const { sin, cos } = Math;
const silver = 0xbdc0bd;
const black = 0x1d1a21;

export function mic() {
  if (!shapes.owlGrille) {
    const path = new T.CatmullRomCurve3(
      [
        [-0.056, 0],
        [-0.04, 0.039],
        [0, 0.044],
        [0.04, 0.039],
        [0.056, 0],
        [0.04, -0.039],
        [0, -0.044],
        [-0.04, -0.039],
      ].map(([x, z]) => new T.Vector3(x, 0, z)),
      true,
    );
    shapes.owlGrille = new T.TubeGeometry(path, 36, 0.0037, 8, true);
  }
  group(-2.711, 0, -3.362, 0.663, () => {
    pole(0, 0.028, 0, 0.181, 0.053, black);

    pole(0, 0.411, 0, 0.019, 0.826, silver);
    pole(0, 1.127, 0, 0.012, 0.643, silver);
    pole(0, 0.838, 0, 0.03, 0.076, black);
    solid(0, 0.722, 0, 0.041, 1.444, 0.041);
    box(0, 1.423, 0, 0.172, 0.023, 0.026, silver);
    for (let s of [-1, 1]) {
      box(s * 0.078, 1.496, 0, 0.018, 0.151, 0.027, silver);
      line(s * 0.05, 1.564, 0, s * 0.09, 1.564, 0, 0.018, iron);
    }
    // A wire screen set behind an open cast cage. Each horizontal rib
    // curves around the capsule, leaving slots visible from the side too.
    eased(0, 1.57, 0, 0.089, 0.176, 0.067, black, 0, 0, 0, 'velvet', 'white', 0.42);
    for (const s of [-1, 1]) {
      for (let i = -10; i <= 10; i++)
        line(i * 0.0035, 1.504, s * 0.034, i * 0.0035, 1.635, s * 0.034, 0.0007, 0x565454);
      for (let j = -11; j <= 11; j++)
        line(-0.035, 1.57 + j * 0.006, s * 0.034, 0.035, 1.57 + j * 0.006, s * 0.034, 0.0006, 0x565454);
      eased(s * 0.054, 1.57, 0, 0.009, 0.181, 0.018, silver);
      eased(0, 1.57, 0.046 * s, 0.013, 0.177, 0.008, silver);
      eased(0, 1.57 + 0.09 * s, 0, 0.108, 0.031, 0.087, silver, 0, 0, 0, 'alloy', 'white', 0.45);
      line(s * 0.079, 1.564, 0, s * 0.094, 1.564, 0, 0.014, silver);
    }
    for (let j = -6; j <= 6; j++) add('owlGrille', 0, 1.57 + j * 0.013, 0, 1, 1, 1, silver, 'white', 0, 0, 0, 'alloy');
    sign('owlSound', 'OWL', 0, 1.533, 0.052, 0.033, 0.023, '#a02927', '#f6cb8a', 'Arial');
    for (let i = 0; i < 22; i++) {
      let a = i * 0.296,
        b = a + 0.296;
      line(
        -0.225 + 0.143 * sin(a),
        0.006,
        0.04 + 0.187 * cos(a),
        -0.225 + 0.143 * sin(b),
        0.006,
        0.04 + 0.187 * cos(b),
        0.005,
        black,
        'twig',
      );
    }
    line(-0.086, 0.009, 0.093, -0.014, 1.421, -0.033, 0.005, black);
    microphone();
  });
}
