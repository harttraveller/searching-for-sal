import { box, pole, group, solid, line } from '../render.js';
import { iron } from '../props.js';
import { paperOnWall as sign } from '../printshop.js';
import { eased } from '../edges.js';
import { microphone } from '../owl/stage.js';
const { sin, cos } = Math;
const silver = 0xbdc0bd;
const black = 0x1d1a21;

export function mic() {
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
    eased(0, 1.57, 0, 0.117, 0.222, 0.091, silver, 0, 0, 0, 'alloy', 'white', 0.343);
    for (let j = -5; j <= 5; j++) box(0, 1.57 + j * 0.016, 0.046, 0.089, 0.009, 0.003, black);
    box(0, 1.558, 0.049, 0.014, 0.134, 0.005, silver);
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
