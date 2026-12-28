// Who's in charge under the lagoon. Lady Voltaire is an eel full of static, who bites whatever's in front of her. Old Barnacle is a
// hermit crab the size of a house, and he's wearing the temple's bell.
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), turnTo = (f, a, r, dt) => { const q = wrap(a - f.face), m = r * dt; f.face = wrap(f.face + Math.max(-m, Math.min(m, q))); };
export const EEL = { round: 1.1, aim: 0.8, lock: 0.5, fast: 15, skid: 0.75, bite: 3.6 };
/** lair.columns are the copper ones. hard means a sword bounces off, and live means it hurts to try */
export function voltaire(g, f, dt, feel, { hurt, chance }) {
  const s = g.s, L = g.lair2, S = EEL, d = Math.hypot(s.x - f.x, s.z - f.z), to = Math.atan2(s.z - f.z, s.x - f.x), ox = f.x, oz = f.z, go = (st) => { f.st = st; f.t = 0; }, tell = (...n) => g.news.push(n), late = f.hp < f.most / 2; f.knocked = false; f.coated = null; f.wide = 0.5; let quick = 0;
  if (!['round', 'aim', 'dash', 'skid', 'bite', 'spit'].includes(f.st)) go('round'); if (g.out > 0 && f.st !== 'round') go('round'); f.hard = f.live = f.st !== 'bite';
  switch (f.st) {
    case 'round': { f.n ??= 0; const a = Math.atan2(f.z - L.z, f.x - L.x) + 0.5 * f.side, x = L.x + Math.cos(a) * 6.9, z = L.z + Math.sin(a) * 5.7, w = Math.atan2(z - f.z, x - f.x); turnTo(f, w, 6, dt); quick = 5.2; if (f.t > S.round * (late ? 0.7 : 1) && !(g.out > 0)) { f.n++; if (late && f.n % 4 === 0) { go('spit'); f.thrown = 0; } else { go('aim'); tell('warn', f.x, f.y, f.z, f.k, f.id); } } break; }
    case 'aim': if (f.t < S.lock) turnTo(f, to, 12, dt); f.way = f.face; if (f.t > S.aim * feel.warn) { go('dash'); f.gone = 0; f.landed = false; tell('lunge', f.x, f.y, f.z, f.k); } break;
    case 'dash': { quick = S.fast * (late ? 1.15 : 1); f.gone += quick * dt; if (!f.landed && d < 1.05) f.landed = hurt(g, 2, f.x, f.z, feel); const nose = [f.x + Math.cos(f.face) * 0.8, f.z + Math.sin(f.face) * 0.8], c = L.columns.findIndex(([x, z]) => Math.hypot(x - nose[0], z - nose[1]) < 1.12); if (c >= 0) { f.bit = c; go('bite'); f.hard = f.live = false; f.side *= -1; tell('bite', nose[0], 0.8, nose[1], c); break; } if (L.edge(f.x, f.z) > -1.1 && f.gone > 1.5 || f.gone > 22) go('skid'); break; }
    case 'skid': if (f.t > S.skid) { go(late && !f.twice ? 'aim' : 'round'); f.twice = f.st === 'aim'; f.side = chance(g) < 0.5 ? 1 : -1; } break; case 'bite': if (f.t > S.bite) { go('round'); tell('loose', f.x, 0, f.z); } break;
    case 'spit': turnTo(f, to, 9, dt); if (f.t > 0.5 + f.thrown * 0.32 && f.thrown < 3) { const a = to + (f.thrown - 1) * 0.3; f.thrown++; g.shots.push({ x: f.x + Math.cos(a) * 0.9, z: f.z + Math.sin(a) * 0.9, y: 0.9, vx: Math.cos(a) * 9, vz: Math.sin(a) * 9, t: 0, by: f.id, spark: true, id: g.id++ }); tell('toss', f.x, 0.9, f.z); } if (f.t > 1.7) go('round'); break;
  }
  f.x += Math.cos(f.face) * quick * dt; f.z += Math.sin(f.face) * quick * dt; if (f.st !== 'bite') g.place.bump(f); f.y = 0; f.pace = Math.hypot(f.x - ox, f.z - oz) / dt; f.ran += f.pace * dt;
}

export const CRAB = { heave: 0.95, toll: 1.7, dizzy: 4.4, snip: 0.65, aim: 0.95, charge: 12.5, stun: 4.4, spin: 9.5, long: 7, wave: 8.5, dings: 3 }, THIRDS = [2 / 3, 1 / 3];
/** g.flood is whether the water's meant to be up. g.waves are the rings that go out along the floor when he slams the bell down */
export function barnacle(g, f, dt, feel, { hurt }) {
  const s = g.s, L = g.lair, S = CRAB, d = Math.hypot(s.x - f.x, s.z - f.z), to = Math.atan2(s.z - f.z, s.x - f.x), ox = f.x, oz = f.z, go = (st) => { f.st = st; f.t = 0; }, tell = (...n) => g.news.push(n), KNOWN = ['walk', 'snip', 'heave', 'toll', 'dizzy', 'phase', 'aim', 'charge', 'rest2', 'spin']; f.wide = 1.5; f.phase ??= 1; f.snips ??= 0; const rung = f.knocked; f.knocked = false; const shock = f.coated === 'spark'; f.coated = null; let quick = 0;
  if (!KNOWN.includes(f.st)) go('walk'); const want = f.hp <= f.most * THIRDS[1] ? 3 : f.hp <= f.most * THIRDS[0] ? 2 : 1; if (want > f.phase) { f.phase = want; go('phase'); g.flood = want === 2; g.waves.length = 0; tell('phase', f.x, f.y, f.z, want, f.k); }
  if (g.out > 0 && f.st !== 'walk' && f.st !== 'phase') go('walk'); f.hard = f.st !== 'dizzy'; const dizzy = (how) => { go('dizzy'); f.hard = false; tell(how, f.x, f.y, f.z, f.id); };
  switch (f.st) {
    case 'walk': turnTo(f, to, 3.4, dt); quick = d > 2.9 ? 2.5 + (f.phase === 1 ? 0 : 0.7) : 0; if (g.out > 0) { quick = 0; break; } if (f.phase === 2 && f.t > 0.9) { go('aim'); f.snips = 0; tell('warn', f.x, f.y, f.z, f.k, f.id); break; } if (f.phase === 3 && f.t > 0.8) { go('spin'); f.dings = 0; f.snips = 0; f.way = to; tell('lunge', f.x, f.y, f.z, f.k); break; } if (f.phase === 1 && (f.snips >= 2 && f.t > 0.5 || f.t > 2.6)) { go('heave'); f.snips = 0; tell('heave', f.x, f.y, f.z); } else if (d < 3.4 && Math.abs(wrap(to - f.face)) < 0.7 && f.t > 0.35 && (f.phase === 1 || f.snips < 1)) { go('snip'); f.landed = false; f.snips++; tell('warn', f.x, f.y, f.z, f.k, f.id); } break;
    case 'snip': if (f.t < S.snip * 0.6) turnTo(f, to, 2.4, dt); if (f.t > S.snip * feel.warn && !f.landed) { f.landed = true; tell('snip', f.x, f.y, f.z); if (d < 3.7 && Math.abs(wrap(to - f.face)) < 0.95) hurt(g, 2, f.x, f.z, feel); } if (f.t > S.snip + 0.55) go('walk'); break;
    case 'heave': if (f.t > S.heave * feel.warn) { go('toll'); g.waves.push({ x: f.x, z: f.z, r: 1.4, hit: false }); tell('slammed', f.x, f.y, f.z); } break;
    case 'toll': if (rung && f.t > 0.08) dizzy('rung'); else if (f.t > S.toll) { go('walk'); tell('missed', f.x, f.y, f.z, 1); } break;
    case 'dizzy': if (f.t > S.dizzy) go('walk'); break;
    case 'phase': f.hard = true; if (f.t > 2.4) go('walk'); break;
    case 'aim': if (shock) { dizzy('shorted'); break; } if (f.t < 0.6) turnTo(f, to, 6, dt); if (f.t > S.aim * feel.warn) { go('charge'); f.gone = 0; f.landed = false; tell('lunge', f.x, f.y, f.z, f.k); } break;
    case 'charge': quick = S.charge; f.gone += quick * dt; if (shock) { dizzy('shorted'); break; } if (!f.landed && d < 2.1) f.landed = hurt(g, 2, f.x, f.z, feel); if (L.edge(f.x, f.z) > -2.4 && f.gone > 2 || f.gone > 20) { go('rest2'); tell('bump', f.x, f.y, f.z); tell('missed', f.x, f.y, f.z, 2); } break;
    case 'rest2': if (shock) dizzy('shorted'); else if (f.t > 1.3) go('walk'); break;
    case 'spin': { // tucked right up inside, and going round the room like a top
      if (rung && f.t > 0.2) { f.dings++; tell('dinged', f.x, f.y, f.z, f.dings); if (f.dings >= S.dings) { dizzy('rung'); break; } } quick = (S.spin - f.dings * 1.9) * Math.min(1, f.t * 2); f.x += Math.cos(f.way) * quick * dt; f.z += Math.sin(f.way) * quick * dt; quick = 0; if (d < 1.95) hurt(g, 2, f.x, f.z, feel); if (L.edge(f.x, f.z) > -2.0 && (f.bounced ?? 0) < f.t - 0.25) { f.bounced = f.t; f.way = Math.atan2(s.z - f.z, s.x - f.x) + (f.side *= -1) * 0.35; tell('bump', f.x, f.y, f.z); } if (f.t > S.long) { f.bounced = 0; go('toll'); tell('slammed', f.x, f.y, f.z); g.waves.push({ x: f.x, z: f.z, r: 1.4, hit: false }); } break; }
  }
  if (f.st !== 'spin') f.bounced = 0; f.x += Math.cos(f.face) * quick * dt; f.z += Math.sin(f.face) * quick * dt; g.place.bump(f); f.y = 0; f.pace = Math.hypot(f.x - ox, f.z - oz) / dt; f.ran += f.pace * dt;
  for (const w of g.waves) { w.r += S.wave * dt; const e = Math.hypot(s.x - w.x, s.z - w.z); if (!w.hit && Math.abs(e - w.r) < 0.42) w.hit = hurt(g, 1, w.x, w.z, feel) || !!s.rolling; } if (g.waves.length) g.waves = g.waves.filter((w) => w.r < 15);
}
