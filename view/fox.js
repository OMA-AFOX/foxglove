// The hero: a fox on two legs, with a sword, a scarf-cape and a tail that matters. Faces along +x, boots at y = 0, 1.6 tall plus ears.
import { BoxGeometry, ConeGeometry, CylinderGeometry, DoubleSide, SphereGeometry, TorusGeometry } from '../vendor/three.js';
import { PAINT, join, joint, loft, mesh, tint, tower } from './kit.js';

const FUR = '#F0742B', CREAM = '#FFF1DC', SOCK = '#4A2A33', INK = '#1d1218', TEAL = '#1AB3A3', DEEP = '#0F8279', IVORY = '#FFF3DA', TRIM = '#E3A52E', HIDE = '#8A5230', DARK = '#5D3524', STEEL = '#C9D6E2', CLOTH = '#59405F';
const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => tint(new SphereGeometry(r, 18, 13), c).scale(sx, sy, sz).translate(x, y, z);
const ring = (r, thick, c, y, sx = 1, sz = 1) => tint(new TorusGeometry(r, thick, 10, 30), c).rotateX(Math.PI / 2).scale(sx, 1, sz).translate(0, y, 0);

const CLOTHS = PAINT.clone(); CLOTHS.side = DoubleSide;

export function makeSword(blade = STEEL, glow = '#F4F9FD') {
  return mesh(join(
    tower([[0.1, 0, 0, 0.02, 0.05, blade], [0.3, 0, 0, 0.022, 0.066, blade], [0.62, 0, 0, 0.021, 0.074, blade], [0.84, 0, 0, 0.014, 0.05, blade], [0.98, 0, 0, 0.002, 0.004, blade]], 12), tint(new BoxGeometry(0.05, 0.66, 0.018), glow).translate(0, 0.43, 0),
    tower([[-0.17, 0, 0, 0.02, 0.02, DARK], [0.06, 0, 0, 0.024, 0.024, DARK]], 10), ball(0.042, TRIM, 0, -0.19, 0),
    loft([[-0.17, 0.03, 0, 0.012, 0.012, TRIM], [-0.08, 0.075, 0, 0.026, 0.026, TRIM], [0, 0.085, 0, 0.036, 0.036, TRIM], [0.08, 0.075, 0, 0.026, 0.026, TRIM], [0.17, 0.03, 0, 0.012, 0.012, TRIM]], 10).rotateY(Math.PI / 2), ball(0.03, TEAL, 0, 0.085, 0.0, 1.35, 1, 1),
  ));
}

/** A strip of cloth curved round her front. rows: [height, depth, width], a: how far round it goes, each way */
function PANEL(rows, a) {
  const g = []; for (const [k, colour, out] of [[1, TRIM, 0.012], [0.8, TEAL, 0.018]]) for (let i = 0; i < rows.length - 1; i++) { const [y1, d1, w1] = rows[i], [y2, d2] = rows[i + 1], c = tint(new CylinderGeometry(d1 + out, d2 + out, y1 - y2, 12, 1, true, Math.PI / 2 - a * k, a * k * 2), colour); g.push(c.scale(1, 1, w1 / d1).translate(0.004, (y1 + y2) / 2, 0)); }
  const m = mesh(join(...g), CLOTHS); return m;
}

export function makeFox() {
  const root = joint(0, 0, 0), hips = joint(0, 0.56, 0), chest = joint(0, 0.06, 0), head = joint(0.03, 0.66, 0); root.add(hips); hips.add(chest); chest.add(head);
  hips.add(mesh(join(
    tower([[-0.21, 0, 0, 0.235, 0.265, TRIM], [-0.185, 0, 0, 0.235, 0.265, IVORY], [-0.08, 0, 0, 0.2, 0.225, IVORY], [0.05, 0, 0, 0.178, 0.2, IVORY]], 26), ring(0.19, 0.034, HIDE, 0.03, 0.98, 1.09), tint(new BoxGeometry(0.03, 0.09, 0.105), TRIM).translate(0.196, 0.03, 0),
    tower([[-0.16, 0.02, 0.21, 0.055, 0.045, HIDE], [-0.02, 0.02, 0.215, 0.06, 0.05, HIDE], [0.0, 0.02, 0.215, 0.045, 0.036, DARK]], 12),
  )));
  chest.add(mesh(join(
    tower([[-0.03, 0, 0, 0.178, 0.2, IVORY], [0.13, 0.012, 0, 0.198, 0.225, IVORY], [0.28, 0.012, 0, 0.19, 0.228, IVORY], [0.39, 0, 0, 0.13, 0.17, IVORY], [0.45, 0, 0, 0.075, 0.085, FUR], [0.52, 0, 0, 0.07, 0.08, FUR]], 26),
    tint(new TorusGeometry(0.236, 0.022, 8, 34), HIDE).scale(1, 1.12, 0.62).rotateY(Math.PI / 2).rotateX(0.72).scale(0.88, 1, 1).translate(0.012, 0.19, 0), ball(0.034, TRIM, 0.212, 0.2, 0.0, 0.5, 1, 1),
    ball(0.12, CREAM, 0.1, 0.4, 0, 0.8, 0.9, 1),
  )), PANEL([[0.36, 0.17, 0.2], [0.27, 0.2, 0.236], [0.13, 0.208, 0.235], [-0.02, 0.188, 0.21]], 0.42));
  hips.add(PANEL([[0.0, 0.186, 0.208], [-0.08, 0.21, 0.235], [-0.19, 0.246, 0.276], [-0.26, 0.262, 0.293]], 0.46));

  // The scarf wraps her neck and falls behind as a short cape, in four joints so it can fly
  chest.add(mesh(join(ring(0.135, 0.062, TEAL, 0.45, 1.1, 1.14), ring(0.15, 0.052, TEAL, 0.4, 1.1, 1.2), ball(0.05, TRIM, 0.175, 0.4, 0.085))));
  const cape = []; let at = chest, cx = -0.1, cy = 0.42;
  [[0.13, 0.19], [0.19, 0.235], [0.235, 0.27], [0.27, 0.29]].forEach(([a, b], i) => { const j = joint(cx, cy, 0, mesh(tower([[-0.17, 0, 0, 0.014, b, i > 2 ? DEEP : TEAL], [-0.08, 0.008, 0, 0.018, (a + b) / 2, TEAL], [0.01, 0, 0, 0.018, a, TEAL]], 22))); at.add(j); cape.push(j); at = j; cx = 0; cy = -0.155; });

  head.add(mesh(join(
    loft([[-0.27, 0.02, 0, 0.06, 0.08, FUR], [-0.18, 0.05, 0, 0.23, 0.26, FUR], [0.02, 0.06, 0, 0.285, 0.325, FUR], [0.2, 0, 0, 0.2, 0.235, FUR], [0.34, -0.055, 0, 0.1, 0.11, FUR], [0.47, -0.075, 0, 0.055, 0.055, FUR]], 24),
    loft([[-0.04, -0.09, 0, 0.09, 0.265, CREAM], [0.1, -0.09, 0, 0.13, 0.28, CREAM], [0.23, -0.1, 0, 0.115, 0.195, CREAM], [0.36, -0.1, 0, 0.072, 0.1, CREAM], [0.46, -0.1, 0, 0.045, 0.05, CREAM]], 24), ball(0.05, INK, 0.505, -0.055, 0),
    ...[1, -1].flatMap((s) => [[-0.03, -0.06, 0.24, 0.5, 0.2], [-0.06, -0.15, 0.19, 0.75, 0.18]].map(([x, y, z, down, long]) => tint(new ConeGeometry(0.085, long, 12), CREAM).scale(0.75, 1, 0.6).translate(0, long * 0.28, 0).rotateX(s * (Math.PI / 2 + down)).rotateY(s * 0.35).translate(x, y, z * s))),
    ...[-0.09, 0, 0.09].map((z, i) => tint(new ConeGeometry(0.055, 0.2, 10), FUR).scale(0.8, 1, 0.8).rotateZ(1.0 - i * 0.12).translate(-0.03 - Math.abs(z) * 0.4, 0.35, z)),
  )));
  const eyes = [1, -1].map((s) => { const e = joint(0.212, 0.075, 0.147 * s, mesh(join(ball(0.066, '#ffffff', 0, 0, 0, 0.5, 1.12, 0.86), ball(0.05, '#2E8F6B', 0.013, -0.002, -0.006 * s, 0.5, 1.12, 0.86), ball(0.034, INK, 0.026, -0.002, -0.008 * s, 0.42, 1.16, 0.86), ball(0.014, '#ffffff', 0.04, 0.024, 0.01)), undefined, false)); e.rotation.y = -0.44 * s; return e; });
  const brows = [1, -1].map((s) => { const b = joint(0.212, 0.162, 0.132 * s, mesh(loft([[-0.075, 0, 0, 0.008, 0.01, SOCK], [0, 0.012, 0, 0.021, 0.018, SOCK], [0.075, 0, 0, 0.01, 0.01, SOCK]], 10).rotateY(Math.PI / 2), undefined, false)); b.rotation.set(-0.36 * s, -0.42 * s, 0); return b; });
  const ears = [1, -1].map((s) => { const j = joint(-0.03, 0.27, 0.18 * s, mesh(join(tint(new ConeGeometry(0.135, 0.38, 20), FUR).scale(0.55, 1, 1).translate(0, 0.13, 0), tint(new ConeGeometry(0.058, 0.163, 20), SOCK).scale(0.62, 1, 1.04).translate(0, 0.243, 0), tint(new ConeGeometry(0.085, 0.25, 14), CREAM).scale(0.4, 1, 1).translate(0.05, 0.095, 0)))); j.rotation.x = 0.26 * s; return j; });
  head.add(...eyes, ...brows, ...ears);

  const arms = [1, -1].map((s) => {
    const shoulder = joint(0, 0.33, 0.215 * s, mesh(tower([[-0.23, 0, 0, 0.056, 0.056, IVORY], [-0.1, 0, 0, 0.074, 0.074, IVORY], [0.02, 0, 0, 0.082, 0.078, IVORY]], 16))), elbow = joint(0, -0.21, 0, mesh(join(tower([[-0.17, 0, 0, 0.054, 0.05, HIDE], [-0.08, 0, 0, 0.066, 0.062, HIDE], [0.0, 0, 0, 0.074, 0.07, HIDE], [0.015, 0, 0, 0.058, 0.056, DARK]], 16), ball(0.07, SOCK, 0.008, -0.215, 0, 1.05, 1, 0.92), ball(0.03, SOCK, 0.055, -0.19, -0.035 * s, 1, 1.4, 1)))), hand = joint(0.01, -0.22, 0);
    if (s < 0) shoulder.add(mesh(join(tint(new SphereGeometry(0.128, 22, 10, 0, Math.PI * 2, 0, 1.5), STEEL).scale(1, 0.92, 1), ring(0.128, 0.017, TRIM, 0.008), tint(new SphereGeometry(0.118, 22, 8, 0, Math.PI * 2, 0, 1.45), '#A9BACB').scale(1, 0.6, 1).translate(0, -0.055, -0.03), ball(0.026, TRIM, 0, 0.118, 0))));
    elbow.add(hand); shoulder.add(elbow); chest.add(shoulder); return { shoulder, elbow, hand };
  });
  const sword = makeSword(); arms[0].hand.add(sword);
  const legs = [1, -1].map((s) => {
    const hip = joint(0, -0.13, 0.125 * s, mesh(tower([[-0.2, 0, 0, 0.074, 0.072, CLOTH], [-0.06, 0, 0, 0.1, 0.096, CLOTH], [0.06, 0, 0, 0.1, 0.09, CLOTH]], 16))), knee = joint(0, -0.18, 0, mesh(join(tower([[-0.24, 0, 0, 0.07, 0.066, HIDE], [-0.1, 0, 0, 0.076, 0.073, HIDE], [-0.02, 0, 0, 0.1, 0.096, HIDE], [0.01, 0, 0, 0.09, 0.086, DARK]], 16), ball(0.098, HIDE, 0.05, -0.205, 0, 1.45, 0.62, 0.92), ball(0.1, DARK, 0.05, -0.235, 0, 1.46, 0.3, 0.95))));
    hip.add(knee); hips.add(hip); return { hip, knee };
  });
  const tail = []; at = hips; let x = -0.16, y = -0.02;
  for (const rings of [[[0.05, 0.05, FUR], [-0.1, 0.1, FUR], [-0.24, 0.15, FUR]], [[0.02, 0.147, FUR], [-0.12, 0.2, FUR], [-0.25, 0.232, FUR]], [[0.02, 0.23, FUR], [-0.12, 0.245, FUR], [-0.25, 0.23, FUR]], [[0.02, 0.234, CREAM], [-0.13, 0.19, CREAM], [-0.28, 0.095, CREAM], [-0.38, 0.008, CREAM]]]) { const j = joint(x, y, 0, mesh(loft(rings.map(([a, r, c]) => [a, 0, 0, r, r * 0.94, c]), 22))); at.add(j); tail.push(j); at = j; x = -0.23; y = 0; }
  return { root, hips, chest, head, eyes, brows, ears, arms, legs, tail, cape, sword };
}

const set = (j, x, y, z) => j.rotation.set(x, y, z);
/** Puts her in a pose. t is in seconds, for the parts that never keep still */
export function pose(f, name, t) {
  const [right, left] = f.arms, [rl, ll] = f.legs, breath = Math.sin(t * 2.1);
  f.hips.position.y = 0.56; set(f.hips, 0, 0, 0); set(f.chest, 0, 0, 0); f.chest.scale.set(1 + breath * 0.008, 1, 1 + breath * 0.012);
  if (name === 'swing') {
    f.hips.position.y = 0.49; set(f.hips, 0, 0.35, -0.12); set(f.chest, 0, -0.1, -0.14); set(f.head, 0, -0.25, 0.16);
    set(right.shoulder, -0.45, 0, 1.45); set(right.elbow, 0, 0, 0.12); f.sword.rotation.set(0, 0, -2.95); set(left.shoulder, 0.75, 0, -0.7); set(left.elbow, 0, 0, 0.9);
    set(rl.hip, -0.12, 0, 0.75); set(rl.knee, 0, 0, -0.62); set(ll.hip, 0.18, 0, -0.62); set(ll.knee, 0, 0, -0.35);
    f.tail.forEach((j, i) => set(j, 0, -0.3 + Math.sin(t * 5 - i) * 0.08, [0.1, -0.12, -0.15, -0.2][i])); f.cape.forEach((j, i) => set(j, 0.12 * (i ? 0.4 : 1), 0, (i ? -0.12 : -0.85) + Math.sin(t * 9 - i) * 0.1));
  } else {
    // Feet planted, chest out, sword ready, free hand on her belt
    f.hips.position.y = 0.535; set(f.hips, 0, 0.1, 0); set(f.chest, 0, -0.18, 0.07); set(f.head, 0, 0.12 + Math.sin(t * 0.45) * 0.1, 0.02 + Math.sin(t * 0.8) * 0.02);
    set(right.shoulder, -0.8, -0.1, 0.5 + breath * 0.02); set(right.elbow, 0.1, 0, 1.3); f.sword.rotation.set(2.23, 0, -0.23 + breath * 0.02);
    set(left.shoulder, 0.95, 0, -0.42); set(left.elbow, -1.7, 0, 0.5);
    set(rl.hip, -0.3, -0.35, 0.2); set(rl.knee, 0.16, 0, -0.2); set(ll.hip, 0.32, 0.25, -0.2); set(ll.knee, -0.18, 0, -0.06);
    f.tail.forEach((j, i) => set(j, Math.sin(t * 1.1 - i * 0.7) * 0.05, 0.16 + Math.sin(t * 1.5 - i * 0.75) * (0.08 + i * 0.05), [0.38, -0.5, -0.62, -0.3][i] + Math.sin(t * 1.3 - i * 0.7) * 0.04));
    f.cape.forEach((j, i) => set(j, 0.1 + Math.sin(t * 2.3 - i * 0.8) * 0.07, 0, [-0.62, -0.18, 0.12, 0.2][i] + Math.sin(t * 2.9 - i * 0.9) * 0.1));
  }
  const blink = t % 3.7 < 0.12; f.eyes.forEach((e) => { e.scale.y = blink ? 0.1 : 1; });
}
/** Standing in a breeze */
export const idle = (f, t) => pose(f, 'stand', t);
