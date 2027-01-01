// The Sunken Temple's own tricks: water that's let in and out, static that jumps between copper posts, spray you can't see through and
// falls that stop for breath. Everything else is in sim/dungeon.js.
import * as M from '../world/temple.js';
import { makeDungeon } from './dungeon.js';

/** How long the water takes, and how far down it goes */
export const FLOW = 2.4, DOWN = 1.25;
const hidden = { key1: 'crab', goggles: 'eel', royal: 'choir' };
function rules(D) {
  const { h, me } = D, posts = M.POSTS.map((p, i) => ({ ...p, i, lit: 0 })), valves = M.VALVES.map((v, i) => ({ ...v, i, at: 0, spin: 0 })), pads = M.PADS.map(([x, z, r, ax, az, every, late], i) => ({ x, z, x0: x, z0: z, r, ax, az, every, late, i, on: false })), falls = M.FALLS.map(([x, z, a, b, late]) => ({ x, z, a, b, late, on: false })), sunk = D.doors.filter((d) => d.door === 'sunk'), spray = D.door.spray, state = { water: h.turned ? 1 : 0, flood: 0, open: 0.7 };
  // 0 is high and 1 is low. state.water is where it's got to
  const high = () => state.water < 0.3, blocks = sunk.flatMap((d) => [[d.x - (d.up ? 0 : (d.to - d.from) / 2 - 0.6), d.z - (d.up ? (d.to - d.from) / 2 - 0.6 : 0), ...(d.up ? [M.HALF + 0.2, 0.3] : [0.3, M.HALF + 0.2]), 0], [d.x + (d.up ? 0 : (d.to - d.from) / 2 - 0.6), d.z + (d.up ? (d.to - d.from) / 2 - 0.6 : 0), ...(d.up ? [M.HALF + 0.2, 0.3] : [0.3, M.HALF + 0.2]), 0]]);
  for (const d of [...sunk, spray]) { d.open = true; d.wet = true; } /* these two are never really doors */ const mist = [spray.x, spray.z, (spray.to - spray.from) / 2 - 0.4, M.HALF + 0.2, 0]; let shutWas = null;
  const pad = (x, z) => (high() ? pads.find((q) => Math.hypot(q.x - x, q.z - z) < q.r) : null), plinth = (x, z) => M.PLINTHS.some(([a, b, r]) => Math.hypot(a - x, b - z) < r);
  const spark = (p) => { const was = p.lit > 0; p.lit = M.HELD[p.of]; if (!was) D.news('sparked', p.x, p.z, p.i); if (h.done.has(p.of)) return; const all = posts.filter((q) => q.of === p.of); if (all.every((q) => q.lit > 0)) { D.done(p.of); D.news('circuit', p.x, p.z, p.of, all.map((q) => [q.x, q.z])); } };
  const turn = (v) => { if (v.needs && !h.done.has(v.needs)) { D.news('stuckAt', v.x, v.z, 'caged'); return false; } if (state.moving) return false; v.spin = FLOW; h.turned = !h.turned; state.moving = true; D.news(h.turned ? 'drain' : 'fill2', v.x, v.z); return true; };
  return {
    posts, valves, pads, falls, state, spray, high, turn, solids: () => [...(state.water < 0.85 ? blocks : []), ...(me.gear.has('goggles') ? [] : [mist])], pad,
    rise: (x, z) => M.dip(x, z) + (D.room === 'basin' && plinth(x, z) ? M.STEP : 0), wet: (x, z) => (state.flood > 0.5 && M.inRoom('basin', x, z) < 0 && !plinth(x, z) ? 0.3 : -1), surface: (x, z) => (M.dip(x, z) < -0.4 || (state.flood > 0.5 && M.inRoom('basin', x, z) < 0 && !plinth(x, z)) ? 'water' : pad(x, z) ? 'grass' : 'stone'), unsure: (x, z) => M.dip(x, z) < -0.2,
    swish(c, reach) { if (c !== 'spark') return; for (const p of posts) if (D.touch(p.x, p.z, reach + 0.5, 1.4)) spark(p); }, swing(reach, wide) { for (const v of valves) if (!v.spin && D.room === v.room && D.touch(v.x, v.z, reach + 0.6, Math.min(wide, 0.9)) && D.time - (v.hitAt ?? -9) > 0.6) { v.hitAt = D.time; turn(v); } },
    shot(q) { for (const p of posts) if (Math.hypot(p.x - q.x, p.z - q.z) < 0.92) { if (q.coat === 'spark') spark(p); else D.news('stuckAt', q.x, q.z, 'copper'); return true; } return false; }, targets: () => posts.filter((p) => p.room === D.room && !(p.lit > 0)),
    near() { for (const v of valves) if (D.room === v.room && !(v.needs && !h.done.has(v.needs)) && D.by(v.x, v.z, 1.8)) return { kind: 'valve', id: v.i, x: v.x, z: v.z, words: 'Turn the wheel' }; return null; }, act(n) { if (n.kind === 'valve') turn(valves[n.id]); return n; },
    beaten() {}, enter(k) { if (k === 'eel') D.g.waves = []; if (k === 'eel') D.g.lair2 = { x: M.ROOMS.eel.x, z: M.ROOMS.eel.z, columns: M.COLUMNS, edge: (x, z) => M.inRoom('eel', x, z) }; if (k === 'basin') { D.g.waves = []; D.g.flood = false; } }, again() { D.g.flood = false; D.g.waves = []; state.flood = 0; for (const p of posts) if (!h.done.has(p.of)) p.lit = 0; }, empty() { D.g.flood = false; if (D.g.waves) D.g.waves.length = 0; },
    tick(dt) {
      const g = D.g, s = g.s, want = h.turned ? 1 : 0; if (state.water !== want) { state.water = Math.abs(want - state.water) < dt / FLOW ? want : state.water + Math.sign(want - state.water) * (dt / FLOW); if (state.water === want) state.moving = false; } const shut = state.water < 0.85; if (shut !== shutWas) { shutWas = shut; D.sync(); }
      state.flood += ((g.flood ? 1 : 0) - state.flood) * Math.min(1, dt * 1.6); for (const v of valves) v.spin = Math.max(0, v.spin - dt); if (h.done.has('copper') && !D.door.copper.open && (state.open -= dt) <= 0) D.unlock('copper', 'copper');
      for (const p of posts) { if (h.done.has(p.of)) p.lit = 1; else if (p.lit > 0 && (p.lit -= dt) <= 0) { p.lit = 0; D.news('fizzled', p.x, p.z, p.i); } }
      // The water's come up while he's down in it: it carries him out to the nearer end
      if (shut) for (const b of sunk) { const v = b.up ? s.z : s.x, mid = b.up ? b.z : b.x, half = (b.to - b.from) / 2; if (M.inBox(b.box, s.x, s.z) < 0 && Math.abs(v - mid) < half - 0.4) { const to = mid + Math.sign(v - mid || 1) * (half + 0.5); if (b.up) s.z = to; else s.x = to; s.y = 0; D.news('splashed', s.x, s.z); } }
      if (shut && s.pace < 1.5 && Math.hypot(s.vx, s.vz) > 3 && blocks.some((b) => Math.abs(s.x - b[0]) < b[2] + 0.45 && Math.abs(s.z - b[1]) < b[3] + 0.45) && !(state.told > D.time)) { state.told = D.time + 6; D.news('toodeep', s.x, s.z); }
      // Lilies drift, and take him along
      for (const q of pads) { const k = Math.sin(((D.time + q.late) / q.every) * 6.2832), x = q.x0 + q.ax * k, z = q.z0 + q.az * k; const on = !s.up && !s.rolling && high() && Math.hypot(q.x - s.x, q.z - s.z) < q.r; if (on) { s.x += x - q.x; s.z += z - q.z; if (!q.on) D.news('bobbed', q.x, q.z); } q.on = on; q.x = x; q.z = z; }
      falls.forEach((q) => { const p = (D.time + q.late) % (M.POUR + M.STOP), on = p < M.POUR; if (on && !q.on && D.room === 'falls') D.news('pours', q.x, q.z); q.on = on; if (on && Math.abs(s.x - q.x) < q.a && Math.abs(s.z - q.z) < q.b && (g.coat?.kind === 'spark' || g.coat?.kind === 'fire')) { const was = g.coat.kind; g.coat = null; if (was === 'spark' && !g.safe) { D.lose('oops'); D.news('zapped', s.x, s.z); } D.news('soaked', s.x, s.z); } });
      if (!me.gear.has('goggles') && Math.abs(s.x - mist[0]) < mist[2] + 0.75 && Math.abs(s.z - mist[1]) < M.HALF && !g.safe) { const a = Math.sign(s.x - mist[0]) || -1; g.kx = a * 7; D.news('blinded', s.x, s.z); g.safe = Math.max(g.safe, 0.3); }
    },
  };
}
export const makeTemple = (me, feel, move, base, h) => makeDungeon({ id: 'temple', M, hidden, rules }, me, feel, move, base, h);
