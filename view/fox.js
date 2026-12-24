// The fox. She faces along +x and stands with her paws at y = 0.
import { ConeGeometry, SphereGeometry, TorusGeometry } from '../vendor/three.js';
import { join, joint, loft, mesh, tint, tower } from './kit.js';

const FUR = '#F0742B', CREAM = '#FFF1DC', SOCK = '#4A2A33', INK = '#1d1218', TEAL = '#1AB3A3', DEEP = '#128C82';
const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => tint(new SphereGeometry(r, 16, 12), c).scale(sx, sy, sz).translate(x, y, z);

export function makeFox() {
  const root = joint(0, 0, 0), body = joint(0, 0.62, 0), head = joint(0.5, 0.52, 0);
  body.add(mesh(join(
    loft([[-0.62, 0.02, 0, 0.05, 0.05, FUR], [-0.5, 0, 0, 0.22, 0.2, FUR], [-0.2, -0.01, 0, 0.27, 0.24, FUR], [0.12, 0.02, 0, 0.26, 0.22, FUR], [0.36, 0.1, 0, 0.26, 0.21, FUR], [0.5, 0.3, 0, 0.17, 0.16, FUR], [0.55, 0.42, 0, 0.1, 0.1, FUR]]),
    ball(0.21, CREAM, 0.4, 0.06, 0, 0.85, 1.12, 0.86),
  )), head);
  const scarf = joint(0.47, 0.3, 0, mesh(join(tint(new TorusGeometry(0.17, 0.075, 12, 28), TEAL).rotateX(Math.PI / 2).rotateZ(-0.5)))), end = joint(-0.12, 0.05, 0.1);
  end.add(mesh(loft([[0.04, 0, 0, 0.05, 0.06, TEAL], [-0.2, -0.02, 0.02, 0.03, 0.1, TEAL], [-0.46, -0.03, 0.05, 0.022, 0.13, DEEP]], 14))); scarf.add(end); body.add(scarf);

  // A big head, so her face reads from far away
  head.add(mesh(join(
    loft([[-0.27, 0.02, 0, 0.06, 0.08, FUR], [-0.18, 0.05, 0, 0.23, 0.26, FUR], [0.02, 0.06, 0, 0.29, 0.33, FUR], [0.2, 0, 0, 0.2, 0.24, FUR], [0.34, -0.06, 0, 0.1, 0.11, FUR], [0.5, -0.08, 0, 0.055, 0.055, FUR]], 22),
    loft([[-0.04, -0.09, 0, 0.09, 0.27, CREAM], [0.1, -0.09, 0, 0.13, 0.285, CREAM], [0.23, -0.1, 0, 0.115, 0.2, CREAM], [0.37, -0.1, 0, 0.072, 0.1, CREAM], [0.49, -0.105, 0, 0.045, 0.05, CREAM]], 22),
    ball(0.052, INK, 0.535, -0.06, 0),
  )));
  const eyes = [1, -1].map((s) => { const e = joint(0.225, 0.075, 0.145 * s, mesh(join(ball(0.052, INK, 0, 0, 0, 0.6, 1.15, 0.9), ball(0.017, '#ffffff', 0.027, 0.025, 0.012)), undefined, false)); e.rotation.y = -0.42 * s; return e; });
  const ears = [1, -1].map((s) => {
    const j = joint(-0.03, 0.27, 0.18 * s, mesh(join(
      tint(new ConeGeometry(0.135, 0.36, 18), FUR).scale(0.55, 1, 1).translate(0, 0.12, 0), tint(new ConeGeometry(0.058, 0.155, 18), SOCK).scale(0.62, 1, 1.04).translate(0, 0.226, 0), tint(new ConeGeometry(0.085, 0.24, 14), CREAM).scale(0.4, 1, 1).translate(0.05, 0.09, 0),
    ))); j.rotation.x = 0.26 * s; return j;
  });
  head.add(...eyes, ...ears);

  // The tail is four joints, big and soft: it's the star
  const tail = []; let at = body, x = -0.52, y = 0.06;
  const parts = [[[0.05, 0.06, FUR], [-0.12, 0.13, FUR], [-0.28, 0.19, FUR]], [[0.02, 0.185, FUR], [-0.14, 0.235, FUR], [-0.28, 0.25, FUR]], [[0.02, 0.25, FUR], [-0.12, 0.245, FUR], [-0.26, 0.21, FUR]], [[0.02, 0.215, CREAM], [-0.12, 0.16, CREAM], [-0.26, 0.075, CREAM], [-0.34, 0.008, CREAM]]];
  for (const rings of parts) { const j = joint(x, y, 0, mesh(loft(rings.map(([a, r, c]) => [a, 0, 0, r, r, c]), 20))); at.add(j); tail.push(j); at = j; x = -0.25; y = 0; }

  const legs = [[0.36, 0.13], [0.36, -0.13], [-0.4, 0.14, 1], [-0.4, -0.14, 1]].map(([lx, lz, back]) => {
    const hip = joint(lx, -0.06, lz, mesh(join(tower([[0.12, 0, 0, back ? 0.17 : 0.115, 0.105, FUR], [-0.1, 0, 0, back ? 0.14 : 0.1, 0.095, FUR], [-0.26, 0, 0, 0.083, 0.08, SOCK], [-0.48, 0.01, 0, 0.074, 0.074, SOCK]], 14), ball(0.092, SOCK, 0.045, -0.5, 0, 1.25, 0.75, 1)))); body.add(hip); return hip;
  });
  root.add(body);
  return { root, body, head, eyes, ears, tail, legs, scarf: end };
}

/** Standing in a breeze, looking about. t is in seconds */
export function idle(fox, t) {
  const breath = Math.sin(t * 2.1); fox.body.position.y = 0.62 + breath * 0.008; fox.body.scale.set(1, 1 + breath * 0.008, 1);
  fox.head.rotation.set(Math.sin(t * 0.5) * 0.06, Math.sin(t * 0.37) * 0.35 + Math.sin(t * 0.9) * 0.06, 0.03 + Math.sin(t * 0.8) * 0.03);
  fox.tail.forEach((j, i) => { j.rotation.z = [-0.75, 0.05, 0.42, 0.5][i] * -1 * 0.9 + Math.sin(t * 1.5 - i * 0.7) * 0.05; j.rotation.y = Math.sin(t * 1.7 - i * 0.75) * (0.12 + i * 0.05); });
  const blink = t % 3.7 < 0.13 || (t % 11 > 7 && t % 11 < 7.13); fox.eyes.forEach((e) => { e.scale.y = blink ? 0.1 : 1; });
  fox.ears.forEach((e, i) => { e.rotation.z = t % 5.3 < 0.25 && i ? Math.sin(t * 40) * 0.12 : 0; });
  fox.scarf.rotation.set(Math.sin(t * 3.1) * 0.2, 0.35 + Math.sin(t * 2.3) * 0.2, Math.sin(t * 4.3) * 0.12 - 0.05);
}
