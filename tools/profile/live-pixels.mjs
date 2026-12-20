// Canvas alpha is part of the renderer contract. The browser screenshot
// metric has always compared the three displayed channels.
export function pixelDelta(reference, data, channels) {
  if (!data.length || data.length % 4 || data.length !== reference.length || ![3, 4].includes(channels))
    throw Error('Expected two matching RGBA images and 3 or 4 channels');
  let changed = 0, over8 = 0, max = 0, total = 0;
  for (let i = 0; i < data.length; i += 4) {
    let pixel = 0;
    for (let k = i; k < i + channels; k++) {
      const delta = Math.abs(data[k] - reference[k]);
      pixel = Math.max(pixel, delta);
      total += delta;
    }
    if (pixel) changed++;
    if (pixel > 8) over8++;
    max = Math.max(max, pixel);
  }
  const pixels = data.length / 4;
  return { pixels, channels, changed, over8, max, meanAbsoluteChannelError: total / (pixels * channels) };
}
