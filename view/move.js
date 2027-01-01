// The fox in motion: standing, running, rolling, landing and leaning into turns, all blended. Reads the game, never changes it.
import { coils, goggles, kilns, padding, pose } from './fox.js';

const to = (j, x, y, z, w) => { const r = j.rotation; r.x += (x - r.x) * w; r.y += (y - r.y) * w; r.z += (z - r.z) * w; }, calm = (now, want, dt, slow) => now + (want - now) * (1 - Math.exp(-dt / slow)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const ease = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Changes the cape's colour, leaving the gold round the edge alone. null puts it back */
function dye(cape, colour) {
  const to = colour && [1, 3, 5].map((i) => (parseInt(colour.slice(i, i + 2), 16) / 255) ** 2.2), done = new Set(); for (const j of cape) j.traverse((m) => { if (!m.isMesh || done.has(m) || !m.geometry.attributes.color) return; done.add(m); m.userData.plain ??= m.geometry.attributes.color; if (!to) { m.geometry.attributes.color = m.userData.plain; return; } const was = m.userData.plain, c = was.clone(), n = was.count, lum = (i) => was.getX(i) * 0.3 + was.getY(i) * 0.6 + was.getZ(i) * 0.1, green = (i) => was.getY(i) > was.getX(i) * 1.15; let t = 0, k = 0; for (let i = 0; i < n; i++) if (green(i)) { t += lum(i); k++; } const mid = t / Math.max(1, k); for (let i = 0; i < n; i++) if (green(i)) { const q = Math.min(1.7, lum(i) / mid); c.setXYZ(i, ...to.map((v) => Math.min(1, v * q))); } if (m.geometry === (m.userData.g ?? m.geometry)) { m.geometry = m.geometry.clone(); m.userData.g = m.geometry; } m.geometry.attributes.color = c; });
}
/** Swings, the spin and the tail. s.act is { kind, n, t, long } */
function fight(f, s, t) {
  const { kind, n = 0, t: e, long } = s.act, [right, left] = f.arms, [rl, ll] = f.legs, w = Math.min(ease(0, 0.03, e), 1 - ease(long * 0.72, long, e) * 0.85), u = ease(0.045, 0.17, e), legs = (r, l) => { to(rl.hip, -0.12, 0, r, w); to(rl.knee, 0, 0, -0.55, w); to(ll.hip, 0.18, 0, l, w); to(ll.knee, 0, 0, -0.35, w); }, hold = (x, y, z) => { f.sword.rotation.x += (x - f.sword.rotation.x) * w; f.sword.rotation.y += (y - f.sword.rotation.y) * w; f.sword.rotation.z += (z - f.sword.rotation.z) * w; };
  if (kind === 'sling') { draw(f, 1 - ease(0, 0.05, e), 1 - ease(long * 0.6, long, e)); return; }
  if (kind === 'tail') { /* He turns his back on it, swats, and turns round again the same way he came, so it's nothing like the sword's spin */ const back = ease(0, long * 0.3, e) * (1 - ease(long * 0.62, long, e)), flick = ease(long * 0.18, long * 0.6, e); f.root.rotation.y += 2.75 * back; f.hips.position.y -= 0.14 * w; to(f.hips, 0, 0, -0.42, w); f.tail.forEach((j, i) => to(j, 0, (1 - 2 * flick) * [0.5, 0.42, 0.36, 0.3][i], [0.1, 0.05, 0.02, -0.06][i], w)); to(f.head, 0, 0.7 * back, 0, w); to(left.shoulder, 1.0, 0, 0.2, w); to(right.shoulder, -1.0, 0, 0.2, w); legs(0.5, -0.4); return; }
  if (kind === 'spin') { f.root.rotation.y += 6.283 * ease(0.03, long * 0.8, e); f.hips.position.y -= 0.08 * w; to(right.shoulder, 0, -1.35, 1.5, w); to(right.elbow, 0, 0, 0.05, w); hold(0, 0, -2.95); to(left.shoulder, 1.3, 0, 0, w); to(f.chest, 0, -0.3, -0.05, w); f.tail.forEach((j) => to(j, 0, 0.2, 0, w)); legs(0.4, -0.4); return; }
  hold(0, 0, -2.95); to(right.elbow, 0, 0, 0.1, w); to(left.shoulder, 0.8, 0, -0.7, w); to(left.elbow, 0, 0, 0.9, w); f.hips.position.y += (f.tall - 0.09 - f.hips.position.y) * w;
  if (n === 2) { to(right.shoulder, -0.1, 0, 3.15 - 2.5 * u, w); to(f.chest, 0, 0, 0.35 - 0.95 * u, w); to(f.hips, 0, 0, 0.1 - 0.35 * u, w); to(f.head, 0, 0, 0.3 * u, w); f.hips.position.y += 0.16 * Math.sin(Math.min(1, e / 0.17) * 3.14) * w; legs(0.75, -0.62); } else { const d = n ? -1 : 1, a = d * (-1.75 + 3.1 * u); to(right.shoulder, 0, a, 1.5, w); to(f.chest, 0, d * (-0.6 + 1.15 * u), -0.12, w); to(f.hips, 0, d * (-0.2 + 0.45 * u), -0.12, w); to(f.head, 0, d * (0.6 - 1.2 * u) * 0.8, 0.14, w); legs(n ? -0.5 : 0.75, n ? 0.7 : -0.62); }
}
/** The sling: one arm straight out in front, the other pulling back by k */
function draw(f, k, w) { const [right, left] = f.arms; to(left.shoulder, 0, 0, 1.55, w); to(left.elbow, 0, 0, 0.05, w); to(right.shoulder, -0.5 * k, -0.9 * k, 1.45, w); to(right.elbow, 0, 0, 0.3 + 1.5 * k, w); to(f.chest, 0, 0.35 * k, 0, w); to(f.head, 0, -0.3 * k, 0.05, w); }
function charge(f, s, t) { const w = ease(0.12, 0.28, s.charge), [right] = f.arms, q = s.ready ? Math.sin(t * 60) * 0.03 : 0; f.hips.position.y -= 0.07 * w; to(right.shoulder, -0.15 + q, -1.9, 1.35, w); to(right.elbow, 0, 0, 0.25, w); f.sword.rotation.x += -f.sword.rotation.x * w; f.sword.rotation.z += (-2.95 - f.sword.rotation.z) * w; to(f.chest, 0, -0.55, -0.08, w); to(f.head, 0, 0.5, 0.08, w); }

export function mover(f) {
  let dyed = '', going = 0, bank = 0, facing, squash = 0, tuck = 0, wind = 0, lift = 0, coat = null, springs = null, specs = null, kiln = null, hop = 9;
  /** s is where he is now: x, y, z, face, pace, ran, rolling, up. feel is how he's set up to move */
  return {
    land(hard) { squash = Math.min(1, 0.35 + hard * 0.09); },
    show(s, feel, t, dt) {
      const [right, left] = f.arms, [rl, ll] = f.legs, quick = Math.min(1.25, s.pace / 5.2); facing ??= s.face; const swing = wrap(s.face - facing) / Math.max(dt, 1e-3); facing = s.face;
      going = calm(going, s.up ? 0.75 : Math.min(1, s.pace / 2.2), dt, 0.045); bank = calm(bank, Math.max(-1, Math.min(1, swing / 9)) * Math.min(1, s.pace / 4), dt, 0.06); squash = calm(squash, 0, dt, 0.075); wind = calm(wind, Math.min(1, s.pace / 5), dt, 0.16);
      pose(f, 'stand', t); f.root.position.set(s.x, s.y, s.z); if (feel.padded) coat ??= padding(f); if (coat) coat.visible = !!feel.padded; f.tail[0].scale.setScalar(feel.fluffy ? 1.38 : 1); f.cape[0].scale.set(1, feel.scarf ? 1.5 : 1, feel.scarf ? 1.12 : 1); if ((feel.cape ?? '') !== dyed) { dyed = feel.cape ?? ''; dye([f.cloth], dyed); } if (feel.coils) springs ??= coils(f); if (springs) springs.forEach((c) => { c.visible = !!feel.coils; }); if (feel.goggles) specs ??= goggles(f); if (specs) specs.visible = !!feel.goggles; if (feel.kiln) kiln ??= kilns(f); if (kiln) kiln.forEach((c) => { c.visible = !!feel.kiln; }); f.root.rotation.set(0, -s.face, 0);
      const w = going, p = (s.ran / 1.9) * 6.283, a = Math.sin(p), b = -a, up = Math.cos(p), air = s.up ? 1 : 0, reach = 0.72 + 0.3 * quick;
      f.hips.position.y += (f.tall - 0.075 + 0.1 * a * a - f.hips.position.y) * w; to(f.hips, bank * 0.3, 0.16 * a, -0.2 * quick, w); to(f.chest, bank * 0.08, -0.34 * a, -0.1, w); to(f.head, -bank * 0.16, 0.18 * a, 0.24 * quick, w);
      // Each knee folds as its leg comes forward
      to(rl.hip, -0.04, 0, a * reach + 0.18, w); to(rl.knee, 0, 0, -0.3 - 1.25 * Math.max(0, up), w); to(ll.hip, 0.04, 0, b * reach + 0.18, w); to(ll.knee, 0, 0, -0.3 - 1.25 * Math.max(0, -up), w);
      if (air) { to(rl.hip, -0.1, 0, 0.75, 0.8); to(rl.knee, 0, 0, -1.1, 0.8); to(ll.hip, 0.1, 0, -0.25, 0.8); to(ll.knee, 0, 0, -0.7, 0.8); }
      // The sword trails low behind him; the other arm pumps
      to(right.shoulder, -0.42, 0, -0.62 + b * 0.22, w); to(right.elbow, 0, 0, 0.5, w); f.sword.rotation.x += (2.95 - f.sword.rotation.x) * w; f.sword.rotation.z += (0.5 - f.sword.rotation.z) * w; to(left.shoulder, 0.3 + air * 0.8, 0, a * 0.85, w); to(left.elbow, 0, 0, 1.25, w);
      const k = wind; f.tail.forEach((j, i) => to(j, Math.sin(p * 0.5 - i * 0.8) * 0.12 - bank * 0.1, Math.sin(p * 0.5 - i * 0.9) * (0.1 + i * 0.05) - bank * 0.22, [-0.1, 0.02, 0.06, 0.12][i] + Math.sin(p - i * 0.7) * 0.06, k)); f.cape.forEach((j, i) => to(j, Math.sin(t * 9 - i * 0.8) * 0.08, 0, [-1.28, 0.04, 0.12, 0.08][i] + Math.sin(t * 13 - i) * (0.07 + i * 0.04), k)); f.ears.forEach((e, i) => { e.rotation.z = 0.06 + k * 0.34; e.rotation.x = 0.3 * (i ? -1 : 1); });
      // Rolling: a tight ball, once round
      const e = s.rolling ? Math.min(1, s.rolling / feel.rollTime) : 0; tuck = s.rolling ? Math.min(1, e / 0.16, (1 - e) / 0.2) : 0;
      if (s.rolling) { const c = Math.max(0, tuck); f.hips.position.y = f.tall + (0.44 - f.tall) * c; to(f.hips, 0, 0, 0, c); to(f.chest, 0, 0, -0.75, c); to(f.head, 0, 0, -0.7, c); for (const l of [rl, ll]) { to(l.hip, 0, 0, 1.75, c); to(l.knee, 0, 0, -2.1, c); } to(right.shoulder, -0.2, 0, 0.9, c); to(right.elbow, 0, 0, 1.5, c); to(left.shoulder, 0.2, 0, 0.9, c); to(left.elbow, 0, 0, 1.5, c); f.tail.forEach((j, i) => to(j, 0, 0, [0.9, 0.75, 0.7, 0.5][i], c)); f.cape.forEach((j) => to(j, 0, 0, -0.1, c)); const turn = e < 0.08 ? 0 : Math.min(1, (e - 0.08) / 0.84); f.hips.rotation.z -= 6.283 * turn * (1.25 - 0.25 * turn); }
      // Springy boots: he stands on them, bounces along as he runs, sails through a roll, and boings when he comes out of it
      if (feel.springs) { hop = s.rolling ? 0 : hop + dt; const u = s.rolling || s.up ? 1 : Math.min(1, hop / 0.34), leap = s.rolling ? 0.95 * Math.sin(3.14 * e) : 0.34 * Math.sin(3.14 * u), run = s.rolling ? 0 : 0.2 * a * a * w, squeeze = s.rolling ? 1 : 1 - 0.45 * (1 - Math.min(1, (run + leap) / 0.1)) * w; f.root.position.y += 0.17 * squeeze + run + leap; for (const c of springs) c.scale.y = s.rolling ? 0.6 : 0.6 + 0.4 * squeeze + 2.2 * run; }
      // Holding a prize over his head, up on his toes, with his tail going
      lift = calm(lift, s.held ? 1 : 0, dt, 0.07); if (lift > 0.01) { to(right.shoulder, 0.35, 0, 2.75, lift); to(right.elbow, 0, 0, 0.25, lift); to(left.shoulder, -0.35, 0, 2.75, lift); to(left.elbow, 0, 0, 0.25, lift); to(f.head, 0, 0, 0.42, lift); to(f.chest, 0, 0, 0.12, lift); f.sword.rotation.z += (1.35 - f.sword.rotation.z) * lift; f.root.position.y += 0.05 * lift; f.tail.forEach((j, i) => { j.rotation.y += Math.sin(t * 9 - i * 0.7) * 0.22 * lift; }); }
      if (s.act) fight(f, s, t); else if (s.charge > 0.12) charge(f, s, t); else if (s.aiming) draw(f, 1, 1);
      if (s.out > 0) { const k = Math.min(1, (1.7 - s.out) / 0.35); f.root.rotation.x = 1.45 * k * k; f.root.position.y += 0.2 * k; }
      f.root.scale.set(1 + squash * 0.16, 1 - squash * 0.24, 1 + squash * 0.16);
    },
  };
}
