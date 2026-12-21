import test from 'node:test';
import assert from 'node:assert/strict';
import { MeshBasicMaterial, ShaderMaterial } from 'three';
import { stock } from '../src/relief.js';
import { finishFlags, fullCoverage, opaqueAfterOpenings } from '../src/gpu/finishes.js';
import { belowFlags } from '../src/gpu/below.js';

function material(map, mode, defines = {}) {
  return new ShaderMaterial({
    defines: { [mode]: 1, TIMBER: false, TURNED: false, TRAIN: false, INK: false, ...defines },
    uniforms: { stock: { value: stock(map) } },
  });
}

test('only opaque road and floor stock can defer the finish after checking openings', () => {
  const map = { userData: { opaque: true } };
  for (const [mode, key] of [[1, 'GROUND'], [1, 'TAR'], [23, 'SLAB']]) {
    const flags = finishFlags(material('stone', key));
    assert.ok(opaqueAfterOpenings(mode, flags, map));
    assert.equal(fullCoverage(mode, flags, map), false);
    for (const flag of [1, 4, 1 << 19]) assert.equal(opaqueAfterOpenings(mode, flags | flag, map), false);
    assert.equal(opaqueAfterOpenings(mode, flags, null), false);
    assert.equal(opaqueAfterOpenings(mode, flags, { userData: {} }), false);
    assert.equal(opaqueAfterOpenings(mode, finishFlags(material('stone', 'CHALK')), map), false);
    assert.equal(opaqueAfterOpenings(0, flags, map), false);
  }
});

test('the real stock table selects close relief only on eligible materials', () => {
  const maps = ['white', 'wood', 'road', 'humus', 'stone', 'limewash', 'persianBlue'];
  for (const [i, map] of maps.entries()) {
    for (const mode of ['LIT', 'GROUND', 'SLAB', 'TAR', 'SHINGLES']) {
      const flags = finishFlags(material(map, mode));
      assert.equal((flags >> 4) & 7, i);
      assert.equal(!!(flags & (1 << 17)), i !== 0);
    }
    for (const mode of ['SIGN', 'METAL', 'LINEN', 'GLASS', 'GLOW']) {
      const flags = finishFlags(material(map, mode));
      assert.equal((flags >> 4) & 7, i);
      assert.equal(flags & (1 << 17), 0);
    }
  }
  assert.equal(finishFlags(new MeshBasicMaterial()), 0);
});

test('sawn, turned and planked timber carry distinct grain coordinates at the same stock', () => {
  const floor = finishFlags(material('floor-oak', 'SLAB'));
  const board = finishFlags(material('wood', 'LIT', { TIMBER: true }));
  const lathe = finishFlags(material('wood', 'LIT', { TIMBER: true, TURNED: true }));
  const oak = (1 << 4) | (1 << 17);
  assert.equal(floor, oak | (1 << 25));
  assert.equal(finishFlags(material('white','LAMPSHADE')), 1 << 26);
  assert.equal(board, oak | (1 << 7));
  assert.equal(lathe, board | (1 << 16));
});

test('coverage, culling, train, sheet rows and surface treatment pack independently', () => {
  const paper = material('print', 'EDITION', { TRAIN: true, INK: true });
  paper.defines.PASSAGE = true;
  const train = belowFlags(paper);
  const modes = [
    'EDITION',
    'PAPER',
    'POWDER',
    'CHALK',
    'SILVERPRINT',
    'TESTSTRIP',
    'SHINGLES',
    'FUR',
    'CROSSWALK',
    'DISPLAY',
    'NEON',
    'RELAY',
    'ALLOY',
    'PORCELAIN',
    'LANTERN',
  ];
  for (const [kind, mode] of modes.entries()) {
    const flags = finishFlags(material('print', mode));
    assert.equal(flags & 0xff0f, 0);
    const packed = flags | 3 | train | (179 << 8);
    assert.equal(packed & 15, 15);
    assert.equal((packed >> 8) & 255, 179);
    assert.equal((packed >> 20) & 31, kind);
  }
  assert.equal(finishFlags(paper), 0);
});

test('labels share the brushed surface of signs but can be viewed from behind', () => {
  const label = finishFlags(material('lettering', 'LABEL', { INK: true }));
  const sign = finishFlags(material('lettering', 'SIGN', { INK: true }));
  assert.equal(label, 1 << 18);
  assert.equal(sign, label | (1 << 19));
  assert.equal(finishFlags(material('white', 'METAL')), label);
});

test('full coverage requires an explicit proof for every permitted finish', () => {
  const opaque = { userData: { opaque: true } };
  const unknown = { name: 'white', userData: {} };
  const paper = { w: 1 };
  const mask = { w: 0 };
  for (const mode of [0, 4, 9, 10, 11, 12, 13, 14, 37]) {
    assert.equal(fullCoverage(mode, 0, null), true);
    assert.equal(fullCoverage(mode, 0, opaque), true);
    assert.equal(fullCoverage(mode, 0, unknown), false);
    assert.equal(fullCoverage(mode, 1 << 7, unknown), true);
    assert.equal(fullCoverage(mode, 1, unknown, [paper, paper]), true);
    assert.equal(fullCoverage(mode, 1, opaque, [mask, paper]), false);
    assert.equal(fullCoverage(mode, (1 << 7) | 1, opaque, [paper, mask]), false);
    for (const flags of [4, 1 << 19, finishFlags(material('print', 'PAPER')), 3 << 20, 13 << 20]) {
      assert.equal(fullCoverage(mode, flags, opaque), false);
    }
  }
  for (const mode of [1, 3, 7, 8, 23, 24, 30, 41, 44, 45, 47, 999]) {
    assert.equal(fullCoverage(mode, 0, opaque), false);
  }
});
