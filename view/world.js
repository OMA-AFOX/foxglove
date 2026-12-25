// The land and what grows on it.
import { BackSide, BufferAttribute, BufferGeometry, ClampToEdgeWrapping, Color, DataTexture, DoubleSide, InstancedBufferAttribute, InstancedMesh, LinearFilter, Mesh, MeshStandardMaterial, Object3D, PlaneGeometry, ShaderMaterial, SphereGeometry, CylinderGeometry, Vector4, mergeGeometries } from '../vendor/three.js';
import { STUFF, dress, layers, made } from './stuff.js';

export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const landLayers = () => ({ value: land }); export { landLayers };
let land; export const loadLand = async () => { land ??= await layers('view/land.webp'); };
const hash = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
export const drift = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), rgb = (h) => new Color(h).toArray();

/**
 * Ground for a scene. height(x, z), stone(x, z) and sand(x, z) say what's where, from 0 to 1. The grass colour drifts between
 * the ones given. Gives the mesh, and a way to ask what colour the grass is at a point, so blades can match it.
 */
export function makeLand({ wide, deep, height = () => 0, stone = () => 0, sand = () => 0, grass = ['#2F8F3C', '#4DAE3E', '#86CB48'], rock = ['#9C968C', '#D8D0BF'], earth = ['#C79A5E', '#EBCB8C'], fine = 5, round = false }) {
  const G = grass.map(rgb), tone = (x, z) => { const a = drift(x * 0.42 + 3, z * 0.42) * 0.62 + drift(x * 1.3, z * 1.3 + 9) * 0.38, t = smooth(0.16, 0.84, a) * 2; return t < 1 ? mix(G[0], G[1], t) : mix(G[1], G[2], t - 1); };
  const W = Math.min(1024, Math.round(wide * 22)), H = Math.min(1024, Math.round(deep * 22)), map = new Uint8Array(W * H * 4), tint = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = ((i + 0.5) / W - 0.5) * wide, z = ((j + 0.5) / H - 0.5) * deep, k = (j * W + i) * 4, t = tone(x, z); map[k] = stone(x, z) * 255; map[k + 1] = sand(x, z) * 255; map[k + 3] = 255; for (let c = 0; c < 3; c++) tint[k + c] = Math.sqrt(t[c]) * 255; tint[k + 3] = 255; }
  const tex = (d) => { const t = new DataTexture(d, W, H); t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.needsUpdate = true; return t; };
  const uniforms = { land: { value: land }, map0: { value: tex(map) }, tint0: { value: tex(tint) }, extent: { value: [wide, deep] }, rockA: { value: new Color(rock[0]) }, rockB: { value: new Color(rock[1]) }, earthA: { value: new Color(earth[0]) }, earthB: { value: new Color(earth[1]) } };
  const m = new MeshStandardMaterial({ roughness: 0.9 }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms); s.vertexShader = `varying vec3 vAt;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAt = position;');
    s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray land; uniform sampler2D map0, tint0; uniform vec2 extent; uniform vec3 rockA, rockB, earthA, earthB; varying vec3 vAt; vec3 bump; float rough1;\n${s.fragmentShader}`
      .replace('#include <color_fragment>', `vec2 at = vAt.xz, uv0 = at / extent + 0.5; vec2 what = texture2D(map0, uv0).rg; vec3 lawn = texture2D(tint0, uv0).rgb; lawn *= lawn;
        vec3 F = texture(land, vec3(at / 4.2, 0.0)).rgb, G = texture(land, vec3(at / 2.6, 1.0)).rgb, G2 = texture(land, vec3(at.yx / 7.3 + 0.3, 1.0)).rgb, S = texture(land, vec3(at / 3.4, 2.0)).rgb;
        float ragged = (G.b - 0.5) * 0.55 + (G2.b - 0.5) * 0.5, top = smoothstep(0.28, 0.44, F.b), stony = smoothstep(0.42, 0.58, what.r + (F.b - 0.6) * 0.45), sandy = smoothstep(0.4, 0.6, what.g + ragged);
        vec3 g = lawn * (0.62 + G.b * 0.52 + (G2.b - 0.5) * 0.4), e = mix(earthA, earthB, clamp(S.b * 1.15 - 0.1, 0.0, 1.0)), r = mix(rockA, rockB, clamp(F.b * 1.3 - 0.25, 0.0, 1.0)); r = mix(e * 0.55, r, top); r = mix(r, lawn * 0.6, (1.0 - top) * smoothstep(0.45, 0.7, G2.b) * 0.8);
        vec3 c = mix(g, e, sandy); c = mix(c, r, stony); float lip = smoothstep(0.0, 0.5, sandy) * (1.0 - smoothstep(0.5, 1.0, sandy)); c *= 1.0 - lip * 0.35; diffuseColor.rgb = c;
        bump = mix(mix(vec3(G.rg - 0.5, 0.0) * 1.1, vec3(S.rg - 0.5, 0.0) * 1.1, sandy), vec3(F.rg - 0.5, 0.0) * 1.5, stony); rough1 = mix(mix(0.92, 0.95, sandy), 0.62, stony * top);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough1;').replace('#include <normal_fragment_maps>', 'normal = normalize(normal - mat3(viewMatrix) * vec3(bump.x, 0.0, bump.y));');
  };
  const g = round ? new CylinderGeometry(wide / 2, wide / 2, 0.001, 96, 1) : new PlaneGeometry(wide, deep, Math.round(wide * fine), Math.round(deep * fine)).rotateX(-Math.PI / 2), p = g.attributes.position; if (!round) { for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i))); g.computeVertexNormals(); }
  const mesh = new Mesh(g, m); mesh.receiveShadow = true; return { mesh, tone, height };
}

/** Puts many copies of one shape in the world. spots: [x, z, size, lean, turn] */
export function plant(scene, geometry, material, spots, { colour, ground = () => 0, roll = Math.random, shadow = true, sink = 0.02 } = {}) {
  const m = new InstancedMesh(geometry, material, spots.length), put = new Object3D(), tones = new Float32Array(spots.length * 3).fill(1);
  spots.forEach(([x, z, size = 1, lean = 0, turn = roll() * 6.283], i) => { put.position.set(x, ground(x, z) - sink, z); put.rotation.set(lean, turn, lean * 0.6); put.scale.set(size, size * (0.9 + roll() * 0.2), size); put.updateMatrix(); m.setMatrixAt(i, put.matrix); if (colour) tones.set(typeof colour === 'function' ? colour(x, z) : rgb(colour[Math.floor(roll() * colour.length)]), i * 3); });
  m.instanceColor = new InstancedBufferAttribute(tones, 3); m.receiveShadow = true; m.castShadow = shadow; m.frustumCulled = false; scene.add(m); return m;
}
/** Like plant, but in squares, so that only what's near the camera gets drawn */
export function sow(scene, geometry, material, spots, { across = 8, ...options } = {}) {
  const squares = new Map(); for (const s of spots) { const k = `${Math.floor(s[0] / across)},${Math.floor(s[1] / across)}`; if (!squares.has(k)) squares.set(k, []); squares.get(k).push(s); }
  return [...squares.values()].map((list) => { const m = plant(scene, geometry, material, list, options); m.frustumCulled = true; return m; });
}
/** A little tuft: a few soft blades, bending outwards. Its roots are darker, so it sits in the ground */
export function tuft(rows = 4) {
  const P = [], N = [], C = [], I = [], O = [], end = rows - 1; for (let b = 0; b < 5; b++) { const a = b * 1.257 + 0.4, c = Math.cos(a), s = Math.sin(a), h = 0.85 + 0.3 * hash(b, 2), out = 0.3 + 0.22 * hash(b, 5), n = P.length / 3; for (let k = 0; k < rows; k++) { const t = k / end, w = 0.085 * (1 - t ** 1.6) + 0.004, r = 0.05 + out * t * t, y = t * h * (1 - 0.18 * t); for (const e of k < end ? [-1, 1] : [0]) { P.push(c * r - s * w * e, y, s * r + c * w * e); N.push(c * 0.22 - s * e * 0.2, 0.95, s * 0.22 + c * e * 0.2); const v = 0.86 + 0.38 * t; C.push(v, v, v); O.push(185 + 70 * Math.min(1, t * 1.6)); } } for (let k = 0; k < end - 1; k++) { const q = n + k * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } const q = n + end * 2; I.push(q - 2, q - 1, q); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setIndex(I); made(g, 'leaf', '#ffffff', new Uint8Array(O)); g.attributes.color.array.set(C); return g;
}
/** A daisy with fat rounded petals. The petals take the colour it's planted with */
export function daisy(petals = 6, fine = true) {
  const part = (g, kind, colour) => made(g.index ? g.toNonIndexed() : g, kind, colour); return mergeGeometries([...Array.from({ length: petals }, (_, i) => part(new SphereGeometry(0.06, fine ? 12 : 7, fine ? 8 : 4).scale(1.05, 0.36, 0.68).translate(0.066, 0, 0).rotateZ(0.26).translate(0, 0.27, 0).rotateY((i / petals) * 6.283), 'plain', '#ffffff')), part(new SphereGeometry(0.043, fine ? 12 : 7, fine ? 8 : 4).scale(1, 0.62, 1).translate(0, 0.29, 0), 'plain', '#F5A623'), part(new CylinderGeometry(0.009, 0.012, 0.28, 6).translate(0, 0.14, 0), 'leaf', '#4C9A3A')]);
}
const cache = new Map(); export function breezy(time, reach, two = false) { const k = `${reach}${two}`; if (!cache.has(k)) cache.set(k, dress(new MeshStandardMaterial({ vertexColors: true, side: two ? DoubleSide : 0 }), { wind: { time, reach }, lit: two === 'lit' })); return cache.get(k); }
export { STUFF };

/** A stream seen from above. bed(x) is where its middle runs, half is half its width */
export function makeStream(time, { wide, deep, z, curve, half = 1.2, y = -0.24, sky }) {
  return new Mesh(new PlaneGeometry(wide, deep).rotateX(-Math.PI / 2).translate(0, y, z), new ShaderMaterial({ transparent: true, uniforms: { time, curve: { value: new Vector4(...curve) }, half0: { value: half }, sky: { value: new Color(sky ?? '#BFE6FA') } },
    vertexShader: 'varying vec3 at; varying vec3 look; void main() { at = position; vec4 p = modelViewMatrix * vec4(position, 1.0); look = cameraPosition - (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: `uniform float time, half0; uniform vec4 curve; uniform vec3 sky; varying vec3 at, look;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
      float web(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec2 g = vec2(float(x), float(y)), o = vec2(h(i + g), h(i + g + 31.0)); o = 0.5 + 0.38 * sin(time * 0.7 + o * 6.283); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
      float wave(vec2 p) { return n(p * vec2(1.6, 2.6) - vec2(time * 0.9, 0.0)) * 0.6 + n(p * vec2(3.4, 5.0) - vec2(time * 1.5, time * 0.2)) * 0.4; }
      void main() { vec2 p = at.xz; float mid = curve.x + curve.y * sin(p.x * curve.z + curve.w), e = abs(p.y - mid) / half0; vec2 b = vec2(wave(p + vec2(0.05, 0.0)) - wave(p - vec2(0.05, 0.0)), wave(p + vec2(0.0, 0.05)) - wave(p - vec2(0.0, 0.05))); vec3 nn = normalize(vec3(-b.x * 1.5, 1.0, -b.y * 1.5)), v = normalize(look);
        vec3 c = mix(vec3(0.004, 0.16, 0.26), vec3(0.03, 0.46, 0.5), smoothstep(0.25, 1.0, e + (n(p * 1.1) - 0.5) * 0.35)); vec2 q = p + b * 0.7; float lace = smoothstep(0.09, 0.015, web(q * vec2(0.85, 1.25) - vec2(time * 0.35, 0.0))); c += vec3(0.16, 0.34, 0.34) * lace * (0.35 + 0.65 * smoothstep(0.2, 1.0, e));
        float f = 0.03 + 0.97 * pow(1.0 - max(0.0, dot(nn, v)), 5.0); c = mix(c, sky, f + 0.05); vec3 r = reflect(-v, nn), s = normalize(vec3(-0.45, 0.85, -0.45)); c += vec3(1.0, 0.95, 0.8) * (pow(max(0.0, dot(r, s)), 900.0) * 5.0);
        float shore = smoothstep(0.84, 1.0, e + 0.05 * sin(p.x * 5.0 - time * 1.6) + (n(p * 6.0 - vec2(time, 0.0)) - 0.5) * 0.1); c = mix(c, vec3(0.92, 0.98, 1.0), shore * 0.85); gl_FragColor = vec4(c, mix(0.93, 1.0, shore)); }` }));
}

export const time = { value: 0 };
const much = Math.min(innerWidth, innerHeight) < 600 ? 0.5 : 1, DAISIES = ['#FFFFFF', '#FFFFFF', '#FFD94A', '#FFC93A', '#F7B6DE'];
export const dome = (scene, top, low, extra = '') => { const m = new Mesh(new SphereGeometry(90, 40, 24), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { time, a: { value: new Color(top) }, b: { value: new Color(low) } }, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform vec3 a, b; uniform float time; varying vec3 d; float h(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5); } float n(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + 1.0), f.x), f.y), f.z); } float fbm(vec3 p) { return n(p) * 0.5 + n(p * 2.1) * 0.27 + n(p * 4.3) * 0.15 + n(p * 8.7) * 0.08; }
  void main() { vec3 q = normalize(d); vec3 c = mix(b, a, smoothstep(0.0, 0.55, q.y)); ${extra} gl_FragColor = vec4(c, 1.0); }` })); m.renderOrder = 1; /* last, so nothing hidden gets drawn */ scene.add(m); return m; };
export const CLOUDS = 'float k = smoothstep(0.5, 0.72, fbm(vec3(q.xz / (q.y + 0.22) * 1.1, 1.0))) * smoothstep(0.0, 0.12, q.y); c = mix(c, vec3(1.0, 0.99, 0.97), k * 0.85);';

/** Grass, daisies and foxgloves over a piece of land. open(x, z) is false where nothing should grow */
export function grow(scene, P, land, roll, { tufts, flowers, area, open = () => true, beds = [], size = 0.17, fine = true, middle = [0, 0] }) {
  const spots = (n, s, thick, lean) => { const o = []; let tries = 0; while (o.length < n && tries++ < n * 12) { const x = middle[0] + (roll() - 0.5) * area[0], z = middle[1] + (roll() - 0.5) * area[1]; if (thick(x, z) > roll() && open(x, z)) o.push([x, z, s * (0.7 + roll() * 0.6), (roll() - 0.5) * lean]); } return o; }, ground = land.height;
  plant(scene, tuft(), breezy(time, 0.7, true), spots(Math.round(tufts * much), size, (x, z) => 0.3 + 0.7 * smooth(0.35, 0.65, drift(x * 0.9 + 40, z * 0.9)), 0.5), { ground, roll, shadow: false, colour: (x, z) => land.tone(x, z).map((v) => v * (0.92 + roll() * 0.3)) });
  plant(scene, daisy(6, fine), breezy(time, 0.5), spots(flowers, 1.05, (x, z) => 0.06 + smooth(0.55, 0.75, drift(x * 0.6 + 80, z * 0.6)), 0.35), { ground, roll, colour: DAISIES });
  const g = beds.flatMap(([x, z, n, w, s = 1]) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + roll(), r = w * Math.sqrt((i + 0.4) / n); return [x + Math.cos(a) * r, z + Math.sin(a) * r * 0.8, s * (0.75 + roll() * 0.4), (roll() - 0.5) * 0.14]; })); if (g.length) plant(scene, P.glove, breezy(time, 0.05), g, { ground, roll, colour: ['#FFFFFF', '#FFFFFF', '#E8D0FF', '#FFE4F4'] });
  return spots;
}
export const put = (scene, m, x, z, turn = 0, y = 0) => { m.position.set(x, y, z); m.rotation.y = turn; scene.add(m); return m; };

