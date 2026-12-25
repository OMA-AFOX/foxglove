// The hero: an arctic fox. Every piece is sculpted around its own joint, facing +x, and view/fox.js puts them together.
import { abs, at, ball, both, box, bumpy, carve, clamp, cos, drum, egg, hypot, limb, max, meet, melt, min, noise, part, piping, puff, ring, shell, sin, size, tube, turn, turned } from './clay.mjs';

const SNOW = '#DCE4EF', FROST = '#93ABCD', ICE = '#7F9BC0', SLATE = '#3A4560', INK = '#1B2030', NAVY = '#24508F', DEEP = '#173763', TEAL = '#18B0A2', DARKTEAL = '#0E7F78', GOLD = '#E9AE3C', HIDE = '#8A5230', DARK = '#54301F', STEEL = '#CBD6E2';
const over = (d) => (x, y, z) => d(x, y, z);
const fluff = (f, s, k) => bumpy(f, (x, y, z) => (noise(x * s, y * s * 0.55, z * s) + noise(x * s * 2.1, y * s, z * s * 2.1) * 0.4) * k);
/** A pointed lock of fur, curling from p to q */
const lock = (p, q, r, lift = 0, droop = 0) => { const n = 7; return tube(...Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + lift * 4 * t * (1 - t) - droop * t * t, p[2] + (q[2] - p[2]) * t, r * (1 - t ** 1.7) + 0.006]; })); };
const pleat = (f, n, k) => bumpy(f, (x, y, z) => cos(Math.atan2(z, x) * n + noise(x * 5, y * 5, z * 5) * 1.4) * k * clamp(0.05 - y, 0, 0.3) * 4);

const MOUTH = both(tube([0.478, -0.112, 0, 0.003], [0.452, -0.132, 0.02, 0.0035], [0.36, -0.13, 0.068, 0.0035], [0.27, -0.108, 0.122, 0.003], [0.235, -0.078, 0.15, 0.002]));
const EYE = (r) => both(at(turn(egg(0.05 + r, 0.078 + r, 0.06 + r), 0, -0.52, 0), 0.196, 0.068, 0.146));
const skull = melt(0.09, at(egg(0.262, 0.25, 0.268), 0.0, 0.075, 0), limb([0.12, 0.0, 0], [0.43, -0.066, 0], 0.152, 0.056), both(at(egg(0.17, 0.13, 0.13), 0.06, -0.07, 0.15)), at(egg(0.1, 0.055, 0.075), 0.3, -0.135, 0));
const brow = both(tube([0.272, 0.124, 0.05, 0.012], [0.25, 0.144, 0.09, 0.019], [0.215, 0.166, 0.145, 0.018], [0.16, 0.18, 0.2, 0.011], [0.12, 0.182, 0.232, 0.004]));
const ruff = [[0.07, 0.0, 0.2, -0.15, -0.02, 0.35, 0.085], [0.08, -0.07, 0.19, -0.12, -0.12, 0.34, 0.09], [0.09, -0.13, 0.15, -0.06, -0.225, 0.27, 0.085], [0.02, 0.07, 0.2, -0.2, 0.06, 0.31, 0.075], [-0.06, -0.06, 0.15, -0.26, -0.15, 0.24, 0.085], [0.12, -0.17, 0.08, 0.02, -0.27, 0.15, 0.06]].map(([a, b, c, d, e, f, r]) => both(lock([a, b, c], [d, e, f], r, 0.02, 0.03)));
const crown = [[0.14, 0.27, 0, 0.0, 0.42, 0.03, 0.05], [0.08, 0.29, 0.05, -0.08, 0.39, 0.09, 0.045], [0.09, 0.29, -0.05, -0.09, 0.4, -0.05, 0.045], [-0.02, 0.29, 0, -0.2, 0.3, 0.01, 0.075], [-0.1, 0.22, 0.07, -0.29, 0.17, 0.09, 0.09], [-0.1, 0.22, -0.07, -0.29, 0.16, -0.08, 0.09], [-0.12, 0.1, 0.05, -0.32, 0.0, 0.07, 0.1], [-0.12, 0.1, -0.05, -0.32, -0.01, -0.06, 0.1]].map(([a, b, c, d, e, f, r]) => lock([a, b, c], [d, e, f], r, 0.02));
const head = carve(melt(0.05, melt(0.03, skull, brow), ...ruff, ...crown), 0.02, EYE(0.004), MOUTH);

const spear = (r, h, w, d) => size(limb([0, -0.02, 0], [0, h, 0], w, r), d / w, 1, 1), inside = at(spear(0.014, 0.2, 0.09, 0.05), 0.056, 0, 0), ear = carve(spear(0.024, 0.3, 0.132, 0.07), 0.018, inside);

// The tunic, with a tabard that has a gold edge
const skirt = turned([-0.27, 0.25, 0.292], [-0.2, 0.236, 0.274], [-0.08, 0.19, 0.22], [0.05, 0.152, 0.182], [0.1, 0.15, 0.18]), torso = turned([-0.03, 0.152, 0.182], [0.1, 0.17, 0.205], [0.24, 0.186, 0.238], [0.34, 0.168, 0.226], [0.42, 0.11, 0.14], [0.47, 0.08, 0.09]);
const front = (w0, w1, y0, y1) => (x, y, z) => max(abs(z) - (w0 + (w1 - w0) * clamp((y - y0) / (y1 - y0))), y0 - y, y - y1, -x);
const sun = (x, y, z) => { const r = hypot(y - 0.235, z), a = Math.atan2(y - 0.235, z), ray = 0.052 + 0.018 * max(0, cos(a * 8)) ** 0.6 - (r < 0.034 ? 0 : 0); return max(r - ray, -x); };

const mitt = (s) => melt(0.022, at(egg(0.062, 0.066, 0.056), 0.0, -0.215, 0), ...[0, 1, 2].map((i) => tube([0.03, -0.235, -0.032 + i * 0.032, 0.026], [0.066, -0.24, -0.032 + i * 0.032, 0.024], [0.064, -0.205, -0.03 + i * 0.03, 0.021])), tube([0.012, -0.2, -0.05 * s, 0.026], [0.056, -0.195, -0.052 * s, 0.024], [0.074, -0.218, -0.03 * s, 0.02]));
const gauntlet = carve(turned([-0.175, 0.05, 0.047], [-0.1, 0.058, 0.054], [-0.02, 0.078, 0.074], [0.02, 0.088, 0.084]), 0.01, at(drum(0.072, 0.03), 0, 0.03, 0)), sleeve = bumpy(turned([-0.225, 0.052, 0.052], [-0.14, 0.075, 0.074], [-0.02, 0.087, 0.084], [0.05, 0.07, 0.066]), (x, y, z) => 0.004 * sin(y * 70 + z * 14 + noise(x * 12, y * 9, z * 12) * 3));

export const PIECES = {
  head: [[
    part('fur', (x, y, z, g) => { const m = MOUTH(x, y, z); if (m < 0.012) return [INK, SNOW, clamp((m - 0.0015) / 0.007)]; const rim = EYE(0)(x, y, z); if (rim < 0.022) return ['#26304A', SNOW, clamp((rim - 0.011) / 0.007)]; const b = brow(x, y, z); if (b < 0.012 && x > 0.1) return ['#6F84A8', SNOW, clamp((b - 0.002) / 0.008)]; return [SNOW, FROST, clamp(-g[1] * 0.8 + clamp(-x * 1.5) + clamp((0.02 - y) * 1.2) + noise(x * 9, y * 9, z * 9) * 0.12)]; }, head),
    // A strong upper lid, sloping down towards the nose, is what makes him look brave
    part('fur', (x, y, z) => ['#26304A', SNOW, clamp((y - 0.098 - (abs(z) - 0.146) * 0.42) / 0.009 - 0.9)], meet(0.004, EYE(0.006), (x, y, z) => 0.098 + (abs(z) - 0.146) * 0.42 - y)),
    part('eye', INK, melt(0.012, at(egg(0.04, 0.032, 0.044), 0.482, -0.047, 0), at(egg(0.02, 0.03, 0.02), 0.484, -0.07, 0))),
  ], 0.0072, [[-0.36, -0.36, -0.46], [0.56, 0.52, 0.46]]],
  eye: [[part('eye', '#FFFFFF', egg(0.046, 0.076, 0.058))], 0.006, [[-0.06, -0.09, -0.07], [0.06, 0.09, 0.07]], { ao: 0 }],
  ear: [[part('fur', (x, y, z, g) => { return x > -0.01 && inside(x, y, z) < 0.01 ? ['#C98F9E', '#E3C3CC', clamp(y * 4)] : [SNOW, ICE, clamp((y - 0.17) * 9)]; }, fluff(melt(0.03, ear, lock([0.035, -0.0, 0.03], [0.06, 0.16, 0.02], 0.028), lock([0.035, -0.0, -0.03], [0.062, 0.13, -0.025], 0.028)), 26, 0.002))], 0.007, [[-0.13, -0.1, -0.16], [0.13, 0.36, 0.16]]],
  chest: [[
    part('cloth', NAVY, bumpy(torso, (x, y, z) => 0.006 * noise(x * 11, y * 7, z * 11))),
    part('cloth', TEAL, meet(0.01, puff(torso, 0.012), front(0.08, 0.092, -0.06, 0.4))), part('gold', GOLD, meet(0.006, piping(puff(torso, 0.008), front(0.08, 0.092, -0.2, 0.6), 0.0125), (x, y) => max(-0.05 - y, y - 0.42))), part('gold', '#FFCE5C', meet(0.012, puff(torso, 0.024), sun)),
    part('leather', HIDE, meet(0.006, puff(torso, 0.02), (x, y, z) => abs((y - 0.2) * 0.8 + z * 0.62) - 0.022)), part('gold', GOLD, at(turn(box(0.014, 0.034, 0.03, 0.01), 0.65, 0, 0), 0.158, 0.31, -0.13)),
    part('fur', (x, y, z) => [SNOW, FROST, clamp((0.44 - y) * 5)], melt(0.02, limb([0, 0.38, 0], [0.01, 0.56, 0], 0.1, 0.085))),
    part('cloth', (x, y, z) => [TEAL, DARKTEAL, clamp((0.375 - y) * 8)], bumpy(melt(0.02, at(turn(ring(0.142, 0.06), 0, 0, 0.12), 0.012, 0.455, 0), at(turn(ring(0.168, 0.052), 0, 0, 0.2), 0.012, 0.392, 0)), (x, y, z) => { const a = Math.atan2(z, x); return 0.008 * sin(a * 5 + y * 60 + noise(x * 9, y * 9, z * 9) * 2.5); })),
    part('gold', GOLD, carve(at(turn(drum(0.05, 0.016, 0.008), 0, 0, 1.45), 0.205, 0.375, 0.05), 0.004, at(turn(ring(0.032, 0.006), 0, 0, 1.45), 0.222, 0.375, 0.05))),
  ], 0.0082, [[-0.3, -0.09, -0.32], [0.32, 0.6, 0.32]]],
  hips: [[
    part('cloth', NAVY, carve(pleat(skirt, 11, 0.012), 0.01, at(drum(0.2, 0.05), 0, -0.29, 0))), part('gold', GOLD, piping(pleat(skirt, 11, 0.012), (x, y) => y + 0.258, 0.014)),
    part('cloth', TEAL, meet(0.01, puff(skirt, 0.02), front(0.104, 0.08, -0.29, 0.06))), part('gold', GOLD, meet(0.006, piping(puff(skirt, 0.016), front(0.104, 0.08, -0.284, 0.2), 0.0135), (x, y) => y - 0.05)),
    part('leather', HIDE, at(size(ring(0.172, 0.03), 1, 1.15, 1.16), 0, 0.03, 0)), part('gold', GOLD, carve(at(box(0.02, 0.052, 0.055, 0.012), 0.196, 0.03, 0), 0.004, at(box(0.04, 0.03, 0.033, 0.008), 0.205, 0.03, 0))),
    part('leather', '#9A623A', at(box(0.05, 0.062, 0.036, 0.022), 0.05, -0.06, 0.235)), part('leather', DARK, at(box(0.056, 0.03, 0.042, 0.018), 0.05, -0.02, 0.235)), part('gold', GOLD, at(ball(0.012), 0.05, -0.045, 0.282)),
  ], 0.0082, [[-0.32, -0.33, -0.36], [0.34, 0.13, 0.36]]],
  shoulder: [[part('cloth', NAVY, sleeve), part('gold', GOLD, at(ring(0.055, 0.011), 0, -0.2, 0))], 0.0082, [[-0.13, -0.25, -0.13], [0.13, 0.09, 0.13]]],
  guard: [[
    part('steel', STEEL, meet(0.01, shell(egg(0.142, 0.135, 0.135), 0.009), (x, y) => -y - 0.0)), part('steel', STEEL, meet(0.01, shell(at(egg(0.13, 0.11, 0.128), 0, -0.045, -0.012), 0.009), (x, y) => -y - 0.06)),
    part('gold', GOLD, melt(0.004, size(ring(0.142, 0.013), 1, 1, 0.955), at(size(ring(0.13, 0.011), 1, 1, 0.98), 0, -0.062, -0.012), limb([-0.1, 0.1, 0], [0.1, 0.1, 0], 0.012), at(ball(0.026), 0, 0.142, 0))),
  ], 0.0078, [[-0.18, -0.12, -0.18], [0.18, 0.2, 0.18]]],
  ...Object.fromEntries([1, -1].map((s) => [s > 0 ? 'forearmR' : 'forearmL', [[
    part('leather', (x, y) => (y > 0.0 ? DARK : HIDE), gauntlet), part('gold', GOLD, melt(0.003, at(ring(0.086, 0.009), 0, 0.02, 0), at(ring(0.054, 0.008), 0, -0.165, 0))), part('leather', DARK, at(ring(0.066, 0.009), 0, -0.075, 0)), part('leather', '#3E4763', mitt(s)),
  ], 0.0076, [[-0.12, -0.31, -0.12], [0.14, 0.07, 0.12]]]])),
  thigh: [[part('cloth', '#E9DFCB', bumpy(turned([-0.21, 0.058, 0.056], [-0.12, 0.084, 0.08], [0, 0.104, 0.098], [0.06, 0.09, 0.08]), (x, y, z) => 0.004 * sin(y * 60 + noise(x * 10, y * 8, z * 10) * 4)))], 0.011, [[-0.14, -0.31, -0.14], [0.14, 0.1, 0.14]]],
  boot: [[
    part('leather', HIDE, melt(0.03, turned([-0.24, 0.064, 0.06], [-0.12, 0.074, 0.07], [0.0, 0.086, 0.082]), at(egg(0.125, 0.06, 0.082), 0.048, -0.232, 0))), part('leather', DARK, meet(0.012, at(egg(0.142, 0.09, 0.092), 0.05, -0.25, 0), (x, y) => max(y + 0.258, -y - 0.292))),
    part('leather', '#A86C42', at(size(ring(0.088, 0.028), 1, 1.2, 0.95), 0, -0.012, 0)), part('leather', DARK, melt(0.004, at(turn(ring(0.076, 0.011), 0, 0, 0.12), 0, -0.13, 0), at(turn(ring(0.084, 0.011), 0, 0, -0.5), 0.014, -0.198, 0))), part('gold', GOLD, at(box(0.012, 0.02, 0.02, 0.006), 0.082, -0.12, 0)),
  ], 0.0082, [[-0.16, -0.31, -0.14], [0.24, 0.05, 0.14]]],
  // One long piece, bent by its joints
  tail: [[part('fur', (x, y, z, g) => [SNOW, x < -0.82 ? '#FFFFFF' : FROST, clamp(-g[1] * 0.6 + 0.1 + noise(x * 7, y * 7, z * 7) * 0.2)], fluff(melt(0.045, tube([0.04, 0, 0, 0.05], [-0.1, 0, 0, 0.085], [-0.3, 0, 0, 0.16], [-0.5, 0, 0, 0.212], [-0.7, 0, 0, 0.21], [-0.86, 0, 0, 0.15], [-1.0, 0.0, 0, 0.07], [-1.12, 0.02, 0, 0.012]), ...Array.from({ length: 30 }, (_, i) => { const t = i / 29, x = -0.16 - t * 0.62, a = i * 2.4, r = 0.05 + 0.15 * sin(min(1, (t + 0.12) * 1.25) * 1.9), out = r * (1.12 - t * 0.35) + 0.018; return lock([x + 0.12, sin(a) * r * 0.8, cos(a) * r * 0.8], [x - 0.26, sin(a + 0.25) * out, cos(a + 0.25) * out], 0.085, 0.0); })), 9, 0.005))], 0.0115, [[-1.18, -0.36, -0.36], [0.12, 0.36, 0.36]]],
  cape: [[part('cloth', (x, y, z) => (y < -0.585 + 0.012 * sin(z * 30) ? GOLD : [TEAL, DARKTEAL, clamp(-y * 0.9 + (x > 0 ? 0.35 : 0))]), (x, y, z) => { const t = clamp(-y / 0.66), w = 0.135 + 0.15 * t, wave = 0.022 * t * sin(z * 27 + 0.6) + 0.012 * t * sin(z * 51 + 2); return max(abs(x - wave) - 0.0085, abs(z) - w, y - 0.03, -0.64 - y + 0.018 * sin(z * 30)) * 0.8; })], 0.009, [[-0.07, -0.72, -0.33], [0.07, 0.06, 0.33]]],
  sword: [[
    part('steel', (x, y, z) => (abs(z) < 0.014 ? '#A9BACD' : '#F4F8FC'), carve((x, y, z) => { const t = clamp((y - 0.1) / 0.95), w = 0.044 + 0.02 * sin(t * 2.6) - (t > 0.78 ? ((t - 0.78) / 0.22) ** 1.6 * 0.052 : 0); return max((abs(x) * 3.2 + abs(z) - max(0.001, w)) * 0.3, 0.05 - y, y - 1.06); }, 0.003, both(at(box(0.004, 0.33, 0.008, 0.003), 0.017, 0.44, 0)), at(box(0.004, 0.33, 0.008, 0.003), -0.017, 0.44, 0))),
    part('leather', DARK, bumpy(at(drum(0.021, 0.12), 0, -0.04, 0), (x, y, z) => 0.003 * sin(y * 150 + Math.atan2(z, x)))), part('gold', GOLD, melt(0.02, at(ball(0.036), 0, -0.178, 0), at(ring(0.022, 0.012), 0, -0.145, 0))),
    part('gold', GOLD, melt(0.02, both(tube([0, 0.082, 0, 0.034], [0, 0.086, 0.08, 0.024], [0, 0.066, 0.15, 0.019], [0, 0.1, 0.19, 0.013])), at(egg(0.036, 0.05, 0.045), 0, 0.09, 0))), part('eye', '#17C9B6', both((x, y, z) => egg(0.014, 0.02, 0.02)(abs(x) - 0.032, y - 0.092, z))),
  ], 0.0062, [[-0.07, -0.24, -0.23], [0.07, 1.1, 0.23]]],
};
/** For design/cover.html, which needs a fox who's shouting */
export const CLAY = { SNOW, FROST, INK, EYE, brow, ruff, crown };
