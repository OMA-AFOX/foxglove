// Squeezes the sculptures into small files. Flat places get by with fewer points, and nothing moves by more than you could see.
// Only needed for baking, along with `npm install`. view/unpack.js reads the result.
import { gzipSync } from 'node:zlib';
import { MeshoptEncoder as E, MeshoptSimplifier as S } from 'meshoptimizer';
await E.ready; await S.ready;

/** The furthest anything may move, in metres. Whatever's seen close up gets less */
const SLACK = { town: 0.006, lands: 0.006, wild: 0.005, loot: 0.004, hive: 0.004, temple: 0.004, hourglass: 0.004, folk: 0.003, play: 0.0022, fight: 0.003, props: 0.0014 }, FINE = 0.0008, NORMAL = 0.03, COLOUR = 0.04, STEPS = 16383;
export function pack(name, pieces) {
  const head = {}, chunks = []; let at = 0, before = 0, after = 0; const add = (a) => { const b = Buffer.from(a), pad = Buffer.alloc((4 - (b.length % 4)) % 4), start = at; chunks.push(b, pad); at += b.length + pad.length; return [start, b.length]; };
  for (const [piece, m] of Object.entries(pieces)) {
    const N = m.pos.length / 3, pos = Float32Array.from(m.pos), lo = [0, 1, 2].map(() => 1e9), hi = lo.map((v) => -v); pos.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v); }); const span = Math.max(...hi.map((v, i) => v - lo[i])), tone = (v) => Math.sqrt(Math.min(1, Math.max(0, v)));
    const look = new Float32Array(N * 7); for (let i = 0; i < N; i++) { for (let j = 0; j < 3; j++) { look[i * 7 + j] = m.nor[i * 3 + j]; look[i * 7 + 3 + j] = tone(m.col[i * 3 + j]); } look[i * 7 + 6] = Math.min(1, Math.max(0, m.shade[i])); }
    const [fewer] = S.simplifyWithAttributes(Uint32Array.from(m.idx), pos, 3, look, 7, [NORMAL, NORMAL, NORMAL, COLOUR, COLOUR, COLOUR, COLOUR], null, 0, SLACK[name] ?? FINE, ['ErrorAbsolute']), idx = new Uint32Array(fewer), [to, n] = E.reorderMesh(idx, true, true), place = new Uint16Array(n * 4), skin = new Uint8Array(n * 8); before += m.idx.length / 3; after += idx.length / 3;
    for (let i = 0; i < N; i++) {
      const o = to[i]; if (o === 0xffffffff) continue; for (let j = 0; j < 3; j++) place[o * 4 + j] = Math.round(((pos[i * 3 + j] - lo[j]) / span) * STEPS);
      let [x, y, z] = [0, 1, 2].map((j) => m.nor[i * 3 + j]); const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
      skin[o * 8] = Math.round(x * 127) & 255; skin[o * 8 + 1] = Math.round(y * 127) & 255; for (let j = 0; j < 3; j++) skin[o * 8 + 2 + j] = Math.round(look[i * 7 + 3 + j] * 127); skin[o * 8 + 5] = Math.round(look[i * 7 + 6] * 63); skin[o * 8 + 6] = m.kind[i];
    }
    head[piece] = { n, m: idx.length, lo: lo.map((v) => +v.toFixed(5)), span: +span.toFixed(6), at: [add(E.encodeVertexBuffer(new Uint8Array(place.buffer), n, 8)), add(E.encodeVertexBuffer(skin, n, 8)), add(E.encodeIndexBuffer(new Uint8Array(idx.buffer), idx.length, 4))] };
  }
  const h = Buffer.from(JSON.stringify(head)), gap = Buffer.alloc((4 - (h.length % 4)) % 4, 32), size = Buffer.alloc(4); size.writeUInt32LE(h.length + gap.length); return { file: gzipSync(Buffer.concat([size, h, gap, ...chunks]), { level: 9 }), before, after };
}
