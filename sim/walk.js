// Running, rolling and hopping off ledges, anywhere. Steps in equal slices of time, with no drawing.
/** With the Kite Tail on, going off an edge isn't falling. How long it holds him up, how fast he goes, and how slowly he comes down after */
export const GLIDE = { long: 0.8, fast: 6.4, fall: 5 };
export const SLICE = 1 / 120, EARLY = 0.15, WIDE = 0.3;
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); const near = (from, to, by) => (Math.abs(to - from) <= by ? to : from + Math.sign(to - from) * by);
export const body = (at) => ({ x: at.x, y: at.y ?? 0, z: at.z, vx: 0, vy: 0, vz: 0, face: at.face ?? 0, rolling: 0, way: 0, gap: 0, asked: 0, ran: 0, time: 0, up: false, pace: 0, news: [] });

/**
 * Moves everything on by one slice. push: { x, z } is the stick, up to 1 long. roll is true on the slice the button goes down.
 * place says what's there: floor(x, z, y) is how high the ground is, and bump(s) pushes him out of solid things.
 * What happened is left in s.news for the picture and the sound.
 */
export function walk(s, push, roll, feel, place) {
  const dt = SLICE; s.time += dt; let size = Math.hypot(push.x, push.z); const m = size > 1 ? 1 / size : 1, px = push.x * m, pz = push.z * m; size = Math.min(1, size);
  if (roll) s.asked = EARLY + dt; s.asked = Math.max(0, s.asked - dt); s.gap = Math.max(0, s.gap - dt);
  if (s.asked > 0 && !s.rolling && !s.gap && !s.up) { s.asked = 0; s.rolling = 1e-9; s.leap = feel.springs ? [s.x, s.z, s.y] : null; s.over = 0; s.way = size > 0.15 ? Math.atan2(pz, px) : s.face; s.face = s.way; s.news.push(['roll', s.x, s.y, s.z]); }
  if (s.rolling) {
    // Quick off the mark, easing out into a run
    const t = Math.min(1, s.rolling / feel.rollTime), v = (feel.rollLength / feel.rollTime) * (1.3 - 0.6 * t); s.vx = Math.cos(s.way) * v; s.vz = Math.sin(s.way) * v; s.rolling += dt;
    if (s.rolling >= feel.rollTime && s.leap && place.stand && !place.stand(s.x, s.z, s.leap[2])) { // coming down on something: a bit further if that helps, or back where he started
      if (s.over < 1.7) { s.over += v * dt; s.rolling = feel.rollTime; } else { if (place.wet(s.x, s.z, s.leap[2]) > 0.3) s.news.push(['splash', s.x, s.y, s.z]); [s.x, s.z, s.y] = s.leap; s.rolling = 0; s.leap = null; s.up = false; s.vx = s.vz = s.vy = 0; s.gap = 0.25; return; } }
    else if (s.rolling >= feel.rollTime) { s.rolling = 0; s.leap = null; s.gap = feel.rollGap; s.vx = Math.cos(s.way) * feel.run * size; s.vz = Math.sin(s.way) * feel.run * size; s.news.push(['rolled', s.x, s.y, s.z]); }
  } else {
    const top = s.air > 0 ? GLIDE.fast : feel.run, wx = px * top, wz = pz * top, dx = wx - s.vx, dz = wz - s.vz, d = Math.hypot(dx, dz), rate = (feel.run / Math.max(dt, size > 0.05 ? feel.start : feel.stop)) * dt, before = Math.hypot(s.vx, s.vz);
    if (d <= rate) { s.vx = wx; s.vz = wz; } else { s.vx += (dx / d) * rate; s.vz += (dz / d) * rate; }
    if (size > 0.05) { const to = wrap(Math.atan2(pz, px) - s.face); if (Math.abs(to) > 2.2 && before > feel.run * 0.7 && !(s.skid > s.time)) { s.skid = s.time + 0.3; s.news.push(['turn', s.x, s.y, s.z]); } s.face = wrap(s.face + near(0, to, ((feel.turn * Math.PI) / 180) * dt)); if (before < 0.3) s.news.push(['off', s.x, s.y, s.z]); }
  }
  const ox = s.x, oz = s.z; s.x += s.vx * dt; s.z += s.vz * dt; place.bump(s);
  // What he really managed to cover, so his legs don't run on the spot against a wall
  const went = Math.hypot(s.x - ox, s.z - oz); s.pace = went / dt; if (!s.rolling && !s.up) { const steps = Math.floor(s.ran / 0.95); s.ran += went; if (Math.floor(s.ran / 0.95) > steps) s.news.push(['step', s.x, s.y, s.z]); }
  // In the springy boots a roll is a leap: he keeps his height over dips, streams and holes until it's done
  if (s.rolling && s.leap) { s.y = Math.max(s.leap[2], place.floor(s.x, s.z, s.leap[2])); s.up = false; s.vy = 0; return; }
  const g = place.floor(s.x, s.z, s.y); if (s.y > g + 0.3 || s.up) { s.up = true; if (feel.kite) { if (!(s.air > 0)) s.news.push(['glide', s.x, s.y, s.z]); s.air = (s.air ?? 0) + dt; s.vy = place.glides && s.air < GLIDE.long ? 0 : Math.max(s.vy - 26 * dt, -GLIDE.fall); } else s.vy -= 26 * dt; s.y += s.vy * dt; if (s.y <= g) { s.news.push(['land', s.x, g, s.z, -s.vy]); s.y = g; s.vy = 0; s.up = false; s.air = 0; } } else { s.y = g; s.vy = 0; s.air = 0; }
}
/** Pushes something out of a round post */
export const out = (s, x, z, r) => { const dx = s.x - x, dz = s.z - z, q = dx * dx + dz * dz; if (q < r * r) { const d = Math.sqrt(q) || 1e-6; s.x = x + (dx / d) * r; s.z = z + (dz / d) * r; } };
