import { SLICE, begin, step } from '../sim/body.js';
import { surface } from '../sim/meadow.js';
import * as FEEL from '../sim/feel.js';
import { mute, play, wake } from '../sound/feet.js';

const $ = (id) => document.getElementById(id), ask = new URLSearchParams(location.search), canvas = $('stage'), touch = matchMedia('(pointer: coarse)').matches, KEEP = 'foxglove-feel';
const read = () => { try { return JSON.parse(localStorage.getItem(KEEP)) ?? {}; } catch { return {}; } }, kept = read(), feel = { ...FEEL.PLAN }, all = Object.values(FEEL.SLIDERS).flatMap(Object.entries);
for (const [k, [, lo, hi]] of all) if (typeof kept.feel?.[k] === 'number') feel[k] = Math.min(hi, Math.max(lo, kept.feel[k]));
const game = begin(); game.lap.best = kept.best || 0; const save = () => { try { localStorage.setItem(KEEP, JSON.stringify({ feel, best: game.lap.best, quiet })); } catch { /* it just won't be remembered */ } };

// ---- The panel
const rows = {}, shown = (k, v) => { const [, , , by, unit] = Object.fromEntries(all)[k]; return `${v.toFixed(by >= 1 ? 0 : by >= 0.1 ? 1 : 2)}${unit === '°' || unit === '°/s' ? '' : ' '}${unit}`; };
for (const [group, set] of Object.entries(FEEL.SLIDERS)) {
  const h = document.createElement('h2'); h.textContent = group; $('sliders').append(h);
  for (const [k, [words, lo, hi, by]] of Object.entries(set)) { const l = document.createElement('label'), a = document.createElement('span'), o = document.createElement('output'), i = document.createElement('input'); a.textContent = words; Object.assign(i, { type: 'range', min: lo, max: hi, step: by }); i.addEventListener('input', () => { feel[k] = Number(i.value); fill(); save(); }); i.addEventListener('pointerup', () => i.blur()); l.append(a, o, i); $('sliders').append(l); rows[k] = [l, o, i]; }
}
const same = (a, b) => all.every(([k]) => Math.abs(a[k] - b[k]) < 1e-6), picks = [...document.querySelectorAll('.picks button')];
function fill() { for (const [k, [l, o, i]] of Object.entries(rows)) { i.value = feel[k]; o.textContent = shown(k, feel[k]); l.classList.toggle('changed', Math.abs(feel[k] - FEEL.PLAN[k]) > 1e-6); } picks.forEach((b) => b.setAttribute('aria-pressed', same(feel, FEEL[b.dataset.feel]))); }
picks.forEach((b) => b.addEventListener('click', () => { Object.assign(feel, FEEL[b.dataset.feel]); fill(); save(); b.blur(); })); fill();
/** With the settings open, the fox stays in the middle of what's left */
const aside = () => { if (view) view.view.aside = panel.hidden || innerWidth < 760 ? 0 : 300; }; let view; addEventListener('resize', () => aside());
const panel = $('panel'), shut = (yes) => { panel.hidden = yes; $('open').textContent = yes ? 'Settings' : 'Hide'; $('open').setAttribute('aria-expanded', !yes); aside(); }; $('open').addEventListener('click', () => { shut(!panel.hidden); $('open').blur(); }); shut(innerWidth < 760);
$('copy').addEventListener('click', async () => { const text = `Foxglove movement: ${all.map(([k, [words]]) => `${words.toLowerCase()} ${shown(k, feel[k])}`).join(', ')}`, b = $('copy'); try { await navigator.clipboard.writeText(text); b.textContent = 'Copied. Paste it to Claude'; } catch { prompt('Copy this:', text); } setTimeout(() => { b.textContent = 'Copy my settings'; }, 2500); b.blur(); });
let quiet = !!kept.quiet; const hush = () => { mute(quiet); $('hush').textContent = quiet ? 'Sound off' : 'Sound on'; $('hush').setAttribute('aria-pressed', quiet); }; $('hush').addEventListener('click', () => { quiet = !quiet; hush(); save(); $('hush').blur(); }); hush();

// ---- Keys, controller and thumbs
const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' }, held = new Set(), thumb = { x: 0, z: 0 }; let rolled = false, pad = false, moved = 0;
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof HTMLInputElement && e.code.startsWith('Arrow')) || (e.code === 'Space' && e.target instanceof HTMLButtonElement)) return; wake(); if (KEYS[e.code]) { held.add(e.code); e.preventDefault(); } else if (e.code === 'Space') { if (!e.repeat) rolled = true; e.preventDefault(); } });
addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => held.clear());
let finger, from; const stick = $('stick'); canvas.addEventListener('pointerdown', (e) => { wake(); if (e.pointerType === 'mouse') return; document.body.classList.add('touch'); if (e.clientX > innerWidth * 0.55) { rolled = true; return; } finger = e.pointerId; from = [e.clientX, e.clientY]; stick.hidden = false; stick.style.left = `${from[0]}px`; stick.style.top = `${from[1]}px`; stick.firstElementChild.style.transform = ''; try { canvas.setPointerCapture(finger); } catch { /* already gone */ } });
canvas.addEventListener('pointermove', (e) => { if (e.pointerId !== finger) return; let x = (e.clientX - from[0]) / 46, z = (e.clientY - from[1]) / 46; const m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; } const dead = m < 0.18; thumb.x = dead ? 0 : x; thumb.z = dead ? 0 : z; stick.firstElementChild.style.transform = `translate(${x * 46}px, ${z * 46}px)`; });
for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = undefined; thumb.x = thumb.z = 0; stick.hidden = true; } }); $('roll').addEventListener('pointerdown', (e) => { wake(); rolled = true; e.preventDefault(); });
if (touch) document.body.classList.add('touch'); let pressed = false;
function push() {
  const is = (d) => [...held].some((k) => KEYS[k] === d), k = { x: is('right') - is('left'), z: is('down') - is('up') }; if (k.x || k.z) return k; if (thumb.x || thumb.z) return thumb;
  for (const g of navigator.getGamepads?.() ?? []) { if (!g?.connected) continue; const b = g.buttons[0]?.pressed; if (b && !pressed) rolled = true; pressed = b; const x = g.axes[0] + (g.buttons[15]?.pressed ?? 0) - (g.buttons[14]?.pressed ?? 0), z = g.axes[1] + (g.buttons[13]?.pressed ?? 0) - (g.buttons[12]?.pressed ?? 0), m = Math.hypot(x, z); if (m > 0.16) { pad = true; const n = Math.min(1, (m - 0.16) / 0.74) / m; return { x: x * n, z: z * n }; } }
  return { x: 0, z: 0 };
}
$('home').addEventListener('click', () => { const { lap } = game; Object.assign(game, begin()); Object.assign(game.lap, { best: lap.best }); before = copy(); view?.jump(); $('home').blur(); });
const says = $('keys'), hint = () => { says.textContent = pad ? 'Left stick to run · A or Cross to roll' : touch ? 'Left thumb to run' : 'WASD or arrow keys to run · Space to roll'; }; hint();

// ---- The loop. The game moves in equal slices, and the picture shows a point between the last two
const copy = () => ({ x: game.x, y: game.y, z: game.z, face: game.face, ran: game.ran, sheep: game.sheep.map((m) => ({ ...m })) }); let before = copy(), over = 0, last;
const mix = (a, b, k) => a + (b - a) * k, round = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function move(p, r) { before = copy(); step(game, p, r, feel); for (const n of game.news) { const where = surface(n[1], n[3]); view.news(n, where); play(n, where); if (n[0] === 'done') { save(); } } game.news.length = 0; }
function between(k) { const v = Math.hypot(game.vx, game.vz) || 1; return { x: mix(before.x, game.x, k), y: mix(before.y, game.y, k), z: mix(before.z, game.z, k), face: round(before.face, game.face, k), ran: mix(before.ran, game.ran, k), pace: game.pace ?? 0, dx: game.vx / v, dz: game.vz / v, rolling: game.rolling ? Math.max(1e-6, game.rolling - SLICE * (1 - k)) : 0, up: game.up, lap: game.lap, sheep: game.sheep.map((m, i) => ({ ...m, x: mix(before.sheep[i].x, m.x, k), z: mix(before.sheep[i].z, m.z, k), face: round(before.sheep[i].face, m.face, k) })) }; }
const [words, times] = $('lap').querySelectorAll('b, span'), put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
function tell() { const l = game.lap; put(words, l.on ? `${l.next} of 12` : l.last ? `${l.last.toFixed(1)} s${l.fresh ? ', your best' : ''}` : 'Run through the suns'); put(times, l.on ? `${(game.time - l.start).toFixed(1)} s` : l.best ? `Best ${l.best.toFixed(1)} s` : ''); }
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.1, (now - (last ?? now)) / 1000); last = now; over += dt; const p = push(); if (p.x || p.z) { moved += dt; if (moved > 6) says.style.opacity = 0; } hint();
  while (over >= SLICE) { over -= SLICE; move(p, rolled); rolled = false; } tell(); view.draw(between(over / SLICE), feel, now / 1000);
}
try {
  view = await (await import('../view/meadow.js')).makeMeadow(canvas, { small: Math.min(innerWidth, innerHeight) < 600 }); $('wait').remove(); aside();
  if (ask.has('still')) { let t = 1; window.__feel = { game, feel, fill, view, go(seconds, p = { x: 0, z: 0 }, r = false, frames = 60) { const n = Math.round(seconds * 120); for (let i = 0; i < n; i++) { move(p, r && !i); t += SLICE; if (i % (120 / frames) === 0 && i > n - 40) view.draw(between(1), feel, t); } tell(); view.draw(between(1), feel, t); }, place(x, z) { Object.assign(game, { x, z, y: 0, vx: 0, vz: 0 }); before = copy(); view.jump(); } }; }
  else requestAnimationFrame(frame);
} catch (e) { console.error(e); $('wait').textContent = 'This needs a browser with 3D graphics switched on.'; }
