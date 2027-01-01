// Inside a burrow, or somebody's house: what it looks like and what everybody says. den/?at=press, and so on: see world/dens.js.
import { Color, MeshStandardMaterial } from '../vendor/three.js';
import { play } from '../dungeon/play.js';
import { ROUNDS, makeDen } from '../sim/den.js';
import * as J from '../sim/journey.js';
import { BURROWS, DOORWAY, HOUSES, make } from '../world/dens.js';

const ask = new URLSearchParams(location.search), id = [ask.get('at')].find((k) => BURROWS[k] || HOUSES[k]) ?? 'press', M = make(id), house = M.house, tough = J.toughness(id);
const wait = (s) => new Promise((r) => { setTimeout(r, s * 1000); });
/** The cape's colours, and what they cost */
const DYES = [['Foxglove green', ''], ['Robin red', '#B8302E'], ['Midnight blue', '#2A4AA8'], ['Thunder purple', '#6A3A9E'], ['Marmalade', '#D9772A'], ['Coal black', '#33303C'], ['Blossom pink', '#D9688E']], DYE = 40;

const TALK = {
  async nan(c) {
    const n = (c.mine.notes.nan = (c.mine.notes.nan ?? 0) + 1); if (n === 1) { await c.say('nan', 'Come in, come in. Wipe your paws. Goodness, you’re thin.', 'I leave my lantern lit, so people know I’m in. Look out for lanterns. They’re the nice houses.', 'There are little round doors in the hillsides too. Nobody nice lives in those.'); } else await c.say('nan', ...[['Back again? Sit down. I’ll find you a biscuit.'], ['There’s money in that chest, if you haven’t had it. I only use it to stand on.'], ['My Pike says you fight crows. Wear a scarf.']][n % 3]);
    const g = c.g; if (g.hp < g.full) { g.hp = g.full; c.play(['heart']); c.hud.say('A biscuit', 'That’s all your hearts back', 'gold'); c.save(); }
  },
  async stitch(c) {
    const { mine, hud } = c; if (!mine.notes.stitch) { mine.notes.stitch = 1; await c.say('stitch', 'Two pockets? In a coat like that? Who did this to you?', 'A charm only works if it’s in a pocket. So the more pockets, the more charms.', 'I can sew in another. Or I could dye that cape. I’d love to dye that cape.'); }
    for (;;) {
      const cost = J.POCKETS.cost[mine.pockets - J.POCKETS.first], list = [...(cost ? [[`Another pocket: ${cost}`, 'pocket']] : []), [`Dye my cape: ${DYE}`, 'dye'], ['Nothing, thanks']], i = await c.ask('stitch', `What can I do for you? You’ve got ${mine.buttons} buttons.`, list.map((l) => l[0])), what = list[i]?.[1]; if (!what) return;
      if (what === 'pocket') { if (!J.sew(mine)) { await c.say('stitch', 'You’re a bit short, dear. Buttons, I mean. And otherwise.'); continue; } c.play(['chest']); c.jingle('item'); hud.say(`That’s ${mine.pockets} pockets`, 'Choose what goes in them in your satchel', 'gold'); for (const k of J.CHARMS) if (mine.gear.has(k)) J.take(mine, k); c.settle(); c.save(); await c.say('stitch', mine.pockets === J.POCKETS.most ? 'There. Any more and you’d be all pocket.' : 'There. Try not to keep fish in it.'); }
      else { const j = await c.ask('stitch', 'Which colour?', [...DYES.map((d) => d[0]), 'Never mind']), d = DYES[j]; if (!d || mine.cape === d[1]) continue; if (mine.buttons < DYE) { await c.say('stitch', 'Dye costs money, dear. It’s the beetles.'); continue; } mine.buttons -= DYE; mine.cape = d[1]; c.play(['splashed']); c.settle(); c.view.puff(c.g.s.x, 1, c.g.s.z, 24, { colour: d[1] || '#3E8F6A', push: 2, up: 2, size: 0.8, slow: 1.6 }); c.save(); hud.say(d[0], 'It suits you', 'gold'); }
    }
  },
  /** Follow the acorn. Three goes, each one faster */
  async hob(c) {
    const { mine, hud } = c, E = c.inside, won = mine.gear.has('lucky'); if (!mine.notes.hob) { mine.notes.hob = 1; await c.say('hob', 'Evening, squire. One acorn, three cups, and my word as a gentleman.', 'Find the acorn three times running and I’ll give you my lucky button.', 'It’s very lucky. I’ve only ever lost everything twice.'); }
    for (;;) {
      if ((await c.ask('hob', `Ten buttons a game. You’ve got ${mine.buttons}.`, ['Go on, then', 'No, thanks'])) !== 0) return; if (mine.buttons < 10) { await c.say('hob', 'Come back with ten buttons, squire. I’m not a charity.'); return; } mine.buttons -= 10; c.save(); c.lock(true); const T = E.cups[1]; c.view.view.look = { x: T.x, y: 0.7, z: T.z + 0.5 }; c.view.view.want = 0.5; let at = 1, round = 0;
      const spots = [0, 1, 2], X = E.cups.map((q) => q.x); E.cups.forEach((q, i) => q.m.position.set(X[i], 0.84, q.z)); const lift = (q, up) => c.glide(0.3, (e) => { q.m.position.y = 0.84 + 0.55 * (up ? e : 1 - e); }), nut = (on) => { E.nut.visible = on; E.nut.position.set(E.cups[at].m.position.x, 0.95, E.cups[at].z); };
      for (; round < 3; round++) {
        nut(true); await lift(E.cups[at], true); await wait(0.5); await lift(E.cups[at], false); nut(false); const swaps = 5 + round * 2, secs = [0.46, 0.33, 0.24][round];
        for (let i = 0; i < swaps; i++) { let a = Math.floor(Math.random() * 3), b = (a + 1 + Math.floor(Math.random() * 2)) % 3; const p = E.cups[spots.indexOf(a)], q = E.cups[spots.indexOf(b)], ia = spots.indexOf(a), ib = spots.indexOf(b); c.play(['block']); await c.glide(secs, (e) => { const k = e * e * (3 - 2 * e), s = Math.sin(k * Math.PI) * 0.3; p.m.position.x = X[a] + (X[b] - X[a]) * k; p.m.position.z = p.z + s; q.m.position.x = X[b] + (X[a] - X[b]) * k; q.m.position.z = q.z - s; }); spots[ia] = b; spots[ib] = a; await wait(0.03); }
        const pick = await c.ask('hob', 'Which one, squire?', ['The left', 'The middle', 'The right']); c.lock(true); const k = spots.indexOf(pick < 0 ? 1 : pick); nut(k === at); if (k !== at) { await lift(E.cups[k], true); await wait(0.5); nut(true); await lift(E.cups[at], true); await wait(0.6); nut(false); await Promise.all([lift(E.cups[k], false), lift(E.cups[at], false)]); break; }
        await lift(E.cups[k], true); c.play(['ding', 0, 0, 0, round]); await wait(0.5); await lift(E.cups[k], false); nut(false);
      }
      c.view.view.look = null; c.view.view.want = 1; c.lock(false); if (round < 3) { await c.say('hob', ['Ooh. Unlucky. It’s the eyes. They go first.', 'So close. Well. No. But close.', 'Nobody’s ever been wronger, squire.'][Math.floor(Math.random() * 3)]); continue; }
      if (!won && !mine.gear.has('lucky')) { await c.say('hob', 'Three times. Nobody’s ever... Three times!', 'Take the button. It clearly doesn’t work.'); const room = J.take(mine, 'lucky'); c.g.s.face = 1.57; hud.hold('lucky'); c.g.held = true; c.jingle('item'); hud.say(...J.GEAR.lucky, 'gold', 'lucky'); if (!room) hud.say('Your pockets are full', 'Choose what to carry in your satchel', ''); c.settle(); await wait(2.4); hud.hold(null); c.g.held = false; c.save(); return; }
      mine.buttons += 40; c.play(['coin']); hud.say('40 buttons', 'He’s stopped smiling', 'gold', 'buttons'); c.save();
    }
  },
  /** Six rounds, one after another. Nobody gets hurt for long */
  async knuckles(c) {
    const { mine, hud, H } = c, g = c.g; if (c.fighting) { return; } if (!mine.notes.knuckles) { mine.notes.knuckles = 1; await c.say('knuckles', 'Welcome to the Scrapyard. Six rounds. Twenty buttons to get in.', 'Every round you win pays more than the last. Go down, and you keep what you’ve won.'); }
    if ((await c.ask('knuckles', `Twenty buttons. You’ve got ${mine.buttons}. Your best is round ${mine.notes.best ?? 0} of 6.`, ['Let’s go', 'Not today'])) !== 0) return; if (mine.buttons < 20) { await c.say('knuckles', 'Twenty. That’s how many. Count them again.'); return; } mine.buttons -= 20; c.fighting = true; g.hp = g.full; const R = M.ROOMS.a; let n = 0;
    for (; n < 6; n++) { hud.say(`Round ${n + 1}`, '', 'gold'); c.play(['bell']); await wait(1.2); ROUNDS[n].forEach(([k, x, z]) => H.bring(k, R.x + x, R.z + z, { times: 1.3 + n * 0.28, plus: n > 2 ? 1 : 0 })); let lost = false; for (;;) { await wait(0.15); if (g.out > 0) { lost = true; break; } if (!g.foes.some((f) => f.st !== 'dead')) break; } if (lost) break; const pay = 15 + n * 12 + (n === 5 ? (mine.notes.ringed ? 60 : 250) : 0); mine.buttons += pay; mine.notes.best = Math.max(mine.notes.best ?? 0, n + 1); c.play(['coin']); hud.say(`${pay} buttons`, n === 5 ? 'That’s all six' : 'Get your breath back', 'gold', 'buttons'); c.save(); await wait(1); }
    c.fighting = false; if (n === 6) { const first = !mine.notes.ringed; mine.notes.ringed = 1; c.jingle('win'); c.save(); await wait(0.8); await c.say('knuckles', first ? 'All six. I’ve only got one thing to say to you.' : 'Again! Don’t you have a valley to save?', first ? 'Ow. I was watching that very closely.' : 'Have your winnings. Have them quietly.'); } else { await wait(2.4); await c.say('knuckles', `Round ${n + 1}. ${n < 2 ? 'My nan got to round three. She was carrying shopping.' : 'Not bad. Not good. Right in the middle.'}`); }
  },
};
// The valley's other little places are all the same to play.js: short, and with something at the end
play({
  id: 'den', small: true, name: M.name, M, chest: house ? (M.CHESTS.prize ? J.CHESTS.find((c) => c.id === `in${id}`) : null) : J.CHESTS.find((c) => c.id === id), make: (mine, feel, move, base) => { const D = makeDen(id, mine, feel, move, base, tough); if (M.CHESTS.prize && mine.opened.has(house ? `in${id}` : id)) { D.boxes.prize.here = true; D.boxes.prize.open = true; D.h.chests.add('prize'); D.sync(); } return D; }, view: async () => (await import('../view/den.js')).drawDen, tints: M.TINTS, tune: house ? (M.ring ? 'champion' : 'buttercups') : 'deep', out: [...DOORWAY[id].out, 1.57], part: 0, packs: ['play', 'fight', 'loot', 'hourglass', 'den'],
  kit: [], after: [], stone: house ? ['boards', [0.24, 0.19, 0.14], { value: new Color(0, 0, 0) }] : ['earth', [0.13, 0.1, 0.08], { value: new Color(0, 0, 0) }], walls: { deep: 2.6, dark: [0.035, 0.024, 0.016], lake: () => new MeshStandardMaterial({ color: '#120C08', roughness: 1 }) },
  light: house ? { back: '#120c08', bright: 0.62, sky: { top: '#FFEBCB', side: '#F0DCC0', floor: '#9A6A3C', window: 4 }, sun: { colour: '#FFE6BE', power: 2.2, from: [-0.5, 1.15, 0.42] } } : { back: '#0c0805', bright: 0.5, sky: { top: '#FFE4BC', side: '#D8C8B0', floor: '#7A5A3A', window: 3 }, sun: { colour: '#FFE0B8', power: 1.9, from: [-0.5, 1.15, 0.42] } },
  zoom: { a: M.ring ? 1.35 : house ? 0.86 : M.ROOMS.a.w > 24 ? 1.45 : M.ROOMS.a.w > 18 ? 1.2 : 1.02, b: M.ROOMS.b?.w > 18 ? 1.25 : 1.05 }, air: () => ({ wind: house ? 0 : 0.1 }), names: { nan: 'Nan', stitch: 'Stitch', hob: 'Hob', knuckles: 'Knuckles' }, voices: { nan: 1.0, stitch: 1.5, hob: 1.25, knuckles: 0.6 },
  again: ['Dust yourself off', 'Nobody saw', 'Once more', 'It’s only small'], talk: (who, c) => { TALK[who](c).finally(() => c.lock(false)); },
  happened(n, { once, say, play: sound }) {
    const [what] = n; void sound; if (what === 'circuit') say('That’s done it', 'Something’s opened', 'gold'); else if (what === 'fizzled') once('fizzled', 'It’s gone out again', M.LAMPS.length ? 'They all have to be lit at once' : 'They don’t hold it for long', ''); else if (what === 'wrong') { once('wrong', 'Back to the start', 'You can only tread on each one once', ''); } return false;
  },
});
void wait;
