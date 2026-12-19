import { add, box, canvas, group, line, pi, plane, ring } from '../render.js';
import { cutout } from './miniatures.js';
import { loft, pipe } from './profiles.js';

export function clothesClip() {
  // The jaw profile has a recess for the cord, a second for the arbor.
  const jaw = cutout('splitJaw', [
    [-.042,.001],[-.031,.001],[-.029,.005],[-.026,.0055],[-.024,.001],
    [-.009,.001],[-.007,.004],[-.004,.006],[.001,.007],[.006,.005],[.009,.002],
    [.041,.011],[.042,.016],[.015,.015],[.014,.013],[.011,.013],[.01,.015],
    [-.029,.011],[-.042,.009],
  ],.015);
  for (const s of [-1,1]) {
    add(jaw,.0075*s,0,0,1,1,1,s>0?0xd99c5b:0xe0b175,'white',0,s>0?0:pi,pi/2);
  }
  for (const side of [-1,1]) for(const sign of [-1,1]) {
    for(let j=0;j<3;j++) {
      const z=sign*(.006+j*.0015);
      line(.00751*side,-.038,z,.00751*side,.011+j*.003,z+.003,.00018,0xbc844d,'twig');
    }
  }
  const wire = [[-.002,.0125,.014],[-.0088,.0125,.014],[-.009,.009,.011]];
  for (let i=0;i<=55;i++) {
    const a = i*pi/5;
    wire.push([-.008+.016*i/55,.006*Math.cos(a),.006*Math.sin(a)]);
  }
  wire.push([.009,-.004,-.007],[.009,.0125,-.014],[.002,.0125,-.014]);
  add(pipe('clipCoil',wire,.00088,80,6),0,0,0,1,1,1,0x736d64,'white',0,0,0,'metal');
}

export function leadPencil(c) {
  add(loft('hexPencil',[[0,0],[0,.005],[.125,.005],[.125,0]],6),0,0,0,1,1,1,c);
  add(loft('cutCedar',[[.124,.005],[.131,.0034],[.138,.0011]],8),0,0,0,1,1,1,0xf3c587);
  add(loft('leadTip',[[.137,.0012],[.141,.0003],[.141,0]],8),0,0,0,1,1,1,0x29262a);
  for(const y of [.002,.004,.011,.013]) ring(0,y,0,.005,.00055,0xd7ba78,pi/2);
  line(0,.001,0,0,.014,0,.005,0xb5996a);
  line(0,-.006,0,0,.001,0,.0049,0xc67461);
}

// Recessed loudspeaker, perforated metal mesh and a back-painted radio dial.
export function radioFace(c) {
  canvas('hudsonMesh',384,384,(ctx,w,h)=>{
    ctx.fillStyle='#31241b';
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<180;i++){
      ctx.beginPath();
      ctx.arc(192,192,i,0,2*pi);
      ctx.strokeStyle=i<60?'#161617':i%6?'#332f2b':'#756352';
      ctx.stroke();
    }
    for(let j=0;j<40;j++) for(let i=0;i<40;i++) {
      ctx.beginPath();
      ctx.arc(i*10+5*(j%2),j*10,4.1,0,2*pi);
      ctx.strokeStyle='#dcbd86';
      ctx.lineWidth=1.8;
      ctx.stroke();
    }
  },false,115200);
  canvas('clearDial',560,182,(ctx,w,h)=>{
    ctx.fillStyle='#302720';
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ffdea0';
    ctx.textAlign='center';
    ctx.font='bold 25px Georgia';
    for(let i=0;i<=50;i++) {
      const x=36+i*9.8;
      ctx.fillRect(x,60,2,i%5?12:22);
      ctx.fillRect(x,92,2,i%5?12:22);
      if(!(i%10)){
        ctx.fillText(88+i*.4,x,44);
        ctx.fillText([55,65,80,100,130,160][i/10],x,148);
      }
    }
    ctx.fillStyle='#ff5b35';
    ctx.fillRect(277,7,5,h-14);
  });
  box(0,0,0,.272,.154,.009,c);
  plane(-.06,0,.005,.137,.135,0xffffff,'hudsonMesh',0,0,0,'sign');
  for(const x of [-.129,.009]) box(x,0,.006,.003,.138,.004,0xc8a365);
  for(const y of [-.068,.068]) box(-.06,y,.006,.138,.003,.004,0xc8a365);
  box(.071,.038,.006,.114,.049,.006,0xc99e57);
  plane(.071,.038,.01,.109,.043,0xffffff,'clearDial',0,0,0,'sign');
  for(const s of [-1,1]) {
    const x=.071+s*.032;
    for(const [z,r,col] of [[.004,.024,0xc8ad78],[.01,.021,0x2e2420],[.018,.021,0x44352c],[.023,.015,0xccac68]]) {
      line(x,-.029,z,x,-.029,z+.006,r,col);
    }
    box(x+.006*s,-.018,.029,.002,.008,.001,0xffffdd,'white',0,0,-.43*s);
    for(let j=-3;j<=3;j++) {
      const a=j*.54;
      box(x+.028*Math.sin(a),-.029+.028*Math.cos(a),.005,.001,.003,.001,0x644229,'white',0,0,-a);
    }
  }
}
