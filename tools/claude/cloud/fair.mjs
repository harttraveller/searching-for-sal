#!/usr/bin/env node
// Keeps the shared browsers moving. When a tool is waiting for a browser,
// a browser nobody has used for a while is given up: its Chrome is stopped
// and its slot freed (or handed to the lead's checkout when the lead waits).
// It only ever touches browsers started by this session's own tools, as
// recorded in the slot files.
import { readFileSync, readdirSync, writeFileSync, renameSync, rmSync, mkdirSync, rmdirSync, statSync, readlinkSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const dir = '/tmp/claude-browsers',
  lead = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'),
  log = process.env.CLAUDE_LOGS ? path.join(process.env.CLAUDE_LOGS, 'fair.log') : path.join(os.tmpdir(), 'claude-fair.log'),
  idleOthers = 100000,
  idleLead = 50000,
  turnOthers = 360000,
  turnLead = 120000,
  hardOthers = 900000;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const nap = new Int32Array(new SharedArrayBuffer(4));
const say = (...a) => appendFileSync(log, new Date().toISOString().slice(11, 19) + ' ' + a.join(' ') + '\n');
function slots() {
  const out = [];
  for (let k = 0; k < 4; k++) {
    // A record caught half written does not parse: look again, do not take
    // the slot for free.
    let record = null;
    for (let n = 0; n < 5 && !record; n++) {
      let text;
      try {
        text = readFileSync(path.join(dir, k + '.json'), 'utf8');
      } catch {
        break;
      }
      try {
        record = JSON.parse(text);
      } catch {
        Atomics.wait(nap, 0, 0, 12);
      }
    }
    out.push(record ? { k, ...record } : { k, owner: null });
  }
  return out;
}
// Tools now running, by the checkout they belong to.
function tools() {
  const roots = new Map();
  for (const p of readdirSync('/proc')) {
    if (!/^\d+$/.test(p)) continue;
    try {
      const args = readFileSync(`/proc/${p}/cmdline`, 'utf8').split('\0');
      if (!/node$/.test(args[0])) continue;
      const script = args.find((a) => a.includes('tools/claude/') && a.endsWith('.mjs'));
      if (!script || script.includes('fair.mjs')) continue;
      const cwd = readlinkSync(`/proc/${p}/cwd`);
      const full = path.resolve(cwd, script);
      const root = full.slice(0, full.indexOf('/tools/claude/'));
      roots.set(root, (roots.get(root) || 0) + 1);
    } catch {}
  }
  return roots;
}
async function locked(work) {
  const lock = path.join(dir, 'lock');
  for (let n = 0; n < 200; n++) {
    try {
      mkdirSync(lock);
      try {
        return work();
      } finally {
        rmdirSync(lock);
      }
    } catch {
      try {
        if (Date.now() - statSync(lock).mtimeMs > 20000) rmdirSync(lock);
      } catch {}
      await pause(100);
    }
  }
}
const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
function portPid(k) {
  for (const p of readdirSync('/proc')) {
    if (!/^\d+$/.test(p)) continue;
    try {
      const cmd = readFileSync(`/proc/${p}/cmdline`, 'utf8');
      if (cmd.includes(`--remote-debugging-port=${9333 + k}\0`) && !cmd.includes('--type=')) return Number(p);
    } catch {}
  }
  return 0;
}
const waitingSince = new Map(),
  since = new Map();
// Holders found at start are taken to have had their browsers a while.
let first = true;
for (;;) {
  try {
    const now = Date.now(),
      held = slots(),
      running = tools(),
      owners = new Set(held.map((s) => s.owner).filter(Boolean));
    const waiters = [...running.keys()].filter((r) => !owners.has(r));
    for (const w of waiters) if (!waitingSince.has(w)) waitingSince.set(w, now);
    for (const w of [...waitingSince.keys()]) if (!waiters.includes(w)) waitingSince.delete(w);
    const leadWaits = waiters.includes(lead);
    const ripe = waiters.some((w) => now - waitingSince.get(w) > 15000);
    // How long each holder has had its browser.
    for (const s of held) {
      const was = since.get(s.k);
      if (!s.owner) since.delete(s.k);
      else if (!was || was.owner !== s.owner) since.set(s.k, { owner: s.owner, at: first ? now - 300000 : now });
    }
    if (waiters.length && ripe && !held.some((s) => !s.owner)) {
      const limit = leadWaits ? idleLead : idleOthers;
      let idle = held
        .filter((s) => s.owner && !s.keep && !running.has(s.owner) && now - s.used > limit)
        .sort((a, b) => a.used - b.used)[0];
      let why = 'idle';
      // Nobody is idle: turns. Whoever has held a browser longest, and for
      // longer than a turn, gives it up between two of its calls.
      if (!idle) {
        const turn = leadWaits ? turnLead : turnOthers;
        idle = held
          .filter((s) => s.owner && s.owner !== lead && !s.keep && !running.has(s.owner) && now - since.get(s.k).at > turn && now - s.used > 2500)
          .sort((a, b) => since.get(a.k).at - since.get(b.k).at)[0];
        why = 'turn over';
      }
      // A holder that never pauses between calls: after a quarter of an hour
      // with others waiting its browser is taken in the middle of whatever it
      // is doing. Never the lead's, never a reserved slot.
      if (!idle) {
        idle = held
          .filter((s) => s.owner && s.owner !== lead && !s.keep && now - since.get(s.k).at > hardOthers)
          .sort((a, b) => since.get(a.k).at - since.get(b.k).at)[0];
        why = 'taken after a quarter of an hour, busy or not,';
      }
      if (idle) {
        const done = await locked(() => {
          const again = slots()[idle.k];
          if (again.owner !== idle.owner || (again.used !== idle.used && !why.startsWith('taken'))) return false;
          if (leadWaits) {
            // Replaced whole, never rewritten in place (see lib.mjs).
            const file = path.join(dir, idle.k + '.json');
            writeFileSync(file + '.fair.tmp', JSON.stringify({ owner: lead, pid: 0, used: Date.now() }));
            renameSync(file + '.fair.tmp', file);
          }
          else rmSync(path.join(dir, idle.k + '.json'), { force: true });
          return true;
        });
        if (done) {
          // The record may have lost the browser's process id (a slot that
          // changed hands): find it by its port.
          const victim = idle.pid && alive(idle.pid) ? idle.pid : portPid(idle.k);
          if (victim && alive(victim)) {
            try {
              process.kill(victim);
            } catch {}
            for (let n = 0; n < 40 && alive(victim); n++) await pause(150);
            if (alive(victim))
              try {
                process.kill(victim, 'SIGKILL');
              } catch {}
          }
          say('slot', idle.k, why, 'idle', Math.round((now - idle.used) / 1000) + 's, held', Math.round((now - (since.get(idle.k)?.at ?? now)) / 1000) + 's, taken from', path.basename(idle.owner), leadWaits ? 'for the lead' : 'for ' + waiters.map((w) => path.basename(w)).join(','));
        }
      }
    }
  } catch (e) {
    say('error', e.message);
  }
  first = false;
  await pause(2000);
}
