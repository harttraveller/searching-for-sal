import * as T from 'three';
import { add, ball, group, line, shapes } from '../render.js';
import { loft, pipe } from './profiles.js';
import { cutout } from './miniatures.js';

// Continuous two-sided strips for curls of paper-thin material.
export function ribbon(id, n, edge, tint) {
  if (!shapes[id]) {
    const xyz=[], index=[], uv=[];
    for(let i=0;i<=n;i++) {
      for(const side of [0,1]){
        xyz.push(...edge(i/n,side));
        uv.push(i/n,side);
      }
      if(i){
        const j=2*i;
        index.push(j-2,j-1,j,j,j-1,j+1);
      }
    }
    const g=new T.BufferGeometry();
    g.setIndex(index);
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    shapes[id]=g;
  }
  add(id,0,0,0,1,1,1,tint,'white',0,0,0,'petal');
}

export function fluff(x,z,size,tint) {
  const yarn=pipe('dustFilament',Array.from({length:32},(_,i)=>{
    const a=i*.84;
    return [.52*Math.sin(1.4*a),.36+.305*Math.cos(a*.77),.68*Math.cos(.54*a)];
  }),.033,60,4);
  for(let i=0;i<3;i++){
    const f=size*(1-.16*i);
    add(yarn,x,0,z,f,f,f,i===2?0xbfb5a7:tint,'white',0,x*36+z*12+i*2.1,0,'petal');
  }
}

export function pinProfile() {
  return loft('pinsPoint',[[-.5,.5],[.379,.5],[.42,.44],[.5,0]],10);
}

// Insect proportions in millimetres, head towards +x.
function limb(points, radius, tint) {
  for(let i=1;i<points.length;i++)
    line(...points[i-1],...points[i],radius*(1.28-.22*i),tint,'pole','white','petal');
}
export function insectFeet(tint,h=.51){
  for(const s of [-1,1]) for(const k of [-1,0,1]){
    const u=k*.85+.14*s;
    limb([[k*.28,h,.13*s],[k*.5,h+.19,s*.67],[u,.08,s*1.13],[u+.17*k,.025,s*1.34]],.055,tint);
  }
}
export function pavementAnt(){
  const c=0x301e13;
  group(0,0,0,0,()=>{
    const body=loft('tetramorium',[[-1.91,0],[-1.71,.34],[-1.3,.49],[-.98,.48],[-.65,.275],[-.57,.127],[-.48,.16],[-.36,.1],[-.17,.25],[.19,.29],[.4,.325],[.52,.16],[.69,.145],[.75,.34],[1.21,.39],[1.49,.26],[1.54,0]],10);
    add(body,0,.56,0,1,1,.91,c,'white',0,0,-Math.PI/2,'petal');
    insectFeet(c);
    for (const s of [-1,1]){
      ball(1.16,.68,.308*s,.133,.144,.085,0x100e0c,'white','porcelain');
      limb([[1.32,.73,s*.16],[1.58,1.12,s*.53],[2.1,.94,s*.64],[2.4,.81,s*.59]],.044,c);
      limb([[1.43,.5,.18*s],[1.73,.46,.13*s],[1.91,.51,.04*s]],.076,c);
    }
  },.001);
}

export function scales(){
  group(0,0,0,0,()=>{
    const contour=[[-4,0],[-3.7,.31],[-2,.68],[0,1.02],[2.4,1.34],[3.42,1.22],[4.24,.68],[4.61,0]];
    add(loft('silverBack',contour,14),0,.62,0,1,1,.46,0xb2b6b6,'white',0,0,-Math.PI/2,'alloy');
    for(let k=0;k<9;k++){
      const r=.43+.112*k;
      add(loft('scaleBand',[[-.5,.91],[-.46,1],[-.32,1],[.5,.97]],12),-3.34+k*.793,.62,0,r,.76,r*.47,k%2?0xa4aaaf:0xb7bdbd,'white',0,0,-Math.PI/2,'alloy');
    }
    group(1.92,0,0,0,()=>insectFeet(0x817a71,.32),1.75);
    for(const s of [-1,1]){
      ball(3.87,.81,s*.69,.29,.23,.21,0x362d26,'white','porcelain');
      limb([[4,.72,s*.45],[5.41,1.04,s*1.32],[7.54,.96,s*2.1],[9.3,.32,s*2.31]],.069,0x817a71);
    }
    for(const s of [-1,0,1]) limb([[-3.3,.62,s*.2],[-5,.55,s*.71],[-7,.39,s*1.2],[-9+.8*s*s,.18,s*1.72]],.087,0x86817b);
  },.001);
}

export function membrane(tint){
  group(0,0,0,0,()=>{
    const border=[[0,0],[.85,-.55],[2.5,-.99],[4.4,-1.12],[5.35,-.94],[6,-.43],[6.15,.09],[5.89,.57],[5.17,.99],[4.32,1.13],[3.05,1.04],[1.67,.66]];
    add(cutout('flyWing',border,.039),0,0,0,1,1,1,tint,'white',0,0,0,'glass');
    for(const path of [[[0,0],[1.53,-.38],[3.44,-.78],[5.35,-.94]],[[0,0],[2.8,.02],[4.18,-.24],[6.11,-.08]],[[.58,.05],[2.47,.45],[4.2,.56],[5.58,.76]],[[2.8,.02],[2.47,.45],[3.05,1.04]],[[4.18,-.24],[4.2,.56]]]){
      limb(path.map(([u,v])=>[u,.045,v]),.032,0x675d53);
    }
  },.001);
}

export function thimbleCase(x,y,z,tint) {
  if(!shapes.percussionThimble) {
    const bands=[[0,0],[0,5.45],[.5,5.93]];
    for(let k=0;k<=16;k++) bands.push([1+k*.9,6+k*.115]);
    bands.push([16,8.45],[17.8,8.58],[18,8.2],[18,7.5],[17.8,7.33],[1,5.3],[1,0]);
    loft('percussionThimble',bands,56);
    const g=shapes.percussionThimble,p=g.attributes.position;
    for(let i=3*56;i<20*56;i++){
      const k=Math.floor(i/56);
      if(k%2===0 && i%2===(k/2)%2)
        p.setXYZ(i,p.getX(i)*.936,p.getY(i),p.getZ(i)*.936);
    }
    g.computeVertexNormals();
  }
  add('percussionThimble',x,y,z,.001,.001,.001,tint,'white',0,0,0,'alloy');
}

export function wickLight(x,y,z,r,color) {
  const fire=loft('cottonFlame',[[-1.4,0],[-1,.63],[-.26,.89],[.35,.7],[1.37,.33,.26],[2.34,0,0,.49]],10);
  add(fire,x,y,z,r,r,r,color,'white',0,0,0,'glow');
}

export function dustTrack(len,wide,tint){
  for (const s of [-1,1]) {
    for(let k=0;k<len/.065;k++){
      const u=k*2.3+s*1.4,jitter=Math.sin(u)*.004;
      const x=s*(wide*.5+.006)+jitter,z=-len*.5+.03+k*.065;
      add('pebble',x,0,z,.014+.008*Math.cos(u),.0006,.091,tint,'white',0,jitter*26,0,'petal');
      if(Math.sin(k*1.5+s)>.24) fluff(x,z+jitter*4,.0025+Math.abs(jitter),tint);
    }
  }
}

// Flat stock cut with a burr, modelled on the surface that it wraps.
export function wrap(name,arc) {
  if(!shapes[name]){
    const g=new T.PlaneGeometry(1,1,20,1),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const t=p.getX(i)*arc;
      p.setXYZ(i,Math.sin(t),p.getY(i),Math.cos(t));
    }
    g.computeVertexNormals();
    shapes[name]=g;
  }
  return name;
}

export function mothScale(){
  return loft('mothScale',[[-.5,0],[-.28,.29,.29],[.32,.5,.5],[.43,.46,.4],[.5,.23,.19],[.5,0]],6);
}
