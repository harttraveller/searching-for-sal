// Separate module graph: the fixture list is finalized once by lampTable.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4 } from 'three';
import { backWall, entrances, plans, world } from '../src/geography.js';
import { fixture, lampTable, roomLamps, switchLamp, doorwayLight, updateDoorLight } from '../src/illumination.js';

test('recessed entrances have bounded openings and the vestibule is on the hall switch', () => {
  function globe(x, z) {
    const m = new Matrix4().makeScale(0.224, 0.22, 0.224).setPosition(x, 12.95, z);
    return fixture(m.elements, 'ball', 0xffce7b);
  }
  const lobby = globe(15.35 + 7.088, -8);
  const flat = globe(15.35 + 7.088, -7);
  const ruiz = [-1.7, 1.7].map((u) => globe(...world(2, true, u, plans[6].hall)));
  const state = { s: 0 };
  doorwayLight(30, 0, { x: -11.47, z: -17.07 }, { x: 1, z: 0 }, state);
  const table = lampTable();
  const { data, width } = table.image;
  const get = (row, col) => {
    const start = 4 * (width * row + col);
    return data.slice(start, start + 4);
  };
  // Each texture row has room for one inset, including the single
  // vestibule shared by the two side-facing doors at 49.
  for (const [id, levels] of entrances.entries()) {
    for (const [i, doors] of levels.entries()) {
      const recessed = doors.filter((d) => d.depth < backWall);
      const count = new Set(recessed.map((d) => (d.side ? 0 : d.u))).size;
      assert.equal(Number(get(id + (i + 1) * 8, 60)[2] > 0), count);
    }
  }
  assert.deepEqual(get(29, 60), Float32Array.of(-8, 6.4, 0.825, 8));
  assert.deepEqual(roomLamps(29), [flat]);
  assert.ok(get(29, 17)[3] > 0);
  switchLamp(lobby, false);
  assert.equal(get(29, 17)[3], 0);
  assert.ok(get(29, 0)[3] > 0);
  switchLamp(lobby, true);
  assert.ok(get(29, 17)[3] > 0);

  // From the recorded hit on the outer face of Ruiz's door only
  // the nearest globe is visible past the jamb at the hall wall.
  const opening = get(30, 60);
  assert.deepEqual(opening, Float32Array.of(-17.07, 7.47, 0.526, 8));
  const [center, depth, half, mouth] = opening;
  assert.ok(7.502 > depth && 7.437 < depth);
  const rays = [17, 18].map((col) => {
    const [x, , z] = get(30, col);
    const t = (mouth - 7.502) / (-4 - x - 7.502);
    return Math.abs(-17.13 + t * (z + 17.13) - center) < half;
  });
  assert.deepEqual(rays, [true, false]);
  // A stopped leaf needn't invalidate the texture. A moving leaf and
  // a repacked row both retain the actual eased position in its swing.
  const version = table.version;
  updateDoorLight();
  assert.equal(table.version, version);
  assert.equal(get(30, 61)[2], 0);
  state.s = .25;
  updateDoorLight();
  assert.equal(get(30, 61)[2], .15625);
  state.s = 1;
  updateDoorLight();
  const door = Float32Array.of(-11.47, -17.07, 1, 0);
  assert.deepEqual(get(30, 61), door);
  switchLamp(ruiz[0], false);
  assert.deepEqual(get(30, 61), door);
  state.s = 0;
  updateDoorLight();
  assert.equal(get(30, 61)[2], 0);
  assert.equal(get(30, 17)[3] + get(30, 18)[3], 0);
  assert.deepEqual(get(30, 60), opening);
});
