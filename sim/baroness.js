// The Wasp Baroness. She hangs in the air out of reach, then dives along a line you can see. Honey on the floor holds her,
// smoke makes her cough, and her own wax hurts her. Kept apart from the ordinary enemies because nothing about her is ordinary.
import { cell } from './cells.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const LADY = { hang: 1.35, aim: 0.95, lock: 0.6, fast: 16, skid: 0.95, stuck: 3.6, cough: 3.6, daze: 3.2, throws: 3, gap: 0.62, slab: 8.2 };
export const PHASES = [80, 40];
/** lair: { x, z, wide, deep, edge(x, z): how far inside, smoke(x, z): is there smoke here? } is on g */
export function baroness(g, f, dt, feel, { hurt, chance, bring }) {
  const s = g.s, L = g.lair, S = LADY, d = Math.hypot(s.x - f.x, s.z - f.z), to = Math.atan2(s.z - f.z, s.x - f.x), face = (a, r) => { const q = wrap(a - f.face), m = r * dt; f.face = wrap(f.face + Math.max(-m, Math.min(m, q))); }, go = (st) => { f.st = st; f.t = 0; }, tell = (...n) => g.news.push(n), down = (st) => { go(st); f.high = false; tell(st === 'cough' ? 'cough' : 'glued', f.x, f.y, f.z, f.id); };
  const ox = f.x, oz = f.z; f.y = 0; f.phase ??= 1; f.turn0 ??= 0; const want = f.hp <= PHASES[1] ? 3 : f.hp <= PHASES[0] ? 2 : 1;
  if (f.slabbed) { f.slabbed = false; go('daze'); f.high = false; }
  if (want > f.phase && f.st !== 'dive') { // she shakes herself free, so no one chance can finish her
    f.phase = want; f.high = true; go('call'); f.called = false; tell('phase', f.x, f.y, f.z, want); }
  if (g.out > 0) { f.high = true; if (f.st !== 'hang') go('hang'); }
  switch (f.st) {
    case 'arrive': case 'come': case 'see': case 'idle': case 'hurt': case 'rest': go('hang'); f.high = true; break;
    case 'hang': { // round the room, always facing him
      f.high = true; face(to, 7); const a = Math.atan2(f.z - L.z, f.x - L.x) + dt * 0.75 * f.side, x = L.x + Math.cos(a) * L.wide * 0.37, z = L.z + 1.4 + Math.sin(a) * L.deep * 0.25, e = 1 - Math.exp(-dt * 2.6); f.x += (x - f.x) * e; f.z += (z - f.z) * e;
      if (f.phase === 2 && !g.foes.some((q) => q.k === 'hornet' && q.st !== 'dead') && g.time - (f.callAt ?? 0) > 15) { go('call'); f.called = false; break; }
      if (f.t > S.hang * (f.phase === 3 ? 0.8 : 1) && !(g.out > 0)) { f.turn0++; if (f.phase === 3 && f.turn0 % 2) { go('throw'); f.thrown = 0; } else { go('aim'); f.way = to; tell('warn', f.x, f.y, f.z, f.k, f.id); } } break; }
    case 'aim': f.high = true; if (f.t < S.lock) { f.way = to; } face(f.way, 12); if (f.t > S.aim * feel.warn) { go('dive'); f.high = false; f.landed = false; f.gone = 0; tell('lunge', f.x, f.y, f.z, f.k); } break;
    case 'dive': {
      const v = S.fast; f.x += Math.cos(f.way) * v * dt; f.z += Math.sin(f.way) * v * dt; f.gone += v * dt; f.face = f.way; if (!f.landed && d < 1.15) f.landed = hurt(g, 2, f.x, f.z, feel);
      const k = cell(g, f.x, f.z); if (f.gone > 1.5 && k >= 0 && g.honey[k] > 0) { f.held = 'honey'; down('stuck'); break; } if (L.smoke(f.x, f.z)) { down('cough'); break; } if (L.edge(f.x, f.z) > -1.5 && f.gone > 2 || f.gone > 26) go('skid'); break; }
    case 'skid': f.high = false; f.x += Math.cos(f.way) * 3 * dt * Math.max(0, 1 - f.t * 2); if (f.t > S.skid) go('hang'); break;
    case 'stuck': if (f.t > S.stuck) go('hang'); break; case 'cough': if (f.t > S.cough) go('hang'); break; case 'daze': case 'stun': if (f.t > S.daze) go('hang'); break;
    case 'call': f.high = true; face(to, 5); if (f.t > 0.7 && !f.called) { f.called = true; f.callAt = g.time; for (const k of g.live) if (g.honey[k] > 0) g.honey[k] = 0.3; tell('gust', f.x, f.y, f.z); if (f.phase === 2) for (let i = 0; i < 3; i++) { const q = bring(g, 'hornet', f.x + Math.cos(i * 2.1) * 1.6, f.z + Math.sin(i * 2.1) * 1.6, { times: 0.75 }); q.room = f.room; } } if (f.t > 1.5) go('hang'); break;
    case 'throw': f.high = true; face(to, 9); if (f.t > 0.55 + f.thrown * S.gap && f.thrown < S.throws) { f.thrown++; const a = to + (chance(g) - 0.5) * 0.12; g.shots.push({ x: f.x + Math.cos(a) * 0.9, z: f.z + Math.sin(a) * 0.9, y: 1.5, vx: Math.cos(a) * S.slab, vz: Math.sin(a) * S.slab, t: 0, by: f.id, slab: true, id: g.id++ }); tell('toss', f.x, 1.4, f.z); } if (f.t > 0.9 + S.throws * S.gap) go('hang'); break;
    default: go('hang');
  }
  // In the second part she keeps the floor dry with her wings
  if (f.phase === 2) for (const k of g.live) if (g.honey[k] > 0.3) g.honey[k] -= dt * 7;
  g.place.bump(f); f.pace = Math.hypot(f.x - ox, f.z - oz) / dt; f.ran += f.pace * dt;
}
