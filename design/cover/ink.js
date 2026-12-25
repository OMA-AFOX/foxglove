// A small drawing kit: smooth shapes through points, flat colour, cut-out shadows, and an ink line that's heavier round the outside.
let id = 0;
/** "x,y x,y! ..." A smooth line through every point. A ! makes a sharp corner. open leaves the ends apart */
export function path(text, { open = false, pull = 0.19 } = {}) {
  const p = text.trim().split(/\s+/).map((t) => { const c = t.endsWith('!'), [x, y] = t.replace('!', '').split(',').map(Number); return { x, y, c }; }), n = p.length, at = (i) => (open ? p[Math.max(0, Math.min(n - 1, i))] : p[(i + n) % n]), out = [`M${p[0].x} ${p[0].y}`];
  for (let i = 0; i < (open ? n - 1 : n); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), l = Math.hypot(c.x - b.x, c.y - b.y), k = (u, v) => { const m = Math.hypot(v.x - u.x, v.y - u.y) || 1; return [((v.x - u.x) / m) * l * pull * 1.8, ((v.y - u.y) / m) * l * pull * 1.8]; }, [t1, t2] = b.c ? [0, 0] : k(a, c), [t3, t4] = c.c ? [0, 0] : k(b, d); out.push(`C${(b.x + t1).toFixed(1)} ${(b.y + t2).toFixed(1)} ${(c.x - t3).toFixed(1)} ${(c.y - t4).toFixed(1)} ${c.x} ${c.y}`); }
  return out.join('') + (open ? '' : 'Z');
}
/** A brush stroke that's fat in the middle and runs to points: "x,y x,y ..." and how fat */
export function brush(text, fat, shape = (t) => Math.sin(Math.PI * t) ** 0.7) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', path(text, { open: true })); const L = e.getTotalLength(), n = 26, a = [], b = []; for (let i = 0; i <= n; i++) { const t = i / n, p = e.getPointAtLength(L * t), q = e.getPointAtLength(Math.min(L, L * t + 0.5)), r = e.getPointAtLength(Math.max(0, L * t - 0.5)), m = Math.hypot(q.x - r.x, q.y - r.y) || 1, w = fat * shape(t) * 0.5, nx = -(q.y - r.y) / m, ny = (q.x - r.x) / m; a.push([p.x + nx * w, p.y + ny * w]); b.unshift([p.x - nx * w, p.y - ny * w]); } return `M${[...a, ...b].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`; }
/** One drawing: shapes go on from back to front, then it's printed twice, first as a fat outline and then as itself */
export function figure({ ink = '#1d0f3a', line = 4, edge = 13 } = {}) {
  const back = [], front = []; const F = {
    /** d is a path, or points. on: things painted inside it: [points or path, colour, opacity] */
    form(d, fill, on = [], { w = line, outline = true, stroke = ink, turn = '' } = {}) { const q = d.includes('C') || d.includes('Z') || d.includes('A') ? d : path(d), k = `c${id++}`; if (outline) back.push(`<path d="${q}" transform="${turn}" fill="${ink}" stroke="${ink}" stroke-width="${edge}" stroke-linejoin="round"/>`); front.push(`<g transform="${turn}"><path d="${q}" fill="${fill}"/>${on.length ? `<clipPath id="${k}"><path d="${q}"/></clipPath><g clip-path="url(#${k})">${on.map(([e, c, o = 1, more = '']) => `<path d="${/[CZA]/.test(e) ? e : path(e)}" fill="${c}" opacity="${o}" ${more}/>`).join('')}</g>` : ''}${w ? `<path d="${q}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` : ''}</g>`); return F; },
    /** A line of ink, or anything else that isn't outlined */
    mark(points, fat, colour = ink, more = '') { front.push(`<path d="${brush(points, fat)}" fill="${colour}" ${more}/>`); return F; }, raw(s) { front.push(s); return F; }, under(s) { back.push(s); return F; },
    print(turn = '', { rim = true } = {}) { return `<g transform="${turn}">${rim ? `<g>${back.join('')}</g>` : ''}<g>${front.join('')}</g></g>`; },
  }; return F;
}
export const dot = (x, y, a, b = a, turn = 0) => { const c = Math.cos(turn), s = Math.sin(turn), p = (t) => `${(x + Math.cos(t) * a * c - Math.sin(t) * b * s).toFixed(1)} ${(y + Math.cos(t) * a * s + Math.sin(t) * b * c).toFixed(1)}`; return `M${p(0)}A${a} ${b} ${(turn * 57.3).toFixed(1)} 0 1 ${p(Math.PI)}A${a} ${b} ${(turn * 57.3).toFixed(1)} 0 1 ${p(0)}Z`; };
