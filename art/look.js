// The look of Foxglove, in four scenes, made with the same models the game will use.
import { BoxGeometry, Color, DirectionalLight, Float32BufferAttribute, Fog, HemisphereLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, Scene, ShaderMaterial, SphereGeometry, BackSide, CylinderGeometry, Vector3, WebGLRenderer } from '../vendor/three.js';
import { dice, join, joint, mesh, tint, tower } from '../view/kit.js';
import { makeFox, pose } from '../view/fox.js';
import { haunt, makeGuard, makeJackdaw, makeRattler, makeSouldier } from '../view/foes.js';
import { makeFlame, makeSwipe } from '../view/effects.js';
import { blade, bush, daisy, gloves, makeBridge, makeBunting, makeCampfire, makeFence, makeHouse, makeSheep, makeStandingStone, plant, smooth, stone, swaying, tree } from '../view/scenery.js';

const time = { value: 0 }, PAINTED = () => new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), GRASS = ['#8FCB4F', '#6DB33F', '#7CC043', '#A8DA5E', '#5FA83C'];
function light(scene, { sun, power, from, shade, earth, fill, reach = 12, middle = [0, 0, 0] }) {
  const s = new DirectionalLight(sun, power); s.position.set(...from).multiplyScalar(30).add(new Vector3(...middle)); s.target.position.set(...middle); s.castShadow = true; s.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
  Object.assign(s.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 5, far: 90 }); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.05; s.shadow.radius = 3; scene.add(s, s.target, new HemisphereLight(shade, earth, fill));
}
const DAY = { sun: '#FFF3D6', power: 3.4, from: [-0.55, 1.05, 0.62], shade: '#C4E4F7', earth: '#9DBB62', fill: 1.55 };
/** A small round stage of grass, for looking at characters */
function stage(scene, r, roll, clear = 0.9, tall = 1) {
  scene.add(mesh(join(tint(new CylinderGeometry(r, r, 0.4, 64), '#7CC043').translate(0, -0.2, 0), tint(new CylinderGeometry(r, r * 0.86, 0.9, 64), '#A9774A').translate(0, -0.85, 0))));
  const spots = (n, a, b, s = 1) => Array.from({ length: n }, () => { const q = roll() * 6.283, d = Math.sqrt(a * a + (b * b - a * a) * roll()); return [Math.cos(q) * d, Math.sin(q) * d, s * (0.8 + roll() * 0.5), (roll() - 0.5) * 0.5]; });
  plant(scene, blade(), swaying(time, 1.3, 0.9), spots(Math.round(r * r * 260), clear, r - 0.05, tall), GRASS, { roll, shadow: false }); plant(scene, daisy(), swaying(time, 0.6), spots(Math.round(r * 9), clear * 1.3, r - 0.15, tall), ['#FFD23F', '#FFFFFF', '#FFE27A'], { roll }); return spots;
}

function hero() {
  const scene = new Scene(), roll = dice(5); scene.background = new Color('#BFE8F7'); light(scene, { ...DAY, reach: 4, from: [0.35, 0.95, 0.75] });
  stage(scene, 1.75, roll, 0.5, 0.62); gloves(scene, time, [[-1.35, -0.9, 0.95], [-1.05, -1.3, 1.1], [-0.7, -1.55, 0.9], [-1.6, -0.45, 0.8], [1.25, -1.2, 0.75]], { roll });
  const f = makeFox(), turn = joint(0, 0, 0, f.root); scene.add(turn);
  return { scene, camera: { fov: 24, at: [0, 1.45, 6], to: [0, 0.92, 0], tall: 1.05 }, turns: true, draw(t, spin) { pose(f, 'stand', t); f.root.rotation.y = -1.4 + (spin ?? Math.sin(t * 0.35) * 0.4); } };
}

function game() {
  const scene = new Scene(), roll = dice(41); scene.background = new Color('#6DB33F'); light(scene, { ...DAY, reach: 15 });
  const bank = (x) => -4.35 + 0.55 * Math.sin(x * 0.42 + 0.6), stream = (x, z) => Math.abs(z - bank(x)); // the stream runs across the back
  const path = (x, z) => Math.min(Math.abs(x + 2.9 - 0.55 * Math.sin(z * 0.45)) , z > -1 ? Math.hypot((x - 1.2) / 2.5, (z - 1.1) / 1.35) : 9);
  const ground = (x, z) => -0.62 * (1 - smooth(0.85, 1.45, stream(x, z)));
  const g = new PlaneGeometry(46, 40, 230, 200).rotateX(-Math.PI / 2), p = g.attributes.position, paint = new Float32Array(p.count * 3), c = new Color(), d = new Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, ground(x, z)); c.set('#6DB33F').lerp(d.set('#A5D857'), 0.5 + 0.5 * Math.sin(x * 0.5 + Math.sin(z * 0.4) * 2)); const w = path(x, z); c.lerp(d.set('#E8CF97'), 1 - smooth(0.62, 0.95, w + 0.1 * Math.sin(x * 5) * Math.sin(z * 4.3))); c.lerp(d.set('#D9BE86'), 1 - smooth(1.05, 1.5, stream(x, z))); paint.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new Float32BufferAttribute(paint, 3)); g.computeVertexNormals(); const floor = mesh(g); floor.castShadow = false; scene.add(floor);
  const water = new Mesh(new PlaneGeometry(46, 4).rotateX(-Math.PI / 2).translate(0, -0.27, -4.35), new ShaderMaterial({ transparent: true, uniforms: { time }, vertexShader: 'varying vec3 at; void main() { at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time; varying vec3 at; float w(vec2 p) { return sin(p.x * 2.1 - time * 1.6 + sin(p.y * 3.0) * 0.9) * sin(p.y * 4.6 + sin(p.x * 1.3 - time * 0.6)); }
      void main() { float mid = -4.35 + 0.55 * sin(at.x * 0.42 + 0.6), edge = abs(at.z - mid); vec3 c = mix(vec3(0.03, 0.36, 0.5), vec3(0.06, 0.62, 0.66), smoothstep(0.2, 1.1, edge)); float f = w(at.xz) * 0.6 + w(at.xz * 1.9 + 4.0) * 0.4; c += vec3(0.75) * smoothstep(0.5, 0.62, f); c = mix(c, vec3(1.0), smoothstep(1.02, 1.12, edge + 0.05 * sin(at.x * 6.0 - time * 2.0)) * 0.75); gl_FragColor = vec4(c, 0.9);
        #include <colorspace_fragment>
      }` })); scene.add(water);
  const house = [5.9, -7.3], open = (x, z, w = 0.95) => path(x, z) > w && stream(x, z) > 1.45 && !(Math.abs(x - house[0]) < 2.3 && Math.abs(z - house[1]) < 1.8) && Math.hypot(x - 5.3, z - 1.3) > 0.75;
  const spots = (n, size, w, lean = 0.4) => { const out = []; while (out.length < n) { const x = (roll() - 0.5) * 28, z = (roll() - 0.5) * 24 - 1; if (open(x, z, w)) out.push([x, z, size * (0.75 + roll() * 0.6), (roll() - 0.5) * lean]); } return out; };
  const deep = innerWidth < 700 ? 0.5 : 1;
  plant(scene, blade(), swaying(time, 1.3, 0.9), spots(52000 * deep, 1.05, 0.85), GRASS, { ground, roll, shadow: false }); plant(scene, daisy(), swaying(time, 0.6), spots(520, 1.05, 0.95), ['#FFD23F', '#FFD23F', '#FFE27A', '#FFFFFF'], { ground, roll });
  const bed = (x, z, n, w) => Array.from({ length: n }, () => [x + (roll() - 0.5) * 2 * w, z + (roll() - 0.5) * 2 * w, 0.75 + roll() * 0.45, (roll() - 0.5) * 0.12]);
  gloves(scene, time, [...bed(-6.4, 0.4, 13, 1), ...bed(8.2, -1.2, 11, 0.95), ...bed(-0.4, -7.5, 9, 0.9), ...bed(-8.6, 4.4, 10, 1), ...bed(4.2, 5.3, 8, 0.8)], { ground, roll });
  plant(scene, tree(['#5FAE3F', '#7CC64E']), PAINTED(), [[-8.7, -2.2, 1.35], [-10.6, 1.6, 1.5], [10.3, 2.6, 1.45], [9.6, -6.2, 1.3], [-6.3, -8.6, 1.4], [-10, -7.4, 1.5], [2.4, -10.4, 1.4], [11.2, -2.6, 1.3]], ['#FFFFFF', '#F2FFDC'], { ground, roll });
  plant(scene, tree(['#5FAE3F', '#7CC64E'], '#E8412F'), PAINTED(), [[-8.2, 7, 1.35], [7.8, 6.2, 1.3], [11.4, 7.2, 1.4]], ['#FFFFFF'], { ground, roll });
  plant(scene, bush(['#4E9A3A', '#6DB33F']), PAINTED(), [[-5.2, -2.2, 1], [3.1, -2.3, 0.9], [8.6, 0.8, 1.05], [-6.9, 2.6, 0.9], [6.4, 4, 0.85], [-4.9, 6, 1.1], [3.6, -6.9, 1], [-4.8, -6.9, 0.9]], ['#FFFFFF', '#E9FFD0'], { ground, roll });
  plant(scene, stone(), PAINTED(), [[-1.1, -2.65, 0.9], [4.7, -2.7, 1.1], [7.1, -3.1, 0.8], [-5.6, -5.9, 1], [1.4, -6.1, 0.8], [5.1, 3.4, 0.7], [-0.2, -4.4, 0.8], [2.9, -4.1, 0.9]], ['#FFFFFF', '#EFE6D8'], { ground, roll });
  const put = (m, x, z, turn = 0, y = ground(x, z)) => { m.position.set(x, y, z); m.rotation.y = turn; scene.add(m); return m; };
  put(makeBridge(3.5, 1.9), -2.75, -4.4, Math.PI / 2, -0.02); put(makeHouse(), ...house, -0.12); put(makeCampfire(), 5.3, 1.3); put(makeSheep(), -7.6, -0.2, -0.5); put(makeSheep(), -9, 3.1, -2.4); put(makeFence(5), -11.8, 5.9, 0.12); put(makeFence(4), 7.9, -5.3, 0.1);
  scene.add(makeBunting([-6.3, 3.4, -8.6], [5, 3.1, -7], undefined, 0.5));

  // The fight: the fox mid-swing with fire on her tail, two Jackdaws and a Guard behind his bin lid
  const f = makeFox(); put(f.root, 0.35, 1.2, 0.12); f.root.scale.setScalar(1.12); const swipe = makeSwipe(0.85, 1.75, '#FFFDF2'); swipe.position.set(0.35, 0.95, 1.2); swipe.rotation.set(0.12, 0.05, 0.1); scene.add(swipe);
  const flame = makeFlame(time, { count: 46, from: (k) => [-0.2 - k * 0.1, 0, Math.sin(k * 40) * 0.1], size: 0.66, rise: 0.95, life: 0.75, sway: 0.07, colours: ['#FFE36B', '#FF7A14', '#D92B12'], strength: 1 }); f.tail[2].add(flame);
  const fire = makeFlame(time, { count: 40, from: (k) => [Math.cos(k * 40) * 0.24, 0.12, Math.sin(k * 40) * 0.24], size: 0.62, rise: 1.15, life: 1, sway: 0.09, colours: ['#FFE36B', '#FF7A14', '#D92B12'], strength: 1 }); fire.position.set(5.3, 0, 1.3); scene.add(fire);
  const glow = new PointLight('#FF8A2E', 1.6, 4); f.tail[2].add(glow); const glow2 = new PointLight('#FF8A2E', 2.2, 4); glow2.position.set(5.3, 0.9, 1.3); scene.add(glow2);
  const hit = makeJackdaw(), hop = makeJackdaw(), guard = makeGuard(); put(hit.root, 2.45, 0.75, Math.PI + 0.35); put(hop.root, 2.7, 2.75, Math.PI - 0.7); put(guard.root, 4, 0.1, Math.PI + 0.15);
  hit.root.position.y = 0.34; hit.body.rotation.set(0.25, 0, -0.55); hit.wings[0].rotation.set(-1.5, 0, 0.2); hit.wings[1].rotation.set(1.6, 0, 0.3);
  const stars = mesh(join(...Array.from({ length: 9 }, (_, i) => tint(new BoxGeometry(0.1, 0.1, 0.1), ['#FFFFFF', '#FFD23F', '#FFF1A8'][i % 3]).rotateY(i).rotateX(i * 0.7).translate(Math.cos(i * 0.7) * (0.4 + (i % 3) * 0.16), Math.sin(i * 0.7) * (0.4 + (i % 3) * 0.16), (i % 2) * 0.2)))); stars.position.set(1.95, 1.15, 0.95); scene.add(stars);
  return { scene, camera: { fov: 28, at: [0.9, 16.2, 12.3], to: [0.9, 0.3, -0.35], tall: 0.8, drift: 0.25 }, hud: true, draw(t) { pose(f, 'swing', t); hop.root.position.y = Math.abs(Math.sin(t * 3.2)) * 0.28; hop.wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * (0.3 + Math.abs(Math.sin(t * 3.2)) * 0.9); }); guard.body.rotation.z = Math.sin(t * 2) * 0.02; stars.rotation.z = t * 0.6; } };
}

function cast() {
  const scene = new Scene(), roll = dice(9); scene.background = new Color('#FFE6B8'); light(scene, { ...DAY, reach: 6, from: [0.3, 1, 0.8] }); stage(scene, 4, roll, 0.3, 0.7);
  const who = [[makeJackdaw(), -2.55, 0.55], [makeGuard(), -0.55, -0.35], [makeRattler(), 1.45, 0.5]]; who.forEach(([m, x, z]) => { m.root.position.set(x, 0, z); m.root.rotation.y = -1.1; scene.add(m.root); }); const f = makeFox(); f.root.position.set(3, 0, 0.15); f.root.rotation.y = -1.9; scene.add(f.root);
  return { scene, camera: { fov: 26, at: [0, 2.05, 8.9], to: [0, 1, 0], tall: 1.7 }, draw(t) { pose(f, 'stand', t); who.forEach(([m], i) => { m.body.rotation.z = Math.sin(t * 2.2 + i) * 0.025; m.head.rotation.y = Math.sin(t * 0.8 + i * 2) * 0.25; }); who[0][0].root.position.y = Math.max(0, Math.sin(t * 2.6)) * 0.12; } };
}

function souldier() {
  const scene = new Scene(), roll = dice(23); scene.fog = new Fog('#5FA9CC', 14, 46);
  light(scene, { sun: '#D9F0FF', power: 1.9, from: [0.7, 1, 0.75], shade: '#8FC6DA', earth: '#3E6E8C', fill: 1.7, reach: 8 });
  scene.add(new Mesh(new SphereGeometry(60, 32, 20), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { time }, vertexShader: 'varying vec3 d; void main() { d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time; varying vec3 d; float n(vec3 p) { return sin(p.x * 3.1 + sin(p.y * 4.0 + time * 0.05)) * sin(p.y * 3.7 + p.z * 2.0) * sin(p.z * 3.3 + time * 0.04 + p.x); }
      void main() { vec3 q = normalize(d); float h = q.y, m = n(q * 1.6) * 0.5 + n(q * 3.4 + 2.0) * 0.3 + n(q * 7.0) * 0.14; vec3 low = vec3(0.21, 0.58, 0.78), mid = vec3(0.13, 0.36, 0.47), top = vec3(0.09, 0.22, 0.23); vec3 c = mix(low, mid, smoothstep(-0.05, 0.22, h + m * 0.08)); c = mix(c, top, smoothstep(0.18, 0.6, h + m * 0.1)); c += m * 0.07; c += vec3(0.25, 0.4, 0.45) * smoothstep(0.09, 0.0, abs(h)) * 0.5; gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` })));
  const g = new PlaneGeometry(70, 70, 90, 90).rotateX(-Math.PI / 2), p = g.attributes.position, paint = new Float32Array(p.count * 3), c = new Color(), d = new Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, r > 6 ? Math.sin(x * 0.5) * Math.cos(z * 0.43) * 0.45 * smooth(6, 12, r) : 0); c.set('#3F7F86').lerp(d.set('#5FA596'), 0.5 + 0.5 * Math.sin(x * 0.6 + Math.sin(z * 0.5) * 2)); paint.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new Float32BufferAttribute(paint, 3)); g.computeVertexNormals(); const floor = mesh(g); floor.castShadow = false; scene.add(floor);
  const ringed = (n, a, b, s) => Array.from({ length: n }, () => { const q = roll() * 6.283, r = Math.sqrt(a * a + (b * b - a * a) * roll()); return [Math.cos(q) * r, Math.sin(q) * r, s * (0.8 + roll() * 0.6), (roll() - 0.5) * 0.5]; }).filter(([x, z]) => Math.hypot(x, z - 0) > a);
  plant(scene, blade(), swaying(time, 1.3, 0.9), ringed(15000, 0.6, 13, 1.1), ['#4F9C92', '#6DB8A4', '#3F8791', '#7FC7BE'], { roll, shadow: false }); gloves(scene, time, ringed(26, 5.2, 8, 0.85).filter(([x, z]) => z < 1.5), { roll });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.35, s = makeStandingStone(1.9 + (i % 3) * 0.45); s.position.set(Math.cos(a) * 6.6, 0, Math.sin(a) * 6.2 - 1.2); s.rotation.set((i % 2 - 0.5) * 0.1, -a, (i % 3 - 1) * 0.07); if (s.position.z < 2.2) scene.add(s); }
  const s = makeSouldier(); const upright = innerWidth < innerHeight; s.root.position.set(upright ? 0.55 : 1.05, 0, -0.9); s.root.rotation.y = -1.8; scene.add(s.root);
  // His aura burns off one side of him, like a flag in a wind that isn't blowing here
  const aura = (o) => { const m = makeFlame(time, { add: true, ...o });  s.body.add(m); return m; };
  aura({ count: 230, from: (k) => [-0.42 + Math.sin(k * 91) * 0.16, -0.75 + ((k * 7) % 1) * 1.9, 0.34 + Math.sin(k * 57) * 0.6], size: 1.1, rise: 1.25, life: 2.6, sway: 0.24, colours: ['#FFB4EC', '#EE2FB8', '#7A2FC0'], add: false, strength: 0.34 });
  aura({ count: 60, from: (k) => [0.05 + Math.sin(k * 31) * 0.2, -1.55 + ((k * 5) % 1) * 0.8, Math.sin(k * 77) * 0.42], size: 0.8, rise: -0.5, life: 2.4, sway: 0.24, colours: ['#C85CFF', '#5B3FD0', '#1F6CC0'], strength: 0.17 });
  aura({ count: 14, from: (k) => [0.7, -0.02 + Math.sin(k * 20) * 0.05, Math.sin(k * 44) * 0.1], size: 0.42, rise: 0.16, life: 1.4, sway: 0.04, colours: ['#FFFFFF', '#FFC4F2', '#E43CB8'], strength: 0.36 });
  const rose = new PointLight('#FF3CC0', 22, 8); rose.position.set(-0.9, 0.6, 0.6); const front = new PointLight('#D8B8FF', 9, 6); front.position.set(1.5, 0.3, 0); s.body.add(rose, front);
  const f = makeFox(); f.root.position.set(upright ? -0.95 : -1.75, 0, upright ? 1.9 : 1.35); f.root.rotation.y = 0.62; scene.add(f.root);
  return { scene, camera: { fov: 30, at: [-0.9, 1.75, 8.8], to: [-0.1, upright ? 1.7 : 1.95, 0], tall: upright ? 0.78 : 1.5, drift: 0.35 }, exposure: 1.02, draw(t) { pose(f, 'stand', t); haunt(s, t); } };
}

export const SCENES = { hero, game, cast, souldier };
export function makeLook(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.toneMapping = NeutralToneMapping;
  const camera = new PerspectiveCamera(30, 1, 0.5, 200), made = {}, look = new Vector3(); let now;
  return {
    show(name) { now = made[name] ??= SCENES[name](); return now; },
    draw(t, spin) {
      const w = canvas.clientWidth, h = canvas.clientHeight, { fov, at, to, tall = 1, drift = 0 } = now.camera; if (canvas.width !== Math.floor(w * Math.min(devicePixelRatio, 2)) || camera.aspect !== w / h) { renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; }
      // On tall screens, step back so that nothing's cut off at the sides
      const far = Math.max(1, (tall * 1.05) / camera.aspect); camera.fov = fov; camera.position.set(...at).sub(look.set(...to)).multiplyScalar(far).add(look); camera.position.x += Math.sin(t * 0.2) * drift; camera.lookAt(look); camera.updateProjectionMatrix(); renderer.toneMappingExposure = now.exposure ?? 0.9; time.value = t; now.draw(t, now.turns ? spin : undefined); renderer.render(now.scene, camera);
    },
  };
}
