// The errands of the first hour: room for them all, sheep that can be herded, sea that can be dodged and ducks that can be hit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { readLand } from '../sim/land.js';
import { makePlace } from '../sim/valley.js';
import { SLICE, walk, body } from '../sim/walk.js';
import { furnish, solids } from '../world/things.js';
import { graze, herd } from '../sim/critters.js';
import { PLAN } from '../sim/feel.js';
import * as E from '../sim/errands.js';
const land = readLand(gunzipSync(readFileSync(new URL('../world/land.gz', import.meta.url)))), place = makePlace(land, solids(furnish(land)));
const clear = (x, z) => { const h = land.height(x, z); return place.stand(x, z, h) && place.wet(x, z, h) < 0; };
test('there is room to stand wherever somebody has to', () => { for (const [x, z] of [...E.HIDES.flat(), E.GALLERY.wick, [E.GALLERY.x, E.GALLERY.z], [E.FOLD.x, E.FOLD.z], [E.FOLD.x, E.FOLD.z + 3.6], [E.BRAZIER[0], E.BRAZIER[1] + 1.4], [112, 176.4]]) assert.ok(clear(x, z), `${x}, ${z}`); });
test('all five sheep can be got home by running at them', () => {
  const flock = herd(place).filter((c) => c.k === 'sheep').slice(0, 5), s = { ...body({ x: 78, z: 156 }), safe: [78, 156, land.height(78, 156)], y: land.height(78, 156) }; let t = 0;
  // Round behind the nearest one, giving it a wide berth, then straight at it
  while (flock.some((c) => !c.calm) && t < 240) { const c = flock.filter((q) => !q.calm).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0], a = Math.atan2(E.FOLD.z - c.z, E.FOLD.x - c.x), off = Math.atan2(c.z - s.z, c.x - s.x), d = Math.hypot(c.x - s.x, c.z - s.z), turn = Math.atan2(Math.sin(off - a), Math.cos(off - a)); const way = Math.abs(turn) < 0.5 ? off : d < 2.7 ? off + Math.PI * 0.62 * -Math.sign(turn || 1) * -1 : off + Math.asin(Math.min(1, 2.6 / d)) * Math.sign(turn || 1); walk(s, { x: Math.cos(way), z: Math.sin(way) }, false, PLAN, place); s.news.length = 0; graze(flock, s, SLICE, place); E.count(flock); t += SLICE; if (process.env.TRACE && Math.round(t / SLICE) % 240 === 0) console.log(t.toFixed(0), s.x.toFixed(1), s.z.toFixed(1), '|', flock.map((q) => (q.calm ? 'in' : `${q.x.toFixed(0)},${q.z.toFixed(0)}`)).join(' ')); }
  assert.ok(flock.every((c) => c.calm), `${flock.filter((c) => c.calm).length} home after ${t.toFixed(0)}s`); if (process.env.TELL) console.log('sheep', t.toFixed(0), 's');
});
test('the sea can be dodged by changing direction, and gets anybody who runs straight', () => {
  const run = (weave) => { const q = E.sea(), s = { x: 0, z: 0, vx: 0, vz: 0 }; let hits = 0; for (let t = 0; t < 6; t += SLICE) { const a = weave ? (Math.floor(t / 0.55) % 2 ? 0.9 : -0.9) : 0; s.vx = Math.cos(a) * 6.4; s.vz = Math.sin(a) * 6.4; s.x += s.vx * SLICE; s.z += s.vz * SLICE; for (const d of E.spit(q, s, true, SLICE)) if (Math.hypot(d.x - s.x, d.z - s.z) < E.SPIT.wide) hits++; } return hits; };
  assert.ok(run(false) >= 3); assert.ok(run(true) <= 1, `${run(true)} hits`);
});
test('twenty acorns, straight ahead: mashing the button isn’t enough, and waiting for one is', () => { const go = (patient) => { const q = E.ducks(), G = E.GALLERY; q.on = G.secs; q.left = G.acorns; const air = []; let wait = 0; while (q.on > 0 && (q.left > 0 || air.length)) { E.shoot(q, SLICE); wait -= SLICE; const ready = q.list.some((d) => !d.down && d.edge > 0.5 && Math.abs(d.x + d.r.speed * ((G.z - d.z) / 21) - G.x) < 0.2); if (q.left > 0 && wait <= 0 && (!patient || ready)) { q.left--; wait = 0.34; air.push({ x: G.x, z: G.z - 0.4, t: 0 }); } for (const a of air) { a.z -= 21 * SLICE; a.t += SLICE; if (E.struck(q, a)) a.t = 9; } for (let i = air.length - 1; i >= 0; i--) if (air[i].t > 0.55) air.splice(i, 1); } return q.score; }; const mash = go(false), wait = go(true); if (process.env.TELL) console.log('mashing', mash, 'waiting', wait); assert.ok(wait >= E.GALLERY.prize + 2, `${wait}`); assert.ok(mash < E.GALLERY.prize, `${mash}`); });
