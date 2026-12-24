// The Souldier. After Arthur's painting: a low bell of a helmet over an empty hollow, carved plates around it, worn armour,
// a narrow waist, long thin horns, and a black sword held point down. There is no face. There is only dark.
import { abs, at, ball, both, box, bumpy, carve, clamp, cos, drum, egg, hypot, limb, max, meet, melt, min, noise, part, piping, puff, ring, shell, sin, size, spots, tube, turn, turned } from './clay.mjs';

const BLACK = '#1D1B26', IRON = '#302D3B', PLUM = '#4C435E', BONE = '#8498A2', RUNE = '#B8674C', DARK = '#000000';
const worn = (f, k = 0.006, s = 9) => bumpy(f, (x, y, z) => k * (noise(x * s, y * s, z * s) + 0.5 * noise(x * s * 2.7, y * s * 2.7, z * s * 2.7)));
const shade = (a, b) => (x, y, z, g) => [a, b, clamp(noise(x * 6, y * 6, z * 6) * 0.35 + 0.35 + g[1] * 0.3)];

const trunk = turned([-0.12, 0.13, 0.19], [0.0, 0.135, 0.2], [0.2, 0.19, 0.29], [0.5, 0.265, 0.44], [0.82, 0.29, 0.58], [1.02, 0.25, 0.58], [1.13, 0.17, 0.44], [1.2, 0.1, 0.28]);
const hollow = melt(0.12, at(egg(0.24, 0.3, 0.19), 0.22, 1.02, 0), at(egg(0.17, 0.26, 0.11), 0.27, 0.76, 0));
// Thick carved plates lean in towards the hollow from each shoulder
const plate = (x, y, z, lean, long, wide) => both(at(turn(box(0.045, long, wide, 0.022), lean, 0, -0.16), x, y, z));
const collar = melt(0.012, both(tube([0.06, 1.24, 0.21, 0.05], [0.2, 1.17, 0.25, 0.052], [0.3, 1.0, 0.245, 0.05], [0.35, 0.8, 0.17, 0.042], [0.36, 0.62, 0.07, 0.036], [0.36, 0.55, 0.0, 0.032])), plate(0.27, 0.98, 0.35, -0.5, 0.23, 0.075), plate(0.24, 0.95, 0.49, -0.42, 0.21, 0.05));
const runes = both(melt(0.004, ...[[1.13, 0.292], [1.05, 0.33], [0.97, 0.37], [0.89, 0.415], [0.81, 0.455]].flatMap(([y, z], i) => { const x = 0.325 - (1.0 - y) * 0.13 + (y > 1.05 ? -0.012 : 0), t = 0.0075, o = [[[-0.026, -0.03], [-0.026, 0.02], [0.026, 0.02], [0.026, -0.02]], [[-0.028, 0.02], [0.028, 0.02], [0.0, 0.02], [0.0, -0.03]], [[0.026, 0.026], [-0.026, 0.026], [-0.026, -0.024], [0.02, -0.024]]][i % 3]; return [tube(...o.map(([a, b]) => [x + 0.02 - b * 0.12, y + b - a * 0.42, z + a * 0.9 + b * 0.35, t]))]; })));
const layers = (z0) => melt(0.012, ...[[0.0, 0.21, 0.0], [-0.13, 0.195, 0.035], [-0.26, 0.17, 0.045], [-0.38, 0.14, 0.035]].map(([dy, r, dz], i) => meet(0.012, shell(at(egg(r * 1.12, r * 0.92, r), 0, 1.0 + dy, z0 + dz), 0.02), (x, y) => 1.0 + dy - 0.03 - y)));
const point = (...p) => tube(...p);

/** One hand on the sword. s is which side it comes from, y is how high it grips */
const row = [0.052, 0.018, -0.016, -0.05];
const gauntlet = (s, y) => melt(0.02, limb([0.44, 0.03, 0.17 * s], [0.52, y, 0.085 * s], 0.062, 0.055), at(egg(0.05, 0.072, 0.045), 0.535, y, 0.066 * s), ...row.map((o, i) => tube([0.545, y + o, 0.075 * s, 0.021], [0.606, y + o * 1.06, 0.056 * s, 0.0205], [0.622, y + o * 1.04, 0.004 * s, 0.018], [0.603, y + o - 0.006, -0.04 * s, 0.013], [0.572, y + o - 0.014, -0.066 * s, 0.003])), tube([0.5, y + 0.05, 0.05 * s, 0.024], [0.49, y + 0.075, 0.0, 0.02], [0.515, y + 0.07, -0.045 * s, 0.006]));
const knuckles = (s, y) => melt(0.002, ...row.map((o) => at(turn(egg(0.012, 0.0155, 0.02), 0, 0.75 * s, 0), 0.618, y + o * 1.06, 0.05 * s)), ...row.map((o) => at(egg(0.01, 0.0135, 0.016), 0.632, y + o * 1.04, 0.008 * s)));

export const PIECES = {
  torso: [[
    part('armour', shade(BLACK, IRON), carve(worn(trunk), 0.03, hollow)),
    part('glow', DARK, meet(0.01, hollow, puff(trunk, -0.03))),
    // Bands of old iron sweep from his shoulders to his waist
    part('armour', shade(IRON, PLUM), worn(meet(0.012, melt(0.006, ...[0.3, 0.385, 0.47].map((o, i) => both(piping(puff(trunk, 0.004), (x, y, z) => (z - (o * 0.55 + (y - 0.05) * (0.3 + i * 0.09))) * 0.55, 0.03)))), (x, y) => max(0.08 - y, y - 0.98, -x)), 0.005, 12)),
    part('armour', shade(IRON, PLUM), worn(collar, 0.004, 14)), part('gold', RUNE, runes, 0.009),
    // Overlapping plates down his front, worn pale along their lower edges
    ...[[0.44, 0.27], [0.345, 0.25], [0.255, 0.225], [0.17, 0.195], [0.09, 0.165]].map(([y0, w], i) => { const low = (z) => y0 - 0.055 + z * z * 1.15, f = worn(meet(0.012, (x, y, z) => trunk(x, y, z) - 0.012 - 0.022 * clamp((y0 + 0.055 + z * z * 1.15 - y) / 0.11), (x, y, z) => max(low(z) - y, y - y0 - 0.06 - z * z * 1.15, abs(z) - w, 0.02 - x)), 0.005, 13); return part('armour', (x, y, z) => ['#7C7F92', IRON, clamp((y - low(z)) / 0.03 + noise(x * 14, y * 14, z * 14) * 0.7 - 0.1)], f, 0.011); }),
    part('armour', shade(BLACK, PLUM), both(worn(layers(0.67), 0.004, 12))),
    part('armour', shade(BLACK, '#5A4A78'), melt(0.03, both(point([0, 1.1, 0.72, 0.085], [-0.01, 1.32, 0.8, 0.062], [0, 1.56, 0.86, 0.032], [0.01, 1.78, 0.885, 0.004])), both(point([0, 1.0, 0.82, 0.05], [0, 1.16, 0.95, 0.034], [0, 1.31, 1.05, 0.004])), both(point([0, 0.86, 0.83, 0.045], [0, 0.96, 0.96, 0.028], [0, 1.06, 1.07, 0.004])))),
    part('armour', shade(BLACK, '#5A4A78'), both(point([-0.03, 1.1, 0.33, 0.085], [-0.03, 1.22, 0.4, 0.05], [-0.03, 1.34, 0.405, 0.036], [-0.035, 1.75, 0.385, 0.024], [-0.03, 2.12, 0.4, 0.003])), 0.014),
    // Waist: a plated belt, with a claw of bone at the front
    part('armour', shade(IRON, PLUM), melt(0.01, at(size(ring(0.165, 0.045), 1, 1.1, 1.4), 0, -0.02, 0), at(size(ring(0.15, 0.03), 1, 1.1, 1.4), 0, 0.075, 0))), part('armour', shade(IRON, PLUM), melt(0.01, ...[-0.8, -0.35, 0.35, 0.8, 2.6, 3.7].map((a) => point([0.2, -0.02, 0, 0.022], [0.215, -0.02 + cos(a) * 0.05, sin(a) * 0.06, 0.017], [0.2, -0.02 + cos(a) * 0.1, sin(a) * 0.1, 0.004]))), 0.01),
  ], 0.017, [[-0.45, -0.25, -1.15], [0.55, 2.2, 1.15]], { ao: 0.3 }],
  helmet: [[
    part('armour', (x, y, z, g) => [IRON, '#6A4F86', clamp(y * 1.5 + noise(x * 9, y * 9, z * 9) * 0.3)], carve(worn(turned([-0.02, 0.262, 0.25], [0.04, 0.25, 0.24], [0.14, 0.22, 0.212], [0.24, 0.15, 0.145], [0.32, 0.075, 0.072], [0.4, 0.032, 0.032], [0.47, 0.026, 0.026]), 0.004, 11), 0.012, at(egg(0.235, 0.2, 0.222), 0.02, -0.06, 0))),
    part('armour', PLUM, melt(0.008, at(size(ring(0.262, 0.024), 1, 1, 0.955), 0, -0.02, 0), at(ring(0.035, 0.014), 0, 0.4, 0), at(egg(0.052, 0.04, 0.052), 0, 0.5, 0), both(limb([0.258, 0.0, 0.03], [0.1, 0.27, 0.05], 0.013, 0.008)))), part('gold', RUNE, at(size(ring(0.27, 0.008), 1, 1, 0.955), 0, -0.036, 0), 0.01),
    part('glow', DARK, melt(0.1, at(egg(0.215, 0.18, 0.205), 0, -0.05, 0), at(egg(0.2, 0.26, 0.19), 0.02, -0.2, 0))),
  ], 0.0135, [[-0.34, -0.5, -0.34], [0.34, 0.6, 0.34]]],
  // Both arms come in to rest on the sword
  arms: [[
    part('armour', (x, y, z, g) => [BLACK, PLUM, clamp(0.4 + 0.5 * cos(Math.atan2(z - 0.66, x) * 9) + noise(x * 5, y * 5, z * 5) * 0.3)], both((x, y, z) => { const t = clamp((0.95 - y) / 0.52), cx = 0.02 + 0.06 * t, cz = 0.66 + 0.03 * sin(t * 3), a = Math.atan2(z - cz, x - cx); return (hypot(x - cx, z - cz) - (0.118 - 0.03 * t + 0.009 * cos(a * 9))) * 0.8 + max(0, 0.42 - y) + max(0, y - 0.95); })),
    part('armour', shade(BLACK, PLUM), both(worn(melt(0.03, limb([0.09, 0.42, 0.67], [0.46, 0.02, 0.16], 0.112, 0.066), at(egg(0.1, 0.115, 0.1), 0.05, 0.43, 0.69), point([0.02, 0.46, 0.7, 0.06], [-0.14, 0.54, 0.76, 0.004])), 0.004, 13))),
    part('armour', PLUM, both(melt(0.004, ...[0.25, 0.5, 0.75].map((t) => at(turn(ring(0.118 - t * 0.04, 0.014), -0.62, 0, -0.62), 0.09 + 0.37 * t, 0.42 - 0.4 * t, 0.67 - 0.51 * t))))),
    // Iron gauntlets, one above the other, with clawed fingers wrapped round the hilt
    part('armour', shade(IRON, PLUM), worn(melt(0.012, gauntlet(1, 0.085), gauntlet(-1, -0.05)), 0.003, 20), 0.0095),
    part('armour', (x, y, z) => ['#77748C', PLUM, clamp(0.45 + noise(x * 30, y * 30, z * 30) * 0.9)], melt(0.003, knuckles(1, 0.085), knuckles(-1, -0.05)), 0.008),
  ], 0.015, [[-0.25, -0.2, -0.95], [0.72, 1.05, 0.95]]],
  sword: [[
    part('armour', (x, y, z) => [BLACK, '#6B4C8E', clamp(0.15 + noise(x * 20, y * 5, z * 20) * 0.4)], (x, y, z) => { const t = clamp(-y / 1.75), w = (0.066 - 0.012 * t) * (t > 0.86 ? 1 - ((t - 0.86) / 0.14) ** 1.3 : 1); return max((abs(x) * 1.9 + abs(z) - max(0.001, w)) * 0.45, y - 0.02, -1.77 - y); }),
    part('armour', PLUM, melt(0.02, limb([0, -0.06, 0], [0, 0.2, 0], 0.03, 0.026), at(egg(0.045, 0.045, 0.045), 0, 0.235, 0), both(point([0, -0.05, 0.02, 0.03], [0, -0.1, 0.085, 0.024], [0, -0.19, 0.11, 0.004])))), part('glow', '#5A2A86', at(box(0.04, 0.55, 0.006, 0.003), 0, -0.72, 0), 0.009),
  ], 0.012, [[-0.09, -1.85, -0.16], [0.09, 0.32, 0.16]]],
  legs: [[
    part('armour', shade(BLACK, IRON), worn(melt(0.05, point([0.0, -0.05, 0.12, 0.125], [0.03, -0.55, 0.16, 0.095], [0.0, -1.05, 0.15, 0.06], [0.02, -1.24, 0.15, 0.05]), point([0.0, -0.05, -0.12, 0.125], [0.12, -0.5, -0.17, 0.1], [-0.04, -0.92, -0.19, 0.062], [-0.1, -1.08, -0.19, 0.05])), 0.006, 8)),
    // Long pointed boots, hanging down into the mist
    part('armour', shade(IRON, PLUM), melt(0.03, point([0.02, -0.98, 0.15, 0.078], [0.04, -1.2, 0.15, 0.07], [0.1, -1.36, 0.155, 0.045], [0.17, -1.58, 0.16, 0.004]), point([-0.05, -0.86, -0.19, 0.078], [-0.09, -1.05, -0.19, 0.068], [-0.04, -1.22, -0.2, 0.045], [0.03, -1.45, -0.21, 0.004]), point([-0.04, -1.14, 0.15, 0.04], [-0.14, -1.05, 0.15, 0.004]), point([-0.14, -1.0, -0.19, 0.04], [-0.24, -0.92, -0.19, 0.004]))),
    part('armour', shade(BLACK, PLUM), melt(0.02, both(at(turn(box(0.03, 0.2, 0.11, 0.025), -0.16, 0, 0.14), 0.15, -0.22, 0.15)), both(at(turn(box(0.13, 0.19, 0.03, 0.025), -0.24, 0, 0), 0, -0.2, 0.29)), at(egg(0.09, 0.1, 0.1), 0.06, -0.56, 0.16), at(egg(0.09, 0.1, 0.1), 0.15, -0.52, -0.17))),
  ], 0.016, [[-0.35, -1.65, -0.45], [0.35, 0.15, 0.45]]],
};
