// The Hourglass: what it looks like and what it says. dungeon/play.js does the rest.
import { Color, MeshStandardMaterial } from '../vendor/three.js';
import { play } from '../dungeon/play.js';
import { makeHourglass } from '../sim/hourglass.js';
import * as M from '../world/hourglass.js';

play({
  id: 'hourglass', name: 'The Hourglass', M, make: makeHourglass, view: async () => (await import('../view/hourglass.js')).drawHourglass, tints: M.TINTS, tune: 'ticking', out: [330, 129.2, 1.57], part: 4, prize: 'boots', kit: ['sling', 'thorn', 'goggles'], after: ['hive', 'temple'],
  trial: { royal: true, doors: ['key1', 'eye', 'short'], done: ['eye', 'hands', 'choir', 'glass', 'minutes', 'sun', 'lost', 'oven', 'archive'], chests: ['key1', 'ledge', 'petal', 'boots', 'royal'], rest: 'oven' },
  stone: ['sand', [0.22, 0.16, 0.1], { value: new Color(0, 0, 0) }], walls: { deep: 2.6, dark: [0.05, 0.028, 0.012], lake: () => new MeshStandardMaterial({ color: '#3A2008', roughness: 1 }) },
  light: { back: '#140a04', bright: 0.55, sky: { top: '#FFE9C8', side: '#F0DCC0', floor: '#B8803C', window: 4 }, sun: { colour: '#FFE2B0', power: 2.4, from: [-0.5, 1.15, 0.42] } }, zoom: { glass: 1.1, minutes: 1.15, sun: 1.22, hands: 1.15, archive: 1.18, oven: 1.05 }, busy: (H) => ['glass'].includes(H.room), air: () => ({ wind: 0.12 }),
  lines: { gate: 'You’re early. Or extremely late', glass: 'Whichever half’s empty, it wants to be the other one', minutes: 'They don’t stop for anybody', lost: 'Forty umbrellas. In a desert', sun: 'Somebody’s been doing their hair in all of these', hands: 'One’s quick, one’s big, and they take turns', oven: 'Back in five minutes. That was a while ago', archive: 'Everything has its moment. It’s a very short one', court: 'He’ll see you now. Or then' },
  keyWords: 'It’ll open one door in here, and then break. They’re only made for the one', royalWords: ['The royal key', 'It’s got a cat’s face. It looks as if you’ve woken it'], hour: ['The Third Golden Hour', 'Ten to three. It’s been ten to three for a hundred years'], over: ['The sand’s running again', 'All over the desert, it’s finally ten past'], again: ['Take your time', 'He didn’t even notice', 'It was nearly a different ending', 'You’ve got ages'],
  BOSS: {
    k: 'pharaoh', name: 'The Late King', voice: 0.8, tall: 3.5, trick: ['stopped'], meet: ['Ah. You must be my three o’clock.', 'I’m the Late King. I’m late in both senses.', 'A crow left an hour with me. I’ve been meaning to give it back since Tuesday.', 'I’m afraid none of this is going to happen to me. I’ll simply have it not have.'], last: ['Oh. That one did happen.', 'Do you know, it’s rather a relief. Is that the time?', 'I’m expected in the afterlife. I said I’d be there by lunch.'],
    hints: [['Whatever you do, he un-does it', 'He’d have trouble if there wasn’t any time to do it in'], ['There are four little glasses', 'Once you’ve used one, it wants a rest'], ['He’s only quick because time is', 'The glasses are in the corners']],
    async go(f, glide, { view, play: sound }) { const x = f.x, z = f.z; await glide(1.6, (e) => { f.y = e * e * 5; f.x = x + Math.sin(e * 16) * (0.3 + e); f.z = z + Math.cos(e * 16) * (0.3 + e); f.face += 0.3; view.puff(f.x, f.y + 0.5, f.z, 1, { colour: '#F2C878', push: 1.2, size: 0.8, slow: 1.2 }); }); sound(['rewind']); },
  },
  happened(n, { H, once, look, say, play: sound }) {
    const [what, x, , z, more] = n; if (what === 'tick') { if (['minutes', 'hands', 'archive', 'lost', 'court'].includes(H.room)) sound(n); return true; }
    if (what === 'sliced') { if ((H.cuts = (H.cuts ?? 0) + 1) === 3 && !H.stoppedOnce) say('They don’t stop for anybody', 'Although that little glass is glowing', ''); return true; } if (what === 'stopped') H.stoppedOnce = true; if (what === 'stopped') once('stopped', 'Everything’s stopped', 'Except you. It won’t last', 'gold'); else if (what === 'turned') { say(H.h.turned ? 'Over it goes' : 'And back again', 'The sand’s on the move', ''); void look; } else if (what === 'sunlit') say(more === 'eye' ? 'It’s got the sun in its eye' : 'That was long enough', more === 'eye' ? 'The door’s opening' : 'Something’s turned up by the far wall', 'gold'); else if (what === 'alight') once('hot', 'Hot hot hot', 'That floor would fry an egg. You need better boots', 'bad'); else if (what === 'tipping') say('He’s turned his glass over', 'Watch the floor', 'bad'); else if (what === 'rewind') { const f = H.boss(); if (f && !(f.said > 2) && !(f.saidAt > H.time - 6)) { f.said = (f.said ?? 0) + 1; f.saidAt = H.time; say('That never happened', 'He turned the clock back', ''); } H.news('missed', x, z); }
    return false;
  },
});
