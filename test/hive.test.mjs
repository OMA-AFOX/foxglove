// A computer player goes through the Great Hive from the front door to the last Golden Hour, using only the buttons a person has.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../sim/fight.js';
import { PLAN } from '../sim/feel.js';
import * as J from '../sim/journey.js';
import * as M from '../world/hive.js';
import { fresh, makeHive, restore, store } from '../sim/hive.js';

export function player({ seed = 91, gear = [], petals = 0, from, immortal = false } = {}) {
  const me = J.fresh(); for (const k of gear) me.gear.add(k); me.petals = petals; const feel = { ...F.PLAN }, move = { ...PLAN }, H = makeHive(me, feel, move, { feel: F.PLAN, move: PLAN }, from ?? fresh()), g = H.g; g.seed = seed; g.immortal = immortal; const log = { lost: 0, downs: 0, t: 0, news: {}, rooms: {}, marks: [] }; let cool = 0, sw = 0;
  const spots = [[M.ROOMS.drip.x + 6.2, M.ROOMS.drip.z + 0.2], ...M.RAFTS, [M.ROOMS.drip.x - 6.2, M.ROOMS.drip.z - 0.6], [M.ROOMS.drip.x - 6.2, M.ROOMS.drip.z + 2.2]], hops = (x, z) => spots.some(([a, b], i) => spots.some(([c, d], j) => { const l = Math.hypot(c - a, d - b); if (j <= i || l > 3.25) return false; const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / (l * l))); return Math.hypot(a + (c - a) * t - x, b + (d - b) * t - z) < 0.45; })), S = 0.5, key = (i, j) => i * 1000 + j, free = (x, z) => { if (M.hall(x, z) > -0.42 || (M.pit(x, z) < 0.35 && !hops(x, z) && !(M.inRoom('drip', x, z) < 0 && M.pit(x, z) > 0))) return false; const p = { x, z, y: 0, vy: 0, up: false }; H.place.bump(p); return Math.hypot(p.x - x, p.z - z) < 0.12; };
  const slice = (push = { x: 0, z: 0 }, hits = {}, hold = false, aim) => { H.run(push, hits, hold, aim); log.t += 1 / 120; for (const n of g.news.splice(0)) { log.news[n[0]] = (log.news[n[0]] ?? 0) + 1; if (n[0] === 'ouch') { log.lost += n[4]; log.rooms[H.room] = (log.rooms[H.room] ?? 0) + n[4]; } if (n[0] === 'down') { log.downs++; log.marks.push(`down in ${H.room} ${log.t.toFixed(0)}s`); } if (n[0] === 'room') log.marks.push(`${n[4]} ${log.t.toFixed(0)}`); } g.s.news.length = 0; };
  const wait = (s, ...a) => { for (let i = 0; i < s * 120; i++) slice(...a); };
  /** A way there round everything solid, on half-metre squares */
  const route = (x, z, near) => { const a = [Math.round(g.s.x / S), Math.round(g.s.z / S)], seen = new Map([[key(...a), null]]), q = [a]; for (let n = 0; n < q.length; n++) { const [i, j] = q[n]; if (Math.hypot(i * S - x, j * S - z) <= near) { const path = []; let c = q[n]; while (c) { path.unshift([c[0] * S, c[1] * S]); c = seen.get(key(...c)); } return path; } for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = [i + u, j + v]; if (seen.has(key(...k)) || !free(k[0] * S, k[1] * S) || (u && v && (!free((i + u) * S, j * S) || !free(i * S, (j + v) * S)))) continue; seen.set(key(...k), [i, j]); q.push(k); } } return null; };
  const foes = () => g.foes.filter((f) => f.st !== 'dead');
  function fight(secs = 90) {
    const end = log.t + secs; while (foes().length && log.t < end) {
      const s = g.s, list = foes().sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z)), f = list.find((q) => !F.shelled(q) && !F.under(q)) ?? list[0], dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz) || 1, R = F.of(f).r, hits = {}; let push = { x: dx / d, z: dz / d }; cool -= 1 / 120; sw -= 1 / 120;
      const scary = list.find((q) => { const e = Math.hypot(q.x - s.x, q.z - s.z), o = F.of(q); return F.rolls(q) ? q.st === 'strike' && e < 2.6 : ['warn', 'strike'].includes(q.st) && e < o.reach + o.dash * 0.6 + 0.4; });
      if (scary && cool <= 0) { const a = scary.face, sd = Math.sign(Math.cos(a) * (s.z - scary.z) - Math.sin(a) * (s.x - scary.x)) || 1; push = { x: -Math.sin(a) * sd, z: Math.cos(a) * sd }; hits.roll = true; cool = 0.62; } else if (cool > 0.3) push = undefined; else if (F.rolls(f) && !['open', 'rest', 'stun'].includes(f.st)) { push = d < 4.2 ? { x: -dx / d, z: -dz / d } : { x: -dz / d * 0.5, z: dx / d * 0.5 }; if (['rest', 'come'].includes(f.st) && d < 1.6 + R && sw <= 0) { hits.sword = true; sw = 0.26; } } else if (d < 1.45 + R) { push = { x: dx / d * 0.2, z: dz / d * 0.2 }; if (sw <= 0) { hits.sword = true; sw = 0.26; } }
      slice(push ?? { x: 0, z: 0 }, hits); if (g.out > 0) return false;
    } wait(0.6); return !foes().length;
  }
  function go(x, z, near = 0.7, { brave = false, until } = {}) {
    let path = route(x, z, near), stuck = 0, tries = 0; while (path && Math.hypot(g.s.x - x, g.s.z - z) > near) { if (until?.()) return true; if (g.out > 0) return false; if (!brave && foes().length && H.wave === H.room && H.wave !== 'throne') { if (!fight()) return false; path = route(x, z, near); continue; } while (path.length > 1 && Math.hypot(path[0][0] - g.s.x, path[0][1] - g.s.z) < 0.42) path.shift(); const [a, b] = path[0], d = Math.hypot(a - g.s.x, b - g.s.z) || 1, ox = g.s.x, oz = g.s.z; slice({ x: (a - g.s.x) / d, z: (b - g.s.z) / d }); if (Math.hypot(g.s.x - ox, g.s.z - oz) > 0.8) { path = route(x, z, near); continue; } if (Math.hypot(g.s.x - ox, g.s.z - oz) < 0.004) stuck++; if (stuck > 60) { stuck = 0; path = route(x, z, near); if (++tries > 40) return false; } if (path?.length === 1 && Math.hypot(path[0][0] - g.s.x, path[0][1] - g.s.z) < 0.15) { if (Math.hypot(g.s.x - x, g.s.z - z) <= near + 0.3) return true; path = route(x, z, near); } }
    return !!path;
  }
  const look = (x, z) => { const s = g.s, a = Math.atan2(z - s.z, x - s.x); for (let i = 0; i < 12; i++) slice({ x: Math.cos(a) * 0.18, z: Math.sin(a) * 0.18 }); }, tail = (x, z) => { look(x, z); slice({ x: 0, z: 0 }, { tail: true }); wait(0.42); }, press = () => { const r = H.act(); slice(); return r; }, spring = (kind) => M.SPRINGS.filter((q) => q[0] === kind).sort((a, b) => Math.hypot(a[1] - g.s.x, a[2] - g.s.z) - Math.hypot(b[1] - g.s.x, b[2] - g.s.z))[0];
  const dipIn = (kind, [k, x, z, r] = spring(kind)) => { for (let i = 0; i < 4 && g.coat?.kind !== kind; i++) { if (!go(x, z, r - 0.25)) return false; tail(x, z); } return g.coat?.kind === kind; }, shoot = (x, z) => { const a = Math.atan2(z - g.s.z, x - g.s.x); slice({ x: 0, z: 0 }, { sling: true }, false, a); wait(0.75); }, take = (k) => { const b = H.boxes[k]; if (b.open) return true; return go(b.x, b.z, 1.15) && !!press(); };
  return { H, g, me, log, slice, wait, go, fight, foes, tail, press, dipIn, shoot, take, look, route };
}

/** The whole thing, a step at a time. Each step can be tried again if he's been knocked out in the middle of it */
export function finish(p, stop) {
  const { H, g, me } = p, h = H.h, D = (k) => H.door[k], steps = [
    ['the pantry', () => h.done.has('pantry'), () => p.go(M.ROOMS.pantry.x, M.ROOMS.pantry.z) && p.fight()],
    ['the candles', () => H.boxes.key1.here, () => { const [, x, z] = M.SPRINGS[2]; if (!p.go(x, z, 1.4) || !p.dipIn('fire')) return; for (const q of H.wicks) { if (!p.go(q.x, q.z, 1.2)) return; if (g.coat?.kind !== 'fire' && !(p.dipIn('fire') && p.go(q.x, q.z, 1.2))) return; p.tail(q.x, q.z); } }],
    ['the first key', () => H.boxes.key1.open, () => p.take('key1')],
    ['the wax door', () => D('wax').open, () => { if (!p.dipIn('fire', M.SPRINGS[2])) return; const [a, b] = H.draughts, calm = (q) => { for (let i = 0; i < 700; i++) { const t = (H.time + q.late) % (M.BLOW + M.CALM); if (t > M.BLOW && t < M.BLOW + 0.5) return; p.slice(); } }; if (!p.go(a.x - 2.2, a.z, 0.5)) return; calm(a); if (!p.go(b.x, b.z + 1.9, 0.5)) return; calm(b); p.go(D('wax').x, D('wax').z + 2, 0.6); p.tail(D('wax').x, D('wax').z); p.wait(1.5); }],
    ['the second key', () => H.boxes.key2.open, () => { for (let i = 0; i < 40 && !H.stack.gone; i++) { if (!p.go(H.stack.x - 1.3, H.stack.z + 1, 0.6, { brave: true })) return; for (let n = 0; n < 900 && !H.stack.gone && !g.out; n++) { const f = p.foes()[0], s = g.s; if (f?.st === 'strike' && Math.hypot(f.x - s.x, f.z - s.z) < 2.8) { p.slice({ x: 0, z: s.z > H.stack.z ? -1 : 1 }, { roll: true }); p.wait(0.4); } else p.slice(); } } return p.take('key2'); }],
    ['the west door', () => D('key1').open, () => p.go(D('key1').x, D('key1').z, 1.9) && p.press()],
    ['over the drips', () => g.s.x < M.ROOMS.drip.x - 6.2 || h.seen.has('smoke'), () => p.go(M.ROOMS.drip.x - 7.4, M.ROOMS.drip.z + 1.6, 0.8, { brave: true }) && p.fight()],
    ['the ledge', () => H.boxes.ledge.open, () => p.take('ledge')],
    ['the smokers', () => H.swarm.calm, () => { if (!p.go(M.ROOMS.smoke.x + 6, M.ROOMS.smoke.z)) return; if (!p.dipIn('fire')) return; for (const q of H.smokers) { if (!p.go(q.x, q.z, 1.3)) return; if (g.coat?.kind !== 'fire' && !(p.dipIn('fire') && p.go(q.x, q.z, 1.3))) return; p.tail(q.x, q.z); } }],
    ['the barracks door', () => D('key2').open, () => p.go(D('key2').x, D('key2').z, 1.9) && p.press()],
    ['the brothers', () => h.done.has('barracks'), () => p.go(M.ROOMS.barracks.x, M.ROOMS.barracks.z + 3, 1) && p.fight()],
    ['the sling', () => me.gear.has('sling'), () => p.take('sling')],
    ['the wheels', () => H.boxes.royal.open, () => { const [, x, z] = M.SPRINGS[5]; if (!p.go(x, z, 1.5)) return; if (!p.dipIn('honey', M.SPRINGS[5])) return; const W = M.WHEELS; for (let i = 0; i < 3 && !(H.rings[0].held > 0 && H.rings[1].held > 0); i++) { if (!H.rings[0].held) p.shoot(W.x, W.z); const o = H.rings[0]; if (o.held > 0) { const a = o.at; if (p.go(W.x + Math.cos(a) * 6.4, W.z + Math.sin(a) * 6.4, 0.4)) p.shoot(W.x, W.z); } } p.go(W.x, W.z, 1.1); p.press(); }],
    ['the bells', () => D('bells').open, () => { for (const b of H.bells) { if (!p.go(b.x, b.z + 3.4, 0.7)) return; p.shoot(b.x, b.z); } p.wait(1.2); }],
    ['the royal stair', () => h.done.has('stair'), () => p.go(M.ROOMS.stair.x, M.ROOMS.stair.z + 2) && p.fight()],
    ['the tune', () => H.boxes.petal.here, () => { for (const i of M.TUNE) { const c = H.cradles[i]; if (!p.go(c.x, c.z, 1.2)) return; p.press(); p.wait(0.3); } p.wait(1); }],
    ['the petal', () => H.boxes.petal.open, () => p.take('petal')],
    ['the royal door', () => D('royal').open, () => p.go(D('royal').x, D('royal').z, 1.9) && p.press()],
    ['the Baroness', () => h.won, () => lady(p)],
    ['the new heart', () => H.boxes.heart.open, () => p.take('heart')],
    ['the hour', () => H.boxes.hour.open, () => p.take('hour')],
  ];
  for (const [name, done, act] of steps) { for (let i = 0; i < 9 && !done(); i++) { if (g.out > 0) p.wait(1.9); act(); if (g.out > 0) p.wait(1.9); } assert.ok(done(), `stuck at ${name}, in ${H.room}, after ${p.log.t.toFixed(0)}s. ${p.log.marks.slice(-4).join(', ')} at ${(g.s.x - M.OX).toFixed(1)},${(g.s.z - M.OZ).toFixed(1)}`); p.log.marks.push(`[${name} ${p.log.t.toFixed(0)}]`); if (stop === name) return; }
}
/** Honey on the floor first, smoke next, and then her own wax */
export function lady(p, secs = 260) {
  const { H, g } = p, R = M.ROOMS.throne, end = p.log.t + secs; if (!p.go(R.x, R.z + 5, 1)) return; p.wait(0.3); let cool = 0, sw = 0, goal = null, tails = 0;
  while (!H.h.won && p.log.t < end && g.out <= 0) {
    const s = g.s, f = p.foes().find((q) => q.k === 'baroness'); if (!f) { p.slice(); continue; } const dx = f.x - s.x, dz = f.z - s.z, d = Math.hypot(dx, dz) || 1, soft = ['stuck', 'cough', 'daze'].includes(f.st); cool -= 1 / 120; sw -= 1 / 120; tails -= 1 / 120; const hits = {}; let push = { x: 0, z: 0 }; const to = (x, z, n = 0.4) => { const e = Math.hypot(x - s.x, z - s.z); if (e > n) { push = { x: (x - s.x) / e, z: (z - s.z) / e }; return false; } return true; };
    const wasp = p.foes().find((q) => q.k === 'hornet' && Math.hypot(q.x - s.x, q.z - s.z) < 1.9);
    if (soft) { if (d > 1.9) to(f.x, f.z); else { push = { x: dx / d * 0.3, z: dz / d * 0.3 }; if (sw <= 0) { hits.sword = true; sw = 0.26; } } }
    else if (f.st === 'dive' && d < 3.4 && cool <= 0) { push = { x: -Math.sin(f.way), z: Math.cos(f.way) }; hits.roll = true; cool = 0.7; }
    else if (cool > 0.3) push = { x: 0, z: 0 };
    else if (g.shots.some((q) => q.slab && q.by !== 'fox' && Math.hypot(q.x - s.x, q.z - s.z) < 2.3)) { if (tails <= 0 && !g.coat) { hits.tail = true; tails = 0.4; } else if (sw <= 0) { hits.sword = true; sw = 0.3; const q = g.shots.find((o) => o.slab); push = { x: (q.x - s.x) * 0.3, z: (q.z - s.z) * 0.3 }; } }
    else if (wasp) { push = { x: (wasp.x - s.x) * 0.25, z: (wasp.z - s.z) * 0.25 }; if (sw <= 0) { hits.sword = true; sw = 0.26; } }
    else if (f.phase === 2) { const q = H.lairs[0], [, a, b] = M.SPRINGS[9]; if (q.lit > 1.5) to(q.x + 1, q.z + 1.6, 0.6); else if (g.coat?.kind !== 'fire') { if (to(a + 0.6, b + 1.1, 0.5) && tails <= 0) { hits.tail = true; tails = 0.45; } } else if (to(q.x + 0.5, q.z + 0.9, 0.5) && tails <= 0) { p.tail(q.x, q.z); tails = 0.2; } }
    else if (f.phase === 1) { const [, a, b] = M.SPRINGS[7]; if (g.coat?.kind !== 'honey') { if (to(a + 1.1, b, 0.45) && tails <= 0) { hits.tail = true; tails = 0.45; } } else { const k = [...g.live].filter((c) => g.honey[c] > 2).length; if (k < 12) { if (to(R.x - 5, R.z + 3, 0.6) && tails <= 0) { p.tail(f.x, f.z); tails = 0.2; } } else { const a2 = Math.atan2(f.z - (R.z + 3), f.x - (R.x - 5)); to(R.x - 5 - Math.cos(a2) * 1.1, R.z + 3 - Math.sin(a2) * 1.1, 0.4); } } }
    else if (g.coat) { if (tails <= 0) { hits.tail = true; tails = 0.45; } } else to(R.x, R.z + 5, 1);
    p.slice(push, hits);
  }
}

if (!process.env.QUIET) test('the Hive can be finished from start to end, and nobody needs luck', { timeout: 600000 }, () => {
  const out = []; for (const seed of [91, 7, 4242]) { const p = player({ seed }); finish(p); out.push(`${seed}: ${(p.log.t / 60).toFixed(1)} min, lost ${p.log.lost} halves, down ${p.log.downs}`); if (process.env.TELL) console.log(out.at(-1), JSON.stringify(p.log.rooms), p.log.marks.join(' | ')); assert.ok(p.H.h.won && p.H.h.chests.has('hour')); assert.equal(J.hearts(p.me), 5); assert.equal(p.g.full, 10); assert.equal(p.g.hp, 10); }
});

test('he can stop anywhere and carry on from there', { timeout: 600000 }, () => {
  for (const stop of ['the candles', 'the second key', 'the smokers', 'the brothers', 'the wheels', 'the royal stair', 'the royal door']) { const p = player({ immortal: true }); finish(p, stop); const q = player({ immortal: true, gear: [...p.me.gear], from: restore(JSON.parse(JSON.stringify(store(p.H.h)))) }); finish(q); assert.ok(q.H.h.won, stop); }
});
test('nothing opens before it should', () => {
  const p = player({ immortal: true }), { H } = p, shut = (k) => !p.route(M.ROOMS[k].x, M.ROOMS[k].z, 1); for (const k of ['hub', 'drip', 'sort', 'smoke', 'barracks', 'combs', 'stair', 'nursery', 'throne']) assert.ok(shut(k), k);
  finish(p, 'the wax door'); for (const k of ['drip', 'smoke', 'barracks', 'stair', 'throne']) assert.ok(shut(k), k); assert.ok(!shut('sort')); assert.ok(!p.route(H.boxes.key2.x, H.boxes.key2.z, 1), 'the jars are in the way'); finish(p, 'the west door'); assert.ok(shut('barracks')); finish(p, 'the wheels'); assert.ok(shut('stair')); finish(p, 'the bells'); assert.ok(shut('throne'));
});
test('an acorn goes a fair way, carries what’s on his tail, and needs the sling', () => {
  const p = player({ immortal: true }), { g, H } = p; H.fit(); p.slice({ x: 0, z: 0 }, { sling: true }, false, -1.57); assert.equal(g.shots.length, 0); p.me.gear.add('sling'); H.fit(); g.coat = { kind: 'honey', n: 5, left: 99 }; p.slice({ x: 0, z: 0 }, { sling: true }, false, -1.57); assert.equal(g.shots.length, 1); assert.equal(g.shots[0].coat, 'honey'); assert.equal(g.coat.n, 4); const z = g.shots[0].z; let far = 0; for (let i = 0; i < 120; i++) { p.slice(); if (g.shots[0]) far = z - g.shots[0].z; } assert.ok(far > 6 && !g.shots.length, `${far}`);
});
