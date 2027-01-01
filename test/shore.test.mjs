// The Souldier can be beaten, by somebody who waits for it. He's the hardest thing in the game, and there's always an answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../world/shore.js';
import { makeShore } from '../sim/shore.js';
import { MOVES } from '../sim/souldier.js';
import { walker } from './walker.mjs';

const KIT = ['sling', 'thorn', 'goggles', 'boots', 'ember', 'kite', 'sunthorn', 'springs'];
export const visitor = (o = {}) => walker(makeShore, { gear: KIT, dungeons: ['hive', 'temple', 'hourglass', 'kettle', 'windworks'], petals: 8, ...o });
/** careless is somebody who just hits him */
export function duel(p, secs = 500, careless = false) {
  const { H, g } = p, L = M.ROOMS.ring, end = p.log.t + secs; p.go(L.x, L.z + 4, 1, { brave: true }); p.wait(0.3); let cool = 0, sw = 0; while (!H.h.won && p.log.t < end && g.out <= 0) {
    const s = g.s, f = H.boss(), hits = {}; let push = { x: 0, z: 0 }; if (!f || f.gone) { p.slice(); continue; } cool -= 1 / 120; sw -= 1 / 120; const dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz) || 1, m = MOVES[f.move], inside = (v) => M.inRoom('ring', s.x + v.x * 4.4, s.z + v.z * 4.4) < -0.4, burning = (v) => (g.trails ?? []).some((q) => Math.hypot(q.x - s.x - v.x * 4.4, q.z - s.z - v.z * 4.4) < 1), pick = (...v) => v.find((q) => inside(q) && !burning(q)) ?? v.find(inside) ?? v[0];
    const open = !f.hard, warnEnd = m ? m.warn * [0.95, 0.86, 0.68][f.phase - 1] : 1, coming = f.st === 'warn2' && f.t > warnEnd - 0.1 || (f.st === 'swing2' && !f.landed);
    if (!careless && coming && cool <= 0 && (f.move === 'plunge' ? Math.hypot(f.to?.[0] - s.x, f.to?.[1] - s.z) < 2.9 && f.st === 'swing2' && f.t > 0.08 : d < m.reach + 0.5)) { push = f.move === 'sweep' ? pick({ x: dx / d, z: dz / d }, { x: -dx / d, z: -dz / d }) : pick({ x: -dz / d, z: dx / d }, { x: dz / d, z: -dx / d }, { x: -dx / d, z: -dz / d }); hits.roll = true; cool = 0.5; }
    else if (cool > 0.16) push = { x: 0, z: 0 }; else if (!careless && f.st === 'warn2' && f.phase === 3 && f.t > warnEnd - 0.4) push = { x: 0, z: 0 };
    else if (open || careless) { if (d > 1.95) push = { x: dx / d, z: dz / d }; else { push = { x: dx / d * 0.2, z: dz / d * 0.2 }; if (sw <= 0) { hits.sword = true; sw = 0.26; } } }
    else if (f.phase === 2) { if (g.coat?.kind === 'soul') { if (d < 2.9) { push = { x: dx / d * 0.2, z: dz / d * 0.2 }; if (sw <= 0) { hits.tail = true; sw = 0.4; } } else push = { x: dx / d, z: dz / d }; } else { const q = (g.trails ?? []).filter((o) => o.left > 1).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0]; if (q) { const e = Math.hypot(q.x - s.x, q.z - s.z) || 1; if (e > 1.45) push = { x: (q.x - s.x) / e, z: (q.z - s.z) / e }; else { push = { x: (q.x - s.x) * 0.1, z: (q.z - s.z) * 0.1 }; if (sw <= 0) { hits.tail = true; sw = 0.45; } } } else if (d > 4.4) push = { x: dx / d, z: dz / d }; } }
    else if (d > 4.6) push = { x: dx / d, z: dz / d }; p.slice(push, hits); }
}
test('the Souldier can be beaten by somebody patient', { timeout: 900000 }, () => { for (const seed of [91, 7, 4242]) { const p = visitor({ seed }); duel(p); if (process.env.TELL) console.log(`${seed}: ${p.log.t.toFixed(0)}s, lost ${p.log.lost} of ${p.g.full}, won ${p.H.h.won}, left ${p.H.boss()?.hp}`, JSON.stringify(p.log.news)); assert.ok(p.H.h.won); } });
test('and not by somebody who isn’t', () => { const p = visitor({ gear: [...KIT, 'whet', 'whet2', 'tunic'], petals: 12 }); duel(p, 300, true); assert.ok(!p.H.h.won); });
