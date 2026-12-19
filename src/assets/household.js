// The books, crockery and other objects found both in the flats and below.
import { add, ball, box, group, line, pi, pole, ring } from '../render.js';
import { eased } from '../edges.js';
import { loft, pipe } from './profiles.js';
import { editions, plate } from '../printshop.js';

const half = pi / 2, gold = 0xd6a761;
const titles = ['Emma','Kim','O Pioneers!','The Waves','My Ántonia','Dracula','Little Dorrit','Walden','Moby Dick','The Trial','Persuasion','The Odyssey','Winesburg','North & South','Dubliners','The Seagull'];
function imprint(c, i) {
  c.fillStyle = ['#253830','#401f21','#132737','#40231b'][i % 4];
  c.fillRect(0,0,240,240);
  c.fillStyle = '#efd297';
  for (const y of [6,15,222,231]) c.fillRect(0,y,240,3);
  c.translate(120,120);
  c.rotate(half);
  c.font = 'bold 54px Georgia';
  c.textAlign = 'center';
  c.fillText(titles[i],0,17,188);
}
// Local +z is the spine. Turning a volume on its side keeps its covers
// flush against those above and below, while leaving the page edges inset.
export function volume(x,y,z,w,h,d,c) {
  editions('readingRoom',imprint,96,titles.length);
  const i = Math.abs(Math.round((x+y+z+h)*1421+c)) % titles.length;
  box(x,y,z-.002,w-.005,h-.008,d-.012,i%3 ? 0xeadcb9 : 0xd7c29a);
  for (const s of [-1,1]) box(x+s*(w/2-.0015),y,z,.003,h,d,c);
  box(x,y,z+d/2-.004,w-.005,h,.008,c);
  plate('readingRoom',i,x,y+h*.06,z+d/2+.0005,w*.83,h*.69);
  box(x,y-h*.381,z+d/2,w*.76,.003,.001,gold);
}
export function folio(x,y,z,w,h,d,c,a) {
  group(x,y,z,a,()=>volume(0,0,0,h,w,d,c),1,0,half);
}
export function pencilStub(x,y,z,a,c,l=.18) {
  group(x,y+.0042,z,a,()=>{
    add(loft('hb',[[0,.004],[1,.004]],6),-.5*l,0,0,1,l-.017,1,c,'white',0,0,-half);
    add(loft('cedar',[[0,.004],[.013,.001]],6),l/2-.017,0,0,1,1,1,0xeec48b,'white',0,0,-half);
    add(loft('graphite',[[0,.001],[.004,0]],8),l/2-.004,0,0,1,1,1,0x262323,'white',0,0,-half);
    line(-l/2,0,0,-l/2+.012,0,0,.00435,gold);
    line(-l/2-.005,0,0,-l/2,0,0,.004,0xe18886);
    for(const t of [.002,.009]) ring(-l/2+t,0,0,.0043,.0004,0x986038,0,half);
  });
}
export function saucer(x,y,z,r,h,c,flip=0) {
  const form = loft('servicePlate',[[.22,0],[.22,.44],[0,.46],[0,.51],[.24,.53],[.29,.65],[.76,.98],[.88,1],[1,.98],[.98,.89],[.56,.62],[.5,0]],36);
  add(form,x,y,z,r,h,r,c,'white',flip,0,0,'porcelain');
}
export function mug(x,y,z,r,h,c,fill) {
  const form = loft('stonewareMug',[[.04,0],[.04,.61],[0,.65],[0,.73],[.12,.86],[.33,.95],[.87,.98],[.99,1],[1,.969],[.992,.91],[.33,.86],[.14,.74],[.1,0]]);
  add(form,x,y,z,r,h,r,c,'white',0,0,0,'porcelain');
  const handle = pipe('stonewareEar',[[.86,.72,0],[1.36,.77,0],[1.55,.6,0],[1.42,.4,0],[.87,.26,0]],.112,13);
  add(handle,x,y+h*.11,z,r,h*.8,r,c,'white',0,0,0,'porcelain');
  if(fill) add('round',x,y+h*.86,z,r*1.814,.001,r*1.814,fill,'white',0,0,0,'dew');
}
// Return the inside of the lip to make an open pourer when uncorked.
export function bottle(x,y,z,r,h,c,cap,mode='bottleglass') {
  const bottle=loft('cellarGlass',[[.03,0],[0,.79],[.02,.98],[.06,1],[.598,1],[.647,.982],[.684,.907],[.727,.725],
    [.76,.483],[.788,.36],[.82,.337],[.955,.33],[.957,.377],[.996,.37],[1,.271],[.89,.26],[.89,0]],20);
  add(bottle,x,y,z,r,h,r,c,'white',0,0,0,mode);
  if(cap) add('round',x,y+h*.982,z,r*.82,h*.07,r*.82,cap,'white',0,0,0,'metal');
}
export function shade(x,y,z,r,h,c,pendant=false,mode) {
  const shade = loft('biasShade',[[0,1],[1,.52],[1,.495],[0,.975],[0,1]],40);
  add(shade,x,y,z,r,h,r,c,'white',0,0,0,mode);
  for (const f of [0,1]) ring(x,y+h*f,z,r*(.99-.48*f),.0034,gold,half);
  for (let i=0;i<3;i++) {
    const a=i*2*pi/3;
    line(x,y+h*.86,z,x+r*.52*Math.cos(a),y+h,z+r*.52*Math.sin(a),.0024,gold);
  }
  pole(x,y+h*(pendant?.79:.62),z,.018,h*(pendant?.53:.56),gold);
}
export function flowerPot(x,y,z,r,h,c) {
  const form=loft('taperedPot',[[0,0],[0,.65],[.78,.9],[.79,.99],[.98,1],[1,.95],[.99,.866],[.8,.85],[.7,.8],[.69,0]]);
  add(form,x,y,z,r,h,r,c);
  add('round',x,y+.86*h,z,r*1.71,.01,r*1.71,0x443127);
}
export function shoe(c,sole=0x2e2220) {
  add(loft('loaferSole',[[0,0],[0,.044,.124],[.005,.049,.13],[.017,.049,.13],[.019,0]]),0,0,0,1,1,1,sole);
  add(loft('loafer',[[.017,.047,.128],[.028,.048,.128],[.044,.046,.123],[.052,.044,.109,-.01],[.061,.044,.094,-.024],[.074,.039,.07,-.048],[.076,.034,.066,-.048],[.061,.035,.07,-.047],[.021,.036,.071,-.045],[.021,0,0,-.045]]),0,0,0,1,1,1,c);
  add('round',0,.023,-.045,.07,.002,.14,0xaa7142);
  add(loft('vampEdge',[[.068,.042,.082,-.037],[.075,.04,.072,-.047],[.077,.039,.069,-.048],[.077,.034,.066,-.048],[.069,.033,.065,-.048]]),0,0,0,1,1,1,sole);
  for(let j=-2;j<=2;j++) {
    const z=.023-.0018*j*j;
    line(.009*j-.003,.075,z,.009*j+.003,.075,z,.0009,0xf1c289);
  }
}
export function garment(c,h) {
  const wool=loft('rainCoat',[[-1,.178,.058],[-.74,.165,.058],[-.46,.136,.052],[-.21,.154,.056],[-.154,.166,.049],[-.117,.153,.04],[-.075,.055,.041],[-.052,.052,.04],[-.052,.045,.032],[-.13,.04,.03],[-.14,0]]);
  const sleeve=loft('coatSleeve',[[-.77,.041,.04,0,.189],[-.49,.04,.047,.004,.177],[-.21,.049,.05,0,.153],[-.15,.044,.039,0,.149],[-.105,0,0,0,.116]],16);
  add(wool,0,0,0,1,h,1,c);
  for(const s of [-1,1]){
    add(sleeve,0,0,0,1,h,1,c,'white',0,s<0?pi:0);
    line(0,-h*.065,0,s*.144,-h*.14,0,.009,0x90552f);
    line(.05*s,-h*.075,.031,0,-h*.24,.056,.008,c);
    line(.058*s,-h*.58,.049,.116*s,-h*.52,.032,.005,c);
  }
  line(0,-h*.242,.055,0,-h,.058,.0025,c);
  for(let i=0;i<5;i++) ball(.013,-h*(.257+i*.121),.057,.015,.015,.006,0x30271e);
  add(pipe('suitHanger',[[0,-.09,0],[0,-.025,0],[.02,0,0],[0,.02,0],[-.02,0,0],[-.016,-.011,0]],.003),0,0,0,1,1,1,gold);
}
export function chessman(x,y,z,c,kind,s=1) {
  group(x,y,z,0,()=>{
    add(loft('turnedPawn',[[0,0],[0,.02],[.006,.021],[.01,.018],[.013,.018],[.018,.013],[.03,.008],[.04,.007],[.042,.012],[.046,.012],[.047,0]],16),0,0,0,1,kind?1.4:1,1,c);
    const y=kind?.066:.047;
    if (kind===1) {
      box(0,y+.013,0,.007,.03,.007,c);
      box(0,y+.016,0,.022,.007,.007,c);
    } else if (kind===2) {
      pole(0,y,0,.015,.01,c);
      for(let k=0;k<4;k++)box(.011*Math.sin(k*half),y+.007,.011*Math.cos(k*half),.008,.008,.008,c);
    } else ball(0,y+.01,0,.026,.027,.026,c);
  },s);
}

export function brushesInPot(x,y,z,r,n,c) {
  add(loft('brushHolder',[[0,0],[0,.9],[.02,1],[.142,1],[.143,.91],[.008,.91],[.008,0]]),x,y,z,r,1,r,c);
  for(let i=0;i<n;i++) group(x,y+.01,z,i*2.4,()=>{
    const h=.216+.04*Math.cos(i);
    pole(0,h/2,0,.004,h,i%2?0x9a3d23:0x463424);
    pole(0,h,0,.005,.036,0xc6bb9d);
    add(loft('sableBrush',[[.015,.004],[.023,.0055],[.038,.004],[.048,0,0,.003]],10),0,h,0,1,1,1,0x714328);
  },1,r*5.26);
}

export function toothbrush(x,y,z,X,Y,c) {
  line(x,y,z,X,Y,z,.004,c);
  eased(X,Y+.011,z,.011,.029,.005,c);
  for(let i=0;i<6;i++)for(let j=-1;j<=1;j++)
    line(X+j*.003,Y+i*.004,z+.002,X+j*.003,Y+i*.004,z+.012-.001*Math.sin(i),.0013,i>3?0x75bcbc:0xf7edd6,'twig');
}

// Counter-wound cords follow the gathered neck after crossing on the belly.
export function produceNet(x,y,z,w,h,d) {
  for(const s of [-1,1]){
    for(let j=0;j<12;j++){
      const a=j*pi/6;
      const points=[[0,0,0],[.65*s,.025,.28],[.82*s,.22,.58],[.35*s,.49,1],[-.28*s,.74,.84],[-.496*s,.94,.53],[0,1.11,0]]
        .map(([u,v,t])=>[u*Math.cos(a)+t*Math.sin(a),v,t*Math.cos(a)-u*Math.sin(a)]);
      const strand=pipe('grocerNet'+s+'-'+j,points,.009,14,4);
      add(strand,x,y,z,w,h,d,0xedc077);
    }
  }
  ring(x,y+h*1.09,z,.006,.0019,0x953c23,pi/2);
}
