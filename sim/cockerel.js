// The Windworks' musicians, and what's on the roof. The Understudy does whatever the Maestro's just done, a moment later. The Cockerel
// has a key in his back, and like any weathercock he has to turn and face the wind.
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), face = (f, to, rate, dt) => { const q = wrap(to - f.face), m = rate * dt; f.face = wrap(f.face + Math.max(-m, Math.min(m, q))); };
export const BAND = { late: 0.95, rest: 1.25, swoop: 13 };
/** g.tune is the last thing that was conducted: { what, at, done } */
export function raven(g, f, dt, feel, { hurt, chance }) {
  const s = g.s, S = BAND, L = f.home2 ??= [f.x, f.z + 3], d = Math.hypot(s.x - f.x, s.z - f.z), to = Math.atan2(s.z - f.z, s.x - f.x), ox = f.x, oz = f.z, go = (st) => { f.st = st; f.t = 0; }, tell = (...n) => g.news.push(n), other = g.foes.find((q) => q !== f && ['maestro', 'understudy'].includes(q.k) && q.st !== 'dead'), leads = f.k === 'maestro' || !other, pace = other ? 1 : 1.35; f.coated = null; f.knocked = false; f.hard = false; f.n ??= 0;
  if (!['float', 'raise', 'notes', 'chord', 'aim', 'swoop', 'low'].includes(f.st)) { go('float'); f.t = f.k === 'maestro' ? 0 : -0.6; } if (g.out > 0) { if (f.st !== 'float') go('float'); return; }
  const begin = (what) => { f.what = what; go('raise'); tell('baton', f.x, f.y + 1.6, f.z, what, f.id); };
  switch (f.st) {
    case 'float': { face(f, to, 8, dt); const a = Math.atan2(f.z - s.z, f.x - s.x) + 0.55 * f.side, x = s.x + Math.cos(a) * 5, z = s.z + Math.sin(a) * 5, e = 1 - Math.exp(-dt * 1.5); f.x += (x - f.x) * e; f.z += (z - f.z) * e; if (leads) { if (f.t > 1.1 / pace) { f.n++; const what = ['notes', 'swoop', 'chord'][(f.n + (f.n > 3 ? Math.floor(chance(g) * 2) : 0)) % 3]; g.tune = { what, at: g.time, for: 'understudy', heard: false }; begin(what); } } else if (g.tune && !g.tune.heard && g.time - g.tune.at > S.late) { g.tune.heard = true; begin(g.tune.what); } break; }
    case 'raise': face(f, to, 9, dt); if (f.t > 0.62 * feel.warn) { if (f.what === 'swoop') go('aim'); else { go(f.what); f.sent = 0; } } break;
    case 'notes': face(f, to, 5, dt); while (f.sent < 4 && f.t > f.sent * 0.17) { const a = f.face + (f.sent - 1.5) * 0.2; f.sent++; g.shots.push({ x: f.x + Math.cos(a) * 0.7, z: f.z + Math.sin(a) * 0.7, y: 1, vx: Math.cos(a) * 9, vz: Math.sin(a) * 9, t: 0, by: f.id, note: true, id: g.id++ }); tell('sings', f.x, 1, f.z, f.sent); } if (f.t > 0.9) go('low'); break;
    case 'chord': if (!f.sent) { f.sent = 1; for (let i = 0; i < 10; i++) { const a = f.face + i * 0.6283 + 0.314; g.shots.push({ x: f.x + Math.cos(a) * 0.7, z: f.z + Math.sin(a) * 0.7, y: 1, vx: Math.cos(a) * 6, vz: Math.sin(a) * 6, t: 0, by: f.id, note: true, id: g.id++ }); } tell('chorus', f.x, 1, f.z); } if (f.t > 0.7) go('low'); break;
    case 'aim': face(f, to, f.t < 0.35 ? 10 : 0, dt); if (f.t > 0.55) { go('swoop'); f.landed = false; tell('lunge', f.x, f.y, f.z, f.k); } break;
    case 'swoop': f.x += Math.cos(f.face) * S.swoop * dt; f.z += Math.sin(f.face) * S.swoop * dt; if (!f.landed && d < 1.05) f.landed = hurt(g, 2, f.x, f.z, feel); if (f.t > 0.6) go('low'); break;
    case 'low': if (f.t > S.rest / pace) { f.side = chance(g) < 0.5 ? 1 : -1; go('float'); } break;
  }
  void L; f.x += f.vx * dt; f.z += f.vz * dt; const q = Math.exp(-7 * dt); f.vx *= q; f.vz *= q; f.up = false; g.place.bump(f); f.y = 0; f.pace = Math.hypot(f.x - ox, f.z - oz) / dt; f.ran += f.pace * dt;
}

export const VANE = { aim: 0.85, fire: 1.7, long: 7.6, arc: 0.26, peck: 2.9, spin: 3.3 }, PARTS = [2 / 3, 1 / 3];
/** f.lid keeps his front covered. He can only be hurt from behind, and only while the wind's got hold of him */
export function cockerel(g, f, dt, feel, { hurt, chance }) {
  const s = g.s, L = g.lair, S = VANE, d = Math.hypot(s.x - f.x, s.z - f.z), to = Math.atan2(s.z - f.z, s.x - f.x), ox = f.x, oz = f.z, go = (st) => { f.st = st; f.t = 0; }, tell = (...n) => g.news.push(n), KNOWN = ['strut', 'peck', 'aim', 'fire', 'lay', 'crouch', 'hop', 'winded', 'shake', 'spin', 'phase', 'rest2']; let quick = 0, way = to; f.wide = 1.0; f.over = true; f.lid = true; f.coated = null; f.phase ??= 1; f.n ??= 0; g.eggs ??= []; if (!KNOWN.includes(f.st)) go('strut'); const hit = f.knocked; f.knocked = false;
  const fan = g.wind?.(), want = f.hp <= f.most * PARTS[1] ? 3 : f.hp <= f.most * PARTS[0] ? 2 : 1; if (want > f.phase) { f.phase = want; go('phase'); g.eggs.length = 0; tell('phase', f.x, f.y, f.z, want, f.k); }
  f.hard = f.st !== 'winded'; if (hit && f.st !== 'winded') tell('missed', f.x, f.y, f.z, 1); if (g.out > 0) { g.eggs.length = 0; if (!['strut', 'phase'].includes(f.st)) go('strut'); return; }
  if (fan && !['winded', 'phase', 'hop', 'crouch'].includes(f.st)) { go('winded'); f.laid = 0; tell('caught', f.x, f.y, f.z); }
  const lay = (a, v) => { g.eggs.push({ x: f.x + Math.cos(a) * 1.2, z: f.z + Math.sin(a) * 1.2, vx: Math.cos(a) * v, vz: Math.sin(a) * v, t: 0, id: g.id++ }); tell('egg', f.x, f.y, f.z); }, stay = f.phase === 3;
  switch (f.st) {
    case 'strut': face(f, to, 4.2, dt); way = f.face; quick = !stay && d > 3.4 ? 3.1 + f.phase * 0.5 : 0; if (f.t < (f.phase === 1 ? 1.1 : 0.85)) break; f.n++; if (d < 3) { go('peck'); f.landed = false; tell('warn', f.x, f.y, f.z, f.k, f.id); } else if (!stay && f.n % 4 === 0) { go('crouch'); tell('warn', f.x, f.y, f.z, f.k, f.id); } else if (f.n % 2) { go('aim'); tell('inhale', f.x, f.y, f.z); } else { go('lay'); f.laid = 0; } break;
    case 'peck': if (f.t < 0.4) face(f, to, 4, dt); if (f.t > 0.6 * feel.warn && !f.landed) { f.landed = true; tell('snip', f.x, f.y, f.z); if (d < S.peck && Math.abs(wrap(to - f.face)) < 0.95) hurt(g, 3, f.x, f.z, feel); } if (f.t > 1.15) go('strut'); break;
    case 'aim': face(f, to, 5, dt); if (f.t > S.aim * feel.warn) { go('fire'); tell('breath', f.x, f.y, f.z); } break;
    case 'fire': { face(f, to, 1.05 + f.phase * 0.15, dt); const mx = f.x + Math.cos(f.face), mz = f.z + Math.sin(f.face), e = Math.hypot(s.x - mx, s.z - mz), off = Math.abs(wrap(Math.atan2(s.z - mz, s.x - mx) - f.face)); if (e < S.long * Math.min(1, f.t / 0.25) && off < S.arc + 0.35 / Math.max(1, e)) hurt(g, 2, f.x, f.z, feel); if (f.t > S.fire) go('rest2'); break; }
    case 'lay': face(f, to, 3, dt); if (f.laid < 1 + f.phase && f.t > 0.3 + f.laid * 0.35) { lay(to + (f.laid - f.phase / 2) * 0.5, 4.5); f.laid++; } if (f.t > 1.1 + f.phase * 0.35) go('strut'); break;
    case 'crouch': face(f, to, 6, dt); if (f.t > 0.55) { go('hop'); f.from = [f.x, f.z]; f.aim = [s.x, s.z]; if (L.edge(...f.aim) > -2.4) f.aim = [L.x + (s.x - L.x) * 0.7, L.z + (s.z - L.z) * 0.7]; tell('hops', f.x, f.y, f.z); } break;
    case 'hop': { const k = Math.min(1, f.t / 0.75); f.x = f.from[0] + (f.aim[0] - f.from[0]) * k; f.z = f.from[1] + (f.aim[1] - f.from[1]) * k; f.y = Math.sin(k * 3.14) * 3.4; if (k >= 1) { f.y = 0; go('rest2'); tell('lands', f.x, f.y, f.z); if (d < 2.2) hurt(g, 3, f.x, f.z, feel); } break; }
    case 'winded': { if (!fan) { if (stay) { go('spin'); f.landed = false; tell('warn', f.x, f.y, f.z, f.k, f.id); } else go('shake'); break; } face(f, Math.atan2(fan.z - f.z, fan.x - f.x), 7, dt); if (f.phase > 1 && f.t > 2.2 + f.laid * 2.1) { f.laid++; lay(f.face + 3.14 + (chance(g) - 0.5) * 1.4, 2.5); } break; }
    case 'shake': if (f.t > 0.6) go('strut'); break;
    case 'spin': if (f.t > 0.75 && !f.landed) { f.landed = true; tell('spins', f.x, f.y, f.z); if (d < S.spin && hurt(g, 2, f.x, f.z, feel)) { g.kx *= 1.8; g.kz *= 1.8; } } if (f.t > 1.3) go('strut'); break;
    case 'rest2': if (f.t > 0.7) go('strut'); break;
    case 'phase': if (f.phase === 3) { const k = Math.min(1, f.t / 1.4), e = k * k * (3 - 2 * k); f.start ??= [f.x, f.z]; f.x = f.start[0] + (L.x - f.start[0]) * e; f.z = f.start[1] + (L.z - f.start[1]) * e; f.y = Math.sin(k * 3.14) * 4; if (k >= 1 && !f.gone) { f.gone = true; f.y = 0; tell('breaks', L.x, 0, L.z); } } if (f.t > 2.4) go('strut'); break;
  }
  if (!['hop', 'phase'].includes(f.st)) { f.x += Math.cos(way) * quick * dt; f.z += Math.sin(way) * quick * dt; if (!stay) { f.y = 0; g.place.bump(f); } else { f.x = L.x; f.z = L.z; f.y = 0; } } f.pace = Math.hypot(f.x - ox, f.z - oz) / dt; f.ran += f.pace * dt;
}
