// The Sunken Temple on paper: ten rooms of white stone, the water in them, and what stands where. Numbers only. The rules are in sim/temple.js.
import { layout } from './rooms.js';
export const NAMES = { porch: 'The Bell Porch', hall: 'The Hall of Columns', crab: 'The Crab Court', lamp: 'The Lamp Room', library: 'The Drowned Library', garden: 'The Drowned Garden', eel: 'The Eel Pit', falls: 'The Hall of Falls', under: 'The Undercroft', basin: 'The Great Basin' };
const L = layout({ OX: 1400, OZ: 62, first: 'porch',
  shapes: { porch: [0, 50, 15, 11, 2.4], hall: [0, 30, 26, 21, 3.4], crab: [28, 30, 20, 15, 2.6], lamp: [52, 30, 18, 14, 2.6], library: [52, 9, 16, 12, 2.4], garden: [-29, 30, 22, 19, 3.2], eel: [-29, 3, 22, 19, 5.4], falls: [0, 3, 21, 15, 2.6], under: [29, 3, 25, 17, 2.6], basin: [0, -25, 31, 24, 6] },
  // key takes a key, sunk is under water when it's high, spray can't be seen through, copper wants static, bolt opens from its north side only
  ways: [['porch-hall', 'hall', 'porch', null], ['hall-crab', 'hall', 'crab', null], ['key1', 'crab', 'lamp', 'key'], ['deep', 'library', 'lamp', 'sunk'], ['dip', 'garden', 'hall', 'sunk'], ['garden-eel', 'eel', 'garden', null], ['spray', 'eel', 'falls', 'spray'], ['copper', 'falls', 'under', 'copper'], ['short', 'falls', 'hall', 'bolt'], ['royal', 'basin', 'falls', 'royal']],
  // Pools: [room, x, z, half width, half depth]
  pits: [['hall', 0, -5.1, 13.4, 2.9], ['garden', 0, -4.8, 11.4, 2.75], ['under', -3.6, 0, 2.7, 9], ['under', 6.1, 0, 2.7, 9]], dips: { dip: 1.15, deep: 1.15 },
});
export const { OX, OZ, HALF, ROOMS, PASSAGES, EXIT, PITS, DIPS, first, at, inRoom, inBox, hall, pit, roomAt, dip } = L;
/** Lilies, level with the floor when the water's high: [x, z, r, how far it drifts in x, in z, seconds there and back, how late] */
export const PADS = [['hall', -4, -5.1, 1.95, 1.6, 0, 7, 0], ['hall', 4, -5.1, 1.95, -1.6, 0, 7, 0], ['garden', -5.6, -4.8, 1.8, 2.0, 0, 6, 0], ['garden', 0.6, -4.8, 1.8, 2.0, 0, 6, 2], ['garden', 6.4, -4.8, 1.8, 2.0, 0, 6, 4], ['under', -3.6, -3.6, 1.75, 0, 1.9, 6, 0], ['under', -3.6, 3.6, 1.75, 0, -1.9, 6, 0.6], ['under', 6.1, -3.4, 1.75, 0, -1.9, 5, 0], ['under', 6.1, 3.6, 1.75, 0, 1.9, 5, 1]].map(([k, x, z, ...r]) => [...at(k, x, z), ...r]);
/** Big wheels that move the water from high to low and back. Where it stands, and what has to be done before it'll turn */
export const VALVES = [['lamp', 5.6, 0, 'posts'], ['garden', 4.2, 6.2], ['falls', -7.2, 4.4]].map(([k, x, z, needs]) => ({ x: at(k, x, z)[0], z: at(k, x, z)[1], room: k, needs }));
/** Glass bowls with a jellyfish in, for static */
export const SPRINGS = [['lamp', -5.4, 3.4], ['falls', 5.6, 4.6], ['under', -9.6, -4.4], ['basin', -8.6, 0], ['basin', 8.6, 0]].map(([k, x, z]) => ['spark', ...at(k, x, z), 1.75]);
/** Copper posts that hold a spark for a while: [x, z, what they belong to] */
export const POSTS = [['lamp', 1.2, -4.6, 'posts'], ['lamp', 1.2, 4.6, 'posts'], ['falls', -4.4, -4.6, 'copper'], ['falls', 7.6, -4.4, 'copper'], ['under', -9.4, 5, 'choir'], ['under', 1.2, -5.8, 'choir'], ['under', 11, 2.6, 'choir']].map(([k, x, z, of]) => ({ x: at(k, x, z)[0], z: at(k, x, z)[1], of, room: k }));
export const HELD = { posts: 11, copper: 10, choir: 13 };
/** Sheets of water that come down, and stop for breath: [x, z, half width, half depth, seconds later than the others] */
export const FALLS = [[...at('falls', 1.6, 0), 0.75, 7.4, 0], [...at('falls', -1.2, -4.8), 0.75, 2.7, 1.5]], POUR = 1.5, STOP = 1.9;
/** Copper columns in the Eel Pit */
export const COLUMNS = [[-5, -3.6], [5, -3.6], [-5, 3.6], [5, 3.6]].map(([x, z]) => at('eel', x, z));
/** Dry stones to stand on when the Basin floods. Two of them have a jellyfish next to them */
export const PLINTHS = [[-8.6, 1.9], [8.6, 1.9], [0, -7.6], [0, 7.4]].map(([x, z]) => [...at('basin', x, z), 1.35]), STEP = 0.42;
export const CHESTS = { key1: at('crab', 0, -3.6), ledge: at('hall', 7.6, -9), petal: at('library', 0, -3), goggles: at('eel', 0, -5.6), royal: at('under', 1.2, 0), heart: at('basin', 0, 2.4), hour: at('basin', 0, -2) };
export const POTS = [['porch', -5, -2.4], ['porch', 5, 2.6], ['hall', -10, 4], ['hall', 10.4, 4.4], ['hall', -5, 8.2], ['hall', 6, 8.4], ['crab', -7.6, -5], ['crab', 7.6, 5], ['crab', 7.4, -5], ['crab', -7.4, 5], ['crab', 3.4, 5.6], ['crab', -3.4, 5.6], ['lamp', -6.8, -4], ['lamp', 6.4, 4.8], ['library', -5.6, 3], ['library', 5.8, 2.6], ['garden', -8, 5.8], ['garden', -3.4, 7.4], ['garden', 8.6, 4], ['eel', -8.6, 0.4], ['eel', 8.6, 4.4], ['eel', 0, 7.6], ['falls', -8.6, -3], ['falls', 9, 1.8], ['under', -10.6, -0.8], ['under', 11, -5], ['basin', -12.6, -2.4], ['basin', 12.6, -2.4], ['basin', -7, 9], ['basin', 7, 9]].map(([k, x, z]) => at(k, x, z));
const COLS = [['hall', -8.4, 0], ['hall', 8.4, 0], ['hall', -8.4, 7], ['hall', 8.4, 7], ['porch', -5, 2.6], ['porch', 5, -2.4]];
export const PILLARS = COLS.map(([k, x, z]) => at(k, x, z)), SHELVES = [['library', -5, -4.4, 1.7, 0.45], ['library', 5, -4.4, 1.7, 0.45]].map(([k, x, z, a, b]) => [...at(k, x, z), a, b, 0]);
/** Solid things that never move: [x, z, r] or [x, z, half width, half depth, turn] */
export const SOLID = [...SPRINGS.map(([, x, z]) => [x, z, 0.62]), ...POSTS.map((p) => [p.x, p.z, 0.34]), ...VALVES.map((v) => [v.x, v.z, 0.75]), ...COLUMNS.map(([x, z]) => [x, z, 0.62]), ...PILLARS.map(([x, z]) => [x, z, 0.72]), ...SHELVES, [...at('crab', 0, 0), 1.25]];
export const GUARDS = {
  crab: { shut: true, who: [['potcrab', -4, 3], ['potcrab', 4, 3], ['potcrab', 3.6, -3]] }, lamp: { who: [['jelly', 0, 0]] }, library: { who: [['potcrab', -2, 1], ['potcrab', 2.4, 1]] }, garden: { who: [['jelly', -5, 3.4], ['sporeling', -6.6, 1], ['sporeling', 1.5, 4.4]] },
  eel: { shut: true, who: [['voltaire', 0, -2]], champ: ['voltaire'] }, falls: { who: [['jelly', -5, 0], ['potcrab', 5.5, 0]] }, under: { who: [['jelly', -8.4, 0.5], ['jelly', 1.2, 3.6]] }, basin: { boss: 'barnacle', big: 1.2, at: [0, -4.4] },
};
export const RESTS = { porch: at('porch', 0, 1.6), hall: at('hall', 0, 6.4), eel: at('eel', 0, 6), falls: at('falls', -3.4, 4.6) };
export const HOLDS = { key1: ['key'], ledge: ['buttons', 60], petal: ['petal'], goggles: ['goggles'], royal: ['royal'] };
export const TINTS = { porch: ['#B9B49C', '#DDD0B0'], hall: ['#A9B5A8', '#D2D2BC'], crab: ['#C2A685', '#DDB48C'], lamp: ['#7F8DB4', '#7C8FC4'], library: ['#9C90B0', '#8E7EB6'], garden: ['#8FAE8A', '#8DBB8B'], eel: ['#7E9CA4', '#5F95A4'], falls: ['#8DB2B4', '#7DBEC6'], under: ['#7592A8', '#5583AC'], basin: ['#A2ADA6', '#9CB4B6'] };
