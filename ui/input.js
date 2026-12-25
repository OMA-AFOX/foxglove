// Keyboard, controller and thumbs, all turned into the same few things: a push, a roll, "do" and "back".
const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };
export function makeInput(canvas, { stick, onFirst = () => {}, tap = 'roll' } = {}) {
  const down = new Set(), mouse = { x: 0, y: 0, used: false }, held = new Set(), thumb = { x: 0, z: 0 }, was = {}, hits = new Set(); let finger, from, last = 'keys', tick = 0; const hit = (k) => hits.add(k), typing = (e) => e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement;
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || typing(e)) return; onFirst(); last = 'keys'; if (e.code === 'KeyJ' || e.code === 'KeyK') mouse.used = false; const k = KEYS[e.code]; if (k) { held.add(e.code); if (!e.repeat || document.body.dataset.menu) hit(k); e.preventDefault(); } else if (!e.repeat) { const b = { Space: 'roll', KeyE: 'do', Enter: 'do', Escape: 'back', KeyM: 'map', Tab: 'map', KeyI: 'bag', KeyQ: 'cider', KeyJ: 'sword', KeyK: 'tail' }[e.code]; if (b && !(b === 'do' && e.code === 'Enter' && e.target instanceof HTMLButtonElement)) { hit(b); if (b === 'sword') down.add('KeyJ'); e.preventDefault(); } } });
  addEventListener('keyup', (e) => { held.delete(e.code); down.delete(e.code); }); addEventListener('blur', () => { held.clear(); down.clear(); });
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }); addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') down.delete('mouse'); }); canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => { onFirst(); if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; if (e.button === 2) hit('tail'); else if (!e.button) { hit('click'); hit('sword'); down.add('mouse'); } mouse.used = true; return; } last = 'touch'; document.body.classList.add('touch'); if (document.body.dataset.talk) { hit('do'); return; } if (e.clientX > innerWidth * 0.55) { hit(tap); return; } finger = e.pointerId; from = [e.clientX, e.clientY]; stick.hidden = false; stick.style.left = `${from[0]}px`; stick.style.top = `${from[1]}px`; stick.firstElementChild.style.transform = ''; try { canvas.setPointerCapture(finger); } catch { /* already gone */ } });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerId !== finger) return; let x = (e.clientX - from[0]) / 46, z = (e.clientY - from[1]) / 46; const m = Math.hypot(x, z); if (m > 1) { x /= m; z /= m; } const dead = m < 0.18; thumb.x = dead ? 0 : x; thumb.z = dead ? 0 : z; stick.firstElementChild.style.transform = `translate(${x * 46}px, ${z * 46}px)`; });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = undefined; thumb.x = thumb.z = 0; stick.hidden = true; } });
  return {
    get using() { return last; }, hit, mouse, down,
    /** Is the sword button being held? */
    get holding() { return down.size > 0; },
    /** What's been pressed since the last look */
    take() { const h = new Set(hits); hits.clear(); return h; },
    push() {
      let out = { x: 0, z: 0 }; const is = (d) => [...held].some((k) => KEYS[k] === d); out = { x: is('right') - is('left'), z: is('down') - is('up') }; if (!out.x && !out.z && (thumb.x || thumb.z)) out = { ...thumb };
      for (const g of navigator.getGamepads?.() ?? []) { if (!g?.connected) continue; const b = (i) => !!g.buttons[i]?.pressed, now = { do: b(0), back: b(1), map: b(8), menu: b(9), sword: b(2), tail: b(3), up: b(12) || g.axes[1] < -0.6, down: b(13) || g.axes[1] > 0.6 }; for (const [k, v] of Object.entries(now)) { if (v && !was[k]) { last = 'pad'; onFirst(); mouse.used = false; hit(k === 'do' ? 'pad' : k === 'menu' ? 'back' : k); } was[k] = v; } if (b(2)) down.add('pad'); else down.delete('pad'); const x = g.axes[0] + b(15) - b(14), z = g.axes[1] + b(13) - b(12), m = Math.hypot(x, z); if (m > 0.16) { last = 'pad'; const n = Math.min(1, (m - 0.16) / 0.74) / m; out = { x: x * n, z: z * n }; } }
      return out;
    },
  };
}
