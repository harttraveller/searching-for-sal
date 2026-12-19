import { loft, pipe } from '../assets/profiles.js';
import * as T from 'three';
import { produceNet, brushesInPot, shoe, garment, flowerPot } from '../assets/household.js';
// What each household leaves on its landing, and the keys under the mats.
//
// Called from landingOf in landings.js, in the landing's group: x is the
// building's u, z is minus the depth behind the street wall, y is height
// above this floor. The free floor of a landing is the end bay behind the
// foot of the next flight (the yard sash in its rear wall, a poster on its
// side wall above the dado), and on the straight stairs a strip along the
// flats' wall either side of each door. Nothing here stands on a tread, a
// walking line, a doorway or a string; the hall is a 'stairs' section, so
// none of it is a fine contact for the small visitors either.
import { gazetteFront } from '../gazette.js';
import { eased } from '../edges.js';
import { editions, plate } from '../printshop.js';
import { add, shapes, textures, box, pole, ball, plane, line, ring as torus, group, pi, animateParts } from '../render.js';
import { mover, swing, worked } from '../works.js';
import { touch } from '../touch.js';
import { plans } from '../geography.js';
import { note, cell, slip } from './sheet.js';
import { write } from '../handwriting.js';
import { canvases } from '../assets/halls/landing-things/canvases.js';
import { plant } from '../assets/halls/landing-things/plant.js';
import { chessStools } from '../assets/halls/landing-things/chess-stools.js';
import { boots } from '../assets/halls/landing-things/boots.js';
import { scooter, wheel } from '../assets/halls/landing-things/scooter.js';
import { signalLantern } from '../assets/halls/landing-things/lantern.js';
import { basket } from '../assets/halls/landing-things/basket.js';
// One thickness for every ring, so they share one shape and one batch.
const ring = (x, y, z, r, t, c, rx = 0, ry = 0) => torus(x, y, z, r, r * 0.15, c, rx, ry);

const iron = 0x2c2a27,
  brass = 0xb08a46,
  paper = 0xd8d0bb;
const R = 10.905; // the rear wall's inner face, a hair proud
// A piece that answers a touch and comes back to rest: a wobble about an
// axis through (x, y, z), 'waves' half swings dying away.
function wobble(x, y, z, axis, amp, waves, title, sound, build, time = 0.9, kind = 'thing') {
  return mover(
    x,
    y,
    z,
    (m, s) => {
      const a = amp * Math.sin(s * pi * waves) * (1 - s * 0.7);
      if (axis === 'x') m.makeRotationX(a);
      else if (axis === 'z') m.makeRotationZ(a);
      else m.makeRotationY(a);
    },
    { title: [title, title], sound, time, kind, reach: 1.6 },
    build,
  );
}
// Where to stand a thing: its back to a wall, facing into the hall (+z
// local). 'side' is the end wall beyond the flights, 'rear' the yard wall,
// 'flat' the flats' wall with the doors.
function place(p, where, at, fn, turn = 0) {
  if (where === 'side') group(-p.dir * 4.845, 0, -at, (p.dir * pi) / 2 + turn, fn);
  else if (where === 'rear') group(p.dir * at, 0, -R, turn, fn);
  else group(at, 0, -8.005, pi + turn, fn);
}

// ---- The kit -------------------------------------------------------------
function newspaper(w = 0.56, d = 0.42, tint = paper, turn = 0.05) {
  if(!textures.gazette)gazetteFront(()=>{});
  plane(0,.0011,d/2,w,d,tint,'gazette',turn,-pi/2);
}
// A milk crate, open on top, the dairy's name moulded in the side.
function crate(col = 0x2e5d8a, contents) {
  const w = 0.33,
    h = 0.28,
    d = 0.33;
  box(0, 0.008, d / 2, w, 0.016, d, col);
  for (const [x, z, a, b] of [
    [0, 0.008, w, 0.016],
    [0, d - 0.008, w, 0.016],
    [-w / 2 + 0.008, d / 2, 0.016, d],
    [w / 2 - 0.008, d / 2, 0.016, d],
  ]) {
    for (const y of [0.03, 0.14, h - 0.015]) box(x, y, z, a, 0.03, b, col);
    for (const t of [-0.4, 0, 0.4]) box(x + (b > a ? 0 : t * w), h / 2, z + (b > a ? t * d : 0), a > b ? 0.018 : a, h, b > a ? 0.018 : b, col);
  }
  contents?.(w, h, d);
}
function umbrella(col, h = 0.92) {
  pole(0,h/2,0,.006,h,0x6a6a68);
  add(loft('furled',[[.058,0],[.096,.01],[.284,.019],[.536,.023],[.568,.022],[.61,.027],[.754,.041],[.761,.028],[.727,0]]),0,0,0,1,1,1,col);
  for(let i=0;i<7;i++)group(0,0,0,i*pi*2/7,()=>{
    add(pipe('ribFold',[[.007,.08,0],[.018,.31,0],[.021,.56,.004],[.026,.65,.013],[.032,.764,.026]],.004),0,0,0,1,1,1,col);
  });
  pole(0,.56,0,.027,.024,iron);
  ball(.027,.56,0,.008,.008,.008,brass);
  add(pipe('crook',[[0,-.16,0],[0,0,0],[.016,.041,0],[.051,.041,0],[.068,.019,0],[.065,-.018,0]],.011),0,h,0,1,1,1,0x3b2418);
}
function stand(col, inner) {
  add(loft('umbrellaVessel',[[0,0],[0,.111],[.02,.11],[.489,.11],[.5,.115],[.5,.099],[.025,.099],[.025,0]]),0,0,0,1,1,1,col);
  torus(0,.499,0,.108,.006,brass,pi/2);
  inner();
}
function drips(n, r = 0.16) {
  for(let k=0;k<n;k++){
    const a=k*2.41,d=r*(.37+.6*Math.sin(k*12.1));
    add('ball',Math.cos(a)*d,.001,.05+d*Math.sin(a),.033+.013*Math.cos(k),.003,.018,0x614e3a,'white',0,k*1.8,0,'bottleglass');
  }
}
// A wheel turning about local x ('z': it rolls along z) or about z ('x').
// ---- The landings --------------------------------------------------------
// The households' papers, drawn once on the hall sheet.
const papers = [
  ['n44-2', 'ruth', 'To whoever has the hand truck from the cellar: I need it Friday to take the projector back. Ruth, 2'],
  ['n44-4', 'zoe', 'Music on the mat please, not under the door. Back by 7. Zoe 4A'],
  ['n45-2', 'lou', 'Lou & Robin — the sail is dry. Come down after school. L. Byrne'],
  ['n46-3', 'jules', 'On nights this week. Please knock, don’t ring. Jules 3A'],
  ['n47-2', 'sol', 'Lucy — lock is 2 2 6. Pump in the hall closet. Dad'],
  ['n47-4', 'vera', 'Dolly — gone for the 5:30 boat, back on the 7:00. V.'],
  ['n49-2', 'june', 'Tuner: the A above middle C again, and the soft pedal squeaks. Key with Kay, 3A. J. Lee'],
  ['n50-2', 'artie', 'Mailman: parcels for 2F to the bookshop please. Kindly advise. A. North'],
  ['n50-4', 'dee', 'PRINTING. Knock, don’t open. D.'],
  ['n51-4', 'asha', 'Roof tonight if it’s clear. Bring a sweater and something to sit on. A.'],
  ['n49-4', 'mel', 'Sundays stay. The rest go Tuesday. M.'],
  ['box48', 'celeste', 'Harbor 812|Swan — bodice & skirt|tissue between|NO STEAM|C. Lewis, 48 Hudson'],
];
let papered = false;
function paperwork() {
  if (papered) return;
  papered = true;
  for (const [key, who, text] of papers) note(key, who, text, 0.78, key === 'n50-4' ? 40 : 27);
  cell('parcel47', 1.5, (c, w, h) => {
    write(c, 'OTIS BELL|47 Hudson St. 3rd fl.|New York, N.Y. 10014', w * 0.07, 37, { who: 'dolly', px: 20, width: w * 0.86, color: '#ffffff' });
    c.font = 'bold 15px Courier';
    c.fillText('PARCEL POST  ·  4 lb 6 oz  ·  STATEN IS.', w * 0.07, h - 18);
  });
}
function pinned(key, x, y, z, w = 0.15, tint = 0xf1e7cf, yaw = 0, rz = 0.03) {
  slip(key, x, y, z, w, tint, yaw, 0, rz);
  ball(x, y + (w / 0.78) * 0.48, z + 0.002, 0.008, 0.008, 0.006, 0xa8322a);
}

// Things that answer a hand.
function umbrellaStand(standCol, col, wet = true) {
  stand(standCol, () => {
    wobble(0, 0.05, 0, 'z', 0.18, 3, 'Shake the umbrella', 'cloth', () =>
      group(0.03, 0.05, 0, 0, () => umbrella(col), 1, 0, -0.08),
    );
    group(-0.03, 0.05, 0.02, 0, () => pole(0, 0.45, 0, 0.012, 0.9, 0x3b2418), 1, 0.05, 0.1);
  });
  if (wet) group(0.05, 0, 0.12, 0, () => drips(7));
}
function filmCans() {
  crate(0x8a2f24, (w, h, d) => {
    for(let k=0;k<4;k++){
      const y=.017+k*.037;
      add(loft('filmSpoolCase',[[0,0],[0,.142],[.002,.145],[.036,.145],[.036,.141],[.003,.141],[.003,0]],40),0,y,d/2,1,1,1,0x808686);
      add('round',0,y+.017,d/2,.27,.026,.27,0x363033);
      if(k<3)add('round',0,y+.033,d/2,.296,.008,.296,0x9a9da3);
    }
    swing(0, 0.17, d / 2 - 0.145, -0.9, { axis: 'x', title: ['Lift the lid', 'Put the lid back'], sound: 'metal', kind: 'lid', reach: 1.6 }, () =>
      pole(0, 0.17, d / 2, 0.148, 0.012, 0x9a9da3),
    );
    for (const s of [-1, 1]) box(s * 0.04, h + 0.002, d / 2, 0.004, 0.004, 0.34, 0xcab48a);
  });
}
function tripod(col = 0x5a3d26, head = 0x2f3d33) {
  // A surveyor's tripod leaning shut in the corner, the level on top.
  for (const [a, b] of [
    [-0.05, 0.08],
    [0.05, 0.08],
    [0, 0.18],
  ])
    line(a * 2, 0.01, b, a * 0.3, 1.46, 0.07, 0.016, col, 'box', 'wood');
  pole(0,1.49,.07,.038,.114,iron);
  box(0, 1.5, 0.07, 0.12, 0.05, 0.12, 0x3e3a33);
  swing(0, 1.53, 0.07, pi * 0.5, { title: ['Turn the level', 'Turn it back'], sound: 'metal', kind: 'thing', reach: 1.7 }, () => {
    box(0, 1.585, 0.07, 0.22, 0.07, 0.07, head);
    pole(0.13, 1.59, 0.07, 0.028, 0.1, 0x161616, 'white');
  });
}
function dogLead() {
  // The bowl by the door is dry and the lead still hangs on its nail.
  add(loft('dogDish',[[0,.089],[.006,.094],[.05,.077],[.052,.073],[.052,.068],[.014,.061],[.01,0]]),0,0,.12,1,1,1,0x8a8f94,'white',0,0,0,'metal');
  box(0, 1.42, 0.005, 0.008, 0.008, 0.03, iron);
  wobble(0, 1.42, 0.02, 'z', 0.22, 4, 'Lift the lead', 'metal', () => {
    add(pipe('leash',[[0,.88,.047],[-.055,.982,.039],[-.043,1.262,.026],[0,1.427,.025],[.035,1.328,.026],[.057,.959,.042],[0,.88,.047]],.007,30),0,0,0,1,1,1,0x6b2a1f);
    ring(0,.861,.047,.021,.003,brass);
  });
}
function oranges() {
  wobble(0, 0, 0.12, 'x', 0.12, 2, 'Feel the bag', 'cloth', () => {
    for(let j=0;j<4;j++)ball(j%2?.037:-.037,.038,j>1?.157:.083,.075,.072,.075,0xe38328);
    for(let s of [-1,1])ball(s*.036,.102,.12,.074,.071,.074,s>0?0xec9337:0xe08621);
    produceNet(0,0,.12,.09,.131,.09);
  });
}
function pumpkin() {
  // Each segment is continuous with its neighbours, with three openings
  // cut right through the front wall into a darker cavity.
  if(!shapes.lanternSquash) {
    const g=shapes.lanternSquash=new T.SphereGeometry(1,56,28);
    const p=g.attributes.position,idx=g.index.array,keep=[];
    for(let j=0;j<p.count;j++){
      const a=Math.atan2(p.getX(j),p.getZ(j)),r=1-.053*Math.cos(9*a);
      p.setXYZ(j,p.getX(j)*r,p.getY(j),p.getZ(j)*r);
    }
    for(let j=0;j<idx.length;j+=3){
      const i=idx[j],x=Math.abs(p.getX(i)),y=p.getY(i);
      const eye=y>.16&&y<.54-Math.abs(x-.35)*1.77;
      const smile=x<.61&&Math.abs(y+.42-x*x*.7)<(x<.099?.053:.134);
      if(p.getZ(i)<0||!(eye||smile))keep.push(...idx.slice(j,j+3));
    }
    g.setIndex(keep);g.computeVertexNormals();
  }
  add('lanternSquash',0,.099,0,.119,.099,.119,0xd8681b);
  add('ball',0,.097,0,.203,.171,.203,0x391a0a);
  line(0,.194,0,.013,.236,0,.012,0x76602c,'twig');
}
function chalk(p) {
  // A child's chalk along the dado: a cab, a house with two red roofs, the
  // number of the house. Thin strokes of white and two colours.
  const s = (x0, y0, x1, y1, c = 0xf4efe6) => line(x0, y0, 0.014, x1, y1, 0.014, 0.004, c, 'box');
  s(0, 0.3, 0.32, 0.3);
  s(0, 0.3, 0, 0.55);
  s(0.32, 0.3, 0.32, 0.55);
  s(0, 0.55, 0.16, 0.7, 0xc84a3a);
  s(0.16, 0.7, 0.32, 0.55, 0xc84a3a);
  s(0.36, 0.55, 0.52, 0.7, 0xc84a3a);
  s(0.52, 0.7, 0.66, 0.55, 0xc84a3a);
  s(0.36, 0.3, 0.36, 0.55);
  s(0.66, 0.3, 0.66, 0.55);
  s(0.36, 0.3, 0.66, 0.3);
  s(0.12, 0.3, 0.12, 0.42);
  s(0.2, 0.3, 0.2, 0.42);
  s(0.12, 0.42, 0.2, 0.42);
  // The cab, yellow, two wheels.
  s(0.8, 0.22, 1.1, 0.22, 0xe8c02a);
  s(0.8, 0.22, 0.8, 0.3, 0xe8c02a);
  s(1.1, 0.22, 1.1, 0.3, 0xe8c02a);
  s(0.8, 0.3, 0.88, 0.36, 0xe8c02a);
  s(0.88, 0.36, 1.02, 0.36, 0xe8c02a);
  s(1.02, 0.36, 1.1, 0.3, 0xe8c02a);
  ring(0.86, 0.2, 0.014, 0.025, 0.004, 0xf4efe6, 0);
  ring(1.04, 0.2, 0.014, 0.025, 0.004, 0xf4efe6, 0);
  // Marks for who is taller, at a child's reach.
  for (const [y, c] of [
    [0.98, 0x3a5ec8],
    [1.01, 0xc84a3a],
  ])
    s(1.3, y, 1.42, y, c);
}
function cart() {
  // A folding shopping cart: a bolt of muslin and a paper bag of
  // persimmons. It tips back on its wheels.
  mover(0, 0.1, 0.2, (m, s) => m.makeRotationX(-0.28 * Math.sin(s * pi)), { title: ['Tip the cart', 'Tip the cart'], sound: 'metal', time: 1.0, kind: 'thing', reach: 1.6 }, () => {
    for (const s of [-1, 1]) {
      line(s * 0.17, 0.1, 0.12, s * 0.17, 0.98, 0.05, 0.008, 0x9a9da3, 'pole');
      wheel(s * 0.2, 0.1, 0.16, 0.1);
    }
    line(-0.17, 0.98, 0.05, 0.17, 0.98, 0.05, 0.012, 0x1e1e1e);
    box(0,.146,.25,.34,.012,.28,iron);
    line(-.2,.1,.16,.2,.1,.16,.011,iron);
    for(const s of [-1,1]){
      line(s*.17,.1,.12,s*.17,.15,.16,.009,iron);
      for(let j=0;j<8;j++){
        const y=.15+j*.087;
        line(-.17,y,.25+s*.14,.17,y,.25+s*.14,.004,iron);
        line(s*.17,y,.11,s*.17,y,.39,.004,iron);
        line(s*.17,.15,.11+j*.04,s*.17,.76,.11+j*.04,.0034,iron);
        line(-.16+j*.046,.15,.25+s*.14,-.16+j*.046,.76,.25+s*.14,.0034,iron);
      }
    }
    pole(-.086,.637,.226,.069,.97,0xeee5ce);
    for(let j=0;j<4;j++)torus(-.086,1.122,.226,.032+j*.009,.002,0xd8cbb5,pi/2);
    eased(.066,.497,.259,.157,.69,.21,0xb59a6a);
    for(let k=0;k<4;k++)ball(k%2?.104:.026,.85,k>1?.306:.212,.068,.066,.066,0xda7029);
  });
}
function mums() {
  flowerPot(0,0,0,.103,.2,0x6e4a33);
  for (let k = 0; k < 18; k++) {
    const a = k * 2.39,
      r = 0.04 + (k % 5) * 0.025;
    const x=Math.cos(a)*r,z=Math.sin(a)*r,y=.26+(k%3)*.03;
    line(0,.163,0,x,y,z,.003,0x4e6335);
    ball(x,y,z,.025,.022,.025,0xbb6920);
    for(let j=0;j<8;j++) {
      const t=j*pi/4;
      add('ball',x+.015*Math.sin(t),y+.004,z+.015*Math.cos(t),.015,.014,.028,j%2?0xf6af33:0xe28e29,'white',-.32,t);
    }
  }
}
function brushJar() {
  newspaper(.36,.3,0xd6cdb6,.2);
  brushesInPot(0,.002,.13,.045,6,0xb6c8c2);
}
function flattened(z,c) {
  group(0,.402,z,0,()=>{
    box(0,0,0,.36,.798,.008,c);
    for(const s of [-1,1]){
      box(s*.187,0,0,.041,.796,.006,c);
      box(s*.161,0,.005,.002,.796,.001,0xc4b7a4);
      box(0,s*.331,.005,.325,.106,.002,0xd9cdb9);
      box(0,s*.278,.006,.326,.002,.001,0xab9c8b);
      box(0,s*.379,.007,.088,.03,.002,c);
    }
    box(0,0,.005,.36,.002,.002,0xc4b7a4);
  },1,-.04);
}
function cakeBoxes() {
  for(let k=0;k<4;k++)flattened(.024+k*.014,k%2?0xf1ece2:0xe9e2d4);
  line(0, 0.05, 0.08, 0, 0.8, 0.06, 0.002, 0xb02a2a);
  swing(0.21, 0, 0.09, -0.5, { title: ['Lift the top box', 'Put it back'], sound: 'paper', kind: 'thing', reach: 1.6 }, () =>
    flattened(.09,0xf6f2ea),
  );
}
function clogs(col = 0x2f5a7a) {
  newspaper(0.4, 0.34, paper, -0.1);
  for (const s of [-1, 1]) {
    group(s * 0.07, 0, 0.17, s * 0.08, () => {
      shoe(col,0x855329);
    });
  }
}
function bicycle(p) {
  // A heavy black roadster on its side stand, chained to the riser pipe.
  const y = 0.34;
  wheel(-0.55, y, 0.12, y, 0x1c1b1a, 'x');
  wheel(0.5, y, 0.12, y, 0x1c1b1a, 'x');
  const f = (a, b, c, d) => line(a, b, 0.12, c, d, 0.12, 0.014, 0x1a1a1a);
  f(-0.55, y, -0.1, y);
  f(-0.1, y, -0.22, 0.86);
  f(-0.22, 0.86, 0.4, 0.82);
  f(-0.1, y, 0.42, 0.78);
  f(-0.55, y, -0.22, 0.86);
  f(0.5, y, 0.42, 0.8);
  line(0.42, 0.8, 0.12, 0.36, 1.0, 0.12, 0.012, 0x1a1a1a);
  line(0.36, 1.0, -0.1, 0.36, 1.0, 0.34, 0.01, 0x9a9da3, 'pole');
  box(-0.22, 0.91, 0.12, 0.22, 0.05, 0.1, 0x3a2418);
  ring(-0.1, y, 0.12, 0.08, 0.008, 0x9a9da3, 0, 0);
  // The chain round the riser and the down tube; a padlock hangs off it.
  pole(-0.85, 1.4, 0.06, 0.025, 2.8, 0x8a7a6a);
  for (let k = 0; k < 9; k++) ring(-0.85 + k * 0.08, 0.5 - k * 0.01, 0.09, 0.012, 0.003, 0x7a7a78, pi / 2, 0);
  box(-0.17, 0.45, 0.12, 0.04, 0.05, 0.02, 0x8f7a3a);
  // The bell on the bar.
  ball(0.36, 1.03, 0.25, 0.05, 0.03, 0.05, 0xc0c2c4);
  touch(0.36, 1.03, 0.25, 0.07, 1.4, 'Ring the bell', (audio) => {
    audio.bicycle?.();
    worked.listen('thing', { what: 'bell' });
  });
}
function sailcloth() {
  add(loft('canvasRoll',[[0,.069],[1.1,.069],[1.1,.022],[0,.022],[0,.069]],32),0,.004,.12,1,1,1,0xe6dfcd,'white',-.063,0,-.018);
  for(let j=0;j<6;j++)torus(.02,1.102,.051,.024+j*.008,.0015,0xb9ab89,pi/2-.063);
  line(.069,.004,.12,.089,1.102,.05,.002,0xb9ab89);
  for (let k = 0; k < 3; k++) ring(0.005 + k * 0.006, 0.3 + k * 0.32, 0.1 - k * 0.022, 0.075, 0.004, 0x9a8a6a, pi / 2, 0);
}
function parcels() {
  crate(0x2a5a3a, (w, h, d) => {
    box(0, 0.07, d / 2, 0.24, 0.1, 0.22, 0x8a6a48);
  });
  wobble(0, 0.28, 0.17, 'z', 0.08, 4, 'Shake the parcel', 'thud', () => {
    box(0, 0.36, 0.17, 0.34, 0.16, 0.26, 0xa58055);
    for (const s of [-0.124, 0.124]) box(s, 0.442, 0.17, 0.006, 0.003, 0.262, 0xe6dccb);
    box(0, 0.442, 0.062, 0.342, 0.003, 0.006, 0xe6dccb);
    group(0, 0.4425, 0.18, 0, () => slip('parcel47', 0, 0, 0, 0.2, 0xefe4c8, 0, -pi / 2), 1);
  });
}
function coat() {
  line(0,1.62,0,0,1.62,.087,.008,brass);
  wobble(0, 1.62, 0.02, 'z', 0.14, 3, 'Straighten the coat', 'cloth', () => {
    group(0,1.611,.066,0,()=>garment(0x2f5a3a,.66));
  });
}
function rags() {
  // A burlap sack with its lip rolled down and the rags up out of it:
  // shirt tails and a towel end, what the house wipes its hands on.
  group(0, 0, 0.21, 0.4, () => {
    add('sack', 0, 0, 0, 0.66, 0.67, 0.69, 0xb09f7c, 'burlap');
    ball(0, 0.365, 0, 0.25, 0.07, 0.25, 0x77705f);
    const cloths = [0x8a3a3a, 0x3a5a8a, 0xd0b070, 0x2f5a3a, 0x6a4a6a];
    for (let k = 0; k < 5; k++)
      for(let t=0;t<3;t++)eased(Math.cos(k*1.3)*.062,.38+t*.014+(k%2)*.016,Math.sin(k*1.3)*.056,.115-.012*k,.017,.09+.008*k,cloths[k],k*.66,.12*k,0,'lit','white',.28);
    // Two ends hang over the lip, down the outside.
    box(0.128, 0.31, 0.02, 0.01, 0.17, 0.075, cloths[0], 'white', 0, 0, 0.1);
    box(-0.04, 0.325, 0.126, 0.066, 0.14, 0.009, cloths[2], 'white', -0.08);
  });
}
function celloCase() {
  wobble(0, 0, 0.18, 'x', 0.025, 2, 'Knock on the case', 'thud', () => {
    const outline=[[0,0],[.001,.104,.091],[.026,.173,.117],[.094,.218,.141],[.251,.236,.145],[.371,.215,.141],[.468,.162,.125],[.56,.145,.12],[.65,.18,.125],[.743,.18,.117],[.82,.138,.105],[.896,.079,.089],[.96,.065,.081],[1.29,.068,.082],[1.35,.044,.054],[1.36,0]];
    add(loft('celloShell',outline),0,0,.18,1,1,1,0x222b38);
    for(const s of [-1,1]){
      add(pipe('celloZip'+s,outline.map(([y,x])=>[x*s,y,.18]),.005,60),0,0,0,1,1,1,0x826450);
      for(const i of [3,7,11])eased(s*outline[i][1],outline[i][0],.18,.014,.03,.046,brass);
    }
    add(pipe('celloGrip',[[.164,.455,.18],[.196,.495,.18],[.204,.616,.18],[.18,.657,.18]],.012),0,0,0,1,1,1,0x49382a);
  });
}
function musicStand() {
  line(0, 0.02, 0.1, 0.02, 1.1, 0.04, 0.008, 0x1e1e1e);
  line(0.05, 0.02, 0.15, 0.02, 1.1, 0.04, 0.006, 0x1e1e1e);
  box(.02,.892,.079,.36,.012,.065,iron);
  box(0.02, 1.0, 0.045, 0.36, 0.22, 0.01, 0x222222, 'white', 0, -0.05);
}
function dressForm() {
  // On its tripod, under a dust sheet, waiting for the benefit.
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094 + 0.3;
    line(0, 0.25, 0.3, Math.cos(a) * 0.25, 0.01, 0.3 + Math.sin(a) * 0.25, 0.012, 0x3a2a1e);
  }
  pole(0, 0.55, 0.3, 0.015, 0.6, 0x9a9da3);
  mover(0, 0, 0.3, (m, s) => m.makeRotationY(s * pi * 0.75), { title: ['Turn the form', 'Turn it back'], sound: 'cloth', time: 0.9, kind: 'thing', reach: 1.6 }, () => {
    add(loft('bust',[[.777,0],[.78,.163,.11],[.84,.186,.124],[.925,.175,.109],[1.03,.124,.095],[1.084,.126,.101],[1.206,.162,.135,.015],[1.252,.163,.114,.004],[1.313,.187,.081],[1.34,.171,.064],[1.37,.058,.054],[1.42,.053,.052],[1.42,0]]),0,0,.3,1,1,1,0x4b3c33);
    add(loft('tailorTape',[[1.022,.131,.099],[1.048,.13,.101]]),0,0,.3,1,1,1,0xbfa366);
    pole(0, 1.42, 0.3, 0.035, 0.08, 0x2a2622);
    ball(0, 1.47, 0.3, 0.05, 0.03, 0.05, 0x9a7a3a);
    for(let k=0;k<9;k++)line(.13*Math.sin(k*.3),1.028,.3+.101*Math.cos(k*.3),.13*Math.sin(k*.3),1.043,.3+.101*Math.cos(k*.3),.001,iron);
  });
}
function dressBox() {
  // The swan goes down to the theatre in this: a costumier's long box, the
  // lid tied both ways with cotton tape, her ticket under the knot.
  box(0, 0.08, 0.25, 0.6, 0.16, 0.42, 0xd9d0bf);
  box(0, 0.163, 0.25, 0.616, 0.075, 0.436, 0xe9e2d6);
  box(0, 0.2012, 0.25, 0.024, 0.0015, 0.438, 0x7a1f2a);
  box(0, 0.2012, 0.25, 0.618, 0.0015, 0.024, 0x7a1f2a);
  for (const k of [-1, 1]) {
    box(k * 0.309, 0.163, 0.25, 0.0015, 0.076, 0.024, 0x7a1f2a);
    box(0, 0.163, 0.25 + k * 0.219, 0.024, 0.076, 0.0015, 0x7a1f2a);
    // The bow's two loops, and its ends lying on the lid.
    add(pipe('ribbonBow',[[0,.205,0],[.036,.234,0],[.065,.224,0],[.06,.207,0],[.022,.205,0],[0,.209,0]],.002),0,0,.25,1,1,5,0x7a1f2a,'white',0,k>0?0:pi);
    box(k * 0.05, 0.2025, 0.285, 0.016, 0.0012, 0.07, 0x7a1f2a, 'white', k * 0.5);
  }
  group(0.17, 0.2014, 0.36, 0.1, () => slip('box48', 0, 0, 0, 0.15, 0xf1e7cf, 0, -pi / 2), 1);
}
function lp(k,z) {
  editions('landingJazz',(c,i)=>{
    c.fillStyle=['#2f5c66','#882925','#372135'][i%3];
    c.fillRect(0,0,240,240);
    for(let j=0;j<8;j++){
      c.beginPath();c.arc(25+i*19,160,j*9+12,0,2*pi);
      c.strokeStyle=j%2?'#efad43':'#ce623b';c.lineWidth=4;c.stroke();
    }
    c.fillStyle='#f4e8c4';c.font='bold 31px Georgia';
    c.fillText(['MOON','CRESCENT','DOWNTOWN','THE FIVE','YESTERDAY'][i%5],12,35,215);
    c.font='17px Arial';c.fillText('THE PARK ROW TRIO',12,57);
  },128,10);
  group(0,.171,z,0,()=>{
    for(const s of [-1,1])box(0,0,s*.003,.297,.309,.0014,paper);
    box(0,0,0,.29,.294,.004,iron);
    plate('landingJazz',k,0,0,.004,.296,.307);
    box(-.148,0,0,.002,.306,.007,paper);
  },1,-.05);
}
function records() {
  crate(0x8a6a2a, (w, h, d) => {
    for(let k=0;k<9;k++)lp(k,.04+k*.028);
  });
  swing(0, 0.02, 0.29, -0.45, { axis: 'x', title: ['Flip through the records', 'Let them fall back'], sound: 'paper', kind: 'thing', reach: 1.5 }, () =>
    lp(9,.29),
  );
}
function chairFrame(c) {
  for(const s of [-1,1]){
    line(s*.193,.005,0,s*.193,.89,0,.013,iron);
    line(s*.166,.004,.01,s*.166,.657,-.009,.012,iron);
    line(s*.151,.416,0,s*.21,.416,0,.009,brass);
  }
  for(const y of [.08,.406,.875])line(-.193,y,0,.193,y,0,.012,iron);
  eased(0,.591,.006,.37,.34,.024,c);
  eased(0,.842,.006,.381,.102,.023,c);
}
function chairs(n = 4) {
  for (let k = 0; k < n - 1; k++)
    group(0, 0, 0.066 + k * 0.03, 0, () => {
      chairFrame(k%2?0x6a5a4a:0x5a4a3a);
    }, 1, -0.052);
  mover(0, 0, 0.16, (m, s) => m.makeTranslation(0, 0, 0.35 * s), { title: ['Pull out a chair', 'Put it back'], sound: 'metal', kind: 'thing', time: 0.5, reach: 1.6 }, () =>
    group(0, 0, 0.16, 0, () => {
      chairFrame(0x7a2a22);
    }, 1, -0.052),
  );
}
function boards() {
  // Picket boards, the lettering to the wall, the lath stapled on.
  for (let k = 0; k < 3; k++)
    group(0.06 * k, 0, 0.03 + k * 0.025, 0, () => {
      box(0, 0.9, 0, 0.56, 0.4, 0.008, 0xc9b48a);
      box(0, 0.5, 0.008, 0.03, 1.0, 0.016, 0xb99a6a, 'wood');
    }, 1, -0.1);
}
function papersBundle() {
  wobble(0,.24,.18,'y',.12,2,'Lift the bundle','paper',()=>{
    for(let i=0;i<18;i++){
      const y=.006+i*.012;
      box(0,y,.18,.36,.012,.28,i%2?0xefe6d6:0xd4c8bb,'white',.015*Math.sin(i));
      line(-.18,y,.043,.18,y,.043,.006,paper);
    }
    group(0,.216,.041,0,()=>newspaper(.359,.278,paper,0));
    for(const s of [-1,1]){
      line(.08*s,.218,.039,.08*s,.218,.321,.002,brass);
      for(const Z of [.039,.321])line(.08*s,0,Z,.08*s,.218,Z,.002,brass);
    }
  });
}
function smallBoots() {
  newspaper(0.36, 0.3, paper, 0.12);
  boots(0, 0.12, 0xc02a26, 0.18, 0.62, 0.2);
}
function typewriterCase() {
  box(0, 0.06, 0.2, 0.44, 0.12, 0.36, 0x3a3027);
  swing(0, 0.12, 0.02, -1.4, { axis: 'x', title: ['Open the case', 'Close the case'], sound: 'lid', kind: 'lid', reach: 1.5 }, () => {
    box(0, 0.16, 0.2, 0.44, 0.08, 0.36, 0x3f342a);
    add(pipe('travelGrip',[[-.07,.2,0],[-.064,.231,0],[0,.235,0],[.064,.231,0],[.07,.2,0]],.009),0,0,.2,1,1,1,iron);
    for(const s of [-1,1]){
      eased(s*.072,.201,.2,.032,.01,.025,brass);
      eased(s*.146,.127,.383,.04,.046,.008,brass);
      box(s*.146,.135,.389,.026,.018,.004,iron);
    }
  });
  // Inside, spools and a tin of ribbon.
  for (const s of [-1, 1]) pole(s * 0.1, 0.125, 0.2, 0.03, 0.012, 0x1e1e1e);
  pole(0, 0.125, 0.12, 0.035, 0.015, 0xa8322a);
}
function jug(x,z) {
  add(loft('ciderJug',[[0,0],[0,.047],[.014,.06],[.201,.06],[.236,.052],[.25,.036],[.26,.02],[.31,.018],[.313,.021],[.319,.021],[.319,.014],[.243,.014],[.167,0]]),x,.016,z,1,1,1,0x623c21,'white',0,0,0,'dew');
  add(pipe('jugHandle',[[.017,.293,0],[.056,.297,0],[.067,.27,0],[.049,.232,0]],.008),x,.016,z,1,1,1,0x623c21);
}
function jugs() {
  crate(0x3a3a3a, (w, h, d) => {
    for(let k=0;k<3;k++)jug(-.075+(k%2)*.15,.09+Math.floor(k/2)*.15);
  });
  wobble(0.075, 0.02, 0.24, 'x', 0.06, 2, 'Lift a jug', 'glass', () => {
    jug(.075,.24);
  });
}
function lantern() {
  newspaper(0.44, 0.34, paper, -0.2);
  boots(-0.07, 0.15, 0x2a221c, 0.24, 0.9, -0.1);
  wobble(0.18, 0, 0.15, 'z', 0.12, 3, 'Lift the lantern', 'metal', () => {
    group(0.18, 0, 0.15, 0, signalLantern);
  });
}
function lightStand() {
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094;
    line(0, 0.4, 0.25, Math.cos(a) * 0.12, 0.01, 0.25 + Math.sin(a) * 0.12, 0.008, 0x1e1e1e);
  }
  pole(0, 0.95, 0.25, 0.012, 1.1, 0x1e1e1e);
  swing(0, 1.5, 0.25, -0.6, { axis: 'x', title: ['Tilt the lamp', 'Tilt it back'], sound: 'metal', kind: 'thing', reach: 1.8 }, () => {
    add(loft('lampCan',[[0,0],[0,.067],[.044,.069],[.106,.1],[.204,.102],[.204,.092],[.125,.091],[.069,0]]),0,1.558,.155,1,1,1,iron,'white',pi/2);
    add('round',0,1.558,.33,.183,.006,.183,0x326ab6,'white',pi/2,0,0,'bottleglass');
    for(const s of [-1,1])line(0,1.48,.25,s*.104,1.558,.25,.009,brass);
  });
}
function danceShoes() {
  newspaper(0.36, 0.28, paper, 0.3);
  for (const s of [-1, 1]) {
    group(s * 0.05, 0, 0.14, s * 0.3 + 0.2, () => {
      group(0,.002,0,0,()=>shoe(0x292325),.76);
    });
  }
  pole(0.12, 0.015, 0.2, 0.025, 0.03, 0xc8a24a);
}
function lawnChairs() {
  for (let k = 0; k < 2; k++)
    group(k * 0.05, 0, 0.04 + k * 0.05, 0, () => {
      for (const s of [-1, 1]) box(s * 0.24, 0.45, 0, 0.022, 0.9, 0.022, 0xb6b9bc);
      for(const s of [-1,1]){
        line(s*.215,.01,.018,s*.215,.723,-.013,.011,iron);
        line(s*.198,.425,0,s*.258,.425,0,.008,brass);
      }
      for (let r = 0; r < 6; r++) box(0, 0.2 + r * 0.11, 0.012, 0.46, 0.06, 0.004, r % 2 ? 0x2a6a4a : 0xe8dcb4);
    }, 1, -0.14);
  wobble(0.05, 0, 0.12, 'x', 0.1, 2, 'Lift a chair', 'metal', () => box(0.05, 0.9, 0.0, 0.48, 0.02, 0.02, 0xb6b9bc));
}
function carSeat() {
  wobble(0, 0, 0.2, 'x', 0.06, 2, 'Rock the seat', 'cloth', () => {
    eased(0,.052,.218,.4,.104,.37,iron);
    eased(0,.153,.234,.39,.103,.34,0x394c68,0,0,0,'lit','white',.33);
    eased(0,.39,.096,.374,.566,.11,0x3a3a46,0,-.12,0,'lit','white',.38);
    for(const s of [-1,1]){
      eased(.178*s,.39,.154,.072,.534,.19,0x394c68,0,-.16,0,'lit','white',.35);
      eased(.168*s,.218,.272,.089,.147,.245,0x394c68,0,.07,0,'lit','white',.35);
      add(pipe('seatHarness'+s,[[s*.091,.526,.114],[s*.08,.47,.15],[s*.027,.27,.22],[0,.227,.268]],.008),0,0,0,1,1,1,iron);
    }
    eased(0,.232,.26,.057,.054,.038,0xb63a29);
  });
}
function lunchPail() {
  eased(0,.061,.12,.26,.122,.16,0x315675);
  eased(0,.148,.12,.262,.057,.161,0x476d8b);
  add(pipe('lunchGrip',[[-.057,.172,0],[-.049,.208,0],[0,.212,0],[.049,.208,0],[.057,.172,0]],.008),0,0,.12,1,1,1,iron);
  for(const s of [-1,1]){
    eased(s*.079,.121,.202,.027,.047,.008,brass);
    eased(s*.079,.114,.208,.019,.017,.01,iron);
  }
}

// ---- Who leaves what ------------------------------------------------------
// [where, at, build, turn]: 'side' at a depth, 'rear' at v (v = u × dir),
// 'flat' at u. Keyed by `id-j`.
const landings = {
  '0-1': (p) => [
    ['rear', -3.55, filmCans],
    ['flat', -1.45, () => pinned('n44-2', 0, 1.45, 0.002)],
  ],
  '0-2': (p) => [
    ['side', 10.62, tripod],
    ['flat', 2.52, () => (newspaper(), boots(0, 0.2, 0x2a2e26), box(0.08, 0.0016, 0.14, 0.3, 0.0008, 0.16, 0xcab88e, 'white', 0.3))],
  ],
  '0-3': (p) => [
    ['rear', -3.6, papersBundle],
    ['side', 10.5, () => (box(0, 0.12, 0.2, 0.44, 0.24, 0.3, 0x8a8478), box(0, 0.26, 0.2, 0.42, 0.04, 0.28, 0xece6d8), box(0.02, 0.3, 0.2, 0.42, 0.04, 0.28, 0xe6dfd0, 'white', 0.06))],
    ['flat', 2.25, dogLead],
    ['flat', -2.45, oranges],
    ['flat', -2.45, () => pinned('n44-4', 0, 1.5, 0.002, 0.15, 0xf6efe0)],
  ],
  '1-1': (p) => [
    ['side', 8.28, basket],
    ['flat', 3.55, () => pinned('n45-2', 0, 1.42, 0.002, 0.15, 0xe9e0c6, 0, -0.05)],
  ],
  '1-2': (p) => [
    ['rear', -3.3, () => scooter(0x2a7ac8, true)],
    ['rear', -2.86, () => scooter(0xc82a6a), -p.dir * 0.12],
    ['side', 10.3, pumpkin],
    ['side', 10.55, () => chalk(p)],
  ],
  '1-3': (p) => [
    ['side', 10.35, cart],
    ['rear', -4.55, mums],
  ],
  '2-1': (p) => [
    ['side', 9.85, canvases],
    ['rear', -3.25, brushJar],
  ],
  '2-2': (p) => [
    ['rear', -3.4, () => crate(0x7a2a2a, (w, h, d) => { for (let k = 0; k < 3; k++) box(0, 0.06 + k * 0.1, d / 2, 0.3, 0.09, 0.3, 0xf3efe6, 'white', 0.05 * k); })],
    ['flat', -1.65, clogs],
    ['flat', -1.65, () => pinned('n46-3', 0, 1.5, 0.002)],
    ['flat', 2.75, cakeBoxes],
  ],
  '2-3': (p) => [
    ['rear', -4.32, () => group(0, 0, 0.49, 0, () => plant(1.05))],
    ['rear', -3.2, () => (pole(0, 0.09, 0.14, 0.11, 0.18, 0xb5653f), pole(0, 0.24, 0.14, 0.1, 0.14, 0xb86a44), pole(0.22, 0.07, 0.12, 0.09, 0.14, 0xa85a38))],
    ['side', 9.25, () => group(0, 0, 0.24, 0, () => plant(0.5, 0x8a8f94, 0x4a7a3a, 'spider'))],
  ],
  '3-1': (p) => [
    ['side', 9.85, () => bicycle(p)],
    ['side', 8.4, () => pinned('n47-2', 0, 1.3, 0.002, 0.14)],
  ],
  '3-2': (p) => [
    ['rear', -2.7, parcels],
    ['side', 10.6, sailcloth],
  ],
  '3-3': (p) => [
    ['rear', -4.15, () => umbrellaStand(0x2a2a28, 0x1a1a1e)],
    ['side', 9.2, () => pinned('n47-4', 0, 1.4, 0.002, 0.14, 0xe8e2d0)],
    ['rear', -3.05, () => (ring(0, 0.03, 0.22, 0.18, 0.03, 0xb8a27a, pi / 2, 0), ring(0, 0.07, 0.22, 0.15, 0.03, 0xb8a27a, pi / 2, 0))],
  ],
  '4-1': (p) => [
    ['rear', -3.5, coat],
    ['side', 10.4, rags],
  ],
  '4-2': (p) => [
    ['side', 10.6, celloCase],
    ['side', 9.15, musicStand],
  ],
  '4-3': (p) => [
    ['rear', -3.6, dressForm],
    ['side', 8.4, dressBox],
  ],
  '5-1': (p) => [
    ['rear', -3.5, records],
    ['flat', -0.45, () => pinned('n49-2', 0, 1.45, 0.002, 0.16)],
  ],
  '5-2': (p) => [
    ['side', 10.45, chairs],
    ['flat', -1.25, boards],
  ],
  '5-3': (p) => [
    ['side', 10.5, carSeat],
    ['rear', -3.5, papersBundle],
    ['flat', -1.75, smallBoots],
    ['flat', -1.75, () => pinned('n49-4', 0, 1.4, 0.002, 0.13)],
  ],
  '6-1': (p) => [
    ['side', 8.4, typewriterCase],
    ['flat', -2.95, () => pinned('n50-2', 0, 1.42, 0.002)],
    ['rear', -3.0, () => (newspaper(0.5, 0.36), boots(0, 0.18, 0x1c1c1c, 0.22))],
  ],
  '6-2': (p) => [
    ['side', 10.3, chessStools],
    ['side', 9.3, () => box(0, 0.4, 0.04, 0.7, 0.8, 0.03, 0x2a3a2a, 'wood', 0, -0.05)],
  ],
  '6-3': (p) => [
    ['rear', -2.95, jugs],
    ['flat', -1.8, () => pinned('n50-4', 0, 1.5, 0.002, 0.17, 0xf4f0e6, 0, 0)],
  ],
  '7-1': (p) => [
    ['flat', 1.85, lantern],
    ['flat', 2.45, lunchPail],
  ],
  '7-2': (p) => [
    ['side', 10.55, lightStand],
    ['flat', 2.35, danceShoes],
  ],
  '7-3': (p) => [
    ['side', 10.0, lawnChairs],
    ['flat', -1.15, () => pinned('n51-4', 0, 1.45, 0.002)],
    ['flat', -1.15, () => umbrellaStand(0x5a3a22, 0x23324a, false)],
  ],
};

export function landingThings(id, j) {
  if (j < 1 || j > 3) return;
  const list = landings[id + '-' + j];
  if (!list) return;
  paperwork();
  const p = plans[id];
  for (const [where, at, build, turn = 0] of list(p)) place(p, where, at, build, turn);
}

// ---- Keys under the mats ---------------------------------------------------
// Eight households who keep a key under the mat, and why: Theo for his
// sister, Zoe for whoever brings the music, Mrs Park for the twins, Imani
// for Jules across the landing, Celeste for her dresser, Hal for his
// daughter's mother, Dee because she cannot open the door while printing,
// Asha for whoever comes to see the sky. Their doors are bolted.
const keyed = new Set(['0-2-1', '0-3-0', '1-3-0', '2-2-1', '4-3-0', '5-3-0', '6-3-0', '7-3-0']);
let firstKey = true;
export function doormat(id, j, number, record) {
  const map = 'woven' + ((id + j + number) % 8);
  if (!keyed.has(id + '-' + j + '-' + number)) {
    plane(0, 0.0006, -0.329, 0.937, 0.493, 0xc09c78, map, 0, -pi / 2);
    return;
  }
  const state = { up: false, taken: false };
  // The key, on a loop of string, flat on the boards under the mat.
  const key = { s: 0 };
  const show = (on) => {
    key.goal = on ? 1 : 0;
    key.motion.asleep = false;
  };
  key.motion = mover0(0.12, 0, -0.36, key, () => {
    ring(0.12, 0.0016, -0.36, 0.013, 0.003, brass, pi / 2, 0);
    box(0.12, 0.0016, -0.405, 0.006, 0.003, 0.064, brass);
    box(0.127, 0.0016, -0.43, 0.012, 0.003, 0.012, brass);
    ring(0.12, 0.001, -0.33, 0.03, 0.0015, 0xd8cdb4, pi / 2, 0);
  });
  // The mat lifts by its outer edge and folds back against the door.
  swing(0, 0.0006, -0.083, 1.15, {
    axis: 'x',
    title: ['Lift the mat', 'Put the mat down'],
    sound: 'cloth',
    kind: 'mat',
    time: 0.5,
    reach: 1.9,
    then(up) {
      state.up = up;
      if (!state.taken) show(up);
    },
  }, () => plane(0, 0.0006, -0.329, 0.937, 0.493, 0xc09c78, map, 0, -pi / 2));
  touch(0.12, 0.01, -0.39, 0.06, 1.9, 'Take the key', (audio, notify) => {
    state.taken = true;
    show(false);
    record?.unbolt?.();
    audio.hand('key');
    notify?.('The key to the door. It turns the bolt.', 2600);
    worked.listen('key', { id, j, number });
    if (firstKey) {
      firstKey = false;
      worked.listen?.('egg', { id: 'mat-key', name: 'Under the mat', line: 'Lifted a doormat on a landing and found the key the household leaves there.' });
    }
  }, () => state.up && !state.taken);
}
// A part that rises out of the boards or sinks back: the key is drawn
// under the floor until the mat is up.
function mover0(x, y, z, k, build) {
  k.goal = 0;
  return animateParts(
    x,
    y,
    z,
    (m) => {
      const t = performance.now() / 1000,
        dt = Math.min(0.05, Math.max(0, t - (k.last ?? t)));
      k.last = t;
      k.s = k.goal > k.s ? Math.min(1, k.s + dt / 0.3) : Math.max(0, k.s - dt / 0.3);
      m.makeTranslation(0, -0.02 * (1 - k.s), 0);
      return k.s === k.goal;
    },
    build,
  );
}
