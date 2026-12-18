// The street after dark. A real street at night is a chain of pools: each
// lantern's pool with a soft edge reaching towards the next, each lit shop
// window throwing a warm trapezoid across the flags and on to the kerb,
// the signs adding their own colour close to, and a dim brown sky glow
// over everything so that nothing out of doors is quite black. All of it
// is gated by `night` and `streetGlow`, which are 0 at 5:05 pm, so the
// opening moment is lit exactly as before.
//
// shopOpen[i] is 1 while shop i keeps its hours (hours.js) and falls to 0
// when it closes: its window spill and its signs follow it. Shop i is the
// row of the lamp table: 44, 45, 46 ... 51 as 0 to 7.

import { switchLight } from './moment.js';

// Shared by the main shader and the figures' shader.
export const nightCommon = `
uniform float shopOpen[8];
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
// Light reaching P (normal n) out of doors after dark.
vec3 streetNightLight(vec3 P,vec3 n,float glow,float dusk){
 vec3 sum=vec3(0.);
 // The lanterns: 4.05 m up on the kerbs. A broad soft pool with a
 // brighter core under the head, reaching towards the next lantern.
 if(glow>0.){
  float s=0.;
  for(int i=0;i<8;i++){
   float lz=i==0?3.15:i==1?-5.81:i==2?-14.77:i==3?-18.27:i==4?6.:i==5?-3.31:i==6?-12.62:-20.49;
   vec3 v=vec3(i<4?1.11:10.26,4.05,lz)-P;
   float l2=dot(v,v);
   vec3 L=v*inversesqrt(l2);
   float down=.1+.9*smoothstep(-.35,.5,L.y);
   s+=lanternPower(lz)*down*(.06+.94*max(0.,dot(L,n)))*(1./(.5+.13*l2)+1.6/(1.+l2*l2*.02));
  }
  sum+=vec3(1.,.7,.42)*s*glow*1.7;
 }
 // The shop windows. Each throws a trapezoid that widens away from the
 // glass, barred by the mullions, falling off over the width of the street.
 if(dusk>0.&&P.y<6.){
  for(int i=0;i<8;i++){
   vec2 f=shopFront(i);
   float side=(i&1)==0?1.:-1.;
   float d=side*(P.x-f.x);
   if(d<-.05)continue;
   float u=abs(P.z-f.y);
   if(u>5.+d)continue;
   float open=shopOpen[i];
   if(open<.01)continue;
   float hw=3.7;
   float across=1.-smoothstep(hw-.7+.3*d,hw+.5+.85*d,u);
   float high=1.-smoothstep(3.1+.35*d,3.9+.9*d,P.y);
   vec3 q=vec3(f.x,1.85,clamp(P.z,f.y-hw*.8,f.y+hw*.8))-P;
   vec3 L=normalize(q);
   float lambert=.12+.88*max(0.,dot(n,L));
   float bars=.78+.22*smoothstep(.12,.3,abs(fract((P.z-f.y)/(1.24*(1.+.42*max(d,0.))))-.5));
   sum+=shopTint(i)*open*across*high*lambert*bars*dusk/(1.+.16*d*d);
  }
 }
 // The awning bulbs of the market and the coffee house: a line of small
 // lamps 2.6 m up, which light the fruit and the flags under them.
 if(dusk>0.&&P.x< 0.5&&P.x> -4.3&&P.y<3.){
  for(int k=0;k<2;k++){
   int shop=k==0?2:4;
   float open=shopOpen[shop];
   if(open<.01)continue;
   vec3 a=k==0?vec3(-2.34,2.6,6.5):vec3(-2.986,2.55,-3.75);
   vec3 b=k==0?vec3(-2.34,2.6,-2.5):vec3(-2.986,2.55,-12.25);
   vec3 ab=b-a;
   vec3 c=a+ab*clamp(dot(P-a,ab)/dot(ab,ab),0.,1.)-P;
   float l2=dot(c,c);
   sum+=vec3(1.,.74,.42)*open*dusk*.42*(.1+.9*max(0.,dot(n,c*inversesqrt(l2+1e-4))))/(.25+l2);
  }
 }
 // Signs: the MARKET blade, the PIZZA tubes, the Night Owl's name.
 if(dusk>0.&&P.y<8.){
  for(int k=0;k<3;k++){
   vec3 at=k==0?vec3(-2.8,5.1,6.2):k==1?vec3(15.1,2.2,1.6):vec3(15.05,4.5,-6.5);
   vec3 tint=k==0?vec3(.85,.9,1.)*.5:k==1?vec3(1.,.3,.16)*.55:vec3(1.,.55,.4)*.4;
   float open=shopOpen[k==0?2:k==1?3:5];
   vec3 c=at-P;
   float l2=dot(c,c);
   if(l2>60.)continue;
   sum+=tint*open*dusk*(.15+.85*max(0.,dot(n,c*inversesqrt(l2+1e-4))))/(.4+l2);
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
  // The sky over Manhattan is never black: a brown glow from below.
  amb+=vec3(.066,.056,.05)*night*(1.-inside)*(.4+.6*up);
 }
`;

// The figures' own shader (tailoring.js) is not the main one: after dark
// the day it was lit by goes out and the street's light comes in.
export const figureNight = `
uniform float night,streetGlow;
${switchLight}
${nightCommon}
`;
