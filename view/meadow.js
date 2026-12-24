// The practice meadow, drawn. Everything's place comes from sim/meadow.js.
import { Color, InstancedMesh, Object3D, PointLight, Scene, SphereGeometry, TorusGeometry, Vector3 } from '../vendor/three.js';
import { BARRELS, BRIDGES, BUSHES, CURVE, FENCES, FIRE, FLOCK, HALF, HOUSE, LEDGE, ROCKS, SIZE, SUNS, TREES, bank, height, lane, ledge, ramp, stream } from '../sim/meadow.js';
import { dice } from './kit.js';
import { FEET, GLASS, HOLE, STUFF, load, made, solid } from './stuff.js';
import { skyLight, sunLight } from './light.js';
import { breezy, daisy, drift, loadLand, makeLand, makeStream, put, smooth, sow, time, tuft } from './world.js';
import { makeStage } from './stage.js';
import { makeFox } from './fox.js';
import { mover } from './move.js';
import { makeFlame } from './effects.js';

export async function makeMeadow(canvas, { small = false } = {}) {
  const [{ play: all }] = await Promise.all([load('play'), loadLand()]), pick = (set) => Object.fromEntries(Object.entries(all).filter(([n]) => n.startsWith(`${set}.`)).map(([n, g]) => [n.slice(set.length + 1), g])), P = pick('props'), stage = makeStage(canvas, { small, taps: 18 }), scene = new Scene(), roll = dice(41);
  scene.background = new Color('#4DAE3E'); scene.environment = skyLight(stage.renderer, { floor: '#7FAE5A' }); scene.environmentIntensity = 0.7; const FROM = [-0.62, 1.0, 0.5], sun = sunLight(scene, { reach: 15, map: small ? 1536 : 2048, power: 2.75, from: FROM, soft: 3.5 });

  // How far everywhere is from the path, worked out once on a grid
  const g = 0.25, gw = SIZE.wide / g, far = new Float32Array(gw * (SIZE.deep / g)); for (let i = 0; i < far.length; i++) far[i] = lane((i % gw) * g - SIZE.wide / 2, Math.floor(i / gw) * g - SIZE.deep / 2);
  const path = (x, z) => { const u = Math.min(gw - 1.01, Math.max(0, (x + SIZE.wide / 2) / g)), v = Math.min(SIZE.deep / g - 1.01, Math.max(0, (z + SIZE.deep / 2) / g)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * gw + i; return (far[k] * (1 - a) + far[k + 1] * a) * (1 - b) + (far[k + gw] * (1 - a) + far[k + gw + 1] * a) * b; };
  const wall = (x, z) => { const d = ledge(x, z); return ramp(x, z) > 0 ? 0 : smooth(-0.22, -0.02, d) * (1 - smooth(0.34, 0.5, d)); };
  const land = makeLand({ wide: SIZE.wide, deep: SIZE.deep, height, fine: 5, stone: (x, z) => Math.max((1 - smooth(0.5, 0.95, path(x, z))) * smooth(1.25, 1.6, stream(x, z)), wall(x, z)), sand: (x, z) => Math.max(1 - smooth(0.75, 1.35, path(x, z)), 1 - smooth(1.2, 1.85, stream(x, z)), 1 - smooth(0.55, 1.05, Math.hypot(Math.max(0, LEDGE.ramp[0] + 0.5 - x, x - LEDGE.ramp[1] - 0.6), z - LEDGE.z))) }); land.mesh.castShadow = false; scene.add(land.mesh);
  scene.add(makeStream(time, { wide: SIZE.wide, deep: 6.4, z: CURVE[0], curve: CURVE, half: HALF, y: -0.24 }));

  // Plants, in squares. Nothing grows where you couldn't walk through it
  const solidAt = [...TREES.map(([x, z, s]) => [x, z, 0.3 * s]), ...BUSHES.map(([x, z, s]) => [x, z, 0.5 * s]), ...ROCKS.map(([x, z, s]) => [x, z, 0.36 * s]), ...BARRELS.map(([x, z]) => [x, z, 0.35]), [...FIRE, 1.1]], free = (x, z) => path(x, z) > 0.95 && stream(x, z) > 1.5 && wall(x, z) < 0.1 && !(ramp(x, z) > 0) && !(Math.abs(x - HOUSE[0]) < 2.1 && Math.abs(z - HOUSE[1]) < 1.7) && solidAt.every(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 > r * r);
  const scatter = (n, s, thick, lean) => { const o = []; let k = 0; while (o.length < n && k++ < n * 14) { const x = (roll() - 0.5) * (SIZE.wide - 4), z = (roll() - 0.5) * (SIZE.deep - 3); if (thick(x, z) > roll() && free(x, z)) o.push([x, z, s * (0.7 + roll() * 0.6), (roll() - 0.5) * lean]); } return o; };
  sow(scene, tuft(3), breezy(time, 0.7, 'lit'), scatter(small ? 42000 : 105000, 0.165, (x, z) => 0.28 + 0.72 * smooth(0.35, 0.65, drift(x * 0.9 + 40, z * 0.9)), 0.5), { ground: height, roll, shadow: false, colour: (x, z) => land.tone(x, z).map((v) => v * (0.92 + roll() * 0.3)) });
  sow(scene, daisy(6, false), breezy(time, 0.5), scatter(small ? 500 : 950, 1.05, (x, z) => 0.05 + smooth(0.55, 0.75, drift(x * 0.6 + 80, z * 0.6)), 0.35), { ground: height, roll, shadow: false, colour: ['#FFFFFF', '#FFFFFF', '#FFD94A', '#FFC93A', '#F7B6DE'] });
  const beds = [[-6.6, -6.9, 9], [13.4, -8.2, 8], [3.6, 3.2, 6, 0.55], [-12.8, 11.4, 10], [7.4, 4.8, 8], [-17.6, -11, 9], [-4.4, 4.6, 7], [18, 4.6, 8], [0.4, -13.8, 8], [-21, 7.4, 9], [20.4, -6.2, 8], [6.4, 12.8, 7]].flatMap(([x, z, n, w = 0.9]) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + roll(), r = w * Math.sqrt((i + 0.4) / n); return [x + Math.cos(a) * r, z + Math.sin(a) * r * 0.8, 0.75 + roll() * 0.35, (roll() - 0.5) * 0.14]; })).filter(([x, z]) => free(x, z)); sow(scene, P.glove, breezy(time, 0.05), beds, { ground: height, roll, colour: ['#FFFFFF', '#FFFFFF', '#E8D0FF', '#FFE4F4'] });

  // Beyond where you can go, a ring of trees and hedges
  const edge = dice(8), rim = []; for (let x = -30; x <= 30; x += 2.7) for (const z of [-20.6, 20.4]) rim.push([x + edge() * 1.3, z + (edge() - 0.5) * 1.8, 1.25 + edge() * 0.35]); for (let z = -17; z <= 17; z += 2.8) for (const x of [-28, 28]) rim.push([x + (edge() - 0.5) * 2, z + edge(), 1.25 + edge() * 0.35]);
  const hedge = []; for (let x = -25.2; x <= 25.2; x += 1.15) if (stream(x, -18) > 2) hedge.push([x, -17.7, 0.95 + edge() * 0.3], [x, 17.7, 0.95 + edge() * 0.3]); for (let z = -17; z <= 17; z += 1.1) if (Math.abs(z - bank(25)) > 1.6) hedge.push([25.3, z, 0.95 + edge() * 0.3]); for (let z = -17; z <= 17; z += 1.1) if (Math.abs(z - bank(-25)) > 1.6) hedge.push([-25.3, z, 0.95 + edge() * 0.3]);
  const base = { ground: height, sink: 0 }, trees = [...TREES, ...rim], a = dice(3), b = dice(3); sow(scene, P.tree, GLASS, trees, { ...base, roll: a, across: 9 }); sow(scene, P.apples, GLASS, trees, { ...base, roll: b, across: 9 }); sow(scene, P.bush, GLASS, BUSHES, { ...base, roll }); sow(scene, P.bushFar, GLASS, hedge, { ...base, roll });
  for (const [i, k] of [[0, 'rockA'], [1, 'rockB']]) sow(scene, P[k], STUFF, ROCKS.filter((r) => r[3] === i).map(([x, z, s]) => [x, z, s]), { ...base, roll }); sow(scene, P.barrel, GLASS, [...BARRELS, [HOUSE[0] - 2.5, HOUSE[1] + 1]].map(([x, z]) => [x, z, 1, 0, x]), { ...base, roll }); sow(scene, P.fence, GLASS, FENCES.map(([x, z]) => [x, z, 1, 0, 0]), { ...base, roll });
  put(scene, solid(P.house, GLASS), ...HOUSE, 0, -0.06); for (const x of BRIDGES) put(scene, solid(P.bridge), x, bank(x), Math.PI / 2, -0.02); put(scene, solid(P.fire), ...FIRE);
  const fire = makeFlame(time, { count: 40, from: (k) => [Math.cos(k * 40) * 0.22, 0.12, Math.sin(k * 40) * 0.22], size: 0.62, rise: 1.2, life: 1, sway: 0.09, colours: ['#FFD84A', '#FF6A08', '#B01E04'], strength: 1, power: 1.5 }); fire.position.set(FIRE[0], 0, FIRE[1]); fire.frustumCulled = false; scene.add(fire); const glow = new PointLight('#FF8A2E', 7, 4.5); glow.position.set(FIRE[0], 0.9, FIRE[1]); scene.add(glow);
  const flock = FLOCK.map(([x, z]) => put(scene, solid(P.sheep), x, z)), f = makeFox(pick('fox'), 0.007), body = mover(f); scene.add(f.root);

  // Suns to run through, and a ring under the next one
  const ball = made(new SphereGeometry(0.24, 20, 14), 'glow', '#D08A0C'), suns = SUNS.map(([x, z]) => { const m = solid(ball, STUFF, false); m.receiveShadow = false; m.position.set(x, 1, z); scene.add(m); return m; });
  const ring = solid(made(new TorusGeometry(0.72, 0.055, 10, 48).rotateX(Math.PI / 2), 'glow', '#D08A0C'), STUFF, false); scene.add(ring);

  // Puffs of dust and bits of grass, thrown up by feet
  const N = 70, puffs = new InstancedMesh(made(new SphereGeometry(0.1, 10, 7), 'plain', '#ffffff'), STUFF, N), bits = Array.from({ length: N }, () => ({ life: 0 })), o = new Object3D(); let turn = 0; for (let i = 0; i < N; i++) puffs.setColorAt(i, new Color('#fff')); puffs.frustumCulled = false; puffs.castShadow = false; scene.add(puffs); const DUST = new Color('#F1DDB2').multiplyScalar(0.8), GREEN = ['#4DAE3E', '#86CB48', '#2F8F3C'].map((c) => new Color(c));
  function puff(x, y, z, n, { green = false, push = 1, size = 1 } = {}) { for (let i = 0; i < n; i++) { const p = bits[turn], a = Math.random() * 6.283, v = (0.5 + Math.random()) * push; Object.assign(p, { x: x + Math.cos(a) * 0.12, y: y + 0.07, z: z + Math.sin(a) * 0.12, vx: Math.cos(a) * v, vy: (green ? 2.2 : 0.7) * (0.6 + Math.random() * 0.7), vz: Math.sin(a) * v, life: 1, fall: green ? 9 : -0.4, fade: green ? 2 : 2.6, size: size * (green ? 0.32 : 0.75 + Math.random() * 0.6), flat: green ? 0.35 : 0.8 }); puffs.setColorAt(turn, green ? GREEN[i % 3] : DUST); turn = (turn + 1) % N; } puffs.instanceColor.needsUpdate = true; }

  const view = { aside: 0, x: 0, z: 0, y: 0, lx: 0, lz: 0, started: false }, camera = { fov: 28, at: [0, 0, 0], to: [0, 0, 0], tall: 0.8 }, now = { scene, camera, film: { soft: 2.2, blur: 0.0095, reach: 0.55, edge: 0.3, rich: 1.0 }, draw() {} }, hero = new Vector3(), trail = FEET.value, right = new Vector3(), above = new Vector3(), back = new Vector3(...FROM).normalize(), eye = new Vector3(); right.crossVectors(new Vector3(0, 1, 0), back).normalize(); above.crossVectors(back, right); let last = 0, shook = 0;
  const calm = (dt, slow) => (slow < 0.001 ? 1 : 1 - Math.exp(-dt / slow));

  return {
    stage, scene, puff, view,
    /** What just happened, for dust and bounce */
    news([what, x, y, z, much], where) { const green = where === 'grass'; if (what === 'step') puff(x, y, z, 1, { size: 0.55, push: 0.4 }); else if (what === 'off') puff(x, y, z, 3, { size: 0.7 }); else if (what === 'turn') { puff(x, y, z, 5, { push: 1.6 }); if (green) puff(x, y, z, 5, { green, push: 1.8 }); } else if (what === 'roll') { puff(x, y, z, 6, { push: 1.3 }); if (green) puff(x, y, z, 8, { green, push: 2 }); } else if (what === 'rolled') puff(x, y, z, 4, { push: 1 }); else if (what === 'land') { body.land(much); puff(x, y, z, 9, { push: 2.1 }); shook = 0.05; } else if (what === 'baa') puff(x, 0.4, z, 5, { push: 1.8, size: 0.9 }); else if (what === 'sun') suns[much].got = 1; },
    jump() { view.started = false; },
    /** s is the game to draw, already smoothed between two slices. t is seconds */
    draw(s, feel, t) {
      const dt = Math.min(0.05, Math.max(0.0001, t - last)); last = t; time.value = t; body.show(s, feel, t, dt);
      // Grass remembers his last few steps
      for (const p of trail) p.w *= Math.exp(-dt / 0.5); if (!view.started || Math.hypot(trail[1].x - s.x, trail[1].z - s.z) > 0.42) { const p = trail.pop(); p.set(s.x, s.y, s.z, 0.8); trail.splice(1, 0, p); } trail[0].set(s.x, s.y, s.z, 1);
      // The camera: looks a little ahead, and catches up smoothly
      const go = Math.min(1, s.pace / feel.run), k = calm(dt, 0.42), c = calm(dt, feel.follow); if (!view.started) { Object.assign(view, { x: s.x, z: s.z, y: s.y, lx: 0, lz: 0, started: true }); }
      view.lx += (s.dx * go * feel.lead - view.lx) * k; view.lz += (s.dz * go * feel.lead * 0.8 - view.lz) * k; view.x += (s.x - view.x) * c; view.z += (s.z - view.z) * c; view.y += (s.y - view.y) * calm(dt, 0.16); shook = Math.max(0, shook - dt * 0.3);
      const x = Math.max(-17.5, Math.min(17.5, view.x + view.lx)) + view.aside * feel.far * 0.2493 / (canvas.clientHeight || 1), z = Math.max(-12.5, Math.min(12.2, view.z + view.lz)), tilt = (feel.tilt * Math.PI) / 180, y = view.y * 0.6 + 0.5 - shook * Math.sin(t * 70) * 1.2; camera.to = [x, y, z]; camera.at = [x, y + Math.sin(tilt) * feel.far, z + Math.cos(tilt) * feel.far]; camera.sharp = [s.x, s.y + 0.8, s.z];
      // Shadows only where we're looking, moved a whole speck at a time so they don't shimmer
      const speck = 30 / sun.shadow.mapSize.x, u = Math.round((x * right.x + z * right.z) / speck) * speck, v = Math.round((x * above.x + (z - 0.8) * above.z) / speck) * speck; sun.target.position.copy(right).multiplyScalar(u).addScaledVector(above, v); sun.position.copy(sun.target.position).addScaledVector(back, 40);
      flock.forEach((m, i) => { const q = s.sheep[i], wander = Math.hypot(q.vx, q.vz); m.position.set(q.x, Math.abs(Math.sin(t * 13 + i)) * Math.min(0.14, wander * 0.06) + Math.sin(Math.min(1, (q.hop / 0.5)) * Math.PI) * 0.7, q.z); m.rotation.set(0, -q.face, q.hop > 0 ? Math.sin(q.hop * 24) * 0.2 : Math.sin(t * 1.3 + i) * 0.015); });
      suns.forEach((m, i) => { const next = i === s.lap.next, gone = s.lap.on && i < s.lap.next; m.got = Math.max(0, (m.got ?? 0) - dt * 4); const size = gone ? m.got * 2 : next ? 1.25 + Math.sin(t * 5) * 0.12 : 0.5; m.scale.setScalar(Math.max(0.001, size)); m.visible = size > 0.01; m.position.y = 1 + height(m.position.x, m.position.z) * 0 + Math.sin(t * 2.2 + i) * 0.1; }); const [rx, rz] = SUNS[s.lap.next]; ring.position.set(rx, 0.12 + (stream(rx, rz) < 2 ? 0.4 : 0), rz); ring.scale.set(1 + Math.sin(t * 5) * 0.08, 1, 1 + Math.sin(t * 5) * 0.08);
      bits.forEach((p, i) => { if (p.life > 0) { p.life -= dt * p.fade; p.vy -= p.fall * dt; const drag = Math.exp(-dt * 3); p.vx *= drag; p.vz *= drag; p.x += p.vx * dt; p.y = Math.max(0.02, p.y + p.vy * dt); p.z += p.vz * dt; } const q = Math.max(0, p.life) ? p.size * Math.min(1, p.life * 2.2) : 0; o.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); o.rotation.set(p.x ?? 0, p.life * 4, 0); o.scale.set(q || 0.0001, (q || 0.0001) * (p.flat ?? 1), q || 0.0001); o.updateMatrix(); puffs.setMatrixAt(i, o.matrix); }); puffs.instanceMatrix.needsUpdate = true;
      now.draw = () => { // The hole in whatever's in the way, once the camera is in place
        const cam = stage.camera, H = canvas.height; hero.set(s.x, s.y + 0.85, s.z); eye.copy(hero).applyMatrix4(cam.matrixWorldInverse); const deep = -eye.z; hero.project(cam); HOLE.value.set((hero.x * 0.5 + 0.5) * canvas.width, (hero.y * 0.5 + 0.5) * H, (1.45 / (deep * Math.tan((cam.fov * Math.PI) / 360) * 2)) * H, deep - 0.4); };
      stage.draw(now, t);
    },
  };
}
