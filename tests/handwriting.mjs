import test from 'node:test';
import assert from 'node:assert/strict';
import { pen, write } from '../src/handwriting.js';

test('clipped pen trials keep the lines measured for atlas sizing and leave the final pass intact', () => {
  const measured = [], painted = [];
  const c = pen({
    globalAlpha: 1,
    measureText(text) { return { width: text.length * 8 }; },
    fillText(text) { painted.push(text); },
    strokeText() {}, save() {}, restore() {}, translate() {}, rotate() {}, transform() {}, scale() {},
  });
  // render.canvas installs its measurement wrapper outside the handwriting pen.
  const fill = c.fillText;
  c.fillText = function (...args) {
    measured.push(args);
    return fill.apply(this, args);
  };
  function draw(fitting) {
    const layout = write(c, 'One two three|Four five', 10, 20, { who: 'june', tool: 'pen', width: 68, fitting });
    return { layout, lines: measured.splice(0), ink: painted.splice(0) };
  }
  const reference = draw(false);
  assert.ok(reference.lines.length >= 3);
  assert.ok(reference.ink.length);
  assert.deepEqual(draw(true), { ...reference, ink: [] });
  assert.deepEqual(draw(false), reference);
});
