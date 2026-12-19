import './style.css';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { renderer, scene, textures, preload, assemble, windClocks, eye, sun } from '../../src/render.js';
import { inkwell } from '../../src/handwriting.js';
import { catalog } from './catalog.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const asset = catalog.find((a) => a.id === params.get('asset')) ?? catalog[0];
document.title = asset.name + ' · Asset studio';
for (const group of new Set(catalog.map((a) => a.group))) {
  const opt = document.createElement('optgroup');
  opt.label = group;
  for (const a of catalog.filter((a) => a.group === group)) opt.append(new Option(a.name, a.id));
  $('asset').append(opt);
}
$('asset').value = asset.id;
const select = (id) => location.assign('?asset=' + encodeURIComponent(id));
$('asset').onchange = (e) => select(e.target.value);
$('prev').onclick = () => select(catalog.at(catalog.indexOf(asset) - 1).id);
$('next').onclick = () => select(catalog[(catalog.indexOf(asset) + 1) % catalog.length].id);
$('shop').textContent = asset.group;
$('source').textContent = asset.source;

// Use the production geometry, print atlases, shaders and skeletal animation.
// No street, floor bakes, crowds, mirrors, depth of field or sound loop.
scene.clear();
window.art = Object.fromEntries((asset.images ?? []).map((name) => [name, '/' + name + '.webp']));
await Promise.all([inkwell(), preload()]);
eye.position.set(0, 1.5, 10); // A fixed observer for the actors' gaze.
const { pose, drawer } = asset.build() ?? {};
assemble();
pose?.(0);
// Frame the full range of travel, even if the drawer starts closed.
if (drawer) drawer.state.s = drawer.state.goal = 1;
windClocks(0);
sun.set(-0.45, 0.77, 0.47).normalize();
const materials = new Map();
const bounds = new T.Box3();
let triangles = 0;
scene.updateMatrixWorld(true);
scene.traverse((mesh) => {
  if (!mesh.isMesh || !mesh.material.visible) return;
  const m = mesh.material;
  const u = m.uniforms;
  if (u?.grain) {
    u.grain.value = textures.grain;
    // With no buildings or terrain every surface sees the sky.
    for (const key of ['shadowMapTex', 'aoTex', 'detailAO', 'upperAO', 'thirdAO', 'fourthAO', 'rooftopAO'])
      u[key].value = textures.white;
    // Outside the street shadow atlas the shader uses unobstructed light.
    u.sunMatrix.value.makeTranslation(4, 0, 0);
    u.sunGain.value = 0.88;
    u.skyGain.value = 1.12;
    u.shadeCool.value = 0.22;
  }
  materials.set(mesh, m);
  const geo = mesh.geometry;
  triangles += ((geo.index ?? geo.attributes.position).count / 3) * (mesh.isInstancedMesh ? mesh.count : 1);
  if ((textures.pool && m.map === textures.pool) || m.defines?.WARMPOOL || geo.isInstancedBufferGeometry) return;
  const geometry = mesh.isInstancedMesh ? mesh : geo;
  geometry.computeBoundingBox();
  bounds.union(geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
});
if (bounds.isEmpty()) throw new Error('The asset did not build any visible meshes.');
const center = bounds.getCenter(new T.Vector3());
const size = bounds.getSize(new T.Vector3());
const scale = Math.max(size.x, size.y, size.z);
const camera = new T.PerspectiveCamera(32, 1, scale / 1000, scale * 100);
const controls = new OrbitControls(camera, $('view'));
controls.minDistance = scale * 0.02;
controls.maxDistance = scale * 18;
const wire = new T.MeshBasicMaterial({ color: 0xf5ac38, wireframe: true });
const grid = new T.GridHelper(scale * 4, 40, 0x9297a3, 0x697482);
grid.position.copy(center);
grid.position.y = bounds.min.y - scale * 0.001;
grid.material.transparent = true;
grid.material.opacity = 0.4;
scene.add(grid);
const colors = [0x353941, 0xe2e1dc, 0x121519];
let background = 0,
  time = 0,
  playing = false,
  dirty = true;
function resize() {
  const { clientWidth: w, clientHeight: h } = $('view');
  renderer.setPixelRatio(Math.max(1, Math.min(2, Math.sqrt(4e6 / (w * h)))));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  dirty = true;
}
resize();
window.addEventListener('resize', resize);
controls.addEventListener('change', () => {
  dirty = true;
});
function fit(direction = pose ? [0.32, 0.07, 1] : [0.66, 0.66, 1]) {
  controls.target.copy(center);
  const distance = (scale * (pose ? 2.5 : drawer ? 2.7 : 3.15)) / Math.min(camera.aspect, 1);
  camera.position.copy(center).addScaledVector(new T.Vector3(...direction).normalize(), distance);
  controls.update();
}
$('fit').onclick = () => fit();
$('front').onclick = () => fit([0, 0, 1]);
$('side').onclick = () => fit([1, 0, 0]);
$('top').onclick = () => fit([0, 1, 0.00001]);
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey) fit();
});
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
toggle('wire', (value) => {
  for (const [mesh, normal] of materials) mesh.material = value ? wire : normal;
});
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
  dirty = true;
}
if (pose) {
  $('pose').hidden = false;
  $('time').oninput = (e) => {
    play(false);
    seek(e.target.valueAsNumber);
  };
  $('play').onclick = () => play(!playing);
  seek(T.MathUtils.clamp(Number(params.get('t')) || 0, 0, 60));
  play(params.get('play') === '1');
}

// Encode world coordinates, not percentages of the current bounds. Changing
// the size of a part must not shift the camera while comparing two builds.
const view = params.get('view')?.split(',').map(Number);
if (view?.length === 6 && view.every((x) => Number.isFinite(x) && Math.abs(x) < 1000)) {
  camera.position.fromArray(view);
  controls.target.fromArray(view, 3);
  controls.update();
} else fit();

function viewURL() {
  const query = new URLSearchParams({ asset: asset.id });
  query.set('view', [...camera.position, ...controls.target].map((x) => +x.toFixed(6)).join(','));
  if (drawer?.state.goal) query.set('open', 1);
  if (pose) query.set('t', time.toFixed(3));
  if (playing) query.set('play', 1);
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
let last = performance.now();
function frame(now) {
  if (playing) seek((time + Math.min((now - last) / 1000, 0.1)) % 60);
  last = now;
  if (drawer && !drawer.motion.asleep) {
    windClocks(now / 1000);
    dirty = true;
  }
  if (dirty) {
    renderer.render(scene, camera);
    dirty = false;
  }
  requestAnimationFrame(frame);
}
frame(last);
$('loading').hidden = true;
$('stats').textContent =
  Math.round(triangles).toLocaleString() + ' triangles · ' + Math.round(performance.now()) + ' ms';
