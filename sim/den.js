// What goes on in the burrows: lamps to light before the first one goes out, static to carry, slabs to step on once each, blades, and
// one lot of monsters after another. Doors, chests and the rest are in sim/dungeon.js.
import { makeDungeon } from './dungeon.js';
import { ROUNDS, make } from '../world/dens.js';

function rules(D) {
  const { M, h } = D, lamps = M.LAMPS.map((p, i) => ({ ...p, i, lit: 0 })), posts = M.POSTS.map((p, i) => ({ ...p, i, lit: 0 })), slabs = M.SLABS.map((p) => ({ ...p, on: false })), blades = M.BLADES.map(([x, z, ax, az, every, late], i) => ({ x0: x, z0: z, x, z, ax, az, every, late, i })); let on = null, off = 0;
  const light = (list, p, k, news) => { const was = p.lit > 0; p.lit = M.HELD[k]; if (!was) D.news(news, p.x, p.z, p.i); if (!h.done.has(k) && list.every((q) => q.lit > 0)) { D.done(k); D.news('circuit', p.x, p.z, k, list.map((q) => [q.x, q.z])); } };
  const clear = (x, z) => { for (const q of slabs) q.on = false; on = null; off = 0; D.news('wrong', x, z); };
  return {
    lamps, posts, slabs, blades, get on() { return on; }, surface: () => (M.house ? 'wood' : 'stone'),
    swish(c, reach) { if (c === 'fire') for (const p of lamps) if (D.touch(p.x, p.z, reach + 0.5, 1.4)) light(lamps, p, 'lamps', 'lamplit'); if (c === 'spark') for (const p of posts) if (D.touch(p.x, p.z, reach + 0.5, 1.4)) light(posts, p, 'posts', 'sparked'); },
    shot(q) { for (const p of lamps) if (Math.hypot(p.x - q.x, p.z - q.z) < 0.9) { if (q.coat === 'fire') light(lamps, p, 'lamps', 'lamplit'); return true; } for (const p of posts) if (Math.hypot(p.x - q.x, p.z - q.z) < 0.92) { if (q.coat === 'spark') light(posts, p, 'posts', 'sparked'); return true; } return false; }, targets: () => [...lamps, ...posts].filter((p) => p.room === D.room && !(p.lit > 0)),
    near() { for (const p of M.folk) if (D.by(p.x, p.z, 3.1)) return { kind: 'talk', id: p.id, x: p.x, z: p.z, words: 'Talk' }; return null; }, act: (n) => n,
    again() { for (const p of [...lamps, ...posts]) p.lit = 0; for (const q of slabs) q.on = false; on = null; },
    tick(dt) {
      const s = D.g.s; for (const [k, list] of [['lamps', lamps], ['posts', posts]]) for (const p of list) { if (h.done.has(k)) p.lit = 1; else if (p.lit > 0 && (p.lit -= dt) <= 0) { p.lit = 0; D.news('fizzled', p.x, p.z, p.i); } }
      if (slabs.length && !h.done.has('slabs')) {
        const q = slabs.find((p) => Math.abs(p.x - s.x) < 0.58 && Math.abs(p.z - s.z) < 0.58), close = slabs.some((p) => Math.abs(p.x - s.x) < 1.15 && Math.abs(p.z - s.z) < 1.15); if (q && q !== on) { off = 0; if (q.on) { clear(q.x, q.z); q.on = true; on = q; } else { q.on = true; on = q; const n = slabs.filter((p) => p.on).length; D.news('slab', q.x, q.z, n / slabs.length); if (n === slabs.length) { D.done('slabs'); D.news('circuit', q.x, q.z, 'slabs', slabs.map((p) => [p.x, p.z])); } } } else if (!close && on) { if ((off += dt) > 0.25) clear(on.x, on.z); } else off = 0;
      } else for (const q of slabs) q.on = true;
      for (const q of blades) { const a = ((D.time + q.late) / q.every) * 6.2832; q.k = Math.sin(a); q.x = q.x0 + q.ax * q.k; q.z = q.z0 + q.az * q.k; const m = Math.sign(Math.cos(a)); if (Math.hypot(s.x - q.x, s.z - q.z) < 0.85 && D.hurt(1, q.x - (q.ax ? m : 0), q.z - (q.az ? m : 0))) D.news('sliced', s.x, s.z); }
      for (const [id, k] of Object.entries(M.OPENS)) if (h.done.has(k) && !D.door[id].open && (h.wait = (h.wait ?? 0.9) - dt) <= 0) D.unlock(id, 'gate');
    },
  };
}
/** tough is how much harder the monsters are in this part of the valley */
export function makeDen(id, me, feel, move, base, tough) { const M = make(id); return makeDungeon({ id, M: { ...M, tough }, hidden: M.hidden, rules, small: true }, me, feel, move, base); }
export { ROUNDS };
