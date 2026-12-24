// Everyone the fox crosses swords with. The pieces are sculpted in models/. Load them first: load('foes', 'souldier').
import { BufferGeometry, Color, DoubleSide, MeshStandardMaterial, PlaneGeometry } from '../vendor/three.js';
import { joint } from './kit.js';
import { KIND, STUFF, bendy, dress, made, mirror, solid } from './stuff.js';

export const makeSpoon = (p) => solid(p.spoon);
const turned = (m, x, y, z) => { m.rotation.set(x, y, z); return m; };

export function makeJackdaw(p) {
  const root = joint(0, 0, 0), body = joint(0, 0, 0, solid(p.crow)), head = joint(0.07, 0.72, 0, solid(p.crowHead)), left = p.wing.left ??= mirror(p.wing); root.add(body); body.add(head);
  const wings = [1, -1].map((s) => { const w = joint(-0.02, 0.55, 0.19 * s, solid(s > 0 ? p.wing : left)); w.rotation.set(-0.16 * s, 0, 0); body.add(w); return w; });
  const spoon = makeSpoon(p); spoon.position.set(0.16, 0.42, 0.24); spoon.rotation.set(0.35, 0.4, -0.6); body.add(spoon); return { root, body, head, wings, spoon };
}
export function makeGuard(p) {
  const root = joint(0, 0, 0), body = joint(0, 0, 0, solid(p.rook)), head = joint(0.06, 1.12, 0, solid(p.rookHead)), left = p.wing.left ??= mirror(p.wing); root.add(body); body.add(head);
  const wings = [1, -1].map((s) => { const w = joint(-0.02, 0.84, 0.27 * s, solid(s > 0 ? p.wing : left)); w.scale.setScalar(1.35); w.rotation.set(-0.35 * s, -0.3 * s, 0.55); body.add(w); return w; });
  const lid = joint(0.36, 0.56, 0.3, solid(p.lid)); lid.rotation.y = -0.28; const fork = joint(0.18, 0.02, -0.44, turned(solid(p.fork), 0.04, 0, -0.03)); body.add(lid, fork); return { root, body, head, wings, lid, fork };
}
export function makeRattler(p) {
  const root = joint(0, 0, 0), body = joint(0, 0, 0, solid(p.bones)), head = joint(0.05, 1.12, 0, solid(p.bonesHead)); root.add(body); body.add(head); return { root, body, head };
}

/** How solid he is fades away towards the ground: torn into flecks, and turning to blue light as it goes */
const FADE = (from, to) => `{ float gone = smoothstep(${from.toFixed(2)}, ${to.toFixed(2)}, vAt.y); vec3 q = vAt * vec3(1.0, 0.45, 1.0) * 1.7; float fleck = texture(sheet, vec3(q.zy + q.x, 7.0)).b * 0.75 + texture(sheet, vec3(q.zy * 0.31, 7.0)).b * 0.25; if (fleck < gone * 1.02 - 0.18) discard; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.2, 0.75), gone * 0.75); }`;
const GHOST = dress(new MeshStandardMaterial({ vertexColors: true, side: DoubleSide }), { fade: FADE(-0.9, -1.75), extra: 'outgoingLight += vec3(0.2, 0.2, 0.95) * smoothstep(-0.5, -1.7, vAt.y) * 0.4;' });
const TORN = dress(new MeshStandardMaterial({ vertexColors: true, side: DoubleSide }), { fade: FADE(-0.35, -1.75) });

/** One strip of his coat: wide in the middle, running to a ragged point, with a curl across it */
function strip(long, wide, k) {
  const g = new PlaneGeometry(1, 1, 8, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = 0.5 - p.getY(i), w = wide * (0.62 + 0.75 * Math.sin(Math.min(1, t * 1.25) * 2.2) * 0.6) * (1 - Math.max(0, t - 0.55) / 0.47); p.setXYZ(i, (1 - u * u) * 0.055 + 0.02 * Math.sin(u * 5 + k) * t, -t * long, u * w); }
  g.computeVertexNormals(); made(g, 'cloth', '#17131F'); const c = g.attributes.color, a = new Color('#14101C'), b = new Color('#4A3568'); for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, -p.getY(i) / long * 0.9 + Math.abs(p.getZ(i)) * 0.8 - 0.1)); c.setXYZ(i, a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t); } return g;
}
export function makeSouldier(p) {
  const root = joint(0, 0, 0), body = joint(0, 2.05, 0, solid(p.torso)), head = joint(0.05, 1.27, 0, solid(p.helmet)), legs = solid(p.legs, GHOST), arms = solid(p.arms), sword = joint(0.555, -0.02, 0, solid(p.sword)); root.add(body); body.add(head, legs, arms, sword);
  // The coat hangs open at the front, and blows to one side
  const coat = Array.from({ length: 12 }, (_, i) => { const a = 0.95 + (i / 11) * (Math.PI * 2 - 1.9), side = Math.max(0, -Math.sin(a)), long = 1.35 + 0.4 * Math.abs(Math.sin(i * 2.4)) + side * 0.55, s = bendy(strip(long, 0.15 + side * 0.05, i), 1, [0, -long * 0.25, -long * 0.5, -long * 0.75], TORN), j = joint(Math.cos(a) * 0.15, 0.0, Math.sin(a) * 0.23, s.mesh); s.mesh.scale.y = 1; j.userData = { a, side, i, bones: s.bones }; j.rotation.y = -a; body.add(j); return j; });
  return { root, body, head, arms, sword, coat, legs };
}
export function haunt(s, t) {
  s.body.position.y = 2.05 + Math.sin(t * 0.9) * 0.07; s.body.rotation.z = -0.03 + Math.sin(t * 0.7) * 0.012; s.head.rotation.set(0, Math.sin(t * 0.4) * 0.06, -0.1 + Math.sin(t * 0.6) * 0.02);
  s.coat.forEach((j) => { const { side, i, bones } = j.userData; bones.forEach((b, k) => { b.rotation.z = (k ? 0.03 : 0.24) + side * (k ? 0.1 : 0.22) + Math.sin(t * 1.5 - k * 0.8 + i * 1.7) * (0.035 + k * 0.025); b.rotation.x = Math.sin(t * 1.1 - k * 0.7 + i) * 0.05; }); });
}
export { BufferGeometry, KIND, STUFF };
