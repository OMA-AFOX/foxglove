// The title screen: the fox on the Sundial hill, with the valley and the sea behind him.
import { Fog, Mesh, PlaneGeometry, Scene, ShaderMaterial, Color } from '../vendor/three.js';
import { dice } from './kit.js';
import { STUFF, load, solid } from './stuff.js';
import { skyLight, sunLight } from './light.js';
import { CLOUDS, dome, drift, grow, loadLand, makeLand, plant, put, smooth, time } from './world.js';
import { makeStage } from './stage.js';
import { makeFox, pose } from './fox.js';

const HOURS = {
  morning: { sun: '#FFDFA6', power: 2.9, from: [-0.85, 0.6, 0.62], top: '#4AA6EA', low: '#FFE9C6', side: '#FFF0D6', fog: '#EAF0E4', sea: ['#0E7FB0', '#6FD0DC'] },
  day: { sun: '#FFF1D2', power: 2.8, from: [-0.62, 1.05, 0.7], top: '#2E8FE4', low: '#CFECFA', side: '#E9F5FC', fog: '#CBE6F0', sea: ['#0B74AE', '#4CC9D6'] },
  evening: { sun: '#FFC078', power: 3.1, from: [0.85, 0.55, 0.7], top: '#5B8FD6', low: '#FFD09A', side: '#FFE2C2', fog: '#F3D3B4', sea: ['#2C6FA8', '#F0B98C'] },
};
/** Follows the player's clock, but is never night: the first thing anyone sees should be sunny */
export const timeOfDay = (hour) => (hour >= 5 && hour < 9 ? 'morning' : hour >= 17 && hour < 20 ? 'evening' : 'day');

export async function makeTitle(canvas, { when = timeOfDay(new Date().getHours()), small = false } = {}) {
  const [{ fox: F, props: P }] = await Promise.all([load('fox', 'props'), loadLand()]), H = HOURS[when] ?? HOURS.day, stage = makeStage(canvas, { small }), roll = dice(77), scene = new Scene(), COAST = -26;
  dome(scene, H.top, H.low, CLOUDS); scene.fog = new Fog(H.fog, 26, 120); scene.environment = skyLight(stage.renderer, { side: H.side, top: H.top }); scene.environmentIntensity = 0.66; sunLight(scene, { colour: H.sun, power: H.power, from: H.from, reach: 13, map: small ? 2048 : 4096, soft: 5 });
  const height = (x, z) => { const down = smooth(2, 15, Math.hypot(x * 0.7, Math.min(0, z + 1))) * 4.4, shore = smooth(COAST - 3, COAST + 5, z + 2.5 * Math.sin(x * 0.12)); return -down - (1 - shore) * 3 + 0.5 * (drift(x * 0.16, z * 0.16) - 0.5) * smooth(3, 9, Math.hypot(x, z)); };
  const lane = (x, z) => Math.abs(x - 2.4 - 1.5 * Math.sin(z * 0.16)), land = makeLand({ wide: 90, deep: 60, height, fine: 1.6, stone: (x, z) => 1 - smooth(0.85, 1.05, Math.hypot(x - 4.3, z + 2.6) / 3.0), sand: (x, z) => Math.max(1 - smooth(0.98, 1.22, Math.hypot(x - 4.3, z + 2.6) / 3.0), z < -4 ? 1 - smooth(0.7, 1.3, lane(x, z)) : 0, 1 - smooth(COAST - 1, COAST + 4, z + 2.5 * Math.sin(x * 0.12))) }); scene.add(land.mesh);
  scene.add(new Mesh(new PlaneGeometry(400, 220).rotateX(-Math.PI / 2).translate(0, -5.9, -118), new ShaderMaterial({ uniforms: { time, a: { value: new Color(H.sea[0]) }, b: { value: new Color(H.sea[1]) }, c: { value: new Color(H.fog) } }, vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 a, b, c; uniform float time; varying vec3 p; float h(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); } void main() { float far = smoothstep(-20.0, -170.0, p.z), w = n(p.xz * vec2(0.28, 1.1) + vec2(time * 0.25, time * 0.3)) * 0.6 + n(p.xz * vec2(0.8, 3.0) - vec2(time * 0.4, 0.0)) * 0.4; vec3 k = mix(b, a, smoothstep(-16.0, -60.0, p.z)); k += (w - 0.5) * 0.22 * (1.0 - far); k = mix(k, vec3(1.0), smoothstep(0.76, 0.84, w) * 0.55 * (1.0 - far)); gl_FragColor = vec4(mix(k, c, far * 0.75), 1.0); }' })));
  const on = (x, z) => Math.hypot(x - 4.3, z + 2.6) > 3.25 && (z > -4 || lane(x, z) > 1.15);
  grow(scene, P, land, roll, { tufts: 34000, flowers: 420, area: [26, 22], middle: [0, -4.5], size: 0.19, open: on, beds: [[0.0, -2.6, 13, 1.1, 1.05], [-5.2, -3.6, 11, 1.2], [0.6, -6.4, 10, 1.1], [-8.6, -1.2, 9, 1.1], [7.9, 0.6, 6, 0.6, 0.9]] });
  plant(scene, P.tree, STUFF, [[-7.6, -9, 1.5], [-11.5, -7.5, 1.7], [-4.2, -13, 1.5], [-14, -13, 1.8], [11, -12, 1.6], [14.5, -9, 1.7], [6.4, -15.5, 1.4], [-8.6, -17, 1.6], [16, -17, 1.7], [-18, -19, 1.7]], { ground: height, roll }); plant(scene, P.bush, STUFF, [[-3, -7.4, 1.1], [-9.4, -5, 1.2], [9.4, -6.4, 1.1], [-12.4, -3, 1.2]], { ground: height, roll }); plant(scene, P.rockB, STUFF, [[-2.9, -0.7, 0.8], [0.75, -1.3, 0.6]], { ground: height, roll });
  for (const [x, z, a] of [[-1.5, -18, 0.3], [3.6, -21, -0.2], [9.5, -19.5, -0.4], [-6.6, -21.5, 0.5], [1, -24, 0.1]]) put(scene, solid(P.house), x, z, a, height(x, z) - 0.15);
  put(scene, solid(P.dial), 4.3, -2.6, 0.6, height(4.3, -2.6) - 0.04);
  const f = makeFox(F); put(scene, f.root, 1.75, 0.95, -1.42, height(1.75, 0.95)); f.root.scale.setScalar(1.12);
  const wide = { fov: 28, at: [0.35, 2.0, 9.4], to: [0.35, 1.2, 0], drift: 0.12, focus: 8.4 }, narrow = { fov: 34, at: [1.75, 1.9, 9.6], to: [1.75, 1.75, 0], drift: 0.1, focus: 8.7, tall: 0.42 }, now = { scene, film: { soft: 1.15, blur: 0.013, reach: 0.45 }, draw(t) { pose(f, 'stand', t); } };
  return { draw(t, tilt) { time.value = t; now.camera = innerWidth < innerHeight * 0.9 ? narrow : wide; stage.draw(now, t, undefined, tilt); } };
}
