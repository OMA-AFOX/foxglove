// A shore between two places. One room, and somebody waiting in it.
import { layout } from './rooms.js';
export const NAMES = { ring: 'Between' };
const L = layout({ OX: 5000, OZ: 60, first: 'ring', shapes: { ring: [0, 0, 32, 27, 8] }, ways: [], pits: [] });
export const { OX, OZ, HALF, ROOMS, PASSAGES, EXIT, PITS, DIPS, first, at, inRoom, inBox, hall, pit, roomAt, dip } = L;
export const SPRINGS = [], SOLID = [], CHESTS = {}, POTS = [], HOLDS = {}, GUARDS = { ring: { boss: 'souldier', at: [0, -5] } }, RESTS = { ring: at('ring', 0, 7) }, TINTS = { ring: ['#5A7E98', '#2C4A66'] }, SWORD = at('ring', 0, -2);
