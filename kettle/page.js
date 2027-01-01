// The Kettle: what it looks like and what it says. dungeon/play.js does the rest.
import { Color, MeshBasicMaterial } from '../vendor/three.js';
import { play } from '../dungeon/play.js';
import { makeKettle } from '../sim/kettle.js';
import * as M from '../world/kettle.js';

play({
  id: 'kettle', name: 'The Kettle', M, make: makeKettle, view: async () => (await import('../view/kettle.js')).drawKettle, tints: M.TINTS, tune: 'simmer', out: [303.9, 31.7, 1.57], part: 5, prize: 'ember', kit: ['sling', 'thorn', 'goggles', 'boots'], after: ['hive', 'temple', 'hourglass'],
  trial: { royal: true, turned: true, doors: ['key1', 'burners', 'rockspout', 'rockcoal', 'rockdrip'], done: ['hub', 'drip', 'range', 'burners', 'forge', 'coal', 'spout'], chests: ['key1', 'ledge', 'petal', 'ember', 'royal'], rest: 'hub' },
  stone: ['iron', [0.13, 0.07, 0.06], { value: new Color(0, 0, 0) }], walls: { deep: 0.7, dark: [0.035, 0.018, 0.02], lake: () => new MeshBasicMaterial({ color: '#8A2A08' }) },
  light: { back: '#0c0608', bright: 0.5, sky: { top: '#FFDCC8', side: '#E8B8A8', floor: '#C8582C', window: 4 }, sun: { colour: '#FFE0C4', power: 2.3, from: [-0.5, 1.15, 0.42] } }, zoom: { hub: 1.2, drip: 1.1, range: 1.2, spout: 1.15, forge: 1.15, coal: 1.1 }, busy: (H) => H.room === 'spout', air: () => ({ wind: 0.1 }),
  keyWords: 'It’ll open one door in here, and then break. They’re only made for the one', royalWords: ['The royal key', 'It’s been kept in the spout, so it’s very clean'], hour: ['The Fourth Golden Hour', 'It’s still warm. It was being sat on'], over: ['The lid’s off', 'You can hear it from here. It’s whistling'], again: ['Mind the lava', 'You can’t say it wasn’t glowing', 'Have a sit down', 'Put the kettle on'],
  BOSS: {
    k: 'scorch', name: 'Mrs Scorch', voice: 0.74, tall: 4.2, trick: ['setstone', 'chipped'], meet: ['Oh, it’s you. I’m Mrs Scorch. I put the lid on, and it’s staying on.', 'Dragons go cold in the evenings. So the Crow King gave me a Golden Hour, and now there aren’t any.', 'I’m so warm I’ve melted right through. That sword would go in one side and out of the other.', 'But nobody’s to splash me. I go hard, like toffee, and then I crack.'], last: ['Well. I’ve not been cold like that since I was an egg.', 'It wasn’t so bad, was it? Go on, have your Golden Hour.', 'I’ll buy a blanket. I don’t know why I didn’t think of a blanket.'],
    hints: [['It goes straight through her', 'Splash her until she sets, then crack her'], ['She’s still runny', 'It takes more water now. Swish her again before it dries'], ['She’s still runny', 'Four good splashes, close together']],
    async go(f, glide, { view, play: sound }) { const x = f.x, z = f.z; f.y = 0; await glide(1.5, (e) => { f.y = e * e * 9 + Math.abs(Math.sin(e * 14)) * 0.3; f.x = x + Math.sin(e * 9) * 0.5; f.face += 0.04; for (let i = 0; i < 2; i++) view.puff(f.x + (Math.random() - 0.5) * 2, f.y, z + (Math.random() - 0.5) * 2, 1, { colour: Math.random() < 0.5 ? '#FFFFFF' : '#FFB43A', push: 1.4, size: 1, slow: 1.2 }); }); sound(['rise2']); },
  },
  happened(n, { H, once, look, say, play: sound }) {
    const [what, x, , z, more] = n; if (['drip', 'jet', 'sinks'].includes(what)) { if (Math.hypot(x - H.g.s.x, z - H.g.s.z) < 13) { H.news('near', x, z); if (what !== 'sinks') sound(n); } return what === 'jet'; }
    if (what === 'near') return true; if (what === 'quenched') once('cold', 'It’s gone out', 'He looks very upset about it', 'gold'); else if (what === 'allburn') say('That’s the lot', 'All four, all at once', 'gold'); else if (what === 'tapped') { look(x, M.ROOMS.spout.z - 6, 2.6, 1.5); say('That’s the cold tap', 'The whole place is going off the boil', 'gold'); } else if (what === 'tink') once('tink', H.room === 'lid' ? 'It won’t crack' : 'It’s cracked already', 'That sword won’t finish it, though', 'bad'); else if (what === 'setstone') once('set', 'She’s set hard', 'Crack her!', 'gold'); void more;
    return false;
  },
});
