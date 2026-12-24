import { COATS, FOES, HEAVY, FIRST, LIGHT, PLAN, SLICE, SLIDERS, begin, bring, clear, dip, refill, step, waves } from '../sim/fight.js';
import * as MOVE from '../sim/feel.js';
import { graze, herd } from '../sim/critters.js';
import { SHEEP, START, YARD, makeYard } from '../sim/yard.js';
import { makeInput } from '../ui/input.js';
import { mute, play, wake } from '../sound/feet.js';
import { playFight, quietFight, wakeFight } from '../sound/fight.js';

const $ = (id) => document.getElementById(id), canvas = $('stage'), still = new URLSearchParams(location.search).has('still'), KEEP = 'foxglove-fight', STARTS = { LIGHT, FIRST, HEAVY }, small = Math.min(innerWidth, innerHeight) < 600;
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) ?? {}; } catch { return {}; } }, kept = still ? {} : read(KEEP), feel = { ...PLAN }, move = { ...MOVE.PLAN }, all = Object.entries(SLIDERS).flatMap(([group, set]) => Object.entries(set).map(([k, v]) => [k, v, group]));
const take = (to, from, list) => { for (const [k, [, lo, hi]] of list) if (typeof from?.[k] === 'number') to[k] = Math.min(hi, Math.max(lo, from[k])); }; take(feel, kept.feel, all); if (!still) take(move, read('foxglove-feel').feel, Object.values(MOVE.SLIDERS).flatMap(Object.entries));
let g, view, land, place, show, sky, before, quiet = !!kept.quiet, numbers = kept.numbers ?? true, over = 0, last, clock = 3, best = kept.best ?? 0;
const save = () => { if (still) return; try { localStorage.setItem(KEEP, JSON.stringify({ feel, quiet, numbers, best, sword: g?.sword, immortal: g?.immortal })); } catch { /* it just won't be remembered */ } };
const input = makeInput(canvas, { stick: $('stick'), tap: 'sword', onFirst: () => { wake(); wakeFight(); } });

// ---- The panel
const rows = {}, shown = (k, v) => { const [, , , by, unit] = all.find(([q]) => q === k)[1]; return `${v.toFixed(by >= 1 ? 0 : by >= 0.1 ? 1 : by >= 0.01 ? 2 : 3)}${unit === '×' ? '' : ' '}${unit}`.trim(); };
for (const [group, set] of Object.entries(SLIDERS)) { const h = document.createElement('h2'); h.textContent = group; $('sliders').append(h); for (const [k, [words, lo, hi, by]] of Object.entries(set)) { const l = document.createElement('label'), a = document.createElement('span'), o = document.createElement('output'), i = document.createElement('input'); a.textContent = words; Object.assign(i, { type: 'range', min: lo, max: hi, step: by }); i.addEventListener('input', () => { feel[k] = Number(i.value); fill(); save(); }); i.addEventListener('pointerup', () => i.blur()); l.append(a, o, i); $('sliders').append(l); rows[k] = [l, o, i]; } }
const same = (a, b) => all.every(([k]) => Math.abs(a[k] - b[k]) < 1e-6), picks = [...document.querySelectorAll('.picks button')];
function fill() { for (const [k, [l, o, i]] of Object.entries(rows)) { i.value = feel[k]; o.textContent = shown(k, feel[k]); l.classList.toggle('changed', Math.abs(feel[k] - PLAN[k]) > 1e-6); } picks.forEach((b) => b.setAttribute('aria-pressed', same(feel, STARTS[b.dataset.feel]))); } fill();
const press = (el, fn) => el.addEventListener('click', () => { wake(); wakeFight(); fn(); el.blur(); }); picks.forEach((b) => press(b, () => { Object.assign(feel, STARTS[b.dataset.feel]); fill(); save(); }));
const aside = () => { if (view) view.view.aside = panel.hidden || innerWidth < 760 ? 0 : 300; }, panel = $('panel'), shut = (yes) => { panel.hidden = yes; document.body.classList.toggle('wide', yes); $('open').textContent = yes ? 'Settings' : 'Hide'; $('open').setAttribute('aria-expanded', !yes); aside(); }; addEventListener('resize', aside); press($('open'), () => shut(!panel.hidden)); shut(innerWidth < 760);
const dummy = () => { if (!g.foes.some((f) => f.k === 'dummy')) { const f = bring(g, 'dummy', 136.6, 150.6); f.st = 'rest'; f.face = 2.4; } }, tidy = () => { clear(g); refill(g); dummy(); };
document.querySelectorAll('[data-bring]').forEach((b) => press(b, () => { if (g.foes.length < 14) bring(g, b.dataset.bring); if (innerWidth < 760) shut(true); })); press($('waves'), () => { waves(g); if (innerWidth < 760) shut(true); }); press($('clear'), tidy); press($('refill'), () => refill(g));
$('blade').addEventListener('change', (e) => { g.sword = e.target.value; e.target.blur(); save(); }); $('immortal').addEventListener('change', (e) => { g.immortal = e.target.checked; e.target.blur(); save(); }); $('numbers').addEventListener('change', (e) => { numbers = e.target.checked; e.target.blur(); save(); });
press($('copy'), async () => { let group; const text = `Foxglove fighting: ${all.map(([k, [words], of]) => { const head = of === group ? '' : `${of}: `; group = of; return `${head}${words.toLowerCase()} ${shown(k, feel[k])}`; }).join(', ')}`, b = $('copy'); try { await navigator.clipboard.writeText(text); b.textContent = 'Copied. Paste it to Claude'; } catch { prompt('Copy this:', text); } setTimeout(() => { b.textContent = 'Copy my settings'; }, 2500); });
const hush = () => { mute(quiet); quietFight(quiet); $('hush').textContent = quiet ? 'Sound off' : 'Sound on'; $('hush').setAttribute('aria-pressed', quiet); }; press($('hush'), () => { quiet = !quiet; hush(); save(); }); hush();
for (const id of ['sword', 'tail', 'roll']) { const b = $(id); b.addEventListener('pointerdown', (e) => { wake(); wakeFight(); input.mouse.used = false; input.hit(id); if (id === 'sword') input.down.add('thumb'); e.preventDefault(); }); for (const end of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(end, () => input.down.delete('thumb')); } if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');

// ---- Hearts, coat and words
const HEART = 'M17 29C7 21 2 16 2 10a7.5 7.5 0 0 1 15-2.5A7.5 7.5 0 0 1 32 10c0 6-5 11-15 19Z', NAME = { fire: 'Fire', water: 'Water', honey: 'Honey', spark: 'Static' }, COLOUR = { fire: '#ff6a1a', water: '#3aa5f0', honey: '#f5a615', spark: '#ffe94d' }, DIPS = { fire: [128.4, 150], honey: [134.6, 146.8] }; let hp, tag, shout = 0, says;
const call = (text, secs = 1.6) => { $('shout').textContent = text; $('shout').classList.add('on'); shout = secs; };
function tell(dt) {
  if (hp !== g.hp) { hp = g.hp; $('hearts').setAttribute('aria-label', `Health: ${hp / 2} of 4 hearts`); $('hearts').classList.toggle('low', hp > 0 && hp <= 2); $('hearts').innerHTML = [0, 1, 2, 3].map((i) => { const n = Math.max(0, Math.min(2, hp - i * 2)); return `<svg viewBox="0 0 34 31"><path d="${HEART}" fill="#5b3345" stroke="#fff6e3" stroke-width="2.5"/>${n ? `<path d="${HEART}" fill="#ff4a5e" ${n === 1 ? 'style="clip-path:inset(0 50% 0 0)"' : ''}/>` : ''}</svg>`; }).join(''); }
  const c = g.coat, t = c ? `${c.kind}${c.n}` : ''; if (t !== tag) { tag = t; $('coat').hidden = !c; if (c) { const [i, b, s] = $('coat').children; i.style.background = COLOUR[c.kind]; b.textContent = NAME[c.kind]; s.textContent = '•'.repeat(c.n); } }
  if ((shout -= dt) < 0) $('shout').classList.remove('on'); const k = input.using === 'pad' ? 'Left stick to run · X sword, hold to spin · Y tail · A roll' : 'WASD to run · J or click: sword, hold to spin · K or right click: tail · Space: roll'; if (k !== says) $('keys').textContent = says = k;
}
const bars = new Map(), pops = []; let V;
const project = (x, y, z) => { V.set(x, y, z).project(view.stage.camera); return [(V.x * 0.5 + 0.5) * innerWidth, (0.5 - V.y * 0.5) * innerHeight]; };
function above(foes, dt) {
  const on = new Set(); for (const f of foes) { if (f.k === 'dummy' || f.st === 'dead' || f.st === 'pile' || !(g.time - f.hit < 3)) continue; on.add(f.id); let b = bars.get(f.id); if (!b) { b = document.createElement('div'); b.className = 'bar'; b.append(document.createElement('i')); $('over').append(b); bars.set(f.id, b); } const [x, y] = project(f.x, f.y + (f.k === 'guard' ? 2.05 : 1.65), f.z); b.style.transform = `translate(${x - 23}px, ${y}px)`; b.firstChild.style.width = `${Math.max(0, f.hp / f.most) * 100}%`; } for (const [id, b] of bars) if (!on.has(id)) { b.remove(); bars.delete(id); }
  for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const [x, y] = project(p.x, p.y + 0.6 + p.t * 1.3, p.z); p.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; p.el.style.opacity = Math.min(1, (0.8 - p.t) * 4); if (p.t > 0.8) { p.el.remove(); pops.splice(i, 1); } }
  const h = $('hint'), s = g.s; let kind = g.act || g.coat || g.foes.some((f) => f.st !== 'dead' && f.k !== 'dummy') || g.out > 0 ? null : dip(g); if (kind) { const [x, y] = project(s.x, s.y + 2.1, s.z), key = input.using === 'touch' ? '' : `<b>${input.using === 'pad' ? 'Y' : 'K'}</b>`; h.innerHTML = `${key}Dip your tail`; h.hidden = false; h.style.transform = `translate(${x - h.offsetWidth / 2}px, ${y - h.offsetHeight}px)`; } else h.hidden = true;
}

// ---- The loop
const mix = (a, b, k) => a + (b - a) * k, turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, copy = () => ({ x: g.s.x, y: g.s.y, z: g.s.z, face: g.s.face, ran: g.s.ran, foes: new Map(g.foes.map((f) => [f.id, { x: f.x, y: f.y, z: f.z, face: f.face, ran: f.ran }])) });
function happened(n) {
  show.news(n); playFight(n); const [what, x, y, z] = n; if (what === 'hit') { view.shake((n[7] ? 0.055 : 0.022) * feel.shake); if (numbers) { const el = document.createElement('b'); el.className = n[7] ? 'n big' : 'n'; el.textContent = n[5]; $('over').append(el); pops.push({ el, x: x + (Math.random() - 0.5) * 0.4, y, z, t: 0 }); } } else if (what === 'ouch') view.shake(0.08 * feel.shake); else if (what === 'clang') view.shake(0.02 * feel.shake); else if (what === 'gone') view.shake(0.035 * feel.shake);
  else if (what === 'down') call('Out cold', 1.5); else if (what === 'wave') call(`Wave ${n[4] + 1} of 5`); else if (what === 'cleared') call('Clear'); else if (what === 'won') { const t = n[4]; if (!best || t < best) best = t; call(`All five waves in ${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}${t === best ? ', your best' : ''}`, 5); dummy(); save(); }
}
function live(dt, p = input.push(), hits = input.take(), holding = input.holding) {
  g.tuned = feel; let press = { sword: hits.has('sword'), tail: hits.has('tail'), roll: hits.has('roll') || hits.has('pad') }, aim = null; if (input.mouse.used && (press.sword || press.tail)) aim = pointed(); over += dt;
  while (over >= SLICE) { over -= SLICE; before = copy(); step(g, p, press, holding, aimed(aim, press), move, feel); press = {}; for (const n of g.s.news) { const where = place.surface(n[1], n[3], n[2]); view.news(n, where); play(n, where); } g.s.news.length = 0; for (const n of g.news.splice(0)) happened(n); }
  for (const n of graze(g.sheep, g.s, dt, place)) play(['baa', 0, 0, 0, 1], 'grass');
}
let kept1 = null; const aimed = (aim, press) => { if (press.sword || press.tail) kept1 = aim; return kept1; };
/** The way from the fox to the pointer, along the ground */
function pointed() { const c = view.stage.camera; V.set((input.mouse.x / innerWidth) * 2 - 1, 1 - (input.mouse.y / innerHeight) * 2, 0.5).unproject(c).sub(c.position); const k = (g.s.y + 0.4 - c.position.y) / V.y, x = c.position.x + V.x * k - g.s.x, z = c.position.z + V.z * k - g.s.z; return Math.hypot(x, z) < 0.25 ? null : Math.atan2(z, x); }
function draw(dt, t) {
  const s = g.s, k = over / SLICE, v = Math.hypot(s.vx, s.vz) || 1, q = { x: mix(before.x, s.x, k), y: mix(before.y, s.y, k), z: mix(before.z, s.z, k), face: turn(before.face, s.face, k), ran: mix(before.ran, s.ran, k), pace: s.pace, dx: s.vx / v, dz: s.vz / v, rolling: s.rolling ? Math.max(1e-6, s.rolling - SLICE * (1 - k)) : 0, up: s.up, act: g.act, charge: g.charge, ready: g.ready, out: g.out };
  const foes = g.foes.map((f) => { const b = before.foes.get(f.id); return b ? { ...f, x: mix(b.x, f.x, k), y: mix(b.y, f.y, k), z: mix(b.z, f.z, k), face: turn(b.face, f.face, k), ran: mix(b.ran, f.ran, k) } : f; }); draw.foes = foes; view.draw(q, move, t); above(foes, dt); tell(dt);
}
try {
  const [M, { load }, T, K, F, { Vector3 }] = await Promise.all([import('../view/valley.js'), import('../view/stuff.js'), import('../view/things.js'), import('../view/sky.js'), import('../view/fight.js'), import('../vendor/three.js')]); V = new Vector3();
  const packs = {}, [l] = await Promise.all([M.fetchLand(), ...['play', 'town', 'wild', 'lands', 'folk', 'fight'].map(async (k) => Object.assign(packs, await load(k)))]); land = l; const yard = makeYard(land); place = yard.place; g = begin(place, YARD, START); g.tuned = feel; g.sheep = herd(place, SHEEP).map((c) => Object.assign(c, { calm: true }));
  g.sword = ['wooden', 'thorn', 'sunthorn'].includes(kept.sword) ? kept.sword : 'wooden'; g.immortal = !!kept.immortal; $('blade').value = g.sword; $('immortal').checked = g.immortal; $('numbers').checked = numbers; dummy(); before = copy();
  view = await M.makeValley(canvas, land, { small }); const props = M.pick(packs.play, 'props'), things = T.drawThings(view.scene, yard.all, { town: packs.town, wild: packs.wild, lands: packs.lands, folk: packs.folk, props, king: M.pick(packs.play, 'king') }, { small }); sky = K.makeSky(view); sky.show(14); show = F.drawFight(view, g, { fight: packs.fight, town: packs.town, props }, { small });
  view.also((t, dt, s) => { things.show(t, dt, s, 0); show.show(t, dt, s, draw.foes ?? []); }); aside();
  if (still) { window.__fight = { get g() { return g; }, view, show, feel, input, bring: (k, x, z) => bring(g, k, x, z), waves: () => waves(g), light: null, FOES, COATS, dip: () => dip(g), go(secs, { push = { x: 0, z: 0 }, hits = [], hold = false, frames = 2 } = {}) { const n = Math.round(secs * 60); for (let i = 0; i < n; i++) { clock += 1 / 60; live(1 / 60, push, new Set(i ? [] : hits), hold); if (i >= n - frames) draw(1 / 60, clock); } }, put(x, z, face = 0) { Object.assign(g.s, { x, z, y: place.top(x, z), face, vx: 0, vz: 0 }); before = copy(); view.jump(); } }; $('wait').remove(); }
  else { draw(0.016, 3); $('wait').remove(); const frame = (now) => { requestAnimationFrame(frame); const dt = Math.min(0.1, (now - (last ?? now)) / 1000); last = now; live(dt); draw(dt, now / 1000); }; requestAnimationFrame(frame); }
} catch (e) { console.error(e); $('wait').textContent = 'This needs a browser with 3D graphics switched on.'; }
