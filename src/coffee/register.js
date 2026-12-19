// Village Coffee's register, including the working drawer and float.
import { add, box } from '../render.js';
import { slide } from '../works.js';
import { brass } from '../props.js';
import { till } from '../assets/cash-register.js';
import { flatSlip } from './sheet.js';
import './words.js';

export function coffeeRegister() {
  till(0, 0, 0, 1, 0x3b3f3a, '6.75');
  return slide(
    0,
    0.04,
    0.2,
    [0, 0, 0.22],
    {
      title: ['Ring no sale', 'Shut the drawer'],
      sound: 'none',
      kind: 'till',
      time: 0.28,
      reach: 1.5,
      hit: [0, 0.045, 0.214, 0.44, 0.07, 0.02],
      then: (open, audio) => audio.books?.('till', open),
    },
    () => {
      box(0, 0.04, 0.214, 0.44, 0.068, 0.012, 0x2b2b29);
      box(0, 0.045, 0.218, 0.08, 0.012, 0.006, brass, 'white', 0, 0, 0, 'metal');
      box(0, 0.012, 0.02, 0.42, 0.008, 0.38, 0x1c1c1b);
      for (let k = 0; k < 5; k++) {
        const x = -0.168 + k * 0.084,
          n = [3, 5, 7, 1, 2][k];
        for (let j = 0; j < n; j++)
          box(x, 0.018 + j * 0.0012, -0.07, 0.07, 0.001, 0.16, 0xb5c2a6, 'white', 0.02 * (j % 2), 0, 0, 'petal');
      }
      for (let k = 0; k < 6; k++) {
        const x = -0.16 + k * 0.064;
        for (let j = 0; j < 4 + ((k * 5) % 7); j++)
          add(
            'round',
            x,
            0.017 + j * 0.0018,
            0.12,
            0.022,
            0.0017,
            0.022,
            k === 2 ? 0xb27a4a : 0xc9c7bf,
            'white',
            0.4,
            0,
            0,
            'metal',
          );
      }
      flatSlip('cfFloat', 0.08, 0.0175, -0.17, 0.11, 0xf4ecd6);
    },
  );
}
