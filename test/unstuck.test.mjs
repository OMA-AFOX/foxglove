// Nobody gets stuck for good.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
import { readLand } from '../sim/land.js'; import { begin, makePlace } from '../sim/valley.js'; import { furnish, solids } from '../world/things.js'; import * as J from '../sim/journey.js'; import { jammed, makeWatch, pocket } from '../sim/unstuck.js'; import { PLAN } from '../sim/feel.js';
const land = readLand(gunzipSync(readFileSync(new URL('../world/land.gz', import.meta.url)))), place = makePlace(land, solids(furnish(land, true))); J.barriers(J.fresh(), place, () => {});
test('the gap behind the ice on Highwind Pass lets him go, and ordinary places leave him alone', () => {
  const w = makeWatch(place, { past: () => false, feel: PLAN }), ok = begin(place, 112, 200); for (let i = 0; i < 9; i++) assert.equal(w.look(ok, 1), null); const s = begin(place, 117.4, 36.5); assert.ok(pocket(place, s)); let to; for (let i = 0; i < 9 && !to; i++) to = w.look(s, 1); assert.deepEqual(to, [112, 200]);
});
test('pushing every way and going nowhere counts as wedged, and walking into a wall does not', () => {
  const s = { x: 5, z: 5 }, go = (ways) => { const j = jammed(); let out = false; for (let i = 0; i < 400; i++) { const a = ways[Math.floor(i / 30) % ways.length]; out ||= j(s, { x: Math.cos(a), z: Math.sin(a) }, 1 / 60); } return out; }; assert.equal(go([0]), false); assert.equal(go([0, 1.6, 3.1, 4.7]), true);
});
