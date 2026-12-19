// Run in a fresh module graph with node --test tests/lighting.mjs.
// The lamp table is built once, after every fixture has been registered.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4, Vector3 } from 'three';
import { darkEye, eyeJump, fixture, lampTable, roomLamps, shadowCasters, switchLamp } from '../src/illumination.js';

test('decorative bulbs, reading lamps and horizontal tubes retain distinct light sources', () => {
  function add(kind, x, y, z, w, h, d, angle = 0) {
    const m = new Matrix4().makeRotationZ(angle).scale({ x: w, y: h, z: d }).setPosition(x, y, z);
    return fixture(m.elements, kind, 0xffc454);
  }
  for (let i = 0; i < 10; i++) add('ball', -11.67, 6.72, 4 + i * 0.282, 0.056, 0.081, 0.056);
  const lamp = add('pleatedShade', -8.28, 5.794, 1.56, 1, 1, 1);
  assert.equal(add('ball', -8.28, 5.711, 1.56, 0.086, 0.132, 0.086), lamp);
  const tube = add('pole', -7.95, 3.31, 2, 0.046, 1.836, 0.046, Math.PI / 2);
  const small = add('ball', -5.5, 5.1, 1, 0.04, 0.04, 0.04);
  const part = {};
  small.glows.push(part);
  // An unrelated switch cannot turn a short accent into a full-strength
  // lamp, nor displace a reading lamp from the baked projections.
  const bank = Array.from({ length: 9 }, (_, k) => add('ball', -6, 2.8, 8 + k, 0.23, 0.18, 0.23));
  const desk = add('bankGlass', -6, 1.3, 11, 1, 1, 1);
  const worktop = new Vector3(-9.5, 0.9, -4);
  const reflector = new Matrix4().makeScale(0.28, 0.01, 0.28).setPosition(-9, 1.5, -4);
  const aimed = fixture(reflector.elements, 'pole', 0xffdc93, true, worktop);
  const hall = add('ball', -14.2, 7.505, 1, 0.15, 0.17, 0.15);
  const capped = add('pole', -10, 1.7, 1, 0.14, 0.02, 0.14);
  const flame = add('owlFlame', -8.5, 1.4, 1, 0.032, 0.032, 0.032);
  const wick = {};
  flame.glows.push(wick);
  const { data, width } = lampTable().image;
  const at = (row, column, channel) => data[4 * (row * width + column) + channel];
  assert.deepEqual(roomLamps(10), [lamp]);
  assert.ok(Math.abs(at(10, 0, 1) - 5.711) < 1e-5);
  assert.ok(Math.abs(at(2, 9, 1) + 0.918) < 1e-5);
  assert.ok(shadowCasters().includes(tube));
  assert.deepEqual([at(2, 10, 1), at(2, 10, 2), at(2, 10, 3)], [0, 0, 1]);
  assert.equal(at(2, 10, 0), capped.tile);
  assert.ok(at(18, 17, 3) > 0);
  switchLamp(hall, false);
  assert.equal(at(18, 17, 3), 0);
  assert.ok(at(2, 40, 3) > 0);
  wick.spill(0);
  assert.equal(at(2, 40, 3), 0);
  assert.equal(at(10, 9, 0), lamp.tile);
  assert.ok(at(10, 37, 3) > 0);
  part.spill(0);
  assert.equal(at(10, 50, 3), 0);
  switchLamp(lamp, false);
  assert.equal(at(10, 0, 3), 0);
  assert.equal(at(10, 9, 0), -1);
  assert.equal(at(10, 8, 1), 0);
  switchLamp(lamp, true);
  assert.equal(at(10, 9, 0), lamp.tile);
  const tiles = shadowCasters().map((l) => l.tile).sort((a, b) => a - b);
  assert.deepEqual(tiles, Array.from({ length: tiles.length }, (_, i) => i));
  assert.ok(shadowCasters().includes(desk));
  assert.ok(aimed.detail < desk.detail);
  const towardHead = new Vector3(...aimed.at).sub(worktop).normalize();
  assert.ok(new Vector3(...[0, 1, 2].map((i) => at(4, 52, i))).distanceTo(towardHead) < 1e-6);
  assert.ok(at(4, 52, 3) > at(0, 59, 3));
  assert.equal(at(0, 16, 0), desk.tile);
  assert.equal(at(0, 16, 1), desk.detail);
  assert.equal(at(0, 16, 3), 2);
  assert.equal(at(0, 28, 2), 15);
  switchLamp(bank[0], false);
  assert.equal(at(0, 7, 3), 0);
  assert.equal(at(0, 15, 0), desk.tile);
  assert.equal(at(0, 16, 0), -1);
  assert.equal(at(0, 28, 2), 15);
  switchLamp(desk, false);
  assert.equal(at(0, 15, 0), -1);
  switchLamp(desk, true);
  assert.equal(at(0, 15, 0), desk.tile);
});

test('night adaptation opens in a dark room and returns to normal outdoors', () => {
  const meter = { mean: 0.025, under: 1, stamp: 1 };
  eyeJump();
  assert.ok(darkEye(1.75, meter, 1, 1) > 1);
  assert.equal(darkEye(1.75, meter, 1, 0), 1);
  assert.equal(darkEye(1.75, { ...meter, stamp: 2, mean: 0.6 }, 1, 1), 1);
});
