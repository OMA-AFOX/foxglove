// Puts the people together and gives them small habits: breathing, blinking about, waving while they talk.
import { joint } from './kit.js';
import { STUFF, mirror, solid } from './stuff.js';
const SMALL = { pip: 0.72, fig: 0.68, corvin: 0.88, wick: 1.12, bramwell: 1.08, dray: 1.06, morwenna: 1.08, humphrey: 1.16, bogart: 0.86, shiver: 0.8 };
export function makePerson(all, name) {
  const root = joint(0, 0, 0), body = joint(0, 0, 0, solid(all[`${name}.body`])), head = joint(0.01, 1.08, 0, solid(all[`${name}.head`])); root.add(body); body.add(head); const far = { bramwell: 0.24, dray: 0.24, morwenna: 0.25, saffron: 0.22, chip: 0.23, humphrey: 0.25, clinker: 0.22, bogart: 0.22, shiver: 0.22 }[name] ?? 0.2, left = mirror(all[`${name}.arm`]), arms = [1, -1].map((s) => { const a = joint(0, 0.88, far * s, solid(s > 0 ? all[`${name}.arm`] : left)); body.add(a); return a; }); root.scale.setScalar(1.22 * (SMALL[name] ?? 1));
  const own = [...name].reduce((n, c) => n + c.charCodeAt(0), 0); let mood = 0;
  return { root, head, body, arms, name, /** talking from 0 to 1; look is where the head turns, in radians */ show(t, { talking = 0, look = 0, walking = 0 } = {}, dt = 0.016) { mood += (talking - mood) * (1 - Math.exp(-dt / 0.15)); const q = t + own, breath = Math.sin(q * 1.9), step = Math.sin(t * 11); body.position.y = Math.abs(step) * 0.05 * walking; body.rotation.set(step * 0.06 * walking, 0, breath * 0.012 - 0.05 * walking); head.rotation.set(Math.sin(q * 0.7) * 0.05 + mood * Math.sin(t * 5.3) * 0.05, look + (1 - mood) * Math.sin(q * 0.43) * 0.25, breath * 0.02 + mood * Math.sin(t * 7.1) * 0.06); arms[0].rotation.set(-0.24 - breath * 0.02 - mood * 0.25, 0, 0.12 + mood * (0.75 + 0.45 * Math.sin(t * 6.2)) + step * 0.5 * walking); arms[1].rotation.set(0.24 + breath * 0.02 + mood * 0.15, 0, 0.12 + mood * (0.35 + 0.3 * Math.sin(t * 4.7 + 1)) - step * 0.5 * walking); } };
}
export { STUFF };
