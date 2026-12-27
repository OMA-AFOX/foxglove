// The Hive's map: rooms he's been in, the doors between them, and himself.
import * as M from '../world/hive.js';
import { TINTS } from '../view/tints.js';
export function makePlan(canvas) {
  const x = canvas.getContext('2d'), xs = Object.values(M.ROOMS).flatMap((r) => [r.x - r.w / 2, r.x + r.w / 2]), zs = Object.values(M.ROOMS).flatMap((r) => [r.z - r.d / 2, r.z + r.d / 2]), x0 = Math.min(...xs) - 4, x1 = Math.max(...xs) + 4, z0 = Math.min(...zs) - 4, z1 = Math.max(...zs) + 7;
  return { draw(H) {
    const R = Math.min(2, devicePixelRatio || 1), A = canvas.clientWidth, s = A / (x1 - x0), B = (z1 - z0) * s; canvas.width = A * R; canvas.height = B * R; x.setTransform(R, 0, 0, R, 0, 0); x.fillStyle = '#EFDDB4'; x.fillRect(0, 0, A, B); const X = (v) => (v - x0) * s, Z = (v) => (v - z0) * s, seen = H.h.seen; x.lineJoin = 'round';
    for (const p of M.PASSAGES) { if (p.id === 'out' || !(seen.has(p.a) || seen.has(p.b))) continue; const [a, b, c, d] = p.box; x.fillStyle = '#C79A56'; x.fillRect(X(a), Z(b), (c - a) * s, (d - b) * s); }
    for (const [k, r] of Object.entries(M.ROOMS)) { if (!seen.has(k)) continue; x.beginPath(); r.poly.forEach(([a, b], i) => (i ? x.lineTo(X(a), Z(b)) : x.moveTo(X(a), Z(b)))); x.closePath(); x.fillStyle = TINTS[k][0]; x.strokeStyle = '#7A4A1C'; x.lineWidth = 3; x.fill(); x.stroke(); }
    for (const d of H.doors) { if (d.open || !(seen.has(d.a) || seen.has(d.b))) continue; x.fillStyle = { wax: '#F6D27A', key: '#8E5230', bells: '#E8B23A', royal: '#7B2FA8' }[d.door]; x.strokeStyle = '#3B2430'; x.lineWidth = 2; const w = d.up ? 3.2 : 1.3, h = d.up ? 1.3 : 3.2; x.beginPath(); x.roundRect(X(d.x - w / 2), Z(d.z - h / 2), w * s, h * s, 3); x.fill(); x.stroke(); }
    const size = Math.max(10, Math.min(15, A / 52)); x.font = `650 ${size}px ui-rounded, 'SF Pro Rounded', Nunito, system-ui, sans-serif`; x.textAlign = 'center'; for (const [k, r] of Object.entries(M.ROOMS)) { if (!seen.has(k)) continue; const words = M.NAMES[k].replace(/^The /, '').split(' '), lines = words.length > 2 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : words; lines.forEach((l, n) => { const y = Z(r.z) + (n - (lines.length - 1) / 2) * size * 1.05 + size * 0.35; x.strokeStyle = '#FFF6E3'; x.lineWidth = 3.5; x.strokeText(l, X(r.x), y); x.fillStyle = '#3B2430'; x.fillText(l, X(r.x), y); }); }
    x.save(); x.translate(X(H.g.s.x), Z(H.g.s.z)); x.rotate(H.g.s.face); x.fillStyle = '#24508F'; x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(11, 0); x.lineTo(-7, 7.5); x.lineTo(-3.5, 0); x.lineTo(-7, -7.5); x.closePath(); x.stroke(); x.fill(); x.restore();
  } };
}
