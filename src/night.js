// The street after dark. A real street at night is a chain of pools: each
// lantern's pool with a soft edge reaching towards the next, each lit shop
// window throwing a warm trapezoid across the flags and on to the kerb,
// the signs adding their own colour close to, and a dim cool sky glow
// over everything so that nothing out of doors is quite black. All of it
// is gated by `night` and `streetGlow`, which are 0 at 5:05 pm, so the
// opening moment is lit exactly as before.
//
// shopOpen[i] is 1 while shop i keeps its hours (hours.js) and falls to 0
// when it closes: its window spill and its signs follow it. Shop i is the
// row of the lamp table: 44, 45, 46 ... 51 as 0 to 7.

import { switchLight } from './moment.js';

// The roofs after dark (night-things.js builds nothing for this: it is all
// light). Each stair door has a caged bulkhead lamp beside it, on the
// photocell with the lanterns: a hard warm fan out across the tar, barred
// where the cage's wires cross the bulb, with the hall's own light falling
// out of the open door beside it. The glass roof light over the top flat of
// 51 glows when the household under it has a lamp on, and puts a faint
// warm patch up on whatever stands over it. Positions are the bulkheads of
// headhouse.js (exteriorDoor) in world terms: x and z of the bulb (15.53 m
// up) and z of the door's middle; the door's plane is at x -11.94 (west) or 23.29.
const roofLamps = [
  [-11.733, 10.179, 11.153],
  [23.083, 10.697, 11.671],
  [-11.733, 4.07, 3.096],
  [23.083, 4.355, 3.381],
  [-11.733, -8.54, -7.566],
  [23.083, -9.761, -8.787],
  [-11.733, -20.084, -19.11],
  [23.083, -20.203, -19.229],
];
const f = (v) => v.toFixed(3);
export const roofNight = `
vec3 roofNightLight(vec3 P,vec3 n,float dusk){
 vec3 sum=vec3(0.);
 bool west=P.x<5.675;
 int b=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(!west);
 vec3 L;float doorZ;
 ${roofLamps.map((r, i) => `${i ? 'else ' : ''}if(b==${i}){L=vec3(${f(r[0])},15.527,${f(r[1])});doorZ=${f(r[2])};}`).join('\n ')}
 float face=west?1.:-1.;
 float wallX=west?-11.94:23.29;
 // Only the deck side of the headhouse's front wall sees either.
 float ahead=(P.x-wallX)*face;
 float on=smoothstep(.2,.55,lampPower);
 if(ahead>-.03&&on>0.){
  vec3 v=L-P;
  float l2=dot(v,v);
  if(l2<110.){
   float inv=inversesqrt(l2);
   vec3 d=v*inv;
   // The hood sends the light forward and down; little climbs the wall.
   float fan=smoothstep(-.25,.35,-d.x*face)*(.2+.8*smoothstep(-.15,.35,d.y));
   // Five wires across the cage, 7 cm in front of a bulb as wide as
   // themselves: soft bars on the tar at about one and two metres out.
   float reach=max(.02,length(v.xz));
   float r=.068*v.y/reach;
   float bars=1.;
   for(int j=-2;j<=2;j++){float t=(r-.063*float(j))/.024;bars-=.28*exp(-t*t);}
   float lambert=max(0.,dot(n,d));
   sum+=vec3(1.,.72,.42)*on*11.*fan*max(bars,.3)*(.05+.95*lambert)/(.18+l2);
  }
 }
 // The open door: the top landing's light falls out across the deck.
 if(ahead>0.&&P.y<15.9){
  float hall=texelFetch(lamps,ivec2(8,b+24),0).x;
  float u=abs(P.z-doorZ);
  float across=1.-smoothstep(.45+.5*ahead,.75+.9*ahead,u);
  vec3 q=vec3(wallX,14.5,clamp(P.z,doorZ-.5,doorZ+.5))-P;
  float lambert=.1+.9*max(0.,dot(n,normalize(q)));
  float high=1.-smoothstep(2.+.4*ahead,2.6+.9*ahead,P.y-13.55);
  sum+=vec3(1.,.74,.48)*1.2*hall*dusk*across*high*lambert/(1.+.55*ahead*ahead);
 }
 // The roof light over the top flat of 51: lit from below by its lamps.
 vec3 g=vec3(18.49,14.1,-20.115);
 vec3 w=g-P;
 if(dot(w,w)<40.){
  float room=min(1.,texelFetch(lamps,ivec2(8,31),0).y*14.);
  float l2=dot(w,w);
  float above=smoothstep(-.1,.4,-w.y);
  sum+=vec3(1.,.7,.4)*.45*room*dusk*above*(.1+.9*max(0.,dot(n,w*inversesqrt(l2))))/(.4+l2);
 }
 return sum;
}
// The skylight's own glass, lit from under.
vec3 roofGlassGlow(vec3 P){
 vec2 k=abs(P.xz-vec2(18.49,-20.115));
 if(P.y<13.6||P.y>14.4||k.x>1.25||k.y>1.12)return vec3(0.);
 float room=min(1.,texelFetch(lamps,ivec2(8,31),0).y*14.);
 return vec3(1.,.72,.42)*.55*room*(1.-smoothstep(.7,1.15,max(k.x,k.y)));
}
`;

// Shared by the main shader and the figures' shader.
export const nightCommon = `
uniform float shopOpen[8];
${roofNight}
// Shop i: the lot's centre along the street and the façade it stands in.
vec2 shopFront(int i){
 return vec2((i&1)==0?-4.:15.35,12.-10.*float(i/2));
}
// The shop whose front or ground floor holds P, or -1.
int shopAt(vec3 P){
 if(P.y>4.05||P.z>17.||P.z< -23.||(P.x> -1.6&&P.x<12.9))return -1;
 return 2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.);
}
float shopIsOpen(vec3 P){
 int s=shopAt(P);
 if(s<0)return 1.;
 float v=1.;
 for(int i=0;i<8;i++)if(i==s)v=shopOpen[i];
 return v;
}
// Each shop's window light: colour times strength.
vec3 shopTint(int i){
 return i==0?vec3(1.,.6,.3)*.9:      // Side B: amber, record-sleeve dim
  i==1?vec3(1.,.8,.56)*1.05:         // Tiny Town: bright, cooler
  i==2?vec3(1.,.84,.62)*1.35:        // Hudson Market: the brightest front
  i==3?vec3(1.,.5,.24)*1.1:          // Luca's: oven orange
  i==4?vec3(1.,.68,.38)*1.:          // Village Coffee
  i==5?vec3(.95,.36,.2)*.55:         // the Night Owl: low and red
  i==6?vec3(1.,.7,.42)*.95:          // Lenox Books
  vec3(1.,.8,.55)*.85;               // Brass & Bell
}
// After dark the lanterns reach the upper rooms through their own glass.
// Each throws the shape of a window up on to a ceiling or across to the
// back wall, with the meeting rail a bar through it, dimmer where a
// slatted blind hangs, and broken by the leaves of the plane trees at
// the kerb. The lanterns stand below every upstairs sill, so their light
// only travels upwards and no furniture stands in it: the glass and the
// leaves decide. The row is the storey's row of the lamp table,
// whose columns 23 to 27 hold the clear glass of its windows
// (illumination.js): [u, bottom, top, half width], the width negative
// where a slatted blind hangs from the head down to the top.
vec3 lanternsThroughGlass(vec3 P,vec3 n,float depth,float deck,int row){
 bool west=P.x<5.6;
 float centre=12.-10.*float((row%8)/2);
 float s=0.;
 for(int i=0;i<8;i++){
  float lz=i==0?3.15:i==1?-5.81:i==2?-14.77:i==3?-18.27:i==4?6.:i==5?-3.31:i==6?-12.62:-20.49;
  float reach=1.-smoothstep(9.,13.,abs(lz-P.z));
  if(reach<=0.)continue;
  float power=lanternPower(lz);
  if(power<.01)continue;
  vec3 L=vec3(i<4?1.11:10.26,4.05,lz);
  vec3 v=L-P;
  float facing=dot(v,n);
  if(facing<=0.)continue;
  float t=depth/abs(v.x);
  vec3 C=P+v*t;
  float y=C.y-deck;
  float u=west?centre-C.z:C.z-centre;
  // The flame is a hand wide: the edge of its light is sharp by the
  // window and a hand soft on the far wall.
  float soft=.004+.11*t/(1.03-t);
  float open=0.;
  for(int k=0;k<5;k++){
   vec4 pane=texelFetch(lamps,ivec2(23+k,row),0);
   if(pane.z<=pane.y)break;
   float wide=abs(pane.w);
   float across=1.-smoothstep(wide-soft,wide+soft,abs(u-pane.x));
   if(across<=0.)continue;
   float low=smoothstep(pane.y-soft,pane.y+soft,y);
   float above=smoothstep(pane.z-soft,pane.z+soft,y);
   float high=low*(1.-above);
   // Through the slats of a blind, a third of the light.
   if(pane.w<0.)high=max(high,above*(1.-smoothstep(2.52-soft,2.52+soft,y))*.3);
   // The meeting rail and the bar down the middle of each sash, lost
   // where the edge has gone softer than they are wide.
   float rail=1.-min(1.,.032/soft)*(1.-smoothstep(0.,.032+soft,abs(y-1.48)));
   float bar=1.-min(1.,.014/soft)*(1.-smoothstep(0.,.014+soft,abs(u-pane.x)));
   open=max(open,across*high*rail*bar);
  }
  if(open<.002)continue;
  float l2=dot(v,v);
  float inv=inversesqrt(l2);
  // A lantern is capped: most of its light goes sideways and down.
  float up=.16+.84*smoothstep(-.55,.3,v.y*inv);
  // The plane trees stand between the lanterns on both kerbs. A lantern
  // across the street shines through two rows of them; one on this side
  // through whichever crown hangs over its way to the glass.
  bool near=(i<4)==west;
  float cover=.8;
  if(near){
   vec3 M=L+(C-L)*(1.5/abs(C.x-L.x));
   cover=0.;
   for(int j=0;j<4;j++){
    float tz=west?(j==0?-.84:j==1?-11.2:j==2?-20.6:12.35):(j==0?10.2:j==1?1.9:j==2?-6.12:-17.1);
    cover=max(cover,1.-smoothstep(1.8,3.6,length(vec2(M.z-tz,(M.y-6.4)*.7))));
   }
  }
  // Leaf shadows ride on the patch and move when the wind does.
  vec2 q=vec2(C.z,C.y)*5.1+float(i)*4.1;
  float sway=sin(time*.7+float(i)*1.9);
  float leaf=sin(q.x+1.6*sin(q.y*.83+.35*sway))*sin(q.y*1.21+1.3*sin(q.x*.77-.3*sway))+.45*sin(q.x*2.3+q.y*1.9+.5*sway);
  float through=mix(1.,.08+.92*smoothstep(-.35,.45,leaf),cover);
  s+=power*reach*open*up*through*(near?1.:.4)*facing*inv/(.5+.13*l2);
 }
 return vec3(1.,.76,.5)*s;
}
// The strings of bulbs over the yards of 44, 45, 47 and 49 (the yard files'
// own runs, in world terms: ends, sag, bulbs). Each lights the leaves and
// the wall nearest it and lays a soft pool under every bulb. yardLit[b] is
// 0 while a yard's string is unplugged at its socket.
uniform float yardLit[8];
vec3 yardStrings(vec3 P,vec3 n,int b){
 vec3 sum=vec3(0.);
 for(int k=0;k<8;k++){
  int y;vec3 A,B;float sag,m;
  if(k==0){y=0;A=vec3(-15.1,3.15,10.1);B=vec3(-21.85,2.2,7.3);sag=0.32;m=12.;}
  else if(k==1){y=0;A=vec3(-16.25,2.55,7.85);B=vec3(-21.75,2.95,10.58);sag=0.42;m=10.;}
  else if(k==2){y=1;A=vec3(26.55,2.55,14.1);B=vec3(33.19,2.2,9.4);sag=0.35;m=16.;}
  else if(k==3){y=1;A=vec3(29.05,2.3,16.86);B=vec3(32.15,1.95,7.05);sag=0.42;m=18.;}
  else if(k==4){y=3;A=vec3(26.55,2.6,-0.2);B=vec3(30.3,2.4,5.);sag=0.3;m=13.;}
  else if(k==5){y=3;A=vec3(30.3,2.4,5.);B=vec3(32.35,1.95,-2.95);sag=0.4;m=16.;}
  else if(k==6){y=5;A=vec3(26.55,2.6,-5.2);B=vec3(33.19,2.25,-11.);sag=0.38;m=17.;}
  else if(k==7){y=5;A=vec3(31.95,2.1,-3.1);B=vec3(28.75,2.15,-12.95);sag=0.45;m=18.;}
  if(y!=b)continue;
  vec2 ab=B.xz-A.xz;
  float t=clamp(dot(P.xz-A.xz,ab)/dot(ab,ab),0.,1.);
  vec3 c=mix(A,B,t)-vec3(0.,sag*4.*t*(1.-t)+.07,0.);
  vec3 v=c-P;
  float l2=dot(v,v);
  // Close under the string the bulbs are separate lamps.
  float each=.5+.5*cos(6.2832*t*m);
  float bump=mix(1.,.3+1.4*each*each,exp(-l2*.35));
  float lambert=.08+.92*max(0.,dot(n,v*inversesqrt(l2+1e-4)));
  sum+=vec3(1.,.7,.4)*.24*m/length(ab)*bump*lambert/(.3+l2);
 }
 float lit=1.;
 for(int i=0;i<8;i++)if(i==b)lit=yardLit[i];
 return sum*lit;
}
// The eight down-facing street views occupy one strip of the indoor
// depth atlas. The projection packs the strip offset (pixels), focal
// length and the two depth coefficients from the same camera used to bake.
uniform vec4 streetProjection;
float lanternVisibility(vec3 v,vec3 n,int i){
 if(v.y<1.08||streetProjection.y<=0.)return 1.;
 float width=2.*lampAtlas.z;
 float tilt=length(n.xz);
 vec3 ray=v-n*(.006+tilt*3.6*v.y/(width*streetProjection.y));
 vec2 plane=vec2(-ray.x,ray.z)*streetProjection.y/ray.y;
 float edge=max(abs(plane.x),abs(plane.y));
 if(edge>.98)return 1.;
 vec2 texel=1./(lampAtlas.xy*lampAtlas.z);
 vec2 uv=(vec2(float(i)*width,streetProjection.x)+(.5+.5*plane)*width)*texel;
 float depth=streetProjection.z+streetProjection.w/max(1.08,ray.y-.009);
 vec2 a=vec2(.78,.34)*texel,b=vec2(-.34,.78)*texel;
 float light=.25*(texture(lampShade,vec3(uv+a,depth))+texture(lampShade,vec3(uv-a,depth))
                 +texture(lampShade,vec3(uv+b,depth))+texture(lampShade,vec3(uv-b,depth)));
 // Near the axis the globe wraps around the shaft, softening its
 // shadow. The darker collar is accounted for by the lamp profile.
 float wrap=1.-smoothstep(.032,.12,length(plane));
 return mix(.09+.91*light,1.,max(.52*wrap,smoothstep(.8,.98,edge)));
}
// Light reaching P (normal n) out of doors after dark.
vec3 streetNightLight(vec3 P,vec3 n,float glow,float dusk){
 vec3 sum=vec3(0.);
 float street=1.-smoothstep(.03,.56,max(-4.-P.x,P.x-15.35));
 if(glow>0.&&street>0.){
  float s=0.;
  for(int i=0;i<8;i++){
   float lz=i==0?3.15:i==1?-5.81:i==2?-14.77:i==3?-18.27:i==4?6.:i==5?-3.31:i==6?-12.62:-20.49;
   vec3 v=vec3(i<4?1.11:10.26,4.166,lz)-P;
   float l2=dot(v,v);
   if(l2>=256.)continue;
   vec3 L=v*inversesqrt(l2+.002);
   // The hood sends most light below the horizon. Keep the near
   // pavement bright and leave cooler gaps between successive lanterns.
   float down=.058+.942*smoothstep(-.04,.79,L.y);
   // The metal seat cuts out a soft cone immediately below the glass.
   down*=1.-.33*smoothstep(.91,1.,L.y);
   float e=lanternPower(lz)*down*(.026+.974*max(0.,dot(L,n)))*
     (1./(.68+.136*l2+.0016*l2*l2)+1.58/(1.+l2*l2*.018))*(1.-smoothstep(81.,256.,l2));
   if(e>.004)e*=lanternVisibility(v,n,i);
   s+=e;
  }
  sum+=vec3(1.,.735,.475)*s*glow*1.67*street;
 }
 // Shopfront spill. Project back to the sill from an effective source
 // two metres inside. The light under an open door reaches the threshold,
 // while display windows light the pavement only beyond their low walls.
 if(dusk>0.&&P.y<6.&&street>0.){
  for(int i=0;i<8;i++){
   vec2 f=shopFront(i);
   float side=(i&1)==0?1.:-1.;
   float d=side*(P.x-f.x);
   float open=shopOpen[i];
   if(d<-.05||d>11.||abs(P.z-f.y)>5.+.7*d||open<.01)continue;
   // The display goes dark when its lamps do, even during shop hours.
   float power=texelFetch(lamps,ivec2(8,i),0).y;
   open*=smoothstep(0.,.038,power);
   float door=i==1?-.3:i==2?-2.58:i==3?.3:i==4?.22:i==5?.08:i==7?-.25:0.;
   float sill=i==0?.567:i==1?.462:i==2?.788:i==3?.741:i==4?.464:i==5?.68:i==6?.542:.669;
   float left=(i==0||i==6)?-3.48:-4.5;
   float right=(i==1||i==5)?3.48:4.5;
   float u=side*(f.y-P.z);
   float across=1.-smoothstep(-.1+.14*d,.25+.66*d,max(left-u,u-right));
   float t=d/(2.+d);
   float y=mix(P.y,2.66,t);
   float soft=.065+.82*t;
   float entrance=1.-smoothstep(.8-soft,.89+soft,abs(u-door));
   float clear=mix(smoothstep(sill-soft,sill+soft,y),1.,entrance);
   float high=(1.-smoothstep(3.15,3.37+soft,y))*(1.-smoothstep(4.,6.,P.y));
   vec3 q=vec3(-side*(d+.3),1.85-P.y,side*(u-clamp(u,left+.38,right-.38)));
   float lambert=.036+.964*max(0.,dot(n,normalize(q)));
   float fade=street*(1.-smoothstep(7.,11.,d));
   sum+=shopTint(i)*open*across*high*lambert*(.17+.83*clear)*dusk*fade/(1.+.16*d*d);
  }
 }
 // Resolve the closest bulb and feather its neighbours on the actual
 // sag of the wire. Keep the sum continuous as the nearest bulb changes.
 if(dusk>0.&&P.x<.5&&P.x> -4.3&&P.y<3.4&&P.z> -15.&&P.z<9.){
  for(int k=0;k<3;k++){
   float open=shopOpen[k==0?2:4];
   if(open<.01)continue;
   float center=k==0?2.:k==1?-5.505:-10.704;
   float pitch=k==0?.45:k==1?.437646:.385434;
   float limit=k==0?10.:4.;
   float slot=clamp((center-P.z)/pitch,-limit,limit);
   for(int j=-1;j<=1;j++){
    float ix=floor(slot+.5)+float(j);
    if(abs(ix)>limit)continue;
    float weight=1.-smoothstep(.5,1.5,abs(ix-slot));
    float y=k==0?2.69-.18*abs(sin(ix*.63)):2.41+.016*ix*ix;
    vec3 c=vec3(k==0?-2.34:-2.986,y,center-ix*pitch)-P;
    float l2=dot(c,c);
    float fall=(1.-smoothstep(4.,8.,l2))*(1.-smoothstep(2.8,3.4,P.y));
    sum+=vec3(1.,.692,.358)*open*dusk*street*fall*weight*.17*
     (.038+.962*max(0.,dot(n,c*inversesqrt(l2+.001))))/(.089+l2);
   }
  }
 }
 // The MARKET blade, Luca's window tubes, the Night Owl sign and
 // its projecting blade. Closest point on the tube, in world space.
 if(dusk>0.&&P.y<9.&&street>0.){
  for(int k=0;k<4;k++){
   vec3 at=k==0?vec3(-2.806,clamp(P.y,4.06,6.22),6.208):
           k==1?vec3(15.147,2.208,clamp(P.z,4.93,6.23)):
           k==2?vec3(14.99,3.574,clamp(P.z,-11.4,-5.2)):vec3(14.103,3.676,-11.964);
   vec3 tint=k==0?vec3(.65,.49,.304):k==1?vec3(.52,.089,.035):
             k==2?vec3(.31,.145,.049):vec3(.45,.202,.071);
   float open=shopOpen[k==0?2:k==1?3:5];
   vec3 c=at-P;
   float l2=dot(c,c);
   if(l2>20.)continue;
   float fade=street*(1.-smoothstep(8.,20.,l2))*(1.-smoothstep(7.,9.,P.y));
   sum+=tint*open*dusk*fade*(.06+.94*max(0.,dot(n,c*inversesqrt(l2+.001))))/(.18+l2);
  }
 }
 // The yards: the backs of the houses. The stair hall's windows and the
 // kitchens over the yard throw their light down on the flags and the
 // beds, a soft trapezoid from each back wall, as the households have it.
 float back=max(-P.x-15.02,P.x-26.37);
 if(dusk>0.&&back>-.05&&back<8.&&P.y<9.){
  int b=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.);
  float zc=12.-10.*float(b/2);
  vec4 hall=texelFetch(lamps,ivec2(8,b+8),0);
  vec4 shop=texelFetch(lamps,ivec2(8,b),0);
  float power=.25*hall.x+min(2.,hall.y*9.)+min(1.,shop.y*4.);
  float u=abs(P.z-zc+.8);
  float across=1.-smoothstep(1.6+.4*back,2.6+1.1*back,u);
  vec3 q=vec3(P.x<5.?-15.02:26.37,3.2,clamp(P.z,zc-2.,zc+.4))-P;
  float lambert=.15+.85*max(0.,dot(n,normalize(q)));
  sum+=vec3(1.,.66,.36)*.55*power*across*lambert*dusk/(1.+.12*back*back);
 }
 if(dusk>0.&&back>-.05&&back<8.&&P.y<5.){
  int b=2*int(clamp(floor((17.-P.z)/10.),0.,3.))+int(P.x>10.);
  if(b==0||b==1||b==3||b==5)sum+=yardStrings(P,n,b)*dusk;
 }
 if(P.y>13.25)sum+=roofNightLight(P,n,dusk);
 return sum;
}
`;


// What the main shader adds out of doors: the lanterns, the windows, the
// sky glow of a city that never quite goes dark. Defines lampsOut (as
// before) and nightDim, which dulls what reflects the day.
export const streetNight = `
 vec3 lampsOut=vec3(0.);
 float nightDim=1.-.85*night*(1.-inside);
 if((streetGlow>0.||night>0.)&&inside<1.){
  lampsOut=streetNightLight(P,n,streetGlow,night)*(1.-inside);
  // The sky over Manhattan is never black: a cool fill between the pools.
  amb+=vec3(.043,.061,.097)*night*(1.-inside)*(.4+.6*up);
  // On a roof the whole dome of that glow is overhead, where the street
  // sees a strip of it: the tar is a dull warm grey, never black, and a
  // wall facing the open city takes some of it too.
  float open=smoothstep(12.8,13.6,P.y);
  amb+=vec3(.1,.083,.07)*night*(1.-inside)*open*(.25+.75*up*up);
 }
`;

// The figures' own shader (tailoring.js) is not the main one: after dark
// the day it was lit by goes out and the street's light comes in.
export const figureNight = `
uniform float night,streetGlow;
uniform highp sampler2DShadow lampShade;
uniform vec4 lampAtlas;
${switchLight}
${nightCommon}
`;
