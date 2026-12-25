// The demo people can play while the rest is being built. The rules are in sim/night.js. This draws it and asks the questions.
import { PLAN as FIGHT, SLICE, begin, step } from '../sim/fight.js';
import { PLAN as WALK } from '../sim/feel.js';
import { graze, herd } from '../sim/critters.js';
import { DAWN, GIFTS, HOURS, makeNight } from '../sim/night.js';
import { SHEEP, YARD, makeYard } from '../sim/yard.js';
import { jolt, makeFray } from '../ui/fray.js';
import { makeInput } from '../ui/input.js';
import { bit, makeJourney } from '../ui/journey.js';
import { mute, play, wake } from '../sound/feet.js';
import { playFight, quietFight, wakeFight } from '../sound/fight.js';
import { air, caw, quietAir, wakeAir } from '../sound/air.js';

const $ = (id) => document.getElementById(id), canvas = $('stage'), ask = new URLSearchParams(location.search), still = ask.has('still'), KEEP = 'foxglove-night', small = Math.min(innerWidth, innerHeight) < 600, make = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const kept = (() => { try { return JSON.parse(localStorage.getItem(KEEP)) ?? {}; } catch { return {}; } })(), save = () => { if (still) return; try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch { /* it won't be remembered */ } };
const feel = { ...FIGHT }, move = { ...WALK }, input = makeInput(canvas, { stick: $('stick'), tap: 'sword', onFirst: () => { wake(); wakeFight(); wakeAir(); } });
const FROM = { x: 141.6, z: 149.2, face: 2.2 }; let g, night, view, land, place, show, sky, mood, things, king, before, foes = [], over = 0, last, clock = 3, pace = 0, placeFor = 0, V, asked = null, flying = null;
const lots = (e) => { const t = Math.round(e); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

// ---- Cards. Only one's ever up, and nothing moves behind it
const card = $('card');
/** picks: [[words, what it does]]. fill puts anything else in */
function put(head, words, picks, fill) {
  const box = make('div'), goes = make('div', undefined, 'goes'), h = make('h2', head); h.id = 'head'; box.append(h); for (const t of [words].flat()) if (t) box.append(make('p', t)); fill?.(box);
  for (const [text, go] of picks) { const b = typeof go === 'string' ? Object.assign(make('a', text), { href: go }) : make('button', text); if (typeof go !== 'string') { b.type = 'button'; b.addEventListener('click', go); } goes.append(b); } if (picks.length) box.append(goes);
  card.replaceChildren(box); card.hidden = false; card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); document.body.dataset.card = '1'; asked = performance.now(); input.take(); input.down.clear(); (box.querySelector('.gifts button') ?? goes.firstChild)?.focus({ preventScroll: true });
}
const away = () => { card.hidden = true; card.replaceChildren(); delete document.body.dataset.card; asked = null; input.take(); input.down.clear(); canvas.focus({ preventScroll: true }); };
/** The keyboard and a controller can choose too. For the first moment a card ignores the sword button, since he was probably still swinging it */
function choose(hits) {
  const all = [...card.querySelectorAll('button, a')], at = all.indexOf(document.activeElement); if (!all.length) return; for (const [k, d] of [['left', -1], ['up', -1], ['right', 1], ['down', 1]]) if (hits.has(k)) all[(Math.max(0, at) + d + all.length) % all.length].focus();
  if (performance.now() - asked > 450 && (hits.has('do') || hits.has('pad') || (hits.has('sword') && !hits.has('click')))) (all[at] ?? all[0]).click(); else if (hits.has('back') && card.dataset.kind === 'pause') away();
}
const hush = () => { mute(kept.quiet); quietFight(kept.quiet); quietAir(kept.quiet); }, open = (kind, ...rest) => { card.dataset.kind = kind; put(...rest); };
const keys = (box) => { if (input.using === 'touch' || matchMedia('(pointer: coarse)').matches) return box.append(make('p', 'Slide your left thumb to run. The buttons do the rest. Hold Sword for a spin.')); const d = make('dl', undefined, 'how'); for (const [k, t] of input.using === 'pad' ? [['X', 'Sword. Hold it, then let go, to spin'], ['A', 'Roll out of the way'], ['Y', 'Tail']] : [['WASD', 'Run'], ['J', 'Sword, or click. Hold it, then let go, to spin'], ['Space', 'Roll out of the way'], ['K', 'Tail, or right click']]) { const a = make('dt'); a.append(make('kbd', k)); d.append(a, make('dd', t)); } box.append(d); };
const HOME = ['Back to Foxglove', '../'];
function welcome() { open('start', 'One Night on the Bridge', 'The Crow King wants the bridge by morning. You’re standing next to it.', [['Hold the bridge', () => { away(); caw(); night.fit(); night.begin(0); }], HOME], (box) => { keys(box); box.append(make('p', 'Dip your tail in the fire, the river, a beehive or a sheep. Then swish it at somebody.')); }); }
function gifts() { const o = night.offer(); open('gift', 'They’ve gone. Take something', 'More will be along at ' + HOURS[night.n + 1].say.toLowerCase() + '.', [], (box) => { const row = make('div', undefined, 'gifts'); for (const k of o) { const b = make('button'), pic = bit(k); b.type = 'button'; b.append(pic, make('b', GIFTS[k][0]), make('span', GIFTS[k][1])); b.addEventListener('click', () => { away(); playFight(['level']); night.take(k); }); row.append(b); } box.append(row); }); }
function lost() { const h = night.now; open('lost', 'That’s the bridge gone', `They got past you at ${h.say.toLowerCase()}. ${['The young ones, too.', 'By bin lid.', 'By people who were already dead.', 'Nobody blames you. Hornets.', 'Try the honey.', 'It’s all right. It rolled.', 'He was very polite about it.'][night.n]}`, [['Try that hour again', () => { away(); night.again(); }], ['Start the night again', afresh], HOME]); }
function morning() {
  const best = !kept.best || night.time < kept.best; if (best) kept.best = night.time; kept.wins = (kept.wins ?? 0) + 1; save();
  open('won', 'Morning', ['The bridge is still yours, and so is the daylight, for now.', 'The rest of the valley’s being built: five dungeons, a flying king and a lot of buttons.'], [['Play again', afresh], HOME], (box) => { const d = make('dl', undefined, 'tally'); for (const [k, v] of [['of fighting', lots(night.time)], [night.tries === 1 ? 'try' : 'tries', night.tries], ['your best', lots(kept.best)]]) { const q = make('div'); q.append(make('dt', k), make('dd', v)); d.append(q); } box.append(d); const got = make('div', undefined, 'got'); for (const k of night.gifts) got.append(bit(k)); box.append(got); });
}
function afresh() { away(); setup(); night.begin(0); }
function pause() { if (asked || !g || g.out > 0 || ['won', 'gift', 'wait'].includes(night.stage)) return; open('pause', 'Paused', '', [['Carry on', away], [kept.quiet ? 'Sound on' : 'Sound off', () => { kept.quiet = !kept.quiet; hush(); save(); away(); }], ['Start again', afresh], HOME]); }
$('opts').addEventListener('click', (e) => { e.currentTarget.blur(); pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
for (const [id, k] of [['sword', 'sword'], ['tail', 'tail'], ['act', 'roll']]) { const b = $(id); b.addEventListener('pointerdown', (e) => { wake(); wakeFight(); wakeAir(); input.mouse.used = false; input.hit(k); if (id === 'sword') input.down.add('thumb'); e.preventDefault(); }); for (const end of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(end, () => input.down.delete('thumb')); } if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');

// ---- What happens
const project = ([x, y, z]) => { V.set(x, y, z).project(view.stage.camera); return [(V.x * 0.5 + 0.5) * innerWidth, (0.5 - V.y * 0.5) * innerHeight]; }, fray = makeFray({ hearts: $('hearts'), coat: $('coat'), over: $('over'), hint: $('dip'), project, input, canDip: () => !['wait', 'won'].includes(night.stage) }), hud = makeJourney({ purse: $('over'), toasts: $('over'), bag: $('over'), boss: $('boss'), haze: $('over'), held: $('over') });
const title = (big, little, secs) => { $('place').textContent = big; if (little) $('place').append(make('small', little)); $('place').classList.add('on'); placeFor = secs; };
let ending = 0;
function happened(n) {
  const [what] = n; if (what === 'hour') { const h = HOURS[n[4]]; title(h.say, h.note, 3.6); playFight(['bell']); return; } if (what === 'more') { caw(); return; } if (what === 'held') { ending = 1.3; playFight(['won']); return; } if (what === 'dawn') { ending = 5.2; title('Morning', undefined, 4); playFight(['won']); flying = { t: 0, away: true }; return; }
  show.news(n); playFight(n); fray.news(n); view.shake(jolt(n) * feel.shake); if (what === 'down') ending = 1.35;
}
const copy = () => ({ x: g.s.x, y: g.s.y, z: g.s.z, face: g.s.face, ran: g.s.ran, foes: new Map(g.foes.map((f) => [f.id, { x: f.x, y: f.y, z: f.z, face: f.face, ran: f.ran }])) });
/** The way from the fox to the pointer, along the ground */
function pointed() { const c = view.stage.camera; V.set((input.mouse.x / innerWidth) * 2 - 1, 1 - (input.mouse.y / innerHeight) * 2, 0.5).unproject(c).sub(c.position); const k = (g.s.y + 0.4 - c.position.y) / V.y, x = c.position.x + V.x * k - g.s.x, z = c.position.z + V.z * k - g.s.z; return Math.hypot(x, z) < 0.25 ? null : Math.atan2(z, x); }
/** A new night, in the same place */
function setup() {
  Object.assign(feel, FIGHT); Object.assign(move, WALK); if (!g) { g = begin(place, YARD, FROM); g.sheep = herd(place, SHEEP).map((c) => Object.assign(c, { calm: true })); } g.tuned = feel; for (const k of g.live) g.fire[k] = g.ash[k] = g.honey[k] = g.wet[k] = 0; g.live.clear(); Object.assign(g.s, { x: FROM.x, z: FROM.z, y: place.top(FROM.x, FROM.z), face: FROM.face, vx: 0, vz: 0, rolling: 0 }); night = makeNight(g, feel, move); before = copy(); ending = 0; $('boss').hidden = true; view?.jump();
}
let aim = null;
function live(dt, push = input.push(), hits = input.take(), holding = input.holding) {
  if (asked) { choose(hits); return; } if (hits.has('back')) { pause(); if (asked) return; }
  const free = !['wait', 'won'].includes(night.stage), press = { sword: free && hits.has('sword'), tail: free && hits.has('tail'), roll: free && (hits.has('roll') || hits.has('pad')) }; if (press.sword || press.tail) aim = input.mouse.used ? pointed() : null; over += dt; let once = press;
  while (over >= SLICE) { over -= SLICE; before = copy(); if (g.out > 0 && g.out < 0.15) continue; /* it's up to him what happens next */ step(g, free ? push : { x: 0, z: 0 }, once, free && holding, aim, move, feel); night.tick(SLICE); once = {}; for (const n of g.s.news) { const where = place.surface(n[1], n[3], n[2]); view.news(n, where); play(n, where); } g.s.news.length = 0; for (const n of g.news.splice(0)) happened(n); }
  for (const n of graze(g.sheep, g.s, dt, place)) play(['baa', 0, 0, 0, 1], 'grass'); if ((placeFor -= dt) < 0) $('place').classList.remove('on');
  if (ending > 0 && (ending -= dt) <= 0) (g.out > 0 ? lost : night.stage === 'won' ? morning : gifts)();
  if ((pace += dt) > 0.4) { pace = 0; air({ sea: 0, stream: Math.max(0.15, Math.min(0.8, (g.s.x - 130) / 18)), wind: 0.08, dusk: sky.dusk }); }
}
const mix = (a, b, k) => a + (b - a) * k, turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
/** He crosses the sky with the day's last hour, and comes back without it */
function flight(dt, t) { king.root.visible = !!flying; if (!flying) return; flying.t += dt; const k = flying.t / 4.2, s = flying.away ? -1 : 1; if (k > 1) { flying = null; return; } fly(king, t * 1.4); king.sun.visible = !flying.away; const y = land.height(134, 146); king.root.position.set(view.view.x + s * (k - 0.5) * 30, y + 4.6 + Math.sin(k * 3.14) * 0.6, view.view.z + 0.5 - k * 2); king.root.rotation.set(0, s > 0 ? 0 : Math.PI, 0.1 * s); }
let fly;
function draw(dt, t) {
  const s = g.s, k = over / SLICE, v = Math.hypot(s.vx, s.vz) || 1, q = { x: mix(before.x, s.x, k), y: mix(before.y, s.y, k), z: mix(before.z, s.z, k), face: turn(before.face, s.face, k), ran: mix(before.ran, s.ran, k), pace: s.pace, dx: s.vx / v, dz: s.vz / v, rolling: s.rolling ? Math.max(1e-6, s.rolling - SLICE * (1 - k)) : 0, up: s.up, act: g.act, charge: g.charge, ready: g.ready, out: g.out };
  foes = g.foes.map((f) => { const b = before.foes.get(f.id); return b ? { ...f, x: mix(b.x, f.x, k), y: mix(b.y, f.y, k), z: mix(b.z, f.z, k), face: turn(b.face, f.face, k), ran: mix(b.ran, f.ran, k) } : f; }); const hour = night.hour % 24; sky.show(Math.round(hour * 50) / 50); mood.light(sky.dusk); flight(dt, t); view.draw(q, move, t); fray.show(g, foes, dt); hud.boss(g);
  const d = $('dial').firstElementChild; d.style.transform = `rotate(${((hour - 12) / 24) * 360}deg) translateY(-13px)`; d.style.background = sky.dusk > 0.6 ? '#dfe8ff' : '#ffd23f'; const words = input.using === 'pad' ? 'X sword, hold to spin · Y tail · A roll · Start to pause' : 'WASD to run · J or click: sword, hold to spin · K or right click: tail · Space: roll'; if ($('keys').textContent !== words) $('keys').textContent = words;
}

const PACKS = ['play', 'town', 'wild', 'lands', 'folk', 'fight'], bar = $('wait').querySelector('b'), to = (p) => { bar.style.width = `${p}%`; };
try {
  const [M, { load }, T, K, F, { Vector3 }, { makeMood }, crown] = await Promise.all([import('../view/valley.js'), import('../view/stuff.js'), import('../view/things.js'), import('../view/sky.js'), import('../view/fight.js'), import('../vendor/three.js'), import('../view/mood.js'), import('../view/king.js')]); V = new Vector3(); fly = crown.fly; to(4);
  { const { onBytes, weigh } = await import('../view/keep.js'), all = weigh([...PACKS.map((k) => `models/baked/${k}.mesh`), 'world/land.gz', 'world/tint.webp', 'view/stuff.webp', 'view/land.webp']); onBytes((n) => to(4 + Math.min(1, n / all) * 84)); }
  const packs = {}, [l] = await Promise.all([M.fetchLand(), M.warm(), ...PACKS.map(async (k) => Object.assign(packs, await load(k)))]); land = l; const yard = makeYard(land); place = yard.place; setup(); view = await M.makeValley(canvas, land, { small }); const props = M.pick(packs.play, 'props'), kings = M.pick(packs.play, 'king');
  things = T.drawThings(view.scene, yard.all, { town: packs.town, wild: packs.wild, lands: packs.lands, folk: packs.folk, props, king: kings }, { small }); view.hides = things.hides; view.lights = things.lights; sky = K.makeSky(view); mood = makeMood(view, { small }); show = F.drawFight(view, g, { fight: packs.fight, town: packs.town, props }, { small }); king = crown.makeKing(kings); king.root.scale.setScalar(1.7); king.root.visible = false; view.scene.add(king.root); hush();
  view.also((t, dt, s) => { things.show(t, dt, s, sky.dusk); mood.show(t, dt, s, view.view); show.show(t, dt, s, foes); }); to(94);
  if (still) { window.__night = { get g() { return g; }, get night() { return night; }, view, feel, move, input, welcome, gifts, lost, morning, pause, away, HOURS, DAWN, king: (o) => { flying = o; }, go(secs, { push = { x: 0, z: 0 }, hits = [], hold = false, frames = 2 } = {}) { const n = Math.round(secs * 60); for (let i = 0; i < n; i++) { clock += 1 / 60; live(1 / 60, push, new Set(i ? [] : hits), hold); if (i >= n - frames) draw(1 / 60, clock); } } }; draw(0.016, clock); draw(0.016, clock); $('wait').remove(); }
  else { draw(0.016, 3); draw(0.016, 3.02); to(100); flying = { t: 0.7 }; setTimeout(() => { if (!asked) welcome(); }, 2600); $('wait').style.opacity = 0; setTimeout(() => $('wait').remove(), 700); const frame = (now) => { requestAnimationFrame(frame); const dt = Math.min(0.1, (now - (last ?? now)) / 1000); last = now; live(dt); draw(dt, now / 1000); }; requestAnimationFrame(frame); }
} catch (e) { console.error(e); if ($('wait')) { $('wait').querySelector('p').textContent = 'This needs a browser with 3D graphics switched on.'; $('wait').querySelector('i').remove(); } }
