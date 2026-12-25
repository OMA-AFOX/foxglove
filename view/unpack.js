// Turns a packed file of sculptures back into shapes. models/pack.mjs makes them.
import { BufferAttribute, BufferGeometry } from '../vendor/three.js';
import { MeshoptDecoder } from '../vendor/meshopt.js';
export async function unpack(buffer) {
  await MeshoptDecoder.ready; const size = new DataView(buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))), from = 4 + size, part = ([at, long]) => new Uint8Array(buffer, from + at, long);
  return Object.fromEntries(Object.entries(head).map(([name, { n, m, lo, span, at }]) => {
    const place = new Uint16Array(n * 4), skin = new Uint8Array(n * 8), idx = new Uint32Array(m); MeshoptDecoder.decodeVertexBuffer(new Uint8Array(place.buffer), n, 8, part(at[0])); MeshoptDecoder.decodeVertexBuffer(skin, n, 8, part(at[1])); MeshoptDecoder.decodeIndexBuffer(new Uint8Array(idx.buffer), m, 4, part(at[2]));
    const pos = new Float32Array(n * 3), nor = new Int8Array(n * 3), col = new Float32Array(n * 3), kind = new Uint8Array(n), open = new Uint8Array(n), signed = new Int8Array(skin.buffer);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) { pos[i * 3 + j] = lo[j] + (place[i * 4 + j] / 16383) * span; col[i * 3 + j] = (skin[i * 8 + 2 + j] / 127) ** 2; }
      let x = signed[i * 8] / 127, y = signed[i * 8 + 1] / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const X = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = X; } const k = 127 / (Math.hypot(x, y, z) || 1); nor[i * 3] = Math.round(x * k); nor[i * 3 + 1] = Math.round(y * k); nor[i * 3 + 2] = Math.round(z * k); open[i] = (skin[i * 8 + 5] / 63) * 255; kind[i] = skin[i * 8 + 6];
    }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(nor, 3, true)); g.setAttribute('color', new BufferAttribute(col, 3)); g.setAttribute('kind', new BufferAttribute(kind, 1)); g.setAttribute('open', new BufferAttribute(open, 1, true)); g.setIndex(new BufferAttribute(idx, 1)); return [name, g];
  }));
}
