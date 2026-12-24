// Sculpting in code. A shape is a function that says how far a point is from its surface, so shapes can melt into
// each other like clay. bake() turns one into a very smooth mesh, with soft shading in its creases.
export const KINDS = ['plain', 'fur', 'cloth', 'leather', 'steel', 'gold', 'wood', 'stone', 'feather', 'bone', 'leaf', 'glow', 'eye', 'tile', 'armour', 'plaster'];
const { abs, cos, exp, hypot, max, min, sin, sqrt } = Math;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const hex = (c) => [1, 3, 5].map((i) => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });

// Shapes. Each takes sizes and gives a distance function
export const ball = (r) => (x, y, z) => hypot(x, y, z) - r;
export const egg = (a, b, c) => (x, y, z) => { const k = hypot(x / a, y / b, z / c), g = hypot(x / (a * a), y / (b * b), z / (c * c)); return g < 1e-9 ? -min(a, b, c) : (k * (k - 1)) / g; };
export const box = (a, b, c, r = 0.02) => (x, y, z) => { const p = abs(x) - a + r, q = abs(y) - b + r, s = abs(z) - c + r; return hypot(max(p, 0), max(q, 0), max(s, 0)) + min(max(p, q, s), 0) - r; };
/** A limb between two points, fatter at one end. flat squashes it sideways (z) */
export const limb = (p, q, r1, r2 = r1) => { const [ax, ay, az] = p, bx = q[0] - ax, by = q[1] - ay, bz = q[2] - az, l = bx * bx + by * by + bz * bz; return (x, y, z) => { x -= ax; y -= ay; z -= az; const t = clamp((x * bx + y * by + z * bz) / l); return hypot(x - bx * t, y - by * t, z - bz * t) - (r1 + (r2 - r1) * t); }; };
/** A limb that bends through several points: [x, y, z, radius] */
export const tube = (...points) => { const parts = points.slice(1).map((q, i) => limb(points[i], q, points[i][3], q[3])); return (x, y, z) => { let d = 1e9; for (const p of parts) d = min(d, p(x, y, z)); return d; }; };
export const ring = (R, r, flat = 1) => (x, y, z) => hypot(hypot(x, z) - R, y / flat) * min(1, flat) - r;
export const drum = (r, h, e = 0.01) => (x, y, z) => { const p = hypot(x, z) - r + e, q = abs(y) - h + e; return min(max(p, q), 0) + hypot(max(p, 0), max(q, 0)) - e; };
/** Turned on a lathe, from [height, depth, width] rows, smoothly joined */
export const turned = (...rows) => { const at = (y) => { let i = 0; while (i < rows.length - 2 && y > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1], t = clamp((y - a[0]) / (b[0] - a[0])), p = rows[i - 1] ?? a, n = rows[i + 2] ?? b, cr = (k) => 0.5 * (2 * a[k] + (b[k] - p[k]) * t + (2 * p[k] - 5 * a[k] + 4 * b[k] - n[k]) * t * t + (3 * a[k] - p[k] - 3 * b[k] + n[k]) * t ** 3); return [max(0.001, cr(1)), max(0.001, cr(2))]; }; const lo = rows[0][0], hi = rows.at(-1)[0]; return (x, y, z) => { const [a, b] = at(clamp(y, lo, hi)), k = hypot(x / a, z / b), side = (k - 1) * min(a, b) * 0.9, cap = max(lo - y, y - hi); return cap > 0 ? hypot(max(side, 0), cap) : max(side, cap); }; };

// Moving and combining
export const at = (f, X, Y, Z) => (x, y, z) => f(x - X, y - Y, z - Z);
export const turn = (f, rx = 0, ry = 0, rz = 0) => { const [a, b, c, d, e, g] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)]; return (x, y, z) => { let t = y * a + z * b; z = z * a - y * b; y = t; t = x * c - z * d; z = z * c + x * d; x = t; t = x * e + y * g; y = y * e - x * g; return f(t, y, z); }; };
export const size = (f, sx, sy = sx, sz = sx) => { const k = min(sx, sy, sz); return (x, y, z) => f(x / sx, y / sy, z / sz) * k; };
export const both = (f) => (x, y, z) => f(x, y, abs(z)); // the same on each side
export const melt = (k, ...fs) => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) { const e = fs[i](x, y, z), h = max(k - abs(d - e), 0) / k; d = min(d, e) - h * h * k * 0.25; } return d; };
export const carve = (f, k, ...gs) => (x, y, z) => { let d = f(x, y, z); for (const g of gs) { const e = -g(x, y, z), h = max(k - abs(d - e), 0) / k; d = max(d, e) + h * h * k * 0.25; } return d; };
export const meet = (k, f, g) => (x, y, z) => { const d = f(x, y, z), e = g(x, y, z), h = max(k - abs(d - e), 0) / k; return max(d, e) + h * h * k * 0.25; };
export const puff = (f, r) => (x, y, z) => f(x, y, z) - r;
/** Round piping along the line where a surface crosses an edge */
export const piping = (f, edge, r) => (x, y, z) => hypot(f(x, y, z), edge(x, y, z)) - r;
export const shell = (f, t) => (x, y, z) => abs(f(x, y, z)) - t;
export const bumpy = (f, g) => (x, y, z) => { const d = f(x, y, z); return d > 0.12 ? d - 0.03 : d + g(x, y, z); };
/** Smooth noise, about -1 to 1 */
const H = (i, j, k) => { let n = (i * 374761393 + j * 668265263 + k * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1; };
export const noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), m = (a, b, t) => a + (b - a) * t; return m(m(m(H(i, j, k), H(i + 1, j, k), u), m(H(i, j + 1, k), H(i + 1, j + 1, k), u), v), m(m(H(i, j, k + 1), H(i + 1, j, k + 1), u), m(H(i, j + 1, k + 1), H(i + 1, j + 1, k + 1), u), v), w); };

/** How far to the nearest of many scattered points: 0 at one, about 1 between them. For leaves, wool and pebbles */
export const spots = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let d = 9; for (let a = i - 1; a < i + 2; a++) for (let b = j - 1; b < j + 2; b++) for (let c = k - 1; c < k + 2; c++) { const p = a + 0.5 + H(a, b, c) * 0.4 - x, q = b + 0.5 + H(a + 57, b, c) * 0.4 - y, r = c + 0.5 + H(a, b + 91, c) * 0.4 - z, e = p * p + q * q + r * r; if (e < d) d = e; } return sqrt(d); };

/** One material on a sculpture. colour is '#hex', or a function of (x, y, z) giving '#hex' or a mix: ['#a', '#b', amount] */
export const part = (kind, colour, f, cell) => ({ kind: KINDS.indexOf(kind), colour, f, cell });

/** Makes the mesh. Each material is its own skin, so the lines where they meet are perfectly crisp. cell is the size of the smallest detail */
export function bake(parts, cell, bounds, options) {
  if (parts.some((p) => p.kind < 0)) throw Error('unknown kind');
  const whole = { pos: [], nor: [], col: [], kind: [], shade: [], idx: [] };
  for (const p of parts) { const m = skin(p, parts, p.cell ?? cell, bounds, options), n = whole.pos.length / 3; for (const k of ['pos', 'nor', 'col', 'kind', 'shade']) for (const v of m[k]) whole[k].push(v); for (const v of m.idx) whole.idx.push(v + n); }
  return whole;
}
function skin(best, parts, cell, bounds, { ao = 0.22 } = {}) {
  const f = best.f, others = parts.filter((p) => p !== best), all3 = (x, y, z) => { let d = 1e9; for (const p of parts) d = min(d, p.f(x, y, z)); return d; };
  const [[x0, y0, z0], [x1, y1, z1]] = bounds, B = 6, n = [x1 - x0, y1 - y0, z1 - z0].map((v) => Math.ceil(v / cell / B) * B), [nx, ny, nz] = n;
  const grid = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)).fill(1), id = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k), done = new Uint8Array(grid.length), reach = cell * B * 1.35;
  const blocks = [];
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    if (abs(f(x0 + (i + B / 2) * cell, y0 + (j + B / 2) * cell, z0 + (k + B / 2) * cell)) > reach) continue; blocks.push([i, j, k]);
    for (let c = k; c <= k + B; c++) for (let b = j; b <= j + B; b++) for (let a = i; a <= i + B; a++) { const q = id(a, b, c); if (!done[q]) { done[q] = 1; grid[q] = f(x0 + a * cell, y0 + b * cell, z0 + c * cell); } }
  }
  const vert = new Map(), pos = [], idx = [], corner = [0, 1, 2, 3, 4, 5, 6, 7].map((b) => [b & 1, (b >> 1) & 1, b >> 2]), edges = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) edges.push([a, a | b]);
  for (const [bi, bj, bk] of blocks) for (let k = bk; k < bk + B; k++) for (let j = bj; j < bj + B; j++) for (let i = bi; i < bi + B; i++) {
    const v = corner.map(([a, b, c]) => grid[id(i + a, j + b, k + c)]); let inside = 0; for (const q of v) if (q < 0) inside++; if (!inside || inside === 8) continue;
    let X = 0, Y = 0, Z = 0, m = 0; for (const [a, b] of edges) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]), p = corner[a], q = corner[b]; X += p[0] + (q[0] - p[0]) * t; Y += p[1] + (q[1] - p[1]) * t; Z += p[2] + (q[2] - p[2]) * t; m++; }
    vert.set(id(i, j, k), pos.length / 3); pos.push(x0 + (i + X / m) * cell, y0 + (j + Y / m) * cell, z0 + (k + Z / m) * cell);
  }
  const quad = (a, b, c, d, flip) => { const q = [a, b, c, d].map((v) => vert.get(v)); if (q.some((v) => v === undefined)) return; if (flip) q.reverse(); idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); };
  for (const key of vert.keys()) { const i = key % (nx + 1), j = Math.floor(key / (nx + 1)) % (ny + 1), k = Math.floor(key / ((nx + 1) * (ny + 1))), a = grid[key] < 0;
    if (j && k && a !== grid[id(i + 1, j, k)] < 0) quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k), !a);
    if (i && k && a !== grid[id(i, j + 1, k)] < 0) quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1), !a);
    if (i && j && a !== grid[id(i, j, k + 1)] < 0) quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k), !a); }
  // Leave out whatever is buried inside the other materials
  const buried = Uint8Array.from({ length: pos.length / 3 }, (_, i) => others.some((p) => p.f(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]) < -cell * 0.9)), kept = [], place = new Int32Array(buried.length).fill(-1), old = pos.slice(); pos.length = 0;
  for (let i = 0; i < idx.length; i += 3) if (!(buried[idx[i]] && buried[idx[i + 1]] && buried[idx[i + 2]])) for (let j = 0; j < 3; j++) { const v = idx[i + j]; if (place[v] < 0) { place[v] = pos.length / 3; pos.push(old[v * 3], old[v * 3 + 1], old[v * 3 + 2]); } kept.push(place[v]); }
  idx.length = 0; for (const v of kept) idx.push(v);
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), kind = new Uint8Array(N), shade = new Float32Array(N), e = cell * 0.6;
  // Directions for looking around from each point, to see how shut in it is
  const dirs = Array.from({ length: 14 }, (_, i) => { const y = (i + 0.5) / 14, r = sqrt(1 - y * y), a = i * 2.39996; return [cos(a) * r, y, sin(a) * r]; });
  const grad = (x, y, z) => { const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = hypot(...g) || 1; return [g[0] / l, g[1] / l, g[2] / l, l / (2 * e)]; };
  for (let i = 0; i < N; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let g = grad(x, y, z);
    for (let s = 0; s < 2; s++) { const d = clamp(f(x, y, z) / max(0.5, g[3]), -cell * 0.6, cell * 0.6); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; } g = grad(x, y, z);
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor.set([g[0], g[1], g[2]], i * 3);
    kind[i] = best.kind;
    let c = typeof best.colour === 'function' ? best.colour(x, y, z, g) : best.colour; c = Array.isArray(c) ? ((a, b, t) => a.map((v, q) => v + (b[q] - v) * clamp(t)))(hex(c[0]), hex(c[1]), c[2]) : hex(c); col.set(c, i * 3);
    if (ao) { const up = abs(g[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], t = [up[1] * g[2] - up[2] * g[1], up[2] * g[0] - up[0] * g[2], up[0] * g[1] - up[1] * g[0]], tl = hypot(...t), T = t.map((v) => v / tl), U = [g[1] * T[2] - g[2] * T[1], g[2] * T[0] - g[0] * T[2], g[0] * T[1] - g[1] * T[0]]; let open = 0, all = 0;
      for (const [a, b, c2] of dirs) { const dx = T[0] * a + g[0] * b + U[0] * c2, dy = T[1] * a + g[1] * b + U[1] * c2, dz = T[2] * a + g[2] * b + U[2] * c2; let seen = 1; for (const s of [0.12, 0.35, 0.7, 1]) { const r = ao * s, q = all3(x + dx * r, y + dy * r, z + dz * r) / (r * 0.55); seen = min(seen, clamp(q + 0.12)); } open += seen * b; all += b; } shade[i] = 0.12 + 0.88 * (open / all); } else shade[i] = 1;
  }
  return { pos, nor, col, kind, shade, idx };
}
/** Packs named pieces into one small file */
export function pack(pieces) {
  const head = {}, chunks = []; let at = 0; const add = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = Buffer.alloc((4 - (b.length % 4)) % 4), start = at; chunks.push(b, pad); at += b.length + pad.length; return start; };
  for (const [name, m] of Object.entries(pieces)) {
    const N = m.pos.length / 3, lo = [0, 1, 2].map(() => 1e9), hi = lo.map((v) => -v); m.pos.forEach((v, i) => { lo[i % 3] = min(lo[i % 3], v); hi[i % 3] = max(hi[i % 3], v); }); const span = max(...hi.map((v, i) => v - lo[i]));
    const p = new Uint16Array(N * 3), q = new Int8Array(N * 3), c = new Uint8Array(N * 4), k = Uint8Array.from(m.kind); m.pos.forEach((v, i) => { p[i] = Math.round(((v - lo[i % 3]) / span) * 65535); q[i] = Math.round(m.nor[i] * 127); }); for (let i = 0; i < N; i++) { for (let j = 0; j < 3; j++) c[i * 4 + j] = Math.round(sqrt(clamp(m.col[i * 3 + j])) * 255); c[i * 4 + 3] = Math.round(clamp(m.shade[i]) * 255); }
    // Differences between neighbours squeeze far better than the numbers themselves
    const delta = new Int32Array(m.idx.length); let last = 0; m.idx.forEach((v, i) => { delta[i] = v - last; last = v; }); const split = (a) => { const b = new Uint8Array(a.buffer), o = new Uint8Array(b.length), w = a.BYTES_PER_ELEMENT, n = b.length / w; for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) o[j * n + i] = b[i * w + j]; return o; };
    const dp = new Uint16Array(p.length); for (let i = 0; i < p.length; i++) dp[i] = p[i] - (i > 2 ? p[i - 3] : 0);
    head[name] = { n: N, m: m.idx.length, lo, span, at: [add(split(dp)), add(q), add(c), add(k), add(split(delta))] };
  }
  const h = Buffer.from(JSON.stringify(head)), size = Buffer.alloc(4); size.writeUInt32LE(h.length + ((4 - (h.length % 4)) % 4)); return Buffer.concat([size, h, Buffer.alloc((4 - (h.length % 4)) % 4, 32), ...chunks]);
}
export { abs, clamp, cos, exp, hypot, max, min, sin, sqrt };
