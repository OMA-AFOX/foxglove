// The Crow King's castle on paper. One way up, with a room for everything he's learned. Numbers only. The rules are in sim/cloudnest.js.
import { layout } from './rooms.js';
export const NAMES = { gate: 'The Front Step', hall: 'The Cutlery Hall', bath: 'The Royal Bath', clocks: 'The Long Gallery', kitchen: 'The Kitchens', drop: 'The Back Stairs', top: 'The Roof', nest: 'The Spare Room' };
const L = layout({ OX: 4200, OZ: 80, first: 'gate',
  shapes: { gate: [0, 60, 17, 13, 2], hall: [0, 38, 21, 19, 3], bath: [28, 38, 21, 17, 2], clocks: [28, 10, 15, 30, 2], kitchen: [0, 8, 25, 19, 2], drop: [-28, -8, 17, 40, 2], top: [0, -30, 33, 30, 7], nest: [0, -56, 13, 11, 3] },
  // eye opens when whatever's in the room before it has been done. gate only opens at the very end
  ways: [['hall-gate', 'hall', 'gate', null], ['gongs', 'hall', 'bath', 'eye'], ['taps', 'clocks', 'bath', 'eye'], ['clocks-kitchen', 'kitchen', 'clocks', null, 0, 2.6], ['oven', 'drop', 'kitchen', 'crack', 0, 8], ['drop-top', 'drop', 'top', null, 0, -24], ['nest', 'nest', 'top', 'gate']],
  // Holes, and the top of the stove: [room, x, z, half width, half depth, 'a', or 'l' for lava]
  pits: [['hall', 0, -6.4, 11, 3.4, 'a'], ['kitchen', 5, 0, 2.7, 10, 'l'], ['kitchen', -4.4, 0, 2.7, 10, 'l'], ['drop', 0, 0, 9, 12.5, 'a']],
});
export const { OX, OZ, HALF, ROOMS, PASSAGES, EXIT, PITS, DIPS, first, at, inRoom, inBox, hall, pit, roomAt, dip } = L;
const put = (list) => list.map(([k, x, z, ...more]) => [...at(k, x, z), ...more]);
/** Silver platters on strings, turning round: [x, z, how long for a turn, how late]. They only ring face on, and they have to be ringing all together */
export const GONGS = put([['hall', -6.6, -6.6, 2.3, 0], ['hall', 0, -7.4, 1.7, 0.4], ['hall', 6.6, -6.6, 2.9, 0.9]]), RINGS = 4.5;
/** The bath's full, except where there's a duckboard: [x, z, half width, half depth] */
export const BOARDS = put([['bath', -8.4, 0, 2.3, 8.6], ['bath', -4.9, 4.9, 1.7, 1.0], ['bath', -2.6, 2.9, 1.0, 3.0], ['bath', -0.3, 0.6, 3.2, 1.0], ['bath', 3.2, 0, 1.9, 1.9], ['bath', 0, 7.9, 1.9, 1.0]]);
export const TAPS = put([['bath', -2.6, -6.8], ['bath', 7.2, -6.4], ['bath', 9, 5], ['bath', 4, 6.8]]), HELD = 9;
/** A little glass that stops time, and blades much too quick without it: [x, z, how far across, seconds there and back, how late] */
export const STILLS = put([['clocks', -4.6, 11.4]]), STILL = 5.5, REST = 1.6, BLADES = put([['clocks', 0, 8, 6, 0.8, 0], ['clocks', 0, 5, 6, 0.92, 0.3], ['clocks', 0, 2, 6, 0.74, 0.5], ['clocks', 0, -1, 6, 0.86, 0.1], ['clocks', 0, -4, 6, 0.8, 0.6]]);
export const VENTS = put([['drop', 0, 3.3, 2.0], ['drop', 0, -3.3, 2.0]]), COGS = put([['drop', 4.6, 6.6, 1.9], ['drop', -4.6, 0, 1.9], ['drop', 4.6, -6.6, 1.9]]);
const SHEEP = put([['bath', -8.8, -5.6], ['top', 11.6, 9]]), BASINS = put([['kitchen', 10.4, 5.4], ['kitchen', 0.4, -6.6], ['kitchen', -9.6, -6.4], ['top', -11.6, -9]]), BOWLS = put([['top', 11.6, -9]]), HONEY = put([['top', -11.6, 9]]); export { BASINS, BOWLS, HONEY, SHEEP };
export const SPRINGS = [...SHEEP.map(([x, z]) => ['spark', x, z, 1.75]), ...BASINS.map(([x, z]) => ['water', x, z, 1.75]), ...BOWLS.map(([x, z]) => ['fire', x, z, 1.75]), ...HONEY.map(([x, z]) => ['honey', x, z, 1.75])];
export const CHESTS = {}, EGG = at('nest', 0, -1.4), KINGS = at('nest', -2.9, -2.5);
export const POTS = put([['gate', -6.4, -4], ['gate', 6.6, 3.8], ['gate', -6.8, 4], ['hall', -8.6, 6.6], ['hall', 8.6, 6.6], ['hall', -8.8, 0], ['bath', -9.6, 6.8], ['clocks', 6, 12.6], ['clocks', -6, -12.6], ['clocks', -6.4, -11.4], ['kitchen', 11, -8], ['kitchen', 0.4, 7.6], ['kitchen', -10.8, 7.6], ['kitchen', -11, 6.4], ['drop', -6.6, 17.6], ['drop', -6.8, 15.8], ['drop', 6.6, -18], ['drop', -6.6, -17.6], ['drop', -6.8, -15.6], ['top', -9, 12], ['top', 9, 12], ['top', -14, 4], ['top', 14, 4]]);
export const PILLARS = put([['gate', -6, 0], ['gate', 6, 0], ['hall', -8, 3.4], ['hall', 8, 3.4], ['clocks', -6, 6.5], ['clocks', 6, 6.5], ['clocks', -6, -6.5], ['clocks', 6, -6.5]]), SHELVES = [], THRONE = at('top', 0, -12.4);
export const SOLID = [...SHEEP.map(([x, z]) => [x, z, 0.5]), ...BASINS.map(([x, z]) => [x, z, 0.72]), ...BOWLS.map(([x, z]) => [x, z, 0.5]), ...HONEY.map(([x, z]) => [x, z, 0.5]), ...TAPS.map(([x, z]) => [x, z, 0.36]), ...STILLS.map(([x, z]) => [x, z, 0.5]), ...PILLARS.map(([x, z]) => [x, z, 0.6]), [...EGG, 1.0]];
export const GUARDS = {
  gate: { who: [['guard', -3, -3], ['guard', 3, -3], ['jackdaw', 0, -4]] }, hall: { who: [['guard', 0, 1], ['jackdaw', -5, 2], ['jackdaw', 5, 2], ['jackdaw', 0, 4]] }, bath: { who: [['pilot', -7, -2], ['pilot', -7, 3]] }, clocks: { who: [['guard', -3, -10.6], ['guard', 3, -10.6], ['rattler', 0, -12]] },
  kitchen: { who: [['cinder', 0.2, 3], ['scuttle', 0.2, -3], ['scuttle', -9.6, 2]] }, drop: { who: [['pilot', -2, 8], ['pilot', 3, -2]] }, top: { boss: 'crowking', at: [0, -6] },
};
export const tough = { times: 1.7, plus: 1 };
export const RESTS = { gate: at('gate', 0, 3), hall: at('hall', 0, 7.4), bath: at('bath', -8.4, 0), clocks: at('clocks', 2, 13), kitchen: at('kitchen', 9.6, -4), drop: at('drop', 4, 15.6), roof: at('drop', 5, -15.6), nest: at('nest', 0, 3.4) };
export const HOLDS = {};
export const TINTS = { gate: ['#8C86A8', '#7A74A0'], hall: ['#9C98B4', '#8A84AC'], bath: ['#8FB0BC', '#7CA4B8'], clocks: ['#A898A0', '#9A7C92'], kitchen: ['#9C8288', '#A06068'], drop: ['#98A4C0', '#8894BC'], top: ['#8A90B8', '#7078A8'], nest: ['#B09880', '#A8846C'] };
