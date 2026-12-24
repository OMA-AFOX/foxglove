// What each country does to the light, and what drifts about in its air: snow, petals, leaves, fireflies, embers and blown sand.
import { Color, InstancedMesh, MeshBasicMaterial, Object3D, SphereGeometry } from '../vendor/three.js';
import { AREAS, area } from '../world/plan.js';

const NAMES = Object.keys(AREAS), LIGHT = { // wash over the picture, how strong the sun is, and what the sun's colour leans towards
  snow: [[0.97, 1.0, 1.07], 0.96, '#EAF3FF'], coral: [[0.98, 1.04, 1.05], 1.08, '#FFFDF0'], swamp: [[0.80, 0.95, 1.02], 0.62, '#A9D8E8'], autumn: [[1.06, 0.99, 0.9], 1, '#FFDCA0'], blossom: [[1.05, 1.0, 1.02], 1.02, '#FFF0EC'], desert: [[1.05, 1.0, 0.92], 1.1, '#FFE6B0'], ash: [[1.1, 0.86, 0.8], 0.8, '#FF9A6A'],
}, AIR = { // how many, colours, size, stretch, [drift x, fall, drift z], sway, glow
  snow: [240, ['#FFFFFF', '#E6F0FF'], 0.036, [1, 1, 1], [-0.5, -1.1, 0.3], 0.5, 1.1], blossom: [110, ['#FFC4DA', '#FFE4EE', '#FF9FC2'], 0.06, [1, 0.25, 0.7], [-0.7, -0.62, 0.25], 0.8, 1], autumn: [100, ['#F0702A', '#FFB52E', '#C8401E'], 0.075, [1, 0.22, 0.65], [-0.6, -0.8, 0.25], 0.9, 0.9], swamp: [90, ['#C8FF6A', '#7FFFD8'], 0.042, [1, 1, 1], [0.1, 0.05, 0.08], 0.9, 3.2], ash: [170, ['#FF8A2E', '#FF5A14', '#FFC24A', '#6A5A5A'], 0.036, [1, 1, 1], [-0.35, 1.0, 0.1], 0.55, 2.8], desert: [80, ['#FFD9A0', '#F2BE7A'], 0.02, [9, 0.5, 0.5], [6.5, -0.15, 1.6], 0.35, 1], coral: [0, ['#ffffff'], 0.01, [1, 1, 1], [0, 0, 0], 0, 1],
};
export function makeMood(valley, { small = false } = {}) {
  const N = small ? 130 : 240, m = new InstancedMesh(new SphereGeometry(1, 6, 4), new MeshBasicMaterial(), N), o = new Object3D(), c = new Color(), tone = new Color(), BOX = [30, 11, 26], bits = Array.from({ length: N }, () => ({ p: [Math.random(), Math.random(), Math.random()], s: Math.random() * 6.28, k: 0, name: null })); m.frustumCulled = false; m.renderOrder = 3; for (let i = 0; i < N; i++) m.setColorAt(i, c.set('#fff')); valley.scene.add(m); const now = Object.fromEntries(NAMES.map((n) => [n, 0])); let fresh = true;
  return {
    now, /** which country has most of him, or nothing */ get most() { let b = null, v = 0.5; for (const n of NAMES) if (now[n] > v) { v = now[n]; b = n; } return b; },
    /** After being somewhere else entirely */ jump() { fresh = true; for (const b of bits) b.k = 0; },
    /** Call after the sky has set the time of day */
    light(dusk) { const w = valley.now.film.wash; for (const n of NAMES) { const a = now[n]; if (a < 0.004) continue; const [wash, sun, lean] = LIGHT[n]; w.x *= 1 + (wash[0] - 1) * a; w.y *= 1 + (wash[1] - 1) * a; w.z *= 1 + (wash[2] - 1) * a; valley.sun.intensity *= 1 + (sun - 1) * a; valley.sun.color.lerp(tone.set(lean), a * 0.45 * (1 - dusk)); } },
    show(t, dt, s, view) {
      const at = fresh, calm = fresh ? 1 : 1 - Math.exp(-dt / 0.6); fresh = false; for (const n of NAMES) now[n] += (area(n, s.x, s.z, 0.35) - now[n]) * calm; const X = view.x, Z = view.z - 2, Y = view.y - 0.5; let quota = 0; const share = NAMES.map((n) => [n, (quota += Math.round(AIR[n][0] * now[n] * (small ? 0.55 : 1)))]);
      for (let i = 0; i < N; i++) { const b = bits[i], want = share.find(([, q]) => i < q)?.[0] ?? null; b.k += ((want && want === b.name ? 1 : 0) - b.k) * Math.min(1, dt * 2.2); if (want !== b.name && b.k < 0.04) { b.name = want; b.fresh = true; if (at) b.k = 1; } if (!b.name) { o.scale.setScalar(0.00001); o.position.set(X, -50, Z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); continue; }
        const [, colours, size, long, go, sway, glow] = AIR[b.name], q = b.s; if (b.fresh) { b.fresh = false; m.setColorAt(i, c.set(colours[i % colours.length]).multiplyScalar(glow)); m.instanceColor.needsUpdate = true; } b.p[0] += (go[0] * dt * (0.7 + (q % 1) * 0.6)) / BOX[0]; b.p[1] += (go[1] * dt * (0.7 + (q % 1) * 0.6)) / BOX[1]; b.p[2] += (go[2] * dt) / BOX[2];
        const wrap = (v, at, size1) => { const u = v - at / size1; return (u - Math.floor(u) - 0.5) * size1 + at; }, x = wrap(b.p[0], X, BOX[0]) + Math.sin(t * 0.9 + q * 3) * sway, z = wrap(b.p[2], Z, BOX[2]) + Math.cos(t * 0.7 + q * 5) * sway, h = b.p[1] - Math.floor(b.p[1]), y = Y + h * BOX[1] * (b.name === 'swamp' ? 0.28 : 1) + Math.sin(t * 1.3 + q * 7) * sway * 0.3, edge = Math.min(1, h * 8, (1 - h) * 8), blink = b.name === 'swamp' ? 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.7 + q * 9)) : 1, e = size * b.k * edge * blink * (0.7 + (q * 1.7 % 1) * 0.7);
        o.position.set(x, y, z); o.rotation.set(b.name === 'autumn' || b.name === 'blossom' ? t * 1.6 + q : 0, b.name === 'desert' ? -0.24 : q + t * 0.7, b.name === 'autumn' || b.name === 'blossom' ? Math.sin(t * 2 + q) * 0.9 : 0); o.scale.set(e * long[0] + 1e-5, e * long[1] + 1e-5, e * long[2] + 1e-5); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
      m.instanceMatrix.needsUpdate = true;
    },
  };
}
