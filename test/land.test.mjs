import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { readLand } from '../sim/land.js';
import { begin, makePlace, walk, SLICE } from '../sim/valley.js';
import { PLAN } from '../sim/feel.js';
import { middle } from '../world/plan.js';
const g = gunzipSync(readFileSync(new URL('../world/land.gz', import.meta.url))), land = readLand(g), thing = await import('../world/things.js').catch(() => null), place = makePlace(land, thing ? thing.solids(thing.furnish(land)) : []);

/** Spreads out from the harbour, half a step at a time, the way feet would */
export function flood(from = [112, 206]) { const S = 0.5, key = (i, j) => i * 1000 + j, seen = new Map(), q = [[Math.round(from[0] / S), Math.round(from[1] / S), land.height(...from)]]; seen.set(key(q[0][0], q[0][1]), q[0][2]); while (q.length) { const [i, j, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (i + a) * S, z = (j + b) * S, k = key(i + a, j + b); if (seen.has(k) || x < 1 || z < 1 || x > 255 || z > 223) continue; if (place.shut(x, z, y) > 0 || place.shut(x - a * 0.25, z - b * 0.25, y) > 0) continue; const s = { x, z, y, up: true }; for (const p of place.cells.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)) ?? []) { if (p.length === 3 ? Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.25 : (() => { const c = Math.cos(p[4]), n = Math.sin(p[4]), dx = x - p[0], dz = z - p[1]; return Math.abs(dx * c + dz * n) < p[2] + 0.25 && Math.abs(-dx * n + dz * c) < p[3] + 0.25; })()) s.no = true; } if (s.no) continue; const f = place.floor(x, z, y); seen.set(k, f); q.push([i + a, j + b, f]); } } return (x, z, r = 3) => { for (let a = -r; a <= r; a += S) for (let b = -r; b <= r; b += S) if (seen.has(key(Math.round((x + a) / S), Math.round((z + b) / S)))) return true; return false; }; }
const can = flood();
test('every square you should be able to walk to can be walked to', () => { const sea = ['A1', 'B1', 'H1', 'A2', 'H2', 'A3', 'A7', 'B7', 'H7'], lost = []; for (const c of 'ABCDEFGH') for (const r of '1234567') if (!sea.includes(c + r) && !can(...middle(c + r), 6)) lost.push(c + r); assert.deepEqual(lost, []); });
test('twenty minutes of wandering never gets anyone stuck or drowned', () => {
  let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, spots = 'D7 D6 C5 E5 F4 G6 B5 B3 D2 E2 F2 C1 G1 A6 E3 H4'.split(' ').map(middle); let worst = 0; const where = [];
  spots.forEach(([a, b]) => { let from; for (let d = 0; d < 14 && !from; d += 0.5) for (let k = 0; k < 12; k++) { const x = a + Math.cos(k * 0.52) * d, z = b + Math.sin(k * 0.52) * d; if (can(x, z, 0) && place.shut(x, z, land.height(x, z)) < 0) { from = [x, z]; break; } } const s = begin(place, ...from); let push = { x: 1, z: 0 }, stuck = 0; for (let i = 0; i < 120 * 75; i++) { if (i % 60 === 0) { const t = r() * 6.283; push = { x: Math.cos(t), z: Math.sin(t) }; } walk(s, push, r() < 0.01, PLAN, place); s.news.length = 0; assert.ok(Number.isFinite(s.x + s.y + s.z)); assert.ok(place.shut(s.x, s.z, s.y, 3) <= 0.2, "somewhere he should not be " + `: ${JSON.stringify([s.x, s.z, s.y, s.up, s.safe, land.height(s.x, s.z), land.level(s.x, s.z), place.deck(s.x, s.z, s.y)])}`); stuck = s.pace < 0.02 ? stuck + 1 : 0; if (stuck > worst) { worst = stuck; where[0] = [s.x, s.z, s.y].map((v) => v.toFixed(1)); } } });
  assert.ok(worst < 240, `stuck for ${worst} slices at ${where[0]}`);
});
