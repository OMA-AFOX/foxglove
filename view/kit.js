// Helpers for making rounded, smooth models in code.
import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, mergeGeometries } from '../vendor/three.js';

/** One material for nearly everything: the colours live on the models */
export const PAINT = new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 });

/**
 * Skins a smooth shape over a row of rings, like stretching cloth over hoops. Rings are
 * [x, y, z, height, width, colour] and face along x. Shapes curve between rings, but colours change sharply.
 */
export function loft(rings, sides = 18, steps = 4) {
  if (rings.at(-1)[0] < rings[0][0]) rings = [...rings].reverse(); // so the outside is always the outside
  const pos = [], col = [], idx = [], c = new Color(), fine = [];
  const curve = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3);
  for (let r = 0; r < rings.length - 1; r++) {
    const [a, b, d, e] = [rings[r - 1] ?? rings[r], rings[r], rings[r + 1], rings[r + 2] ?? rings[r + 1]];
    for (let s = 0; s < steps; s++) { const t = s / steps; fine.push([0, 1, 2, 3, 4].map((k) => { const v = curve(a[k], b[k], d[k], e[k], t); return k > 2 ? Math.max(0.004, v) : v; }).concat(t < 0.5 ? b[5] : d[5])); }
  }
  fine.push(rings.at(-1));
  fine.forEach(([x, y, z, h, w, colour]) => { c.set(colour); for (let i = 0; i < sides; i++) { const a = (i / sides) * Math.PI * 2; pos.push(x, y + Math.cos(a) * h, z + Math.sin(a) * w); col.push(c.r, c.g, c.b); } });
  for (let r = 0; r < fine.length - 1; r++) for (let i = 0; i < sides; i++) { const a = r * sides + i, b = r * sides + ((i + 1) % sides); idx.push(a, b, a + sides, b, b + sides, a + sides); }
  for (const end of [0, fine.length - 1]) {
    const [x, y, z, , , colour] = fine[end]; c.set(colour); pos.push(x, y, z); col.push(c.r, c.g, c.b); const mid = pos.length / 3 - 1, s = end * sides;
    for (let i = 0; i < sides; i++) { const a = s + i, b = s + ((i + 1) % sides); if (end) idx.push(a, b, mid); else idx.push(b, a, mid); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** The same, standing up. Rings are [y, x, z, depth, width, colour] */
export const tower = (rings, sides, steps) => loft(rings.map(([y, x, z, d, w, c]) => [y, -x, z, d, w, c]), sides, steps).rotateZ(Math.PI / 2);
/** Paints a ready-made shape in one colour */
export function tint(g, colour) {
  const c = new Color(colour), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new Float32BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g;
}
export const join = (...g) => mergeGeometries(g.map((x) => (x.index ? x.toNonIndexed() : x)));
export function mesh(g, material = PAINT, shadow = true) { const m = new Mesh(g, material); m.castShadow = m.receiveShadow = shadow; return m; }
/** A joint: a group at a position, holding some parts */
export function joint(x, y, z, ...parts) { const g = new Group(); g.position.set(x, y, z); if (parts.length) g.add(...parts); return g; }
/** Repeatable random numbers, so scenery stays put */
export function dice(seed) { let a = seed; return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; }
