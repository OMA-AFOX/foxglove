// The demo: one night by the Stone Bridge. Seven hours of visitors, and a present from the fox's own satchel after each.
import { bring } from './fight.js';
import { CHAMPIONS, apply, fresh, take } from './journey.js';
const J = 'jackdaw', G = 'guard', R = 'rattler', H = 'hornet', K = 'conker';
/** at: the time on the clock, past midnight if it's over 24. come: who turns up, a group at a time; the next lot comes once there's only one left */
export const HOURS = [
  { at: 20, say: 'Eight o’clock', note: 'They’ve sent the young ones first', come: [[J, J], [J, J, J]] },
  { at: 22, say: 'Ten o’clock', note: 'That’s a bin lid. Hit it three times, or go round the back', come: [[G, J], [J, J, J], [G, J]] },
  { at: 24, say: 'Midnight', note: 'Some of the locals are getting up. Hit the bones too', come: [[R, R], [R, R, R], [R, R, J]] },
  { at: 25.5, say: 'Half past one', note: 'Somebody’s annoyed the hornets', come: [[H, H], [H, J, J], [H, H, H]] },
  { at: 27, say: 'Three o’clock', note: 'Two bin lids. Honey’s good for this', come: [[G, G], [R, R, H], [G, G, J]] },
  { at: 28.5, say: 'Half past four', note: 'It rolls. Stand in front of a wall, then don’t', come: [[K, H], [K, J, J], [K, G, H]] },
  { at: 29.5, say: 'Half past five', note: `${CHAMPIONS.reginald[0]} would like a word`, champ: 'reginald', come: [[J], [J, J, H], [J, J, J]] },
];
export const DAWN = 31.2;
/** What he can pick between hours. Each says what it does, in the demo's own words */
export const GIFTS = {
  thorn: ['Thorn', 'A proper sword. Every swing hurts half as much again'], ember: ['Emberthorn', 'A hotter sword. Twice what you started with'], petal: ['A new heart', 'One more heart, and all of them filled'], whet: ['Whetstone', 'Every swing does 1 more damage'], whet2: ['Finer whetstone', 'Every swing does 2 more damage'], brush: ['Tail brush', 'Your tail reaches further and holds 2 more swishes'], brush2: ['Better tail brush', 'Further still, and 4 more swishes'],
  springs: ['Springy boots', 'You run a fifth faster, and roll half as far again'], tunic: ['Padded tunic', 'Big hits hurt half a heart less'], scarf: ['Long scarf', 'After a knock, you’re safe for longer'], top: ['Spinning top', 'Hold the sword button half as long for a spin'], sleeve: ['Thorny sleeve', 'Anything that hits you gets hurt back'], feast: ['Second breakfast', 'Hearts heal you twice as much'],
};
const AFTER = { ember: 'thorn', whet2: 'whet', brush2: 'brush' };

/** g is a fight in the yard. feel and move are how he fights and walks, which presents can change */
export function makeNight(g, feel, move) {
  const base = { feel: { ...feel }, move: { ...move } }, mine = fresh(); mine.pockets = 9; let seed = 1 + Math.floor(Math.random() * 1e9); const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647, alive = () => g.foes.filter((f) => f.st !== 'dead'), tell = (what, ...rest) => g.news.push([what, g.s.x, g.s.y, g.s.z, ...rest]);
  /** Everyone's tougher as the night goes on, and hits harder after three */
  const send = (lot) => { for (const k of lot) bring(g, k, undefined, undefined, { times: 1 + night.n * 0.22, plus: night.n > 3 ? 1 : 0 }); };
  const night = {
    mine, n: 0, lot: 0, stage: 'wait', rest: 0, time: 0, tries: 1, gifts: [], hour: 19.4, get now() { return HOURS[night.n]; },
    seed(k) { seed = k; }, fit() { apply(mine, g, feel, move, base); },
    /** Starts hour n, or the same one again */
    begin(n = night.n) { night.n = n; night.lot = 0; feel.together = base.feel.together + (n > 3 ? 1 : 0); g.foes.length = g.shots.length = g.hearts.length = 0; Object.assign(g, { out: 0, act: null, still: 0, safe: 1, coat: null, wave: null }); night.stage = 'rest'; night.rest = 2.2; tell('hour', n); },
    again() { night.tries++; night.fit(); g.hp = g.full; night.begin(); },
    /** Three different things worth having. The first choice always has the sword in it */
    offer() { const has = (k) => mine.gear.has(k), can = Object.keys(GIFTS).filter((k) => (k === 'petal' ? mine.petals < 16 : !has(k) && (!AFTER[k] || has(AFTER[k])))), out = []; if (can.includes('thorn') && (night.n === 0 || roll() < 0.7)) out.push('thorn'); if (g.hp <= g.full / 2 && can.includes('petal')) out.push('petal'); while (out.length < 3) { const k = can[Math.floor(roll() * can.length)]; if (!out.includes(k)) out.push(k); } for (let i = 2; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; },
    take(k) { if (k === 'petal') mine.petals += 4; else take(mine, k); night.gifts.push(k); night.fit(); g.hp = k === 'petal' ? g.full : Math.min(g.full, g.hp + 2); night.begin(night.n + 1); },
    /** Call after every slice of the fight */
    tick(dt) {
      const goal = night.stage === 'won' ? DAWN : night.now.at; night.hour += (goal - night.hour) * (1 - Math.exp(-dt * (night.stage === 'won' ? 0.55 : 0.9))); if (g.out > 0 || night.stage === 'wait' || night.stage === 'gift' || night.stage === 'won') return; night.time += dt; const h = night.now;
      if (night.stage === 'rest') { if ((night.rest -= dt) <= 0) { night.stage = 'come'; night.lot = 0; if (h.champ) { const [, k, times] = CHAMPIONS[h.champ]; bring(g, k, undefined, undefined, { times: times * 1.6, champ: h.champ, plus: 1 }); } send(h.come[0]); } return; }
      const left = alive(), boss = left.find((f) => f.champ), more = night.lot < h.come.length - 1; if (more && (boss ? boss.hp < boss.most * (night.lot ? 0.38 : 0.72) : left.length <= 1)) { send(h.come[++night.lot]); tell('more'); return; }
      if (!left.length && !more) { if (night.n === HOURS.length - 1) { night.stage = 'won'; g.hp = g.full; tell('dawn', night.time); } else { night.stage = 'gift'; tell('held', night.n); } }
    },
  };
  night.fit(); g.hp = g.full; return night;
}
