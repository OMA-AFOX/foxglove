// Things that grow, stand and flow. Everything here is built once and drawn many times.
import { BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Float32BufferAttribute, InstancedBufferAttribute, InstancedMesh, MeshStandardMaterial, Object3D, SphereGeometry, TorusGeometry } from '../vendor/three.js';
import { join, joint, mesh, tint, tower } from './kit.js';

export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => tint(new SphereGeometry(r, 16, 11), c).scale(sx, sy, sz).translate(x, y, z);
const box = (w, h, d, c, x = 0, y = 0, z = 0) => tint(new BoxGeometry(w, h, d), c).translate(x, y, z);

/** A material that sways in the wind. Higher points move further */
export function swaying(time, reach, roughness = 0.85) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness });
  m.onBeforeCompile = (s) => { s.uniforms.time = time; s.vertexShader = `uniform float time;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      vec3 root = instanceMatrix[3].xyz; float gust = sin(root.x * 0.35 + root.z * 0.22 - time * 1.9) * 0.6 + sin(root.x * 1.3 + root.z * 0.9 - time * 3.4) * 0.3; transformed.x += (gust + 0.35) * ${reach.toFixed(3)} * position.y * position.y;
    #endif`); };
  m.customProgramCacheKey = () => `sway ${reach}`; return m;
}

export const blade = () => {
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([-0.04, 0, 0, 0.04, 0, 0, -0.03, 0.13, 0.02, 0.03, 0.13, 0.02, 0.006, 0.27, 0.07], 3)); g.setAttribute('normal', new Float32BufferAttribute(Array(5).fill([0, 1, 0.15]).flat(), 3));
  g.setAttribute('color', new Float32BufferAttribute([0.8, 0.8, 0.96, 0.96, 1.16].flatMap((v) => [v, v, v]), 3)); g.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 2, 1, 0, 2, 3, 1, 4, 3, 2]); return g;
};
export const bells = () => join(...Array.from({ length: 17 }, (_, i) => { const r = 1.15 - i * 0.045; return tint(new CylinderGeometry(0.032 * r, 0.068 * r, 0.15 * r, 9, 1), '#ffffff').rotateX(0.95).translate(0, 0, 0.075 * r).rotateY(i * 2.4).translate(0, 0.5 + i * 0.052, 0); }));
export const stalk = () => join(tint(new CylinderGeometry(0.014, 0.024, 1.4, 6), '#5E9E3C').translate(0, 0.7, 0), ...[0, 2.1, 4.2].map((a) => tint(new SphereGeometry(0.17, 10, 6), '#5E9E3C').scale(1, 0.13, 0.42).translate(0.15, 0.09, 0).rotateY(a)));
export const daisy = () => join(...[0, 1, 2, 3, 4].map((i) => tint(new SphereGeometry(0.052, 8, 6), '#ffffff').scale(1, 0.35, 0.72).translate(0.05, 0.3, 0).rotateY(i * 1.257)), tint(new CylinderGeometry(0.008, 0.01, 0.3, 4), '#5E9E3C').translate(0, 0.15, 0));
const leaves = (r, colour, x, y, z) => { const g = tint(new SphereGeometry(r, 20, 15), colour), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const k = 1 + 0.09 * Math.sin((q.getX(i) * 6) / r) * Math.sin((q.getY(i) * 5) / r + 1) * Math.sin((q.getZ(i) * 6) / r); q.setXYZ(i, q.getX(i) * k, q.getY(i) * k * 0.92, q.getZ(i) * k); } g.computeVertexNormals(); return g.translate(x, y, z); };
export const tree = ([a, b], fruit) => join(tower([[0, 0, 0, 0.24, 0.24, '#8A5A3A'], [0.5, 0, 0, 0.14, 0.14, '#8A5A3A'], [1.1, 0, 0, 0.12, 0.12, '#8A5A3A']], 12), leaves(0.78, a, 0, 1.75, 0), leaves(0.55, b, 0.5, 1.45, 0.2), leaves(0.52, a, -0.48, 1.5, 0.15), leaves(0.45, b, 0.05, 2.3, 0.05), ...(fruit ? Array.from({ length: 11 }, (_, i) => ball(0.075, fruit, Math.cos(i * 2.4) * (0.62 + (i % 3) * 0.1), 1.35 + (i % 4) * 0.23, Math.sin(i * 2.4) * (0.62 + (i % 3) * 0.1))) : []));
export const bush = ([a, b]) => join(leaves(0.5, a, 0, 0.32, 0), leaves(0.38, b, 0.42, 0.25, 0.1), leaves(0.36, b, -0.38, 0.24, 0.12), leaves(0.28, a, 0.08, 0.6, 0.02));
export const stone = (c = '#C9C2B4') => leaves(0.42, c, 0, 0.14, 0);

/** Puts many copies of one shape in the world. spots: [x, z, size, lean][] */
export function plant(scene, geometry, material, spots, colours, { ground = () => 0, roll = Math.random, shadow = true, turn = true } = {}) {
  const m = new InstancedMesh(geometry, material, spots.length), put = new Object3D(), c = new Color(), tone = new Float32Array(spots.length * 3);
  spots.forEach(([x, z, size = 1, lean = 0], i) => { put.position.set(x, ground(x, z) - 0.02, z); put.rotation.set(lean, turn ? roll() * 6.28 : 0, lean * 0.6); put.scale.set(size, size * (0.85 + roll() * 0.3), size); put.updateMatrix(); m.setMatrixAt(i, put.matrix); c.set(colours[Math.floor(roll() * colours.length)]); tone.set([c.r, c.g, c.b], i * 3); });
  m.instanceColor = new InstancedBufferAttribute(tone, 3); m.receiveShadow = true; m.castShadow = shadow; m.frustumCulled = false; scene.add(m); return m;
}
/** Foxgloves: flowers and the stalks that match them */
export function gloves(scene, time, spots, options) {
  const f = plant(scene, bells(), swaying(time, 0.045), spots, ['#C65BC9', '#D877D3', '#B14CC4', '#F2A7E0', '#9A4FCB'], options), s = new InstancedMesh(stalk(), swaying(time, 0.045), spots.length);
  s.instanceMatrix.copy(f.instanceMatrix); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; scene.add(s);
}

export function makeHouse(wall = '#FFF1D6', roof = '#E0573A') {
  const beam = '#8A5A3A', g = [box(3.6, 2, 2.8, wall, 0, 1, 0), box(3.75, 0.28, 2.95, '#CDBFA4', 0, 0.12, 0), ...[-1.75, 1.75].flatMap((x) => [-1.35, 1.35].map((z) => box(0.16, 2, 0.16, beam, x, 1, z))), box(3.7, 0.14, 0.16, beam, 0, 1.95, 1.38), box(3.7, 0.14, 0.16, beam, 0, 1.95, -1.38)];
  for (const s of [1, -1]) { g.push(box(4.3, 0.16, 2.35, roof, 0, 0, 0).rotateX(0.66 * s).translate(0, 2.62, 0.86 * s)); for (let i = 0; i < 5; i++) g.push(box(4.34, 0.07, 0.09, i % 2 ? '#F07A4E' : '#C9452E', 0, 0.1, -0.95 + i * 0.45).rotateX(0.66 * s).translate(0, 2.62, 0.86 * s)); }
  g.push(box(4.36, 0.16, 0.26, '#C9452E', 0, 3.34, 0), tint(new CylinderGeometry(1.62, 1.62, 3.4, 3, 1), wall).rotateZ(Math.PI / 2).rotateX(-Math.PI / 6 - Math.PI / 3).scale(1, 0.6, 0.97).translate(0, 2.42, 0), box(0.5, 1.3, 0.5, '#CDBFA4', 1.1, 3.35, -0.6), box(0.62, 0.14, 0.62, '#A99A7E', 1.1, 4, -0.6));
  g.push(box(0.8, 1.35, 0.12, '#2E9C92', -0.75, 0.68, 1.42), box(0.96, 0.12, 0.2, beam, -0.75, 1.42, 1.44), ball(0.05, '#FFD23F', -0.47, 0.68, 1.5), box(0.95, 0.72, 0.1, beam, 0.85, 1.15, 1.4), box(0.8, 0.58, 0.12, '#BFE6F2', 0.85, 1.15, 1.41), box(0.05, 0.6, 0.14, beam, 0.85, 1.15, 1.415), box(1.05, 0.16, 0.26, beam, 0.85, 0.72, 1.5), ...[0, 1, 2, 3, 4].map((i) => ball(0.105, ['#F2A7E0', '#FFD23F', '#E8534A'][i % 3], 0.45 + i * 0.2, 0.86, 1.52)));
  return mesh(join(...g));
}
export function makeSheep() {
  const wool = Array.from({ length: 26 }, (_, i) => { const y = 1 - (i / 25) * 2, r = Math.sqrt(1 - y * y), a = i * 2.4; return ball(0.22, i % 3 ? '#FFFDF6' : '#F1EADB', Math.cos(a) * r * 0.46, 0.66 + y * 0.32, Math.sin(a) * r * 0.36); });
  return mesh(join(ball(0.44, '#FFFDF6', 0, 0.66, 0, 1.15, 0.86, 0.95), ...wool, ball(0.19, '#4A3A40', 0.6, 0.78, 0, 1.25, 1, 0.85), ball(0.2, '#FFFDF6', 0.48, 0.97, 0), ...[1, -1].flatMap((s) => [ball(0.09, '#4A3A40', 0.5, 0.84, 0.21 * s, 0.55, 0.6, 1.3), ball(0.035, '#ffffff', 0.74, 0.85, 0.09 * s), ball(0.02, '#17111f', 0.768, 0.85, 0.092 * s), ...[-0.28, 0.28].map((x) => box(0.09, 0.4, 0.09, '#4A3A40', x, 0.2, 0.17 * s))])));
}
export function makeCampfire() { return mesh(join(...Array.from({ length: 9 }, (_, i) => ball(0.15, i % 2 ? '#B7AE9F' : '#9D9486', Math.cos(i * 0.698) * 0.5, 0.07, Math.sin(i * 0.698) * 0.5, 1, 0.75, 1)), ...[0, 1.05, 2.1].map((a) => tint(new CylinderGeometry(0.06, 0.07, 0.8, 8), '#7A4A2E').rotateZ(1.2).translate(0, 0.17, 0).rotateY(a)))); }
/** Bunting between two points, sagging in the middle */
export function makeBunting(a, b, colours = ['#E8534A', '#FFD23F', '#1AB3A3', '#FFFFFF', '#C65BC9'], drop = 0.6) {
  const n = 13, g = []; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = a[1] + (b[1] - a[1]) * t - drop * 4 * t * (1 - t); g.push(tint(new ConeGeometry(0.17, 0.32, 3), colours[i % colours.length]).scale(1, 1, 0.12).rotateX(Math.PI).rotateY(-Math.atan2(b[2] - a[2], b[0] - a[0])).translate(a[0] + (b[0] - a[0]) * t, y - 0.16, a[2] + (b[2] - a[2]) * t)); }
  return mesh(join(...g));
}
export function makeFence(length) { const g = []; for (let i = 0; i <= length; i++) g.push(tower([[0, 0, 0, 0.09, 0.09, '#B98A5A'], [0.62, 0, 0, 0.08, 0.08, '#B98A5A'], [0.74, 0, 0, 0.02, 0.02, '#CFA06E']], 10).translate(i, 0, 0)); g.push(box(length, 0.09, 0.06, '#CFA06E', length / 2, 0.5, 0.02), box(length, 0.09, 0.06, '#CFA06E', length / 2, 0.27, 0.02)); return mesh(join(...g)); }
export function makeBridge(length = 3.6, wide = 1.9) {
  const g = [], n = Math.round(length / 0.3); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; g.push(box(0.27, 0.11, wide, i % 2 ? '#C08D5C' : '#D09C68', (t - 0.5) * length, 0.12 + Math.sin(t * Math.PI) * 0.32, 0)); }
  for (const s of [1, -1]) for (let i = 0; i <= 6; i++) { const t = i / 6, y = 0.1 + Math.sin(t * Math.PI) * 0.32; g.push(box(0.12, 0.62, 0.12, '#9C6B42', (t - 0.5) * length, y + 0.3, (s * wide) / 2)); if (i < 6) { const u = (i + 1) / 6, y2 = 0.1 + Math.sin(u * Math.PI) * 0.32; g.push(box(Math.hypot(length / 6, y2 - y), 0.09, 0.09, '#B98A5A').rotateZ(Math.atan2(y2 - y, length / 6)).translate(((t + u) / 2 - 0.5) * length, (y + y2) / 2 + 0.56, (s * wide) / 2)); } }
  return mesh(join(...g));
}
export function makeStandingStone(h, c = '#7E93A6') { return mesh(join(tower([[-0.2, 0, 0, 0.46, 0.7, c], [h * 0.4, 0.03, 0.04, 0.4, 0.62, c], [h * 0.85, -0.02, -0.03, 0.3, 0.46, c], [h, 0, 0, 0.1, 0.16, c]], 14))); }
export { ball, box, joint, TorusGeometry };
