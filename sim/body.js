// The fox's body: running, rolling, bumping into things and hopping off ledges. Steps in fixed slices of time, with no drawing.
import { BOXES, BRIDGES, FLOCK, HALF, LEDGE, ROUND, SIZE, START, SUNS, bank, floor, ledge } from './meadow.js';

export const SLICE = 1 / 120, EARLY = 0.15, WIDE = 0.3;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), near = (from, to, by) => (Math.abs(to - from) <= by ? to : from + Math.sign(to - from) * by);

export const begin = () => ({ x: START.x, y: 0, z: START.z, vx: 0, vy: 0, vz: 0, face: START.face, rolling: 0, way: 0, gap: 0, asked: 0, ran: 0, time: 0, up: false, lap: { next: 0, start: 0, last: 0, best: 0, on: false }, sheep: FLOCK.map(([x, z], i) => ({ x, z, face: i * 2, vx: 0, vz: 0, hop: 0 })), news: [] });

/**
 * Moves everything on by one slice. push: { x, z } is the stick, up to 1 long. roll is true on the slice the button goes down.
 * What happened is left in s.news for the picture and the sound.
 */
export function step(s, push, roll, feel) {
  const dt = SLICE; s.time += dt; let size = Math.hypot(push.x, push.z); const m = size > 1 ? 1 / size : 1, px = push.x * m, pz = push.z * m; size = Math.min(1, size);
  if (roll) s.asked = EARLY + dt; s.asked = Math.max(0, s.asked - dt); s.gap = Math.max(0, s.gap - dt);
  if (s.asked > 0 && !s.rolling && !s.gap && !s.up) { s.asked = 0; s.rolling = 1e-9; s.way = size > 0.15 ? Math.atan2(pz, px) : s.face; s.face = s.way; s.news.push(['roll', s.x, s.y, s.z]); }
  if (s.rolling) {
    // Quick off the mark, easing out into a run
    const t = Math.min(1, s.rolling / feel.rollTime), v = (feel.rollLength / feel.rollTime) * (1.3 - 0.6 * t); s.vx = Math.cos(s.way) * v; s.vz = Math.sin(s.way) * v; s.rolling += dt;
    if (s.rolling >= feel.rollTime) { s.rolling = 0; s.gap = feel.rollGap; s.vx = Math.cos(s.way) * feel.run * size; s.vz = Math.sin(s.way) * feel.run * size; s.news.push(['rolled', s.x, s.y, s.z]); }
  } else {
    const wx = px * feel.run, wz = pz * feel.run, dx = wx - s.vx, dz = wz - s.vz, d = Math.hypot(dx, dz), rate = (feel.run / Math.max(dt, size > 0.05 ? feel.start : feel.stop)) * dt, before = Math.hypot(s.vx, s.vz);
    if (d <= rate) { s.vx = wx; s.vz = wz; } else { s.vx += (dx / d) * rate; s.vz += (dz / d) * rate; }
    if (size > 0.05) { const to = wrap(Math.atan2(pz, px) - s.face); if (Math.abs(to) > 2.2 && before > feel.run * 0.7 && !(s.skid > s.time)) { s.skid = s.time + 0.3; s.news.push(['turn', s.x, s.y, s.z]); } s.face = wrap(s.face + near(0, to, ((feel.turn * Math.PI) / 180) * dt)); if (before < 0.3) s.news.push(['off', s.x, s.y, s.z]); }
  }
  const ox = s.x, oz = s.z; s.x += s.vx * dt; s.z += s.vz * dt; bump(s);
  // What he really managed to cover, so his legs don't run on the spot against a wall
  const went = Math.hypot(s.x - ox, s.z - oz); s.pace = went / dt; if (!s.rolling && !s.up) { const steps = Math.floor(s.ran / 0.95); s.ran += went; if (Math.floor(s.ran / 0.95) > steps) s.news.push(['step', s.x, s.y, s.z]); }
  const g = floor(s.x, s.z); if (s.y > g + 0.3 || s.up) { s.up = true; s.vy -= 26 * dt; s.y += s.vy * dt; if (s.y <= g) { s.news.push(['land', s.x, g, s.z, -s.vy]); s.y = g; s.vy = 0; s.up = false; } } else { s.y = g; s.vy = 0; }
  sheep(s, dt); lap(s);
}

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
const out = (s, x, z, r) => { const dx = s.x - x, dz = s.z - z, q = dx * dx + dz * dz; if (q < r * r) { const d = Math.sqrt(q) || 1e-6; s.x = x + (dx / d) * r; s.z = z + (dz / d) * r; } };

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
