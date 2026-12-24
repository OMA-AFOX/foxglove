// The practice meadow's game: the fox, bumping into things, sheep, and suns to run through.
import { BOXES, BRIDGES, FLOCK, HALF, LEDGE, ROUND, SIZE, START, SUNS, bank, floor, ledge } from './meadow.js';
import { SLICE, WIDE, body, out, walk, wrap } from './walk.js';
export { SLICE };

export const begin = () => ({ ...body(START), lap: { next: 0, start: 0, last: 0, best: 0, on: false }, sheep: FLOCK.map(([x, z], i) => ({ x, z, face: i * 2, vx: 0, vz: 0, hop: 0 })) });
const HERE = { floor: (x, z) => floor(x, z), bump: (s) => bump(s) };
export function step(s, push, roll, feel) { walk(s, push, roll, feel, HERE); sheep(s, SLICE); lap(s); }

function bump(s) {
  const R = WIDE;
  for (const [x, z, r] of ROUND) out(s, x, z, r + R);
  for (const [x, z, a, b] of BOXES) { const dx = s.x - x, dz = s.z - z, cx = Math.max(-a, Math.min(a, dx)), cz = Math.max(-b, Math.min(b, dz)); if (cx === dx && cz === dz) { if (a - Math.abs(dx) < b - Math.abs(dz)) s.x = x + Math.sign(dx || 1) * (a + R); else s.z = z + Math.sign(dz || 1) * (b + R); } else out(s, x + cx, z + cz, R); }
  // The ledge is a wall from below, except at the ramp
  if (s.y < LEDGE.high - 0.45) { const d = ledge(s.x, s.z), front = s.x < LEDGE.ramp[1] + 0.5 && Math.abs(s.z - LEDGE.z) < LEDGE.wide; if (d < 0.12 + R && !front) { const e = 0.01, gx = ledge(s.x + e, s.z) - ledge(s.x - e, s.z), gz = ledge(s.x, s.z + e) - ledge(s.x, s.z - e), l = Math.hypot(gx, gz) || 1; s.x += (gx / l) * (0.12 + R - d); s.z += (gz / l) * (0.12 + R - d); }
    // The sides of the ramp
    const inside = s.x > LEDGE.ramp[0] + 0.9 && s.x < LEDGE.ramp[1] + 0.6, off = s.z - LEDGE.z; if (inside && Math.abs(off) >= LEDGE.wide && Math.abs(off) < LEDGE.wide + R) s.z = LEDGE.z + Math.sign(off) * (LEDGE.wide + R); }
  // Water, unless he's on a bridge. The posts guide him on
  const mid = bank(s.x), d = s.z - mid, b = BRIDGES.find((x) => Math.abs(s.x - x) < 1.0); if (b !== undefined && Math.abs(s.z - bank(b)) < 1.8) s.x = Math.max(b - 0.55, Math.min(b + 0.55, s.x)); else if (Math.abs(d) < HALF + 0.12) s.z = mid + (d < 0 ? -1 : 1) * (HALF + 0.12);
  s.x = Math.max(-SIZE.x, Math.min(SIZE.x, s.x)); s.z = Math.max(-SIZE.z, Math.min(SIZE.z, s.z));
}

/** Sheep shuffle out of the way, and bounce if they're rolled into */
function sheep(s, dt) {
  s.sheep.forEach((m, i) => {
    const dx = m.x - s.x, dz = m.z - s.z, d = Math.hypot(dx, dz) || 1e-6;
    if (d < 0.85) { m.vx = (dx / d) * (s.rolling ? 7 : 2.4); m.vz = (dz / d) * (s.rolling ? 7 : 2.4); if (s.rolling && !(m.hop > 0)) { m.hop = 0.5; s.news.push(['baa', m.x, 0, m.z, i]); } s.x -= (dx / d) * (0.85 - d) * 0.5; s.z -= (dz / d) * (0.85 - d) * 0.5; }
    else if (d < 2.1 && Math.hypot(s.vx, s.vz) > 1) { m.vx += (dx / d) * 14 * dt; m.vz += (dz / d) * 14 * dt; }
    const slow = Math.exp(-3.2 * dt); m.vx *= slow; m.vz *= slow; m.hop = Math.max(0, m.hop - dt); if (Math.hypot(m.vx, m.vz) > 0.25) m.face = wrap(m.face + wrap(Math.atan2(m.vz, m.vx) - m.face) * 6 * dt);
    const p = { x: m.x + m.vx * dt, y: 0, z: m.z + m.vz * dt }; bump(p); m.x = p.x; m.z = p.z;
  });
}

function lap(s) {
  const l = s.lap, [x, z] = SUNS[l.next]; if (Math.hypot(s.x - x, s.z - z) > 1.1) return; s.news.push(['sun', x, 1, z, l.next]);
  if (!l.next) { l.on = true; l.start = s.time; } if (++l.next < SUNS.length) return; l.next = 0; l.on = false; l.last = s.time - l.start; l.fresh = !l.best || l.last < l.best; if (l.fresh) l.best = l.last; s.news.push(['done', x, 1, z]);
}
