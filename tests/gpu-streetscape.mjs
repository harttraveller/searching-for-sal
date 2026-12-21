import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createStreetscape,probeCameras,probeSize,probeLevels} from '../src/gpu/streetscape.js';
import {modeOf} from '../src/gpu/scene.js';

// Hardware face selection and coordinates in +X, -X, +Y, -Y, +Z, -Z order.
function lookup({x,y,z}) {
  const ax=Math.abs(x), ay=Math.abs(y), az=Math.abs(z);
  if (ax>ay && ax>az) return x>0 ? [0,-z/ax,-y/ax] : [1,z/ax,-y/ax];
  if (ay>az) return y>0 ? [2,x/ay,z/ay] : [3,x/ay,-z/ay];
  return z>0 ? [4,x/az,-y/az] : [5,-x/az,-y/az];
}
test('same rays hit all six faces as the WebGL CubeCamera, including edges and poles',()=>{
  const gl=new T.CubeCamera(.125,395,null);
  gl.position.set(5.6,1.81,-.2);
  gl.updateMatrixWorld();
  gl.coordinateSystem=T.WebGLCoordinateSystem;
  gl.updateCoordinateSystem();
  const native=probeCameras();
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' vs '+b);
  const origin=gl.position;
  for (const face of gl.children) {
    for (const x of [-.999,-.52,0,.35,.999]) for (const y of [-.998,-.28,0,.67,.998]) {
      const point=new T.Vector3(x,y,.71).unproject(face);
      const ray=point.clone().sub(origin);
      const [side,s,t]=lookup(ray);
      assert.equal(gl.children[side],face);
      near(x,s); near(y,t);
      ray.x=-ray.x;
      const [layer,u,v]=lookup(ray);
      const projected=point.project(native[layer]);
      near(projected.x,u);
      near(-projected.y,v);
      near(projected.z,.71);
    }
  }
  assert.equal(probeSize,384);
  assert.equal(probeLevels,9);
});

test('car paint, mirrors, glass and non-car transparent surfaces retain separate identities',()=>{
  const ids = {
    AUTO:35, MIRROR:36, ENAMEL:37, GLASS:38, GLAZE:39, WIRED:40, BOTTLEGLASS:6, METAL:14,
    TAPWATER:41, SIDEWALL:42, VINYL:43, FIRE:44, PROJECTED:45, CINEMA:46, WARMPOOL:47,
    LIGHTGAP:48, SCAR:49, ENGINEOIL:50, GEAROIL:51,
  };
  for(const [name,id] of Object.entries(ids)) {
    assert.equal(modeOf({defines:{[name]:1}}),id);
  }
});

function stage(t) {
  if (!globalThis.GPUTextureUsage) {
    globalThis.GPUTextureUsage={TEXTURE_BINDING:4,COPY_DST:2};
    t.after(()=>delete globalThis.GPUTextureUsage);
  }
  let step=0, captures=0, destroyed=0, active=false, shadowPasses=0;
  const hidden={visible:false}, visible={visible:true}, parked={visible:false};
  const sections=[{meshes:[hidden,visible]}];
  const times=[], stamps=[];
  const image={};
  let staging;
  const device={
    createTexture({size,format,mipLevelCount,label}) {
      assert.equal(format,'rgba8unorm');
      assert.deepEqual(size,[mipLevelCount===1?1:384,mipLevelCount===1?1:384,6]);
      const texture = {
        createView({dimension}) {assert.equal(dimension,'cube');return this;},
        destroy(){destroyed++;},
      };
      if(label==='Street staging') staging=texture;
      return texture;
    },
    createCommandEncoder({label}) {
      let copies=0;
      const swap=label==='Streetscape swap';
      return {
        swap,
        copyTextureToTexture(src,dst,size) {
          assert.equal(src.texture,swap?staging:image);
          assert.equal(dst.texture,swap?cube.view:staging??cube.view);
          assert.deepEqual(dst.origin,swap?undefined:[0,0,step%6]);
          assert.equal(src.mipLevel,copies);
          assert.equal(dst.mipLevel,copies);
          assert.deepEqual(size,[384>>copies,384>>copies,swap?6:1]);
          copies++;
        },
        finish() {assert.equal(copies,9);return this;},
      };
    },
    queue:{submit([commands]){
      if(commands.swap) {assert.equal(step,6);assert.ok(!active);return;}
      assert.ok(active); active=false; step++;
    }},
  };
  const state={
    device,revision:0,windy:[],
    textures:{flush:()=>1,flushStartup:async()=>1},
    world:{additions:[1],flush:()=>13},
    sun:{encodeActors(){shadowPasses++;}},
    wind:{
      prepare(){return true;},
      encode(encoder,time,draws){times.push(time);assert.deepEqual(draws,[step]);return 52;},
    },
  };
  let failAt=-1;
  function createView(s,id,w,h) {
    captures++;
    assert.equal(s,state);
    assert.equal(id,'streetscape');
    assert.deepEqual([w,h],[384,384]);
    return {
      image,
      collect(camera,rect,pass,frame) {
        assert.equal(active,false);
        assert.equal(rect,null);
        assert.equal(pass,0);
        assert.equal(camera.fov,90);
        assert.ok(hidden.visible && visible.visible && !parked.visible);
        if(step===failAt) throw Error('capture failed');
        active=true;
        stamps.push(frame);
        state.windy.push(step);
      },
      encode(encoder,common,gain,stats) {
        assert.equal(gain,.8);
        stats.views.push(id);
      },
      destroy(){destroyed++;},
    };
  }
  const cube=createStreetscape(state,'rgba8unorm',createView);
  t.after(()=>{cube.destroy();assert.equal(destroyed,staging?4:3);});
  function capture(frame,seconds,fail=-1,immediate=true) {
    failAt=fail;
    try {
      return cube.capture({time:{value:seconds}},.8,sections,frame,immediate);
    } finally {
      assert.equal(hidden.visible,false);
      assert.equal(visible.visible,true);
      assert.equal(parked.visible,false);
      assert.equal(state.windy.length,0);
      assert.equal(captures,1);
    }
  }
  function captureStartup(frame, seconds, checkpoint) {
    return cube.captureStartup({time:{value:seconds}},.8,sections,frame,async (name, drain)=>{
      assert.equal(hidden.visible,false);
      assert.equal(visible.visible,true);
      assert.equal(parked.visible,false);
      assert.equal(state.windy.length,0);
      assert.equal(captures,1);
      assert.equal(drain,true);
      await checkpoint(name);
    });
  }
  return {capture,captureStartup,state,stamps,times,shadows:()=>shadowPasses};
}
test('each complete update submits six faces at one time, reusing a single view',t=>{
  const {capture,state,stamps,times,shadows}=stage(t);
  for(const frame of [1,623]) {
    const stats=capture(frame,frame*2);
    assert.equal(stats.views.length,6);
    assert.equal(stats.uploaded,6*13);
    assert.equal(stats.mipPasses,6);
    assert.equal(stats.windVertices,6*52);
  }
  assert.equal(new Set(stamps).size,12);
  assert.ok(stamps.every(n=>n>0 && !Number.isInteger(n)));
  assert.deepEqual(times,[...Array(6).fill(2),...Array(6).fill(1246)]);
  assert.equal(shadows(),2);
  assert.equal(state.revision,1);
});

test('a staged cube refreshes moving shadows for each new pose and publishes after six frames',t=>{
  const {capture,times,shadows}=stage(t);
  for(let i=1;i<=6;i++) {
    const stats=capture(i,i*2,-1,false);
    assert.equal(stats.views.length,1);
    assert.equal(stats.done,i===6);
    assert.equal(shadows(),i);
  }
  assert.deepEqual(times,[2,4,6,8,10,12]);
});

test('a failed capture restores section visibility',t=>{
  const {capture}=stage(t);
  assert.throws(()=>capture(4,10,3),/capture failed/);
});

test('startup waits for every face and reproduces the immediate cube using one scratch view',async t=>{
  const {capture,captureStartup,stamps,times,shadows}=stage(t);
  let n=0;
  const stats=await captureStartup(7,3,async name=>{
    assert.equal(name,`Street reflections ${++n}/6`);
    await Promise.resolve();
    assert.equal(stamps.length,n);
  });
  assert.equal(n,6);
  assert.equal(shadows(),1);
  assert.deepEqual(stats,capture(7,3));
  assert.deepEqual(stamps.slice(0,6),stamps.slice(6));
  assert.deepEqual(times,Array(12).fill(3));
});

test('cancelling a startup reflection drain prevents later submissions',async t=>{
  const {captureStartup,stamps,shadows}=stage(t);
  await assert.rejects(captureStartup(7,3,async ()=>{
    if(stamps.length===2) throw Error('Stopped');
  }), /Stopped/);
  assert.equal(stamps.length,2);
  assert.equal(shadows(),1);
});
