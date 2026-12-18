#!/usr/bin/env node
// Keeps this session's review browsers inside the container's memory limit.
// Left alone, the kernel answers the limit by killing one process of some
// browser, which leaves a page that hangs its tool for minutes. This stops
// a whole browser instead, and early: one nobody is using, the fattest first.
// It only ever stops browsers started by this session's own review tools
// (Chrome listening on the review ports 9333 to 9336).
import { readFileSync, readdirSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const cg = '/sys/fs/cgroup/memory' + readFileSync('/proc/self/cgroup', 'utf8').match(/memory:(\S+)/)[1];
const log = process.env.CLAUDE_LOGS ? path.join(process.env.CLAUDE_LOGS, 'memguard.log') : path.join(os.tmpdir(), 'claude-memguard.log');
const slotsDir = '/tmp/claude-browsers';
const GB = 1024 ** 3;
const recycleAt = 6.9 * GB, // a browser this fat goes when its owner is between calls (a loaded world is about 6 GB)
  headroom = 1.0 * GB, // act when what cannot be dropped comes this near the limit
  busyFor = 45000, // a slot touched this recently is in use
  swapKeep = 3.0 * GB; // with swap on: act when less than this much of it is free
const say = (...a) => appendFileSync(log, new Date().toISOString().slice(11, 19) + ' ' + a.join(' ') + '\n');
const num = (f) => Number(readFileSync(cg + '/' + f, 'utf8'));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const nap = new Int32Array(new SharedArrayBuffer(4));
// How many looks in a row found each browser without a slot.
const slotless = new Map();
function procs() {
  const all = new Map();
  for (const p of readdirSync('/proc')) {
    if (!/^\d+$/.test(p)) continue;
    try {
      const stat = readFileSync(`/proc/${p}/stat`, 'utf8');
      const ppid = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1]);
      const rss = Number(readFileSync(`/proc/${p}/statm`, 'utf8').split(' ')[1]) * 4096;
      const cmd = readFileSync(`/proc/${p}/cmdline`, 'utf8');
      all.set(Number(p), { pid: Number(p), ppid, rss, cmd });
    } catch {}
  }
  return all;
}
function browsers() {
  const all = procs();
  const kids = new Map();
  for (const p of all.values()) (kids.get(p.ppid) || kids.set(p.ppid, []).get(p.ppid)).push(p);
  const out = [];
  for (const p of all.values()) {
    const m = p.cmd.match(/--remote-debugging-port=(933[3-6])/);
    if (!m || p.cmd.includes('--type=')) continue;
    const tree = [];
    const walk = (q) => {
      tree.push(q);
      for (const c of kids.get(q.pid) || []) walk(c);
    };
    walk(p);
    const k = Number(m[1]) - 9333;
    // A record caught half written does not parse: look again before
    // calling the browser slotless.
    let slot = null;
    for (let n = 0; n < 5 && !slot; n++) {
      let text;
      try {
        text = readFileSync(`${slotsDir}/${k}.json`, 'utf8');
      } catch {
        break;
      }
      try {
        slot = JSON.parse(text);
      } catch {
        Atomics.wait(nap, 0, 0, 12);
      }
    }
    out.push({ k, pid: p.pid, tree, rss: tree.reduce((s, q) => s + q.rss, 0), slot });
  }
  return out;
}
function stop(b, why) {
  for (const q of b.tree)
    try {
      process.kill(q.pid, 'SIGKILL');
    } catch {}
  say('stopped the browser in slot', b.k, '(' + (b.rss / GB).toFixed(1) + ' GB,', (b.slot?.owner || 'nobody').split('/').pop() + '):', why);
}
say('guard started; limit', (num('memory.limit_in_bytes') / GB).toFixed(2), 'GB');
let tick = 0;
for (;;) {
  try {
    const limit = num('memory.limit_in_bytes'),
      usage = num('memory.usage_in_bytes');
    const stat = Object.fromEntries(
      readFileSync(cg + '/memory.stat', 'utf8')
        .split('\n')
        .map((l) => l.split(' '))
        .map(([a, b]) => [a, Number(b)]),
    );
    // File cache can be dropped; shared memory between a page and its GPU process cannot.
    const hard = usage - Math.max(0, stat.total_cache - stat.total_shmem);
    const now = Date.now();
    const list = browsers().sort((a, b) => b.rss - a.rss);
    const inUse = (b) => b.slot && !b.slot.keep && now - b.slot.used < busyFor;
    let done = false;
    // A browser left in a reserved slot, or in no slot at all.
    // Only after four looks in a row (eight seconds): a slot that is
    // changing hands is without a record for a moment.
    for (const b of list) {
      const n = !b.slot || b.slot.keep ? (slotless.get(b.pid) || 0) + 1 : 0;
      slotless.set(b.pid, n);
      if (!done && n >= 4) (done = true), stop(b, 'its slot is reserved or gone');
    }
    for (const pid of slotless.keys()) if (!list.some((b) => b.pid === pid)) slotless.delete(pid);
    if (!done) {
      const fat = list.find((b) => b.rss > recycleAt && !inUse(b));
      if (fat) (done = true), stop(fat, 'over ' + (recycleAt / GB).toFixed(1) + ' GB and between calls');
    }
    // With swap on, the kernel pages a browser's cold textures out at the
    // limit instead of killing a process: then act only when the swap
    // itself runs short.
    const meminfo = readFileSync('/proc/meminfo', 'utf8'),
      swapTotal = Number(meminfo.match(/SwapTotal:\s+(\d+)/)[1]) * 1024,
      swapFree = Number(meminfo.match(/SwapFree:\s+(\d+)/)[1]) * 1024;
    const short = swapTotal > 0 ? swapFree < swapKeep : hard > limit - headroom;
    if (!done && short) {
      const idle = list.find((b) => !inUse(b));
      const pick = idle || list[0];
      const why = swapTotal > 0 ? 'swap down to ' + (swapFree / GB).toFixed(1) + ' GB free' : 'memory at ' + (hard / GB).toFixed(1) + ' of ' + (limit / GB).toFixed(1) + ' GB';
      if (pick) (done = true), stop(pick, why + (idle ? '' : ', every browser in use'));
    }
    if (tick++ % 30 === 0)
      say('memory', (hard / GB).toFixed(1), 'of', (limit / GB).toFixed(1), 'GB; swap used', ((swapTotal - swapFree) / GB).toFixed(1), 'of', (swapTotal / GB).toFixed(0), 'GB; browsers', list.map((b) => b.k + ':' + (b.rss / GB).toFixed(1) + (inUse(b) ? '*' : '')).join(' '));
    if (done) await pause(6000);
  } catch (e) {
    say('error', e.message);
  }
  await pause(2000);
}
