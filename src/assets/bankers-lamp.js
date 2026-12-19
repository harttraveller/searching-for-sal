import { loft,pipe } from './profiles.js';
import { shapes } from '../render.js';
import { add, box, capture, group, line, pi, plane, pole, ball, tintPart } from '../render.js';
import { worked } from '../works.js';
import { brass } from '../props.js';

// Long, softly squared glass with a turned-in edge and white opal liner.
function glass(name,sections) {
  if (!shapes[name]) {
    loft(name,sections,48);
    const geo=shapes[name], p=geo.attributes.position;
    const corner=t=>Math.sign(t)*Math.pow(Math.abs(t),.39);
    for(let i=0;i<p.count;i++){
      const a=i*Math.PI/24, [,w,d]=sections[Math.floor(i/48)];
      p.setXYZ(i,corner(Math.sin(a))*w,p.getY(i),corner(Math.cos(a))*d);
    }
    geo.computeVertexNormals();
  }
  return name;
}

export function emeraldLamp() {
  const bronze=0x794615;
  const stem=loft('bankFoot',[[0,0],[0,.108],[.005,.116],[.012,.116],[.017,.11],[.021,.096],
    [.029,.092],[.04,.059],[.043,.035],[.048,.026],[.058,.025],[.06,.017],[.078,.011],
    [.187,.011],[.192,.017],[.206,.018],[.216,.012],[.227,.012],[.233,.022],[.25,.015],[.258,0]],40);
  add(stem,0,0,0,1,1,1,brass,'white',0,0,0,'metal');
  for(const [y,r] of [[.014,.116],[.053,.026],[.201,.019]]) pole(0,y,0,r,.003,bronze);
  const harp=pipe('bankHarp',[[-.148,.351,.045],[-.148,.301,.029],[-.128,.267,.015],[-.074,.254,.006],
    [0,.24,0],[.074,.254,.006],[.128,.267,.015],[.148,.301,.029],[.148,.351,.045]],.0065,40);
  add(harp,0,0,0,1,1,1,brass,'white',0,0,0,'metal');
  let shade,bulb;
  group(0,.351,.045,0,()=>{
    const cover=glass('bankGlass',[[-.041,.13,.068],[-.042,.136,.074],[-.039,.139,.076],[-.031,.139,.076],
      [.006,.136,.069],[.038,.129,.051],[.053,.116,.034],[.059,.095,.011],[.06,0,0]]);
    const liner=glass('bankLiner',[[.052,0,0],[.046,.109,.033],[.032,.121,.048],[0,.13,.065],[-.041,.131,.069]]);
    shade=capture(()=>add(cover,0,0,0,1,1,1,0x14663e,'white',0,0,0,'glow'));
    add(liner,0,0,0,1,1,1,0xfbf2df);
    bulb=capture(()=>ball(0,-.019,0,.211,.04,.041,0xffe1aa,'white','glow'));
    for (const s of [-1,1]) {
      for(const [x,r,w,c] of [[.119,.016,.045,bronze],[.137,.023,.008,brass],[.148,.012,.02,brass],[.16,.009,.006,bronze]])
        add('round',s*x,0,0,r*2,w,r*2,c,'white',0,0,pi/2,'metal');
      ball(.163*s,0,0,.009,.013,.013,brass);
    }
  },1,-.2);
  line(.112,.346,.051,.112,.2,.051,.0012,bronze);
  for(let i=0;i<23;i++) ball(.112,.204+.005*i,.051,.0039,.0039,.0039,brass);
  ball(.112,.195,.051,.01,.019,.01,brass,'white','metal');
  return {bulb,shade};
}

// The green lamp, in the desk's frame where counter.js stood it.
export function bankersLamp(x, y, z, yaw) {
  let bulb, shade, pool;
  group(x, y, z, yaw, () => {
    ({bulb,shade}=emeraldLamp());
    // Its light on the desk under the shade.
    pool = capture(() => {
      plane(0, 0.0035, 0.1, 0.62, 0.48, 0xffbf6a, 'white', 0, -pi / 2, 0, 'warmpool');
      plane(0, 0.004, 0.08, 0.36, 0.28, 0xffd08a, 'white', 0, -pi / 2, 0, 'warmpool');
    });
  });
  // The lamp is its own switch (works.js wire()): the shade's glow joins
  // the bulb's lamp, and the pool follows them out.
  worked.hear((kind, lamp) => {
    if (kind !== 'lamp' || !lamp?.glows) return;
    if (!lamp.glows.some((g) => bulb.includes(g) || shade.includes(g))) return;
    for (const p of pool) tintPart(p, lamp.on ? 1 : 0);
  });
}
