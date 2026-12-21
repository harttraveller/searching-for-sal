// Every distinct sound a visitor can cause or come upon, called as the
// game calls it. 'run' is the body of a function (a, h, ctx, at): a is the
// soundscape, h its internals (start, knock, chime, ring, creak, samples,
// beds, keep, listen...), at(t, f) runs f at t seconds of the render.
// Groups: ref (the reference sounds), hand, shop, street, egg, seq, bed.

const one = (group, id, call, len = 2, note = '') => ({ group, id, run: call, len, note });
// A looped or placed voice heard by a listener standing at p (feet at
// 'feet'), with listen() called ten times a second as the game does; the
// measured span starts once the voice has eased in.
const placed = (group, id, setup, p, feet, len, extra = {}) => ({
  group,
  id,
  len,
  spans: [[Math.min(1.5, len / 4), len]],
  run: `const p = { x: ${p[0]}, y: ${p[1]}, z: ${p[2]} }; h.beds.length = 0; ${setup}; h.listen(p, ${feet}, 1, 0, 0, false);
    for (let t = 0.04; t < ${len}; t += 0.1) at(t, () => h.listen(p, ${feet}, 1, 0, t, false));`,
  ...extra,
});
// Places: the floor of a west shop (44), an east shop (47), a first-floor
// flat over 46, Hudson Street's pavement.
const W = [-8, 1.6, 12],
  E = [19, 1.6, 2],
  FLAT = [-8, 5.7, 2],
  ST = [5.6, 1.6, 0];
const bed = (group, id, kind, args, p, feet, len, loopKey, extra = {}) =>
  placed(group, id, `a.${kind}(${args}, [${p}])`, p, feet, len, { loopKey, ...extra });

// Use the same car position for the whole trip. The listener starts in
// the car at 48 Hudson. Measure one-shot sounds from their first attack.
const lift = (id, setup, len = 2, spans) =>
  placed('street', 'lift ' + id, `const car = [-13.75, 1.225, -4.03];
    const play = (kind, x, y) => a.lift(kind, x, y, car); ${setup}`,
    [-13.75, 1.615, -4.03], 0, len, { spans });

export const sounds = [
  // ---- the reference: the visitor's own step down, a door, a drawer ----
  one('ref', 'land 0.05 (step down at 1.75 m)', 'a.land(0.046)'),
  one('ref', 'land 1 (step down at 7 cm)', 'a.land(1)'),
  one('ref', 'hand door open', "a.hand('door', true)"),
  one('ref', 'hand door open + creak', "a.hand('door', true); h.creak(0.42, 170, 237, 0.007, 0.06)"),
  one('ref', 'hand door shut', "a.hand('door', false)"),
  one('ref', 'hand drawer open', "a.hand('drawer', true)"),
  one('ref', 'hand drawer shut', "a.hand('drawer', false)"),
  // The same hands at 8 mm: the room's reverb rises with the size (depth 3).
  ...[
    ['hand door shut at 8 mm', "a.hand('door', false)"],
    ['hand drawer open at 8 mm', "a.hand('drawer', true)"],
    ['hand cupboard shut at 8 mm', "a.hand('cupboard', false)"],
  ].map(([id, call]) => ({
    group: 'ref',
    id,
    len: 3,
    spans: [[1, 3]],
    run: `const p = { x: ${W[0]}, y: 0.007, z: ${W[2]} }; h.beds.length = 0; a.depth(3); h.listen(p, 0, 0.3, 0, 0, false);
      for (let t = 0.04; t < 3; t += 0.1) at(t, () => h.listen(p, 0, 0.3, 0, t, false)); at(1, () => ${call.replace(/"/g, "'")});`,
  })),
  // ---- the knock: a knuckle on a thing with no working (knock.js, main.js
  // rap()), nine matters at the visitor's four sizes ----
  ...['glass', 'china', 'metal', 'soft', 'leaf', 'paper', 'stone', 'wood', 'plain'].flatMap((m) =>
    [0, 1, 2, 3].map((n) => one('knock', `tap ${m} ${['1.75 m', '34 cm', '7 cm', '8 mm'][n]}`, `a.tap('${m}', ${n})`, 1.2)),
  ),
  // ---- hands on things (works.js sound: and direct callers) ----
  ...['switch', 'cupboard', 'fridge', 'lid'].flatMap((k) => [
    one('hand', `hand ${k} open`, `a.hand('${k}', true)`),
    one('hand', `hand ${k} shut`, `a.hand('${k}', false)`),
  ]),
  ...['locked', 'paper', 'cloth', 'glass', 'metal', 'ding', 'thud', 'key', 'other'].map((k) =>
    one('hand', `hand ${k}`, `a.hand('${k}', true)`),
  ),
  one('hand', 'travel up (size)', 'a.travel(true)'),
  one('hand', 'travel down (size)', 'a.travel(false)'),
  one('hand', 'feat (achievement)', 'a.feat()', 3),
  one('hand', 'win (Sal found)', 'a.win()', 4),
  ...['cord', 'sash', 'rings', 'toaster', 'pop', 'strike'].map((k) =>
    one('hand', `fixture ${k}`, `a.fixture('${k}', true, [${FLAT}])`, k === 'toaster' ? 5 : 2),
  ),
  one('hand', 'fixture sash shut', `a.fixture('sash', false, [${FLAT}])`),
  placed('hand', 'fixture flush (cistern+refill)', `a.fixture('flush', true, [${FLAT}])`, FLAT, 4.1, 13, { spans: [[0, 3.3], [3.3, 13]] }),
  // ---- the shops ----
  ...['ladder', 'book', 'card', 'key', 'return', 'globe', 'till', 'case', 'bell'].map((k) =>
    one('shop', `books ${k}`, `a.books('${k}', true)`, 4),
  ),
  one('shop', 'books till shut', "a.books('till', false)"),
  ...['shot', 'grind', 'dome', 'clock', 'flag', 'pour', 'gauge'].map((k) =>
    one('shop', `coffee ${k}`, `a.coffee('${k}', 1)`, k === 'shot' ? 10 : 4),
  ),
  one('shop', 'coffee dome down', "a.coffee('dome', 0)"),
  one('shop', 'coffee coin (3 in jar)', "a.coffee('coin', 3)"),
  one('shop', 'coffee tap off', "a.coffee('tap', 0)"),
  placed('shop', 'coffee wand (steam)', `a.coffee('wand', 0, [-7, 1.1, -5.37])`, [-7, 1.6, -6], 0, 8, { spans: [[0, 8]] }),
  one('shop', 'toy comb (lullaby, 4 notes)', "a.toy('comb', [[72,1],[76,1],[79,1],[84,2]], 0.4)", 4),
  one('shop', 'toy crank (4 notes)', "a.toy('crank', [[67,1],[72,1],[71,1],[69,2]], 0.3)", 3),
  ...['pop', 'wind', 'whirr', 'till'].map((k) => one('shop', `toy ${k}`, `a.toy('${k}')`, 2)),
  one('shop', 'toy marble', "a.toy('marble', [[84,1],[86,1],[88,1],[91,1]], 0.15)", 2),
  ...['cue', 'speed', 'flip', 'till', 'tab', 'amp', 'fish', 'reel'].flatMap((k) => [
    one('shop', `sideB ${k} on`, `a.sideB('${k}', true)`, 3),
    ...(['cue', 'till', 'reel', 'amp'].includes(k) ? [one('shop', `sideB ${k} off`, `a.sideB('${k}', false)`, 2)] : []),
  ]),
  ...['ovenDoor', 'log', 'dough', 'shake', 'seat', 'frame', 'bellows', 'phone', 'radio'].map((k) =>
    one('shop', `luca ${k}`, `a.luca('${k}', true)`, 3),
  ),
  one('shop', 'luca ovenDoor shut', "a.luca('ovenDoor', false)"),
  one('shop', 'luca phone hung up', "a.luca('phone', false)"),
  placed('shop', 'luca crossed (mumble)', `a.luca('crossed', true, [${E}])`, E, 0, 4, { spans: [[0, 4]] }),
  ...['switch', 'bell', 'tab', 'serve', 'scale', 'till', 'cooler', 'lid', 'grind', 'barrel', 'squeak'].map((k) =>
    one('shop', `market ${k}`, `a.market('${k}', true)`, 4),
  ),
  ...['till', 'cooler', 'lid', 'barrel'].map((k) => one('shop', `market ${k} shut`, `a.market('${k}', false)`, 2)),
  ...['kick', 'snare', 'ride', 'crash', 'pour', 'ice', 'knob'].map((k) => one('shop', `owl ${k}`, `a.owl('${k}')`, 3)),
  one('shop', 'owl tom rack', "a.owl('tom', 0)"),
  one('shop', 'owl tom floor', "a.owl('tom', 1)"),
  one('shop', 'owl hat open', "a.owl('hat', 0)"),
  one('shop', 'owl hat closed', "a.owl('hat', 1)"),
  one('shop', 'owl pluck E1 (28)', "a.owl('pluck', 28)"),
  one('shop', 'owl pluck A1 (33)', "a.owl('pluck', 33)"),
  one('shop', 'owl mic on', "a.owl('mic', 1)"),
  one('shop', 'owl mic off', "a.owl('mic', 0)"),
  one('shop', 'musicBox', 'a.musicBox()', 13),
  one('shop', 'cuckoo', 'a.cuckoo()', 3),
  one('shop', 'counter bell once', 'a.counter(false)', 3),
  one('shop', 'counter bell twice', 'a.counter(true)', 4),
  one('shop', 'safe open', 'a.safe(true)'),
  one('shop', 'safe shut', 'a.safe(false)'),
  one('shop', 'dial (safe)', 'a.dial()', 1),
  one('shop', 'piano C4', 'a.piano(60)', 4),
  one('shop', 'piano C6', 'a.piano(84)', 3),
  one('shop', 'piano C2', 'a.piano(36)', 5),
  one('shop', 'railway whistle (near)', "a.railway('whistle', 1)"),
  one('shop', 'railway bell (near)', "a.railway('bell', 1)", 3),
  // the east row's answers (src/toys/answers-45.js, luca/answers-47.js,
  // owl/answers-49.js, brass/answers-51.js)
  ...[
    ['dominoes', 28, 4], ['stand', 0, 2], ['ratchet', 10, 3], ['growl', 0, 2], ['wagon', 0, 2], ['block', 0, 2],
    ['beads', 4, 2], ['doll', 0, 2], ['propeller', 0, 3], ['shopbell', 86, 3], ['note', 72, 2], ['note', 96, 2],
    ['drum', 1, 2], ['paper', 0, 2], ['clink', 0, 2], ['spring', 0, 2], ['tick', 2, 2],
  ].map(([k, n, len]) => one('shop', `answers ${k}${n ? ' ' + n : ''}`, `a.answers('${k}', ${n})`, len)),
  // the west row's answers (src/*/answers*.js): k 1 out or up, 0 back
  ...['fruit', 'pumpkin', 'salami', 'steady', 'page', 'slide', 'stack', 'board', 'tape', 'grille', 'stool', 'mat', 'umbrella', 'vu', 'box', 'cup'].flatMap((k) =>
    [1, 0].map((n) => one('shop', `westAnswers ${k} ${n}`, `a.westAnswers('${k}', ${n})`, 2.5)),
  ),
  // ---- the street, the yards, the lifts ----
  ...['post', 'keys', 'slip', 'coin', 'shutter'].map((k) => one('street', `street ${k}`, `a.street('${k}', 2)`, 2)),
  one('street', 'street dial (payphone)', "a.street('dial')", 3),
  ...[0, 3].map((i) => one('street', `buzzer ${i}`, `a.buzzer(${i})`)),
  one('street', 'bicycle bell', 'a.bicycle()', 2),
  one('street', 'keypad 5', 'a.keypad(1, 1, false)', 1),
  one('street', 'keypad + call tone', 'a.keypad(1, 1, true)', 2),
  one('street', 'receipt', 'a.receipt()', 2),
  one('street', 'chimes (yard 45)', 'a.chimes()', 3),
  lift('gate open (wood)', "play('gate', true, true)"),
  lift('gate open (iron)', "play('gate', true, false)"),
  lift('gate shut (iron)', "play('gate', false, false)"),
  lift('shut (wood)', "play('shut', true)"),
  lift('shut (iron)', "play('shut', false)"),
  one('street', 'lift latched', "a.lift('latched')"),
  lift('contactor in', "play('contactor', true)"),
  lift('contactor out', "play('contactor', false)"),
  lift('pass', "play('pass')"),
  lift('bell', "play('bell')", 3),
  one('street', 'lift button', "a.lift('button')", 1),
  lift('motor ride (0 to 1 to 0)', `
    play('motor', 0.2);
    at(0.5, () => play('motor', 0.6));
    at(1, () => play('motor', 1));
    at(5, () => play('motor', 0.3));
    at(5.6, () => play('motor', 0));`, 8, [[1, 5]]),
  // Hold motor speed constant as the listener leaves. The last two
  // windows should be quiet, including the bell at the end of the trip.
  lift('walk away (0, 5, 16 m, distant bell)', `
    play('motor', 1);
    at(1, () => p.x = car[0] + 5);
    at(2, () => p.x = car[0] + 16);
    at(3, () => { play('motor', 0); play('bell'); });`, 5,
    [[0.5, 1], [1.5, 2], [2.5, 3], [3, 5]]),
  { group: 'street', id: 'wind gust (line)', len: 20, spans: [[4, 20]], run: 'a.wind(1); at(0.5, () => a.wind(1));' },
  // ---- eggs ----
  ...['clank', 'scrape', 'riser', 'pebble', 'vane', 'clap', 'soundcheck', 'express', 'boat'].map((k) =>
    one('egg', `egg ${k}`, `a.egg('${k}', 1)`, k === 'soundcheck' ? 9 : k === 'express' ? 6 : 3),
  ),
  one('egg', 'egg boat (asphalt)', "a.egg('boat', 0)"),
  one('egg', 'egg spoons', "a.egg('spoons', 0)", 3),
  one('egg', 'egg drip', "a.egg('drip', 1)", 1),
  one('egg', 'egg hop', "a.egg('hop', 2)", 1),
  one('egg', 'egg tick', "a.egg('tick', 2)", 1),
  one('egg', 'egg squeak (near)', "a.egg('squeak', 1)", 1),
  one('egg', 'egg chalk (C5)', "a.egg('chalk', 0)", 2),
  one('egg', 'egg phone (across)', "a.egg('phone', 1)", 2),
  one('egg', 'egg shopbell up', "a.egg('shopbell', 0)", 4),
  // the third set (eggsPath)
  one('egg', 'egg skully pick up', "a.egg('skully', 0)", 1),
  one('egg', 'egg skully flick', "a.egg('skully', 5)", 1.5),
  one('egg', 'egg skully flick (last, 13)', "a.egg('skully', 13)", 1.5),
  ...['release', 'bellback', 'coin', 'lap', 'broom', 'taps'].map((k) => one('egg', `egg ${k}`, `a.egg('${k}', 0)`, 3)),
  one('egg', 'egg kite up', "a.egg('kite', 0)", 3),
  one('egg', 'egg kite down', "a.egg('kite', 1)", 1.5),
  one('egg', 'egg tape (3 knocks back)', "a.egg('tape', 3)", 3),
  one('egg', 'egg rap (3, through a wall)', "a.egg('rap', 3)", 2),
  one('egg', 'egg rap (13, on iron)', "a.egg('rap', 13)", 2),
  // ---- sequences and things the street does by itself ----
  one('seq', 'shortwave second tick', "h.chime(1000, 0, 0.005, 0.03, 'sine', 0.3)", 0.5),
  one('seq', 'shortwave minute tone', "h.chime(1000, 0, 0.8, 0.02, 'sine', 0.3); h.chime(500, 0.03, 0.04, 0.005, 'triangle', 0.3)", 1.5),
  one('seq', 'boat horn (roof)', "for (const f of [97.917, 146.83, 195.83]) h.chime(f, 0.13, 3.25, 0.007, 'sine', -0.623)", 4),
  one('seq', 'vault ring (2 m)', 'h.ring(1441, 0.008, 0.032 / (1 + 0.49 * 2), 0.3, 1)', 3),
  {
    group: 'seq',
    id: 'brass quarter (Westminster q1, near)',
    len: 5,
    run: 'const s = h.strikes; const c = s.strikers.find((c) => !c.ting) || s.strikers[0]; const vol = 0.05 * c.loud; let t = 0; for (const n of s.quarters[1]) { for (const [i, f] of s.changes[n].entries()) h.ring(f * 2 * c.scale, t + i * 0.62, vol, 0.12, 1); t += 3.1; }',
  },
  {
    group: 'seq',
    id: 'brass hour stroke x3 (near)',
    len: 9,
    run: 'const s = h.strikes; const c = s.strikers.find((c) => !c.ting) || s.strikers[0]; const vol = 0.05 * c.loud; for (let k = 0; k < 3; k++) { h.ring(c.hour, 0.8 + k * 1.9, vol * 1.4, 0.1, 1); h.chime(c.hour * 0.5, 0.8 + k * 1.9, 3.2, vol * 0.5, "sine", 0.1); }',
  },
  placed('seq', 'traffic (car passing)', "h.start('traffic', 'road', 0.41, null, 1, 1)", ST, 0, 16, { spans: [[0, 16]] }),
  placed('seq', 'turn (car turning, 21 m)', "h.start('turn', 'road', 0.63, [6, 1, 20.78], 17, 1)", ST, 0, 10, { spans: [[0, 10]] }),
  placed('seq', 'dove (2 m)', "h.start('dove', 'bird', 0.442, [-1.02, 0.29, 1.33], 4.6, 1)", [0.6, 1.6, 0], 0, 4, { spans: [[0, 4]] }),
  placed('seq', 'wings (pigeons up, 2 m)', "h.start('wings', 'bird', 0.5, [2, 0.5, 2], 4.2, 1)", [2, 1.6, 0], 0, 4, { spans: [[0, 4]] }),
  placed('seq', 'cup set down (cafe, 1 m)', "h.start('cup', 'cafe', 0.222, [-7.3, 1, -7.1], 4.82, 1)", [-7.3, 1.6, -6.2], 0, 3, { spans: [[0, 3]] }),
  placed('seq', 'wand (cafe milk, 1 m)', "h.start('wand', 'cafe', 0.174, [-7, 1.1, -5.37], 3.71, 1)", [-7, 1.6, -6.3], 0, 8, { spans: [[0, 8]] }),
  placed('seq', 'oven flare (event, 1.3 m)', "h.start('oven', 'pizza', 0.2, [21.31, 1.7, -1.38], 2.5, 1)", [20, 1.6, -1], 0, 10, { spans: [[0, 10]] }),
  placed('seq', 'drip (vault, at ear)', "h.start('drip', 'water', 0.258, [4.4, -3, -2.9], 0.52, 1)", [4.4, -3, -3], -4.6, 3, { spans: [[0, 3]] }),
  placed('seq', 'drip (roof tank, 1 m)', "h.start('drip', 'bird', 0.193, [18.456, 13.557, -15.243], 1.532, 1.22)", [18.456, 14.9, -14.4], 13.55, 3, { spans: [[0, 3]] }),
  placed('seq', 'train (local, from street)', "h.start('local', 'train', 0.776, null, 1, 1, false, 0)", ST, 0, 30),
  placed('seq', 'train (local, in the vault)', "h.start('local', 'train', 0.776, null, 1, 1, false, 0)", [4.4, -3, -3], -4.6, 30),
  placed('seq', 'clock tick (watch shop, 1 m)', "h.start('tick', 'watch', 0.321, [18.98, 1.434, -13.91], 2.679, 0.704)", [18.4, 1.6, -13.2], 0, 1, { spans: [[0, 1]] }),
  placed('seq', 'clock tock (heirloom, 1.75 m, beside)', "h.start('tock', 'heirloom', 0.115, [-6.47, 10.46, 8.19], 0.37, 1.13)", [-6.6, 12.0, 8.6], 10.4, 1, { spans: [[0, 1]] }),
  placed('seq', 'clock tock (heirloom, 7 cm, 0.3 m)', "h.start('tock', 'heirloom', 0.115, [-6.47, 10.46, 8.19], 0.37, 0.732)", [-6.47, 10.47, 8.49], 10.4, 1, { spans: [[0, 1]] }),
  // ---- beds and loops ----
  placed('bed', 'street avenue (pavement)', "h.beds.push(['avenue', 'road', 0.395, null, 1, 0.964, true, 3])", ST, 0, 60, { loopKey: 'avenue' }),
  placed('bed', 'street motors (pavement)', "h.beds.push(['motors', 'road', 0.287, null, 1, 0.876, true, 3])", ST, 0, 60, { loopKey: 'motors' }),
  placed('bed', 'street avenue (in a shop)', "h.beds.push(['avenue', 'road', 0.395, null, 1, 0.964, true, 3])", W, 0, 20),
  placed('bed', 'footsteps (cafe bed, 1 m)', "h.beds.push(['footsteps', 'cafe', 0.223, [-7.84, 1.4, -8.79], 4.21, 0.91, true])", [-7.84, 1.6, -7.8], 0, 30, { loopKey: 'footsteps' }),
  placed('bed', 'fire (Luca oven bed, 1.3 m)', "h.beds.push(['oven', 'pizza', 0.463, [21.29, 1.41, -1.26], 3.44, 1, true])", [20, 1.6, -1], 0, 60, { loopKey: 'oven' }),
  placed('bed', 'trio (Night Owl, 2 m)', "h.beds.push(['trio', 'club', 0.379, [19.72, 1.16, -10.28], 5.74, 1, true])", [18, 1.6, -9.5], 0, 40, { trio: true, loopKey: 'trio' }),
  placed('bed', 'duct (in the pipe)', "h.beds.push(['motors', 'duct', 0.252, null, 1, 0.46, true, 3.47])", [-1, -0.3, 0], -0.9, 20),
  bed('bed', 'fixture tap', 'fixture', "'tap', true", FLAT, 4.1, 20, 'water'),
  bed('bed', 'fixture bath', 'fixture', "'bath', true", FLAT, 4.1, 20, 'water'),
  bed('bed', 'fixture gas', 'fixture', "'gas', true", FLAT, 4.1, 20, 'water'),
  bed('bed', 'fixture hum (fridge)', 'fixture', "'hum', true", FLAT, 4.1, 20, 'hum'),
  bed('bed', 'fixture kettle', 'fixture', "'kettle', true", FLAT, 4.1, 20, 'wand'),
  bed('bed', 'fixture radio', 'fixture', "'radio', true", FLAT, 4.1, 30, 'trio', { trio: true }),
  bed('bed', 'fixture record', 'fixture', "'record', true", FLAT, 4.1, 30, 'trio', { trio: true }),
  bed('bed', 'fixture talk', 'fixture', "'talk', true", FLAT, 4.1, 20, 'mumble'),
  bed('bed', 'sideB trio deck', 'sideB', "'trio', true", W, 0, 30, 'trio', { trio: true }),
  bed('bed', 'sideB band (test pressing)', 'sideB', "'band', true", W, 0, 30, 'sbBand'),
  bed('bed', 'sideB crackle', 'sideB', "'crackle', true", W, 0, 20, 'sbCrackle'),
  bed('bed', 'sideB tape (sea)', 'sideB', "'tape', true", W, 0, 34, 'sbSea'),
  bed('bed', 'sideB valves', 'sideB', "'valves', true", W, 0, 20, 'hum'),
  bed('bed', 'luca fizz', 'luca', "'fizz', true", E, 0, 20, 'lcFizz'),
  bed('bed', 'luca mixer', 'luca', "'mixer', true", E, 0, 20, 'hum'),
  bed('bed', 'luca cold (fridge)', 'luca', "'cold', true", E, 0, 20, 'hum'),
  bed('bed', 'luca tone (phone)', 'luca', "'tone', true", E, 0, 20, 'lcTone'),
  bed('bed', 'market slicer', 'market', "'slicer', true", W, 0, 20, 'mkSlicer'),
  // Turned off: the loop is let go while it fades. Spans: steady, the stop.
  placed('bed', 'fixture tap turned off', `a.fixture('tap', true, [${FLAT}]); at(3, () => a.fixture('tap', false, [${FLAT}]))`, FLAT, 4.1, 6, { spans: [[2, 2.9], [3.2, 4.5]] }),
  placed('bed', 'coffee tap turned off', "a.coffee('tap', 1, [-7, 1.1, -6]); at(3, () => a.coffee('tap', 0))", [-7, 1.6, -6.4], 0, 6, { spans: [[2, 2.9], [3.2, 4.5]] }),
  placed('bed', 'sideB band stopped', `a.sideB('band', true, [${W}]); at(3, () => a.sideB('band', false, [${W}]))`, W, 0, 6, { spans: [[2, 2.9], [3.2, 4.5]] }),
  placed('bed', 'coffee tap running', "a.coffee('tap', 1, [-7, 1.1, -6])", [-7, 1.6, -6.4], 0, 20, { loopKey: 'water' }),
  placed('bed', 'hydrant (street, bath bed)', "a.fixture('bath', true, [5, 0.3, 3], 0.8)", [5.6, 1.6, 2], 0, 20),
];
