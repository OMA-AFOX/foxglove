// The castle: what it looks like, what it says, and how it all ends. dungeon/play.js does the rest.
import { Color } from '../vendor/three.js';
import { play } from '../dungeon/play.js';
import { makeCloudnest } from '../sim/cloudnest.js';
import { BELOW } from '../view/windworks.js';
import * as M from '../world/cloudnest.js';

const fox = (text, { g }) => ({ name: 'You', text, at: () => [g.s.x, 2.3, g.s.z], voice: 1 }), king = (text, f, tall = 2.6) => ({ name: 'The Crow King', text, at: () => [f.x, tall, f.z], voice: 0.62 });
/** He's in the spare room, whether he flew there or the game's just been opened again */
function sitting(H) { let f = H.g.foes.find((q) => q.k === 'crowking'); if (!f) { f = H.bring('crowking', ...M.KINGS); f.hp = 0; } f.st = 'beaten'; f.t = 9; f.hours = 0; f.y = 0; f.room = 'nest'; f.x = M.KINGS[0]; f.z = M.KINGS[1]; f.face = Math.atan2(M.EGG[1] - f.z, M.EGG[0] - f.x); return f; }
/** He's lost. Something knocks, and it isn't the plumbing */
async function finale(d) {
  const { H, g, view } = d, f = d.boss(), knock = () => { d.play(['knock']); }; d.lock(true); d.save(); f.face = Math.atan2(g.s.z - f.z, g.s.x - f.x); g.s.face = f.face + Math.PI; view.view.look = { x: f.x * 0.7 + g.s.x * 0.3, y: 0.8, z: f.z * 0.7 + g.s.z * 0.3 }; view.view.want = 0.85; await d.pause(1.6);
  await d.say([king('Right. Yes. Very good.', f), king('You can have them back, I suppose. All five.', f)]); knock(); await d.pause(1.3); await d.say([king('That’s the plumbing.', f)]); await d.pause(0.5); knock(); await d.pause(0.9); knock(); await d.pause(0.8); await d.say([king('That’s NOT the plumbing.', f)]);
  const n = H.door.nest; view.view.look = { x: n.x, y: 1, z: n.z + 1 }; view.view.want = 1.1; await d.pause(0.5); H.unlock('nest', 'gate'); const x = f.x, z = f.z; f.st = 'hover'; await d.glide(1.5, (e) => { const k = e * e * (3 - 2 * e); f.x = x + (n.x - x) * k; f.z = z + (n.z - 4 - z) * k; f.y = Math.sin(k * 3.14) * 0.8; f.face = Math.atan2(n.z - f.z, n.x - f.x); }); sitting(H); view.view.look = null; view.view.want = d.zoom(); d.lock(false); d.save();
}
/** The last thing he does in the game */
async function egg(d) {
  const { H, g, view, mine } = d, E = d.inside.egg, f = sitting(H), c = g.coat?.kind, [x, z] = M.EGG; if (c === 'water' || c === 'spark') { d.lock(true); await d.say([king(c === 'water' ? 'Not WET. It’s an egg, not a fern.' : 'Nobody’s electrocuting anybody. I’ve had quite enough of that today.', f)]); d.lock(false); return; }
  d.lock(true); g.s.x = x + 0.3; g.s.z = z + 1.35; g.s.face = -1.4; view.view.look = { x: x - 0.7, y: 0.7, z: z + 0.2 }; view.view.want = 0.6; await d.pause(1); d.play(['warm']); await d.glide(3, (e) => { E.warm = e; });
  await d.say([king('It’s always cold up here. It’s the height.', f), king('I thought, if I could only keep it the afternoon.', f), king('I did think of asking. I got as far as the door.', f), fox('(You put your tail round it a bit tighter.)', d)]);
  await d.pause(1.2); d.play(['knock']); E.rock = 1; await d.pause(1.6); d.play(['knock']); E.rock = 1; await d.pause(0.8); d.play(['knock']); E.rock = 1.4; await d.pause(1.5); E.rock = 2; d.play(['hatch']); await d.pause(0.5); E.hatched = true; E.cheep = 1.2; view.puff(x, 1.1, z, 22, { colour: '#DCEAF8', push: 2.4, up: 2.4, fall: 6, size: 0.5, slow: 1.6 }); d.jingle('heart'); E.chickFace = 1.57; await d.pause(2.4); d.play(['cheep']); E.cheep = 1; await d.pause(1.2); E.chickFace = Math.PI; await d.pause(0.7); d.play(['cheep']); E.cheep = 1; await d.pause(1);
  await d.say([king('Oh.', f), king('Hello.', f)]); await d.pause(0.8); E.chickFace = 1.3; const from = [...E.chickAt], to = [g.s.x - 1.0, 0, g.s.z + 0.35]; await d.glide(0.7, (e) => { E.chickAt = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + Math.sin(e * 3.14) * 0.7, from[2] + (to[2] - from[2]) * e]; }); if (mine.buttons > 0) mine.buttons--; d.play(['coin']); d.hud.say('Something’s missing', 'You’re one button short', ''); await d.pause(1.4); d.play(['cheep']); E.cheep = 1;
  await d.say([king('She gets that from me.', f), king('Go on. Put the hours back where they live. She’ll want to see a morning.', f), king('And come up for your tea, some time. You’ll have to bring your own spoon.', f)]);
  H.h.done.add('egg'); mine.notes.end = 1; d.save(); d.title('Good morning', undefined, 3.4); d.jingle('hour'); for (let i = 0; i < 20 && !d.brief; i++) { view.puff(x + Math.cos(i) * (1 + i * 0.16), 0.4, z + Math.sin(i) * (1 + i * 0.12), 2, { colour: '#FFE27A', push: 0.4, up: 2, fall: -0.4, size: 0.7, slow: 0.8 }); await d.pause(0.12); } await d.pause(2); d.leave();
}
play({
  id: 'cloudnest', name: 'The Crow King’s castle', M, make: makeCloudnest, view: async () => (await import('../view/cloudnest.js')).drawCloudnest, tints: M.TINTS, tune: 'castle', out: [148.2, 9.6, 1.57], part: 6, prize: 'crown', kit: ['sling', 'thorn', 'goggles', 'boots', 'ember', 'kite', 'sunthorn'], after: ['hive', 'temple', 'hourglass', 'kettle', 'windworks'], packs: ['play', 'fight', 'loot', 'cloudnest', 'town', 'king'], lend: (p) => ({ kettle: p.cloudnest, windworks: p.cloudnest, king: p.king }), finale, egg,
  trial: { doors: ['gongs', 'taps', 'oven'], done: ['gate', 'hall', 'gongs', 'bath', 'taps', 'clocks', 'kitchen', 'drop'], seen: ['top'], rest: 'roof' },
  stone: ['castle', [0.11, 0.1, 0.15], { value: new Color(0, 0, 0) }], walls: { deep: 5, dark: [0.035, 0.03, 0.06], lake: BELOW },
  light: { back: '#0e0b1c', bright: 0.58, sky: { top: '#F4E8FF', side: '#E0D4F4', floor: '#9C8CC0', window: 4 }, sun: { colour: '#FFEBD0', power: 2.6, from: [-0.5, 1.15, 0.42] } }, zoom: { hall: 1.15, bath: 1.25, clocks: 1.15, kitchen: 1.2, drop: 1.4, nest: 0.9 }, busy: (H) => ['hall', 'bath', 'clocks', 'kitchen', 'drop'].includes(H.room), air: (H) => ({ wind: ['drop', 'top'].includes(H.room) ? 0.4 : 0.12 }),
  again: ['Get up', 'He’s doing a little dance', 'Have a sit down', 'He’s told everybody about that one'],
  BOSS: {
    k: 'crowking', name: 'The Crow King', voice: 0.62, tall: 3.6, trick: ['beaked', 'hourgone', 'fooled'], meet: ['Evening. Again.', 'You put all five of them back in the same place. So I only had to make the one trip.', 'I’m going to dive at you three times now. Nobody’s ever been left standing for the third.', 'Mind the floor, by the way. It’s soft. I did it myself.'], last: [],
    hints: [['He’s too quick', 'Keep out of the way until he’s finished diving'], ['He’s wearing all of them', 'If he throws you one, knock it back'], ['He’s run out of plans', 'What have you still got that he hasn’t seen on that tail?']], async go() { /* he doesn't go anywhere */ },
  },
  entered(k, { H }) { if (k === 'top' && H.h.won && !H.door.nest.open) H.unlock('nest', 'gate'); if (k === 'nest' && !H.h.done.has('egg')) sitting(H); },
  happened(n, { H, once, say, play: sound }) {
    const [what, x, , z, more] = n; if (what === 'sinks') return true; if (what === 'arrive' && n[4] === 'crowking') return H.h.won;
    if (what === 'whistle') { say('Somebody’s playing a tin whistle', 'It’s Corvin, on the chimney. The King’s stopped to listen', 'gold'); } else if (what === 'wise') once('wise', 'He’s seen that one', 'Try something else on your tail', 'bad'); else if (what === 'dazzled') once('dazzled', 'The lights are back on', 'He can’t see a thing', 'gold'); else if (what === 'beaked') once('beaked', 'He’s stuck', 'It is soft, to be fair', 'gold'); else if (what === 'drain') say('Somebody’s pulled the plug out', '', 'gold'); else if (what === 'sliced') once('sliced', 'You’ll never get through those', 'Not at that speed', 'bad'); void sound; void x; void z; void more;
    return false;
  },
});
