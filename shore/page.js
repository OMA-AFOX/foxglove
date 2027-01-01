// Somewhere between two places. dungeon/play.js does the rest.
import { Color, MeshBasicMaterial } from '../vendor/three.js';
import { play } from '../dungeon/play.js';
import { makeShore } from '../sim/shore.js';
import * as M from '../world/shore.js';

const him = (text, f) => ({ name: 'The Souldier', text, at: () => [f.x, 3.3, f.z], voice: 0.42 });
/** He doesn't fall. He thanks him, and goes */
async function finale(d) {
  const { H, g, view, mine } = d, f = d.boss(); d.lock(true); f.face = Math.atan2(g.s.z - f.z, g.s.x - f.x); g.s.face = f.face + Math.PI; view.view.look = { x: (f.x + g.s.x) / 2, y: 1, z: (f.z + g.s.z) / 2 }; view.view.want = 0.8; await d.pause(2.6); await d.say([him('Thank you.', f), him('That was a long wait.', f)]);
  H.dawn = true; d.jingle('hour'); mine.notes.souldier = 1; H.fit(); d.save(); await d.pause(2.2); const x = f.x, z = f.z, inside = d.inside; inside.sword.visible = true; f.face = -1.57; view.view.look = { x: M.SWORD[0], y: 1.4, z: M.SWORD[1] - 1 }; view.view.want = 1.15;
  await d.glide(5.5, (e) => { f.st = 'leave'; f.x = x + (M.SWORD[0] - x) * Math.min(1, e * 2); f.z = z - 7 * e; f.y = e * 0.4; for (let i = 0; i < 2; i++) view.puff(f.x + (Math.random() - 0.5) * 1.4, 0.4 + Math.random() * 2.8, f.z, 1, { colour: Math.random() < 0.5 ? '#FFF0D0' : '#CFE3EA', push: 0.5, up: 1.4, fall: -0.4, size: 0.5 + e, slow: 0.8 }); }); g.foes = g.foes.filter((q) => q !== f); await d.pause(1.6); view.view.look = null; view.view.want = d.zoom(); d.lock(false); d.save();
}
play({
  id: 'shore', name: '', M, make: makeShore, view: async () => (await import('../view/shore.js')).drawShore, tints: M.TINTS, tune: 'standeasy', fightTune: 'standeasy', out: [28.4, 192.2, 1.57], part: 6, prize: 'none', kit: ['sling', 'thorn', 'goggles', 'boots', 'ember', 'kite', 'sunthorn', 'springs'], after: ['hive', 'temple', 'hourglass', 'kettle', 'windworks'], packs: ['play', 'fight', 'loot', 'souldier', 'town'], finale,
  trial: { rest: 'ring' }, stone: ['shore', [0.1, 0.12, 0.2], { value: new Color(0, 0, 0) }], walls: { deep: 1, dark: [0.16, 0.18, 0.34], lake: () => new MeshBasicMaterial({ color: '#1A2A44' }) },
  light: { back: '#2A3452', bright: 0.55, sky: { top: '#A8D0EC', side: '#8A7ACC', floor: '#3A4A78', window: 3 }, sun: { colour: '#D8E4FF', power: 1.9, from: [-0.4, 1.0, 0.5] } }, air: () => ({ wind: 0.35, sea: 0.3 }), again: ['Again?'],
  BOSS: { k: 'souldier', name: 'The Souldier', voice: 0.42, tall: 3.5, trick: ['planted', 'unguarded'], meet: ['Ah. A fox.', 'Good. Ready when you are.'], last: [], hints: [['', ''], ['', ''], ['', '']], async go() { /* the finale sees to that */ } },
  happened(n, { told }) { const [what] = n; if (what === 'missed') { told.miss = 0; return true; } return false; },
  sword: true, lend: (p) => ({ souldier: p.souldier }),
});
