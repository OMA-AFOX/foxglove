// The valley's ground, water and grass. Three patches follow the camera and take their shape from pictures of the land, so
// there's nothing to load as you walk about.
import { ClampToEdgeWrapping, Color, DataTexture, FloatType, InstancedMesh, LinearFilter, Mesh, MeshStandardMaterial, NearestFilter, Object3D, PlaneGeometry, RedFormat, ShaderMaterial, Vector2, Vector3 } from '../vendor/three.js';
import { CELL, DEEP, WIDE } from '../world/plan.js';
import { H, W } from '../sim/land.js';
import { dress } from './stuff.js';
import { daisy, landLayers, time, tuft } from './world.js';

const picture = (data, w, h, float) => { const t = new DataTexture(data, w, h, float ? RedFormat : undefined, float ? FloatType : undefined); t.minFilter = t.magFilter = float ? NearestFilter : LinearFilter; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.needsUpdate = true; return t; };
const LOOKUP = `uniform highp sampler2D tall0; float tallAt(ivec2 p) { return texelFetch(tall0, clamp(p, ivec2(0), ivec2(${W - 1}, ${H - 1})), 0).r; }
  float ground(vec2 w) { vec2 u = w / ${CELL} - 0.5, f = fract(u); ivec2 p = ivec2(floor(u)); return mix(mix(tallAt(p), tallAt(p + ivec2(1, 0)), f.x), mix(tallAt(p + ivec2(0, 1)), tallAt(p + ivec2(1, 1)), f.x), f.y); }`;

export function makeGround(scene, land, { small = false, roll }) {
  const N = W * H, wet = new Uint8Array(N * 4); for (let k = 0; k < N; k++) { const d = land.water[k] - land.high[k]; wet[k * 4] = Math.max(0, Math.min(255, d * 100)); wet[k * 4 + 1] = land.water[k] > 0.04 ? 255 : 0; wet[k * 4 + 2] = Math.max(0, Math.min(255, 128 + d * 400)); wet[k * 4 + 3] = 255; }
  const share = { tall0: { value: picture(land.high, W, H, true) }, surf0: { value: picture(land.surf, W, H) }, tint0: { value: picture(land.tint, W / 2, H / 2) }, wet0: { value: picture(wet, W, H) }, level0: { value: picture(land.water, W, H, true) }, middle0: { value: new Vector2() }, extent: { value: new Vector2(WIDE, DEEP) }, time };
  const reachX = 60, reachZ = 46, grid = (step) => { const g = new PlaneGeometry(reachX, reachZ, reachX / step, reachZ / step).rotateX(-Math.PI / 2); return g; };

  // ---- Earth
  const m = new MeshStandardMaterial({ roughness: 0.9 }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, share, { land: landLayers() }); s.vertexShader = `${LOOKUP} uniform vec2 middle0; varying vec3 vAt; varying vec3 vUp;\n${s.vertexShader}`
      .replace('#include <beginnormal_vertex>', `vec2 here = position.xz + middle0; ivec2 cell = ivec2(floor(here / ${CELL} + 0.01)); float dx = tallAt(cell + ivec2(1, 0)) - tallAt(cell - ivec2(1, 0)), dz = tallAt(cell + ivec2(0, 1)) - tallAt(cell - ivec2(0, 1)); vec3 objectNormal = normalize(vec3(-dx, ${CELL * 2}, -dz)); vUp = objectNormal;`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(here.x, tallAt(cell), here.y); vAt = transformed;`);
    s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray land; uniform sampler2D surf0, tint0, wet0; uniform vec2 extent; varying vec3 vAt; varying vec3 vUp; vec3 bump; float rough1;\n${s.fragmentShader}`
      .replace('#include <color_fragment>', `vec2 at = vAt.xz, uv0 = at / extent; vec4 what = texture2D(surf0, uv0); vec3 lawn = texture2D(tint0, uv0).rgb; lawn *= lawn; float damp = texture2D(wet0, uv0).b; vec3 up = normalize(vUp);
        vec3 F = texture(land, vec3(at / 4.2, 0.0)).rgb, G = texture(land, vec3(at / 2.6, 1.0)).rgb, G2 = texture(land, vec3(at.yx / 7.3 + 0.3, 1.0)).rgb, S = texture(land, vec3(at / 3.4, 2.0)).rgb;
        float ragged = (G.b - 0.5) * 0.55 + (G2.b - 0.5) * 0.5, top = smoothstep(0.28, 0.44, F.b), stony = smoothstep(0.42, 0.58, what.r + (F.b - 0.6) * 0.45), sandy = smoothstep(0.4, 0.6, what.g + ragged), white = smoothstep(0.4, 0.62, what.b + ragged * 0.7);
        vec3 earthA = vec3(0.572, 0.323, 0.112), earthB = vec3(0.831, 0.597, 0.262), rockA = vec3(0.332, 0.305, 0.262), rockB = vec3(0.687, 0.631, 0.521);
        vec3 g = lawn * (0.62 + G.b * 0.52 + (G2.b - 0.5) * 0.4), e = mix(earthA, earthB, clamp(S.b * 1.15 - 0.1, 0.0, 1.0)), r = mix(rockA, rockB, clamp(F.b * 1.3 - 0.25, 0.0, 1.0)); r = mix(e * 0.55, r, top); r = mix(r, lawn * 0.6, (1.0 - top) * smoothstep(0.45, 0.7, G2.b) * 0.8);
        vec3 c = mix(g, e, sandy); c = mix(c, r, stony); float lip = smoothstep(0.0, 0.5, sandy) * (1.0 - smoothstep(0.5, 1.0, sandy)); c *= 1.0 - lip * 0.35 * (1.0 - white); vec3 ice = vec3(0.80, 0.88, 0.97) * (0.86 + S.b * 0.2); c = mix(c, ice, white);
        bump = mix(mix(vec3(G.rg - 0.5, 0.0) * 1.1, vec3(S.rg - 0.5, 0.0) * 1.1, max(sandy, white)), vec3(F.rg - 0.5, 0.0) * 1.5, stony); rough1 = mix(mix(0.92, 0.95, sandy), 0.62, stony * top); rough1 = mix(rough1, 0.55, white);
        // Cliffs: big blocks of stone seen from the side, in layers, with grass hanging over the top
        float sheer = smoothstep(0.72, 0.5, up.y + ragged * 0.12); if (sheer > 0.0) { vec2 q = abs(up.x) > abs(up.z) ? vAt.zy : vAt.xy; vec3 A = texture(land, vec3(q / vec2(5.2, 4.2), 0.0)).rgb, B = texture(land, vec3(q / 1.7 + 0.37, 2.0)).rgb; float layer = 0.5 + 0.5 * sin(vAt.y * 2.6 + (G2.b - 0.5) * 2.0 + A.b * 1.6); vec3 k = mix(vec3(0.22, 0.17, 0.135), vec3(0.62, 0.53, 0.41), clamp(A.b * 1.25 - 0.22 + layer * 0.16, 0.0, 1.0)); k *= 0.82 + B.b * 0.36; k = mix(k, k * vec3(0.8, 0.9, 1.12) + 0.03, smoothstep(9.0, 14.0, vAt.y)); k = mix(k, lawn * 0.5, smoothstep(0.62, 0.8, G2.b + up.y * 0.35) * 0.75); c = mix(c, k, sheer); bump = mix(bump, vec3(A.rg - 0.5, 0.0) * 1.6 + vec3(B.rg - 0.5, 0.0) * 0.5, sheer); rough1 = mix(rough1, 0.8, sheer); }
        float soak = smoothstep(0.32, 0.56, damp); c *= mix(vec3(1.0), vec3(0.66, 0.7, 0.72), soak); rough1 = mix(rough1, 0.35, soak * 0.7); diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough1;').replace('#include <normal_fragment_maps>', 'normal = normalize(normal - mat3(viewMatrix) * (abs(up.y) > 0.6 ? vec3(bump.x, 0.0, bump.y) : abs(up.x) > abs(up.z) ? vec3(0.0, bump.y, bump.x) : vec3(bump.x, bump.y, 0.0)));');
  };
  const earth = new Mesh(grid(small ? 0.5 : CELL), m); earth.receiveShadow = true; earth.frustumCulled = false; scene.add(earth);

  // ---- Water: rivers, pools and the sea, falling where the ground falls
  const water = new Mesh(grid(0.5), new ShaderMaterial({ transparent: true, uniforms: { ...share, sky: { value: new Color('#BFE6FA') }, light: { value: new Color('#ffffff') }, sunny: { value: new Vector3(-0.45, 0.85, 0.45).normalize() } },
    vertexShader: `uniform highp sampler2D level0; uniform vec2 middle0; varying vec3 at, look; varying float fall; float lv(ivec2 p) { return texelFetch(level0, clamp(p, ivec2(0), ivec2(${W - 1}, ${H - 1})), 0).r; } void main() { vec2 w = position.xz + middle0; ivec2 c = ivec2(floor(w / ${CELL} + 0.01)); float y = lv(c); if (y < -3.5) { float n = max(max(lv(c + ivec2(2, 0)), lv(c - ivec2(2, 0))), max(lv(c + ivec2(0, 2)), lv(c - ivec2(0, 2)))); y = n > -3.5 ? n - 0.02 : -3.0; } fall = lv(c - ivec2(0, 2)) - lv(c + ivec2(0, 2)); at = vec3(w.x, y, w.y); vec4 p = viewMatrix * vec4(at, 1.0); look = cameraPosition - at; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform float time; uniform vec3 sky, light, sunny; uniform vec2 extent; uniform sampler2D wet0; varying vec3 at, look; varying float fall;
      float h(vec2 p) { p = mod(p, 289.0); return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
      float web(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec2 g = vec2(float(x), float(y)), o = vec2(h(i + g), h(i + g + 31.0)); o = 0.5 + 0.38 * sin(time * 0.7 + o * 6.283); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
      float wave(vec2 p, float r) { vec2 go = r > 0.5 ? vec2(0.0, time) : vec2(time * 0.35, -time * 0.3); return n(p * vec2(2.4, 1.5) - go * 1.1) * 0.6 + n(p * vec2(4.8, 3.2) - go * 1.9) * 0.4; }
      void main() { vec4 w = texture2D(wet0, at.xz / extent); float deep = w.r * 2.55, r = w.g; vec2 p = at.xz; if (w.b < 0.47) discard; vec2 b = vec2(wave(p + vec2(0.05, 0.0), r) - wave(p - vec2(0.05, 0.0), r), wave(p + vec2(0.0, 0.05), r) - wave(p - vec2(0.0, 0.05), r)); vec3 nn = normalize(vec3(-b.x * 1.5, 1.0, -b.y * 1.5)), v = normalize(look);
        float d = smoothstep(0.15, 1.5, deep + (n(p * 0.9) - 0.5) * 0.35); vec3 c = mix(vec3(0.07, 0.58, 0.56), vec3(0.004, 0.17, 0.29), d); vec2 q = p + b * 0.7; float lace = smoothstep(0.09, 0.015, web(q * vec2(1.05, 0.95) - vec2(0.0, r * time * 0.3))); c += vec3(0.16, 0.34, 0.34) * lace * (0.75 - 0.45 * d);
        float f = 0.03 + 0.97 * pow(1.0 - max(0.0, dot(nn, v)), 5.0); c = mix(c, sky, f + 0.05); vec3 e = reflect(-v, nn); float glint = pow(max(0.0, dot(e, normalize(vec3(-0.25, 0.8, -0.55)))), 900.0) * 5.0;
        // Waves come in along the beaches. Streams just lap at their banks
        float lap = r > 0.5 ? 0.09 + 0.03 * sin(p.y * 5.0 - time * 3.0) : 0.035 + 0.055 * (0.5 + 0.5 * sin(time * 0.9 + p.x * 0.35 + n(p * 0.5) * 3.0)); float shore = smoothstep(lap + 0.05, lap - 0.04, deep + (n(p * 1.9 + vec2(time * 0.3, 0.0)) * 0.6 + n(p * 4.3 - vec2(time * 0.5, 0.0)) * 0.4 - 0.5) * 0.08); float roll = r < 0.5 ? smoothstep(0.5, 0.95, sin(deep * 9.0 + time * 1.3 + n(p * 0.7) * 2.0)) * smoothstep(0.7, 0.3, deep) * smoothstep(0.08, 0.2, deep) * 0.3 : 0.0;
        float drop = smoothstep(0.35, 1.6, fall), veil = n(vec2(p.x * 7.0, at.y * 0.9 + time * 6.0)) * 0.6 + n(vec2(p.x * 17.0, at.y * 1.6 + time * 9.0)) * 0.4, white = drop * smoothstep(0.25, 0.72, veil) * 0.95; c = mix(c, vec3(0.22, 0.62, 0.74), drop * 0.8); { float foam = smoothstep(5.2, 0.0, length((p - vec2(144.0, 67.6)) * vec2(0.9, 1.25))) * (1.0 - drop); white += foam * smoothstep(0.35, 0.8, n(p * 1.7 - vec2(0.0, time * 1.1)) + foam * 0.35); } c = mix(c, vec3(0.92, 0.98, 1.0), clamp(max(shore * 0.85, roll) + white, 0.0, 1.0)); gl_FragColor = vec4(c * light + glint * light, clamp(mix(0.55 + d * 0.42, 1.0, max(shore, drop)), 0.0, 1.0)); }` })); water.frustumCulled = false; water.renderOrder = 1; scene.add(water);

  // ---- Grass and flowers that wrap round as you move
  const carpet = (geometry, count, span, size, lean, options) => {
    const mesh = new InstancedMesh(geometry, dress(new MeshStandardMaterial({ vertexColors: true, side: 2 }), { wind: { time, reach: options.reach }, lit: options.lit, carpet: { share, lookup: LOOKUP, span, ...options } }), count), o = new Object3D();
    for (let i = 0; i < count; i++) { const s = size * (0.7 + roll() * 0.6), t = (roll() - 0.5) * lean; o.position.set(roll() * span[0], roll(), roll() * span[1]); o.rotation.set(t, roll() * 6.283, t * 0.6); o.scale.set(s, s * (0.9 + roll() * 0.2), s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, options.colours ? new Color(options.colours[Math.floor(roll() * options.colours.length)]) : new Color(1, 1, 1).multiplyScalar(0.92 + roll() * 0.3)); }
    mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh); return mesh;
  };
  const span = small ? [22, 26] : [36, 26]; carpet(tuft(3), small ? 11000 : 33000, span, 0.178, 0.5, { reach: 0.7, lit: true, tinted: true, sparse: 0.25 });
  carpet(daisy(6, false), small ? 220 : 440, span, 1.05, 0.35, { reach: 0.5, colours: ['#FFFFFF', '#FFFFFF', '#FFD94A', '#FFC93A', '#F7B6DE'], flowers: true });
  return { share, water, move(x, z) { share.middle0.value.set(Math.round(x / 0.5) * 0.5, Math.round((z - 3) / 0.5) * 0.5); } };
}
