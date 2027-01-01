// Nobody should ever be stuck for good. This notices when he can't get anywhere, and remembers the last place where he could.
// No drawing. The valley uses all of it, and the dungeons use jammed().
import { SLICE, body, walk } from './walk.js';
const GRID = 0.5, AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/** The most squares a place can have and still be a hole rather than somewhere to be. About 120 square metres */
export const SMALL = 480;

/** Pushing every way and going nowhere. Call it with every bit of time he's free to move; gives true once he's tried for long enough */
export function jammed(after = 2.2) {
  let at = null, t = 0, ways = new Set(); const reset = (s) => { at = [s.x, s.z]; t = 0; ways = new Set(); };
  return (s, push, dt) => { if (!at || Math.hypot(s.x - at[0], s.z - at[1]) > 0.7) { reset(s); return false; } if (Math.hypot(push.x, push.z) < 0.4) return false; t += dt; ways.add(Math.round(Math.atan2(push.z, push.x) / 0.7854) & 7); if (t < after || ways.size < 3) return false; reset(s); return true; };
}

/** Everywhere he could walk to from here, or nothing if it's more than a small hole. past(p) is whether he could break a solid thing */
export function pocket(place, s, past = () => false) {
  const x0 = s.x, z0 = s.z, seen = new Map([['0,0', s.y]]), list = [[0, 0]], off = []; for (const q of place.cells.values()) for (const p of q) if (p.block !== undefined && !p.off && past(p)) { p.off = true; off.push(p); }
  try { for (let n = 0; n < list.length; n++) { const [i, j] = list[n], y = seen.get(`${i},${j}`); for (const [a, b] of AROUND) { const k = `${i + a},${j + b}`, x = x0 + (i + a) * GRID, z = z0 + (j + b) * GRID; if (seen.has(k) || place.shut(x, z, y) > 0) continue; const t = { x, z }; place.knock(t); if (Math.hypot(t.x - x, t.z - z) > 0.25) continue; if (list.length >= SMALL) return null; seen.set(k, place.floor(x, z, y)); list.push([i + a, j + b]); } } } finally { for (const p of off) p.off = false; }
  return list.map(([i, j]) => [x0 + i * GRID, z0 + j * GRID, seen.get(`${i},${j}`)]);
}
/** Could a leap in the springy boots get him out of it? */
export function leapable(place, cells, feel) {
  const has = new Set(cells.map(([x, z]) => `${Math.round(x)},${Math.round(z)}`)), every = Math.max(1, Math.floor(cells.length / 24));
  for (let n = 0; n < cells.length; n += every) for (let i = 0; i < 8; i++) { const [x, z, y] = cells[n], a = i * 0.7854, s = body({ x, z, y, face: a }); s.safe = [x, z, y]; const push = { x: Math.cos(a), z: Math.sin(a) }; walk(s, push, true, feel, place); for (let k = 0; k < 110 && s.rolling; k++) walk(s, push, false, feel, place); if (!has.has(`${Math.round(s.x)},${Math.round(s.z)}`) && !near(has, s) && pocket(place, s) === null) return true; }
  return false;
}
const near = (has, s) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (has.has(`${Math.round(s.x) + i},${Math.round(s.z) + j}`)) return true; return false; };

/**
 * Watches over him in the valley. Call look() about once a second: it gives back where to put him once he's been in a hole with no
 * way out for a while, or nothing. fine(cells) is for holes with something useful in them, like a post box.
 */
export function makeWatch(place, { past, feel, fine = () => false, wait = 5 }) {
  let free = null, held = 0, hole = null; const same = (s) => hole?.cells.some(([x, z]) => Math.hypot(x - s.x, z - s.z) < 0.8);
  return { get free() { return free; }, set free(v) { free = v; },
    look(s, dt) { if (s.up || s.rolling) return null; if (!same(s)) { const cells = pocket(place, s, past); if (!cells) { hole = null; held = 0; free = [s.x, s.z]; return null; } hole = { cells, out: fine(cells) || (feel.springs && leapable(place, cells, feel)) }; held = 0; } if (hole.out) { if (pocket(place, s, past) === null) hole = null; return null; } if ((held += dt) < wait) return null; held = 0; hole = null; return free ?? []; } };
}
export { SLICE };
/** Where he's been lately, for the places with a roof on. back() is somewhere a little way off that he's already stood */
export function makeTrail() { let t = 0; const been = []; return { step(s, dt) { if (s.up || s.rolling || (t += dt) < 0.8) return; t = 0; been.push([s.x, s.z]); if (been.length > 30) been.shift(); }, back: (s, or) => been.findLast(([x, z]) => Math.hypot(x - s.x, z - s.z) > 2.5) ?? or, clear() { been.length = 0; } }; }
