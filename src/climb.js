import { cellarLadder } from './subgrade.js';
import { serviceMast } from './curb.js';
import { pullUp } from './perches.js';
import { roof, world } from './geography.js';
import { tanks } from './eaves.js';
import { clear } from './route.js';
import { liftClimb } from './lifts.js';
import { lineWays } from './washline.js';

export const ladders = Object.entries(tanks).map(([n, [u, v, r, h, t]]) => {
  const id = +n,
    west = id % 2 === 0,
    side = west ? -1 : 1;
  const [x, z] = world(Math.floor(id / 2) - 1, west, u, r + 0.235 - v);
  return { id, x, z, side, radius: r, top: roof + h + t - 0.16 };
});
// A way too small for the visitor is offered where they could walk to its
// foot at the smaller size, so nobody is drawn through a bench. Sample the
// floor as that smaller visitor would cross it, up to the ladder's stiles.
let walked = null;
function openWalk(fits, p, feet, [x, z], h) {
  if (walked && Math.hypot(p.x - walked[0], p.z - walked[1]) < 0.004 && walked[2] === x && walked[3] === z)
    return walked[4];
  const d = Math.hypot(x - p.x, z - p.z),
    n = Math.ceil(d / 0.021);
  let ok = true;
  for (let i = 0; i < n && d * (1 - i / n) > 0.13; i++)
    if (!fits(p.x + ((x - p.x) * i) / n, p.z + ((z - p.z) * i) / n, h, feet)) {
      ok = false;
      break;
    }
  walked = [p.x, p.z, x, z, ok];
  return ok;
}
// A visitor can walk the conical cap while still tethered to the ladder.
// F retraces the way to the handrails before starting the descent.
export function ladderControl(button) {
  let route = null,
    near = null;
  // `faint` names a thing a pace out of reach: shown only when nothing else
  // is offered, dimmed and without the key (style.css, #climb.far).
  function prompt(other = '', faint = '', fromLadder = false) {
    const own = route?.upper
      ? 'Reverse'
      : near?.upper
        ? near.name
        : route
          ? route.dir < 0
            ? 'Climb back up'
            : 'Climb down'
          : near
            ? 'Climb ladder'
            : other;
    const message = fromLadder ? other : own || faint;
    // (the game's own check drives this with a bare object for a button)
    button.classList?.toggle('far', !own && !!faint);
    if (!message) {
      button.hidden = true;
      return;
    }
    if (button.lastElementChild.textContent !== message) button.lastElementChild.textContent = message;
    button.hidden = false;
  }
  function approach(p, feet, yaw, h, fits, other, faint) {
    near = null;
    if (Math.abs(feet - roof) < 0.007)
      for (const site of ladders) {
        const { x, z, side } = site;
        const a = side * (p.x - x);
        if (a <= 0 || a > 1.141 || Math.abs(p.z - z) > 0.543 || Math.sin(yaw) * side < 0.421) continue;
        const foot = x + 0.411 * side;
        if (!clear(fits, [p.x, p.z, feet], [foot, z, roof], h)) continue;
        near = { ...site, tank: true, foot, x0: p.x, z0: p.z };
        break;
      }
    if (h < 0.071 && feet < 0.002 && Math.hypot(p.x - serviceMast.x, p.z - serviceMast.z) < 0.062)
      near = { ...serviceMast, foot: serviceMast.x, x0: p.x, z0: p.z };
    if (!near) near = cellarLadder(p, feet, h);
    if (!near) near = liftClimb(p, feet, h);
    if (!near) near = lineWays(p, feet, h, roof);
    if (near?.fit < h && !openWalk(fits, p, feet, near.lower, near.fit)) near = null;
    if (!near && !other) near = pullUp(p, feet, yaw, h, fits);
    prompt(other, faint);
  }
  function engage() {
    if (route) route.dir = -route.dir;
    else if (near) {
      route = { ...near, t: 0, dir: 1 };
      near = null;
    } else return false;
    prompt();
    return true;
  }
  function cancel() {
    near = route = null;
    prompt();
  }
  // A short approach, a vertical pull and a step over the rim. The
  // player can turn freely or reverse without leaving a floating camera.
  function scramble(p, dt, bob) {
    const { up, upper, lower, first, dir } = route;
    const a = up ? lower : upper;
    const rise = upper[2] - lower[2];
    // A visitor who shrank some way off crosses the floor at a small run.
    const span = 0.43 + rise * 1.16,
      walk = route.fit ? Math.hypot(a[0] - first[0], a[1] - first[1]) / 0.9 : 0;
    const pace = route.t < 0.175 && walk > 0.175 * span ? 0.175 / walk : 1 / span;
    const t = (route.t = Math.max(0, Math.min(1, route.t + dir * dt * pace)));
    const arc = (v) => (v >= 1 ? 1 : v <= 0 ? 0 : v * v * (3 - 2 * v));
    const align = arc(t / 0.175);
    const u = up ? t : 1.175 - t;
    const k = arc((u - 0.175) / 0.66);
    const over = arc((u - 0.815) / 0.185);
    const bounce = bob ? 0.009 * Math.sin(6 * Math.PI * k) : 0;
    p.x = first[0] + (a[0] - first[0]) * align + (upper[0] - lower[0]) * (up ? over : over - 1);
    p.z = first[1] + (a[1] - first[1]) * align + (upper[1] - lower[1]) * (up ? over : over - 1);
    const y =
      lower[2] + rise * k + 0.026 * Math.sin(Math.PI * over) + bounce + (first[2] - a[2]) * (1 - align);
    if (t === 1 || (!t && dir < 0)) cancel();
    return y;
  }
  const approachLength = 0.567;
  function capWalk(p, dt, h, yaw, forward, strafe) {
    const a = route, rim = a.radius + 0.1315;
    const cx = a.x - a.side * (a.radius + 0.235);
    const speed = Math.min(1.92, 0.28 + 1.4 * h);
    const pace = speed * dt / Math.max(1, Math.hypot(forward, strafe));
    const trail = a.trail ??= [[a.foot, a.z]];
    if (a.dir < 0) {
      // Spend this frame's travel budget walking the path backwards.
      let left = Math.max(1.4, speed) * dt;
      while (trail.length) {
        const [x, z] = trail.at(-1);
        const distance = Math.hypot(x - p.x, z - p.z);
        if (distance > left) {
          p.x += (x - p.x) * left / distance;
          p.z += (z - p.z) * left / distance;
          break;
        }
        p.x = x;
        p.z = z;
        trail.pop();
        left -= distance;
      }
      if (!trail.length) a.trail = null;
    } else {
      const dx = (Math.cos(yaw) * strafe - Math.sin(yaw) * forward) * pace;
      const dz = (-Math.sin(yaw) * strafe - Math.cos(yaw) * forward) * pace;
      const safe = (x, z) => {
        const d = Math.hypot(x - cx, z - a.z);
        const onRungs = a.side * (x - cx) > rim - 0.36 && a.side * (x - a.foot) <= 0 && Math.abs(z - a.z) < 0.18;
        if (!onRungs && (d > rim - 0.055 || d < 0.19 + 0.09 * h)) return false;
        // The duck hatch at 44 sits just left of the stiles.
        return a.id !== 0 || Math.hypot(x - cx + 1.024, z - a.z - 0.234) > 0.206;
      };
      if (safe(p.x + dx, p.z)) p.x += dx;
      if (safe(p.x, p.z + dz)) p.z += dz;
      const [lastX, lastZ] = trail.at(-1);
      if (Math.hypot(p.x - lastX, p.z - lastZ) > 0.065) {
        // Erase loops so a long exploration still has a short return.
        const previous = trail.findIndex(([x, z]) => Math.hypot(x - p.x, z - p.z) < 0.12);
        if (previous >= 0) trail.length = previous + 1;
        if (Math.hypot(p.x - trail.at(-1)[0], p.z - trail.at(-1)[1]) > 0.065) trail.push([p.x, p.z]);
      }
    }
    const d = Math.hypot(p.x - cx, p.z - a.z);
    const step = Math.min(1, Math.max(0, (rim + 0.5145 - d) / 0.5145));
    return a.top + 0.222 * step + 0.576 * Math.min(1, Math.max(0, (rim - d) / (0.896 * rim)));
  }
  function travel(p, dt, h, bob, yaw = 0, forward = 0, strafe = 0) {
    if (route.upper) return scramble(p, dt, bob);
    const a = route,
      base = a.base ?? roof,
      length = a.top - base;
    const end = length + approachLength;
    if (a.tank && a.t === end && (a.trail || (a.dir > 0 && (forward || strafe))))
      return capWalk(p, dt, h, yaw, forward, strafe);
    a.t = Math.min(end, Math.max(0, a.t + dt * a.dir * (a.mast ? 0.92 : h < 0.3 ? 1.47 : 1.992)));
    const u = Math.min(1, a.t / approachLength),
      q = u * u * (3 - 2 * u);
    const rise = Math.max(0, a.t - approachLength);
    const step = (rise * Math.PI) / 0.312,
      wave = Math.min(1, 3 * rise, 4 * (length - rise));
    p.x = a.x0 + (a.foot - a.x0) * q;
    p.z = a.z0 + (a.z - a.z0) * q + (bob ? Math.sin(step) * wave * (a.mast ? 0.0041 : 0.038) : 0);
    if (!a.t && a.dir < 0) cancel();
    return base + rise - (bob ? 0.017 * wave * Math.sin(2 * step) : 0);
  }
  return {
    approach,
    engage,
    cancel,
    travel,
    get crossing() {
      return Boolean(route?.upper || (route?.mast && route.dir === 1 && route.t < route.top + 0.55));
    },
    get mast() {
      return !!route?.mast;
    },
    // The height a route in progress needs, if it is a narrow one.
    get fit() {
      return route?.fit;
    },
    tankPrompt(item) {
      prompt(item?.title, '', item?.fromLadder);
    },
    get atTank() {
      return route?.tank && route.dir > 0 && route.t >= route.top - roof + approachLength;
    },
    get active() {
      return Boolean(route);
    },
  };
}
