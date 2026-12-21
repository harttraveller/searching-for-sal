import { lens } from '../../src/lens.js';
import { previewFaces } from '../../src/riders.js';
import { portraitMesh } from '../../src/characters.js';
import './style.css';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { scene, textures, preload, assemble, windClocks, eye, sun } from '../../src/render.js';
import { inkwell } from '../../src/handwriting.js';
import { studioClocks, studioLighting, studioRedraw, solarTime } from '../../src/render.js';
import { createStudio } from './webgpu.js';
import { interactions } from './interact.js';
import { finder } from './finder.js';
import { express } from '../../src/survey.js';
import { everyMover } from '../../src/works.js';
import { wire as wireActions } from '../../src/works.js';
import { lampTable } from '../../src/illumination.js';
import { parking } from '../../src/curb.js';
import { hourUniforms } from '../../src/weather.js';
import { nightTick } from '../../src/night-things.js';
import { catalog } from './catalog.js';

const $ = (id) => document.getElementById(id);
const asset = finder(catalog);
if (asset) await showAsset(asset);

async function showAsset(asset) {
  const params = new URLSearchParams(location.search);
  document.title = asset.name + ' · Asset studio';

  $('shop').textContent = asset.group;
  $('source').textContent = asset.source + (asset.fn ? ' · ' + asset.fn + '()' : '');

  // Use the production geometry, print atlases, shaders and skeletal animation.
  // No street, floor bakes, crowds, mirrors, depth of field or sound loop.
  scene.clear();
  window.art = Object.fromEntries((asset.images ?? []).map((name) => [name, '/' + name + '.webp']));
  await Promise.all([inkwell(), preload()]);
  eye.position.set(0, 1.5, 10); // A fixed observer for the actors' gaze.
  const { pose: actor, drawer } = asset.build() ?? {};
  const portraits = previewFaces(portraitMesh);
  const lamps = lampTable(0);
  assemble();
  // A still preview may render just once. Resolve all deferred inks and art
  // at reading size before the first draw, including sheets on moving parts.
  for (const [name, texture] of Object.entries(textures)) {
    if (texture.userData.ensure || texture.userData.deferredGrow) studioRedraw.get(name)();
  }
  wireActions();
  const sky = asset.id === 'geese' || asset.id === 'airliner';
  const train = asset.id === 'subway' || asset.id === 'subway-car';
  const start = asset.id === 'geese' ? 101 : asset.id === 'airliner' ? 45 : 0;
  const schedule = sky && scene.children.find((m) => m.name.endsWith('schedule'));
  for (const clock of studioClocks) clock.radius = Infinity;
  const anchor = studioClocks[0]?.origin;
  if (!actor && anchor) eye.position.copy(anchor).add(new T.Vector3(0, 2, 6));
  if (asset.id.startsWith('gerbil')) eye.position.set(parking.silver[0], -0.09, parking.silver[1] - 2);
  // The bank draws its interior only while the observer is at the
  // knothole. Studio has no tree, so omit the outdoor occlusion disc.
  const bank = asset.id === 'duet-squirrel-bank:squirrelBank';
  if (bank && anchor) {
    lens.height = 0.08; // The deposit and ledger are available at miniature scale.
    eye.position.copy(anchor).add(new T.Vector3(0.06, 0.01, -0.26));
    for (const mesh of scene.children)
      if (mesh.name === 'duet / squirrel bank' && mesh.visible && mesh.geometry.type === 'CircleGeometry')
        mesh.visible = false;
  }
  // In the world an express section is translated by the renderer. Keep a
  // single car parked for inspection. Run the full train past the same point.
  const travel = asset.id === 'subway';
  const cycle = sky ? 24 : travel ? 8 : 60;
  const movers = everyMover();
  // Remember which doors and sliders changed from their starting position.
  // Restoring a view must never fire a game action or play a sound.
  const initial = movers.map((item) => item.state.goal);
  const changed = new Set((params.get('moved') || '').split(',').filter(Boolean).map(Number));
  movers.forEach((item, i) => {
    if (item !== drawer && !item.locked && changed.has(i)) {
      item.state.s = item.state.goal = 1 - initial[i];
      item.motion.asleep = false;
    }
  });
  const proximity = ['pigeon', 'sparrows', 'squirrel', 'canary', 'hawk', 'raccoon', 'pigeons:pigeons'].includes(
    asset.id,
  );
  let near = false;
  const observer = eye.position.clone();
  function visitor(on) {
    near = on;
    if (on) {
      eye.position.copy(anchor).add(new T.Vector3(0, 1.55, 0.43));
      if (asset.id === 'canary') eye.position.y = 1.55;
    } else eye.position.copy(observer);
    $('approach').textContent = on ? 'Step away' : 'Approach';
  }
  if (proximity && anchor) visitor(params.get('near') === '1');
  const hasClock = studioClocks.length > movers.length;
  // The trailing ant is below ground when the game starts. Begin its
  // individual preview after it has made its way out of the nest.
  function step(t) {
    if(asset.id==='cc-sal-ants:ant')t+=7;
    solarTime.value = start + t;
    if (schedule) schedule.onBeforeRender();
    if (travel)
      for (const mesh of scene.children)
        if (mesh.isMesh) mesh.position.z = express(t < 4 ? t : t - 8) - express(0);
    portraits(t,travel ? express(t<4?t:t-8)-express(0) : 0);
    actor?.(t);
    windClocks(t);
  }
  const pose = actor || hasClock || sky || travel ? step : null;
  // Frame the full range of travel, even if the drawer starts closed.
  if (drawer) drawer.state.s = drawer.state.goal = 1;
  // Show the nocturnal visitor at the time the alley wall is occupied.
  if(asset.id.startsWith('night-things:')){
    hourUniforms.shopOpen.value[2]=hourUniforms.shopOpen.value[4]=0;
    nightTick(2);
  }
  step(0);
  sun.set(-0.45, 0.77, 0.47).normalize();
  studioLighting.lamps.value = lamps;
  studioLighting.grain.value = textures.grain;
  // Isolated assets are always outside the street shadow atlas.
  for (const matrix of studioLighting.sunMatrix.value) matrix.makeScale(0, 0, 0).setPosition(4, 0, 0);
  studioLighting.hazeNear.value = studioLighting.hazeSun.value = 0;
  studioLighting.sunGain.value = 0.88;
  studioLighting.skyGain.value = 1.12;
  studioLighting.shadeCool.value = 0.22;
  // Restore the apartment transform used by the world-space projector.
  if (asset.id === 'homes/bijou:light' || asset.id === 'homes/bijou:bijou') {
    scene.position.set(-4, 4.1, 12);
    scene.rotation.y = Math.PI / 2;
    scene.traverse((mesh) => { mesh.matrixWorldAutoUpdate = true; });
  }
  function measurable(mesh) {
    const m = mesh.material;
    return (
      mesh.visible &&
      m.visible &&
      m.colorWrite &&
      mesh.count !== 0 &&
      !(textures.pool && m.map === textures.pool) &&
      !m.defines?.WARMPOOL &&
      !mesh.geometry.isInstancedBufferGeometry &&
      !mesh.name.includes('contrail')
    );
  }
  const meshes = [];
  const bounds = new T.Box3(),
    lightBounds = new T.Box3();
  let triangles = 0;
  scene.updateMatrixWorld(true);
  scene.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.material.visible) return;
    const m = mesh.material;
    // Isolated train ends need the service layer's headlight shading.
    if (m.defines?.HAZE && asset.id.startsWith('express:')) m.defines.PASSAGE = m.defines.TRAIN = true;
    meshes.push(mesh);
    const geo = mesh.geometry;
    triangles += ((geo.index ?? geo.attributes.position).count / 3) * (mesh.isInstancedMesh ? mesh.count : 1);
    // Ignore light spill when framing a fixture, but keep a light effect
    // inspectable when it is the only thing a builder produces.
    const box = measurable(mesh) ? bounds : lightBounds;
    if (!mesh.visible || !m.colorWrite || mesh.count === 0 || geo.isInstancedBufferGeometry) return;
    const geometry = mesh.isInstancedMesh ? mesh : geo;
    geometry.computeBoundingBox();
    box.union(geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
  });
  if (bounds.isEmpty()) bounds.copy(lightBounds);
  if (bounds.isEmpty()) throw new Error('The asset did not build any visible meshes.');
  if (!Number.isFinite(bounds.min.x + bounds.max.x + bounds.min.y + bounds.max.y + bounds.min.z + bounds.max.z))
    throw Error('The model has non-finite bounds.');
  // A single pile of ant spoil is 30 mm across. Fitting the whole block
  // makes even the densest of these samples disappear between pixels.
  const sampleWidth = {
    'ants:spoil': 0.036,
    'ants:antSpoil': 0.036,
    'ground/kerb:micaFlakes': 0.055,
    'ground/kerb:mossPatches': 0.12,
    'duet-stencil:stencil': 0.21,
  }[asset.id];
  if (sampleWidth) {
    const sample = meshes.find(m => m.isInstancedMesh && m.count && measurable(m));
    if (sample) {
      const matrix = new T.Matrix4();
      sample.getMatrixAt(0, matrix);
      const position = new T.Vector3().setFromMatrixPosition(matrix).applyMatrix4(sample.matrixWorld);
      bounds.setFromCenterAndSize(position, new T.Vector3().setScalar(sampleWidth));
    }
  }
  // Skip particles parked forty metres below the inactive oven and
  // frame small clues independently of their distant effects.
  const detail = {
    'luca/fire:ovenFire': [0, 1.26, 0.19, 2.65],
    'duet-buzzer-note:buzzerNote': [-3.8, 1.06, -14.52, 0.43],
    'duet-prism:prism': [-4.165, 12.253, 2.767, 0.13],
    'owl/stage:board': [-3.18, 1.3, -7.88, 0.67],
  }[asset.id];
  if (detail) bounds.setFromCenterAndSize(new T.Vector3().fromArray(detail), new T.Vector3().setScalar(detail[3]));
  const center = bounds.getCenter(new T.Vector3());
  const size = bounds.getSize(new T.Vector3());
  const scale = Math.max(size.x, size.y, size.z);
  const camera = new T.PerspectiveCamera(32, 1, scale / 300, Math.max(scale * 100, sky ? 900 : 0));
  const controls = new OrbitControls(camera, $('view'));
  controls.minDistance = scale * 0.02;
  controls.maxDistance = scale * 18;
  const grid = new T.GridHelper(scale * 4, 40, 0x9297a3, 0x697482);
  grid.position.copy(center);
  grid.position.y = bounds.min.y - scale * 0.001;
  const renderer = await createStudio($('view'), scene, studioLighting, textures, grid);
  const colors = [0x353941, 0xe2e1dc, 0x121519];
  let background = 0,
    time = 0,
    playing = false,
    dirty = true;
  function resize() {
    const { clientWidth: w, clientHeight: h } = $('view');
    const ratio = Math.max(1, Math.min(2, Math.sqrt(4e6 / (w * h))));
    $('view').width = Math.max(1, Math.floor(w * ratio));
    $('view').height = Math.max(1, Math.floor(h * ratio));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  resize();
  window.addEventListener('resize', resize);
  controls.addEventListener('change', () => {
    dirty = true;
  });
  const mobile = !!(
    pose &&
    (proximity ||
      sky ||
      travel ||
      asset.id === 'cc-sal-ants:ant' ||
      asset.id === 'duet-bat:bat' ||
      asset.id === 'duet-monarch:monarch' ||
      asset.id === 'duet-paper-airplane:paperAirplane')
  );
  let following = mobile && (params.has('follow') ? params.get('follow') === '1' : !train);
  const focus = center.clone(),
    offset = new T.Vector3(),
    movingBox = new T.Box3();
  function track() {
    if (!mobile) return;
    scene.updateMatrixWorld(true);
    movingBox.makeEmpty();
    for (const mesh of meshes) {
      if (!measurable(mesh) || (!sky && !train && !mesh.isInstancedMesh)) continue;
      if (proximity && mesh.isInstancedMesh && !mesh.userData.heart) continue;
      const g = mesh.isInstancedMesh ? mesh : mesh.geometry;
      g.computeBoundingBox();
      movingBox.union(g.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
    }
    if (movingBox.isEmpty()) return;
    offset.copy(focus);
    movingBox.getCenter(focus);
    if (following) {
      offset.sub(focus);
      camera.position.sub(offset);
      controls.target.sub(offset);
      controls.update();
    }
  }
  const directions = {
    'homes/dining:diningWall': [0.16, 0.12, -1],
    'duet-snow-globe:figure': [0.4, 0.27, -1],
    'duet-snow-globe:figureRig': [0.4, 0.27, -1],
    'lease:leaseChamber': [0.1, 0.06, -1],
    'lease:leaseChute': [1, 0.12, 0.24],
    'homes/handy:pencilled': [-0.11, -1, 0.2],
    'homes/bijou:light': [0.24, 0.15, -1],
    'homes/bijou:bijou': [1, 0.66, -0.66],
    'duet-stencil:stencil': [1, 0.12, 0.15],
    'duet-pie-pulley:almaNote': [-0.38, 0.16, -1],
    'duet-pie-pulley:fernNote': [0.42, 0.16, -1],
    'manuscript:postIt': [0.05, 0.25, -1],
    'sideb/fish:paperFish': [-1, 0.22, -0.26],
    'fascia:rear': [0.3, 0.2, -1],
    'fascia:guard': [0.4, 0.2, -1],
    'duet-duck-armada:duckArmada': [-0.4, 1, -0.22],
    'duet-back-soon:backSoon': [-1, 0.23, -0.56],
    'duet-snow-globe:house': [-1, 0.23, -0.56],
    'small/kit-45-47:paper': [0.12, 0.12, 1],
    'duet-squirrel-bank:squirrelBank': [0.24, 0.08, -1],
    'luca/fire:ovenFire': [0.33, 0.23, 1],
    'kiosk:newsstand': [-1, 0.36, 0.55],
    'street-furniture:walkHead': [1, 0.25, 0.56],
    'cc-theo-tape:theoTape': [-1, 1.3, 0.24],
    'duet-buzzer-note:buzzerNote': [1, 0.32, 0.22],
    'small/45-3-row:row45': [-1, 0.23, -0.56],
    'duet-bell-cufflink:link': [0.12, 1.6, 0.35],
    'brass/answers:floorSafe': [.52,.37,-1],
    'brass/answers:shortwave': [1,.22,.36],
    'brass/answers:musicBox': [.42,.78,1],
    'cars/sal-cab:handset': [.55,.4,-1],
    'cars/sal-cab:twoWay': [.55,.4,-1],
    'street-cars:wingMirror': [.55,.4,-1],
    'cabin:dash': [.55,.4,-1],
    'livery:cap': [-.5,.33,-1],
    'toys/robot:robot': [-1, 0.32, 0.57],
    'halls/landing-things:scooter': [1, 0.48, -0.62],
    'streetworks/bench:benchAndBasket': [-1, 0.56, 0.58],
    'luca/aisle:radio': [1, 0.34, 0.49],
    'night-things:cat': [-1, 0.23, 0.6],
    'riders:person': [-1,.15,.69],
    'timepieces:skeleton': [-1,.2,.52],
    'sideb/counter:register': [.9,.6,-1],
    canary: [-0.71, 0.24, 1],
    squirrel: [1, 0.35, -0.28],
    pigeon: [-0.2, 0.48, 1],
    'gerbil-panel': [0, -1, 0.12],
  };
  function fit(
    direction = directions[asset.id] ??
      (train
        ? [1, 0.33, 0.22]
        : asset.id.startsWith('gerbil')
          ? [0.37, 0.1, -1]
          : actor
            ? [0.32, 0.07, 1]
            : asset.id.startsWith('car-')
              ? [0.78, 0.52, -1]
              : [0.66, 0.66, 1]),
  ) {
    controls.target.copy(focus);
    const wide = Math.max(size.x, size.z) > size.y * 2.1;
    const ratio = actor ? 2.5 : drawer ? 2.7 : train ? 2.17 : wide ? 2.5 : 3.05;
    const distance = (scale * ratio) / Math.min(camera.aspect, wide ? 1.28 : 1);
    camera.position.copy(focus).addScaledVector(new T.Vector3(...direction).normalize(), distance);
    controls.update();
  }
  $('fit').onclick = () => fit();
  $('front').onclick = () => fit([0, 0, 1]);
  $('side').onclick = () => fit([1, 0, 0]);
  $('top').onclick = () => fit([0, 1, 0.00001]);
  function toggle(id, apply) {
    const button = $(id);
    function set(value) {
      button.setAttribute('aria-pressed', String(value));
      apply(value);
      dirty = true;
    }
    button.onclick = () => set(button.getAttribute('aria-pressed') !== 'true');
    set(params.get(id) === '1');
  }
  toggle('grid', (value) => (grid.visible = value));
  toggle('wire', (value) => (renderer.wire = value));
  function backdrop(i) {
    background = colors[i] ? i : 0;
    scene.background = new T.Color(colors[background]);
    dirty = true;
  }
  backdrop(Number(params.get('bg')));
  $('backdrop').onclick = () => backdrop((background + 1) % colors.length);
  if (drawer) {
    $('drawer').hidden = false;
    function open(value) {
      drawer.state.goal = Number(value);
      drawer.motion.asleep = false;
      $('drawer').textContent = value ? 'Close drawer' : 'Open drawer';
      dirty = true;
    }
    open(params.get('open') === '1');
    drawer.state.s = drawer.state.goal;
    $('drawer').onclick = () => open(!drawer.state.goal);
  }
  function play(value) {
    playing = value;
    $('play').textContent = playing ? 'Pause' : 'Play';
  }
  function seek(seconds) {
    time = seconds;
    $('time').value = time;
    document.querySelector('output').textContent = time.toFixed(2) + ' s';
    pose(time);
    track();
    dirty = true;
  }
  if (pose) {
    $('time').max = cycle;
    $('pose').hidden = false;
    $('time').oninput = (e) => {
      play(false);
      seek(e.target.valueAsNumber);
    };
    $('play').onclick = () => play(!playing);
    seek(T.MathUtils.clamp(Number(params.get('t')) || 0, 0, cycle));
    play(params.get('play') === '1');
  }

  // Encode world coordinates, not percentages of the current bounds. Changing
  // the size of a part must not shift the camera while comparing two builds.
  const view = params.get('view')?.split(',').map(Number);
  if (view?.length === 6 && view.every((x) => Number.isFinite(x) && Math.abs(x) < 100000)) {
    camera.position.fromArray(view);
    controls.target.fromArray(view, 3);
    controls.update();
  } else fit();

  function viewURL() {
    const query = new URLSearchParams({ asset: asset.id });
    query.set('view', [...camera.position, ...controls.target].map((x) => +x.toFixed(6)).join(','));
    const moved = movers.flatMap((item, i) => (item !== drawer && initial[i] !== item.state.goal ? [i] : []));
    if (moved.length) query.set('moved', moved.join(','));
    if (drawer?.state.goal) query.set('open', 1);
    if (pose) query.set('t', time.toFixed(3));
    if (playing) query.set('play', 1);
    if (near) query.set('near', 1);
    if (mobile) query.set('follow', Number(following));
    if ($('action').selectedIndex > 0) query.set('control', $('action').value);
    if (background) query.set('bg', background);
    if (grid.visible) query.set('grid', 1);
    if ($('wire').getAttribute('aria-pressed') === 'true') query.set('wire', 1);
    return location.origin + '/?' + query;
  }
  window.saveView = () => history.replaceState(null, '', viewURL());
  $('copy').onclick = async () => {
    if (pose) play(false);
    window.saveView();
    try {
      await navigator.clipboard.writeText(location.href);
      $('copy').textContent = 'Copied';
    } catch {
      prompt('Copy this view', location.href);
    }
    setTimeout(() => ($('copy').textContent = 'Copy view'), 1400);
  };
  let last = performance.now(),
    activeUntil = 0;
  function follow() {
    following = !following;
    $('follow').setAttribute('aria-pressed', String(following));
    if (following) fit();
  }
  $('follow').setAttribute('aria-pressed', String(following));
  interactions({
    drawer,
    params,
    pose,
    follow: mobile ? follow : null,
    approach: proximity && anchor ? () => visitor(!near) : null,
    run() {
      if (pose) play(true);
      activeUntil = performance.now() + 2500;
      dirty = true;
    },
    reset() {
      const url = new URL(viewURL());
      for (const key of ['near', 'play', 't', 'open', 'moved']) url.searchParams.delete(key);
      if (mobile) url.searchParams.delete('view');
      location.replace(url);
    },
  });
  function frame(now) {
    if (playing) seek((time + Math.min((now - last) / 1000, 0.1)) % cycle);
    last = now;
    if (!playing && (now < activeUntil || movers.some((m) => !m.motion.asleep))) {
      step(time);
      dirty = true;
    }
    if (dirty) {
      renderer.render(camera);
      dirty = false;
    }
    requestAnimationFrame(frame);
  }
  frame(last);
  $('loading').hidden = true;
  $('stats').textContent =
    Math.round(triangles).toLocaleString() + ' triangles · ' + Math.round(performance.now()) + ' ms';
}
