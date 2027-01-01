// A computer player goes up through the castle, from the front step to the egg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../sim/journey.js';
import * as M from '../world/cloudnest.js';
import { makeCloudnest } from '../sim/cloudnest.js';
import { ticks, walker } from './walker.mjs';

export const KIT = ['sling', 'thorn', 'goggles', 'boots', 'ember', 'kite', 'sunthorn'];
export const visitor = (o = {}) => walker(makeCloudnest, { gear: KIT, dungeons: ['hive', 'temple', 'hourglass', 'kettle', 'windworks'], petals: 8, ...o });
const soak = (p, kind, room) => { const { g, H } = p; for (let i = 0; i < 4 && !(g.coat?.kind === kind && g.coat.n > 3); i++) { const b = M.SPRINGS.filter((q) => q[0] === kind && M.roomAt(q[1], q[2]) === (room ?? H.room) && p.route(q[1], q[2], 1.45)).sort((a, c) => Math.hypot(a[1] - g.s.x, a[2] - g.s.z) - Math.hypot(c[1] - g.s.x, c[2] - g.s.z))[0]; if (!b || !p.go(b[1], b[2], 1.45, { brave: true })) return false; p.tail(b[1], b[2]); } return g.coat?.kind === kind; };
const fly = (p, x, z, near = 0.8, secs = 4) => { for (let i = 0; i < secs * 120 && p.g.out <= 0; i++) { const s = p.g.s, d = Math.hypot(x - s.x, z - s.z); if (d < near && (near > 1 || !s.up)) return true; p.slice(d < 0.1 ? { x: 0, z: 0 } : { x: (x - s.x) / d, z: (z - s.z) / d }); } return false; };
const cross = (p, x, z, near = 0.6) => { const { H, g } = p; for (let i = 0; i < 1800 && g.out <= 0; i++) { const s = g.s, d = Math.hypot(x - s.x, z - s.z); if (d < near) return true; const u = (x - s.x) / d, v = (z - s.z) / d, bad = (e) => e < d && H.R.lavaAt(s.x + u * e, s.z + v * e) && !H.R.pad(s.x + u * e, s.z + v * e); if (bad(0.35) || bad(0.6) || bad(0.85)) { if (g.coat?.kind !== 'water') return false; p.tail(x, z); } else p.slice({ x: u, z: v }); } return false; };
export function finish(p, stop) {
  const { H, g } = p, h = H.h, R = M.ROOMS, at = M.at, S = H.R, steady = (x, z, near = 0.6) => p.go(x, z, near, { brave: true });
  p.steps([
    ['the front step', () => h.done.has('gate'), () => p.go(...at('gate', 0, 0)) && p.fight()], ['the cutlery', () => h.done.has('hall'), () => p.go(...at('hall', 0, 4)) && p.fight()],
    ['the platters', () => H.door.gongs.open, () => { if (!steady(...at('hall', 0, -1.4), 0.6)) return; for (let n = 0; n < 8 && !h.done.has('gongs'); n++) for (const q of S.gongs) { if (q.left > 1.5) continue; ticks(p, () => Math.abs(Math.cos(q.turn + 1.3 / q.every)) > 0.7, 3); p.shoot(q.x, q.z); } p.wait(1.2); }],
    ['the taps', () => H.door.taps.open, () => { if (!steady(...at('bath', -8.2, 0), 0.8)) return; p.fight(30); if (!soak(p, 'spark', 'bath')) return; const w = [[-7, 4.9], [-3, 4.9], [-2.6, 1], [0, 0.6], [3.4, 0.2]]; for (const [x, z] of w) p.dash(...at('bath', x, z), 0.35, 4); for (const q of S.taps) for (let n = 0; n < 1 && g.coat; n++) p.shoot(q.x, q.z); p.wait(1.2); }],
    ['the long gallery', () => H.room === 'kitchen', () => { if (!steady(...at('clocks', -3, 12.4), 0.7)) return; const q = S.stills[0]; ticks(p, () => q.rest <= 0 && !(g.frozen > 0)); if (!p.go(q.x, q.z, 1.4, { brave: true })) return; p.sword(q.x, q.z); if (!(g.frozen > 0)) return; steady(...at('clocks', 0, -7.6), 0.8); p.fight(60); p.go(...at('kitchen', 10.4, -5.4), 0.8, { brave: true }); }, 'pass'],
    ['the stove', () => g.s.x < R.kitchen.x - 7.4, () => { if (g.s.x > R.kitchen.x + 7.5) { if (!soak(p, 'water', 'kitchen') || !steady(...at('kitchen', 8.6, 1))) return; if (!cross(p, ...at('kitchen', 1.4, 1))) return; } p.fight(20); if (!soak(p, 'water', 'kitchen') || !steady(...at('kitchen', -0.9, 1))) return; cross(p, ...at('kitchen', -8, 1)); }, 'pass'],
    ['the oven', () => H.door.oven.open, () => { if (g.s.x > R.kitchen.x - 7.4) { if (g.s.x > R.kitchen.x + 7.5) { soak(p, 'water', 'kitchen'); steady(...at('kitchen', 8.6, 1)); cross(p, ...at('kitchen', 1.4, 1)); } soak(p, 'water', 'kitchen'); steady(...at('kitchen', -0.9, 1)); cross(p, ...at('kitchen', -8, 1)); } const d = H.door.oven; if (steady(d.x + 1.5, d.z, 0.5)) p.sword(d.x, d.z); }],
    ['the back stairs', () => h.won || H.room === 'top' || g.s.z < R.drop.z - 12.6 && H.room === 'drop', () => { if (!steady(...at('drop', 4.6, 13.4), 0.6)) return; fly(p, ...at('drop', 4.6, 6.6)); fly(p, ...at('drop', 0, 3.3), 1.2, 2); fly(p, ...at('drop', -4.6, 0)); fly(p, ...at('drop', 0, -3.3), 1.2, 2); fly(p, ...at('drop', 4.6, -6.6)); fly(p, ...at('drop', 4.6, -13.6)); }, 'pass'],
    ['the Crow King', () => h.won, () => { if (H.room !== 'top' && !p.route(...at('top', -12, 6), 1)) { fly(p, ...at('drop', 4.6, 6.6)); fly(p, ...at('drop', 0, 3.3), 1.2, 2); fly(p, ...at('drop', -4.6, 0)); fly(p, ...at('drop', 0, -3.3), 1.2, 2); fly(p, ...at('drop', 4.6, -6.6)); fly(p, ...at('drop', 4.6, -13.6)); } king(p); }],
    ['the egg', () => h.done.has('egg'), () => { H.D?.unlock('nest', 'gate'); if (!H.door.nest.open) { H.door.nest.open = true; h.doors.add('nest'); H.sync(); } if (p.go(M.EGG[0], M.EGG[1], 1.8) && H.near()?.kind === 'egg') { p.press(); h.done.add('egg'); } }],
  ], stop);
}
export function king(p, secs = 420) {
  const { H, g } = p, L = M.ROOMS.top, end = p.log.t + secs; if (H.room !== 'top' || !H.boss()) { if (!p.go(...M.at('top', -9, 6), 1, { brave: true })) return; p.wait(0.3); } let cool = 0, sw = 0, path = null, plan = 0; while (!H.h.won && p.log.t < end && g.out <= 0) {
    const s = g.s, f = H.boss(), hits = {}; let push = { x: 0, z: 0 }; if (!f) { p.slice(); continue; } cool -= 1 / 120; sw -= 1 / 120; plan -= 1 / 120; const dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz) || 1, soft = ['stuck', 'dazed', 'caught', 'listen'].includes(f.st), safe = (v) => (M.inRoom('top', s.x + v.x * 4, s.z + v.z * 4) < -0.3 ? v : { x: -v.x, z: -v.z });
    const go = (x, z, near) => { if (Math.hypot(x - s.x, z - s.z) < near) return true; if (plan <= 0 || !path) { path = p.route(x, z, near); plan = 0.4; } while (path?.length > 1 && Math.hypot(path[0][0] - s.x, path[0][1] - s.z) < 0.45) path.shift(); if (path?.length) { const [a, b] = path[0], e = Math.hypot(a - s.x, b - s.z) || 1; push = { x: (a - s.x) / e, z: (b - s.z) / e }; } return false; };
    const shot = g.shots.find((q) => q.by !== 'fox' && Math.hypot(q.x - s.x, q.z - s.z) < 2.1);
    if (shot?.hour && sw <= 0) { push = { x: (shot.x - s.x) * 0.2, z: (shot.z - s.z) * 0.2 }; hits.sword = true; sw = 0.25; } else if (cool <= 0 && ((shot && !shot.hour && Math.hypot(shot.x - s.x, shot.z - s.z) < 1.4) || (f.st === 'dive' && d < 4.5) || (f.st === 'aim' && f.t > 0.6 && d < 3))) { push = safe({ x: -dz / d, z: dx / d }); hits.roll = true; cool = 0.55; } else if (cool > 0.25) push = { x: 0, z: 0 };
    else if (soft) { if (d > 1.8) go(f.x, f.z, 1.7); else { push = { x: dx / d * 0.2, z: dz / d * 0.2 }; if (sw <= 0) { hits.sword = true; sw = 0.25; } } }
    else if (f.phase === 3) { const need = ['fire', 'water', 'honey', 'spark'].filter((k) => !(f.tried ?? []).includes(k)); if (need.includes(g.coat?.kind)) { if (d < 9 && sw <= 0 && me(p)) { hits.sling = true; sw = 0.5; p.slice(push, hits, false, Math.atan2(dz, dx)); continue; } go(f.x, f.z, 2.4); } else { const b = M.SPRINGS.filter((q) => need.includes(q[0]) && M.roomAt(q[1], q[2]) === 'top').sort((a, c) => Math.hypot(a[1] - s.x, a[2] - s.z) - Math.hypot(c[1] - s.x, c[2] - s.z))[0]; if (b && go(b[1], b[2], 1.45) && sw <= 0) { hits.tail = true; sw = 0.45; push = { x: (b[1] - s.x) * 0.15, z: (b[2] - s.z) * 0.15 }; } } }
    else if (d < 4) push = safe({ x: -dx / d, z: -dz / d }); void L; p.slice(push, hits); }
}
const me = (p) => p.me.gear.has('sling');
if (!process.env.QUIET) {
test('the castle can be climbed from the front step to the egg', { timeout: 900000 }, () => { for (const [seed, gear] of [[91, KIT], [7, [...KIT, 'springs']], [4242, [...KIT, 'springs', 'whet', 'whet2', 'brush', 'heels']]]) { const p = visitor({ seed, gear }); finish(p); if (process.env.TELL) console.log(`${seed}: ${(p.log.t / 60).toFixed(1)} min, lost ${p.log.lost} halves of ${p.g.full}, down ${p.log.downs}`, JSON.stringify(p.log.rooms), p.log.marks.join(' | ')); assert.ok(p.H.h.won && p.H.h.done.has('egg')); assert.equal(J.hearts(p.me), 11); } });
}
