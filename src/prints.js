// Full-sized inks are needed at reading distance. Keep the recipe for
// each print and a low-resolution copy in distant rooms. Share one
// decision between all uses of a print, including books in other shops.
const sheets = new Map();
const scratch = document.createElement('canvas');

export function shelve(texture, mesh, redraw, cacheBoth = false) {
  if (!redraw || !texture || !mesh.frustumCulled) return;
  const { width, height } = texture.image;
  const area = width * height;
  // A mirror can magnify lettering or artwork far from the player.
  if (area < 11800 || texture.userData.shopSign || texture.userData.reflected) return;
  let sheet = sheets.get(texture);
  if (!sheet) {
    sheet = {
      texture,
      redraw,
      cacheBoth,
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
  } else sheet.origin.push(mesh.boundingSphere);
}
function reduce(sheet) {
  const { texture, scale } = sheet;
  const c = texture.image;
  scratch.width = Math.ceil(c.width * scale);
  scratch.height = Math.ceil(c.height * scale);
  const ctx = scratch.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(c, 0, 0, scratch.width, scratch.height);
  // The two dense lettering sheets take tens of milliseconds to paint.
  // Keep their original canvases for reuse. The thumbnails still
  // go through the same high-quality resampling as every other print.
  if (sheet.cacheBoth) {
    sheet.full = c;
    sheet.thumbnail = texture.image = document.createElement('canvas');
  }
  const small = texture.image;
  small.width = scratch.width;
  small.height = scratch.height;
  small.getContext('2d').drawImage(scratch, 0, 0);
  texture.needsUpdate = true;
}
export function trimDistant() {
  for (const s of sheets.values()) if (!s.wide) reduce(s);
  scratch.width = scratch.height = 1;
}
// 'reading' is the place a zoomed view is looking at, if any. A print there
// is being read as closely as one at arm's length.
export function readNearby(eye, reading) {
  // Prioritize the closest sheets entering reading distance and cap work
  // per frame so entering a room never spikes frame time by 60-110 ms.
  let bestUpgrade = null,
    bestUpgradeD2 = Infinity;
  let bestDowngrade = null,
    bestDowngradeD2 = -1;
  for (const sheet of sheets.values()) {
    if (!sheet.origin.length || sheet.hold) continue;
    let near = false,
      closest = Infinity;
    for (const sphere of sheet.origin) {
      // Large single-ink shop signs must resolve from the other side
      // of the room. Keep the expensive colour sheets local.
      const radius =
        (sheet.ink && !sheet.large
          ? Math.min(sphere.radius * 4.6, 7.4) + 1.67
          : Math.min(sphere.radius * 2.3, 2.9) + (sheet.large ? 1.3 : sheet.type ? 1.18 : 0.89)) +
        (sheet.wide ? 0.84 : 0);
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
  // Tell the texture cache to retain this allocation for later reuse.
  sheet.texture.userData.switchingPrint = true;
  try {
    sheet.texture.dispose();
  } finally {
    sheet.texture.userData.switchingPrint = false;
  }
  if (sheet.full) {
    sheet.texture.image = near ? sheet.full : sheet.thumbnail;
    sheet.texture.needsUpdate = true;
  } else {
    sheet.redraw();
    if (!near) reduce(sheet);
  }
  return 1;
}
