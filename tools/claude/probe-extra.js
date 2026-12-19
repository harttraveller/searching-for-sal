// Claude's review hooks. Concatenated after src/main.js and tests/probe.js by
// tools/claude/build-review.mjs, so it shares main.js module scope. It is never
// part of the release build. Everything is defensive: if Codex renames a
// variable, the hook reports the problem instead of breaking the page.
import * as ClaudeT from 'three';
import { stairsPath as claudeStairsPath, entryPaths as claudeEntryPaths } from './route.js';
import { rearOpenings as claudeRearOpenings } from './geography.js';
import { sectionNames as claudeSectionNames, boundsOf as claudeBoundsOf, rules as claudeRules, eyeAdapted as claudeEyeAdapted } from './render.js';
import { listed as claudeFeatsListed, doorways as claudeDoorways } from './feats.js';
import { everyMover as claudeEveryMover } from './works.js';
import { antNests as claudeAntNests, antCrews as claudeAntCrews } from './ants.js';
import { lampPower as claudeLampPower, lampHour as claudeLampHour } from './moment.js';
import { fallenLeaves as claudeFallenLeaves } from './leaf-litter.js';
import { eyeJump as claudeEyeJump } from './illumination.js';
import { underleafPools as claudeUnderleafPools, underleafBears as claudeUnderleafBears } from './underleaf.js';
import { slim as claudeSlim } from './visibility.js';

{
  const tryGet = (fn, fallback = null) => {
    try {
      return fn();
    } catch (e) {
      return fallback;
    }
  };
  const style = document.createElement('style');
  style.textContent =
    'body.claude-clean header,body.claude-clean footer,body.claude-clean #note,' +
    'body.claude-clean #aim,body.claude-clean #guide,body.claude-clean #stick,body.claude-clean #feat,body.claude-clean #opening,' +
    'body.claude-clean .shade{display:none!important}';
  document.head.append(style);

  // A batch is named kind:sheet:mode:section:motion, and a kind may itself
  // hold colons (the rounded boxes of edges.js are 'round:a:b:c:edge'), so
  // the last four parts are read from the end.
  const nameOf = (o) => {
    const p = (o.name || '').split(':');
    if (p.length < 5) return { kind: o.name || '', sheet: undefined, mode: undefined, section: undefined, motion: undefined, short: o.name || '' };
    const kind = p.slice(0, -4).join(':');
    return { kind, sheet: p.at(-4), mode: p.at(-3), section: p.at(-2), motion: p.at(-1), short: `${kind}:${p.at(-4)}:${p.at(-3)}` };
  };
  const claudeKnocks = [];
  tryGet(() =>
    worked.hear((kind, d) => {
      if (kind === 'knock') claudeKnocks.push({ matter: d.matter, d: +d.distance.toFixed(3), name: nameOf(d).short });
    }),
  );
  const frameOnce = () => new Promise((r) => requestAnimationFrame(r));
  const redraw = () => {
    try {
      updateDetails(feet);
    } catch (e) {}
    try {
      updateStreet(clock, characterTime, streetMotion);
    } catch (e) {}
    // The hour's light, as the game's own frame sets it: without this a
    // held picture keeps the light of the moment it was held.
    try {
      hourTick(clock, false);
    } catch (e) {}
    // A door viewer or a telescope in use bends the picture after it is
    // drawn, as the game's own frame does.
    const stepBack = peep.on && peep.aim();
    draw(clock);
    if (stepBack) stepBack();
  };

  // Functions from main.js scope, reachable from page.evaluate as claude.fn.*
  const fn = {};
  for (const [k, get] of Object.entries({
    storeInfo: () => storeInfo,
    address: () => address,
    elevation: () => elevation,
    world: () => world,
    floors: () => floors,
    floorIndex: () => floorIndex,
    apartmentName: () => apartmentName,
    footing: () => footing,
    fits: () => fits,
    route: () => route,
    tag: () => tag,
    newRound: () => newRound,
    audio: () => audio,
    sal: () => sal,
    spot: () => spot,
    T: () => ClaudeT,
    scene: () => scene,
    eye: () => eye,
    renderer: () => renderer,
  }))
    Object.defineProperty(fn, k, { get: () => tryGet(get), enumerable: true });

  window.claude = {
    version: 4,
    fn,
    // Anything in main.js scope, by name: claude.peek('buildTimes').
    peek: (expression) => eval(expression),
    // The hour of the day: claude.hours.setHour(21), claude.hours.day.hour.
    // The photocells take some seconds of running game to follow the hour;
    // a picture taken at once would have half the street's lanterns off.
    hours: {
      setHour: (h) => {
        const r = setHour(h, clock);
        // hours.js sets the lanterns' hour at the next redraw: the same sum here.
        const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
        const hh = ((h % 24) + 24) % 24;
        claudeLampHour.value = Math.max(smooth(18 + 2 / 60, 18 + 10 / 60, hh) * (hh > 12 ? 1 : 0), hh < 12 ? 1 - smooth(7.1, 7.25, hh) : 0);
        claudeLampPower.value = claudeLampHour.value;
        return r;
      },
      day,
    },
    errors: () => window.__claudeErrors || [],
    setPixelArt,
    ready: () => tryGet(() => ready, false),
    // Freeze the game loop so only our draws reach the canvas.
    hold(on = true) {
      paused = on;
      return paused;
    },
    ui(show) {
      document.body.classList.toggle('claude-clean', !show);
    },
    time(t) {
      if (t !== undefined) {
        clock = t;
        characterTime = t;
      }
      return { clock, characterTime };
    },
    // Advance simulated street time while holding the camera still.
    async step(seconds, fps = 30) {
      const n = Math.max(1, Math.round(seconds * fps));
      for (let k = 0; k < n; k++) {
        clock += 1 / fps;
        characterTime += 1 / fps;
        redraw();
        if (k % 4 === 0) await frameOnce();
      }
      return clock;
    },
    // Walk-mode placement: real footing and collision (uses Codex's probe).
    walk(x, z, a, b, n = 0, level = 0) {
      window.probe.at(x, z, a, b, n, level);
      // The eye has been there all along: no half-adapted first frames.
      tryGet(() => claudeEyeJump());
      return this.state();
    },
    // What the eye has settled on: exposure gain, white point (three), how far
    // it has opened to the dark at a small size, the picture's measured mean.
    eyeNow() {
      return tryGet(() => claudeEyeAdapted().map((v) => +v.toFixed(3)));
    },
    // Fly-mode placement: any eye position. n picks the near-plane scale.
    // Goes through probe.at (aerial) so near plane, focus and details match
    // what Codex's own checks see at 8 mm.
    fly(x, y, z, a, b, n = 0) {
      const h = heights[n];
      window.probe.at(x, z, a, b, n, y - h * 0.923, true);
      return this.state();
    },
    // Stand near hiding spot i of difficulty d at the size that difficulty
    // needs, on a free spot found the same way probe.check does, and look at
    // Sal. scale = 1 puts you as close as the checks do; >1 backs off.
    visit(d, i, scale = 1, n = d) {
      const s = hides[d][i];
      newRound(d, s);
      paused = true;
      const [, x, z] = s;
      // Sal's group origin is not always at the feet; use the floor itself.
      const from = elevation(x, z, s.floor ?? 0);
      const h = heights[n];
      for (let k = 0; k < 120; k++) {
        const a = k * 2.39996,
          r = h * (1.5 + k * 0.045) * scale,
          px = x + r * Math.cos(a),
          pz = z + r * Math.sin(a);
        if (!fits(px, pz, h, from)) continue;
        const ey = footing(px, pz, from, h) + 0.923 * h;
        const target = sal.position.clone();
        target.y += sizes[d] * 0.55;
        const dx = target.x - px,
          dz = target.z - pz,
          dy = target.y - ey;
        // Through probe.at so near plane, focus and details are Codex's own.
        window.probe.at(px, pz, Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)), n, from);
        paused = true;
        redraw();
        return { name: s[0], ok: true, k, ...this.state() };
      }
      return { name: s[0], ok: false };
    },
    // Walk-through audit: cast horizontal rays at knee height from (x, z) on
    // floor y. Where a ray hits drawn geometry within maxD, test whether a
    // visitor of height h could stand 'into' millimetres beyond the surface.
    // If fits() says yes, the thing is drawn but not solid at this scale.
    ghosts(x, y, z, h = 0.07, dirs = 24, maxD = 0.5, into = 0.004) {
      const restore = this.showAll();
      try {
        return this._ghosts(x, y, z, h, dirs, maxD, into);
      } finally {
        if (restore) restore();
      }
    },
    _ghosts(x, y, z, h, dirs, maxD, into) {
      const ray = new ClaudeT.Raycaster();
      ray.far = maxD;
      // Nested meshes too (groups), like _floors.
      const objs = [];
      scene.traverseVisible((o) => {
        if (o.isMesh) objs.push(o);
      });
      const out = [];
      const c = new ClaudeT.Color();
      const y0 = footing(x, z, y, h);
      if (!Number.isFinite(y0)) return out;
      for (let k = 0; k < dirs; k++) {
        const a = (k / dirs) * Math.PI * 2;
        const d = new ClaudeT.Vector3(Math.sin(a), 0, Math.cos(a));
        ray.set(new ClaudeT.Vector3(x, y0 + h * 0.35, z), d);
        const hit = ray.intersectObjects(objs, false)[0];
        if (!hit) continue;
        const px = hit.point.x + d.x * into,
          pz = hit.point.z + d.z * into;
        if (!fits(px, pz, h, y0)) continue;
        // Inside means the struck surface would pass through the visitor's body.
        const foot = footing(px, pz, y0, h);
        if (!(hit.point.y > foot + 0.001 && hit.point.y < foot + h)) continue;
        let color = null;
        if (hit.object.isInstancedMesh && hit.object.instanceColor && hit.instanceId != null) {
          hit.object.getColorAt(hit.instanceId, c);
          color = '#' + c.getHexString();
        }
        out.push({
          id: hit.object.id + ':' + (hit.instanceId ?? ''),
          a: +a.toFixed(2),
          d: +hit.distance.toFixed(3),
          p: [+px.toFixed(3), +hit.point.y.toFixed(3), +pz.toFixed(3)],
          foot: +foot.toFixed(3),
          geo: hit.object.geometry.type,
          color,
          mode: hit.object.material && hit.object.material.defines ? Object.keys(hit.object.material.defines).join(',') : '',
        });
      }
      return out;
    },
    // Floors that don't match what you see. On a grid at one level, compare
    // the footing the game walks on with the first visible surface below it.
    // float: the visible surface is lower than the feet (walking on air).
    // buried: something visible is inside the body (head in a mesh).
    // Section culling (render.js) hides rooms the current camera can't see.
    // A check that casts rays must see every room: show all, restore after.
    showAll() {
      try {
        const saved = [];
        for (const s of __SECTIONS__)
          for (const m of s.meshes) {
            saved.push([m, m.visible]);
            m.visible = true;
          }
        return () => {
          for (const [m, v] of saved) m.visible = v;
        };
      } catch (e) {
        return null;
      }
    },
    floors(x0, x1, z0, z1, y, step = 0.25, h = 0.07) {
      const restore = this.showAll();
      try {
        return this._floors(x0, x1, z0, z1, y, step, h, !!restore);
      } finally {
        if (restore) restore();
      }
    },
    _floors(x0, x1, z0, z1, y, step, h, all) {
      // Every visible mesh, nested ones included (glass and fittings live in groups).
      const objs = [];
      scene.traverseVisible((o) => {
        if (o.isMesh) objs.push(o);
      });
      const down = new ClaudeT.Raycaster(),
        up = new ClaudeT.Raycaster();
      const out = { samples: 0, float: [], buried: [], allSections: all };
      const c = new ClaudeT.Color();
      const tag = (hit) => {
        let color = null;
        if (hit.object.isInstancedMesh && hit.object.instanceColor && hit.instanceId != null) {
          hit.object.getColorAt(hit.instanceId, c);
          color = '#' + c.getHexString();
        }
        return { geo: hit.object.geometry.type, color };
      };
      for (let x = x0; x <= x1 + 1e-9; x += step)
        for (let z = z0; z <= z1 + 1e-9; z += step) {
          if (!fits(x, z, h, y)) continue;
          const f = footing(x, z, y, h);
          if (!Number.isFinite(f) || Math.abs(f - y) > 0.2) continue;
          out.samples++;
          down.set(new ClaudeT.Vector3(x, f + 0.02, z), new ClaudeT.Vector3(0, -1, 0));
          down.far = 50;
          const hd = down.intersectObjects(objs, false)[0];
          const v = hd ? hd.point.y : -Infinity;
          const gap = f - v;
          if (gap > Math.max(0.02, 0.15 * h))
            out.float.push({ x: +x.toFixed(2), z: +z.toFixed(2), feet: +f.toFixed(3), seen: Number.isFinite(v) ? +v.toFixed(3) : null, gap: +gap.toFixed(3), ...(hd ? tag(hd) : {}) });
          up.set(new ClaudeT.Vector3(x, f + 0.002, z), new ClaudeT.Vector3(0, 1, 0));
          up.far = h;
          const hu = up.intersectObjects(objs, false)[0];
          if (hu) out.buried.push({ x: +x.toFixed(2), z: +z.toFixed(2), feet: +f.toFixed(3), roof: +hu.point.y.toFixed(3), ...tag(hu) });
        }
      return out;
    },
    // Turn the camera in place (relative yaw, absolute pitch if given).
    turn(dyaw = 0, newPitch) {
      yaw += dyaw;
      if (newPitch !== undefined && newPitch !== null) pitch = newPitch;
      eye.rotation.set(pitch, yaw, 0, 'YXZ');
      redraw();
      return this.state();
    },
    // Keep drawing (camera fixed) so exposure adaptation and temporal
    // effects converge in wall-clock time, then resolve.
    async settle(ms = 900) {
      const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        redraw();
        await frameOnce();
      }
      redraw();
      await frameOnce();
      return true;
    },
    state() {
      return {
        xyz: eye.position.toArray().map((v) => +v.toFixed(3)),
        yaw: +yaw.toFixed(3),
        pitch: +pitch.toFixed(3),
        size,
        stature,
        feet: +feet.toFixed(3),
        here: tryGet(() => address(eye.position.x, eye.position.z)),
      };
    },
    info() {
      const i = renderer.info;
      return {
        calls: i.render.calls,
        triangles: i.render.triangles,
        geometries: i.memory.geometries,
        textures: i.memory.textures,
        programs: i.programs ? i.programs.length : null,
        children: scene.children.length,
        pixelRatio: renderer.getPixelRatio(),
        heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1e6).toFixed(1) : null,
      };
    },
    // What one frame costs from where the eye stands: every draw call and
    // triangle of every pass, and the time with the pipeline flushed. With
    // `top`, also the costliest batches of the main pass.
    cost(frames = 3, top = 0) {
      const i = renderer.info,
        gl = renderer.getContext(),
        was = i.autoReset;
      redraw();
      gl.finish();
      i.autoReset = false;
      let ms = Infinity,
        calls = 0,
        triangles = 0;
      for (let k = 0; k < frames; k++) {
        i.reset();
        const began = performance.now();
        redraw();
        gl.finish();
        ms = Math.min(ms, performance.now() - began);
        calls = i.render.calls;
        triangles = i.render.triangles;
      }
      i.autoReset = was;
      const out = { ms: +ms.toFixed(1), calls, triangles };
      if (top) {
        const rows = [];
        scene.traverseVisible((o) => {
          if (!o.isMesh && !o.isLine && !o.isPoints) return;
          const g = o.geometry;
          const n = (g.index ? g.index.count : g.attributes.position.count) / 3;
          const count = o.isInstancedMesh ? o.count : 1;
          const m = o.material,
            b = o.boundingSphere || g.boundingSphere;
          rows.push([
            Math.round(n * count),
            count,
            Object.keys(m.defines || {}).join('+'),
            m.uniforms?.map?.value?.name || '',
            b ? b.center.toArray().map((v) => Math.round(v)).join(',') + ' r' + Math.round(b.radius) : '',
            o.frustumCulled ? '' : 'never culled',
            o.name || '',
          ]);
        });
        rows.sort((a, b) => b[0] - a[0]);
        out.drawn = rows.length;
        out.top = rows.slice(0, top);
      }
      return out;
    },
    // One row of the lamp table as the shader reads it now: the lamps that
    // burn (position, power, shadow tile), the room's fill, the hall globes
    // and the riding lamps. Row = house (44 is 0 ... 51 is 7) + 8 * storey.
    // Whether an eye is at a door viewer, a telescope or a keyhole just now.
    peeping() {
      const v = peep.on;
      return v ? { on: true, back: !!v.back, kind: v.kind, at: v.at.toArray().map((n) => +n.toFixed(3)), eye: eye.position.toArray().map((n) => +n.toFixed(3)) } : { on: false, eye: eye.position.toArray().map((n) => +n.toFixed(3)) };
    },
    lampRow(row) {
      let table = null;
      scene.traverse((o) => (table ??= o.material?.uniforms?.lamps?.value ?? null));
      if (!table) return 'no lamp table';
      const d = table.image.data,
        wide = table.image.width;
      const at = (j) => Array.from(d.slice(4 * (wide * row + j), 4 * (wide * row + j) + 4), (v) => +v.toFixed(3));
      const out = { lamps: [], fill: at(8), hall: [], riding: [] };
      for (let j = 0; j < 8; j++) {
        const l = at(j);
        if (l[3] > 0.01) out.lamps.push({ at: l.slice(0, 3), power: l[3], tile: at(9 + j)[0] });
      }
      for (let j = 17; j < 21; j++) if (at(j)[3] > 0.01) out.hall.push(at(j));
      for (let j = 21; j < 23; j++) if (at(j)[3] > 0.01) out.riding.push(at(j));
      return out;
    },
    // Take one part of the picture away (and put it back), to see whose
    // fault a mark is: 'lens' (the close-focus blur) or 'lampShadows' (the
    // baked shadows of the ceiling lamps; without them every lamp shines
    // through everything).
    part(what, on) {
      if (what === 'lens') lens.enabled = !!on;
      else if (what === 'soft') {
        // The defocus at 7 cm and 8 mm: [7.4, 12.54] is what it was before 18 Dec.
        this._soft ??= [...lens.soft];
        lens.soft = Array.isArray(on) ? on : this._soft;
        lens.cut = true;
        return lens.soft.join(' ');
      }
      else if (what === 'steady') {
        // The noise maps read at the size they are seen (render.js steady()).
        let u = null;
        scene.traverse((o) => (u ??= o.material?.uniforms?.steadied ?? null));
        if (!u) return 'no steady switch';
        u.value = on ? 1 : 0;
        return u.value;
      } else if (what === 'lampShadows') {
        let view = null;
        scene.traverse((o) => (view ??= o.material?.uniforms?.lampView?.value ?? null));
        if (!view) return 'no lamp view';
        this._lampView ??= view.clone();
        if (on) view.copy(this._lampView);
        else view.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
      } else return 'unknown part';
      return on ? 'on' : 'off';
    },
    // Switch one of the renderer's culling rules off (and on again), for
    // comparing frames: 'rear' (yards seen from indoors only through the
    // rear wall's openings), 'moving' (moving batches culled by sphere
    // and by distance) or 'street' (the street not drawn from indoors
    // when the eye's own front wall is out of view).
    cull(rule, on) {
      const kept = (this._culls ??= {});
      if (rule === 'street') {
        // The street and the far row not drawn from indoors while the eye
        // cannot see past its own front wall.
        claudeRules.street = !!on;
      } else if (rule === 'lean') {
        // The coarse shapes added for the cost of a frame (visibility.js).
        claudeSlim.on = !!on;
      } else if (rule === 'empty') {
        // Batches with nothing to draw taken out of the frame.
        claudeRules.empty = !!on;
      } else if (rule === 'rear') {
        for (let id = 0; id < 8; id++) {
          const list = claudeRearOpenings(id);
          if (!on && list.length) {
            (kept.rear ??= [])[id] = list.splice(0);
          } else if (on && kept.rear?.[id]) {
            list.splice(0, list.length, ...kept.rear[id]);
            kept.rear[id] = null;
          }
        }
      } else if (rule === 'moving') {
        scene.traverse((o) => {
          const u = o.userData;
          if (!u || !u.heart) return;
          if (!on) {
            u.claudeSwell ??= u.swell;
            u.swell = 1e9;
            o.frustumCulled = false;
          } else if (u.claudeSwell !== undefined) {
            u.swell = u.claudeSwell;
            u.claudeSwell = undefined;
            o.frustumCulled = true;
          }
        });
      }
      return on;
    },
    // The frame as drawn, read back: for comparing two states of the same
    // view. `frames` draws let exposure and the resolve settle first.
    pixels(frames = 2) {
      const gl = renderer.getContext(),
        i = renderer.info,
        was = i.autoReset;
      i.autoReset = false;
      for (let k = 0; k < frames; k++) {
        i.reset();
        redraw();
      }
      gl.finish();
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight,
        data = new Uint8Array(w * h * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data);
      i.autoReset = was;
      return { data, calls: i.render.calls, triangles: i.render.triangles, w, h };
    },
    // Does a culling rule change the picture from here? Draws the view
    // with the rule, without it, and with it again; reports the pixels
    // that differ by more than `tolerance` between with and without, and
    // between the two draws with it (the noise any two draws have).
    sameWithout(rule, tolerance = 6, frames = 2) {
      const count = (a, b) => {
        let n = 0,
          worst = 0;
        for (let k = 0; k < a.length; k += 4) {
          const d = Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2]));
          if (d > tolerance) n++;
          if (d > worst) worst = d;
        }
        return [n, worst];
      };
      const A = this.pixels(frames);
      this.cull(rule, false);
      let B;
      try {
        B = this.pixels(frames);
      } finally {
        this.cull(rule, true);
      }
      const out = { calls: [A.calls, B.calls], triangles: [A.triangles, B.triangles] };
      if (A.calls === B.calls && A.triangles === B.triangles) return { ...out, same: true, skipped: true };
      const A2 = this.pixels(frames);
      const [differ, worst] = count(A.data, B.data),
        [noise, noiseWorst] = count(A.data, A2.data);
      // Where the scene itself will not hold still (dust in the air at the
      // smallest size), two draws differ by as much as the rule could.
      return { ...out, differ, worst, noise, noiseWorst, same: differ <= noise * 1.25 + 2 };
    },
    // Where on the screen a culling rule changes the picture: the box of
    // the differing pixels as fractions of the view (0,0 top left), a few
    // of them with both colours, and the sections drawn only without it.
    whereDiffers(rule, tolerance = 6, frames = 2) {
      const drawnNow = () => {
        const set = new Set(),
          names = tryGet(() => claudeSectionNames(), []);
        scene.traverseVisible((o) => {
          if (!o.isMesh || !(o.isInstancedMesh ? o.count : 1)) return;
          const { section } = nameOf(o);
          set.add(section ? (names[section] ?? section) : '(none)');
        });
        return set;
      };
      const A = this.pixels(frames),
        withRule = drawnNow();
      this.cull(rule, false);
      let B, without;
      try {
        B = this.pixels(frames);
        without = drawnNow();
      } finally {
        this.cull(rule, true);
      }
      const { w, h } = A,
        some = [];
      let n = 0,
        x0 = w,
        x1 = -1,
        y0 = h,
        y1 = -1;
      for (let k = 0; k < A.data.length; k += 4) {
        const d = Math.max(Math.abs(A.data[k] - B.data[k]), Math.abs(A.data[k + 1] - B.data[k + 1]), Math.abs(A.data[k + 2] - B.data[k + 2]));
        if (d <= tolerance) continue;
        const px = (k / 4) % w,
          py = h - 1 - Math.floor(k / 4 / w);
        n++;
        x0 = Math.min(x0, px);
        x1 = Math.max(x1, px);
        y0 = Math.min(y0, py);
        y1 = Math.max(y1, py);
        if (some.length < 8) some.push({ at: [+(px / w).toFixed(3), +(py / h).toFixed(3)], with: [...A.data.slice(k, k + 3)], without: [...B.data.slice(k, k + 3)] });
      }
      return {
        differ: n,
        box: n ? [+(x0 / w).toFixed(3), +(y0 / h).toFixed(3), +(x1 / w).toFixed(3), +(y1 / h).toFixed(3)] : null,
        some,
        onlyWithout: [...without].filter((k) => !withRule.has(k)),
        calls: [A.calls, B.calls],
      };
    },
    // Which batches a culling rule keeps out of the eye's own view from
    // here: their names, how many instances, where their sphere sits on
    // the screen (fractions, 0,0 top left) and how far its centre is.
    culledBy(rule, most = 30) {
      const seen = () => {
        const drawnNow = new Map(),
          hooked = [];
        scene.traverse((o) => {
          if (!o.isMesh) return;
          const own = Object.prototype.hasOwnProperty.call(o, 'onBeforeRender'),
            prior = o.onBeforeRender;
          hooked.push([o, own, prior]);
          o.onBeforeRender = function (r, sc, cam) {
            if (cam === eye && (o.isInstancedMesh ? o.count : 1)) drawnNow.set(o, o.isInstancedMesh ? o.count : 1);
            return prior.apply(this, arguments);
          };
        });
        try {
          redraw();
        } finally {
          for (const [o, own, prior] of hooked) {
            if (own) o.onBeforeRender = prior;
            else delete o.onBeforeRender;
          }
        }
        return drawnNow;
      };
      const withRule = seen();
      this.cull(rule, false);
      let without;
      try {
        without = seen();
      } finally {
        this.cull(rule, true);
      }
      const names = tryGet(() => claudeSectionNames(), []),
        v = new ClaudeT.Vector3(),
        rows = [];
      for (const [o, count] of without) {
        if (withRule.has(o)) continue;
        const sphere = o.boundingSphere || o.geometry.boundingSphere;
        let at = null,
          d = null,
          radius = null;
        if (sphere) {
          v.copy(sphere.center).applyMatrix4(o.matrixWorld);
          d = +v.distanceTo(eye.position).toFixed(1);
          radius = +sphere.radius.toFixed(2);
          v.project(eye);
          at = [+((v.x + 1) / 2).toFixed(3), +((1 - v.y) / 2).toFixed(3), v.z < 1 ? 'ahead' : 'behind'];
        }
        const { short, section } = nameOf(o);
        rows.push({ name: short, section: section ? (names[section] ?? section) : '(none)', count, d, radius, at });
      }
      rows.sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
      return { kept: withRule.size, more: without.size - withRule.size, rows: rows.slice(0, most) };
    },
    // Where the draw calls of the view come from: the batches in the eye's
    // frustum counted by sheet, by kind, by mode and by section, with how
    // many hold a single instance (one call for one thing).
    calls(most = 14) {
      redraw();
      eye.updateMatrixWorld();
      const f = new ClaudeT.Frustum().setFromProjectionMatrix(new ClaudeT.Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse));
      const by = { sheet: {}, kind: {}, mode: {}, section: {} };
      const tris = {},
        names = tryGet(() => claudeSectionNames(), []);
      let all = 0,
        single = 0,
        empty = 0,
        unnamed = 0,
        moving = 0;
      scene.traverseVisible((o) => {
        if (!o.isMesh && !o.isLine && !o.isPoints) return;
        if (o.frustumCulled && !f.intersectsObject(o)) return;
        const count = o.isInstancedMesh ? o.count : 1;
        if (!count) return void empty++;
        all++;
        if (count === 1) single++;
        const { kind, sheet, mode, section, motion } = nameOf(o);
        if (!o.name) unnamed++;
        if (motion === '1') moving++;
        const add = (g, k) => (by[g][k] = (by[g][k] || 0) + 1);
        add('sheet', sheet ?? '(none)');
        add('kind', kind || '(none)');
        add('mode', mode ?? '(none)');
        const where = section ? (names[section] ?? section) : '(none)';
        add('section', where);
        const g = o.geometry;
        tris[where] = (tris[where] || 0) + (((g.index ? g.index.count : g.attributes.position.count) / 3) * count) / 1000;
      });
      const head = (o) =>
        Object.entries(o)
          .sort((a, b) => b[1] - a[1])
          .slice(0, most)
          .map(([k, n]) => k + ' ' + n)
          .join(', ');
      return { all, single, empty, unnamed, moving, sheets: Object.keys(by.sheet).length, bySheet: head(by.sheet), byKind: head(by.kind), byMode: head(by.mode), bySection: head(by.section), trisBySection: head(Object.fromEntries(Object.entries(tris).map(([k, v]) => [k, Math.round(v)]))) };
    },
    // The batches of the sections whose name starts with `prefix`, after a
    // frame: how many there are, how many the frame left visible, and the
    // first few of those (their shape, sheet and mode, and how many pieces).
    meshesOf(prefix, some = 12) {
      const names = tryGet(() => claudeSectionNames(), []);
      redraw();
      const out = { batches: 0, visible: 0, some: [] };
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const { section, short } = nameOf(o),
          where = section ? names[section] : null;
        if (!where || !where.startsWith(prefix)) return;
        out.batches++;
        if (!o.visible) return;
        out.visible++;
        if (out.some.length < some) out.some.push(`${where} ${short} x${o.count ?? 1}`);
      });
      return out;
    },
    // What one frame really sends to the card, by section: draw calls and
    // thousands of triangles, after every cull and at the detail in use,
    // for the main view and each mirror and shadow pass together.
    drawn(most = 14, loose = 0) {
      const names = tryGet(() => claudeSectionNames(), []),
        by = {},
        // What belongs to no section, by its light mode and by its shape
        // and sheet (asked for with `loose`: how many rows of each).
        free = { mode: {}, kind: {} },
        // and what each looking glass draws, by batch
        mirrored = {},
        passes = {},
        targets = new Map(),
        hooked = [];
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const own = Object.prototype.hasOwnProperty.call(o, 'onBeforeRender'),
          prior = o.onBeforeRender;
        hooked.push([o, own, prior]);
        o.onBeforeRender = function (r, sc, cam, geometry) {
          const named = nameOf(o),
            section = named.section,
            where = section ? (names[section] ?? section) : '(none)',
            e = (by[where] ??= [0, 0]),
            thousands = (((geometry.index ? geometry.index.count : geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1)) / 1000;
          e[0]++;
          e[1] += thousands;
          // Which pass: the eye's own view, or a mirror's (told apart by
          // the buffer it draws into, in the order they were drawn).
          let pass = 'main';
          if (cam !== eye) {
            const t = r.getRenderTarget();
            // Which looking glass: the reflected eye stands behind the
            // west row's glass, behind the east row's, or under the road.
            const c = cam.position,
              which = c.y < eye.position.y - 0.02 ? 'wet' : c.x < -4 && eye.position.x > -4 ? 'westGlass' : c.x > 15.35 && eye.position.x < 15.35 ? 'eastGlass' : 'glass';
            if (!targets.has(t)) targets.set(t, which + (targets.size + 1) + (t ? ' ' + t.width + 'x' + t.height : ''));
            pass = targets.get(t);
          }
          const q = (passes[pass] ??= [0, 0, 0, 0]);
          q[0]++;
          q[1] += thousands;
          if (loose && pass !== 'main') {
            const tag = named.mode ? named.kind.replace(/^round:.*/, 'round') + ':' + named.sheet + ':' + named.mode + (section ? '@' + (names[section] ?? section) : '') : '(other)',
              f = ((mirrored[pass] ??= {})[tag] ??= [0, 0]);
            f[0]++;
            f[1] += thousands;
          }
          if (!section) {
            q[2]++;
            q[3] += thousands;
            if (loose) {
              const tags = named.mode ? [named.mode, named.kind.replace(/^round:.*/, 'round') + ':' + named.sheet] : ['(other)', o.name || o.type];
              for (const [k, tag] of [['mode', tags[0]], ['kind', tags[1]]]) {
                const f = (free[k][tag] ??= [0, 0]);
                f[0]++;
                f[1] += thousands;
              }
            }
          }
          return prior.apply(this, arguments);
        };
      });
      try {
        redraw();
      } finally {
        for (const [o, own, prior] of hooked) {
          if (own) o.onBeforeRender = prior;
          else delete o.onBeforeRender;
        }
      }
      const rows = Object.entries(by).sort((a, b) => b[1][1] - a[1][1]);
      return {
        calls: rows.reduce((n, r) => n + r[1][0], 0),
        thousands: Math.round(rows.reduce((n, r) => n + r[1][1], 0)),
        byPass: Object.entries(passes)
          .map(([k, [c, t, uc, ut]]) => `${k} ${c}/${Math.round(t)}k (unsectioned ${uc}/${Math.round(ut)}k)`)
          .join(', '),
        bySection: rows
          .slice(0, most)
          .map(([k, [c, t]]) => `${k} ${c}/${Math.round(t)}k`)
          .join(', '),
        ...(loose
          ? {
              mirrors: Object.fromEntries(
                Object.entries(mirrored).map(([pass, rows]) => [
                  pass,
                  Object.entries(rows)
                    .sort((a, b) => b[1][1] - a[1][1])
                    .slice(0, loose)
                    .map(([tag, [c, t]]) => `${tag} ${c}/${Math.round(t)}k`)
                    .join(', '),
                ]),
              ),
            }
          : {}),
        ...(loose
          ? Object.fromEntries(
              ['mode', 'kind'].map((k) => [
                k === 'mode' ? 'looseByMode' : 'looseByKind',
                Object.entries(free[k])
                  .sort((a, b) => b[1][1] - a[1][1])
                  .slice(0, loose)
                  .map(([tag, [c, t]]) => `${tag} ${c}/${Math.round(t)}k`)
                  .join(', '),
              ]),
            )
          : {}),
      };
    },
    gpu() {
      const gl = renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    },
    // All hiding spots the game knows about, with their difficulty.
    hides() {
      return tryGet(
        () =>
          hides.map((list, d) =>
            list.map((s) => ({ d, name: s[0], x: s[1], z: s[2], floor: s.floor ?? 0 })),
          ),
        [],
      );
    },
    // A census of what is in the scene: instanced batches by geometry and
    // material mode, named groups (people, vehicles), and totals.
    census() {
      const rows = [];
      let instances = 0,
        tris = 0;
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry;
        const count = o.isInstancedMesh ? o.count : 1;
        const t = g.index ? g.index.count / 3 : g.attributes.position.count / 3;
        instances += count;
        tris += t * count;
        rows.push({
          name: o.name || (o.parent && o.parent.name) || '',
          geo: g.type + (g.parameters ? '' : ''),
          verts: g.attributes.position.count,
          count,
          defines: o.material && o.material.defines ? Object.keys(o.material.defines).join(',') : '',
        });
      });
      const named = {};
      for (const c of scene.children) if (c.name) named[c.name] = (named[c.name] || 0) + 1;
      return { meshes: rows.length, instances, triangles: Math.round(tris), named, rows };
    },
    // Every batch in the world by what its name says it is made of: sheet
    // and mode, with how many batches and pieces carry the pair and the
    // three shapes that carry it most. For checking the knock's table
    // (src/knock.js) against what is really built.
    names() {
      const by = {};
      scene.traverse((o) => {
        if (!o.isMesh || !o.name) return;
        const { kind, sheet, mode } = nameOf(o);
        if (mode == null) return;
        const e = (by[sheet + ':' + mode] ??= { batches: 0, pieces: 0, kinds: {} }),
          k = kind.replace(/^round:.*/, 'round');
        e.batches++;
        e.pieces += o.isInstancedMesh ? o.instanceMatrix.count : 1;
        e.kinds[k] = (e.kinds[k] || 0) + 1;
      });
      return Object.entries(by)
        .sort((a, b) => b[1].pieces - a[1].pieces)
        .map(
          ([k, e]) =>
            `${k} ${e.batches}/${e.pieces} ` +
            Object.entries(e.kinds)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3)
              .map(([n]) => n)
              .join(','),
        );
    },
    // The knock: what a knuckle would find in front of the eye (src/knock.js),
    // and what the game's own F has rapped since the page loaded.
    knock(reach) {
      return tryGet(() => {
        const hit = knuckle(eye, reach ?? heights[size] * 0.62);
        return hit && { matter: hit.matter, d: +hit.distance.toFixed(3), name: nameOf(hit).short };
      });
    },
    knocks() {
      return claudeKnocks;
    },
    // The thing the dot has opened on: one that would answer from nearer.
    far() {
      return tryGet(() => {
        const o = beyondReach(eye);
        if (!o) return null;
        const d = o.bounds ? o.bounds.distanceToPoint(eye.position) : o.at.distanceTo(eye.position);
        return { title: o.title, d: +d.toFixed(2), named: nearly(eye, o), dot: document.querySelector('#aim').classList.contains('far') };
      });
    },
    // Everything in this view that would answer a use, found by trying a
    // grid of points on the screen as a click there would. For each thing:
    // what it offers, where it is, how far, how many grid points found it
    // (its size as a target) and the point nearest the middle. A playtester
    // sets this beside the picture: a tempting thing that is not listed
    // does nothing.
    offers(cols = 48, rows = 27) {
      eye.updateMatrixWorld();
      const seen = new Map(),
        r2 = (n) => +n.toFixed(2);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const u = ((i + 0.5) / cols) * 2 - 1,
            v = 1 - ((j + 0.5) / rows) * 2;
          const o = tryGet(() => withinReach(eye, u, v));
          if (!o) continue;
          let e = seen.get(o);
          if (!e) seen.set(o, (e = { title: tryGet(() => o.title, '?'), at: o.at.toArray().map(r2), d: r2(eye.position.distanceTo(o.at)), n: 0, u, v }));
          e.n++;
          if (u * u + v * v < e.u * e.u + e.v * e.v) (e.u = u), (e.v = v);
        }
      const centre = tryGet(() => withinReach(eye, 0, 0));
      return {
        centre: centre ? tryGet(() => centre.title, '?') : null,
        things: [...seen.values()].map((e) => ({ ...e, u: r2(e.u), v: r2(e.v) })).sort((a, b) => a.d - b.d),
      };
    },
    // Every part that moves when used (doors, drawers, lids, flaps). The
    // place to aim at must stand where the part stands, in both rests.
    // With no options: counts, and the settled movers whose target box is
    // not the box of their parts (`gap`, metres). With { test: n }: the n
    // nearest to `near` (default: the eye) are each worked for real: the
    // eye is stood off one of six sides until the centre dot finds the
    // thing, F is pressed, frames run until the part rests, the dot must
    // find it again where it now stands with the other title, and F puts
    // it back. `open: true` keeps only movers that stand worked (built
    // open); `kind` filters by kind; `title` by a word of either title.
    async movers({ test = 0, skip = 0, near = null, most = 30, kind = null, open = null, title = null, frames = 60 } = {}) {
      const all = claudeEveryMover(),
        r2 = (n) => +n.toFixed(2),
        box = new ClaudeT.Box3(),
        c = new ClaudeT.Vector3(),
        from = near ? new ClaudeT.Vector3(...near) : eye.position.clone();
      const gapOf = (item) => {
        if (!item.target || item.fixed) return 0;
        claudeBoundsOf(item.parts, box);
        if (box.isEmpty()) return 0;
        const b = item.target.bounds;
        return Math.max(box.min.distanceTo(b.min), box.max.distanceTo(b.max));
      };
      const label = (item) => tryGet(() => (typeof item.target?.title === 'function' ? item.target.title() : item.target?.title), '?');
      const pool = all.filter(
        (item) =>
          item.target &&
          (kind == null || item.kind === kind) &&
          (open == null || (item.state.s === 1) === open) &&
          (title == null || item.title.some((t) => String(t).toLowerCase().includes(title.toLowerCase()))),
      );
      const out = {
        movers: all.length,
        withTarget: all.filter((i) => i.target).length,
        fixedTarget: all.filter((i) => i.fixed).length,
        builtOpen: all.filter((i) => i.state.s === 1 && i.state.goal === 1).length,
        asleep: all.filter((i) => i.motion?.asleep).length,
        chosen: pool.length,
        kinds: all.reduce((m, i) => ((m[i.kind + (i.locked ? ':locked' : '') + (i.fixed ? ':fixed' : '')] = (m[i.kind + (i.locked ? ':locked' : '') + (i.fixed ? ':fixed' : '')] || 0) + 1), m), {}),
      };
      out.stale = pool
        .filter((i) => i.motion?.asleep)
        .map((i) => ({ title: label(i), kind: i.kind, at: i.target.at.toArray().map(r2), gap: r2(gapOf(i)) }))
        .filter((e) => e.gap > 0.02)
        .slice(0, most);
      if (!test) return out;
      const saved = { p: eye.position.clone(), yaw, pitch };
      const held = paused;
      paused = true;
      const look = (x, y, z) => {
        const dx = x - eye.position.x,
          dy = y - eye.position.y,
          dz = z - eye.position.z;
        yaw = Math.atan2(-dx, -dz);
        pitch = Math.atan2(dy, Math.hypot(dx, dz));
        eye.rotation.set(pitch, yaw, 0, 'YXZ');
        eye.updateMatrixWorld();
      };
      // Stand off each of six sides in turn until the dot is on the thing.
      const find = (item) => {
        const b = item.target.bounds,
          at = b.getCenter(c).clone(),
          reach = Math.min(1.1, 0.7 * item.reach);
        for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0.7, 0.5, 0.7], [-0.7, 0.5, -0.7], [0.7, 0.5, -0.7], [-0.7, 0.5, 0.7], [0, 1, 0.05]]) {
          const half = Math.abs(dx) * (b.max.x - b.min.x) * 0.5 + Math.abs(dy) * (b.max.y - b.min.y) * 0.5 + Math.abs(dz) * (b.max.z - b.min.z) * 0.5;
          const d = half + reach * 0.8;
          eye.position.set(at.x + dx * d, at.y + dy * d, at.z + dz * d);
          look(at.x, at.y, at.z);
          const o = tryGet(() => withinReach(eye, 0, 0));
          if (o === item.target) return [dx, dy, dz];
        }
        return null;
      };
      const rest = async (item) => {
        for (let k = 0; k < frames; k++) {
          redraw();
          await frameOnce();
          if (item.motion?.asleep && item.state.s === item.state.goal) return k;
        }
        return -1;
      };
      const list = pool
        .map((item) => ({ item, d: item.target.at.distanceTo(from) }))
        .sort((a, b) => a.d - b.d)
        .slice(skip, skip + test);
      out.tested = [];
      for (const { item, d } of list) {
        const e = { kind: item.kind, at: item.target.at.toArray().map(r2), d: r2(d), problems: [] };
        // Wake it where it stands, as a visitor near it would.
        eye.position.copy(item.target.at).add(c.set(0.4, 0.2, 0.4));
        item.motion.asleep = false;
        await rest(item);
        e.before = label(item);
        if (gapOf(item) > 0.02) e.problems.push('target ' + r2(gapOf(item)) + ' m off the part at rest');
        const side = find(item);
        if (!side) {
          e.problems.push('the dot never found it from nine sides at rest (' + e.before + ')');
          out.tested.push(e);
          continue;
        }
        const goal = item.state.goal;
        this.press('KeyF');
        if (item.locked) {
          e.after = 'locked: ' + tryGet(() => document.querySelector('#note').textContent, '');
          out.tested.push(e);
          continue;
        }
        if (item.state.goal === goal) e.problems.push('F did nothing');
        const turns = await rest(item);
        if (turns < 0) e.problems.push('never came to rest in ' + frames + ' frames');
        e.after = label(item);
        if (e.after === e.before) e.problems.push('title did not change');
        if (gapOf(item) > 0.02) e.problems.push('target ' + r2(gapOf(item)) + ' m off the part once worked');
        if (!find(item)) e.problems.push('the dot never found it from nine sides once worked (' + e.after + ')');
        else {
          this.press('KeyF');
          const back = await rest(item);
          if (item.state.goal !== goal || back < 0) e.problems.push('did not go back');
          else if (label(item) !== e.before) e.problems.push('title did not come back');
        }
        if (item.state.goal !== goal) {
          // Leave the world as it was found.
          item.state.goal = goal;
          item.motion.asleep = false;
          await rest(item);
        }
        out.tested.push(e);
      }
      eye.position.copy(saved.p);
      yaw = saved.yaw;
      pitch = saved.pitch;
      eye.rotation.set(pitch, yaw, 0, 'YXZ');
      paused = held;
      redraw();
      out.failed = out.tested.filter((e) => e.problems.length).length;
      return out;
    },
    // Look straight at a point in the world from where the eye stands.
    // Where the small life is, so that a look can be taken at it: the ant
    // nests' holes (and how long each trail is), and the fallen leaves
    // nearest a point.
    nests() {
      return tryGet(() => claudeAntNests().map((n) => ({ hole: n.hole.map((v) => +v.toFixed(4)), soil: !!n.soil, trail: +n.trail.L.toFixed(3), food: n.food ? [+n.food.x.toFixed(4), +n.food.z.toFixed(4), n.food.kind] : null })), []);
    },
    // Every nest whose crew is out: each worker as [metres along the trail
    // from the hole, direction (1 out, -1 home), seconds left to wait (at
    // the hole it is underground and not drawn), speed]. Two readings a few
    // seconds apart show whether they walk or mill about.
    ants() {
      return tryGet(
        () =>
          [...claudeAntCrews].map(([index, crew]) => {
            const n = claudeAntNests()[index];
            return {
              nest: index,
              hole: n.hole.map((v) => +v.toFixed(3)),
              L: +n.trail.L.toFixed(4),
              ants: crew.ants.map((a) => [+a.s.toFixed(4), a.dir, +Math.max(0, a.wait).toFixed(2), +a.v.toFixed(4)]),
              scouts: crew.scouts.map((sc) => [+sc.x.toFixed(4), +sc.z.toFixed(4)]),
            };
          }),
        [],
      );
    },
    leaves(x = 0, z = 0, most = 8) {
      return tryGet(
        () =>
          claudeFallenLeaves
            .map((l) => ({ at: [+l[0].toFixed(4), +l[1].toFixed(4), +l[2].toFixed(4)], size: +l[3].toFixed(4), rise: +l[4].toFixed(4), name: l[6], kind: l[7], d: Math.hypot(l[0] - x, l[2] - z) }))
            .sort((a, b) => a.d - b.d)
            .slice(0, most)
            .map((l) => ({ ...l, d: +l.d.toFixed(3) })),
        [],
      );
    },
    // The water under the one or two leaves nearest the eye at 8 mm, where
    // the tardigrades walk: [x, ground, z, radius, leaf].
    underleaf() {
      return tryGet(() => claudeUnderleafPools.map((p) => p.map((v) => +v.toFixed(5))), []);
    },
    // The tardigrades drawn in that water last frame: [x, y, z, heading].
    bears() {
      return tryGet(() => claudeUnderleafBears.map((p) => p.map((v) => +v.toFixed(5))), []);
    },
    aim(x, y, z) {
      const dx = x - eye.position.x,
        dy = y - eye.position.y,
        dz = z - eye.position.z;
      yaw = Math.atan2(-dx, -dz);
      pitch = Math.atan2(dy, Math.hypot(dx, dz));
      eye.rotation.set(pitch, yaw, 0, 'YXZ');
      redraw();
      return { ...this.state(), ...this.prompt() };
    },
    // Ray from the camera through normalized device coords (u,v) in [-1,1].
    pick(u = 0, v = 0) {
      const ray = new ClaudeT.Raycaster();
      ray.setFromCamera(new ClaudeT.Vector2(u, v), eye);
      const hits = ray.intersectObjects(scene.children, true).filter((h) => h.object.visible);
      return hits.slice(0, 4).map((h) => {
        const o = h.object;
        let color = null;
        if (o.isInstancedMesh && o.instanceColor && h.instanceId != null) {
          const c = new ClaudeT.Color();
          o.getColorAt(h.instanceId, c);
          color = '#' + c.getHexString();
        }
        return {
          d: +h.distance.toFixed(3),
          p: h.point.toArray().map((v) => +v.toFixed(3)),
          name: o.name || (o.parent && o.parent.name) || '',
          geo: o.geometry.type,
          instance: h.instanceId ?? null,
          color,
          mode: o.material && o.material.defines ? Object.keys(o.material.defines).join(',') : '',
        };
      });
    },
    // Pairs of box faces that lie in one plane, look the same way and
    // overlap: they fight for the same pixels and flicker as the eye
    // moves, whatever the depth buffer holds. Only boxes square to the
    // world are read. `least` is the smallest shared area in square
    // metres; `same` also lists pairs of one colour and one material.
    fights({ least = 0.0004, limit = 60, same = false, min = null, max = null } = {}) {
      const m = new ClaudeT.Matrix4(),
        c = new ClaudeT.Color();
      const faces = new Map();
      let boxes = 0,
        skipped = 0;
      scene.traverse((o) => {
        if (!o.isInstancedMesh || o.geometry.type !== 'BoxGeometry') return;
        const mode = o.material && o.material.defines ? Object.keys(o.material.defines).join(',') : '';
        if (o.material && (o.material.transparent || o.material.depthWrite === false)) return;
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m);
          m.premultiply(o.matrixWorld);
          const e = m.elements;
          // Each column must lie along one world axis.
          const lo = [e[12], e[13], e[14]],
            hi = [e[12], e[13], e[14]];
          let square = true;
          for (let k = 0; k < 3 && square; k++) {
            const col = [e[k * 4], e[k * 4 + 1], e[k * 4 + 2]];
            const len = Math.hypot(...col);
            const main = col.findIndex((v) => Math.abs(Math.abs(v) - len) < len * 1e-6);
            if (main < 0 || len < 1e-7) square = false;
            else {
              lo[main] -= len / 2;
              hi[main] += len / 2;
            }
          }
          if (!square) {
            skipped++;
            continue;
          }
          if (min && (hi[0] < min[0] || hi[1] < min[1] || hi[2] < min[2])) continue;
          if (max && (lo[0] > max[0] || lo[1] > max[1] || lo[2] > max[2])) continue;
          boxes++;
          let color = 0;
          if (o.instanceColor) {
            o.getColorAt(i, c);
            color = c.getHex();
          }
          for (let axis = 0; axis < 3; axis++) {
            const u = (axis + 1) % 3,
              v = (axis + 2) % 3;
            for (const sign of [-1, 1]) {
              const at = sign < 0 ? lo[axis] : hi[axis];
              const key = axis + ':' + sign + ':' + Math.round(at * 20000);
              let list = faces.get(key);
              if (!list) faces.set(key, (list = []));
              list.push([lo[u], hi[u], lo[v], hi[v], at, color, o.material.uuid, mode, lo, hi]);
            }
          }
        }
      });
      const out = [];
      let pairs = 0;
      for (const [key, list] of faces) {
        if (list.length < 2) continue;
        list.sort((a, b) => a[0] - b[0]);
        for (let i = 0; i < list.length; i++) {
          const a = list[i];
          for (let j = i + 1; j < list.length && list[j][0] < a[1]; j++) {
            const b = list[j];
            if (Math.abs(a[4] - b[4]) > 3e-5) continue;
            const du = Math.min(a[1], b[1]) - Math.max(a[0], b[0]),
              dv = Math.min(a[3], b[3]) - Math.max(a[2], b[2]);
            if (du <= 1e-4 || dv <= 1e-4 || du * dv < least) continue;
            if (!same && a[5] === b[5] && a[6] === b[6]) continue;
            pairs++;
            const [axis, sign] = key.split(':').map(Number);
            const u = (axis + 1) % 3,
              v = (axis + 2) % 3;
            const centre = [0, 0, 0];
            centre[axis] = a[4];
            centre[u] = (Math.max(a[0], b[0]) + Math.min(a[1], b[1])) / 2;
            centre[v] = (Math.max(a[2], b[2]) + Math.min(a[3], b[3])) / 2;
            const tell = (f) =>
              f[8].map((q, k) => +q.toFixed(3) + '..' + +f[9][k].toFixed(3)).join(' ') + ' #' + f[5].toString(16).padStart(6, '0') + ' ' + f[7];
            out.push({
              face: 'xyz'[axis] + (sign < 0 ? '-' : '+'),
              at: centre.map((q) => +q.toFixed(3)),
              area: +(du * dv).toFixed(5),
              a: tell(a),
              b: tell(b),
            });
          }
        }
      }
      out.sort((p, q) => q.area - p.area);
      return { boxes, skipped, pairs, worst: out.slice(0, limit) };
    },
    // Instanced pieces whose centres fall inside an axis-aligned box.
    within(min, max, limit = 400) {
      const out = [];
      const m = new ClaudeT.Matrix4(),
        p = new ClaudeT.Vector3(),
        q = new ClaudeT.Quaternion(),
        s = new ClaudeT.Vector3(),
        c = new ClaudeT.Color();
      for (const o of scene.children) {
        if (!o.isInstancedMesh) continue;
        for (let i = 0; i < o.count && out.length < limit; i++) {
          o.getMatrixAt(i, m);
          m.decompose(p, q, s);
          if (p.x < min[0] || p.y < min[1] || p.z < min[2] || p.x > max[0] || p.y > max[1] || p.z > max[2])
            continue;
          if (o.instanceColor) o.getColorAt(i, c);
          out.push({
            geo: o.geometry.type,
            p: p.toArray().map((v) => +v.toFixed(3)),
            s: s.toArray().map((v) => +v.toFixed(3)),
            color: o.instanceColor ? '#' + c.getHexString() : null,
            mode: o.material && o.material.defines ? Object.keys(o.material.defines).join(',') : '',
          });
        }
      }
      return out;
    },
    // Canvas textures and their sizes (useful for spotting reuse/duplication).
    textures() {
      return tryGet(
        () =>
          Object.entries(textures).map(([k, t]) => ({
            k,
            w: t.image && t.image.width,
            h: t.image && t.image.height,
          })),
        [],
      );
    },
    // Read the pixels of a named canvas texture as a data URL (for reading
    // the lettering on signs, notes, book spines).
    textureURL(name, max = 1024) {
      const t = tryGet(() => textures[name]);
      if (!t || !t.image) return null;
      const img = t.image;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * scale));
      c.height = Math.max(1, Math.round(img.height * scale));
      try {
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL('image/png');
      } catch (e) {
        return null;
      }
    },
    // The game's own stair route from one level to the next, and its doors.
    stairsPath: (i, left, level, h) => claudeStairsPath({ i, left }, level, h),
    entryPaths: (i, left, level) => claudeEntryPaths({ i, left }, level),
    // Real play. The game's own frame loop runs unpaused, exactly as for a
    // player; this only holds W and steers toward waypoints [x, z, feet].
    // It reports a dead loop (the picture freezes), new errors, and where
    // the visitor stopped. keysDown lists extra keys to hold (ShiftLeft).
    // With draw: false the game's own movement runs at a steady `hz` steps
    // a second without drawing, and timeout and stuck count simulated
    // seconds: the same walk in seconds of machine time, for a renderer
    // too slow to climb a staircase in real time.
    async drive(points, { timeout = 40, reach = 0.22, keysDown = [], stuck = 3, sound = false, draw: drawn = true, hz = 60 } = {}) {
      const before = (window.__claudeErrors || []).length;
      // A player's first movement key switches the sound on (unlock in main.js).
      if (sound) unlock();
      const t0 = performance.now();
      const trail = [];
      let k = 0,
        sampled = 0,
        dead = false,
        blocked = false,
        frames = 0,
        worst = 0,
        seen = last,
        moved = t0,
        from = [eye.position.x, eye.position.z, feet];
      paused = !drawn;
      playing = true;
      last = performance.now();
      try {
        while (k < points.length) {
          if (drawn) await frameOnce();
          else {
            move(1 / hz);
            frames++;
            if (frames % 600 === 0) await new Promise((r) => setTimeout(r));
          }
          const now = drawn ? performance.now() : t0 + (frames / hz) * 1000;
          if (now - t0 > timeout * 1000) break;
          // frame() writes `last` when it finishes; an exception leaves it stale.
          if (!drawn) {
          } else if (last !== seen) {
            frames++;
            worst = Math.max(worst, last - seen);
            seen = last;
          } else if (now - last > 1500) {
            dead = true;
            break;
          }
          const [tx, tz, ty] = points[k];
          const dx = tx - eye.position.x,
            dz = tz - eye.position.z;
          if (Math.hypot(dx, dz) < reach && (ty === undefined || Math.abs(feet - ty) < 0.4)) {
            k++;
            // A waypoint reached is progress. Without this a walker that
            // doubles back here stays within 4 cm of where it last
            // counted as moving for longer than `stuck` allows at 8 mm.
            from = [eye.position.x, eye.position.z, feet];
            moved = now;
            continue;
          }
          yaw = Math.atan2(-dx, -dz);
          eye.rotation.set(pitch, yaw, 0, 'YXZ');
          keys.add('KeyW');
          for (const key of keysDown) keys.add(key);
          if (now - sampled > 250) {
            sampled = now;
            trail.push([+eye.position.x.toFixed(2), +eye.position.z.toFixed(2), +feet.toFixed(2)]);
          }
          if (
            Math.hypot(eye.position.x - from[0], eye.position.z - from[1]) > 0.04 ||
            Math.abs(feet - from[2]) > 0.02
          ) {
            from = [eye.position.x, eye.position.z, feet];
            moved = now;
          } else if (now - moved > stuck * 1000) {
            blocked = true;
            break;
          }
        }
      } finally {
        keys.delete('KeyW');
        for (const key of keysDown) keys.delete(key);
        // Stop drawing once the walk is over: an idle page left running
        // costs every other browser on the machine its frames.
        paused = true;
      }
      return {
        reached: k,
        of: points.length,
        dead,
        blocked,
        seconds: +((drawn ? performance.now() - t0 : (frames / hz) * 1000) / 1000).toFixed(1),
        took: +((performance.now() - t0) / 1000).toFixed(1),
        frames,
        worstFrameMs: Math.round(worst),
        hidden: document.hidden,
        sound: tryGet(() => document.querySelector('#audio').title, null),
        at: [+eye.position.x.toFixed(3), +eye.position.z.toFixed(3), +feet.toFixed(3)],
        next: points[k] || null,
        errors: (window.__claudeErrors || []).slice(before),
        trail: trail.slice(-8),
      };
    },
    // What the player is being offered right now.
    prompt() {
      const b = document.querySelector('#climb'),
        g = document.querySelector('#guide'),
        n = document.querySelector('#note');
      // `climb` is what F would do now. A thing a pace out of reach is named
      // on the same line, dimmed: that is `nearly`, never `climb`.
      const faint = b.classList.contains('far');
      return {
        climb: b.hidden || faint ? null : b.lastElementChild.textContent,
        nearly: !b.hidden && faint ? b.lastElementChild.textContent : null,
        guide: g.hidden ? null : g.textContent,
        note: n.hidden ? null : n.textContent,
        place: document.querySelector('h1').textContent,
        size: document.querySelector('#ratio').textContent,
        climbing: climb.active,
      };
    },
    // A real key press through the game's own handlers.
    press(code, hold = 0) {
      // The game ignores keys while it is held: let this one through.
      const held = paused;
      paused = false;
      dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
      if (!hold) dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
      paused = held;
      return this.prompt();
    },
    release(code) {
      dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
    },
    // What the game's own frames put on the canvas: runs play() and copies
    // the canvas after each of the game's frames, before the browser shows
    // it. Returns the last copy as a JPEG data URL. (A screenshot of a page
    // left by play() can show an empty canvas: opening the page again
    // resizes it, and a resized canvas is blank until the next frame.)
    async filmed(seconds = 1) {
      const c = document.createElement('canvas'),
        g = c.getContext('2d');
      let shots = 0;
      const r = await this.play(seconds, () => {
        const v = renderer.domElement;
        if (c.width !== v.width || c.height !== v.height) (c.width = v.width), (c.height = v.height);
        g.drawImage(v, 0, 0);
        shots++;
        return false;
      });
      return { ...r, shots, picture: c.toDataURL('image/jpeg', 0.88) };
    },
    // Let the game's own loop run for some wall-clock seconds.
    async play(seconds = 1, until) {
      const before = (window.__claudeErrors || []).length;
      const t0 = performance.now();
      paused = false;
      playing = true;
      last = performance.now();
      let seen = last,
        dead = false,
        frames = 0;
      while (performance.now() - t0 < seconds * 1000) {
        await frameOnce();
        if (last !== seen) {
          frames++;
          seen = last;
        } else if (performance.now() - last > 1500) {
          dead = true;
          break;
        }
        if (until && until()) break;
      }
      // Leave the page held, as every other probe does: a game left running
      // between commands draws flat out and starves the other browsers.
      paused = true;
      return {
        ...this.state(),
        ...this.prompt(),
        dead,
        frames,
        seconds: +((performance.now() - t0) / 1000).toFixed(2),
        errors: (window.__claudeErrors || []).slice(before),
      };
    },
    // The achievements: what the menu lists, and what has been earned.
    feats() {
      return {
        tally: tally(),
        list: claudeFeatsListed().map((f) => ({ id: f.id, family: f.family, name: f.name, line: f.line, hint: f.hint, secret: f.secret, needs: f.needs ?? null, at: f.at || 0 })),
        toast: tryGet(() => {
          const b = document.querySelector('#feat');
          return b.hidden ? null : b.textContent;
        }),
        storage: [localStorage.length, sessionStorage.length],
      };
    },
    doorways: () => claudeDoorways,
    // walk() without the picture: stand at (x, z) on the floor nearest
    // `level`, at size n, facing (a, b). Returns false where nobody can stand.
    place(x, z, a, b, n = 0, level = 0) {
      climb.cancel();
      strideMotion.cancel();
      size = n;
      stature = heights[n];
      yaw = a;
      pitch = b;
      eye.near = Math.min(0.032, stature * 0.04);
      eye.updateProjectionMatrix();
      const floor = footing(x, z, level, stature);
      if (!Number.isFinite(floor)) return false;
      feet = floor;
      eye.position.set(x, feet + stature * 0.923, z);
      eye.rotation.set(b, a, 0, 'YXZ');
      syncSize();
      move(0.01);
      return true;
    },
    // One tick of the achievements from where the visitor stands now.
    tick() {
      featsTick({ x: eye.position.x, z: eye.position.z, eye: eye.position.y, feet, size, h: heights[size], place: document.querySelector('h1').textContent, yaw, pitch, clock });
    },
    // The game's own frame without drawing: movement, the achievements,
    // the city clock and the hour, `hz` steps a second of simulated time.
    // keysDown are held throughout; `until()` stops it early.
    async run(seconds = 1, { hz = 60, keysDown = [], until = null, each = null } = {}) {
      const before = (window.__claudeErrors || []).length;
      const n = Math.round(seconds * hz),
        dt = 1 / hz;
      playing = true;
      for (const k of keysDown) keys.add(k);
      let i = 0;
      try {
        for (; i < n; i++) {
          if (each) each({ keys, clock, i, feet, x: eye.position.x, z: eye.position.z });
          move(dt);
          featsTick({ x: eye.position.x, z: eye.position.z, eye: eye.position.y, feet, size, h: heights[size], place: document.querySelector('h1').textContent, yaw, pitch, clock });
          const rate = cityRate(stature);
          if (streetMotion) {
            clock += dt * rate;
            keepDaylight(dt * (1 - rate));
          }
          characterTime += dt * rate;
          if (i % 6 === 0) {
            tryGet(() => photocells(dt * 6, reduced));
            tryGet(() => hourTick(clock, false));
            tryGet(() => updateStreet(clock, characterTime, streetMotion));
          }
          if (until && until()) break;
          if (i % 240 === 0) await new Promise((r) => setTimeout(r));
        }
      } finally {
        for (const k of keysDown) keys.delete(k);
        paused = true;
      }
      return { steps: i, sim: +(i / hz).toFixed(2), at: [+eye.position.x.toFixed(3), +eye.position.z.toFixed(3), +feet.toFixed(3)], size, ...this.prompt(), errors: (window.__claudeErrors || []).slice(before) };
    },
    // Face a direction and walk: held W for `seconds` of simulated time.
    face(y, p = pitch) {
      yaw = y;
      pitch = p;
      eye.rotation.set(p, y, 0, 'YXZ');
      eye.updateMatrixWorld();
    },
    // Time a few frames at the current view (ms per draw, CPU side + GPU sync).
    async perf(n = 30) {
      const gl = renderer.getContext();
      const t0 = performance.now();
      for (let k = 0; k < n; k++) {
        redraw();
        gl.finish();
      }
      return +((performance.now() - t0) / n).toFixed(2);
    },
  };
}
