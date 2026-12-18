// The pavement of Hudson Street, flag by flag. The flags were laid in
// different years by different contractors: most are old concrete gone
// warm and open-grained, one row in front of 44 was replaced pale and new
// last year after the gas work, the run in front of 50 is the old
// bluestone the city never got round to taking up, and one flag beside the
// pit at 44 has been cracked across and lifted by the plane tree's root.
// The colour of each flag is chosen here; the face (age, wear, joints,
// where it is dry in the low sun and where water stands) is painted by the
// shader block below, spliced into the street's 'ground' mode by asphalt.js.
import { add, box, plane } from '../render.js';
import { terrain } from '../perches.js';
import { point } from '../render.js';

const tone = (side, k, j) => {
  const h = Math.abs(Math.sin((k + 31) * 12.9898 + (j + 3 * side) * 78.233) * 43758.5453) % 1;
  if (!side && k === 4) return 0xe7e4dc; // the replaced row
  if (!side && k >= -11 && k <= -7) return 0x9ba3ad; // bluestone
  return [0xcfc6b6, 0xd6cdbd, 0xc4bcb0, 0xdad2c3, 0xbdb4a6, 0xd2cbc0][Math.floor(h * 6)];
};
// The flag the root lifted: west row, k = 6, j = 1 (x -2.15…-0.25, z
// 10.51…12.42). The crack runs along x = -1.0; the eastern piece, toward
// the pit, rises 13 mm at its far edge.
export const lifted = { x0: -1.0, x1: -0.25, z0: 10.51, z1: 12.42, rise: 0.013 };
export function flag(side, k, j, x, z, w, hue) {
  const c = tone(side, k, j) ?? hue;
  if (!side && k === 6 && j === 1) {
    const { x0, x1, rise } = lifted,
      a = rise / (x1 - x0);
    const left = x - w / 2;
    box((left + x0) / 2, -0.053, z, x0 - left - 0.002, 0.106, 1.9, c, 'stone', 0, 0, 0, 'ground');
    const half = (x1 - x0) / 2;
    add('box', (x0 + x1) / 2 + 0.001, -0.053 + half * a, z, x1 - x0 - 0.002, 0.106, 1.9, 0xc9c0b0, 'stone', 0, 0, a, 'ground');
    // Every size walks up the tilt, the smallest over the lip of the crack.
    terrain(point((x0 + x1) / 2, 0, z), point((x0 + x1) / 2 + 1, 0, z), x1 - x0 - 0.004, 1.88, (u) =>
      Math.max(0, (u + half) * a),
    );
    return;
  }
  box(x, -0.053, z, w, 0.106, 1.9, c, 'stone', 0, 0, 0, 'ground');
}
// Granite kerb stones, each cut from a different block.
export const kerbTone = (side, k) =>
  [0xb9b3ac, 0xa9a6a3, 0xc2b8ae, 0xb0aaa6, 0x9fa0a2, 0xbdb2a8][Math.abs(k * 7 + side * 3) % 6];

// The concrete contractor's stamp in a corner of the flag at the start of
// the walk (west, k = 5, j = 1), pressed into the wet concrete in 1987.
export function stamp(tag) {
  tag('stamp', -0.47, 0.0006, 10.22, 0.2, Math.PI, -Math.PI / 2, 0);
}

// The face of the flags, the cut, the crack. Runs inside '#ifdef GROUND',
// after 'rain' is first summed and before it darkens and wets the colour.
export const pavementPaint = `
 if(a.y>.8 && abs(tiling-.5)<.002 && P.y>-.03 && P.y<.03 && P.x>-4.07 && P.x<15.36 && (P.x<1.67||P.x>9.63) && P.z>-23.9 && P.z<18.15){
  float east=step(5.6,P.x);
  float base=mix(-4.06,9.65,east);
  vec2 cell=vec2(floor((P.x-base)/1.91),floor((P.z+.955)/1.91));
  vec2 q=vec2(P.x-base-.955-1.91*cell.x,P.z-1.91*cell.y);
  float h=fract(sin(dot(cell+vec2(east*17.3,0.),vec2(12.9898,78.233)))*43758.5453);
  float k2=fract(h*91.7+.31);
  bool fresh=east<.5&&cell.y==4.;
  bool blue=east<.5&&cell.y>=-11.&&cell.y<=-7.;
  float edge=.95-max(abs(q.x),abs(q.y));
  float jw=fresh?.0045:.006+.015*k2;
  if(blue){
   // Three courses of cleft stone to a flag, their joints staggered.
   float row=floor((q.y+.95)/.6334);
   float off=fract(sin(row*7.1+cell.y*3.3+cell.x*1.7)*917.3);
   float span=.52+.36*fract(sin(row*3.7+cell.y*1.3+cell.x)*311.);
   float u=mod(q.x+.95+off*.9,span),v=mod(q.y+.95,.6334);
   edge=min(edge,min(min(u,span-u),min(v,.6334-v)));
   float stone=fract(sin(floor((q.x+.95+off*.9)/span)*5.3+row*9.1+cell.y)*731.);
   float cleft=texture2D(grain,vec2(P.x*.31+P.z*.07,P.z*2.9)).r;
   col*=mix(vec3(.84,.9,1.),vec3(.96,.95,.93),stone*.6)*(.8+.42*cleft);
   jw=.005+.004*stone;
  } else {
   // Old flags have lost their skin: sand and pebble show, warm and open.
   vec3 tint=fresh?vec3(1.14,1.14,1.13):mix(vec3(.95,.92,.86),vec3(1.03,1.,.95),h);
   float worn=fresh?.15:.55+.45*k2;
   col*=tint*(1.+worn*(.22*(pore.r-.5)+.14*(g.b-.5)+.1*(pore.b-.5)));
   // The saw cut across a new flag, and the trowelled border round it.
   if(fresh){
    col*=1.-.32*(1.-smoothstep(.0015,.003,abs(q.x)))-.05*(1.-smoothstep(.05,.07,edge));
   }
  }
  float joint=1.-smoothstep(0.,jw,edge+.003*(detail+fine));
  // The crack the root opened in the flag beside the pit at 44.
  if(east<.5&&cell.y==6.&&cell.x==1.){
   float c=abs(P.x+1.-.0035*sin(P.z*23.)-.002*sin(P.z*71.));
   float twig=abs(P.x+1.25+.4*(P.z-11.2)+.01*sin(P.z*40.));
   joint=max(joint,1.-smoothstep(.002,.0055,c));
   joint=max(joint,.8*(1.-smoothstep(.0008,.0025,twig))*step(P.x,-1.)*step(10.9,P.z)*step(P.z,11.5));
  }
  // A utility cut in front of 44: a strip of asphalt with a tar seal.
  float cut=max(abs(P.x+2.38)-1.66,abs(P.z-13.98+.012*sin(P.x*6.))-.21);
  if(cut<0.){
   // Old asphalt, greyed by sun and salt, its stone showing through.
   col=irradiance*vec3(.25,.24,.225)*(.74+.34*pore.r+.22*g.g+.14*detail)+irradiance*vec3(.13,.12,.1)*smoothstep(.72,.92,pore.g);
   edge=1.;joint=0.;
  }
  float seal=1.-smoothstep(.0,.018+.008*g.r,abs(cut));
  // Dry and warm where the low sun lies; damp in the joints, in the
  // hollows of old flags and on the shaded side.
  float sunny=smoothstep(.15,.85,shade);
  float hollow=smoothstep(.56,.82,puddle.r)*(fresh?.25:1.)*(1.-.55*k2);
  rain=rain*(.6-.24*sunny)+.2*hollow+.34*max(joint,seal)*(1.-.5*sunny)+.07;
  col*=mix(vec3(1.),vec3(1.07,1.02,.93),sunny*(1.-joint));
  col*=1.-.55*joint-.6*seal;
 }`;
