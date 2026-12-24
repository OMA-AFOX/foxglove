// The Crow King, flying. Load 'king' first.
import { Mesh, MeshBasicMaterial, SphereGeometry } from '../vendor/three.js';
import { joint } from './kit.js';
import { mirror, solid } from './stuff.js';

export function makeKing(p) {
  const root = joint(0, 0, 0), body = joint(0, 0, 0, solid(p.body)), head = joint(0.14, 0.84, 0, solid(p.head)), left = mirror(p.wing); root.add(body); body.add(head);
  const wings = [1, -1].map((s) => { const w = joint(-0.02, 0.24, 0.24 * s, solid(s > 0 ? p.wing : left)); body.add(w); return w; });
  const sun = joint(0.16, -1.42, 0, new Mesh(new SphereGeometry(0.42, 48, 32), new MeshBasicMaterial({ color: '#FFE38A' }))); sun.children[0].material.color.multiplyScalar(2.4); body.add(sun); return { root, body, head, wings, sun };
}
export function fly(k, t) { const f = Math.sin(t * 2.3), g = Math.sin(t * 2.3 - 0.9); k.body.position.y = -f * 0.1; k.wings.forEach((w, i) => { const s = i ? -1 : 1; w.rotation.set(-(0.3 + f * 0.22) * s, 0.1 * s, 0.95 + g * 0.12); }); k.head.rotation.set(0, Math.sin(t * 0.6) * 0.08, -0.22 + Math.sin(t * 0.9) * 0.03); }
