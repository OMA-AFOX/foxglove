// The way the game opens up: what's in the way, what gets you past it, what's hidden, and how he gets better. No drawing here.
import { area, square } from '../world/plan.js';
import { BLOCKS, CHESTS } from '../world/hoard.js';
import { haven } from './wild.js';
import { CLUES } from './errands.js';
export { BLOCKS, CHESTS };

/** Every country, easiest first. sword and hearts are what makes it a fair fight. times and plus are how much tougher its monsters are, in health and in half hearts a hit */
export const COUNTRIES = {
  green: { name: 'The green valley', sword: 0, hearts: 4, times: 1.15, plus: 0 }, orchard: { name: 'The orchards', sword: 0, hearts: 4, times: 1.25, plus: 0 }, east: { name: 'The thorny east', sword: 0, hearts: 4, times: 1.5, plus: 0 }, coast: { name: 'The coast', sword: 1, hearts: 5, times: 1.4, plus: 1 }, swamp: { name: 'The hollow', sword: 1, hearts: 5, times: 1.6, plus: 1 }, autumn: { name: 'Russet Wood', sword: 1, hearts: 5, times: 1.8, plus: 0 },
  desert: { name: 'The desert', sword: 1, hearts: 6, times: 2, plus: 1 }, ash: { name: 'The Kettle', sword: 1, hearts: 6, times: 2.2, plus: 2 }, heights: { name: 'The mountain', sword: 2, hearts: 6, times: 2.8, plus: 2 }, summit: { name: 'The snowfields', sword: 2, hearts: 6, times: 2.6, plus: 2 },
};
/** What he'd want before going somewhere, or nothing if he's ready */
export function lacking(me, c) { const { sword, hearts: h } = COUNTRIES[c], tier = SWORDS.indexOf(blade(me)); return tier < sword ? 'Monsters here want a better sword than yours' : hearts(me) < h ? 'It hits hard here. More hearts would help' : null; }
const ORCHARD = new Set(['F4', 'F5', 'G4', 'G5']), SWAMP = new Set(['F7', 'G6', 'G7']), AUTUMN = new Set(['E3', 'F3', 'G3']);
export function country(q) { const c = q[0], r = Number(q[1]); if (c >= 'I') return r <= 3 ? 'ash' : 'desert'; if (r === 1) return 'summit'; if (r === 2) return 'heights'; if (c <= 'B') return 'coast'; if (SWAMP.has(q)) return 'swamp'; if (AUTUMN.has(q)) return 'autumn'; if (ORCHARD.has(q)) return 'orchard'; return c === 'H' ? 'east' : 'green'; }
export const tougher = (q) => COUNTRIES[country(q)];
/** How hard the monsters are in a burrow: the same as outside its door */
export const toughness = (id) => { const c = CHESTS.find((q) => q.id === id); return c ? tougher(c.square) : { times: 2, plus: 1 }; };

/** Places that hurt until he's got the right thing on */
export const PERILS = {
  swamp: { gear: 'peg', tint: '#5b7a2c', warn: 'The smell. Oh, the smell. You need something for your nose.' },
  desert: { gear: 'goggles', tint: '#e0a95a', warn: 'You can’t see for sand. You need something over your eyes.' },
  ash: { gear: 'boots', tint: '#ff5a1e', warn: 'The ground’s far too hot. You need better boots.' },
};
export function peril(me, x, z) { if (me.free || haven(x, z, 1.5)) return null; for (const [k, p] of Object.entries(PERILS)) if (!me.gear.has(p.gear) && area(k, x, z) > 0.6) return k; return null; }

/** Things that change where he can go, and little extras found in chests */
export const GEAR = {
  sling: ['Acorn sling', 'Hits things a long way off. It takes whatever’s on your tail with it'],
  sling2: ['Sir Reginald’s garter', 'Wonderfully stretchy. With a sling, your acorns would hit twice as hard'], smoker: ['Bee smoker', 'Bramwell’s own. It’ll soften wax'], thorn: ['Thorn', 'A proper sword. Cuts through thorns'], peg: ['Clothes peg', 'For your nose. The hollow stops hurting'], goggles: ['Diver’s goggles', 'They keep things out of your eyes. Spray, mostly, down there'], boots: ['Kiln boots', 'Soles as thick as a doorstep. Hot floors don’t bother you'], ember: ['Emberthorn', 'Your sword’s got a new edge. Cracked rock doesn’t stand a chance'], sunthorn: ['Sunthorn', 'It’s got five hours of daylight in it'],
  kite: ['Kite tail', 'Run off an edge and it’ll hold you up for a bit. You’ll go further on a good wind'], springs: ['Springy boots', 'Your roll’s a great big leap now. Walls, fences, streams, the lot'], tunic: ['Padded tunic', 'Every hit hurts half a heart less'], whet: ['Whetstone', 'Every swing does 1 more damage'], whet2: ['Finer whetstone', 'Every swing does 2 more damage'], brush: ['Tail brush', 'Your tail comes up enormous. Bigger swishes, and four more of them a dip'],
  heels: ['Hot heels', 'In a fight, your roll leaves a trail of fire. It doesn’t burn you'], bell: ['Bell charm', 'Rings near a hidden chest, and puts chests on your map'], scarf: ['Long scarf', 'After a knock, you’re safe for a second and a half. It’s usually less than one'], lucky: ['Lucky button', 'Half as many buttons again from every monster'], feast: ['Second breakfast', 'The hearts monsters drop fill one and a half of yours, not one'], top: ['Spinning top', 'Your spin charges in half the time'], sleeve: ['Thorny sleeve', 'Anything that hits you gets hurt back'], bubble: ['Pearl bubble', 'It takes a knock for you, pops, and blows itself up again after twenty seconds'], slice: ['Sun glass hilt', 'With all your hearts full, the third swing of a combo throws a slice of sunlight'], feather: ['A crow’s feather', 'From the top of everything. That’s as far as the road goes'],
};
/**
 * Charms only work from a pocket, and his coat starts with two. That's what stops them piling up. Stitch the tailor sews in more, for
 * buttons. Everything else in GEAR just works once he's got it.
 */
export const CHARMS = ['tunic', 'scarf', 'sleeve', 'top', 'lucky', 'feast', 'bubble', 'slice', 'heels'], POCKETS = { first: 2, most: 4, cost: [150, 400] };
export const wears = (me, k) => me.gear.has(k) && (me.free || !CHARMS.includes(k) || me.worn.has(k));
/** Gives him something. A charm goes straight in a pocket if there's room. Gives false when there isn't */
export function take(me, k) { me.gear.add(k); if (!CHARMS.includes(k) || me.worn.has(k)) return true; if (me.worn.size >= me.pockets) return false; me.worn.add(k); return true; }
/** In or out of a pocket: 'in', 'out', or 'full' if there's no room */
export function pocket(me, k) { if (!me.gear.has(k) || !CHARMS.includes(k)) return null; if (me.worn.delete(k)) return 'out'; if (me.worn.size >= me.pockets) return 'full'; me.worn.add(k); return 'in'; }
/** Another pocket, if he can pay for it */
export function sew(me) { const cost = POCKETS.cost[me.pockets - POCKETS.first]; if (!cost || me.buttons < cost) return false; me.buttons -= cost; me.pockets++; return true; }
export const PARTS = { star: ['Star iron', 3], pearl: ['Pearl', 3], glass: ['Sun glass', 3], iron: ['Ember iron', 3] };
export const CHAMPIONS = { reginald: ['Sir Reginald Peck', 'jackdaw', 9], sheila: ['Big Sheila', 'hornet', 11], baron: ['The Bin Lid Baron', 'guard', 4.5], nipper: ['Nipper Harris', 'potcrab', 6], dowager: ['The Dowager Morel', 'sporeling', 6], colonel: ['Colonel Conker', 'conker', 5], derek: ['Slightly Long Derek', 'adder', 4], auntie: ['Auntie Cinders', 'cinder', 3.6], norman: ['Abominable Norman', 'snowman', 4] };
/** The ones inside the dungeons, who don't count towards the nine */
export const RESIDENTS = { voltaire: ['Lady Voltaire', 'voltaire'], barnacle: ['Old Barnacle', 'barnacle'], little: ['Little Hand', 'little'], big: ['Big Hand', 'big'], pharaoh: ['The Late King', 'pharaoh'], poker: ['Sir Poker', 'poker'], scorch: ['Mrs Scorch', 'scorch'], maestro: ['The Maestro', 'maestro'], understudy: ['The Understudy', 'understudy'], cockerel: ['The Clockwork Cockerel', 'cockerel'], crowking: ['The Crow King', 'crowking'], souldier: ['The Souldier', 'souldier'], roly: ['Roly', 'roller'], roland: ['Roland', 'roller'], baroness: ['The Wasp Baroness', 'baroness'] };

/** He gets stronger only by what he finds, makes or buys, and by heart petals */
const SWORDS = ['wooden', 'thorn', 'ember', 'sunthorn'];
export const fresh = () => ({ petals: 0, buttons: 0, cider: 0, parts: { star: 0, pearl: 0, glass: 0, iron: 0 }, gear: new Set(), opened: new Set(), broken: new Set(), beaten: new Set(), dungeons: new Set(), worn: new Set(), pockets: POCKETS.first, cape: '', notes: {}, bridge: false, free: false, found: {}, errands: {} });
export const store = (me) => ({ ...me, gear: [...me.gear], opened: [...me.opened], broken: [...me.broken], beaten: [...me.beaten], dungeons: [...me.dungeons], worn: [...me.worn] });
export const restore = (o, inside) => { const me = fresh(); for (const k of Object.keys(me)) if (o?.[k] !== undefined) me[k] = me[k] instanceof Set ? new Set(o[k]) : typeof me[k] === 'object' ? { ...me[k], ...o[k] } : o[k]; for (const c of CHESTS) if (me.opened.has(c.id) && GEAR[c.gives[0]]) { const k = c.gives[0]; me.gear.add(k); if (GEAR[`${k}2`] && CHESTS.filter((q) => q.gives[0] === k && me.opened.has(q.id)).length > 1) me.gear.add(`${k}2`); } /* chests can change what they hold, so nobody misses out */ if (me.gear.delete('brush2')) me.gear.add('brush'); /* the two brushes are one now */  /* the goggles, the boots and Emberthorn used to be swaps */ for (const [k, d, now] of [['goggles', 'temple', 'bubble'], ['boots', 'hourglass', 'slice'], ['ember', 'kettle', 'heels']]) if (inside && me.gear.has(k) && !inside[d]?.chests?.includes(k)) { me.gear.delete(k); me.gear.add(now); } if (me.gear.delete('winch') || (me.bridge && !me.gear.has('sling'))) me.bridge = false; /* the drawbridge used to have a handle. Now it has a bell, which wants a sling */ /* games from before there were pockets: the first two he has go in */ if (o && !o.worn) for (const k of CHARMS) if (me.gear.has(k)) take(me, k); for (const k of me.worn) if (!me.gear.has(k)) me.worn.delete(k); return me; };
/** 4 to start, one for each of the five dungeons, and one for every four of the 12 petals */
export const PETALS = 12, hearts = (me) => Math.min(12, 4 + Math.floor(Math.min(PETALS, me.petals) / 4) + me.dungeons.size);
export const blade = (me) => (me.gear.has('sunthorn') ? 'sunthorn' : me.gear.has('ember') ? 'ember' : me.gear.has('thorn') ? 'thorn' : 'wooden');
export const coins = (me, most, champ) => Math.round((champ ? 20 : 1 + Math.floor(most / 7)) * (wears(me, 'lucky') ? 1.5 : 1));
/** Puts what he's earned to work. feel is how he fights and move is how he walks; base is how they were */
export function apply(me, g, feel, move, base) {
  const has = (k) => wears(me, k), brush = has('brush') ? 2 : 0; g.full = hearts(me) * 2; g.hp = Math.min(g.hp, g.full); g.sword = blade(me); g.sling = has('sling'); Object.assign(g.perks, { strap: has('sling2') ? 1 : 0, claw: has('whet2') ? 2 : has('whet') ? 1 : 0, tail: brush, scarf: has('scarf') ? 0.6 : 0, feast: has('feast') ? 1 : 0, sleeve: has('sleeve') ? 1 : 0, bubble: has('bubble') ? 1 : 0, beam: has('slice') ? 1 : 0, heels: has('heels') ? 1 : 0, soul: me.notes.souldier ? 1 : 0, padded: has('tunic') ? 1 : 0 });
  feel.tail = base.feel.tail + brush * 0.35; feel.hold = base.feel.hold * (has('top') ? 0.5 : 1); move.run = base.move.run * (has('springs') ? 1.2 : 1); move.rollLength = base.move.rollLength * (has('springs') ? 1.5 : 1); move.springs = move.coils = has('springs'); move.cape = me.cape; move.fluffy = has('brush'); move.padded = has('tunic'); move.scarf = has('scarf'); move.goggles = has('goggles'); move.kiln = has('boots'); move.kite = has('kite');
}

/** What a chest gives. The caller says it out loud */
export function open(me, chest) { me.opened.add(chest.id); let [k, n = 1] = chest.gives; if (GEAR[k] && me.gear.has(k) && (!GEAR[`${k}2`] || me.gear.has(`${k}2`))) { k = 'buttons'; n = 120; } /* things have moved about, and old games may have this already */ if (k === 'petal') { me.petals++; return ['Heart petal', me.petals % 4 ? `${me.petals % 4} of 4. Four make a new heart` : 'That’s four. You’ve got a new heart!']; } if (k === 'buttons') { me.buttons += n; return [`${n} buttons`, 'Somebody’s coat is very draughty']; } if (PARTS[k]) { me.parts[k]++; const [name, all] = PARTS[k], who = { star: 'Tansy, in the Old Town', pearl: 'Professor Nettle, on the Far Sandbar', glass: 'Semolina, in Sandwich', iron: 'Clinker, in Little Scorching' }[k]; return [name, me.parts[k] < all ? `${me.parts[k]} of ${all}` : `That’s all ${all}. Take them to ${who}`]; } const got = me.gear.has(k) && GEAR[`${k}2`] ? `${k}2` : k; const room = take(me, got); return room ? GEAR[got] : [GEAR[got][0], `${GEAR[got][1]}. Your pockets are full, so choose what to wear in your satchel`]; }

/** For the count on the map: every treasure chest there is, in the valley and in the dungeons. opened is each dungeon's own list of what's been opened, { hive: [...] } */
export const INSIDE = { hive: ['key1', 'key2', 'ledge', 'sling', 'royal', 'petal'], temple: ['key1', 'ledge', 'petal', 'goggles', 'royal'], hourglass: ['key1', 'ledge', 'petal', 'boots', 'royal'], kettle: ['key1', 'ledge', 'petal', 'ember', 'royal'], windworks: ['key1', 'ledge', 'petal', 'kite', 'royal'] };
export const tally = (me, opened = {}) => { const all = Object.entries(INSIDE); return [CHESTS.filter((c) => me.opened.has(c.id)).length + all.reduce((n, [d, list]) => n + list.filter((k) => opened[d]?.includes(k)).length, 0), CHESTS.length + all.reduce((n, [, list]) => n + list.length, 0)]; };

/** The same count, place by place, for whoever's one short: [[name, found, all]] */
export const PLACED = { hive: 'the Great Hive', temple: 'the Sunken Temple', hourglass: 'the Hourglass', kettle: 'the Kettle', windworks: 'the Windworks' };
export const tallies = (me, opened = {}) => [['the valley', CHESTS.filter((c) => me.opened.has(c.id)).length, CHESTS.length], ...Object.entries(INSIDE).map(([d, list]) => [PLACED[d], list.filter((k) => opened[d]?.includes(k)).length, list.length])];

/** What people make or sell: [who, what he gets, buttons, part] */
export const DEALS = { tansy: ['thorn', 40, 'star'], nettle: ['bubble', 0, 'pearl'], semolina: ['slice', 60, 'glass'], clinker: ['heels', 100, 'iron'] };
export const SHOP = [['Cider, heals 2 hearts', 15, 'cider'], ['Clothes peg, for your nose', 35, 'peg'], ['Bell charm, rings near hidden chests', 70, 'bell']];
export const canTrade = (me, who) => { const [gets, cost, part] = DEALS[who]; return !me.gear.has(gets) && me.parts[part] >= PARTS[part][1] && me.buttons >= cost; };
export function trade(me, who) { if (!canTrade(me, who)) return false; const [gets, cost, part] = DEALS[who]; me.buttons -= cost; me.parts[part] -= PARTS[part][1]; take(me, gets); return true; }

/** What he could be getting on with */
export function next(me, part) {
  const has = (k) => me.gear.has(k), o = [], bits = (k, where) => `${PARTS[k][0]}: ${me.parts[k]} of ${PARTS[k][1]}. ${where}`; if (part < 1) return ['Climb to the Great Sundial, north of the village.'];
  if (!has('thorn')) o.push(me.parts.star < 3 ? bits('star', 'Under the orchards, at the Great Hive and at the Crow Camp') : `Take the star iron to Tansy in the Old Town${me.buttons < 40 ? `, with 40 buttons. You’ve got ${me.buttons}` : ''}.`);
  if (part < 2) o.unshift(has('sling') ? 'Somebody’s still sitting on the first Golden Hour, in the Great Hive.' : has('smoker') || me.broken.has('hive') ? 'The Great Hive is up the track from Bramwell’s.' : 'Find Bramwell the beekeeper, east of the orchards.'); else if (!me.bridge) o.unshift('You’ve a sling now. What was it you couldn’t reach?');
  if (me.bridge && part < 3 && !me.dungeons.has('temple')) o.unshift('There’s a bell under the lagoon, and somebody’s wearing it.'); if (part > 2 && !me.dungeons.has('hourglass')) o.unshift('The Hourglass in the desert has stopped at ten to three.'); if (me.bridge && !has('bubble') && me.parts.pearl) o.push(me.parts.pearl < 3 ? bits('pearl', 'All along the coast') : 'Professor Nettle, on the Far Sandbar, would like those pearls.');
  if (!has('peg')) o.push('Glowcap Hollow stinks. Saffron sells clothes pegs.'); if (!has('slice') && me.parts.glass) o.push(me.parts.glass < 3 ? bits('glass', 'Out in the desert') : 'Semolina, in Sandwich, could do something with that sun glass, for 60 buttons.');
  if (part > 3 && !me.dungeons.has('kettle')) o.unshift('Somebody’s put a lid on the Kettle.'); if (part > 4 && !me.dungeons.has('windworks')) o.unshift('The wind’s stopped, and there’s a light on in the Windworks, at the top of the mountain road.'); if (has('sunthorn') && !me.notes.end) o.unshift('The Crow King’s castle is off the top of the mountain. You’ve got a kite.'); if (me.dungeons.size > 4 && !has('sunthorn')) o.unshift('The Great Sundial’s got all its hours back. It’s humming.'); if (has('boots') && !has('heels') && me.parts.iron) o.push(me.parts.iron < 3 ? bits('iron', 'All round the Kettle') : 'Take the ember iron to Clinker in Little Scorching, with 100 buttons.'); if (has('ember') && ![...me.opened].includes('feather')) o.push(me.broken.has('gate') ? 'Carry fire up the mountain, and melt the ice on the way to the top.' : 'Break the rockfall at the Mountain Gate.');
  const e = me.errands; if ((e.hide === 5 && part >= 2) || (e.hide === 10 && part >= 4)) o.push('Pip and Fig are back home, and whispering.'); if (e.hide % 5) o.push(`Pip and Fig are hiding ${CLUES[e.hide - 1 - Math.floor(e.hide / 5)]}.`); if (e.sheep === 1) o.push('Dray’s five sheep want to be in the fold, at the top of the pasture.'); if (e.lamp === 1) o.push('Morwenna’s lamp wants a flame. There’s a fire by the footbridge.'); return o;
}

/** What stops him, and where it goes on the map the first time it does: [name, what's needed, in as many words as it deserves] */
export const STOPS = {
  bridge: ['Drawbridge', 'There’s a bell on the far side'], hive: ['The Great Hive', 'The door’s full of wax'], swamp: ['Glowcap Hollow', 'Wants something for your nose'], desert: ['The desert', 'Wants something for your eyes'], ash: ['The Kettle', 'Too hot for these boots'], gate: ['Mountain Gate', 'Cracked rock. Too tough for your sword'], ice1: ['Ice', 'Wants a flame'], ice2: ['Ice', 'Wants a flame'], ice3: ['Ice', 'Wants a flame'], ice4: ['Ice', 'Wants a flame'],
};
/** Gives true the first time */
export function find(me, k, x, z) { if (!STOPS[k] || me.found[k] || me.free) return false; me.found[k] = [Math.round(x), Math.round(z)]; return true; }
/** Everything he's found that still stops him. Nothing's said when one of them stops being a problem: that's for him to work out */
export const stops = (me) => Object.entries(me.found).filter(([k]) => STOPS[k] && !(k === 'bridge' ? me.bridge : k === 'hive' ? me.broken.has('hive') : PERILS[k] ? me.gear.has(PERILS[k].gear) : me.broken.has(k))).map(([k, [x, z]]) => ({ k, x, z, name: STOPS[k][0], hint: STOPS[k][1] }));

/** What shifts each kind of thing that's in the way, and what he's told when he tries a sword on it */
export const WANTS = { thorns: 'fire', ice: 'fire', bud: 'water', coals: 'water', coil: 'spark' };
export const KINDS = { ice: 'Solid ice. It needs a flame', bud: 'It’s bone dry. It could do with a drink', coals: 'Red hot. Somebody ought to put it out', coil: 'A copper gate, and it’s humming. It wants a spark', moon: 'They’re shut tight. It must be past their bedtime. Or before it' };
/** Everything in the way that can be got rid of, as solid things. Gives back ways to hit it */
export function barriers(me, place, news) {
  const list = BLOCKS.flatMap((b, i) => { const p = [b.x, b.z, b.r]; p.block = i; const y = place.land.height(b.x, b.z); return [{ ...b, i, y, solid: p, hot: 0 }]; }); const cells = place.cells, key = (i, j) => i * 1000 + j;
  for (const b of list) for (let i = Math.floor((b.x - b.r - 1) / 4); i <= Math.floor((b.x + b.r + 1) / 4); i++) for (let j = Math.floor((b.z - b.r - 1) / 4); j <= Math.floor((b.z + b.r + 1) / 4); j++) { const k = key(i, j); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(b.solid); }
  const sync = () => { for (const b of list) { b.gone = me.free || me.broken.has(b.of); b.solid.off = b.gone || b.melted || b.away; } }; sync();
  const drop = (b) => { if (b.gone || b.melted) return; b.melted = true; b.solid.off = true; news(['smash', b.x, b.y, b.z, b.kind]); const rest = list.filter((q) => q.of === b.of && !q.gone && !q.melted); if (rest.length <= Math.floor(list.filter((q) => q.of === b.of).length / 2)) { /* the rest go one after another, nearest first */ rest.sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z)).forEach((q, i) => { q.solid.off = true; q.melted = true; q.late = 0.12 + i * 0.085; }); me.broken.add(b.of); } };
  const hit = (s, reach, wide, fn) => { let any = false; for (const b of list) { if (b.gone || b.melted || b.away) continue; const d = Math.hypot(b.x - s.x, b.z - s.z); if (d - b.r > reach) continue; const a = Math.atan2(b.z - s.z, b.x - s.x) - s.face; if (d - b.r > 0.3 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > wide) continue; fn(b); any = true; } return any; };
  const wash = (b, coat) => { if (b.kind === 'moon' || b.kind === 'crack') return false; if (WANTS[b.kind] === coat) { if (coat === 'fire') b.hot = Math.max(b.hot, 0.15); else drop(b); return true; } return false; };
  let tell = 0; const clang = (b, why) => { news(['clang', b.x, b.y, b.z]); if (tell <= 0) { tell = 4; news(['stuckAt', b.x, b.y + 1, b.z, why, b.of]); } };
  return { list, sync, /** a blade lands */ swing(s, a, spin, reach) { const tier = { wooden: 0, thorn: 1, ember: 2, sunthorn: 3 }[blade(me)]; if (spin === undefined) spin = false; hit(s, reach, spin ? 4 : 0.9, (b) => { if (b.kind === 'thorns') { if (tier >= 1) drop(b); else clang(b, 'Too tough for a wooden sword. They’d burn, though'); } else if (b.kind === 'crack') { if (tier >= 2) drop(b); else clang(b, 'It’s cracked, but you need a much better sword'); } else clang(b, KINDS[b.kind]); }); },
    /** the tail goes past, wearing something */ swish(s, coat, reach) { if (coat) hit(s, reach, 1.22, (b) => wash(b, coat)); },
    /** an acorn that's on fire sets light to what it hits */ shot(q) { if (!q.coat) return false; for (const b of list) if (!b.gone && !b.melted && !b.away && Math.hypot(b.x - q.x, b.z - q.z) < b.r + 0.5) return wash(b, q.coat); return false; },
    /** Some of them only open up after dark */ night(dark) { for (const b of list) if (b.kind === 'moon') { b.away = dark; b.solid.off = dark || b.gone; } },
    tick(dt) { tell -= dt; for (const b of list) if (b.late > 0 && (b.late -= dt) <= 0) news(['smash', b.x, b.y, b.z, b.kind, true]); for (const b of list) if (b.hot > 0 && !b.melted) { if ((b.hot -= dt) <= 0) { drop(b); for (const q of list) if (!q.melted && !q.gone && q.of === b.of && Math.hypot(q.x - b.x, q.z - b.z) < 2.4) q.hot = Math.max(q.hot, 0.28); } } } };
}
export { square };
