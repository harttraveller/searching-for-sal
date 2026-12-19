import * as T from 'three';
import { box, add, pi, shapes, group } from './render.js';
import { farVertex, farFragment, farGround } from './far/glsl.js';
import { farCity } from './far/city.js';
import { river, glassTowers } from './far/river.js';
import { bulkhead, jersey } from './far/plan.js';

// Beyond the Village the same real metre would otherwise need to resolve
// both a 1953 token and a tower several kilometres away. Let each vertex
// keep its world direction and angular size, but fit the outer districts
// into the back of the perspective depth range. Also works in reflections.
// Nearer than 300 m nothing is moved, so that the far city never draws over
// a nearer thing of another mode; past it the city runs out to 410 m. The
// ground and the river (mode farland, far/glsl.js) lie behind all of it.
export const farPosition = `
${farVertex}
#if defined(TENEMENT)||defined(CURTAINWALL)||defined(CROWN)
 vec3 along=P-cameraPosition;
 float d=length(along);
 float q=max(d-300.,0.);
 float reach=min(d,300.+110.*q/(q+600.));
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+along*(reach/d),1.);
#endif
`;
// A lit window of the near city (src/city/near.js): seen from a roof or a
// yard across the way, so it is a room, not a card. Glazing bars, the
// room's light brighter towards its ceiling, a lamp's shape in some, a
// blind half down or a curtain's colour in others, the blue flicker of a
// television in a few; most dim and warm, a few bright.
export const litWindowLight = `
vec3 litWindow(float b,vec2 uv,float t){
 float s=fract(b*97.13),s2=fract(b*231.7+.3),s3=fract(b*57.9+.61);
 vec3 room=mix(vec3(1.,.56,.27),vec3(1.,.76,.48),s2)*(.22+.78*s3*s3);
 room*=.6+.5*uv.y;
 // A table lamp or a standard lamp in the room.
 vec2 lampAt=vec2(.2+.6*s2,.32+.2*s3);
 vec2 dl=(uv-lampAt)*vec2(1.,1.6);
 room+=vec3(1.,.72,.42)*exp(-dot(dl,dl)*28.)*.9*step(.35,s2);
 if(s<.08){
  // A television: cold, shifting, the room dark round it.
  float f=.55+.25*sin(t*6.7+b*90.)+.2*sin(t*2.1+b*40.)*sin(t*13.);
  room=vec3(.22,.36,.85)*f*(.5+.5*uv.y);
 }else if(s<.36){
  // Curtains drawn: the light comes through coloured cloth.
  vec3 cloth=s2<.3?vec3(.9,.32,.2):s2<.55?vec3(.95,.78,.45):s2<.8?vec3(.5,.62,.4):vec3(.8,.55,.6);
  room=room*cloth*.75*(1.-.25*smoothstep(.0,.06,abs(fract(uv.x*7.+.3*sin(uv.y*3.))-.5)-.44));
 }else if(s<.58){
  // A blind part way down, lit through, its slats faint.
  float line=.42+.4*s3;
  float slats=.86+.14*step(.5,fract(uv.y*26.));
  room=mix(room,room*vec3(.95,.82,.62)*.55*slats,step(line,uv.y));
 }
 // The silhouettes are set back from the glass. Vary the height of
 // the furniture, the books on it and which side has a standing lamp.
 if(s>.35){
   vec2 p=vec2(s3<.5?uv.x:1.-uv.x,uv.y);
   float ledge=.17+.18*s;
   float table=step(p.y,ledge)*step(.38,p.x);
   float books=step(p.y,ledge+.04+.14*fract(floor(14.*p.x)*s2))*step(.56,p.x);
   float frame=step(abs(p.x-.32),.147)*step(abs(p.y-.72),.106);
   room*=1.-.42*frame;
   room*=1.-.71*max(table,books);
   if(s>.65){
     float stem=step(abs(p.x-.24),.013)*step(p.y,.44);
     float shade=step(abs(p.y-.48),.083)*step(abs(p.x-.24),.1+.31*(.48-p.y));
     room=mix(room*(1.-.72*stem),vec3(1.,.78,.44),shade);
   }
 }
 // The sash: a meeting rail across the middle, a bar down each half.
 vec2 w=min(vec2(.06),fwidth(uv)*.48+.012);
 float bar=max(1.-smoothstep(w.y,w.y*2.,abs(uv.y-.5)),1.-smoothstep(w.x,w.x*2.,abs(uv.x-.5)));
 bar=max(bar,(1.-smoothstep(.0,w.x*2.,min(uv.x,1.-uv.x)))+(1.-smoothstep(.0,w.y*2.,min(uv.y,1.-uv.y))));
 return room*(1.-.85*clamp(bar,0.,1.));
}
${farFragment}
`;
export const cityLight = `
#if defined(TENEMENT)||defined(CURTAINWALL)||defined(CROWN)||defined(CITY)||defined(LEDGE)||defined(FARLAND)
 if(baking)discard;
 vec3 v=P-cameraPosition;
 float D=length(v);
 vec3 ray=v/D, n=normalize(N);
 if(!gl_FrontFacing)n=-n;
 vec3 a=abs(n);
 float west=dot(ray,sun);
 float facing=max(0.,dot(sun,n));
 vec2 xy=a.y>.79 ? P.xz : a.x>a.z? vec2(P.z,P.y) : P.xy;
 float top=smoothstep(.74,.87,a.y);
 float tone=fract(57.471*dot(C,vec3(.448,.823,.175)));
 float sideLight=.86+.14*n.z;
 float hour=smoothstep(3.,16.43,P.y);
 vec3 shade=vec3(.451,.441,.504)*sideLight;
 vec3 gold=vec3(1.167,.781,.451)*sunHue*(sunGain/1.75);
 // After dusk (cityNight, hours.js) the far fronts go dark and a share of
 // their windows is lit, each window on its own. lit is that window light.
 float lit=0.,vary=1.;
 vec3 own=vec3(0.);
 vec3 hue=C*(shade+gold*facing*(.15+.755*hour));
 hue*=.86+.14*smoothstep(0.,6.,P.y);
 // What the far city lights itself, added after the haze (far/glsl.js).
 vec3 shine=vec3(0.);
 ${farGround}
 #ifdef LEDGE
  // Pools along the continuation of Hudson, including the curbs.
  if(P.y<.06&&a.y>.9&&abs(P.x-5.65)<10.42){
    float farZ=abs(P.z)-(P.z<0.?31.26:25.36);
    if(farZ>0.){
      vec2 lamp=vec2(abs(P.x-5.65)-5.142,mod(farZ+2.996,11.958)-5.979);
      shine+=cityNight*vec3(.355,.218,.119)*exp(-.059*dot(lamp,lamp));
      hue*=.92+.16*texture2D(grain,P.xz*.83).r;
    }
  }
  // The switched windows of src/city/near.js: colour (1, 0, b), lit once lampPower passes b.
  if(C.r>.99&&C.g<.004){
   hue=vec3(.12,.13,.155)+vec3(.2,.17,.13)*facing*hour;
   if(windowShare>C.b)own=litWindow(C.b,U,time)*(.78*cityNight);
  }
 #endif
 vec3 bodyHue=hue;
 #if defined(CITY)||defined(TENEMENT)||defined(CURTAINWALL)
   vec2 cell=vec2(xy.x*(tone<.35?.476:tone<.73?.557:.43),xy.y*.315);
   #ifdef CURTAINWALL
    cell=xy*vec2(.373,.247);
   #endif
   vec2 st=fract(cell);
   vec2 grad=fwidth(cell);
   vec2 aa=min(vec2(.27),.743*grad+.003);
   float faint=smoothstep(.33,1.42,max(grad.x,grad.y));
   vec2 grid=floor(cell);
   float state=fract(52.8*fract(dot(grid+floor(P.xz*.028),vec2(.06711,.00584))));
   vec3 mirror=reflect(ray,n);
   float hot=clamp(dot(mirror,sun),.0,1.);
   float y=mix(.3,1.,smoothstep(-.07,.3,mirror.y));
   vec3 glass=mix(vec3(.227,.263,.319),vec3(.718,.677,.62),y);
   glass+=vec3(.55,.373,.21)*pow(hot,21.);
   float human=(1.-faint)*step(.885+.092*tone-.42*lampPower,state);
   vec3 placed=vec3(1.,.716,.391);
   #ifdef CURTAINWALL
    // One broad reflection runs up the tower, disturbed by the seams
    // between panes and by uneven reflectance in different storeys.
    vec3 cobalt=vec3(.226,.305,.424);
    hue=mix(C*.481,cobalt,.27)+.19*facing*gold;
    hue+=.26*glass*y;
    hue+=vec3(1.,.683,.383)*(.52*pow(hot,32.)+.68*pow(hot,420.));
    hue*=.891+.145*U.x+.069*U.y;
    hue+=.039*(state-.5)*(1.-faint);
    hue*=1.-.277*(1.-faint)*(1.-smoothstep(.036,.126,st.y));
    hue+=.052*(1.-smoothstep(.023,.046,st.x))*(1.-faint);
    hue=mix(hue,placed,.63*human);
    lit=(1.-top)*mix(step(.6,fract(state*3.7+tone))*smoothstep(.036,.126,st.y),.28,faint);
   #else
    float xRadius=mix(.218,.337,tone);
    vec2 window=1.-smoothstep(vec2(xRadius,.281)-aa,vec2(xRadius,.281)+aa,abs(st-.5));
    vec3 frame=vec3(.123,.149,.182);
    float sash=(1.-smoothstep(.017,.028,abs(st.x-.5)))+(1.-smoothstep(.011,.025,abs(st.y-.49)));
    vec3 pane=mix(frame,glass,(.136+.41*state+.12*st.y)*(.83+.17*facing));
    pane=mix(pane,placed,human*(.66+.34*st.y));
    float detail=(1.-faint)*(1.-top);
    pane*=1.-.26*sash*detail;
    float band=step(st.y,.224)*step(.15,st.y)*step(abs(st.x-.5),xRadius+.043);
    hue=mix(hue,pane,window.x*window.y*(1.-top)*mix(1.,.55,faint));
    lit=(1.-top)*mix(window.x*window.y*step(.64,fract(state*3.7+tone*1.3))*(.7+.3*st.y),.3,faint);
    // Most lit windows are dim and warm, a few bright, one in a dozen the
    // blue of a television; the sash bars cross every one.
    float which=fract(state*23.71+tone);
    vary=(.28+.72*which*which)*(1.-.7*sash*detail);
    if(which>.93)vary=-1.;
    hue*=1.-.22*band*detail;
    hue+=.038*step(st.x,.093)*detail;
    hue*=.86+.211*texture2D(grain,xy*.24).r;
    // Dust, lintels and eroded mortar break up the painted piers.
    if(D<83.){
      vec2 bricks=xy*vec2(4.49,13.27);
      bricks.x+=mod(floor(bricks.y),2.)*.5;
      vec2 f=fract(bricks);
      float grit=.079*(fract(52.981*fract(dot(floor(bricks),vec2(.1518,.06848))))-.46);
      float joint=(1.-smoothstep(.023,.11,min(f.x,f.y)))*(1.-smoothstep(.23,.771,max(fwidth(bricks.x),fwidth(bricks.y))));
      hue+=((.063*joint+grit*.47)*(1.-window.x*window.y))*(1.-smoothstep(10.,56.,D));
      float sill=(1.-step(.031,abs(st.y-.192)))*step(abs(st.x-.5),xRadius+.041);
      float hood=(1.-step(.036,abs(st.y-.802)))*step(abs(st.x-.5),xRadius+.061);
      hue+=detail*(sill+.71*hood)*vec3(.11,.082,.059);
      hue*=1.-.26*detail*window.x*window.y*smoothstep(.657,.79,st.y);
    }
    hue=mix(hue,vec3(.193,.178,.177)+.043*facing,top*.69);
   #endif
 #endif
 #if defined(TENEMENT)||defined(CURTAINWALL)
  // No window grid is readable past about 800 m.
  hue=mix(hue,mix(bodyHue,hue,.35),smoothstep(450.,800.,D));
 #endif
 // Distant roofs lose the red channel into the air first. A backlit
 // silhouette remains legible beneath the glow around the setting sun.
 if(cityNight>0.){
  float warmth=fract(17.3*fract(dot(floor(xy*vec2(.5,.32)),vec2(.0711,.1373))));
  vec3 bulb=mix(vec3(1.,.66,.36),vec3(1.,.8,.56),step(.7,warmth));
  lit*=step(fract(warmth*5.31+.17),windowShare*1.1);
  if(vary<0.)bulb=vec3(.3,.45,1.)*(.55+.25*sin(time*7.+tone*40.)+.2*sin(time*2.3));
  #ifdef CITY
   // The blocks between: each lit window its own lamp (tungsten, a paler
   // bulb, a television's blue, now and then a green shade), at its own
   // strength, most put out by three; a wall too far for its windows is a
   // dark mass with a lit floor here and there, not a pale slab.
   {
    float w2=fract(state*41.3+.37);
    if(vary>=0.)bulb=w2<.6?vec3(1.,.62,.31):w2<.82?vec3(1.,.8,.58):w2<.94?vec3(.62,.74,1.):vec3(.52,.86,.46);
    lit*=mix(step(fract(state*7.13+.5),windowShare*1.2)*(.4+.6*fract(state*13.7)),1.,faint);
    // In the next blocks a window still spans enough pixels to show
    // a room. Further away the same pane resolves to a point of light.
    float nearRoom=1.-smoothstep(44.,119.,D);
    vec2 local=(st-.5)/vec2(2.*mix(.218,.337,tone),.562)+.5;
    vec3 apartment=litWindow(state,clamp(local,0.,1.),time);
    bulb=mix(bulb,apartment*.84,nearRoom);
    vary=mix(abs(vary),.87,nearRoom);
    float floorLit=step(.9,fract(52.9*fract((floor(xy.y/3.2)+tone*17.)*.0671)))*step(.35,windowShare);
    lit=mix(lit,(.05+.45*floorLit)*(1.-top),faint);
   }
  #endif
  #if defined(TENEMENT)||defined(CURTAINWALL)
   // The far blocks and towers after dark: windows as pin-points, one
   // storey-high cell of about 2.3 m each, about one in five lit (fewer
   // late at night with windowShare), in four colours, now and then a
   // whole floor lit as a band, a red lamp on the tallest tops. Too small
   // to resolve, a wall takes the average of its windows instead.
   lit=0.;
   {
    // A third lit at nine, under a tenth by three (windowShare falls to .28).
    // Where a window is smaller than a pixel the cells grow by twos, each
    // lit with the same chance, so a far wall still glitters in points
    // about a pixel wide instead of going to a flat average.
    float share=.34*windowShare;
    vec2 win=vec2(2.3,3.25);
    vec2 f0=xy/win;
    float px0=max(fwidth(f0.x),fwidth(f0.y));
    float lod=exp2(ceil(log2(max(1.,px0*2.6))));
    vec2 fc=f0/lod;
    vec2 fi=floor(fc),ff=fract(fc);
    float pane=step(.18,ff.x)*step(ff.x,.82)*step(.22,ff.y)*step(ff.y,.86);
    vec2 lot=floor(P.xz*.04);
    float h1=farHash(fi+lot*13.1+lod*.37),h2=fract(h1*37.3+.21);
    float band=step(.955,farHash(vec2(fi.y*1.7,lot.x+lot.y*7.)))*step(.35,windowShare)*step(lod,1.);
    float on=max(step(1.-share,h1),band)*(1.-top);
    vec3 col=h2<.42?vec3(1.,.68,.38):h2<.74?vec3(.93,.92,.85):h2<.9?vec3(1.,.82,.56):h2<.96?vec3(.55,.82,.8):vec3(.35,.5,1.)*(.6+.4*sin(time*6.+h1*50.));
    // A tower can be as close as the other side of the cross street.
    // Resolve the interior of a large pane before reducing it to a light.
    float visibleRoom=1.-smoothstep(56.,166.,D);
    vec2 roomUV=(ff-vec2(.18,.22))/.64;
    vec3 lamps=litWindow(h2,clamp(roomUV,0.,1.),time);
    col=mix(col*(.7+.5*h2)*1.23,lamps*.64,visibleRoom);
    shine+=col*on*pane*cityNight;
    shine+=vec3(.024,.019,.021)*visibleRoom*cityNight*(1.-top)*(1.-.68*pane);
    // The street's light on the lowest storeys, warm, where the blocks meet
    // the avenues: from a roof a glowing band between the dark masses.
    shine+=vec3(1.,.6,.3)*.32*exp(-max(P.y,0.)/4.)*(1.-top)*cityNight*smoothstep(150.,300.,D);
    if(P.y>110.&&top>.5)shine+=vec3(1.,.08,.04)*cityNight*step(.5,fract(time*.55+tone))*2.;
   }
  #endif
  vec3 ambient=vec3(.07,.075,.11);
  #if defined(CITY)||defined(LEDGE)
   float nearBlock=1.-smoothstep(41.,156.,D);
   ambient+=nearBlock*(vec3(.094,.109,.137)+vec3(.29,.197,.114)*(1.-smoothstep(1.,10.,P.y)));
  #endif
  hue=mix(hue,hue*ambient+bulb*lit*(.5+.5*warmth)*abs(vary),cityNight);
  // A red light on the top of each tall tower, for the aircraft.
  #ifdef CROWN
   if(P.y>120.&&top>.5)hue+=vec3(1.,.08,.04)*cityNight*step(.5,fract(time*.55+tone))*2.;
  #endif
 }
 hue+=own;
 float slope=clamp(.59+.61*west,0.,1.);
 float nearVeil=.345*(1.-exp(-max(0.,D-18.)*.018));
 float farVeil=(1.-exp(-.000226*max(0.,D-115.)))*.851;
 float veil=nearVeil+farVeil*(1.-nearVeil);
 vec3 haze=mix(vec3(.611,.669,.803),vec3(1.,.717,.517),slope);
 haze=mix(haze,vec3(.477,.542,.68),.73*smoothstep(.017,.229,ray.y));
 haze*=mix(vec3(1.),vec3(.2,.13,.1),cityNight)*mix(vec3(1.),skyHue,.5);
 hue=mix(hue,haze,veil*(1.-.16*smoothstep(79.,170.,P.y))*(1.-.45*cityNight));
 #if defined(TENEMENT)||defined(CURTAINWALL)||defined(CROWN)||defined(FARLAND)
  // The air: past 300 m everything gives up its contrast and colour to the
  // sky at its own bearing (farAir, the sky's own colours by the hour); by
  // 1.5 km a tower is one tone a little off the sky behind it, a shade
  // darker on the side toward the sun, where it is seen against the light.
  {
   float aer=1.-exp(-max(0.,D-300.)/750.);
   float l=dot(hue,vec3(.3,.59,.11));
   hue=mix(hue,vec3(l),.55*smoothstep(300.,900.,D));
   vec3 air=farAir(ray)*mix(1.,mix(.8,.97,facing),step(0.,west));
   hue=mix(hue,air,aer*.93);
   // After dark nothing far is paler than the air at its bearing: a mass
   // is a silhouette against the sky, its light only what it shines.
   hue=mix(hue,min(hue,air*.9),cityNight);
  }
 #endif
 hue+=shine*(1.-.55*veil);
 hue+=vec3(1.,.636,.321)*(.068*pow(max(0.,west),14.)+.265*pow(max(0.,west),145.))*(.36+.64*veil)*(sunGain/1.75);
 gl_FragColor=vec4(hue*mix(1.,exposure,.26),1.);
 return;
#endif
`;

const brick = [0xbf8674, 0x9c5943, 0x96725d, 0xe2b897, 0xb68876, 0x9c7364, 0xdfc9ac, 0x8e5341, 0xd6b58d];
const blue = [0x7e8a94, 0x8a949c, 0x939a9f, 0x646c74, 0x77818a, 0xb8ad9e];
const bright = 0xe0c29c,
  slate = 0x594c46;
const paint = (x, z, w, d, h, c, mode = 'tenement', base = 0, kind = 'box') =>
  add(kind, x, base + h / 2, z, w, h, d, c, 'white', 0, 0, 0, mode);
const cap = (x, z, w, d, h, c, y = 0, kind) => paint(x, z, w, d, h, c, 'crown', y, kind);

function form(kind, lower, upper) {
  // Independent facets let the glass on alternate sides pick up the sunset.
  const vertices = [],
    uv = [];
  function face(a, b, c) {
    vertices.push(...a, ...b, ...c);
    uv.push(0, 0, 1, 0, 0.5, 1);
  }
  const p = lower.map(([x, z]) => [x, -0.5, z]);
  const t = upper.map(([x, z]) => [x, 0.5, z]);
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length;
    face(p[i], t[i], p[j]);
    face(p[j], t[i], t[j]);
    face(t[i], [0, 0.5, 0], t[j]);
  }
  const g = (shapes[kind] = new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
}
function landmarks() {
  const footprint = [
    [-0.5, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [-0.5, 0.5],
  ];
  form(
    'oneWorld',
    footprint.flatMap((x) => [x, x]),
    [
      [-0.49, 0],
      [0, -0.49],
      [0, -0.49],
      [0.49, 0],
      [0.49, 0],
      [0, 0.49],
      [0, 0.49],
      [-0.49, 0],
    ],
  );
  form('yards', footprint, [
    [-0.436, -0.424],
    [0.386, -0.5],
    [0.503, 0.403],
    [-0.411, 0.503],
  ]);
  const pts = shapes.yards.attributes.position;
  for (let i = 0; i < pts.count; i++) if (pts.getY(i) > 0.4) pts.setY(i, 0.509 - 0.261 * (0.5 + pts.getX(i)));
  shapes.yards.computeVertexNormals();

  // Herald Square, north-east of Hudson: limestone piers, setbacks, lantern.
  group(1241, 0, -1932, -0.278, () => {
    let y = 0;
    for (const [w, d, h] of [
      [129, 80, 56],
      [94, 75, 29],
      [87, 69, 32],
      [74, 55, 47],
      [61, 49, 138],
      [49, 43, 17],
      [32, 31, 11],
      [22, 21, 16],
    ]) {
      paint(0, 0, w, d, h, 0xb59276, 'tenement', y);
      for (let i = -4; i <= 4; i++) cap(i * w * 0.1135, 0, w * 0.032, d + 2.2, h + 1.2, bright, y);
      for (let i = -2; i <= 2; i++) cap(0, i * d * 0.183, w + 2, d * 0.043, h + 0.9, 0xceac89, y);
      cap(0, 0, w + 1, d + 1, 1.74, 0xffdfb8, y + h - 1.671);
      y += h;
    }
    for (let [w, h] of [
      [14, 17],
      [11, 16],
      [7, 25],
      [3, 38],
      [1.8, 12],
    ]) {
      cap(0, 0, w, w, h, w > 6 ? bright : 0x694a32, y, 'pole');
      y += h;
    }
  });
  // A second stepped tower to the north, its crown a stack of arches under
  // a needle.
  group(705, 0, -2580, 0.31, () => {
    let y = 0;
    for (const [w, h] of [
      [58, 70],
      [46, 60],
      [38, 95],
      [30, 22],
    ]) {
      paint(0, 0, w, w, h, 0xa99a88, 'tenement', y);
      cap(0, 0, w + 1, w + 1, 1.2, 0xcfc2ae, y + h - 1.2);
      y += h;
    }
    for (const [w, h] of [
      [24, 9],
      [18, 9],
      [12, 9],
      [6, 8],
    ]) {
      cap(0, 0, w, w, h, 0xc8c6c0, y, 'tankCap');
      y += h - 2;
    }
    cap(0, 0, 1.4, 1.4, 48, 0xb9b6ae, y, 'pole');
  });
  // North from the crosswalk are the angular towers of Hudson Yards.
  for (const [x, z, w, d, h, rotation] of [
    [-156, -1942, 91, 76, 388, 0.44],
    [3, -2027, 84, 89, 327, -0.234],
    [-75, -2121, 70, 64, 281, 0.082],
    [-296, -2016, 88, 75, 296, 2.31],
    [175, -2169, 64, 59, 323, 0.87],
  ]) {
    group(x, 0, z, rotation, () => {
      paint(0, 0, w, d, h, 0x88939c, 'curtainwall', 0, 'yards');
      if (h === 388) {
        cap(36, 13, 62, 37, 7, 0x9eabb3, 285);
        cap(0, 0, 9, 13, 45, 0xa08470, h - 63);
      }
    });
  }
  // Downtown: a single faceted tower rises to a radio antenna.
  group(-171, 0, 2462, 0.142, () => {
    paint(0, 0, 72, 72, 59, 0x85909a, 'curtainwall');
    paint(0, 0, 72, 72, 358, 0x7d8c99, 'curtainwall', 59, 'oneWorld');
    cap(0, 0, 47, 47, 7, 0xb0b9c3, 414, 'pole');
    for (let j = 0; j < 3; j++) cap(0, 0, 41 - j * 5, 41 - j * 5, 1.8, 0x687985, 416 + 6 * j, 'pole');
    cap(0, 0, 5.8, 5.8, 83, 0xa5a095, 417, 'pole');
    cap(0, 0, 2.2, 2.2, 41, 0x46414a, 500, 'pole');
    paint(139, -27, 69, 74, 317, 0x7e8b96, 'curtainwall');
    paint(131, -27, 47, 59, 53, 0x7a8288, 'curtainwall', 300);
    paint(226, 168, 64, 63, 292, 0x8b939e, 'curtainwall');
    paint(-179, 144, 62, 62, 228, 0x7a838e, 'curtainwall');
  });
}
export function distantTank(x, z, h, close) {
  let k = close ? 'ledge' : 'crown';
  const beam = (u, y, v, w, H, d, c = 0x39312f, kind = 'box') =>
    paint(x + u, z + v, w, d, H, c, k, h + y, kind);
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      beam(0.934 * s, 0.24, 0.932 * t, 0.151, 2.51, 0.151);
      if (close) box(x + 0.934 * s, h + 1.411, z, 0.079, 0.083, 3.012, 0x373132, 'white', 0, t * 0.889, 0, k);
    }
    beam(0.949 * s, 2.677, 0, 0.213, 0.179, 3.27);
    beam(0, 0.173, s * 0.948, 3.36, 0.172, 0.326);
  }
  beam(0, 0, 0, 0.302, 2.821, 0.312, 0x8b8177, 'pole');
  beam(0, 2.841, 0, 3.359, 3.647, 3.359, 0x7c6958, 'pole');
  for (let m = 0; m < 6; m++) beam(0, 2.981 + 0.661 * m, 0, 3.408, 0.066, 3.408, 0x352f2e, 'pole');
  beam(0, 6.446, 0, 3.624, 0.729, 3.624, 0x463938, 'tankCap');
  beam(0, 7.161, 0, 0.156, 0.388, 0.156, 0x624f3c, 'pole');
}
export function horizon() {
  shapes.tankCap ??= new T.CylinderGeometry(0.052, 0.5, 1, 40);
  landmarks();
  let seed = 76325;
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (xs) => xs[Math.floor(r() * xs.length)];
  // The blocks round the block out to about 1.9 km, the river, its shores,
  // the bridges and what moves on the water and in the air: src/far/.
  farCity();
  glassTowers();
  river();
  const clusters = [
    // x, z, radius, buildings, max height
    [1240, -2324, 694, 97, 265],
    [-45, -2243, 692, 67, 223],
    [539, -1915, 255, 51, 201],
    [2127, -1633, 743, 90, 150],
    [2309, -7, 971, 50, 80],
    [221, 2735, 612, 68, 246],
    // Jersey City, south-west across the river; Hoboken stays low (far/river.js).
    [-2500, 2050, 620, 55, 190],
    [1766, 1767, 677, 45, 130],
  ];
  for (const [X, Z, radius, count, tall] of clusters) {
    for (let k = 0; k < count; k++) {
      const x = X + radius * (r() - 0.5) * 2,
        z = Z + radius * (r() - 0.5) * 2;
      const w = 31 + 55 * r(),
        h = 49 + (tall - 44) * r() ** 2;
      // Nothing stands in the river.
      if (x < bulkhead - w / 2 && x > jersey(z) + w / 2) {
        continue;
      }
      const glass = r() > 0.63,
        color = pick(glass ? blue : brick),
        style = glass ? 'curtainwall' : 'tenement';
      paint(x, z, w, w * 0.778, h, color, style);
      if (!glass && r() < 0.8) {
        paint(x, z, w * 0.786, w * 0.65, h * 0.133, color, style, h);
        if (r() < 0.53) cap(x, z, w * 0.5, w * 0.45, h * 0.067, color, h * 1.13);
        if (r() < 0.38) cap(x, z, 1.34, 1.34, h * 0.311, slate, h * 1.119);
      } else if (r() < 0.49) cap(x, z, w * 0.75, w * 0.614, 7.242, 0x65615d, h);
    }
  }
  // Ground beneath the neighbouring blocks and beyond the back yards.
  const ground = (x, z, w, d, h, c, y) => paint(x, z, w, d, h, c, 'ledge', y);
  for (let s of [-1, 1]) {
    // Leave the actual basement and yard footprints clear down to grade.
    // (Past them the ground is far/river.js's disc.)
    ground(5.625 + s * 49.59, 0, 43.82, 38, 1, 0x5d5549, -1.213);
  }
  ground(5.625, 0, 754, 754, 2, 0x423f40, -10);
}
