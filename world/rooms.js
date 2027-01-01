// Lays out a dungeon: rooms with their corners cut off, the passages between them, and ways to ask what's where. The Great Hive has
// its own six-sided version of this in world/hive.js. Every dungeon sits well east of the valley, so nothing in one can bump into another.
export const HALF = 1.55; // half the width of a passage
/** How far inside a room, below zero when he's in it */
const inside = (poly, x, z) => { let d = -1e9; const n = poly.length; for (let i = 0; i < n; i++) { const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % n], ex = bx - ax, ez = bz - az, l = Math.hypot(ex, ez); d = Math.max(d, ((x - ax) * ez - (z - az) * ex) / l); } return d; };
/** shapes: { name: [middle x, middle z, width, depth, how much of each corner's cut off] }. ways: [[id, north or west room, the other room, what's across it, how far the door is from the other room if it isn't halfway, where the passage runs if it isn't through the first room's middle]] */
export function layout({ OX, OZ, shapes, ways, first, pits = [], dips = {} }) {
  const ROOMS = Object.fromEntries(Object.entries(shapes).map(([k, [x, z, w, d, c]]) => [k, { k, x: x + OX, z: z + OZ, w, d, poly: [[w / 2, -d / 2 + c], [w / 2, d / 2 - c], [w / 2 - c, d / 2], [-w / 2 + c, d / 2], [-w / 2, d / 2 - c], [-w / 2, -d / 2 + c], [-w / 2 + c, -d / 2], [w / 2 - c, -d / 2]].map(([a, b]) => [a + x + OX, b + z + OZ]) }]));
  const at = (k, x, z) => [ROOMS[k].x + x, ROOMS[k].z + z];
  const PASSAGES = ways.map(([id, a, b, door, late, along]) => { const A = ROOMS[a], B = ROOMS[b], up = Math.abs(A.x - B.x) < 1, from = up ? A.z + A.d / 2 : A.x + A.w / 2, to = up ? B.z - B.d / 2 : B.x - B.w / 2, mid = late ? to - late : (from + to) / 2; return up ? { id, a, b, door, up, x: A.x, z: mid, from, to, box: [A.x - HALF, from - 1.2, A.x + HALF, to + 1.2] } : { id, a, b, door, up, x: mid, z: along === undefined ? A.z : OZ + along, from, to, box: [from - 1.2, (along === undefined ? A.z : OZ + along) - HALF, to + 1.2, (along === undefined ? A.z : OZ + along) + HALF] }; });
  const F = ROOMS[first], EXIT = { x: F.x, z: F.z + F.d / 2 + 1.9 }; PASSAGES.push({ id: 'out', a: first, b: first, door: null, up: true, x: F.x, z: EXIT.z, from: F.z + F.d / 2, to: EXIT.z + 2, box: [F.x - HALF, F.z + F.d / 2 - 1.2, F.x + HALF, EXIT.z + 2] });
  const PITS = pits.map(([k, x, z, a, b, sort]) => Object.assign([...at(k, x, z), a, b], { sort })), DIPS = PASSAGES.filter((p) => dips[p.id]).map((p) => ({ p, deep: dips[p.id] }));
  const inRoom = (k, x, z) => inside(ROOMS[k].poly, x, z), inBox = ([a, b, c, d], x, z) => Math.max(a - x, x - c, b - z, z - d);
  return {
    OX, OZ, HALF, ROOMS, PASSAGES, EXIT, PITS, DIPS, first, at, inRoom, inBox,
    /** Below zero anywhere there's floor, or would be if it weren't for the holes */
    hall(x, z) { let d = 1e9; for (const k in ROOMS) { const R = ROOMS[k]; if (Math.abs(x - R.x) < R.w / 2 + 4 && Math.abs(z - R.z) < R.d / 2 + 4) d = Math.min(d, inside(R.poly, x, z)); } for (const p of PASSAGES) d = Math.min(d, inBox(p.box, x, z)); return d; },
    pit(x, z, ok = () => true) { let d = 1e9; for (const p of PITS) if (ok(p)) d = Math.min(d, Math.max(Math.abs(x - p[0]) - p[2], Math.abs(z - p[1]) - p[3])); return d; },
    roomAt(x, z) { let best = null, d0 = 1.2; for (const k in ROOMS) { const d = inside(ROOMS[k].poly, x, z); if (d < d0) { d0 = d; best = k; } } return best; },
    /** Passages that go down in the middle and up again */
    dip(x, z) { for (const { p, deep } of DIPS) { if (inBox(p.box, x, z) > 0.6) continue; const v = p.up ? z : x, k = Math.min(1, Math.max(0, Math.min(v - p.from + 0.3, p.to + 0.3 - v) / 1.9)); return -deep * k * k * (3 - 2 * k); } return 0; },
  };
}
