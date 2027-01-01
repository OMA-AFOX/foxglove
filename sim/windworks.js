// The Windworks' own tricks: wind that shifts him unless there's honey on his tail, moving floors, things that want a spark, warm air
// to glide on, and a roof that blows whichever way he likes. Everything else is in sim/dungeon.js.
import * as M from '../world/windworks.js';
import { makeDungeon } from './dungeon.js';

export const HOLD = 0.06, ROOF = 4.4;
const hidden = { kite: 'box' };
function rules(D) {
  const { h } = D, state = { rev: 0, vent: 0, open: 0.8, belt: 1, blowing: [0, 0], clock: 0 }, fans = M.FANS.map(([x, z], i) => ({ x, z, i, on: 0, rest: 0 })), boss = () => D.g?.foes.find((f) => f.k === 'cockerel');
  const full = (p) => h.won || (p.sort === 'c' && !boss()?.gone), coils = Object.entries(M.COILS).map(([k, [x, z]]) => ({ k, x, z, room: M.roomAt(x, z) })), vents = M.VENTS.map(([x, z, r, always]) => ({ x, z, r, always, k: 0 })), pad = (x, z) => M.COGS.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < r * r) || (x - M.PERCH[0]) ** 2 + (z - M.PERCH[1]) ** 2 < M.PERCH[2] ** 2, blowing = () => fans.find((f) => f.on > 0);
  const spark = (q) => { if (q.k === 'dynamo') { if (!h.done.has('dynamo')) { D.done('dynamo'); D.news('sparked', q.x, q.z); D.news('whirr', M.DYNAMO[0], M.DYNAMO[1]); } } else if (q.k === 'motor') { state.rev = M.REVERSED; D.news('sparked', q.x, q.z); D.news('whirr', q.x, q.z); } else { state.vent = M.VENTED; D.news('sparked', q.x, q.z); D.news('updraught', M.VENTS[0][0], M.VENTS[0][1]); } };
  const blow = (f) => { if (f.on > 0 || f.rest > 0) return; for (const o of fans) if (o.on > 0) { o.on = 0; o.rest = M.RESTING; } f.on = f.full = M.BLOWS + (boss()?.gone ? 2.5 : 0); D.news('sparked', f.x, f.z); D.news('blows', f.x, f.z, f.i); };
  return {
    state, fans, coils, vents, full, pad, blowing,  surface: (x, z) => (D.room === 'roof' || D.room === 'shaft' ? 'stone' : 'wood'), air: () => (D.room === 'roof' ? blowing() : null),
    swing() {}, swish(c, reach) { if (c !== 'spark') return; for (const q of coils) if (q.room === D.room && D.touch(q.x, q.z, reach + 0.3, 1.22)) spark(q); for (const f of fans) if (D.room === 'roof' && D.touch(f.x, f.z, reach + 0.9, 1.22)) blow(f); },
    shot(q) { for (const o of coils) if (Math.hypot(o.x - q.x, o.z - q.z) < 0.9) { if (q.coat === 'spark') spark(o); else if (q.acorn) D.news('tink', o.x, o.z); return true; } for (const f of fans) if (Math.hypot(f.x - q.x, f.z - q.z) < 1.5) { if (q.coat === 'spark') blow(f); return true; } return false; },
    targets: () => [...coils.filter((q) => q.room === D.room && !(q.k === 'dynamo' && h.done.has('dynamo'))), ...(D.room === 'roof' && D.g.coat?.kind === 'spark' ? fans.filter((f) => !(f.on > 0) && !(f.rest > 0)) : [])],
    /* once the royal door's open he wakes up next to it */ enter(k) { if ((k === 'shaft' || k === 'roof') && D.door.royal.open) h.rest = 'door'; }, again() { state.rev = state.vent = 0; for (const f of fans) f.on = f.rest = 0; D.g.eggs = []; }, empty() { for (const f of fans) f.on = f.rest = 0; if (D.g) D.g.eggs = []; },
    tick(dt) {
      const g = D.g, s = g.s; g.wind = blowing; const held = g.coat?.kind === 'honey' ? HOLD : 1; state.clock += dt; const was = state.rev; if ((state.rev = Math.max(0, state.rev - dt)) === 0 && was > 0) D.news('runsdown', ...M.COILS.motor); state.belt += ((state.rev > 0 ? -1 : 1) - state.belt) * Math.min(1, dt * 5);
      if (state.vent > 0 && (state.vent -= dt) <= 0) D.news('runsdown', ...M.COILS.vent); if (h.done.has('dynamo') && !D.door.dynamo.open && (state.open -= dt) <= 0) D.unlock('dynamo', 'copper');
      const move = (x, z) => { s.x += x * dt; s.z += z * dt; D.place.bump(s); }; if (!s.up && D.room === 'belts') for (const [x, z, a, b, way, fast] of M.BELTS) if (Math.abs(s.x - x) < a && Math.abs(s.z - z) < b) { move(0, way * fast * state.belt); break; }
      let u = 0, v = 0; for (const [x, z, a, b, wx, wz, k] of M.WINDS) if (k === D.room && Math.abs(s.x - x) < a && Math.abs(s.z - z) < b) { u = wx; v = wz; } const f = D.room === 'roof' && blowing(); if (f) { const e = Math.hypot(M.PERCH[0] - f.x, M.PERCH[1] - f.z), hard = ROOF * [1, 1.25, 0.8][(boss()?.phase ?? 1) - 1] * (s.up ? 0.5 : 1) * Math.min(1, (f.full - f.on) * 2); u = ((M.PERCH[0] - f.x) / e) * hard; v = ((M.PERCH[1] - f.z) / e) * hard; } state.blowing = [u, v]; if ((u || v) && !(g.out > 0)) move(u * held, v * held);
      for (const q of fans) { if (q.on > 0) { if ((q.on -= dt) <= 0) { q.on = 0; q.rest = M.RESTING; D.news('dies', q.x, q.z); } } else if (q.rest > 0 && (q.rest -= dt) <= 0) { q.rest = 0; D.news('ready2', q.x, q.z); } }
      vents.forEach((q) => { const on = q.always || state.vent > 0 || h.chests.has('royal'); q.on = on; q.k += ((on ? 1 : 0) - q.k) * Math.min(1, dt * 3); if (on && s.up && s.air > 0 && Math.hypot(s.x - q.x, s.z - q.z) < q.r) { if (s.air > 0.2) D.news('lifted', s.x, s.z); s.air = 0.001; s.vy = 0; s.y = Math.min(0.5, s.y + dt * 3); } }); if (D.room === 'roof' && boss()?.gone && !h.won && s.up && s.air > 0 && Math.hypot(s.x - M.PERCH[0], s.z - M.PERCH[1]) < 6.2 && s.air < 0.9) s.air = Math.max(0.001, s.air - dt * 0.45);
      for (const e of g.eggs ?? []) { e.t += dt; const [a, b] = state.blowing; e.vx += (a * 1.2 - e.vx) * Math.min(1, dt * 2); e.vz += (b * 1.2 - e.vz) * Math.min(1, dt * 2); e.x += e.vx * dt; e.z += e.vz * dt; if (e.t > 0.5 && boss()?.gone && M.pit(e.x, e.z) < -0.3 && !pad(e.x, e.z)) { e.done = true; continue; } if (M.inRoom('roof', e.x, e.z) > -0.5 || e.t > 2.6) { e.done = true; D.news('bang', e.x, e.z); if (D.by(e.x, e.z, 2.1)) D.hurt(2, e.x, e.z); } } if (g.eggs?.length) g.eggs = g.eggs.filter((e) => !e.done);
    },
  };
}
export const makeWindworks = (me, feel, move, base, h) => makeDungeon({ id: 'windworks', M, hidden, rules }, me, feel, move, base, h);
