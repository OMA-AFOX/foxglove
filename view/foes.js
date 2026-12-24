// Some of the cast, all facing along +x: Jackdaw, Rook Guard, Rattler, and the Souldier.
import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from '../vendor/three.js';
import { join, joint, loft, mesh, tint, tower } from './kit.js';

const NIGHT = '#3A2C58', INK = '#17111f', PLUM = '#54407F', BEAK = '#F2B134', STEEL = '#C3CEDA', BONE = '#FBF2DC', SHADE = '#DCCDAA';
const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => tint(new SphereGeometry(r, 18, 13), c).scale(sx, sy, sz).translate(x, y, z);
const box = (w, h, d, c, x, y, z) => tint(new BoxGeometry(w, h, d), c).translate(x, y, z);
const rod = (r, h, c, x, y, z) => tint(new CylinderGeometry(r, r, h, 10), c).translate(x, y, z);

export function makeSpoon(size = 1, fork = false) {
  const head = fork ? [box(0.022, 0.035, 0.15, STEEL, 0, 0.46, 0), ...[-0.062, -0.021, 0.021, 0.062].map((z) => tower([[0.46, 0, z, 0.011, 0.012, STEEL], [0.66, 0, z, 0.006, 0.006, STEEL]], 6))] : [ball(0.075, STEEL, 0, 0.52, 0, 0.3, 1.45, 1)];
  const s = mesh(join(tower([[-0.5, 0, 0, 0.016, 0.03, STEEL], [-0.2, 0, 0, 0.013, 0.018, STEEL], [0.46, 0, 0, 0.012, 0.017, STEEL]], 10), ...head)); s.scale.setScalar(size); return s;
}

function crow(size, plume) {
  const root = joint(0, 0, 0), body = joint(0, 0.42, 0), head = joint(0.12, 0.36, 0); root.add(body); body.add(head);
  body.add(mesh(join(loft([[-0.34, 0.0, 0, 0.05, 0.08, NIGHT], [-0.22, 0.02, 0, 0.2, 0.21, NIGHT], [0, 0.04, 0, 0.29, 0.27, NIGHT], [0.18, 0.08, 0, 0.24, 0.23, NIGHT], [0.29, 0.12, 0, 0.09, 0.09, NIGHT]], 20), ball(0.2, plume, 0.13, 0.04, 0, 0.9, 1.1, 0.95), ...[-0.09, 0, 0.09].map((z) => loft([[-0.62, 0.05, z * 2.2, 0.016, 0.055, INK], [-0.42, 0.02, z * 1.5, 0.026, 0.06, NIGHT], [-0.25, 0, z, 0.03, 0.04, NIGHT]], 10)))));
  head.add(mesh(join(ball(0.225, NIGHT, 0, 0.06, 0, 1, 0.96, 0.96), loft([[0.14, 0.05, 0, 0.09, 0.085, BEAK], [0.28, 0.035, 0, 0.066, 0.058, BEAK], [0.44, -0.02, 0, 0.008, 0.008, BEAK]], 14), ...[1, -1].map((s) => ball(0.056, '#ffffff', 0.15, 0.115, 0.118 * s, 0.6, 1, 0.9)), ...[1, -1].map((s) => ball(0.027, INK, 0.182, 0.112, 0.122 * s, 0.6, 1, 0.9)), ...[1, -1].map((s) => box(0.03, 0.03, 0.12, INK, 0.165, 0.178, 0.105 * s).translate(0, 0, 0).rotateX(0)), ...[-0.3, 0, 0.3].map((a, i) => tint(new ConeGeometry(0.036, 0.19 - Math.abs(a) * 0.15, 8), plume).rotateZ(0.7 + a).translate(-0.06 - i * 0.03, 0.29 - i * 0.03, 0)))));
  const wings = [1, -1].map((s) => { const j = joint(0.02, 0.16, 0.24 * s, mesh(join(...[0, 1, 2].map((i) => loft([[-0.42 + i * 0.07, -0.16 - i * 0.09, 0.02 * s, 0.02, 0.012, INK], [-0.2, -0.08 - i * 0.06, 0.035 * s, 0.07, 0.026, i ? PLUM : NIGHT], [0.06, 0.02 - i * 0.02, 0, 0.085, 0.035, NIGHT]], 10))))); body.add(j); return j; });
  const legs = [1, -1].map((s) => { const j = joint(0.02, -0.22, 0.1 * s, mesh(join(rod(0.022, 0.2, BEAK, 0, -0.08, 0), ...[-0.5, 0, 0.5].map((a) => loft([[0, -0.18, 0, 0.018, 0.018, BEAK], [0.12, -0.185, 0, 0.012, 0.014, BEAK]], 6).rotateY(a))))); body.add(j); return j; });
  root.scale.setScalar(size); return { root, body, head, wings, legs };
}
export function makeJackdaw() { const c = crow(1.05, '#8A8FB0'); const s = makeSpoon(0.62); s.position.set(0.3, -0.02, 0.24); s.rotation.set(0.5, 0, -0.9); c.body.add(s); c.wings[0].rotation.set(-0.5, 0.5, 0.5); return c; }
export function makeGuard() {
  const c = crow(1.55, '#C8434F'); c.wings.forEach((w, i) => w.rotation.set(i ? 0.5 : -0.4, i ? -0.8 : 0.7, 0.35));
  c.head.add(mesh(join(tint(new SphereGeometry(0.25, 24, 10, 0, Math.PI * 2, 0, 1.45), STEEL).translate(-0.01, 0.09, 0), tint(new TorusGeometry(0.248, 0.018, 8, 28), '#93A2B2').rotateX(Math.PI / 2).translate(-0.01, 0.12, 0), loft([[-0.52, 0.17, 0, 0.018, 0.024, '#3b3340'], [-0.24, 0.13, 0, 0.022, 0.03, '#3b3340']], 8))));
  const lid = joint(0.4, 0.02, -0.14, mesh(join(...[[0.36, 0.03, 0, '#A9B7C4'], [0.29, 0.035, 0.025, STEEL], [0.17, 0.035, 0.05, '#DCE4EB']].map(([r, h, x, col]) => tint(new CylinderGeometry(r, r + 0.01, h, 36), col).rotateZ(-Math.PI / 2).translate(x, 0, 0)), tint(new TorusGeometry(0.075, 0.018, 8, 16, Math.PI), '#6D7B89').rotateY(Math.PI / 2).rotateX(Math.PI / 2).rotateZ(-1.57).translate(0.07, 0, 0)))); c.body.add(lid);
  const fork = makeSpoon(1.05, true); fork.position.set(0.24, 0.08, 0.36); fork.rotation.set(0, 0, -0.22); c.body.add(fork); return { ...c, lid };
}

/** A skeleton badger who was asleep a minute ago */
export function makeRattler() {
  const root = joint(0, 0, 0), body = joint(0, 0.5, 0), head = joint(0.06, 0.56, 0); root.add(body); body.add(head);
  body.add(mesh(join(tower([[-0.12, 0, 0, 0.045, 0.045, SHADE], [0.2, -0.05, 0, 0.04, 0.04, SHADE], [0.42, 0, 0, 0.045, 0.045, SHADE]], 10), ...[0.06, 0.16, 0.26, 0.35].map((y, i) => tint(new TorusGeometry([0.13, 0.165, 0.175, 0.15][i], 0.026, 8, 24), BONE).rotateX(Math.PI / 2).scale(1, 1, 1.18).translate(0, y, 0)), ball(0.13, BONE, 0, -0.1, 0, 0.9, 0.6, 1.2))));
  const cap = tower([[0, 0, 0, 0.225, 0.225, '#5E86D8'], [0.12, -0.03, 0, 0.17, 0.17, '#5E86D8'], [0.27, -0.13, 0.03, 0.09, 0.09, '#5E86D8'], [0.33, -0.27, 0.05, 0.05, 0.05, '#5E86D8'], [0.334, -0.29, 0.05, 0.045, 0.045, '#5E86D8']], 18);
  head.add(mesh(join(loft([[-0.22, 0.03, 0, 0.08, 0.1, BONE], [-0.05, 0.05, 0, 0.215, 0.235, BONE], [0.12, 0.01, 0, 0.165, 0.175, BONE], [0.3, -0.05, 0, 0.09, 0.09, BONE], [0.36, -0.055, 0, 0.05, 0.05, BONE]], 20), ball(0.04, INK, 0.37, -0.03, 0), ...[1, -1].flatMap((s) => [ball(0.066, INK, 0.115, 0.05, 0.12 * s, 0.7, 1, 0.8), ball(0.02, '#FFE27A', 0.155, 0.05, 0.13 * s), loft([[-0.16, 0.13, 0.12 * s, 0.03, 0.035, '#5B4F5E'], [0.02, 0.16, 0.12 * s, 0.05, 0.05, '#5B4F5E'], [0.24, 0.045, 0.062 * s, 0.018, 0.02, '#5B4F5E']], 8), ball(0.06, BONE, -0.09, 0.2, 0.19 * s)]), ...[-0.045, -0.015, 0.015, 0.045].map((z) => box(0.02, 0.05, 0.022, BONE, 0.31, -0.135, z)), cap.translate(-0.07, 0.17, 0), tint(new TorusGeometry(0.222, 0.042, 10, 28), '#FFFFFF').rotateX(Math.PI / 2).rotateZ(0.06).translate(-0.07, 0.18, 0), ball(0.062, '#FFFFFF', -0.38, 0.5, 0.05))));
  const limb = (x, y, z, l) => joint(x, y, z, mesh(join(rod(0.026, l, BONE, 0, -l / 2, 0), ball(0.042, BONE, 0, 0, 0), ball(0.04, BONE, 0, -l, 0))));
  const arms = [1, -1].map((s) => { const a = limb(0, 0.36, 0.23 * s, 0.24), b = limb(0, -0.24, 0, 0.2); b.add(mesh(ball(0.056, BONE, 0.02, -0.24, 0))); a.add(b); body.add(a); a.rotation.set(-0.35 * s, 0, s > 0 ? 0.9 : 0.2); b.rotation.z = 0.7; return [a, b]; });
  const legs = [1, -1].map((s) => { const a = limb(0, -0.13, 0.11 * s, 0.34); a.add(mesh(ball(0.07, '#E88BA6', 0.05, -0.345, 0, 1.5, 0.62, 1))); body.add(a); return a; });
  root.scale.setScalar(1.28); return { root, body, head, arms, legs };
}

/**
 * The Souldier: a soldier caught between life and death. Tall, broad in the shoulder, coming apart into mist below the knee.
 * Horned collar, a domed helm set low, ribs of pale light, and a long black sword held point down.
 */
export function makeSouldier() {
  const BLACK = '#1B1526', IRON = '#2B2438', EDGE = '#5A4C75', PALE = '#CFE3EA', ROSE = '#F05CC8';
  const root = joint(0, 0, 0), body = joint(0, 1.75, 0), head = joint(0.13, 1.09, 0); root.add(body); body.add(head);
  body.add(mesh(join(
    tower([[-0.05, 0, 0, 0.2, 0.27, IRON], [0.2, 0, 0, 0.2, 0.28, IRON], [0.55, 0.03, 0, 0.29, 0.43, IRON], [0.88, 0.02, 0, 0.32, 0.56, BLACK], [1.08, 0, 0, 0.24, 0.42, BLACK], [1.16, 0, 0, 0.14, 0.2, BLACK]], 30),
    ...[1, -1].flatMap((s) => [
      loft([[-0.27, 0, 0, 0.05, 0.05, BLACK], [-0.12, 0.07, 0, 0.19, 0.17, BLACK], [0.1, 0.09, 0, 0.22, 0.2, IRON], [0.3, 0.02, 0, 0.17, 0.15, EDGE], [0.36, 0, 0, 0.12, 0.1, BLACK]], 18).rotateY(-Math.PI / 2 * s).translate(0, 0.93, 0.55 * s),
      tower([[0, 0, 0, 0.1, 0.1, BLACK], [0.2, -0.02, 0.07 * s, 0.055, 0.06, BLACK], [0.45, -0.02, 0.1 * s, 0.022, 0.024, EDGE], [0.68, 0, 0.05 * s, 0.003, 0.003, EDGE]], 12).translate(0, 1.0, 0.76 * s),
      tower([[0, 0, 0, 0.055, 0.055, BLACK], [0.25, -0.02, 0.045 * s, 0.038, 0.038, BLACK], [0.62, 0, 0.05 * s, 0.022, 0.022, EDGE], [0.94, 0.02, 0.035 * s, 0.003, 0.003, EDGE]], 12).translate(-0.02, 1.08, 0.36 * s),
      loft([[-0.16, 0, 0, 0.01, 0.01, EDGE], [0, 0.02, 0, 0.035, 0.05, EDGE], [0.2, 0.09, 0, 0.004, 0.004, EDGE]], 10).rotateY(-Math.PI / 2 * s).translate(0.05, 0.78, 0.87 * s),
    ]),
    // Ribs and marks of pale light, hanging in curves across his chest
    ...[[0.8, 0.36, 0.3], [0.66, 0.33, 0.29], [0.53, 0.285, 0.275], [0.41, 0.235, 0.245], [0.3, 0.185, 0.218]].map(([y, w, x], i) => tint(new TorusGeometry(w, 0.018 - i * 0.0014, 8, 26, Math.PI * 0.84), PALE).rotateZ(Math.PI + Math.PI * 0.08).scale(1, 0.34, 1).rotateY(Math.PI / 2).translate(x + 0.005, y + 0.09, 0)),
    tint(new BoxGeometry(0.03, 0.12, 0.12), PALE).rotateX(Math.PI / 4).translate(0.31, 0.9, 0), tint(new BoxGeometry(0.034, 0.065, 0.065), ROSE).rotateX(Math.PI / 4).translate(0.318, 0.9, 0),
    tint(new TorusGeometry(0.24, 0.04, 8, 30), EDGE).rotateX(Math.PI / 2).scale(0.92, 1, 1.18).translate(0, 0.08, 0),
  )));
  head.add(mesh(join(
    tower([[-0.12, 0.02, 0, 0.17, 0.16, BLACK], [0.02, 0.02, 0, 0.215, 0.205, IRON], [0.16, 0, 0, 0.2, 0.195, IRON], [0.28, -0.01, 0, 0.115, 0.115, IRON], [0.35, -0.01, 0, 0.032, 0.032, EDGE], [0.41, -0.01, 0, 0.028, 0.028, EDGE], [0.42, -0.01, 0, 0.025, 0.025, EDGE]], 26), ball(0.05, EDGE, -0.01, 0.45, 0, 1, 0.8, 1), tint(new TorusGeometry(0.212, 0.026, 8, 30), EDGE).rotateX(Math.PI / 2).rotateZ(-0.12).translate(0.012, 0.045, 0), ball(0.155, '#0B0812', 0.105, -0.045, 0, 0.85, 0.72, 0.98),
  )));
  const eyes = [1, -1].map((s) => joint(0.225, -0.04, 0.068 * s, mesh(ball(0.026, '#ffffff', 0, 0, 0, 0.6, 0.72, 1.25), undefined, false)));
  head.add(...eyes);
  // Both hands rest on the sword
  const arms = [1, -1].map((s) => { const a = joint(0.04, 0.86, 0.6 * s, mesh(tower([[-0.56, 0, 0, 0.09, 0.09, IRON], [-0.3, 0, 0, 0.115, 0.11, BLACK], [0, 0, 0, 0.13, 0.13, BLACK]], 16))), b = joint(0, -0.53, 0, mesh(join(tower([[-0.46, 0, 0, 0.07, 0.07, EDGE], [-0.24, 0, 0, 0.1, 0.095, IRON], [0.03, 0, 0, 0.125, 0.12, EDGE], [0.05, 0, 0, 0.1, 0.1, IRON]], 16), ball(0.1, PALE, 0, -0.52, 0, 1, 0.95, 0.9)))); a.add(b); body.add(a); a.rotation.set(0.32 * s, 0, 0.52); b.rotation.set(0.62 * s, 0, 0.42); return [a, b]; });
  const sword = joint(0.72, -0.08, 0, mesh(join(tower([[-1.62, 0, 0, 0.003, 0.003, EDGE], [-1.2, 0, 0, 0.022, 0.06, BLACK], [-0.35, 0, 0, 0.03, 0.095, BLACK], [-0.12, 0, 0, 0.034, 0.105, BLACK]], 14), box(0.014, 1.15, 0.026, EDGE, 0.03, -0.72, 0), loft([[-0.3, 0.05, 0, 0.012, 0.012, EDGE], [-0.12, -0.02, 0, 0.04, 0.045, EDGE], [0.12, -0.02, 0, 0.04, 0.045, EDGE], [0.3, 0.05, 0, 0.012, 0.012, EDGE]], 12).rotateY(Math.PI / 2).translate(0, -0.08, 0), rod(0.034, 0.36, BLACK, 0, 0.1, 0), ball(0.062, EDGE, 0, 0.31, 0)))); body.add(sword);
  // A torn coat, in strips that can blow about. It ends in points, because the rest of him isn't quite here
  const coat = Array.from({ length: 13 }, (_, i) => { const a = 0.55 + (i / 12) * (Math.PI * 2 - 1.1), long = 1.0 + 0.42 * Math.abs(Math.sin(i * 2.4)) + (Math.cos(a) < 0 ? 0.25 : 0), j = joint(Math.cos(a) * 0.19, 0.06, Math.sin(a) * 0.255, mesh(tower([[-long, 0, 0, 0.005, 0.008, EDGE], [-long * 0.72, 0, 0, 0.016, 0.085, i % 2 ? BLACK : IRON], [-long * 0.35, 0, 0, 0.022, 0.125, i % 2 ? BLACK : IRON], [0, 0, 0, 0.026, 0.085, BLACK]], 10))); j.rotation.order = 'YXZ'; j.userData = { a, phase: i * 1.7 }; body.add(j); return j; });
  const legs = [1, -1].map((s) => { const j = joint(0.03, -0.02, 0.14 * s, mesh(tower([[-1.05, -0.1, 0, 0.004, 0.004, EDGE], [-0.82, -0.05, 0, 0.055, 0.055, EDGE], [-0.5, 0, 0, 0.105, 0.1, IRON], [0, 0, 0, 0.13, 0.12, BLACK]], 14))); body.add(j); return j; });
  return { root, body, head, eyes, arms, sword, coat, legs };
}
export function haunt(s, t) {
  s.body.position.y = 2.28 + Math.sin(t * 0.9) * 0.07; s.body.rotation.z = -0.02 + Math.sin(t * 0.7) * 0.015; s.head.rotation.set(0, Math.sin(t * 0.4) * 0.1, -0.1 + Math.sin(t * 0.6) * 0.03);
  s.coat.forEach((j) => { const { a, phase } = j.userData; j.rotation.set(0, -a, 0.2 + 0.1 * Math.sin(t * 1.5 + phase) + (Math.cos(a) < 0 ? 0.1 : 0) + 0.24 * Math.max(0, -Math.sin(a))); });
}
