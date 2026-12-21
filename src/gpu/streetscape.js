import { PerspectiveCamera } from 'three';

// The original probe in render.js is a 384-square, 90-degree perspective
// view of each face from the centre of Hudson Street. Keep the same range,
// orientation, resolution and mip filter as Three's WebGLCubeRenderTarget.
export const probeSize = 384;
export const probeLevels = 1 + Math.floor(Math.log2(probeSize));
const centre = [5.6, 1.81, -0.2];

export function probeCameras(origin = centre, near = .125) {
  // In a conventional right-handed camera +X looks towards +Z on screen
  // right. A cube lookup expects -Z there. Swap the X cameras and reflect
  // X at lookup, so we keep ordinary triangle winding on all six faces.
  return [[-1,0,0],[1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(([x,y,z])=>{
    const c=new PerspectiveCamera(90,1,near,395);
    c.position.set(...origin);
    if(y) c.up.set(0,0,-y);
    c.lookAt(c.position.x+x,c.position.y+y,c.position.z+z);
    c.updateMatrixWorld();
    return c;
  });
}

// One temporary camera view suffices for every face. Each submission
// orders camera uniforms, sky, wind and instance permutations before
// the next face. The flat painting uses the same pass without a cube.
function recordFace(state, view, camera, faceIndex, common, gain, frame, cube, stats, encodeActors) {
  const { device, world, wind, sun } = state;
  state.windy.length = 0;
  view.collect(camera, null, 0, frame + (faceIndex + 1) / 16);
  stats.uploaded += world.flush();
  if (wind && world.additions.length && wind.prepare(world.additions)) state.revision++;
  world.additions.length = 0;
  const encoder = device.createCommandEncoder({ label: (view.id ?? 'Probe') + ' ' + faceIndex });
  if (encodeActors) sun.encodeActors(encoder);
  if (wind) stats.windVertices += wind.encode(encoder, common.time.value, state.windy);
  view.encode(encoder, common, gain, stats);
  if (cube) {
    for (let level = 0; level < cube.levels; level++) {
      const size = cube.size >> level;
      encoder.copyTextureToTexture(
        { texture: view.image, mipLevel: level },
        { texture: cube.texture, mipLevel: level, origin: [0, 0, faceIndex] },
        [size, size, 1],
      );
    }
  }
  return encoder.finish();
}
function captureFace(state, view, camera, faceIndex, common, gain, frame, cube, stats, encodeActors) {
  const commands = recordFace(state, view, camera, faceIndex, common, gain, frame, cube, stats, encodeActors);
  stats.mipPasses += state.textures.flush();
  state.device.queue.submit([commands]);
}
function probeStats() {
  return {
    views: [], instances: 0, triangles: 0, commands: 0, recorded: 0, bundles: 0,
    uploaded: 0, mipPasses: 0, windVertices: 0,
  };
}
export function captureProbe(state, view, cameras, common, gain, frame, cube) {
  const stats = probeStats();
  try {
    for (let i = 0; i < cameras.length; i++) {
      captureFace(state, view, cameras[i], i, common, gain, frame, cube, stats, !!cube && i === 0);
    }
  } finally {
    state.windy.length = 0;
  }
  return stats;
}

export function probeTarget(device, format, size, label, extraUsage = 0) {
  const levels = 1 + Math.floor(Math.log2(size));
  const texture = device.createTexture({
    label, size: [size, size, 6], format, mipLevelCount: levels,
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | extraUsage,
  });
  return { texture, view: texture.createView({ dimension: 'cube' }), size, levels };
}

export function createStreetscape(state, format, createView) {
  // Streetscape captures only street-visible layer-1 geometry (facades, signs,
  // trees, cars, sky, people), avoiding uploading ~2,300 hidden interior textures.
  const cameras = probeCameras();
  for (const c of cameras) c.layers.set(1);
  const cube = probeTarget(state.device, format, probeSize, 'Street environment');
  const empty = probeTarget(state.device, format, 1, 'Empty environment');
  let scratch,
    staging,
    nextFace = 0;
  function withStreet(sections, draw) {
    const hidden = [];
    try {
      // Restore only street-visible layer-1 section meshes (deck/frontage);
      // hidden interior apartments, cellars and backyards stay culled.
      for (const section of sections) for (const mesh of section.meshes) {
        if (!mesh.visible && (!mesh.layers || mesh.layers.isEnabled(1))) {
          hidden.push(mesh);
          mesh.visible = true;
        }
      }
      scratch ??= createView(state, 'streetscape', probeSize, probeSize);
      return draw();
    } finally {
      state.windy.length = 0;
      for (const mesh of hidden) mesh.visible = false;
    }
  }
  function resetStaging() {
    staging?.texture.destroy();
    staging = null;
    nextFace = 0;
  }
  // No frame samples the first cube until startup completes. Write directly
  // to it, restoring visibility and clearing wind draws before every yield.
  async function captureStartup(common, gain, sections, frame, checkpoint) {
    resetStaging();
    const stats = probeStats();
    for (let i = 0; i < cameras.length; i++) {
      const commands = withStreet(sections, () =>
        recordFace(state, scratch, cameras[i], i, common, gain, frame, cube, stats, i === 0));
      stats.mipPasses += await state.textures.flushStartup(checkpoint);
      state.device.queue.submit([commands]);
      await checkpoint(`Street reflections ${i + 1}/${cameras.length}`, true);
    }
    stats.done = true;
    return stats;
  }
  function capture(common, gain, sections, frame, immediate = true) {
    return withStreet(sections, () => {
      if (immediate) {
        resetStaging();
        const stats = captureProbe(state, scratch, cameras, common, gain, frame, cube);
        stats.done = true;
        return stats;
      }
      // Amortize live hour-class transitions across 6 frames (1 face/frame)
      // into a temporary staging cube, then swap atomically on face 5.
      if (!staging) {
        staging = probeTarget(state.device, format, probeSize, 'Street staging', GPUTextureUsage.COPY_SRC);
        nextFace = 0;
      }
      const stats = probeStats();
      stats.done = false;
      // Each staged face belongs to a new frame. Its moving depth must
      // match the current contact uniforms even though the cube is unfinished.
      captureFace(state, scratch, cameras[nextFace], nextFace, common, gain, frame, staging, stats, true);
      if (++nextFace >= cameras.length) {
        const encoder = state.device.createCommandEncoder({ label: 'Streetscape swap' });
        for (let level = 0; level < cube.levels; level++) {
          const size = cube.size >> level;
          encoder.copyTextureToTexture(
            { texture: staging.texture, mipLevel: level },
            { texture: cube.texture, mipLevel: level },
            [size, size, 6],
          );
        }
        state.device.queue.submit([encoder.finish()]);
        const finished = staging.texture;
        staging = null;
        nextFace = 0;
        state.device.queue.onSubmittedWorkDone?.().then(() => finished.destroy()) ?? finished.destroy();
        stats.done = true;
      }
      return stats;
    });
  }
  function destroy() {
    scratch?.destroy();
    staging?.texture.destroy();
    cube.texture.destroy();
    empty.texture.destroy();
  }
  return { view: cube.view, blank: empty.view, capture, captureStartup, destroy };
}

export const streetscapeWGSL = `
@group(0) @binding(24) var streetscape: texture_cube<f32>;
fn captured() -> bool {return camera.controls.w==0u;}
fn surroundings(r:vec3f,lod:f32) -> vec3f {
  return textureSampleLevel(streetscape,linearTap,vec3f(-r.x,r.y,r.z),lod).rgb;
}
// Project the reflected ray through the street canyon before sampling
// the probe, matching the position-dependent parallax in clearcoat.js.
fn reflectedBlock(p:vec3f,r:vec3f,lod:f32) -> vec3f {
  if (!captured()) {return vec3f(.27,.34,.39);}
  let wall=select(vec3f(-3.89,-.121,-24.),vec3f(15.22,19.,18.),r>=vec3f(0.));
  let t=(wall-p)/select(r,vec3f(.0001),abs(r)<vec3f(.0001));
  let ray=p-vec3f(${centre.join(',')})+r*max(.001,min(t.x,min(t.y,t.z)));
  let trace=(1.-smoothstep(.52,.973,abs(r.z)))*(1.-smoothstep(.397,.882,r.y));
  return surroundings(mix(r,normalize(ray),trace),lod);
}

fn autoGlass(v:Varyings,mode:u32,f:Finish,dir:vec3f,front:bool) -> vec4f {
  let p=v.point;
  let r=reflect(dir,f.normal);
  let rim=pow(1.-saturate(abs(dot(dir,f.normal))),4.);
  let stain=textureSample(grain,repeatTap,vec2f((p.x+p.z)*5.4,p.y*.183)).r;
  let grit=smoothstep(.647,.86,f.pore.g*.58+stain*.42);
  let side=.5-abs(v.uv-.5);
  let edge=1.-smoothstep(.004,.078,min(side.x,side.y));
  let image=reflectedBlock(p,r,.23+.45*rim+.6*grit);
  if (mode==36u) {return vec4f(image*.923+vec3f(.054)+.028*grit,1.);}
  let light=pow(max(0.,dot(camera.sun.xyz,r)),357.);
  let dust=.063*grit+.045*edge+.052*smoothstep(.61,.835,stain);
  var opacity=.46+.362*rim+.51*dust;
  var color=mix(vec3f(.016,.043,.054),image*vec3f(.844,.954,1.),.476+.475*rim);
  color=mix(color,vec3f(.671,.65,.52),dust);
  color+=vec3f(1.,.782,.46)*light*.728;
  if (!front) {opacity=.594; color=vec3f(.041,.055,.064);}
  return vec4f(color,select(.817,opacity,camera.eye.w==0.));
}

fn enamel(p:vec3f,dir:vec3f,f:Finish,light:vec3f,lampsOut:vec3f,ao:f32,shade:f32,inside:f32) -> vec3f {
  let r=reflect(dir,f.normal);
  let rim=pow(1.-saturate(abs(dot(dir,f.normal))),3.7);
  let thickness=1.-smoothstep(.094,.372,p.y);
  let mud=saturate(.143-p.y+.261*thickness+.117*f.detail+.112*f.fine+.143*(f.g.r-.5));
  let speckle=smoothstep(.604,.731,f.pore.r*.422+.3*f.detail+.578*f.g.g);
  let salt=thickness*(.27+.67*speckle);
  let nightDim=1.-.85*camera.flags.w*(1.-inside);
  let lacquer=reflectedBlock(p,r,.424+1.85*salt)*nightDim+lampsOut*.12;
  var col=f.albedo*(light*.921+.039)*mix(.369,1.,ao);
  col+=vec3f(1.,.83,.59)*pow(max(0.,dot(r,camera.sun.xyz)),171.)*shade;
  col=mix(col,lacquer*vec3f(1.,.987,.938),(.167+.54*rim)*(1.-.661*salt));
  col+=vec3f(.083,.086,.09)*rim;
  col=mix(col,vec3f(.334,.286,.234)*light,clamp(.656*mud+salt*.54,0.,.832));
  return col*(1.+.037*f.detail+.036*f.fine+.139*speckle*salt);
}

fn alloyImage(p:vec3f,ray:vec3f,grit:f32,depth:f32) -> vec3f {
  if (!captured() || depth>=0.) {return vec3f(0.);}
  var image=surroundings(ray,.831+grit*.754);
  image=image*(image+.255)*.494;
  // Chrome at the coin return sees only a narrow slot of street.
  if (abs(p.z+9.17)<.047 && p.x<10.606 && p.x>10.438 && abs(p.y-.996)<.053) {
    let opening=smoothstep(.76,.992,ray.x)*(1.-smoothstep(.024,.214,abs(ray.y)));
    let bulb=smoothstep(.625,1.,dot(ray,normalize(vec3f(.16,.7,.78))));
    image=image*(.025+.94*opening)+vec3f(.42,.243,.093)*bulb;
  }
  return image;
}

fn kerbMetal(p:vec3f,f:Finish,dir:vec3f,depth:f32,inside:f32,shade:f32,sunSpec:f32,
             dist:f32, lamp:f32, roomFill:f32, color:vec3f) -> vec3f {
  let n=f.normal;
  let r=reflect(dir,n);
  let fresnel=pow(1.-saturate(abs(dot(n,dir))),3.);
  var col=color+(vec3f(.21,.15,.13)*fresnel+smoothstep(.63,.82,f.g.r)*vec3f(.07,.039,.018))*(1.-inside*.51);
  col+=pow(max(0.,dot(r,camera.sun.xyz)),29.)*vec3f(1.,.656,.338)*.62*shade*sunSpec;
  if (inside>.01) {
    // Reflect the bank of windows, the switched lights and the work
    // surface. At close range, resolve each as a band in turned metal.
    let look=vec3f(-r.x*sign(p.x),r.y,r.z);
    let front=smoothstep(.25,.81,look.x);
    let slash=(1.-smoothstep(.02,.23,abs(look.y+.091)))*.216;
    let strip=1.-smoothstep(.186,.294,abs(fract(look.z*2.418)-.5));
    var panel=vec3f(.61,.728,.867)*front*(1.-smoothstep(.236,.521,abs(look.y-.112)))*(.196+strip*.682+slash);
    let flank=pow(max(0.,dot(r,normalize(vec3f(-.416,.733,.551)))),26.);
    let day=lamps.hour.x/1.1;
    let onLamps=smoothstep(0.,.004,roomFill);
    panel*=day;
    panel+=day*vec3f(.26,.51,.92)*smoothstep(.3,.96,look.x)*(.25+1.27*fresnel);
    panel+=day*vec3f(.19,.51,.95)*fresnel*smoothstep(.05,.78,-n.x*sign(p.x));
    let polish=vec3f(1.,.59,.24)*flank*onLamps*.21;
    let lustre=normalize(f.albedo+.002);
    col=col*(1.-.38*inside)+inside*(.29+.71*lustre)*(panel+polish)*(.46+.94*fresnel+lamp*.256);
    if (dist<.399) {
      let seen=max(day,onLamps);
      let table=1.-smoothstep(-.15,.037,r.y);
      let bench=p.y<1.75 && p.z< -14. && p.x>15.34;
      let cabinet=abs(p.z-8.3)<2.3 && p.x< -4. && p.y>10.36 && p.y<11.9;
      let shelter=cabinet || (p.y>7.22 && p.y<7.46 && p.x< -6.);
      let timber=mix(vec3f(.197,.114,.074),vec3f(.26,.17,.116),smoothstep(.043,.71,r.x));
      let floorTint=select(select(timber,vec3f(.231,.098,.072),cabinet),vec3f(.119,.126,.075),bench);
      var room=mix(select(vec3f(.331,.273,.214),vec3f(.208,.131,.096),shelter),floorTint,table)*mix(.1,1.,seen);
      let fixture=smoothstep(.784,.962,dot(r,normalize(vec3f(.26,1.,-.243))));
      let longLight=smoothstep(.29,.472,look.x)*(1.-smoothstep(.042,.185,abs(look.y-.128)));
      let ledge=1.-smoothstep(.001,.043,abs(look.y+.146));
      room+=select(1.,.27,shelter)*vec3f(.93,.97,1.)*(panel+vec3f(1.47*longLight*onLamps+.58*ledge*seen));
      room+=vec3f(1.,.83,.61)*(1.42*fixture*onLamps+1.33*polish);
      let plated=col*.246+(.066+.942*f.albedo)*room*(.77+.381*fresnel);
      col=mix(col,plated,inside*(1.-smoothstep(.065,.399,dist)));
    }
  }
  if (p.x>2.7 && p.x<9.61 && p.y<.191 && p.y> -.107) {
    let slot=smoothstep(.41,.994,abs(r.x))*(1.-smoothstep(.031,.329,abs(r.y+.078)));
    let bounce=vec3f(.051,.068,.097)*(1.-smoothstep(.187,.934,r.y));
    col=col*(.74+.156*f.g.r+.095*f.detail)+f.albedo*(bounce+vec3f(.474,.389,.25)*slot);
    col+=vec3f(.069,.082,.094)*fresnel;
  }
  let probe=(1.-smoothstep(1.9,4.1,p.y))*(1.-smoothstep(-.25,.08,depth))*smoothstep(.19,.35,p.y);
  if (captured() && probe>0.) {
    let image=surroundings(r,3.2);
    col=mix(col,col*(.91+.15*image)+image*image*(.042+.137*fresnel),probe);
  }
  return col;
}
`;
