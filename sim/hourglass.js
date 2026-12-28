// The Hourglass's own tricks: sand that fills some holes and empties others when the great glass is turned, little glasses that stop
// time for everybody but him, blades, mirrors, and a floor like a frying pan. Everything else is in sim/dungeon.js.
import * as M from '../world/hourglass.js';
import { makeDungeon } from './dungeon.js';

export const RUN = 2.6;
const hidden = { boots: 'hands', royal: 'choir' }, ALL = 9, COURT = 3.7;
function rules(D) {
  const { h, me } = D, blades = M.BLADES.map(([x, z, ax, az, every, late], i) => ({ x0: x, z0: z, x, z, ax, az, every, late, i })), stills = M.STILLS.map((q, i) => ({ x: q[0], z: q[1], room: q.room, i, left: 0, rest: 0 })), state = { sand: h.turned ? 1 : 0, court: 0, clock: 0, tick: 0, open: 0.6 };
  const beams = M.BEAMS.map((b) => ({ ...b, mirrors: b.mirrors.map((m) => ({ ...m, turn: m.way, hitAt: -9 })), shutters: b.shutters.map((q) => ({ ...q, open: 0 })), lit: 0, path: [] })), inCourt = (p) => M.inRoom('court', p[0], p[1]) < 0;
  /** Is there sand in it? */ const full = (p) => { const boss = D.g?.foes.find((f) => f.k === 'pharaoh'), t = inCourt(p) ? (!boss || boss.st === 'beaten' || boss.phase < 2 || boss.phase === undefined || h.won ? null : D.g.tilt) : state.sand > 0.5 ? 1 : 0; return t === null || (p.sort === 'a' ? t === 0 : t === 1); };
  /** Follows the sun from the wall to wherever it ends up */
  function shine(b) {
    let [x, z] = b.from, [u, v] = b.go; b.path = [[x, z]]; const left = new Set(b.mirrors); let hit = false; for (let n = 0; n < 9; n++) { let best = 40, what = null; const look = (px, pz, q) => { const along = (px - x) * u + (pz - z) * v, off = Math.abs((px - x) * v) + Math.abs((pz - z) * u); if (along > 0.2 && off < 0.3 && along < best) { best = along; what = q; } }; for (const m of b.mirrors) look(m.x, m.z, m); for (const q of b.shutters) if (q.open < 0.55) look(q.x, q.z, 'shut'); look(...b.to, 'eye'); if (!what) { let k = 0; while (k < 34 && M.inRoom(b.room, x + u * (k + 0.2), z + v * (k + 0.2)) < 0) k += 0.2; best = k; } x += u * best; z += v * best; b.path.push([x, z]); if (!what || what === 'shut') break; if (what === 'eye') { hit = true; break; } if (!left.delete(what)) break; [u, v] = what.way ? [v, u] : [-v, -u]; } return hit;
  }
  const flip = (m) => { if (D.time - m.hitAt < 0.35) return; m.hitAt = D.time; m.way = 1 - m.way; D.news('mirror', m.x, m.z); }, stop = (q) => { if (q.left > 0 || q.rest > 0 || D.g.frozen > 0) return; q.left = q.room === 'court' ? COURT : M.STILL; D.g.frozen = q.left; D.news('stopped', q.x, q.z, q.i); };
  const lever = () => { if (state.moving) return; h.turned = !h.turned; state.moving = true; D.news('turned', M.GLASS.x, M.GLASS.z); };
  return {
    blades, stills, beams, state, full, lever, stop, surface: (x, z) => (M.pit(x, z) < 0 ? 'sand' : 'stone'), lava: (x, z) => !me.gear.has('boots') && M.HOT.some(([a, b, c, d]) => Math.abs(x - a) < c && Math.abs(z - b) < d),
    swing(reach, wide) { for (const q of stills) if (q.room === D.room && D.touch(q.x, q.z, reach + 0.45, wide)) stop(q); for (const b of beams) for (const m of b.mirrors) if (b.room === D.room && D.touch(m.x, m.z, reach + 0.45, wide)) flip(m); }, swish(c, reach) { this.swing(reach, 1.22); },
    shot(q) { for (const o of stills) if (Math.hypot(o.x - q.x, o.z - q.z) < 1.08) { stop(o); return true; } for (const b of beams) for (const m of b.mirrors) if (Math.hypot(m.x - q.x, m.z - q.z) < 1.12) { flip(m); return true; } return false; }, targets: () => [...stills.filter((q) => q.room === D.room && !(q.rest > 0) && !(q.left > 0)), ...beams.filter((b) => b.room === D.room).flatMap((b) => b.mirrors)],
    near() { if (D.room === 'glass' && D.by(...M.LEVER, 1.7)) return { kind: 'lever', x: M.LEVER[0], z: M.LEVER[1], words: 'Turn the glass' }; return null; }, act(n) { if (n.kind === 'lever') lever(); return n; }, enter(k) { if (k === 'court') { D.g.hands = []; D.g.tilt = 0; } }, again() { D.g.hands = []; D.g.frozen = 0; for (const q of stills) q.left = q.rest = 0; }, empty() { if (D.g.hands) D.g.hands.length = 0; },
    tick(dt) {
      const g = D.g, s = g.s, want = h.turned ? 1 : 0; if (state.sand !== want) { state.sand = Math.abs(want - state.sand) < dt / RUN ? want : state.sand + Math.sign(want - state.sand) * (dt / RUN); if (state.sand === want) state.moving = false; }
      if (g.frozen > 0) { const b = Math.ceil(g.frozen); if ((g.frozen -= dt) <= 0) { g.frozen = 0; const f = g.foes.find((q) => q.k === 'pharaoh'); if (f && f.st !== 'beaten') f.stopped = true; D.news('starts', s.x, s.z); } else if (Math.ceil(g.frozen) < b && g.frozen < 3) D.news('tock', s.x, s.z); } else { state.clock += dt; if (Math.floor(state.clock) > state.tick) { state.tick = Math.floor(state.clock); D.news('tick', s.x, s.z, state.tick % 2); } }
      for (const q of stills) { if (q.left > 0) { if ((q.left -= dt) <= 0) { q.left = 0; q.rest = q.room === 'court' ? ALL : M.REST; } } else if (q.rest > 0 && (q.rest -= dt) <= 0) { q.rest = 0; D.news('ready2', q.x, q.z, q.i); } }
      for (const q of blades) { const k = Math.sin(((state.clock + q.late) / q.every) * 6.2832); q.k = k; q.x = q.x0 + q.ax * k; q.z = q.z0 + q.az * k; if (!(g.frozen > 0) && Math.hypot(s.x - q.x, s.z - q.z) < 0.85) { if (D.hurt(1, q.x - (q.ax ? Math.sign(Math.cos(((state.clock + q.late) / q.every) * 6.2832)) : 0), q.z - (q.az ? Math.sign(Math.cos(((state.clock + q.late) / q.every) * 6.2832)) : 0))) D.news('sliced', s.x, s.z); } }
      for (const b of beams) { for (const q of b.shutters) { const p = ((state.clock / q.every + q.late) % 1 + 1) % 1; q.open = Math.min(1, Math.max(0, (0.5 + 0.5 * Math.sin(p * 6.2832)) * 1.35)); } for (const m of b.mirrors) m.turn += (m.way - m.turn) * Math.min(1, dt * 12); const hit = shine(b); if (h.done.has(b.id)) { b.lit = b.needs; continue; } b.hit = hit; if (hit && D.room === b.room) { b.lit += dt; if (b.lit >= b.needs) { D.done(b.id); const [x, z] = b.to; D.news('sunlit', x, z, b.id); } } else b.lit = Math.max(0, b.lit - dt * 2); }
      if (h.done.has('eye') && !D.door.eye.open && (state.open -= dt) <= 0) D.unlock('eye', 'eye');
    },
  };
}
export const makeHourglass = (me, feel, move, base, h) => makeDungeon({ id: 'hourglass', M, hidden, rules }, me, feel, move, base, h);
