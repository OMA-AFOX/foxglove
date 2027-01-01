// What every dungeon after the Hive has in common: rooms, doors, keys, chests, pots, holes, who's at home, starting again and saving.
// Plays on top of sim/fight.js, with no drawing. Each dungeon passes its own plan (world/) and its own tricks (rules).
import { SLICE, begin, bring, hurt, spot, step } from './fight.js';
import { WIDE, out, wrap } from './walk.js';
import { apply } from './journey.js';

const DEEP = -6, FALL = -2.3, ALWAYS = () => null;
export const LOOSE = ['heart', 'hour'];
/** What stays done between visits. rest is where he starts again. turned is the one big thing each of them can have done to it: the water let out, or the glass turned over */
export const fresh = () => ({ keys: 0, royal: false, doors: new Set(), done: new Set(), chests: new Set(), seen: new Set(), pots: new Set(), rest: '', won: false, turned: false });
export const store = (h) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k, v instanceof Set ? [...v] : v]));
export const restore = (o) => { const h = fresh(); for (const k in h) if (o?.[k] !== undefined) h[k] = h[k] instanceof Set ? new Set(o[k]) : o[k]; return h; };

/** id is its name in the save. hidden: chests that turn up once something's been done, { chest: what } */
export function makeDungeon({ id, M, hidden = {}, rules, small = false }, me, feel, move, base, h = fresh()) {
  let turnNow = 0, time = 0, room = null, wave = null, clear = 0, g; if (!M.RESTS[h.rest]) h.rest = M.first; const bossRoom = Object.keys(M.GUARDS).find((k) => M.GUARDS[k].boss), LAIR = M.ROOMS[bossRoom ?? M.first];
  const pots = M.POTS.map(([x, z], i) => ({ x, z, i, solid: [x, z, 0.36] })), doors = M.PASSAGES.filter((p) => p.door).map((p) => ({ ...p, open: h.doors.has(p.id), solid: p.up ? [p.x, p.z, M.HALF + 0.2, 0.45, 0] : [p.x, p.z, 0.45, M.HALF + 0.2, 0] })), door = Object.fromEntries(doors.map((d) => [d.id, d]));
  const bars = M.PASSAGES.flatMap((p) => (p.id === 'out' ? [] : [[p.a, p.from + 0.2], [p.b, p.to - 0.2]].map(([k, v]) => { const s = p.up ? [p.x, v, M.HALF + 0.2, 0.22, 0] : [v, p.z, 0.22, M.HALF + 0.2, 0]; s.off = true; return { room: k, x: s[0], z: s[1], up: p.up, solid: s }; })));
  const boxes = {}; for (const [k, [x, z]] of Object.entries(M.CHESTS)) boxes[k] = { k, x, z, open: h.chests.has(k), here: h.chests.has(k) || (!LOOSE.includes(k) && (!hidden[k] || h.done.has(hidden[k]))), solid: [x, z, 0.5, 0.36, 0] }; if (!small && boxes.heart && h.won && !h.chests.has('hour')) boxes[h.chests.has('heart') ? 'hour' : 'heart'].here = true;

  const D = { id, M, h, me, door, doors, bars, boxes, pots, get g() { return g; }, get room() { return room; }, get wave() { return wave; }, get time() { return time; } }, box = (s, [x, z, a, b], w) => { const u = s.x - x, v = s.z - z, cu = Math.max(-a, Math.min(a, u)), cv = Math.max(-b, Math.min(b, v)); if (cu === u && cv === v) { if (a - Math.abs(u) < b - Math.abs(v)) s.x = x + Math.sign(u || 1) * (a + w); else s.z = z + Math.sign(v || 1) * (b + w); } else { const eu = u - cu, ev = v - cv, d = Math.hypot(eu, ev); if (d < w) { s.x = x + cu + (eu / d) * w; s.z = z + cv + (ev / d) * w; } } };
  const news = (what, x, z, ...rest) => g.news.push([what, x, 0, z, ...rest]); let list = []; const sync = () => { list = [...M.SOLID, ...doors.filter((d) => !d.open).map((d) => d.solid), ...bars.filter((b) => !b.solid.off).map((b) => b.solid), ...Object.values(boxes).filter((b) => b.here && !LOOSE.includes(b.k)).map((b) => b.solid), ...pots.filter((p) => !h.pots.has(p.i) && !p.gone).map((p) => p.solid), ...(R.solids?.() ?? [])]; };
  Object.assign(D, { news, sync, box, bring: (...a) => bring(g, ...a), touch: (x, z, reach, wide) => { const s = g.s, d = Math.hypot(x - s.x, z - s.z); return d < reach && (d < 0.8 || Math.abs(wrap(Math.atan2(z - s.z, x - s.x) - s.face)) < wide); }, by: (x, z, r) => Math.hypot(x - g.s.x, z - g.s.z) < r, unlock: (k, how) => unlock(k, how), appear: (k) => appear(k), lose: (what) => lose(what), hurt: (n, x, z) => hurt(g, n, x, z, feel), done: (k) => { if (h.done.has(k)) return; h.done.add(k); for (const [c, what] of Object.entries(hidden)) if (what === k) appear(c); sync(); } });
  const R = rules(D), empty0 = R.empty ?? ALWAYS, /* true if there's nothing to stand on there just now */ hole = (x, z) => M.pit(x, z, (p) => !R.full?.(p)) < 0 && !R.pad?.(x, z), gap = (x, z) => M.pit(x, z, (p) => !R.full?.(p)), rise = (x, z) => R.rise?.(x, z) ?? 0;
  const land = { height: (x, z) => (M.hall(x, z) > 0.05 ? 4 : hole(x, z) ? DEEP : rise(x, z)), level: () => -99, made: () => 0 }, push = (s, f, w) => { for (let i = 0; i < 4; i++) { const e = f(s.x, s.z) + w; if (e <= 1e-4) break; const gx = f(s.x + 0.01, s.z) - f(s.x - 0.01, s.z), gz = f(s.x, s.z + 0.01) - f(s.x, s.z - 0.01), l = Math.hypot(gx, gz) || 1; s.x -= (gx / l) * e; s.z -= (gz / l) * e; } };
  const place = {
    land, glides: true, cells: new Map(), shut: (x, z) => (M.hall(x, z) > 0 ? 1 : -1), deck: () => undefined, top: (x, z) => rise(x, z), wet: (x, z, y) => R.wet?.(x, z, y) ?? -1, surface: (x, z) => R.surface?.(x, z) ?? 'stone', lava: R.lava,
    floor: (x, z, y) => (y < rise(x, z) - 0.75 || hole(x, z) ? DEEP : rise(x, z)), stand: (x, z) => !hole(x, z),
    bump(s) {
      const w = s.vy !== undefined && s.room === undefined ? WIDE : s.wide ?? 0.36; for (let round = 0; round < 2; round++) {
        for (const p of list) { if (Math.abs(p[0] - s.x) > 7 || Math.abs(p[1] - s.z) > 7) continue; if (p.length === 3) out(s, p[0], p[1], p[2] + w); else box(s, p, w); }
        push(s, s.room ? (x, z) => M.inRoom(s.room, x, z) : M.hall, w); if (s.room && gap(s.x, s.z) < 0.5 && !s.over) for (const p of M.PITS) if (!R.full?.(p)) box(s, p, 0.5);
      }
    },
  };
  const all = Object.values(M.ROOMS), xs = all.flatMap((r) => [r.x - r.w / 2, r.x + r.w / 2]), zs = all.flatMap((r) => [r.z - r.d / 2, r.z + r.d / 2]), x0 = Math.floor(Math.min(...xs)) - 2, x1 = Math.ceil(Math.max(...xs)) + 2, z0 = Math.floor(Math.min(...zs)) - 2, z1 = Math.ceil(Math.max(...zs)) + 6, [sx, sz] = M.RESTS[h.rest];
  g = begin(place, { x: (x0 + x1) / 2, z: (z0 + z1) / 2, wide: x1 - x0, deep: z1 - z0, dry: () => false, springs: M.SPRINGS, fence: true }, { x: sx, z: sz, face: -Math.PI / 2 }); g.tuned = feel; g.camps = []; g.bare = new Uint8Array(g.W * g.H); for (let k = 0; k < g.bare.length; k++) { const [x, z] = spot(g, k); g.bare[k] = M.hall(x, z) > -0.15 || M.pit(x, z) < 0.2 ? 1 : 0; }
  const here = () => g.foes.filter((f) => f.st !== 'dead' && f.st !== 'beaten' && f.st !== 'leave'), fit = () => { apply(me, g, feel, move, base); /* ceilings: the springs stay on his feet, but a roll's a roll in here */ if (move.springs) { move.rollLength = base.move.rollLength; move.springs = false; } }; if (h.chests.has('hour') || h.chests.has('heart')) me.dungeons.add(id); fit(); g.hp = g.full; g.lair = { x: LAIR.x, z: LAIR.z, wide: LAIR.w, deep: LAIR.d, edge: (x, z) => M.inRoom(bossRoom ?? M.first, x, z) }; sync();

  // ---- Doors and rooms
  const unlock = (k, how) => { const d = door[k]; if (d.open) return; d.open = true; h.doors.add(k); sync(); news('door', d.x, d.z, k, how ?? d.door); };
  const appear = (k) => { const b = boxes[k]; if (b.here) return; b.here = true; b.t = 0; sync(); if (!LOOSE.includes(k) && Math.hypot(g.s.x - b.x, g.s.z - b.z) < 1.2) g.s.z += 1.2; news('appear', b.x, b.z, k); };
  const lock = (k, on) => { let any = false; for (const b of bars) if (b.room === k && b.solid.off === on) { b.solid.off = !on; any = true; } if (any) { sync(); const q = M.ROOMS[k]; news(on ? 'bars' : 'free', q.x, q.z, k); } };
  const beaten = (k) => { lock(k, false); wave = null; D.done(k); if (bossRoom && k === bossRoom) { h.won = true; if (boxes.heart) appear('heart'); } R.beaten?.(k); if (M.RESTS[k]) h.rest = k; news('cleared', M.ROOMS[k].x, M.ROOMS[k].z, k); };
  const fill = (k) => { const G = M.GUARDS[k], q = M.ROOMS[k]; if (G.boss) { const f = bring(g, G.boss, q.x + G.at[0], q.z + G.at[1]); f.champ = G.boss; f.room = k; f.big = G.big; lock(k, true); wave = k; news('boss', q.x, q.z, G.boss); return; } (G.waves?.[turnNow] ?? G.who).forEach(([w, x, z], i) => { const f = bring(g, w, q.x + x, q.z + z, M.tough); f.room = k; if (G.champ?.[i]) f.champ = G.champ[i]; f.over = FLYING.has(w); if (w === 'big') f.big = 1.5; }); wave = k; if (G.shut) lock(k, true); };
  const empty = () => { turnNow = 0; g.foes.length = 0; g.shots.length = 0; if (wave) lock(wave, false); wave = null; empty0(); };
  const enter = (k) => { room = k; h.seen.add(k); if (M.RESTS[k] && (!M.GUARDS[k]?.shut || h.done.has(k))) h.rest = k; news('room', M.ROOMS[k].x, M.ROOMS[k].z, k); clear = 0; R.enter?.(k); };

  // ---- What a swing, a swish and an acorn do to things
  const smash = (p) => { if (p.gone || h.pots.has(p.i)) return; p.gone = true; h.pots.add(p.i); sync(); news('pot', p.x, p.z); if (g.hp < g.full && p.i % 2 === 0) g.hearts.push({ x: p.x, z: p.z, y: 0, t: 0 }); else { const n = 2 + (p.i % 3); me.buttons += n; news('coins', p.x, p.z, n); } };
  g.onSwing = (a, spin, reach) => { for (const p of pots) if (D.touch(p.x, p.z, reach + 0.35, spin ? 4 : 1.1)) smash(p); R.swing?.(reach, spin ? 4 : 1.1); }; g.onSwish = (c, reach) => { for (const p of pots) if (D.touch(p.x, p.z, reach, 1.22)) smash(p); R.swish?.(c, reach); };
  g.onShot = (q) => { for (const p of pots) if (!p.gone && !h.pots.has(p.i) && Math.hypot(p.x - q.x, p.z - q.z) < 0.92) { smash(p); return true; } return !!R.shot?.(q); }; g.targets = () => R.targets?.() ?? [];

  /** Whatever he could press the button for */
  function near() {
    for (const b of Object.values(boxes)) if (b.here && !b.open && !b.wait && D.by(b.x, b.z, b.k === 'hour' ? 1.5 : 1.25)) return { kind: LOOSE.includes(b.k) ? b.k : 'chest', id: b.k, x: b.x, z: b.z, words: { hour: 'Take the hour', heart: 'Take the heart' }[b.k] ?? 'Open' };
    if (small && h.chests.has('prize') && !M.house && D.by(...M.CHESTS.prize, 1.7)) return { kind: 'leave', x: M.CHESTS.prize[0], z: M.CHESTS.prize[1], words: 'Go outside' }; if (h.chests.has('hour') && D.by(...M.CHESTS.hour, 1.6)) return { kind: 'leave', x: M.CHESTS.hour[0], z: M.CHESTS.hour[1], words: 'Go outside' };
    for (const d of doors) if (!d.open && ['key', 'royal', 'bolt'].includes(d.door) && D.by(d.x, d.z, 2.3)) return { kind: 'lock', id: d.id, x: d.x, z: d.z, words: d.door === 'bolt' ? (g.s.z < d.z ? 'Draw the bolt' : 'Try the door') : (d.door === 'royal' ? h.royal : h.keys) ? 'Unlock' : 'Try the door' };
    const n = R.near?.(); if (n) return n; if (D.by(M.EXIT.x, M.EXIT.z, 2.2)) return { kind: 'leave', x: M.EXIT.x, z: M.EXIT.z, words: 'Go outside' }; return null;
  }
  /** Does it. Gives back what the page has to say, if anything */
  function act() {
    const n = near(); if (!n) return null;
    if (n.kind === 'chest' || LOOSE.includes(n.kind)) { const b = boxes[n.id]; b.open = true; b.opened = time; h.chests.add(n.id); if (small) { news('chest', b.x, b.z, n.id); return n; } if (n.kind === 'hour') return n; if (n.kind === 'heart') { me.dungeons.add(id); fit(); g.hp = g.full; appear('hour'); return n; } const [k, many = 1] = M.HOLDS[n.id]; if (k === 'key') h.keys++; else if (k === 'royal') h.royal = true; else if (k === 'petal') { me.petals++; fit(); g.hp = Math.min(g.full, g.hp + 2); } else if (k === 'buttons') me.buttons += many; else { me.gear.add(k); fit(); sync(); } news('chest', b.x, b.z, n.id); return { ...n, gives: [k, many] }; }
    if (n.kind === 'lock') { const d = door[n.id], ok = d.door === 'bolt' ? g.s.z < d.z : d.door === 'royal' ? h.royal : h.keys > 0; if (!ok) { news('locked', d.x, d.z, d.door); return { ...n, shut: true, door: d.door }; } if (d.door === 'key') h.keys--; unlock(d.id); return { ...n, shut: false }; }
    return R.act?.(n) ?? n;
  }

  const lose = (what) => { if (g.immortal) { news(what, g.s.x, g.s.z); return; } g.hp -= 1; g.safe = 1; g.stung = true; g.news.push(['ouch', g.s.x, 0.8, g.s.z, 1]); if (g.hp <= 0) { g.hp = 0; g.out = 1.7; g.coat = null; g.news.push(['down', g.s.x, 0, g.s.z]); } };
  function tick(dt) {
    const s = g.s; time += dt; const k = M.roomAt(s.x, s.z); if (k && k !== room && M.inRoom(k, s.x, s.z) < -0.9) enter(k);
    if (room && !g.out && wave !== room && M.inRoom(room, s.x, s.z) < -1.7) { if (wave) empty(); if (M.GUARDS[room] && !h.done.has(room)) fill(room); } else if (wave && wave !== room && !g.out && !M.GUARDS[wave].shut) empty();
    if (wave && !g.out && !here().length) { if ((clear += dt) > (M.GUARDS[wave].waves ? 0.9 : 0.45)) { clear = 0; const k2 = wave; if (++turnNow < (M.GUARDS[k2].waves?.length ?? 0)) { fill(k2); news('more', M.ROOMS[k2].x, M.ROOMS[k2].z, turnNow); } else { turnNow = 0; beaten(k2); } } } else clear = 0;
    if (!s.rolling && !s.up && gap(s.x, s.z) > 0.55 && M.hall(s.x, s.z) < -0.5 && !R.unsure?.(s.x, s.z)) s.sure = [s.x, s.z]; if (s.y < FALL) { const [x, z] = s.sure ?? M.RESTS[M.first]; news('fell', s.x, s.z); Object.assign(s, { x, z, y: rise(x, z), vx: 0, vy: 0, vz: 0, up: false, air: 0, rolling: 0, leap: null, safe: [x, z, 0] }); g.act = null; g.safe = 0; if (g.hp > 0) lose('oops'); if (g.hp > 0) g.coat = null; g.kx = g.kz = 0; }
    R.tick?.(dt);
  }
  const again = () => { empty(); const [x, z] = M.RESTS[h.rest]; Object.assign(g.s, { x, z, y: 0, vx: 0, vz: 0, vy: 0, up: false, safe: [x, z, 0], sure: [x, z], face: -Math.PI / 2, rolling: 0, leap: null }); g.coat = null; g.act = null; g.kx = g.kz = 0; g.hearts.length = 0; for (const p of pots) { p.gone = false; h.pots.delete(p.i); } R.again?.(); sync(); room = null; news('again', x, z); };
  /** One slice of everything */
  function run(pushed, hits, holding, aim) { const o = g.out; step(g, pushed, hits, holding, aim, move, feel); if (o > 0 && g.out <= 0) again(); else tick(SLICE); }
  Object.assign(D, { R, place, near, act, run, fit, again, enter, hole, gap, bossRoom, boss: () => bossRoom && g.foes.find((f) => f.k === M.GUARDS[bossRoom].boss) }); return Object.defineProperty(D, 'safe', { get: () => !wave || !here().length });
}
const FLYING = new Set(['jelly', 'hornet', 'jackdaw', 'pilot', 'maestro', 'understudy']);
