// Things people ask for in the first hour. The rules only: valley/errands.js shows them and does the talking.
// Each one is short, is on the way to somewhere, and changes something you can see. mine.errands says how far each has got:
// hide: 1 to 4 is which hiding place, and 5 is the first game done. 6 to 9 and 10, then 11 to 14 and 15, are the second and third.
// sheep and lamp: 1 is asked, 2 is done. fair: 1 once it's been thrown. ducks: the best score.
export const KEYS = { hide: 15, sheep: 2, lamp: 2, fair: 1, ducks: 99 };
export const FOLD = { x: 78, z: 140, w: 2.05, d: 2.05 }, BRAZIER = [142.5, 189.5], LIGHT = { x: 150.6, z: 211.2, reach: 3.6 }, GREEN = [112, 176];
/** Where Pip and Fig are for each go: Pip, Fig */
export const HIDES = [[[111.4, 137.7], [112.6, 137.7]], [[134.2, 138.6], [135.2, 139.2]], [[177.4, 145.4], [178.6, 145.6]], [[202.6, 146.7], [203.7, 145.9]],
  [[152.6, 206.5], [153.6, 206.8]], [[80, 80.6], [81, 80.3]], [[200.2, 77.9], [200.9, 78.7]], [[44.4, 137.4], [45.2, 138]],
  [[204.4, 189.4], [205.2, 189.8]], [[322.8, 124.4], [323.2, 125.6]], [[284.4, 82.8], [285.2, 82.4]], [[109.8, 69.6], [110.6, 69.4]]];
/** Which hiding place that is, or nothing between games. From which part of the story each game can be played */
export const hidden = (n) => (n % 5 ? HIDES[n - 1 - Math.floor(n / 5)] : null), GAMES = [0, 2, 4];
/** What the note in the satchel says for each */
export const CLUES = ['by the biggest clock in the world', 'somewhere that goes trip, trap', 'somewhere pink that smells of pie', 'where there ought to be buzzing', 'at the bottom of two hundred steps', 'in the middle of ten stones that never finish', 'where the trees go to lie down', 'at a café that’s opening soon', 'where it’s night all day, and smells of socks', 'where it was ten to three for a hundred years', 'where you could fry an egg on the doorstep', 'at the bottom of the mountain, where the rocks fell'];
/** The shooting gallery: where he stands, and the three rows of ducks behind the counter. Wick runs it */
export const GALLERY = { x: 98, z: 192, wick: [95.1, 190.4], rows: [{ z: 188.6, y: 0.95, wide: 2.4, speed: 1.7 }, { z: 187.8, y: 1.5, wide: 2.4, speed: -2.5 }, { z: 187, y: 2.05, wide: 2.4, speed: 3.3 }], secs: 40, acorns: 20, prize: 14 };
const FAIR = { stalls: [[104, 171.2, 0.1], [115.2, 184, 0]], bunting: [[104.6, 175.6, 1.57], [119.4, 176.4, 1.57], [112, 168.4, 0], [112, 184.6, 0]] };
export { FAIR };
/** Low walls round three sides of the fold: [x, z, turned] */
export const WALLS = [[-1.02, -1], [1.02, -1], [-1.02, 1], [1.02, 1]].map(([u, s]) => [FOLD.x + s * FOLD.w, FOLD.z + u, 1]).concat([-1.02, 1.02].map((u) => [FOLD.x + u, FOLD.z - FOLD.d, 0]));
export const inFold = (c) => Math.abs(c.x - FOLD.x) < FOLD.w - 0.15 && Math.abs(c.z - FOLD.z) < FOLD.d - 0.15;
/** A sheep that's been got home stays there */
export function settleSheep(c, i = 0) { c.calm = true; c.home = [FOLD.x, FOLD.z - 0.2, 1.1]; c.to = null; c.wait = 2 + i; c.vx = c.vz = 0; }
/** Steps the flock. Gives how many have just gone in */
export function count(flock) { let n = 0; flock.forEach((c, i) => { if (!c.calm) c.lead = [FOLD.x, FOLD.z]; else c.lead = null; if (!c.calm && inFold(c)) { settleSheep(c, i); n++; } }); return n; }

/** The sea, spitting at whoever's carrying a flame to the lighthouse. It aims for where he'll be, and gives him time to be somewhere else */
export const SPIT = { every: 1.25, fall: 0.85, wide: 1.25 };
export function sea() { return { drops: [], wait: 0.8 }; }
export function spit(q, s, on, dt) {
  const hit = []; if (on) { if ((q.wait -= dt) <= 0) { q.wait = SPIT.every; q.drops.push({ x: s.x + s.vx * SPIT.fall * 0.85, z: s.z + s.vz * SPIT.fall * 0.85, t: 0 }); } } else q.wait = 0.8;
  for (const d of q.drops) { d.t += dt; if (!d.done && d.t >= SPIT.fall) { d.done = true; hit.push(d); } } q.drops = q.drops.filter((d) => d.t < SPIT.fall + 0.25); return hit;
}

/** The ducks */
export function ducks() { return { on: 0, score: 0, left: 0, list: GALLERY.rows.flatMap((r, j) => [0, 1].map((i) => ({ r, j, i, x: 0, z: r.z, y: r.y, down: 0 }))) }; }
export function shoot(q, dt) { if (q.on > 0) q.on = Math.max(0, q.on - dt); q.t = (q.t ?? 0) + dt; for (const d of q.list) { d.down = Math.max(0, d.down - dt); const L = d.r.wide * 2, u = (((q.t * d.r.speed + d.i * L * 0.5) % L) + L) % L; d.x = GALLERY.x - d.r.wide + u; d.edge = Math.min(1, Math.min(u, L - u) * 4); } }
/** Has this acorn hit one? */
export function struck(q, a) { if (q.on <= 0) return null; const d = q.list.find((o) => !o.down && o.edge > 0.3 && Math.abs(o.x - a.x) < 0.36 && Math.abs(o.z - a.z) < 0.42); if (!d) return null; d.down = 2.4; q.score++; return d; }
