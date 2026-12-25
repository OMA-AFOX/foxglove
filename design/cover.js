// The cover: the Crow King making off with the sun, and the fox leaping out of the picture to stop him. design/cover.py photographs it.
import { DirectionalLight, Mesh, PlaneGeometry, PointLight, ShaderMaterial, Vector3 } from '../vendor/three.js';
import { makeTitle } from '../view/title.js';
import { load, solid } from '../view/stuff.js';
import { makeFox, pose } from '../view/fox.js';
import { makeKing } from '../view/king.js';
import { makeGuard, makeJackdaw } from '../view/foes.js';
import { makePerson } from '../view/folk.js';
import { makeFlame } from '../view/effects.js';
import { time } from '../view/world.js';

document.getElementById('bells').innerHTML = [[30, 14, 0.36, 0], [37, 28, 0.5, 1], [22, 44, 0.62, 0], [40, 62, 0.76, 1], [18, 82, 0.9, 0], [44, 104, 1.05, 1], [14, 128, 1.18, 0]].map(([x, y, s, right], i) => `<g transform="translate(${x} ${y}) rotate(${(right ? -1 : 1) * 34}) scale(${s})"><path d="M-6-8C-17 4-15 20-21 32c7 6 11-1 14 4 5 5 9 5 14 0 3-5 7 2 14-4C15 20 17 4 6-8Z" fill="${['#ffc6f4', '#fba8ee', '#f58ae6', '#ec70dc', '#df5ad2', '#cf49c8', '#bd3cbb'][i]}"/>${i > 2 ? '<g fill="#5b1a6b" stroke="none"><circle cx="-6" cy="24" r="2.8"/><circle cx="4" cy="19" r="2.4"/><circle cx="8" cy="27" r="2.6"/></g>' : ''}</g>`).join('');

const T = await makeTitle(document.getElementById('stage')), { scene } = T, packs = await load('cover', 'fox', 'king', 'foes', 'folk'), C = packs.cover, P = T.parts; P.fox.root.visible = P.king.root.visible = false; for (const j of P.flock) j.root.visible = false;
const set = (j, x, y, z) => j.rotation.set(x, y, z), put = (o, [x, y, z], turn = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = turn; o.scale.setScalar(s); scene.add(o); return o; };

const fox = makeFox({ ...packs.fox, head: C.foxHead }), king = makeKing({ ...packs.king, head: C.kingHead, wing: C.kingWing, body: C.kingBody });
fox.tail[2].add(makeFlame(time, { count: 90, from: (k) => [0.25 - k * 0.72, 0.05, Math.sin(k * 40) * 0.15], size: 0.7, rise: 0.75, life: 0.85, sway: 0.09, colours: ['#FFE25A', '#FF7208', '#C01E04'], strength: 1, power: 1.5 })); const hot = new PointLight('#FF8A2E', 7, 4); fox.tail[2].add(hot);
const warm = new PointLight('#FFB648', 95, 16); king.sun.add(warm);
// A sun you'd want back: molten gold, brighter in the middle, with slow swirls
king.sun.children[0].material = new ShaderMaterial({ vertexShader: 'varying vec3 n, p; void main() { n = normalize(normalMatrix * normal); vec4 v = modelViewMatrix * vec4(position, 1.0); p = position; gl_Position = projectionMatrix * v; }', fragmentShader: `varying vec3 n, p; float h(vec3 q) { return fract(sin(dot(q, vec3(127.1, 311.7, 74.7))) * 43758.5); } float ns(vec3 q) { vec3 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h(i), h(i + vec3(1, 0, 0)), f.x), mix(h(i + vec3(0, 1, 0)), h(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h(i + vec3(0, 0, 1)), h(i + vec3(1, 0, 1)), f.x), mix(h(i + vec3(0, 1, 1)), h(i + 1.0), f.x), f.y), f.z); }
  void main() { float e = pow(1.0 - max(0.0, n.z), 1.4), a = ns(p * 7.0), w = ns(p * 9.0 + a * 3.5) * 0.6 + ns(p * 19.0 + a * 4.0) * 0.4; vec3 c = mix(vec3(1.0, 0.66, 0.06), vec3(1.0, 0.34, 0.01), smoothstep(0.42, 0.7, w)); c = mix(c, vec3(1.0, 0.84, 0.22), smoothstep(0.46, 0.25, w)); c = mix(c, vec3(1.0, 0.30, 0.0), e * 0.6); gl_FragColor = vec4(c * 0.86, 1.0); }` });
king.sun.add(P.light); P.light.position.set(0, 0, 0); P.light.scale.setScalar(5); scene.children.filter((m) => m.isMesh && Math.abs(m.position.x - 2.55) < 0.01 && Math.abs(m.position.z - 0.35) < 0.01).forEach((m) => { m.visible = false; });
const jack = [0, 1, 2].map((i) => { const j = makeJackdaw(packs.foes); j.spoon.visible = i === 0; return j; }), guard = makeGuard(packs.foes), pip = makePerson(packs.folk, 'pip'), quill = makePerson(packs.folk, 'quill');
scene.add(fox.root, king.root);
// Cool light from the king's side, so the fox stands out against him
const edge = new DirectionalLight('#8FB4FF', 2.2); edge.position.set(6, 6, -5); scene.add(edge, edge.target);

const POSE = { hips: [0, 0, -0.3], chest: [0, 0.1, -0.1], head: [0.08, -0.5, 0.36], arm: [-0.45, 0, 1.75], elbow: [0, 0, 0.1], sword: [0, 0, -2.5], off: [1.0, 0, -0.9], off2: [-0.4, 0, 0.8], hipR: [-0.15, 0, -0.5], kneeR: -0.7, hipL: [0.2, 0, 1.35], kneeL: -1.3, tailY: [0.1, 0.15, 0.15, 0.1], tailZ: [0.1, -0.3, -0.4, -0.35], cape: [-1.35, -0.05, 0.25, -0.25] };
const V = { t: 2, pose: POSE, camera: { fov: 50, at: [0.1, 0.85, 6.6], to: [0.15, 2.4, 0], drift: 0, focus: 4.6 }, king: [3.45, 3.38, -2.0], size: 2.35, kingTurn: [0, -2.28, 0.46], kingNod: -0.42, kingLook: 0.1, sun: 0.8, fox: [-1.35, 0.2, 2.5], foxSize: 1.45, foxTurn: [0, -0.75, 0.0], ...JSON.parse(new URLSearchParams(location.search).get('v') ?? '{}') };
window.__cover = (more = {}) => {
  Object.assign(V, more, { pose: { ...V.pose, ...more.pose } }); T.film.blur = V.blur ?? 0.0035; T.film.bloom = 0.16; T.film.edge = 0.2;
  T.view({ camera: V.camera, king: [0, -90, 0], size: 1, also() {
    pose(fox, 'swing', V.t); const f = fox, [r, l] = f.arms, [rl, ll] = f.legs; fox.root.position.set(...V.fox); fox.root.scale.setScalar(V.foxSize); set(fox.root, ...V.foxTurn); fox.eyes.forEach((e) => { e.scale.y = 1; });
    const q = V.pose; set(f.hips, ...q.hips); set(f.chest, ...q.chest); set(f.head, ...q.head); f.head.scale.setScalar(1); set(r.shoulder, ...q.arm); set(r.elbow, ...q.elbow); f.sword.rotation.set(...q.sword); set(l.shoulder, ...q.off); set(l.elbow, ...q.off2); set(rl.hip, ...q.hipR); set(rl.knee, 0, 0, q.kneeR); set(ll.hip, ...q.hipL); set(ll.knee, 0, 0, q.kneeL);
    f.tail.forEach((j, i) => set(j, 0, q.tailY[i], q.tailZ[i])); f.cape.forEach((j, i) => set(j, [0.25, 0.1, -0.1, 0.05][i], 0, q.cape[i]));
    king.root.position.set(...V.king); king.root.scale.setScalar(V.size); set(king.root, ...V.kingTurn); set(king.head, 0, V.kingLook ?? 0.1, V.kingNod ?? -0.3); king.head.scale.setScalar(V.kingHead ?? 1.55); king.sun.scale.setScalar(V.sun); king.wings.forEach((w, i) => { const s = i ? -1 : 1; w.rotation.set(-(V.wing ?? 0.62) * s, 0.1 * s, 0.95); });
    for (const [m, at, turn, s] of [[jack[0], V.j0 ?? [0, -50, 0], -2.5, 0.95], [jack[1], V.j1 ?? [0, -50, 0], -2.6, 0.9], [jack[2], V.j2 ?? [0, -50, 0], -0.7, 0.85], [guard, V.guard ?? [2.98, 0, 1.75], -2.2, 1.05], [pip, V.pip ?? [0.1, 0, -0.6], -1.2, 1.0], [quill, V.quill ?? [0.95, 0, -1.2], -1.4, 1.0]]) put(m.root, at, turn, s);
    jack.forEach((j, i) => { set(j.root, 0, j.root.rotation.y, [-0.15, -0.3, -0.2][i]); j.wings.forEach((w, n) => w.rotation.set((n ? 1 : -1) * (1.1 + i * 0.25), 0, 0.5)); }); pip.arms[0].rotation.set(-2.5, 0, 0.3); pip.arms[1].rotation.set(2.5, 0, 0.3); quill.arms[0].rotation.set(-2.2, 0, 0.4);
  } }); T.draw(V.t); T.draw(V.t + 0.02);
};
P.petals.visible = false; T.stage.quality('print'); window.__cover(); window.__T = T; window.__parts = { fox, king, jack, guard, pip, quill };
