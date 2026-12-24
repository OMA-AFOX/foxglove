// Sheep, chickens and the rest: they potter about near home, and get out of the way.
export const HERDS = [['sheep', 78, 148.6, 5, 6], ['chicken', 80.4, 180.6, 7, 4], ['pelican', 106.4, 210, 1, 0.6], ['gull', 112, 209.4, 5, 7], ['gull', 150, 214, 4, 4], ['gull', 82, 212, 4, 5], ['goat', 208, 17, 4, 5], ['sheep', 201, 9.6, 2, 2], ['pony', 48, 88, 2, 5], ['puffin', 47, 47, 6, 4], ['gull', 40, 152, 5, 5], ['gull', 78, 9, 4, 4], ['turtle', 12.4, 139.6, 1, 0]];
const QUICK = { sheep: 1.1, chicken: 1.6, pelican: 0.5, gull: 1.4, goat: 1.3, pony: 1.6, puffin: 0.9, turtle: 0 }, SHY = { sheep: 2, chicken: 2.2, gull: 3.2, puffin: 2.2, pony: 2.4, goat: 1.4, pelican: 1.2, turtle: 0 };
export function herd(place, herds = HERDS) {
  let seed = 77; const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647, dry = (x, z) => place.wet(x, z, place.land.height(x, z)) < 0 && place.shut(x, z, place.land.height(x, z)) < 0;
  return herds.flatMap(([k, x, z, n, r]) => Array.from({ length: n }, () => { let a = x, b = z; for (let i = 0; i < 20; i++) { const t = roll() * 6.283, q = Math.sqrt(roll()) * r; a = x + Math.cos(t) * q; b = z + Math.sin(t) * q; if (dry(a, b)) break; } return { k, x: a, z: b, y: place.land.height(a, b), home: [x, z, r], face: roll() * 6.283, to: null, wait: roll() * 6, vx: 0, vz: 0, fly: 0, seed: roll() * 9 }; }));
}
export function graze(all, s, dt, place) {
  const news = []; for (const c of all) {
    const dx = c.x - s.x, dz = c.z - s.z, d = Math.hypot(dx, dz) || 1e-6; if (d > 40 && !c.fly) continue; const shy = c.calm ? 0 : SHY[c.k], pace = s.pace > 1;
    if (shy && d < shy && pace) { if (c.k === 'gull' && !c.fly) { c.fly = 5 + c.seed * 0.3; news.push(['flap', c.x, c.y, c.z]); } const push = c.k === 'gull' ? 0 : 5; c.vx = (dx / d) * push * (1 - (d / shy) * 0.5); c.vz = (dz / d) * push * (1 - (d / shy) * 0.5); c.to = null; c.wait = 1.5; if (!(c.cried > s.time) && c.k !== 'gull') { c.cried = s.time + 4; news.push([c.k, c.x, c.y, c.z]); } }
    else if ((c.wait -= dt) < 0) { if (!c.to) { const t = Math.sin(s.time * 3.7 + c.seed * 11) * 6.283, q = c.home[2] * (0.3 + 0.7 * Math.abs(Math.sin(s.time + c.seed * 7))); c.to = [c.home[0] + Math.cos(t) * q, c.home[1] + Math.sin(t) * q]; } const ex = c.to[0] - c.x, ez = c.to[1] - c.z, e = Math.hypot(ex, ez); if (e < 0.3 || c.wait < -5) { c.to = null; c.wait = 2 + (c.seed % 4); } else { c.vx += ((ex / e) * QUICK[c.k] - c.vx) * dt * 3; c.vz += ((ez / e) * QUICK[c.k] - c.vz) * dt * 3; } } else { c.vx *= Math.exp(-4 * dt); c.vz *= Math.exp(-4 * dt); }
    if (c.fly > 0) { c.fly -= dt; if (c.fly <= 0) { c.fly = 0; c.wait = 2; } continue; }
    const x = c.x + c.vx * dt, z = c.z + c.vz * dt, h = place.land.height(c.x, c.z); if (place.shut(x, z, h) < -0.05 && place.wet(x, z, h) < 0.05) { c.x = x; c.z = z; } else { c.vx *= -0.5; c.vz *= -0.5; c.to = null; } c.y = place.land.height(c.x, c.z); if (Math.hypot(c.vx, c.vz) > 0.2) { const t = Math.atan2(c.vz, c.vx), q = Math.atan2(Math.sin(t - c.face), Math.cos(t - c.face)); c.face += q * Math.min(1, dt * 7); }
  } return news;
}
