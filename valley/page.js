import { PLAN, SLIDERS } from '../sim/feel.js';
import { SLICE, begin, makePlace, walk } from '../sim/valley.js';
import { graze, herd as gather } from '../sim/critters.js';
import { furnish, solids } from '../world/things.js';
import { PEOPLE, PLACES, POSTS, SCENES, SIGNS } from '../world/people.js';
import { DEEP, WIDE, square } from '../world/plan.js';
import { makeInput } from '../ui/input.js';
import { makeTalk } from '../ui/talk.js';
import { makeMap } from '../ui/map.js';
import { mute, play, wake } from '../sound/feet.js';
import { air, caw, quietAir, voice, wakeAir } from '../sound/air.js';

const $ = (id) => document.getElementById(id), canvas = $('stage'), ask = new URLSearchParams(location.search), KEEP = 'foxglove-explore', read = (k) => { try { return JSON.parse(localStorage.getItem(k)) ?? {}; } catch { return {}; } }, kept = ask.has('fresh') ? {} : read(KEEP), pause = (s) => new Promise((r) => { setTimeout(r, s * 1000); });
// The way he moves comes from the movement test, if it's been set there
const feel = { ...PLAN }, tuned = read('foxglove-feel').feel ?? {}; for (const [k, [, lo, hi]] of Object.values(SLIDERS).flatMap(Object.entries)) if (typeof tuned[k] === 'number') feel[k] = Math.min(hi, Math.max(lo, tuned[k]));
const me = { part: kept.part ?? 0, hour: kept.hour ?? 16.6, seen: new Set(kept.seen ?? []), posts: new Set(kept.posts ?? []), chats: kept.chats ?? {}, quiet: !!kept.quiet, met: kept.met ?? false };
const bar = $('wait').querySelector('b'), step1 = (p) => { bar.style.width = `${p}%`; };

let mood, view, land, place, s, before, talk, map, people, sky, things, herd, locked = false, shownSquare, hint, still = ask.has('still'), clock = 3;
const save = () => { if (still) return; try { localStorage.setItem(KEEP, JSON.stringify({ part: me.part, hour: +me.hour.toFixed(2), seen: [...me.seen], posts: [...me.posts], chats: me.chats, quiet: me.quiet, met: me.met, at: [+s.x.toFixed(2), +s.z.toFixed(2), +s.face.toFixed(2)] })); } catch { /* it won't be remembered */ } };
const copy = () => ({ x: s.x, y: s.y, z: s.z, face: s.face, ran: s.ran }), put = (x, z, face = s?.face ?? 0) => { s = begin(place, x, z, face); before = copy(); view.jump(); mood?.jump(); };
const input = makeInput(canvas, { stick: $('stick'), onFirst: () => { wake(); wakeAir(); } });

// ---- Talking
const VOICE = { pip: 1.9, fig: 2.05, saffron: 1.35, marigold: 1.3, tansy: 1.0, juniper: 1.45, nettle: 1.15, quill: 1.6, corvin: 1.5, ama: 1.25, morwenna: 0.85, bramwell: 0.72, dray: 0.78, gruff: 0.82, pike: 0.95, chip: 1.05, wick: 0.9, semolina: 1.45, humphrey: 0.68, clinker: 0.95, bogart: 0.8, shiver: 1.7, king: 0.62, fox: 1 };
const person = (id) => people.folk.find((p) => p.id === id), head = (id) => () => { if (id === 'king') { const k = people.king.root.position; return [k.x, k.y + 1.9, k.z]; } if (id === 'fox') return [s.x, s.y + 2.2, s.z]; const p = person(id), t = { pip: 0.75, fig: 0.7, wick: 1.45, saffron: 1.25, humphrey: 1.25, bogart: 0.8, shiver: 0.78, semolina: 1.15 }[id] ?? 1; return [p.x, p.y + 1.85 * t + 0.35, p.z]; };
const lines = (list) => list.map(([id, text]) => ({ name: id === 'fox' ? '' : id === 'king' ? 'The Crow King' : PEOPLE[id].name, text, at: head(id), voice: VOICE[id], id }));
async function speak(list, focus) { view.view.look = focus ?? null; view.view.want = focus ? 0.84 : zoomHere(); await talk.say(lines(list)); view.view.look = null; }
async function chat(p) {
  const sets = Object.keys(p.says).map(Number).filter((k) => k <= me.part), at = Math.max(...sets), list = p.says[at], key = `${p.id}${at}`, n = me.chats[key] ?? 0; me.chats[key] = (n + 1) % list.length; locked = true; p.talking = 1; s.face = Math.atan2(p.z - s.z, p.x - s.x);
  const mid = { x: (p.x + s.x) / 2, y: s.y + 0.4, z: (p.z + s.z) / 2 }; await speak(list[n % list.length].map((t) => [p.id, t]), mid); p.talking = 0; locked = false; save();
}
/** Step back, and look further north, near anything big */
const BIG = [[330, 126, 13, 1.7, 6], [276, 188, 9, 1.35, 4], [304, 40, 17, 1.35, 0.5], [311, 197, 8, 1.2, 2], [304.4, 104, 8, 1.2, 1.5], [291, 80, 6, 1.12, 1.6], [112, 13.8, 13, 1.55, 3.2], [208, 105.2, 12, 1.45, 3], [16, 174.6, 11, 1.35, 2.2], [150.6, 211.2, 7, 1.4, 1.5], [112, 64, 9, 1.2, 2.4], [144, 67, 11, 1.25, 2.6], [104.4, 166.2, 6, 1.1, 1.2]], zoomHere = () => { const b = BIG.find(([x, z, r]) => Math.hypot(x - s.x, z - s.z) < r); view.view.wantNorth = b?.[4] ?? 0; return b?.[3] ?? zoomIn(); };
const zoomIn = () => ({ D5: 1.2, E1: 1.4, A6: 1.2, G4: 1.15, J1: 1.2, K1: 1.2, K2: 1.2, D1: 1.2, B2: 1.15, E2: 1.12, C3: 1.12, C4: 1.12 }[square(s.x, s.z)] ?? 1);
async function post(at) {
  const [name, , ,] = at; me.posts.add(name); const others = POSTS.filter((p) => p[0] !== name && me.posts.has(p[0])); locked = true;
  if (!others.length) { await talk.say([{ text: 'A post box, big enough for a letter.', at: () => [at[1], s.y + 2, at[2] - 1.4] }, { text: 'Or a fox. Quill says you can post yourself between any two you’ve used.', at: () => [at[1], s.y + 2, at[2] - 1.4] }]); } else { const i = await talk.ask('Post yourself to...', [...others.map((p) => p[0]), 'Stay here'], () => [at[1], s.y + 2, at[2] - 1.4]); if (others[i]) await travel(others[i][1], others[i][2], 1.57); } locked = false; save();
}
async function travel(x, z, face = 1.57) { $('fade').classList.add('on'); await pause(0.4); put(x, z, face); view.view.want = zoomHere(); view.jump(); await pause(0.15); $('fade').classList.remove('on'); }
async function rest(f) { locked = true; const night = sky.dusk > 0.5, i = await talk.ask('Sit by the fire until...', ['Morning', 'Midday', 'Evening', 'Night', 'Never mind'], () => [f.x, f.y + 1.2, f.z]); if (i >= 0 && i < 4) { $('fade').classList.add('on'); await pause(0.45); me.hour = [7, 12.5, 17.8, 21.5][i]; await pause(0.3); $('fade').classList.remove('on'); } locked = false; save(); return night; }

// ---- The story so far
async function arrive() { locked = true; me.met = true; const p = person('pike'); put(108.6, 211.6, -1.57); await pause(0.8); p.talking = 1; await speak(SCENES.arrive, { x: 109.6, y: 1.2, z: 210 }); p.talking = 0; locked = false; save(); }
async function theft() {
  locked = true; const top = land.height(112, 141.4), k = people.king.root; hint = null; view.view.look = { x: 112, y: top + 2, z: 142.6 }; view.view.want = 1.3; await pause(1.1); people.stolen = true; k.visible = true; k.scale.setScalar(1.35); k.rotation.set(0, -1.5, 0.42); const from = [126, top + 12, 128], perch = [112.2, top + 4.1, 142.2]; caw(); await glide(k, from, perch, 1.5); s.face = Math.atan2(142 - s.z, 112 - s.x);
  const dim = tween(2.2, (t) => { me.hour = 17.2 + 1.7 * t; }); await talk.say(lines(SCENES.theft)); await dim; caw(); await glide(k, perch, [131, top + 13, 124], 2.1, true); k.visible = false; await tween(1.4, (t) => { me.hour = 18.9 + 0.7 * t; }); me.part = 1; people.stolen = false;
  const m = person('marigold'); m.x = 110.6; m.z = 156.6; m.y = land.height(m.x, m.z); m.walking = 1; m.goal = -1.3; view.view.look = null; view.view.want = 1; const x1 = s.x - 1.5, z1 = s.z + 0.9, x0 = m.x, z0 = m.z; await tween(2.4, (t) => { m.x = x0 + (x1 - x0) * t; m.z = z0 + (z1 - z0) * t; m.y = land.height(m.x, m.z); m.goal = Math.atan2(z1 - z0, x1 - x0); }); m.walking = 0; m.talking = 1; await speak(SCENES.after, { x: (m.x + s.x) / 2, y: s.y + 0.4, z: (m.z + s.z) / 2 }); m.talking = 0; view.view.want = zoomHere(); locked = false; save();
  m.walking = 1; const x2 = m.x, z2 = m.z; await tween(4, (t) => { m.x = x2 + (112 - x2) * t; m.z = z2 + (160 - z2) * t; m.y = land.height(m.x, m.z); m.goal = Math.atan2(160 - z2, 112 - x2); }); m.walking = 0; m.goal = undefined; [m.x, m.z] = m.home; m.y = land.height(m.x, m.z);
}
const jobs = new Set(), tween = (secs, fn) => new Promise((r) => { const j = { t: 0, secs, fn, r }; jobs.add(j); }), glide = (o, a, b, secs, away) => tween(secs, (t) => { const k = away ? t * t : 1 - (1 - t) ** 3; o.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * 3.14) * 0.8, a[2] + (b[2] - a[2]) * k); });

// ---- What's close enough to do something with
function near() {
  let best, d0 = 99; const look = (x, z, reach, what) => { const d = Math.hypot(x - s.x, z - s.z); if (d < reach && d - (what.p ? 0.5 : 0) < d0) { d0 = d - (what.p ? 0.5 : 0); best = what; } };
  for (const p of people.folk) if (!p.hidden) look(p.x, p.z, 2.3, { say: `Talk to ${p.name}`, p, at: head(p.id), go: () => chat(p) }); for (const [x, z, text] of SIGNS) look(x, z, 1.7, { say: 'Read the sign', at: () => [x, land.height(x, z) + 1.9, z], go: async () => { locked = true; await talk.say([{ text, at: () => [x, land.height(x, z) + 1.9, z] }]); locked = false; } });
  for (const p of POSTS) look(p[1], p[2] - 1.4, 2.1, { say: 'Post box', at: () => [p[1], land.height(p[1], p[2]) + 1.7, p[2] - 1.4], go: () => post(p) }); for (const f of things.fires) look(f.x, f.z, 1.9, { say: 'Sit by the fire', at: () => [f.x, f.y + 1.3, f.z], go: () => rest(f) }); return best;
}
const project = ([x, y, z]) => { const v = near.v.set(x, y, z).project(view.stage.camera); return [(v.x * 0.5 + 0.5) * innerWidth, (0.5 - v.y * 0.5) * innerHeight]; };

// ---- Panels
const shut = () => { $('map').hidden = $('menu').hidden = true; document.body.removeAttribute('data-panel'); }, open = (id) => { shut(); $(id).hidden = false; document.body.dataset.panel = id; if (id === 'map') map.draw(me.seen, s, POSTS.filter((p) => me.posts.has(p[0])), s.face); else { $('part').value = String(me.part); $('when').value = ''; } };
$('mapped').addEventListener('click', (e) => { open('map'); e.currentTarget.blur(); }); $('opts').addEventListener('click', (e) => { open('menu'); e.currentTarget.blur(); }); $('resume').addEventListener('click', shut); $('map').querySelector('button').addEventListener('click', shut); for (const id of ['map', 'menu']) $(id).addEventListener('click', (e) => { if (e.target === $(id)) shut(); });
$('map').querySelector('canvas').addEventListener('click', (e) => { let [x, z] = map.where(e), found; for (let r = 0; r < 16 && !found; r += 0.5) for (let i = 0; i < 16; i++) { const a = x + Math.cos(i * 0.393) * r, b = z + Math.sin(i * 0.393) * r, h = land.height(a, b); if (a > 1 && b > 1 && a < WIDE - 1 && b < DEEP - 1 && place.shut(a, b, h) < -0.2 && place.wet(a, b, h) < 0 && clear(a, b)) { found = [a, b]; break; } } if (found) { shut(); travel(...found); } });
const clear = (x, z) => { const t = { x, z, y: land.height(x, z) }; place.bump(t); return Math.hypot(t.x - x, t.z - z) < 0.05; };
$('part').addEventListener('change', (e) => { me.part = Number(e.target.value); save(); }); $('when').addEventListener('change', (e) => { if (e.target.value) me.hour = Number(e.target.value); }); const hush = () => { mute(me.quiet); quietAir(me.quiet); $('quiet').textContent = me.quiet ? 'Sound off' : 'Sound on'; }; $('quiet').addEventListener('click', () => { me.quiet = !me.quiet; hush(); save(); });
$('again').addEventListener('click', () => { try { localStorage.removeItem(KEEP); } catch { /* nothing kept */ } location.href = './?fresh'; }); $('act').addEventListener('pointerdown', (e) => { wake(); wakeAir(); input.hit(hint ? 'do' : 'roll'); e.preventDefault(); });

// ---- The loop
const DAY = [5, 7.5, 7.7, 8.4, 9]; // minutes of daylight in each part, out of ten
let over = 0, last, tick = 0, squareAt = 0;
function live(dt) {
  const hits = input.take(), p = input.push(); for (const j of [...jobs]) { j.t += dt; const k = Math.min(1, j.t / j.secs); j.fn(k); if (k >= 1) { jobs.delete(j); j.r(); } }
  const panel = document.body.dataset.panel; if (talk.busy) talk.press(hits); else if (panel) { if (hits.has('back') || (panel === 'map' && hits.has('map'))) shut(); } else if (!locked) { if (hits.has('map')) open('map'); else if (hits.has('back')) open('menu'); else if (hint && (hits.has('do') || hits.has('pad'))) { const h = hint; hint = null; h.go(); } }
  const free = !locked && !talk.busy && !panel; let roll = free && (hits.has('roll') || (hits.has('pad') && !hint)); over += dt; while (over >= SLICE) { over -= SLICE; before = copy(); walk(s, free ? p : { x: 0, z: 0 }, roll, feel, place); roll = false; for (const n of s.news) { const where = place.surface(n[1], n[3], n[2]); view.news(n, where); play(n, where); } s.news.length = 0; }
  if (!panel && !locked) { const dark = me.hour < 5.9 || me.hour > 19, day = DAY[me.part]; me.hour += dt * (dark ? 10.9 / ((10 - day) * 60) : 13.1 / (day * 60)); if (me.hour >= 24) me.hour -= 24; }
  for (const n of graze(herd, s, dt, place)) if (n[0] === 'sheep' || n[0] === 'goat') play(['baa', 0, 0, 0, n[0] === 'goat' ? 4 : 1], 'grass');
  person('corvin').hidden = !(me.part > 0 && sky.dusk > 0.6); for (const q of place.guests) q.off = person(q.id).hidden || Math.hypot(person(q.id).x - q[0], person(q.id).z - q[1]) > 0.3;
  if ((tick += dt) > 0.12) { tick = 0; hint = free ? near() : null; const q = square(s.x, s.z); if (q !== shownSquare && PLACES[q]) { const fresh = !me.seen.has(q); shownSquare = q; squareAt = 3.2; me.seen.add(q); $('place').textContent = PLACES[q]; $('place').classList.add('on'); if (fresh) save(); } if (free) view.view.want = zoomHere(); if (me.part === 0 && free && me.met && Math.hypot(s.x - 112, s.z - 142) < 7.5) theft(); const wet = (r) => { let n = 0; for (let i = 0; i < 8; i++) { const x = s.x + Math.cos(i * 0.785) * r, z = s.z + Math.sin(i * 0.785) * r; if (land.level(x, z) > land.height(x, z)) n += land.level(x, z) > 0.04 ? 1 : 100; } return n; }, w = wet(4) + wet(9) * 0.5; air({ sea: Math.min(1, Math.floor(w / 100) / 5 + (s.z > 196 || s.x < 60 ? 0.25 : 0)), stream: mood.now.ash > 0.5 ? 0 : Math.min(1, (w % 100) / 4), lava: mood.now.ash > 0.5 ? Math.min(1, 0.25 + (w % 100) / 5) : 0, birds: 1 - Math.min(1, mood.now.ash + mood.now.desert * 0.85 + mood.now.snow * 0.8), wind: Math.min(1, Math.max(0.06, (s.y - 6) / 9, mood.now.desert * 0.35, mood.now.snow * 0.5)), dusk: sky.dusk }); }
  if ((squareAt -= dt) < 0) $('place').classList.remove('on');
}
function draw(dt, t) {
  const k = over / SLICE, m = (a, b) => a + (b - a) * k, v = Math.hypot(s.vx, s.vz) || 1; sky.show(Math.round(me.hour * 50) / 50); mood.light(sky.dusk); view.draw({ x: m(before.x, s.x), y: m(before.y, s.y), z: m(before.z, s.z), face: before.face + Math.atan2(Math.sin(s.face - before.face), Math.cos(s.face - before.face)) * k, ran: m(before.ran, s.ran), pace: s.pace, dx: s.vx / v, dz: s.vz / v, rolling: s.rolling ? Math.max(1e-6, s.rolling - SLICE * (1 - k)) : 0, up: s.up }, feel, t);
  talk.show(dt, project); const h = $('hint'); if (hint) { const [x, y] = project(hint.at()); const key = input.using === 'touch' ? '' : `<b>${input.using === 'pad' ? 'A' : 'E'}</b>`; if (h.dataset.say !== key + hint.say) { h.dataset.say = key + hint.say; h.innerHTML = key; h.append(hint.say); } h.hidden = false; h.style.transform = `translate(${Math.round(Math.max(8, Math.min(innerWidth - h.offsetWidth - 8, x - h.offsetWidth / 2)))}px, ${Math.round(Math.max(8, y - h.offsetHeight - 4))}px)`; } else h.hidden = true; $('act').textContent = hint ? hint.say.split(' ')[0] : 'Roll'; $('dial').firstElementChild.style.transform = `rotate(${((me.hour - 12) / 24) * 360}deg) translateY(-13px)`; $('dial').firstElementChild.style.background = sky.dusk > 0.6 ? '#dfe8ff' : '#ffd23f'; }
const words = () => { $('keys').textContent = input.using === 'pad' ? 'Left stick to run · A to roll or talk · Start for the menu' : 'WASD or arrows to run · Space to roll · E to talk · M for the map'; }; words();

try {
  const [V, { load }, T, F, K, { Vector3 }, { makeMood }] = await Promise.all([import('../view/valley.js'), import('../view/stuff.js'), import('../view/things.js'), import('../view/people.js'), import('../view/sky.js'), import('../vendor/three.js'), import('../view/mood.js')]); near.v = new Vector3(); step1(12);
  let n = 0; const packs = {}; const [l] = await Promise.all([V.fetchLand(), ...['play', 'town', 'wild', 'lands', 'folk'].map(async (k) => { Object.assign(packs, await load(k)); step1(12 + ++n * 14); })]); land = l; const all = furnish(land), post1 = solids(all), guests = Object.entries(PEOPLE).map(([id, p]) => Object.assign([p.at[0], p.at[1], 0.36], { id })); place = makePlace(land, [...post1, ...guests]); place.guests = guests; step1(84);
  view = await V.makeValley(canvas, land, { small: Math.min(innerWidth, innerHeight) < 600 }); const sets = { town: packs.town, wild: packs.wild, lands: packs.lands, folk: packs.folk, props: V.pick(packs.play, 'props'), king: V.pick(packs.play, 'king') }; things = T.drawThings(view.scene, all, sets, { small: Math.min(innerWidth, innerHeight) < 600 }); herd = gather(place); people = F.drawPeople(view.scene, sets, land, herd); sky = K.makeSky(view); mood = makeMood(view, { small: Math.min(innerWidth, innerHeight) < 600 }); talk = makeTalk($('talk'), { voice }); map = makeMap($('map').querySelector('canvas'), land); view.also((t, dt, q) => { things.show(t, dt, q, sky.dusk); people.show(t, dt, q, sky.dusk, me.part); mood.show(t, dt, q, view.view); for (const p of people.folk) if (p.talking) p.talking = talk.speaking && talk.line?.id === p.id ? 1 : 0.02; }); step1(94);
  const at = kept.at ?? [108.6, 211.6, -1.57]; put(...at); hush();
  if (still) { window.__valley = { mood, me, view, people, talk, input, land, place, get s() { return s; }, put, open, shut, theft, arrive, go(x, z, o = {}) { Object.assign(me, o); if (x !== undefined) put(x, z, o.face ?? 1.2); for (let i = 0; i < (o.frames ?? 3); i++) { clock += o.dt ?? 0.05; live(o.dt ?? 0.05); if (i > (o.frames ?? 3) - 3) draw(o.dt ?? 0.05, clock); } return { x: s.x, z: s.z, hint: hint?.say }; } }; $('wait').remove(); }
  else { draw(0.016, 3); draw(0.016, 3.02); step1(100); await pause(0.2); $('wait').style.opacity = 0; setTimeout(() => $('wait').remove(), 700); let first = 0; const frame = (now) => { requestAnimationFrame(frame); const dt = Math.min(0.1, (now - (last ?? now)) / 1000); last = now; live(dt); draw(dt, now / 1000); if (!first && s.ran > 14) { first = 1; $('keys').style.opacity = 0; } if (!first) words(); }; requestAnimationFrame(frame); setInterval(save, 5000); if (!me.met) arrive(); }
} catch (e) { console.error(e); $('wait').querySelector('p').textContent = 'This needs a browser with 3D graphics switched on.'; $('wait').querySelector('i').remove(); }
