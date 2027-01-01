// The Souldier's shore. His fire's the only thing on it. The rest is in sim/dungeon.js.
import * as M from '../world/shore.js';
import { makeDungeon } from './dungeon.js';
function rules(D) {
  return { surface: () => 'sand', enter() { D.g.trails ??= []; }, again() { D.g.trails = []; }, empty() { D.g.trails = []; }, near: () => (D.h.won && D.by(...M.SWORD, 2) ? { kind: 'sword', x: M.SWORD[0], z: M.SWORD[1], words: 'Go back' } : null),
    tick(dt) { const g = D.g, s = g.s; for (const q of g.trails ?? []) { q.left -= dt; q.age = (q.age ?? 0) + dt; if (q.age > 0.35 && g.coat?.kind !== 'soul' && Math.hypot(q.x - s.x, q.z - s.z) < 0.62) D.hurt(1, q.x, q.z); } if (g.trails?.length) g.trails = g.trails.filter((q) => q.left > 0); } };
}
export const makeShore = (me, feel, move, base, h) => makeDungeon({ id: 'shore', M, rules }, me, feel, move, base, h);
