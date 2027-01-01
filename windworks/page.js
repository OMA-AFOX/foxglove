// The Windworks: what it looks like and what it says. dungeon/play.js does the rest.
import { Color } from '../vendor/three.js';
import { play } from '../dungeon/play.js';
import { makeWindworks } from '../sim/windworks.js';
import { BELOW } from '../view/windworks.js';
import * as M from '../world/windworks.js';

play({
  id: 'windworks', name: 'The Windworks', M, make: makeWindworks, view: async () => (await import('../view/windworks.js')).drawWindworks, tints: M.TINTS, tune: 'clockwork', out: [112, 20.4, 1.57], part: 6, prize: 'kite', kit: ['sling', 'thorn', 'goggles', 'boots', 'ember'], after: ['hive', 'temple', 'hourglass', 'kettle'],
  trial: { royal: true, doors: ['dynamo', 'key1'], done: ['dynamo', 'hub', 'belts', 'fans', 'box', 'attic'], chests: ['key1', 'ledge', 'petal', 'kite', 'royal'], rest: 'door' },
  stone: ['brass', [0.14, 0.11, 0.07], { value: new Color(0, 0, 0) }], walls: { deep: 5, dark: [0.07, 0.05, 0.03], lake: BELOW },
  light: { back: '#1a130a', bright: 0.62, sky: { top: '#EAF4FF', side: '#F4E4C8', floor: '#C89858', window: 4 }, sun: { colour: '#FFF0D0', power: 2.7, from: [-0.5, 1.15, 0.42] } }, zoom: { hub: 1.15, belts: 1.25, fans: 1.25, shaft: 1.35, attic: 1.1, box: 1.2 }, busy: (H) => H.room === 'belts', air: (H) => ({ wind: ['fans', 'roof'].includes(H.room) ? 0.5 : 0.2 }),
  keyWords: 'It’ll open one door in here, and then break. They’re only made for the one', royalWords: ['The royal key', 'It’s got a little propeller on it. It doesn’t do anything'], hour: ['The Fifth Golden Hour', 'That’s all of them'], over: ['Every hour of daylight', 'The Sundial can have its evenings back'], again: ['Mind the gap', 'You can see your house from there', 'Have a sit down', 'It’s only wind'],
  BOSS: {
    k: 'cockerel', name: 'The Clockwork Cockerel', voice: 1.25, tall: 3.9, trick: ['caught'], meet: ['COCK-A-DOODLE — one moment. Ahem. I’m the Clockwork Cockerel.', 'I’m meant to crow when the sun comes up. The Crow King gave me the last Golden Hour, so it’s always just coming up.', 'You can’t hurt me. I always know which way you’re coming from, and I always face it.', 'Unless it’s windy. I can’t help that. It’s the job.'], last: ['Oh. That’s my key. I’ve never seen it from this side.', 'I’ve crowed eleven thousand times since Tuesday. I’m ever so tired.', 'Take it. And if anybody asks, it’s bedtime.'],
    hints: [['He always faces you', 'Unless there’s a wind. Those fans look as if they want a spark'], ['He always faces you', 'Spark a fan, then get round behind him. Honey keeps your feet down'], ['He’s out of reach', 'Spark a fan, then run off the edge and land behind him']],
    async go(f, glide, { view, play: sound }) { sound(['runsdown']); await glide(1.1, (e) => { f.face += 0.09 * (1 - e); }); const y0 = f.y; await glide(1.3, (e) => { f.y = y0 + e * e * 10; f.face += 0.12; view.puff(f.x + (Math.random() - 0.5) * 1.4, f.y, f.z + (Math.random() - 0.5) * 1.4, 1, { colour: Math.random() < 0.5 ? '#FFFFFF' : '#FFE27A', push: 1.2, size: 0.7, slow: 1.2 }); }); },
  },
  happened(n, { H, once, look, say, play: sound }) {
    const [what, x, , z, more] = n; if (what === 'lifted') { once('lifted', 'Warm air', 'It’ll hold you up for as long as you’re in it', ''); return false; } if (what === 'whirr') { if (H.room === 'hub') look(x, z + 1, 1.2); } else if (what === 'updraught') { look(x, z, 1.1); } else if (what === 'runsdown') { if (['belts', 'shaft'].includes(H.room)) sound(n); return true; } else if (what === 'fell' && H.room === 'fans') once('windy', 'It’s rather draughty', 'You could do with something to keep your feet on the floor', ''); else if (what === 'caught') once('caught', 'The wind’s got him', 'Get round the back!', 'gold'); else if (what === 'breaks') once('breaks', 'There goes the roof', 'You’ve got a kite, though', 'bad'); void more; void say;
    return false;
  },
});
