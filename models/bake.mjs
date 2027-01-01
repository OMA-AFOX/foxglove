// Turns the sculptures into the files the game loads: node models/bake.mjs [fox souldier ...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { bake } from './clay.mjs';
import { pack } from './pack.mjs';

const ALL = ['fox', 'souldier', 'foes', 'props', 'king', 'title', 'play', 'town', 'wild', 'folk', 'fight', 'lands', 'loot', 'hive', 'temple', 'hourglass', 'kettle', 'windworks', 'cloudnest', 'den'], want = process.argv.slice(2), here = new URL('./baked/', import.meta.url); mkdirSync(here, { recursive: true });
for (const name of want.length ? want : ALL) {
  const { PIECES, LIGHTER = 1 } = await import(`./${name}.mjs`), made = {}; let n = 0; const start = Date.now();
  for (const [piece, [parts, cell, bounds, options]] of Object.entries(PIECES)) { made[piece] = bake(parts, cell * (Number(process.env.ROUGH) || (typeof LIGHTER === 'function' ? LIGHTER(cell) : LIGHTER)), bounds, options); n += made[piece].idx.length / 3; if (process.env.TELL) console.log('  ', piece, made[piece].idx.length / 3); if (!made[piece].idx.length) throw Error(`${name}/${piece} is empty`); }
  const { file, after } = pack(name, made); writeFileSync(new URL(`${name}.mesh`, here), file); console.log(name, Object.keys(made).length, 'pieces', `${Math.round(n / 1000)}k triangles down to ${Math.round(after / 1000)}k`, Math.round(file.length / 1024) + ' KB', ((Date.now() - start) / 1000).toFixed(1) + ' s');
}
writeFileSync(new URL('../files.js', import.meta.url), (await import('../files.mjs')).text());
