// The Windworks on paper: a tower with a wing off each side, each one a bit further round than it should be, so the map of it is a pinwheel. Numbers only. The rules are in sim/windworks.js.
import { layout } from './rooms.js';
export const NAMES = { gate: 'The Loading Bay', hub: 'The Dynamo Hall', belts: 'The Belt Room', fans: 'The Draughty Corridor', box: 'The Bandstand', shaft: 'The Updraught', attic: 'The Loft', roof: 'The Weathervane' };
const L = layout({ OX: 3400, OZ: 72, first: 'gate',
  shapes: { gate: [0, 34, 19, 13, 2], hub: [0, 8, 21, 19, 3], belts: [28, 9, 23, 19, 2], fans: [-28, 8, 23, 17, 2], box: [-28, -18, 21, 17, 3], shaft: [0, -20, 19, 27, 1.5], attic: [28, -22, 17, 14, 2], roof: [0, -54, 31, 26, 8] },
  // copper opens once the dynamo's had a spark
  ways: [['hub-gate', 'hub', 'gate', null], ['dynamo', 'hub', 'belts', 'copper', 0, 9], ['key1', 'fans', 'hub', 'key', 0, 12], ['fans-box', 'box', 'fans', null], ['shaft-hub', 'shaft', 'hub', null], ['balcony', 'box', 'shaft', null, 0, -19], ['shaft-attic', 'shaft', 'attic', null, 0, -22], ['royal', 'roof', 'shaft', 'royal']],
  // Nothing at all: [room, x, z, half width, half depth, 'a', or 'c' if it's only there at the end of the last fight]
  pits: [['belts', -1.6, 7.9, 6.0, 1.8, 'a'], ['belts', 7.6, 7.9, 2.0, 1.8, 'a'], ['fans', 0.1, -1.1, 6.5, 3.3, 'a'], ['fans', -2.6, 7.4, 9.2, 1.7, 'a'], ['fans', -11.1, -1.6, 0.9, 7.4, 'a'], ['shaft', 0, 0, 7, 10, 'a'], ['shaft', -8.5, 7.5, 1.5, 2.5, 'a'], ['shaft', -8.5, -5.6, 1.5, 4.4, 'a'], ['shaft', 8.5, 5.5, 1.5, 4.5, 'a'], ['shaft', 8.5, -7.5, 1.5, 2.5, 'a'], ['attic', 0.4, 0, 4.6, 7.4, 'a'], ['roof', -13.2, 0, 2.5, 4.4, 'b'], ['roof', 13.2, 0, 2.5, 4.4, 'b'], ['roof', 0, 0, 6.2, 6.2, 'c']],
});
export const { OX, OZ, HALF, ROOMS, PASSAGES, EXIT, PITS, DIPS, first, at, inRoom, inBox, hall, pit, roomAt, dip } = L;
const put = (list) => list.map(([k, x, z, ...more]) => [...at(k, x, z), ...more]);
/** Sheep that have been rubbed up against the carpet, and pots of honey. Static starts things. Honey keeps your feet on the floor */
export const SHEEP = put([['gate', -6.4, -2.6], ['gate', 6.4, 1.6], ['belts', -9, 4.2], ['shaft', -8.4, 3.2], ['roof', -4.4, 10.6], ['roof', 0, -11]]), HONEY = put([['fans', 9.4, 0.4], ['fans', -8.6, -6.6], ['roof', 4.4, 10.6], ['roof', -11.4, -5.6]]);
export const SPRINGS = [...SHEEP.map(([x, z]) => ['spark', x, z, 1.7]), ...HONEY.map(([x, z]) => ['honey', x, z, 1.7])];
/** Things that want a spark: [x, z] */
export const COILS = { dynamo: at('hub', 7.6, -5.4), motor: at('belts', -9, -5.6), vent: at('shaft', -2.6, -7.6) };
/** Moving floor: [x, z, half width, half depth, which way, how fast]. They all go the other way for a while when the motor's had a spark */
export const BELTS = put([['belts', -5.6, -1.7, 1.6, 7.7, 1, 4], ['belts', -1.6, -1.7, 1.6, 7.7, -1, 4], ['belts', 2.4, -1.7, 1.6, 7.7, 1, 4], ['belts', 7.6, -0.3, 1.9, 6.3, 1, 8.8]]), REVERSED = 9;
/** Where the wind blows all the time: [room, x, z, half width, half depth, how hard each way] */
export const WINDS = [['fans', -1.8, 4, 8.6, 2.2, 0, 9], ['fans', -8.4, -1.4, 2.4, 3.4, -9, 0], ['fans', 0, -6.4, 6.4, 2.1, 0, 9]].map(([k, x, z, ...more]) => [...at(k, x, z), ...more, k]);
/** Warm air coming up: [x, z, how wide, always on?] */
export const VENTS = put([['shaft', -3, -0.6, 2.1, false], ['attic', 0.4, 0, 2.2, true]]), VENTED = 12;
/** A cog you can stand on */
export const COGS = put([['shaft', 3.6, -3, 2.1]]), PERCH = [...at('roof', 0, 0), 2.9];
/** The four big fans on the roof: [x, z], and how long each one blows and then rests */
export const FANS = put([['roof', -10.2, -8.2], ['roof', 10.2, -8.2], ['roof', 10.2, 8.2], ['roof', -10.2, 8.2]]), BLOWS = 6, RESTING = 6;
export const DYNAMO = [...at('hub', 0, 1.4), 2.3], STAND = at('box', 0, -6);
export const CHESTS = { key1: at('belts', 7.6, -7.9), ledge: at('attic', 6.6, 4.4), petal: at('attic', 6.6, -2), kite: at('box', 0, -2.4), royal: at('shaft', 3.6, -3.4), heart: at('roof', 0, 8), hour: at('roof', 0, 4) };
export const POTS = put([['gate', -8, 4.4], ['gate', 8, -4.6], ['gate', -8, -4.8], ['hub', -8.6, 6.8], ['hub', 8.8, 7], ['hub', -8.8, -7], ['hub', -7.6, -7.4], ['belts', -10.2, -8], ['belts', 10.4, -4], ['belts', -10.4, 1.4], ['fans', 10.4, 7], ['fans', 10.2, -7.2], ['fans', 9, 7.4], ['box', -9, -5.4], ['box', 9, -5.4], ['box', -9, 6], ['box', 9, 6], ['shaft', -8, 12.2], ['shaft', 8, 12.2], ['shaft', -8, -12.2], ['shaft', 8, -12.2], ['attic', -7.2, -5.2], ['attic', -7.2, 5.2], ['attic', 7.2, -5.4], ['roof', -7, -11.4], ['roof', 7, -11.4]]);
export const PILLARS = put([['gate', -6.4, 3.4], ['gate', 6.4, -3.4], ['box', -7.4, -2], ['box', 7.4, -2], ['box', -7.4, 3.6], ['box', 7.4, 3.6]]), SHELVES = [];
export const SOLID = [[...DYNAMO], [...STAND, 2.2, 0.8, 0], ...SHEEP.map(([x, z]) => [x, z, 0.5]), ...HONEY.map(([x, z]) => [x, z, 0.5]), ...Object.values(COILS).map(([x, z]) => [x, z, 0.4]), ...FANS.map(([x, z]) => [x, z, 1.0]), ...PILLARS.map(([x, z]) => [x, z, 0.5])];
export const GUARDS = {
  hub: { who: [['pilot', -4, -4], ['pilot', 4, -4], ['mouser', -6, 3]] }, belts: { who: [['mouser', -9, 0.6], ['mouser', -8.6, -3]] }, fans: { who: [['pilot', 2, 4], ['pilot', -8, -2], ['pilot', 0, -6]] }, box: { shut: true, who: [['maestro', -3, -3], ['understudy', 3, -3]], champ: ['maestro', 'understudy'] },
  attic: { who: [['mouser', -6, 2], ['mouser', -6, -3], ['pilot', 6.4, 1]] }, roof: { boss: 'cockerel', at: [0, -4] },
};
export const RESTS = { gate: at('gate', 0, 2), hub: at('hub', 0, 6.4), box: at('box', 3, 5.4), shaft: at('shaft', 0, 11.8), door: at('shaft', 0, -11.9) };
export const HOLDS = { key1: ['key'], ledge: ['buttons', 100], petal: ['petal'], kite: ['kite'], royal: ['royal'] };
export const TINTS = { gate: ['#B89468', '#C8A070'], hub: ['#A98A66', '#B98A54'], belts: ['#9A8A78', '#A08468'], fans: ['#A8A898', '#98A8A4'], box: ['#A4705C', '#A85A48'], shaft: ['#9CA8B0', '#8CA4B4'], attic: ['#B8A074', '#C4A46C'], roof: ['#8C9CB0', '#7C90AC'] };
