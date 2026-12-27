// The Great Hive on paper: twelve six-sided rooms, the passages between them, and what stands where. Numbers only.
// It sits a thousand metres east of the valley, so nothing in one can bump into anything in the other.
export const OX = 1000, OZ = 62;
/** [middle x, middle z, width, depth, how pointed its ends are] */
const SHAPES = {
  front: [0, 54, 14, 11, 0.32], pantry: [0, 37, 18, 14, 0.3], candle: [-24, 37, 17, 13.5, 0.3], hub: [0, 14, 23, 19, 0.28], drip: [-27, 14, 21, 13.5, 0.3], sort: [27, 14, 21, 15, 0.3],
  smoke: [-52, 14, 18, 14, 0.3], barracks: [-52, -6, 20, 15, 0.3], combs: [-78, -6, 19, 17, 0.3], stair: [0, -9.5, 18, 13, 0.3], nursery: [24, -9.5, 13, 11.5, 0.3], throne: [0, -33, 27, 21, 0.28],
};
export const NAMES = { front: 'The Front Door', pantry: 'The Pantry', candle: 'The Candle Room', hub: 'The Great Comb', drip: 'The Drip Gallery', sort: 'The Sorting Room', smoke: 'The Smokery', barracks: 'The Barracks', combs: 'The Turning Combs', stair: 'The Royal Stair', nursery: 'The Nursery', throne: 'The Throne of Wax' };
export const ROOMS = Object.fromEntries(Object.entries(SHAPES).map(([k, [x, z, w, d, p]]) => [k, { k, x: x + OX, z: z + OZ, w, d, poly: [[w / 2, 0], [w / 2 - d * p, d / 2], [-w / 2 + d * p, d / 2], [-w / 2, 0], [-w / 2 + d * p, -d / 2], [w / 2 - d * p, -d / 2]].map(([a, b]) => [a + x + OX, b + z + OZ]) }]));
/** Every way through: [name, from, to, what's across it]. wax melts, key takes a key, bells opens when both have rung, swarm when it's calm */
const WAYS = [['pantry-front', 'pantry', 'front', null], ['pantry-candle', 'candle', 'pantry', null], ['wax', 'hub', 'pantry', 'wax'], ['key1', 'drip', 'hub', 'key'], ['hub-sort', 'hub', 'sort', null], ['drip-smoke', 'smoke', 'drip', null], ['key2', 'barracks', 'smoke', 'key'], ['comb', 'combs', 'barracks', null], ['bells', 'stair', 'hub', 'bells'], ['nurse', 'stair', 'nursery', null], ['royal', 'throne', 'stair', 'royal']];
export const HALF = 1.55; // half the width of a passage
export const PASSAGES = WAYS.map(([id, a, b, door]) => { const A = ROOMS[a], B = ROOMS[b], up = Math.abs(A.x - B.x) < 1; /* up: it runs north to south, and a is the north end */
  const from = up ? A.z + A.d / 2 : A.x + A.w / 2, to = up ? B.z - B.d / 2 : B.x - B.w / 2, mid = (from + to) / 2; return up ? { id, a, b, door, up, x: A.x, z: mid, box: [A.x - HALF, from - 1.6, A.x + HALF, to + 1.6] } : { id, a, b, door, up, x: mid, z: A.z, box: [from - 2.6, A.z - HALF, to + 2.6, A.z + HALF] }; });
/** The way out, south of the front door */
export const EXIT = { x: OX, z: ROOMS.front.z + 7.4 }; PASSAGES.push({ id: 'out', a: 'front', b: 'front', door: null, up: true, x: OX, z: EXIT.z, box: [OX - HALF, ROOMS.front.z + 4, OX + HALF, ROOMS.front.z + 9.4] });
const at = (k, x, z) => [ROOMS[k].x + x, ROOMS[k].z + z];

/** Holes in the floor, with honey a long way down: [room, x, z, half width, half depth] */
export const PITS = [['hub', -6.6, -4.7, 1.9, 1.5], ['hub', 6.6, -4.7, 1.9, 1.5], ['drip', 0, 0, 5.4, 7]].map(([k, x, z, a, b]) => [...at(k, x, z), a, b]);
/** Bits of crust that sag when he stands on them: [x, z, r] */
export const RAFTS = [[4.0, 0.2], [1.5, -1.6], [-1.1, 0.4], [-3.8, -0.9], [1.9, 2.5], [-0.9, 3.4], [-3.7, 2.3]].map(([x, z]) => [...at('drip', x, z), 1.32]);
/** Where honey, and something burning, can be had: [what, x, z, how near] */
export const SPRINGS = [['honey', ...at('front', -4.6, 1.6), 1.7], ['honey', ...at('pantry', 5.6, 2.6), 1.9], ['fire', ...at('candle', -5.6, -2.4), 1.7], ['fire', ...at('hub', 0, 2.4), 1.8], ['fire', ...at('smoke', 0.2, 0.2), 1.7], ['honey', ...at('combs', 5.6, 4.4), 1.8], ['fire', ...at('stair', -5.4, 2.4), 1.7], ['honey', ...at('throne', -9.4, 4.6), 2], ['honey', ...at('throne', 9.4, 4.6), 2], ['fire', ...at('throne', -3.6, -8.2), 1.6], ['fire', ...at('throne', 3.6, -8.2), 1.6]];
/** Candles to light in the Candle Room, before the first goes out again */
export const WICKS = [[5, -3.6], [5.2, 3.4], [-3.4, 4.2]].map(([x, z]) => at('candle', x, z));
export const SMOKERS = [[-5.6, 2.6], [5.4, 3.4], [5.2, -3.6]].map(([x, z]) => at('smoke', x, z)), BOSSMOKERS = [[-6.2, -1.6], [6.2, -1.6]].map(([x, z]) => at('throne', x, z));
/** Draughts: they blow for a while, then rest. [x, z, half width, half depth, the way it blows, seconds later than the others] */
export const DRAUGHTS = [[...at('candle', 11.7, 0), 1.3, 1.6, [0, 1], 0], [ROOMS.pantry.x, ROOMS.pantry.z - 3.4, 4.6, 0.95, [1, 0], 1.6]], BLOW = 1.25, CALM = 2.1;
/** Moving belts: [x, z, half width, half depth, speed along x, speed along z] */
export const BELTS = [[...at('sort', -1, -3.7), 5.4, 1.25, 2.9, 0], [...at('sort', 1, 3.7), 5.4, 1.25, -2.9, 0]];
/** The stack of jars in front of the second key. Only something heavy will shift it */
export const STACK = [...at('sort', 7.0, 0), 0.6, 5.6];
/** Hanging bells, too far to reach on foot */
export const BELLS = [[-6.6, -4.7], [6.6, -4.7]].map(([x, z]) => at('hub', x, z));
/** Two walls that turn round the royal key: [radius, half the gap in radians, speed] and the red cap that stops each */
export const WHEELS = { x: at('combs', -2.2, 0)[0], z: at('combs', -2.2, 0)[1], rings: [[4.7, 0.3, 2.3], [2.6, 0.5, -3.1]], thick: 0.28, stop: 7 };
export const CRADLES = [[-3.4, -2.2], [0.6, -3.3], [3.7, -0.9]].map(([x, z]) => at('nursery', x, z)), TUNE = [1, 0, 2, 1];
export const CHESTS = { key1: at('candle', 1.4, 0), key2: at('sort', 8.5, 0), sling: at('barracks', 0, -4.6), royal: [WHEELS.x, WHEELS.z], petal: at('nursery', 0, 2.4), ledge: at('drip', -8.6, 0), heart: at('throne', 0, 1), hour: at('throne', 0, -3) };
/** Pots of pollen to break. Every other one has a heart in it when he needs one, so that's never down to luck */
export const POTS = [['front', -4.4, -2.6], ['front', 3.4, 3.6], ['pantry', 7, -1.4], ['pantry', -7.4, 0.6], ['candle', -1.6, -5.4], ['candle', 1.6, 5.3], ['hub', -9.4, 3], ['hub', 9.2, 3.6], ['hub', -4.6, 7.4], ['hub', 5, 7.6], ['drip', 7.6, 4.4], ['drip', 7.4, -4.4], ['drip', -7, 4.6], ['sort', -7.4, -4], ['sort', -5.8, 6], ['smoke', -7, -3], ['smoke', 6.8, 0.4], ['barracks', -6.6, -5], ['barracks', 6.6, 5], ['barracks', 0, 6.2], ['combs', 7.2, -3.4], ['combs', 6.6, 1.4], ['stair', 6.6, 3.2], ['stair', 7, -2], ['stair', -7, -1.4], ['throne', -11, 1], ['throne', 11, 1], ['throne', -7, 8.6], ['throne', 7, 8.6]].map(([k, x, z]) => at(k, x, z));
/** Solid things that never move: [x, z, r] or [x, z, half width, half depth, turn] */
export const SOLID = [...SPRINGS.map(([k, x, z]) => [x, z, k === 'fire' ? 0.62 : 0.95]), ...WICKS.map(([x, z]) => [x, z, 0.32]), ...SMOKERS.map(([x, z]) => [x, z, 0.5]), ...BOSSMOKERS.map(([x, z]) => [x, z, 0.5]), ...CRADLES.map(([x, z]) => [x, z, 0.6]),
  [...at('pantry', -5.4, -4.6), 1.5, 0.45, 0], [...at('pantry', 4.4, -5.4), 1.5, 0.45, 0], [...at('pantry', -5.8, 3.6), 0.6], [...at('front', 4.7, -1.6), 0.5], [...at('sort', -7.6, 2.6), 0.6], [...at('barracks', -7.4, 3.4), 0.6], [...at('barracks', 7.2, -3.8), 0.6], [...at('throne', 0, -6.6), 1.5]];
/** Who's in each room. shut: the doors stay shut till they're beaten */
export const GUARDS = {
  pantry: { shut: true, who: [['jackdaw', -3, -2.4], ['jackdaw', 2.4, -3], ['jackdaw', -1, 1]] }, candle: { who: [['hornet', 2, -3.4], ['hornet', -1, 3]] }, drip: { who: [['jackdaw', -8, -1.2], ['jackdaw', -8, 1.4]] }, sort: { who: [['roller', 1, 0]] }, smoke: { who: [['hornet', -3, -3], ['hornet', 3, 0.6]] },
  barracks: { shut: true, brothers: true, who: [['roller', -3.4, -1.6], ['roller', 3.4, -1.6]] }, combs: { who: [['hornet', 5.6, -3], ['hornet', 6, 0]] }, stair: { shut: true, who: [['guard', -3, -2], ['guard', 3, -2], ['hornet', 0, -4]] },
};
/** Where he starts again */
export const RESTS = { front: at('front', 0, 1.6), hub: at('hub', 1.9, 4.4), stair: at('stair', -3.4, 3.4) };

/** How far inside a six-sided room, below zero when he's in it */
const inside = (poly, x, z) => { let d = -1e9; for (let i = 0; i < 6; i++) { const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % 6], ex = bx - ax, ez = bz - az, l = Math.hypot(ex, ez); d = Math.max(d, ((x - ax) * ez - (z - az) * ex) / l); } return d; };
export const inRoom = (k, x, z) => inside(ROOMS[k].poly, x, z);
export const inBox = ([a, b, c, d], x, z) => Math.max(a - x, x - c, b - z, z - d);
/** Below zero anywhere there's floor, or would be if it weren't for the holes */
export function hall(x, z) { let d = 1e9; for (const k in ROOMS) { const R = ROOMS[k]; if (Math.abs(x - R.x) < R.w / 2 + 4 && Math.abs(z - R.z) < R.d / 2 + 4) d = Math.min(d, inside(R.poly, x, z)); } for (const p of PASSAGES) d = Math.min(d, inBox(p.box, x, z)); return d; }
export const pit = (x, z) => { let d = 1e9; for (const [a, b, c, e] of PITS) d = Math.min(d, Math.max(Math.abs(x - a) - c, Math.abs(z - b) - e)); return d; };
export const roomAt = (x, z) => { let best = null, d0 = 1.2; for (const k in ROOMS) { const d = inside(ROOMS[k].poly, x, z); if (d < d0) { d0 = d; best = k; } } return best; };
