// Speech bubbles and small lists of choices, next to whoever's speaking.
export function makeTalk(box, { voice = () => {} } = {}) {
  let lines, at = 0, shown = 0, full = '', done, pick = 0, choices; const [who, words, list, more] = box.children;
  const say = () => { const l = lines[at]; full = l.text; shown = 0; who.textContent = l.name ?? ''; who.hidden = !l.name; words.textContent = ''; more.hidden = true; };
  const close = (r) => { box.hidden = true; document.body.removeAttribute('data-talk'); document.body.removeAttribute('data-menu'); lines = choices = undefined; const d = done; done = undefined; d?.(r); }, mark = () => [...list.children].forEach((b, i) => b.classList.toggle('on', i === pick));
  return {
    get busy() { return !!(lines || choices); }, get line() { return lines?.[at]; }, get speaking() { return !!lines && shown < full.length; },
    /** list of { name, text, at: () => [x, y, z] } */
    say(l) { return new Promise((r) => { lines = l; at = 0; done = r; list.replaceChildren(); list.hidden = true; box.hidden = false; document.body.dataset.talk = '1'; say(); }); },
    /** Offers choices, and gives the number picked, or -1 */
    ask(title, options, place) { return new Promise((r) => { done = r; choices = { place }; pick = 0; who.hidden = true; words.textContent = title; more.hidden = true; list.hidden = false; list.replaceChildren(...options.map((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.addEventListener('click', () => close(i)); b.addEventListener('pointerenter', () => { pick = i; mark(); }); return b; })); mark(); box.hidden = false; document.body.dataset.talk = '1'; document.body.dataset.menu = '1'; }); },
    press(hits) { if (choices) { const n = list.children.length; if (hits.has('up')) pick = (pick + n - 1) % n; if (hits.has('down')) pick = (pick + 1) % n; mark(); if (hits.has('do') || hits.has('pad') || hits.has('roll')) close(pick); else if (hits.has('back')) close(-1); return; } if (!lines || !(hits.has('do') || hits.has('pad') || hits.has('roll') || hits.has('click'))) return; if (shown < full.length) { shown = full.length; words.textContent = full; more.hidden = false; } else if (++at < lines.length) say(); else close(); },
    show(dt, project) {
      if (!this.busy) return; if (lines && shown < full.length) { const b = Math.floor(shown); shown = Math.min(full.length, shown + dt * 46); const n = Math.floor(shown); if (n !== b) { words.textContent = full.slice(0, n); if (n % 3 === 0 && /\w/.test(full[n - 1] ?? '')) voice(lines[at].voice ?? 1); } if (shown >= full.length) more.hidden = false; }
      const p = (lines ? lines[at].at : choices.place)?.(); if (!p) return; const [x, y] = project(p), W = box.offsetWidth, H = box.offsetHeight, left = Math.max(12, Math.min(innerWidth - W - 12, x - W / 2)), top = Math.max(12, Math.min(innerHeight - H - 16, y - H - 18)); box.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`; box.style.setProperty('--tail', `${Math.max(22, Math.min(W - 22, x - left))}px`);
    },
  };
}
