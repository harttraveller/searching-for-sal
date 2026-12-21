// The WebGPU lane paint and these collision heights use the same markings.
const { min, max, abs, sqrt, sin, floor } = Math;
const mod = (n, d) => n - d * floor(n / d);
const square = (x) => x * x;
function line(x, y, a, b, X, Y) {
  const dx = X - a,
    dz = Y - b;
  const t = max(0, min(1, ((x - a) * dx + (y - b) * dz) / (dx * dx + dz * dz)));
  return sqrt(square(x - a - dx * t) + square(y - b - dz * t));
}
const arrow = (x, y) =>
  min(max(abs(x) - 0.076, abs(y - 0.19) - 0.51), line(abs(x), y, 0, -0.514, 0.307, -0.055) - 0.074);
function bike(x, y) {
  y *= 0.521;
  let d = abs(sqrt(square(abs(x) - 0.262) + square(y - 0.096)) - 0.149) - 0.023;
  d = min(d, line(x, y, -0.262, 0.096, -0.122, -0.113) - 0.023);
  d = min(d, line(x, y, -0.031, 0.098, -0.122, -0.113) - 0.022);
  d = min(d, line(x, y, -0.031, 0.098, -0.262, 0.096) - 0.021);
  d = min(d, line(x, y, -0.031, 0.098, 0.172, -0.113) - 0.022);
  d = min(d, line(x, y, 0.172, -0.113, -0.122, -0.113) - 0.021);
  d = min(d, line(x, y, 0.262, 0.096, 0.122, -0.214) - 0.024);
  d = min(d, line(x, y, 0.124, -0.21, 0.206, -0.222) - 0.026);
  d = min(d, line(x, y, -0.122, -0.113, -0.141, -0.164) - 0.022);
  return min(d, line(x, y, -0.197, -0.169, -0.086, -0.169) - 0.026);
}
export function markHeight(x, z) {
  let d;
  if (x < 3.42 && x > 1.846) {
    const t = x - 3.084;
    d = min(max(abs(t) - 0.224, abs(mod(1.2 * t + z, 0.764) - 0.382) - 0.069), abs(abs(t) - 0.223) - 0.045);
    const y = mod(z + 10.9, 13.48) - 6.74;
    if (abs(y) < 2 && x < 2.812) d = min(d, arrow(x - 2.335, y + 0.976), bike(x - 2.335, y - 0.716));
  } else if (x > 5.226 && x < 7.69) {
    d = max(abs(abs(x - 6.461) - 1.117) - 0.046, abs(mod(z + 1.27, 3.527) - 1.764) - 0.64);
    if (abs(x - 6.44) < 0.63) d = min(d, arrow((x - 6.44) * 0.673, (mod(z + 10.91, 22.13) - 11.065) * 0.624));
  } else return 0;
  if (d > 0.008) return 0;
  const rough =
    sin(287 * x + 321 * z) +
    0.67 * sin(647 * x - 431 * z) +
    0.48 * sin(58 * x + 99 * z) +
    0.23 * sin(2741 * x - 1437 * z);
  const edge = max(0, min(1, 0.5 - 270 * (d + 0.00192 * rough)));
  const chips = max(0, rough - 1.56);
  return max(0, edge * (0.00267 + 0.000147 * rough - 0.00281 * chips));
}
