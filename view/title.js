// The title picture: the Crow King making off with the sun, and the fox on a rock with something to say about it.
import { Color, DirectionalLight, Fog, InstancedMesh, Mesh, Object3D, PlaneGeometry, PointLight, Scene, ShaderMaterial, Vector3 } from '../vendor/three.js';
import { dice, joint } from './kit.js';
import { STUFF, THIN, load, made, solid } from './stuff.js';
import { skyLight, sunLight } from './light.js';
import { dome, drift, grow, loadLand, makeLand, plant, put, smooth, time } from './world.js';
import { makeStage } from './stage.js';
import { makeFox, pose } from './fox.js';
import { fly, makeKing } from './king.js';
import { makeJackdaw } from './foes.js';
import { makeFlame } from './effects.js';

// Where he is in each shape of window, and where the camera stands
const WIDE = { camera: { fov: 34, at: [0.6, 2.55, 9.4], to: [0.6, 2.6, 0], drift: 0.12, focus: 8.6 }, king: [0.6, 5.75, -8.5], size: 1.32 };
const TALL = { camera: { fov: 40, at: [2.2, 2.6, 9.8], to: [2.1, 2.95, 0], drift: 0.1, focus: 9, tall: 0.47 }, king: [2.0, 5.3, -8], size: 1.0 };

/** Sunbeams, and a warm glow, spreading from the stolen sun */
const halo = () => new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ transparent: true, depthWrite: false, blending: 2, uniforms: { time }, vertexShader: 'varying vec2 v; void main() { v = uv * 2.0 - 1.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * length(modelMatrix[0].xyz); c.xyz *= 1.35; /* behind him */ gl_Position = projectionMatrix * c; }',
  fragmentShader: `uniform float time; varying vec2 v; float h(float n) { return fract(sin(n * 91.7) * 4375.5); } float ray(float a, float n, float s) { float x = a * n / 6.28318 + s, i = floor(x), f = fract(x); return mix(h(mod(i, n) + 3.0), h(mod(i + 1.0, n) + 3.0), f * f * (3.0 - 2.0 * f)); }
    void main() { float r = length(v), a = atan(v.y, v.x) + 3.14159; float rays = ray(a, 22.0, time * 0.05) * ray(a, 37.0, -time * 0.07); float g = pow(max(0.0, 1.0 - r), 3.2) * 0.85 + rays * pow(max(0.0, 1.0 - r), 1.5) * 0.75; gl_FragColor = vec4(mix(vec3(1.0, 0.52, 0.16), vec3(1.0, 0.86, 0.5), g), g); }` }));
// Bright morning, except where he is: he drags the dusk along behind him
const SKY = `c = mix(b, a, smoothstep(0.015, 0.36, q.y)); c = mix(c, vec3(1.0, 0.72, 0.42), smoothstep(0.16, 0.0, abs(q.y - 0.03)) * 0.55); vec2 k = q.xy / max(0.2, -q.z) - vec2(0.12, 0.62); float swirl = fbm(q * 3.0 + vec3(time * 0.012, 0.0, 0.0)), wisps = fbm(q * vec3(5.0, 9.0, 5.0) + vec3(time * 0.02, swirl * 1.5, 0.0));
  float night = smoothstep(0.05, 0.95, k.x * 0.85 + k.y * 0.6 + (swirl - 0.5) * 1.3 + 0.3); c = mix(c, mix(vec3(0.17, 0.1, 0.42), vec3(0.035, 0.04, 0.2), smoothstep(0.1, 0.9, night)), night * 0.92); c += vec3(0.42, 0.16, 0.5) * smoothstep(0.5, 0.78, wisps) * night * 0.55 + vec3(0.95, 0.42, 0.28) * smoothstep(0.45, 0.75, wisps) * night * (1.0 - night) * 1.5;
  float puffs = smoothstep(0.5, 0.62, fbm(vec3(q.xz / (q.y + 0.2) * 2.1 + vec2(time * 0.01, 0.0), 2.0))) * smoothstep(0.02, 0.14, q.y); c = mix(c, vec3(1.0, 0.95, 0.88), puffs * 0.85 * (1.0 - night)); float stars = step(0.9975, h(floor(q * 170.0))); c += stars * smoothstep(0.7, 1.0, night) * 0.8;`;

export async function makeTitle(canvas, { small = false } = {}) {
  const [{ title: all }] = await Promise.all([load('title'), loadLand()]), pick = (set) => Object.fromEntries(Object.entries(all).filter(([n]) => n.startsWith(`${set}.`)).map(([n, g]) => [n.slice(set.length + 1), g])), F = pick('fox'), P = pick('props'), K = pick('king'), E = pick('foes'), stage = makeStage(canvas, { small, taps: 20 }), roll = dice(77), scene = new Scene(), sky = new Scene(), COAST = -34;
  dome(sky, '#2C8FE8', '#FFE3B4', SKY); scene.fog = new Fog('#CFE0E6', 26, 105); scene.environment = skyLight(stage.renderer, { side: '#F5EEDF', top: '#5AA6F0', window: 5 }); scene.environmentIntensity = 0.62; sunLight(scene, { colour: '#FFE7BC', power: 2.9, from: [-0.7, 0.85, 0.75], reach: 13, map: 2048, soft: 3 });
  // The stolen sun catches the fox's edges from behind
  const rim = new DirectionalLight('#FFB04A', 2.6); rim.position.set(-1.5, 5, -7); scene.add(rim, rim.target);

  const MILLS = [[-8.2, -13.5, 1.25], [-14.5, -19, 1.3], [9.8, -15, 1.3]], knoll = (x, z) => MILLS.reduce((h, [a, b]) => Math.max(h, 4.6 * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / 11)), 0);
  const river = (z) => -5.5 + 3.4 * Math.sin(z * 0.17 + 0.4), height = (x, z) => { const hill = smooth(2.4, 9.5, Math.hypot(x * 0.4, Math.min(0, z + 1))) * 6.2, shore = smooth(COAST - 3, COAST + 6, z + 3 * Math.sin(x * 0.1)), far = 5.5 * smooth(13, 34, Math.abs(x + 1)) * smooth(-8, -20, z) * shore, bed = z < -9 ? 0.7 * (1 - smooth(0.9, 1.9, Math.abs(x - river(z)))) : 0; return -hill - (1 - shore) * 3 - bed + knoll(x, z) + far * (0.7 + 0.6 * drift(x * 0.09, z * 0.09)) + 0.5 * (drift(x * 0.16, z * 0.16) - 0.5) * smooth(3, 9, Math.hypot(x, z)); };
  const land = makeLand({ wide: 110, deep: 74, height, fine: 1.4, grass: ['#3B9A3E', '#5DB83F', '#A5D552'], sand: (x, z) => Math.max(1 - smooth(COAST - 1, COAST + 5, z + 3 * Math.sin(x * 0.1)), z < -9 ? 1 - smooth(1.2, 2.2, Math.abs(x - river(z))) : 0, z < -7 ? 1 - smooth(0.5, 1.0, Math.abs(x - 6 - 3 * Math.sin(z * 0.2))) : 0) }); scene.add(land.mesh);
  scene.add(new Mesh(new PlaneGeometry(440, 260).rotateX(-Math.PI / 2).translate(0, -6.15, -131), new ShaderMaterial({ uniforms: { time, a: { value: new Color('#0C6FAE') }, b: { value: new Color('#45C3D2') }, c: { value: new Color('#FFE0B0') } }, vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 a, b, c; uniform float time; varying vec3 p; float h(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); } void main() { float far = smoothstep(-26.0, -190.0, p.z), w = n(p.xz * vec2(0.28, 1.1) + vec2(time * 0.25, time * 0.3)) * 0.6 + n(p.xz * vec2(0.8, 3.0) - vec2(time * 0.4, 0.0)) * 0.4; vec3 k = mix(b, a, smoothstep(-18.0, -70.0, p.z)); k += (w - 0.5) * 0.2 * (1.0 - far); float glint = smoothstep(26.0, 0.0, abs(p.x - 4.0)); k += vec3(1.0, 0.62, 0.25) * smoothstep(0.6, 0.8, w) * glint * 0.9; k = mix(k, vec3(1.0), smoothstep(0.78, 0.86, w) * 0.5 * (1.0 - far)); gl_FragColor = vec4(mix(k, c, far * 0.8), 1.0); }' })));

  const rock = [2.55, 0.35], clear = (x, z) => Math.hypot((x - rock[0]) / 1.5, z - rock[1]) > 1; put(scene, solid(K.crag), rock[0], rock[1], -0.35, height(...rock) + 0.02);
  grow(scene, P, land, roll, { tufts: 17000, flowers: 300, fine: false, area: [24, 14], middle: [0, -0.6], size: 0.2, open: clear, beds: [[4.9, 0.2, 9, 0.8, 1.0], [-0.4, -1.5, 8, 0.8, 0.85], [-7.4, -1.4, 8, 0.9, 0.9], [0.1, 2.9, 4, 0.5, 0.6], [6.6, 1.6, 6, 0.7]] });
  const spread = (n, seed, z0, z1, wide, s) => { const d = dice(seed), o = []; while (o.length < n) { const z = z0 + (z1 - z0) * d(), x = (d() - 0.5) * wide; if (Math.abs(x - river(z)) > 2.4 && height(x, z) > -6 && z > COAST + 6) o.push([x, z, s * (0.8 + d() * 0.5)]); } return o; };
  plant(scene, P.treeFar, STUFF, spread(small ? 26 : 44, 5, -11, -28, 62, 1.25), { ground: height, roll, sink: 0.1, shadow: false }); plant(scene, P.bushFar, STUFF, spread(18, 8, -9, -22, 40, 1.3), { ground: height, roll, shadow: false });
  for (const [x, z, a] of [[-1.6, -17, 0.3], [1.9, -19.5, -0.2], [4.4, -16.6, -0.5], [-0.2, -22, 0.4], [8.6, -20.5, -0.4], [3.6, -23.5, 0.1]]) put(scene, solid(P.houseFar, STUFF, false), x, z, a, height(x, z) - 0.15);
  const mills = MILLS.map(([x, z, s], i) => { const m = put(scene, solid(K.mill, STUFF, false), x, z, 0.25 - i * 0.2, height(x, z) - 0.1), sails = solid(K.sails, STUFF, false); m.scale.setScalar(s); sails.position.set(0, 3.42, 1.15); m.add(sails); return sails; });
  const dial = put(scene, solid(P.dial), -3.6, -11.5, 0.5, height(-3.6, -11.5) - 0.1); dial.scale.setScalar(0.8);

  const f = makeFox(F); put(scene, f.root, rock[0] - 0.2, rock[1], -2.1, height(...rock) + 0.93); f.root.scale.setScalar(1.36);
  const FIRE = { colours: ['#FFD84A', '#FF6A08', '#B01E04'], strength: 1, power: 1.5 }; f.tail[2].add(makeFlame(time, { count: 70, from: (k) => [0.05 - k * 0.46, 0.03, Math.sin(k * 40) * 0.12], size: 0.62, rise: 0.95, life: 0.85, sway: 0.09, ...FIRE })); const glow = new PointLight('#FF8A2E', 5, 3.5); glow.position.set(-0.3, 0.3, 0); f.tail[2].add(glow);

  const k = makeKing(K), light = halo(); scene.add(k.root); light.position.copy(k.sun.position); light.scale.setScalar(9); k.body.add(light);
  const flock = [[-3.6, 1.0, -1.5, 0.62], [-4.9, 2.2, -4, 0.6], [3.9, 1.9, -2.5, 0.7], [5.4, 0.4, -4.5, 0.62], [2.9, -1.7, -3, 0.55], [6.6, 2.6, -7, 0.65]].slice(0, small ? 3 : 6).map(([x, y, z, s], i) => { const j = makeJackdaw(E); j.root.scale.setScalar(s * 1.25); j.at = new Vector3(x, y, z); j.i = i; j.spoon.visible = i % 2 === 0; scene.add(j.root); return j; });

  // Nothing up there is near enough to cast a shadow on the hill
  for (const m of [k.root, dial, ...flock.map((j) => j.root)]) m.traverse((q) => { q.castShadow = false; });

  // Petals on the wind
  const petal = made(new PlaneGeometry(0.13, 0.095, 6, 2), 'glow', '#ffffff'), pp = petal.attributes.position; for (let i = 0; i < pp.count; i++) { pp.setY(i, pp.getY(i) * (1 - (pp.getX(i) / 0.078) ** 2)); pp.setZ(i, -((pp.getX(i) * 7) ** 2) * 0.035); } petal.computeVertexNormals(); const N = small ? 40 : 90, petals = new InstancedMesh(petal, THIN, N), o = new Object3D(), seeds = Array.from({ length: N }, () => [roll(), roll(), roll(), roll()]), tones = ['#F6B8E6', '#E274D4', '#FFFFFF', '#FFD94A'].map((c) => new Color(c).multiplyScalar(0.4)); seeds.forEach((s, i) => petals.setColorAt(i, tones[i % 4])); petals.frustumCulled = false; scene.add(petals);

  let custom = null;
  const now = { scene, sky, film: { soft: 0.42, blur: 0.0095, reach: 0.45, bloom: 0.2, contrast: 0.36, rich: 1.1, edge: 0.3 }, draw(t) {
    pose(f, 'dare', t); fly(k, t); custom?.also?.(f, k); mills.forEach((m, i) => { m.rotation.z = t * (0.35 + i * 0.06) + i; }); const v = now.view; k.root.position.set(v.king[0] + Math.sin(t * 0.37) * 0.25, v.king[1] + Math.sin(t * 0.5) * 0.18, v.king[2]); k.root.scale.setScalar(v.size); k.root.rotation.set(0.1 + Math.sin(t * 0.5) * 0.03, -1.86 + Math.sin(t * 0.3) * 0.05, 0.12);
    flock.forEach((j) => { const { at, i } = j, w = Math.sin(t * 7 + i * 2); j.root.position.copy(k.root.position).addScaledVector(at, v.size * 0.8); j.root.position.y += Math.sin(t * 1.3 + i) * 0.25; j.root.rotation.set(0, -2.3 + i * 0.25, -0.2); j.wings.forEach((g, n) => g.rotation.set((n ? 1 : -1) * (1.25 + w * 0.55), 0, 0.5)); });
    seeds.forEach(([a, b, c, d], i) => { const u = (a + t * (0.035 + d * 0.03)) % 1; o.position.set(9 - u * 20, 0.3 + b * 4.6 + Math.sin(t * 0.9 + i) * 0.35 + u * 1.2, -3 + c * 8.5); o.rotation.set(t * (1 + d) + i, t * 1.3 + i * 2, t * 0.7 + i); o.scale.setScalar(0.8 + d * 0.8); o.updateMatrix(); petals.setMatrixAt(i, o.matrix); }); petals.instanceMatrix.needsUpdate = true;
  } };

  return { stage, scene, parts: { fox: f, king: k, light, flock, mills, petals, dial, rim }, film: now.film, view(v) { custom = v; }, draw(t, tilt) { time.value = t; now.view = custom ?? (innerWidth < innerHeight * 0.9 ? TALL : WIDE); now.camera = now.view.camera; stage.draw(now, t, undefined, tilt); } };
}
export { joint };
