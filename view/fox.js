// The hero: an arctic fox on two legs, with a sword, a scarf-cape and a tail that matters. Faces along +x, boots at y = 0,
// 1.75 tall plus ears. The pieces are sculpted in models/fox.mjs. Load them first: makeFox((await load('fox')).fox).
import { joint } from './kit.js';
import { BoxGeometry, BufferGeometry, CanvasTexture, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, TorusGeometry } from '../vendor/three.js';
import { THIN, bendy, mirror, solid } from './stuff.js';

/** The eyes are painted, so they stay crisp however close you get */
function eyeball(s) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 512; const oval = (cx, cy, a, b, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(cx, cy, a, b, 0, 0, 7); x.fill(); };
  x.fillStyle = '#F6F9FD'; x.fillRect(0, 0, 512, 512); const cx = 256 + 14 * s, cy = 268, g = x.createLinearGradient(0, 110, 0, 420); g.addColorStop(0, '#123F86'); g.addColorStop(0.45, '#2E86DB'); g.addColorStop(1, '#9BEBFF');
  oval(cx, cy, 158, 164, '#0E2348'); oval(cx, cy, 143, 149, g); x.globalAlpha = 0.35; x.strokeStyle = '#D9FAFF'; x.lineWidth = 3; for (let i = 0; i < 40; i++) { const a = i * 0.157; x.beginPath(); x.moveTo(cx + Math.cos(a) * 82, cy + Math.sin(a) * 86); x.lineTo(cx + Math.cos(a) * (118 + (i % 3) * 8), cy + Math.sin(a) * (122 + (i % 3) * 8)); x.stroke(); } x.globalAlpha = 1;
  oval(cx, cy, 78, 86, '#0B1122'); oval(cx + 52, cy - 62, 38, 40, '#ffffff'); oval(cx - 48, cy + 66, 18, 19, '#ffffffcc'); const lid = x.createLinearGradient(0, 40, 0, 230); lid.addColorStop(0, '#1A2440dd'); lid.addColorStop(1, '#1A244000'); x.fillStyle = lid; x.fillRect(0, 0, 512, 240);
  const t = new CanvasTexture(c); t.colorSpace = 'srgb'; t.anisotropy = 8; return new MeshStandardMaterial({ map: t, roughness: 0.06 });
}
/** Maps the picture straight on from the front */
function faced(g) { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) uv.set([0.5 - p.getZ(i) / 0.118, 0.5 + p.getY(i) / 0.154], i * 2); const o = g.clone(); o.setAttribute('uv', new Float32BufferAttribute(uv, 2)); o.deleteAttribute('color'); return o; }

export function makeFox(p, out = 0) {
  const root = joint(0, 0, 0), hips = joint(0, 0.7, 0, solid(p.hips)), chest = joint(0, 0.06, 0, solid(p.chest)), head = joint(0.03, 0.62, 0, solid(p.head)); root.add(hips); hips.add(chest); chest.add(head); head.scale.setScalar(0.88);
  const eye = faced(p.eye), eyes = [1, -1].map((s) => { const e = joint(0.196 + out, 0.064, (0.146 + out * 0.5) * s, solid(eye, eyeball(s), false)); e.rotation.y = -0.52 * s; return e; });
  const flipped = mirror(p.ear), ears = [1, -1].map((s) => { const e = joint(-0.03, 0.25, 0.165 * s, solid(s > 0 ? p.ear : flipped)); e.rotation.set(0.3 * s, -0.3 * s, 0.06); return e; });
  head.add(...eyes, ...ears);
  const arms = [1, -1].map((s) => {
    const hand = joint(0.01, -0.22, 0), elbow = joint(0, -0.21, 0, solid(s > 0 ? p.forearmR : p.forearmL), hand), shoulder = joint(0, 0.33, 0.232 * s, solid(p.shoulder), elbow);
    if (s < 0) { const g = solid(p.guard); g.position.set(0, 0.012, -0.012); shoulder.add(g); } chest.add(shoulder); return { shoulder, elbow, hand };
  });
  const sword = solid(p.sword); arms[0].hand.add(sword); sword.position.y = 0.0;
  const legs = [1, -1].map((s) => { const boot = solid(p.boot), thigh = solid(p.thigh); boot.scale.set(1.04, 1.12, 1.04); thigh.scale.y = 1.2; const knee = joint(0, -0.23, 0, boot), hip = joint(0, -0.13, 0.108 * s, thigh, knee); hips.add(hip); return { hip, knee }; });
  const t = bendy(p.tail, 0, [0, -0.23, -0.46, -0.7]); t.mesh.position.set(-0.17, -0.03, 0); hips.add(t.mesh);
  const c = bendy(p.cape, 1, [0, -0.16, -0.32, -0.48], THIN); c.mesh.position.set(-0.15, 0.42, 0); chest.add(c.mesh);
  return { root, hips, chest, head, eyes, ears, arms, legs, tail: t.bones, cape: c.bones, cloth: c.mesh, sword, tall: 0.7 };
}

/** A brass spring under each boot, for the springy boots */
export function coils(f) { const ring = new TorusGeometry(0.088, 0.02, 7, 16).rotateX(Math.PI / 2 + 0.16), brass = new MeshStandardMaterial({ color: '#F2B632', metalness: 0.75, roughness: 0.3, emissive: '#5a3a00' }); return f.legs.map(({ knee }) => { const g = new Group(); for (let i = 0; i < 4; i++) { const m = new Mesh(ring, brass); m.position.y = -0.02 - i * 0.048; m.castShadow = true; g.add(m); } g.position.set(0.035, -0.335, 0); knee.add(g); return g; }); }

/** The diver's goggles, pushed up on his forehead */
export function goggles(f) { const g = new Group(), brass = new MeshStandardMaterial({ color: '#D99A2B', metalness: 0.6, roughness: 0.35 }), glass = new MeshStandardMaterial({ color: '#6FD6E8', roughness: 0.06, emissive: '#0E4F5C' }), strap = new MeshStandardMaterial({ color: '#6A3A20', roughness: 0.8 }); for (const s of [1, -1]) { const rim = new Mesh(new TorusGeometry(0.075, 0.024, 8, 22), brass), pane = new Mesh(new CylinderGeometry(0.07, 0.07, 0.024, 20).rotateX(Math.PI / 2), glass), eye = new Group(); eye.add(rim, pane); eye.position.set(0.19, 0.2, 0.09 * s); eye.rotation.set(0, Math.PI / 2 - 0.42 * s, 0); eye.rotation.order = 'YXZ'; eye.rotation.x = -0.75; rim.castShadow = true; g.add(eye); } const bridge = new Mesh(new BoxGeometry(0.03, 0.03, 0.05), brass); bridge.position.set(0.215, 0.205, 0); const band = new Mesh(new TorusGeometry(0.232, 0.021, 6, 36).rotateX(Math.PI / 2), strap); band.position.set(-0.012, 0.165, 0); band.rotation.z = 0.16; band.scale.set(0.98, 1, 1.02); g.add(bridge, band); f.head.add(g); return g; }
/** The kiln boots: great thick things, with soles like doorsteps */
export function kite(f) { const g = new Group(), mat = (c) => new MeshStandardMaterial({ color: c, roughness: 0.75, side: 2, emissive: c, emissiveIntensity: 0.12 }), put = (geo, m) => { const o = new Mesh(geo, m); o.castShadow = true; g.add(o); return o; }, tri = (a, b, c) => { const q = new BufferGeometry(); q.setAttribute('position', new Float32BufferAttribute([...a, ...b, ...c], 3)); q.computeVertexNormals(); return q; }, F = [1.0, 0.1, 0], B = [-1.35, 0.0, 0], L = [0.15, -0.16, 0.95], R = [0.15, -0.16, -0.95], C = [0.15, 0.2, 0], red = mat('#F2523A'), sun = mat('#FFD24A'), pole = mat('#8A5236'); put(tri(F, C, L), red); put(tri(C, B, L), sun); put(tri(F, R, C), sun); put(tri(C, R, B), red); put(new CylinderGeometry(0.022, 0.022, 2.36, 6).rotateZ(Math.PI / 2).translate(-0.17, 0.1, 0), pole); g.bows = [0, 1, 2].map((i) => { const o = put(new BoxGeometry(0.1, 0.05, 0.3), mat(['#3E9AD8', '#F2523A', '#3E9AD8'][i])); return o; }); g.string = put(new CylinderGeometry(0.012, 0.012, 1, 5).translate(0, 0.5, 0), mat('#FFF3DA')); f.root.add(g); return g; }
/** Boots from the Hourglass */
export function kilns(f) { const red = new MeshStandardMaterial({ color: '#B23A22', roughness: 0.55 }), sole = new MeshStandardMaterial({ color: '#2B2024', roughness: 0.9 }), brass = new MeshStandardMaterial({ color: '#E3A62E', metalness: 0.6, roughness: 0.35 }); return f.legs.map(({ knee }) => { const g = new Group(), put = (geo, m, x, y, z) => { const o = new Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }; put(new CylinderGeometry(0.118, 0.104, 0.2, 16), red, 0, -0.17, 0); put(new TorusGeometry(0.114, 0.03, 8, 20).rotateX(Math.PI / 2), brass, 0, -0.075, 0); put(new BoxGeometry(0.27, 0.075, 0.2), sole, 0.045, -0.318, 0); const toe = put(new CylinderGeometry(0.1, 0.108, 0.1, 16), red, 0.09, -0.245, 0); toe.scale.set(1.05, 1, 0.95); put(new BoxGeometry(0.06, 0.05, 0.19), brass, 0.165, -0.27, 0); knee.add(g); return g; }); }

/** The padded tunic: fat quilted rolls, like a sensible winter coat */
export function padding(f) { const g = new Group(), cloth = new MeshStandardMaterial({ color: '#E2A52C', roughness: 0.85 }), seam = new MeshStandardMaterial({ color: '#8E5A16', roughness: 0.9 }); [[0.03, 0.185, 0.066], [0.125, 0.18, 0.068], [0.22, 0.172, 0.066], [0.305, 0.15, 0.058]].forEach(([y, r, w], i) => { const m = new Mesh(new TorusGeometry(r, w, 10, 26).rotateX(Math.PI / 2), cloth); m.position.y = y; m.castShadow = true; g.add(m); if (i) { const s = new Mesh(new TorusGeometry(r + w * 0.62, 0.012, 5, 26).rotateX(Math.PI / 2), seam); s.position.y = y - 0.047; g.add(s); } }); g.scale.set(1, 1, 1.12); f.chest.add(g); return g; }

const set = (j, x, y, z) => j.rotation.set(x, y, z);
/** Puts him in a pose. t is in seconds, for the parts that never keep still */
export function pose(f, name, t) {
  const [right, left] = f.arms, [rl, ll] = f.legs, breath = Math.sin(t * 2.1);
  f.hips.position.y = f.tall; set(f.hips, 0, 0, 0); set(f.chest, 0, 0, 0); f.chest.scale.set(1 + breath * 0.008, 1, 1 + breath * 0.012);
  if (name === 'swing') {
    f.hips.position.y = f.tall - 0.09; set(f.hips, 0, 0.35, -0.12); set(f.chest, 0, -0.1, -0.14); set(f.head, 0, -0.25, 0.16);
    set(right.shoulder, -0.45, 0, 1.45); set(right.elbow, 0, 0, 0.12); f.sword.rotation.set(0, 0, -2.95); set(left.shoulder, 0.75, 0, -0.7); set(left.elbow, 0, 0, 0.9);
    set(rl.hip, -0.12, 0, 0.75); set(rl.knee, 0, 0, -0.62); set(ll.hip, 0.18, 0, -0.62); set(ll.knee, 0, 0, -0.35);
    f.tail.forEach((j, i) => set(j, 0, -0.3 + Math.sin(t * 5 - i) * 0.08, [0.1, -0.12, -0.15, -0.2][i])); f.cape.forEach((j, i) => set(j, 0.12 * (i ? 0.4 : 1), 0, (i ? -0.12 : -0.85) + Math.sin(t * 9 - i) * 0.1));
  } else if (name === 'dare') {
    // One boot up on a rock, sword held high, everything streaming in the wind
    f.hips.position.y = f.tall - 0.035; set(f.hips, 0, 0.08, 0); set(f.chest, 0, -0.2, 0.1); set(f.head, 0, 0.42, 0.24 + Math.sin(t * 0.8) * 0.02);
    set(right.shoulder, -2.35 - breath * 0.02, 0, 0.25); set(right.elbow, -0.25, 0, 0.15); f.sword.rotation.set(2.75, 0, 0); set(left.shoulder, 0.62, 0, -0.55); set(left.elbow, -0.5, 0, 0.85);
    set(rl.hip, -0.2, -0.2, 0.4); set(rl.knee, 0.08, 0, -0.3); set(ll.hip, 0.2, 0.15, -0.26); set(ll.knee, -0.1, 0, -0.04);
    f.tail.forEach((j, i) => set(j, Math.sin(t * 2.2 - i * 0.7) * 0.06, -0.34 + Math.sin(t * 2.6 - i * 0.8) * (0.07 + i * 0.05), [-0.1, -0.5, -0.42, -0.2][i] + Math.sin(t * 2.4 - i * 0.7) * 0.05));
    f.cape.forEach((j, i) => set(j, Math.sin(t * 3.1 - i * 0.8) * 0.08, 0, [-1.5, -0.1, 0.12, -0.08][i] + Math.sin(t * 5.2 - i * 1.0) * (0.07 + i * 0.05)));
  } else {
    // Feet planted, chest out, sword ready, free hand on his belt
    f.hips.position.y = f.tall - 0.02; set(f.hips, 0, 0.1, 0); set(f.chest, 0, -0.18, 0.07); set(f.head, 0, 0.12 + Math.sin(t * 0.45) * 0.1, 0.02 + Math.sin(t * 0.8) * 0.02);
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
