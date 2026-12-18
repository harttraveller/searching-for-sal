#!/usr/bin/env node
// Keeps the shared browsers moving, and in turn. When a tool is waiting for
// a browser, a browser nobody has used for a while is given up, or one whose
// holder has had its turn. The freed slot is not left for whoever asks
// first: it is handed to the checkout that has had least browser time
// lately (to the lead's checkout first, when the lead waits). It only ever
// touches browsers started by this session's own tools, as recorded in the
// slot files or listening on the review ports.
//
// It also rests them. A loaded world draws frames for nobody, at a core
// apiece: three of them left one core of four for whoever was building a
// world, which then took four minutes instead of a minute and a half. A
// browser that no tool is connected to, and whose holder has no tool
// running, is stopped where it stands (SIGSTOP to it and its children)
// after a few seconds, and continued the moment a tool knocks at its port
// or its holder starts a tool. Nothing in it moves while it is stopped.
import { readFileSync, readdirSync, writeFileSync, renameSync, rmSync, mkdirSync, rmdirSync, statSync, readlinkSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
// Start it once and leave it running:
//   nohup node tools/claude/cloud/fair.mjs > /dev/null 2>&1 &
// CLAUDE_LOGS names the directory for its log (fair.log; default: the
// system's temporary directory). CLAUDE_SCRATCH names the directory where
// the lead keeps scripts of its own that call the review tools: a tool
// started from there counts for the checkout it was started in.
const dir = process.env.CLAUDE_BROWSER_SLOTS || '/tmp/claude-browsers',
  lead = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'),
  trees = lead + '/.claude/worktrees/',
  scratch = path.resolve(process.env.CLAUDE_SCRATCH || os.tmpdir()) + '/',
  log = process.env.CLAUDE_LOGS ? path.join(process.env.CLAUDE_LOGS, 'fair.log') : path.join(os.tmpdir(), 'claude-fair.log'),
  idleOthers = 100000,
  idleLead = 50000,
  turnOthers = 360000,
  turnLead = 120000,
  hardOthers = 900000,
  // A slot handed to a waiter that has not taken it up in this long was
  // handed to a tool that wanted no browser.
  takeUp = 25000,
  // Browser time counts against a checkout for about this long.
  memory = 2700;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const nap = new Int32Array(new SharedArrayBuffer(4));
const say = (...a) => appendFileSync(log, new Date().toISOString().slice(11, 19) + ' ' + a.join(' ') + '\n');
const short = (root) => (root === lead ? 'the lead' : path.basename(root).replace('agent-', '').slice(0, 6));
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
// The checkout a path lies in.
function rootOf(p) {
  if (p.startsWith(trees)) {
    const name = p.slice(trees.length).split('/')[0];
    return name ? trees + name : null;
  }
  return p === lead || p.startsWith(lead + '/') ? lead : null;
}
// Tools now running, by the checkout they belong to: a review tool of the
// checkout's own, or a script kept in the scratch directory and started from
// inside the checkout. Builds and the bundle check want no browser.
const never = /(^|\/)(build|bundle|fair\d?|memguard)\.mjs$/;
function tools() {
  const roots = new Map();
  for (const p of readdirSync('/proc')) {
    if (!/^\d+$/.test(p)) continue;
    try {
      const args = readFileSync(`/proc/${p}/cmdline`, 'utf8').split('\0');
      if (!/node$/.test(args[0])) continue;
      const script = args.slice(1).find((a) => /\.[cm]?js$/.test(a) && !a.startsWith('-'));
      if (!script || never.test(script)) continue;
      const cwd = readlinkSync(`/proc/${p}/cwd`);
      const full = path.resolve(cwd, script);
      let root = null;
      if (full.includes('/tools/claude/')) root = rootOf(full);
      else if (full.startsWith(scratch)) root = rootOf(cwd);
      if (!root) continue;
      (roots.get(root) || roots.set(root, []).get(root)).push(Number(p));
    } catch {}
  }
  return roots;
}
async function locked(work) {
  const lock = path.join(dir, 'lock');
  for (let n = 0; n < 200; n++) {
    let mine = false;
    try {
      mkdirSync(lock);
      mine = true;
    } catch {
      try {
        if (Date.now() - statSync(lock).mtimeMs > 20000) rmdirSync(lock);
      } catch {}
      await pause(100);
    }
    if (mine)
      try {
        return await work();
      } finally {
        try {
          rmdirSync(lock);
        } catch {}
      }
  }
  return false;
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
// Take slot k from whoever holds it (as last seen in `was`, or nobody) and
// name `to` as its holder. The browser on its port is stopped before the
// next holder is named, so that nobody meets the last holder's world there.
async function give(k, was, to, anyway) {
  return locked(async () => {
    const all = slots(),
      again = all[k];
    if ((again.owner || null) !== (was.owner || null)) return false;
    if (was.owner && !anyway && again.used !== was.used) return false;
    if (again.keep) return false;
    if (to && all.some((s) => s.owner === to)) return false;
    const file = path.join(dir, k + '.json');
    rmSync(file, { force: true });
    const victim = again.pid && alive(again.pid) ? again.pid : portPid(k);
    rouse(k, 'its slot is passing on');
    if (victim && alive(victim)) {
      try {
        process.kill(victim);
      } catch {}
      for (let n = 0; n < 30 && alive(victim); n++) await pause(150);
      if (alive(victim)) {
        try {
          process.kill(victim, 'SIGKILL');
        } catch {}
        for (let n = 0; n < 10 && alive(victim); n++) await pause(100);
      }
    }
    if (!to) return { used: 0 };
    const used = Date.now();
    writeFileSync(file + '.fair.tmp', JSON.stringify({ owner: to, pid: 0, used }));
    renameSync(file + '.fair.tmp', file);
    return { used };
  });
}
// A browser and every process under it.
function family(pid) {
  const kids = new Map();
  for (const p of readdirSync('/proc')) {
    if (!/^\d+$/.test(p)) continue;
    try {
      const stat = readFileSync(`/proc/${p}/stat`, 'utf8');
      const parent = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1]);
      (kids.get(parent) || kids.set(parent, []).get(parent)).push(Number(p));
    } catch {}
  }
  const out = [],
    todo = [pid];
  while (todo.length) {
    const q = todo.pop();
    out.push(q);
    for (const c of kids.get(q) || []) todo.push(c);
  }
  return out;
}
// The slots whose port has a tool connected to it, or knocking: a stopped
// browser cannot answer, but the kernel still takes the call for it.
function connected() {
  const ports = new Set();
  let text = '';
  try {
    text = readFileSync('/proc/net/tcp', 'utf8');
  } catch {}
  for (const line of text.split('\n').slice(1)) {
    const p = line.trim().split(/\s+/);
    if (p.length < 4 || (p[3] !== '01' && p[3] !== '02')) continue;
    const port = parseInt(p[2].split(':').pop(), 16);
    if (port >= 9333 && port < 9337) ports.add(port - 9333);
  }
  return ports;
}
const resting = new Map(),
  quiet = new Map(),
  restAfter = 6000;
function rest(k, pid) {
  const pids = family(pid);
  for (const p of pids)
    try {
      process.kill(p, 'SIGSTOP');
    } catch {}
  resting.set(k, { pid, pids, at: Date.now() });
}
function rouse(k, why) {
  const r = resting.get(k);
  if (!r) return;
  resting.delete(k);
  quiet.delete(k);
  // Children first, and anything born since (there should be nothing).
  for (const p of [...new Set([...r.pids, ...family(r.pid)])].reverse())
    try {
      process.kill(p, 'SIGCONT');
    } catch {}
  say('slot', k, 'roused after', Math.round((Date.now() - r.at) / 1000), 's:', why);
}
// A tool knocking is answered within a quarter of a second.
setInterval(() => {
  if (!resting.size) return;
  try {
    const live = connected();
    for (const k of [...resting.keys()]) if (live.has(k)) rouse(k, 'a tool is at its port');
  } catch (e) {
    say('error', e.message);
  }
}, 250);
// However this ends, nothing is left stopped.
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP'])
  process.on(sig, () => {
    for (const k of [...resting.keys()]) rouse(k, 'the guard is leaving');
    process.exit(0);
  });
const waitingSince = new Map(),
  since = new Map(),
  served = new Map(),
  handed = new Map(),
  struck = new Set();
// Holders found at start are taken to have had their browsers a while.
let first = true,
  last = Date.now();
for (;;) {
  try {
    const now = Date.now(),
      dt = Math.min(30, (now - last) / 1000),
      held = slots(),
      running = tools(),
      owners = new Set(held.map((s) => s.owner).filter(Boolean));
    last = now;
    // Rest the browsers nobody is using; rouse those wanted again.
    const live = connected();
    for (const s of held) {
      if (!s.owner || s.keep) {
        rouse(s.k, 'its slot is free');
        quiet.delete(s.k);
        continue;
      }
      const wanted = live.has(s.k) || running.has(s.owner);
      if (wanted) {
        quiet.delete(s.k);
        rouse(s.k, 'its holder has a tool running');
      } else if (!resting.has(s.k)) {
        if (!quiet.has(s.k)) quiet.set(s.k, now);
        else if (now - quiet.get(s.k) > restAfter) {
          const pid = s.pid && alive(s.pid) ? s.pid : portPid(s.k);
          if (pid) {
            rest(s.k, pid);
            say('slot', s.k, 'rests:', short(s.owner), 'has no tool at it');
          } else quiet.delete(s.k);
        }
      } else if (!alive(resting.get(s.k).pid)) resting.delete(s.k);
    }
    // Browser time had lately, fading.
    const fade = Math.exp(-dt / memory);
    for (const [r, s] of served) served.set(r, s * fade);
    for (const s of held) if (s.owner && !s.keep) served.set(s.owner, (served.get(s.owner) || 0) + dt);
    for (const pid of struck) if (!alive(pid)) struck.delete(pid);
    // A waiter is a checkout with a tool running and no browser. A tool once
    // handed a slot it did not take up is not waiting for one.
    const waiters = [...running.keys()].filter((r) => !owners.has(r) && running.get(r).some((pid) => !struck.has(pid)));
    for (const w of waiters) if (!waitingSince.has(w)) waitingSince.set(w, now);
    for (const w of [...waitingSince.keys()]) if (!waiters.includes(w)) waitingSince.delete(w);
    const ripe = waiters.filter((w) => now - waitingSince.get(w) > 15000);
    const leadWaits = ripe.includes(lead);
    // Whose turn: the lead, then whoever has had least browser time lately,
    // then whoever has waited longest.
    const order = ripe
      .filter((w) => w !== lead)
      .sort((a, b) => Math.round((served.get(a) || 0) / 20) - Math.round((served.get(b) || 0) / 20) || waitingSince.get(a) - waitingSince.get(b));
    const next = leadWaits ? lead : order[0];
    // How long each holder has had its browser.
    for (const s of held) {
      const was = since.get(s.k);
      if (!s.owner) since.delete(s.k);
      else if (!was || was.owner !== s.owner) since.set(s.k, { owner: s.owner, at: first ? now - 300000 : now });
    }
    // Slots handed out: taken up, or not.
    for (const [k, h] of handed) {
      const s = held[k];
      if (s.owner !== h.to || s.used !== h.used || s.pid) handed.delete(k);
      else if (now - h.at > takeUp) {
        for (const pid of h.pids) struck.add(pid);
        handed.delete(k);
        if (await give(k, s, null)) say('slot', k, 'was not taken up by', short(h.to) + ': freed again');
      }
    }
    const hand = async (k, was, why, anyway) => {
      const got = await give(k, was, next, anyway);
      if (!got) return;
      if (next) handed.set(k, { to: next, at: Date.now(), used: got.used, pids: running.get(next) || [] });
      say(
        'slot',
        k,
        why,
        was.owner ? 'from ' + short(was.owner) + ' (idle ' + Math.round((now - was.used) / 1000) + ' s, held ' + Math.round((now - (since.get(k)?.at ?? now)) / 1000) + ' s)' : '',
        'to',
        short(next),
        '| waiting:',
        [lead, ...order].filter((w) => waiters.includes(w)).map((w) => short(w) + ' ' + Math.round((served.get(w) || 0) / 60) + 'm').join(', '),
      );
    };
    const free = held.find((s) => !s.owner);
    if (next && free) await hand(free.k, free, 'free, handed');
    else if (next) {
      const limit = leadWaits ? idleLead : idleOthers;
      let idle = held
        .filter((s) => s.owner && !s.keep && !handed.has(s.k) && !running.has(s.owner) && now - s.used > limit)
        .sort((a, b) => a.used - b.used)[0];
      let why = 'idle, handed';
      let anyway = false;
      // Nobody is idle: turns. Whoever has held a browser longest, and for
      // longer than a turn, gives it up between two of its calls.
      if (!idle) {
        const turn = leadWaits ? turnLead : turnOthers;
        idle = held
          .filter((s) => s.owner && s.owner !== lead && !s.keep && !handed.has(s.k) && !running.has(s.owner) && now - since.get(s.k).at > turn && now - s.used > 2500)
          .sort((a, b) => since.get(a.k).at - since.get(b.k).at)[0];
        why = 'turn over, handed';
      }
      // A holder that never pauses between calls: after a quarter of an hour
      // with others waiting its browser is taken in the middle of whatever it
      // is doing. Never the lead's, never a reserved slot.
      if (!idle) {
        idle = held
          .filter((s) => s.owner && s.owner !== lead && !s.keep && !handed.has(s.k) && now - since.get(s.k).at > hardOthers)
          .sort((a, b) => since.get(a.k).at - since.get(b.k).at)[0];
        why = 'taken after a quarter of an hour, busy or not, and handed';
        anyway = true;
      }
      if (idle) await hand(idle.k, idle, why, anyway);
    }
  } catch (e) {
    say('error', e.message);
  }
  first = false;
  await pause(2000);
}
