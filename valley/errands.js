// The things people ask for in the first hour: hide and seek, the sheep, the lighthouse lamp, and the Honey Fair with its shooting gallery.
// The rules are in sim/errands.js. This does the talking, the showing and the prizes. at is everything it needs from the page.
import { AdditiveBlending, CircleGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, ShaderMaterial, SphereGeometry } from '../vendor/three.js';
import { solid } from '../view/stuff.js';
import * as E from '../sim/errands.js';
import { GEAR, take } from '../sim/journey.js';

const FOUND = [
  [['fig', 'We’re the shadow.'], ['pip', 'You said it’d WORK, Fig.'], ['pip', 'Next one! Trip, trap. Trip, trap.'], ['fig', 'He means the bridge.']],
  [['pip', 'I was a troll.'], ['fig', 'I was a goat. We didn’t agree on it.'], ['pip', 'Next one’s all pink, and it smells of pie.']],
  [['pip', 'We’re apples.'], ['fig', 'I’m a pear.'], ['pip', 'Last one! Listen for the buzzing.'], ['fig', 'There isn’t any. Listen for that.']],
  [['fig', 'Bzz.'], ['pip', 'You found us FOUR TIMES. Are you a wizard?'], ['fig', 'Have our treasure. Three of them are licked.']],
  [['pip', 'We’ve been here for AGES. Did you go up all the steps?'], ['fig', 'There weren’t any steps. That was the clue. It’s the bottom.']],
  [['fig', 'I was being a stone.'], ['pip', 'He was a really good stone. I kept leaning on him.']],
  [['pip', 'A beaver nearly cut me down!'], ['fig', 'He said sorry. He said I had nice bark.']],
  [['fig', 'The café’s still not open.'], ['pip', 'That’s the second game! You’re quite good at this. For a grown-up.']],
  [['pip', 'It STINKS in here.'], ['fig', 'That’s why it’s clever.']],
  [['fig', 'I’ve got sand in everything.'], ['pip', 'We asked what time it was and a mummy shouted at us.']],
  [['pip', 'My feet are hot. My feet are so hot.'], ['fig', 'Mum thinks we’re at the library.']],
  [['pip', 'You found us EVERYWHERE. There’s nowhere left!'], ['fig', 'Mum packed us two breakfasts. We saved you one.']],
];
export function makeErrands(at) {
  const { mine, view, land, people, packs, herd, say, prize, pause, tween, play, save, hud, fray, lock } = at, { scene, puff } = view, done = mine.errands, person = (id) => people.folk.find((p) => p.id === id), flock = herd.filter((c) => c.k === 'sheep').slice(0, 5);
  const place = (id, [x, z], face) => { const p = person(id); p.x = x; p.z = z; p.y = land.height(x, z); if (face !== undefined) p.base = face; }, home = (id) => { const p = person(id); place(id, p.home, p.face); };
  const hiding = () => !!(done.hide % 5), cubs = () => { const h = hiding() && E.hidden(done.hide); if (h) { place('pip', h[0], 1.57); place('fig', h[1], 1.57); } else { home('pip'); home('fig'); } }, fair = () => at.part() >= 2;
  const giggle = (id) => { const p = person(id); puff(p.x, p.y + 0.5, p.z, 12, { colour: '#FFFFFF', push: 2, up: 1.4, fall: 0, size: 0.8, slow: 2 }); };

  // ---- Things to look at
  const stage = new Group(), town = packs.town, put = (g, x, z, turn = 0, size = 1, y = 0) => { const m = solid(g); m.position.set(x, land.height(x, z) - 0.02 + y, z); m.rotation.y = turn; m.scale.setScalar(size); stage.add(m); return m; }; scene.add(stage);
  for (const [x, z, t] of E.FAIR.stalls) { put(town.stall, x, z, t); for (const u of [-0.7, 0, 0.7]) put(town.jars ?? town.barrel, x + u, z + 0.35, 0, town.jars ? 0.6 : 0.4, 0.84); } for (const [x, z, t] of E.FAIR.bunting) put(town.bunting, x, z, t);
  const G = E.GALLERY, B = G.z - 5.5, board = new Mesh(new PlaneGeometry(5.6, 2.9), new MeshStandardMaterial({ color: '#2F7FA8', roughness: 0.9, side: DoubleSide })); board.position.set(G.x, land.height(G.x, B) + 1.55, B); board.receiveShadow = true; stage.add(board); const wood = new MeshStandardMaterial({ color: '#8A5A30', roughness: 0.85 }); for (const s of [-1, 1]) { const m = new Mesh(new CylinderGeometry(0.09, 0.11, 3.2, 8), wood); m.position.set(G.x + s * 2.8, land.height(G.x, B) + 1.6, B); m.castShadow = true; stage.add(m); } put(town.bunting, G.x, B + 0.2, 0, 0.95, 0.35);
  const range = E.ducks(), birds = range.list.map((d) => { const m = solid(packs.folk['animal.gull']); m.scale.setScalar(1.5); stage.add(m); const wave = new Mesh(new CylinderGeometry(0.035, 0.035, 1, 6), wood); stage.add(wave); return { d, m, wave }; });
  const drop = new MeshBasicMaterial({ color: '#0B4E7A', transparent: true, opacity: 0.45, depthWrite: false }), rings = Array.from({ length: 3 }, () => { const m = new Mesh(new CircleGeometry(E.SPIT.wide, 28).rotateX(-Math.PI / 2), drop); m.visible = false; scene.add(m); return m; }), blobs = rings.map(() => { const m = new Mesh(new SphereGeometry(0.34, 16, 12), new MeshStandardMaterial({ color: '#7FD3F5', roughness: 0.1 })); m.visible = false; scene.add(m); return m; }), water = E.sea();
  const L = E.LIGHT, lamp = new Group(), glass = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { much: { value: 0 } }, vertexShader: 'varying float soft, far; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); soft = abs(dot(normalize(normalMatrix * normal), normalize(p.xyz))); far = -position.x / 26.0; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float much; varying float soft, far; void main() { gl_FragColor = vec4(vec3(1.0, 0.86, 0.5) * much * soft * soft * pow(1.0 - far, 1.7), 1.0); }' }), bulb = new Mesh(new SphereGeometry(0.55, 18, 12), new MeshBasicMaterial({ color: '#FFF3C4' })); lamp.add(bulb); for (const s of [0, Math.PI]) { const g = new CylinderGeometry(0.3, 1.9, 26, 22, 12, true); g.rotateZ(Math.PI / 2); g.translate(-13, 0, 0); const m = new Mesh(g, glass); m.rotation.y = s; m.rotation.z = 0; lamp.add(m); } lamp.position.set(L.x, land.height(L.x, L.z) + 7.75, L.z); scene.add(lamp);
  const kite = new Group(), sail = new Mesh(new CircleGeometry(0.8, 4), new MeshStandardMaterial({ color: '#E8443A', side: DoubleSide, roughness: 0.8 })); sail.scale.set(0.8, 1.1, 1); kite.add(sail); for (let i = 0; i < 4; i++) { const m = new Mesh(new CircleGeometry(0.15, 3), new MeshStandardMaterial({ color: i % 2 ? '#FFD23F' : '#35B5A0', side: DoubleSide })); m.position.set(0, -1.15 - i * 0.36, 0); kite.add(m); } scene.add(kite);
  let score = null, going = false;

  const me = {
    /** Puts everybody and everything where they should be */
    set() { cubs(); stage.visible = fair(); if (fair()) place('wick', G.wick, 0.2); else home('wick'); if (done.sheep >= 2) flock.forEach((c, i) => { c.x = E.FOLD.x - 1 + (i % 3); c.z = E.FOLD.z - 0.9 + Math.floor(i / 3) * 1.3; c.y = land.height(c.x, c.z); E.settleSheep(c, i); }); },
    /** Gives true if that's what the chat was about */
    async talk(p) {
      const part = at.part(); if (part < 1 || mine.free) return false;
      if ((p.id === 'pip' || p.id === 'fig') && !done.hide) { await say([['pip', 'Hide and seek! You count. We hide.'], ['pip', 'First one’s easy. It’s by the biggest clock in the world.'], ['fig', 'It’s not a clock. It’s a stone that’s guessing.']], p); giggle('pip'); giggle('fig'); play(['appear', 0, 0, 0]); done.hide = 1; cubs(); hud.say('Pip and Fig are hiding', 'The note in your satchel has the clue', 'gold'); return true; }
      if ((p.id === 'pip' || p.id === 'fig') && (done.hide === 5 || done.hide === 10) && at.part() >= E.GAMES[done.hide / 5]) { const third = done.hide === 10; await say(third ? [['pip', 'Last game. The BIG one. We’ve got a map and a packed lunch.'], ['fig', 'And nobody’s told Mum how far it is.']] : [['pip', 'Hide and seek again! Harder this time. We’ve been practising.'], ['fig', 'I hid from Mum for a whole bath.']], p); giggle('pip'); giggle('fig'); play(['appear', 0, 0, 0]); done.hide++; cubs(); hud.say(third ? 'The third and last game' : 'The second game', 'The note in your satchel has the clue', 'gold'); return true; }
      if ((p.id === 'pip' || p.id === 'fig') && hiding()) {
        const n = done.hide; await say(FOUND[n - 1], p); const last = n % 5 === 4; if (n === 4) { mine.buttons += 60; await prize('buttons', 'Pip and Fig’s treasure', '60 buttons, and a bit of toffee', 'coin'); } if (n === 9) { mine.buttons += 150; await prize('buttons', 'Pip and Fig’s savings', '150 buttons, and the same bit of toffee', 'coin'); } if (n === 14) { const room = take(mine, 'feast'); await prize('feast', GEAR.feast[0], room ? GEAR.feast[1] : `${GEAR.feast[1]}. Your pockets are full, so choose what to wear in your satchel`); } giggle('pip'); giggle('fig'); play(['appear', 0, 0, 0]); done.hide = n + 1; cubs(); hud.say(last ? 'They’ve gone home for tea' : `Found them! That’s ${n % 5} of 4`, last ? (n === 4 ? 'There’s a kite in it, by the look of things' : n === 9 ? 'They looked as if they were planning something' : 'They’ve retired') : 'There’s a new clue in your satchel', 'gold'); return true; }
      if (p.id === 'dray' && !(done.sheep >= 1)) { await say([['dray', 'You’ve got legs. I’ve five sheep that want to be in the fold.'], ['dray', 'It’s at the top of the pasture. Three walls. You can’t miss the fourth, there isn’t one.'], ['dray', 'Run at one and it goes the other way. That’s the whole of farming.']], p); done.sheep = 1; return true; }
      if (p.id === 'morwenna' && !(done.lamp >= 1)) { await say([['morwenna', 'The lamp’s gone out. In a lighthouse, that’s most of the job.'], ['morwenna', 'There’s a fire by the footbridge. Carry me some on your tail, would you?'], ['morwenna', 'The sea’ll spit at you all the way. It’s aiming for where you’re going to be.']], p); done.lamp = 1; return true; }
      if (p.id === 'morwenna' && done.lamp === 2 && !(at.chats().morwlit > 0)) { at.chats().morwlit = 1; await say([['morwenna', 'A ship’s just changed its mind about that rock.'], ['morwenna', 'That was you, that was.']], p); return true; }
      if (p.id === 'wick' && fair()) {
        if (!mine.gear.has('sling')) { await say([['wick', '...'], ['wick', 'Ducks.'], ['wick', 'Bring a sling.']], p); return true; }
        const i = await at.ask(done.ducks ? `Ducks. Your best’s ${done.ducks}.` : '... Ducks. Wooden ones. I checked.', ['Have a go', 'Not now'], p.id); if (i === 0) me.start(); return true;
      }
      return false;
    },
    async start() { lock(true); at.fade(true); await pause(0.35); at.put(G.x, G.z, -1.57); at.fade(false); await pause(0.3); hud.say('Ready...', `Hold ${at.key('sling')} to aim, and let go. ${G.acorns} acorns. Hit ${G.prize} for a prize`, 'gold'); await pause(1.5); range.on = G.secs; range.score = 0; range.left = G.acorns; going = true; view.view.look = { x: G.x, y: 0.9, z: G.z - 3.1 }; view.view.want = 0.78; play(['bell']); lock(false); },
    async over() {
      going = false; lock(true); play(['bell']); view.view.look = null; const n = range.score, first = !(done.ducks >= G.prize), best = n > (done.ducks ?? 0); done.ducks = Math.max(done.ducks ?? 0, Math.min(99, n)); score?.remove(); score = null; await pause(0.5);
      if (n >= G.prize && first) { mine.buttons += 80; await prize('buttons', `${n} ducks!`, 'And 80 buttons. Wick nearly smiled', 'item'); } else hud.say(`${n} duck${n === 1 ? '' : 's'}`, n >= G.prize ? (best ? 'That’s your best yet' : 'Very tidy') : `${G.prize} wins the prize. Have another go`, n >= G.prize ? 'gold' : ''); lock(false); save();
    },
    /** While he's at the counter he stays there, unless he rolls or walks off */
    get playing() { return going; }, range,
    /** One acorn gone. When the last one's landed, that's it */
    flung() { if (going && --range.left <= 0) range.on = Math.min(range.on, 0.8); },
    targets: () => (going && !at.mouse() ? range.list.filter((d) => !d.down && d.edge > 0.5).map((d) => ({ x: d.x, z: d.z })) : []),
    shot(q) { if (!going) return false; const d = E.struck(range, q); if (!d) return false; play(['ding', 0, 0, 0, d.j]); fray.pop('+1', d.x, land.height(d.x, d.z) + d.y + 0.4, d.z, 'gold', 0.7); puff(d.x, land.height(d.x, d.z) + d.y, d.z, 9, { colour: '#FFFFFF', push: 2.4, up: 1.5, fall: 5, size: 0.6 }); return true; },
    /** A flame, close enough to the lighthouse */
    async light(coat, s) {
      if (coat !== 'fire' || done.lamp !== 1 || Math.hypot(s.x - L.x, s.z - L.z) > L.reach) return; done.lamp = 2; lock(true); view.view.look = { x: L.x, y: 5.2, z: L.z }; view.view.want = 1.5; play(['appear', 0, 0, 0]); await tween(1.1, (k) => { for (let i = 0; i < 2; i++) { const a = k * 14 + i * 3.14; puff(L.x + Math.cos(a) * (1.6 - k * 0.6), land.height(L.x, L.z) + 0.6 + k * 7, L.z + Math.sin(a) * (1.6 - k * 0.6), 1, { colour: '#FF9A2E', push: 0.2, up: 0.4, fall: 0, size: 0.7, slow: 1.6 }); } });
      lit = 0.001; at.jingle('win'); puff(L.x, land.height(L.x, L.z) + 7.7, L.z, 26, { colour: '#FFE27A', push: 5, up: 1, fall: 0, size: 1, slow: 1.4 }); hud.say('The lighthouse is lit', 'You’ll see it from all over, after dark', 'gold'); const was = at.hour(); if (was > 6.5 && was < 19.2) await tween(2.4, (k) => at.hour(was + (20.6 - was) * k)); await pause(2.2); view.view.look = null; mine.petals++; await prize('petal', 'Heart petal', 'It washed up with the tide. It’s no use to a seal', 'item'); lock(false); save();
    },
    step(dt, s, free) {
      if (done.sheep === 1 && Math.abs(s.x - 78) < 24 && Math.abs(s.z - 146) < 22) { const n = E.count(flock); if (n) { const all = flock.filter((c) => c.calm).length; play(['coin']); fray.pop(`${all} of 5`, E.FOLD.x, land.height(E.FOLD.x, E.FOLD.z) + 1.4, E.FOLD.z, 'gold', 1.4); if (all === 5) { done.sheep = 2; (async () => { lock(true); await pause(0.7); mine.petals++; await prize('petal', 'Heart petal', 'One of them had been sitting on it', 'item'); hud.say('That’s all five', 'Dray’s going to be unbearable about this', 'gold'); lock(false); save(); })(); } } }
      const g = at.game(), carrying = free && done.lamp === 1 && g.coat?.kind === 'fire' && Math.hypot(s.x - 147, s.z - 201) < 15; for (const d of E.spit(water, s, carrying, dt)) { puff(d.x, land.height(d.x, d.z) + 0.2, d.z, 16, { colour: '#9FE2FA', push: 3, up: 3, fall: 8, size: 0.8 }); play(['quench', d.x, 0, d.z]); if (g.coat?.kind === 'fire' && Math.hypot(d.x - s.x, d.z - s.z) < E.SPIT.wide && !s.rolling) { g.coat = null; hud.say('Out it went', 'The fire’s back by the footbridge', 'bad'); } }
      if (fair()) { E.shoot(range, dt); if (going) { if (range.on <= 0) me.over(); else if (Math.hypot(s.x - G.x, s.z - G.z) > 3.4) { range.on = 0; me.over(); } } }
      if (fair() && !done.fair && free && at.chats().homeHive && Math.hypot(s.x - E.GREEN[0], s.z - E.GREEN[1]) < 10) me.party();
    },
    /** The village turns out for him, the first time he's back with an hour */
    async party() {
      done.fair = 1; lock(true); stage.visible = true; at.fade(true); await pause(0.45); const who = { marigold: [110.2, 173.2], saffron: [113.6, 172.9], tansy: [115.6, 174.6], pike: [108.4, 174.8], dray: [107.9, 177], quill: [116, 177.2] }; for (const [id, q] of Object.entries(who)) { place(id, q); const p = person(id); p.goal = Math.atan2(176.6 - q[1], 112 - q[0]); } if (!hiding()) { place('pip', [110.4, 178.6]); place('fig', [113.8, 178.7]); } at.hour(16.4); at.put(112, 176.4, -1.57); view.view.look = { x: 112, y: 1.4, z: 175.4 }; view.view.want = 0.98; view.settle(); at.fade(false); await pause(0.5); at.jingle('win'); play(['won']);
      for (let i = 0; i < 12; i++) { puff(112 + Math.cos(i * 0.9) * 4, land.height(112, 176) + 3.4, 176 + Math.sin(i * 0.9) * 3, 7, { colour: ['#FFD23F', '#E8443A', '#35B5A0', '#8E5BD0', '#FFFFFF'][i % 5], push: 2.4, up: 1.5, fall: 1.8, size: 0.6, slow: 0.7 }); await pause(0.13); } await pause(0.5);
      await say(at.fair, null, { x: 112, y: 1.2, z: 174.6 }); if (mine.gear.has('bell')) { mine.buttons += 100; await prize('buttons', 'A whip-round', '100 buttons, from everybody', 'item'); } else { mine.gear.add('bell'); await prize('bell', ...at.gear.bell, 'item'); }
      hud.say('The Honey Fair’s on', 'Wick’s got something set up, down towards the harbour', 'gold'); await pause(1.4); at.fade(true); await pause(0.45); for (const id of Object.keys(who)) { home(id); person(id).goal = undefined; } cubs(); view.view.look = null; at.fade(false); lock(false); save();
    },
    show(t, dt, s, dusk) {
      const near = Math.hypot(s.x - 110, s.z - 180) < 34; stage.visible = fair() && near;
      if (stage.visible) for (const { d, m, wave } of birds) { const y = land.height(d.x, d.z), k = d.down > 0 ? Math.min(1, (2.4 - d.down) / 0.12) * Math.min(1, d.down / 0.15) : 0; m.position.set(d.x, y + d.y + Math.sin(t * 5 + d.x * 2) * 0.05, d.z); m.rotation.set(-1.5 * k, d.r.speed > 0 ? 0 : Math.PI, 0); m.scale.setScalar(1.5 * Math.max(0.01, d.edge)); wave.position.set(d.x, y + d.y / 2, d.z - 0.04); wave.scale.set(1, d.y, 1); wave.visible = d.edge > 0.2; }
      rings.forEach((m, i) => { const d = water.drops[i], b = blobs[i]; m.visible = !!d && !d.done; b.visible = m.visible; if (m.visible) { const k = d.t / E.SPIT.fall, y = land.height(d.x, d.z); m.position.set(d.x, y + 0.07, d.z); m.scale.setScalar(0.35 + 0.65 * k); b.position.set(d.x + (1 - k) * 3, y + 0.3 + (1 - k * k) * 7, d.z + (1 - k) * 5); } });
      if (done.lamp === 2) lit = Math.min(1, lit + dt * 0.8); lamp.visible = lit > 0; if (lamp.visible) { lamp.rotation.y = t * 0.55; glass.uniforms.much.value = lit * (0.08 + 0.55 * dusk); bulb.scale.setScalar(lit); }
      kite.visible = done.hide >= 5 && !hiding() && Math.hypot(s.x - 112, s.z - 176) < 26; if (kite.visible) { kite.position.set(111 + Math.sin(t * 0.7) * 1.6, land.height(112, 176) + 5 + Math.sin(t * 1.3) * 0.5, 173.6 + Math.cos(t * 0.5) * 0.8); kite.rotation.set(-0.5, 0, Math.sin(t * 1.1) * 0.35); }
      if (going) { score ??= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'score' })); const words = `${range.score} hit · ${Math.max(0, range.left)} left`; if (score.textContent !== words) score.textContent = words; }
    },
  };
  let lit = done.lamp === 2 ? 1 : 0; me.set(); return me;
}
