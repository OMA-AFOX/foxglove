// One computer player, one saved game, five dungeons: from a wooden sword at the Hive's front door to the last Golden Hour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../sim/journey.js';
import * as S from '../sim/save.js';
process.env.QUIET = '1'; const V = await import('./hive.test.mjs'), T = await import('./temple.test.mjs'), G = await import('./hourglass.test.mjs'), K = await import('./kettle.test.mjs'), W = await import('./windworks.test.mjs'), { store } = await import('../sim/dungeon.js'), hive = await import('../sim/hive.js');

test('all five dungeons, one after another, with one save', { timeout: 1200000 }, () => {
  const out = []; for (const [seed, sword] of [[91, true], [7, true], [4242, true], [17, false]]) {
    const a = V.player({ seed }); V.finish(a); const save = { mine: J.store(a.me), hive: hive.store(a.H.h) }, load = () => { const v = S.tidy(JSON.parse(JSON.stringify(save))); return J.restore(v.mine, v); }; assert.equal(J.hearts(a.me), 5); out.push(['Hive', a]);
    let me = load(); if (sword) { me.gear.add('thorn'); me.buttons -= Math.min(me.buttons, 40); } assert.ok(!me.gear.has('goggles')); const b = T.visitor({ seed, me, gear: [], petals: me.petals, dungeons: [] }); T.finish(b); save.mine = J.store(b.me); save.temple = store(b.H.h); out.push([sword ? 'Temple' : 'Temple with a wooden sword', b]);
    me = load(); assert.ok(me.gear.has('goggles') && !me.gear.has('boots')); assert.equal(J.hearts(me), 6); const c = G.visitor({ seed, me, gear: [], petals: me.petals, dungeons: [] }); G.finish(c); save.mine = J.store(c.me); save.hourglass = store(c.H.h); out.push(['Hourglass', c]);
    me = load(); assert.ok(me.gear.has('boots')); assert.equal(me.petals, 3); assert.equal(J.hearts(me), 7); const d = K.visitor({ seed, me, gear: [], petals: me.petals, dungeons: [] }); K.finish(d); save.mine = J.store(d.me); save.kettle = store(d.H.h); out.push(['Kettle', d]); me = load(); assert.ok(me.gear.has('ember') && !me.gear.has('heels')); assert.equal(me.petals, 4); assert.equal(J.hearts(me), 9); assert.deepEqual([...me.dungeons], ['hive', 'temple', 'hourglass', 'kettle']); const e = W.visitor({ seed, me, gear: [], petals: me.petals, dungeons: [] }); W.finish(e); save.mine = J.store(e.me); save.windworks = store(e.H.h); out.push(['Windworks', e]); me = load(); assert.ok(me.gear.has('kite')); assert.equal(me.petals, 5); assert.equal(J.hearts(me), 10); const v = S.tidy(save); assert.equal(J.tally(me, Object.fromEntries(Object.keys(J.INSIDE).map((k) => [k, v[k].chests])))[0], 26);
  }
  if (process.env.TELL) for (const [n, p] of out) console.log(`${n}: ${(p.log.t / 60).toFixed(1)} min, lost ${p.log.lost} halves of ${p.g.full}, down ${p.log.downs}. ${JSON.stringify(p.log.rooms)} ${p.log.marks.filter((m) => /Voltaire|Barnacle|royal door|Hands|corridor|King|Baroness/.test(m)).join(' ')}`);
});
