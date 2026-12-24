// The first enemies, at the detail you can make out from the game's camera, and a heart to pick up.
import { PIECES as foes } from './foes.mjs';
import { abs, bumpy, max, part } from './clay.mjs';
import { lighter } from './title.mjs';
const heart = (x, y, z) => { const X = abs(x), a = Math.hypot(X - 0.11, y - 0.09, z * 1.5) - 0.135, t = Math.max(0, Math.min(1, (0.1 - y) / 0.32)), b = Math.hypot(Math.max(0, X - 0.23 * (1 - t)), Math.min(0, y + 0.22), z * 1.6) - 0.05 * (1 - t) - 0.02; const k = 0.08, h = Math.max(0, Math.min(1, 0.5 + (b - a) / (2 * k))); return (b + (a - b) * h - k * h * (1 - h)) * 0.7; };
export const PIECES = { ...lighter(foes, 1.9, null, { spoon: 1.2, fork: 1.3, lid: 1.7, wing: 1.7 }), heart: [[part('eye', '#E8344E', heart)], 0.02, [[-0.34, -0.36, -0.2], [0.34, 0.32, 0.2]], { ao: 0.1 }] };
