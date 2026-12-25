// Draws everything in world/things.js, many at a time, and only what's near. Also turns the windmills and lights the fires.
import { Color, InstancedMesh, Object3D, PointLight } from '../vendor/three.js';
import { KINDS } from '../world/things.js';
import { POOLS, RIVERS, area } from '../world/plan.js';
import { makeFlame } from './effects.js';
import { GLASS, STUFF, solid } from './stuff.js';
import { breezy, time } from './world.js';

const ACROSS = 14, SWAY = { bulb: 0.05, glove: 0.05, lavender: 0.09, reeds: 0.05, heather: 0.02 }, LOW = new Set(['jetty', 'rope', 'draw', 'stoneBridge', 'bridge', 'rockA', 'shells', 'glass', 'lily', 'cabbage']);
export function drawThings(scene, all, packs, { small = false } = {}) {
  let bridge; const groups = new Map(), tall = new Map(), o = new Object3D(), white = new Color(1, 1, 1);
  for (const t of all) { const k = `${t.k}|${Math.floor(t.x / ACROSS)}|${Math.floor(t.z / ACROSS)}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(t); }
  for (const list of groups.values()) {
    const { k } = list[0], pack = KINDS[k][0], g = packs[pack][k]; if (!g) throw Error(`no model for ${k}`); const m = new InstancedMesh(g, SWAY[k] ? breezy(time, SWAY[k]) : LOW.has(k) ? STUFF : GLASS, list.length);
    list.forEach((t, i) => { const s = t.size ?? 1; o.position.set(t.x, t.y, t.z); o.rotation.set(0, t.turn, 0); o.scale.set(s * (t.long ?? 1), s, s * (t.wide ?? 1)); if (k === 'jetty') o.scale.set(1.02, 1, t.wide); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (SWAY[k]) m.setColorAt(i, white); });
    if (m.material === GLASS) { if (!g.boundingBox) g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox; if (b.y > 1.3) for (const t of list) { const s = t.size ?? 1, r = Math.hypot(Math.max(-a.x, b.x), Math.max(-a.z, b.z)) * s; for (let i = Math.floor((t.x - r) / 8); i <= Math.floor((t.x + r) / 8); i++) for (let j = Math.floor((t.z - r) / 8); j <= Math.floor((t.z + r) / 8); j++) { const q = `${i}|${j}`; if (!tall.has(q)) tall.set(q, []); tall.get(q).push([t.x, t.y + b.y * s, t.z, Math.cos(t.turn), Math.sin(t.turn), a.x * s, b.x * s, a.z * s, b.z * s]); } } }
    m.receiveShadow = true; m.castShadow = !(small ? ['shells', 'glass', 'lily', 'heather', 'mushroom', 'cabbage', 'lavender', 'reeds'] : ['shells', 'glass', 'lily']).includes(k); m.computeBoundingSphere(); m.boundingSphere.radius += 0.5; m.matrixAutoUpdate = false; scene.add(m); if (k === 'draw') bridge = m;
  }
  const mills = all.filter((t) => t.k === 'mill').map((t) => { const s = solid(packs.king.sails, GLASS), c = Math.cos(t.turn), n = Math.sin(t.turn), q = t.size; s.scale.setScalar(q); s.position.set(t.x + n * 1.15 * q, t.y + 3.42 * q, t.z + c * 1.15 * q); s.rotation.y = t.turn; s.rotation.order = 'YXZ'; scene.add(s); return s; });
  const fires = all.filter((t) => t.k === 'fire'), lamps = all.filter((t) => t.k === 'lamp').map((t) => ({ x: t.x, y: t.y + 2.35, z: t.z })), windows = all.filter((t) => ['inn', 'house', 'shop', 'post', 'school', 'crooked', 'thatch', 'bathhouse', 'cafe'].includes(t.k)).map((t) => ({ x: t.x + Math.sin(t.turn) * 2.6, y: t.y + 1.3, z: t.z + Math.cos(t.turn) * 2.6 }));
  const flames = [0, 1].map(() => { const f = makeFlame(time, { count: 40, from: (k) => [Math.cos(k * 40) * 0.22, 0.12, Math.sin(k * 40) * 0.22], size: 0.62, rise: 1.2, life: 1, sway: 0.09, colours: ['#FFD84A', '#FF6A08', '#B01E04'], strength: 1, power: 1.5 }); f.visible = false; scene.add(f); return f; }), lights = [0, 1, 2].map(() => { const l = new PointLight('#FF8A2E', 0, 6); scene.add(l); return l; });
  const lava = [...POOLS.map(([x, z, , , y]) => [x, z, y]), ...RIVERS.flatMap((r) => r.points)].filter(([x, z]) => area('ash', x, z) > 0.6).map(([x, z, y]) => ({ x, y: y + 1.1, z })), caps = all.filter((t) => t.k === 'glowcap').map((t) => ({ x: t.x, y: t.y + 1.9 * t.size, z: t.z }));
  const near = (list, s, n) => list.map((t) => [Math.hypot(t.x - s.x, t.z - s.z), t]).filter(([d]) => d < 22).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, t]) => t); let wait = 0;
  return { fires, bridge, /** Is something tall between the camera and whoever stands here? */ hides(x, y, z) { for (let d = 0.6; d < 9; d += 0.45) { const Z = z + d, h = y + 0.9 + d * 1.28; for (const [X, top, W, c, n, x0, x1, z0, z1] of tall.get(`${Math.floor(x / 8)}|${Math.floor(Z / 8)}`) ?? []) { if (h > top - 0.15) continue; const p = x - X, q = Z - W, u = p * c - q * n, v = p * n + q * c; if (u > x0 + 0.15 && u < x1 - 0.15 && v > z0 + 0.15 && v < z1 - 0.15) return true; } } return false; }, show(t, dt, s, dusk) {
    mills.forEach((m, i) => { m.rotation.z = t * (0.5 + i * 0.09) + i; }); if ((wait -= dt) > 0) return; wait = 0.25;
    const lit = near(fires, s, 2); flames.forEach((f, i) => { f.visible = !!lit[i]; if (lit[i]) f.position.set(lit[i].x, lit[i].y + 0.04, lit[i].z); }); const glow = [...near(lava, s, 2).map((l) => [l.x, l.y, l.z, 24, '#FF5A14', 9]), ...lit.map((f) => [f.x, f.y + 0.9, f.z, 7 + dusk * 9, '#FF8A2E', 5 + dusk * 3]), ...near(caps, s, 1).map((l) => [l.x, l.y, l.z, 5 + dusk * 8, '#5FF0D8', 6]), ...(dusk > 0.05 ? near([...lamps, ...windows], s, 3).map((l) => [l.x, l.y, l.z, dusk * 13, '#FFC56B', 7.5]) : [])];
    lights.forEach((l, i) => { const g = glow[i]; l.intensity = g ? g[3] : 0; if (g) { l.position.set(g[0], g[1], g[2]); l.color.set(g[4]); l.distance = g[5]; } }); } };
}
