// Chests, what's in the way of them, and the drawbridge's winch. Ground level is y = 0.
import { abs, at, ball, box, bumpy, carve, clamp, cos, drum, egg, hypot, limb, max, meet, melt, min, noise, part, ring, sin, tube, turn } from './clay.mjs';
import { b, planks, span } from './town.mjs';

const GOLD = '#E8B23A', OAK = (x, y, z) => ['#8E5230', '#5E3320', clamp(0.4 + noise(x * 6, y * 9, z * 6) * 0.5)];
/** Three thick stems tangled over each other, all teeth */
const stems = Array.from({ length: 5 }, (_, i) => { const a = i * 1.257, c = cos(a), s = sin(a); return tube([c * 0.72, -0.1, s * 0.72, 0.13], [c * 0.45 - s * 0.3, 0.6 + 0.12 * (i % 2), s * 0.45 + c * 0.3, 0.12], [-c * 0.1 - s * 0.35, 1.05 + 0.1 * (i % 3), -s * 0.1 + c * 0.35, 0.1], [-c * 0.62, 0.72 - 0.1 * (i % 2), -s * 0.62, 0.07], [-c * 0.8, 0.2, -s * 0.8, 0.03]); });
const spikes = Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 0.25 + 0.5 * ((i * 0.37) % 1), y = 0.25 + 0.85 * ((i * 0.618) % 1), x = cos(a) * r, z = sin(a) * r; return limb([x, y, z], [x * 1.45, y + 0.12, z * 1.45], 0.06, 0.004); });
const chunk = (k, wide, high) => bumpy(melt(0.06, at(turn(box(wide, high, wide * 0.8, 0.12), 0.08, 0.4 + k, 0.1), 0, high * 0.85, 0), at(turn(box(wide * 0.55, high * 0.5, wide * 0.6, 0.1), -0.1, 1.1 + k, 0.2), wide * 0.55, high * 0.4, 0.3)), (x, y, z) => 0.05 * noise(x * 2.4, y * 2.4, z * 2.4));
const seams = (x, y, z) => min(abs(noise(x * 1.5 + 3, y * 1.5, z * 1.5)), abs(noise(x * 1.1, y * 1.3 + 7, z * 1.1)));

export const PIECES = {
  chest: [[part('wood', OAK, planks(b(0, 0.27, 0, 0.44, 0.26, 0.31, 0.03), 5)), part('gold', GOLD, melt(0.006, b(-0.33, 0.27, 0, 0.05, 0.275, 0.33, 0.015), b(0.33, 0.27, 0, 0.05, 0.275, 0.33, 0.015), b(0, 0.5, 0, 0.455, 0.035, 0.325, 0.012))), part('plain', '#2A1720', b(0, 0.53, 0, 0.38, 0.02, 0.25))], 0.026, span(0.55, -0.03, 0.62, 0.45), { ao: 0.2 }],
  // Hinged along its back edge, which is at the origin
  lid: [[part('wood', OAK, planks(meet(0.01, at(turn(drum(0.31, 0.44, 0.02), 0, 0, 1.5708), 0, 0, 0.31), (x, y) => -y), 5)), part('gold', GOLD, melt(0.006, ...[-0.33, 0.33].map((x) => meet(0.006, at(turn(drum(0.335, 0.05, 0.012), 0, 0, 1.5708), x, 0, 0.31), (p, y) => -y - 0.01)), b(0, 0.03, 0.62, 0.1, 0.12, 0.035, 0.02))), part('plain', '#2A1720', b(0, 0.03, 0.655, 0.02, 0.045, 0.012, 0.005))], 0.026, [[-0.55, -0.12, -0.08], [0.55, 0.4, 0.75]], { ao: 0.15 }],
  thorns: [[part('wood', (x, y, z) => ['#4A2140', '#7A3A5C', clamp(0.2 + y * 0.6 + noise(x * 4, y * 4, z * 4) * 0.3)], melt(0.03, ...stems)), part('bone', (x, y) => ['#D9A0B8', '#FFE9EE', clamp(y)], melt(0.004, ...spikes)), part('leaf', '#5B2F63', melt(0.004, ...Array.from({ length: 12 }, (_, i) => at(turn(egg(0.12, 0.03, 0.08), 0.5 * sin(i), i, 0.4), cos(i * 2.4) * 0.55, 0.45 + 0.6 * abs(sin(i * 1.7)), sin(i * 2.4) * 0.55))))], 0.04, span(1.15, -0.1, 1.45), { ao: 0.3 }],
  crack: [[part('stone', (x, y, z, g) => (seams(x, y, z) < 0.045 ? '#2B2430' : ['#8A7E86', '#C9BDB4', clamp(0.35 + g[1] * 0.35 + noise(x * 2, y * 2, z * 2) * 0.35)]), carve(chunk(0, 0.78, 0.85), 0.02, (x, y, z) => (seams(x, y, z) - 0.03) * 0.5))], 0.05, span(1.3, -0.1, 2.0), { ao: 0.35 }],
  ice: [[part('eye', (x, y, z) => ['#6FB6EA', '#EAFBFF', clamp(0.25 + y * 0.45 + noise(x * 2, y * 2, z * 2) * 0.3)], chunk(1.3, 0.74, 0.95)), part('plain', '#FBFDFF', bumpy(at(egg(0.95, 0.16, 0.85), 0, 0.02, 0), (x, y, z) => 0.04 * noise(x * 4, y * 4, z * 4)))], 0.052, span(1.3, -0.12, 2.25), { ao: 0.25 }],
  winch: [[part('wood', OAK, planks(melt(0.01, b(-0.45, 0.45, 0, 0.09, 0.5, 0.3, 0.03), b(0.45, 0.45, 0, 0.09, 0.5, 0.3, 0.03), b(0, 0.05, 0, 0.7, 0.07, 0.42, 0.02)), 5)), part('cloth', '#D9B56A', bumpy(at(turn(drum(0.24, 0.36, 0.03), 0, 0, 1.5708), 0, 0.72, 0), (x) => 0.02 * sin(x * 60))), part('steel', '#7A8088', melt(0.01, at(turn(ring(0.22, 0.035), 0, 0, 1.5708), 0.62, 0.72, 0), limb([-0.7, 0.72, 0], [0.7, 0.72, 0], 0.04)))], 0.032, span(0.95, -0.05, 1.15, 0.55), { ao: 0.25 }],
};
