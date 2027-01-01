// The Kettle's own tricks: lava that sets hard for a moment wherever water lands on it, burners that want lighting, jets of steam, rock
// that only Emberthorn breaks, and a tap that takes the whole place off the boil. Everything else is in sim/dungeon.js.
import * as M from '../world/kettle.js';
import { makeDungeon } from './dungeon.js';

/** How long a crust holds, how big each bit of it is, and how long the lava takes to set for good */
export const CRUST = { lasts: 6.5, r: 0.95, warns: 1.6, sets: 2.4 }, SLING = 0.55;
const hidden = { ember: 'forge' };
function rules(D) {
  const { h, me } = D, crust = [], state = { cool: h.turned ? 1 : 0, clock: 0, open: 0.7 }, drips = M.DRIPS.map(([x, z, every, late], i) => ({ x, z, every, late, i, n: -1 })), burners = M.BURNERS.map(([x, z], i) => ({ x, z, i, left: h.done.has('burners') ? 1 : 0 })), jets = M.JETS.map(([x, z, way, long, every, late], i) => ({ x, z, way, long, every, late, i, on: false, k: 0 }));
  const boss = () => D.g?.foes.find((f) => f.k === 'scorch'); /** Is it solid all the way across? */
  const full = (p) => (p.sort === 'a' ? state.cool >= 1 : h.won || (p.sort === 'c' && !((boss()?.phase ?? 0) > 2 && boss().rim))), lava = (x, z) => M.pit(x, z, (p) => !full(p)) < 0, pad = (x, z) => crust.some((c) => (c.x - x) ** 2 + (c.z - z) ** 2 < c.r * c.r);
  const set = (x, z, lasts = CRUST.lasts, r = CRUST.r) => { if (M.pit(x, z, (p) => !full(p)) > 0.5) return false; const was = crust.find((c) => (c.x - x) ** 2 + (c.z - z) ** 2 < 0.2); if (was) { was.left = Math.max(was.left, lasts); was.r = Math.max(was.r, r); } else crust.push({ x, z, r, left: lasts, age: 0 }); return true; };
  const light = (q) => { if (h.done.has('burners')) return; const was = q.left > 0; q.left = M.BURNS; if (!was) D.news('burner', q.x, q.z, burners.filter((b) => b.left > 0).length); if (burners.every((b) => b.left > 0)) { D.done('burners'); D.news('allburn', q.x, q.z); } };
  const sharp = () => ['ember', 'sunthorn'].includes(D.g.sword);
  return {
    crust, state, full, pad, drips, burners, jets, lavaAt: lava, surface: () => 'stone',
    swing(reach, wide) { for (const d of D.doors) if (d.door === 'crack' && !d.open && D.touch(d.x, d.z, reach + 1.1, wide)) { if (sharp()) D.unlock(d.id, 'crack'); else D.news('tink', d.x, d.z); } },
    swish(c, reach) { const s = D.g.s; if (c === 'water') { let any = false; for (const [d, n] of [[0.75, 1], [1.5, 3], [reach, 5]]) for (let i = 0; i < n; i++) { const a = s.face + (i - (n - 1) / 2) * 0.42; any = set(s.x + Math.cos(a) * d, s.z + Math.sin(a) * d) || any; } if (any) D.news('crust', s.x + Math.cos(s.face) * 1.5, s.z + Math.sin(s.face) * 1.5, 1); } for (const q of burners) if (D.room === 'range' && D.touch(q.x, q.z, reach + 0.3, 1.22)) { if (c === 'fire') light(q); else if (c === 'water' && q.left > 0 && !h.done.has('burners')) { q.left = 0; D.news('burnout', q.x, q.z); } } },
    shot(q) { for (const b of burners) if (Math.hypot(b.x - q.x, b.z - q.z) < 0.95) { if (q.coat === 'fire') light(b); return true; } /* a wet acorn that comes down on lava leaves somewhere to stand */ if (q.coat === 'water' && q.t > SLING - 0.02 && lava(q.x, q.z)) { for (let i = 0; i < 5; i++) set(q.x + (i ? Math.cos(i * 1.57) * 0.7 : 0), q.z + (i ? Math.sin(i * 1.57) * 0.7 : 0)); D.news('crust', q.x, q.z, 1); return true; } return false; },
    targets: () => (D.room === 'range' && !h.done.has('burners') ? burners.filter((b) => !(b.left > 0)) : []),
    near() { return !h.turned && D.room === 'spout' && D.by(...M.TAP, 1.7) ? { kind: 'tap', x: M.TAP[0], z: M.TAP[1], words: 'Turn the tap' } : null; }, act(n) { if (n.kind === 'tap') { h.turned = true; state.moving = true; D.news('tapped', n.x, n.z); } return n; },
    enter() {}, again() { crust.length = 0; D.g.blobs = []; }, empty() { D.g.blobs = []; },
    tick(dt) {
      const g = D.g, s = g.s; state.clock += dt; if (h.turned && state.cool < 1) { state.cool = Math.min(1, state.cool + dt / CRUST.sets); if (state.cool >= 1) { state.moving = false; D.news('cooled', s.x, s.z); } }
      for (const c of crust) { c.age += dt; c.left -= dt; } for (let i = crust.length - 1; i >= 0; i--) if (crust[i].left <= 0) { D.news('sinks', crust[i].x, crust[i].z); crust.splice(i, 1); }
      for (const q of drips) { const n = Math.floor((state.clock - q.late) / q.every); if (n !== q.n) { q.n = n; if (!full(M.PITS[1])) { set(q.x, q.z, 2.3, 1.12); D.news('drip', q.x, q.z); } } q.fall = (state.clock - q.late) / q.every - n; }
      for (const q of burners) if (q.left > 0 && !h.done.has('burners') && (q.left -= dt) <= 0) { q.left = 0; D.news('burnout', q.x, q.z); } if (h.done.has('burners') && !D.door.burners.open && (state.open -= dt) <= 0) D.unlock('burners', 'eye');
      for (const q of jets) { const t = ((state.clock + q.late) % q.every + q.every) % q.every, on = t < M.BLOWS && state.cool < 1; q.warn = state.cool < 1 && t > q.every - 0.6; if (on && !q.on) D.news('jet', q.x, q.z); q.on = on; q.k = on ? Math.min(1, t / 0.18) : 0; if (on && Math.abs(s.z - q.z) < 0.62 && (s.x - q.x) * q.way > 0 && (s.x - q.x) * q.way < q.long * q.k) { if (D.hurt(1, s.x - q.way, s.z)) D.news('scalded', s.x, s.z); } }
    },
  };
}
export const makeKettle = (me, feel, move, base, h) => makeDungeon({ id: 'kettle', M, hidden, rules }, me, feel, move, base, h);
