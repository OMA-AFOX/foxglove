// Chests, what's in the way, the drawbridge and its winch.
import { Object3D } from '../vendor/three.js';
import { GLASS, STUFF, solid } from './stuff.js';
import { DECKS } from '../world/plan.js';
export const WINCH = [70.4, 149.3];
const hash = (n) => { const s = Math.sin(n * 91.7) * 4375.5; return s - Math.floor(s); }, BITS = { thorns: ['#7A3A5C', '#4A2140', '#D9A0B8'], crack: ['#8A7E86', '#C9BDB4', '#5A5058'], ice: ['#EAFBFF', '#9FD4F5', '#FFFFFF'] };
/** journey is the state from sim/journey.js, wall is its barriers */
export function drawJourney(view, land, packs, me, wall, chests, bridge) {
  const { scene, puff } = view, P = packs.loot, boxes = chests.map((c, i) => { const root = new Object3D(), base = solid(P.chest), lid = solid(P.lid); root.position.set(c.x, land.height(c.x, c.z) - 0.02, c.z); root.rotation.y = (hash(i) - 0.5) * 0.9; root.scale.setScalar(c.champ ? 1.5 : 1.25); lid.position.set(0, 0.54, -0.31); root.add(base, lid); scene.add(root); return { c, root, lid, open: 0 }; });
  const blocks = wall.list.map((b) => { const m = solid(P[b.kind], b.kind === 'thorns' ? STUFF : GLASS); m.position.set(b.x, b.y - 0.08, b.z); m.rotation.y = hash(b.i) * 6.28; const s = (b.r / (b.kind === 'thorns' ? 0.72 : 0.8)) * (0.94 + hash(b.i * 3) * 0.16); m.scale.set(s, s * (0.9 + hash(b.i * 7) * 0.25), s); scene.add(m); return { b, m, s, gone: 0 }; });
  const wheel = solid(P.winch); wheel.position.set(WINCH[0], land.height(...WINCH) - 0.03, WINCH[1]); wheel.rotation.y = 0.5; scene.add(wheel);
  const d = DECKS.find((q) => q.kind === 'draw'), o = new Object3D(); let up = me.bridge || me.free ? 0 : 1.35, was = -1;
  const lift = () => { if (Math.abs(up - was) < 0.001) return; was = up; const y = (d.y[0] + d.y[1]) / 2, h = d.long / 2; o.position.set(d.x + h - Math.cos(up) * h, y + Math.sin(up) * h, d.z); o.rotation.set(0, 0, -up); o.updateMatrix(); bridge.setMatrixAt(0, o.matrix); bridge.instanceMatrix.needsUpdate = true; bridge.computeBoundingSphere(); }; lift();
  return {
    /** Bits fly off when something breaks */
    smash(x, y, z, kind) { BITS[kind].forEach((colour, i) => puff(x, y + 0.4 + i * 0.3, z, 7, { colour, push: 2.6, up: 2.4, fall: 8, size: 1.1 - i * 0.2, slow: 1.4 })); },
    show(t, dt, s) {
      for (const k of boxes) { const dx = k.c.x - s.x, dz = k.c.z - s.z, near = Math.abs(dx) < 24 && Math.abs(dz) < 22; k.root.visible = near; if (!near) { if (me.opened.has(k.c.id)) k.open = 1; else k.open = 0; continue; } const on = me.opened.has(k.c.id); k.open += ((on ? 1 : 0) - k.open) * Math.min(1, dt * 7); k.lid.rotation.x = -1.9 * k.open; if (!on && Math.random() < dt * 1.1) puff(k.c.x + (Math.random() - 0.5) * 0.7, k.root.position.y + 0.6, k.c.z + 0.2, 1, { colour: '#FFE27A', push: 0.15, up: 0.9, fall: -0.3, size: 0.28, slow: 1.1 }); }
      for (const q of blocks) { const off = q.b.gone || q.b.melted; if (off && q.b.gone && !q.b.melted) q.gone = 1; q.gone = off ? Math.min(1, q.gone + dt * (q.b.kind === 'ice' ? 2 : 5)) : 0; q.m.visible = q.gone < 1 && Math.abs(q.b.x - s.x) < 24 && Math.abs(q.b.z - s.z) < 22; if (!q.m.visible) continue; const k = 1 - q.gone, shake = q.b.hot > 0 ? Math.sin(t * 50 + q.b.i) * 0.03 : 0; q.m.position.x = q.b.x + shake; q.m.scale.y = q.s * Math.max(0.02, k); if (q.b.hot > 0 && Math.random() < dt * 14) puff(q.b.x + (Math.random() - 0.5) * 0.9, q.b.y + Math.random() * 1.1, q.b.z + 0.4, 1, { colour: q.b.kind === 'ice' ? '#FFFFFF' : '#FF7A1E', push: 0.4, up: 1.6, fall: -0.6, size: 0.7 }); }
      const to = me.bridge || me.free ? 0 : 1.35; if (up !== to) { up += Math.sign(to - up) * Math.min(Math.abs(to - up), dt * 0.7); lift(); wheel.rotation.x = 0; }
    },
  };
}
