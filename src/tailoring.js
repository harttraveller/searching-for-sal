import { lampShadowing } from './illumination.js';
import { sunSampling } from './sunlight.js';
// One shader for a whole articulated figure. The two packed bytes select
// the finish and carry a portrait weight, an iris id or a lock of hair.
import { material, textures } from './render.js';
import { figureNight } from './night.js';

export const smile = { value: 0 };
export const glance = { value: 0 };
export function cloth(isSal) {
  const m = material('white');
  m.vertexColors = true;
  m.uniforms.portrait = { value: isSal ? textures.salFace : textures.faces };
  m.uniforms.personal = { value: textures.personal };
  m.uniforms.smile = isSal ? smile : { value: 0 };
  m.uniforms.glance = isSal ? glance : { value: 0 };
  if (isSal) m.defines.CABBIE = 1;
  m.vertexShader = `
  varying vec3 local,world,norm,pigment;
  varying vec2 coord,style;
  varying float downcast;
  attribute vec2 kind;
  uniform float smile;
  void main(){
    pigment=color;coord=uv;style=kind;local=position;
    vec3 p=position;
    #ifdef CABBIE
      if(kind.x>=24.||kind.x==6.||kind.x==7.){
        vec2 q=(vec2(abs(p.x),p.y)-vec2(31.,-62.))/vec2(24.,19.);
        float lift=smile*exp(-dot(q,q));
        p.y+=lift*6.71;
        p.x+=sign(p.x)*lift*2.63;
        vec2 a=(vec2(abs(p.x),p.y)-vec2(43.,-18.))/vec2(18.,19.);
        float cheeks=smile*exp(-dot(a,a));
        p.y+=cheeks*2.96;
        p.z+=cheeks*1.719;
      }
    #endif
    world=(modelMatrix*vec4(p,1.)).xyz;
    vec3 surface=normal;
    // The skull turns over the neck. Soften the downward-facing
    // normals where the two surfaces meet behind the ears.
    if(kind.x>=24.){
      float nape=smoothstep(49.,88.,-p.y)*(1.-smoothstep(-39.,24.,p.z));
      surface.y*=1.-.72*nape;
    }
    norm=mat3(modelMatrix)*surface;
    // Head pitch is shared by the eye surface and its margins. Read it
    // from the animated joint so the same portrait works on the train.
    downcast=smoothstep(.02,.5,-normalize(modelMatrix[2].xyz).y);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`;
  m.fragmentShader = `
  varying vec3 local,world,norm,pigment;
  varying vec2 coord,style;
  varying float downcast;
  uniform float time,exposure,glance,smile;
  uniform sampler2D grain,portrait,personal,shadowMapTex;
  uniform highp sampler2D lamps;
  uniform vec3 sun;
  ${sunSampling}
  uniform float lampGain,dayFill,windowGain,sunGain,skyGain;
  uniform vec3 sunHue,skyHue,eyeWhite;
  ${lampShadowing}
  ${figureNight}

  float disc(float radius,float r,float w){
    return 1.-smoothstep(radius-w,radius+w,r);
  }
  // Short curved hairs in staggered patches. The two layers have
  // independent directions and taper out as they become subpixel.
  float fuzz(vec2 uv,float px){
    vec2 cell=floor(uv);
    vec3 seed=fract(cell.xyx*vec3(.1031,.103,.0973));
    seed+=dot(seed,seed.yzx+33.33);
    vec3 r=fract((seed.xxy+seed.yxx)*seed.zyx);
    vec2 p=fract(uv)-.5;
    float d=p.x+.55*(r.x-.5)+p.y*1.1*(r.y-.5)+(.25-p.y*p.y)*.85*(r.z-.5);
    float tip=disc(.28,abs(p.y+.21*(r.z-.5)),.18);
    return tip*disc(.041,abs(d),max(.022,px))*(.47+.53*r.x);
  }
  vec3 eye(inout float catchLight){
    float id=style.y;
    float beat=time/(3.69+.576*cos(id*2.34))+.2151*id+.178;
    float wink=abs(fract(beat+.042*sin(beat*4.))-.5);
    float blink=1.-smoothstep(.004,.033,wink);
    float lid=mix(1.009-smile*.138-.206*downcast,.049,blink);
    float top=lid-coord.y;
    vec2 d=vec2((coord.x-.5)*28.136,local.y);
    vec2 st=vec2(sin(3.41*time+.41*id),sin(1.71*time+.17*id));
    float dart=smoothstep(.57,.87,sin(1.844*time+2.618*id));
    vec2 pupil=vec2(sign(local.x)*(.213*st.x+dart*1.476+glance)-.33, .463+.205*st.y-.739*dart);
    // Close work is below eye level. Keep the iris tucked under the lid
    // as the head follows a page, keyboard or phone.
    pupil.y-=.126+4.05*downcast;
    vec2 delta=d-pupil;
    #ifdef CABBIE
      delta.y+=.35;
    #endif
    float r=length(delta);
    float aa=clamp(fwidth(r)*.53,.147,1.12);
    float theta=atan(delta.y,delta.x);
    float threads=sin(26.*theta+.67*r)*sin(17.*theta+1.63*r);
    vec3 iris=pigment*(.912+.179*threads+.321*disc(4.3,r,.583));
    iris*=.58+.42*disc(5.,r,.52);
    float corner=smoothstep(7.,14.,abs(d.x));
    vec3 sclera=mix(vec3(.761,.713,.659),vec3(.534,.336,.251),corner);
    vec3 col=mix(sclera,iris,disc(5.91,r,aa));
    col=mix(col,vec3(.036,.024,.026),disc(2.492,r,aa));
    float penumbra=(.473+.519*smoothstep(-.071,.61,top))*(.961-.267*corner)*(.876+.126*smoothstep(.0,.17,coord.y));
    col*=penumbra;
    col*=.681-.236*smoothstep(.38,1.,coord.y);
    vec2 h=delta-vec2(1.62*sign(local.x),1.16);
    float spec=disc(.803,length(h),max(.247,aa));
    spec+=.426*disc(.34,length(h-vec2(-1.31*sign(local.x),.21)),max(.137,aa));
    spec+=.078*disc(.34,abs(d.y-1.77),.72)*disc(6.,r,.79);
    float tear=disc(.026,abs(coord.y-.053),.036)*disc(9.,r,2.);
    catchLight=(.57*spec+.168*tear)*smoothstep(.0,.08,top);
    vec3 shade=id>.5&&id<1.5?vec3(.422,.256,.18):
      id>5.5&&id<6.5?vec3(.679,.39,.261):vec3(.613,.4,.29);
    shade*=.829+.149*coord.y;
    col=mix(shade*(1.-.23*downcast),col,smoothstep(-.068,-.012,top));
    col=mix(col,vec3(.11,.052,.037),disc(.028,abs(top),.03));
    return col;
  }
  vec3 complexion(int id){
    vec4 face=texture2D(portrait,coord);
    float x=abs(local.x);
    if(id==7){
      vec3 other=texture2D(portrait,coord+vec2(.33333,.5)).rgb;
      face.rgb=mix(face.rgb,other,.44)*vec3(.847,.762,.683);
      float upper=1.-smoothstep(5.,9.,abs(local.y+54.+x*.14));
      float cheeks=smoothstep(-4.,4.,-local.y+max(0.,x-18.)*.86-75.);
      float beard=max(upper*(1.-smoothstep(26.,35.,x)),cheeks);
      vec2 strand=vec2(local.x*.014,local.y*.0021);
      float gray=texture2D(grain,strand).g;
      face.rgb=mix(face.rgb,vec3(.461,.4,.36)*(.732+.72*gray),beard*.87);
    }
    // Suppress the photographed highlights behind the working eyelids.
    vec2 d=vec2(x-31.51,local.y);
    float lid=disc(1.,length(d/vec2(13.977,5.63)),.293);
    lid*=smoothstep(41.,57.,local.z);
    face.rgb=mix(face.rgb,pigment*(.734-.221*exp(-pow(abs(d.y+2.),2.))),lid);
    float dimple=disc(1.,length((vec2(x,local.y)-vec2(35.,-58.))/vec2(2.7,4.7)),.9);
    face.rgb*=1.-.16*dimple*smile;
    #ifdef CABBIE
      // Keep the lip readable below the moustache as the cheeks lift.
      float lip=local.y+64.-.003*x*x+.058*local.x;
      float bow=disc(22.,x,6.)*smoothstep(55.,70.,local.z);
      face.rgb=mix(face.rgb,vec3(.69,.365,.274),bow*.68*disc(3.6,abs(lip+4.),2.7));
      face.rgb*=1.-.53*bow*disc(1.15,abs(lip),.92);
    #else
      float line=id==0?66.:id==1||id==7?64.:id==2?65.:id==5?69.:67.;
      float curve=id==0?.0021:id==2?-.0023:id==3?-.0015:id==7?-.001:id==5?.0012:.0005;
      float lip=local.y+line-curve*x*x+.019*local.x;
      float bow=disc(23.,x,5.)*smoothstep(52.,70.,local.z);
      float cupid=lip+1.24*disc(3.,x,3.);
      face.rgb*=1.-bow*(.28*disc(.8,abs(cupid),.91)+.067*disc(3.,abs(lip-3.),2.));
      face.rgb+=vec3(.026,.013,.013)*bow*disc(2.31,abs(lip+4.),1.97);
    #endif
    return mix(pigment,face.rgb,face.a*style.y/255.);
  }
  vec3 plaid(vec2 point){
    vec2 q=vec2(point.x,local.y+4.*sin(.023*local.x)+1.9*sin(.078*local.z))*.0758;
    #ifdef CABBIE
      if(local.y>900.){
        float x=local.x, y=local.y;
        float bias=sin(.017*x+.018*y);
        q=vec2(x+.17*(local.z-145.)-18.+3.*bias,
          y+.21*(local.z-145.)+6.*bias-1311.)*vec2(.064,.068);
      }else{
        q=vec2(5.*atan(local.x,local.z),.068*(local.y+.17*local.z));
      }
    #endif
    vec2 df=max(vec2(.007),fwidth(q));
    vec2 checks=smoothstep(-df,df,sin(q));
    checks=mix(checks,vec2(.5),smoothstep(.49,2.91,df));
    float lum=checks.x+checks.y;
    vec3 col=mix(vec3(.166,.224,.364),vec3(1.),lum*.507);
    #ifdef CABBIE
      col=mix(vec3(.205,.292,.49),vec3(1.),lum*.5);
      col*=1.-.08*checks.x*(1.-checks.y);
    #endif
    vec2 seam=1.-smoothstep(.051-df,.051+df,abs(abs(sin(q))-.246));
    seam*=1.-smoothstep(.063,.5,df);
    vec2 line=1.-smoothstep(.037-df,.037+df,abs(cos(q)));
    line*=1.-smoothstep(.078,.54,df);
    col*=1.-.492*max(seam.x,seam.y);
    col+=vec3(.173,.128,.076)*max(line.x,line.y);
    return col;
  }
  vec3 roomLight(vec3 n,float depth){
    int floorId=int(clamp(1.+floor((world.y-4.065)/3.15),0.,3.));
    int row=2*int(clamp(floor((17.-world.z)/10.),0.,3.))+int(world.x>10.)+8*floorId;
    float upstairs=step(1.,float(floorId));
    float floorY=upstairs*(4.1+3.15*float(floorId-1));
    vec4 room=texelFetch(lamps,ivec2(8,row),0),recess;
    float hall=hallShare(world,n,depth,row,recess);
    LampField field=sampleLamps(world,n,vec3(0.),floorY,row,hall);
    float globe=hall>0.?hallLight(world,n,depth,row,recess):0.;
    float spill=hall<1.&&room.x>.5?throughDoor(world,n,floorY,row):0.;
    float indirect=lampReturn(mix(room.y,.1*room.x,hall),upstairs,.5+.5*n.y,field.bounce,hall);
    vec3 lampsHere=lampTint(row%8,upstairs)*(mix(field.direct+spill,globe,hall)*mix(lampGain,1.3,hall)+indirect*lampGain);
    float practical=lampGain/(1.+.81*max(0.,exposure*lampGain-1.55));
    lampsHere+=(vec3(1.36,.971,.466)*field.warm+vec3(1.24,.682,.32)*field.warmReturn)*practical*(1.-hall);
    float glass=exp(-.41*max(depth,0.))*(.553+.39*max(0.,-n.x*sign(world.x))+.17*n.y);
    vec3 sky=vec3(.61,.68,.78)*(glass*windowGain+.42*dayFill)*(1.-hall);
    // Keep the silhouette of a hidden figure legible in an unlit flat.
    return eyeWhite*(vec3(.141,.133,.126)+.047*n.y+sky+lampsHere/(1.+.39*lampsHere));
  }
  // Local distances follow the eyes, nose and smile when the head rotates.
  // Keep pigmentation separate from the skylight reaching each feature.
  vec3 skinDetail(vec3 col, int id, vec3 grainFine){
    float x=abs(local.x), y=local.y;
    float front=smoothstep(21.,61.,local.z);
    float age=id==2||id==7?1.:id==6?.77:id==3?.61:.22;
    float orbit=x-31.5;
    float lids=disc(17.,abs(orbit),6.);
    float hollow=disc(1.,length(vec2(orbit/22.,(y-3.)/13.)),.6);
    float under=disc(1.,length(vec2((orbit-3.)/19.,(y+10.)/7.)),.45);
    float crease=y+11.-.013*orbit*orbit+.4*grainFine.b;
    float bags=disc(.75,abs(crease),.98)+.54*disc(.6,abs(crease+4.6),1.);
    float lid=disc(.87,abs(y-7.45+.01*orbit*orbit),1.25);
    float corner=disc(4.2,abs(x-25.),2.)*disc(5.,abs(y+66.),3.);
    float fold=disc(1.41,abs(x-19.81+(y+43.)*.491+.87*grainFine.b),1.58)*disc(13.,abs(y+54.),8.);
    float socket=.109*hollow+.087*under+.16*corner;
    float thin=(lids*(.21*lid+.26*age*bags)+(.25*age+.08)*fold);
    float side=disc(14.,abs(x-54.),6.);
    float yFan=y+.23*(x-47.)+.8*grainFine.b;
    float fan=side*disc(8.,abs(yFan+1.),5.)*sin(yFan*1.7+.27*local.x);
    float forehead=disc(10.,abs(y-33.),8.)*disc(39.,x,12.);
    float furrow=sin(.78*y+.00073*x*x+grainFine.b);
    float fine=1.-smoothstep(.45,2.6,fwidth(y));
    col*=1.+front*(fine*(age*(.127*fan+.063*forehead*furrow)-thin)-socket);
    float blush=disc(1.,length(vec2((x-41.)/22.,(y+27.)/17.)),.62);
    float nose=disc(17.,x,5.)*disc(8.,abs(y+34.),7.);
    col*=1.+front*(blush+nose)*vec3(.012,-.032,-.024);
    // Short whiskers run down and outward from the corners of the mouth.
    bool darkBeard=id==1||id==4;
    if(darkBeard||id==7||id==6){
      float edge=-y+max(0.,x-17.)*.57;
      float beard=smoothstep(darkBeard?58.:67.,78.,edge+grainFine.r*7.)*smoothstep(-13.,39.,local.z);
      float lip=disc(23.,x,5.)*disc(7.,abs(y+64.),3.);
      beard*=1.-lip;
      vec2 uv=vec2(local.x*.73+(y+60.)*.21*sign(local.x),y*.289);
      float px=fwidth(uv.x)*.39;
      float strands=fuzz(uv,px)+fuzz(uv+vec2(.5,.45),px);
      float whisker=texture2D(grain,vec2(local.x*.012,y*.003+.031*sin(.05*x))).g;
      float density=beard*(.62+.66*whisker);
      vec3 tint=darkBeard?vec3(.696,.709,.728):id==7?vec3(1.13,1.14,1.13):vec3(.91,.95,.97);
      col*=mix(vec3(1.),tint,density);
      float silver=(id==7?.13:id==6?.08:.02)*smoothstep(.46,.91,whisker);
      col+=density*(.41*strands*(1.-smoothstep(.17,.57,px))+whisker)*silver;
      col*=1.-.36*beard*strands*(1.-smoothstep(.18,.67,px));
    }
    float cap=id==1?.36:id==4||id==7?.28:.176;
    col*=1.-cap*smoothstep(-8.,36.,y)*front;
    return col;
  }
  void main(){
    vec3 n=normalize(norm);
    vec3 v=normalize(cameraPosition-world);
    if(dot(n,v)<0.)n=-n;
    vec3 col=pigment;
    vec2 uv=vec2(local.x+.63*local.z, local.y+.16*local.z);
    vec3 thread=texture2D(grain,uv*.0028).rgb;
    vec3 tooth=texture2D(grain,uv*.0091).rgb-.5;
    float catchLight=0.;
    float nap=.084;
    int kind=int(floor(style.x+.5));
    // Face IDs share the existing packed finish channel with the wardrobe.
    bool portraitSkin=kind>=24;
    int id=kind-24;
    bool skin=portraitSkin||kind==8||kind==23;
    bool hair=kind==4||kind==6;
    float fibre=0.;
    float along=0.;
    float fleece=0.;
    if(kind>=15&&kind<=20){
      float i=float(kind-15);
      vec2 cell=vec2(mod(i,3.),1.-floor(i/3.));
      col*=texture2D(personal,(cell+clamp(coord,.006,.994))/vec2(3.,2.)).rgb;
    }else if(kind==21){
      col*=1.+.45*(thread.g-.5)+.539*tooth.r;
      n=normalize(n+.291*tooth);
    }else if(kind==7)col=eye(catchLight);
    else if(skin){
      if(portraitSkin)col=skinDetail(complexion(id),id,tooth);
      vec3 pore=texture2D(grain,uv*.0039).rgb-.5;
      col*=1.+tooth.b*.082+pore.g*(portraitSkin?.145:.082);
      n=normalize(n+tooth*.058+pore*.067);
    }else if(hair){
      vec2 lock=coord;
      float seed=style.y;
      if(kind==6){
        lock.x+=.027*sin(seed+coord.y*8.)+.038*sin(seed*.61+coord.y*4.);
        vec2 p=lock*vec2(.491,.061)+seed*.1871;
        vec3 grain0=texture2D(grain,p).rgb;
        // The cross product of the UV gradient and surface gives the
        // direction along the lock. Use it to stretch highlights across it.
        vec3 tangent=dFdx(world)*dFdy(coord.x)-dFdy(world)*dFdx(coord.x);
        tangent*=inversesqrt(max(dot(tangent,tangent),1.e-18));
        along=dot(tangent,normalize(v+sun));
        float freq=lock.x*39.71+.459*sin(seed*.323+coord.y*10.);
        float fine=sin(freq)*(1.-smoothstep(.23,4.38,fwidth(freq)));
        float strand=grain0.g+grain0.r*.72+.165*fine;
        float tip=smoothstep(.53,1.,lock.y);
        float edge=smoothstep(.48,.998,abs(coord.x*2.-1.));
        float feather=.247+.528*tip+.269*edge;
        if(strand<feather)discard;
        float root=.72+.28*smoothstep(.0,.42,lock.y);
        col*=(.173+.897*strand)*root;
        fibre=.45+.47*strand;
        n=normalize(n+.189*(grain0-.5));
      }else{
        vec2 p=uv*vec2(.01,.0016)+.032*sin(local.y*.049);
        fibre=texture2D(grain,p).g;
        col*=.711+.52*fibre;
      }
    }else if(kind==13||kind==14){
      float dust=1.-smoothstep(-79.,-50.,local.y);
      vec2 seam=vec2(local.z+.417*local.x,local.y);
      vec3 grain2=texture2D(grain,seam*.0034).rgb;
      float scuff=disc(.11,abs(grain2.g-.65),.01);
      n=normalize(n+.25*(grain2-.5)+.193*tooth);
      col*=1.+.093*(scuff-.49)+.187*(grain2.g-.531);
      col=mix(col,vec3(.491,.415,.331)*grain2,clamp(dust*(.673*grain2.r+.114),0.,1.));
    }else if(kind==3||kind==1||kind==10||kind==12){
      if(kind==1)col*=plaid(vec2(local.x+.42*local.z,local.y));
      vec2 weave=uv*vec2(5.2,6.3);
      vec2 seersucker=sin(weave)*(1.-smoothstep(.2,2.8,fwidth(weave)));
      col*=1.+.067*(seersucker.x+seersucker.y)+.183*(thread.b-.5);
      if(kind==12){
        float ridge=floor(uv.x*.132);
        float cross=uv.y+mix(-1.,1.,mod(ridge,2.))*uv.x;
        float band=3.318*cross;
        float draw=1.-smoothstep(.721,3.57,fwidth(uv)*3.318).x;
        float stripe=cos(uv.x*.828);
        float yarn=cos(band)*draw*.242+.074*stripe;
        col*=1.+yarn+.31*tooth.g;
        n=normalize(n+vec3(yarn*.48,tooth.b*.114,-.08*yarn));
      }
      if(kind==10){
        float angle=atan(local.x,local.z+16.);
        float rib=angle*149.+.22*sin(uv.y*2.39);
        float detail=1.-smoothstep(.42,3.33,fwidth(rib));
        col*=1.+.217*cos(rib)*detail;
        n=normalize(n+vec3(.151*sin(rib),0.,.077*cos(rib))*detail);
      }
      // Warp and weft wear differently along a fold. Sample yarn at
      // two scales, attenuating the diagonal twill as its spacing shrinks.
      vec2 clothUv=vec2(uv.x+.17*uv.y,uv.y-.29*uv.x);
      vec3 yarn=texture2D(grain,clothUv*vec2(.0021,.00068)).rgb-.5;
      float bias=2.67*clothUv.x+1.47*clothUv.y+3.1*yarn.b;
      float twill=sin(bias)*(1.-smoothstep(.61,3.05,fwidth(bias)));
      col*=1.+.24*yarn.g+.087*yarn.b+.053*twill;
      fleece=.058;
      n=normalize(n+.123*tooth+.128*yarn);
      nap=.131;
    }
    col*=1.+(thread.r+thread.g-1.)*nap+tooth.g*.071;

    float sky=0.;
    for(int j=0;j<2;j++){
      float w=shareOfSun(j);
      if(w==0.)continue;
      vec3 p=sunPoint(world,j);
      for(int i=0;i<8;i++){
        float a=float(i)*2.39996;
        vec2 d=vec2(cos(a),sin(a))*sqrt(float(i)+.1)*.00043;
        sky+=step(p.z-.00079,texture2D(shadowMapTex,sunUV(p.xy+d,j)).r)*.125*w;
      }
    }
    float depth=max(-world.x-4.,world.x-15.35);
    float inside=smoothstep(-.48,.958,depth)*(1.-smoothstep(13.39,13.61,world.y))*(1.-smoothstep(10.93,11.338,depth));
    sky*=1.-inside;
    float lit=dot(n,sun);
    vec3 amb=mix(vec3(.482,.398,.342),vec3(.912,.945,1.011),n.y*.5+.5);
    // Cool sky fill and the same backlight as the pavement. No fixed
    // front light on a face when the sun is behind the walker.
    amb*=mix(skyHue*(.68+.27*skyGain),vec3(1.),night);
    sky*=min(1.,sunGain/1.65);
    float sheen=pow(1.-clamp(dot(n,v),0.,1.),3.);
    vec3 warm=vec3(1.,.739,.491);
    amb+=warm*sunHue*sky*max(lit,0.)*1.09;
    // After dark the street's own light (night.js), not the day's.
    float dark=night*(1.-inside);
    amb=amb*(1.-.9*dark)+streetNightLight(world,n,streetGlow,night)+vec3(.066,.056,.05)*dark;
    sky*=1.-.9*dark;
    if(inside>.01)amb=mix(amb,roomLight(n,depth),inside);
    if(world.y< -3.45){
       sky=.0;
       amb=vec3(.646,.618,.569)+vec3(.557,.563,.492)*max(0.,dot(n,normalize(vec3(-.756,.892,.225))));
       amb+=vec3(.184,.206,.238)*smoothstep(.04,.955,-n.x);
    }
    // Broad sky reflection on the planes exposed to the hemisphere.
    // Stronger rolloff below the cheek, eaves of collars and inside folds.
    float up=clamp(.5+.5*n.y,0.,1.);
    float textile=kind==1||kind==3||kind==10||kind==12?1.:0.;
    float shape=skin?.57:hair?.54:textile;
    float outdoors=(1.-inside)*(1.-night)*step(-3.45,world.y);
    amb*=1.+shape*(up-.57)*.65*(.29+.71*outdoors);
    if(portraitSkin||kind==7)amb+=vec3(.058,.056,.053)*dark;
    float halfDot=clamp(dot(n,normalize(sun+v)),0.,1.);
    float highlight=pow(halfDot,31.);
    #ifdef CABBIE
      if(skin){
        // A broad, low-intensity reflection on exposed skin.
        float gloss=pow(halfDot,16.)*.17*sky;
        col+=vec3(.95,.73,.56)*gloss;
        col*=.79+.23*max(0.,dot(n,v));
      }
    #endif
    if(skin||kind==7){
      float soft=.39*sky*(max(.0,(lit+.43)*.71)-max(lit,0.));
      amb+=vec3(.768,.335,.166)*(.091+soft+sheen*(.18+.327*sky));
      amb+=vec3(.033,.028,.017)*max(0.,-n.y);
      float softbox=pow(max(0.,dot(n,normalize(vec3(.4,.93,.1)+v))),24.);
      col*=amb;
      col+=vec3(.871,.836,.809)*(.046*(softbox+sheen)+.124*highlight*sky);
      col+=catchLight*vec3(1.,1.03,1.08);
    }else{
      col*=amb;
      if(hair){
        float glint=exp(-26.*along*along);
        float silk=exp(-pow(abs(halfDot-.794)*7.,2.));
        float comb=kind==6?glint*(.52+.48*max(lit,0.)):silk;
        col+=fibre*(warm*sky*comb*.19+vec3(.853,.892,1.)*.064*comb*(1.-dark));
        col+=warm*sheen*(.036+sky*.27);
      }else if(kind==22){
        col+=vec3(.808,.827,.921)*(.18*sheen+.48*sky*highlight+.12*pow(max(n.y,0.),8.));
      }else if(kind==13){
        col+=vec3(.862,.874,.931)*(.082*sheen+.18*sky*highlight+.054*pow(max(n.y,0.),8.));
      }else if(kind==11){
        vec3 reflectDir=reflect(-v,n);
        float horizon=smoothstep(-.04,.06,reflectDir.y);
        col*=.504+horizon*.643+sheen*.73;
        col+=vec3(.806,.851,.926)*(.212*horizon+sky*highlight);
      }else{
        float grazing=pow(1.-clamp(dot(n,v),0.,1.),1.84);
        col+=warm*(.163*sky+.031)*sheen;
        col+=fleece*(amb+.48*sky)*grazing*(.57+up);
        col+=sky*warm*highlight*.06;
      }
    }
    if(kind==17)col=mix(col,pigment*texture2D(personal,(vec2(2.,1.)+clamp(coord,.006,.994))/vec2(3.,2.)).rgb,.72);
    col*=mix(.797,1.,smoothstep(0.,.181,world.y));
    col*=mix(1.,min(exposure,1.86)*.916,inside);
    #ifdef CABBIE
      // The brim shades the sockets. Let the cheek and bridge catch light.
      if(portraitSkin || kind==7){
        float front=smoothstep(5.,60.,local.z);
        float brow=smoothstep(-12.,32.,local.y)*front;
        col*=1.-.46*brow;
        if(portraitSkin){
          float x=abs(local.x), y=local.y;
          float beard=smoothstep(67.,87.,-y+.42*max(0.,x-17.))*smoothstep(-22.,50.,local.z);
          float whisker=texture2D(grain,vec2(x*.012,y*.004+.04*sin(.053*x))).g;
          col=mix(col,col.bgr,.045);
          col*=vec3(.934,1.013,.983)*(1.-beard*(.083+.23*(whisker-.5)));
          col+=beard*vec3(.134,.135,.13)*smoothstep(.71,.94,whisker);
          // Shallow creases fan out from the corners of the lower lids.
          float fan=disc(13.,abs(x-55.),6.)*disc(9.,abs(y+3.),5.);
          float lines=sin((y+4.+.2*(x-46.)+.24*tooth.g)*1.9);
          col*=1.+.092*fan*lines*(1.-smoothstep(.6,2.,fwidth(y)))*front;
        }
      }
      if(kind==12){
        col*=.75+.137*smoothstep(26.,91.,local.y);
      }
      if(kind==23){
        float a=atan(coord.x-.5,coord.y-.5);
        float y=style.y*(389./255.)-265.;
        vec2 p=vec2(a*9.+.025*y+.26*sin(.056*y+3.*a),y*.061+1.3*sin(3.*a+.019*y));
        float px=fwidth(p.x)*.52;
        float strands=fuzz(p,px)+fuzz(p*vec2(1.23,.96)+vec2(.066*y,1.74),px*1.23);
        float fade=(1.-smoothstep(.07,.39,px))*smoothstep(-265.,-233.,y);
        float hollow=disc(16.,abs(y-6.+6.*coord.x),12.)*smoothstep(.58,.94,coord.y);
        float wrist=disc(8.,abs(y+234.+7.*coord.y),8.);
        col*=vec3(.935,.927,.931)*(1.-.24*strands*fade-.133*hollow-.094*wrist);
      }
      if(kind==8){
        col*=vec3(.926,.934,.951)*(1.+.07*(thread.g-.5)+.08*tooth.b);
        if(local.y>1400.){
          float throat=disc(58.,abs(local.x),20.)*smoothstep(0.,61.,local.z);
          col*=1.-.32*throat*smoothstep(1475.,1538.,local.y);
        }
      }
      if(kind==1){
        col*=vec3(.92,.921,.968)*(1.+.121*tooth.b+.101*tooth.g);
        col*=.82+.21*max(dot(n,v),0.);
        if(local.y>980. && local.z>90.){
          float inset=abs(local.x);
          float under=disc(1.,length(vec2((inset-87.)/46.,(local.y-1450.)/31.)),.56);
          float seam=disc(12.,inset,6.)*disc(212.,abs(local.y-1182.),24.);
          col*=1.-.23*under-.22*seam;
        }
      }
    #else
      if(portraitSkin||kind==7){
        float x=abs(local.x),y=local.y;
        if(kind==7)col*=1.-.18*smoothstep(-6.,7.,y);
        else {
          float cheek=disc(1.,length((vec2(x,y)-vec2(38.,-27.))/vec2(21.,17.)),.84);
          col=mix(col,vec3(dot(col,vec3(.32,.54,.14))),.113);
          col*=mix(vec3(.928,.966,1.02),vec3(.95,.962,.983),cheek);
          col*=1.-.18*smoothstep(14.,49.,y)-.18*smoothstep(76.,122.,-y);
        }
      }
      if(kind==8){
        col*=vec3(.803,.798,.805)*(.771+.245*max(0.,dot(n,v))+.08*tooth.g);
        col=mix(col,vec3(dot(col,vec3(.3,.52,.18))),.148);
        if(local.y>1400.){
          // The jaw shades the throat, leaving the nape exposed.
          float throat=smoothstep(-18.,52.,local.z-.35*(local.y-1514.));
          col*=1.+(.15-.46*throat)*smoothstep(1471.,1540.,local.y);
        }
      }
      if(kind==3||kind==10){
        col*=.83+.12*max(0.,dot(n,v))+.137*tooth.g;
        col=mix(col,vec3(dot(col,vec3(.31,.55,.14))),.097);
        col+=vec3(.032,.029,.025)*pow(1.-clamp(dot(n,v),0.,1.),2.);
      }
      if(hair)col*=.83+.17*max(dot(n,v),0.);
    #endif
    float peak=max(col.r,max(col.g,col.b));
    if(peak>.925)col*=mix(peak,.925+.075*(1.-exp(-10.*(peak-.925))),.82)/peak;
    col=mix(col,vec3(.912,.746,.561),1.-exp(-.006*max(0.,length(cameraPosition-world)-5.)));
    gl_FragColor=vec4(col,1.);
  }`;
  return m;
}
