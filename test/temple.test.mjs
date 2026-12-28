// A computer player goes through the Sunken Temple from the porch to the second Golden Hour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../sim/journey.js';
import * as M from '../world/temple.js';
import { makeTemple } from '../sim/temple.js';
import { restore, store } from '../sim/dungeon.js';
import { ticks, walker } from './walker.mjs';

export const visitor = (o = {}) => walker(makeTemple, { gear: ['sling', 'thorn'], dungeons: ['hive'], petals: 4, ...o });
export function finish(p, stop) {
  const { H, g, me } = p, h = H.h, R = M.ROOMS, V = H.R.valves, posts = (of) => H.R.posts.filter((q) => q.of === of), turned = (low) => () => h.turned === low && H.R.state.water === (low ? 1 : 0), wheel = (i, low) => () => { if (h.turned !== low && p.go(V[i].x, V[i].z, 1.6)) p.press(); p.wait(2.6); };
  /** Onto each lily in turn, when it's lined up, and off the other side */
  const over = (list, x, z, side) => { for (const i of list) { const q = H.R.pads[i]; if (!ticks(p, () => Math.abs(side === 'z' ? q.x - g.s.x : q.z - g.s.z) < 0.8 && Math.hypot(q.x - g.s.x, q.z - g.s.z) < 4.4)) return false; if (!p.dash(q.x, q.z, 0.6, 1.2)) return false; } return p.dash(side === 'z' ? g.s.x : x, side === 'z' ? z : g.s.z, 0.3, 1.6); };
  const light = (of, lamp, order = posts(of)) => () => { if (!p.dipIn('spark', M.SPRINGS[lamp])) return; for (const q of order) { if (q.lit > 6) continue; const [a, b] = q.i === 3 ? [q.x + 0, q.z + 3] : [q.x, q.z + (q.z > R[q.room].z ? -3 : 3)]; if (!p.go(a, b, 0.6, { brave: true })) return; for (let i = 0; i < 3 && !(q.lit > 6); i++) p.shoot(q.x, q.z); } p.wait(0.9); };
  const under = R.under, choir = posts('choir');
  p.steps([
    ['the crabs', () => h.done.has('crab'), () => p.go(R.crab.x - 5, R.crab.z + 4) && p.fight()], ['the first key', () => H.boxes.key1.open, () => p.take('key1')], ['the lamp room door', () => H.door.key1.open, () => p.go(H.door.key1.x, H.door.key1.z, 1.9) && p.press()],
    ['two posts', () => h.done.has('posts'), light('posts', 0)], ['the water out', turned(true), wheel(0, true), 'pass'],
    ['the library', () => H.boxes.petal.open, () => p.take('petal')],
    ['the garden', () => H.room === 'garden' && !p.foes().length, () => p.go(R.garden.x + 6, R.garden.z + 2) && p.fight(), 'pass'], ['the water in', turned(false), wheel(1, false), 'pass'],
    ['the lilies', () => g.s.z < R.garden.z - 8 && H.room !== 'hall', () => p.go(R.garden.x + 0.6, R.garden.z - 1.4, 0.5) && over([4 - 1], 0, R.garden.z - 8.3, 'z'), 'pass'],
    ['Lady Voltaire', () => h.done.has('eel'), () => eel(p)], ['the goggles', () => me.gear.has('goggles'), () => p.take('goggles')],
    ['the spray', () => H.room === 'falls', () => p.go(R.falls.x - 7, R.falls.z), 'pass'], ['the falls', () => H.door.copper.open, () => { const [a, b] = posts('copper'); if (!p.go(R.falls.x + 6, R.falls.z) || !p.dipIn('spark', M.SPRINGS[1])) return; if (!p.go(b.x, b.z + 2.4, 0.6)) return; p.shoot(b.x, b.z); const q = H.R.falls; ticks(p, () => q[0].on); ticks(p, () => !q[0].on); if (!p.go(R.falls.x + 0.4, R.falls.z - 0.6, 0.4, { brave: true })) return; for (let i = 0; i < 3 && !(a.lit > 0); i++) { ticks(p, () => !q[1].on); p.shoot(a.x, a.z); } p.wait(1); }],
    ['the bolt', () => H.door.short.open, () => p.go(H.door.short.x, H.door.short.z - 1.4, 0.8) && p.press()],
    ['the ledge', () => H.boxes.ledge.open, () => p.take('ledge')],
    ['the three posts', () => H.boxes.royal.here, () => { if (!(H.room === 'under' || H.room === 'falls')) p.go(R.falls.x, R.falls.z); if (H.room === 'under' && g.s.x > under.x - 1) { p.fight(20); if (!p.go(under.x, under.z + 3.4, 0.5) || !over([6], under.x - 7.2, 0, 'x')) return; } { if (!p.dipIn('spark', M.SPRINGS[2])) return; if (!p.go(choir[0].x + 1.6, choir[0].z - 1.6, 0.6)) return; p.shoot(choir[0].x, choir[0].z); if (!p.go(under.x - 7, under.z + 3.4, 0.5, { brave: true })) return; if (!over([6], under.x + 0.6, 0, 'x')) return; } p.shoot(choir[1].x, choir[1].z); p.go(under.x + 2, under.z + 1.6, 0.6, { brave: true }); p.shoot(choir[2].x, choir[2].z); p.wait(1); }],
    ['the royal key', () => H.boxes.royal.open, () => p.take('royal')],
    ['back over', () => H.room === 'falls', () => { if (H.room === 'under' && g.s.x > under.x - 1) { if (!p.go(under.x, under.z + 3.4, 0.5)) return; if (!over([6], under.x - 7.2, 0, 'x')) return; } p.go(R.falls.x + 5, R.falls.z); }, 'pass'],
    ['the royal door', () => H.door.royal.open, () => p.go(H.door.royal.x, H.door.royal.z, 1.9) && p.press()], ['Old Barnacle', () => h.won, () => crab(p)], ['the new heart', () => H.boxes.heart.open, () => p.take('heart')], ['the hour', () => H.boxes.hour.open, () => p.take('hour')],
  ], stop);
}
/** Stands with a column behind him, and steps aside */
export function eel(p, secs = 200) {
  const { H, g } = p, end = p.log.t + secs, C = M.COLUMNS; if (!p.go(M.ROOMS.eel.x, M.ROOMS.eel.z + 5, 1, { brave: true })) return; let cool = 0, sw = 0; while (!H.h.done.has('eel') && p.log.t < end && g.out <= 0) {
    const s = g.s, f = p.foes()[0], hits = {}; let push = { x: 0, z: 0 }; cool -= 1 / 120; sw -= 1 / 120; if (!f) { p.slice(); continue; } const dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz) || 1;
    if (f.st === 'bite') { push = { x: dx / d * (d > 1.7 ? 1 : 0.2), z: dz / d * (d > 1.7 ? 1 : 0.2) }; if (d < 1.9 && sw <= 0) { hits.sword = true; sw = 0.26; } }
    else if ((f.st === 'dash' && d < 4.6 || g.shots.some((q) => q.by !== 'fox' && Math.hypot(q.x - s.x, q.z - s.z) < 1.6)) && cool <= 0) { push = { x: -Math.sin(f.face), z: Math.cos(f.face) }; hits.roll = true; cool = 0.7; } else if (cool > 0.35) push = { x: 0, z: 0 };
    else { const c = [...C].sort((a, b) => Math.hypot(a[0] - s.x, a[1] - s.z) - Math.hypot(b[0] - s.x, b[1] - s.z))[0], a = Math.atan2(f.z - c[1], f.x - c[0]), x = c[0] + Math.cos(a) * 1.5, z = c[1] + Math.sin(a) * 1.5, e = Math.hypot(x - s.x, z - s.z); if (e > 0.25) push = { x: (x - s.x) / e, z: (z - s.z) / e }; }
    p.slice(push, hits); }
}
export function crab(p, secs = 260) {
  const { H, g } = p, R = M.ROOMS.basin, end = p.log.t + secs; if (!p.go(R.x, R.z + 6, 1, { brave: true })) return; p.wait(0.3); let cool = 0, sw = 0, tails = 0; while (!H.h.won && p.log.t < end && g.out <= 0) {
    const s = g.s, f = H.boss(), hits = {}; let push = { x: 0, z: 0 }, aim; if (!f) { p.slice(); continue; } cool -= 1 / 120; sw -= 1 / 120; tails -= 1 / 120; const dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz) || 1, to = (x, z, n = 0.35) => { const e = Math.hypot(x - s.x, z - s.z); if (e > n) { push = { x: (x - s.x) / e, z: (z - s.z) / e }; return false; } return true; }, wave = (g.waves ?? []).some((w) => { const e = Math.hypot(s.x - w.x, s.z - w.z); return !w.hit && e - w.r < 1.6 && e - w.r > -0.4; }), away = { x: -dx / d, z: -dz / d };
    if (cool > 0.35) push = { x: 0, z: 0 }; else if (wave && cool <= 0) { push = { x: -away.x, z: -away.z }; hits.roll = true; cool = 0.65; }
    else if (f.st === 'dizzy') { if (d > 2.7) to(f.x, f.z); else { push = { x: dx / d * 0.2, z: dz / d * 0.2 }; if (sw <= 0) { hits.sword = true; sw = 0.26; } } }
    else if (f.st === 'toll' || (f.st === 'spin' && f.t > 0.3 && d > 3.4)) { if (sw <= 0) { hits.sling = true; aim = Math.atan2(dz, dx); sw = 0.4; } }
    else if (['charge', 'spin'].includes(f.st) && d < 4 && cool <= 0) { const w = f.st === 'spin' ? f.way : f.face; push = { x: -Math.sin(w), z: Math.cos(w) }; hits.roll = true; cool = 0.65; }
    else if (f.phase === 2) { const [q, l] = [[M.PLINTHS[0], M.SPRINGS[3]], [M.PLINTHS[1], M.SPRINGS[4]]].sort((a, b) => Math.hypot(a[0][0] - s.x, a[0][1] - s.z) - Math.hypot(b[0][0] - s.x, b[0][1] - s.z))[0]; if (to(q[0], q[1], 0.5)) { if (g.coat?.kind !== 'spark') { push = { x: (l[1] - s.x) * 0.05, z: (l[2] - s.z) * 0.05 }; if (tails <= 0) { hits.tail = true; tails = 0.45; } } else if (['aim', 'charge', 'rest2'].includes(f.st) && sw <= 0) { hits.sling = true; aim = Math.atan2(dz, dx); sw = 0.45; } } }
    else if (f.st === 'snip' && d < 4.4) push = away; else if (d < 4.6) push = away; else if (d > 7) to(f.x, f.z);
    p.slice(push, hits, false, aim); }
}
if (!process.env.QUIET) {
test('the Temple can be finished from start to end, and nobody needs luck', { timeout: 900000 }, () => { for (const [seed, gear] of [[91, ['sling', 'thorn']], [7, ['sling', 'thorn', 'springs']], [4242, ['sling', 'thorn', 'springs', 'whet']]]) { const p = visitor({ seed, gear }); finish(p); if (process.env.TELL) console.log(`${seed}: ${(p.log.t / 60).toFixed(1)} min, lost ${p.log.lost} halves, down ${p.log.downs}`, JSON.stringify(p.log.rooms), JSON.stringify(p.log.took), p.log.marks.join(' | ')); assert.ok(p.H.h.won && p.H.h.chests.has('hour') && p.me.gear.has('goggles')); assert.equal(J.hearts(p.me), 7); } });
}
