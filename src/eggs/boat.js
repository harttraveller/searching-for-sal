import { cutout, vessel } from '../assets/miniatures.js';
// In the gutter outside 46, against the bars of grate 03 where the weeping
// hydrant's water goes down: a little brass boat, a pressed-tin toy hull
// with a brass funnel, nine centimetres long, washed down Hudson Street in
// the gutter and held at the grate. Pushed back up the gutter it rides the
// water down again, turning, and knocks against the bars where it was.
// World frame, from street().
import { animateParts, add, box, line, pole, pi } from '../render.js';
import { touch } from '../touch.js';
import { egg, play } from './kit.js';

// survey.js: grate 03 at (2.146, 6.15), 0.5 m across the gutter and
// 0.72 m along it; the water comes down from the north (−z).
const X = 2.03,
  Z = 5.74,
  road = -0.12;
export function brassBoat() {
  let since = -99;
  const now = () => performance.now() / 1000;
  const boat = animateParts(
    X,
    road,
    Z,
    (m) => {
      const t = now() - since;
      // Pushed 55 cm up the gutter in under a second, then carried back
      // down over four, half a turn and back on the way.
      let dz, turn;
      if (t < 0.8) {
        const e = t / 0.8;
        dz = -0.55 * (1 - (1 - e) * (1 - e));
        turn = 0.5 * e;
      } else if (t < 5) {
        const e = (t - 0.8) / 4.2;
        dz = -0.55 * (1 - e * e * (3 - 2 * e));
        turn = 0.5 + 2.6 * Math.sin(pi * e) * 0.5 - 0.5 * e;
      } else {
        dz = 0;
        turn = 0.06 * Math.sin(now() * 1.3);
      }
      m.makeRotationY(turn).setPosition(0.04 * Math.sin(t * 1.7) * (t < 5 ? 1 : 0), 0.003 * Math.sin(now() * 2.1), dz);
    },
    () => {
      const brass = 0xb58d45,
        tin = 0x8a2f24;
      // Hull: a red tin body with a brass rubbing strake, bow north.
      const keel=cutout('hudsonTug',[
        [0,-.054],[.01,-.041],[.015,-.03],[.017,-.017],[.017,.03],
        [.015,.037],[.01,.039],[-.01,.039],[-.015,.037],[-.017,.03],
        [-.017,-.017],[-.015,-.03],[-.01,-.041]],1);
      for (const [y,h,r,c] of [[.002,.006,.9,tin],[.008,.012,1,tin],[.02,.003,1.035,brass],[.023,.001,.91,0x6f5034]])
        add(keel,X,road+y,Z,r,h,r,c,'white',0,0,0,'alloy');
      pole(X,road+.027,Z-.032,.002,.007,brass);
      pole(X,road+.031,Z-.032,.003,.002,brass);
      // Cabin and funnel.
      box(X, road + 0.03, Z + 0.012, 0.024, 0.014, 0.03, 0xd8cfb8, 'white', 0, 0, 0, 'lit');
      box(X,road+.037,Z+.012,.027,.002,.033,tin);
      vessel(X,road+.038,Z+.002,.0065,.022,brass,'tin','alloy');
      pole(X,road+.05,Z+.002,.0069,.003,tin);
      for(const s of [-1,1]) {
        for(let i=0;i<3;i++){
          const v=Z+.003+.009*i;
          line(X+.012*s,road+.031,v,X+.0126*s,road+.031,v,.0033,brass);
          line(X+.0126*s,road+.031,v,X+.0128*s,road+.031,v,.0025,0x293234);
        }
        box(X+.005*s,road+.031,Z-.0031,.007,.006,.0005,0x293234);
      }
    },
    12,
  );
  touch(X, road + 0.02, Z, 0.07, 2.4, 'Push the little boat up the gutter', () => {
    if (now() - since < 5.2) return;
    since = now();
    boat.asleep = false;
    play('boat', 0);
    setTimeout(() => play('boat', 1), 4900);
    egg('brass-boat', 'Downstream', 'Pushed the little boat up the gutter outside 46 and watched the water bring it back to the grate.');
  });
}
