// Small sounds made on the spot: feet on grass, stone and wood, rolling, landing, sheep and suns.
let ctx, out, hiss, muted = false;
export function wake() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; } const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.gain.value = muted ? 0 : 0.5; out.connect(ctx.destination);
  hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function mute(on) { muted = on; if (out) out.gain.value = on ? 0 : 0.5; }
function rush(when, long, loud, from, to, q = 0.8, kind = 'bandpass') { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(from, when); f.frequency.exponentialRampToValueAtTime(to, when + long); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(loud, when + Math.min(0.012, long / 4)); g.gain.exponentialRampToValueAtTime(0.0005, when + long); s.connect(f).connect(g).connect(out); s.start(when, Math.random() * 0.6, long + 0.02); }
function tone(when, long, loud, from, to = from, type = 'sine') { const s = ctx.createOscillator(), g = ctx.createGain(); s.type = type; s.frequency.setValueAtTime(from, when); s.frequency.exponentialRampToValueAtTime(to, when + long); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(loud, when + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, when + long); s.connect(g).connect(out); s.start(when); s.stop(when + long + 0.02); }
const TUNE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 28];
export function play([what, , , , much], where) {
  if (!ctx || muted || ctx.state !== 'running') return; const t = ctx.currentTime + 0.002, r = 0.88 + Math.random() * 0.24;
  if (what === 'step') { if (where === 'wood') { tone(t, 0.07, 0.22, 210 * r, 120); rush(t, 0.04, 0.09, 1500 * r, 700); } else if (where === 'stone') { rush(t, 0.05, 0.16, 2300 * r, 1100, 1.2); tone(t, 0.05, 0.1, 160 * r, 90); } else { rush(t, 0.085, 0.13, 1250 * r, 520); tone(t, 0.05, 0.08, 105 * r, 70); } }
  else if (what === 'roll') { rush(t, 0.26, 0.3, 480, 1700 * r, 0.7); tone(t, 0.12, 0.12, 130, 75); } else if (what === 'boing') { tone(t, 0.3, 0.16, 190 * r, 560 * r, 'triangle'); tone(t + 0.05, 0.2, 0.05, 420 * r, 900 * r); } else if (what === 'rolled') rush(t, 0.08, 0.14, 800 * r, 380); else if (what === 'turn') rush(t, 0.13, 0.17, 1500, 600);
  else if (what === 'land') { tone(t, 0.14, 0.35, 120, 52); rush(t, 0.12, 0.2, 900, 260); } else if (what === 'baa') { for (let i = 0; i < 5; i++) tone(t + i * 0.055, 0.06, 0.07, (390 + much * 35) * (i % 2 ? 0.93 : 1), (375 + much * 35) * (i % 2 ? 0.93 : 1), 'sawtooth'); }
  else if (what === 'sun') { const f = 392 * 2 ** (TUNE[much] / 12); tone(t, 0.42, 0.16, f); tone(t, 0.25, 0.05, f * 2.01); } else if (what === 'done') [0, 4, 7, 12].forEach((n, i) => { const f = 784 * 2 ** (n / 12); tone(t + 0.09 * i + 0.1, 0.5, 0.13, f); });
}
