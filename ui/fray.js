// Everything drawn over a fight: hearts, the coat he's wearing, enemies' health, numbers and exclamation marks.
import { dip } from '../sim/fight.js';
const HEART = 'M17 29C7 21 2 16 2 10a7.5 7.5 0 0 1 15-2.5A7.5 7.5 0 0 1 32 10c0 6-5 11-15 19Z', NAME = { fire: 'Fire', water: 'Water', honey: 'Honey', spark: 'Static' }, COLOUR = { fire: '#ff6a1a', water: '#3aa5f0', honey: '#f5a615', spark: '#ffe94d' }, TALL = { guard: 2.05, snowman: 2.1, adder: 1.75, cinder: 1.5, hornet: 1.75 };
/** project turns a point in the world into one on the screen. canDip decides if a hint about the tail is worth showing */
export function makeFray({ hearts, coat, over, hint, project, input, numbers = () => true, canDip = () => true, low = false }) {
  const bars = new Map(), pops = []; let hp, tag, most;
  const pop = (text, x, y, z, big, long = 0.8) => { const el = document.createElement('b'); el.className = typeof big === 'string' ? `n ${big}` : big ? 'n big' : 'n'; el.textContent = text; over.append(el); pops.push({ el, x, y, z, t: 0, long }); };
  return {
    pop, /** One of the things that happened */ news(n) { const [what, x, y, z] = n; if (what === 'hit' && numbers()) pop(n[5], x + (Math.random() - 0.5) * 0.4, y, z, n[7]); else if (what === 'see') pop('!', x, y + 1.2, z, true, 0.6); },
    show(g, foes, dt) {
      const full = g.full / 2; if (hp !== g.hp || most !== full) { hp = g.hp; most = full; hearts.setAttribute('aria-label', `Health: ${hp / 2} of ${full} hearts`); hearts.classList.toggle('low', hp > 0 && hp <= 2); hearts.innerHTML = Array.from({ length: full }, (_, i) => { const n = Math.max(0, Math.min(2, hp - i * 2)); return `<svg viewBox="0 0 34 31"><path d="${HEART}" fill="#5b3345" stroke="#fff6e3" stroke-width="2.5"/>${n ? `<path d="${HEART}" fill="#ff4a5e" ${n === 1 ? 'style="clip-path:inset(0 50% 0 0)"' : ''}/>` : ''}</svg>`; }).join(''); }
      const c = g.coat, t = c ? `${c.kind}${c.n}` : ''; if (t !== tag) { tag = t; coat.hidden = !c; if (c) { const [i, b, s] = coat.children; i.style.background = COLOUR[c.kind]; b.textContent = NAME[c.kind]; s.textContent = '•'.repeat(c.n); } }
      const on = new Set(); for (const f of foes) { if (f.k === 'dummy' || f.champ || f.st === 'dead' || f.st === 'pile' || !(g.time - f.hit < 3)) continue; on.add(f.id); let b = bars.get(f.id); if (!b) { b = document.createElement('div'); b.className = 'bar'; b.append(document.createElement('i')); over.append(b); bars.set(f.id, b); } const [x, y] = project([f.x, f.y + (TALL[f.k] ?? 1.65), f.z]); b.style.transform = `translate(${x - 23}px, ${y}px)`; b.firstChild.style.width = `${Math.max(0, f.hp / f.most) * 100}%`; } for (const [id, b] of bars) if (!on.has(id)) { b.remove(); bars.delete(id); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const [x, y] = project([p.x, p.y + 0.6 + p.t * 1.3, p.z]); p.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; p.el.style.opacity = Math.min(1, (p.long - p.t) * 4); if (p.t > p.long) { p.el.remove(); pops.splice(i, 1); } }
      const s = g.s, kind = g.act || g.coat || g.out > 0 || g.foes.some((f) => f.st !== 'dead' && f.st !== 'idle' && f.k !== 'dummy') ? null : dip(g); if (kind && canDip(kind)) { const [x, y] = project([s.x, s.y + (low ? -0.35 : 2.1), s.z]), key = input.using === 'touch' ? '' : `<b>${input.using === 'pad' ? 'Y' : 'K'}</b>`; hint.innerHTML = `${key}Dip your tail`; hint.hidden = false; hint.style.transform = `translate(${x - hint.offsetWidth / 2}px, ${low ? y : y - hint.offsetHeight}px)`; } else hint.hidden = true;
    },
  };
}
/** How hard each thing that happens shakes the picture */
export const jolt = (n) => ({ hit: n[7] ? 0.055 : 0.022, ouch: 0.08, clang: 0.02, gone: 0.035, slam: 0.09, burst: 0.05, crack: 0.05 })[n[0]] ?? 0;
