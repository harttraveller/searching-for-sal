import { neighborhood } from './nearby.js';

// Full-sized inks are needed at reading distance. Keep the recipe for
// each print and a low-resolution copy in distant rooms. Share one
// decision between all uses of a print, including books in other shops.
const sheets = new Map();
const scratch = document.createElement('canvas');

export function shelve(texture, mesh, redraw) {
  if (!redraw || !texture || !mesh.frustumCulled) return;
  const fullSize = texture.userData.size;
  const width = fullSize ? fullSize[0] : texture.image.width,
    height = fullSize ? fullSize[1] : texture.image.height;
  const area = width * height;
  // A mirror can magnify lettering or artwork far from the player.
  if (area < 11800 || texture.userData.shopSign || texture.userData.reflected) return;
  texture.userData.shelved = true;
  let sheet = sheets.get(texture);
  if (!sheet) {
    // Only these two immutable ink atlases caused long first-read stalls.
    const packedInk = texture.userData.ink && (texture.name === 'hallPostSheet' || texture.name === 'sl4850Sheet');
    sheet = {
      texture,
      redraw,
      packedInk,
      cacheBoth: packedInk || texture.name === 'handy',
      origin: [],
      wide: false,
      large: area > 520000,
      // A quarter-sized copy matches the second mip level. Switch
      // while the print is still too small to resolve a stroke.
      type: !!texture.userData.print,
      ink: !!texture.userData.ink,
      scale: area > 68000 ? 0.25 : 0.36,
    };
    sheets.set(texture, sheet);
  }
  // Catalogues can span a whole wall, or several buildings. The
  // radius is a conservative bound even if a particular copy is tiny.
  if (mesh.boundingSphere.radius > 3.4) {
    sheet.wide = sheet.hold = true;
    texture.userData.keepFull = true;
  } else sheet.origin.push(mesh.boundingSphere);
  nearbySheets.invalidate();
}
function thumbnail({ texture, scale }, small = document.createElement('canvas')) {
  const c = texture.image;
  const [width, height] = texture.userData.size ?? [c.width, c.height];
  small.width = Math.max(1, Math.ceil(width * scale));
  small.height = Math.max(1, Math.ceil(height * scale));
  const ctx = small.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(c, 0, 0, small.width, small.height);
  return small;
}

function reduce(sheet) {
  const { texture } = sheet;
  const c = texture.image;
  thumbnail(sheet, scratch);
  if (sheet.cacheBoth) {
    sheet.full = c;
    if (texture.userData.deferredGrow) {
      sheet.fullDirty = true;
      c.width = c.height = 1;
      delete texture.userData.deferredGrow;
    } else if (sheet.packedInk) sheet.full = packInk(c);
    sheet.thumbnail = texture.image = document.createElement('canvas');
  } else if (texture.userData.deferredGrow) {
    delete texture.userData.deferredGrow;
  }
  const small = texture.image;
  small.width = scratch.width;
  small.height = scratch.height;
  small.getContext('2d').drawImage(scratch, 0, 0);
  texture.needsUpdate = true;
}
// RedFormat lettering samples just the red channel of an opaque canvas.
// Retain those bytes in CPU memory for reuse, without keeping a large
// RGBA canvas alive or uploading a reading-size atlas at startup.
function packInk(canvas) {
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d');
  const data = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 64) {
    const strip = ctx.getImageData(0, y, width, Math.min(64, height - y)).data;
    for (let i = 0; i < strip.length; i += 4) data[width * y + (i >> 2)] = strip[i];
  }
  canvas.width = canvas.height = 1;
  return { data, width, height };
}

export function trimDistant() {
  for (const s of sheets.values()) {
    if (s.wide) continue;
    const t = s.texture;
    if (s.packedInk && t.userData.ensure) {
      // Before the first close look the hall uses directly painted small
      // text. On leaving it uses a reduction of the reading-size artwork.
      // Preserve both appearances and the original promotion schedule.
      const ensure = t.userData.ensure;
      ensure(true);
      s.thumbnail = thumbnail(s);
      s.full = packInk(t.image);
      ensure(false);
    } else if (!t.userData.ensure) reduce(s);
  }
  scratch.width = scratch.height = 1;
}
function readingRadius(sheet, sphere) {
  return sheet.ink && !sheet.large
    ? Math.min(sphere.radius * 4.6, 7.4) + 1.67
    : Math.min(sphere.radius * 2.3, 2.9) + (sheet.large ? 1.3 : sheet.type ? 1.18 : 0.89);
}

// Only static batches are shelved. Keep the *whole* sheet if any copy
// can come into range. Wide sheets must remain eligible for demotion
// even after a teleport or when the player puts the magnifier away.
const nearbySheets = neighborhood(sheets, (sheet, eye, pad, reading) => {
  if (sheet.hold || !sheet.origin.length) return false;
  if (sheet.wide) return true;
  for (const sphere of sheet.origin) {
    const r = readingRadius(sheet, sphere) + pad;
    if (sphere.center.distanceToSquared(eye) <= r * r ||
        (reading && sphere.center.distanceToSquared(reading) <= r * r)) return true;
  }
  return false;
});

// 'reading' is the place a zoomed view is looking at, if any. A print there
// is being read as closely as one at arm's length.
export function readNearby(eye, reading) {
  // Prioritize the closest sheets entering reading distance and cap work
  // per frame so entering a room never spikes frame time by 60-110 ms.
  let bestUpgrade = null,
    bestUpgradeD2 = Infinity;
  let bestDowngrade = null,
    bestDowngradeD2 = -1;
  for (const sheet of nearbySheets(eye, reading)) {
    let near = false,
      closest = Infinity;
    for (const sphere of sheet.origin) {
      // Large single-ink shop signs must resolve from the other side
      // of the room. Keep the expensive colour sheets local.
      const radius = readingRadius(sheet, sphere) + (sheet.wide ? 0.84 : 0);
      const dEye = sphere.center.distanceToSquared(eye);
      const dRead = reading ? sphere.center.distanceToSquared(reading) : Infinity;
      const d2 = dEye < dRead ? dEye : dRead;
      if (d2 < closest) closest = d2;
      if (d2 < radius * radius) {
        near = true;
        break;
      }
    }
    if (near === sheet.wide) continue;
    if (near) {
      if (closest < bestUpgradeD2) {
        bestUpgradeD2 = closest;
        bestUpgrade = sheet;
      }
    } else if (!bestUpgrade && closest > bestDowngradeD2) {
      bestDowngradeD2 = closest;
      bestDowngrade = sheet;
    }
  }
  const sheet = bestUpgrade ?? bestDowngrade;
  if (!sheet) return 0;
  const near = !!bestUpgrade;
  sheet.wide = near;
  sheet.texture.userData.wideNow = near;
  // Unpainted lazy sheet leaving range needs no work (still 1x1).
  if (!near && sheet.texture.userData.ensure) return 0;
  // Tell the texture cache to retain this allocation for later reuse.
  sheet.texture.userData.switchingPrint = true;
  try {
    sheet.texture.dispose();
  } finally {
    sheet.texture.userData.switchingPrint = false;
  }
  if (sheet.full) {
    if (near && sheet.fullDirty) {
      sheet.redraw();
      sheet.fullDirty = false;
    }
    // The painter still references the original direct thumbnail. Once
    // promoted, all later visits use the downsampled one instead.
    const previous = sheet.texture.image;
    if (near && sheet.packedInk && previous !== sheet.thumbnail) previous.width = previous.height = 1;
    sheet.texture.image = near ? sheet.full : sheet.thumbnail;
    sheet.texture.needsUpdate = true;
  } else if (sheet.cacheBoth && near) {
    // First close look at a lazy canvas. Keep both sizes for later visits.
    const c = sheet.texture.image;
    sheet.redraw();
    sheet.full = c;
    sheet.thumbnail = thumbnail(sheet);
    sheet.texture.image = sheet.full;
    sheet.texture.needsUpdate = true;
  } else {
    sheet.redraw();
    if (!near) reduce(sheet);
  }
  return 1;
}
