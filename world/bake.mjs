// Turns world/plan.js into the ground the game loads: node world/bake.mjs [picture.png]
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
import { gzipSync, deflateSync } from 'node:zlib';
import { noise } from '../models/clay.mjs';
import * as P from './plan.js';

const { CELL, DEEP, WIDE } = P, W = WIDE / CELL, H = DEEP / CELL, N = W * H, { abs, hypot, max, min, sin } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const high = new Float32Array(N), water = new Float32Array(N).fill(-9), stone = new Float32Array(N), earth = new Float32Array(N), snow = new Float32Array(N), ice = new Float32Array(N), still = new Float32Array(N), X = (i) => ((i % W) + 0.5) * CELL, Z = (i) => (Math.floor(i / W) + 0.5) * CELL;
const wob = (x, z, s, k) => noise(x * s, 3.3, z * s) * k;

// ---- The three shelves, joined smoothly between the middles of squares
const cubic = (a, b, t) => mix(a, b, t * t * (3 - 2 * t));
const row = (list, x) => { const u = clamp(x / 32 - 0.5, 0, list.length - 1.001), i = Math.floor(u); return cubic(list[i], list[i + 1], u - i); }, low = (x, z) => { const v = clamp(z / 32 - 0.5, 0, 5.999), j = Math.floor(v); return cubic(row(P.LOW[j], x), row(P.LOW[j + 1], x), v - j); };
const inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if (b > z !== e > z && x < ((d - a) * (z - b)) / (e - b) + a) c = !c; } return c; };
const curve = (pts, closed, step = 0.7) => { const o = [], n = pts.length, at = (i) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)]; for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], k = Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / step); for (let q = 0; q < k; q++) { const t = q / k, r = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([r(0), r(1), b[2] === undefined || c[2] === undefined ? undefined : mix(b[2], c[2], t)]); } } if (!closed) o.push(pts.at(-1)); return o; };
/** Calls each(cell, distance, height at the nearest point) for cells near a line */
const dist = new Float32Array(N).fill(1e9), tall = new Float32Array(N);
function stroke(points, reach, each) {
  const touched = []; for (let s = 0; s < points.length - 1; s++) { const [ax, az, ay] = points[s], [bx, bz, by] = points[s + 1], dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1e-9; for (let j = max(0, Math.floor((min(az, bz) - reach) / CELL)); j <= min(H - 1, (max(az, bz) + reach) / CELL); j++) for (let i = max(0, Math.floor((min(ax, bx) - reach) / CELL)); i <= min(W - 1, (max(ax, bx) + reach) / CELL); i++) { const x = (i + 0.5) * CELL, z = (j + 0.5) * CELL, t = clamp(((x - ax) * dx + (z - az) * dz) / l), d = hypot(x - ax - dx * t, z - az - dz * t), k = j * W + i; if (d < reach && d < dist[k]) { if (dist[k] > 1e8) touched.push(k); dist[k] = d; tall[k] = ay === undefined || by === undefined ? NaN : mix(ay, by, t); } } }
  for (const k of touched) { each(k, dist[k], tall[k]); dist[k] = 1e9; }
}
const blob = (x, z, a, b, reach, each) => { for (let j = max(0, Math.floor((z - b * reach) / CELL)); j <= min(H - 1, (z + b * reach) / CELL); j++) for (let i = max(0, Math.floor((x - a * reach) / CELL)); i <= min(W - 1, (x + a * reach) / CELL); i++) { const k = j * W + i, d = hypot((X(k) - x) / a, (Z(k) - z) / b); if (d < reach) each(k, d); } };

const coast = curve(P.COAST, true, 1.2), shore = new Float32Array(N).fill(40); stroke([...coast, coast[0]], 14, (k, d) => { shore[k] = d; });
const base = new Float32Array(N);
for (let k = 0; k < N; k++) {
  const x = X(k), z = Z(k), on = inside(coast, x, z), d = shore[k] * (on ? 1 : -1), west = smooth(246, 238, x), mid = smooth(0.45, -0.45, z - P.southOfMid(x)) * west, top = smooth(0.45, -0.45, z - P.southOfTop(x)) * west; let h = low(x, z) + wob(x, z, 0.09, 0.45) + wob(x, z, 0.24, 0.14);
  if (mid > 0) h = mix(h, row(P.MID, x) + wob(x, z, 0.1, 0.6) + wob(x, z, 0.3, 0.14) + 1.2 * smooth(48, 34, z), mid); if (top > 0) h = mix(h, row(P.TOP, x) + wob(x, z, 0.1, 0.5) + wob(x, z, 0.3, 0.14), top);
  // Dunes: long soft ridges, blown from the west
  const sand = P.area('desert', x, z, 0.35); if (sand > 0) { const u = x * 0.115 + z * 0.055 + noise(x * 0.045, 7, z * 0.045) * 2.6, f = u - Math.floor(u), ridge = f < 0.68 ? smooth(0, 0.68, f) : smooth(1, 0.68, f); h += sand * smooth(0, 14, d) * (ridge * 1.55 * (0.55 + 0.45 * noise(x * 0.06, 2, z * 0.06)) - 0.3); } const cinder = P.area('ash', x, z, 0.3); if (cinder > 0) h += cinder * smooth(1, 9, d) * (0.7 * max(0, noise(x * 0.16, 4, z * 0.16)) ** 1.5 + wob(x, z, 0.5, 0.1));
  // Low coasts slope down to a beach. High ones drop straight into the sea
  const cliff = h > 3; h = cliff ? mix(-2.6, h, smooth(-0.5, 0.4, d + wob(x, z, 0.5, 0.35))) : d > 0 ? mix(-0.05, h, smooth(0, 5.5, d + wob(x, z, 0.3, 0.6))) : max(-2.6, -0.05 + d * 0.32); high[k] = base[k] = h;
}
for (const [x, z, a, b, y] of P.SHOALS) blob(x, z, a, b, 1.5, (k, d) => { const e = d + wob(X(k), Z(k), 0.3, 0.12); if (y > 3) { const h = mix(-2.6, y + wob(X(k), Z(k), 0.6, 0.4), smooth(1.05, 0.9, e)); if (h > high[k]) high[k] = h; } else { const h = mix(high[k], y + wob(X(k), Z(k), 0.35, 0.05), smooth(1.25, 0.7, e)); high[k] = max(high[k], h); } });
for (const [x, z, r, up, flat] of P.HILLS) blob(x, z, r, r, 1, (k, d) => { high[k] += up * smooth(1, flat, d); });
stroke(curve(P.GAP), 4.6, (k, d) => { high[k] = mix(-1.4, high[k], smooth(2.1, 3.1, d + wob(X(k), Z(k), 0.5, 0.45))); });
for (let k = 0; k < N; k++) if (high[k] < 0.02) water[k] = 0; for (const { half, deep, points } of P.RIVERS) stroke(curve(points), half + 2.2, (k, d, y) => { const e = d + wob(X(k), Z(k), 0.5, 0.28); high[k] = min(high[k], mix(y - deep, max(high[k], y + 0.25), smooth(half - 0.75, half + 0.5, e))); if (e < half + 0.9 && y > water[k]) water[k] = y; });
for (const [x, z, a, b, y, deep] of P.POOLS) blob(x, z, a, b, 1.6, (k, d) => { const e = d + wob(X(k), Z(k), 0.5, 0.1); high[k] = mix(y - deep, d < 1.3 && water[k] < -5 ? max(min(high[k], y + 0.9), y + 0.14) : high[k], smooth(0.72, 1.08, e)); if (e < 1.25) water[k] = max(water[k], y); });
blob(...P.ICE, 1.4, (k, d) => { const e = d + wob(X(k), Z(k), 0.4, 0.08); high[k] = mix(16.9, high[k], smooth(0.9, 1.35, e)); ice[k] = smooth(1.02, 0.94, e); });

// ---- Roads
const patchy = (k, s = 0.5, a = 0.16) => wob(X(k), Z(k), s, a);
for (const r of P.ROADS) {
  const pts = r.ring ? curve(Array.from({ length: 16 }, (_, i) => [r.ring[0] + Math.cos(i * 0.3927) * r.ring[2], r.ring[1] + sin(i * 0.3927) * r.ring[3]]), true) : curve(r.points); if (r.ring) pts.push(pts[0]); const soft = r.soft ?? 1;
  // Level across the road, gentle along it
  const mean = pts.map(([x, z]) => high[min(H - 1, Math.floor(z / CELL)) * W + min(W - 1, Math.floor(x / CELL))]), calm = mean.map((_, i) => { let s = 0, n = 0; for (let j = -4; j <= 4; j++) if (mean[i + j] !== undefined) { s += mean[i + j]; n++; } return s / n; }), given = pts.map(([x, z, y], i) => [x, z, y ?? calm[i]]);
  stroke(given, r.half + soft + 1, (k, d, y) => { const wet = water[k] > high[k] - 0.05; if (r.points?.some((p) => p[2] !== undefined)) { if (!(wet && water[k] <= 0)) high[k] = mix(y, high[k], smooth(r.half + 0.15, r.half + 0.15 + soft, d)); } else if (!wet) high[k] = mix(mix(y, high[k], 0.3), high[k], smooth(r.half, r.half + 1.1, d)); const e = d + patchy(k); if (!r.earth) stone[k] = max(stone[k], smooth(r.half * 0.98, r.half * 0.5, e)); earth[k] = max(earth[k], smooth(r.half + 0.45, r.half * 0.7, e)); });
}
for (const [kind, x, z, a, b] of P.PATCHES) blob(x, z, a, b, 1.3, (k, d) => { const m = { snow, earth, stone }[kind], e = d + patchy(k, 0.35, 0.18); m[k] = max(m[k], smooth(1.02, 0.82, e)); if (kind === 'stone') earth[k] = max(earth[k], smooth(1.1, 0.95, e)); });

for (const [x, z, a, b] of P.LEVEL) { const y = high[Math.floor(z / CELL) * W + Math.floor(x / CELL)]; for (let k = 0; k < N; k++) { const d = max(abs(X(k) - x) - a, abs(Z(k) - z) - b); if (d < 1.6) high[k] = mix(y, high[k], smooth(0, 1.6, d)); } }

// ---- Rises, dens and ridges: things to look up at. Steep all round, except where a slope runs up to a rise
const level = (x, z, r) => { let t = 0, n = 0; blob(x, z, r, r, 1, (k) => { t += high[k]; n++; }); return t / n; }, edge = (k) => wob(X(k), Z(k), 0.55, 0.3);
for (const [x, z, way, up] of P.RISES) { const y = level(x, z, 3.5) + up, c = Math.cos(way), n = sin(way), long = up * 1.95; blob(x, z, 9.5, 9.5, 1, (k, q) => { const dx = X(k) - x, dz = Z(k) - z, u = dx * c + dz * n, v = abs(dz * c - dx * n), d = q * 9.5, on = smooth(3.45, 3.0, d + edge(k)); let h = mix(high[k], y, on); if (u > 1.5) { const t = clamp((u - 2.9) / long), slope = mix(y, high[k], t); h = max(h, mix(high[k], slope, smooth(1.55, 1.2, v))); } high[k] = h; }); }
for (const [x, z, up] of P.DENS) { const y = level(x, z, 3.5) + up; blob(x, z, 3.9, 3.5, 1.3, (k, d) => { /* flat across the front, where the door is */ const e = max(d, ((Z(k) - z) / 2.75)) + edge(k) * (Z(k) > z + 1.5 && abs(X(k) - x) < 1.8 ? 0 : 0.28); high[k] = mix(high[k], y + 0.5 * (1 - min(1, d)), smooth(1.05, 0.96, e)); }); }
for (const points of P.RIDGES) { const [ax, az] = points[0], [bx, bz] = points.at(-1); stroke(curve(points), 2.6, (k, d) => { const end = min(hypot(X(k) - ax, Z(k) - az), hypot(X(k) - bx, Z(k) - bz)), up = 2.0 + wob(X(k), Z(k), 0.16, 0.7); high[k] += up * smooth(1.55, 1.1, d + edge(k)) * smooth(-0.2, 0.9, end + edge(k)); }); }

// ---- The ground comes up, or down, to meet the end of every bridge and jetty, so he can walk on and off
for (const d of P.DECKS) for (const e of [-1, 1]) { const c = Math.cos(d.turn) * e, n = Math.sin(d.turn) * e, ex = d.x + c * d.long / 2, ez = d.z + n * d.long / 2, y = d.y[e > 0 ? 1 : 0] - 0.06, far = Math.floor((ez + n * 2.2) / CELL) * W + Math.floor((ex + c * 2.2) / CELL); if (water[far] > high[far] || abs(high[far] - y) > 2) continue; for (let k = 0; k < N; k++) { const dx = X(k) - ex, dz = Z(k) - ez, u = dx * c + dz * n, v = abs(dz * c - dx * n); if (u < -0.5 || u > 3.4 || v > d.half + 1.8) continue; high[k] = mix(high[k], y, smooth(3.4, 0.5, u) * smooth(d.half + 1.8, d.half + 0.3, v)); } }

// ---- Rope bridges sag, so the banks are cut back to let them
for (const d of P.DECKS) if (d.kind === 'rope') blob(d.x, d.z, d.long / 2 + 0.3, d.half + 1.6, 1.3, (k) => { const u = (X(k) - d.x) / (d.long / 2), v = abs(Z(k) - d.z); if (abs(u) > 0.97 || v > d.half + 0.9) return; const y = mix(d.y[0], d.y[1], u * 0.5 + 0.5) + d.arch * (1 - u * u) - 0.3; high[k] = min(high[k], mix(y, high[k], smooth(d.half + 0.3, d.half + 0.9, v))); });

// ---- What it's all made of
const rgb = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), PAL = Object.fromEntries(Object.entries(P.GRASS).map(([k, v]) => [k, v.map(rgb)])), look = (i, j) => PAL[P.LOOKS[P.COLS[clamp(i, 0, P.COLS.length - 1)] + (clamp(j, 0, 6) + 1)] ?? 'meadow'];
const TURF = Object.fromEntries(Object.entries(P.TURF).map(([k, v]) => [k, v.map(rgb)])), surf = new Uint8Array(N * 4), w2 = W / 2, h2 = H / 2, tint = new Uint8Array(w2 * h2 * 4), steep = new Float32Array(N);
for (let k = 0; k < N; k++) { const i = k % W, a = high[k - (i ? 1 : 0)], b = high[k + (i < W - 1 ? 1 : 0)], c = high[max(0, k - W) === 0 ? k : k - W], d = high[min(N - 1, k + W)]; steep[k] = hypot(b - a, d - c) / (2 * CELL); }
for (let k = 0; k < N; k++) {
  const x = X(k), z = Z(k), h = high[k], wet = water[k] - h, beach = smooth(0.62, 0.34, h + patchy(k, 0.4, 0.2)) * (z > 90 ? 1 : 0) * (shore[k] < 13 || x < 34 ? 1 : 0), bank = smooth(-0.32, -0.08, wet + patchy(k, 0.7, 0.08));
  // West of the gap it's sandy
  const dunes = x < 64 && z > 98 && z < 192 ? smooth(0.1, 0.45, noise(x * 0.13, 1, z * 0.13) + 0.42 * smooth(44, 34, x) + 0.12) : 0;
  const frost = smooth(0.35, 0.6, P.area('snow', x, z) + patchy(k, 0.22, 0.4)) * (h > 13 || z < 30 ? 1 : 0) * (1 - 0.8 * smooth(0.5, 1, earth[k])), hot = P.area('ash', x, z), dry = P.area('desert', x, z), tuftsy = smooth(0.5, 0.72, noise(x * 0.12 + 9, 6, z * 0.12)) * smooth(0.95, 0.7, hypot((x - 304) / 60, (z - 150) / 60)), green = smooth(1.75, 1.25, hypot((x - 304) / 7.4, (z - 150) / 5.6) + patchy(k, 0.5, 0.25)), sandy = max(smooth(0.4, 0.6, dry + patchy(k, 0.3, 0.3)) * (1 - max(green, tuftsy * 0.75)), smooth(0.35, 0.6, hot + patchy(k, 0.3, 0.3)));
  const e = max(earth[k], beach, bank, dunes, sandy, 0), s = max(snow[k], frost, h > 18.6 && x < 240 ? smooth(18.6, 19.4, h + patchy(k, 0.3, 0.6)) : 0, ice[k]);
  surf[k * 4] = 255 * stone[k] * (1 - ice[k]); surf[k * 4 + 1] = 255 * clamp(e) * (1 - s * 0.8); surf[k * 4 + 2] = 255 * s; surf[k * 4 + 3] = 255 * clamp((1 - max(stone[k], e, s) * 1.6) * smooth(1.25, 0.8, steep[k]) * (wet > -0.12 ? 0 : 1));
}
for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) {
  const x = (i + 0.5) * CELL * 2, z = (j + 0.5) * CELL * 2, u = x / 32 - 0.5 + wob(x, z, 0.08, 0.13), v = z / 32 - 0.5 + wob(x + 70, z, 0.08, 0.13), a = Math.floor(u), b = Math.floor(v), p = smooth(0.3, 0.7, u - a), q = smooth(0.3, 0.7, v - b), n = noise(x * 0.42 + 3, 0, z * 0.42) * 0.31 + noise(x * 1.3, 5, z * 1.3) * 0.19 + 0.5, t = smooth(0.16, 0.84, n) * 2; let c = [0, 1, 2].map((m) => { const at = (L) => (t < 1 ? mix(L[0][m], L[1][m], t) : mix(L[1][m], L[2][m], t - 1)); return mix(mix(at(look(a, b)), at(look(a + 1, b)), p), mix(at(look(a, b + 1)), at(look(a + 1, b + 1)), p), q); }); const k = j * w2 + i; for (const [name, L] of Object.entries(TURF)) { const a = P.area(name, x + wob(x, z, 0.12, 5), z + wob(x + 40, z, 0.12, 5)); if (a > 0) c = c.map((v, m) => mix(v, t < 1 ? mix(L[0][m], L[1][m], t) : mix(L[1][m], L[2][m], t - 1), a)); } for (let m = 0; m < 3; m++) tint[k * 4 + m] = Math.sqrt(c[m]) * 255; tint[k * 4 + 3] = 255 * smooth(0.12, 0.5, noise(x * 0.3 + 80, 9, z * 0.3));
}

// ---- Which country it is: ash, desert, coral shore (or, in the ash, how close to lava) and swamp
const land2 = new Uint8Array(w2 * h2 * 4), near = new Float32Array(w2 * h2); for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) { const x = (i + 0.5) * CELL * 2, z = (j + 0.5) * CELL * 2, q = j * w2 + i, k = min(H - 1, j * 2) * W + min(W - 1, i * 2), jag = (s) => wob(x + s, z, 0.1, 4) + wob(x, z + s, 0.4, 1.2), ash = P.area('ash', x + jag(5), z + jag(60)); land2[q * 4] = 255 * ash; land2[q * 4 + 1] = 255 * P.area('desert', x + jag(9), z + jag(30)) * (1 - ash); land2[q * 4 + 2] = 255 * P.area('coral', x, z) * (1 - ash); land2[q * 4 + 3] = 255 * P.area('swamp', x + jag(3), z + jag(80)); near[q] = ash > 0.5 && water[k] > high[k] && water[k] > 0.1 ? 1 : ash > 0.6 && !stone[k] && !earth[k] ? 0.72 * smooth(0.035, 0.012, abs(noise(x * 0.075 + 4, 8, z * 0.075) + 0.12 * noise(x * 0.4, 2, z * 0.4))) * smooth(-0.1, 0.25, noise(x * 0.05, 3, z * 0.05)) : 0; }
for (let round = 0; round < 9; round++) { const was = near.slice(); for (let j = 1; j < h2 - 1; j++) for (let i = 1; i < w2 - 1; i++) { const q = j * w2 + i; near[q] = max(near[q], (max(was[q - 1], was[q + 1], was[q - w2], was[q + w2]) - 0.11)); } } for (let q = 0; q < w2 * h2; q++) if (land2[q * 4] > 127) land2[q * 4 + 2] = 255 * near[q];
if (!land2.length) throw Error('no countries');

// ---- Pack
const FLOOR = -4, STEP = 1 / 512, squeeze = (a) => { /* each height is guessed from its neighbours, and only the difference is kept */ const o = new Uint8Array(N * 2), v = new Int32Array(N); for (let k = 0; k < N; k++) v[k] = Math.round((a[k] - FLOOR) / STEP); for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) { const e = v[k] - (j && i ? v[k - W] + v[k - 1] - v[k - W - 1] : j ? v[k - W] : i ? v[k - 1] : 0), d = ((e << 1) ^ (e >> 31)) & 65535; o[k] = d & 255; o[N + k] = d >> 8; } return o; }, apart = (a, c) => { const n = a.length / c, o = new Uint8Array(a.length); for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) o[j * n + i] = a[i * c + j]; return o; };
for (let k = 0; k < N; k++) if (water[k] < -3.9) water[k] = -4;
const file = gzipSync(Buffer.concat([squeeze(high), squeeze(water), apart(surf, 4), Uint8Array.from({ length: w2 * h2 }, (_, i) => tint[i * 4 + 3]), apart(land2, 4)]), { level: 9 }); writeFileSync(new URL('./land.gz', import.meta.url), file); { const rgb = Buffer.alloc(w2 * h2 * 3); for (let i = 0; i < w2 * h2; i++) for (let m = 0; m < 3; m++) rgb[i * 3 + m] = tint[i * 4 + m]; await sharp(rgb, { raw: { width: w2, height: h2, channels: 3 } }).webp({ quality: 92, smartSubsample: true, effort: 6 }).toFile(new URL('./tint.webp', import.meta.url).pathname); } console.log('land', Math.round(file.length / 1024), 'KB');

// ---- A map, to check it by eye
if (process.argv[2]) {
  const px = Buffer.alloc((w2 * 3 + 1) * h2); for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) { const k = j * 2 * W + i * 2, q = (j * w2 + i) * 4; let c = [0, 1, 2].map((m) => (tint[q + m] / 255) ** 2); const over = (to, a) => { c = c.map((v, m) => mix(v, to[m], clamp(a))); }; over([0.75 - land2[q] / 400, 0.55 - land2[q] / 520 - land2[q + 1] / 2200, 0.28 - land2[q] / 1500 - land2[q + 1] / 2200], surf[k * 4 + 1] / 255); over([0.62, 0.6, 0.55], surf[k * 4] / 255); over([0.95, 0.97, 1], surf[k * 4 + 2] / 255); over([0.35, 0.33, 0.3], smooth(0.9, 1.5, steep[k])); const shine = clamp(1 + (high[min(N - 1, k + W + 1)] - high[max(0, k - W - 1)]) * -0.5, 0.45, 1.5); c = c.map((v) => v * shine); const wet = water[k] - high[k]; if (wet > 0) c = land2[q] > 127 && water[k] > 0.1 ? [1, 0.3, 0.03] : wet < 0.32 ? [0.35, 0.75, 0.75] : [0.05, 0.35, 0.55]; for (let m = 0; m < 3; m++) px[j * (w2 * 3 + 1) + 1 + i * 3 + m] = clamp(c[m]) ** 0.4545 * 255; }
  const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; }, chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc(b)); return Buffer.concat([l, b, e]); }, head = Buffer.alloc(13); head.writeUInt32BE(w2, 0); head.writeUInt32BE(h2, 4); head[8] = 8; head[9] = 2;
  writeFileSync(process.argv[2], Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(px)), chunk('IEND', Buffer.alloc(0))]));
}
