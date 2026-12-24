import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SLICE, begin, step } from '../sim/body.js';
import { HEAVY, LIGHT, PLAN } from '../sim/feel.js';
import { BARRELS, BOXES, LEDGE, PATH, ROUND, SIZE, SUNS, lane, ledge, stream } from '../sim/meadow.js';

const at = (x, z) => Object.assign(begin(), { x, z }), go = (s, t, push, feel = PLAN, roll = false) => { for (let i = 0; i < Math.round(t / SLICE); i++) step(s, push, roll && !i, feel); return s; };
const E = { x: 1, z: 0 }, STILL = { x: 0, z: 0 };

test('runs at the speed asked for, and stops', () => { for (const f of [PLAN, LIGHT, HEAVY]) { const s = go(at(-4, 9.5), 0.6, { x: 0.6, z: 0.8 }, f); assert.ok(Math.abs(s.pace - f.run) < 0.02); go(s, f.stop + 0.02, STILL, f); assert.ok(s.pace < 0.01); } });
test('a roll covers the right distance', () => { for (const f of [PLAN, LIGHT, HEAVY]) { const s = at(-4, 9.8), x = s.x; s.face = 0; go(s, f.rollTime + SLICE, STILL, f, true); assert.ok(Math.abs(Math.hypot(s.x - x, s.z - 9.8) - f.rollLength) < 0.12, `${Math.hypot(s.x - x, s.z - 9.8)}`); } });
test('a roll pressed a little early still happens', () => { const s = at(-4, 9.8); go(s, 0.4, E, PLAN, true); step(s, E, true, PLAN); let n = 0; for (let i = 0; i < 40; i++) { step(s, E, false, PLAN); n += s.news.filter(([k]) => k === 'roll').length; s.news = []; } assert.ok(n >= 1); });
test('up the ramp, along the top and off the edge', () => { const s = go(at(-7.2, LEDGE.z), 1.4, E); assert.equal(s.y, LEDGE.high); go(s, 1.6, E); assert.equal(s.y, 0); assert.ok(s.x > 5); });
test('the ledge is a wall from below', () => { const s = go(at(0.4, 6), 1.5, { x: 0, z: -1 }); assert.ok(s.z > LEDGE.z + LEDGE.b && s.y === 0); });
test('the path is clear, and leads all the way round', () => {
  for (const [x, z] of PATH) { for (const [a, b, r] of ROUND) assert.ok(Math.hypot(a - x, b - z) > r + 0.75, `something at ${a}, ${b} is in the path`); }
  for (const f of [PLAN, LIGHT, HEAVY]) { const s = at(...SUNS[0]); step(s, STILL, false, f); let t = 0; while (s.lap.next && t++ < 120 * 60) { let k = 0, best = 1e9; PATH.forEach(([x, z], i) => { const d = Math.hypot(x - s.x, z - s.z); if (d < best) { best = d; k = i; } }); const [x, z] = PATH[(k + 4) % PATH.length], d = Math.hypot(x - s.x, z - s.z); step(s, { x: (x - s.x) / d, z: (z - s.z) / d }, false, f); } assert.ok(s.lap.last > 5, 'finished a lap'); }
});
test('ten minutes of mashing never gets anyone stuck, wet or lost', () => {
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, s = begin(); let push = E, stuck = 0, worst = 0;
  for (let i = 0; i < 120 * 600; i++) { if (i % 40 === 0) { const a = r() * 6.283; push = r() < 0.15 ? STILL : { x: Math.cos(a), z: Math.sin(a) }; } step(s, push, r() < 0.02, i % 7200 < 3600 ? PLAN : LIGHT); s.news = []; stuck = s.pace < 0.05 && push !== STILL ? stuck + 1 : 0; worst = Math.max(worst, stuck);
    assert.ok(Number.isFinite(s.x + s.z + s.y) && Math.abs(s.x) <= SIZE.x && Math.abs(s.z) <= SIZE.z); assert.ok(stream(s.x, s.z) > 1.1 || s.y > 0.1, `wet at ${s.x}, ${s.z}`); for (const [x, z, a, b] of BOXES) assert.ok(Math.abs(s.x - x) > a || Math.abs(s.z - z) > b); }
  assert.ok(worst < 100, `stuck for ${worst} slices`);
});
test('the same buttons always give the same result', () => { const run = () => { const s = begin(); for (let i = 0; i < 6000; i++) step(s, { x: Math.sin(i / 90), z: Math.cos(i / 70) }, i % 190 === 0, PLAN); return JSON.stringify([s.x, s.z, s.sheep]); }; assert.equal(run(), run()); });
