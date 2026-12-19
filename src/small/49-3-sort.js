import { scales } from '../assets/minuscule.js';
// 49 Hudson, third floor, Kay's room: under the window desk, where she
// sorts type back into the case, one sort has fallen and lies on its side
// on the boards: a twelve-point capital R of Caslon, an inch high less a
// twelfth, the letter raised and backwards on its end, the nick on its
// belly. A silverfish has come out of the joint to the crumbs of paste
// beside it (they eat starch, which is what paste and bindings are). At
// eight millimetres the sort is a fallen monolith three times the
// visitor's height, and the letter on its end can be read in the mirror
// of the mind.
import { ball, box, group, line, pi, plane } from '../render.js';
import { cell as paper, found, tag } from './kit-49-51.js';

paper('p49sortR', 0.8, (c, w, h) => {
  c.save();
  c.translate(w, 0);
  c.scale(-1, 1);
  c.font = `bold ${Math.round(h * 0.92)}px Georgia`;
  c.textAlign = 'center';
  c.fillText('R', w / 2, h * 0.8);
  c.restore();
});
const lead = 0x6c6f72;
export const sortAt = [-1.02, -1.42];

function silverfish(x, z, yaw) {
  group(x, 0, z, yaw + pi / 2, scales);
}

export function sort() {
  const [x, z] = sortAt;
  // The body: 23.3 mm long, 4.2 mm deep (the body size), 3.4 mm the set.
  group(x, 0, z, 0.35, () => {
    // Metal, so that the smallest visitor can step up onto it and walk it.
    box(0, 0.0017, 0, 0.0233, 0.0034, 0.0042, lead, 'white', 0, 0, 0, 'metal');
    // The nick, and the groove of the feet at the far end.
    box(0.001, 0.0034, 0.0006, 0.0225, 0.00025, 0.0005, 0x3e4042, 'white', 0, 0, 0, 'alloy');
    box(-0.0105, 0.0017, 0, 0.0006, 0.0035, 0.0043, 0x4a4c4e, 'white', 0, 0, 0, 'alloy');
    // The face on the near end: the letter inked black from the last job, the counters bare metal.
    plane(0.01167, 0.0017, 0, 0.0042, 0.0034, 0x8a8d90, 'white', pi / 2, 0, 0, 'alloy');
    tag('p49sortR', 0.01175, 0.0017, 0, 0.0026, pi / 2);
    // Paste crumbs, dried and glassy.
    for (let k = 0; k < 6; k++) ball(0.004 + k * 0.0031, 0.0006, 0.0055 + (k % 3) * 0.0016, 0.0016, 0.0011, 0.0013, 0xe8dfc6, 'white', 'petal');
  });
  silverfish(x + 0.012, z + 0.012, 2.4);
  found(x, 0, z, 0.05, 0.009, 'small-49-3-sort', 'The fallen sort', 'Found a piece of Kay’s type fallen under her desk, a capital R three times your height at eight millimetres, with a silverfish at the paste beside it.');
}
