// A computer player goes through the Hourglass from the late entrance to the third Golden Hour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../sim/journey.js';
import * as M from '../world/hourglass.js';
import { makeHourglass } from '../sim/hourglass.js';
import { ticks, walker } from './walker.mjs';

export const visitor = (o = {}) => walker(makeHourglass, { gear: ['sling', 'thorn', 'goggles'], dungeons: ['hive', 'temple'], petals: 6, ...o });
export function finish(p, stop) {
  const { H, g, me } = p, h = H.h, R = M.ROOMS, S = H.R, still = (i) => { const q = S.stills[i]; ticks(p, () => q.rest <= 0 && q.left <= 0 && !(g.frozen > 0)); if (!p.go(q.x, q.z, 1.5)) return false; for (let n = 0; n < 4 && !(g.frozen > 0); n++) p.sword(q.x, q.z); return g.frozen > 0; };
  const glass = (on) => [on ? 'the glass over' : 'the glass back', () => h.turned === on && S.state.sand === (on ? 1 : 0), () => { if (h.turned !== on && p.go(...M.LEVER, 1.5)) p.press(); p.wait(3); }, 'pass'];
  p.steps([
    ['the still glass', () => g.s.x > R.minutes.x + 6.4, () => { if (!p.go(R.minutes.x - 7, R.minutes.z)) return; p.fight(); if (still(0)) p.go(R.minutes.x + 8, R.minutes.z, 1, { brave: true }); }, 'pass'], ['the first key', () => H.boxes.key1.open, () => p.take('key1')],
    ['back across', () => g.s.x < R.minutes.x - 6, () => p.go(R.minutes.x - 7, R.minutes.z + 1, 0.8, { brave: true }), 'pass'], glass(true), ['lost property', () => H.boxes.petal.open, () => p.take('petal')],
    ['the sun room door', () => H.door.key1.open, () => p.go(H.door.key1.x, H.door.key1.z, 1.9) && p.press()], ['into the sun', () => H.room === 'sun' && !p.foes().length && g.s.x < R.sun.x + 2, () => p.go(R.sun.x + 1, R.sun.z) && p.fight(), 'pass'], ['the ledge', () => H.boxes.ledge.open, () => p.take('ledge')],
    ['the mirrors', () => H.door.eye.open, () => { for (const [m, way] of [[0, 0], [1, 0], [2, 0]]) { const q = S.beams[0].mirrors[m]; if (q.way === way) continue; if (!p.go(q.x, q.z, 1.6)) return; p.sword(q.x, q.z); } p.wait(1.6); }],
    ['the long corridor', () => H.room === 'hands', () => { p.go(R.sun.x, R.sun.z - 7, 0.6); if (still(1)) p.go(R.hands.x, R.hands.z + 6, 1, { brave: true }); }, 'pass'],
    ['the two Hands', () => h.done.has('hands'), () => { for (let i = 0; i < 12 && p.foes().length && g.out <= 0; i++) p.fight(8); }], ['the boots', () => me.gear.has('boots'), () => p.take('boots')], ['the hot plate', () => h.done.has('oven'), () => p.go(R.oven.x, R.oven.z) && p.fight()], ['the bolt', () => H.door.short.open, () => p.go(H.door.short.x, H.door.short.z - 1.4, 0.8) && p.press()], glass(false),
    ['the long wait', () => H.boxes.royal.here, () => { if (!p.go(R.archive.x + 0.6, R.archive.z + 2.4, 0.8)) return; p.fight(); const q = S.stills[3]; if (!p.go(q.x, q.z, 1.4)) return; p.look(q.x, q.z); if (!ticks(p, () => S.beams[1].shutters.every((v) => v.open > 0.75) && q.rest <= 0 && !(g.frozen > 0), 40)) return; p.slice({ x: 0, z: 0 }, { sword: true }); p.wait(2.6); }],
    ['the royal key', () => H.boxes.royal.open, () => p.take('royal')], ['the royal door', () => H.door.royal.open, () => p.go(H.door.royal.x, H.door.royal.z, 1.9) && p.press()], ['the Late King', () => h.won, () => king(p)], ['the new heart', () => H.boxes.heart.open, () => p.take('heart')], ['the hour', () => H.boxes.hour.open, () => p.take('hour')],
  ], stop);
}
export function king(p, secs = 320) {
  const { H, g } = p, R = M.ROOMS.court, L = R, end = p.log.t + secs; if (!p.go(R.x, R.z + 7, 1, { brave: true })) return; p.wait(0.3); let cool = 0, sw = 0, path = null, plan = 0; while (!H.h.won && p.log.t < end && g.out <= 0) {
    const s = g.s, f = H.boss(), hits = {}; let push = { x: 0, z: 0 }; if (!f) { p.slice(); continue; } cool -= 1 / 120; sw -= 1 / 120; plan -= 1 / 120; const dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz) || 1;
    const go = (x, z, near) => { if (Math.hypot(x - s.x, z - s.z) < near) return true; if (plan <= 0 || !path) { path = p.route(x, z, near); plan = 0.4; } while (path?.length > 1 && Math.hypot(path[0][0] - s.x, path[0][1] - s.z) < 0.45) path.shift(); if (path?.length) { const [a, b] = path[0], e = Math.hypot(a - s.x, b - s.z) || 1; push = { x: (a - s.x) / e, z: (b - s.z) / e }; } return false; };
    const hand = (g.hands ?? []).find((q) => { const e = Math.hypot(s.x - L.x, s.z - L.z), off = Math.atan2(Math.sin(Math.atan2(s.z - L.z, s.x - L.x) - q.a), Math.cos(Math.atan2(s.z - L.z, s.x - L.x) - q.a)) * Math.sign(q.v); return e > 0.8 && e < q.r + 0.6 && off > 0 && off * e < 1.5; });
    if (g.frozen > 0) { if (d > 1.7) go(f.x, f.z, 1.6); else { push = { x: dx / d * 0.2, z: dz / d * 0.2 }; if (sw <= 0) { hits.sword = true; sw = 0.26; } } }
    else if (cool > 0.35) push = { x: 0, z: 0 }; else if (hand && cool <= 0) { const a = hand.a - Math.sign(hand.v) * 1.57; push = { x: Math.cos(a), z: Math.sin(a) }; hits.roll = true; cool = 0.6; }
    else if ((g.shots.some((q) => q.by !== 'fox' && Math.hypot(q.x - s.x, q.z - s.z) < 1.4) || (f.st === 'dash' && d < 3)) && cool <= 0) { push = { x: -dz / d, z: dx / d }; hits.roll = true; cool = 0.6; }
    else { const q = H.R.stills.filter((o) => o.room === 'court').sort((a, b) => (a.rest + Math.hypot(a.x - s.x, a.z - s.z) / 6) - (b.rest + Math.hypot(b.x - s.x, b.z - s.z) / 6))[0]; if (go(q.x, q.z, 1.5) && q.rest <= 0 && d < 9) { push = { x: (q.x - s.x) * 0.15, z: (q.z - s.z) * 0.15 }; if (sw <= 0) { hits.sword = true; sw = 0.3; } } }
    p.slice(push, hits); }
}
if (!process.env.QUIET) {
test('the Hourglass can be finished from start to end, and nobody needs luck', { timeout: 900000 }, () => { for (const [seed, gear] of [[91, ['sling', 'thorn', 'goggles']], [7, ['sling', 'thorn', 'goggles', 'springs']], [4242, ['sling', 'thorn', 'goggles', 'springs', 'whet']]]) { const p = visitor({ seed, gear }); finish(p); if (process.env.TELL) console.log(`${seed}: ${(p.log.t / 60).toFixed(1)} min, lost ${p.log.lost} halves, down ${p.log.downs}`, JSON.stringify(p.log.rooms), p.log.marks.join(' | ')); assert.ok(p.H.h.won && p.H.h.chests.has('hour') && p.me.gear.has('boots')); assert.equal(J.hearts(p.me), 8); } });
}
