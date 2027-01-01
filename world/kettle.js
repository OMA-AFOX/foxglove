// The Kettle on paper: a fat room in the middle, a spout up one side and a handle round the other, so the map of it is a teapot. Numbers only. The rules are in sim/kettle.js.
import { layout } from './rooms.js';
export const NAMES = { gate: 'The Hearth', hub: 'The Boiler Room', drip: 'The Drip Tray', range: 'The Range', forge: 'The Forge', spout: 'The Spout', coal: 'The Coal Hole', lid: 'Under the Lid' };
const L = layout({ OX: 2600, OZ: 62, first: 'gate',
  shapes: { gate: [0, 46, 17, 12, 2], hub: [0, 16, 21, 30, 3], drip: [-26, 25, 19, 14, 2], coal: [-26, 6, 17, 13, 2], range: [28, 23, 23, 16, 2], forge: [28, 3, 19, 15, 3], spout: [28, -26, 15, 34, 2], lid: [0, -22, 31, 25, 8] },
  // eye opens when all four burners are lit at once. crack wants Emberthorn
  ways: [['hub-gate', 'hub', 'gate', null], ['drip-hub', 'drip', 'hub', null, 0, 25], ['key1', 'hub', 'range', 'key', 0, 23], ['burners', 'forge', 'range', 'eye'], ['rockspout', 'spout', 'forge', 'crack'], ['rockcoal', 'coal', 'hub', 'crack', 0, 6], ['rockdrip', 'coal', 'drip', 'crack'], ['royal', 'lid', 'hub', 'royal']],
  // Lava: [room, x, z, half width, half depth, 'a', or 'c' if it's only lava at the end of the last fight]
  pits: [['hub', 0, -2.6, 11.2, 2.6, 'a'], ['drip', -0.6, 0, 2.7, 7.6, 'a'], ['range', 4.5, 0, 2.7, 8.6, 'a'], ['coal', -1.6, 0, 2.6, 7.2, 'a'], ['spout', 0, 6, 8.2, 4, 'a'], ['spout', 0, -6.5, 8.2, 4, 'a'], ['lid', -9.4, 0, 2.7, 3.8, 'b'], ['lid', 9.4, 0, 2.7, 3.8, 'b'], ['lid', 0, -6.2, 3.2, 1.7, 'c'], ['lid', 0, 5.6, 3.2, 1.7, 'c']],
});
export const { OX, OZ, HALF, ROOMS, PASSAGES, EXIT, PITS, DIPS, first, at, inRoom, inBox, hall, pit, roomAt, dip } = L;
const put = (list) => list.map(([k, x, z, ...more]) => [...at(k, x, z), ...more]);
/** Basins of cold water, and bowls of fire, to dip a tail in */
export const BASINS = put([['hub', -7, 3.4], ['hub', 7.4, -7.6], ['drip', 5.6, -4.4], ['drip', -6.6, 4.6], ['range', -8.8, 5.2], ['range', 9.6, 5.2], ['forge', -7, 4.4], ['forge', 7, 4.4], ['coal', -6.4, 4], ['spout', -4.8, 13], ['spout', 5, -0.2], ['spout', -5.2, -13.4], ['lid', -6.2, 9.8], ['lid', 6.2, 9.8], ['lid', 0, -10.6]]), BOWLS = put([['range', -8.8, -5], ['range', 9.6, 0]]);
export const SPRINGS = [...BASINS.map(([x, z]) => ['water', x, z, 1.75]), ...BOWLS.map(([x, z]) => ['fire', x, z, 1.75])];
/** Water coming through the roof, one drop at a time. Each one leaves a stepping stone for a moment: [x, z, how often, how late] */
export const DRIPS = put([['drip', -2.4, 2.2, 3.4, 0], ['drip', -0.5, 2.2, 3.4, 0.55], ['drip', 1.4, 2.2, 3.4, 1.1]]);
/** Burners on the range. They all have to be going at once: [x, z] */
export const BURNERS = put([['range', -1.9, -5.3], ['range', -3.2, 0.4], ['range', -1.9, 5.6], ['range', 9.8, -6.1]]), BURNS = 8, SCREEN = [...at('range', 8.4, -5.9), 0.22, 1.5, 0];
/** Steam across the spout: [x, z, which way, how far, how often, how late] */
export const JETS = put([['spout', -7.4, 7.6, 1, 14.8, 3.2, 0], ['spout', 7.4, -4.8, -1, 14.8, 3.2, 0.5], ['spout', -7.4, -8.2, 1, 14.8, 3.2, 1.9]]), BLOWS = 1.15;
export const TAP = at('spout', 4.2, -14.6), BOILER = [...at('hub', 0, 4.6), 2.1], FURNACE = [...at('forge', -5.6, -6.6), 1.9, 0.9, 0], ANVIL = [...at('forge', 4.6, -4.6), 0.8];
export const CHESTS = { key1: at('drip', -6.6, -1), ledge: at('hub', 8, -12), petal: at('coal', -6.2, -1.4), ember: at('forge', 0, -2.4), royal: at('spout', 0, -14.6), heart: at('lid', 0, 2.2), hour: at('lid', 0, -2) };
export const POTS = put([['gate', -6, -3.4], ['gate', 6.2, 3.4], ['hub', -8.6, 11.4], ['hub', 8.8, 10.6], ['hub', -8.8, -12.2], ['hub', 3.4, -12.6], ['drip', 7.6, 5], ['drip', 7.8, 3.6], ['drip', -7.8, -5], ['range', -10, 1.9], ['range', -5, 6.6], ['range', -10, -2], ['range', 10.2, 2.4], ['forge', -8, 0], ['forge', 8, 0.2], ['forge', 7.6, -1], ['coal', 6.8, 4.6], ['coal', 6.8, -4.6], ['coal', -7, 1.4], ['spout', 5.6, 14.6], ['spout', 6, 13], ['spout', -6, 0], ['spout', 6, -12], ['lid', -12.8, -5.6], ['lid', 12.8, -5.6], ['lid', -12.6, 6], ['lid', 12.6, 6]]);
export const PILLARS = put([['gate', -6, 3.2], ['gate', 6, -3.2], ['hub', -8.2, 14], ['hub', 8.2, 14], ['lid', -7.4, -9.6], ['lid', 7.4, -9.6]]), SHELVES = [];
export const SOLID = [[...BOILER], FURNACE, ANVIL, SCREEN, [TAP[0], TAP[1], 0.45], ...BASINS.map(([x, z]) => [x, z, 0.72]), ...BOWLS.map(([x, z]) => [x, z, 0.5]), ...BURNERS.map(([x, z]) => [x, z, 0.55]), ...PILLARS.map(([x, z]) => [x, z, 0.72])];
export const GUARDS = {
  hub: { who: [['cinder', -3.6, 8], ['cinder', 3.8, 9]] }, drip: { who: [['scuttle', -6, 0.6], ['cinder', 5, 2]] }, range: { who: [['scuttle', -4, -3], ['scuttle', -5, 4], ['scuttle', 9, 2]] }, forge: { shut: true, who: [['poker', 0, -1]], champ: ['poker'] },
  coal: { who: [['scuttle', 4.6, -3], ['cinder', 4, 2.6], ['scuttle', -5, 0]] }, spout: { who: [['scuttle', -1, 0], ['cinder', 2, -12.4]] }, lid: { boss: 'scorch', at: [0, -3] },
};
export const RESTS = { gate: at('gate', 0, 1.6), hub: at('hub', 0, 12), forge: at('forge', 2.4, 4.6), spout: at('spout', 1.2, 13.4) };
export const HOLDS = { key1: ['key'], ledge: ['buttons', 80], petal: ['petal'], ember: ['ember'], royal: ['royal'] };
export const TINTS = { gate: ['#8E7468', '#A4523A'], hub: ['#7E6A70', '#8E4A44'], drip: ['#6E7E8C', '#57788E'], range: ['#96705E', '#B4603C'], forge: ['#7A5A54', '#9A3E2C'], coal: ['#5E5868', '#4E4A66'], spout: ['#7C7E8A', '#6A7C92'], lid: ['#8A6668', '#A04A3A'] };
