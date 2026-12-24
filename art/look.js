// The look of Foxglove, in four scenes, made with the same models, light and camera the game will use.
import { Color, Fog, PointLight, Scene, SphereGeometry } from '../vendor/three.js';
import { dice, joint } from '../view/kit.js';
import { STUFF, load, made, solid } from '../view/stuff.js';
import { skyLight, sunLight } from '../view/light.js';
import { CLOUDS, dome, drift, grow, loadLand, makeLand, makeStream, plant, put, smooth, time } from '../view/world.js';
import { makeStage } from '../view/stage.js';
import { makeFox, pose } from '../view/fox.js';
import { haunt, makeGuard, makeJackdaw, makeRattler, makeSouldier } from '../view/foes.js';
import { makeFlame, makeSwipe } from '../view/effects.js';

const small = Math.min(innerWidth, innerHeight) < 600, MAP = small ? 1536 : 2048;
function hero(M, R) {
  const scene = new Scene(), sky = new Scene(), roll = dice(5), P = M.props; dome(sky, '#3E9BEA', '#CDEBFA', CLOUDS); scene.environment = skyLight(R, {}); scene.environmentIntensity = 0.66; sunLight(scene, { reach: 7, map: MAP, power: 2.7, from: [0.55, 0.95, 0.7], soft: 5 });
  const height = (x, z) => -0.02 * z * z * (z < 0 ? 0.35 : 0) + 0.12 * (drift(x * 0.4, z * 0.4) - 0.5) * smooth(1.5, 4, Math.hypot(x, z)), land = makeLand({ wide: 44, deep: 44, height, fine: 2, stone: (x, z) => 1 - smooth(0.6, 0.95, Math.hypot(x, z * 1.1) / 1.25), sand: (x, z) => 1 - smooth(0.9, 1.35, Math.hypot(x, z * 1.1) / 1.15) }); scene.add(land.mesh);
  grow(scene, P, land, roll, { tufts: 24000, flowers: 300, area: [22, 20], middle: [0, -4.5], size: 0.18, open: (x, z) => Math.hypot(x, z * 1.1) > 1.45 && z < 3.4, beds: [[-1.9, -1.4, 9, 0.75, 1.05], [2.3, -2.6, 8, 0.8], [-4.6, -4.5, 12, 1.2], [5.6, -6, 10, 1.2]] });
  plant(scene, P.treeFar, STUFF, [[-6.4, -9.5, 1.5], [-3.4, -13, 1.7], [4.4, -12, 1.6], [8.6, -9.4, 1.5], [-11, -12, 1.8], [12.6, -14, 1.9], [0.4, -17, 1.8]], { ground: height, roll }); plant(scene, P.bush, STUFF, [[-3.6, -5.6, 1.1], [3.6, -5.4, 1.2], [-8, -6.8, 1.3], [8.4, -5.6, 1.1]], { ground: height, roll }); plant(scene, P.rockB, STUFF, [[1.75, -0.95, 0.75], [-2.7, -2.7, 0.9]], { ground: height, roll }); plant(scene, P.rockA, STUFF, [[2.15, -0.5, 0.55], [-1.5, 0.5, 0.42]], { ground: height, roll });
  put(scene, solid(P.houseFar), 6.2, -11.5, -0.5, height(6.2, -11.5) - 0.1);
  const f = makeFox(M.fox), turn = joint(0, 0, 0, f.root); scene.add(turn);
  return { scene, sky, camera: { fov: 24, at: [0, 1.5, 5.9], to: [0, 1.0, 0], tall: 0.95 }, film: { soft: 1.5, blur: 0.02, reach: 0.4 }, turns: true, draw(t, spin) { pose(f, 'stand', t); f.root.rotation.y = -1.32 + (spin ?? Math.sin(t * 0.35) * 0.35); } };
}

function game(M, R) {
  const scene = new Scene(), roll = dice(41), P = M.props; scene.background = new Color('#4DAE3E'); scene.environment = skyLight(R, { floor: '#7FAE5A' }); scene.environmentIntensity = 0.7; sunLight(scene, { reach: 14, map: MAP, power: 2.75, from: [-0.62, 1.0, 0.5], soft: 4 });
  const curve = [-4.35, 0.55, 0.42, 0.6], bank = (x) => curve[0] + curve[1] * Math.sin(x * curve[2] + curve[3]), stream = (x, z) => Math.abs(z - bank(x)), ring = (x, z) => Math.hypot((x - 1.5) / 2.55, (z - 1.15) / 1.75), lane = (x, z) => Math.min(Math.abs(x + 2.75 - 0.4 * Math.sin(z * 0.45)), z > -2 ? Math.abs(z - 1.2 - 0.25 * Math.sin(x * 0.5)) + (x < -2.9 ? 9 : 0) : 9, Math.abs(z + 5.95 + (x - 5) * 0.03) + (x < -2.9 || x > 5.4 ? 9 : 0));
  const height = (x, z) => -0.62 * (1 - smooth(0.95, 1.5, stream(x, z)));
  const land = makeLand({ wide: 46, deep: 40, height, fine: 4, stone: (x, z) => Math.max(1 - smooth(0.5, 0.95, lane(x, z)), 1 - smooth(0.72, 1.0, ring(x, z))) * smooth(1.25, 1.6, stream(x, z)), sand: (x, z) => Math.max(1 - smooth(0.75, 1.35, lane(x, z)), 1 - smooth(0.9, 1.28, ring(x, z)), 1 - smooth(1.2, 1.85, stream(x, z))) }); scene.add(land.mesh);
  const home = [5.6, -8.2], open = (x, z) => lane(x, z) > 0.98 && ring(x, z) > 1.16 && stream(x, z) > 1.5 && !(Math.abs(x - home[0]) < 2.1 && Math.abs(z - home[1]) < 1.6);
  scene.add(makeStream(time, { wide: 46, deep: 4.2, z: -4.35, curve: [curve[0], curve[1], curve[2], curve[3]], half: 1.22, y: -0.24 }));
  grow(scene, P, land, roll, { tufts: 42000, flowers: 330, area: [28, 25], middle: [0.5, -1.5], size: 0.15, open, beds: [[-6.3, -0.8, 11, 1.0], [7.6, -1.5, 10, 0.95], [-0.2, -7.9, 9, 0.9], [-7.6, 4.2, 9, 1], [5.2, 4.9, 8, 0.85]] });
  const T = [[-8.3, -1.9, 1.2], [-10.2, 2.2, 1.35], [10.2, 1.5, 1.3], [10.2, -7, 1.3], [-6.1, -8.6, 1.3], [-9.6, -7.6, 1.4], [1.6, -10.6, 1.3], [11.2, -3, 1.2], [-8.4, 7.4, 1.35], [8.2, 6.6, 1.3], [11.6, 8, 1.4]]; plant(scene, P.tree, STUFF, T, { ground: height, roll: dice(3), sink: 0 }); const same = dice(3); plant(scene, P.apples, STUFF, T, { ground: height, roll: same, sink: 0 });
  plant(scene, P.bush, STUFF, [[-5, -2.3, 1], [3.4, -2.3, 0.85], [8.4, 0.5, 1.05], [-5.6, 2.9, 0.9], [2.4, 5.4, 0.9], [-4.6, 6, 1.1], [2.6, -8.2, 1], [-4.6, -7.2, 0.9]], { ground: height, roll, sink: 0 }); plant(scene, P.rockA, STUFF, [[-1, -2.6, 0.9], [7.1, -2.9, 0.8], [-5.6, -6.2, 1], [0.2, -4.2, 0.75], [6.2, 3.4, 0.6]], { ground: height, roll, sink: 0 }); plant(scene, P.rockB, STUFF, [[4.6, -2.6, 0.95], [3.3, -4, 0.7], [-7.1, -3.6, 0.8]], { ground: height, roll, sink: 0 });
  put(scene, solid(P.house), ...home, 0, -0.06); put(scene, solid(P.bridge), -2.78, -4.45, Math.PI / 2, -0.02); put(scene, solid(P.fire), 5.05, 1.25); for (const [x, z, a] of [[-7.6, 1.6, -0.5], [-9.4, 4.6, -2.4]]) put(scene, solid(P.sheep), x, z, a); plant(scene, P.fence, STUFF, [...[0, 1, 2, 3].map((i) => [7.7 + i, -5.35 - i * 0.05, 1, 0, 0.05]), ...[0, 1, 2, 3].map((i) => [-11.6 + i, 6.1, 1, 0, 0])], { ground: height, roll, sink: 0 }); for (const [x, z] of [[3.05, -6.9], [2.95, -7.6]]) put(scene, solid(P.barrel), x, z, x);
  // The fight: mid-swing with fire on his tail, two Jackdaws, and a Guard behind his bin lid
  const f = makeFox(M.fox); put(scene, f.root, 0.15, 1.35, 0.12); f.root.scale.setScalar(1.05); const swipe = makeSwipe(0.85, 1.85, '#FFFDF2'); swipe.position.set(0.15, 1.0, 1.35); swipe.rotation.set(0.12, 0.05, 0.1); scene.add(swipe);
  const FIRE = { colours: ['#FFD84A', '#FF6A08', '#B01E04'], strength: 1, power: 1.5 }, flame = makeFlame(time, { count: 60, from: (k) => [-0.05 - k * 0.42, 0.02, Math.sin(k * 40) * 0.1], size: 0.62, rise: 0.95, life: 0.8, sway: 0.07, ...FIRE }); f.tail[2].add(flame);
  const fire = makeFlame(time, { count: 50, from: (k) => [Math.cos(k * 40) * 0.22, 0.12, Math.sin(k * 40) * 0.22], size: 0.62, rise: 1.2, life: 1, sway: 0.09, ...FIRE }); fire.position.set(5.05, 0, 1.25); scene.add(fire);
  const glow = new PointLight('#FF8A2E', 5, 4); glow.position.set(-0.3, 0.3, 0); f.tail[2].add(glow); const glow2 = new PointLight('#FF8A2E', 7, 4.5); glow2.position.set(5.05, 0.9, 1.25); scene.add(glow2);
  const hit = makeJackdaw(M.foes), hop = makeJackdaw(M.foes), guard = makeGuard(M.foes); put(scene, hit.root, 2.45, 0.85, Math.PI + 0.35, 0.3); put(scene, hop.root, 2.5, 3.0, Math.PI - 0.8); put(scene, guard.root, 3.75, -0.15, Math.PI + 0.35); hit.body.rotation.set(0.2, 0, -0.5); hit.wings[0].rotation.set(-1.3, 0, 0.3); hit.wings[1].rotation.set(1.3, 0, 0.3);
  const spark = made(new SphereGeometry(0.055, 10, 8), 'glow', '#FFE9A0'), stars = joint(1.95, 1.1, 1.0, ...Array.from({ length: 10 }, (_, i) => { const s = solid(spark, STUFF, false); s.position.set(Math.cos(i * 0.63) * (0.35 + (i % 3) * 0.2), Math.sin(i * 0.63) * (0.35 + (i % 3) * 0.2), (i % 2) * 0.2); s.scale.setScalar(0.7 + (i % 3) * 0.35); return s; })); scene.add(stars);
  return { scene, camera: { fov: 28, at: [0.85, 14.1, 10.9], to: [0.85, 0.3, -0.4], tall: 0.8, drift: 0.25 }, film: { soft: 2.6, blur: 0.0115, reach: 0.55, edge: 0.3, rich: 1.0 }, draw(t) { pose(f, 'swing', t); hop.root.position.y = Math.abs(Math.sin(t * 3.2)) * 0.28; hop.wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * (0.2 + Math.abs(Math.sin(t * 3.2)) * 0.9); }); guard.body.rotation.z = Math.sin(t * 2) * 0.02; stars.rotation.z = t * 0.6; } };
}

function cast(M, R) {
  const scene = new Scene(), roll = dice(9), P = M.props, upright = innerWidth < innerHeight * 0.7, sky = new Scene(); dome(sky, '#F0A95A', '#FFE7B8', CLOUDS); scene.fog = new Fog('#FFE0AC', upright ? 20 : 14, 60); scene.environment = skyLight(R, { top: '#9CC6E8', side: '#FFE9C8', floor: '#A9A45A' }); scene.environmentIntensity = 0.62; sunLight(scene, { colour: '#FFD79A', reach: 8, map: MAP, power: 3.1, from: [0.7, 0.72, 0.62], soft: 5 });
  const height = (x, z) => (z < -1 ? -0.014 * (z + 1) ** 2 : 0) + 0.14 * (drift(x * 0.4, z * 0.4) - 0.5) * smooth(1.5, 4, Math.abs(z)), land = makeLand({ wide: 44, deep: 44, height, fine: 2, grass: ['#4F9A3A', '#7DB548', '#B4CC58'], sand: (x, z) => 1 - smooth(0.7, 1.2, Math.abs(z - 0.25 - 0.2 * Math.sin(x))), stone: (x, z) => 0.8 * (1 - smooth(0.4, 0.8, Math.abs(z - 0.25 - 0.2 * Math.sin(x)))) }); scene.add(land.mesh);
  grow(scene, P, land, roll, { tufts: 24000, flowers: 340, area: [24, 20], middle: [0, -4], size: 0.2, open: (x, z) => Math.abs(z - 0.25 - 0.2 * Math.sin(x)) > 0.95 && z < 4.6, beds: [[-4.6, -2.6, 9, 0.9], [4.9, -3, 9, 0.9], [0.4, -4.4, 9, 1]] });
  plant(scene, P.treeFar, STUFF, [[-7.4, -9.5, 1.5], [-2.4, -12, 1.6], [3.4, -10.6, 1.5], [9, -9.4, 1.5], [-12, -12, 1.8], [13, -13, 1.8]], { ground: height, roll }); plant(scene, P.bush, STUFF, [[-2.4, -4.4, 1], [2.9, -4.6, 1.1], [-7.4, -5.4, 1.2], [7.6, -5, 1.1]], { ground: height, roll }); plant(scene, P.fence, STUFF, Array.from({ length: 12 }, (_, i) => [-6 + i, -5.7, 1.15, 0, 0]).filter(([x]) => x < -1 || x > 1), { ground: height, roll });
  const who = upright ? [[makeJackdaw(M.foes), -0.05, 1.15], [makeGuard(M.foes), -0.8, -0.15], [makeRattler(M.foes), 0.85, 0.1]] : [[makeJackdaw(M.foes), -2.75, 0.55], [makeGuard(M.foes), -0.95, -0.05], [makeRattler(M.foes), 1.05, 0.45]]; who.forEach(([m, x, z], i) => { put(scene, m.root, x, z, [-1.1, -1.25, -1.4][i]); }); const f = makeFox(M.fox); put(scene, f.root, 2.8, 0.1, -1.9);
  return { scene, sky, camera: { fov: 24, at: [0.1, 1.75, 9.3], to: [0.1, 1.14, 0], tall: upright ? 0.8 : 1.72, rise: 0.75 }, film: { soft: 1.6, blur: 0.018, reach: 0.45, exposure: 0.98 }, draw(t) { pose(f, 'stand', t); who.forEach(([m], i) => { m.body.rotation.z = Math.sin(t * 2.2 + i) * 0.02; m.head.rotation.y = Math.sin(t * 0.8 + i * 2) * 0.22; }); who[0][0].root.position.y = Math.max(0, Math.sin(t * 2.6)) * 0.12; } };
}

function souldier(M, R) {
  const scene = new Scene(), roll = dice(23), P = M.props, upright = innerWidth < innerHeight, sky = new Scene(); scene.fog = new Fog('#4C93BC', 9, 40);
  dome(sky, '#16302F', '#3E8FC4', 'float m = fbm(q * 3.2 + vec3(time * 0.02, 0.0, 0.0)), k = fbm(q * 7.0 - vec3(0.0, time * 0.015, 0.0)); float up = q.y + (m - 0.5) * 0.35; c = mix(vec3(0.09, 0.42, 0.74), vec3(0.055, 0.17, 0.24), smoothstep(-0.02, 0.2, up)); c = mix(c, vec3(0.05, 0.13, 0.115), smoothstep(0.16, 0.5, up)); c += (k - 0.45) * vec3(0.05, 0.11, 0.13) + vec3(0.12, 0.3, 0.42) * smoothstep(0.1, -0.03, up) * (0.4 + k); c = max(c, 0.0);');
  scene.environment = skyLight(R, { top: '#4D7F8C', side: '#6FB4DC', floor: '#2F5E86', window: 2.6 }); scene.environmentIntensity = 0.62; sunLight(scene, { colour: '#CFEAFF', reach: 8, map: MAP, power: 2.3, from: [0.75, 0.8, 0.9], soft: 6 });
  const height = (x, z) => { const r = Math.hypot(x, z); return Math.sin(x * 0.5) * Math.cos(z * 0.43) * 0.5 * smooth(6, 12, r); }, land = makeLand({ wide: 60, deep: 60, height, fine: 1.5, grass: ['#164A5C', '#22707C', '#3E9A9A'], rock: ['#5C6F86', '#9DB4C4'], earth: ['#28566A', '#4C8794'], stone: (x, z) => 1 - smooth(0.75, 1.0, Math.hypot(x - 0.2, z) / 3.3), sand: (x, z) => 1 - smooth(0.95, 1.2, Math.hypot(x - 0.2, z) / 3.3) }); scene.add(land.mesh);
  grow(scene, P, land, roll, { tufts: 24000, flowers: 0, area: [26, 20], middle: [0, -3], size: 0.21, open: (x, z) => Math.hypot(x - 0.2, z) > 3.75, beds: [[-4.3, -1.6, 8, 0.7, 0.9], [4.6, -1.2, 9, 0.8, 0.9], [-2.2, -4.8, 7, 0.7], [3, -5, 7, 0.8], [-5.6, 1.8, 6, 0.6]] });
  const stones = []; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.35, x = Math.cos(a) * 6.4, z = Math.sin(a) * 6.2 - 1.2; if (z < 1.6) stones.push([x, z, 1 + (i % 3) * 0.18, (i % 2 - 0.5) * 0.09, Math.PI / 2 - Math.atan2(-x, -z) + Math.PI]); } plant(scene, P.menhir, STUFF, stones, { ground: (x, z) => height(x, z) + 0.95, roll });
  const s = makeSouldier(M.souldier); s.root.position.set(upright ? 0.5 : 1.05, 0, -0.7); s.root.rotation.y = -1.72; scene.add(s.root);
  // His aura streams off one side of him, like a flag in a wind that isn't blowing here
  const aura = (o) => { const m = makeFlame(time, o); m.renderOrder = 2; s.body.add(m); return m; }, F = (k, n) => (k * n) % 1;
  const SOUL = { colours: ['#FFD6F6', '#F52DB8', '#5A17A8'], soft: 0.95 };
  aura({ count: 260, from: (k) => [-0.45 + Math.sin(k * 91) * 0.15, -0.75 + F(k, 7.13) * 1.95, 0.4 + Math.sin(k * 57) * 0.55], size: 0.85, rise: 1.7, life: 3, sway: 0.36, strength: 0.42, power: 1.35, tall: 2.1, ...SOUL });
  aura({ count: 110, from: (k) => [-0.42 + Math.sin(k * 71) * 0.1, 0.0 + F(k, 5.31) * 1.3, -0.45 + Math.sin(k * 37) * 0.32], size: 0.6, rise: 1.0, life: 2.4, sway: 0.2, strength: 0.36, power: 1.3, tall: 2, ...SOUL });
  aura({ count: 110, from: (k) => [-0.25 + Math.sin(k * 31) * 0.25, -1.8 + F(k, 5.7) * 1.4, Math.sin(k * 77) * 0.32], size: 0.75, rise: 0.7, life: 2.8, sway: 0.24, strength: 0.34, power: 1.2, tall: 1.9, ...SOUL, colours: ['#FFC9F6', '#B64FE8', '#2F5FE0'] });
  // A faint light behind his hands, so that they stand out dark against it
  aura({ count: 34, from: (k) => [0.36, -0.02 + Math.sin(k * 20) * 0.07, Math.sin(k * 44) * 0.17], size: 0.42, rise: 0.3, life: 1.8, sway: 0.05, strength: 0.26, power: 1.2, tall: 1.5, ...SOUL });
  const mist = makeFlame(time, { count: 70, from: (k) => [Math.cos(k * 50) * (0.4 + F(k, 9.1) * 3.4), 0.05 + F(k, 3.3) * 0.25, Math.sin(k * 50) * (0.4 + F(k, 9.1) * 3)], size: 1.9, rise: 0.35, life: 6, sway: 0.5, colours: ['#7FD0FF', '#4AA6E8', '#2F7FC8'], strength: 0.24, power: 0.9, soft: 1, tall: 0.7 }); mist.position.set(s.root.position.x, 0, -0.7); scene.add(mist);
  const rose = new PointLight('#FF3CC0', 34, 8); rose.position.set(-0.7, 0.7, 1.3); const front = new PointLight('#E4C8FF', 1.1, 2.6); front.position.set(1.0, 0.12, 0.1); const cold = new PointLight('#5AB4FF', 16, 7); cold.position.set(0.8, -1.7, -0.8); s.body.add(rose, front, cold);
  const f = makeFox(M.fox); put(scene, f.root, upright ? -0.95 : -1.75, upright ? 1.9 : 1.45, 0.62);
  return { scene, sky, camera: { fov: 30, at: [-0.9, 1.5, 8.6], to: [-0.1, upright ? 1.75 : 2.02, 0], tall: upright ? 0.78 : 1.5, drift: 0.35 }, film: { soft: 0.9, blur: 0.012, reach: 0.5, bloom: 0.25, exposure: 1.18, contrast: 0.35, edge: 0.4 }, draw(t) { pose(f, 'stand', t); haunt(s, t); } };
}

export const SCENES = { hero, game, cast, souldier };
const NEEDS = { hero: ['fox', 'props'], game: ['fox', 'foes', 'props'], cast: ['fox', 'foes', 'props'], souldier: ['fox', 'souldier', 'props'] };
export function makeLook(canvas) {
  const stage = makeStage(canvas, { small }), made = {}, fetching = {}, models = {}; let now;
  const bring = (n) => (fetching[n] ??= load(n).then((got) => { Object.assign(models, got); }));
  return {
    async show(name) { await Promise.all([...NEEDS[name].map(bring), loadLand()]); now = made[name] ??= SCENES[name](models, stage.renderer); return now; },
    /** Fetches what the other scenes need, so they open quickly */
    async ahead() { for (const n of ['foes', 'souldier']) await bring(n); },
    draw(t, spin) { if (now) { time.value = t; stage.draw(now, t, spin); } },
  };
}
