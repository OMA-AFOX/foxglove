// Reads world/land.gz: how high the ground is, where the water is, and what the ground's made of. Works in a browser and in tests.
import { CELL, DECKS, DEEP, STONES, WIDE } from '../world/plan.js';
export const W = WIDE / CELL, H = DEEP / CELL; const N = W * H, FLOOR = -4, STEP = 1 / 512;
/** picture is the colour of the grass, for whoever's going to draw it */
export function readLand(buffer, picture) {
  const b = new Uint8Array(buffer); let at = 0; const grid = () => { const o = new Float32Array(N), v = new Int32Array(N); for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) { const e = b[at + k] | (b[at + N + k] << 8); v[k] = (j && i ? v[k - W] + v[k - 1] - v[k - W - 1] : j ? v[k - W] : i ? v[k - 1] : 0) + ((e >>> 1) ^ -(e & 1)); o[k] = FLOOR + v[k] * STEP; } at += N * 2; return o; }, woven = (n) => { const o = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = b[at + j * n + i]; at += n * 4; return o; };
  const high = grid(), water = grid(), surf = woven(N), tint = new Uint8Array(N); for (let i = 0; i < N / 4; i++) { if (picture) for (let j = 0; j < 3; j++) tint[i * 4 + j] = picture[i * 4 + j]; tint[i * 4 + 3] = b[at + i]; } at += N / 4; const lands = woven(N / 4);
  const at2 = (a, x, z) => { const u = Math.min(W - 1.001, Math.max(0, x / CELL - 0.5)), v = Math.min(H - 1.001, Math.max(0, z / CELL - 0.5)), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, k = j * W + i; return (a[k] * (1 - p) + a[k + 1] * p) * (1 - q) + (a[k + W] * (1 - p) + a[k + W + 1] * p) * q; }, near = (x, z) => Math.min(H - 1, Math.max(0, Math.floor(z / CELL))) * W + Math.min(W - 1, Math.max(0, Math.floor(x / CELL)));
  return { high, water, surf, tint, lands, height: (x, z) => at2(high, x, z), level: (x, z) => water[near(x, z)], /** stone, earth, snow or grass, from 0 to 1 */ kind: (x, z, what) => lands[(Math.min(H / 2 - 1, Math.max(0, Math.floor(z / CELL / 2))) * (W / 2) + Math.min(W / 2 - 1, Math.max(0, Math.floor(x / CELL / 2)))) * 4 + what] / 255, made: (x, z, what) => surf[near(x, z) * 4 + what] / 255 };
}
/** Where a point is on a bridge: how far along, how far across, and how high the planks are */
export function onDeck(d, x, z) { const c = Math.cos(d.turn), s = Math.sin(d.turn), dx = x - d.x, dz = z - d.z, u = dx * c + dz * s, v = -dx * s + dz * c, t = Math.min(1, Math.max(0, u / d.long + 0.5)); return { u, v, y: d.y[0] + (d.y[1] - d.y[0]) * t + d.arch * Math.sin(t * Math.PI) }; }
export { DECKS, STONES };
