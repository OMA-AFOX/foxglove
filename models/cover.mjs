// The cover picture's own pieces: a fox who's shouting, and a king who's laughing. Only design/cover.html uses these, so they aren't kept
// in the repo: node models/bake.mjs cover
import { abs, at, ball, both, box, carve, clamp, egg, hypot, limb, max, meet, melt, noise, part, ring, size, tube, turn } from './clay.mjs';
import { CLAY as F, PIECES as fox } from './fox.mjs';
import { CLAY as K, PIECES as king } from './king.mjs';

// The fox: his jaw drops, and there's a proper mouth in there
const gape = at(turn(egg(0.19, 0.062, 0.088), 0, 0, 0.3), 0.37, -0.165, 0), corners = both(tube([0.4, -0.13, 0.05, 0.016], [0.3, -0.115, 0.115, 0.013], [0.235, -0.072, 0.155, 0.004]));
const skull = melt(0.08, at(egg(0.262, 0.25, 0.268), 0.0, 0.075, 0), limb([0.12, 0.0, 0], [0.43, -0.05, 0], 0.15, 0.06), both(at(egg(0.17, 0.13, 0.13), 0.06, -0.07, 0.15)), at(turn(egg(0.15, 0.045, 0.082), 0, 0, 0.36), 0.27, -0.215, 0));
const mouth = melt(0.012, gape, corners), head = carve(melt(0.05, melt(0.03, skull, F.brow), ...F.ruff, ...F.crown), 0.012, F.EYE(0.004), mouth);
const [skin, lid] = fox.head[0];
// The king: beak wide open, eyes that look where he's going
const LOOK = [0.84, -0.12, 0.53], eye = (x, y, z) => { const p = [x - 0.165, y - 0.055, abs(z) - 0.17], l = hypot(...p) || 1, c = (p[0] * LOOK[0] + p[1] * LOOK[1] + p[2] * LOOK[2]) / l; return c > 0.965 ? '#1A0510' : c > 0.8 ? ['#FFB02E', '#E8301A', clamp((c - 0.8) * 7)] : '#FFF3C4'; };
const lower = size(tube([0.12, -0.13, 0, 0.1], [0.3, -0.27, 0, 0.068], [0.45, -0.36, 0, 0.034], [0.5, -0.375, 0, 0.006]), 1, 1, 0.92), upper = size(tube([0.16, 0.0, 0, 0.125], [0.42, 0.015, 0, 0.09], [0.62, -0.05, 0, 0.048], [0.7, -0.17, 0, 0.007]), 1, 1, 0.86), throat = at(turn(egg(0.27, 0.085, 0.082), 0, 0, -0.3), 0.33, -0.13, 0);
const [feathers, , , , , ...crownJewels] = king.head[0];
export const PIECES = {
  foxHead: [[
    { ...skin, f: head, colour: (x, y, z, g) => { const m = mouth(x, y, z); if (m < 0.004) return ['#5A1426', '#A83244', clamp((-0.12 - y) * 9)]; if (m < 0.013) return [F.INK, F.SNOW, clamp((m - 0.004) / 0.009)]; const rim = F.EYE(0)(x, y, z); if (rim < 0.022) return ['#26304A', F.SNOW, clamp((rim - 0.011) / 0.007)]; const b = F.brow(x, y, z); if (b < 0.012 && x > 0.1) return ['#5C7098', F.SNOW, clamp((b - 0.002) / 0.008)]; return [F.SNOW, F.FROST, clamp(-g[1] * 0.8 + clamp(-x * 1.5) + clamp((0.02 - y) * 1.2) + noise(x * 9, y * 9, z * 9) * 0.12)]; } }, lid,
    part('eye', F.INK, melt(0.012, at(egg(0.044, 0.034, 0.048), 0.482, -0.024, 0), at(egg(0.02, 0.026, 0.02), 0.486, -0.046, 0))),
    part('eye', '#E8697A', at(turn(egg(0.1, 0.02, 0.05), 0, 0, 0.36), 0.31, -0.196, 0)), part('bone', '#FFFFFF', melt(0.002, both(limb([0.42, -0.1, 0.036], [0.422, -0.137, 0.037], 0.012, 0.003)), both(limb([0.39, -0.176, 0.045], [0.393, -0.158, 0.045], 0.009, 0.003)))),
  ], 0.0062, [[-0.36, -0.36, -0.46], [0.56, 0.52, 0.46]]],
  kingHead: [[
    { ...feathers, f: carve(feathers.f, 0.02, throat) }, part('leather', K.BEAK, carve(upper, 0.015, throat)), part('leather', K.BEAK2, carve(lower, 0.012, throat)), part('eye', ['#3A0614', '#8E1E34', 0.5], meet(0.01, melt(0.02, at(egg(0.2, 0.09, 0.07), 0.2, -0.1, 0)), (x, y, z) => throat(x, y, z) - 0.012)), part('eye', '#E8596E', at(turn(egg(0.17, 0.022, 0.045), 0, 0, -0.42), 0.31, -0.215, 0)),
    part('eye', eye, both(at(ball(0.088), 0.165, 0.055, 0.17)), 0.005), part('feather', K.INKY, both(tube([0.3, 0.07, 0.05, 0.035], [0.275, 0.115, 0.14, 0.046], [0.2, 0.185, 0.235, 0.04], [0.07, 0.27, 0.33, 0.008]))), ...crownJewels,
  ], 0.0085, [[-0.5, -0.5, -0.42], [0.76, 0.66, 0.42]]],
  kingWing: [king.wing[0], 0.012, ...king.wing.slice(2)], kingBody: [king.body[0], 0.012, ...king.body.slice(2)],
};
