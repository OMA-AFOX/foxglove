// Burrows and the insides of houses: lamps, slabs, copper posts, blades, furniture and whoever's at home. The rules are in sim/den.js.
import { MeshStandardMaterial, Object3D, Vector4 } from '../vendor/three.js';
import { calm, drawDungeon, hash } from './dungeon.js';
import { makeFlame } from './effects.js';
import { makePerson } from './folk.js';
import { dress, solid } from './stuff.js';
import { time } from './world.js';
export function drawDen(view, H, packs, o = {}) {
  const P = { ...packs.hourglass, ...packs.den };
  return drawDungeon(view, H, packs, P, ({ scene, puff, M, add, close }) => {
    const R = H.R, glowing = (c) => { const u = { value: new Vector4(...c, 0) }; return [u, dress(new MeshStandardMaterial({ vertexColors: true }), { flash: u })]; };
    const flame = (x, y, z, size) => { const m = makeFlame(time, { count: 14, from: (k) => [Math.cos(k * 40) * 0.1 * size, 0, Math.sin(k * 40) * 0.1 * size], size: 0.42 * size, rise: 0.75 * size, life: 0.75, sway: 0.06, colours: ['#FFE07A', '#FF8A1E', '#D03A08'], strength: 0.9, power: 1.5 }); m.position.set(x, y, z); m.frustumCulled = false; scene.add(m); return m; };
    const lamps = R.lamps.map((p) => { add(P.lamp, p.x, 0, p.z, hash(p.i) * 6, 1.1); return { p, f: flame(p.x, 1.12, p.z, 1), k: 0 }; }), posts = R.posts.map((p) => { const [u, mat] = glowing([0.7, 0.95, 1]); return { p, u, m: add(P.post, p.x, 0, p.z, 0, 1.1, mat) }; }), slabs = R.slabs.map((p) => { const [u, mat] = glowing([1, 0.62, 0.12]); return { p, u, m: add(P.slab, p.x, 0.03, p.z, 0, 1, mat), was: false }; });
    for (const [x, z] of M.STOVES) add(P.stove, x, 0, z); for (const [x, z] of M.BOWLS) add(P.bowl, x, 0, z); const stoves = [...M.STOVES, ...M.THINGS.filter((t) => t.what === 'stove').map((t) => [t.x, t.z])].map(([x, z]) => ({ x, z, f: [flame(x - 0.16, 0.2, z + 0.28, 0.9), flame(x + 0.14, 0.2, z + 0.3, 1.1)] }));
    for (const t of M.THINGS) add(P[t.what], t.x, 0, t.z, t.turn); const blades = R.blades.map((q) => { const r = new Object3D(), m = solid(P.blade); if (q.az) r.rotation.y = -Math.PI / 2; r.add(m); scene.add(r); return { q, r, m }; });
    const folk = M.folk.map((p) => { const o2 = makePerson(packs.den, p.id); o2.root.position.set(p.x, 0, p.z); o2.root.rotation.y = -p.face; scene.add(o2.root); return { p, o: o2, look: 0, talking: 0 }; });
    const cups = M.id === 'cups' ? [0, 1, 2].map((i) => { const t = M.THINGS[0], m = add(P.cup, t.x + (i - 1) * 0.58, 0.84, t.z + 0.05, 0, 0.92); return { m, x: t.x + (i - 1) * 0.58, z: t.z + 0.05 }; }) : [], nut = cups.length ? add(packs.fight.acorn ?? P.cup, cups[1].x, 0.9, cups[1].z + 0.02, 0, packs.fight.acorn ? 1.5 : 0.2) : null; if (nut) nut.visible = false;
    const arc = (x, z, colour, n) => { for (let i = 0; i < n; i++) puff(x + (Math.random() - 0.5) * 0.5, 1.2 + Math.random() * 0.5, z, 1, { colour, push: 2.4, size: 0.4, slow: 3, fall: 0 }); };
    return {
      folk, cups, nut,
      news: {
        lamplit: ([, x, , z]) => arc(x, z, '#FFB03A', 12), sparked: ([, x, , z]) => arc(x, z, '#9FE8FF', 14), fizzled: ([, x, , z]) => puff(x, 1.3, z, 8, { colour: '#8A8490', push: 0.5, up: 1.4, size: 0.9, slow: 1.2, fall: -0.4 }), circuit: ([, , , , , list]) => { view.shake(0.08); for (const [x, z] of list) puff(x, 0.6, z, 9, { colour: '#FFE27A', push: 2.2, up: 2, size: 0.6, slow: 1.8, fall: 1 }); }, wrong: ([, x, , z]) => { view.shake(0.05); puff(x, 0.2, z, 10, { colour: '#B9A58E', push: 1.6, size: 0.7 }); }, slab: ([, x, , z]) => puff(x, 0.15, z, 5, { colour: '#FFE27A', push: 1.2, up: 1, size: 0.4, slow: 2, fall: 1 }), more: ([, x, , z]) => puff(x, 0.4, z, 16, { colour: '#FFFFFF', push: 3, size: 0.9 }), sliced: () => view.shake(0.08),
      },
      mood: () => [M.house ? 1 : 0.86],
      show(t, dt, s, glow) {
        const flick = (f, k, i) => { f.visible = k > 0.02; f.scale.setScalar(Math.min(1.1, k) * (0.96 + 0.06 * Math.sin(t * 13 + i * 2))); };
        for (const q of lamps) { const left = H.h.done.has('lamps') ? 1 : q.p.lit > 0 ? 0.45 + 0.55 * Math.min(1, q.p.lit / 5) : 0; q.k += (left * 1.25 - q.k) * calm(dt, 0.08); flick(q.f, q.k, q.p.i); if (q.k > 0.1) { glow.push([q.p.x, 1.7, q.p.z, 7 * q.k, '#FFA040', 3.4 * q.k]); if (Math.random() < dt * 5) puff(q.p.x, 1.6, q.p.z, 1, { colour: '#FFB45A', push: 0.3, up: 1.4, fall: -0.4, size: 0.3 }); } }
        for (const q of stoves) { q.f.forEach((f, i) => flick(f, 0.9 + i * 0.2, i + q.x)); glow.push([q.x, 0.9, q.z + 0.9, M.house ? 8 : 6.5, '#FF9A3A', 3]); } for (const [x, z] of M.BOWLS) glow.push([x, 1.3, z, 5, '#8FE0FF', 2]);
        for (const q of posts) { const k = H.h.done.has('posts') ? 0.5 : q.p.lit > 0 ? 0.25 + 0.4 * Math.min(1, q.p.lit / 4) : 0; q.u.value.w += (k - q.u.value.w) * calm(dt, 0.06); if (k) glow.push([q.p.x, 1.5, q.p.z, 5, '#9FE8FF', 3 * k]); if (k && Math.random() < dt * 8) arc(q.p.x, q.p.z, '#DFF8FF', 1); }
        for (const q of slabs) { const k = q.p.on ? 0.8 : 0; q.u.value.w += (k - q.u.value.w) * calm(dt, 0.07); q.m.position.y += ((q.p.on ? -0.02 : 0.045) - q.m.position.y) * calm(dt, 0.05); }
        for (const b of blades) { const q = b.q, off = (q.ax || q.az) * (q.k ?? 0), a = Math.asin(Math.max(-0.95, Math.min(0.95, off / 6.2))); b.r.position.set(q.x, 0.06 + (1 - Math.cos(a)) * 2.6, q.z); b.m.rotation.z = a; b.r.visible = close(q.x, q.z, 20); }
        for (const q of folk) { const a = Math.atan2(s.z - q.p.z, s.x - q.p.x), d = Math.hypot(s.x - q.p.x, s.z - q.p.z), want = d < 4.5 ? Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(a - q.p.face), Math.cos(a - q.p.face)))) : 0; q.look += (want - q.look) * calm(dt, 0.2); q.o.show(t, { talking: q.talking, look: q.look }, dt); }
      },
    };
  }, { ...o, dust: '#C9A57A', potBits: ['#C98A5A', '#8E5230'] });
}
