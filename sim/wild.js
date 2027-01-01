// Who lives where, and when. Camps wake up as he comes near and settle down again once he's gone.
import { COLS, HAVENS, TINDER, area, middle, square } from '../world/plan.js';
import { FOES, begin, bring } from './fight.js';
import { CHAMPIONS, CHESTS, country, tougher } from './journey.js';

const J = 'jackdaw', G = 'guard', R = 'rattler', H = 'hornet', C = 'potcrab', S = 'sporeling', K = 'conker', A = 'adder', E = 'cinder', N = 'snowman';
/** [first camp by day, second camp by day, by night]. The badgers only get up after dark, and only in the green country */
export const LIVES = {
  D4: [[J, J], [J], [R, R]], C4: [[J, J], [G], [R, R]], E4: [[J, J], [J, J], [R, R]], D5: [[J], [], [R, R]], C5: [[], [], [R, R]], E5: [[G, J], [], [R]], F4: [[J, H], [H, H], [R]], F5: [[H, H], [J, J], [R]], G5: [[H, H], [H], []], G4: [[H, H, H], [G, H], []], F6: [[J, J], [K], [R, R]], E7: [[J, J], [], [R]], E6: [[], [], [R, R]], C7: [[C, C], [], [R]], B7: [[C], [], []], C6: [[J], [], [R]],
  A4: [[C, C], [], []], A5: [[C, C], [], []], A6: [[C, C, C], [], []], B4: [[J, J], [C, C], [R]], B5: [[C, C], [], []], B6: [[C, C], [C], [R]], F7: [[S, S], [S], []], G6: [[S, S, S], [S, S], []], G7: [[S, S], [S, S], []], H6: [[J], [], [R, R, R]], H4: [[J, J], [G, J], [R]], H5: [[G, G, J], [J, J, J], []],
  F3: [[K, K], [K], [R]], G3: [[K, J], [K, K], [R]], E3: [[J, J], [], []], D3: [[G, J], [], []], C3: [[J, J], [G], [R, R]], B3: [[J, J], [J], []], H3: [[G, G], [J, J, J], []], B2: [[J, J], [], []], C2: [[G], [], []], D2: [[G, J], [J, J], []], E2: [[J, J], [G], []], G2: [[K, K], [G, G], []], C1: [[N], [N], []], D1: [[G, G], [N], []], E1: [[N, N], [N], []], F1: [[N, N], [N, N], []], G1: [[N], [N], []],
  I4: [[A, A], [A], []], J4: [[A], [], []], K4: [[A, A], [A], []], I5: [[A, A], [A], []], J5: [[A], [], []], K5: [[A], [G, G], []], I6: [[A], [], []], J6: [[A, A, A], [A], []], K6: [[A, A], [A, A], []], I7: [[C, C], [], []], J7: [[C, C], [C], []], K7: [[A], [C], []],
  I1: [[E], [E], []], J1: [[E, E], [], []], K1: [[E, E], [], []], I2: [[E, E], [E], []], J2: [[E], [E], []], K2: [[E, E], [E], []], I3: [[], [E], []], J3: [[E, E], [E], []], K3: [[E, E], [E], []],
};
export const haven = (x, z, m = 0) => HAVENS.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m);
export const tinder = (land) => (x, z) => TINDER.some(([a, b, p, q]) => ((x - a) / p) ** 2 + ((z - b) / q) ** 2 < 1 + 0.12 * Math.sin(x * 2.1 + z)) && land.made(x, z, 0) < 0.35 && land.made(x, z, 1) < 0.35;

/** Finds a clear spot for every camp, always the same one */
export function camps(place, chests = []) {
  let seed = 4177; const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647, all = [], fine = (x, z, r) => { const y = place.land.height(x, z); for (let i = 0; i < 9; i++) { const a = i ? x + Math.cos(i * 0.785) * r : x, b = i ? z + Math.sin(i * 0.785) * r : z, p = { x: a, z: b, y, up: false }; if (place.shut(a, b, y) > -0.05 || place.wet(a, b, y) > -0.03) return false; place.bump(p); if (Math.hypot(p.x - a, p.z - b) > 0.02) return false; } return true; };
  for (const [name, sets] of Object.entries(LIVES)) { const [mx, mz] = middle(name); sets.forEach((kinds, n) => { if (!kinds.length) return; for (let i = 0; i < 260; i++) { const x = mx + (roll() - 0.5) * 29, z = mz + (roll() - 0.5) * 29, r = i < 160 ? 1.7 : 0.9; if (haven(x, z, 5) || !fine(x, z, r) || chests.some((c) => Math.hypot(c.x - x, c.z - z) < (c.champ ? 9 : 4)) || all.some((c) => Math.hypot(c.x - x, c.z - z) < (n === 2 && c.when === 'day' ? 4 : i < 160 ? 11 : 6))) continue; if (kinds.includes(S) && area('swamp', x, z) < 0.5 || kinds.includes(N) && area('snow', x, z) < 0.5 || kinds.includes(E) && area('ash', x, z) < 0.6 || kinds.includes(A) && area('desert', x, z) < 0.6) continue; all.push({ x, z, square: name, kinds, when: n === 2 ? 'night' : 'day', on: false, left: 0, done: -1e9 }); return; } }); } for (const c of chests) if (c.champ && !c.den) { const [, k, times] = CHAMPIONS[c.champ]; all.push({ x: c.x, z: c.z + 1.7, square: c.square, kinds: [k], when: 'day', champ: c.champ, times, on: false, left: 0, done: -1e9 }); } return all;
}
/** The whole valley as one place to fight in */
export function wild(place, at, springs, journey = false) { const g = begin(place, { x: 176, z: 112, wide: 352, deep: 224, fence: false, dry: tinder(place.land), springs }, at); g.haven = haven; g.journey = journey; g.camps = camps(place, journey ? CHESTS : []); return g; }

/** Call a few times a second. dark is whether it's night. Beaten camps stay beaten for a day */
export function stir(g, dark) {
  const here = g.journey ? country(square(g.s.x, g.s.z)) : 'green'; g.harsh = ['desert', 'ash', 'heights', 'summit'].includes(here);
  for (const c of g.camps) {
    const d = Math.hypot(c.x - g.s.x, c.z - g.s.z), mine = c.on ? g.foes.filter((f) => f.camp === c) : null;
    if (c.on) { if (!mine.some((f) => f.st !== 'dead')) { c.on = false; c.done = g.time; g.news.push(['routed', g.s.x, g.s.y, g.s.z, c.square]); } else if (d > 40 && mine.every((f) => f.st === 'idle' || f.st === 'back' || Math.hypot(f.x - g.s.x, f.z - g.s.z) > 30)) { g.foes = g.foes.filter((f) => f.camp !== c); c.on = false; } else if (c.when === 'night' && !dark) { for (const f of mine) if (f.st !== 'dead') { f.st = 'dead'; f.t = 0; g.news.push(['pile', f.x, f.y, f.z, f.k]); } c.on = false; } continue; }
    if (c.champ && g.beaten?.has(c.champ)) continue; if (d > 27 || d < 7 || (c.when === 'night' && !dark) || (c.done > -1e8 && (g.time - c.done < 540 || d < 20))) continue;
    c.on = true; c.kinds.forEach((k, i) => { const a = i * 2.2 + c.x, r = i ? 1.3 : 0, T = g.journey ? tougher(c.square) : null, f = bring(g, k, c.x + Math.cos(a) * r, c.z + Math.sin(a) * r, T && { times: T.times * (c.times ?? 1), plus: T.plus, champ: c.champ }); g.news.pop(); f.st = 'idle'; f.home = [f.x, f.z]; f.camp = c; f.face = a; f.wait = i * 0.7; if (c.when === 'night' && d < 24) g.news.push(['rise', f.x, f.y, f.z]); });
  }
}
export { FOES };
