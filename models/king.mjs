// The Crow King in flight, and what the title picture needs around him. He faces +x, and his wings reach out along z.
import { abs, at, ball, both, box, bumpy, carve, clamp, cos, drum, egg, hypot, limb, max, meet, melt, min, noise, part, piping, puff, ring, shell, sin, size, tube, turn, turned } from './clay.mjs';

const INKY = '#241D4A', LILAC = '#7060B4', SHEEN = '#3E63B8', BEAK = '#F29A28', BEAK2 = '#B8621A', RED = '#C22B34', DEEPRED = '#7E1626', GOLD = '#F0B536', ERMINE = '#F6F0E4', STONE = '#B4AC9E', STONE2 = '#7F786E', WOOD = '#8A5A38', DARKWOOD = '#5C3A24';
const plume = (x, y, z, g) => { const t = clamp(0.3 + g[1] * 0.3 + noise(x * 4, y * 4, z * 4) * 0.35); return t > 0.62 ? [LILAC, SHEEN, (t - 0.62) * 2] : [INKY, LILAC, t * 1.3]; };
const scruff = (f, k = 0.01) => bumpy(f, (x, y, z) => k * (noise(x * 9, y * 5, z * 9) + sin(y * 30 + noise(x * 6, y * 6, z * 6) * 4) * 0.5));
const blade = (p, q, w) => tube([...p, w * 0.75], [p[0] * 0.5 + q[0] * 0.5, p[1] * 0.5 + q[1] * 0.5, p[2] * 0.5 + q[2] * 0.5, w], [p[0] * 0.15 + q[0] * 0.85, p[1] * 0.15 + q[1] * 0.85, p[2] * 0.15 + q[2] * 0.85, w * 0.8], [...q, w * 0.12]);

// A spread wing: an arm, then three layers of feathers fanning from it
const arm = (t) => [0.05 + 0.3 * sin(t * 2.2), 0.1 + 0.22 * sin(t * 2.6), t * 1.55];
const fan = (n, long, wide, from, to, lift, sweep) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), p = arm(from + (to - from) * t), a = -0.12 + sweep * t ** 1.5, l = long * (0.72 + 0.42 * sin(t * 2.3)); return blade(p, [p[0] - cos(a) * l, p[1] - 0.1 - lift + 0.03 * (i % 2), p[2] + sin(a) * l], wide); });
const flatWing = size(melt(0.02, tube([...arm(0), 0.17], [...arm(0.35), 0.15], [...arm(0.7), 0.12], [...arm(1), 0.07]), ...fan(9, 0.5, 0.085, 0.02, 0.9, -0.06, 1.0), ...fan(11, 0.92, 0.09, 0.02, 1.0, 0.02, 1.36), ...Array.from({ length: 5 }, (_, i) => { const p = arm(0.98), a = 1.28 + i * 0.16, l = 1.18 - i * 0.12; return blade(p, [p[0] - cos(a) * l, p[1] - 0.02 + i * 0.02, p[2] + sin(a) * l], 0.085); })), 1, 0.55, 1);

const body = scruff(melt(0.1, at(egg(0.44, 0.58, 0.42), 0, 0, 0), at(egg(0.28, 0.3, 0.27), 0.08, 0.5, 0))), belly = at(egg(0.4, 0.52, 0.33), 0.12, -0.02, 0);
const waist = meet(0.02, puff(body, 0.022), (x, y, z) => max(-x + 0.02 + abs(z) * 0.1, y - 0.44 + abs(z) * 0.25, -0.42 - y));
const tailFeathers = melt(0.02, ...[-3, -2, -1, 0, 1, 2, 3].map((i) => size(blade([-0.18, -0.4, i * 0.05], [-0.78 + abs(i) * 0.05, -0.92 + abs(i) * 0.05, i * 0.17], 0.09), 1, 1, 1)));
const talon = (s) => { const X = 0.16, Y = -0.98, Z = 0.2 * s; return melt(0.02, limb([0.05, -0.45, 0.17 * s], [X - 0.02, Y + 0.1, Z], 0.062, 0.04), ...[-0.7, 0, 0.7, 3.1].map((a) => tube([X, Y + 0.08, Z, 0.04], [X + cos(a) * 0.14, Y + 0.06, Z + sin(a) * 0.14, 0.038], [X + cos(a) * 0.24, Y - 0.07, Z + sin(a) * 0.24, 0.03], [X + cos(a) * 0.25, Y - 0.2, Z + sin(a) * 0.25, 0.005]))); };
const head = scruff(melt(0.06, egg(0.3, 0.28, 0.27), ...[[-0.1, 0.05, 0.1], [-0.12, -0.04, -0.1], [-0.1, -0.1, 0.02], [-0.12, 0.08, -0.04]].map(([a, b, c]) => limb([a, b, c], [a - 0.3, b - 0.04, c * 1.8], 0.09, 0.01))), 0.006);
const crown = (x, y, z) => { const r = hypot(x, z), a = Math.atan2(z, x), peak = 0.12 + 0.17 * max(0, cos(a * 6)) ** 1.6, flare = 0.215 + y * 0.24; return max(abs(r - flare) - 0.016, y - peak, -y) * 0.8; };
const jewels = (k) => Array.from({ length: 6 }, (_, i) => i).filter((i) => i % 3 === k).map((i) => { const a = i * 1.0472; return at(ball(0.036), cos(a) * 0.288, 0.3, sin(a) * 0.288); });
const eye = (x, y, z) => { const d = hypot(y - 0.055, abs(z) - 0.17); return d < 0.028 && x > 0.12 ? '#2A0B05' : d < 0.052 && x > 0.1 ? '#FF7A1C' : '#FFD873'; };

export const PIECES = {
  body: [[
    part('feather', plume, melt(0.05, body, tailFeathers)), part('cloth', RED, waist), part('gold', GOLD, melt(0.003, ...[0.26, 0.08, -0.1, -0.27].map((y) => at(egg(0.03, 0.042, 0.042), 0.455 - (y - 0.02) ** 2 * 0.9 + 0.005, y, 0))), 0.012),
    part('gold', GOLD, meet(0.006, piping(puff(body, 0.022), (x, y, z) => (abs(z) - 0.27 + y * 0.12) * 0.8, 0.018), (x, y) => max(-x + 0.05, y - 0.36, -0.38 - y))),
    part('leather', BEAK2, melt(0.01, talon(1), talon(-1))),
    // A collar of stolen ermine, and a chain to go with it
    part('fur', (x, y, z) => (noise(x * 13, y * 13, z * 13) > 0.52 ? '#2A2433' : ERMINE), bumpy(at(turn(ring(0.3, 0.115), 0, 0, 0.16), 0.03, 0.56, 0), (x, y, z) => 0.022 * noise(x * 10, y * 10, z * 10))),
    part('gold', GOLD, melt(0.004, ...Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - 0.5) * 2.3; return at(egg(0.024, 0.034, 0.03), 0.33 * cos(a) + 0.115, 0.36 + 0.16 * (a * a) / 1.32, 0.33 * sin(a)); }))), part('eye', '#19B8A8', at(egg(0.04, 0.058, 0.05), 0.46, 0.33, 0)),
  ], 0.0165, [[-0.98, -1.28, -0.75], [0.7, 0.85, 0.75]], { ao: 0.3 }],
  head: [[
    part('feather', plume, head), part('leather', BEAK, melt(0.02, size(tube([0.2, -0.02, 0, 0.115], [0.42, -0.045, 0, 0.08], [0.58, -0.12, 0, 0.04], [0.63, -0.21, 0, 0.007]), 1, 1, 0.82))), part('leather', BEAK2, size(tube([0.18, -0.13, 0, 0.075], [0.38, -0.19, 0, 0.045], [0.47, -0.22, 0, 0.008]), 1, 1, 0.8)),
    part('eye', eye, both(at(ball(0.082), 0.165, 0.055, 0.17)), 0.007), part('feather', INKY, both(tube([0.27, 0.08, 0.06, 0.03], [0.255, 0.13, 0.13, 0.036], [0.19, 0.175, 0.22, 0.03], [0.09, 0.22, 0.29, 0.006]))),
    part('gold', GOLD, at(turn(melt(0.012, crown, at(ring(0.222, 0.026), 0, 0.02, 0), at(ring(0.238, 0.016), 0, 0.09, 0)), 0, 0, 0.1), -0.05, 0.22, 0), 0.0085),
    part('eye', '#E23B4A', at(turn(melt(0.002, ...jewels(0)), 0, 0, 0.1), -0.05, 0.22, 0), 0.01), part('eye', '#25B7E8', at(turn(melt(0.002, ...jewels(1)), 0, 0, 0.1), -0.05, 0.22, 0), 0.01), part('eye', '#3CC46A', at(turn(melt(0.002, ...jewels(2)), 0, 0, 0.1), -0.05, 0.22, 0), 0.01),
  ], 0.0125, [[-0.5, -0.34, -0.4], [0.7, 0.62, 0.4]]],
  wing: [[part('feather', plume, flatWing)], 0.0155, [[-1.25, -0.28, -0.2], [0.65, 0.4, 2.85]], { ao: 0.2 }],

  // A tower mill, with a cap that carries the sails
  mill: [[
    part('plaster', (x, y, z) => ['#FFF6E2', '#E0CFA8', clamp((1.4 - y) * 0.4 + noise(x * 2, y * 2, z * 2) * 0.3)], bumpy(turned([0, 0.95, 0.95], [1.5, 0.8, 0.8], [3.2, 0.62, 0.62]), (x, y, z) => 0.015 * noise(x * 4, y * 4, z * 4))), part('stone', (x, y, z) => [STONE2, '#CFC6B5', clamp(0.5 + noise(Math.floor(Math.atan2(z, x) * 5) * 3, Math.floor(y * 5) * 5, 1) * 0.6)], drum(1.02, 0.4, 0.05)),
    part('tile', '#D9512F', bumpy(at(turned([0, 0.8, 0.8], [0.35, 0.66, 0.66], [0.8, 0.3, 0.3], [1.0, 0.04, 0.04]), 0, 3.15, 0), (x, y, z) => 0.02 * sin(y * 30))), part('wood', DARKWOOD, melt(0.01, at(box(0.36, 0.62, 0.1, 0.04), 0, 0.62, 0.9), at(box(0.2, 0.22, 0.1, 0.03), 0, 2.1, 0.72), limb([0, 3.4, 0.4], [0, 3.42, 1.12], 0.09))),
  ], 0.055, [[-1.15, -0.45, -1.15], [1.15, 4.25, 1.25]], { ao: 0.5 }],
  sails: [[part('wood', WOOD, melt(0.01, ball(0.16), ...[0, 1, 2, 3].map((i) => turn(limb([0, 0, 0], [0, 2.6, 0], 0.055, 0.035), 0, 0, i * 1.5708)))), part('cloth', '#FFF1D8', melt(0.004, ...[0, 1, 2, 3].map((i) => turn(at(turn(box(0.27, 0.98, 0.022, 0.012), 0, 0.2, 0), 0.3, 1.52, 0.02), 0, 0, i * 1.5708))))], 0.036, [[-2.75, -2.75, -0.2], [2.75, 2.75, 0.2]], { ao: 0.2 }],
  crag: [[part('stone', (x, y, z, g) => g[1] > 0.55 && noise(x * 3, y * 3, z * 3) > -0.35 ? ['#4E9A3E', '#7FB848', clamp(0.5 + noise(x * 7, y * 7, z * 7) * 0.5)] : [STONE2, '#C9C0B0', clamp(0.45 + g[1] * 0.3 + noise(x * 2.5, y * 2.5, z * 2.5) * 0.4)],
    bumpy(melt(0.09, at(box(1.0, 0.5, 0.72, 0.2), 0, 0.1, 0), at(turn(box(0.62, 0.4, 0.5, 0.17), 0, 0.5, 0.05), -0.35, 0.56, -0.08), at(turn(box(0.4, 0.26, 0.34, 0.12), 0, -0.4, 0), 0.72, 0.42, 0.28), at(box(0.5, 0.35, 0.4, 0.15), -1.05, -0.05, 0.3)), (x, y, z) => 0.055 * noise(x * 2.6, y * 2.6, z * 2.6) + 0.02 * noise(x * 7, y * 7, z * 7)))], 0.032, [[-1.75, -0.6, -1.0], [1.35, 1.15, 0.95]], { ao: 0.4 }],
};
/** For design/cover.html, where he's enormous */
export const CLAY = { plume, scruff, crown, jewels, BEAK, BEAK2, GOLD, INKY };
