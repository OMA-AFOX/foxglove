// Keeping your place: in this browser, as a file, or as a link that carries the whole game with it, the way Tailwind does.
// Opening a save, or starting again, puts the game you had to one side first, so neither can lose anything.
import * as J from './journey.js';
import { KEYS } from './errands.js';
import { fresh as hive } from './hive.js';
import { fresh as other } from './dungeon.js';
import * as T from '../world/temple.js';
import * as G from '../world/hourglass.js';
import * as K from '../world/kettle.js';
import * as W from '../world/windworks.js';
import * as C from '../world/cloudnest.js';
import * as B from '../world/shore.js';
import { PLACES, POSTS } from '../world/people.js';
export const KEEP = 'foxglove-journey', ASIDE = 'foxglove-aside';
const num = (v, lo, hi, other = lo) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : other), whole = (v, hi) => Math.floor(num(v, 0, hi)), list = (v, ok) => (Array.isArray(v) ? [...new Set(v)].filter(ok) : []), word = (v) => typeof v === 'string' && /^[a-z0-9]{1,16}$/i.test(v), obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const DUNGEONS = ['hive', 'temple', 'hourglass', 'kettle', 'windworks'], RESTS = ['front', 'hub', 'stair'];
/** The dungeons that keep their own notes, under their own names */
export const OWN = { temple: T, hourglass: G, kettle: K, windworks: W, cloudnest: C, shore: B };
/** Makes sure whatever was read is a real save, whoever wrote it. Gives null if there's no game in it */
export function tidy(v) {
  if (!v || typeof v !== 'object' || !v.mine || typeof v.mine !== 'object') return null; const m = v.mine, parts = obj(m.parts), chests = new Set(J.CHESTS.map((c) => c.id)), names = new Set(POSTS.map((p) => p[0])), h = v.hive && obj(v.hive);
  const mine = { petals: whole(m.petals, J.PETALS), buttons: whole(m.buttons, 99999), cider: whole(m.cider, 3), parts: Object.fromEntries(Object.keys(J.PARTS).map((k) => [k, whole(parts[k], 3)])), gear: list(m.gear, (k) => Object.hasOwn(J.GEAR, k)), opened: list(m.opened, (k) => chests.has(k)), broken: list(m.broken, word).slice(0, 80), beaten: list(m.beaten, (k) => Object.hasOwn(J.CHAMPIONS, k)), dungeons: list(m.dungeons, (k) => DUNGEONS.includes(k)), ...(Array.isArray(m.worn) ? { worn: list(m.worn, (k) => J.CHARMS.includes(k)).slice(0, J.POCKETS.most), pockets: Math.max(J.POCKETS.first, whole(m.pockets, J.POCKETS.most)) } : {}), cape: /^#[0-9a-f]{6}$/i.test(m.cape) ? m.cape : '', notes: Object.fromEntries(Object.entries(obj(m.notes)).filter(([k, n]) => word(k) && Number.isInteger(n)).slice(0, 40).map(([k, n]) => [k, whole(n, 9999)])), bridge: m.bridge === true, free: m.free === true, errands: Object.fromEntries(Object.entries(obj(m.errands)).filter(([k]) => Object.hasOwn(KEYS, k)).map(([k, n]) => [k, whole(n, KEYS[k])])), found: Object.fromEntries(Object.entries(obj(m.found)).filter(([k, p]) => Object.hasOwn(J.STOPS, k) && Array.isArray(p)).map(([k, p]) => [k, [num(p[0], 0, 352), num(p[1], 0, 224)]])) };
  const out = { v: 3, mine, fires: list(v.fires, (k) => typeof k === 'string' && /^-?\d+,-?\d+$/.test(k)).slice(0, 200), dips: whole(v.dips, 999), hp: whole(v.hp, 24), immortal: v.immortal === true, part: whole(v.part, 6), hour: num(v.hour, 0, 24, 16.6), seen: list(v.seen, (k) => Object.hasOwn(PLACES, k)), posts: list(v.posts, (k) => names.has(k)), chats: Object.fromEntries(Object.entries(obj(v.chats)).filter(([k, n]) => word(k) && Number.isInteger(n)).slice(0, 300).map(([k, n]) => [k, whole(n, 9999)])), met: v.met === true }; if (word(v.sword)) out.sword = ['wooden', 'thorn', 'ember', 'sunthorn'].includes(v.sword) ? v.sword : undefined;
  if (Array.isArray(v.at) && v.at.length === 3 && v.at.every((n) => Number.isFinite(n))) out.at = [num(v.at[0], 1, 351), num(v.at[1], 1, 223), num(v.at[2], -7, 7)];
  if (h) { const n = (k) => Number.isInteger(k) && k >= 0 && k < 99; out.hive = {}; for (const [k, was] of Object.entries(hive())) out.hive[k] = was instanceof Set ? list(h[k], (q) => (['bells', 'pots'].includes(k) ? n(q) : word(q))) : k === 'keys' ? whole(h.keys, 2) : k === 'rest' ? (RESTS.includes(h.rest) ? h.rest : 'front') : h[k] === true; }
  for (const [id, M] of Object.entries(OWN)) { const d = v[id] && obj(v[id]); if (!d) continue; out[id] = {}; for (const [k, was] of Object.entries(other())) out[id][k] = was instanceof Set ? list(d[k], (q) => (k === 'pots' ? Number.isInteger(q) && q >= 0 && q < 99 : word(q))) : k === 'keys' ? whole(d.keys, 2) : k === 'rest' ? (Object.hasOwn(M.RESTS, d.rest) ? d.rest : M.first) : d[k] === true; }
  return out;
}
/** A line about what's in a save */
export function about(v) { if (!v || (!v.met && !v.mine.opened.length)) return 'You haven’t started yet.'; const m = J.restore(v.mine), n = m.opened.size, d = m.dungeons.size; return `${J.hearts(m)} hearts, ${m.buttons} buttons, ${n} chest${n === 1 ? '' : 's'} opened${d ? `, ${d === 1 ? 'one dungeon' : `${d} dungeons`} beaten` : ''}.`; }
/** Is there enough in it to miss? */
export const worth = (v) => !!v && (v.part > 0 || v.mine.opened.length > 0 || v.seen.length > 3);

// ---- In this browser
export const read = (k = KEEP) => { try { return tidy(JSON.parse(localStorage.getItem(k))); } catch { return null; } };
export function write(v, k = KEEP) { try { const t = JSON.stringify(v); localStorage.setItem(k, t); return localStorage.getItem(k) === t; } catch { return false; } }
/** Puts the game in play to one side, if there's anything in it. Gives false if that couldn't be done, so nobody carries on and loses it */
export function aside() { const now = read(); return !worth(now) || write(now, ASIDE); }
/** Plays this game instead. Sound and picture settings stay as they are on this computer */
export function swap(v) { let was = {}; try { was = JSON.parse(localStorage.getItem(KEEP)) ?? {}; } catch { /* nothing kept */ } return aside() && write({ ...v, quiet: was.quiet, crisp: was.crisp }); }
/** Back to the game that was put to one side, and the other way round if you do it again */
export function back() { const v = read(ASIDE), now = read(); if (!v || !swap(v)) return false; if (!worth(now)) try { localStorage.removeItem(ASIDE); } catch { /* never mind */ } return true; }

// ---- As a file
const day = () => new Date().toISOString().slice(0, 10);
export const toFile = (v) => new File([JSON.stringify({ game: 'foxglove', saved: new Date().toISOString(), ...v })], `foxglove-save-${day()}.json`, { type: 'application/json' });
export async function fromFile(f) { try { if (f.size > 1e6) return null; const v = JSON.parse(await f.text()); return v?.game === 'foxglove' ? tidy(v) : null; } catch { return null; } }

// ---- As a link, squeezed small
const through = async (bytes, by) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(by)).arrayBuffer()), sum = (t) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 46655, 7).toString(36);
export async function code(v) { const b = await through(new TextEncoder().encode(JSON.stringify(v)), new CompressionStream('deflate-raw')); const t = btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `1.${t}.${sum(t)}`; }
export async function decode(text) { const m = /^1\.([\w-]{20,40000})\.([0-9a-z]+)$/.exec(String(text).trim()); if (!m || sum(m[1]) !== m[2]) return null; try { const b = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), out = await through(b, new DecompressionStream('deflate-raw')); return out.length > 1e6 ? null : tidy(JSON.parse(new TextDecoder().decode(out))); } catch { return null; } }
export const link = async (v) => `${location.origin}${location.pathname.replace(/(hive|temple|hourglass|kettle|windworks|cloudnest|shore)\/[^/]*$/, 'valley/')}#save=${await code(v)}`;
/** The save in the address, if there is one: undefined for no save, null for a broken one */
export async function fromLink() { const m = /[#&]save=([^&]+)/.exec(location.hash); if (!m) return undefined; history.replaceState(null, '', location.pathname + location.search); return decode(m[1]); }
/** Hands the file over: to the share sheet on a phone, or as a download. Gives what to say about it */
export async function give(v) { const f = toFile(v); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return ''; } catch (e) { if (e.name === 'AbortError') return ''; } } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'Saved to a file, in your downloads.'; }
