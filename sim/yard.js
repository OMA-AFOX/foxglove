// Where the fighting test happens: a corner of the valley by the Stone Bridge, with something to dip your tail in on every side.
import { KINDS, furnish, solids } from '../world/things.js';
import { makePlace } from './valley.js';
export const YARD = { x: 134.6, z: 152.6, wide: 22, deep: 14.6, dry: (x, z) => ((x - 137.6) / 5) ** 2 + ((z - 155.6) / 3.1) ** 2 < 1 + 0.12 * Math.sin(x * 2.1 + z) || ((x - 130.4) / 2.2) ** 2 + ((z - 157.6) / 1.5) ** 2 < 1, springs: [['fire', 128.4, 150, 1.75], ['honey', 134, 147, 1.6], ['honey', 135.4, 147.1, 1.6]] };
export const START = { x: 133, z: 152.6, face: 0.3 }, SHEEP = [['sheep', 126.6, 154.6, 3, 2]];
const extra = [['fire', 128.4, 150, 0, 1], ['skep', 134, 146.6, 0.1, 1], ['skep', 135.4, 146.7, -0.15, 1], ['rockA', 131.4, 153.9, 1, 1.1], ['rockB', 140.6, 149.6, 2, 1.1], ['lamp', 125.6, 147.6, 0, 1], ['barrel', 142.6, 147, 0, 1], ['barrel', 143.2, 147.7, 1, 1], ['bush', 126.2, 158.6, 0, 1], ['bush', 144.4, 158.6, 0, 1]];
export function makeYard(land) {
  const { x, z, wide, deep } = YARD, inYard = (t, m = 0.9) => Math.abs(t.x - x) < wide / 2 + m && Math.abs(t.z - z) < deep / 2 + m, all = furnish(land).filter((t) => !inYard(t) || t.k === 'stoneBridge' || ['reeds'].includes(t.k)); const add = (k, a, b, turn = 0, size = 1) => all.push({ k, x: a, y: land.height(a, b) - 0.02, z: b, turn, size });
  for (const e of extra) add(...e); for (let i = 0; i < 21; i++) { const a = x - wide / 2 + 0.3 + i; if (land.level(a + 0.5, z + deep / 2) < land.height(a + 0.5, z + deep / 2) - 0.15) add('fence', a, z + deep / 2 + 0.1); if (a < 142 && Math.abs(a + 0.5 - 134.7) > 1.6) add('fence', a, z - deep / 2 - 0.15); } for (let i = 0; i < 7; i++) add('wall', x - wide / 2 - 0.25, z - deep / 2 + 1 + i * 2.05, Math.PI / 2);
  return { all, place: makePlace(land, solids(all)) };
}
export { KINDS };
