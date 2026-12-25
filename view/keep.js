// Fetches the big files, and keeps them on this computer so that nobody waits for the same one twice. files.js says what's in
// each one by a fingerprint, so a file is only fetched again once it's really changed.
import { FILES } from '../files.js';
const ROOM = 'foxglove', listeners = new Set(); let got = 0;
/** Calls back with how many bytes have arrived so far */
export const onBytes = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const weigh = (names) => names.reduce((n, f) => n + (FILES[f]?.[1] ?? 0), 0);
const tell = (n) => { got += n; for (const fn of listeners) fn(got); }, asked = new Map();
async function get(name) {
  const [print = '0', size = 0] = FILES[name] ?? [], url = new URL(`../${name}?${print}`, import.meta.url).href; let room; try { room = await caches.open(ROOM); const old = await room.match(url); if (old) { const b = await old.arrayBuffer(); if (!size || b.byteLength === size) { tell(b.byteLength); return b; } } } catch { room = null; /* private windows may not allow it */ }
  const r = await fetch(url); if (!r.ok) throw Error(`${name} is missing`); const parts = [], from = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await from.read(); if (done) break; parts.push(value); n += value.length; tell(value.length); } const all = new Uint8Array(n); let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
  if (room && n === size) (async () => { const path = new URL(url).pathname; for (const k of await room.keys()) if (new URL(k.url).pathname === path) await room.delete(k); await room.put(url, new Response(all)); })().catch(() => {}); return all.buffer;
}
export const keep = (name) => { if (!asked.has(name)) asked.set(name, get(name)); return asked.get(name); };
export const unzip = async (buffer) => new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
