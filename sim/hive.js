// The Great Hive's rules: floors, holes, doors, keys, candles, bells, wheels and who's at home. Plays on top of sim/fight.js, with no drawing.
import { SLICE, begin, bring, spot, step } from './fight.js';
import { WIDE, out, wrap } from './walk.js';
import * as M from '../world/hive.js';
import { apply } from './journey.js';

const DEEP = -6, FALL = -2.3, RAFT = { holds: 0.75, sinks: 0.45, back: 2.4 }, WICK = 15, SMOKE = 16, LAIRSMOKE = 11;
/** What stays done between visits. rest is where he starts again */
export const fresh = () => ({ keys: 0, royal: false, doors: new Set(), done: new Set(), chests: new Set(), bells: new Set(), seen: new Set(), pots: new Set(), rest: 'front', won: false });
export const store = (h) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k, v instanceof Set ? [...v] : v]));
export const restore = (o) => { const h = fresh(); for (const k in h) if (o?.[k] !== undefined) h[k] = h[k] instanceof Set ? new Set(o[k]) : o[k]; return h; };
/** What's in each chest. The heart and the hour aren't chests, but he picks them up the same way. The heart comes first, and the hour comes down once he's got it */
export const LOOSE = ['heart', 'hour'];
export const HOLDS = { key1: ['key'], key2: ['key'], ledge: ['buttons', 50], sling: ['sling'], royal: ['royal'], petal: ['petal'] };

export function makeHive(me, feel, move, base, h = fresh()) {
  let time = 0; const rafts = M.RAFTS.map(([x, z, r]) => ({ x, z, r, stood: 0, down: 0, y: 0 })), wicks = M.WICKS.map(([x, z]) => ({ x, z, lit: 0 })), smokers = M.SMOKERS.map(([x, z]) => ({ x, z, lit: 0 })), lairs = M.BOSSMOKERS.map(([x, z]) => ({ x, z, lit: 0 })), bells = M.BELLS.map(([x, z], i) => ({ x, z, i, swing: 0 })), rings = M.WHEELS.rings.map(([r, gap, speed], i) => ({ r, gap, speed, i, at: i * 2, held: 0 })), cradles = M.CRADLES.map(([x, z], i) => ({ x, z, i, rock: 0 })), pots = M.POTS.map(([x, z], i) => ({ x, z, i, solid: [x, z, 0.36] }));
  const doors = M.PASSAGES.filter((p) => p.door).map((p) => ({ ...p, open: h.doors.has(p.id), hot: 0, solid: p.up ? [p.x, p.z, M.HALF + 0.2, 0.45, 0] : [p.x, p.z, 0.45, M.HALF + 0.2, 0] })), door = Object.fromEntries(doors.map((d) => [d.id, d]));
  const bars = M.PASSAGES.map((p) => ({ ...p, solid: [], down: false })).flatMap((p) => (p.id === 'out' ? [] : [p.a, p.b].map((k) => { const R = M.ROOMS[k], w = R.x < p.x - 1 ? R.x + R.w / 2 + 0.2 : R.x > p.x + 1 ? R.x - R.w / 2 - 0.2 : p.x, v = R.x === p.x || Math.abs(R.x - p.x) < 1 ? (R.z < p.z ? R.z + R.d / 2 + 0.2 : R.z - R.d / 2 - 0.2) : p.z; const s = p.up ? [p.x, v, M.HALF + 0.2, 0.22, 0] : [w, p.z, 0.22, M.HALF + 0.2, 0]; s.off = true; return { room: k, x: s[0], z: s[1], up: p.up, solid: s, down: 0 }; })));
  const swarm = { x: M.ROOMS.smoke.x + 4, z: M.ROOMS.smoke.z - M.ROOMS.smoke.d / 2 + 0.9, calm: h.doors.has('swarm') }; swarm.x = door.key2.x;
  const stack = { x: M.STACK[0], z: M.STACK[1], gone: h.doors.has('stack'), solid: [...M.STACK, 0] }, boxes = {};
  for (const [k, [x, z]] of Object.entries(M.CHESTS)) boxes[k] = { k, x, z, open: h.chests.has(k), here: ['ledge', 'key2', 'royal'].includes(k) || h.chests.has(k), solid: [x, z, 0.5, 0.36, 0] }; if (h.done.has('barracks')) boxes.sling.here = true; if (h.done.has('tune')) boxes.petal.here = true; if (h.done.has('candles')) boxes.key1.here = true; if (h.won && !h.chests.has('hour')) { if (h.chests.has('heart')) boxes.hour.here = true; else boxes.heart.here = true; }
  // ---- Where he can stand
  const raft = (x, z) => rafts.find((q) => q.y > -0.35 && Math.hypot(q.x - x, q.z - z) < q.r), hole = (x, z) => M.pit(x, z) < 0 && !raft(x, z);
  const land = { height: (x, z) => (M.hall(x, z) > 0.05 ? 4 : M.pit(x, z) < 0 ? DEEP : 0), level: () => -99, made: () => 0 };
  const solids = M.SOLID.map((q) => [...q]), all = () => [...solids, ...doors.filter((d) => !d.open).map((d) => d.solid), ...bars.filter((b) => !b.solid.off).map((b) => b.solid), ...(stack.gone ? [] : [stack.solid]), ...Object.values(boxes).filter((b) => b.here && !LOOSE.includes(b.k)).map((b) => b.solid), ...pots.filter((p) => !h.pots.has(p.i) && !p.gone).map((p) => p.solid)]; let list = all(); const sync = () => { list = all(); };
  const box = (s, [x, z, a, b], w) => { const u = s.x - x, v = s.z - z, cu = Math.max(-a, Math.min(a, u)), cv = Math.max(-b, Math.min(b, v)); if (cu === u && cv === v) { if (a - Math.abs(u) < b - Math.abs(v)) s.x = x + Math.sign(u || 1) * (a + w); else s.z = z + Math.sign(v || 1) * (b + w); } else { const eu = u - cu, ev = v - cv, d = Math.hypot(eu, ev); if (d < w) { s.x = x + cu + (eu / d) * w; s.z = z + cv + (ev / d) * w; } } };
  const push = (s, f, w) => { for (let i = 0; i < 4; i++) { const e = f(s.x, s.z) + w; if (e <= 1e-4) break; const gx = f(s.x + 0.01, s.z) - f(s.x - 0.01, s.z), gz = f(s.x, s.z + 0.01) - f(s.x, s.z - 0.01), l = Math.hypot(gx, gz) || 1; s.x -= (gx / l) * e; s.z -= (gz / l) * e; } };
  const place = {
    land, cells: new Map(), lairs, shut: (x, z, y) => (M.hall(x, z) > 0 ? 1 : -1), deck: () => undefined, top: () => 0, wet: () => -1, surface: (x, z) => (raft(x, z) ? 'sand' : 'wood'),
    floor: (x, z, y) => (y < -0.6 ? DEEP : hole(x, z) ? DEEP : 0),
    bump(s) {
      const w = s.vy !== undefined && s.room === undefined ? WIDE : 0.36; for (let round = 0; round < 2; round++) {
        for (const p of list) { if (Math.abs(p[0] - s.x) > 7 || Math.abs(p[1] - s.z) > 7) continue; if (p.length === 3) out(s, p[0], p[1], p[2] + w); else box(s, p, w); }
        if (Math.abs(s.x - M.WHEELS.x) < 7 && Math.abs(s.z - M.WHEELS.z) < 7) for (const q of rings) { const dx = s.x - M.WHEELS.x, dz = s.z - M.WHEELS.z, d = Math.hypot(dx, dz) || 0.01, off = d - q.r, t = M.WHEELS.thick + w; if (Math.abs(off) >= t || Math.abs(wrap(Math.atan2(dz, dx) - q.at)) < q.gap - (w * 0.5) / q.r) continue; const want = off >= 0 ? q.r + t : q.r - t; s.x = M.WHEELS.x + (dx / d) * want; s.z = M.WHEELS.z + (dz / d) * want; if (s === g?.s) s.rubbed = q; }
        push(s, s.room ? (x, z) => M.inRoom(s.room, x, z) : M.hall, w);
        if (s.room && M.pit(s.x, s.z) < 0.5) for (const [x, z, a, b] of M.PITS) box(s, [x, z, a, b], 0.5);
      }
    },
  };
  const xs = Object.values(M.ROOMS).flatMap((r) => [r.x - r.w / 2, r.x + r.w / 2]), zs = Object.values(M.ROOMS).flatMap((r) => [r.z - r.d / 2, r.z + r.d / 2]), x0 = Math.floor(Math.min(...xs)) - 2, x1 = Math.ceil(Math.max(...xs)) + 2, z0 = Math.floor(Math.min(...zs)) - 2, z1 = Math.ceil(Math.max(...zs)) + 6;
  const [sx, sz] = M.RESTS[h.rest] ?? M.RESTS.front; let g = begin(place, { x: (x0 + x1) / 2, z: (z0 + z1) / 2, wide: x1 - x0, deep: z1 - z0, dry: () => false, springs: M.SPRINGS, fence: true }, { x: sx, z: sz, face: -Math.PI / 2 }); g.tuned = feel; g.camps = [];
  g.bare = new Uint8Array(g.W * g.H); for (let k = 0; k < g.bare.length; k++) { const [x, z] = spot(g, k); g.bare[k] = M.hall(x, z) > -0.15 || M.pit(x, z) < 0.2 ? 1 : 0; }
  const news = (what, x, z, ...rest) => g.news.push([what, x, 0, z, ...rest]), here = () => g.foes.filter((f) => f.st !== 'dead' && f.st !== 'beaten'), fit = () => apply(me, g, feel, move, base); if (h.chests.has('hour') || h.chests.has('heart')) me.dungeons.add('hive'); fit(); g.hp = g.full;
  const L = M.ROOMS.throne; g.lair = { x: L.x, z: L.z, wide: L.w * 0.8, deep: L.d * 0.8, edge: (x, z) => M.inRoom('throne', x, z), smoke: (x, z) => lairs.some((q) => q.lit > 0 && Math.hypot(q.x - x, q.z - z) < 3.4) };

  // ---- Doors and rooms
  const unlock = (id, how) => { const d = door[id]; if (d.open) return; d.open = true; h.doors.add(id); sync(); news('door', d.x, d.z, id, how); };
  const appear = (k) => { const b = boxes[k]; if (b.here) return; b.here = true; b.t = 0; sync(); for (const s of [g.s]) if (!LOOSE.includes(k) && Math.hypot(s.x - b.x, s.z - b.z) < 1.2) s.z += 1.2; news('appear', b.x, b.z, k); };
  const lock = (k, on) => { let any = false; for (const b of bars) if (b.room === k && b.solid.off === on) { b.solid.off = !on; any = true; } if (any) { sync(); const R = M.ROOMS[k]; news(on ? 'bars' : 'free', R.x, R.z, k); } };
  let room = null, wave = null, clear = 0; const state = { tune: [], idle: 2.5, playing: -1, beat: 0 };
  const beaten = (k) => { h.done.add(k); lock(k, false); wave = null; if (k === 'barracks') appear('sling'); if (k === 'throne') { h.won = true; appear('heart'); } if (M.GUARDS[k]?.shut || k === 'throne') h.rest = k === 'stair' ? 'stair' : h.rest; news('cleared', M.ROOMS[k].x, M.ROOMS[k].z, k); };
  const fill = (k) => {
    const G = M.GUARDS[k], R = M.ROOMS[k]; if (k === 'throne') { if (!h.won) { const f = bring(g, 'baroness', R.x, R.z - 4, { times: 1 }); f.champ = 'baroness'; f.room = k; f.high = true; lock(k, true); wave = k; news('lady', R.x, R.z); } return; } if (!G || h.done.has(k)) return; for (const [i, [w, x, z]] of G.who.entries()) { const f = bring(g, w, R.x + x, R.z + z, G.brothers ? { times: 1.45 } : undefined); f.room = k; if (G.brothers) { f.champ = i ? 'roland' : 'roly'; } } wave = k; if (G.shut) lock(k, true);
  };
  const empty = () => { g.foes.length = 0; g.shots.length = 0; if (wave) lock(wave, false); wave = null; };
  const enter = (k) => { room = k; if (!h.seen.has(k)) h.seen.add(k); if (k === 'hub') h.rest = h.rest === 'front' ? 'hub' : h.rest; if (k === 'stair' && h.done.has('stair')) h.rest = 'stair'; news('room', M.ROOMS[k].x, M.ROOMS[k].z, k); clear = 0; };

  // ---- What a swing, a swish and an acorn do to things
  const touch = (x, z, reach, wide) => { const s = g.s, d = Math.hypot(x - s.x, z - s.z); return d < reach && (d < 0.8 || Math.abs(wrap(Math.atan2(z - s.z, x - s.x) - s.face)) < wide); };
  const smash = (p) => { if (p.gone || h.pots.has(p.i)) return; p.gone = true; h.pots.add(p.i); sync(); news('pot', p.x, p.z); if (g.hp < g.full && p.i % 2 === 0) g.hearts.push({ x: p.x, z: p.z, y: 0, t: 0 }); else { const n = 2 + (p.i % 3); me.buttons += n; news('coins', p.x, p.z, n); } };
  const lit = (q, long, what) => { const was = q.lit > 0; q.lit = long; if (!was) news('lit', q.x, q.z, what); };
  const ring = (b) => { b.swing = 1.6; news('ding', b.x, b.z, b.i); if (h.bells.has(b.i)) return; h.bells.add(b.i); if (h.bells.size === 2) { const d = door.bells; state.gate = 0.9; void d; } };
  g.onSwing = (a, spin, reach) => { for (const p of pots) if (touch(p.x, p.z, reach + 0.35, spin ? 4 : 1.1)) smash(p); if (!door.wax.open && touch(door.wax.x, door.wax.z, reach + 1, 1.2)) news('stuckAt', door.wax.x, door.wax.z, 'It’s wax, and thick. Something hot might do it'); };
  g.onSwish = (c, reach) => {
    for (const p of pots) if (touch(p.x, p.z, reach, 1.22)) smash(p); if (c !== 'fire') return; const near = (q) => touch(q.x, q.z, reach + 0.5, 1.4); for (const q of wicks) if (near(q)) lit(q, WICK, 'wick'); for (const q of smokers) if (near(q)) lit(q, SMOKE, 'smoker'); for (const q of lairs) if (near(q)) lit(q, LAIRSMOKE, 'smoker'); const d = door.wax; if (!d.open && !d.hot && touch(d.x, d.z, reach + 1.2, 1.3)) { d.hot = 1.1; news('melting', d.x, d.z); }
  };
  g.onShot = (q) => { for (const b of bells) if (Math.hypot(b.x - q.x, b.z - q.z) < 0.85) { ring(b); return true; } for (const p of pots) if (!p.gone && !h.pots.has(p.i) && Math.hypot(p.x - q.x, p.z - q.z) < 0.55) { smash(p); return true; } const dx = q.x - M.WHEELS.x, dz = q.z - M.WHEELS.z, d = Math.hypot(dx, dz); if (d < 6) for (const r of rings) if (Math.abs(d - r.r) < 0.45 && Math.abs(wrap(Math.atan2(dz, dx) - r.at)) > r.gap) { if (q.coat === 'honey') { r.held = M.WHEELS.stop; news('jam', q.x, q.z, r.i); } else news('stuckAt', q.x, q.z, 'It bounced off. Something sticky might stop it'); return true; } return false; };
  g.targets = () => [...bells, ...(room === 'combs' ? [{ x: M.WHEELS.x, z: M.WHEELS.z }] : [])];

  /** Whatever he could press the button for */
  function near() {
    const s = g.s, by = (x, z, r) => Math.hypot(x - s.x, z - s.z) < r; for (const b of Object.values(boxes)) if (b.here && !b.open && !b.wait && by(b.x, b.z, b.k === 'hour' ? 1.5 : 1.25)) return { kind: LOOSE.includes(b.k) ? b.k : 'chest', id: b.k, x: b.x, z: b.z, words: { hour: 'Take the hour', heart: 'Take the heart' }[b.k] ?? 'Open' };
    if (h.chests.has('hour') && by(...M.CHESTS.hour, 1.6)) return { kind: 'leave', x: M.CHESTS.hour[0], z: M.CHESTS.hour[1], words: 'Go outside' };
    for (const d of doors) if (!d.open && ['key', 'royal'].includes(d.door) && by(d.x, d.z, 2.3)) { if (d.id === 'key2' && !swarm.calm) continue; return { kind: 'lock', id: d.id, x: d.x, z: d.z, words: (d.door === 'royal' ? h.royal : h.keys) ? 'Unlock' : 'Try the door' }; }
    if (!boxes.petal.here) for (const c of cradles) if (by(c.x, c.z, 1.65)) return { kind: 'cradle', id: c.i, x: c.x, z: c.z, words: 'Rock the cradle' }; if (by(M.EXIT.x, M.EXIT.z, 1.7)) return { kind: 'leave', x: M.EXIT.x, z: M.EXIT.z, words: 'Go outside' }; return null;
  }
  /** Does it. Gives back what the page has to say, if anything */
  function act() {
    const n = near(); if (!n) return null; if (n.kind === 'chest' || LOOSE.includes(n.kind)) { const b = boxes[n.id]; b.open = true; b.opened = time; h.chests.add(n.id); if (n.kind === 'hour') return n; if (n.kind === 'heart') { me.dungeons.add('hive'); fit(); g.hp = g.full; appear('hour'); return n; } const [k, many = 1] = HOLDS[n.id]; if (k === 'key') h.keys++; else if (k === 'royal') h.royal = true; else if (k === 'sling') { me.gear.add('sling'); fit(); } else if (k === 'petal') { me.petals++; fit(); g.hp = Math.min(g.full, g.hp + 2); } else if (k === 'buttons') me.buttons += many; news('chest', b.x, b.z, n.id); return { ...n, gives: [k, many] }; }
    if (n.kind === 'lock') { const d = door[n.id]; if (d.door === 'royal' ? !h.royal : !h.keys) { news('locked', d.x, d.z, d.door); return { ...n, shut: true, door: d.door }; } if (d.door === 'key') h.keys--; unlock(d.id, d.door); return { ...n, shut: false }; }
    if (n.kind === 'cradle') { const c = cradles[n.id]; c.rock = 1; news('note', c.x, c.z, c.i); state.playing = -1; state.idle = 9; state.tune.push(c.i); const ok = state.tune.every((v, i) => v === M.TUNE[i]); if (!ok) { state.tune = []; state.idle = 1.6; news('wrong', c.x, c.z); } else if (state.tune.length === M.TUNE.length) { h.done.add('tune'); state.sung = 0.7; } } return n;
  }

  function tick(dt) {
    const s = g.s; time += dt; const k = M.roomAt(s.x, s.z); if (k && k !== room && M.inRoom(k, s.x, s.z) < -0.9) enter(k);
    // Whoever lives here turns up once he's properly inside
    if (room && !g.out && wave !== room && M.inRoom(room, s.x, s.z) < -1.7) { if (wave && wave !== room) empty(); if ((M.GUARDS[room] && !h.done.has(room)) || (room === 'throne' && !h.won)) fill(room); } if (wave && wave !== room && !g.out && !M.GUARDS[wave]?.shut) empty();
    if (wave && !g.out && !here().length) { if (room === 'sort' && !stack.gone) { if ((clear += dt) > 2.2) { clear = 0; const R = M.ROOMS.sort, f = bring(g, 'roller', R.x + 1, R.z); f.room = 'sort'; } } else if ((clear += dt) > 0.45) { clear = 0; beaten(wave); } } else if (wave && !(wave === 'sort' && !here().length)) clear = 0;
    // Falling
    if (!s.rolling && s.y === 0 && M.pit(s.x, s.z) > 0.55 && M.hall(s.x, s.z) < -0.5) s.sure = [s.x, s.z]; if (s.y < FALL) { const [x, z] = s.sure ?? M.RESTS.front; Object.assign(s, { x, z, y: 0, vx: 0, vy: 0, vz: 0, up: false, rolling: 0, safe: [x, z, 0] }); g.act = null; g.safe = 0; news('fell', x, z); g.hp > 0 && fall(); g.kx = g.kz = 0; }
    for (const q of rafts) { const on = !s.up && s.y > -0.3 && Math.hypot(q.x - s.x, q.z - s.z) < q.r; if (q.down > 0) { q.down -= dt; q.y = q.down > RAFT.back - RAFT.sinks ? -((RAFT.back - q.down) / RAFT.sinks) * 1.4 : q.down < 0.4 ? -1.4 * (q.down / 0.4) : -1.4; if (q.down <= 0) { q.y = 0; q.stood = 0; } } else if (on) { if (!q.stood) news('sag', q.x, q.z); q.stood += dt; q.y = -0.14 * Math.min(1, q.stood / RAFT.holds); if (q.stood > RAFT.holds) { q.down = RAFT.back; news('sink', q.x, q.z); } } else { q.stood = Math.max(0, q.stood - dt * 0.8); q.y = -0.14 * Math.min(1, q.stood / RAFT.holds); } }
    // Candles, smoke and draughts
    if (!h.done.has('candles')) { for (const q of wicks) if (q.lit > 0 && (q.lit -= dt) <= 0) { q.lit = 0; news('snuff', q.x, q.z); } if (wicks.every((q) => q.lit > 0)) { h.done.add('candles'); for (const q of wicks) q.lit = 1e9; appear('key1'); } } else for (const q of wicks) q.lit = 1e9;
    if (!swarm.calm) { for (const q of smokers) if (q.lit > 0 && (q.lit -= dt) <= 0) { q.lit = 0; news('snuff', q.x, q.z); } if (smokers.every((q) => q.lit > 0)) { swarm.calm = true; h.doors.add('swarm'); for (const q of smokers) q.lit = 1e9; news('calm', swarm.x, swarm.z); } else if (Math.hypot(s.x - swarm.x, s.z - swarm.z) < 1.5 && !g.safe && !g.out) { sting(); s.vx = 0; } } else for (const q of smokers) q.lit = 1e9;
    for (const q of lairs) if (q.lit > 0 && (q.lit -= dt) <= 0) { q.lit = 0; news('snuff', q.x, q.z); }
    draughts.forEach((q) => { const p = (time + q.late) % (M.BLOW + M.CALM); const on = p < M.BLOW; if (on && !q.on && Math.hypot(q.x - s.x, q.z - s.z) < 13) news('puff', q.x, q.z); q.on = on; if (on && g.coat?.kind === 'fire' && Math.abs(s.x - q.x) < q.a && Math.abs(s.z - q.z) < q.b) { g.coat = null; news('blown', s.x, s.z); } });
    // Belts carry whoever's on them
    if (room === 'sort') for (const [x, z, a, b, vx, vz] of M.BELTS) for (const q of [s, ...g.foes]) if (Math.abs(q.x - x) < a && Math.abs(q.z - z) < b && !(q === s && s.rolling)) { q.x += vx * dt; q.z += vz * dt; place.bump(q); }
    if (!stack.gone) { const f = g.foes.find((q) => q.k === 'roller' && ['strike', 'open'].includes(q.st) && Math.abs(q.x - stack.x) < M.STACK[2] + 0.75 && Math.abs(q.z - stack.z) < M.STACK[3] + 0.6); if (f) { stack.gone = true; h.doors.add('stack'); sync(); f.st = 'open'; f.t = -1.6; f.token = false; news('stack', stack.x, stack.z); } }
    const wax = door.wax; if (wax.hot > 0 && (wax.hot -= dt) <= 0) unlock('wax', 'wax');
    for (const b of bells) b.swing = Math.max(0, b.swing - dt); for (const c of cradles) c.rock = Math.max(0, c.rock - dt * 1.4); if (state.gate > 0 && (state.gate -= dt) <= 0) unlock('bells', 'bells'); if (state.sung > 0 && (state.sung -= dt) <= 0) appear('petal');
    for (const r of rings) { if (r.held > 0) { if ((r.held -= dt) <= 0) news('turning', M.WHEELS.x, M.WHEELS.z, r.i); } else if (!boxes.royal.open) r.at = wrap(r.at + r.speed * dt); } if (s.rubbed) { const q = s.rubbed; s.rubbed = null; if (!q.held && !boxes.royal.open && !s.rolling) { const a = Math.atan2(s.z - M.WHEELS.z, s.x - M.WHEELS.x) + Math.sign(q.speed) * 1.57; g.kx = Math.cos(a) * 3.4; g.kz = Math.sin(a) * 3.4; } }
    // The nursery hums its tune until he joins in
    if (room === 'nursery' && !h.done.has('tune')) { if (state.playing >= 0) { if ((state.beat -= dt) <= 0) { if (state.playing < M.TUNE.length) { const c = cradles[M.TUNE[state.playing]]; c.rock = 1; news('note', c.x, c.z, c.i, true); state.playing++; state.beat = 0.8; } else { state.playing = -1; state.idle = 6; state.tune = []; } } } else if ((state.idle -= dt) <= 0) { state.playing = 0; state.beat = 0.1; state.tune = []; } }
  }
  const draughts = M.DRAUGHTS.map(([x, z, a, b, way, late]) => ({ x, z, a, b, way, late, on: false })), lose = (what) => { if (g.immortal) { news(what, g.s.x, g.s.z); return; } g.hp -= 1; g.safe = 1; g.stung = true; g.news.push(['ouch', g.s.x, 0.8, g.s.z, 1]); if (g.hp <= 0) { g.hp = 0; g.out = 1.7; g.coat = null; g.news.push(['down', g.s.x, 0, g.s.z]); } }, fall = () => { lose('oops'); if (g.hp > 0) g.coat = null; }, sting = () => { const a = Math.atan2(g.s.z - swarm.z, g.s.x - swarm.x); lose('oops'); g.kx = Math.cos(a) * 10; g.kz = Math.sin(a) * 10; news('sting', swarm.x, swarm.z); };
  const again = () => { empty(); const [x, z] = M.RESTS[h.rest]; Object.assign(g.s, { x, z, y: 0, vx: 0, vz: 0, vy: 0, up: false, safe: [x, z, 0], sure: [x, z], face: -Math.PI / 2, rolling: 0 }); g.coat = null; g.act = null; g.kx = g.kz = 0; g.hearts.length = 0; for (const q of [...lairs]) q.lit = 0; for (const p of pots) { p.gone = false; h.pots.delete(p.i); } sync(); room = null; news('again', x, z); };
  /** One slice of everything */
  function run(pushed, hits, holding, aim) { const o = g.out; step(g, pushed, hits, holding, aim, move, feel); if (o > 0 && g.out <= 0) again(); else tick(SLICE); }
  return { g, h, me, place, door, doors, bars, rafts, wicks, smokers, lairs, bells, rings, cradles, pots, stack, swarm, boxes, draughts, state, near, act, run, fit, again, enter, sync, hole, get room() { return room; }, get wave() { return wave; }, get time() { return time; }, get safe() { return !wave || !here().length; } };
}
