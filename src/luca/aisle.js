import { saucer } from '../assets/household.js';
import * as T from 'three';
import { eased } from '../edges.js';
import { loft, pipe, spring } from '../assets/profiles.js';
import { perforated } from '../assets/perforated.js';
import { tableRadio } from '../assets/table-radio.js';
// The working side of Luca's: the aisle between the left wall and the
// marble, where Gio works. A soda fountain with four taps at the front of
// it, the wall phone and Mara's book of who owes under it, a radio on the
// bottle shelf, the flour against the wall, the floor mixer by the oven,
// shelves under the counter, the ticket rail over the make line.
// Shop frame: x across the room (the left wall at -4.94), z out to the
// street (0 at the door), floor at 0.
import { add, animateParts, ball, box, capture, group, line, pi, plane, pole, ring, solid, tintPart, wall } from '../render.js';
import { mover, slide } from '../works.js';
import { touch } from '../touch.js';
import { tag, slip, canLabel } from './sheet.js';
import { tickets } from './words.js';
import { variation } from '../street-trees.js';
import { dunes } from './small.js';

const steel = 0xb7b9b4,
  dull = 0x8f918c,
  enamel = 0xe8e1d0,
  porcelain = 0xffedcf,
  bakelite = 0x5a2e1c;
const metal = (x, y, z, w, h, d, c = steel, ry = 0, rx = 0, rz = 0) => box(x, y, z, w, h, d, c, 'white', ry, rx, rz, 'metal');
const round = (x, y, z, r, h, c, mode = 'lit', map = 'white') => add('round', x, y, z, 2 * r, h, 2 * r, c, map, 0, 0, 0, mode);

// After a while a tap shuts itself: the hand lets go of the lever.
function letGo(item, after) {
  clearTimeout(item.timer);
  item.timer = setTimeout(() => {
    item.state.goal = 0;
    item.motion.asleep = false;
    item.done?.();
  }, after);
}

function fountain() {
  // A steel cabinet against the left wall, the ice bin in it, the tower
  // of four taps on top facing the aisle, a drip tray, the cups.
  const X = -4.66,
    Z = -1.1;
  wall(X, 0.45, Z, 0.54, 0.9, 0.62, steel, 'white');
  metal(X + 0.272, 0.45, Z, 0.006, 0.82, 0.58, dull);
  for (const s of [-1, 1]) metal(X + 0.276, 0.62, Z + s * 0.14, 0.01, 0.02, 0.12, 0x6b6d69);
  metal(X, 0.905, Z, 0.56, 0.02, 0.64);
  // The tower.
  metal(X - 0.12, 1.06, Z, 0.16, 0.3, 0.5, 0xcfd1cc);
  metal(X - 0.03, 1.2, Z, 0.04, 0.05, 0.52, 0x9a1f17);
  metal(X + 0.12, 0.93, Z, 0.22, 0.03, 0.52, 0x5d5f5b);
  for (let k = 0; k < 13; k++) metal(X + 0.12, 0.947, Z - 0.24 + k * 0.04, 0.2, 0.004, 0.012, 0x2e302d);
  const colours = [0x3a1a0c, 0xd06a12, 0x9c7a2a, 0xd8e2e6];
  for (let k = 0; k < 4; k++) {
    const z = Z - 0.18 + k * 0.12;
    line(X-.04,1.13,z,X+.05,1.13,z,.015,steel,'round','white','metal');
    round(X+.05,1.124,z,.02,.033,steel,'metal');
    round(X+.05,1.103,z,.013,.014,0x27231f);
    ring(X+.05,1.098,z,.013,.002,steel,pi/2);
    metal(X-.01,1.18,z,.04,.038,.099,[0xd7b88e,0xffb34a,0xf2da78,0xbbd9df][k]);
    tag('lcTap' + k, X + 0.012, 1.18, z, 0.085, pi / 2);
    // The lever and the stream it lets go.
    const item = mover(
      X + 0.02,
      1.13,
      z,
      (m, s) => m.makeRotationZ(-0.35 * s),
      {
        title: [['Pour a cola', 'Pour an orange', 'Pour a ginger ale', 'Pour a seltzer'][k], 'Let go of the lever'],
        sound: 'none',
        kind: 'tap',
        time: 0.15,
        reach: 1.5,
        hit: [X + 0.05, 1.1, z, 0.08, 0.1, 0.05],
        then: (on, audio) => {
          audio.luca?.('fizz', on, [15.35 + -z, 1.0, 2 + X]);
          if (on) letGo(item, 2600);
        },
      },
      () => {
        line(X + 0.02, 1.13, z+.014, X + 0.08, 1.06, z+.024, 0.006, 0x1d1d1b, 'pole', 'white', 'metal');
        ball(X + 0.085, 1.055, z+.024, 0.018, 0.018, 0.018, 0x1d1d1b, 'white', 'metal');
      },
    );
    item.done = () => null;
    animateParts(
      X+.05, 1.1, z,
      (m) => m.makeScale(1, item.state.s > 0.6 ? 1 : .001, 1),
      () => pole(X + 0.05, 1.02, z, 0.0035, 0.16, colours[k], 'white', 'bottleglass'),
      6,
    );
  }
  // Paper cups in a sleeve, a lid stack, the scoop on its hook.
  for (let k = 0; k < 2; k++) {
    metal(X-.05,.913,Z+.4+k*.1,.2,.025,.1);
    pole(X - 0.04, 1.05 + 0.002 * k, Z + 0.4 + k * 0.1, 0.04, 0.27, 0xf4f0e6);
    add('cap', X - 0.04, 1.2, Z + 0.4 + k * 0.1, 0.085, 0.03, 0.085, 0xb7281c, 'white', pi);
  }
}

function phone() {
  // A beige wall set forward of the menu, receiver on its hook; under it
  // a shelf with Mara's book open at October, a pencil, the card of
  // numbers taped to the plaster.
  const X = -4.93,
    Z = -0.43,
    Y = 1.5;
  group(X, Y, Z, pi / 2, () => {
    eased(0,0,.04,.12,.22,.08,0xd9cdb4,0,0,0,'lit','white',.2);
    eased(-.058,.036,.073,.055,.013,.039,0xa09078);
    eased(-.078,.046,.092,.012,.023,.012,0xa09078);
    ring(0, 0.03, 0.082, 0.035, 0.006, 0xbcae94, 0, 0);
    add('round',0,.03,.083,.063,.007,.063,0xf4ece0,'white',pi/2);
    add('round',0,.03,.088,.028,.003,.028,0xbcae94,'white',pi/2);
    for (let k = 0; k < 10; k++) {
      const a = 0.5 + k * 0.5;
      ball(0.022 * Math.cos(a), 0.03 + 0.022 * Math.sin(a), 0.087, 0.008, 0.008, 0.004, 0x2e2a26);
    }
    const lead = pipe('coilLead',[[0,-.1,.04],[0,-.23,.04],[-.016,-.274,.05],[-.055,-.25,.084]],.0025);
    add(lead,0,0,0,1,1,1,0xc4b9a1);
  });
  let lifted = false;
  const handset = mover(
    X,
    Y,
    Z,
    (m, s) => m.makeTranslation(0.26 * s, -0.24 * s, 0.05 * s),
    {
      title: ['Lift the receiver', 'Hang up'],
      sound: 'none',
      kind: 'phone',
      time: 0.3,
      reach: 1.6,
      hit: [X + 0.1, Y, Z + 0.075, 0.08, 0.26, 0.08],
      then: (on, audio, notify) => {
        lifted = on;
        audio.luca?.('phone', on);
        audio.luca?.('tone', on, [15.35 - Z, Y, 2 + X]);
        if (on)
          setTimeout(() => {
            if (!lifted) return;
            audio.luca?.('tone', false, [15.35 - Z, Y, 2 + X]);
            audio.luca?.('crossed', true, [15.35 - Z, Y, 2 + X]);
            notify('“…two large, one plain, and the knots… no, Fifty-one, the second floor, he’s on nights, leave it with the—” The line clicks and the tone comes back.', 6200);
            setTimeout(() => lifted && audio.luca?.('tone', true, [15.35 - Z, Y, 2 + X]), 3200);
          }, 2400);
      },
    },
    () =>
      group(X, Y, Z, pi / 2, () => {
        const grip = loft('receiver',[
          [-.126,0],[-.118,.022,.017,.001],[-.091,.032,.031],[-.068,.029,.022,.009],
          [-.062,.02,.017,.014],[0,.016,.014,.023],[.062,.02,.017,.014],
          [.07,.028,.021,.009],[.093,.031,.029],[.117,.022,.019],[.126,0],
        ]);
        add(grip,-.075,0,.098,1,1,1,0xd9cdb4);
        const pinholes = [[0,0,.003],...Array.from({length:9},(_,j)=>[.016*Math.sin(j*2*pi/9),.016*Math.cos(j*2*pi/9),.0023])];
        for (const y of [-.094,.094]) {
          add('round',-.075,y,.085,.067,.023,.067,0xd2c5aa,'white',pi/2);
          ring(-.075,y,.074,.032,.003,0xbcae94);
          add('round',-.075,y,.073,.053,.001,.053,0x422f23,'white',pi/2);
          add(perforated('handsetPlate',.06,0,.003,pinholes),-.075,y,.073,1,1,1,0xd9cdb4,'white',-pi/2);
        }
      }),
  );
  // The end of the lead stays fixed, the coil stretches with the receiver.
  const vertical=new T.Vector3(0,1,0), axis=new T.Vector3(), rotation=new T.Quaternion();
  animateParts(X+.084,Y-.25,Z+.055,m=>{
    const t=handset.state.s, f=t*t*(3-2*t);
    axis.set(.014+.26*f,.13-.24*f,.02+.05*f);
    const length=axis.length();
    m.makeRotationFromQuaternion(rotation.setFromUnitVectors(vertical,axis.normalize())).scale(axis.set(1,length,1));
  },()=>add(spring('handsetFlex',17,.007,.0019,1),X+.084,Y-.25,Z+.055,1,1,1,0xc4b9a1),4);
  // The shelf, the book, the pencil, the card.
  group(X, 1.12, Z, pi / 2, () => {
    box(0, 0, 0.11, 0.34, 0.02, 0.22, 0x8a5a33, 'wood');
    for (const s of [-1, 1]) box(s * 0.15, -0.06, 0.03, 0.02, 0.1, 0.06, 0x6a4123, 'wood');
    box(0, 0.016, 0.12, 0.32, 0.012, 0.2, 0x1b1a19);
    slip('lcLedgerL', -0.077, 0.024, 0.12, 0.15, 0xf3ead2, 0, -pi / 2);
    slip('lcLedgerR', 0.077, 0.024, 0.12, 0.15, 0xf3ead2, 0, -pi / 2);
    line(0.02, 0.03, 0.06, 0.15, 0.032, 0.14, 0.004, 0xd9a521, 'pole');
  });
  slip('lcPhone', X + 0.004, 1.42, Z - 0.17, 0.1, 0xf6efdc, pi / 2, 0, 0.04);
}

function radio() {
  // A brown table set on the bottle shelf, its dial lit when it plays.
  const X = -4.7,
    Z = -1.62,
    Y = 1.056;
  const dial = tableRadio(X, Y, Z);
  let station = 0;
  const at = [15.35 - Z, Y + 0.1, 2 + X];
  const show = () => dial.forEach((p) => tintPart(p, station ? 4.2 : 1));
  touch(
    X + 0.08,
    Y + 0.09,
    Z,
    0.14,
    1.5,
    () => ['Turn the radio on', 'Turn the dial', 'Turn the radio off'][station],
    (audio) => {
      station = (station + 1) % 3;
      audio.luca?.('radio');
      audio.fixture?.('talk', station === 1, at);
      audio.fixture?.('radio', station === 2, at, 0.97);
      show();
    },
  ).arm = true;
}

function flour() {
  // Two sacks from the mill, one opened and rolled down with the scoop in.
  const r = variation(4711);
  for (const [z, y, h, lean] of [
    [-2.75, 0.17, 0.34, 0.02],
    [-2.78, 0.48, 0.28, -0.03],
    [-3.36, 0.2, 0.4, 0.04],
  ]) {
    group(-4.68,y,z,pi/2+lean,()=>{
      eased(0,0,0,.55,h,.42,0xeee4cf,0,0,0,'lit','white',.175);
      tag('lcSack',0,0,.211,h*.585);
      // Indented side folds continue up to the doubled selvage.
      for(const s of [-1,1]) {
        eased(s*.262,0,0,.029,h*.77,.025,0xcfc2a5,0,.06);
        for(const e of [-1,1]) {
          add('ball',s*.242,h*.18*e,.15,.029,h*.35,.093,0xe3d8bf,'white',e*.49,0,s*e*.41);
        }
      }
      if(h<.4) {
        eased(0,h*.478,.045,.47,.024,.18,0xe9ddc2,0,-.06);
        line(-.23,h*.5,.13,.23,h*.5,.13,.005,0xbcae92);
      }
    });
  }
  const fold = loft('flourRoll',[[.32,.2,.264],[.388,.196,.26],[.395,.202,.268],[.417,.2,.265],[.425,.182,.242],[.39,.179,.24]]);
  add(fold,-4.68,0,-3.36,1,1,1,0xe2d6bc,'white',0,.04);
  ball(-4.68, 0.43, -3.36, 0.3, 0.12, 0.4, 0xfbf6ea);
  line(-4.64, 0.47, -3.3, -4.55, 0.62, -3.22, 0.012, steel, 'pole', 'white', 'metal');
  ball(-4.66, 0.47, -3.33, 0.09, 0.05, 0.11, steel, 'white', 'metal');
  // Spilt flour on the floor at the foot of the sacks.
  for (let k = 0; k < 40; k++) ball(-4.4 + r(-0.05, 0.25), 0.002, -3.1 + r(-0.5, 0.4), r(0.01, 0.05), 0.003, r(0.01, 0.05), 0xf6efe0, 'white', 'petal');
}

function mixer() {
  // A floor mixer by the oven, the dough for tomorrow turning in it.
  const X = -4.6,
    Z = -4.38;
  const cast=0x6c7c72, base=0x455a52;
  solid(X,.25,Z,.42,.5,.42);
  eased(X,.05,Z,.42,.1,.42,base);
  eased(X-.1,.63,Z,.192,1.09,.241,cast);
  eased(X-.01,1.25,Z,.49,.232,.261,cast,0,0,0,'lit','white',.34);
  round(X+.158,1.155,Z,.081,.09,base,'metal');
  round(X+.158,1.1,Z,.054,.036,steel,'metal');
  for(const s of [-1,1]){
    const f=Z+s*.17;
    eased(X+.044,.72,f,.38,.041,.036,base);
    eased(X-.09,.72,Z+s*.123,.14,.083,.104,cast);
    eased(X+.16,.742,Z+s*.157,.095,.022,.063,steel,0,0,0,'metal');
    round(X+.16,.76,f,.009,.023,dull,'metal');
    for (let j=0;j<6;j++) metal(X-.15+j*.025,1.268,Z+s*.131,.009,.058,.003,0x2b3632);
    for (const a of [-1,1]) round(X+.148*a,.015,Z+.15*s,.032,.03,0x332d28);
  }
  const bowl=loft('hobartBowl',[[.546,0],[.546,.062],[.556,.097],[.59,.134],[.635,.153],[.722,.161],
    [.87,.163],[.874,.17],[.88,.171],[.883,.165],[.88,.157],[.7,.155],[.619,.143],[.575,.107],[.557,.046],[.557,0]],36);
  add(bowl,X+.16,0,Z,1,1,1,steel,'white',0,0,0,'metal');
  ball(X+.16,.661,Z,.285,.192,.29,0xefe1bc);
  let running = false;
  animateParts(
    X + 0.16,
    0.95,
    Z,
    (m, t) => {
      m.makeRotationY(running ? (performance.now() / 1000) * 5 : 0.4);
    },
    () => {
      const hook=pipe('spiralHook',[[0,1.093,0],[0,.96,0],[.03,.91,.012],[.072,.864,.037],[.082,.819,-.032],
        [.031,.747,-.083],[-.072,.683,-.038],[-.076,.664,.054]],.0115,33);
      add(hook,X+.16,0,Z,1,1,1,steel,'white',0,0,0,'metal');
      round(X+.16,1.027,Z,.023,.065,dull,'metal');
      ball(X+.196,.722,Z-.034,.201,.114,.19,0xf2e4c4);
    },
    6,
  );
  const at = [15.35 - Z, 0.9, 2 + X];
  touch(X - 0.04, 1.2, Z + 0.14, 0.1, 1.5, () => (running ? 'Stop the mixer' : 'Run the mixer'), (audio) => {
    running = !running;
    audio.luca?.('radio');
    audio.luca?.('mixer', running, at);
  }).arm = true;
  box(X - 0.04, 1.2, Z + 0.135, 0.05, 0.03, 0.01, 0x9a1f17);
}

function underCounter() {
  // The working face of the counter is open shelving, in the counter's
  // own frame (makeLine in luca.js): x along it, the working side at -z.
  group(-2.735, 0, -2.753, pi / 2, () => {
    const z = -0.31;
    for (const y of [0.07, 0.48]) box(0, y, z, 4.2, 0.025, 0.42, 0x8a8c88, 'white', 0, 0, 0, 'metal');
    // Sheet pans in a stack, dough boxes, tins, a wheel of pecorino.
    for(let k=0;k<9;k++){
      const y=.086+k*.021;
      metal(-1.6,y,z,.46,.005,.33);
      for(const s of [-1,1]){
        metal(-1.6,y+.011,z+s*.164,.462,.021,.004,dull);
        metal(-1.6+s*.229,y+.011,z,.004,.021,.325,dull);
      }
    }
    for(let k=0;k<4;k++){
      const y=.12+k*.08;
      eased(-.95,y,z,.6,.075,.38,0xf1efe8);
      eased(-.95,y+.035,z,.613,.01,.394,0xd8d4c8);
      eased(-.95,y+.014,z-.19,.1,.021,.011,0xb7b3a9);
      eased(-.95,y+.009,z-.197,.095,.008,.012,porcelain);
    }
    for (let k = 0; k < 7; k++) {
      const x = -0.35 + (k % 4) * 0.19,
        y = 0.083 + Math.floor(k / 4) * 0.2;
      const zz=z+.03*(k%2);
      round(x,y+.1,zz,.084,.195,steel,'metal');
      round(x,y+.1,zz,.085,.141,k%3 ? 0xe8c880 : 0xc07845);
      for(const h of [.004,.195]) ring(x,y+h,zz,.084,.004,dull,pi/2);
      canLabel('lcTin',x,y+.1,zz,.086,pi);
    }
    pole(0.65, 0.17, z, 0.15, 0.17, 0xe6c98a);
    ring(0.65, 0.17, z, 0.15, 0.02, 0x2b1a12, pi / 2, 0);
    // A box of paper plates, a gallon of peppers, a bucket of olive oil.
    box(1.15, 0.2, z, 0.34, 0.24, 0.3, 0xb98a55);
    pole(1.6, 0.2, z, 0.1, 0.26, 0xd3e0b8, 'white', 'bottleglass');
    for (let k = 0; k < 12; k++) ball(1.6 + 0.05 * Math.sin(k * 2), 0.11 + k * 0.017, z + 0.05 * Math.cos(k * 2), 0.04, 0.05, 0.04, 0xb2301a);
    round(1.6,.337,z,.103,.019,0x8d351e,'metal');
    eased(1.95,.24,z,.25,.32,.18,0x5e6e2b,0,0,0,'metal');
    for(const y of [.087,.396]) eased(1.95,y,z,.255,.009,.185,steel,0,0,0,'metal');
    round(2.023,.411,z,.027,.023,0x993d29);
    tag('lcOil', 1.95, 0.25, z - 0.093, 0.2, pi);
    // Upper shelf: stacked paper plates, folded aprons, the bench brush.
    const flutes=[[0,0],[0,.085]];
    for (let j=0;j<12;j++) flutes.push([j*.01+.01,.12],[j*.01+.01,.11]);
    flutes.push([.116,.08],[.116,0]);
    for (let k=0;k<3;k++) add(loft('pizzeriaPlates',flutes),-1.5+k*.3,.493,z,1,1,1,0xf7f3ea);
    for (let j=0;j<3;j++) eased(-.6,.506+j*.028,z,.38,.03,.3,0xece6d8,j*.018);
    box(0.2, 0.52, z, 0.35, 0.05, 0.08, 0xc58b4a, 'wood');
    for (let k = 0; k < 16; k++) box(0.05 + k * 0.02, 0.5, z + 0.03, 0.01, 0.035, 0.03, 0x3d2a1a);
  });
}

function makeLine() {
  // On the marble, in the counter's frame: the ticket rail over the
  // working edge, the cutter, the scraper, the semolina, basil in water,
  // grated cheese, the oil tin with its spout.
  group(-2.735, 0, -2.753, pi / 2, () => {
    const top = 1.1965,
      edge = -0.47;
    for (const x of [0.25, 1.45]) pole(x, top + 0.17, edge, 0.008, 0.34, steel, 'white', 'metal');
    metal(0.85, top + 0.34, edge, 1.24, 0.02, 0.025);
    tickets.forEach((_, i) => {
      const x = 0.36 + i * 0.22 + 0.02 * Math.sin(i * 3);
      slip('lcTicket' + i, x, top + 0.27, edge - 0.016, 0.075, 0xf4ecd6, pi, 0.06 * Math.sin(i), 0.05 * Math.cos(i * 2));
    });
    // The cutter wheel and the dough scraper by the floured patch.
    group(1.15, top + 0.004, -0.12, 0.7, () => {
      ring(0, 0.05, 0, 0.05, 0.003, 0xd6d6d0, 0, 0, 'metal');
      round(0, 0.05, 0, 0.048, 0.002, 0xc7c8c3, 'metal');
      line(0, 0.05, 0, 0.17, 0.012, 0, 0.011, 0x1d1b19);
    });
    metal(0.3, top + 0.004, -0.33, 0.12, 0.004, 0.1, steel, 0.4);
    box(0.3, top + 0.02, -0.38, 0.12, 0.03, 0.02, 0x2a1d14, 'white', 0.4);
    // Semolina in a deli quart with a scoop; basil standing in water.
    pole(1.42, top + 0.06, -0.3, 0.06, 0.12, 0xe9eef0, 'white', 'bottleglass');
    pole(1.42, top + 0.045, -0.3, 0.056, 0.085, 0xe7c76b);
    pole(-1.1, top + 0.08, -0.3, 0.06, 0.16, 0xe9eef0, 'white', 'bottleglass');
    for(let k=0;k<8;k++) group(-1.1,top,-.3,k*2.4,()=>{
      const x=.04+k%3*.013, h=.218+.037*(k%4);
      line(0,.025,0,x,h,0,.0019,0x597628,'twig');
      for(let j=0;j<3;j++){
        const t=.75+.121*j, c=[0x446d26,0x638735,0x86a740][j];
        group(x*t,h*t,0,k+j*1.55,()=>{
          for(const s of [-1,1]) {
            add('ball',s*.023,.01,0,.059-j*.007,.008,.032,c,'white',0,0,s*.42,'leaf');
            line(0,0,0,s*.041,.019,0,.0006,0x8db44d,'twig');
          }
        });
      }
    });
    // Grated pecorino in a steel tub, the grater, the heel of the cheese.
    dunes();
    pole(-1.45, top + 0.04, -0.33, 0.08, 0.08, steel, 'white', 'metal');
    pole(-1.45, top + 0.07, -0.33, 0.075, 0.02, 0xf2e8c8);
    box(-1.62, top + 0.04, -0.4, 0.1, 0.08, 0.07, 0xe9c97e);
  });
}

// The dough on the flour patch can be pressed out.
function dough() {
  group(-2.735, 0, -2.753, pi / 2, () => {
    mover(
      0.538,
      1.197,
      0.096,
      (m, s) => m.makeScale(1 + 0.32 * s, 1 - 0.45 * s, 1 + 0.32 * s),
      {
        title: ['Press the dough out', 'Gather the dough up'],
        sound: 'none',
        kind: 'dough',
        time: 0.5,
        reach: 1.4,
        hit: [0.538, 1.215, 0.096, 0.32, 0.05, 0.32],
        then: (on, audio) => audio.luca?.('dough', on),
      },
      () => {
        const dough=loft('risenDough',[[0,0],[0,.122,.123],[.004,.147,.139,0,-.003],[.013,.151,.144,.004,-.004],
          [.026,.149,.143,.002,-.005],[.035,.136,.123,-.004,-.002],[.031,.121,.104,.003,.006],
          [.026,.079,.082,.013,.018],[.029,.028,.033,-.014,.023],[.029,0]],36);
        add(dough,.538,1.197,.096,1,1,1,0xf6e2b8);
        for(let j=0;j<16;j++) {
          const a=j*2.4, r=j%3===0?.076:.128;
          ball(.538+r*Math.sin(a),1.197+(j%3===0?.025:.032),.096+r*.941*Math.cos(a),.012+.004*(j%4),.006+.003*(j%3),.022,0xf6e2b8);
        }
      },
    );
  });
}

export function aisle() {
  fountain();
  phone();
  radio();
  flour();
  mixer();
  underCounter();
  makeLine();
  dough();
}
