// What the fox can stand on and what's in the way, all over the valley.
import { DECKS, STONES, onDeck } from './land.js';
import { SLICE, WIDE, body, out, walk } from './walk.js';
export { SLICE };

const AROUND = Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.5236), Math.sin(i * 0.5236)]), BELOW = [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3], [0, 0]], CLIMB = 0.42, WADE = 0.34, LEAP = 1.1;
/** solids: [x, z, r] for round things and [x, z, a, b, turn] for square ones */
export function makePlace(land, solids = []) {
  const cells = new Map(), key = (i, j) => i * 1000 + j; for (const s of solids) { const r = s.length > 3 ? Math.hypot(s[2], s[3]) : s[2]; for (let i = Math.floor((s[0] - r - 1) / 4); i <= Math.floor((s[0] + r + 1) / 4); i++) for (let j = Math.floor((s[1] - r - 1) / 4); j <= Math.floor((s[1] + r + 1) / 4); j++) { const k = key(i, j); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(s); } }
  const deck = (x, z, y) => { for (const d of DECKS) { if (d.up || Math.abs(x - d.x) + Math.abs(z - d.z) > d.long + 2) continue; const p = onDeck(d, x, z); if (Math.abs(p.u) <= d.long / 2 && Math.abs(p.v) <= d.half && Math.abs(p.y - y) < 0.75) return p.y; } for (const [a, b, c] of STONES) if (Math.hypot(a - x, b - z) < 0.72 && Math.abs(c - y) < 0.75) return c; return undefined; };
  /** Above zero where you can't go: too big a step up, or water that's too deep */
  const shut = (x, z, y, climb = CLIMB) => { if (deck(x, z, y) !== undefined) return -1; const h = land.height(x, z); if (h < y - 0.55 && climb === CLIMB) for (const [a, b] of BELOW) if (land.level(x + a, z + b) > land.height(x + a, z + b) + 0.1) return 0.3; // no diving off cliffs into the water
    return Math.max(h - y - climb, (land.level(x, z) - h - WADE) * 1.5); };
  const place = {
    land, shut, deck, cells,
    /** The highest place to stand, so on a bridge rather than under it */
    top(x, z) { for (const d of DECKS) { if (d.up) continue; const p = onDeck(d, x, z); if (Math.abs(p.u) <= d.long / 2 && Math.abs(p.v) <= d.half) return p.y; } const h = land.height(x, z); return Math.max(deck(x, z, h + 0.6) ?? -9, h); },
    floor: (x, z, y) => Math.max(deck(x, z, y) ?? -9, land.height(x, z)),
    wet: (x, z, y) => (deck(x, z, y) === undefined ? land.level(x, z) - land.height(x, z) : 0),
    surface(x, z, y) { if (deck(x, z, y) !== undefined) return 'wood'; if (land.level(x, z) - land.height(x, z) > 0.03) return 'water'; return land.made(x, z, 2) > 0.5 ? 'snow' : land.made(x, z, 0) > 0.4 ? 'stone' : land.made(x, z, 1) > 0.5 ? 'sand' : 'grass'; },
    /** Only the solid things, not the lie of the land. For acorns, which don't mind a river */
    knock(s, over = false) {
      for (const p of cells.get(key(Math.floor(s.x / 4), Math.floor(s.z / 4))) ?? []) { if (p.off || (over && p.low)) continue; if (p.length === 3) { out(s, p[0], p[1], p[2] + WIDE); continue; } const [x, z, a, b, turn] = p, c = Math.cos(turn), n = Math.sin(turn), dx = s.x - x, dz = s.z - z, u = dx * c + dz * n, v = -dx * n + dz * c, cu = Math.max(-a, Math.min(a, u)), cv = Math.max(-b, Math.min(b, v)); let pu = u, pv = v; if (cu === u && cv === v) { if (a - Math.abs(u) < b - Math.abs(v)) pu = Math.sign(u || 1) * (a + WIDE); else pv = Math.sign(v || 1) * (b + WIDE); } else { const eu = u - cu, ev = v - cv, d = Math.hypot(eu, ev); if (d >= WIDE) continue; pu = cu + (eu / d) * WIDE; pv = cv + (ev / d) * WIDE; } s.x = x + pu * c - pv * n; s.z = z + pu * n + pv * c; }
    },
    /** Could he come down here after a leap? */
    stand(x, z, y) { const f = Math.max(y, place.floor(x, z, y)); if (shut(x, z, f) > 0) return false; const t = { x, z }; place.knock(t); return Math.hypot(t.x - x, t.z - z) < 0.02; },
    bump(s) {
      if (s.rolling && s.leap) { // over water and anything low, and up a small ledge, but not through trees or up cliffs
        place.knock(s, true); const [, , y] = s.leap, high = (x, z) => (deck(x, z, y) !== undefined ? -1 : land.height(x, z) - y - LEAP); if (high(s.x, s.z) > 0) { [s.x, s.z] = s.last ?? s.leap; } else s.last = [s.x, s.z]; return; }
      s.last = null; place.knock(s);
      // He can scramble up a bank to get out of the water
      const climb = land.level(s.x, s.z) > s.y - 1.4 && deck(s.x, s.z, s.y) === undefined && !s.up ? 3 : CLIMB; for (let round = 0; round < 2; round++) { const here = shut(s.x, s.z, s.y, climb); if (here > 0) break; let px = 0, pz = 0; for (const [a, b] of AROUND) { const e = shut(s.x + a * WIDE, s.z + b * WIDE, s.y, climb); if (e > 0) { const d = WIDE * (1 - here / (here - e)); if (Math.abs(a * d) > Math.abs(px)) px = a * d; if (Math.abs(b * d) > Math.abs(pz)) pz = b * d; } } if (!px && !pz) break; s.x -= px; s.z -= pz; }
      // Never leave him somewhere he shouldn't be
      if (shut(s.x, s.z, s.y, climb) > 0) { if (s.safe) { [s.x, s.z, s.y] = s.safe; s.up = false; s.vy = 0; } } else if (!s.up) s.safe = [s.x, s.z, s.y];
    },
  };
  return place;
}
export const begin = (place, x, z, face = 0) => { const s = body({ x, z, y: place.top(x, z), face }); s.safe = [s.x, s.z, s.y]; return s; };
export { walk };
