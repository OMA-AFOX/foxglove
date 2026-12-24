// The practice meadow: what's where. No drawing in here, so tests can run round it.
export const SIZE = { wide: 64, deep: 50, x: 24, z: 16.5 };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// The path: a loop over both bridges
const KNOTS = [[-9, -5], [-9.2, -9], [-3, -12.4], [5, -11.6], [9.8, -9.2], [10, -5], [10.6, -0.5], [14.6, 5], [9, 10.4], [0.5, 8.6], [-8, 11], [-14.6, 6.4], [-10.4, 1], [-9, -2]];
export const PATH = KNOTS.flatMap((b, i) => { const n = KNOTS.length, a = KNOTS[(i + n - 1) % n], c = KNOTS[(i + 1) % n], d = KNOTS[(i + 2) % n]; return Array.from({ length: 14 }, (_, k) => { const t = k / 14; return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)); }); });
export const lane = (x, z) => { let m = 1e9; for (const [a, b] of PATH) { const d = (a - x) ** 2 + (b - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
/** Suns to run through, in order */
export const SUNS = Array.from({ length: 12 }, (_, i) => PATH[Math.round(((i + 0.5) / 12) * PATH.length + 140) % PATH.length]);

export const CURVE = [-5, 1.1, 0.25, 0.6], HALF = 1.22, BRIDGES = [-9, 10];
export const bank = (x) => CURVE[0] + CURVE[1] * Math.sin(x * CURVE[2] + CURVE[3]);
export const stream = (x, z) => Math.abs(z - bank(x));

// A ledge to run up and hop off: a rounded block with a ramp on its left
export const LEDGE = { x: 0.4, z: 2, a: 3.6, b: 2, r: 0.9, high: 1.1, ramp: [-6, -3.1], wide: 1.15 };
export const ledge = (x, z) => { const { r } = LEDGE, u = Math.abs(x - LEDGE.x) - LEDGE.a + r, v = Math.abs(z - LEDGE.z) - LEDGE.b + r; return Math.hypot(Math.max(0, u), Math.max(0, v)) + Math.min(0, Math.max(u, v)) - r; };
export const ramp = (x, z) => (Math.abs(z - LEDGE.z) < LEDGE.wide && x > LEDGE.ramp[0] && x < LEDGE.ramp[1] + 0.6 ? Math.min(1, (x - LEDGE.ramp[0]) / (LEDGE.ramp[1] - LEDGE.ramp[0])) * LEDGE.high : 0);
/** How high the ground is for drawing. The edges slope a little so that they can be seen */
export const height = (x, z) => { const e = 1 - smooth(LEDGE.wide, LEDGE.wide + 0.35, Math.abs(z - LEDGE.z)), r = x > LEDGE.ramp[0] && x < LEDGE.x ? Math.min(1, (x - LEDGE.ramp[0]) / (LEDGE.ramp[1] - LEDGE.ramp[0])) * LEDGE.high * e : 0; return Math.max(LEDGE.high * (1 - smooth(-0.02, 0.32, ledge(x, z))), r) - 0.62 * (1 - smooth(0.95, 1.5, stream(x, z))); };
const onBridge = (x, z) => { for (const b of BRIDGES) { const d = z - bank(b); if (Math.abs(x - b) < 0.95 && Math.abs(d) < 1.85) return 0.12 + 0.34 * Math.cos((d / 1.8) * 1.57) + 0.02; } return 0; };
/** How high the ground is underfoot */
export const floor = (x, z) => Math.max(ledge(x, z) < 0.12 ? LEDGE.high : 0, ramp(x, z), onBridge(x, z));
export const surface = (x, z) => (onBridge(x, z) ? 'wood' : lane(x, z) < 0.75 ? 'stone' : 'grass');

// Things in the way. Trees: [x, z, size]
export const TREES = [[-20, -12, 1.4], [-15.5, -13.8, 1.3], [-14, -8.6, 1.2], [-21.5, -4, 1.35], [-20.5, 3, 1.3], [-20, 11.5, 1.4], [-15.5, 14.6, 1.3], [-4.4, -8.6, 1.2], [2, -15, 1.35], [8, -15.2, 1.25], [22, -14, 1.4], [21.5, -3, 1.3], [16.6, -1.6, 1.2], [21, 6, 1.35], [18, 13.4, 1.4], [11.6, 15.2, 1.25], [5.4, 5.2, 1.15], [-5.4, 7.2, 1.2], [-15.6, 1.8, 1.15], [3.2, -1.7, 1.1]];
export const BUSHES = [[-12, -11.4, 1], [-6.5, -14, 1.05], [0.8, -9.2, 0.95], [12.6, -12, 1], [6.8, -2.2, 0.95], [-5.8, -1.6, 1], [-13, -1.8, 0.9], [13.6, 11.6, 1], [-11, 7.2, 1.05], [3, 12, 0.95], [17.8, 7.2, 1], [-18, 7.4, 1.1]];
export const ROCKS = [[-3.2, -3, 0.9, 0], [5, -8.2, 1, 1], [12.8, -3.6, 0.9, 1], [-7.4, 4, 0.9, 1], [7.4, 7.6, 0.8, 0], [-12.6, -6.8, 1, 0], [1.8, -7.2, 0.75, 1], [16.4, 9.8, 1, 0], [-16.8, -1, 1, 1], [7.6, 1.9, 0.9, 1]];
export const BARRELS = Array.from({ length: 6 }, (_, i) => [-5 + i * 2.2, 14 + (i % 2 ? 0.25 : -0.25)]), FIRE = [14.2, -5.6], HOUSE = [16.6, -11.4];
export const FENCES = [...[0, 1, 2, 3, 4].map((i) => [-19.5 + i, -9.6]), ...[0, 1, 2, 3].map((i) => [19 + i, -8.4]), ...[0, 1, 2].map((i) => [-1.4 + i, 11.2])];
export const FLOCK = [[-17, 3.6], [-18.2, 5], [-16.2, 9.8], [18.4, 2.4], [6.2, -13.4]];
export const ROUND = [...TREES.map(([x, z, s]) => [x, z, 0.26 * s]), ...BUSHES.map(([x, z, s]) => [x, z, 0.56 * s]), ...ROCKS.map(([x, z, s]) => [x, z, 0.4 * s]), ...BARRELS.map(([x, z]) => [x, z, 0.33]), [...FIRE, 0.6]];
export const BOXES = [[HOUSE[0], HOUSE[1], 1.85, 1.5], ...FENCES.map(([x, z]) => [x + 0.5, z, 0.5, 0.06])];
const first = PATH.indexOf(SUNS[0]), [sx, sz] = PATH[(first + PATH.length - 9) % PATH.length], [tx, tz] = PATH[(first + PATH.length - 6) % PATH.length];
/** On the path, looking at the first sun */
export const START = { x: sx, z: sz, face: Math.atan2(tz - sz, tx - sx) };
