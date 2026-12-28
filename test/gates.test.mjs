// Nothing in the Temple or the Hourglass opens before it should, he can never get stuck, and it can all be left and come back to.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { restore, store } from '../sim/dungeon.js';
process.env.QUIET = '1'; const T = await import('./temple.test.mjs'), G = await import('./hourglass.test.mjs');

const shut = (p, ...rooms) => { for (const k of rooms) assert.ok(!p.route(p.M.ROOMS[k].x, p.M.ROOMS[k].z + 1, 2), `${k} should be shut`); }, open = (p, ...rooms) => { for (const k of rooms) assert.ok(p.route(p.M.ROOMS[k].x, p.M.ROOMS[k].z + 1, 3.4), `${k} should be open`); };
test('the Temple opens up in order', { timeout: 900000 }, () => { const p = T.visitor({ immortal: true }); p.wait(0.1); shut(p, 'lamp', 'garden', 'eel', 'falls', 'under', 'basin', 'library'); open(p, 'crab'); T.finish(p, 'the lamp room door'); shut(p, 'library', 'garden'); T.finish(p, 'the water out'); });
test('the Hourglass opens up in order', { timeout: 900000 }, () => { const p = G.visitor({ immortal: true }); p.wait(0.1); shut(p, 'sun', 'hands', 'oven', 'archive', 'court'); open(p, 'glass', 'minutes', 'lost'); });
for (const [name, D, stops] of [['Temple', T, ['the first key', 'two posts', 'the water out', 'the garden', 'Lady Voltaire', 'the falls', 'the bolt', 'the royal key', 'Old Barnacle', 'the new heart']], ['Hourglass', G, ['the first key', 'the glass over', 'the mirrors', 'the two Hands', 'the boots', 'the bolt', 'the long wait', 'the Late King', 'the new heart']]]) test(`he can leave the ${name} anywhere and carry on from there`, { timeout: 1800000 }, () => {
  for (const stop of stops) { const p = D.visitor({ immortal: true }); D.finish(p, stop); const q = D.visitor({ immortal: true, me: p.me, gear: [], from: restore(JSON.parse(JSON.stringify(store(p.H.h)))) }); D.finish(q); assert.ok(q.H.h.chests.has('hour'), stop); }
});
/** He can always get to something that changes it, or out */
test('whichever way the water or the sand is, he can always get back to the front door', { timeout: 900000 }, () => {
  for (const [D, switches] of [[T, (p) => p.H.R.valves.map((v) => [v.x, v.z, 1.8])], [G, (p) => [[...p.M.LEVER, 1.7]]]]) for (const gear of [['sling', 'thorn', 'goggles', 'boots'], ['sling', 'thorn', 'goggles', 'boots', 'springs']]) {
    const p = D.visitor({ immortal: true, gear }), { H, g, M } = p; for (const d of H.doors) if (!d.wet) { d.open = true; H.h.doors.add(d.id); } for (const k of Object.keys(M.GUARDS)) H.h.done.add(k); for (const k of ['posts', 'copper', 'choir', 'eye']) H.h.done.add(k); H.sync(); const home = [M.EXIT.x, M.EXIT.z - 1.5];
    // Wherever he walks to, he can walk back, as long as nothing changes. So it's enough to look at the places where it does change, and the places he can wake up
    for (const [k, [x, z]] of [...switches(p).map(([a, b]) => ['a wheel', [a, b + 1.5]]), ...Object.entries(M.RESTS)]) for (const turned of [false, true]) { const seen = new Set(); let t = turned, here = [x, z], ok = false; for (let i = 0; i < 6 && !ok; i++) { H.h.turned = t; if (H.R.state.water !== undefined) H.R.state.water = t ? 1 : 0; else H.R.state.sand = t ? 1 : 0; H.sync(); Object.assign(g.s, { x: here[0], z: here[1] }); if (H.gap(...here) < 0.45 && !H.fine?.(...here)) { ok = true; break; } H.fine = H.R.pads ? (a, b) => H.R.high() && H.R.pads.some((q) => Math.abs(a - q.x0) < q.r + 1.4 + Math.abs(q.ax) && Math.abs(b - q.z0) < q.r + 1.4 + Math.abs(q.az)) : null; if (p.route(...home, 1.5)) { ok = true; break; } const s = switches(p).find(([a, b, n]) => !seen.has(`${a},${b},${t}`) && p.route(a, b, n)); if (!s) break; seen.add(`${s[0]},${s[1]},${t}`); const way = p.route(...s).at(-1); here = way; t = !t; } assert.ok(ok, `stuck by ${k} at ${(x - M.OX).toFixed(1)},${(z - M.OZ).toFixed(1)}, turned ${turned}`); }
  }
});
