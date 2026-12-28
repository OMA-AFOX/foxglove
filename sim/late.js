// The Late King, who is late in both senses. Nothing you do to him happens, because he turns the clock back a second and steps out of
// the way. Unless the clock's stopped.
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const LATE = { drift: 1.5, first: 1.1, long: 11.5, lap: 5.2, laps: 1.25, throws: 5, blink: 0.45 }, THIRDS = [2 / 3, 1 / 3];
/** g.hands are the clock's hands, sweeping round the middle of the room: { a, v, r, left }. g.tilt is which half of the floor has its sand, or null for both */
export function pharaoh(g, f, dt, feel, { hurt, chance }) {
  const s = g.s, L = g.lair, S = LATE, d = Math.hypot(s.x - f.x, s.z - f.z), to = Math.atan2(s.z - f.z, s.x - f.x), ox = f.x, oz = f.z, go = (st) => { f.st = st; f.t = 0; }, tell = (...n) => g.news.push(n), KNOWN = ['float', 'gone', 'wind', 'sweep', 'throw', 'phase', 'aim', 'dash', 'rest2']; f.wide = 0.6; f.over = true; f.phase ??= 1; f.n ??= 0; f.coated = null; const hit = f.knocked; f.knocked = false; const face = (r) => { const q = wrap(to - f.face), m = r * dt; f.face = wrap(f.face + Math.max(-m, Math.min(m, q))); };
  const blink = () => { const a = Math.atan2(f.z - s.z, f.x - s.x) + (chance(g) - 0.5) * 1.6, r = 6; let x = L.x + Math.cos(a) * r, z = L.z + Math.sin(a) * r * 0.75; if (Math.hypot(x - s.x, z - s.z) < 3.5) { x = 2 * L.x - x; z = 2 * L.z - z; } tell('rewind', f.x, f.y, f.z, x, z); f.x = x; f.z = z; go('gone'); };
  if (!KNOWN.includes(f.st)) go('float'); f.hard = true; if (f.stopped) { f.stopped = false; blink(); }
  const want = f.hp <= f.most * THIRDS[1] ? 3 : f.hp <= f.most * THIRDS[0] ? 2 : 1; if (want > f.phase) { f.phase = want; go('phase'); g.hands.length = 0; g.tilt = 0; f.tip = g.time + 9; tell('phase', f.x, f.y, f.z, want, f.k); }
  if (hit && f.st !== 'gone') blink(); if (g.out > 0) { g.hands.length = 0; if (f.st !== 'float') go('float'); }
  switch (f.st) {
    case 'float': { face(7); const a = Math.atan2(f.z - L.z, f.x - L.x) + 0.5 * f.side, e = 1 - Math.exp(-dt * 1.7), x = L.x + Math.cos(a) * 6.4, z = L.z - 0.5 + Math.sin(a) * 4.8; f.x += (x - f.x) * e; f.z += (z - f.z) * e; if (f.t > S.drift && !(g.out > 0)) { f.n++; const k = f.n % 3; if (k === 1 && !g.hands.length) { go('wind'); tell('winding', L.x, 0, L.z); } else if (f.phase === 3 && k === 0) { go('aim'); tell('warn', f.x, f.y, f.z, f.k, f.id); } else { go('throw'); f.thrown = 0; tell('warn', f.x, f.y, f.z, f.k, f.id); } } break; }
    case 'gone': if (f.t > S.blink) go('float'); break; case 'phase': if (f.t > 2.2) go('float'); break;
    case 'wind': face(5); if (f.t > S.first * feel.warn) { const n = f.phase > 1 ? 2 : 1, a = to + Math.PI / 2; for (let i = 0; i < n; i++) g.hands.push({ a: Math.atan2(s.z - L.z, s.x - L.x) + Math.PI * (i ? 1.02 : 0.98), v: (6.283 / S.lap) * (f.phase === 3 ? 1.12 : 1) * (i ? -0.72 : 1), r: i ? 8 : S.long, left: S.lap * S.laps, t: 0 }); void a; tell('struck', L.x, 0, L.z); go('float'); } break;
    case 'throw': face(9); if (f.t > 0.7 + f.thrown * 0.24 && f.thrown < S.throws) { const a = to + (f.thrown - 2) * 0.24; f.thrown++; g.shots.push({ x: f.x + Math.cos(a) * 0.8, z: f.z + Math.sin(a) * 0.8, y: 1, vx: Math.cos(a) * 8.5, vz: Math.sin(a) * 8.5, t: 0, by: f.id, sand: true, id: g.id++ }); tell('toss', f.x, 1, f.z); } if (f.t > 2.2) go('float'); break;
    case 'aim': face(f.t < 0.55 ? 12 : 0); if (f.t > 0.85) { go('dash'); f.landed = false; tell('lunge', f.x, f.y, f.z, f.k); } break;
    case 'dash': f.x += Math.cos(f.face) * 14 * dt; f.z += Math.sin(f.face) * 14 * dt; if (!f.landed && d < 1.15) f.landed = hurt(g, 2, f.x, f.z, feel); if (f.t > 0.85 || L.edge(f.x, f.z) > -1.3) go('rest2'); break; case 'rest2': if (f.t > 0.7) go('float'); break;
  }
  if (f.phase > 1 && g.time > f.tip) { f.tip = g.time + 9; g.tipping = 1.6; tell('tipping', L.x, 0, L.z); } if (g.tipping > 0 && (g.tipping -= dt) <= 0) { g.tilt = 1 - g.tilt; tell('tipped', L.x, 0, L.z); }
  for (const h of g.hands) { h.t += dt; h.left -= dt; h.a = wrap(h.a + h.v * dt); const e = Math.hypot(s.x - L.x, s.z - L.z), off = wrap(Math.atan2(s.z - L.z, s.x - L.x) - h.a); if (e > 1 && e < h.r && Math.abs(off) * e < 0.5) hurt(g, 1, s.x - Math.cos(h.a + Math.sign(h.v) * 1.57), s.z - Math.sin(h.a + Math.sign(h.v) * 1.57), feel); } if (g.hands.length) g.hands = g.hands.filter((h) => h.left > 0);
  if (f.st !== 'gone') { const q = f.room; f.room = 'court'; g.place.bump(f); f.room = q ?? 'court'; } f.y = 0; f.pace = Math.hypot(f.x - ox, f.z - oz) / dt; f.ran += f.pace * dt;
}
