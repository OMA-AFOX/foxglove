// The valley, drawn: ground, water, grass, everything standing on it, the fox, and the light of the time of day.
import { Color, InstancedMesh, Object3D, Scene, SphereGeometry, Vector3 } from '../vendor/three.js';
import { readLand } from '../sim/land.js';
import { dice } from './kit.js';
import { FEET, HOLE, LAMPS, STUFF, load, made, pixels } from './stuff.js';
import { keep, unzip } from './keep.js';
import { skyLight, sunLight } from './light.js';
import { loadLand, time } from './world.js';
import { makeStage } from './stage.js';
import { makeGround } from './ground.js';
import { makeFox } from './fox.js';
import { mover } from './move.js';

export const warm = loadLand;
export const fetchLand = async () => { const [b, tint] = await Promise.all([keep('world/land.gz').then(unzip), pixels('world/tint.webp')]); return readLand(b, tint.data); };
export const pick = (all, set) => Object.fromEntries(Object.entries(all).filter(([n]) => n.startsWith(`${set}.`)).map(([n, g]) => [n.slice(set.length + 1), g]));

/** indoors swaps the ground for somebody else's floor, and the daylight for theirs: { floor(scene), sky, back, bright, sun } */
export async function makeValley(canvas, land, { small = false, indoors } = {}) {
  const [{ play }] = await Promise.all([load('play'), indoors ? null : loadLand()]), stage = makeStage(canvas, { small, taps: 18 }), scene = new Scene(), roll = dice(41);
  scene.background = new Color(indoors?.back ?? '#0E6E9E'); scene.environment = skyLight(stage.renderer, indoors?.sky ?? { floor: '#7FAE5A' }); scene.environmentIntensity = indoors?.bright ?? 0.7; const FROM = indoors?.sun?.from ?? [-0.62, 1.0, 0.5], sun = sunLight(scene, { reach: 15, map: small ? 1536 : 2048, power: 2.75, soft: 3.5, ...indoors?.sun, from: FROM });
  const ground = indoors ? indoors.floor(scene) : makeGround(scene, land, { small, roll }), f = makeFox(pick(play, 'fox'), 0.007), body = mover(f); scene.add(f.root);

  const N = 160, puffs = new InstancedMesh(made(new SphereGeometry(0.1, 10, 7), 'plain', '#ffffff'), STUFF, N), bits = Array.from({ length: N }, () => ({ life: 0 })), o = new Object3D(); let turn = 0; for (let i = 0; i < N; i++) puffs.setColorAt(i, new Color('#fff')); puffs.frustumCulled = false; puffs.castShadow = false; scene.add(puffs);
  const hue = new Color(), DUST = { grass: '#D9C895', sand: '#F1DDB2', stone: '#D8CDB8', wood: '#DDC49A', snow: '#FFFFFF', water: '#CFF3F6' }, dust = Object.fromEntries(Object.entries(DUST).map(([k, c]) => [k, new Color(c).multiplyScalar(0.85)])), GREEN = ['#4DAE3E', '#86CB48', '#2F8F3C'].map((c) => new Color(c));
  function puff(x, y, z, n, { green = false, push = 1, size = 1, on = 'sand', up = 1, colour, fall, slow } = {}) { for (let i = 0; i < n; i++) { const p = bits[turn], a = Math.random() * 6.283, v = (0.5 + Math.random()) * push, drop = on === 'water'; Object.assign(p, { x: x + Math.cos(a) * 0.12, y: y + 0.07, z: z + Math.sin(a) * 0.12, vx: Math.cos(a) * v, vy: (green || drop ? 2.2 : 0.7) * up * (0.6 + Math.random() * 0.7), vz: Math.sin(a) * v, life: 1, fall: green || drop ? 9 : -0.4, fade: green || drop ? 2 : 2.6, low: y, size: size * (green || drop ? 0.36 : 0.75 + Math.random() * 0.6), flat: green ? 0.35 : 0.85 }); if (fall !== undefined) p.fall = fall; if (slow) p.fade = slow; puffs.setColorAt(turn, colour ? hue.set(colour) : green ? GREEN[i % 3] : dust[on] ?? dust.sand); turn = (turn + 1) % N; } puffs.instanceColor.needsUpdate = true; }

  const view = { /* leans the picture towards something else worth seeing, like whoever he's fighting */ lean: null, /* a spot to hold the picture on instead of him, with him still in focus */ frame: null, lag: 0, leanX: 0, leanZ: 0, aside: 0, x: 0, z: 0, y: 0, lx: 0, lz: 0, fy: 0, zoom: 1, want: 1, north: 0, wantNorth: 0, look: null, started: false }, camera = { fov: 28, at: [0, 0, 0], to: [0, 0, 0], tall: 0.8 }, now = { scene, camera, film: { soft: 2.2, blur: 0.0095, reach: 0.55, edge: 0.3, rich: 1.0 }, draw() {} }, hero = new Vector3(), trail = FEET.value, right = new Vector3(), above = new Vector3(), back = new Vector3(), eye = new Vector3(), UP = new Vector3(0, 1, 0); let last, shook = 0; const each = []; let cover = 0;
  const aim = (from) => { back.set(...from).normalize(); right.crossVectors(UP, back).normalize(); above.crossVectors(back, right); }; aim(FROM); const calm = (dt, slow) => (slow < 0.001 ? 1 : 1 - Math.exp(-dt / slow));
  return {
    stage, scene, sun, ground, view, fox: f, puff, now, aim, land,
    /** Something to run every frame: (seconds, how long since last, the fox) */
    also(fn) { each.push(fn); },
    news([what, x, y, z, much], where) { const green = where === 'grass', on = green ? 'grass' : where; if (what === 'step') puff(x, y, z, where === 'water' ? 3 : 1, { size: 0.55, push: 0.5, on }); else if (what === 'off') puff(x, y, z, 3, { size: 0.7, on }); else if (what === 'turn') { puff(x, y, z, 5, { push: 1.6, on }); if (green) puff(x, y, z, 5, { green, push: 1.8 }); } else if (what === 'roll') { puff(x, y, z, 6, { push: 1.3, on }); if (green) puff(x, y, z, 8, { green, push: 2 }); } else if (what === 'rolled') puff(x, y, z, 4, { on }); else if (what === 'land') { body.land(much); puff(x, y, z, 9, { push: 2.1, on }); shook = 0.05; } },
    jump() { view.started = false; },
    shake(k) { shook = Math.max(shook, k); },
    settle() { Object.assign(view, { zoom: view.want, north: view.wantNorth }); if (view.look) Object.assign(view, { x: view.look.x, z: view.look.z, y: view.look.y ?? view.y, lx: 0, lz: 0 }); },
    draw(s, feel, t) {
      const dt = last === undefined ? 0.016 : Math.min(0.05, Math.max(0.0001, t - last)); last = t; time.value = t; if (!view.started) Object.assign(view, { lag: feel.follow, x: s.x, z: s.z, y: s.y, fy: s.y, lx: 0, lz: 0, zoom: view.want, north: view.wantNorth });
      // Small steps up and down are smoothed out
      view.fy = s.up || Math.abs(s.y - view.fy) > 2.5 ? s.y : view.fy + (s.y - view.fy) * calm(dt, 0.045); const y0 = view.fy; body.show({ ...s, y: y0 }, feel, t, dt); if (s.sink) f.root.position.y -= s.sink;
      for (const p of trail) p.w *= Math.exp(-dt / 0.5); if (!view.started || Math.hypot(trail[1].x - s.x, trail[1].z - s.z) > 0.42) { const p = trail.pop(); p.set(s.x, s.y, s.z, 0.8); trail.splice(1, 0, p); } trail[0].set(s.x, s.y, s.z, 1); view.started = true;
      const go = Math.min(1, s.pace / feel.run), k = calm(dt, 0.42), c = calm(dt, feel.follow); { const ahead = view.frame ? 0 : go * feel.lead; view.lx += (s.dx * ahead - view.lx) * k; view.lz += (s.dz * ahead * 0.8 - view.lz) * k; } const at = view.look ?? view.frame ?? s; /* It eases back to him after looking at something else, rather than snapping */ view.lag = view.look || view.frame ? 0.5 : view.lag + (feel.follow - view.lag) * calm(dt, 0.7); const slow = calm(dt, view.lag); view.x += (at.x - view.x) * slow; view.z += (at.z - view.z) * slow; view.y += ((at.y ?? y0) - view.y) * calm(dt, view.look ? 0.5 : 0.22); view.zoom += (view.want - view.zoom) * calm(dt, 0.7); view.north += ((view.look ? 0 : view.wantNorth) - view.north) * calm(dt, 0.7); shook = Math.max(0, shook - dt * 0.3);
      { const c = calm(dt, 0.35); view.leanX += ((view.look ? 0 : view.lean?.[0] ?? 0) - view.leanX) * c; view.leanZ += ((view.look ? 0 : view.lean?.[1] ?? 0) - view.leanZ) * c; } const far = feel.far * view.zoom, x = view.x + view.lx + view.leanX + view.aside * far * 0.2493 / (canvas.clientHeight || 1), z = view.z + view.lz + view.leanZ - view.north, tilt = (feel.tilt * Math.PI) / 180, y = view.y + 0.5 - shook * Math.sin(t * 70) * 1.2; camera.to = [x, y, z]; camera.at = [x, y + Math.sin(tilt) * far, z + Math.cos(tilt) * far]; camera.sharp = view.look ? [view.look.x, (view.look.y ?? 0) + 0.8, view.look.z] : [s.x, y0 + 0.8, s.z]; ground.move(x, z);
      const reach = 15 * Math.max(1, view.zoom), cam = sun.shadow.camera; if (cam.right !== reach) { cam.left = cam.bottom = -reach; cam.right = cam.top = reach; cam.updateProjectionMatrix(); } const speck = (reach * 2) / sun.shadow.mapSize.x, zz = z - 1, u = Math.round((x * right.x + y * right.y + zz * right.z) / speck) * speck, v = Math.round((x * above.x + y * above.y + zz * above.z) / speck) * speck, w = x * back.x + y * back.y + zz * back.z; sun.target.position.copy(right).multiplyScalar(u).addScaledVector(above, v).addScaledVector(back, w); sun.position.copy(sun.target.position).addScaledVector(back, 40);
      for (const fn of each) fn(t, dt, s, view); /* he only looks through things while they're really in front of him */ cover += ((this.hides?.(s.x, y0, s.z) ? 1 : 0) - cover) * calm(dt, 0.09);
      bits.forEach((p, i) => { if (p.life > 0) { p.life -= dt * p.fade; p.vy -= p.fall * dt; const drag = Math.exp(-dt * 3); p.vx *= drag; p.vz *= drag; p.x += p.vx * dt; p.y = Math.max(p.low + 0.02, p.y + p.vy * dt); p.z += p.vz * dt; } const q = Math.max(0, p.life) ? p.size * Math.min(1, p.life * 2.2) : 0; o.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); o.rotation.set(p.x ?? 0, p.life * 4, 0); o.scale.set(q || 0.0001, (q || 0.0001) * (p.flat ?? 1), q || 0.0001); o.updateMatrix(); puffs.setMatrixAt(i, o.matrix); }); puffs.instanceMatrix.needsUpdate = true;
      now.draw = () => { const cam2 = stage.camera, H = canvas.height; ground.look(cam2); LAMPS.at.value.forEach((v, i) => { const l = this.lights?.[i]; if (!l?.far) { v.w = 0; return; } eye.copy(l.at).applyMatrix4(cam2.matrixWorldInverse); v.set(eye.x, eye.y, eye.z, l.far); LAMPS.tone.value[i].set(l.tone.r, l.tone.g, l.tone.b); }); hero.set(s.x, y0 + 0.85, s.z); eye.copy(hero).applyMatrix4(cam2.matrixWorldInverse); const deep = -eye.z; hero.project(cam2); HOLE.value.set((hero.x * 0.5 + 0.5) * canvas.width, (hero.y * 0.5 + 0.5) * H, cover < 0.02 ? 0.001 : (1.45 * cover / (deep * Math.tan((cam2.fov * Math.PI) / 360) * 2)) * H, deep - 1.1); };
      stage.draw(now, t);
    },
  };
}
