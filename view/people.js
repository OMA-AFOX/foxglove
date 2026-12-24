// Everyone and everything that moves about the valley, apart from the fox.
import { InstancedMesh, Object3D, SphereGeometry } from '../vendor/three.js';
import { PEOPLE } from '../world/people.js';
import { STUFF, made, solid } from './stuff.js';
import { makePerson } from './folk.js';
import { fly, makeKing } from './king.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function drawPeople(scene, packs, land, herd) {
  const folk = Object.entries(PEOPLE).map(([id, p]) => { const o = makePerson(packs.folk, id), home = [p.at[0], p.at[1]]; o.root.visible = false; scene.add(o.root); return { id, ...p, model: o, x: home[0], z: home[1], home, y: land.height(...home), turn: p.face, base: p.face, look: 0, talking: 0, walking: 0, hidden: !!p.night }; });
  const kinds = [...new Set(herd.map((c) => c.k))], flocks = kinds.map((k) => { const list = herd.filter((c) => c.k === k), m = new InstancedMesh(k === 'sheep' ? packs.props.sheep : packs.folk[`animal.${k}`], STUFF, list.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return [list, m]; }), o = new Object3D();
  const king = makeKing(packs.king); king.root.visible = false; king.root.traverse((m) => { m.castShadow = true; }); scene.add(king.root); const hours = [0, 1, 2].map((i) => { const m = solid(made(new SphereGeometry(0.17, 20, 14), 'glow', '#FFC22E'), STUFF, false); m.position.set(112 + (i - 1) * 1.25, land.height(112, 141.4) + 2.3, 141.4 + (i === 1 ? 1.35 : 0.75)); scene.add(m); return m; });
  return { folk, king, hours, show(t, dt, s, dusk, part) {
    for (const p of folk) { const d = Math.hypot(p.x - s.x, p.z - s.z), on = d < 24 && !p.hidden; p.model.root.visible = on; if (!on) continue; const to = Math.atan2(s.z - p.z, s.x - p.x), want = p.talking ? to : p.goal ?? p.base; p.turn = wrap(p.turn + wrap(want - p.turn) * (1 - Math.exp(-dt / 0.18))); const look = d < 5 ? Math.max(-0.9, Math.min(0.9, wrap(to - p.turn))) : 0; p.look += (look - p.look) * (1 - Math.exp(-dt / 0.25)); p.model.root.position.set(p.x, p.y, p.z); p.model.root.rotation.y = -p.turn; p.model.show(t, { talking: p.talking, look: -p.look, walking: p.walking }, dt); }
    for (const [list, m] of flocks) { let i = 0; for (const c of list) { if (Math.abs(c.x - s.x) > 21 || Math.abs(c.z - s.z) > 19) continue; const v = Math.hypot(c.vx, c.vz), up = c.fly > 0 ? Math.sin(Math.min(1, c.fly / 5) * Math.PI) : 0, a = t * 1.7 + c.seed, hop = { chicken: 0.05, sheep: 0.1, goat: 0.09, pony: 0.1, puffin: 0.05 }[c.k] ?? 0.03, scale = { chicken: 1.05, pelican: 1.25, gull: 1.25, puffin: 1.2 }[c.k] ?? 1; o.position.set(c.x + up * Math.cos(a) * 4, c.y + up * 6 + Math.abs(Math.sin(t * 12 + c.seed)) * Math.min(1, v) * hop, c.z + up * Math.sin(a) * 3 - up * 2); o.rotation.set(up * 0.35, up > 0 ? -(a + 1.57) : -c.face, up > 0 ? 0.15 : Math.sin(t * 1.4 + c.seed) * 0.02 + (['chicken', 'gull', 'pelican'].includes(c.k) && v < 0.2 ? -0.28 * Math.max(0, Math.sin(t * 2.2 + c.seed * 3)) ** 4 : 0)); o.scale.setScalar(scale); o.updateMatrix(); m.setMatrixAt(i++, o.matrix); } m.count = i; m.visible = i > 0; m.instanceMatrix.needsUpdate = true; }
    hours.forEach((m, i) => { m.visible = part === 0 ? !this.stolen : i < part - 1; m.position.y += (Math.sin(t * 2 + i) * 0.06 + land.height(112, 141.4) + 2.3 - m.position.y) * 0.1; }); if (king.root.visible) fly(king, t * 1.1);
  } };
}
