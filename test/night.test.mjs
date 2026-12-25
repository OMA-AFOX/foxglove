import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { readLand } from '../sim/land.js';
import * as F from '../sim/fight.js';
import { PLAN } from '../sim/feel.js';
import { START, YARD, makeYard } from '../sim/yard.js';
import { GIFTS, HOURS, makeNight } from '../sim/night.js';
const land = readLand(gunzipSync(readFileSync(new URL('../world/land.gz', import.meta.url)))), { place } = makeYard(land);
const setup = (seed) => { const g = F.begin(place, YARD, START), feel = { ...F.PLAN }, move = { ...PLAN }; g.seed = seed; g.tuned = feel; const night = makeNight(g, feel, move); night.seed(seed); return { g, feel, move, night }; };
/** Plays like somebody sensible: goes for the nearest, rolls out of the way slip times in a hundred too late. Gives how each hour went */
function playNight(seed, slow = 0) {
  const { g, feel, move, night } = setup(seed), log = HOURS.map(() => ({ t: 0, tries: 1, hurt: 0 })); let s1 = seed * 7 + 3, cool = 0, swings = 0, t = 0, most = 0; const r = () => (s1 = (s1 * 16807) % 2147483647) / 2147483647; night.begin(0);
  while (night.stage !== 'won' && t < 1500) {
    if (night.stage === 'gift') { const o = night.offer(); assert.equal(new Set(o).size, 3); assert.ok(o.every((k) => GIFTS[k])); night.take(o[Math.floor(r() * 3)]); }
    if (g.out > 0) { log[night.n].tries++; assert.ok(log[night.n].tries < 12, `stuck at ${night.now.say}`); night.again(); }
    const s = g.s, foes = g.foes.filter((q) => q.st !== 'dead').sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z)), f = foes[0], hits = {}; let push = { x: 0, z: 0 }; cool -= 0.05;
    if (f) { const dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz) || 1; push = { x: dx / d, z: dz / d }; const danger = foes.some((q) => ((q.st === 'warn' && q.t > F.of(q).warn - 0.2) || q.st === 'strike') && Math.hypot(q.x - s.x, q.z - s.z) < 3); if (danger && !s.rolling && r() > slow) { hits.roll = true; push = { x: -dz / d, z: dx / d }; } else if (d < 1.8 && cool <= 0) { hits.sword = true; cool = ++swings % 3 ? 0.32 : 0.4 + slow * 0.8; } }
    for (let i = 0; i < 6; i++) { F.step(g, push, i ? {} : hits, false, undefined, move, feel); night.tick(F.SLICE); log[night.n].hurt += g.news.filter((n) => n[0] === 'ouch').length; g.news.length = 0; s.news.length = 0; } for (const q of [s, ...g.foes]) assert.ok(Number.isFinite(q.x + q.z)); most = Math.max(most, g.foes.length); log[night.n].t += 0.05; t += 0.05;
  } return { t, log, most, won: night.stage === 'won', tries: night.tries };
}
test('the night can be got through, and takes a few minutes', () => { for (const slow of [0, 0.4, 0.8]) { const runs = [3, 8, 21, 40].map((k) => playNight(k, slow)); for (const q of runs) assert.ok(q.won && q.most < 9, JSON.stringify(q)); console.log(`# ${slow}: ${runs.map((q) => `${Math.round(q.t)}s ${q.tries} tries`).join(', ')} | by hour ${HOURS.map((_, i) => `${(runs.reduce((a, q) => a + q.log[i].t, 0) / 4).toFixed(0)}s/${(runs.reduce((a, q) => a + q.log[i].tries, 0) / 4).toFixed(1)}/${(runs.reduce((a, q) => a + q.log[i].hurt, 0) / 4).toFixed(1)}`).join(' ')}`); } });
test('every present can be offered and does something', () => { const seen = new Set(); for (let k = 1; k < 60; k++) { const { night, g } = setup(k * 97); for (let i = 0; i < 6; i++) { const o = night.offer(); o.forEach((x) => seen.add(x)); const before = JSON.stringify([g.sword, g.perks, g.full]); night.take(o[k % 3]); if (['thorn', 'ember', 'petal', 'whet', 'brush', 'tunic', 'scarf', 'sleeve', 'feast'].includes(o[k % 3])) assert.notEqual(JSON.stringify([g.sword, g.perks, g.full]), before, o[k % 3]); } } assert.deepEqual([...seen].sort(), Object.keys(GIFTS).sort()); });
test('trying an hour again starts it afresh with full hearts', () => { const { g, night } = setup(5); night.begin(2); night.stage = 'come'; F.bring(g, 'guard'); g.hp = 0; g.out = 1; night.again(); assert.equal(night.n, 2); assert.equal(g.foes.length, 0); assert.equal(g.hp, g.full); assert.equal(g.out, 0); assert.equal(night.tries, 2); });
