// The far city's shader parts that are not in horizon.js: what moves (its
// paths), the ground and the river under everything, and the lamps.
//
// What moves is built once, far above the city, and put on its path by the
// vertex shader: a piece built at y = 4000 + 200 k + 100 + h belongs to
// path k, at height h in its own frame (bow toward +z). Nothing is done on
// the processor each frame. Path k: [A, B, seconds for the leg, seconds at
// each end, offset, one way]. A one-way path (an aircraft) hides below the
// ground on its way back.
import { farStreetGLSL } from './plan.js';

export const paths = [
  // The ferry from Hoboken to Brookfield Place, about 25 knots.
  [[-1650, -0.3, -1650], [-470, -0.3, 1850], 300, 45, 0, 0],
  // A sightseeing boat working up and down the river.
  [[-930, -0.3, 2600], [-780, -0.3, -2600], 700, 60, 230, 0],
  // A tug pushing a barge up the river, slowly.
  [[-610, -0.3, 3200], [-660, -0.3, -3200], 1500, 0, 800, 0],
  // An airliner down the Hudson toward Newark, descending.
  [[-1300, 1150, -7000], [-3600, 420, 6500], 230, 50, 0, 1],
  // A second, high, crossing from the west toward LaGuardia.
  [[-6000, 1700, -3600], [6500, 1250, -5600], 300, 80, 140, 1],
  // A helicopter up the river at the height of the towers.
  [[-720, 240, 3200], [-640, 280, -3200], 150, 25, 60, 0],
];
const f = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const v3 = (a) => `vec3(${a.map(f).join(',')})`;
// GLSL that sets `out` (vec4: place, heading) for path index `k` at time `t`.
function pathCode(k, t, out) {
  const rows = paths
    .map(([A, B, L, W, o, one], i) => `${i ? 'else ' : ''}if(${k}<${i}.5){fA=${v3(A)};fB=${v3(B)};fL=${f(L)};fW=${f(W)};fo=${f(o)};f1=${f(one)};}`)
    .join('');
  return `{vec3 fA,fB;float fL,fW,fo,f1;${rows}
 float fu=mod(${t}+fo,2.*(fL+fW)),fb=step(fL+fW,fu);
 float ff=f1>.5?clamp(fu/fL,0.,1.):(fb<.5?smoothstep(0.,fL,fu):1.-smoothstep(fL+fW,2.*fL+fW,fu));
 vec3 fp=mix(fA,fB,ff);vec3 fd=fB-fA;
 if(f1>.5&&fu>fL)fp.y-=9000.;
 ${out}=vec4(fp,atan(fd.x,fd.z)+(f1<.5&&fb>.5?3.14159:0.));}`;
}

// Vertex: put the movers on their paths (crown mode), and fit the ground
// into the very back of the depth range beyond 440 m, behind every far
// building, so that the ground never covers what stands on it.
export const farVertex = `
#ifdef CROWN
 if(P.y>3900.){
  float fk=floor((P.y-4000.)/200.);
  vec3 fl=P-vec3(0.,4100.+200.*fk,0.);
  vec4 fw;
  ${pathCode('fk', 'time', 'fw')}
  float fc=cos(fw.w),fs=sin(fw.w);
  P=fw.xyz+vec3(fc*fl.x+fs*fl.z,fl.y,-fs*fl.x+fc*fl.z);
  N=vec3(fc*N.x+fs*N.z,N.y,-fs*N.x+fc*N.z);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
#endif
#ifdef FARLAND
 {
  vec3 along=P-cameraPosition;
  float d=length(along);
  float q=max(d-440.,0.);
  float reach=min(d,440.+19.*q/(q+3000.));
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+along*(reach/max(d,.001)),1.);
  // Below the street (the cellars, the station) the ground is not drawn.
  if(cameraPosition.y<-.2)gl_Position=vec4(0.,0.,-2.,1.);
 }
#endif
`;

// Fragment, at the top level: the street rule, the paths, the river.
export const farFragment = `
${farStreetGLSL}
vec4 farPath(float k,float t){vec4 o;${pathCode('k', 't', 'o')}return o;}
float farHash(vec2 p){return fract(52.98*fract(dot(p,vec2(.06711,.00584))));}
// The foam behind boat k at the point p: a bright turbulent trail and the
// two arms of the wave pattern spreading back from the bow.
float farWake(float k,vec2 p){
 vec4 b=farPath(k,time);
 float moving=abs(farPath(k,time+2.).z-b.z)+abs(farPath(k,time+2.).x-b.x);
 vec2 fwd=vec2(sin(b.w),cos(b.w));
 vec2 rel=p-b.xz;
 float along=dot(rel,fwd),across=dot(rel,vec2(fwd.y,-fwd.x));
 float behind=-along;
 if(behind<-18.||behind>520.)return 0.;
 float size=k<.5?1.:k<1.5?1.4:1.1;
 float trail=exp(-abs(across)/(3.2*size+behind*.035))*exp(-behind/(170.*size))*step(-14.,behind);
 float arm=abs(abs(across)-max(behind,0.)*.36);
 float arms=exp(-arm/(1.5+behind*.02))*exp(-behind/(240.*size))*step(0.,behind);
 return clamp(moving/18.,0.,1.)*(trail*.9+arms*.55);
}
// The sky at the bearing d, as weather.js paints it for the hour, without
// its clouds: the golden sky of the afternoon, the blue hour, the night.
vec3 farAir(vec3 d){
 float h=max(d.y,0.),a=length(sun-d);
 float w=clamp(.45+.62*dot(d,sun),0.,1.);
 vec3 peach=mix(vec3(.91,.722,.696),vec3(1.,.639,.334),w);
 vec3 pale=mix(vec3(.493,.657,.816),vec3(.918,.794,.586),w);
 vec3 c=mix(peach,pale,smoothstep(.0,.214,h));
 c+=vec3(1.,.8,.5)*.3*exp(-a*2.3)+vec3(1.,.74,.42)*.26*w*w*exp(-h*7.);
 vec3 blue=mix(vec3(.46,.4,.46),vec3(.075,.13,.29),smoothstep(0.,.5,h))+vec3(.6,.3,.14)*w*w*exp(-h*6.)*.9;
 vec3 dark=mix(vec3(.2,.135,.095),vec3(.012,.016,.032),smoothstep(0.,.42,h))+vec3(.05,.03,.02)*exp(-h*14.);
 // The hour's own night (hours.js) reaches only the sky dome; the far city
 // follows its windows' cityNight, which rises through the same dusk.
 float nt=max(night,cityNight);
 c=mix(c,blue,clamp(nt*2.,0.,1.));
 return mix(c,dark,clamp(nt*2.-1.,0.,1.));
}
vec3 farSky(vec3 d){
 float h=max(d.y,0.);
 vec3 low=mix(vec3(.78,.7,.62),vec3(1.,.78,.55),clamp(.5+.6*dot(d,sun),0.,1.));
 vec3 high=vec3(.33,.5,.72);
 vec3 c=mix(low,high,smoothstep(.02,.45,h))*skyHue;
 return mix(c,vec3(.02,.025,.045),cityNight);
}
`;

// Fragment, inside the far city's paint (horizon.js): the colour of the
// ground and of the river for mode farland, and the lamps' own light.
// Expects P, ray, n, D, shade, gold, facing; sets hue and shine.
export const farGround = `
#ifdef FARLAND
 if(P.x>-22.1&&P.x<33.45&&P.z>-23.25&&P.z<17.25)discard;
 float shoreW=-1690.+70.*sin(P.z*.0017)+40.*sin(P.z*.0051+1.3);
 float shoreE=-350.35;
 if(P.x<shoreE&&P.x>shoreW){
  // The Hudson: the sky in moving water, the sun's glitter, the wakes.
  vec2 wq=P.xz*.0123+vec2(time*.0031,time*.0017);
  float w1=texture2D(grain,wq).r,w2=texture2D(grain,wq*3.1+vec2(.37,-time*.004)).r,w3=texture2D(grain,P.xz*.11+vec2(time*.013,0.)).r;
  float calm=smoothstep(60.,700.,D);
  vec3 wn=normalize(vec3((w1-.5)*.22+(w2-.5)*.16+(w3-.5)*.12*(1.-calm),1.,(w2-.5)*.22+(w1-.5)*.1));
  vec3 rr=reflect(ray,wn);
  float cs=clamp(-dot(ray,wn),0.,1.);
  float fres=.03+.97*pow(1.-cs,5.);
  vec3 deep=vec3(.075,.105,.112)*(shade+gold*.35);
  hue=mix(deep,farSky(rr)*.9,fres);
  float glint=pow(max(0.,dot(rr,sun)),260.)*6.+pow(max(0.,dot(rr,sun)),28.)*.35;
  hue+=vec3(1.,.8,.52)*glint*(sunGain/1.75)*(1.-cityNight);
  float foam=farWake(0.,P.xz)+farWake(1.,P.xz)+farWake(2.,P.xz);
  foam*=.55+.9*w3;
  hue=mix(hue,vec3(.82,.84,.83)*(shade+gold*.5),clamp(foam,0.,.8));
  // At night the far shore and the piers lie in the water as broken
  // columns of light under each lamp.
  float az=atan(ray.x,ray.z);
  float col=farHash(vec2(floor(az*900.),7.));
  float wob=smoothstep(.45,.75,texture2D(grain,vec2(P.x*.004+time*.002,P.z*.09)).r);
  float shoreLight=step(.72,col)*wob*smoothstep(.0,.05,-ray.x)*(.4+.6*smoothstep(300.,1400.,D));
  shine+=mix(vec3(1.,.64,.32),vec3(.85,.9,1.),step(.93,col))*shoreLight*cityNight*.55;
  shine+=vec3(.95,.82,.6)*foam*.12*cityNight;
 }else{
  // Land: asphalt in the streets, the park by the river, tar roofs and
  // yards where the blocks leave the ground showing.
  float s=farStreet(P.xz);
  float park=step(shoreE,P.x)*step(P.x,shoreE+20.);
  vec3 ground=vec3(.235,.222,.215);
  if(s<0.){
   float kerb=smoothstep(-3.2,-2.6,s);
   ground=mix(vec3(.2,.19,.19),vec3(.47,.44,.41),kerb);
  }else ground=mix(vec3(.3,.27,.25),vec3(.25,.27,.2),step(.5,farHash(floor(P.xz*.09))));
  if(P.x<shoreW)ground=mix(vec3(.3,.28,.26),vec3(.26,.3,.22),step(.6,farHash(floor(P.xz*.02))));
  ground=mix(ground,vec3(.24,.33,.18)*(.85+.3*texture2D(grain,P.xz*.07).r),park);
  hue=ground*(shade+gold*facing*1.1);
  // The street grid after dark: sodium light down the middle of every
  // street, and the head and tail lights moving on the avenues.
  if(s<0.){
   float glow=(1.-smoothstep(-6.,0.,s))*(.6+.4*sin(P.x*.21)*sin(P.z*.19));
   shine+=vec3(1.,.58,.25)*glow*.22*cityNight;
   float avenue=step(12.,-s)*step(abs(P.x-5.65),2000.);
   float lane=fract((P.z+time*11.)*.045+farHash(floor(P.xz*.01)));
   float lane2=fract((P.z-time*9.)*.05+.5);
   shine+=(vec3(1.,.93,.8)*step(.93,lane)+vec3(1.,.12,.05)*step(.95,lane2))*avenue*.9*cityNight;
  }
  shine+=vec3(1.,.8,.5)*park*step(.8,fract(P.z*.035))*.25*cityNight;
 }
#endif
#ifdef CROWN
 if(C.r>.99&&C.g<.004){
  // A lamp: navigation lights, strobes, landing lights, beacons, lit
  // windows and shopfronts (see far/city.js and far/air.js).
  float b=C.b;
  hue=vec3(.11,.12,.14)*(shade+gold*facing);
  vec3 l=vec3(0.);
  float blink=step(.82,fract(time*.9+P.x*.013));
  if(b<.2)l=vec3(1.,.08,.04)*cityNight*1.6;
  else if(b<.3)l=vec3(.1,1.,.3)*cityNight*1.4;
  else if(b<.4)l=vec3(1.)*blink*(1.+2.*cityNight);
  else if(b<.5)l=vec3(1.,.96,.88)*(.8+1.6*cityNight);
  else if(b<.6)l=vec3(1.,.1,.04)*step(.5,fract(time*.6+P.z*.001))*(.25+1.75*cityNight);
  else if(b<.95)l=vec3(1.,.7,.4)*step((b-.6)/.35*.95+.03,windowShare)*cityNight*1.3;
  else l=vec3(1.,.78,.5)*cityNight*1.2;
  shine+=l;
 }
#endif
`;
