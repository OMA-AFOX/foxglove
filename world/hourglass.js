// The Hourglass on paper: two wide rows of rooms with a narrow waist between them, so the map of it is an hourglass too. Numbers only. The rules are in sim/hourglass.js.
import { layout } from './rooms.js';
export const NAMES = { gate: 'The Late Entrance', glass: 'The Great Glass', minutes: 'The Hall of Minutes', lost: 'Lost Property', sun: 'The Sun Room', hands: 'The Guard Room', oven: 'The Hot Plate', archive: 'The Long Wait', court: 'The Court of the Late King' };
const L = layout({ OX: 1800, OZ: 62, first: 'gate',
  shapes: { gate: [0, 46, 17, 12, 2], glass: [0, 23, 19, 19, 5.4], minutes: [26, 46, 23, 14, 2], lost: [26, 23, 15, 13, 2], sun: [-27, 46, 23, 18, 2], hands: [-27, 0, 22, 18, 2], oven: [0, 0, 21, 15, 2], archive: [27, 0, 25, 17, 2], court: [0, -28, 31, 25, 8] },
  // eye opens when the sun's on it, bolt opens from its north side only
  ways: [['gate-glass', 'glass', 'gate', null], ['gate-minutes', 'gate', 'minutes', null], ['key1', 'sun', 'gate', 'key'], ['glass-lost', 'glass', 'lost', null], ['eye', 'hands', 'sun', 'eye', 0.7], ['hands-oven', 'hands', 'oven', null], ['short', 'oven', 'glass', 'bolt'], ['oven-archive', 'oven', 'archive', null], ['royal', 'court', 'oven', 'royal']],
  // Holes that sand fills: [room, x, z, half width, half depth, 'a' (full to begin with) or 'b' (full once the glass has been turned)]
  pits: [['minutes', 1.6, 0, 4.4, 7.4, 'a'], ['sun', 6.4, 0, 2.9, 9.4, 'b'], ['lost', 1.2, 0, 2.9, 6.9, 'b'], ['archive', -5.4, 0, 2.9, 8.9, 'a'], ['court', -8.4, 1, 3.1, 4.4, 'a'], ['court', 8.4, 1, 3.1, 4.4, 'b']],
});
export const { OX, OZ, HALF, ROOMS, PASSAGES, EXIT, PITS, DIPS, first, at, inRoom, inBox, hall, pit, roomAt, dip } = L;
export const GLASS = { x: at('glass', 0, -0.6)[0], z: at('glass', 0, -0.6)[1], r: 2.3 }, LEVER = at('glass', 0, 3.6);
/** Little glasses. Hit one and everything stops but him: [x, z] */
export const STILLS = [['minutes', -6, 3.4], ['sun', 0, -6.4], ['hands', 0, 0], ['archive', 0.6, 3.6], ['court', -11, -6.4], ['court', 11, -6.4], ['court', -9.4, 8.6], ['court', 9.4, 8.6]].map(([k, x, z]) => Object.assign(at(k, x, z), { room: k })), STILL = 5.5, REST = 1.6;
const neck = PASSAGES.find((p) => p.id === 'eye');
/** Blades on long arms, sweeping across: [x, z, how far in x, in z, seconds there and back, how late] */
export const BLADES = [[...at('minutes', -1.4, 0), 0, 6.5, 1.85, 0], [...at('minutes', 1.6, 0), 0, 6.5, 1.85, 0.62], [...at('minutes', 4.6, 0), 0, 6.5, 1.85, 1.24], ...[6, 10.5, 15, 19.5, 24].map((d, i) => [neck.x, neck.to - d, 1.5, 0, 1.15, i * 0.42])];
/** Where the sun comes in, and the mirrors that send it on. way is 0 for / and 1 for \ to begin with */
export const BEAMS = [
  { id: 'eye', room: 'sun', from: at('sun', -10.6, 5), go: [1, 0], to: [...at('sun', -3.6, -8.2)], mirrors: [[-7.4, 5, 1], [-7.4, -2.6, 1], [-3.6, -2.6, 1], [-3.6, 5, 0]].map(([x, z, way]) => ({ x: at('sun', x, z)[0], z: at('sun', x, z)[1], way })), shutters: [], needs: 0.7 },
  { id: 'choir', room: 'archive', from: at('archive', -1.4, -5.6), go: [1, 0], to: at('archive', 11.4, -5.6), mirrors: [], shutters: [[1.8, 0, 3.1], [5.0, 0.35, 4.1], [8.2, 0.1, 2.5]].map(([x, late, every]) => ({ x: at('archive', x, 0)[0], z: at('archive', 0, -5.6)[1], late, every })), needs: 1.9 },
];
/** Floor that's too hot to stand on: [x, z, half width, half depth] */
export const HOT = [[...at('oven', -1.6, 0), 5.6, 7.6], [...at('oven', 7.7, 0), 0.95, 7.6]];
export const CHESTS = { key1: at('minutes', 8.6, 0), petal: at('lost', 5.6, 0), boots: at('hands', 0, -5.6), royal: at('archive', 9.4, 2.4), ledge: at('sun', 1.2, 5.6), heart: at('court', 0, 2.4), hour: at('court', 0, -2) };
export const POTS = [['gate', -6, -3.4], ['gate', 6, 3.6], ['glass', -6, 4], ['glass', 6.4, 3.4], ['glass', -6.4, -4], ['minutes', -9.4, -4.6], ['minutes', -8.6, 5], ['minutes', 9.6, 4.6], ['minutes', 9.6, -4.6], ['lost', -5.4, 4.2], ['lost', 5.8, -4], ['sun', -9.6, -6.6], ['sun', -9.6, 0.6], ['sun', 1.4, 0.6], ['hands', -9, -5.6], ['hands', 9, -5.6], ['hands', -9, 6], ['hands', 9, 6], ['oven', -9.2, 5], ['oven', 5.4, 5.4], ['archive', -10.6, 5.4], ['archive', -10.4, -5.4], ['archive', 10.6, 6.4], ['archive', 3.6, 6.6], ['court', -13.4, 2], ['court', 13.4, 2], ['court', -4.6, 10.4], ['court', 4.6, 10.4]].map(([k, x, z]) => at(k, x, z));
export const PILLARS = [['gate', -6, 3.4], ['gate', 6, -3.4], ['glass', -6, 0], ['glass', 6.6, -3.4], ['hands', -5.6, -2.8], ['hands', 5.6, -2.8], ['hands', -5.6, 3.4], ['hands', 5.6, 3.4]].map(([k, x, z]) => at(k, x, z)), SHELVES = [['lost', -4.4, -5.2, 1.7, 0.45], ['lost', 5, 5.3, 1.7, 0.45]].map(([k, x, z, a, b]) => [...at(k, x, z), a, b, 0]);
export const SOLID = [[GLASS.x, GLASS.z, GLASS.r], [LEVER[0], LEVER[1], 0.4], ...STILLS.map(([x, z]) => [x, z, 0.5]), ...BEAMS.flatMap((b) => b.mirrors.map((m) => [m.x, m.z, 0.55])), ...BEAMS[1].shutters.map((q) => [q.x, q.z, 0.3, 0.7, 0]), ...PILLARS.map(([x, z]) => [x, z, 0.72]), ...SHELVES, [...at('court', 0, -9.4), 1.6]];
export const SPRINGS = [], GUARDS = {
  glass: { who: [['adder', -4, 6], ['adder', 4.4, 6]] }, minutes: { who: [['ticker', -7, -1]] }, sun: { who: [['adder', -5.4, 1.2], ['adder', -1, 3.4]] }, lost: { who: [['ticker', -3.6, 0]] },
  hands: { shut: true, who: [['little', 3, 3], ['big', -3, -2.6]], champ: ['little', 'big'] }, oven: { who: [['cinder', -2, -2], ['cinder', 1, 3]] }, archive: { who: [['ticker', 2, 0], ['ticker', 6, 1.4]] }, court: { boss: 'pharaoh', at: [0, -5] },
};
export const RESTS = { gate: at('gate', 0, 1.6), glass: at('glass', 2.4, 6), hands: at('hands', 6.4, 6), oven: at('oven', 5.2, 3.6) };
export const HOLDS = { key1: ['key'], ledge: ['buttons', 60], petal: ['petal'], boots: ['boots'], royal: ['royal'] };
export const TINTS = { gate: ['#C9A671', '#E0B878'], glass: ['#C4A06A', '#D9A95E'], minutes: ['#B4937A', '#C39A72'], lost: ['#A390A4', '#A08AAE'], sun: ['#D0AE68', '#EDC46A'], hands: ['#AE8464', '#B9835A'], oven: ['#A8705A', '#B4603C'], archive: ['#8DA09A', '#7FA39C'], court: ['#8A82A8', '#6E67A6'] };
