// The two in the Kettle who think for themselves. Sir Poker's no trouble once he's gone cold. Mrs Scorch is molten all the way through,
// so a sword does nothing, but water sets her hard, and Emberthorn cracks what's hard.
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const face = (f, to, rate, dt) => { const q = wrap(to - f.face), m = rate * dt; f.face = wrap(f.face + Math.max(-m, Math.min(m, q))); };
const swords = (g) => ['sword', 'spin'].includes(g.act?.kind);

export const POKER = { aim: 0.72, thrust: 15, cold: 3.6, heat: 1.3, twirl: 2.9 };
/** f.hot is whether the end of his poker's glowing. Cold, he's only a man in a suit with a stick */
export function poker(g, f, dt, feel, { hurt }) {
  const s = g.s, S = POKER, d = Math.hypot(s.x - f.x, s.z - f.z), to = Math.atan2(s.z - f.z, s.x - f.x), ox = f.x, oz = f.z, go = (st) => { f.st = st; f.t = 0; }, tell = (...n) => g.news.push(n); let quick = 0, way = f.face;
  if (f.hot === undefined) { f.hot = true; f.n = 0; f.fire = [f.x - 5.6, f.z - 3.6]; } if (!['walk', 'aim', 'thrust', 'twirl', 'pant', 'cold', 'back2', 'heat'].includes(f.st)) go('walk');
  const wet = f.coated === 'water', hit = f.knocked; f.coated = null; f.knocked = false; if (hit && f.hot) tell('missed', f.x, f.y, f.z, 1); if (wet && f.hot) { f.hot = false; go('cold'); tell('quenched', f.x, f.y + 1, f.z); } f.hard = f.hot; if (g.out > 0 && f.hot) { if (f.st !== 'walk') go('walk'); f.hard = true; return; }
  switch (f.st) {
    case 'walk': face(f, to, 5, dt); way = to; quick = d > 3.4 ? 3.1 : d < 2 ? -1 : 0; if (f.t > 0.75) { if (d < 2.6) { go('twirl'); f.landed = false; tell('warn', f.x, f.y, f.z, f.k, f.id); } else if (d < 9) { go('aim'); tell('warn', f.x, f.y, f.z, f.k, f.id); } } break;
    case 'aim': if (f.t < S.aim * 0.7) face(f, to, 7, dt); if (f.t > S.aim * feel.warn) { go('thrust'); f.landed = false; tell('lunge', f.x, f.y, f.z, f.k); } break;
    case 'thrust': quick = S.thrust * Math.max(0, 1 - f.t / 0.42); way = f.face; if (!f.landed && f.t < 0.4) { const px = f.x + Math.cos(f.face) * 1.3, pz = f.z + Math.sin(f.face) * 1.3; if (Math.hypot(s.x - px, s.z - pz) < 0.95 || d < 1) f.landed = hurt(g, 3, f.x, f.z, feel); } if (f.t > 0.62) { f.n++; if (f.n % 3 && d < 8) { go('aim'); f.t = 0.2; } else go('pant'); } break;
    case 'twirl': if (f.t < 0.6) face(f, to, 3, dt); else if (!f.landed && f.t < 0.95) { if (d < S.twirl) f.landed = hurt(g, 3, f.x, f.z, feel); } if (f.t > 1.15) go('pant'); break;
    case 'pant': if (f.t > 0.7) go('walk'); break;
    case 'cold': if (f.t > S.cold) go('back2'); break;
    case 'back2': { const ex = f.fire[0] - f.x, ez = f.fire[1] - f.z; way = Math.atan2(ez, ex); face(f, way, 8, dt); quick = 3.4; if (Math.hypot(ex, ez) < 0.5 || f.t > 5) go('heat'); break; }
    case 'heat': face(f, -1.57, 8, dt); if (f.t > S.heat) { f.hot = true; go('walk'); tell('alight', f.x, f.y, f.z, f.id); } break;
  }
  f.x += Math.cos(way) * quick * dt + f.vx * dt; f.z += Math.sin(way) * quick * dt + f.vz * dt; const q = Math.exp(-7 * dt); f.vx *= q; f.vz *= q; f.up = false; g.place.bump(f); f.y = 0; f.pace = Math.hypot(f.x - ox, f.z - oz) / dt; f.ran += f.pace * dt;
}

/** splash: how much water sets her, in each part of the fight. stone: how long she stays set. cracks: how many good hits that takes. bare: how long she's soft after */
export const SCORCH = { splash: [2, 3, 4], stone: 6, cracks: 4, bare: 4.6, aim: 0.85, breath: 1.5, long: 8.4, arc: 0.24, swipe: 3.5, chase: 2.3, burst: 2.7 }, PARTS = [2 / 3, 1 / 3];
/** g.blobs are what she coughs up: { x, z, t } where each will land, and how long until it does, below zero once it's landed */
export function scorch(g, f, dt, feel, { hurt, chance }) {
  const s = g.s, L = g.lair, S = SCORCH, d = Math.hypot(s.x - f.x, s.z - f.z), to = Math.atan2(s.z - f.z, s.x - f.x), ox = f.x, oz = f.z, go = (st) => { f.st = st; f.t = 0; }, tell = (...n) => g.news.push(n), KNOWN = ['walk', 'swipe', 'aim', 'breath', 'cough', 'dive', 'chase', 'rumble', 'burst', 'stone', 'bare', 'phase', 'rest2']; let quick = 0, way = to;
  f.wide = 1.3; f.phase ??= 1; f.n ??= 0; f.wetn ??= 0; f.cracks ??= 0; g.blobs ??= []; if (!KNOWN.includes(f.st)) go('walk'); const hit = f.knocked, wet = f.coated === 'water'; f.knocked = false; f.coated = null;
  const need = S.splash[f.phase - 1], under = ['chase', 'rumble'].includes(f.st) || (f.st === 'dive' && f.t > 0.6), set = f.st === 'stone', soft = f.st === 'bare'; f.hidden = under;
  const want = f.hp <= f.most * PARTS[1] ? 3 : f.hp <= f.most * PARTS[0] ? 2 : 1; if (want > f.phase) { f.phase = want; go('phase'); f.wetn = 0; f.n = 0; g.blobs.length = 0; tell('phase', f.x, f.y, f.z, want, f.k); }
  if (wet && !set && !soft && !under && !['phase', 'burst'].includes(f.st)) { f.wetn++; f.wetAt = g.time; tell('steam', f.x, f.y + 1.4, f.z); tell('splashed', f.x, f.y, f.z, f.wetn, need); if (f.wetn >= need) { f.wetn = 0; f.cracks = 0; go('stone'); tell('setstone', f.x, f.y, f.z, f.id); } } else if (f.wetn && g.time - f.wetAt > 9) { f.wetn = 0; tell('steam', f.x, f.y + 1, f.z); }
  f.hard = f.st !== 'bare'; if (g.out > 0) { g.blobs.length = 0; if (!['walk', 'phase'].includes(f.st)) { go('walk'); f.y = 0; f.hidden = false; } }
  if (hit && !set && !soft && swords(g)) tell('missed', f.x, f.y, f.z, 1);
  const pool = () => [-9.4, 9.4].map((x) => [L.x + x, L.z]).sort((a, b) => Math.hypot(a[0] - f.x, a[1] - f.z) - Math.hypot(b[0] - f.x, b[1] - f.z))[0];
  switch (f.st) {
    case 'walk': face(f, to, 3.2, dt); quick = d > 4.2 ? 2.2 + f.phase * 0.35 : 0; if (g.out > 0) { quick = 0; break; } if (f.t < (f.phase === 3 ? 0.75 : 1.05)) break; f.n++; if (d < 3.4) { go('swipe'); f.landed = false; tell('warn', f.x, f.y, f.z, f.k, f.id); } else if (f.phase > 1 && f.n % 3 === 0) { go('dive'); f.bursts = f.phase === 3 ? 2 : 1; tell('dives', f.x, f.y, f.z); } else if (f.n % 2 && f.phase > 0) { go('aim'); f.side = chance(g) < 0.5 ? 1 : -1; tell('inhale', f.x, f.y, f.z); } else { go('cough'); f.coughed = 0; tell('warn', f.x, f.y, f.z, f.k, f.id); } break;
    case 'swipe': if (f.t < 0.45) face(f, to, 3, dt); if (f.t > 0.68 * feel.warn && !f.landed) { f.landed = true; tell('snip', f.x, f.y, f.z); if (d < S.swipe && Math.abs(wrap(to - f.face)) < 1.25) hurt(g, 3, f.x, f.z, feel); } if (f.t > 1.35) go('walk'); break;
    case 'aim': face(f, to + f.side * 0.75, 6, dt); if (f.t > S.aim * feel.warn) { go('breath'); f.from = to + f.side * 0.75; f.face = f.from; tell('breath', f.x, f.y, f.z); } break;
    case 'breath': { f.face = wrap(f.from - f.side * 1.5 * Math.min(1, f.t / S.breath)); const mouth = [f.x + Math.cos(f.face) * 1.2, f.z + Math.sin(f.face) * 1.2], e = Math.hypot(s.x - mouth[0], s.z - mouth[1]), off = Math.abs(wrap(Math.atan2(s.z - mouth[1], s.x - mouth[0]) - f.face)); if (e < S.long * Math.min(1, f.t / 0.25) && off < S.arc + 0.35 / Math.max(1, e)) hurt(g, 2, f.x, f.z, feel); if (f.t > S.breath) go('rest2'); break; }
    case 'rest2': if (f.t > 0.8) go('walk'); break;
    case 'cough': face(f, to, 4, dt); if (f.t > 0.55 + f.coughed * 0.3 && f.coughed < 2 + f.phase) { const i = f.coughed++, a = chance(g) * 6.283, r = i ? 0.8 + chance(g) * 2.2 : 0; let x = s.x + s.vx * 0.5 + Math.cos(a) * r, z = s.z + s.vz * 0.5 + Math.sin(a) * r; if (L.edge(x, z) > -0.8) { x = s.x; z = s.z; } g.blobs.push({ x, z, t: 1.05, ox: f.x + Math.cos(f.face) * 1.3, oz: f.z + Math.sin(f.face) * 1.3, id: g.id++ }); tell('toss', f.x, 1.6, f.z); } if (f.t > 1.7 + f.phase * 0.3) go('walk'); break;
    case 'dive': f.y = -3 * Math.min(1, f.t / 0.7) ** 2; if (f.t > 0.8) { go('chase'); f.y = 0; } break;
    case 'chase': way = to; f.face = to; quick = f.t < S.chase ? Math.min(5.4, d * 3) : 0; if (f.t > S.chase) { go('rumble'); tell('rumble', f.x, f.y, f.z); } break;
    case 'rumble': if (f.t > 0.62 * feel.warn) { go('burst'); tell('bursts', f.x, f.y, f.z); if (d < S.burst) hurt(g, 3, f.x, f.z, feel); } break;
    case 'burst': f.y = Math.max(0, Math.sin(Math.min(1, f.t / 0.5) * 3.14) * 1.2); if (f.t > 0.9) { f.y = 0; if (--f.bursts > 0) { go('dive'); tell('dives', f.x, f.y, f.z); } else go('rest2'); } break;
    case 'stone': if (hit && swords(g) && f.t > 0.15) { if (['ember', 'sunthorn'].includes(g.sword)) { f.cracks += g.act.kind === 'spin' ? 2 : 1; tell('chipped', f.x, f.y, f.z, f.cracks); if (f.cracks >= S.cracks) { go('bare'); f.hard = false; tell('bared', f.x, f.y, f.z, f.id); break; } } else tell('tink', f.x, f.y, f.z); } if (f.t > S.stone) { go('rest2'); tell('boils', f.x, f.y, f.z); tell('missed', f.x, f.y, f.z, 1); if (d < 3) hurt(g, 1, f.x, f.z, feel); } break;
    case 'bare': if (f.t > S.bare) { go('rest2'); tell('boils', f.x, f.y, f.z); if (d < 2.6) hurt(g, 1, f.x, f.z, feel); } break;
    case 'phase': if (f.t > 1.1 && f.phase === 3) f.rim = true; if (f.t > 2.3) go('walk'); break;
  }
  void pool; for (const b of g.blobs) { const was = b.t; b.t -= dt; if (was > 0 && b.t <= 0) { tell('blob', b.x, 0, b.z); if (Math.hypot(s.x - b.x, s.z - b.z) < 1.35) hurt(g, 2, b.x, b.z, feel); } } if (g.blobs.length) g.blobs = g.blobs.filter((b) => b.t > -0.1);
  f.x += Math.cos(way) * quick * dt; f.z += Math.sin(way) * quick * dt; { const y = f.y, k = f.room; f.over = true; /* lava's no trouble to her */ g.place.bump(f); f.room = k; f.y = y; } f.pace = under ? 0 : Math.hypot(f.x - ox, f.z - oz) / dt; f.ran += f.pace * dt;
}
