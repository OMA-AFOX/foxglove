// Plays through the dungeon plans in SPEC.md, and checks that the plan's lists agree with each other.
//   node design/check.mjs
import { readFileSync } from 'node:fs';

// Each way: [from, to, what it needs]. key = uses up a small key. Anything else must have been collected or done first.
export const DUNGEONS = {
  'The Great Hive': {
    boss: 12, start: ['jar'],
    ways: [[1, 2], [2, 3], [2, 4, 'fire'], [4, 6], [4, 5, 'key'], [5, 7], [7, 8, 'key'], [8, 9], [4, 10, 'sling'], [10, 11], [10, 12, 'boss key']],
    finds: { 3: ['key', 'fire'], 6: ['key'], 8: ['sling'], 9: ['boss key'], 11: ['petal'] },
  },
  'The Sunken Temple': {
    boss: 12, start: ['jar', 'sling'],
    ways: [[1, 2], [2, 3], [3, 4, 'key'], [2, 5, 'low water'], [5, 6], [6, 7], [7, 8, 'diving cap'], [8, 9], [8, 13], [9, 2, 'high water'], [2, 10, 'high water'], [10, 11, 'key'], [2, 12, 'boss key']],
    finds: { 3: ['key'], 4: ['low water'], 7: ['diving cap'], 9: ['high water'], 10: ['key'], 11: ['boss key'], 13: ['petal'] },
  },
  'The Kettle': {
    boss: 8, start: ['jar', 'sling', 'water'],
    ways: [[1, 2], [2, 3], [2, 4, 'key'], [4, 5], [5, 6, 'emberthorn'], [2, 7, 'emberthorn'], [2, 8, 'boss key']],
    finds: { 3: ['key'], 5: ['emberthorn'], 6: ['boss key'], 7: ['petal'] },
  },
  'The Windworks': {
    boss: 8, start: ['jar', 'sling', 'static'],
    ways: [[1, 2], [2, 3], [2, 4, 'key'], [4, 5], [2, 6, 'kite tail'], [6, 7, 'kite tail'], [6, 8, 'boss key']],
    finds: { 3: ['key'], 5: ['kite tail'], 6: ['boss key'], 7: ['petal'] },
  },
};

/** Tries every order of opening things. Returns the dead ends, and the rooms that can never be reached. */
export function explore({ ways, finds, boss, start }) {
  const seen = new Set(), stuck = [], reached = new Set(), queue = [new Set()];
  while (queue.length) {
    const opened = queue.pop(), id = [...opened].sort((a, b) => a - b).join();
    if (seen.has(id)) continue; seen.add(id);
    const rooms = new Set([1]); let have, grew = true;
    while (grew) {
      grew = false; have = new Set(start); for (const r of rooms) for (const f of finds[r] ?? []) have.add(f);
      ways.forEach(([a, b, need], i) => { if ((need === 'key' ? opened.has(i) : !need || have.has(need)) && rooms.has(a) !== rooms.has(b)) { rooms.add(a); rooms.add(b); grew = true; } });
    }
    rooms.forEach((r) => reached.add(r));
    const keys = [...rooms].reduce((n, r) => n + (finds[r] ?? []).filter((f) => f === 'key').length, 0) - opened.size;
    const locked = ways.flatMap(([a, b, need], i) => (need === 'key' && !opened.has(i) && rooms.has(a) !== rooms.has(b) ? [i] : []));
    if (keys > 0) for (const i of locked) queue.push(new Set([...opened, i]));
    if (!rooms.has(boss) && !(keys > 0 && locked.length)) stuck.push([...rooms].join(' '));
  }
  const all = new Set(ways.flatMap(([a, b]) => [a, b]));
  return { stuck, missed: [...all].filter((r) => !reached.has(r)), rooms: all.size };
}

if (process.argv[1]?.endsWith('check.mjs')) {
  let bad = 0; const say = (ok, words) => { if (!ok) bad++; console.log(ok ? 'ok ' : 'NO ', words); };
  for (const [name, plan] of Object.entries(DUNGEONS)) { const r = explore(plan); say(!r.stuck.length && !r.missed.length, `${name}: ${r.rooms} rooms, can be finished${r.stuck.length ? `, STUCK in ${r.stuck}` : ''}${r.missed.length ? `, NEVER REACHED ${r.missed}` : ''}`); }
  const spec = readFileSync(new URL('../SPEC.md', import.meta.url), 'utf8'), spoil = readFileSync(new URL('../SPOILERS.md', import.meta.url), 'utf8');
  const squares = new Map([...spec.matchAll(/^\| \*\*([A-H][1-7]) ([^*]+)\*\* \|.*\|([^|]*)\|$/gm)].map((m) => [m[1], { name: m[2], finds: m[3] }]));
  const finds = [...squares].flatMap(([at, s]) => [...s.finds.matchAll(/[PT]\d+/g)].map((m) => [m[0], at]));
  const spoons = finds.filter(([id]) => id[0] === 'T'), where = new Map(finds);
  say(spoons.length === 24 && new Set(spoons.map(([id]) => id)).size === 24, `${spoons.length} teaspoons on the map`);
  const told = [...spoil.matchAll(/^\| (T\d+) \| (\w\d) \|/gm)]; say(told.length === 24 && told.every(([, id, at]) => where.get(id) === at), 'every teaspoon is where SPOILERS.md says');
  const petals = [...spec.matchAll(/^\| (P\d+) \| (.+?) \|/gm)]; say(petals.length === 12, `${petals.length} petals listed`);
  say(petals.every(([, id, at]) => /room/.test(at) || where.get(id) === at.slice(0, 2)), 'every outdoor petal is on the right square');
  say(squares.size === 48, `${squares.size} squares described`);
  for (const m of spec.matchAll(/\(([A-H][1-7])\)/g)) if (!squares.has(m[1])) say(false, `${m[1]} is mentioned but not described`);
  process.exit(bad ? 1 : 0);
}
