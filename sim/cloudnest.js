// The castle: a bit of every dungeon, one room each, and then him. Everything else is in sim/dungeon.js.
import * as M from '../world/cloudnest.js';
import { makeDungeon } from './dungeon.js';

const CRUST = 6.5;
function rules(D) {
  const { h } = D, state = { clock: 0, open: {} }, crust = [], gongs = M.GONGS.map(([x, z, every, late], i) => ({ x, z, every, late, i, left: 0, turn: 0 })), taps = M.TAPS.map(([x, z], i) => ({ x, z, i, lit: 0 })), stills = M.STILLS.map(([x, z], i) => ({ x, z, i, left: 0, rest: 0 })), blades = M.BLADES.map(([x, z, a, every, late], i) => ({ x0: x, x, z, a, every, late, i, k: 0 })), vents = M.VENTS.map(([x, z, r]) => ({ x, z, r, k: 1, on: true }));
  const pad = (x, z) => crust.some((c) => (c.x - x) ** 2 + (c.z - z) ** 2 < c.r * c.r) || M.COGS.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < r * r), full = () => false, lava = (x, z) => M.pit(x, z, (p) => p.sort === 'l') < 0, dry = (x, z) => M.BOARDS.some(([a, b, c, d]) => Math.abs(a - x) < c && Math.abs(b - z) < d), wet = (x, z) => M.inRoom('bath', x, z) < -0.1 && !dry(x, z) && !h.done.has('taps');
  const set = (x, z) => { if (M.pit(x, z, (p) => p.sort === 'l') > 0.5) return false; const was = crust.find((c) => (c.x - x) ** 2 + (c.z - z) ** 2 < 0.2); if (was) was.left = CRUST; else crust.push({ x, z, r: 0.95, left: CRUST, age: 0 }); return true; }, sharp = () => ['ember', 'sunthorn'].includes(D.g.sword);
  const ring = (q) => { if (h.done.has('gongs')) return; if (Math.abs(Math.cos(q.turn)) < 0.5) { D.news('tink', q.x, q.z); return; } q.left = M.RINGS; D.news('gong', q.x, q.z, q.i); if (gongs.every((o) => o.left > 0)) { D.done('gongs'); D.news('allburn', q.x, q.z); } }, spark = (q) => { if (h.done.has('taps')) return; const was = q.lit > 0; q.lit = M.HELD; if (!was) D.news('sparked', q.x, q.z); if (taps.every((o) => o.lit > 0)) { D.done('taps'); D.news('drain', q.x, q.z); } }, stop = (q) => { if (q.left > 0 || q.rest > 0 || D.g.frozen > 0) return; q.left = M.STILL; D.g.frozen = q.left; D.news('stopped', q.x, q.z, q.i); };
  return {
    state, crust, gongs, taps, stills, blades, vents, pad, full, lavaAt: lava, wetAt: wet, wet: (x, z) => (wet(x, z) ? 0.3 : -1), surface: (x, z) => (wet(x, z) ? 'water' : 'stone'),
    swing(reach, wide) { for (const q of stills) if (D.touch(q.x, q.z, reach + 0.45, wide)) stop(q); for (const d of D.doors) if (d.door === 'crack' && !d.open && D.touch(d.x, d.z, reach + 1.1, wide)) { if (sharp()) D.unlock(d.id, 'crack'); else D.news('tink', d.x, d.z); } },
    swish(c, reach) { const s = D.g.s; if (c === 'water') { let any = false; for (const [d, n] of [[0.75, 1], [1.5, 3], [reach, 5]]) for (let i = 0; i < n; i++) { const a = s.face + (i - (n - 1) / 2) * 0.42; any = set(s.x + Math.cos(a) * d, s.z + Math.sin(a) * d) || any; } if (any) D.news('crust', s.x + Math.cos(s.face) * 1.5, s.z + Math.sin(s.face) * 1.5, 1); } if (c === 'spark') for (const q of taps) if (D.touch(q.x, q.z, reach + 0.3, 1.22)) spark(q); },
    shot(q) { for (const o of gongs) if (Math.hypot(o.x - q.x, o.z - q.z) < 0.95) { ring(o); return true; } for (const o of taps) if (Math.hypot(o.x - q.x, o.z - q.z) < 0.9) { if (q.coat === 'spark') spark(o); else D.news('tink', o.x, o.z); return true; } for (const o of stills) if (Math.hypot(o.x - q.x, o.z - q.z) < 1) { stop(o); return true; } if (q.coat === 'water' && q.t > 0.53 && lava(q.x, q.z)) { for (let i = 0; i < 5; i++) set(q.x + (i ? Math.cos(i * 1.57) * 0.7 : 0), q.z + (i ? Math.sin(i * 1.57) * 0.7 : 0)); D.news('crust', q.x, q.z, 1); return true; } return false; },
    targets: () => (D.room === 'hall' && !h.done.has('gongs') ? gongs.filter((q) => !(q.left > 0)) : D.room === 'bath' && !h.done.has('taps') ? taps.filter((q) => !(q.lit > 0)) : []),
    near: () => (D.room === 'nest' && !h.done.has('egg') && D.by(...M.EGG, 2) ? { kind: 'egg', x: M.EGG[0], z: M.EGG[1], words: 'Put your tail round it' } : null),
    enter(k) { if (k === 'top') h.rest = h.won ? 'nest' : 'roof'; if (k === 'drop' && h.seen.has('top')) h.rest = 'roof'; }, again() { crust.length = 0; D.g.frozen = 0; D.g.night = 0; for (const q of stills) q.left = q.rest = 0; }, empty() { D.g.night = 0; },
    tick(dt) {
      const g = D.g, s = g.s; if (g.frozen > 0) { const b = Math.ceil(g.frozen); if ((g.frozen -= dt) <= 0) { g.frozen = 0; D.news('starts', s.x, s.z); } else if (Math.ceil(g.frozen) < b && g.frozen < 3) D.news('tock', s.x, s.z); } else state.clock += dt;
      for (const q of stills) { if (q.left > 0) { if ((q.left -= dt) <= 0) { q.left = 0; q.rest = M.REST; } } else if (q.rest > 0 && (q.rest -= dt) <= 0) { q.rest = 0; D.news('ready2', q.x, q.z); } }
      for (const q of gongs) { q.turn = ((state.clock + q.late) / q.every) * 3.1416; if (h.done.has('gongs')) q.left = 1; else if (q.left > 0 && (q.left -= dt) <= 0) q.left = 0; } for (const q of taps) { if (h.done.has('taps')) q.lit = 1; else if (q.lit > 0 && (q.lit -= dt) <= 0) { q.lit = 0; D.news('fizzled', q.x, q.z); } }
      for (const k of ['gongs', 'taps']) if (h.done.has(k) && !D.door[k].open && (state.open[k] = (state.open[k] ?? 0.8) - dt) <= 0) D.unlock(k, 'eye');
      for (const c of crust) { c.age += dt; c.left -= dt; } for (let i = crust.length - 1; i >= 0; i--) if (crust[i].left <= 0) { D.news('sinks', crust[i].x, crust[i].z); crust.splice(i, 1); }
      for (const q of blades) { const a = ((state.clock + q.late) / q.every) * 6.2832; q.k = Math.sin(a); q.x = q.x0 + q.a * q.k; if (!(g.frozen > 0) && D.room === 'clocks' && Math.hypot(s.x - q.x, s.z - q.z) < 0.9) { if (D.hurt(1, q.x - Math.sign(Math.cos(a)), s.z - 1)) { D.news('sliced', s.x, s.z); } } }
      for (const q of vents) if (s.up && s.air > 0 && Math.hypot(s.x - q.x, s.z - q.z) < q.r) { if (s.air > 0.2) D.news('lifted', s.x, s.z); s.air = 0.001; s.vy = 0; s.y = Math.min(0.5, s.y + dt * 3); }
    },
  };
}
export const makeCloudnest = (me, feel, move, base, h) => makeDungeon({ id: 'cloudnest', M, rules }, me, feel, move, base, h);
