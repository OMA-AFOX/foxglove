// The time of day: where the sun is, what colour everything goes, and how dark it gets. Never darker than moonlight.
import { Color, Vector3 } from '../vendor/three.js';
import { DUSK } from './stuff.js';

// hour, sun colour, power, from (east is +x), light from all round, wash over the picture, dusk
const DAY = [
  [0, '#A9C4FF', 1.5, [0.35, 1, 0.45], 0.5, [0.62, 0.78, 1.2], 1], [4.6, '#A9C4FF', 1.4, [0.6, 0.9, 0.4], 0.5, [0.64, 0.79, 1.18], 1], [5.6, '#FFB48A', 1.5, [0.95, 0.42, 0.35], 0.55, [0.95, 0.86, 1.02], 0.6], [6.8, '#FFD9A0', 2.4, [0.9, 0.62, 0.42], 0.64, [1.06, 1.0, 0.94], 0.1], [9.5, '#FFEBC4', 2.7, [0.55, 0.95, 0.48], 0.7, [1.0, 1.0, 1.0], 0], [12.5, '#FFFBEF', 2.75, [-0.1, 1.15, 0.5], 0.72, [1, 1, 1], 0],
  [15, '#FFF1D2', 2.75, [-0.62, 1.0, 0.5], 0.7, [1, 1, 1], 0], [17, '#FFCF86', 2.75, [-0.85, 0.72, 0.45], 0.66, [1.06, 1.0, 0.92], 0.05], [18.4, '#FFA061', 2.4, [-0.95, 0.44, 0.38], 0.58, [1.12, 0.94, 0.88], 0.4], [19.2, '#F28A8A', 1.5, [-0.95, 0.38, 0.35], 0.52, [0.98, 0.82, 1.02], 0.75], [20.2, '#A9C4FF', 1.4, [-0.5, 0.9, 0.45], 0.5, [0.64, 0.78, 1.18], 1], [24, '#A9C4FF', 1.5, [0.35, 1, 0.45], 0.5, [0.62, 0.78, 1.2], 1],
].map(([h, c, ...rest]) => [h, new Color(c), ...rest]);
export function makeSky(valley) {
  const wash = new Vector3(1, 1, 1), colour = new Color(), water = valley.ground.water.material.uniforms, low = new Color('#BFE6FA'), late = new Color('#F7B58E'), night = new Color('#6E8FD0'); valley.now.film.wash = wash; const mix = (a, b, t) => a + (b - a) * t;
  return { dusk: 0, /** hour runs from 0 to 24 */ show(hour) {
    let i = 0; while (i < DAY.length - 2 && hour >= DAY[i + 1][0]) i++; const [h0, c0, p0, f0, e0, w0, d0] = DAY[i], [h1, c1, p1, f1, e1, w1, d1] = DAY[i + 1], k = Math.min(1, Math.max(0, (hour - h0) / (h1 - h0))), t = k * k * (3 - 2 * k);
    valley.sun.color.copy(colour.copy(c0).lerp(c1, t)); valley.sun.intensity = mix(p0, p1, t); valley.aim(f0.map((v, j) => mix(v, f1[j], t))); valley.scene.environmentIntensity = mix(e0, e1, t); wash.set(...w0.map((v, j) => mix(v, w1[j], t))); this.dusk = DUSK.value = mix(d0, d1, t);
    const warm = Math.max(0, 1 - Math.abs(hour - 18.7) / 1.4, 1 - Math.abs(hour - 6) / 1.1); water.sky.value.copy(low).lerp(late, warm).lerp(night, Math.max(0, this.dusk - warm)); water.light.value.set(1, 1, 1).multiplyScalar(mix(1, 0.72, this.dusk)); } };
}
