// Fighting: the sword, the tail and its four coats, and the first enemies. Plays on top of sim/walk.js, with no drawing.
import { SLICE, body, walk, wrap } from './walk.js';
import { baroness } from './baroness.js';
import { barnacle, voltaire } from './depths.js';
import { pharaoh } from './late.js';
import { poker, scorch } from './scorch.js';
import { cockerel, raven } from './cockerel.js';
import { crowking } from './crowking.js';
import { souldier } from './souldier.js';
import { CELL, cell } from './cells.js';
export { CELL, cell };
export { SLICE };

export const FIRST = { quick: 1, reach: 1.7, lunge: 0.35, freeze: 0.05, knock: 1, shake: 1, hold: 0.7, tail: 2.2, pace: 1, warn: 1, health: 1, together: 2, hurt: 1 };
export const LIGHT = { ...FIRST, quick: 1.3, reach: 1.85, lunge: 0.5, freeze: 0.045, hold: 0.5, tail: 2.4, pace: 1.12, warn: 0.95 };
export const HEAVY = { ...FIRST, quick: 0.8, lunge: 0.28, freeze: 0.09, knock: 1.5, shake: 1.7, hold: 0.9, pace: 0.9, warn: 1.1 };
export const PLAN = LIGHT;
export const SLIDERS = {
  Sword: { quick: ['Swing speed', 0.5, 2, 0.05, '×'], reach: ['Reach', 1.1, 3, 0.05, 'm'], lunge: ['Step forward', 0, 1.2, 0.05, 'm'], hold: ['Charge for a spin', 0.2, 1.4, 0.05, 's'] },
  'Every hit': { freeze: ['Freeze', 0, 0.16, 0.005, 's'], knock: ['Knock back', 0, 3, 0.1, '×'], shake: ['Shake', 0, 3, 0.1, '×'] },
  Tail: { tail: ['Reach', 1.2, 4, 0.1, 'm'] },
  Enemies: { pace: ['Speed', 0.4, 2, 0.05, '×'], warn: ['Warning before a hit', 0.4, 2, 0.05, '×'], health: ['Health', 0.5, 3, 0.25, '×'], together: ['Attack at once', 1, 6, 1, ''], hurt: ['How much they hurt', 0, 3, 0.5, '×'] },
};
/** Damage for the three swings and the spin */
export const SWORDS = { wooden: [2, 2, 3, 4], thorn: [3, 3, 5, 7], ember: [4, 4, 6, 9], sunthorn: [5, 5, 8, 12] };
/** Seconds for the pearl bubble to come back */
export const BUBBLE = 45;
const TIMES = [0.28, 0.28, 0.42], LANDS = 0.1, ARC = 0.96, FULL = 8;
export const COATS = { fire: { swishes: 6, lasts: 25 }, water: { swishes: 6, lasts: 60 }, honey: { swishes: 5, lasts: 1e9 }, spark: { swishes: 4, lasts: 40 }, /* the Souldier's own fire, and nowhere else */ soul: { swishes: 3, lasts: 14 } };
export const FOES = {
  jackdaw: { hp: 4, hits: 1, speed: 3.4, warn: 0.5, dash: 1.5, reach: 0.95, from: 1.75, rest: 0.75, r: 0.27, light: 1, turn: 12 },
  guard: { hp: 10, hits: 2, speed: 2.4, warn: 0.6, dash: 1.25, reach: 1.25, from: 1.75, rest: 1.0, r: 0.4, light: 0.45, turn: 2.7 },
  rattler: { hp: 6, hits: 1, speed: 2.6, warn: 0.6, dash: 0.6, reach: 1.4, from: 1.55, rest: 0.85, r: 0.34, light: 0.8, turn: 7 },
  // One lot for every country. steady ones don't flinch. open is what they are when you can get at them
  hornet: { hp: 4, hits: 1, speed: 4.4, warn: 0.45, dash: 4.2, long: 0.34, reach: 0.85, from: 4.2, ring: 3.4, rest: 0.9, r: 0.26, light: 1, turn: 14, fly: true },
  potcrab: { hp: 10, hits: 1, speed: 2.9, warn: 0.6, dash: 1.1, reach: 1.15, from: 1.7, rest: 1.5, r: 0.42, light: 0.4, turn: 8, steady: true },
  sporeling: { hp: 10, hits: 1, speed: 2.1, warn: 0.8, dash: 0, reach: 1.85, from: 1.5, rest: 1.5, r: 0.36, light: 0.7, turn: 6, sight: 3.3, round: true },
  conker: { hp: 10, hits: 2, speed: 2.0, warn: 0.7, dash: 9.5, long: 1.15, reach: 0.85, from: 6.2, ring: 5, rest: 1.2, r: 0.42, light: 0.5, turn: 5, sight: 8.5, steady: true },
  adder: { hp: 16, hits: 2, speed: 4.1, warn: 0.6, dash: 0, reach: 1.35, from: 1.1, rest: 1.8, r: 0.38, light: 0.2, turn: 9, sight: 8, steady: true, round: true },
  cinder: { hp: 20, hits: 2, speed: 2.4, warn: 0.7, dash: 2.0, long: 0.36, reach: 1.45, from: 2.5, rest: 1.25, r: 0.42, light: 0.5, turn: 6, steady: true, round: true },
  snowman: { hp: 24, hits: 1, speed: 1.7, warn: 0.65, dash: 0, reach: 0, from: 8.5, ring: 5.5, rest: 1.0, r: 0.46, light: 0.35, turn: 6, sight: 5.5, steady: true },
  roller: { hp: 14, hits: 2, speed: 2.0, warn: 0.75, dash: 8.6, long: 1.7, reach: 0.95, from: 7.5, ring: 5, rest: 1.1, r: 0.5, light: 0.4, turn: 5, sight: 9, steady: true },
  baroness: { hp: 120, hits: 2, speed: 4, warn: 0.9, dash: 0, reach: 1.25, from: 0, rest: 1, r: 0.75, light: 0, turn: 6, steady: true, fly: true, brain: baroness, stays: true },
  // The Sunken Temple. brain means it thinks for itself. stays means it's still there when it's beaten, as it's got something to say
  jelly: { hp: 8, hits: 1, speed: 1.5, warn: 0.75, dash: 0, reach: 1.75, from: 1.45, rest: 1.7, r: 0.36, light: 0.6, turn: 5, sight: 5.5, fly: true, round: true },
  voltaire: { hp: 120, hits: 2, speed: 5, warn: 0.7, dash: 0, reach: 1.2, from: 0, rest: 1, r: 0.55, light: 0, turn: 8, steady: true, brain: voltaire }, barnacle: { hp: 250, hits: 2, speed: 2.4, warn: 0.7, dash: 0, reach: 3.1, from: 0, rest: 1, r: 1.55, light: 0, turn: 3.4, steady: true, brain: barnacle, stays: true },
  // The Hourglass. beat means it only moves on the tick, or the tock: [seconds, how late]
  ticker: { hp: 18, hits: 2, speed: 5.0, warn: 0.42, dash: 1.4, reach: 1.35, from: 1.8, rest: 0.6, r: 0.4, light: 0.3, turn: 9, sight: 8, steady: true, beat: [1, 0] },
  little: { hp: 60, hits: 2, speed: 7.2, warn: 0.36, dash: 1.8, reach: 1.3, from: 2.1, rest: 0.45, r: 0.42, light: 0.2, turn: 12, sight: 12, steady: true, beat: [1.1, 0] }, big: { hp: 84, hits: 3, speed: 4.4, warn: 0.62, dash: 1.2, reach: 2.7, from: 2.5, rest: 0.9, r: 0.62, light: 0, turn: 5, sight: 12, steady: true, round: true, beat: [1.1, 0.5] },
  pharaoh: { hp: 190, hits: 3, speed: 3, warn: 0.8, dash: 0, reach: 1.3, from: 0, rest: 1, r: 0.6, light: 0, turn: 6, steady: true, fly: true, brain: pharaoh, stays: true },
  // The Kettle. throws means it stands off and lobs things. damp means water puts it out
  scuttle: { hp: 20, hits: 2, speed: 3.6, warn: 0.6, dash: 0, reach: 0, from: 8, ring: 5, rest: 1.1, r: 0.36, light: 0.7, turn: 9, sight: 9, steady: true, throws: true, damp: true },
  poker: { hp: 180, hits: 3, speed: 3, warn: 0.7, dash: 0, reach: 1.3, from: 0, rest: 1, r: 0.5, light: 0.1, turn: 6, steady: true, brain: poker }, scorch: { hp: 330, hits: 3, speed: 3, warn: 0.8, dash: 0, reach: 1.5, from: 0, rest: 1, r: 1.3, light: 0, turn: 4, steady: true, brain: scorch, stays: true },
  // The Windworks. Wind-up mice go in straight lines, and then want winding
  mouser: { hp: 30, hits: 2, speed: 4.4, warn: 0.5, dash: 6, long: 0.42, reach: 0.95, from: 5.5, ring: 4.2, rest: 1.7, r: 0.36, light: 0.5, turn: 8, sight: 9, steady: true }, pilot: { hp: 16, hits: 2, speed: 4.2, warn: 0.5, dash: 3, long: 0.3, reach: 0.95, from: 3.2, ring: 3.6, rest: 0.9, r: 0.3, light: 0.8, turn: 12, sight: 9, fly: true },
  maestro: { hp: 130, hits: 2, speed: 4, warn: 0.6, dash: 0, reach: 1.1, from: 0, rest: 1, r: 0.45, light: 0.1, turn: 8, steady: true, fly: true, brain: raven }, understudy: { hp: 130, hits: 2, speed: 4, warn: 0.6, dash: 0, reach: 1.1, from: 0, rest: 1, r: 0.45, light: 0.1, turn: 8, steady: true, fly: true, brain: raven },
  cockerel: { hp: 300, hits: 3, speed: 3.4, warn: 0.7, dash: 0, reach: 1.5, from: 0, rest: 1, r: 1.05, light: 0, turn: 4, steady: true, brain: cockerel, stays: true },
  crowking: { hp: 520, hits: 3, speed: 4, warn: 0.7, dash: 0, reach: 1.3, from: 0, rest: 1, r: 0.6, light: 0.1, turn: 8, steady: true, fly: true, brain: crowking, stays: true },
  souldier: { hp: 780, hits: 3, speed: 3, warn: 0.8, dash: 0, reach: 1.4, from: 0, rest: 1, r: 0.62, light: 0, turn: 4, steady: true, brain: souldier, stays: true },
  dummy: { hp: 1e9, hits: 0, speed: 0, warn: 9, dash: 0, reach: 0, from: 0, rest: 1, r: 0.32, light: 0, turn: 0 },
};
export const WAVES = [['jackdaw', 'jackdaw'], ['jackdaw', 'jackdaw', 'jackdaw', 'jackdaw'], ['guard', 'jackdaw', 'jackdaw'], ['rattler', 'rattler', 'rattler'], ['guard', 'guard', 'rattler', 'rattler', 'jackdaw', 'jackdaw']];
/** What one enemy is like. Champions carry their own numbers */
export const of = (f) => f.own ?? FOES[f.k];
/** The acorn sling: how fast a shot goes, how long it flies and what it does */
export const SLING = { fast: 21, long: 0.55, dmg: 2, again: 0.34 };

/** The adder's under the sand until it comes up, and some of them have a shell */
const UNDER = ['idle', 'see', 'come', 'warn', 'back'], SOFT = ['strike', 'rest', 'open', 'stun', 'stuck', 'slip']; export const rolls = (f) => f.k === 'conker' || f.k === 'roller'; export const under = (f) => !!f.hidden || (f.k === 'adder' && UNDER.includes(f.st)), shelled = (f) => (f.k === 'potcrab' ? !SOFT.includes(f.st) : f.k === 'baroness' ? !!f.high : f.hard ? true : rolls(f) && f.st === 'strike');

/** yard: { x, z, wide, deep, dry(x, z), springs: [[coat, x, z, reach]] } is where it happens */
export function begin(place, yard, at) {
  const W = Math.round(yard.wide / CELL), H = Math.round(yard.deep / CELL), s = body({ ...at, y: place.top(at.x, at.z) }); s.safe = [s.x, s.z, s.y];
  const g = { place, yard, s, W, H, dry: new Uint8Array(W * H), fire: new Float32Array(W * H), ash: new Float32Array(W * H), honey: new Float32Array(W * H), wet: new Float32Array(W * H), live: new Set(), shots: [], full: FULL, foes: [], hearts: [], sheep: [], news: [], hp: FULL, safe: 0, coat: null, act: null, combo: 0, since: 9, queue: null, asked: 0, charge: 0, ready: false, still: 0, kx: 0, kz: 0, out: 0, tick: 0, seed: 91, id: 1, wave: null, sword: 'wooden', immortal: false, dodged: 0, time: 0, perks: { claw: 0, tail: 0, scarf: 0, sleeve: 0, feast: 0, padded: 0 }, harsh: false };
  for (let k = 0; k < W * H; k++) { const [x, z] = spot(g, k); g.dry[k] = yard.dry(x, z) && place.wet(x, z, place.land.height(x, z)) < -0.1 ? 1 : 0; } return g;
}
export const spot = (g, k) => [g.yard.x - g.yard.wide / 2 + ((k % g.W) + 0.5) * CELL, g.yard.z - g.yard.deep / 2 + (Math.floor(k / g.W) + 0.5) * CELL];
const chance = (g) => (g.seed = (g.seed * 16807) % 2147483647) / 2147483647, angle = (a, b) => Math.atan2(b.z - a.z, b.x - a.x), apart = (a, b) => Math.hypot(b.x - a.x, b.z - a.z), alive = (f) => f.st !== 'dead' && f.st !== 'beaten';

/** more: { times: health, plus: extra half hearts a hit, champ: its name } makes a tougher one */
export function bring(g, k, x, z, more) {
  if (x === undefined) for (let i = 0; i < 60; i++) { const a = chance(g) * 6.283, d = 5.5 + chance(g) * 3.5; x = g.s.x + Math.cos(a) * d; z = g.s.z + Math.sin(a) * d; if (inside(g, x, z) && open(g, x, z)) break; if (i > 40) { x = g.yard.x + (chance(g) - 0.5) * 8; z = g.yard.z + (chance(g) - 0.5) * 6; } }
  const f = { id: g.id++, k, x, z, y: g.place.top(x, z), vx: 0, vz: 0, face: angle({ x, z }, g.s), hp: FOES[k].hp, most: FOES[k].hp, st: 'arrive', t: 0, burn: 0, tick: 0, lid: k === 'guard', wait: chance(g) * 0.8, side: chance(g) < 0.5 ? 1 : -1, pace: 0, ran: 0, wetAt: -9 }; f.safe = [x, z, f.y]; if (more) { const F = FOES[k], c = more.champ; f.hp = f.most = Math.round(F.hp * (more.times ?? 1)); if (more.plus || c) f.own = { ...F, hits: F.hits + (more.plus ?? 0), ...(c ? { reach: F.reach * 1.3, from: F.from * 1.15, r: F.r * 1.45, light: F.light * 0.3, rest: F.rest * 0.8, sight: Math.max(8, F.sight ?? 7), steady: true } : {}) }; if (c) { f.champ = c; f.big = F.r < 0.3 ? 2.1 : 1.6; } } g.foes.push(f); g.news.push(['arrive', x, f.y, z, k]); return f;
}
const inside = (g, x, z, m = 1.5) => Math.abs(x - g.yard.x) < g.yard.wide / 2 - m && Math.abs(z - g.yard.z) < g.yard.deep / 2 - m;
const open = (g, x, z) => { const y = g.place.land.height(x, z), p = { x, z, y, up: false }; if (g.place.shut(x, z, y) > -0.1 || g.place.wet(x, z, y) > -0.05) return false; g.place.bump(p); return Math.hypot(p.x - x, p.z - z) < 0.02; };
export const refill = (g) => { g.hp = g.full; }, clear = (g) => { g.foes.length = 0; g.shots.length = 0; g.hearts.length = 0; g.wave = null; };
export function waves(g) { clear(g); refill(g); g.wave = { n: 0, rest: 1.2, start: g.time, best: g.wave?.best }; }

/**
 * One slice of time. push is the stick; hits is what's just been pressed: { sword, tail, roll }; holding is true while the
 * sword button is down; aim is a direction to face when attacking, if there's a mouse.
 */
export function step(g, push, hits, holding, aim, move, feel) {
  const dt = SLICE, s = g.s; g.time += dt; if (hits.sword) { g.asked = 0.15; g.queue = 'sword'; } else if (hits.tail) { g.asked = 0.15; g.queue = 'tail'; } if (hits.roll) g.rollAsked = 0.15; if (hits.sling) g.slung = 0.15; g.slung = Math.max(0, (g.slung ?? 0) - dt); g.wound = Math.max(0, (g.wound ?? 0) - dt); if (g.popped > 0 && (g.popped -= dt) <= 0 && g.perks.bubble) g.news.push(['blown2', s.x, s.y, s.z]);
  if (g.still > 0) { g.still -= dt; return; }
  g.asked = Math.max(0, g.asked - dt); g.safe = Math.max(0, g.safe - dt); g.since += dt; if (g.coat && (g.coat.left -= dt) <= 0) shed(g);
  if (g.out > 0) { g.out -= dt; walk(s, { x: 0, z: 0 }, false, move, g.place); if (g.out <= 0) { g.out = 0; g.hp = g.full; g.safe = 2; g.stung = true; g.news.push(['up', s.x, s.y, s.z]); if (g.wave) { g.foes.length = 0; g.wave.rest = 1; g.wave.again = true; } } world(g, dt, feel); return; }

  // ---- What he's doing
  const speed = feel.quick; if (g.act) { const a = g.act; a.t += dt * speed; if (a.kind === 'sword' || a.kind === 'spin') { if (!a.done && a.t >= LANDS) { a.done = true; swing(g, a, feel); } } else if (a.kind === 'tail' && !a.done && a.t >= 0.12) { a.done = true; swish(g, feel); } if (a.t >= a.long) { g.act = null; g.since = 0; } }
  const busy = g.act && g.act.t < g.act.long * 0.72;
  if (g.asked > 0 && !busy && !s.rolling && !s.up) { const kind = g.queue; g.asked = 0; turnTo(g, push, aim, kind === 'tail' ? feel.tail : feel.reach); if (kind === 'sword') { const n = g.act?.kind === 'sword' || (g.since < 0.28 && g.last === 'sword') ? (g.combo + 1) % 3 : 0; g.combo = n; g.act = { kind: 'sword', n, t: 0, long: TIMES[n] }; g.news.push(['swing', s.x, s.y, s.z, n]); g.charge = 0; g.ready = false; } else { g.act = { kind: 'tail', t: 0, long: 0.36 }; g.news.push(['swish', s.x, s.y, s.z, g.coat?.kind]); } g.last = kind; }
  if (g.slung > 0 && g.sling && !g.wound && !busy && !s.rolling && !s.up) { g.slung = 0; fling(g, push, aim); }
  // Holding the button charges a spin
  if (holding && !s.rolling && !g.act) { const was = g.ready; g.charge += dt; g.ready = g.charge >= feel.hold; if (g.ready && !was) g.news.push(['ready', s.x, s.y, s.z]); } else if (!holding) { if (g.ready && !g.act && !s.rolling) { g.act = { kind: 'spin', t: 0, long: 0.5 }; g.news.push(['spin', s.x, s.y, s.z]); } g.charge = 0; g.ready = false; }
  // Moving. He plants his feet to swing, steps in, and can always roll out of it
  let p = push; const face = s.face, roll = g.rollAsked > 0; g.rollAsked = Math.max(0, (g.rollAsked ?? 0) - dt); if (g.act) p = { x: push.x * (g.act.kind === 'spin' ? 0.55 : 0.18), z: push.z * (g.act.kind === 'spin' ? 0.55 : 0.18) }; else if (g.charge > 0.18) p = { x: push.x * 0.6, z: push.z * 0.6 }; else if (g.aiming) p = { x: push.x * 0.4, z: push.z * 0.4 };
  const k = cell(g, s.x, s.z); if (k >= 0 && g.honey[k] > 0 && g.coat?.kind !== 'honey' && !s.rolling) p = { x: p.x * 0.5, z: p.z * 0.5 };
  const before = !!s.rolling; if (roll && !g.out) { g.rollAsked = 0; } walk(s, p, roll, move, g.place); if (s.rolling && g.perks.heels && k >= 0 && !g.bare?.[k] && !(g.fire[k] > 0) && g.foes.some((f) => alive(f) && f.st !== 'idle' && apart(s, f) < 7)) { g.live.add(k); g.fire[k] = 1.7; g.news.push(['light', s.x, s.y, s.z]); } if (s.rolling && !before) { g.act = null; g.charge = 0; g.ready = false; g.rolledAt = g.time; } if ((g.act || g.charge > 0.18) && !s.rolling) s.face = g.act ? face : s.face; if (g.aiming && !g.act && !s.rolling && aim !== undefined && aim !== null) s.face = aim;
  if (g.act?.kind === 'sword' && g.act.t < 0.11 && !s.rolling) { const v = (feel.lunge * (g.act.n === 2 ? 1.5 : 1)) / (0.11 / speed); slide(g, s, Math.cos(face) * v * dt, Math.sin(face) * v * dt); }
  if (Math.abs(g.kx) + Math.abs(g.kz) > 0.05) { slide(g, s, g.kx * dt, g.kz * dt); const q = Math.exp(-9 * dt); g.kx *= q; g.kz *= q; }
  if (g.yard.fence !== false) { s.x = Math.max(g.yard.x - g.yard.wide / 2 + 0.6, Math.min(g.yard.x + g.yard.wide / 2 - 0.6, s.x)); s.z = Math.max(g.yard.z - g.yard.deep / 2 + 0.6, Math.min(g.yard.z + g.yard.deep / 2 - 0.6, s.z)); }
  if (g.place.lava && !(g.safe > 0)) for (let i = 0; i < 8; i++) { const x = s.x + Math.cos(i * 0.785) * 0.48, z = s.z + Math.sin(i * 0.785) * 0.48; if (g.place.lava(x, z)) { g.news.push(['alight', s.x, s.y, s.z]); hurt(g, 1, x, z, feel, true); break; } }
  if (k >= 0 && g.fire[k] > 0 && g.coat?.kind !== 'fire' && !s.rolling && !g.perks.heels) hurt(g, 1, s.x - s.vx, s.z - s.vz, feel, true); if (g.coat && g.place.wet(s.x, s.z, s.y) > 0.05) { if (g.coat.kind === 'fire') { g.news.push(['fizz', s.x, s.y, s.z]); shed(g); } else if (g.coat.kind === 'honey') shed(g); else if (g.coat.kind === 'spark') { shed(g); hurt(g, 1, s.x, s.z + 1, feel, true); g.news.push(['zap', s.x, s.y, s.z]); } }
  world(g, dt, feel);
}
const slide = (g, s, x, z) => { s.x += x; s.z += z; g.place.bump(s); }, shed = (g) => { g.coat = null; g.news.push(['shed', g.s.x, g.s.y, g.s.z]); };

/** One acorn. It goes where he's facing, with a gentle pull towards anything worth hitting, and carries whatever's on his tail */
function fling(g, push, aim) {
  const s = g.s, S = SLING; if (aim !== undefined && aim !== null) s.face = aim; else if (Math.hypot(push.x, push.z) > 0.2) s.face = Math.atan2(push.z, push.x); s.face = wrap(s.face + pull(g)); const c = g.coat?.kind; g.act = { kind: 'sling', t: 0, long: 0.24 }; g.last = 'sling'; g.wound = S.again; g.charge = 0; g.ready = false;
  const a = s.face; g.shots.push({ x: s.x + Math.cos(a) * 0.45, z: s.z + Math.sin(a) * 0.45, y: s.y + 0.85, vx: Math.cos(a) * S.fast, vz: Math.sin(a) * S.fast, t: 0, by: 'fox', acorn: true, coat: c, dmg: S.dmg * (g.perks.strap ? 2 : 1), id: g.id++ }); g.news.push(['fling', s.x, s.y + 0.85, s.z, c]); if (g.coat && --g.coat.n <= 0) shed(g);
}
/** How far to turn to line up with the nearest thing to the way he's facing */
export function pull(g) { const s = g.s; let best = 0, d0 = 0.3; for (const q of [...g.foes.filter((f) => alive(f) && !under(f)), ...(g.targets?.() ?? [])]) { const d = apart(s, q); if (d > 12.5 || d < 0.4) continue; const off = wrap(angle(s, q) - s.face); if (Math.abs(off) < d0) { d0 = Math.abs(off); best = off; } } return best; }

/** Faces the pointer, or the way he's pushed, with a gentle pull towards the nearest enemy */
function turnTo(g, push, aim, reach) { const s = g.s; if (aim !== undefined && aim !== null) s.face = aim; else if (Math.hypot(push.x, push.z) > 0.2) s.face = Math.atan2(push.z, push.x); let best, d0 = reach + 1.1; for (const f of g.foes) { if (!alive(f) || under(f)) continue; const d = apart(s, f), off = Math.abs(wrap(angle(s, f) - s.face)); if (d < d0 && off < (aim === undefined || aim === null ? 0.95 : 0.44)) { d0 = d; best = f; } } if (best) { const off = wrap(angle(s, best) - s.face), most = aim === undefined || aim === null ? 0.8 : 0.44; s.face = wrap(s.face + Math.max(-most, Math.min(most, off))); } }

function swing(g, a, feel) {
  const s = g.s, spin = a.kind === 'spin', reach = spin ? feel.reach * 1.35 : feel.reach, end = spin || a.n === 2, dmg = SWORDS[g.sword][spin ? 3 : a.n] + g.perks.claw; g.onSwing?.(a, spin, reach); if (g.perks.beam && !spin && a.n === 2 && g.hp >= g.full) { g.shots.push({ x: s.x + Math.cos(s.face) * 0.6, z: s.z + Math.sin(s.face) * 0.6, y: s.y + 0.8, vx: Math.cos(s.face) * 15, vz: Math.sin(s.face) * 15, t: 0, by: 'fox', beam: true, dmg: 4, id: g.id++ }); g.news.push(['beam', s.x, s.y + 0.8, s.z]); } let any = false, clang = false;
  for (const f of g.foes) { if (!alive(f) || under(f) || f.st === 'arrive' && f.t < 0.2) continue; const d = apart(s, f) - of(f).r; if (d > reach || (!spin && d > 0.15 && Math.abs(wrap(angle(s, f) - s.face)) > ARC) || Math.abs(f.y - s.y) > 1) continue; if (strike(g, f, dmg, { x: s.x, z: s.z, end, feel })) any = true; else clang = true; }
  for (const q of g.shots) if (q.by !== 'fox' && Math.hypot(q.x - s.x, q.z - s.z) < reach + 0.35 && (spin || Math.abs(wrap(angle(s, q) - s.face)) < 1.3)) { bat(g, q); clang = true; }
  // Long grass falls to a sword too
  each(g, s.x, s.z, reach, (k, off) => { if ((spin || Math.abs(wrap(off - s.face)) < ARC) && g.dry[k] && !g.ash[k] && !g.fire[k]) { g.ash[k] = 14; g.live.add(k); const [x, z] = spot(g, k); g.news.push(['cut', x, s.y, z]); if (chance(g) < 0.012) g.hearts.push({ x, z, y: s.y, t: 0 }); } });
  if (any || clang) { g.still = feel.freeze * (end && any ? 1.8 : 1); g.news.push([clang && !any ? 'clang' : 'freeze', s.x, s.y, s.z, end]); if (clang && !any) { g.kx = -Math.cos(s.face) * 4; g.kz = -Math.sin(s.face) * 4; } }
}
const each = (g, x, z, reach, fn) => { const n = Math.ceil(reach / CELL); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const k = cell(g, x + i * CELL, z + j * CELL); if (k < 0) continue; const [a, b] = spot(g, k), d = Math.hypot(a - x, b - z); if (d <= reach) fn(k, Math.atan2(b - z, a - x), d); } };

/** Gives true if it got through */
export function strike(g, f, dmg, { x, z, end = false, through = false, feel, soft = false }) {
  if (f.st === 'beaten') return false;
  const F = of(f), from = Math.atan2(z - f.z, x - f.x), front = Math.cos(wrap(from - f.face)) > 0.3; if (f.st === 'pile') { f.st = 'dead'; f.t = 0; g.news.push(['gone', f.x, f.y, f.z, f.k]); reward(g, f); return true; }
  const push = feel.knock * F.light * (end ? 9 : 5.5); if (((f.lid && front && !['stuck', 'stun', 'slip', 'open'].includes(f.st)) || shelled(f)) && !through) { f.vx -= Math.cos(from) * push * 0.6; f.vz -= Math.sin(from) * push * 0.6; g.news.push(['block', f.x + Math.cos(from) * 0.5, f.y + 0.7, f.z + Math.sin(from) * 0.5, f.id]); f.knocked = true; if (f.live) hurt(g, 1, f.x, f.z, feel, true); if (end && !rolls(f) && !F.brain) { f.st = 'open'; f.t = 0; f.token = false; g.news.push(['open', f.x, f.y, f.z, f.k]); } return false; }
  if (f.st === 'slip' || f.st === 'open') dmg = Math.ceil(dmg * 1.5); f.hp -= dmg / feel.health; f.hit = g.time; g.news.push(['hit', f.x, f.y + 0.6, f.z, f.k, dmg, f.id, end]); if (!soft) { f.vx -= Math.cos(from) * push; f.vz -= Math.sin(from) * push; }
  if (f.st === 'idle' || f.st === 'see' || f.st === 'back') { f.st = 'come'; f.t = 0; f.wait = 0.3; }
  if (f.k === 'dummy') { f.hp = f.most; return true; } if (f.hp <= 0) { f.token = false; if (f.k === 'rattler') { f.st = 'pile'; f.t = 0; f.burn = 0; g.news.push(['pile', f.x, f.y, f.z, f.k]); } else if (F.stays) { /* stays where it fell, as it's got something to say */ f.hp = 0; f.st = 'beaten'; f.t = 0; f.high = false; g.news.push(['beaten', f.x, f.y, f.z]); reward(g, f); for (const q of g.foes) if (q !== f && q.room === f.room && q.st !== 'dead') { q.st = 'dead'; q.t = 0; g.news.push(['gone', q.x, q.y, q.z, q.k]); } g.shots.length = 0; } else { f.st = 'dead'; f.t = 0; g.news.push(['gone', f.x, f.y, f.z, f.k]); reward(g, f); } }
  else if (!soft && !F.steady && !['stuck', 'stun', 'slip'].includes(f.st) && (f.k !== 'guard' || end || !front)) { f.st = 'hurt'; f.t = 0; f.token = false; } return true;
}
const reward = (g, f) => { g.news.push(['spoils', f.x, f.y, f.z, f.k, f.most, f.champ]); if (chance(g) < (f.most >= 10 ? 0.6 : 0.3) && g.hp < g.full) g.hearts.push({ x: f.x, z: f.z, y: f.y, t: 0 }); };

// ---- The tail
export function dip(g) { const s = g.s; let best, d0 = 99; const look = (kind, x, z, r) => { const d = Math.hypot(x - s.x, z - s.z); if (d < r && d < d0) { d0 = d; best = kind; } }; for (const [k, x, z, r] of g.yard.springs) if (Math.abs(x - s.x) < 5) look(k, x, z, r); for (const q of g.sheep) look('spark', q.x, q.z, 1.5); for (const q of g.trails ?? []) look('soul', q.x, q.z, 1.7); each(g, s.x, s.z, 1, (k, a, d) => { if (g.fire[k] > 0 && d < d0) { d0 = d; best = 'fire'; } }); if (!best) for (let i = 0; i < 10; i++) { const x = s.x + Math.cos(i * 0.628) * 0.95, z = s.z + Math.sin(i * 0.628) * 0.95; if (g.place.land.level(x, z) > g.place.land.height(x, z) + 0.06) return g.place.lava?.(x, z) ? 'fire' : 'water'; } return best; }
function swish(g, feel) {
  const s = g.s, from = dip(g); if (from && (g.coat?.kind !== from || g.coat.n < COATS[from].swishes + g.perks.tail * 2)) { const fresh = g.coat?.kind !== from; g.coat = { kind: from, n: COATS[from].swishes + g.perks.tail * 2, left: COATS[from].lasts }; g.news.push(['dip', s.x, s.y, s.z, from]); if (fresh) return; }
  const c = g.coat?.kind, reach = feel.tail; g.onSwish?.(c, reach); let any = false; if (c) { each(g, s.x, s.z, reach, (k, off, d) => { if (d > 0.5 && Math.abs(wrap(off - s.face)) < 1.22) paint(g, k, c); }); if (--g.coat.n <= 0) shed(g); }
  for (const f of g.foes) { if (!alive(f) || under(f) || apart(s, f) - of(f).r > reach || Math.abs(wrap(angle(s, f) - s.face)) > 1.22) continue; if (c) { const got = strike(g, f, 1, { x: s.x, z: s.z, feel, through: c === 'spark' && !f.hard }); any ||= got; if (got || f.hard || c === 'honey' || c === 'fire') coat(g, f, c, feel); } else { const a = angle(s, f), v = 8 * of(f).light * feel.knock; f.vx += Math.cos(a) * v; f.vz += Math.sin(a) * v; if (!['stuck', 'stun', 'slip', 'pile'].includes(f.st) && !of(f).steady && of(f).light > 0.9) { f.st = 'hurt'; f.t = 0; f.token = false; } g.news.push(['shove', f.x, f.y + 0.4, f.z]); } }
  for (const q of g.shots) if (!c && q.by !== 'fox' && Math.hypot(q.x - s.x, q.z - s.z) < reach + 0.2) bat(g, q); if (any) g.still = feel.freeze * 0.8;
}
/** Sends something that was thrown at him straight back */
function bat(g, q) { const o = g.foes.find((f) => f.id === q.by && alive(f)), a = o ? angle(q, o) : g.s.face; q.by = 'fox'; q.vx = Math.cos(a) * 15; q.vz = Math.sin(a) * 15; q.t = 0; g.news.push(['back', q.x, q.y, q.z]); }
function paint(g, k, c) { if (g.bare?.[k]) return; g.live.add(k); if (c === 'fire') light(g, k); else if (c === 'water') { g.wet[k] = 12; g.honey[k] = 0; if (g.fire[k]) { g.fire[k] = 0; const [x, z] = spot(g, k); g.news.push(['steam', x, g.s.y, z]); } } else if (c === 'honey') { g.honey[k] = 12; g.fire[k] = 0; } }
export function light(g, k) { if (g.dry[k] && !g.ash[k] && !g.wet[k] && !g.fire[k] && !g.honey[k]) { g.fire[k] = 1.7; g.live.add(k); const [x, z] = spot(g, k); g.news.push(['light', x, g.place.land.height(x, z), z]); return true; } return false; }
export function coat(g, f, c, feel) {
  if (!alive(f) || f.st === 'pile' || under(f) || (f.k === 'baroness' && (f.high || c === 'fire' || c === 'honey' && f.st === 'stuck'))) return; if (of(f).brain && f.k !== 'baroness') { f.coated = c; return; } if (c === 'fire' && f.k === 'cinder') return; if (c === 'water' && (f.k === 'cinder' || of(f).damp)) { if (strike(g, f, 6, { x: g.s.x, z: g.s.z, through: true, feel }) && alive(f)) { f.st = 'stun'; f.t = 0; f.token = false; } g.news.push(['steam', f.x, f.y + 0.5, f.z]); return; } if (c === 'fire') { if (f.k !== 'dummy' || true) { f.burn = 3; f.tick = 0.5; f.hot = 0; if (f.k === 'jackdaw' || f.k === 'hornet') { f.st = 'panic'; f.t = 0; f.token = false; } g.news.push(['alight', f.x, f.y, f.z, f.id]); } }
  else if (c === 'water') { f.burn = 0; f.wetAt = g.time; } else if (c === 'honey') { f.st = 'stuck'; f.t = 0; f.token = false; f.vx = f.vz = 0; g.news.push(['glued', f.x, f.y, f.z, f.id]); }
  else if (c === 'spark') { const wet = (q) => g.time - q.wetAt < 8 || g.wet[cell(g, q.x, q.z)] > 0, hitBy = new Set([f]); let from = f; stun(g, f, wet(f) ? 3 : 0, feel); for (let i = 0; i < (wet(f) ? 6 : 2); i++) { let next, d0 = 4.2; for (const q of g.foes) { if (!alive(q) || q.st === 'pile' || under(q) || hitBy.has(q)) continue; const d = apart(from, q); if (d < d0) { d0 = d; next = q; } } if (!next) break; hitBy.add(next); g.news.push(['bolt', from.x, from.y + 0.7, from.z, next.x, next.y + 0.7, next.z]); stun(g, next, wet(next) ? 6 : 3, feel); from = next; } }
}
function stun(g, f, dmg, feel) { if (dmg) strike(g, f, dmg, { x: g.s.x, z: g.s.z, through: true, feel, soft: true }); if (alive(f) && f.st !== 'pile') { f.st = 'stun'; f.t = 0; f.token = false; g.news.push(['zap', f.x, f.y, f.z, f.id]); } }

export function hurt(g, n, x, z, feel, always) {
  const s = g.s; if (g.safe > 0 || g.out > 0) return false; if (s.rolling && !always) { if (g.time - g.dodged > 0.5) { g.dodged = g.time; g.news.push(['dodge', s.x, s.y, s.z]); } return false; } if (n && g.perks.bubble && !(g.popped > 0)) { g.popped = BUBBLE; g.safe = 0.9 + g.perks.scarf; const a = Math.atan2(s.z - z, s.x - x); g.kx = Math.cos(a) * 6; g.kz = Math.sin(a) * 6; g.news.push(['popped', s.x, s.y + 0.8, s.z]); return true; } const lose = Math.max(n ? 1 : 0, Math.round(n * feel.hurt) - g.perks.padded); g.safe = 0.9 + g.perks.scarf; g.stung = true; g.act = null; g.charge = 0; g.ready = false; const a = Math.atan2(s.z - z, s.x - x); g.kx = Math.cos(a) * 9; g.kz = Math.sin(a) * 9; if (!g.immortal) g.hp -= lose; g.still = feel.freeze * 1.2; g.news.push(['ouch', s.x, s.y + 0.8, s.z, lose]); if (g.perks.padded) g.news.push(['padded', s.x, s.y + 0.9, s.z]); if (g.perks.sleeve && !always) for (const f of g.foes) if (alive(f) && !under(f) && apart(s, f) < 2.4) strike(g, f, 3, { x: s.x, z: s.z, through: true, feel, soft: true }); if (g.hp <= 0) { g.hp = 0; g.out = 1.7; g.coat = null; g.news.push(['down', s.x, s.y, s.z]); } return true;
}

// ---- Everything else
function world(g, dt, feel) {
  const s = g.s, tokens = () => g.foes.filter((f) => f.token && alive(f)).length; if ((g.tick -= dt) <= 0) { g.tick = 0.25; const next = []; for (const k of g.live) if (g.fire[k] > 0) for (const q of [k - 1, k + 1, k - g.W, k + g.W]) if (q >= 0 && q < g.fire.length && Math.abs((q % g.W) - (k % g.W)) < 2 && g.dry[q] && chance(g) < 0.35) next.push(q); for (const q of next) light(g, q); }
  for (const k of g.live) { if (g.fire[k] > 0 && (g.fire[k] -= dt) <= 0) { g.fire[k] = 0; g.ash[k] = 16; } if (g.ash[k] > 0) g.ash[k] = Math.max(0, g.ash[k] - dt); if (g.honey[k] > 0) g.honey[k] = Math.max(0, g.honey[k] - dt); if (g.wet[k] > 0) g.wet[k] = Math.max(0, g.wet[k] - dt); if (!g.fire[k] && !g.ash[k] && !g.honey[k] && !g.wet[k]) g.live.delete(k); }
  for (const h of g.hearts) { h.t += dt; if (h.t > 0.35 && Math.hypot(h.x - s.x, h.z - s.z) < 0.8 && g.hp < g.full && !g.out) { h.t = 99; g.hp = Math.min(g.full, g.hp + (g.perks.feast ? 3 : 2)); g.news.push(['heart', s.x, s.y, s.z]); } } g.hearts = g.hearts.filter((h) => h.t < 14);
  for (const q of g.shots) { if (g.frozen > 0 && q.by !== 'fox') continue; q.t += dt; q.x += q.vx * dt; q.z += q.vz * dt; const h = g.place.floor(q.x, q.z, s.y); let gone = q.t > (q.acorn ? SLING.long : q.beam ? 0.5 : q.slab ? 2.6 : 1.6) || h > q.y; if (!q.acorn) q.y += (Math.max(h, s.y - 0.6) + 0.75 - q.y) * Math.min(1, dt * 6); const p = { x: q.x, z: q.z, y: h, up: true, vy: 0 }; (g.place.knock ?? g.place.bump)(p, !!q.acorn); if (Math.hypot(p.x - q.x, p.z - q.z) > 0.02) gone = true; if (q.by === 'fox') { if (g.onShot?.(q)) gone = true; else for (const f of g.foes) if (alive(f) && !under(f) && Math.hypot(f.x - q.x, f.z - q.z) < of(f).r + 0.3) { if (q.slab && f.k === 'baroness') f.slabbed = true; if (q.hour) f.houred = true; strike(g, f, q.dmg ?? 6, { x: q.x - q.vx, z: q.z - q.vz, through: !f.hard && (!q.acorn || f.k !== 'guard'), feel }); if (q.coat) coat(g, f, q.coat, feel); gone = true; break; } } else if (Math.hypot(s.x - q.x, s.z - q.z) < 0.5 && Math.abs(s.y + 0.75 - q.y) < 1.2) { if (hurt(g, 1, q.x - q.vx, q.z - q.vz, feel)) gone = true; } if (gone) { q.t = 99; g.news.push(['splat', q.x, q.y, q.z, q.acorn ? 'acorn' : q.slab ? 'wax' : q.spark ? 'spark' : q.sand ? 'sand' : q.beam ? 'beam' : q.coal ? 'coal' : q.note ? 'note' : q.plume ? 'plume' : q.hour ? 'hour' : 'snow']); } } if (g.shots.length) g.shots = g.shots.filter((q) => q.t < 90);
  for (const f of g.foes) foe(g, f, dt, feel, tokens); g.foes = g.foes.filter((f) => f.st !== 'dead' || f.t < 0.6);
  // Nobody stands on top of anybody
  for (let i = 0; i < g.foes.length; i++) { const a = g.foes[i]; if (!alive(a) || a.st === 'pile' || under(a)) continue; for (let j = i + 1; j < g.foes.length; j++) { const b = g.foes[j]; if (!alive(b) || b.st === 'pile' || under(b)) continue; const d = apart(a, b) || 0.01, r = of(a).r + of(b).r + 0.12; if (d < r) { const q = ((r - d) / d) * 0.5, x = (b.x - a.x) * q, z = (b.z - a.z) * q; if (a.k !== 'dummy') { a.x -= x; a.z -= z; } if (b.k !== 'dummy') { b.x += x; b.z += z; } } } if (!s.rolling && !g.out) { const d = apart(a, s) || 0.01, r = of(a).r + 0.27; if (d < r) { const q = (r - d) / d, w = a.k === 'guard' || a.k === 'dummy' ? 1 : 0.5, x = (s.x - a.x) * q, z = (s.z - a.z) * q; s.x += x * w; s.z += z * w; if (w < 1) { a.x -= x * 0.5; a.z -= z * 0.5; } g.place.bump(s); } } }
  const w = g.wave; if (w && !g.out) { if (w.rest > 0) { if ((w.rest -= dt) <= 0) { for (const k of WAVES[w.n]) bring(g, k); w.on = true; g.news.push(['wave', s.x, s.y, s.z, w.n]); } } else if (w.on && !g.foes.some(alive)) { w.on = false; if (++w.n >= WAVES.length) { g.wave = null; g.won = g.time - w.start; g.news.push(['won', s.x, s.y, s.z, g.won]); } else { w.rest = 2; g.news.push(['cleared', s.x, s.y, s.z, w.n]); } } }
}
function foe(g, f, dt, feel, tokens) {
  const F = of(f), s = g.s; f.t += dt; if (f.st === 'dead' || f.st === 'beaten' || f.st === 'leave') return; /* time's stopped for everybody but him, or it isn't this one's turn to move */ if (g.frozen > 0 || (F.beat && f.st !== 'arrive' && (g.time / F.beat[0] + F.beat[1]) % 1 > 0.52)) { f.t -= dt; f.pace = 0; if (g.frozen > 0) f.hard = false; return; } const ox = f.x, oz = f.z, d = apart(f, s), to = angle(f, s), k = F.fly ? -1 : cell(g, f.x, f.z), glue = k >= 0 && g.honey[k] > 0; let go = 0, way = to; const face = (a, rate = F.turn) => { const q = wrap(a - f.face), m = rate * dt; f.face = wrap(f.face + Math.max(-m, Math.min(m, q))); };
  if (f.burn > 0) { f.burn -= dt; f.hot = (f.hot ?? 0) + dt; if ((f.tick -= dt) <= 0) { f.tick = 0.5; strike(g, f, f.k === 'snowman' ? 3 : 1, { x: s.x, z: s.z, through: true, soft: true, feel }); } if (f.lid && f.hot > 1) { f.lid = false; g.news.push(['lid', f.x, f.y, f.z, f.id]); } if (k >= 0) light(g, k); for (const q of g.foes) if (q !== f && q.k === 'jackdaw' && alive(q) && !(q.burn > 0) && apart(f, q) < 0.8) coat(g, q, 'fire', feel); if (f.burn <= 0 && f.st === 'panic') { f.st = 'come'; f.t = 0; } if (!alive(f) || f.st === 'pile') return; } else if (k >= 0 && g.fire[k] > 0 && f.st !== 'pile' && f.k !== 'dummy') coat(g, f, 'fire', feel);
  if (f.k === 'dummy') { f.vx = f.vz = 0; return; } if (F.brain) { F.brain(g, f, dt, feel, { hurt, chance, bring }); return; }
  if (k >= 0 && under(f) && (g.wet[k] > 0 || glue)) { f.st = 'open'; f.t = 0; f.token = false; g.news.push(['dig', f.x, f.y, f.z, f.id]); }
  if (k >= 0 && g.wet[k] > 0 && f.k !== 'cinder' && f.pace > 1.2 && !(f.slipped > g.time) && ['come', 'panic', 'strike'].includes(f.st)) { f.slipped = g.time + 4; f.st = 'slip'; f.t = 0; f.token = false; const v = Math.max(3, f.pace); f.vx += Math.cos(f.face) * v; f.vz += Math.sin(f.face) * v; g.news.push(['slip', f.x, f.y, f.z]); }
  switch (f.st) {
    case 'idle': { const still = f.k === 'sporeling' || f.k === 'snowman'; if (d < (F.sight ?? 7) && Math.abs(f.y - s.y) < 2.5 && !g.out && !g.haven?.(s.x, s.z)) { f.st = 'see'; f.t = 0; g.news.push(['see', f.x, f.y, f.z, f.k, f.id]); for (const q of g.foes) if (q !== f && q.st === 'idle' && q.camp === f.camp && !(q.k === 'sporeling' || q.k === 'snowman')) { q.st = 'see'; q.t = -0.15 - chance(g) * 0.3; } break; } if (still) break; if ((f.wait -= dt) < 0) { if (!f.to) { const a = chance(g) * 6.283, r = 0.6 + chance(g) * 2; f.to = [f.home[0] + Math.cos(a) * r, f.home[1] + Math.sin(a) * r]; } const ex = f.to[0] - f.x, ez = f.to[1] - f.z; if (Math.hypot(ex, ez) < 0.3 || f.wait < -3) { f.to = null; f.wait = 0.8 + chance(g) * 2.5; } else { way = Math.atan2(ez, ex); go = 0.32; face(way, 5); } } break; }
    case 'see': face(to, 9); if (f.t > 0.45) { f.st = 'come'; f.t = 0; f.wait = 0.2 + chance(g) * 0.8; } break;
    case 'back': { const ex = f.home[0] - f.x, ez = f.home[1] - f.z; way = Math.atan2(ez, ex); face(way, 8); go = 0.9; if (Math.hypot(ex, ez) < 1.4 || f.t > 9) { f.st = 'idle'; f.t = 0; f.hp = f.most; f.lid = f.k === 'guard'; } else if (d < 4 && f.t > 1.5 && !g.haven?.(s.x, s.z) && Math.hypot(ex, ez) < 11) { f.st = 'come'; f.t = 0; } break; }
    case 'arrive': if (f.t > 0.55) { f.st = 'come'; f.t = 0; } break;
    case 'come': {
      f.wait -= dt; if (f.home && (g.out > 0 || d > 14 || Math.hypot(f.x - f.home[0], f.z - f.home[1]) > 16 || g.haven?.(s.x, s.z) || g.haven?.(f.x, f.z))) { f.st = 'back'; f.t = 0; f.token = false; break; } if (g.out > 0) { go = d < 4 ? -0.4 : 0; face(to); break; } const near = d < Math.max(5, F.from + 1); if (!f.token && near && f.wait <= 0 && tokens() < feel.together + (g.harsh ? 1 : 0)) f.token = true; if (f.token) { if (d <= F.from) { face(to, F.turn * 1.5); if (Math.abs(wrap(to - f.face)) < 0.35) { f.st = 'warn'; f.t = 0; g.news.push(['warn', f.x, f.y, f.z, f.k, f.id]); } } else { go = 1; } } else { const ring = F.ring ?? (f.k === 'guard' ? 2.9 : 3.5); if (F.ring && d < ring - 1.6) { way = to + 3.14; go = 0.9; } else if (d > ring + 0.5) go = 0.9; else { way = to + f.side * (1.57 + (d < ring - 0.4 ? 0.7 : 0)); go = f.k === 'guard' ? 0.35 : 0.5; if (chance(g) < 0.004) f.side *= -1; } face(d < 5 ? to : way); } if (f.token) face(to); break; }
    case 'warn': if (f.t < F.warn * feel.warn * 0.65) face(to, F.turn * 0.7); if (f.t >= F.warn * feel.warn * (g.harsh ? 0.86 : 1)) { f.st = 'strike'; f.t = 0; f.landed = false; if (f.k === 'snowman' || F.throws) g.shots.push({ coal: !!F.throws, x: f.x + Math.cos(f.face) * 0.6, z: f.z + Math.sin(f.face) * 0.6, y: f.y + 0.9, vx: Math.cos(to) * 9, vz: Math.sin(to) * 9, t: 0, by: f.id, id: g.id++ }); if (F.round && f.k !== 'cinder') g.news.push([f.k === 'adder' ? 'burst' : 'cloud', f.x, f.y, f.z, F.reach, f.k]); g.news.push(['lunge', f.x, f.y, f.z, f.k]); } break;
    case 'strike': { if (rolls(f)) { const v = F.dash, ax = f.x, az = f.z; f.x += Math.cos(f.face) * v * dt; f.z += Math.sin(f.face) * v * dt; const mx = f.x, mz = f.z; f.up = false; g.place.bump(f); f.spun = (f.spun ?? 0) + v * dt; if (Math.hypot(f.x - mx, f.z - mz) > v * dt * 0.6 || Math.hypot(f.x - ax, f.z - az) < v * dt * 0.3) { f.st = 'open'; f.t = -1.2; f.token = false; f.vx = -Math.cos(f.face) * 4; f.vz = -Math.sin(f.face) * 4; g.news.push(['crack', f.x, f.y, f.z, f.id]); break; } if (f.k === 'roller') { const o = g.foes.find((q) => q !== f && q.k === 'roller' && alive(q) && q.st !== 'open' && apart(q, f) < of(f).r + of(q).r + 0.2); if (o) { for (const [q, w] of [[f, 1], [o, -1]]) { q.st = 'open'; q.t = -2; q.token = false; q.vx = -Math.cos(f.face) * 4 * w; q.vz = -Math.sin(f.face) * 4 * w; } g.news.push(['crack', f.x, f.y, f.z, f.id]); g.news.push(['bump', f.x, f.y, f.z]); break; } } if (!f.landed && d < F.reach) f.landed = hurt(g, F.hits, f.x, f.z, feel); if (f.t > F.long) { f.st = 'rest'; f.t = 0; f.token = false; f.wait = 1 + chance(g); } break; }
      const long = F.long ?? 0.17; if (f.k === 'cinder') { if (f.t < long) { const v = (F.dash / long) * Math.min(1, Math.max(0, (d - 0.4) / 1.4)); f.x += Math.cos(f.face) * v * dt; f.z += Math.sin(f.face) * v * dt; } else if (!f.landed) { f.landed = true; g.news.push(['slam', f.x, f.y, f.z, F.reach]); each(g, f.x, f.z, F.reach, (q) => light(g, q)); if (d < F.reach) hurt(g, F.hits, f.x, f.z, feel); } if (f.t > long + 0.15) { f.st = 'rest'; f.t = 0; f.token = false; f.wait = 0.5 + chance(g); } break; } if (f.t < long) { const v = F.dash / long; f.x += Math.cos(f.face) * v * dt; f.z += Math.sin(f.face) * v * dt; } if (!f.landed && f.t > 0.05 && d < F.reach && (F.round || Math.abs(wrap(to - f.face)) < 1.05)) { f.landed = true; if (hurt(g, F.hits, f.x, f.z, feel) && f.k === 'guard') { g.kx *= 1.6; g.kz *= 1.6; } } if (f.t > long + 0.12) { f.st = 'rest'; f.t = 0; f.token = false; f.wait = 0.5 + chance(g) * 1.3; } break; }
    case 'rest': if (f.t > F.rest / feel.pace) { f.st = 'come'; f.t = 0; } break;
    case 'hurt': if (f.t > (f.k === 'guard' ? 0.35 : 0.3)) { f.st = 'come'; f.t = 0; f.wait = Math.max(f.wait, 0.25 + chance(g) * 0.4); } break;
    case 'open': if (f.t > 1.1) { f.st = 'come'; f.t = 0; } break;
    case 'stun': if (f.t > 1.5) { f.st = 'come'; f.t = 0; } break;
    case 'slip': if (f.t > 1.25) { f.st = 'come'; f.t = 0; } break;
    case 'stuck': if (f.t > 4) { f.st = 'come'; f.t = 0; if (f.lid) { f.lid = false; g.news.push(['lid', f.x, f.y, f.z, f.id]); } } break;
    case 'panic': way = to + 3.14 + Math.sin(g.time * 5 + f.id * 2) * 1.3; go = 1.5; face(way, 14); break;
    case 'pile': if (f.t > 4) { f.st = 'come'; f.t = 0; f.hp = f.most; f.wait = 0.8; g.news.push(['rise', f.x, f.y, f.z]); } f.vx *= 0.9; f.vz *= 0.9; break;
  }
  const v = go * F.speed * feel.pace * (glue ? 0.4 : 1); f.x += Math.cos(way) * v * dt + f.vx * dt; f.z += Math.sin(way) * v * dt + f.vz * dt; const q = Math.exp(-7 * dt); f.vx *= q; f.vz *= q; f.up = false; g.place.bump(f); if (!inside(g, f.x, f.z, 0.6)) { f.x = Math.max(g.yard.x - g.yard.wide / 2 + 0.6, Math.min(g.yard.x + g.yard.wide / 2 - 0.6, f.x)); f.z = Math.max(g.yard.z - g.yard.deep / 2 + 0.6, Math.min(g.yard.z + g.yard.deep / 2 - 0.6, f.z)); } f.y = g.place.floor(f.x, f.z, f.y); if (f.y < -2) { /* nothing with a health bar gets to hide down a hole */ if (F.fly) f.y = 0; else { [f.x, f.z] = f.sure ?? f.home ?? [f.x, f.z]; f.y = 0; f.vx = f.vz = 0; } } else if (!F.fly || !f.room) f.sure = [f.x, f.z]; const went = Math.hypot(f.x - ox, f.z - oz); f.pace = went / dt; f.ran += go ? went : 0;
}
