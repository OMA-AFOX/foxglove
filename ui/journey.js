// What he's got: buttons, messages, the satchel and a champion's health. The satchel and everything in it are sculptures, photographed
// by models/satchel.html and models/bits.html.
import { CHAMPIONS as OUT, CHESTS, GEAR, PARTS, RESIDENTS, blade, hearts, next } from '../sim/journey.js';
const CHAMPIONS = { ...OUT, ...RESIDENTS };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** In the order they sit in ui/bits.webp, seven to a row */
const BITS = ['sling', 'peg', 'goggles', 'boots', 'bell', 'scarf', 'top', 'sleeve', 'lucky', 'feast', 'star', 'pearl', 'glass', 'iron', 'cider', 'petal', 'button', 'wooden', 'thorn', 'ember', 'sunthorn', 'whet', 'brush', 'springs', 'tunic', 'feather', 'key', 'royal', 'garter', 'smoker', 'bubble', 'slice'];
export function bit(k, cls = '') { const i = BITS.indexOf(k === 'sling2' ? 'garter' : k.replace(/2$/, '').replace(/^buttons$/, 'button')), e = make('i', `bit ${cls}`); e.style.backgroundPosition = `${((i % 7) / 6) * 100}% ${(Math.floor(i / 7) / 4) * 100}%`; return e; }
const SWORD = { wooden: ['Wooden sword', '7 damage a combo. It’s mostly for show'], thorn: ['Thorn', '11 damage a combo. Cuts through thorns'], ember: ['Emberthorn', '14 damage a combo. Breaks cracked rock'], sunthorn: ['Sunthorn', '18 damage a combo'] }, WHERE = { sling: 'A gap the shape of a Y', peg: 'A gap the shape of a clothes peg', goggles: 'A gap for something round, twice', bubble: 'A gap for something perfectly round', slice: 'A gap with a warm bit in the middle', boots: 'A gap that smells of hot leather', springs: 'A gap that’s oddly bouncy', tunic: 'A gap for something padded' };
/** Where each hollow is: middle and half size, the same as HOLES in models/satchel.mjs */
const spots = (keys, x, y, step, a, h) => keys.map((k, i) => [k, x + i * step, y, a, h]), SPOTS = [['sword', -2.42, -0.62, 0.42, 1.42], ...spots(['sling', 'peg', 'goggles', 'boots', 'springs', 'tunic'], -1.46, 0.29, 0.775, 0.35, 0.36), ...spots(['bell', 'scarf', 'top', 'sleeve', 'lucky', 'feast', 'whet', 'brush', 'bubble', 'slice'], -1.61, -0.66, 0.472, 0.21, 0.25), ...spots(['star', 'pearl', 'glass', 'iron'], -1.46, -1.66, 0.775, 0.35, 0.34), ['cider', 2.04, -1.66, 0.72, 0.34]];
const put = (e, x, y, a, h) => { Object.assign(e.style, { left: `${((x - a + 3.553) / 7.106) * 100}%`, top: `${((2.7 - y - h) / 5.2) * 100}%`, width: `${((a * 2) / 7.106) * 100}%`, height: `${((h * 2) / 5.2) * 100}%` }); return e; };
export function makeJourney({ purse, toasts, bag, boss, haze, held }) {
  let shown = '', bossed, at = 0, move = () => {};
  return {
    /** A message that goes away by itself. pic is one of the things above */
    say(title, text, kind = '', pic) { while (toasts.children.length > 2) toasts.firstChild.remove(); const e = make('div', `toast ${kind}`), words = make('div'); if (pic) e.append(bit(pic)); words.append(make('b', '', title)); if (text) words.append(make('span', '', text)); e.append(words); toasts.append(e); setTimeout(() => e.classList.add('off'), 3600 + (text?.length ?? 0) * 25); setTimeout(() => e.remove(), 4100 + (text?.length ?? 0) * 25); },
    purse(me) { const s = `${me.buttons}|${me.cider}`; if (s === shown) return; shown = s; const [coin, cider] = purse.children; coin.lastChild.textContent = me.buttons; cider.hidden = !me.cider; cider.lastChild.textContent = me.cider; purse.setAttribute('aria-label', `${me.buttons} buttons`); },
    /** Holds something up over his head */
    hold(k) { held.replaceChildren(); if (k) held.append(bit(k)); held.hidden = !k; }, holdAt(x, y) { held.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; },
    satchel(me, part, sword, drink) {
      const box = bag.firstElementChild, pic = make('div', 'pic'), label = make('div', 'label'), slots = []; box.replaceChildren(pic, label);
      const note = put(make('div', 'note'), -1.0, 1.7, 1.38, 0.52); note.append(make('b', '', 'What next')); const list = make('ul'); for (const t of next(me, part).slice(0, 3)) list.append(make('li', '', t)); note.append(list); pic.append(note);
      const lining = put(make('div', 'lining'), 1.66, 1.7, 0.95, 0.6), petals = make('div', 'petals'), coins = make('div', 'coins'); for (let i = 0; i < 4; i++) petals.append(bit('petal', i < me.petals % 4 ? '' : 'gone')); coins.append(bit('button'), make('b', '', me.buttons)); lining.append(petals, make('span', '', `${hearts(me)} hearts. ${me.petals >= 12 ? 'That’s every petal' : `${4 - (me.petals % 4)} more petal${me.petals % 4 === 3 ? '' : 's'} for the next`}`), coins); pic.append(lining);
      const about = (k) => { if (k === 'sword') return [...SWORD[sword]]; if (PARTS[k]) { const [n, all] = PARTS[k]; return me.parts[k] ? [n, `${me.parts[k]} of ${all}. Somebody will want these`] : ['Empty', 'For something a smith might want']; } if (k === 'cider') return me.cider ? ['Cider', `${me.cider} of 3. Heals three hearts. Press Q, or choose it here`] : ['Empty', 'Room for three bottles. Saffron sells cider']; const best = me.gear.has(`${k}2`) ? `${k}2` : k; return me.gear.has(k) ? GEAR[best] : ['Empty', WHERE[k] ?? 'Room for a charm. They’re usually in chests']; };
      const show = (i) => { at = i; slots.forEach((e, j) => e.classList.toggle('on', j === i)); const [n, t] = about(SPOTS[i][0]); label.replaceChildren(make('b', '', n), make('span', '', t)); };
      SPOTS.forEach(([k, x, y, a, h], i) => {
        const e = put(make('button', `slot ${k}`), x, y, a, h), n = PARTS[k] ? me.parts[k] : k === 'cider' ? me.cider : k === 'sword' || me.gear.has(k) ? 1 : 0; e.type = 'button'; e.setAttribute('aria-label', about(k).join('. ')); if (k === 'cider') for (let j = 0; j < 3; j++) e.append(bit('cider', j < n ? '' : 'gone')); else e.append(bit(k === 'sword' ? sword : k, n ? '' : 'gone')); if (PARTS[k] && n) e.append(make('b', 'count', n)); if (me.gear.has(`${k}2`)) e.append(make('b', 'count', '+'));
        e.addEventListener('pointerenter', () => show(i)); e.addEventListener('focus', () => show(i)); e.addEventListener('click', () => { show(i); if (k === 'cider' && me.cider) { drink(); this.satchel(me, part, sword, drink); show(i); } }); slots.push(e); pic.append(e);
      });
      box.append(make('p', '', `${me.opened.size} of ${CHESTS.length} chests, ${me.beaten.size} of ${Object.keys(OUT).length} champions`)); show(Math.min(at, SPOTS.length - 1));
      move = (hits) => { for (const [k, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, 1], ['down', 0, -1]]) { if (!hits.has(k)) continue; const [, x, y] = SPOTS[at]; let best, d0 = 1e9; SPOTS.forEach(([, a, b], i) => { const u = (a - x) * dx + (b - y) * dy, v = Math.abs((a - x) * dy) + Math.abs((b - y) * dx); if (i !== at && u > 0.1 && u + v * 2.2 < d0) { d0 = u + v * 2.2; best = i; } }); if (best !== undefined) show(best); } };
    },
    keys(hits) { move(hits); },
    /** The name and health of a champion he's fighting */
    boss(g) { const f = g.foes.find((q) => q.champ && q.st !== 'dead' && q.st !== 'beaten' && q.st !== 'leave' && q.st !== 'idle' && q.st !== 'back' && Math.hypot(q.x - g.s.x, q.z - g.s.z) < 15); if (!f) { if (bossed) { bossed = null; boss.hidden = true; } return; } if (bossed !== f.id) { bossed = f.id; boss.hidden = false; boss.firstChild.textContent = CHAMPIONS[f.champ][0]; } boss.lastChild.firstChild.style.width = `${Math.max(0, f.hp / f.most) * 100}%`; },
    haze(colour, k) { haze.style.opacity = k.toFixed(2); if (colour) haze.style.setProperty('--c', colour); },
  };
}
