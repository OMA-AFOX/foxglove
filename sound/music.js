// The music. One tune at a time, chosen by where he is, with a second layer of drums that comes in for a fight. The files are made by score.py.
import { LENGTHS } from './music/tunes.js';
const LOUD = 0.34, HEAD = 0.5; let ctx, out, bed, bells, quiet = false, silent = false, want = null, now = null, hot = false; const files = new Map();
const level = (p, v, secs) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, secs / 3); };
/** Browsers only let sound start once something's been pressed */
export function wakeMusic() { if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; } const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = quiet ? 0 : LOUD; out.connect(ctx.destination); bed = ctx.createGain(); bed.connect(out); bells = ctx.createGain(); bells.gain.value = silent ? 0 : LOUD * 1.25; bells.connect(ctx.destination); start(); }
/** Nothing's fetched while the music's off */
export function quietMusic(on, all = on) { quiet = on; silent = all; if (!ctx) return; level(bells.gain, all ? 0 : LOUD * 1.25, 0.2); level(out.gain, on ? 0 : LOUD, 0.4); if (on) { stop(0.4); } else start(); }
/** Only the last few tunes are kept unpacked, as each one takes up a fair bit of memory */
function fetched(name) { if (files.has(name)) { const f = files.get(name); files.delete(name); files.set(name, f); return f; } const one = (n) => fetch(new URL(`./music/${n}.mp3`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)), f = Promise.all([one(name), name === 'champion' ? null : one(`${name}-fight`)]).catch(() => { files.delete(name); return null; }); files.set(name, f); while (files.size > 3) files.delete(files.keys().next().value); return f; }
function stop(secs) { if (!now) return; const old = now; now = null; level(old.gain.gain, 0, secs); for (const s of old.sources) s.stop(ctx.currentTime + secs * 2 + 0.1); }
async function start() {
  if (!ctx || quiet || now?.name === want) return; stop(1.4); const name = want; if (!name) return; const parts = await fetched(name); if (!parts || want !== name || quiet || now?.name === name) return; stop(0.5);
  const at = ctx.currentTime + 0.06, gain = ctx.createGain(), drums = ctx.createGain(), sources = []; gain.gain.setValueAtTime(0.0001, at); gain.gain.setTargetAtTime(1, at, name === 'champion' ? 0.05 : 0.5); gain.connect(bed); drums.gain.value = hot ? 0.55 : 0; drums.connect(gain);
  parts.forEach((b, i) => { if (!b) return; const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = HEAD; s.loopEnd = HEAD + LENGTHS[name]; s.connect(i ? drums : gain); s.start(at, HEAD); sources.push(s); }); now = { name, gain, drums, sources };
}
/** Which tune should be playing, or null for silence. Call it as often as you like */
export function tune(name) { if (name === want) return; want = name; start(); }
const shorts = new Map(), short = (name) => { if (!shorts.has(name)) shorts.set(name, fetch(new URL(`./music/jingle-${name}.mp3`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).catch(() => { shorts.delete(name); return null; })); return shorts.get(name); };
/** Gets jingles ready, so they're on time */
export const ready = (...names) => { if (ctx) names.forEach(short); };
/** A short piece for something won: item, heart, hour or win. The tune ducks out of its way. It counts as a sound, so it plays with the music switched off */
export async function jingle(name) { if (!ctx || silent) return; const b = await short(name); if (!b) return; const s = ctx.createBufferSource(); s.buffer = b; s.connect(bells); s.start(); const g = bed.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0.08, t, 0.08); g.setTargetAtTime(1, t + Math.max(0.5, b.duration - 2.4), 0.6); }
/** Is there a fight on? */
export function fighting(on) { if (on === hot) return; hot = on; if (now) level(now.drums.gain, on ? 0.55 : 0, on ? 0.25 : 2.2); }
/** For checking */
export const playing = () => ({ want, now: now?.name ?? null, hot, quiet, state: ctx?.state, drums: now?.drums.gain.value });

const LANDS = { green: 'buttercups', orchard: 'windfall', autumn: 'windfall', east: 'windfall', coast: 'seaglass', swamp: 'stink', desert: 'dunes', ash: 'kettle', heights: 'highwind', summit: 'highwind' }, HERE = { D7: 'bunting', D6: 'bunting', E6: 'bunting', C7: 'bunting', D5: 'foxglove', E5: 'foxglove', E7: 'foxglove' };
/** The tune for a square of the map. After dark the ordinary countryside belongs to the badgers */
export function forPlace(square, land, night) { const t = HERE[square] ?? LANDS[land] ?? 'foxglove'; return night && ['green', 'orchard', 'autumn', 'east'].includes(land) && t !== 'bunting' ? 'badgers' : t; }
/** Something's after him, close enough to matter */
export const trouble = (g) => g.foes.some((f) => !['dead', 'beaten', 'leave', 'idle', 'back', 'arrive', 'sleep'].includes(f.st) && Math.hypot(f.x - g.s.x, f.z - g.s.z) < 13);
// The music has its own switch, kept for this browser rather than in the save
const SWITCH = 'foxglove-music'; export const wanted = () => { try { return localStorage.getItem(SWITCH) !== 'off'; } catch { return true; } }, setWanted = (on) => { try { localStorage.setItem(SWITCH, on ? 'on' : 'off'); } catch { /* just for now, then */ } };
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
