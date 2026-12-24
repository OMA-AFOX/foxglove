// The title screen: the fox on the Sundial hill, with the valley and the sea behind her.
import { NeutralToneMapping, BackSide, BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, Float32BufferAttribute, Fog, HemisphereLight, InstancedBufferAttribute, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer } from '../vendor/three.js';
import { dice, join, joint, mesh, tint, tower } from './kit.js';
import { idle, makeFox } from './fox.js';

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const COAST = -46; // the sea starts beyond this
/** How high the ground is. The hill is in the middle, and the land falls away to the sea */
export function ground(x, z) {
  const r = Math.hypot(x * 0.8, z), hill = 5.2 * (1 - smooth(3, 17, r)), roll = 0.9 * Math.sin(x * 0.11 + 1) * Math.cos(z * 0.13) + 0.5 * Math.sin(x * 0.23 + z * 0.17);
  const shore = smooth(COAST + 3 + 5 * Math.sin(x * 0.07), COAST + 17, z), far = 9 * smooth(38, 80, Math.abs(x - 6)) * smooth(-60, -10, z);
  return hill + roll * smooth(3, 14, r) * shore + far * shore - 2.6 * (1 - shore);
}

/** Colours for each time of day: sun height and direction, light, sky and shade */
const DAY = {
  morning: { sun: '#FFE0A8', power: 3.3, up: 0.5, side: -0.85, top: '#4FB0EA', low: '#FFE9C4', shade: '#B9D3E8', earth: '#8FA45A', fill: 1.55 },
  day: { sun: '#FFF6E0', power: 3.6, up: 1.25, side: -0.65, top: '#2E9BE6', low: '#D6F1FA', shade: '#BFE0F5', earth: '#8DB059', fill: 1.4 },
  evening: { sun: '#FFBC78', power: 4, up: 0.5, side: 0.95, top: '#5A93D6', low: '#FFD3A0', shade: '#C8BFE0', earth: '#A9A860', fill: 1.75 },
  night: { sun: '#A9C4FF', power: 1.7, up: 1, side: -0.7, top: '#24458C', low: '#7FA5DE', shade: '#6C92D8', earth: '#3E6A72', fill: 1.35 },
};
/** Follows the player's clock, but never opens on night: the first thing anyone sees should be sunny */
export const timeOfDay = (hour) => (hour >= 5 && hour < 9 ? 'morning' : hour >= 17 && hour < 20 ? 'evening' : 'day');

/** Makes a material sway in the wind. Higher points move further */
function swaying(material, time, reach) {
  material.onBeforeCompile = (s) => {
    s.uniforms.time = time; s.vertexShader = `uniform float time;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 root = instanceMatrix[3].xyz; float gust = sin(root.x * 0.35 + root.z * 0.22 - time * 1.9) * 0.6 + sin(root.x * 1.3 + root.z * 0.9 - time * 3.4) * 0.3;
        transformed.x += (gust + 0.35) * ${reach.toFixed(2)} * position.y * position.y;
      #endif`);
  };
  material.customProgramCacheKey = () => `sway ${reach}`;
  return material;
}

export function makeTitle(canvas, { when = timeOfDay(new Date().getHours()), small = false } = {}) {
  const light = DAY[when] ?? DAY.day, night = when === 'night', roll = dice(77), time = { value: 0 };
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = night ? 0.98 : 0.9;
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 0.5, 400); scene.fog = new Fog(light.low, 55, 210);

  const aim = new Vector3(light.side, light.up, 0.62).normalize(), sun = new DirectionalLight(light.sun, light.power);
  sun.position.copy(aim).multiplyScalar(60).add(new Vector3(0, 5, 0)); sun.target.position.set(0, 4, 0); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 14, bottom: -14, near: 10, far: 120 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.07; sun.shadow.radius = 4;
  scene.add(sun, sun.target, new HemisphereLight(light.shade, light.earth, light.fill));

  scene.add(new Mesh(new SphereGeometry(300, 24, 16), new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new Color(light.top) }, low: { value: new Color(light.low) }, sun: { value: new Color(light.sun) }, aim: { value: new Vector3(light.side * 0.55, 0.16, -1).normalize() } },
    vertexShader: 'varying vec3 dir; void main() { dir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, low, sun, aim; varying vec3 dir; void main() { float h = clamp(dir.y * 3.2 + 0.05, 0.0, 1.0); vec3 c = mix(low, top, pow(h, 0.75)); c += sun * pow(max(0.0, dot(normalize(dir), aim)), 24.0) * 0.28; gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
  })));

  // Ground, painted by height and by patches of flowers
  const land = new PlaneGeometry(200, 150, small ? 110 : 180, small ? 84 : 140).rotateX(-Math.PI / 2).translate(0, 0, -22), p = land.attributes.position, paint = new Float32Array(p.count * 3), c = new Color(), d = new Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = ground(x, z); p.setY(i, y); c.set('#6DB33F').lerp(d.set('#A5D857'), 0.5 + 0.5 * Math.sin(x * 0.21 + Math.sin(z * 0.17) * 2)); c.lerp(d.set('#F4DFA8'), 1 - smooth(-1.7, -0.4, y));
    paint.set([c.r, c.g, c.b], i * 3);
  }
  land.setAttribute('color', new Float32BufferAttribute(paint, 3)); land.computeVertexNormals(); const floor = mesh(land); floor.castShadow = false; scene.add(floor);

  // The sea, with light dancing on it
  const sea = new Mesh(new PlaneGeometry(700, 320).rotateX(-Math.PI / 2).translate(0, -1.75, -170), new ShaderMaterial({
    uniforms: { time, near: { value: new Color(night ? '#2F7FA8' : '#2FC4C9') }, far: { value: new Color(night ? '#24589A' : '#1597B8') }, haze: { value: new Color(light.low) }, sun: { value: new Color(light.sun) } },
    vertexShader: 'varying vec3 at; void main() { at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time; uniform vec3 near, far, haze, sun; varying vec3 at;
      float wave(vec2 p) { return sin(p.x * 0.9 + time * 0.9 + sin(p.y * 0.6)) * sin(p.y * 1.7 - time * 0.7 + sin(p.x * 0.4)); }
      void main() { float away = clamp((-at.z - 30.0) / 230.0, 0.0, 1.0); vec3 c = mix(near, far, smoothstep(0.0, 0.35, away)); float w = wave(at.xz) * 0.5 + wave(at.xz * 2.3 + 7.0) * 0.5;
        c += sun * smoothstep(0.42, 0.75, w) * 0.4 * (1.0 - away); c += 0.05 * w; c = mix(c, haze, away * away * 0.75); gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })); scene.add(sea);

  // Things that stand in rows of thousands: grass, foxgloves, buttercups
  const put = new Object3D();
  const scatter = (geometry, material, count, place, colours, shadow) => {
    const m = new InstancedMesh(geometry, material, count), tone = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { let spot; do spot = place(); while (!spot); const [x, z, size, lean = 0] = spot; put.position.set(x, ground(x, z) - 0.02, z); put.rotation.set(lean, roll() * 6.28, lean * 0.6); put.scale.set(size, size * (0.8 + roll() * 0.45), size); put.updateMatrix(); m.setMatrixAt(i, put.matrix); c.set(colours[Math.floor(roll() * colours.length)]); tone.set([c.r, c.g, c.b], i * 3); }
    m.instanceColor = new InstancedBufferAttribute(tone, 3); m.receiveShadow = true; m.castShadow = !!shadow; m.frustumCulled = false; scene.add(m); return m;
  };
  const near = (reach, from = 0) => () => { const a = roll() * 6.28, r = from + (reach - from) * Math.sqrt(roll()), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.9 + 1; return Math.hypot(x - 0.85, z - 1.6) > 0.75 && Math.hypot(x - 3.7, z + 1.7) > 1.85 && ground(x, z) > -0.3 && [x, z]; };
  const blade = new BufferGeometry(); blade.setAttribute('position', new Float32BufferAttribute([-0.035, 0, 0, 0.035, 0, 0, -0.026, 0.13, 0.015, 0.026, 0.13, 0.015, 0.006, 0.27, 0.05], 3)); blade.setAttribute('normal', new Float32BufferAttribute(Array(5).fill([0, 1, 0.15]).flat(), 3));
  { const s = [0.8, 0.8, 0.96, 0.96, 1.16]; blade.setAttribute('color', new Float32BufferAttribute(s.flatMap((v) => [v, v, v]), 3)); } blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 2, 1, 0, 2, 3, 1, 4, 3, 2]); // both sides, lit the same
  const spot = near(24), close = near(11);
  scatter(blade, swaying(new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), time, 1.3), small ? 26000 : 62000, () => { const s = roll() < 0.55 ? close() : spot(); return s && [...s, 0.75 + roll() * 0.6, (roll() - 0.5) * 0.5]; }, ['#8FCB4F', '#6DB33F', '#7CC043', '#A8DA5E', '#5FA83C']);

  const bell = (y, a, r) => { const g = tint(new CylinderGeometry(0.032 * r, 0.068 * r, 0.15 * r, 9, 1), '#ffffff').rotateX(0.95).translate(0, 0, 0.075 * r).rotateY(a).translate(0, y, 0); return g; };
  const stem = new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), bells = [];
  for (let i = 0; i < 17; i++) bells.push(bell(0.5 + i * 0.052, i * 2.4, 1.15 - i * 0.045)); 
  // Clumps go where they frame the fox and keep clear of the words: [x, z, how many, how spread out]
  const beds = [[-1.35, -0.9, 9, 0.85], [0.2, -2.6, 7, 0.9], [2.2, -3.6, 6, 0.8], [5.6, -0.1, 9, 0.8], [4.3, 3.7, 6, 0.6], [6.4, 2.6, 8, 0.9], [-9.5, -4.5, 10, 1.4], [8.5, -4, 9, 1.5], [-6.5, -9, 8, 1.6], [-3.2, 8.4, 3, 0.4]];
  const spots = beds.flatMap(([x, z, many, wide]) => Array.from({ length: many }, () => [x + (roll() - 0.5) * 2 * wide, z + (roll() - 0.5) * 2 * wide, 0.8 + roll() * 0.5, (roll() - 0.5) * 0.12])); let n = 0;
  const each = () => spots[n++ % spots.length];
  scatter(join(...bells), swaying(stem.clone(), time, 0.045), spots.length, each, ['#C65BC9', '#D877D3', '#B14CC4', '#F2A7E0', '#9A4FCB'], true); n = 0;
  // The stalks have to stand where the flowers do, so they copy them
  const flowers = scene.children.at(-1), stalks = new InstancedMesh(join(tint(new CylinderGeometry(0.014, 0.024, 1.4, 6), '#5E9E3C').translate(0, 0.7, 0), ...[0, 2.1, 4.2].map((a) => tint(new SphereGeometry(0.17, 10, 6), '#5E9E3C').scale(1, 0.13, 0.42).translate(0.15, 0.09, 0).rotateY(a))), swaying(stem.clone(), time, 0.045), spots.length);
  stalks.instanceMatrix.copy(flowers.instanceMatrix); stalks.castShadow = stalks.receiveShadow = true; stalks.frustumCulled = false; scene.add(stalks);
  const petal = join(...[0, 1, 2, 3, 4].map((i) => tint(new SphereGeometry(0.052, 8, 6), '#ffffff').scale(1, 0.35, 0.72).translate(0.05, 0.3, 0).rotateY(i * 1.257)), tint(new CylinderGeometry(0.008, 0.01, 0.3, 4), '#5E9E3C').translate(0, 0.15, 0));
  scatter(petal, swaying(stem.clone(), time, 0.6), small ? 500 : 1100, () => { const s = roll() < 0.4 ? close() : spot(); return s && [...s, 0.9 + roll() * 0.7]; }, ['#FFD23F', '#FFD23F', '#FFE27A', '#FFFFFF', '#FFF4D6']);

  // The Great Sundial, on its steps
  const STONE = '#F4E8CF', EDGE = '#DCCBA3', BRASS = '#E0A534', disc = (r, h, y, colour) => tint(new CylinderGeometry(r, r + 0.06, h, 48), colour).translate(0, y, 0);
  const dial = joint(3.7, ground(3.7, -1.7) - 0.12, -1.7); dial.add(mesh(join(
    disc(1.75, 0.24, 0.12, EDGE), disc(1.4, 0.22, 0.35, STONE), tower([[0.42, 0, 0, 0.5, 0.5, STONE], [0.62, 0, 0, 0.32, 0.32, STONE], [1.05, 0, 0, 0.27, 0.27, STONE], [1.22, 0, 0, 0.55, 0.55, EDGE]], 28), disc(0.95, 0.13, 1.28, STONE), disc(0.84, 0.03, 1.36, EDGE), disc(0.7, 0.03, 1.375, STONE),
    ...Array.from({ length: 12 }, (_, i) => tint(new BoxGeometry(i % 3 ? 0.1 : 0.19, 0.03, 0.045), i % 3 ? '#A98F62' : BRASS).translate(i % 3 ? 0.755 : 0.72, 1.392, 0).rotateY((i / 12) * 6.283)),
    tint(new ConeGeometry(0.44, 0.72, 3), BRASS).scale(1, 1, 0.1).translate(0, 1.72, 0).rotateY(0.5),
  ))); scene.add(dial);

  // Far off: windmills, a village, trees, sails and clouds
  const WHITE = '#FFF6E3', mills = [];
  for (const [x, z, size, turn] of [[13, -15, 1.3, -0.5], [20.5, -24, 1.15, -0.3], [-21, -26, 1.2, 0.5]]) {
    const m = joint(x, ground(x, z) - 0.2, z, mesh(join(tower([[0, 0, 0, 0.95, 0.95, WHITE], [1.6, 0, 0, 0.78, 0.78, WHITE], [3.1, 0, 0, 0.58, 0.58, WHITE]], 22), tint(new ConeGeometry(0.76, 0.85, 22), '#E0573A').translate(0, 3.5, 0), tint(new BoxGeometry(0.44, 0.75, 0.12), '#7A4A2E').translate(0, 0.42, 0.9), tint(new BoxGeometry(0.28, 0.34, 0.1), '#5E86A8').translate(0, 1.95, 0.72)))), sails = joint(0, 3.05, 0.78);
    sails.add(mesh(join(tint(new SphereGeometry(0.13, 12, 8), '#7A4A2E'), ...[0, 1, 2, 3].flatMap((i) => [tint(new BoxGeometry(0.07, 2.1, 0.05), '#7A4A2E').translate(0, 1.05, 0).rotateZ(i * 1.5708), tint(new BoxGeometry(0.46, 1.45, 0.03), ['#FFFFFF', '#FFD98A'][i % 2]).translate(0.25, 1.28, 0).rotateZ(i * 1.5708)])))); m.add(sails); m.scale.setScalar(size); m.rotation.y = turn; mills.push(sails); scene.add(m);
  }
  const homes = [], roofs = ['#E0573A', '#F08A3C', '#D9483B', '#3FA79C', '#E8A13A'];
  for (let i = 0; i < 17; i++) { const x = 1 + (roll() - 0.5) * 19, z = -29 - roll() * 9, w = 1.2 + roll() * 0.6, h = 1 + roll() * 0.7, y = ground(x, z) - 0.15, a = (roll() - 0.5) * 0.9; homes.push(tint(new BoxGeometry(w, h, w * 0.85), ['#FFF6E3', '#FBE7C2', '#F6D9C0'][i % 3]).translate(0, h / 2, 0).rotateY(a).translate(x, y, z), tint(new CylinderGeometry(0.01, w * 0.86, 0.85, 4, 1), roofs[i % 5]).rotateY(0.785).scale(1, 1, 0.88).translate(0, h + 0.42, 0).rotateY(a).translate(x, y, z), tint(new BoxGeometry(0.2, 0.26, 0.04), night ? '#FFD66B' : '#5E86A8').translate(w * 0.2, h * 0.55, w * 0.43).rotateY(a).translate(x, y, z)); }
  scene.add(mesh(join(...homes)));
  const leaf = (r, colour, x, y, z) => { const g = tint(new SphereGeometry(r, 18, 13), colour), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const k = 1 + 0.09 * Math.sin(q.getX(i) * 6 / r) * Math.sin(q.getY(i) * 5 / r + 1) * Math.sin(q.getZ(i) * 6 / r); q.setXYZ(i, q.getX(i) * k, q.getY(i) * k * 0.92, q.getZ(i) * k); } return g.translate(x, y, z); };
  const tree = (greens) => join(tower([[0, 0, 0, 0.2, 0.2, '#8A5A3A'], [0.5, 0, 0, 0.13, 0.13, '#8A5A3A'], [1.1, 0, 0, 0.11, 0.11, '#8A5A3A']], 10), leaf(0.78, greens[0], 0, 1.75, 0), leaf(0.55, greens[1], 0.5, 1.45, 0.2), leaf(0.52, greens[0], -0.48, 1.5, 0.15), leaf(0.45, greens[1], 0.05, 2.3, 0.05));
  const wood = (z0) => () => { const x = (roll() - 0.5) * 88, z = z0 + (roll() - 0.5) * 34; return Math.abs(x) > 6 + Math.max(0, z + 26) * 0.62 && ground(x, z) > -0.2 && !(Math.abs(x - 13) < 3 && Math.abs(z + 15) < 5) && !(Math.abs(x - 1) < 10 && z < -26) && [x, z, 1.1 + roll() * 0.8]; };
  scatter(tree(['#5FAE3F', '#76C24A']), PAINTED(), small ? 60 : 110, wood(-24), ['#FFFFFF', '#F2FFDC', '#FFF3C9']); scatter(tree(['#F2A93B', '#F6C04D']), PAINTED(), small ? 16 : 28, wood(-22), ['#FFFFFF', '#FFE9C9']);
  const boats = [[-14, -66], [9, -78], [26, -62]].map(([x, z], i) => { const b = joint(x, -1.7, z, mesh(join(tower([[0, 0, 0, 0.5, 1.2, '#7A4A2E'], [0.55, 0, 0, 0.75, 1.55, '#7A4A2E']], 14).rotateY(1.57), tint(new CylinderGeometry(0.05, 0.05, 3.6, 6), '#7A4A2E').translate(0, 2.2, 0), tint(new ConeGeometry(1.25, 3, 3), i % 2 ? '#FFFFFF' : '#FFD98A').scale(0.85, 1, 0.08).translate(0.35, 2.4, 0)), undefined, false)); scene.add(b); return b; });
  const cloudy = new MeshStandardMaterial({ color: night ? '#9DB8EA' : '#ffffff', roughness: 1, emissive: light.low, emissiveIntensity: night ? 0.12 : 0.85, fog: false });
  const clouds = [[-52, 22, -150, 1.5], [18, 30, -175, 1.9], [66, 19, -160, 1.4], [-95, 27, -180, 1.8], [105, 30, -185, 1.7]].map(([x, y, z, s]) => { const m = new Mesh(join(...[[0, 0, 0, 5], [5, -0.6, 1, 3.9], [-5.2, -0.8, 0.6, 3.7], [9.2, -1.6, 0, 2.4], [-9.3, -1.8, 0, 2.3], [2, 2.6, -0.5, 3.6]].map(([a, b, e, r]) => new SphereGeometry(r, 18, 12).scale(1, 0.74, 0.8).translate(a, b, e))), cloudy); m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); return m; });

  const fox = makeFox(); fox.root.position.set(0.85, ground(0.85, 1.6) + 0.04, 1.6); fox.root.rotation.y = -0.98; fox.root.scale.setScalar(1.12); scene.add(fox.root);

  // Drifting seeds by day, fireflies by night
  const motes = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshStandardMaterial({ color: '#ffffff', emissive: night ? '#FFE27A' : '#ffffff', emissiveIntensity: night ? 2.2 : 0.35 }), 46), drift = Array.from({ length: 46 }, () => [(roll() - 0.5) * 20, roll() * 3.4 + 0.3, (roll() - 0.5) * 11 + 1, roll() * 6.28, 0.016 + roll() * 0.022]); motes.frustumCulled = false; scene.add(motes);

  const look = new Vector3(), size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, tall = w / h < 0.9; renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = tall ? 40 : 30;
    const base = ground(0, 0); camera.userData = tall ? { at: [0.3, base + 4.4, 13], to: [0.05, base + 2.3, 0] } : { at: [-1.4, base + 3.35, 11.8], to: [-1.75, base + 1.5, 0] }; camera.updateProjectionMatrix();
  };
  size(); addEventListener('resize', size);
  return {
    when, renderer,
    draw(t, tilt = { x: 0, y: 0 }) {
      time.value = t; idle(fox, t); mills.forEach((m, i) => { m.rotation.z = -t * (0.42 + i * 0.07); }); boats.forEach((b, i) => { b.position.y = -1.7 + Math.sin(t * 0.9 + i * 2) * 0.12; b.rotation.z = Math.sin(t * 0.7 + i) * 0.05; b.position.x += 0.002; }); clouds.forEach((m, i) => { m.position.x += 0.004 + i * 0.001; });
      drift.forEach(([x, y, z, a, r], i) => { put.position.set(((x + t * 0.35 + 10) % 20) - 10, ground(0, 0) + y + Math.sin(t * 0.8 + a) * 0.35, z + Math.cos(t * 0.5 + a) * 0.4); put.rotation.set(0, 0, 0); put.scale.setScalar(r * (night ? 0.7 + 0.5 * Math.sin(t * 3 + a) : 1)); put.updateMatrix(); motes.setMatrixAt(i, put.matrix); }); motes.instanceMatrix.needsUpdate = true;
      const { at, to } = camera.userData; camera.position.set(at[0] + Math.sin(t * 0.13) * 0.25 + tilt.x * 0.5, at[1] + Math.sin(t * 0.17) * 0.08 - tilt.y * 0.22, at[2]); camera.lookAt(look.set(...to)); renderer.render(scene, camera);
    },
  };
  function PAINTED() { return new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); }
}
